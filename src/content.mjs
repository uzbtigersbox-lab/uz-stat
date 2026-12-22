export const projectName = 'OʻzStatistika';

export const copy = {
  en: {
    title:'Uzbekistan in numbers',
    description:'Compare population, economic and social statistics across years and regions of Uzbekistan.',
    searchHint:'Inflation, USD rate', searchButton:'Search', topics:'Statistics by topic',
    overview:'Sections', archive:'Athletes and medals', yearChange:'compared with the same period last year',
    details:'History and comparisons', sourcesPage:'Sources and methods', home:'Home', indicators:'Indicators',
    catalog:'Statistics catalogue', navigation:'Main navigation', regions:'Regions', compareRegions:'Compare regions',
    sources:'Sources', openData:'Open data', browse:'Browse indicators', highlights:'Key indicators',
    highlightsNote:'Latest figures and changes over time.', viewData:'Data table', indicatorDetails:'About this indicator',
    period:'Period', value:'Value', retrieved:'Retrieved', source:'Source', download:'Download CSV',
    sourceIntro:'We check the National Statistics Committee, Central Bank and World Bank daily. We update sports results separately using Olympedia and IPC archives.',
    disclaimer:'An independent project, not affiliated with any government body. Each indicator includes its source and observation period.',
    skip:'Skip to content', language:'Language', theme:'Switch colour theme', chartTitle:'Change over time',
    themeNames:{ population:'Population', gdp:'Economy', inflation:'Prices' },
  },
  uz: {
    title: 'Oʻzbekiston raqamlarda',
    description: 'Aholi, iqtisodiyot va ijtimoiy soha koʻrsatkichlarini yillar va hududlar boʻyicha taqqoslang.',
    searchHint: 'Inflyatsiya, USD kursi',
    searchButton: 'Qidirish',
    topics: 'Mavzular boʻyicha',
    overview: 'Boʻlimlar',
    archive: 'Sportchilar va medallar',
    yearChange: 'bir yil oldingi shu davrga nisbatan',
    details: 'Tarix va taqqoslash',
    sourcesPage: 'Manbalar va hisoblash usullari',
    home: 'Bosh sahifa',
    indicators: 'Koʻrsatkichlar',
    catalog: 'Statistika katalogi',
    navigation: 'Asosiy navigatsiya',
    regions: 'Hududlar',
    compareRegions: 'Hududlarni taqqoslash',
    sources: 'Manbalar',
    openData: 'Ochiq maʼlumotlar',
    browse: 'Koʻrsatkichlarni koʻrish',
    highlights: 'Asosiy koʻrsatkichlar',
    highlightsNote: 'Soʻnggi eʼlon qilingan qiymatlar va mavjud davrlardagi oʻzgarishlar.',
    viewData: 'Qiymatlar jadvali',
    indicatorDetails: 'Koʻrsatkich haqida',
    period: 'Davr',
    value: 'Qiymat',
    retrieved: 'Yuklab olingan sana',
    source: 'Manba',
    download: 'CSV yuklab olish',
    sourceIntro: 'Milliy statistika qoʻmitasi, Markaziy bank va Jahon bankining ochiq maʼlumotlari har kuni tekshiriladi. Sport natijalari Olympedia va IPC arxivlari asosida alohida yangilanadi.',
    disclaimer: 'Mustaqil loyiha, davlat organlariga aloqador emas. Har bir koʻrsatkich uchun manba va kuzatuv davri berilgan.',
    skip: 'Asosiy mazmunga oʻtish',
    language: 'Sahifa tili',
    theme: 'Rang mavzusini almashtirish',
    chartTitle: 'Davrlar boʻyicha oʻzgarish',
    themeNames: { population: 'Aholi', gdp: 'Iqtisodiyot', inflation: 'Narxlar' },
  },
  ru: {
    title: 'Узбекистан в цифрах',
    description: 'Сравнивайте показатели населения, экономики и социальной сферы по годам и регионам.',
    searchHint: 'Инфляция, курс USD',
    searchButton: 'Найти',
    topics: 'Статистика по темам',
    overview: 'Разделы сайта',
    archive: 'Спортсмены и медали',
    yearChange: 'к тому же периоду годом ранее',
    details: 'История и сравнение',
    sourcesPage: 'Источники и методика',
    home: 'Главная',
    indicators: 'Показатели',
    catalog: 'Каталог статистики',
    navigation: 'Основная навигация',
    regions: 'Регионы',
    compareRegions: 'Сравнить регионы',
    sources: 'Источники',
    openData: 'Открытые данные',
    browse: 'Смотреть показатели',
    highlights: 'Главные показатели',
    highlightsNote: 'Последние опубликованные значения и динамика за доступный период.',
    viewData: 'Таблица значений',
    indicatorDetails: 'Подробнее о показателе',
    period: 'Период',
    value: 'Значение',
    retrieved: 'Дата выгрузки',
    source: 'Источник',
    download: 'Скачать CSV',
    sourceIntro: 'Ежедневно проверяем данные Национального комитета по статистике, Центрального банка и Всемирного банка. Спортивные результаты обновляем отдельно по архивам Olympedia и IPC.',
    disclaimer: 'Независимый проект, не связанный с государственными органами. У каждого показателя указаны источник и период наблюдения.',
    skip: 'Перейти к основному содержимому',
    language: 'Язык страницы',
    theme: 'Переключить цветовую тему',
    chartTitle: 'Динамика по периодам',
    themeNames: { population: 'Население', gdp: 'Экономика', inflation: 'Цены' },
  },
};

// Keep grouped numbers identical after hydration even where Uzbek ICU uses US separators.
export const numberLocale = {
  en: 'en-GB',
  uz: 'ru-RU',
  ru: 'ru-RU',
};
const locales = { en:'en-GB', uz:'uz-Latn-UZ', ru:'ru-RU' };
const makers = {
  value:lang => new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits: 2 }),
  change:lang => new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits: 2, signDisplay: 'exceptZero' }),
  month:lang => new Intl.DateTimeFormat(locales[lang], { timeZone: 'UTC', year: 'numeric', month: 'long' }),
  day:lang => new Intl.DateTimeFormat(locales[lang], { timeZone: 'UTC', year: 'numeric', month: lang === 'en' ? 'short' : '2-digit', day: lang === 'en' ? 'numeric' : '2-digit' }),
};
// Formatters are slow to create on phones, so each one is made on first use.
const made = new Map();
function formatter(kind, lang) {
  const key = kind + (Object.hasOwn(locales, lang) ? lang : 'ru');
  if (!made.has(key)) made.set(key, makers[kind](key.slice(kind.length)));
  return made.get(key);
}

export function formatValue(value, lang) {
  return formatter('value', lang).format(value);
}

export function formatChange(value, lang) {
  return formatter('change', lang).format(value);
}

export function formatPeriod(period, lang) {
  if (period.length === 4) return period;
  if (lang === 'uz') {
    const [year,month,day] = period.split('-');
    if (day) return [day,month,year].join('.');
    const label = 'yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' ')[Number(month)-1];
    return year + '-yil ' + label;
  }
  const date = new Date(`${period.length === 7 ? `${period}-01` : period}T00:00:00Z`);
  return formatter(period.length === 7 ? 'month' : 'day', lang).format(date);
}

export function formatObservationPeriod(period, lang, frequency) {
  if (frequency !== 'quarterly') return formatPeriod(period, lang);
  const year = period.slice(0, 4);
  if (lang === 'en') return `Q${Math.ceil(Number(period.slice(5, 7)) / 3)} ${year}`;
  const quarter = ['I', 'II', 'III', 'IV'][Math.ceil(Number(period.slice(5, 7)) / 3) - 1];
  return lang === 'ru' ? `${quarter} квартал ${year}` : `${year}-yil ${quarter} chorak`;
}
