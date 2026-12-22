// Text and drawings of the personal page. The same functions run at build time and in the browser.
import { formatValue } from './content.mjs';
import { ageLabel } from './life.mjs';

const escape = text => String(text).replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);
const plurals = new Intl.PluralRules('ru');
export const russian = (value, one, few, many) => ({ one, few }[plurals.select(value)] ?? many);

const millions = (value, lang) => `${formatValue(Math.round(value / 1e5) / 10, lang)} ${{ ru:'млн', uz:'mln', en:'million' }[lang]}`;
const tenth = value => Math.round(value * 10) / 10;

export function storyCards(story, lang) {
  const pick = (ru, uz, en) => ({ ru, uz, en })[lang];
  const f = value => formatValue(value, lang);
  const { birthYear:y, age, birthSeconds:s } = story;
  const share = Math.round(story.younger);
  const gained = tenth(tenth(story.lifeNow) - tenth(story.lifeThen ?? story.lifeNow));
  const fertility = tenth(story.fertilityThen ?? story.fertilityNow);
  const cards = [];
  cards.push({ id:'births', big:(story.birthsExact ? '' : '≈ ') + f(story.births),
    label:pick(`детей родилось в Узбекистане в ${y} году`, `bola ${y}-yilda Oʻzbekistonda tugʻilgan`, `children were born in Uzbekistan in ${y}`),
    detail:pick(`Один ребёнок примерно раз в ${s} ${russian(s, 'секунду', 'секунды', 'секунд')}. Одним из них могли быть вы.`, `Taxminan har ${s} soniyada bitta bola. Ulardan biri siz boʻlishingiz mumkin.`, `One child about every ${s} seconds. One of them may have been you.`) });
  if (age >= 1) cards.push({ id:'younger', big:`${share} %`,
    label:pick('жителей страны младше вас', 'aholi sizdan yosh', 'of residents are younger than you'),
    detail:pick(`В ${story.year} году вам исполнилось ${age} ${russian(age, 'год', 'года', 'лет')}. В группе ${ageLabel(story.group)} лет сейчас ${millions(story.peers, lang)} человек.`, `${story.year}-yilda ${age} yoshga toʻldingiz. ${ageLabel(story.group)} yosh guruhida ${millions(story.peers, lang)} kishi bor.`, `You turned ${age} in ${story.year}. The ${ageLabel(story.group)} age group has ${millions(story.peers, lang)} people.`) });
  const times = tenth(story.growth);
  if (age >= 1) cards.push({ id:'population', big:times >= 1.2 ? `× ${f(times)}` : `+${f(tenth((story.growth - 1) * 100))} %`,
    label:times >= 1.2 ? pick('во столько раз выросло население с года вашего рождения', 'baravar: tugʻilgan yilingizdan beri aholi shuncha koʻpaydi', 'the population has multiplied by this much since you were born') : pick('настолько выросло население с года вашего рождения', 'tugʻilgan yilingizdan beri aholi shuncha oshdi', 'population growth since the year you were born'),
    detail:pick(`Было ${millions(story.populationThen, lang)}, в ${story.year} году стало ${millions(story.populationNow, lang)} по ряду Всемирного банка.`, `${millions(story.populationThen, lang)} edi, ${story.year}-yilda Jahon banki qatori boʻyicha ${millions(story.populationNow, lang)} boʻldi.`, `From ${millions(story.populationThen, lang)} to ${millions(story.populationNow, lang)} in ${story.year}, using the World Bank series.`) });
  if (story.lifeThen !== null && gained >= .5) cards.push({ id:'life',
    big:pick(`+${f(gained)} ${Number.isInteger(gained) ? russian(gained, 'год', 'года', 'лет') : 'года'}`, `+${f(gained)} yil`, `+${f(gained)} ${gained === 1 ? 'year' : 'years'}`),
    label:pick('прибавила ожидаемая продолжительность жизни', 'kutilayotgan umr davomiyligi shuncha uzaydi', 'added to life expectancy at birth'),
    detail:pick(`Для родившихся в ${y} году она была ${f(tenth(story.lifeThen))}, для родившихся в ${story.lifeYear} году уже ${f(tenth(story.lifeNow))}.`, `${y}-yilda tugʻilganlar uchun ${f(tenth(story.lifeThen))} yosh, ${story.lifeYear}-yilda tugʻilganlar uchun ${f(tenth(story.lifeNow))} yosh.`, `It was ${f(tenth(story.lifeThen))} for people born in ${y} and ${f(tenth(story.lifeNow))} for those born in ${story.lifeYear}.`) });
  if (story.fertilityThen !== null) cards.push({ id:'fertility', big:f(fertility),
    label:pick(`${Number.isInteger(fertility) ? russian(fertility, 'ребёнок', 'ребёнка', 'детей') : 'ребёнка'} на одну женщину в год вашего рождения`, 'bola: tugʻilgan yilingizda bir ayolga toʻgʻri kelgan', 'children per woman in the year you were born'),
    detail:y === story.fertilityYear ? pick('Это самое свежее значение.', 'Bu eng soʻnggi qiymat.', 'This is the latest value.') : pick(`В ${story.fertilityYear} году показатель был ${f(tenth(story.fertilityNow))}. Это оценка, сколько детей женщина родит за всю жизнь.`, `${story.fertilityYear}-yilda bu koʻrsatkich ${f(tenth(story.fertilityNow))} boʻldi. U bir ayol umri davomida nechta farzand koʻrishini baholaydi.`, `The figure was ${f(tenth(story.fertilityNow))} in ${story.fertilityYear}. It estimates how many children a woman would have over her lifetime.`) });
  return cards;
}

export function storyHtml(story, lang) {
  return storyCards(story, lang).map((card, i) => `<li class="story-card" data-card="${card.id}" style="--i:${i}"><strong>${escape(card.big)}</strong><b>${escape(card.label)}</b><p>${escape(card.detail)}</p></li>`).join('');
}

export function milestonesHtml(story, lang) {
  const pick = (ru, uz, en) => ({ ru, uz, en })[lang];
  const f = value => formatValue(tenth(value), lang);
  const none = pick('нет данных', 'maʼlumot yoʻq', 'no data');
  const name = age => age === 0 ? pick('Вы родились', 'Siz tugʻildingiz', 'You were born') : age === story.age ? pick(`Сейчас, ${age}`, `Hozir, ${age}`, `Now, aged ${age}`)
    : age === 7 ? pick('Вам 7, пора в школу', '7 yosh, maktab vaqti', 'Aged 7, time for school') : pick('Вам 18', '18 yosh', 'Aged 18');
  const cell = (point, year, unit = '') => point ? `${f(point[1])}${unit}${point[0] === year ? '' : `<small>${point[0]}</small>`}` : `<span class="muted">${none}</span>`;
  const columns = [pick('Население', 'Aholi', 'Population'), pick('Продолжительность жизни, лет', 'Umr davomiyligi, yil', 'Life expectancy, years'), pick('Детей на женщину', 'Bir ayolga bola', 'Children per woman'), pick('Пользуются интернетом', 'Internetdan foydalanadi', 'Use the internet')];
  return `<thead><tr><th scope="col">${pick('Ваш возраст', 'Yoshingiz', 'Your age')}</th>${columns.map(text => `<th scope="col">${text}</th>`).join('')}</tr></thead><tbody>${story.milestones.map(row =>
    `<tr><th scope="row">${name(row.age)}<small>${row.year}</small></th><td data-label="${columns[0]}">${millions(row.population, lang)}</td><td data-label="${columns[1]}">${cell(row.life, row.year)}</td><td data-label="${columns[2]}">${cell(row.fertility, row.year)}</td><td data-label="${columns[3]}">${cell(row.internet, row.year, ' %')}</td></tr>`).join('')}</tbody>`;
}

// Men on the left, women on the right. The scale stays the same for every year, so growth is visible.
export function pyramidSvg(row, lang, { birthYear = null, max, width = 720 } = {}) {
  const small = width < 480;
  const w = width, step = small ? 20 : 22, bar = step - 3, top = 26, h = top + step * 17 + 28;
  const middle = small ? 42 : 52, side = (w - middle) / 2;
  const own = birthYear === null || birthYear > row.year ? -1 : Math.min(16, Math.floor((row.year - birthYear) / 5));
  const pick = (ru, uz, en) => ({ ru, uz, en })[lang];
  const round = value => Math.round(value * 10) / 10;
  const size = value => round((side - 6) * value / max);
  const lines = row.women.map((women, i) => {
    const y = top + (16 - i) * step, men = row.men[i];
    const kind = own === i ? ' own' : '';
    return `<g class="age${kind}" data-age="${i}"><rect class="hit" x="0" y="${y - 1}" width="${w}" height="${step}"/><rect class="men" x="${round(side - size(men))}" y="${y}" width="${size(men)}" height="${bar}" rx="2.5"/><rect class="women" x="${round(side + middle)}" y="${y}" width="${size(women)}" height="${bar}" rx="2.5"/><text x="${w / 2}" y="${y + bar / 2 + .5}" text-anchor="middle" dominant-baseline="central">${ageLabel(i)}</text></g>`;
  }).join('');
  const marks = [1, 2].filter(value => value * 1000 < max).flatMap(value => [side - size(value * 1000), side + middle + size(value * 1000)].map(x => `<line x1="${round(x)}" x2="${round(x)}" y1="${top - 4}" y2="${h - 24}"/><text x="${round(x)}" y="${h - 6}" text-anchor="middle">${value} ${pick('млн', 'mln', 'm')}</text>`)).join('');
  const label = pick(`Возраст и пол населения, ${row.year} год`, `Aholining yoshi va jinsi, ${row.year}-yil`, `Population by age and sex, ${row.year}`);
  return `<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"${own >= 0 ? ' class="has-own"' : ''}>${marks}<text class="side" x="0" y="12">${pick('Мужчины', 'Erkaklar', 'Men')}</text><text class="side" x="${w}" y="12" text-anchor="end">${pick('Женщины', 'Ayollar', 'Women')}</text>${lines}</svg>`;
}
