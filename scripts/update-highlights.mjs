import { mkdir, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const sourceHost = 'https://api.siat.stat.uz'
const sourceName = {
  uz: 'Oʻzbekiston Milliy statistika qoʻmitasi (SIAT)',
  ru: 'Национальный комитет Узбекистана по статистике (SIAT)',
}

const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
}).formatToParts(new Date())
const datePart = (type) => dateParts.find((part) => part.type === type).value
const retrievedAt = `${datePart('year')}-${datePart('month')}-${datePart('day')}`

const indicators = [
  {
    id: 'population', dataset: 246, rowCode: '1700',
    title: { uz: 'Aholi soni', ru: 'Численность населения' },
    unit: { uz: 'ming kishi', ru: 'тыс. человек' },
    description: {
      uz: 'Yil boshida Oʻzbekistonda doimiy yashovchi aholi soni. Qator soʻnggi aholi roʻyxati asosida qayta hisoblangan.',
      ru: 'Число постоянных жителей Узбекистана на начало года. Исторический ряд пересчитан с учётом последней переписи.',
    },
  },
  {
    id: 'gdp', dataset: 1920, rowCode: '1700',
    title: { uz: 'Nominal YaIM', ru: 'Номинальный ВВП' },
    unit: { uz: 'mlrd soʻm', ru: 'млрд сумов' },
    description: {
      uz: 'Mamlakatda ishlab chiqarilgan yakuniy tovar va xizmatlarning yillik qiymati. Joriy narxlar qoʻllanadi, shuning uchun narxlar oʻzgarishi ham koʻrsatkichga taʼsir qiladi. 2010-yilgacha ayrim yillar boʻyicha maʼlumot berilgan.',
      ru: 'Стоимость конечных товаров и услуг, произведённых в стране за год. Показатель рассчитан в текущих ценах, поэтому на него влияет изменение цен. До 2010 года значения доступны только за отдельные годы.',
    },
  },
  {
    id: 'inflation', dataset: 4689, rowCode: '1',
    title: { uz: 'Yillik inflyatsiya', ru: 'Годовая инфляция' },
    unit: { uz: '%', ru: '%' },
    description: {
      uz: 'Isteʼmol savatidagi tovar va xizmatlar narxi oʻtgan yilning shu oyiga nisbatan qancha oʻzgargani. Foizdagi oʻzgarishni olish uchun isteʼmol narxlari indeksidan 100 ayiriladi.',
      ru: 'Изменение цен на потребительскую корзину к тому же месяцу прошлого года. Чтобы получить изменение в процентах, из индекса потребительских цен вычитается 100.',
    },
  },
]

async function fetchText(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.text()
}

async function loadIndicator({ id, dataset, rowCode, ...copy }) {
  const endpoint = `${sourceHost}/sdmx/${dataset}/table/download/?download_format=json`
  const download = JSON.parse(await fetchText(endpoint))
  const dataUrl = new URL(download.file)
  if (dataUrl.origin !== sourceHost) throw new Error(`${id}: unexpected download host`)

  const raw = await fetchText(dataUrl)
  const rows = JSON.parse(raw)[0]?.data
  const row = rows?.find((entry) => entry.Code === rowCode)
  if (!row) throw new Error(`${id}: source no longer contains row ${rowCode}`)

  const inflation = id === 'inflation'
  const periodPattern = inflation ? /^\d{4}-M(?:0[1-9]|1[0-2])$/ : /^\d{4}$/
  const series = Object.entries(row)
    .filter(([period]) => periodPattern.test(period))
    .map(([period, value]) => {
      if (!Number.isFinite(value)) throw new Error(`${id}: invalid value for ${period}`)
      return {
        period: period.replace('-M', '-'),
        value: inflation ? Number((value - 100).toFixed(2)) : value,
      }
    })
    .sort((a, b) => a.period.localeCompare(b.period))

  if (series.length < 5) throw new Error(`${id}: insufficient observations`)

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

async function writeAtomic(relativePath, contents) {
  const path = fileURLToPath(new URL(relativePath, import.meta.url))
  await mkdir(dirname(path), { recursive: true })
  const tempPath = `${path}.${process.pid}.tmp`
  await writeFile(tempPath, contents, 'utf8')
  await rename(tempPath, path)
}

const results = await Promise.all(indicators.map(loadIndicator))
await Promise.all(results.map(({ raw, snapshot }) =>
  writeAtomic(`../data/raw/siat/${retrievedAt}/${snapshot.id}.json`, raw)))
await writeAtomic('../data/highlights.json', `${JSON.stringify({
  indicators: results.map(({ snapshot }) => snapshot),
}, null, 2)}\n`)

console.log(`Retrieved ${results.length} SIAT datasets on ${retrievedAt}.`)
