// Running estimates for the home page. They extend published totals at an even pace and are labelled as estimates.
const day = 86_400_000;
const tashkent = 5 * 3_600_000;

// The quarterly figure describes the first day after the quarter ends.
const momentOf = period => {
  const [year, month] = period.split('-').map(Number);
  return Date.UTC(year, month, 1) - tashkent;
};

export function populationClock(series) {
  const last = series.at(-1);
  const [year, month] = last.period.split('-');
  const base = series.find(point => point.period === `${year - 1}-${month}`) ?? series[0];
  const start = momentOf(last.period);
  const perMs = (last.value - base.value) * 1000 / (start - momentOf(base.period));
  return { start, value:last.value * 1000, perDay:perMs * day, secondsPerPerson:1 / (perMs * 1000), at:now => last.value * 1000 + Math.max(0, now - start) * perMs };
}

// Annual totals spread evenly over the seconds of the year they describe.
export function yearlyPace(series, factor = 1) {
  const last = series.at(-1);
  const year = Number(last.period);
  const days = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / day;
  const perSecond = last.value * factor / days / 86400;
  return { year, perSecond, perDay:perSecond * 86400, seconds:1 / perSecond };
}

export const secondsToday = now => ((now + tashkent) % day) / 1000;
