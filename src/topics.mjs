// Topic pages: a short introduction, four headline series and, where parts can be compared, a bar chart.

const text = (ru, uz, en) => ({ ru, uz, en });

export const topicPages = {
  population:{
    intro:text('Сколько людей живёт в Узбекистане, где они живут, сколько детей рождается и как меняется возраст населения.', 'Oʻzbekistonda qancha odam yashaydi, ular qayerda istiqomat qiladi, qancha bola tugʻiladi va aholi yoshi qanday oʻzgarmoqda.', 'How many people live in Uzbekistan, where they live, how many children are born and how the age structure is changing.'),
    lead:['siat-quarterly-population', 'siat-births', 'siat-life-expectancy', 'calc-urban-share'],
    chart:{ title:text('Возраст населения', 'Aholi yoshi', 'Population by age'), ids:['wdi-age-0-14', 'wdi-age-15-64', 'wdi-age-65-plus'], names:[text('До 15 лет', '15 yoshgacha', 'Under 15'), text('15–64 года', '15–64 yosh', 'Aged 15–64'), text('65 лет и старше', '65 yosh va undan katta', '65 and over')], keepOrder:true },
  },
  economy:{
    intro:text('ВВП, его рост и состав, малый бизнес, туризм, перевозки и банки.', 'YaIM, uning oʻsishi va tarkibi, kichik biznes, turizm, tashish va banklar.', 'GDP, growth and structure, small business, tourism, transport and banks.'),
    lead:['siat-gdp', 'siat-real-gdp-growth', 'wdi-gdp-per-capita-usd', 'siat-inbound-tourist-trips'],
    chart:{ title:text('Доля отраслей в ВВП', 'Tarmoqlarning YaIMdagi ulushi', 'Share of GDP by sector'), ids:['wdi-services-share', 'wdi-industry-share', 'wdi-agriculture-share'], names:[text('Услуги', 'Xizmatlar', 'Services'), text('Промышленность и строительство', 'Sanoat va qurilish', 'Industry and construction'), text('Сельское, лесное и рыбное хозяйство', 'Qishloq, oʻrmon va baliq xoʻjaligi', 'Agriculture, forestry and fishing')],
      note:text('Сумма меньше 100 %: остальное приходится на чистые налоги на продукты.', 'Yigʻindi 100 % dan kam: qolgan qismi mahsulotlarga sof soliqlardir.', 'The total is below 100% because net taxes on products are counted separately.') },
  },
  prices:{
    intro:text('Инфляция по видам товаров и услуг и официальные курсы Центрального банка.', 'Tovar va xizmat turlari boʻyicha inflyatsiya hamda Markaziy bankning rasmiy kurslari.', 'Inflation by type of goods and services, and official Central Bank exchange rates.'),
    lead:['siat-inflation', 'siat-food-inflation', 'siat-services-inflation', 'cbu-usd'],
    chart:{ title:text('Что подорожало за год сильнее', 'Bir yilda nima koʻproq qimmatladi', 'What rose in price the most over the year'), total:'siat-inflation',
      rename:{ 'siat-inflation':text('Все товары и услуги', 'Barcha tovar va xizmatlar', 'All goods and services'), 'siat-food-inflation':text('Продукты питания', 'Oziq-ovqat mahsulotlari', 'Food') },
      ids:['alcohol-tobacco', 'clothing', 'communications', 'education', 'finance', 'food', 'health', 'hospitality', 'household', 'other', 'recreation', 'transport', 'utilities'].map(id => `siat-${id}-inflation`) },
  },
  labor:{
    intro:text('Занятость, безработица, доходы и средняя зарплата.', 'Bandlik, ishsizlik, daromadlar va oʻrtacha ish haqi.', 'Employment, unemployment, incomes and average pay.'),
    lead:['siat-average-wage', 'siat-unemployment', 'siat-employment', 'siat-real-income-per-capita'],
    chart:{ title:text('Где работают люди, оценка МОТ', 'Odamlar qayerda ishlaydi, XMT bahosi', 'Where people work, ILO estimate'), ids:['wdi-jobs-services', 'wdi-jobs-agriculture', 'wdi-jobs-industry'], names:[text('Услуги', 'Xizmatlar', 'Services'), text('Сельское хозяйство', 'Qishloq xoʻjaligi', 'Agriculture'), text('Промышленность и строительство', 'Sanoat va qurilish', 'Industry and construction')] },
  },
  wages:{
    intro:text('Средняя зарплата до вычета налогов в 19 отраслях. Видно, где платят больше и насколько отрасль отличается от средней по стране.', '19 tarmoqda soliqlar ushlanmasidan oldingi oʻrtacha ish haqi. Qayerda koʻproq toʻlanishi va tarmoqning mamlakat oʻrtachasidan farqi koʻrinadi.', 'Average pay before tax in 19 industries. See which pay more and how each compares with the national average.'),
    lead:['siat-average-wage', 'siat-wage-finance', 'siat-wage-education', 'siat-wage-health'],
    chart:{ title:text('Средняя зарплата за месяц по отраслям', 'Tarmoqlar boʻyicha oylik oʻrtacha ish haqi', 'Average monthly pay by industry'), total:'siat-average-wage', rename:{ 'siat-average-wage':text('В среднем по стране', 'Mamlakat boʻyicha oʻrtacha', 'National average') },
      ids:['administration', 'agriculture', 'construction', 'culture', 'education', 'energy', 'finance', 'health', 'hospitality', 'information', 'manufacturing', 'mining', 'other', 'professional', 'public', 'real-estate', 'trade', 'transport', 'water'].map(id => `siat-wage-${id}`) },
  },
  trade:{
    intro:text('Экспорт, импорт и разница между ними.', 'Eksport, import va ular orasidagi farq.', 'Exports, imports and the balance between them.'),
    lead:['siat-exports', 'siat-imports', 'siat-trade-balance', 'siat-trade-turnover'],
    chart:{ title:text('Экспорт и импорт во внешней торговле', 'Tashqi savdoda eksport va import', 'Exports and imports in foreign trade'), ids:['calc-exports-share', 'calc-imports-share'], names:[text('Экспорт', 'Eksport', 'Exports'), text('Импорт', 'Import', 'Imports')], keepOrder:true },
  },
  social:{
    intro:text('Школы и вузы, жильё, врачи и больницы, бедность, доступ к воде и интернету.', 'Maktablar va oliygohlar, uy-joy, shifokorlar va shifoxonalar, kambagʻallik, suv va internetdan foydalanish.', 'Schools and universities, housing, doctors and hospitals, poverty, access to water and the internet.'),
    lead:['siat-poverty-rate', 'siat-school-students', 'siat-higher-education-students', 'siat-housing-area-per-capita'],
  },
  health:{
    intro:text('Продолжительность жизни женщин и мужчин, прививки, болезни и расходы на лечение.', 'Ayollar va erkaklarning umr davomiyligi, emlash, kasalliklar va davolanish xarajatlari.', 'Life expectancy of women and men, vaccination, disease and health spending.'),
    lead:['wdi-life-women', 'wdi-life-men', 'wdi-measles', 'wdi-out-of-pocket'],
    chart:{ title:text('Вода и санитария: сколько жителей имеют доступ', 'Suv va sanitariya: aholining qancha qismi foydalana oladi', 'Water and sanitation: share of people with access'), ids:['wdi-sanitation', 'wdi-safe-water', 'wdi-safe-sanitation'], names:[text('Базовая санитария', 'Asosiy sanitariya', 'Basic sanitation'), text('Безопасное питьевое водоснабжение', 'Xavfsiz ichimlik suvi taʼminoti', 'Safely managed drinking water'), text('Безопасно организованная санитария', 'Xavfsiz tashkil etilgan sanitariya', 'Safely managed sanitation')] },
  },
  digital:{
    intro:text('Мобильная связь, интернет и телефонные линии.', 'Mobil aloqa, internet va telefon liniyalari.', 'Mobile, internet and telephone lines.'),
    lead:['wdi-internet-users', 'wdi-mobile', 'wdi-broadband', 'wdi-landlines'],
  },
  environment:{
    intro:text('Электричество и его источники, леса, пашня и орошение.', 'Elektr energiyasi va uning manbalari, oʻrmonlar, haydaladigan yerlar va sugʻorish.', 'Electricity and its sources, forests, arable land and irrigation.'),
    lead:['wdi-electricity-use', 'wdi-gas-power', 'wdi-hydro', 'wdi-forest'],
    chart:{ title:text('Использование земли', 'Yerdan foydalanish', 'Land use'), ids:['wdi-arable', 'wdi-forest'], names:[text('Пашня', 'Haydaladigan yerlar', 'Arable land'), text('Леса', 'Oʻrmonlar', 'Forest')], note:text('Доля в площади суши.', 'Quruqlik maydonidagi ulushi.', 'Share of land area.') },
  },
  education:{
    intro:text('Сколько детей и молодых людей учится, сколько в стране учителей и какую часть ВВП государство тратит на образование.', 'Qancha bola va yosh taʼlim oladi, mamlakatda qancha oʻqituvchi bor va davlat taʼlimga YaIMning qancha qismini sarflaydi.', 'How many children and young people study, how many teachers there are and how much of GDP goes to education.'),
    lead:['wdi-tertiary-enrolment', 'wdi-secondary-enrolment', 'wdi-secondary-teachers', 'wdi-education-spending'],
    chart:{ title:text('Охват образованием', 'Taʼlim bilan qamrov', 'Enrolment by level'), ids:['wdi-primary-enrolment', 'wdi-secondary-enrolment', 'wdi-tertiary-enrolment'], names:[text('Начальное', 'Boshlangʻich', 'Primary'), text('Среднее', 'Oʻrta', 'Secondary'), text('Высшее', 'Oliy', 'Tertiary')], keepOrder:true },
  },
};

// Headline series open each topic in the catalogue. Everything else follows alphabetically.
export function byImportance(entries, lang) {
  const rank = entry => {
    const index = (topicPages[entry.category]?.lead ?? []).indexOf(entry.id);
    return index < 0 ? 99 : index;
  };
  return [...entries].sort((a, b) => rank(a) - rank(b) || a.title[lang].localeCompare(b.title[lang], lang));
}

// Bars share one period, the latest that every series reports.
export function topicBars(chart, entries, lang) {
  const find = id => entries.find(entry => entry.id === id);
  const all = [...chart.ids, ...(chart.total ? [chart.total] : [])].map(find);
  if (all.some(entry => !entry)) return null;
  const maps = all.map(entry => new Map(entry.series.map(point => [point.period, point.value])));
  const period = [...maps[0].keys()].filter(key => maps.every(map => map.has(key))).at(-1);
  if (!period) return null;
  const rows = all.map((entry, i) => ({
    entry, id:entry.id, total:entry.id === chart.total, value:maps[i].get(period),
    name:chart.names?.[i]?.[lang] ?? chart.rename?.[entry.id]?.[lang] ?? entry.title[lang].split(' · ')[0],
  }));
  const top = Math.max(...rows.map(row => row.value), all[0].unit.ru === '%' && !chart.total ? 100 : 0);
  if (!chart.keepOrder) rows.sort((a, b) => b.value - a.value);
  return { period, rows:rows.map(row => ({ ...row, width:Math.max(0, Math.round(1000 * row.value / top) / 10) })) };
}

