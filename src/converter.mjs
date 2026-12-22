import { numberLocale } from './content.mjs';

// Accept "1 000,50", "1,000.50" and "1000.5". Returns null for anything else.
export function readAmount(text) {
  let value = text.replace(/[\s\u00a0\u202f']/g, '');
  const comma = value.lastIndexOf(','), dot = value.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) value = comma > dot ? value.replaceAll('.', '').replace(',', '.') : value.replaceAll(',', '');
  else if (comma >= 0) value = /^\d{1,3}(,\d{3})+$/.test(value) ? value.replaceAll(',', '') : value.replace(',', '.');
  if (!/^\d{1,15}(\.\d*)?$/.test(value)) return null;
  return Number(value);
}

// Rates are soums per one unit of the currency.
export function convert(value, from, to, rates) {
  const price = code => code === 'UZS' ? 1 : rates[code].value;
  return value * price(from) / price(to);
}

export function convertedAmount(value, lang) {
  const digits = value && Math.abs(value) < 1 ? 4 : 2;
  return new Intl.NumberFormat(numberLocale[lang], { maximumFractionDigits:digits }).format(value);
}

// Round sums people carry in a wallet. Prices in soums and rubles start higher.
export const quickSums = code => code === 'UZS' ? [10_000, 50_000, 100_000, 1_000_000] : code === 'RUB' ? [100, 500, 1000, 5000] : [1, 10, 50, 500];
