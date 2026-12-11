export const projectName = 'OʻzStatistika';

export const copy = {
  uz: {
    title: 'Oʻzbekiston raqamlarda',
    description: 'Aholi, iqtisodiyot va narxlar boʻyicha asosiy koʻrsatkichlar. Rasmiy manbalardan olingan maʼlumotlarni taqqoslang va CSV formatida yuklab oling.',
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
    sourceIntro: 'Qiymatlar Oʻzbekiston Respublikasi Milliy statistika qoʻmitasining ochiq maʼlumotlaridan olingan. Har bir koʻrsatkich yonida asl jadval va yuklab olingan sana berilgan.',
    sourceCatalog: 'SIAT katalogi',
    sourceReport: 'Metodologiya va birliklar uchun koʻrsatkichning SIAT sahifasiga qarang.',
    disclaimer: 'Norasmiy loyiha. Maʼlumotlar ochiq rasmiy manbalardan olingan. Asl manbalarni tekshiring.',
    skip: 'Asosiy mazmunga oʻtish',
    language: 'Sahifa tili',
    theme: 'Rang mavzusini almashtirish',
    chartTitle: 'Davrlar boʻyicha oʻzgarish',
    themeNames: { population: 'Aholi', gdp: 'Iqtisodiyot', inflation: 'Narxlar' },
  },
  ru: {
    title: 'Узбекистан в цифрах',
    description: 'Ключевые показатели населения, экономики и цен. Сравнивайте данные из официальных источников и скачивайте их в CSV.',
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
    sourceIntro: 'Значения взяты из открытых данных Национального комитета Республики Узбекистан по статистике. Для каждого показателя указаны исходная таблица и дата выгрузки.',
    sourceCatalog: 'Каталог SIAT',
    sourceReport: 'Методику расчёта и единицы измерения можно уточнить на странице показателя в SIAT.',
    disclaimer: 'Неофициальный проект. Данные взяты из открытых официальных источников. Сверяйтесь с первоисточником.',
    skip: 'Перейти к основному содержимому',
    language: 'Язык страницы',
    theme: 'Переключить цветовую тему',
    chartTitle: 'Динамика по периодам',
    themeNames: { population: 'Население', gdp: 'Экономика', inflation: 'Цены' },
  },
};

const formats = Object.fromEntries(Object.entries({ uz: 'uz-Latn-UZ', ru: 'ru-RU' }).map(([lang, locale]) => [lang, {
  value: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
  change: new Intl.NumberFormat(locale, { maximumFractionDigits: 2, signDisplay: 'exceptZero' }),
  month: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: 'long' }),
  day: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }),
}]));

export function formatValue(value, lang) {
  return (formats[lang] ?? formats.ru).value.format(value);
}

export function formatChange(value, lang) {
  return (formats[lang] ?? formats.ru).change.format(value);
}

export function formatPeriod(period, lang) {
  if (period.length === 4) return period;
  const date = new Date(`${period.length === 7 ? `${period}-01` : period}T00:00:00Z`);
  const format = formats[lang] ?? formats.ru;
  return (period.length === 7 ? format.month : format.day).format(date);
}

export function formatObservationPeriod(period, lang, frequency) {
  if (frequency !== 'quarterly') return formatPeriod(period, lang);
  const year = period.slice(0, 4);
  const quarter = ['I', 'II', 'III', 'IV'][Math.ceil(Number(period.slice(5, 7)) / 3) - 1];
  return lang === 'ru' ? `${quarter} квартал ${year}` : `${year}-yil ${quarter} chorak`;
}
