import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'

import { loadSiatExport } from './catalog-siat.mjs'
import { definitions } from './catalog-siat-definitions.mjs'
import { hasAllPeriods, isPeriod } from '../src/catalog.mjs'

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

// Include only audited, annual SOATO tables. The country and the regions share the
// same underlying download, unit and period. GRP is the regional counterpart of GDP.
const descriptions = {
  population: {
    uz: 'Yil boshidagi doimiy aholi soni. 2010–2026-yillar maʼlumotlari 2026-yilgi aholini roʻyxatga olish natijalari asosida yangilangan.',
    ru: 'Численность постоянного населения на начало года. Ряд за 2010–2026 годы пересчитан по итогам переписи 2026 года.',
  },
  'urban-population': {
    uz: 'Yil boshida shaharlarda doimiy yashovchi aholi soni.',
    ru: 'Число постоянных жителей городских населённых пунктов на начало года.',
  },
  'rural-population': {
    uz: 'Yil boshida qishloqlarda doimiy yashovchi aholi soni. Toshkent shahri alohida hudud sifatida koʻrsatiladi.',
    ru: 'Число постоянных жителей сельской местности на начало года. Ташкент учитывается отдельно от Ташкентской области.',
  },
  births: {
    uz: 'Yil davomida tirik tugʻilgan bolalar soni.',
    ru: 'Число детей, родившихся живыми в течение года.',
  },
  deaths: {
    uz: 'Yil davomida vafot etganlar soni.',
    ru: 'Число умерших в течение года.',
  },
  'life-expectancy': {
    uz: 'Yosh guruhlari boʻyicha oʻlim darajasi shu yilgi holatda saqlansa, yangi tugʻilgan chaqaloq oʻrtacha necha yil yashashi kutiladi.',
    ru: 'Среднее число лет, которое прожил бы новорождённый при сохранении возрастных уровней смертности выбранного года.',
  },
  'gdp-per-capita': {
    uz: 'Yalpi hududiy mahsulotning joriy narxlardagi hajmi hududning oʻrtacha yillik aholisi soniga boʻlinadi.',
    ru: 'Валовой региональный продукт в текущих ценах делится на среднегодовую численность населения региона.',
  },
  'small-business-value-added': null,
  'trade-turnover': null,
  'average-wage': {
    uz: 'Hududdagi xodimlarga hisoblangan oʻrtacha oylik nominal ish haqi. Narxlar oʻzgarishiga tuzatish kiritilmagan.',
    ru: 'Средняя начисленная зарплата за месяц в номинальном выражении, без поправки на изменение цен.',
  },
  'real-income-per-capita': {
    uz: 'Aholi jon boshiga toʻgʻri keladigan yillik jami daromad isteʼmol narxlari indeksiga moslashtirilgan.',
    ru: 'Годовой совокупный доход на человека с поправкой на индекс потребительских цен.',
  },
  employment: {
    uz: 'Hudud iqtisodiyotida band boʻlgan aholi soni.',
    ru: 'Численность населения, занятого в экономике региона.',
  },
  unemployment: {
    uz: 'Ishsizlarning ishchi kuchidagi ulushi.',
    ru: 'Доля безработных в составе рабочей силы региона.',
  },
  'poverty-rate': {
    uz: 'Minimal isteʼmol xarajatlari asosida belgilangan kambagʻallik chegarasidan past daromadga ega aholi ulushi.',
    ru: 'Доля жителей с доходами ниже национальной черты бедности, определённой по минимальным потребительским расходам.',
  },
  'preschool-coverage': null,
  'school-students': {
    uz: 'Hududdagi umumtaʼlim tashkilotlarida taʼlim olayotgan oʻquvchilar soni.',
    ru: 'Число учащихся общеобразовательных организаций региона.',
  },
  'higher-education-students': {
    uz: 'Hududdagi oliy taʼlim tashkilotlarida tahsil olayotgan talabalar soni. SIAT jadvalida Navoiy viloyati uchun 1990 va 1991-yillarda nol koʻrsatilgan.',
    ru: 'Число студентов вузов региона. За 1990 и 1991 годы в таблице SIAT для Навоийской области стоит ноль.',
  },
  'higher-education-graduates': {
    uz: 'SIAT oʻquv yili boshida bitiruvchilar sonini eʼlon qiladi. Navoiy viloyati uchun 1990 va 1991-yillarda nol koʻrsatilgan.',
    ru: 'SIAT публикует число выпускников на начало учебного года. За 1990 и 1991 годы для Навоийской области указан ноль.',
  },
  physicians: {
    uz: 'Har 10 ming aholiga toʻgʻri keladigan shifokorlar soni.',
    ru: 'Число врачей в расчёте на 10 тысяч жителей региона.',
  },
  'hospital-beds': {
    uz: 'Har 10 ming aholiga toʻgʻri keladigan shifoxona oʻrinlari soni.',
    ru: 'Число больничных коек в расчёте на 10 тысяч жителей региона.',
  },
  'housing-area-per-capita': null,
}

const indicators = Object.entries(descriptions).map(([id, description]) => {
  const definition = definitions.find(item => item.id === id)
  if (!definition || definition.frequency || definition.monthly || definition.indexToChange ||
      !(description ?? definition.notes)) {
    throw new Error(`Expected an annual SIAT definition for ${id}`)
  }
  const { dataset, title, unit, notes } = definition
  return {
    id, dataset, unit,
    title: id === 'gdp-per-capita'
      ? { uz: 'Aholi jon boshiga yalpi hududiy mahsulot', ru: 'ВРП на душу населения' }
      : title,
    description: description ?? notes,
  }
})

const fromCatalog = process.argv.includes('--catalog-archive')
const catalog = fromCatalog ? JSON.parse(await readFile(new URL('catalog.json', dataDir), 'utf8')) : null

async function loadRegionalExport(id, dataset) {
  if (!catalog) return { ...await loadSiatExport(dataset), date: retrievedAt }
  const source = `https://siat.stat.uz/data/${dataset}/`
  const entry = catalog.entries.find(item => item.id === `siat-${id}` && item.source.url === source)
  if (!entry || !isPeriod(entry.retrieved_at, 10) || entry.retrieved_at > retrievedAt) {
    throw new Error(`SIAT ${dataset}: no verified catalog download`)
  }
  const raw = await readFile(new URL(`raw/catalog/siat-${dataset}.json`, dataDir), 'utf8')
  const rows = JSON.parse(raw)[0]?.data
  const national = rows?.filter(row => row.Code === '1700')
  if (national?.length !== 1 || !entry.series.length ||
      entry.series.some(({ period, value }) => national[0][period] !== value)) {
    throw new Error(`SIAT ${dataset}: archive does not match the verified national series`)
  }
  return { rows, date: entry.retrieved_at }
}

async function loadIndicator({ id, dataset, ...copy }) {
  const { raw, rows: sourceRows, date } = await loadRegionalExport(id, dataset)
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
      values: Object.fromEntries(rows.map(({ territoryId, row }) => {
        const value = row[period]
        if (value < 0 || (copy.unit.ru === '%' && value > 100)) {
          throw new Error(`SIAT ${id}: invalid value for ${territoryId} in ${period}`)
        }
        return [territoryId, value]
      })),
    }))
  if (series.length === 0) throw new Error(`${id}: no period covers all 14 territories`)

  return {
    raw,
    snapshot: {
      id, ...copy,
      source: { name: sourceName, url: `https://siat.stat.uz/data/${dataset}/` },
      retrieved_at: date,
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

const results = []
for (let index = 0; index < indicators.length; index += 3) {
  results.push(...await Promise.all(indicators.slice(index, index + 3).map(loadIndicator)))
}
for (const { snapshot } of results) {
  const old = previous?.indicators.find(indicator => indicator.id === snapshot.id)
  if (old && (snapshot.retrieved_at < old.retrieved_at || !hasAllPeriods(old.series, snapshot.series))) {
    throw new Error(`SIAT ${snapshot.id}: regional history is older or missing a previously complete year`)
  }
}
// In the daily workflow the raw export is already preserved in the catalog archive.
if (!catalog) {
  const rawDir = new URL(`raw/siat/${retrievedAt}/`, dataDir)
  await mkdir(rawDir, { recursive: true })
  await Promise.all(results.map(({ raw, snapshot }) => writeAtomic(rawDir, `${snapshot.id}.json`, raw)))
}
await writeAtomic(dataDir, 'regions.json', `${JSON.stringify({
  regions: territories.map(({ id, name }) => ({ id, name })),
  indicators: results.map(({ snapshot }) => snapshot),
})}\n`)

console.log(`Verified ${results.length} SIAT regional datasets on ${retrievedAt}.`)
