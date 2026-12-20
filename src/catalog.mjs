export const catalogCopy = {
  en: {
    title:'Statistics catalogue',
    description:'Official statistics for Uzbekistan. Each indicator shows its latest published figure unless you select a year.',
    categories:{ population:'Population', economy:'Economy', prices:'Prices and exchange rates', labor:'Labour market', wages:'Wages by industry', trade:'Trade', social:'Social indicators', health:'Health', education:'Education', digital:'Digital access', environment:'Environment and energy' },
    search:'Search the catalogue', download:'Download selection as CSV', unavailable:'No data for that year. Choose another year.',
    fallback:'Could not load updates. Showing the last saved data.', periodLabel:'Observation period', dataCoverage:'Available data',
    explore:'Selected point', goRegion:'Compare regions', reset:'Clear filters', category:'Topic', allCategories:'All topics',
    indicator:'Indicator', year:'Year', latest:'Latest figures', latestFigure:'Latest value', allYears:'All years', found:count => `${count} indicator${count === 1 ? '' : 's'}`,
    noResults:'No data match these filters.', latestInYear:'Latest figure in the selected year', missingYear:'No figures available for this year.',
    history:'Historical data', compareYears:'Compare years', compareWith:'Compare with', noComparison:'No comparison',
    comparisonPeriod:'Most recent period available in both years', noCommonPeriod:'The two years have no matching periods.',
    difference:'Change', relativeChange:'Percentage change', percentagePoints:'percentage points', downloadComparison:'Download comparison as CSV',
  },
  ru: {
    title: 'Каталог статистики',
    description: 'Показатели Узбекистана по данным официальных источников. По умолчанию показано последнее опубликованное наблюдение для каждого ряда.',
    categories: { population: 'Население', economy: 'Экономика', prices: 'Цены и курсы', labor: 'Рынок труда', wages: 'Зарплаты по отраслям', trade: 'Торговля', social: 'Социальная сфера', health:'Здоровье', education:'Образование', digital:'Связь и интернет', environment:'Природа и энергия' },
    search: 'Поиск по каталогу',
    download: 'Скачать выборку в CSV',
    unavailable: 'Запрошенный год недоступен. Проверьте выбранный период.',
    fallback: 'Новые данные загрузить не удалось. Показан сохранённый набор.',
    periodLabel: 'Период наблюдений',
    dataCoverage: 'Доступные данные',
    explore: 'Значение на графике',
    goRegion: 'Сравнить по регионам',
    reset: 'Сбросить фильтры',
    category: 'Тема',
    allCategories: 'Все темы',
    indicator: 'Показатель',
    year: 'Год',
    latest: 'Последние наблюдения', latestFigure: 'Последнее значение',
    allYears: 'Все годы',
    found: count => `Показателей: ${count}`,
    noResults: 'Для выбранных условий данных нет.',
    latestInYear: 'Последнее значение за выбранный год',
    missingYear: 'За выбранный год наблюдений нет.',
    history: 'История показателя',
    compareYears: 'Сравнить годы',
    compareWith: 'Год для сравнения',
    noComparison: 'Без сравнения',
    comparisonPeriod: 'Последний совпадающий период в выбранных годах',
    noCommonPeriod: 'В этих годах нет наблюдений за совпадающий период.',
    difference: 'Разница',
    relativeChange: 'Изменение в процентах',
    percentagePoints: 'п. п.',
    downloadComparison: 'Скачать сравнение в CSV',
  },
  uz: {
    title: 'Statistika katalogi', latestFigure: 'Soʻnggi qiymat',
    description: 'Rasmiy manbalardagi Oʻzbekiston koʻrsatkichlari. Dastlab har bir qatorning eng soʻnggi eʼlon qilingan qiymati koʻrsatiladi.',
    categories: { population: 'Aholi', economy: 'Iqtisodiyot', prices: 'Narxlar va kurslar', labor: 'Mehnat bozori', wages: 'Tarmoqlar boʻyicha ish haqi', trade: 'Savdo', social: 'Ijtimoiy soha', health:'Salomatlik', education:'Taʼlim', digital:'Aloqa va internet', environment:'Tabiat va energiya' },
    search: 'Katalogdan qidirish',
    download: 'Tanlangan maʼlumotlarni CSV formatida yuklab olish',
    unavailable: 'Soʻralgan yil uchun maʼlumot yoʻq. Tanlangan davrni tekshiring.',
    fallback: 'Yangi maʼlumotlarni yuklab boʻlmadi. Saqlangan maʼlumotlar koʻrsatilmoqda.',
    periodLabel: 'Kuzatuv davri',
    dataCoverage: 'Mavjud maʼlumotlar',
    explore: 'Grafikdagi qiymat',
    goRegion: 'Hududlar boʻyicha taqqoslash',
    reset: 'Filtrlarni tozalash',
    category: 'Mavzu',
    allCategories: 'Barcha mavzular',
    indicator: 'Koʻrsatkich',
    year: 'Yil',
    latest: 'Soʻnggi kuzatuvlar',
    allYears: 'Barcha yillar',
    found: count => `Koʻrsatkichlar: ${count}`,
    noResults: 'Tanlangan shartlarga mos maʼlumot yoʻq.',
    latestInYear: 'Tanlangan yildagi soʻnggi kuzatuv',
    missingYear: 'Tanlangan yil uchun kuzatuvlar yoʻq.',
    history: 'Koʻrsatkich tarixi',
    compareYears: 'Yillarni taqqoslash',
    compareWith: 'Taqqoslash uchun yil',
    noComparison: 'Taqqoslashsiz',
    comparisonPeriod: 'Tanlangan yillardagi eng soʻnggi mos davr',
    noCommonPeriod: 'Bu yillarda bir xil davrga tegishli kuzatuvlar yoʻq.',
    difference: 'Farq',
    relativeChange: 'Bazaga nisbatan foizda',
    percentagePoints: 'foiz bandi',
    downloadComparison: 'Taqqoslashni CSV formatida yuklab olish',
  },
};

export function getYears(entries) {
  return [...new Set(entries.flatMap(entry => entry.series.map(point => point.period.slice(0, 4))))].sort().reverse();
}

export function rowsForYear(series, year) {
  return year ? series.filter(point => point.period.startsWith(year)) : series;
}

// Only describe gaps inside annual coverage. Monthly and quarterly series
// have separate period rules in the chart.
export function annualGaps(series) {
  if (series[0]?.period.length !== 4) return '';
  const ranges = [];
  for (let i = 1; i < series.length; i++) {
    const from = Number(series[i-1].period) + 1;
    const to = Number(series[i].period) - 1;
    if (from <= to) ranges.push(from === to ? String(from) : from + '–' + to);
  }
  return ranges.join(', ');
}

export function latestObservationsByYear(series) {
  const points = new Map();
  for (const point of series) points.set(point.period.slice(0, 4), point);
  return [...points.values()];
}

const feedBase = 'https://raw.githubusercontent.com/uzbtigersbox-lab/uz-stat/statistics-data/data/';

export async function fetchStatisticsSnapshot(filename) {
  try {
    const response = await fetch(feedBase + filename, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedCatalog(view) {
  const snapshot = await fetchStatisticsSnapshot(`catalog-${view}.json`);
  return Array.isArray(snapshot?.entries) ? snapshot.entries : [];
}

export async function fetchPublishedSeries(id) {
  const snapshot = await fetchStatisticsSnapshot(`catalog-series/${encodeURIComponent(id)}.json`);
  return snapshot?.id === id ? [snapshot] : [];
}

export function setCsvDownload(link, filename, rows) {
  const url = URL.createObjectURL(new Blob([rows.join('\r\n') + '\r\n'], { type: 'text/csv' }));
  if (link.href.startsWith('blob:')) URL.revokeObjectURL(link.href);
  link.href = url;
  link.download = filename;
}


export function isPeriod(value, length = value?.length) {
  if (typeof value !== 'string' || value.length !== length ||
      !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value)) return false;
  const day = length === 4 ? value + '-01-01' : length === 7 ? value + '-01' : value;
  const date = new Date(day + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

export function applyPublishedEntries(entries, published, { annualIndex = false } = {}) {
  const current = new Map(published.map(entry => [entry?.id, entry]));
  return entries.map(entry => {
    const candidate = current.get(entry.id);
    if (!candidate || !isPeriod(candidate.retrieved_at, 10) || candidate.retrieved_at < entry.retrieved_at ||
        (entry.source_updated_at && (!isPeriod(candidate.source_updated_at, 10) ||
          candidate.source_updated_at < entry.source_updated_at)) ||
        !Array.isArray(candidate.series) || !candidate.series.every((point, index) =>
          point && isPeriod(point.period, entry.series[0].period.length) &&
          (entry.frequency !== 'quarterly' || ['03', '06', '09', '12'].includes(point.period.slice(-2))) &&
          Number.isFinite(point.value) && (!index || point.period > candidate.series[index - 1].period)) ||
        !(candidate.series.at(-1)?.period >= entry.series.at(-1).period) ||
        !hasAllPeriods(entry.series, candidate.series, annualIndex)) {
      return entry;
    }
    const unchanged = entry.series.length === candidate.series.length && entry.series.every((point, index) =>
      point.period === candidate.series[index].period && point.value === candidate.series[index].value);
    if (unchanged && entry.retrieved_at === candidate.retrieved_at &&
        entry.source_updated_at === candidate.source_updated_at) return entry;
    return { ...entry, ...(entry.source_updated_at && {source_updated_at:candidate.source_updated_at}), series: unchanged ? entry.series : candidate.series, retrieved_at: candidate.retrieved_at };
  });
}

export function writeCatalogQuery(values) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.replaceState(null, '', url);
  for (const link of document.querySelectorAll('.languages a')) {
    const destination = new URL(link.href);
    destination.search = url.search;
    link.href = destination.href;
  }
}

// A successful response can still be a truncated export. Keep the verified history intact.
export function hasAllPeriods(previous, next, annualIndex = false) {
  if (next.length < previous.length) return false;
  // The index keeps a single observation per year. A newer month can replace that year's value.
  if (annualIndex) {
    const periods = new Map(next.map(row => [row.period.slice(0, 4), row.period]));
    return periods.size === next.length && previous.every(row => periods.get(row.period.slice(0, 4)) >= row.period);
  }
  const periods = new Set(next.map(row => row.period));
  return previous.every(row => periods.has(row.period));
}

const aliases = {
  'siat-inflation': 'инфляция ИПЦ inflyatsiya INI CPI inflation',
  'siat-food-inflation': 'инфляция продовольствие inflyatsiya oziq-ovqat CPI',
  'siat-quarterly-gdp-ytd': 'номинальный ВВП GDP',
  'siat-gdp': 'номинальный ВВП GDP',
};

export function normalizeSearch(text) {
  return text.normalize('NFC').toLowerCase().replace(/[ʻʼ’‘`']/g, '').replaceAll('ё', 'е').trim();
}

export function searchTerms({ id, category, title, unit, source }) {
  return normalizeSearch([id, title.ru, title.uz, title.en, unit.ru, unit.uz, unit.en, source.name.ru, source.name.uz, source.name.en,
    catalogCopy.en.categories[category],
    catalogCopy.uz.categories[category], catalogCopy.ru.categories[category], aliases[id],
    source.id === 'cbu' ? 'курс валют валюта обмен valyuta kursi currency exchange rate currencies' : '',
    (id.includes('-wage')) ? 'salary salaries wages pay' : '',
    id.endsWith('-population') ? 'жители жителей численность населения человек aholi soni kishi residents inhabitants' : '',
    id.endsWith('-inflation') ? 'инфляция ИПЦ inflyatsiya CPI inflation' : '',
  ].join(' '));
}

export function selectionCsv(rows, lang) {
  const quote = value => `"${String(value).replaceAll('"', '""')}"`;
  return ['id,indicator,period,value,unit,source,retrieved_at', ...rows.map(({ entry, point }) =>
    [entry.id, quote(entry.title[lang]), point.period, point.value, quote(entry.unit[lang]),
      quote(entry.source.url), entry.retrieved_at].join(','))];
}
