import { setTimeout as wait } from 'node:timers/promises'
import { definitions } from './catalog-siat-definitions.mjs'

const apiOrigin = 'https://api.siat.stat.uz'
const sourceName = {
  uz: 'Oʻzbekiston Milliy statistika qoʻmitasi (SIAT)',
  ru: 'Национальный комитет Узбекистана по статистике (SIAT)',
}
const periodPatterns = {
  annual: /^\d{4}$/,
  monthly: /^\d{4}-M(?:0[1-9]|1[0-2])$/,
  quarterly: /^\d{4}-Q[1-4]$/,
}
const quarterEndMonths = { '1': '03', '2': '06', '3': '09', '4': '12' }

async function fetchText(url, attempts = 3) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      headers: { 'Cache-Control': 'no-cache' }, redirect: 'error', signal: AbortSignal.timeout(20_000),
    })
    if (response.ok) return response.text()

    await response.body?.cancel()
    const retryAfter = response.headers.get('Retry-After')
    const requestedDelay = retryAfter && (/^\d+$/.test(retryAfter)
      ? Number(retryAfter) * 1_000
      : Date.parse(retryAfter) - Date.now())
    if (attempt + 1 >= attempts || ![429, 500, 502, 503, 504].includes(response.status) || requestedDelay > 10_000) {
      throw Object.assign(new Error(`SIAT ${url}: HTTP ${response.status}`), { status: response.status })
    }
    await wait(Math.max(1_000 * (attempt + 1), requestedDelay || 0))
  }
}

function parseExport(dataset, raw) {
  const table = JSON.parse(raw)[0]
  if (!Array.isArray(table?.data) || !Array.isArray(table.metadata)) {
    throw new Error(`SIAT ${dataset}: malformed export`)
  }
  return { raw, rows: table.data }
}

export async function loadSiatExport(dataset) {
  const path = `/media/uploads/sdmx/sdmx_data_${dataset}.json`
  const download = `${apiOrigin}/sdmx/${dataset}/table/download/?download_format=json`

  try {
    const { file } = JSON.parse(await fetchText(download, 1))
    const versioned = new URL(file)
    if (versioned.origin !== apiOrigin || versioned.pathname !== path) {
      throw new Error(`SIAT ${dataset}: unexpected export URL`)
    }
    if (versioned.searchParams.has('v')) {
      return parseExport(dataset, await fetchText(versioned, 1))
    }
  } catch (error) {
    const unavailable = [429, 500, 502, 503, 504].includes(error.status) ||
      error.name === 'TimeoutError' || (error instanceof TypeError && error.cause)
    if (!unavailable) {
      throw error
    }
  }

  // The unversioned download can remain cached after SIAT adds observations.
  const landing = await fetchText(`https://siat.stat.uz/data/${dataset}/?lang=en`)
  const revision = landing.match(/Updated:\s*(\d{4}-\d{2}-\d{2})/)?.[1]
  const header = landing.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i)?.[1]
  const periods = [...(header ?? '').matchAll(/<th\b[^>]*>\s*(\d{4}(?:-[MQ]\d{1,2})?)\s*<\/th>/gi)]
    .map((match) => match[1])
  const latest = periods.sort().at(-1)
  if (!revision || !latest) throw new Error(`SIAT ${dataset}: could not confirm the published period`)

  return {
    ...parseExport(dataset, await fetchText(`${apiOrigin}${path}?published=${revision}`)),
    publishedPeriod: latest,
  }
}

function buildEntry(definition, { rows, publishedPeriod }) {
  const {
    dataset, id, category, title, unit, rowCode = '1700',
    monthly, indexToChange, frequency, cumulative, notes,
  } = definition
  const matches = rows.filter((row) => row.Code === rowCode)
  if (matches.length !== 1) throw new Error(`SIAT ${dataset}: expected one row with code ${rowCode}`)
  if (publishedPeriod && !Number.isFinite(matches[0][publishedPeriod])) {
    throw new Error(`SIAT ${dataset}: row ${rowCode} is missing the published period ${publishedPeriod}`)
  }

  const periodPattern = periodPatterns[frequency ?? (monthly ? 'monthly' : 'annual')]
  const series = Object.entries(matches[0])
    .filter(([period, value]) => periodPattern.test(period) && Number.isFinite(value))
    .map(([period, value]) => ({
      period: period.replace('-M', '-').replace(/-Q([1-4])$/, (_, quarter) => `-${quarterEndMonths[quarter]}`),
      value: indexToChange ? Number((value - 100).toFixed(2)) : value,
    }))
    .sort((a, b) => a.period.localeCompare(b.period))
  if (series.length < 2) throw new Error(`SIAT ${dataset}: fewer than two numeric observations for ${id}`)

  return {
    id: `siat-${id}`, category, title, unit,
    source: { id: 'siat', name: sourceName, url: `https://siat.stat.uz/data/${dataset}/` },
    ...(frequency && { frequency }),
    ...(cumulative && { cumulative }),
    ...(notes && { notes }),
    series,
  }
}

export async function loadSiatCatalog({ archive } = {}) {
  const datasets = [...new Set(definitions.map(({ dataset }) => dataset))]
  const exports = new Map()
  const batchSize = 3
  for (let index = 0; index < datasets.length; index += batchSize) {
    const batch = datasets.slice(index, index + batchSize)
    const loaded = await Promise.all(batch.map(loadSiatExport))
    batch.forEach((dataset, offset) => exports.set(dataset, loaded[offset]))
  }

  const entries = definitions.map((definition) => buildEntry(definition, exports.get(definition.dataset)))
  if (archive) {
    for (const [dataset, { raw }] of exports) await archive(`siat-${dataset}.json`, raw)
  }
  return entries
}
