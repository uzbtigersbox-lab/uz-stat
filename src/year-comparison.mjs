import { formatChange } from './content.mjs';
import { catalogCopy } from './catalog.mjs';

export function compareYears(series, year, baselineYear) {
  if (!year || !baselineYear || year === baselineYear) return null;

  // The suffix is empty for annual data and preserves the exact month or day otherwise.
  const baselineByPeriod = new Map();
  for (const point of series) {
    if (point.period.slice(0, 4) === baselineYear) {
      baselineByPeriod.set(point.period.slice(4), point);
    }
  }

  for (let index = series.length - 1; index >= 0; index--) {
    const current = series[index];
    if (current.period.slice(0, 4) !== year) continue;

    const baseline = baselineByPeriod.get(current.period.slice(4));
    if (baseline) return { current, baseline };
  }

  return null;
}

// Never compare a partial year with a full one, or an earlier month with the latest.
export function annualChange(entry, lang) {
  const latest = entry.series.at(-1);
  const year = latest.period.slice(0, 4);
  const pair = compareYears(entry.series, year, String(Number(year) - 1));
  if (pair?.current !== latest) return '';
  const delta = latest.value - pair.baseline.value;
  if (entry.unit.ru.startsWith('%')) return `${formatChange(delta, lang)} ${catalogCopy[lang].percentagePoints}`;
  if (pair.baseline.value <= 0 || latest.value < 0) return '';
  return `${formatChange(100 * delta / pair.baseline.value, lang)} %`;
}
