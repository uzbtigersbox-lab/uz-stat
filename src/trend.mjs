import { copy } from './content.mjs';
import { amount, displayUnit, observationLabel } from './display.mjs';

// Year-to-date totals restart in January. Compare only matching end months.
export function comparableTrend(entry) {
  if (!entry.cumulative) return entry;
  const end = entry.series.at(-1).period.slice(4);
  const series = entry.series.filter(point => point.period.slice(4) === end);
  return series.length > 1 && series.length < entry.series.length
    ? { ...entry, series, matchingPeriods:true }
    : entry;
}

// Round gridlines. Start from zero unless that would flatten the changes.
export function scaleTicks(low, high) {
  if (low === high) return [low];
  let from = low, to = high;
  if (low >= 0 && low < high * .5) from = 0;
  if (high <= 0 && high > low * .5) to = 0;
  const rough = (to - from) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map(size => size * power).find(size => size >= rough * .999);
  const ticks = [];
  for (let i = Math.floor(from / step + 1e-9); i <= Math.ceil(to / step - 1e-9); i++) ticks.push(Number((i * step).toPrecision(12)));
  return ticks.reverse();
}

// Label a handful of years. Monthly and daily series are labelled where a year begins.
export function yearLabels(first, last, xAt, left, right) {
  if (first === last) return [];
  const room = Math.max(2, Math.floor((right - left) / 62));
  const step = [1, 2, 5, 10, 20].find(size => (last - first) / size <= room) ?? 50;
  const years = [];
  for (let year = Math.ceil(first / step) * step; year <= last; year += step) years.push(year);
  return years.map(year => ({ label:String(year), x:xAt(year) }))
    .filter(({ x }) => x >= left - .5 && x <= right + .5)
    .map(tick => ({ ...tick, anchor:tick.x > right - 16 ? 'end' : tick.x < left + 16 ? 'start' : 'middle' }));
}

// The drawing uses real pixels, so labels keep their size on every screen.
export const chartSize = width => ({ w:width, h:width < 480 ? 210 : 280 });

export function chartGeometry(indicator, lang, width = 620) {
  const series = indicator.series;
  const first = series.at(0);
  const latest = series.at(-1);
  const { w, h } = chartSize(width);
  const values = series.map(({ value }) => value);
  const scale = scaleTicks(Math.min(...values), Math.max(...values));
  const low = scale.at(-1);
  const high = scale[0];
  const labels = scale.map(value => amount(indicator, value, lang));
  const left = Math.max(...labels.map(text => text.length)) * 6.7 + 12;
  const right = w - 8;
  const top = 12;
  const bottom = h - 28;
  const yAt = value => high === low ? (top + bottom) / 2 : bottom - (bottom - top) * (value - low) / (high - low);
  const ticks = scale.map((value, i) => ({ label:labels[i], y:yAt(value) }));
  const start = Date.parse(first.period);
  const duration = Date.parse(latest.period) - start || 1;
  const xAt = period => left + (right - left) * (Date.parse(period) - start) / duration;
  const points = series.map(({ period, value }) => [xAt(period), yAt(value)]);
  const sameMonth = indicator.matchingPeriods ? first.period.slice(4) : '';
  const years = yearLabels(Number(first.period.slice(0, 4)), Number(latest.period.slice(0, 4)), year => xAt(year + (sameMonth || (first.period.length === 4 ? '' : '-01'))), left, right);
  const periodIndex = (period) => {
    if (indicator.matchingPeriods) return Number(period.slice(0, 4));
    if (period.length === 4) return Number(period);
    if (period.length === 7) return Number(period.slice(0, 4)) * 12 + Number(period.slice(5));
    return Date.parse(period) / 86_400_000;
  };
  const groups = [[points[0]]];
  // Exchange rates are sampled about once a month, so a gap starts after 45 days.
  const step = indicator.matchingPeriods ? 1 : first.period.length === 10 ? 45 : indicator.frequency === 'quarterly' ? 3 : 1;
  for (let i = 1; i < points.length; i++) {
    const previous = series[i - 1].period;
    const current = series[i].period;
    if (periodIndex(current) - periodIndex(previous) > step ||
        (indicator.cumulative && !indicator.matchingPeriods && current.slice(0, 4) !== previous.slice(0, 4))) {
      groups.push([]);
    }
    groups.at(-1).push(points[i]);
  }
  const [lastX, lastY] = points.at(-1);
  const label = `${copy[lang].chartTitle}: ${indicator.title[lang]}. ${observationLabel(indicator, first.period, lang)} · ${amount(indicator, first.value, lang)} ${displayUnit(indicator, lang)}; ${observationLabel(indicator, latest.period, lang)} · ${amount(indicator, latest.value, lang)} ${displayUnit(indicator, lang)}.`;
  return { w, h, left, right, top, bottom, ticks, years, groups, lastX, lastY, label };
}

export function updateTrend(container, entry, lang, geometry) {
  const svg = container.querySelector('svg');
  if (!svg) return;
  const { w, h, left, right, top, bottom, ticks, years, groups, lastX, lastY, label } = geometry;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const nodes = [svg.querySelector("defs")];
  const append = (tag, attributes, text) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
    if (text) element.textContent = text;
    nodes.push(element);
  };

  for (const { label:text, y } of ticks) {
    append('text', { x: 0, y, 'dominant-baseline': 'middle' }, text);
    append('line', { x1: left, x2: right, y1: y, y2: y });
  }
  for (const { label:text, x, anchor } of years) {
    append('line', { x1:x, x2:x, y1:top, y2:bottom, class:'year' });
    append('text', { x, y:bottom + 20, 'text-anchor':anchor }, text);
  }
  for (const group of groups) {
    if (group.length === 1) {
      const [[cx, cy]] = group;
      append('circle', { cx, cy, r: 3, fill: 'currentColor' });
    } else {
      const points = group.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
      append('polygon', { points: `${group[0][0]},${bottom} ${points} ${group.at(-1)[0]},${bottom}`, fill: 'url(#area)' });
      append('polyline', { points, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.25,
        'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
    }
  }
  append('line', { class:'trace', x1:lastX, x2:lastX, y1:lastY, y2:bottom });
  append('circle', { cx: lastX, cy: lastY, r: 5, fill: 'currentColor' });
  svg.setAttribute('aria-label', label);
  svg.replaceChildren(...nodes);
}

// A small unlabelled line for lists. Only the last unbroken run is drawn, in a 100 × 28 box.
export function miniTrend(entry) {
  const run = chartGeometry(comparableTrend(entry), 'en').groups.at(-1);
  if (run.length < 3) return '';
  const size = Math.min(run.length, 28);
  const points = Array.from({ length:size }, (_, i) => run[Math.round(i * (run.length - 1) / (size - 1))]);
  const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${Math.round(2 + 96 * (x - left) / (right - left))} ${
    bottom === top ? 14 : Math.round((3 + 22 * (y - top) / (bottom - top)) * 10) / 10}`).join('');
}

// Periods worth offering for the chart: at least three points and shorter than the full history. 0 means everything.
export function trendRanges(series) {
  const span = Number(series.at(-1).period.slice(0, 4)) - Number(series[0].period.slice(0, 4));
  const choices = series[0].period.length === 4 ? [5, 10, 20] : [1, 3, 5];
  const useful = choices.filter(count => count < span && recentPoints(series, count).length > 2);
  return useful.length ? [...useful, 0] : [0];
}

export const yearsText = (count, lang) => ({
  ru:`${count} ${{ one:'год', few:'года' }[new Intl.PluralRules('ru').select(count)] ?? 'лет'}`,
  uz:`${count} yil`, en:count === 1 ? '1 year' : `${count} years`,
}[lang]);

export function recentPoints(series, years) {
  if (!years) return series;
  const last = series.at(-1).period;
  const start = String(Number(last.slice(0, 4)) - years) + last.slice(4);
  return series.filter(point => point.period >= start);
}
