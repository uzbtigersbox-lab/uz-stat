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

export function chartGeometry(indicator, lang) {
  const series = indicator.series;
  const first = series.at(0);
  const latest = series.at(-1);
  const w = 340;
  const h = 102;
  const values = series.map(({ value }) => value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const ticks = high === low ? [high] : [high, low];
  const left = Math.max(...ticks.map(value => amount(indicator, value, lang).length)) * 7.1 + 10;
  const right = w - 5;
  const top = 10;
  const bottom = h - 9;
  const timestamps = series.map(({ period }) => Date.parse(period));
  const duration = timestamps.at(-1) - timestamps[0] || 1;
  const points = series.map(({ value }, i) => [
    left + (right - left) * (timestamps[i] - timestamps[0]) / duration,
    high === low ? (top + bottom) / 2 : bottom - (bottom - top) * (value - low) / (high - low),
  ]);
  const periodIndex = (period) => {
    if (indicator.matchingPeriods) return Number(period.slice(0, 4));
    if (period.length === 4) return Number(period);
    if (period.length === 7) return Number(period.slice(0, 4)) * 12 + Number(period.slice(5));
    return Date.parse(period) / 86_400_000;
  };
  const groups = [[points[0]]];
  const step = !indicator.matchingPeriods && indicator.frequency === 'quarterly' ? 3 : 1;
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
  return { w, h, left, right, top, bottom, low, high, ticks, groups, lastX, lastY, label };
}

export function updateTrend(container, entry, lang, geometry) {
  const svg = container.querySelector('svg');
  if (!svg) return;
  const { left, right, top, bottom, low, high, ticks, groups, lastX, lastY, label } = geometry;
  const nodes = [svg.querySelector("defs")];
  const append = (tag, attributes, text) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
    if (text) element.textContent = text;
    nodes.push(element);
  };

  for (const [index, value] of ticks.entries()) {
    const y = high === low ? (top + bottom) / 2 : index === 0 ? top : bottom;
    append('text', { x: 0, y, 'dominant-baseline': 'middle' }, amount(entry, value, lang));
    append('line', { x1: left, x2: right, y1: y, y2: y });
  }
  for (const group of groups) {
    if (group.length === 1) {
      const [[cx, cy]] = group;
      append('circle', { cx, cy, r: 2.3, fill: 'currentColor' });
    } else {
      const points = group.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
      append('polygon', { points: `${group[0][0]},${bottom} ${points} ${group.at(-1)[0]},${bottom}`, fill: 'url(#area)' });
      append('polyline', { points, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5,
        'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' });
    }
  }
  append('line', { class:'trace', x1:lastX, x2:lastX, y1:lastY, y2:bottom });
  append('circle', { cx: lastX, cy: lastY, r: 3.5, fill: 'currentColor' });
  svg.setAttribute('aria-label', label);
  svg.replaceChildren(...nodes);
  const [first, last] = container.querySelectorAll('.chart-scale span');
  if (first && last) {
    first.textContent = observationLabel(entry, entry.series[0].period, lang);
    last.textContent = observationLabel(entry, entry.series.at(-1).period, lang);
    last.hidden = entry.series.length === 1;
  }
}
