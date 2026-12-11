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
