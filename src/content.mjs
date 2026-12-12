export const projectName = 'OʻzStatistika';

export const copy = {
  uz: {
    title: 'Oʻzbekiston raqamlarda',
    description: 'Aholi, iqtisodiyot va ijtimoiy soha koʻrsatkichlarini yillar va hududlar boʻyicha taqqoslang.',
    searchHint: 'Masalan, inflyatsiya yoki USD kursi',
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
    disclaimer: 'Mustaqil loyiha. Har bir koʻrsatkich uchun manba va kuzatuv davri berilgan.',
    skip: 'Asosiy mazmunga oʻtish',
    language: 'Sahifa tili',
    theme: 'Rang mavzusini almashtirish',
    chartTitle: 'Davrlar boʻyicha oʻzgarish',
    themeNames: { population: 'Aholi', gdp: 'Iqtisodiyot', inflation: 'Narxlar' },
  },
  ru: {
    title: 'Узбекистан в цифрах',
    description: 'Сравнивайте показатели населения, экономики и социальной сферы по годам и регионам.',
    searchHint: 'Например, инфляция или курс USD',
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
    disclaimer: 'Независимый проект. У каждого показателя указаны источник и период наблюдения.',
    skip: 'Перейти к основному содержимому',
    language: 'Язык страницы',
    theme: 'Переключить цветовую тему',
    chartTitle: 'Динамика по периодам',
    themeNames: { population: 'Население', gdp: 'Экономика', inflation: 'Цены' },
  },
};

// Some browsers omit Uzbek ICU data and silently switch separators to English.
export const numberLocale = {
  uz: Intl.NumberFormat.supportedLocalesOf(['uz-Latn-UZ'])[0] || 'ru-RU',
  ru: 'ru-RU',
};
const formats = Object.fromEntries(Object.entries({ uz: 'uz-Latn-UZ', ru: 'ru-RU' }).map(([lang, locale]) => [lang, {
  value: new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits: 2 }),
  change: new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits: 2, signDisplay: 'exceptZero' }),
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
  if (lang === 'uz') {
    const [year,month,day] = period.split('-');
    if (day) return [day,month,year].join('.');
    const label = 'yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' ')[Number(month)-1];
    return year + '-yil ' + label;
  }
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
