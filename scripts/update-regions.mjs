import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'

import { loadSiatExport } from './catalog-siat.mjs'

const dataDir = new URL('../data/', import.meta.url)
const sourceName = {
  uz: 'Oʻzbekiston Milliy statistika qoʻmitasi (SIAT)',
  ru: 'Национальный комитет Узбекистана по статистике (SIAT)',
}

const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
}).formatToParts(new Date())
const datePart = (type) => dateParts.find((part) => part.type === type).value
const retrievedAt = `${datePart('year')}-${datePart('month')}-${datePart('day')}`

const territories = [
  ['1735', 'karakalpakstan', 'Qoraqalpogʻiston Respublikasi', 'Республика Каракалпакстан'],
  ['1703', 'andijan', 'Andijon viloyati', 'Андижанская область'],
  ['1706', 'bukhara', 'Buxoro viloyati', 'Бухарская область'],
  ['1708', 'jizzakh', 'Jizzax viloyati', 'Джизакская область'],
  ['1710', 'kashkadarya', 'Qashqadaryo viloyati', 'Кашкадарьинская область'],
  ['1712', 'navoi', 'Navoiy viloyati', 'Навоийская область'],
  ['1714', 'namangan', 'Namangan viloyati', 'Наманганская область'],
  ['1718', 'samarkand', 'Samarqand viloyati', 'Самаркандская область'],
  ['1722', 'surkhandarya', 'Surxondaryo viloyati', 'Сурхандарьинская область'],
  ['1724', 'syrdarya', 'Sirdaryo viloyati', 'Сырдарьинская область'],
  ['1727', 'tashkent-region', 'Toshkent viloyati', 'Ташкентская область'],
  ['1730', 'fergana', 'Fargʻona viloyati', 'Ферганская область'],
  ['1733', 'khorezm', 'Xorazm viloyati', 'Хорезмская область'],
  ['1726', 'tashkent-city', 'Toshkent shahri', 'город Ташкент'],
].map(([code, id, uz, ru]) => ({ code, id, name: { uz, ru } }))

const indicators = [
  {
    id: 'population', dataset: 246,
    title: { uz: 'Aholi soni', ru: 'Численность населения' },
    unit: { uz: 'ming kishi', ru: 'тыс. человек' },
    description: {
      uz: 'Yil boshida hududda doimiy yashovchi aholi soni. Qator soʻnggi aholi roʻyxati asosida qayta hisoblangan.',
      ru: 'Численность постоянного населения территории на начало года. Исторический ряд пересчитан с учётом последней переписи.',
    },
  },
  {
    id: 'real-income-per-capita', dataset: 403,
    title: { uz: 'Aholi jon boshiga real daromad', ru: 'Реальный доход на душу населения' },
    unit: { uz: 'ming soʻm', ru: 'тыс. сумов' },
    description: {
      uz: 'Hudud aholisining jon boshiga toʻgʻri keladigan real jami daromadi. SIAT nominal daromadni tegishli davrdagi isteʼmol narxlari indeksiga moslashtiradi.',
      ru: 'Совокупный реальный доход жителей территории в расчёте на человека. SIAT корректирует номинальный доход на индекс потребительских цен за соответствующий период.',
    },
  },
  {
    id: 'poverty-rate', dataset: 3495,
    title: { uz: 'Kambagʻallik darajasi', ru: 'Уровень бедности' },
    unit: { uz: '%', ru: '%' },
    description: {
      uz: 'Kambagʻallik chegarasidan past darajada yashovchi aholi ulushi. Milliy chegara minimal isteʼmol xarajatlari asosida belgilanadi.',
      ru: 'Доля жителей, живущих за чертой бедности. Национальный порог определяется по минимальным потребительским расходам.',
    },
  },
]

const fromCatalog = process.argv.includes('--catalog-archive')
const catalog = fromCatalog ? JSON.parse(await readFile(new URL('catalog.json', dataDir), 'utf8')) : null

async function loadRegionalExport(dataset) {
  if (!catalog) return loadSiatExport(dataset)
  const source = `https://siat.stat.uz/data/${dataset}/`
  if (!catalog.entries.some(entry => entry.source.url === source && entry.retrieved_at === retrievedAt)) {
    throw new Error(`SIAT ${dataset}: no verified catalog download for ${retrievedAt}`)
  }
  const raw = await readFile(new URL(`raw/catalog/siat-${dataset}.json`, dataDir), 'utf8')
  return { raw, rows: JSON.parse(raw)[0]?.data }
}

async function loadIndicator({ id, dataset, ...copy }) {
  const { raw, rows: sourceRows } = await loadRegionalExport(dataset)
  if (!Array.isArray(sourceRows)) throw new Error(`${id}: invalid table`)

  const rows = territories.map(({ code, id: territoryId }) => {
    const matches = sourceRows.filter((row) => row.Code === code)
    if (matches.length !== 1) throw new Error(`${id}: expected one row for ${territoryId} (${code})`)
    return { territoryId, row: matches[0] }
  })

  const periods = new Set(rows.flatMap(({ row }) => Object.keys(row).filter((key) => /^\d{4}$/.test(key))))
  const series = [...periods].sort()
    .filter((period) => rows.every(({ row }) => Number.isFinite(row[period])))
    .map((period) => ({
      period,
      values: Object.fromEntries(rows.map(({ territoryId, row }) => [territoryId, row[period]])),
    }))
  if (series.length === 0) throw new Error(`${id}: no period covers all 14 territories`)

  return {
    raw,
    snapshot: {
      id, ...copy,
      source: { name: sourceName, url: `https://siat.stat.uz/data/${dataset}/` },
      retrieved_at: retrievedAt,
      series,
    },
  }
}

async function writeAtomic(directory, name, contents) {
  const temp = new URL(`${name}.${process.pid}.tmp`, directory)
  await writeFile(temp, contents, 'utf8')
  await rename(temp, new URL(name, directory))
}

const regionalSnapshot = new URL('regions.json', dataDir)
let previous
try {
  previous = JSON.parse(await readFile(regionalSnapshot, 'utf8'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const results = await Promise.all(indicators.map(loadIndicator))
for (const { snapshot } of results) {
  const old = previous?.indicators.find(indicator => indicator.id === snapshot.id)
  if (old && snapshot.series.at(-1).period < old.series.at(-1).period) {
    throw new Error(`SIAT ${snapshot.id}: latest complete regional year moved backwards`)
  }
}
const rawDir = new URL(`raw/siat/${retrievedAt}/`, dataDir)
await mkdir(rawDir, { recursive: true })
await Promise.all(results.map(({ raw, snapshot }) => writeAtomic(rawDir, `${snapshot.id}.json`, raw)))
await writeAtomic(dataDir, 'regions.json', `${JSON.stringify({
  regions: territories.map(({ id, name }) => ({ id, name })),
  indicators: results.map(({ snapshot }) => snapshot),
}, null, 2)}\n`)

console.log(`Retrieved ${results.length} SIAT regional datasets on ${retrievedAt}.`)
