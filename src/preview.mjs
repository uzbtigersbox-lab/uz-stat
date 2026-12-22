// Pictures that messengers show next to a link. Each page gets its own headline figure.
import paths from './region-paths.json' with { type:'json' };
import { catalog, regional } from './snapshots.mjs';
import { catalogCopy } from './catalog.mjs';
import { projectName } from './content.mjs';
import { displayUnit, numberParts, observationLabel } from './display.mjs';
import { headline } from './insights.mjs';
import { sportCopy } from './sports.mjs';
import { topicPages } from './topics.mjs';
import { comparableTrend } from './trend.mjs';

const languages = ['uz', 'ru', 'en'];
const text = (ru, uz, en) => ({ ru, uz, en });
const byId = new Map(catalog.entries.map(entry => [entry.id, entry]));

const tools = {
  me:[text('Вы в цифрах', 'Siz raqamlarda', 'You in numbers'), text('Сколько детей родилось вместе с вами? Сколько жителей страны младше вас?', 'Siz bilan birga nechta bola tugʻilgan? Mamlakatda qancha kishi sizdan yosh?', 'How many children were born with you? How many residents are younger?')],
  money:[text('Мои деньги', 'Mening pulim', 'My money'), text('Ваша личная инфляция, проверка зарплаты и цена денег в разные годы', 'Shaxsiy inflyatsiyangiz, ish haqini tekshirish va turli yillarda pul qadri', 'Your personal inflation, a salary check and what money was worth')],
  visitors:[text('Гостям Узбекистана', 'Oʻzbekiston mehmonlariga', 'Visiting Uzbekistan'), text('Цены в вашей валюте, числа по-узбекски и сравнение с вашей страной', 'Narxlar valyutangizda, sonlar oʻzbekcha va mamlakatingiz bilan taqqoslash', 'Prices in your currency, numbers in Uzbek and a comparison with your country')],
  draw:[text('Нарисуйте график', 'Grafikni chizing', 'Draw the chart'), text('Угадайте, как менялась страна. Игра на настоящих данных', 'Mamlakat qanday oʻzgarganini toping. Haqiqiy maʼlumotlar asosidagi oʻyin', 'Guess how the country changed. A game on real data')],
  versus:[text('Два региона рядом', 'Ikki hudud yonma-yon', 'Two regions side by side'), text('Зарплаты, жильё, врачи, безработица и другие условия жизни', 'Ish haqi, uy-joy, shifokorlar, ishsizlik va boshqa yashash sharoitlari', 'Pay, housing, physicians, unemployment and other living conditions')],
  countries:[text('Узбекистан и другие страны', 'Oʻzbekiston va boshqa mamlakatlar', 'Uzbekistan and other countries'), text('Место среди десяти стран по 15 показателям', '15 koʻrsatkich boʻyicha oʻn mamlakat orasidagi oʻrni', 'Its place among ten countries on 15 indicators')],
  people:[text('Узбекистан в 100 людях', '100 kishida Oʻzbekiston', 'Uzbekistan as 100 people'), text('Вся страна, если бы в ней жило сто человек', 'Agar mamlakatda yuz kishi yashaganida', 'The whole country if only a hundred people lived there')],
  compare:[text('Сравнить показатели', 'Koʻrsatkichlarni taqqoslash', 'Compare indicators'), text('До четырёх показателей на одном графике', 'Bitta grafikda toʻrttagacha koʻrsatkich', 'Up to four indicators on one chart')],
  catalog:[text('Каталог статистики', 'Statistika katalogi', 'Statistics catalogue'), text('Зарплаты, цены, курсы, население и другие ряды по годам', 'Ish haqi, narxlar, kurslar, aholi va boshqa yillik qatorlar', 'Pay, prices, exchange rates, population and more, year by year')],
  regions:[text('Регионы Узбекистана', 'Oʻzbekiston hududlari', 'Regions of Uzbekistan'), text('14 территорий рядом по каждому показателю', 'Har bir koʻrsatkich boʻyicha 14 hudud yonma-yon', '14 areas side by side on every indicator')],
  sports:[languages.reduce((names, lang) => ({ ...names, [lang]:sportCopy[lang].title }), {}), text('Медали Олимпийских и Паралимпийских игр', 'Olimpiya va Paralimpiya oʻyinlari medallari', 'Medals of the Olympic and Paralympic Games')],
};

function figure(entry, lang) {
  const point = entry.series.at(-1), { number, scale } = numberParts(entry, point.value, lang);
  return { big:number + (displayUnit(entry, lang) === '%' ? ' %' : ''), unit:[scale, displayUnit(entry, lang)].filter(part => part && part !== '%').join(' '), period:observationLabel(entry, point.period, lang) };
}
const upper = value => value[0].toUpperCase() + value.slice(1);

const content = new Map([
  ...Object.entries(tools).map(([page, [title, lead]]) => [page, lang => ({ title:title[lang], lead:lead[lang], art:page === 'draw' ? 'draw' : page === 'regions' || page === 'versus' ? 'map' : 'samarkand' })]),
  ...catalog.entries.map(entry => [`catalog/${entry.id}`, lang => ({ title:headline(entry, lang) ?? entry.title[lang], ...figure(entry, lang), line:comparableTrend(entry).series.slice(-40).map(point => point.value) })]),
  ...Object.entries(topicPages).map(([id, topic]) => [`topics/${id}`, lang => {
    const entry = byId.get(topic.lead[0]);
    return { title:catalogCopy[lang].categories[id], ...figure(entry, lang), period:`${headline(entry, lang) ?? entry.title[lang]}, ${figure(entry, lang).period}`, line:comparableTrend(entry).series.slice(-40).map(point => point.value) };
  }]),
  ...regional.regions.map(region => [`regions/${region.id}`, lang => {
    const metric = regional.indicators.find(item => item.id === 'population'), wage = regional.indicators.find(item => item.id === 'average-wage');
    const row = item => figure({ ...item, series:[{ period:item.series.at(-1).period, value:item.series.at(-1).values[region.id] }] }, lang);
    const pay = row(wage);
    return { title:upper(region.name[lang]), ...row(metric), lead:`${text('Средняя зарплата', 'Oʻrtacha ish haqi', 'Average wage')[lang]}: ${pay.big} ${pay.unit}, ${pay.period}`, art:'map', region:region.id };
  }]),
]);

export const hasPreview = page => content.has(page);
export const previews = languages.flatMap(lang => [...content].map(([page, make]) => ({ lang, page, make:() => make(lang) })));

const escape = value => String(value).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

// Average letter widths of Inter. Slightly generous, so a line never runs past its limit.
const letter = char => /[ .,:;·|!iljIt'ʻʼ()-]/.test(char) ? .33 : /[mwМШЩЮЖФMWшщюжфм%]/.test(char) ? .9 : /\p{Lu}/u.test(char) ? .72 : .61;
export const textWidth = (value, size) => [...value].reduce((sum, char) => sum + letter(char), 0) * size;
export function wrap(value, size, limit) {
  const lines = [''];
  for (const word of value.split(' ')) {
    const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (lines.at(-1) && textWidth(next, size) > limit) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
// The largest size at which the text takes at most `rows` lines.
function fit(value, sizes, limit, rows) {
  for (const size of sizes) {
    const lines = wrap(value, size, limit);
    if (lines.length <= rows && lines.every(line => textWidth(line, size) <= limit)) return { size, lines };
  }
  const size = sizes.at(-1), lines = wrap(value, size, limit).slice(0, rows);
  lines[rows - 1] += '…';
  return { size, lines };
}

function trend(values) {
  const low = Math.min(...values), high = Math.max(...values), left = 640, right = 1128, top = 330, bottom = 540;
  const points = values.map((value, i) => [left + (right - left) * i / (values.length - 1), high === low ? (top + bottom) / 2 : bottom - (bottom - top) * (value - low) / (high - low)].map(Math.round));
  const line = points.map(point => point.join(',')).join(' ');
  const [x, y] = points.at(-1);
  return `<polygon points="${left},630 ${line} ${right},630" fill="url(#fade)"/><polyline points="${line}" fill="none" stroke="#7df0dc" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="#7df0dc" stroke-width="6"/>`;
}
const map = region => `<g transform="translate(600 232) scale(.8)">${Object.entries(paths).map(([id, path]) => `<path d="${path}" fill="${id === region ? '#7df0dc' : '#ffffff'}" fill-opacity="${id === region ? 1 : .2}" stroke="#0b4a9c" stroke-width="2" fill-rule="evenodd"/>`).join('')}${region === 'tashkent-city' ? '<circle cx="534" cy="230" r="13" fill="#7df0dc" stroke="#fff" stroke-width="4"/>' : ''}</g>`;
const game = '<rect x="860" y="250" width="268" height="300" rx="18" fill="#ffffff" fill-opacity=".1"/><g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M610 480L690 462L770 470L860 430" stroke="#fff"/><path d="M860 430C930 420 970 330 1030 345S1090 300 1120 280" stroke="#ffb366" stroke-dasharray="2 22"/></g><circle cx="860" cy="430" r="14" fill="#fff"/>';

export function previewSvg({ title, lead, big, unit, period, line, art, region }, picture = '') {
  const name = fit(title, big ? [58, 52, 46, 40] : [82, 74, 66, 58, 50], big ? 1056 : art === 'samarkand' ? 700 : 760, 2);
  let y = big ? 190 : 150 + name.size, body = '';
  const put = (value, size, color, family = 'Inter Card') => { body += `<text x="72" y="${y}" font-family="${family}" font-size="${size}" fill="${color}">${escape(value)}</text>`; };
  for (const part of name.lines) {
    y += part === name.lines[0] ? 0 : name.size * 1.16;
    put(part, name.size, '#ffffff', 'Inter Card Bold');
  }
  if (big) {
    const value = fit(big, [138, 120, 104, 90, 76], line || art ? 540 : 1000, 1);
    y = Math.max(y + value.size + 24, 372);
    put(value.lines[0], value.size, '#7df0dc', 'Inter Card Bold');
    for (const [size, color, content] of [[34, '#ffffff', unit], [27, '#bfe0ff', period], [27, '#bfe0ff', lead]]) {
      if (!content) continue;
      for (const part of fit(content, [size, size - 3], 520, 2).lines) {
        y += size * 1.35 + (size === 34 ? 12 : 0);
        put(part, size, color);
      }
    }
  } else {
    y += 26;
    for (const part of fit(lead, [34, 31], 540, 4).lines) {
      y += 46;
      put(part, 34, '#d5eaff');
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#062257"/><stop offset=".55" stop-color="#0a4796"/><stop offset="1" stop-color="#0d7ba6"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7df0dc" stop-opacity=".38"/><stop offset="1" stop-color="#7df0dc" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#sky)"/>${
    line?.length > 1 ? trend(line) : art === 'map' ? map(region) : art === 'draw' ? game : picture}<text x="124" y="94" font-family="Inter Card Bold" font-size="30" fill="#fff">${projectName}</text><g fill="none" stroke="#7df0dc" stroke-width="4"><path d="M72 72h24v24h-24z"/><path d="M72 72h24v24h-24z" transform="rotate(45 84 84)"/></g>${body}</svg>`;
}
