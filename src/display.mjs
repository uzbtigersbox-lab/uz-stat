// The table and chart always use the same scale. CSV retains the provider's units.
import { formatValue, formatChange, formatObservationPeriod } from './content.mjs';

const scales = {
  'тыс. чел.': [1e3, { ru:'человек', uz:'kishi', en:'people' }],
  'тыс. сумов': [1e3, { ru:'сумов', uz:'soʻm', en:'UZS' }],
  'тыс. абонентов': [1e3, { ru:'абонентов', uz:'abonent', en:'subscribers' }],
  'млн долларов США': [1e6, { ru:'долларов США', uz:'AQSH dollari', en:'US dollars' }],
  'млн тонн': [1e6, { ru:'тонн', uz:'tonna', en:'tonnes' }],
  'млрд сумов': [1e9, { ru:'сумов', uz:'soʻm', en:'UZS' }],
  'млрд тонно-км': [1e9, { ru:'тонно-километров', uz:'tonna-kilometr', en:'tonne-kilometres' }],
  'млрд пассажиро-км': [1e9, { ru:'пассажиро-километров', uz:'yoʻlovchi-kilometr', en:'passenger-kilometres' }],
};

export function displayUnit(entry, lang) {
  if (entry.id.endsWith('-tourist-trips')) return {ru:'поездок', uz:'safar', en:'trips'}[lang];
  if (entry.unit.ru === 'чел.') return {ru:'человек', uz:'kishi', en:'people'}[lang];
  if (entry.unit.ru === 'на 10 тыс. жителей' && lang === 'ru') return 'на 10 000 жителей';
  return (scales[entry.unit.ru]?.[1] ?? entry.unit)[lang];
}

function fullValue(entry, value) {
  const factor = scales[entry.unit.ru]?.[0];
  // Scaled series resolve to whole units. Remove floating-point noise after subtraction.
  return factor ? Math.round(value * factor) : value;
}

// Keep counts like the population readable in full. Scale long values only for display.
const prefixes = [
  [1e15, {ru:'квадриллиона', uz:'kvadrillion', en:'quadrillion'}],
  [1e12, {ru:'трлн', uz:'trln', en:'trillion'}],
  [1e9, {ru:'млрд', uz:'mlrd', en:'billion'}],
  [1e6, {ru:'млн', uz:'mln', en:'million'}],
];
const plurals = new Intl.PluralRules('ru');

export function isLarge(entry, value) {
  return Math.abs(fullValue(entry, value)) >= 1e8;
}

export function numberParts(entry, value, lang, signed = false) {
  const number = fullValue(entry, value);
  const format = signed ? formatChange : formatValue;
  if (entry.fullNumbers || !isLarge(entry, value)) return {number:format(number, lang), scale:''};
  // Promote if rounding would otherwise produce e.g. 1,000 billion.
  const [factor, labels] = prefixes.find(([limit]) => Math.abs(number) >= limit * 0.999995);
  const scaled = number / factor;
  let scale = labels[lang];
  if (lang === 'ru' && factor === 1e15) {
    const form = plurals.select(Math.round(Math.abs(scaled) * 100) / 100);
    if (form === 'one') scale = 'квадриллион';
    if (form === 'many') scale = 'квадриллионов';
  }
  return {number:format(scaled, lang), scale};
}

export function amount(entry, value, lang, signed = false) {
  const {number, scale} = numberParts(entry, value, lang, signed);
  return scale ? number + ' ' + scale : number;
}

export function percentagePoints(value, lang) {
  const number = Math.abs(Number(value.toFixed(2)));
  if (lang === 'uz') return 'foiz bandi';
  if (lang === 'en') return number === 1 ? 'percentage point' : 'percentage points';
  if (!Number.isInteger(number)) return 'процентного пункта';
  const form = plurals.select(number);
  return form === 'one' ? 'процентный пункт' : form === 'few' ? 'процентных пункта' : 'процентных пунктов';
}

export function sourceUnitNote(entry, lang) {
  const scale = scales[entry.unit.ru];
  if (!scale) return '';
  const unit = entry.unit[lang];
  const factor = formatValue(scale[0], lang);
  return {
    ru:`В CSV сохранены единицы источника (${unit}). Одна такая единица равна ${factor} в полной записи.`,
    uz:`CSV faylida manbadagi birliklar (${unit}) saqlanadi. Toʻliq sonni olish uchun qiymatni ${factor} ga koʻpaytiring.`,
    en:`The CSV keeps the original units (${unit}). Multiply the CSV value by ${factor} for the full number.`,
  }[lang];
}

const months = {
  en: 'January February March April May June July August September October November December'.split(' '),
  ru: 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' '),
  uz: 'yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' '),
};
const monthNames = 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' ');
const population = new Set(['population', 'urban-population', 'rural-population', 'quarterly-population', 'calc-urban-share', 'calc-rural-share']);

// SIAT records the population on the first day after each quarter under its closing month.
export function observationDate(entry, period) {
  if (!population.has(entry.id.replace(/^siat-/, ''))) return period;
  const [year, month = 0] = period.split('-').map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
}

export function observationLabel(entry, period, lang) {
  const [year, month] = period.split('-').map(Number);
  const date = observationDate(entry, period);
  if (date !== period) {
    const [dateYear, dateMonth] = date.split('-').map(Number);
    const name = months[lang][dateMonth - 1];
    if (lang === 'en') return `1 ${name} ${dateYear}`;
    return lang === 'ru' ? `1 ${name} ${dateYear}` : `${dateYear}-yil 1-${name}`;
  }
  if (entry.cumulative && month > 1) {
    if (lang === 'en') return `January–${months.en[month - 1]} ${year}`;
    const label = (lang === 'ru' ? monthNames : months.uz)[month - 1];
    return lang === 'ru' ? `январь – ${label} ${year}` : `${year}-yil yanvar–${label}`;
  }
  return formatObservationPeriod(period, lang, entry.frequency);
}
