// Two regions side by side. The same functions run at build time and in the browser.
import { formatValue } from './content.mjs';
import { amount, displayUnit, observationLabel } from './display.mjs';

const text = (ru, uz, en) => ({ ru, uz, en });
const per1000 = text('на 1 000 жителей', '1 000 aholiga', 'per 1,000 residents');

// `better` says which value most people would prefer. Other rows only describe the region.
export const versusGroups = [
  { title:text('Деньги и работа', 'Pul va ish', 'Money and work'), rows:[
    { id:'average-wage', better:'high', title:text('Средняя зарплата', 'Oʻrtacha ish haqi', 'Average wage') },
    { id:'real-income-per-capita', better:'high', title:text('Доход на жителя за год', 'Aholi jon boshiga yillik daromad', 'Income per person, year') },
    { id:'unemployment', better:'low', title:text('Безработица', 'Ishsizlik', 'Unemployment') },
    { id:'poverty-rate', better:'low', title:text('Бедность', 'Kambagʻallik', 'Poverty') },
    { id:'gdp-per-capita', title:text('ВРП на жителя', 'Aholi jon boshiga YAHM', 'GRP per person') },
  ] },
  { title:text('Условия жизни', 'Yashash sharoiti', 'Living conditions'), rows:[
    { id:'life-expectancy', better:'high', title:text('Продолжительность жизни', 'Umr davomiyligi', 'Life expectancy') },
    { id:'housing-area-per-capita', better:'high', title:text('Жильё на человека', 'Bir kishiga uy-joy', 'Housing per person') },
    { id:'physicians', better:'high', title:text('Врачи', 'Shifokorlar', 'Physicians') },
    { id:'hospital-beds', better:'high', title:text('Больничные койки', 'Shifoxona oʻrinlari', 'Hospital beds') },
    { id:'preschool-coverage', better:'high', title:text('Дети 3–6 лет в детских садах', 'Bogʻchadagi 3–6 yoshli bolalar', 'Children aged 3–6 in preschool') },
  ] },
  { title:text('Люди', 'Odamlar', 'People'), rows:[
    { id:'population', title:text('Население', 'Aholi soni', 'Population') },
    { id:'urban-share', title:text('Живут в городах', 'Shaharlarda yashaydi', 'Live in towns and cities') },
    { id:'births-rate', title:text('Рождения', 'Tugʻilish', 'Births') },
    { id:'students-rate', title:text('Студенты вузов', 'Oliy taʼlim talabalari', 'University students') },
  ] },
];
const definitions = versusGroups.flatMap(group => group.rows);

// Latest values of every row for all regions and the country. Rates use the average population of the year.
export function versusData(indicators, national) {
  const get = id => indicators.find(metric => metric.id === id);
  const country = (id, period) => national.find(entry => entry.id === 'siat-' + id)?.series.find(point => point.period === period)?.value ?? null;
  const people = get('population');
  const share = { unit:{ ru:'%', uz:'%', en:'%' } }, rate = { unit:per1000 };
  return Object.fromEntries(definitions.map(({ id }) => {
    const metric = get(id);
    if (metric) {
      const { period, values } = metric.series.at(-1);
      return [id, { metric:{ id, unit:metric.unit, frequency:metric.frequency, fullNumbers:true }, period, values:{ ...values, uzb:country(id, period) } }];
    }
    const source = get({ 'urban-share':'urban-population', 'births-rate':'births', 'students-rate':'higher-education-students' }[id]);
    const { period, values } = source.series.at(-1);
    const from = value => people.series.find(point => point.period === value)?.values;
    const size = key => {
      const read = year => key === 'uzb' ? country('population', year) : from(year)?.[key];
      if (id === 'urban-share') return read(period);
      const pair = [read(period), read(String(Number(period) + 1))];
      return pair.every(Number.isFinite) ? (pair[0] + pair[1]) / 2 : null;
    };
    const counted = { ...values, uzb:country(source.id, period) };
    // Population is published in thousands, so people per thousand residents need no further scaling.
    const result = Object.fromEntries(Object.entries(counted).map(([key, value]) => {
      const base = size(key);
      return [key, value === null || !base ? null : Math.round(value / base * (id === 'urban-share' ? 1000 : 10)) / 10];
    }));
    return [id, { metric:{ id, ...(id === 'urban-share' ? share : rate) }, period, values:result }];
  }));
}

export function versusRows(data, a, b, lang) {
  return versusGroups.map(group => ({ title:group.title[lang], rows:group.rows.map(row => {
    const { metric, period, values } = data[row.id];
    const left = values[a], right = values[b], top = Math.max(left, right) || 1;
    const percent = metric.unit.ru.startsWith('%');
    const low = Math.min(left, right);
    const gap = left === right ? '' : percent
      ? `${formatValue(Math.round(Math.abs(left - right) * 10) / 10, lang)} ${{ ru:'п. п.', uz:'foiz bandi', en:'pp' }[lang]}`
      : low > 0 && top / low >= 2 ? { ru:`в ${formatValue(Math.round(top / low * 10) / 10, lang)} раза`, uz:`${formatValue(Math.round(top / low * 10) / 10, lang)} baravar`, en:`${formatValue(Math.round(top / low * 10) / 10, lang)} times` }[lang]
        : low > 0 ? `${formatValue(Math.round((top / low - 1) * 1000) / 10, lang)} %` : '';
    const winner = !row.better || left === right ? '' : (left > right) === (row.better === 'high') ? 'a' : 'b';
    return { id:row.id, title:row.title[lang], unit:displayUnit(metric, lang), period:observationLabel(metric, period, lang), gap, winner,
      a:{ value:left, text:amount(metric, left, lang), width:left / top * 100 }, b:{ value:right, text:amount(metric, right, lang), width:right / top * 100 },
      country:values.uzb === null ? '' : amount(metric, values.uzb, lang) };
  }) }));
}

export function versusScore(groups) {
  const rows = groups.flatMap(group => group.rows), count = side => rows.filter(row => row.winner === side).length;
  return { a:count('a'), b:count('b'), total:definitions.filter(row => row.better).length };
}

const escape = value => String(value).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

export function versusHtml(groups, names, lang) {
  const pick = (ru, uz, en) => ({ ru, uz, en })[lang];
  const side = (row, key) => `<td class="side ${key}${row.winner === key ? ' wins' : ''}" data-name="${escape(names[key])}"><b>${escape(row[key].text)}</b>${row.winner === key ? `<span class="visually-hidden">${pick('лучше', 'yaxshiroq', 'better')}</span>` : ''}<i style="--share:${row[key].width.toFixed(1)}%" aria-hidden="true"></i></td>`;
  return groups.map(group => `<tbody><tr class="group"><th colspan="3" scope="rowgroup">${escape(group.title)}</th></tr>${group.rows.map(row =>
    `<tr data-row="${row.id}">${side(row, 'a')}<th scope="row">${escape(row.title)}<small>${escape(row.unit)} · ${escape(row.period)}</small>${row.country ? `<small>${pick('По стране', 'Mamlakat boʻyicha', 'National')}: ${escape(row.country)}</small>` : ''}${row.gap ? `<small class="gap">${pick('Разница', 'Farq', 'Difference')}: ${escape(row.gap)}</small>` : ''}</th>${side(row, 'b')}</tr>`).join('')}</tbody>`).join('');
}
