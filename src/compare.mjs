// Put several annual series on one axis. Different units are compared as an index with a common base year.
import { formatValue } from './content.mjs';
import { amount, displayUnit } from './display.mjs';
import { scaleTicks, yearLabels } from './trend.mjs';

export const maxSeries = 4;

// Year-to-date totals of an unfinished year cannot stand next to full years.
export const comparable = entry => !entry.cumulative && entry.id !== 'siat-quarterly-population';

export const presets = [
  { id:'wage-prices', ids:['siat-average-wage', 'cbu-usd'], ru:'Зарплата и курс доллара', uz:'Ish haqi va dollar kursi', en:'Wages and the dollar rate' },
  { id:'trade', ids:['siat-exports', 'siat-imports'], ru:'Экспорт и импорт', uz:'Eksport va import', en:'Exports and imports' },
  { id:'population', ids:['siat-births', 'siat-deaths'], ru:'Рождения и смерти', uz:'Tugʻilish va oʻlim', en:'Births and deaths' },
  { id:'economy', ids:['wdi-services-share', 'wdi-industry-share', 'wdi-agriculture-share'], ru:'Из чего состоит ВВП', uz:'YaIM tarkibi', en:'What makes up GDP' },
  { id:'residence', ids:['siat-urban-population', 'siat-rural-population'], ru:'Город и село', uz:'Shahar va qishloq', en:'Urban and rural' },
  { id:'life', ids:['wdi-life-women', 'wdi-life-men'], ru:'Продолжительность жизни женщин и мужчин', uz:'Ayollar va erkaklar umri', en:'Life expectancy of women and men' },
  { id:'education', ids:['siat-school-students', 'siat-higher-education-students'], ru:'Школьники и студенты', uz:'Oʻquvchilar va talabalar', en:'School and university students' },
  { id:'sectors', ids:['siat-wage-finance', 'siat-wage-information', 'siat-wage-education', 'siat-wage-health'], ru:'Зарплаты: финансы, ИТ, школа, медицина', uz:'Ish haqi: moliya, IT, taʼlim, tibbiyot', en:'Pay in finance, IT, education and health' },
];

// Entries hold one observation per year. Values are matched by calendar year.
export function compareModel(entries, { from, to, mode } = {}) {
  const maps = entries.map(entry => new Map(entry.series.map(point => [Number(point.period.slice(0, 4)), point.value])));
  const all = [...new Set(maps.flatMap(map => [...map.keys()]))].sort((a, b) => a - b);
  const shared = all.filter(year => maps.every(map => map.has(year)));
  if (!shared.length) return { years:[], all, lines:[], mode:'value', sameUnit:false, reason:'no-common' };
  // Show the years every series covers. A wider range can be chosen by hand.
  const start = from && all.includes(from) ? from : shared[0];
  const end = to && all.includes(to) && to > start ? to : shared.at(-1);
  const years = all.filter(year => year >= start && year <= end);
  const sameUnit = entries.every(entry => entry.unit.ru === entries[0].unit.ru);
  const base = years.find(year => maps.every(map => map.get(year) > 0));
  const canIndex = base !== undefined && entries.every((entry, i) => years.every(year => !maps[i].has(year) || maps[i].get(year) >= 0));
  const chosen = sameUnit && (mode !== 'index' || !canIndex) ? 'value' : 'index';
  if (chosen === 'index' && !canIndex) return { years, all, lines:[], mode:chosen, sameUnit, canIndex, reason:'no-base' };
  const lines = entries.map((entry, i) => ({
    entry,
    points:years.filter(year => maps[i].has(year)).map(year => {
      const value = maps[i].get(year);
      return { year, value, plotted:chosen === 'index' ? 100 * value / maps[i].get(base) : value };
    }),
  }));
  return { years, all, lines, mode:chosen, sameUnit, canIndex, base, reason:'' };
}

export function compareGeometry(model, lang, width = 900) {
  const w = width, h = width < 480 ? 240 : 360;
  const values = model.lines.flatMap(line => line.points.map(point => point.plotted));
  const scale = scaleTicks(Math.min(...values), Math.max(...values));
  const text = value => model.mode === 'index' ? formatValue(value, lang) : amount(model.lines[0].entry, value, lang);
  const labels = scale.map(text);
  const left = Math.max(...labels.map(label => label.length)) * 6.7 + 12, right = w - 30, top = 12, bottom = h - 28;
  const low = scale.at(-1), high = scale[0];
  const y = value => high === low ? (top + bottom) / 2 : bottom - (bottom - top) * (value - low) / (high - low);
  const first = model.years[0], last = model.years.at(-1);
  const x = year => left + (right - left) * (Number(year) - first) / (last - first || 1);
  return {
    w, h, left, right, top, bottom, x, y,
    ticks:scale.map((value, i) => ({ label:labels[i], y:y(value) })),
    years:yearLabels(first, last, x, left, right),
    lines:model.lines.map(line => {
      const groups = [];
      line.points.forEach((point, i) => {
        if (!i || point.year - line.points[i - 1].year > 1) groups.push([]);
        groups.at(-1).push([x(point.year), y(point.plotted)]);
      });
      return groups;
    }),
  };
}

export function comparedValue(entry, value, lang) {
  return `${amount(entry, value, lang)} ${displayUnit(entry, lang)}`;
}

const escape = text => String(text).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

// The same markup is produced at build time and in the browser. Every line ends with its number from the legend.
export function compareSvg(model, slots, lang, width = 900) {
  const plot = compareGeometry(model, lang, width);
  const { w, h, left, right, top, bottom } = plot;
  const round = value => Math.round(value * 100) / 100;
  const ends = plot.lines.map((groups, i) => ({ slot:slots[i], x:groups.at(-1).at(-1)[0], y:groups.at(-1).at(-1)[1] }))
    .sort((a, b) => a.y - b.y);
  // Keep the numbers apart when lines finish close together.
  ends.forEach((end, i) => { end.label = Math.max(end.y, i ? ends[i - 1].label + 20 : top + 2); });
  for (let i = ends.length - 1, limit = bottom - 2; i >= 0; i--, limit = ends[i + 1].label - 20) ends[i].label = Math.min(ends[i].label, limit);
  const label = model.lines.map(({ entry, points }) => `${entry.title[lang]}: ${points[0].year} · ${comparedValue(entry, points[0].value, lang)}; ${points.at(-1).year} · ${comparedValue(entry, points.at(-1).value, lang)}`).join('. ');
  const svg = `<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${escape(label)}" xmlns="http://www.w3.org/2000/svg">${
    plot.ticks.map(tick => `<text x="0" y="${round(tick.y)}" dominant-baseline="middle">${escape(tick.label)}</text><line x1="${round(left)}" x2="${round(right)}" y1="${round(tick.y)}" y2="${round(tick.y)}"/>`).join('')}${
    plot.years.map(tick => `<line class="year" x1="${round(tick.x)}" x2="${round(tick.x)}" y1="${top}" y2="${bottom}"/><text x="${round(tick.x)}" y="${bottom + 20}" text-anchor="${tick.anchor}">${tick.label}</text>`).join('')}<line class="cursor" x1="${round(right)}" x2="${round(right)}" y1="${top}" y2="${bottom}"/>${
    plot.lines.map((groups, i) => groups.map(group => group.length === 1
      ? `<circle class="s${slots[i]} point" cx="${round(group[0][0])}" cy="${round(group[0][1])}" r="4"/>`
      : `<polyline class="s${slots[i]}" points="${group.map(point => point.map(round).join()).join(' ')}"/>`).join('')).join('')}${
    ends.map(end => `<circle class="s${end.slot} badge" cx="${round(end.x + 18)}" cy="${round(end.label)}" r="9"/><text class="badge-number" x="${round(end.x + 18)}" y="${round(end.label)}" text-anchor="middle" dominant-baseline="central">${end.slot}</text>`).join('')}<g data-dots></g></svg>`;
  return { svg, plot };
}
