import { formatObservationPeriod, formatValue, formatChange, numberLocale } from './content.mjs';
import { annualChange } from './year-comparison.mjs';

export const features = [
  { key: 'population', id: 'siat-quarterly-population', icon:'population', divisor:1000, ru:['Население','млн чел.'], uz:['Aholi soni','mln kishi'] },
  { key: 'gdp', id: 'siat-quarterly-gdp-ytd', icon:'economy', divisor:1000, ru:['ВВП','трлн сумов'], uz:['Yalpi ichki mahsulot','trln soʻm'] },
  { key: 'inflation', id: 'siat-inflation', icon:'prices', divisor:1, ru:['Инфляция','%'], uz:['Inflyatsiya','%'] },
  { key: 'wage', id: 'siat-average-wage', icon:'wages', divisor:1000000, ru:['Средняя зарплата','млн сумов'], uz:['Oʻrtacha ish haqi','mln soʻm'] },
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
  const month = point.period.slice(5);
  const period = entry.cumulative
    ? lang === 'ru' ? ({'03':'Янв – мар','06':'Янв – июн','09':'Янв – сен','12':'Янв – дек'})[month] + ' ' + year
      : year + ' ' + ({'03':'yan–mar','06':'yan–iyun','09':'yan–sen','12':'yan–dek'})[month]
    : formatObservationPeriod(point.period, lang, entry.frequency);
  return { value: formatValue(point.value / feature.divisor, lang), delta, period, path:sparkline(entry) };
}

export function rate(entry, lang) {
  const [previous, point] = entry.series.slice(-2);
  const delta = previous ? formatChange(point.value - previous.value,lang) : '';
  return { value: new Intl.NumberFormat(numberLocale[lang], {minimumFractionDigits:2, maximumFractionDigits:2}).format(point.value), delta, date: point.period, previous: previous?.period };
}
