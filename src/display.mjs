// Scale only for display. Series, calculations, and CSV keep the provider's units.
import { formatValue, formatChange, formatObservationPeriod } from './content.mjs';

const thousands = {
  'тыс. чел.': { ru: 'человек', uz: 'kishi' },
  'тыс. сумов': { ru: 'сумов', uz: 'soʻm' },
  'тыс. абонентов': { ru: 'абонентов', uz: 'abonent' },
};

export function displayUnit(entry, lang) {
  if (entry.id.endsWith('-tourist-trips')) return lang === 'ru' ? 'поездок' : 'safar';
  if (entry.unit.ru === 'чел.') return lang === 'ru' ? 'человек' : 'kishi';
  return (thousands[entry.unit.ru] ?? entry.unit)[lang];
}

export function amount(entry, value, lang, signed = false) {
  const scaled = thousands[entry.unit.ru] ? value * 1000 : value;
  return (signed ? formatChange : formatValue)(scaled, lang);
}

export function sourceUnitNote(entry, lang) {
  if (!thousands[entry.unit.ru]) return '';
  return lang === 'ru'
    ? `В источнике и CSV данные указаны в тысячах (${entry.unit.ru}). На сайте значения умножены на 1 000.`
    : `Manba va CSV faylida qiymatlar minglarda (${entry.unit.uz}) berilgan. Saytda ular 1 000 ga koʻpaytirilgan.`;
}

const months = {
  ru: 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' '),
  uz: 'yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' '),
};
const monthNames = 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' ');
const population = new Set(['population', 'urban-population', 'rural-population', 'quarterly-population']);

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
    return lang === 'ru' ? `1 ${name} ${dateYear}` : `${dateYear}-yil 1-${name}`;
  }
  if (entry.cumulative && month > 1) {
    const label = (lang === 'ru' ? monthNames : months.uz)[month - 1];
    return lang === 'ru' ? `январь – ${label} ${year}` : `${year}-yil yanvar–${label}`;
  }
  return formatObservationPeriod(period, lang, entry.frequency);
}
