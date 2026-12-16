export const medalTypes = ['gold', 'silver', 'bronze'];

export const sportCopy = {
  en: {
    nav:'Sports', title:'Medallists of Uzbekistan',
    description:'Summer and Winter Olympic and Paralympic Games from 1994 to 2026. Select an athlete to see their results.',
    search:'Athlete or event', game:'Games type', edition:'Games', sport:'Sport', medal:'Medal', all:'All', athlete:'Athlete',
    athletes:count => `${count} athlete${count === 1 ? '' : 's'}`, champions:count => `${count} champion${count === 1 ? '' : 's'}`,
    total:'Total medals', sort:'Sort by', orders:{gold:'Gold medals', total:'Total medals', name:'Name'},
    teammates:'Teammates', archive:'Athlete profile', opponentProfile:'Opponent profile', allResults:'All medallists at these Games',
    event:'Event and result', source:'Source', openSource:'Results', download:'Download all results as CSV',
    noResults:'No results match these filters.', reset:'Clear filters', editions:'Medals by Games',
    coverage:'Results include official medal reallocations for Uzbekistan. A team medal counts once for the country and once on each team member’s profile. The Tokyo 2020 Games took place in 2021.',
    checked:'Sources checked', achievements:'Medals and results', games:{olympic:'Olympics', paralympic:'Paralympics'},
    seasons:{summer:'Summer', winter:'Winter'}, medals:{gold:'Gold', silver:'Silver', bronze:'Bronze'},
  },
  ru: {
    nav: 'Спорт',
    title: 'Медалисты Узбекистана',
    description: 'Летние и зимние Олимпиады и Паралимпиады с 1994 по 2026 год. Выберите спортсмена, чтобы посмотреть его результаты.',
    search: 'Спортсмен или дисциплина',
    game: 'Вид Игр',
    edition: 'Игры',
    sport: 'Вид спорта',
    medal: 'Медаль',
    all: 'Все',
    athlete: 'Спортсмен',
    athletes: count => `Спортсменов ${count}`,
    champions: count => `Чемпионов ${count}`,
    total: 'Всего медалей',
    sort: 'Сортировка',
    orders: { gold: 'По золоту', total: 'По числу медалей', name: 'По алфавиту' },
    teammates: 'Партнёры по команде',
    archive: 'Профиль в архиве',
    opponentProfile: 'Профиль соперника',
    allResults: 'Все медалисты этих Игр',
    event: 'Дисциплина и результат',
    source: 'Источник',
    openSource: 'Результаты',
    download: 'Скачать весь реестр в CSV',
    noResults: 'По этим фильтрам результатов нет.',
    reset: 'Сбросить фильтры',
    editions: 'Медальные итоги по Играм',
    coverage: 'Реестр отражает результаты выступлений за Узбекистан после официального перераспределения медалей. Командную медаль засчитываем один раз в общей таблице и каждому участнику в его профиле. Игры в Токио прошли в 2021 году под названием «Токио-2020».',
    checked: 'Источники проверены',
    achievements: 'Медали и результаты',
    games: { olympic: 'Олимпиада', paralympic: 'Паралимпиада' },
    seasons: { summer: 'летние', winter: 'зимние' },
    medals: { gold: 'Золото', silver: 'Серебро', bronze: 'Бронза' },
  },
  uz: {
    nav: 'Sport',
    title: 'Oʻzbekiston medalchilari',
    description: '1994–2026-yillardagi yozgi va qishki Olimpiya hamda Paralimpiya oʻyinlari. Natijalarni koʻrish uchun sportchini tanlang.',
    search: 'Sportchi yoki musobaqa',
    game: 'Oʻyinlar turi',
    edition: 'Oʻyinlar',
    sport: 'Sport turi',
    medal: 'Medal',
    all: 'Barchasi',
    athlete: 'Sportchi',
    athletes: count => `Sportchilar soni ${count}`,
    champions: count => `Chempionlar soni ${count}`,
    total: 'Jami medallar',
    sort: 'Saralash',
    orders: { gold: 'Oltin medallar', total: 'Jami medallar', name: 'Alifbo boʻyicha' },
    teammates: 'Jamoadoshlar',
    archive: 'Arxivdagi profil',
    opponentProfile: 'Raqib profili',
    allResults: 'Shu oʻyinlarning barcha medalchilari',
    event: 'Musobaqa va natija',
    source: 'Manba',
    openSource: 'Natijalar',
    download: 'Butun roʻyxatni CSV formatida yuklab olish',
    noResults: 'Bu filtrlarga mos natija yoʻq.',
    reset: 'Filtrlarni tozalash',
    editions: 'Oʻyinlar boʻyicha medallar',
    coverage: 'Oʻzbekiston nomidan qatnashgan sportchilarning yakuniy natijalari va rasmiy qayta taqsimotlar hisobga olingan. Jamoaviy medal umumiy hisobda bir marta va har bir ishtirokchining profilida alohida koʻrsatiladi. Tokio-2020 oʻyinlari 2021-yilda boʻlib oʻtgan.',
    checked: 'Manbalar tekshirilgan sana',
    achievements: 'Medallar va natijalar',
    games: { olympic: 'Olimpiada', paralympic: 'Paralimpiada' },
    seasons: { summer: 'yozgi', winter: 'qishki' },
    medals: { gold: 'Oltin', silver: 'Kumush', bronze: 'Bronza' },
  },
};

const sports = {
  'athletics': { ru: 'Лёгкая атлетика', uz: 'Yengil atletika' },
  'boxing': { ru: 'Бокс', uz: 'Boks' },
  'canoe sprint': { ru: 'Гребля на байдарках и каноэ', uz: 'Baydarka va kanoeda eshkak eshish' },
  'cycling': { ru: 'Велоспорт', uz: 'Velosport' },
  'freestyle skiing': { ru: 'Фристайл', uz: 'Fristayl' },
  'artistic gymnastics': { ru: 'Спортивная гимнастика', uz: 'Sport gimnastikasi' },
  'gymnastics': { ru: 'Гимнастика', uz: 'Gimnastika' },
  'judo': { ru: 'Дзюдо', uz: 'Dzyudo' },
  'powerlifting': { ru: 'Пауэрлифтинг', uz: 'Pauerlifting' },
  'shooting': { ru: 'Стрельба', uz: 'Oʻq otish' },
  'swimming': { ru: 'Плавание', uz: 'Suzish' },
  'trampolining': { ru: 'Прыжки на батуте', uz: 'Batutda sakrash' },
  'taekwondo': { ru: 'Тхэквондо', uz: 'Taekvondo' },
  'weightlifting': { ru: 'Тяжёлая атлетика', uz: 'Ogʻir atletika' },
  'wrestling': { ru: 'Спортивная борьба', uz: 'Sport kurashi' },
};

export function sportName(name, lang) {
  if (lang === 'en') return name[0].toUpperCase() + name.slice(1);
  return sports[sportKey(name)]?.[lang] ?? name;
}

export function sportKey(name) {
  return name.trim().toLowerCase().replace(/^para[- ]/, '');
}

export function editionKey({ game, year, season }) {
  return `${game}-${year}-${season}`;
}

export function editionName(edition, lang) {
  const t = sportCopy[lang];
  if (lang === 'en') return `${edition.city.en} ${edition.year} · ${t.seasons[edition.season]} ${t.games[edition.game]}`;
  return `${edition.city[lang]} ${edition.year} · ${t.games[edition.game]}, ${t.seasons[edition.season]}`;
}

export function athleteSummary(results, lang) {
  const disciplines = [...new Set(results.map(row => sportName(row.sport, lang)))];
  const years = [...new Set(results.map(row => row.year))].sort((a, b) => a - b);
  return [...disciplines, sportCopy[lang].games[results[0].game], years.join(', ')].join(' · ');
}

export function medalCounts(results, countTeamsOnce = false) {
  const totals = { gold: 0, silver: 0, bronze: 0 };
  const counted = new Set();
  for (const row of results) {
    if (countTeamsOnce && row.team) {
      const key = JSON.stringify([editionKey(row), row.sport, row.event, row.medal, row.team]);
      if (counted.has(key)) continue;
      counted.add(key);
    }
    totals[row.medal]++;
  }
  return totals;
}

export function searchName(value) {
  return value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/['’‘`ʻʼ]/g, '').trim();
}

export function totalMedals(counts) {
  return counts.gold + counts.silver + counts.bronze;
}

// The input is alphabetical. Stable sorting preserves that order for ties.
export function compareMedals(a, b, sort) {
  if (sort === 'name') return 0;
  if (sort === 'total') return totalMedals(b) - totalMedals(a);
  return b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze;
}
