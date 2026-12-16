import { formatValue, formatChange, numberLocale } from './content.mjs';
import { amount, observationDate, observationLabel } from './display.mjs';
import { annualChange, compareYears } from './year-comparison.mjs';

export const features = [
  { key: 'population', id: 'siat-quarterly-population', icon:'population', ru:['Население','человек'], uz:['Aholi soni','kishi'] },
  { key: 'gdp', id: 'siat-quarterly-gdp-ytd', icon:'economy', ru:['ВВП в текущих ценах','трлн сумов'], uz:['Yalpi ichki mahsulot','trln soʻm'] },
  { key: 'inflation', id: 'siat-inflation', icon:'prices', ru:['Инфляция','%'], uz:['Inflyatsiya','%'] },
  { key: 'wage', id: 'siat-average-wage', icon:'wages', ru:['Средняя зарплата','сумов'], uz:['Oʻrtacha ish haqi','soʻm'] },
];
export const currencies = ['USD','EUR','RUB','CNY','GBP','TRY','AED'];

// Accumulated GDP resets in January. Only plot the same span of months each year.
export function sparkline(entry) {
  const points = entry.cumulative
    ? entry.series.filter(p => p.period.slice(4) === entry.series.at(-1).period.slice(4))
    : entry.series.slice(-24);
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
  const format = (value, signed = false) => feature.key === 'gdp'
    ? (signed ? formatChange : formatValue)(value / 1000, lang)
    : amount(entry, value, lang, signed);
  let context = '';
  if (pair?.current === point) {
    const previous = pair.baseline.value;
    if (feature.key === 'inflation') {
      context = (lang === 'ru' ? 'Было ' : 'Avval ') + formatValue(previous, lang) + ' %';
    } else {
      const unit = feature[lang][1];
      context = format(point.value - previous, true) + ' ' + unit;
    }
  }
  return { value: format(point.value), date: observationDate(entry, point.period), delta, period, context, path:sparkline(entry) };
}

export function rate(entry, lang) {
  const [previous, point] = entry.series.slice(-2);
  const delta = previous ? formatChange(point.value - previous.value,lang) : '';
  return { value: new Intl.NumberFormat(numberLocale[lang], {minimumFractionDigits:2, maximumFractionDigits:2}).format(point.value), delta, date: point.period, previous: previous?.period };
}
