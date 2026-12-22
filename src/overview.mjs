import { formatValue, formatChange, numberLocale } from './content.mjs';
import { amount, numberParts, observationDate, observationLabel } from './display.mjs';
import { comparableTrend } from './trend.mjs';
import { annualChange, compareYears } from './year-comparison.mjs';

export const features = [
  { key: 'population', id: 'siat-quarterly-population', icon:'population', en:['Population','people'], ru:['Население','человек'], uz:['Aholi soni','kishi'] },
  { key: 'gdp', id: 'siat-quarterly-gdp-ytd', icon:'economy', en:['GDP at current prices','UZS'], ru:['ВВП в текущих ценах','сумов'], uz:['Yalpi ichki mahsulot','soʻm'] },
  { key: 'inflation', id: 'siat-inflation', icon:'prices', en:['Inflation','%'], ru:['Инфляция','%'], uz:['Inflyatsiya','%'] },
  { key: 'wage', id: 'siat-average-wage', icon:'wages', en:['Average monthly wage','UZS'], ru:['Средняя зарплата','сумов'], uz:['Oʻrtacha ish haqi','soʻm'] },
];
export const currencies = ['USD','EUR','RUB','CNY','GBP','TRY','AED'];
export const currencyNames = {
  UZS:{ ru:'сум', uz:'soʻm', en:'soum' }, USD:{ ru:'доллар США', uz:'AQSH dollari', en:'US dollar' },
  EUR:{ ru:'евро', uz:'yevro', en:'euro' }, RUB:{ ru:'рубль', uz:'rubl', en:'Russian ruble' },
  CNY:{ ru:'юань', uz:'yuan', en:'Chinese yuan' }, GBP:{ ru:'фунт', uz:'funt sterling', en:'British pound' },
  TRY:{ ru:'турецкая лира', uz:'turk lirasi', en:'Turkish lira' }, AED:{ ru:'дирхам ОАЭ', uz:'BAA dirhami', en:'UAE dirham' },
};

// Accumulated GDP resets in January. Only plot the same span of months each year.
function sparkPoints(entry) {
  return entry.cumulative ? comparableTrend(entry).series : entry.series.slice(-24);
}

export function sparkline(entry) {
  return sparkPath(sparkPoints(entry));
}

function sparkPath(points) {
  const values = points.map(p => p.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const y = v => 51 - (v-low) / (high-low || 1) * 44;
  const step = 300 / (points.length-1 || 1);
  return values.map((value,i) => {
    if (!i) return 'M0 '+y(value).toFixed(1);
    const x = (step*i).toFixed(1);
    const a = (step*(i-.64)).toFixed(1);
    const b = (step*(i-.36)).toFixed(1);
    return ' C'+a+' '+y(values[i-1]).toFixed(1)+' '+b+' '+y(value).toFixed(1)+' '+x+' '+y(value).toFixed(1);
  }).join('');
}

export function summary(entry, lang) {
  const point = entry.series.at(-1);
  const feature = features.find(item => item.id === entry.id);
  const delta = annualChange(entry, lang);
  const year = point.period.slice(0,4);
  const pair = compareYears(entry.series, year, String(Number(year)-1));
  const period = observationLabel(entry, point.period, lang);
  let context = '';
  if (pair?.current === point) {
    const previous = pair.baseline.value;
    if (feature.key === 'inflation') {
      context = (lang === 'en' ? 'Previously ' : lang === 'ru' ? 'Было ' : 'Avval ') + formatValue(previous, lang) + ' %';
    } else {
      const unit = feature[lang][1];
      context = amount(entry, point.value - previous, lang, true) + ' ' + unit;
    }
  }
  const {number, scale} = numberParts(entry, point.value, lang);
  const unit = [scale, feature[lang][1]].filter(Boolean).join(' ');
  const points = sparkPoints(entry);
  const date = observationDate(entry, point.period);
  const start = observationDate(entry, points[0].period).slice(0, 4);
  return { value: number, unit, date, delta, period, context, path:sparkPath(points), start, end:date.slice(0, 4) };
}

export function rate(entry, lang) {
  const [previous, point] = entry.series.slice(-2);
  const delta = previous ? formatChange(point.value - previous.value,lang) : '';
  return { value: new Intl.NumberFormat(numberLocale[lang], {minimumFractionDigits:2, maximumFractionDigits:2}).format(point.value), delta, date: point.period, previous: previous?.period };
}

// Each pair comes from a single numerator and its complement for the same period.
export const breakdowns = [
  {
    ids:['calc-urban-share','calc-rural-share'], link:'calc-natural-increase',
    ru:['Где живут люди','В городах','В сельской местности','Естественный прирост'],
    uz:['Aholining yashash joyi','Shaharlarda','Qishloqlarda','Aholining tabiiy oʻsishi'],
    en:['Where people live','Urban','Rural','Natural population increase'],
  },
  {
    ids:['calc-monthly-exports-share-ytd','calc-monthly-imports-share-ytd'], link:'calc-monthly-trade-balance-ytd',
    ru:['Внешняя торговля','Экспорт','Импорт','Разница между экспортом и импортом'],
    uz:['Tashqi savdo','Eksport','Import','Eksport va import farqi'],
    en:['Foreign trade','Exports','Imports','Trade balance'],
  },
];

export function breakdownValues(pair, lang) {
  const [one, two] = pair.map(item => item.series.at(-1));
  if (one.period !== two.period || Math.abs(one.value + two.value - 100) > .00001 ||
      [one,two].some(point => point.value < 0 || point.value > 100)) return null;
  const first = Math.round(one.value * 100) / 100;
  return {
    first, period:observationLabel(pair[0],one.period,lang),
    labels:[first,100 - first].map(value => formatValue(value,lang) + ' %'),
  };
}
