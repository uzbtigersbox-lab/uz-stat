// Key facts, page titles and descriptions. All figures come from the series itself.
import { formatChange } from './content.mjs';
import { catalogCopy } from './catalog.mjs';
import { amount, displayUnit, observationLabel } from './display.mjs';
import { comparableTrend } from './trend.mjs';
import { compareYears } from './year-comparison.mjs';

const pick = (lang, ru, uz, en) => ({ ru, uz, en })[lang];
const day = 86_400_000;

// Exchange rates do not fall on the same date each year. Accept the closest quote within ten days.
function yearsAgo(entry, series, count) {
  const latest = series.at(-1);
  const target = Number(latest.period.slice(0, 4)) - count;
  if (latest.period.length === 10) {
    const date = Date.parse(target + latest.period.slice(4));
    const near = series.map(point => ({ point, gap:Math.abs(Date.parse(point.period) - date) })).sort((a, b) => a.gap - b.gap)[0];
    return near.gap <= 10 * day ? near.point : null;
  }
  const pair = compareYears(series, latest.period.slice(0, 4), String(target));
  return pair?.current === latest ? pair.baseline : null;
}

const soum = { ru:'сумов', uz:'soʻm', en:'UZS' };
function withUnit(entry, value, lang) {
  if (entry.id.startsWith('cbu-')) return `${amount(entry, value, lang)} ${soum[lang]}`;
  return `${amount(entry, value, lang)} ${displayUnit(entry, lang)}`;
}

export function change(entry, current, previous, lang) {
  const delta = current.value - previous.value;
  if (entry.unit.ru.startsWith('%')) return `${formatChange(delta, lang)} ${catalogCopy[lang].percentagePoints}`;
  if (previous.value <= 0 || current.value < 0) return `${amount(entry, delta, lang, true)} ${displayUnit(entry, lang)}`;
  return `${formatChange(100 * delta / previous.value, lang)} %`;
}

export function keyFacts(entry, lang) {
  const { series } = comparableTrend(entry);
  const latest = series.at(-1);
  const label = point => observationLabel(entry, point.period, lang);
  const full = point => withUnit(entry, point.value, lang);
  const facts = [];
  const year = yearsAgo(entry, series, 1);
  if (year) facts.push({ id:'year', title:pick(lang, 'За год', 'Bir yilda', 'Over one year'), value:change(entry, latest, year, lang),
    note:`${label(year)} · ${full(year)}` });
  for (let span = 10; span >= 3; span--) {
    const past = yearsAgo(entry, series, span);
    if (!past) continue;
    const plural = new Intl.PluralRules('ru').select(span);
    facts.push({ id:'long', title:pick(lang, `За ${span} ${plural === 'few' ? 'года' : 'лет'}`, `${span} yilda`, `Over ${span} years`),
      value:change(entry, latest, past, lang), note:`${label(past)} · ${full(past)}` });
    break;
  }
  if (series.length >= 3) {
    const highest = series.reduce((best, point) => point.value >= best.value ? point : best);
    const lowest = series.reduce((best, point) => point.value <= best.value ? point : best);
    if (highest.value !== lowest.value) facts.push(
      { id:'max', title:pick(lang, 'Максимум в ряду', 'Qatordagi eng yuqori qiymat', 'Highest in the series'), value:full(highest), note:label(highest) },
      { id:'min', title:pick(lang, 'Минимум в ряду', 'Qatordagi eng past qiymat', 'Lowest in the series'), value:full(lowest), note:label(lowest) });
  }
  return facts;
}

// Names people type into a search engine, for the most requested series.
const popular = {
  'siat-quarterly-population':['Население Узбекистана', 'Oʻzbekiston aholisi soni', 'Population of Uzbekistan'],
  'siat-population':['Население Узбекистана на 1 января', 'Oʻzbekiston aholisi 1-yanvar holatiga', 'Population of Uzbekistan on 1 January'],
  'siat-quarterly-gdp-ytd':['ВВП Узбекистана с начала года', 'Oʻzbekiston YaIM yil boshidan', 'GDP of Uzbekistan, year to date'],
  'siat-gdp':['ВВП Узбекистана', 'Oʻzbekiston YaIM', 'GDP of Uzbekistan'],
  'siat-real-gdp-growth':['Рост ВВП Узбекистана', 'Oʻzbekiston YaIMining real oʻsishi', 'GDP growth in Uzbekistan'],
  'siat-gdp-per-capita':['ВВП на душу населения в Узбекистане', 'Oʻzbekistonda aholi jon boshiga YaIM', 'GDP per capita in Uzbekistan'],
  'wdi-gdp-per-capita-usd':['ВВП на душу населения в Узбекистане в долларах', 'Oʻzbekistonda aholi jon boshiga YaIM, dollarda', 'GDP per capita in Uzbekistan in US dollars'],
  'siat-inflation':['Инфляция в Узбекистане', 'Oʻzbekistonda inflyatsiya', 'Inflation in Uzbekistan'],
  'siat-food-inflation':['Рост цен на продукты в Узбекистане', 'Oʻzbekistonda oziq-ovqat narxlari oʻsishi', 'Food price inflation in Uzbekistan'],
  'siat-average-wage':['Средняя зарплата в Узбекистане', 'Oʻzbekistonda oʻrtacha ish haqi', 'Average wage in Uzbekistan'],
  'siat-unemployment':['Безработица в Узбекистане', 'Oʻzbekistonda ishsizlik darajasi', 'Unemployment in Uzbekistan'],
  'siat-poverty-rate':['Уровень бедности в Узбекистане', 'Oʻzbekistonda kambagʻallik darajasi', 'Poverty rate in Uzbekistan'],
  'siat-births':['Рождаемость в Узбекистане: число родившихся', 'Oʻzbekistonda tugʻilganlar soni', 'Births in Uzbekistan'],
  'siat-deaths':['Смертность в Узбекистане: число умерших', 'Oʻzbekistonda vafot etganlar soni', 'Deaths in Uzbekistan'],
  'siat-life-expectancy':['Продолжительность жизни в Узбекистане', 'Oʻzbekistonda umr davomiyligi', 'Life expectancy in Uzbekistan'],
  'siat-exports':['Экспорт Узбекистана', 'Oʻzbekiston eksporti', 'Exports of Uzbekistan'],
  'siat-imports':['Импорт Узбекистана', 'Oʻzbekiston importi', 'Imports of Uzbekistan'],
  'siat-trade-turnover':['Внешняя торговля Узбекистана', 'Oʻzbekiston tashqi savdosi', 'Foreign trade of Uzbekistan'],
  'siat-inbound-tourist-trips':['Туризм в Узбекистане: поездки иностранцев', 'Oʻzbekistonga xorijiy turistlar safarlari', 'Tourism in Uzbekistan: foreign visitors'],
  'siat-physicians':['Врачи в Узбекистане на 10 000 жителей', 'Oʻzbekistonda 10 000 aholiga shifokorlar soni', 'Doctors in Uzbekistan per 10,000 people'],
  'siat-school-students':['Число школьников в Узбекистане', 'Oʻzbekistonda maktab oʻquvchilari soni', 'School students in Uzbekistan'],
  'siat-higher-education-students':['Число студентов в Узбекистане', 'Oʻzbekistonda talabalar soni', 'University students in Uzbekistan'],
  'wdi-fertility':['Рождаемость в Узбекистане: детей на женщину', 'Oʻzbekistonda bir ayolga toʻgʻri keladigan bolalar soni', 'Fertility rate in Uzbekistan'],
  'wdi-net-migration':['Миграция в Узбекистане: сальдо за год', 'Oʻzbekistonda migratsiya saldosi', 'Net migration in Uzbekistan'],
  'wdi-internet-users':['Пользователи интернета в Узбекистане', 'Oʻzbekistonda internet foydalanuvchilari', 'Internet users in Uzbekistan'],
};
const rates = {
  usd:['доллара США', 'AQSH dollari', 'US dollar'], eur:['евро', 'Yevro', 'Euro'], rub:['российского рубля', 'Rossiya rubli', 'Russian ruble'],
  cny:['китайского юаня', 'Xitoy yuani', 'Chinese yuan'], gbp:['британского фунта', 'Britaniya funt sterlingi', 'British pound'],
  try:['турецкой лиры', 'Turk lirasi', 'Turkish lira'], aed:['дирхама ОАЭ', 'BAA dirhami', 'UAE dirham'],
};
const index = { ru:0, uz:1, en:2 };

// A readable heading that names the country. Null means the standard title already works.
export function headline(entry, lang) {
  if (entry.id.startsWith('cbu-')) {
    const name = rates[entry.id.slice(4)][index[lang]];
    return pick(lang, `Курс ${name} к суму`, `${name}ning soʻmga nisbatan kursi`, `${name} to Uzbek soum exchange rate`);
  }
  return popular[entry.id]?.[index[lang]] ?? null;
}

export function pageTitle(entry, lang) {
  const first = entry.series[0].period.slice(0, 4), last = entry.series.at(-1).period.slice(0, 4);
  const years = first === last ? last : `${first}–${last}`;
  const name = headline(entry, lang);
  if (name) return `${name}, ${years}`;
  const title = entry.title[lang];
  return /Узбекистан|Oʻzbekiston|Uzbekistan/.test(title) ? `${title}, ${years}` : `${title} · ${pick(lang, 'Узбекистан', 'Oʻzbekiston', 'Uzbekistan')} ${years}`;
}

export function pageDescription(entry, lang) {
  const latest = entry.series.at(-1);
  const name = headline(entry, lang) ?? `${entry.title[lang]}, ${pick(lang, 'Узбекистан', 'Oʻzbekiston', 'Uzbekistan')}`;
  const value = withUnit(entry, latest.value, lang);
  const year = keyFacts(entry, lang).find(fact => fact.id === 'year');
  const first = entry.series[0].period.slice(0, 4);
  return [
    `${name}: ${value} (${observationLabel(entry, latest.period, lang)}).`,
    year && `${pick(lang, 'Изменение за год', 'Bir yildagi oʻzgarish', 'Change over one year')}: ${year.value.replace(/\.$/, '')}.`,
    pick(lang, `График, таблица и CSV с ${first} года.`, `${first}-yildan grafik, jadval va CSV.`, `Chart, table and CSV since ${first}.`),
    `${pick(lang, 'Источник', 'Manba', 'Source')}: ${entry.source.name[lang]}.`,
  ].filter(Boolean).join(' ');
}

const licenses = { siat:'https://creativecommons.org/licenses/by/4.0/', wdi:'https://creativecommons.org/licenses/by/4.0/' };
export function datasetSchema(entry, lang, url, csv) {
  return {
    '@context':'https://schema.org', '@type':'Dataset',
    name:pageTitle(entry, lang), description:[pageDescription(entry, lang), entry.notes?.[lang]].filter(Boolean).join(' '),
    url, inLanguage:lang, isAccessibleForFree:true, dateModified:entry.retrieved_at,
    temporalCoverage:`${entry.series[0].period}/${entry.series.at(-1).period}`,
    spatialCoverage:{ '@type':'Place', name:'Uzbekistan' },
    creator:{ '@type':'Organization', name:entry.source.name[lang], url:entry.source.url },
    ...(licenses[entry.source.id] && { license:licenses[entry.source.id] }),
    variableMeasured:{ '@type':'PropertyValue', name:entry.title[lang], unitText:entry.unit[lang] },
    distribution:{ '@type':'DataDownload', encodingFormat:'text/csv', contentUrl:csv },
  };
}
