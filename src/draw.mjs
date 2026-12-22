// "Draw the chart": the visitor continues a line, then sees what really happened.
import { formatValue } from './content.mjs';
import { yearLabels } from './trend.mjs';

const text = (ru, uz, en) => ({ ru, uz, en });

// `known` is the last year shown at the start. `max` leaves room above the real values, so the scale gives nothing away.
export const rounds = [
  { id:'siat-births', known:'2016', from:'2010', scale:1e-6, max:1.4, digits:2, unit:text('млн детей', 'mln bola', 'million children'),
    title:text('Сколько детей рождается за год?', 'Bir yilda nechta bola tugʻiladi?', 'How many children are born each year?') },
  { id:'siat-inbound-tourist-trips', known:'2016', from:'2012', scale:1e-3, max:16, digits:1, unit:text('млн поездок', 'mln safar', 'million trips'),
    title:text('Сколько туристических поездок иностранцы совершают в Узбекистан?', 'Chet elliklar Oʻzbekistonga nechta sayyohlik safari qiladi?', 'How many tourist trips do foreigners make to Uzbekistan?') },
  { id:'siat-higher-education-students', known:'2000', from:'1990', scale:1e-6, max:2.4, digits:2, unit:text('млн студентов', 'mln talaba', 'million students'),
    title:text('Сколько студентов учится в вузах?', 'Oliy taʼlimda nechta talaba oʻqiydi?', 'How many students are in higher education?') },
  { id:'wdi-fertility', known:'1975', from:'1960', scale:1, max:9, digits:1, unit:text('ребёнка на женщину', 'bola, bir ayolga', 'children per woman'),
    title:text('Сколько детей в среднем приходится на одну женщину?', 'Bir ayolga oʻrtacha nechta bola toʻgʻri keladi?', 'How many children does a woman have on average?') },
  { id:'wdi-internet-users', known:'2008', from:'2000', scale:1, max:100, digits:0, unit:text('% жителей', '% aholi', '% of residents'),
    title:text('Какая доля жителей пользуется интернетом?', 'Aholining qancha qismi internetdan foydalanadi?', 'What share of people use the internet?') },
  { id:'wdi-child-mortality', known:'1995', from:'1980', scale:1, max:150, digits:0, unit:text('на 1 000 родившихся', 'ta, 1 000 tugʻilishga', 'per 1,000 births'),
    title:text('Сколько детей не доживает до пяти лет?', 'Nechta bola besh yoshga yetmaydi?', 'How many children die before the age of five?') },
];

export function roundData(round, series) {
  const points = series.filter(point => point.period >= round.from).map(point => ({ year:Number(point.period), value:point.value * round.scale }));
  const known = points.findIndex(point => point.year === Number(round.known));
  return { points, known };
}

// 100 means an exact match. The average miss is measured against the whole range of the real line.
export function score(points, known, guess) {
  const actual = points.slice(known + 1).map(point => point.value), all = points.map(point => point.value);
  const range = Math.max(...all) - Math.min(...all);
  const miss = actual.reduce((sum, value, i) => sum + Math.abs(value - guess[i]), 0) / actual.length;
  return Math.max(0, Math.round(100 * (1 - 1.5 * miss / range)));
}

export const showValue = (round, value, lang) => formatValue(Number(value.toFixed(round.digits)), lang);

export function drawGeometry(round, { points }, lang, width) {
  const small = width < 480, w = width, h = small ? 300 : 400, top = 16, bottom = h - 30;
  const ticks = [0, .25, .5, .75, 1].map(part => part * round.max);
  const labels = ticks.map(value => formatValue(Number(value.toFixed(2)), lang));
  const left = Math.max(...labels.map(label => label.length)) * 7.2 + 12, right = w - 16;
  const first = points[0].year, last = points.at(-1).year;
  const x = year => left + (right - left) * (year - first) / (last - first);
  const y = value => bottom - (bottom - top) * value / round.max;
  return { w, h, top, bottom, left, right, x, y, first, last,
    value:pixel => Math.max(0, Math.min(round.max, round.max * (bottom - pixel) / (bottom - top))),
    ticks:ticks.map((value, i) => ({ y:y(value), label:labels[i] })), years:yearLabels(first, last, x, left, right) };
}
const path = points => points.map(([x, y]) => `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`).join(' ');

// `guess` has one value for every hidden year, null until it is drawn.
export function drawSvg(round, data, guess, lang, { width = 900, reveal = false, cursor = null, label = '' } = {}) {
  const plot = drawGeometry(round, data, lang, width);
  const { points, known } = data, { x, y, top, bottom, left, right } = plot;
  const start = points[known], hidden = points.slice(known + 1);
  const drawn = hidden.map((point, i) => guess[i] === null ? null : [x(point.year), y(guess[i])]).filter(Boolean);
  const at = point => [x(point.year), y(point.value)];
  const end = points.at(-1);
  // The label clears both lines where they pass under it.
  const near = [...points.map(at), ...drawn].filter(([px]) => px > right - 60).map(([, py]) => py);
  return { plot, svg:`<svg viewBox="0 0 ${plot.w} ${plot.h}" height="${plot.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label.replaceAll('"', '&quot;')}">${
    reveal ? '' : `<rect class="zone" x="${x(start.year)}" y="${top}" width="${right - x(start.year)}" height="${bottom - top}" rx="8"/>`}${
    plot.ticks.map(tick => `<text x="0" y="${tick.y}" dominant-baseline="middle">${tick.label}</text><line x1="${left}" x2="${right}" y1="${tick.y}" y2="${tick.y}"/>`).join('')}${
    plot.years.map(tick => `<text x="${tick.x}" y="${bottom + 21}" text-anchor="${tick.anchor}">${tick.label}</text>`).join('')}${
    cursor === null || reveal ? '' : `<line class="cursor" x1="${x(hidden[cursor].year)}" x2="${x(hidden[cursor].year)}" y1="${top}" y2="${bottom}"/>`}${
    drawn.length ? `<polyline class="guess" points="${path([at(start), ...drawn])}"/>` : ''}${
    reveal ? `<polyline class="actual" pathLength="1" points="${path([at(start), ...hidden.map(at)])}"/>` : ''}<polyline class="given" points="${path(points.slice(0, known + 1).map(at))}"/><circle class="start" cx="${at(start)[0]}" cy="${at(start)[1]}" r="6"/>${
    reveal ? `<circle class="end" cx="${at(end)[0]}" cy="${at(end)[1]}" r="5"/><text class="end-label" x="${right}" y="${Math.max(top + 12, Math.min(...near) - 12)}" text-anchor="end">${showValue(round, end.value, lang)}</text>` : ''}</svg>` };
}
