// Catalogue search. Handles word forms, everyday synonyms, small typos and Uzbek typed in Cyrillic.
export function normalizeSearch(text) {
  return text.normalize('NFC').toLowerCase().replace(/[ʻʼ’‘`']/g, '').replaceAll('ё', 'е').trim();
}

const wage = 'зарплата зарплаты заработная плата оклад доход salary salaries wages pay earnings maosh oylik ish haqi';
const synonyms = [
  [/^cbu-/, 'курс курсы валют валюта обмен обменный valyuta kursi currency exchange rate currencies'],
  [/^cbu-usd$|usd-average/, 'доллар доллары dollar usd бакс'],
  [/^cbu-eur$/, 'евро euro yevro'], [/^cbu-rub$/, 'рубль рубли ruble rubl'], [/^cbu-cny$/, 'юань юани yuan'],
  [/^cbu-gbp$/, 'фунт pound'], [/^cbu-try$/, 'турецкая лира turk lirasi'], [/^cbu-aed$/, 'дирхам dirham'],
  [/-wage/, wage],
  [/wage-education/, 'учитель учителя преподаватель преподаватели педагог воспитатель school teacher teachers oqituvchi oqituvchilar'],
  [/wage-health/, 'врач врачи медсестра медики медицина doctor doctors nurse shifokor shifokorlar hamshira'],
  [/wage-information/, 'программист программисты айти it ict dasturchi developer'],
  [/wage-construction/, 'строитель строители builder quruvchi'],
  [/wage-finance/, 'банк банки банкир bank'],
  [/wage-public/, 'чиновник госслужащий госслужба military civil servant davlat xizmatchisi'],
  [/wage-transport/, 'водитель водители driver haydovchi'],
  [/wage-agriculture/, 'фермер фермеры farmer fermer dehqon'],
  [/-population$/, 'жители жителей численность населения человек сколько людей aholi soni kishi residents inhabitants people'],
  [/inflation$/, 'инфляция ИПЦ цены подорожание inflyatsiya narx INI CPI inflation prices'],
  [/food-inflation/, 'продовольствие продукты еда питание oziq-ovqat food groceries'],
  [/utilities-inflation/, 'коммунальные услуги жкх квартплата газ свет kommunal utilities'],
  [/transport-inflation/, 'бензин топливо проезд yoqilgi fuel'],
  [/gdp|deflator/, 'ВВП валовой внутренний продукт экономика GDP YaIM yalpi ichki mahsulot'],
  [/^siat-(quarterly-gdp-ytd|gdp)$/, 'номинальный nominal'],
  [/real-gdp-growth/, 'экономический рост темп economic growth iqtisodiy osish'],
  [/gdp-per-capita/, 'на душу населения per capita jon boshiga'],
  [/poverty/, 'бедность бедные нищета малообеспеченные kambagallik qashshoqlik poverty poor'],
  [/real-income/, 'доход доходы заработок daromad income'],
  [/unemployment/, 'безработица безработные ishsizlik ishsizlar unemployment jobless'],
  [/employment|employed-share|jobs-|employees/, 'занятость занятые работа работники рабочие места bandlik ish jobs employment workers'],
  [/youth/, 'молодежь yoshlar youth young'],
  [/participation|workforce/, 'рабочая сила трудоспособные экономически активное ishchi kuchi labour labor force'],
  [/self-employed|vulnerable/, 'самозанятые предприниматели самозанятость ozini ozi band qilgan freelance'],
  [/births|fertility|natural-increase/, 'рождаемость рождения родившиеся дети новорожденные tugilish tugilganlar birth rate births babies'],
  [/deaths|mortality|natural-increase/, 'смертность смерти умершие olim death deaths mortality'],
  [/child-mortality|neonatal/, 'младенческая детская смертность bolalar olimi infant'],
  [/life-/, 'продолжительность жизни сколько живут umr korish life expectancy lifespan'],
  [/migration/, 'миграция мигранты эмиграция иммиграция переезд migratsiya migrantlar migration migrants emigration'],
  [/remittances/, 'переводы мигранты денежные pul otkazmalari remittances money transfers'],
  [/tourist/, 'туризм турист туристы поездки turizm turist sayyoh sayyohlar tourism tourists travel visitors'],
  [/physicians/, 'врач врачи доктор доктора медики медицина shifokor shifokorlar doktor doctor doctors'],
  [/hospital/, 'больница больницы стационар медицина kasalxona shifoxona hospital hospitals'],
  [/health-expenditure|out-of-pocket/, 'медицина здравоохранение sogliqni saqlash healthcare medical'],
  [/dpt|measles/, 'вакцинация прививки прививка emlash vaccination vaccine immunization'],
  [/diabetes/, 'болезнь сахарный диабет qandli diabet'],
  [/school|primary|secondary/, 'школа школы школьники ученики maktab maktablar oquvchilar school schools pupils students'],
  [/teachers/, 'учитель учителя преподаватели oqituvchi oqituvchilar teacher teachers'],
  [/preschool/, 'детский сад детсад садик bogcha kindergarten nursery'],
  [/higher-education|tertiary/, 'вуз вузы университет студенты институт universitet talaba talabalar oliygoh university college students'],
  [/education-spending/, 'бюджет расходы byudjet spending budget'],
  [/housing/, 'жилье жилплощадь квартира квартиры дом uy-joy kvartira housing homes flats'],
  [/exports|trade/, 'экспорт внешняя торговля eksport savdo export exports trade'],
  [/imports|trade/, 'импорт внешняя торговля import savdo imports trade'],
  [/freight|passenger/, 'грузоперевозки перевозки грузы пассажиры транспорт yuk tashish transport cargo'],
  [/small-business/, 'малый бизнес предпринимательство мсб kichik biznes tadbirkorlik smb sme entrepreneurship'],
  [/internet|broadband|secure-servers/, 'интернет сеть internet online web'],
  [/mobile|landlines/, 'телефон телефоны сотовая связь telefon phone phones'],
  [/drinking-water|safe-water|water-supply|sanitation/, 'вода водопровод водоснабжение канализация suv water sanitation'],
  [/electricity|power|hydro|grid|renewable/, 'электричество свет энергия энергетика электроэнергия elektr energiya electricity energy power'],
  [/renewable|hydro/, 'зеленая солнечная ветровая гэс quyosh solar wind green'],
  [/gas-power|cooking/, 'газ gaz gas'],
  [/forest|arable|irrigated/, 'экология земля природа лес сельское хозяйство yer ormon tabiat land nature environment'],
  [/agriculture/, 'сельское хозяйство аграрный qishloq xojaligi farming agriculture'],
  [/bank|atms|bad-loans|wdi-account/, 'банк банки финансы кредит кредиты карта bank banklar kredit moliya loans finance'],
  [/industry|manufactur/, 'промышленность завод производство sanoat zavod industry manufacturing factories'],
  [/women|participation-women/, 'женщины ayollar women female'],
  [/-men$/, 'мужчины erkaklar men male'],
  [/age-65|dependency/, 'пожилые пенсионеры пенсионный возраст старение keksalar pensionerlar elderly seniors ageing'],
  [/age-0-14/, 'дети ребенок bolalar children kids'],
];

export function synonymsFor(id) {
  return synonyms.filter(([pattern]) => pattern.test(id)).map(([, words]) => words).join(' ');
}

const areas = {
  karakalpakstan:'каракалпак qoraqalpog karakalpak нукус nukus',
  andijan:'андижан andijon andijan', bukhara:'бухар buxoro bukhara', jizzakh:'джизак jizzax jizzakh',
  kashkadarya:'кашкадар qashqadaryo kashkadarya qarshi карши', navoi:'навои навоий navoiy navoi',
  namangan:'наманган namangan', samarkand:'самарканд samarqand samarkand', surkhandarya:'сурхандар surxondaryo surkhandarya термез termiz',
  syrdarya:'сырдар sirdaryo syrdarya гулистан guliston', 'tashkent-region':'ташкент toshkent tashkent',
  'tashkent-city':'ташкент toshkent tashkent', fergana:'ферган fargona fergana', khorezm:'хорезм xorazm khorezm ургенч urganch',
};
const ignored = new Set(('в во на по и с за для о от до из к у год года годы году годам сколько какой какая какие ' +
  'узбекистан узбекистана узбекистане uzbekistan ozbekiston ozbekistonda ozbekistonning статистика статистики statistika statistics ' +
  'область области районы город города viloyat viloyati shahri shahar region city ' +
  'the of in for and a an by yil yillar boyicha va uchun').split(' '));
const cyrillic = /[а-яўқғҳ]/;
const russianEndings = ('иями ями ами ого его ому ему ыми ими ией иям иях ям ях ам ах ов ев ей ой ый ий ая яя ое ее ые ие ую юю ' +
  'ом ем им ым их ых ия ию ии ья ью ьи а я о е и ы у ю ь й').split(' ');
const latinEndings = 'larning larini larida lari lar ning dagi dan ni ga da si ies es s'.split(' ');

export function stem(word) {
  const endings = cyrillic.test(word) ? russianEndings : latinEndings;
  const ending = endings.find(item => word.endsWith(item) && word.length - item.length >= (cyrillic.test(word) ? 3 : 4));
  return ending ? word.slice(0, -ending.length) : word;
}

const letters = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',
  у:'u',ф:'f',х:'x',ц:'ts',ч:'ch',ш:'sh',ъ:'',ь:'',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h' };
const toLatin = word => [...word].map(letter => letters[letter] ?? letter).join('');

function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let older = [], previous = Array.from({ length:b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    [older, previous] = [previous, row];
  }
  return previous[b.length];
}

const split = text => normalizeSearch(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function sameWord(query, term) {
  if (term.startsWith(query)) return true;
  const root = stem(query);
  return root === stem(term) || (root.length >= 5 && term.startsWith(root));
}

function similarWord(query, term) {
  if (query.length >= 4 && term.includes(query)) return true;
  if (query.length < 5 || term.length < 4) return false;
  const limit = query.length >= 8 ? 2 : 1;
  return distance(query, term, limit) <= limit || distance(stem(query), stem(term), 1) <= (stem(query).length >= 5 ? 1 : 0);
}

const priority = new Set(['siat-quarterly-population','siat-quarterly-gdp-ytd','siat-inflation','siat-average-wage','cbu-usd',
  'siat-unemployment','siat-poverty-rate','siat-real-gdp-growth','siat-trade-turnover','siat-life-expectancy']);
const cache = new WeakMap();
function wordsOf(entry, lang) {
  let words = cache.get(entry);
  if (words?.lang !== lang) {
    words = { lang, title:[...new Set(split(entry.title[lang] ?? Object.values(entry.title).join(' ')))], all:[...new Set(split(entry.searchText))] };
    cache.set(entry, words);
  }
  return words;
}

export function findRegions(query) {
  const words = split(query);
  return Object.keys(areas).filter(id => areas[id].split(' ').some(name =>
    words.some(word => word.startsWith(name) || (word.length >= 5 && name.startsWith(word)))));
}

// Return complete matches first. If there are none, retry with typos and then with part of the phrase.
export function searchCatalog(entries, query, lang) {
  const regions = findRegions(query);
  const all = split(query);
  const isPlace = word => regions.some(id => areas[id].split(' ').some(name => word.startsWith(name)));
  const words = all.filter(word => !ignored.has(word) && !/^(19|20)\d\d$/.test(word) && !isPlace(word));
  if (!words.length) return { entries: regions.length && all.length ? [] : entries, approximate:false, regions, active:false };
  const forms = words.map(word => cyrillic.test(word) ? [word, toLatin(word)] : [word]);
  const rank = (compare, needed) => entries.map((entry, position) => {
    const { title, all: terms } = wordsOf(entry, lang);
    let found = 0, score = priority.has(entry.id) ? 1.5 : 0;
    for (const options of forms) {
      if (options.some(word => title.some(term => compare(word, term)))) { found++; score += 4; }
      else if (options.some(word => terms.some(term => compare(word, term)))) { found++; score += 1; }
    }
    return { entry, position, found, score:score + found * 10 };
  }).filter(item => item.found >= needed).sort((a, b) => b.score - a.score || a.position - b.position).map(item => item.entry);

  for (const [compare, needed] of [[sameWord, words.length], [similarWord, words.length], [sameWord, 1], [similarWord, 1]]) {
    if (needed === words.length || words.length > 1) {
      const results = rank(compare, needed);
      if (results.length) return { entries:results, approximate:compare !== sameWord || needed !== words.length, regions, active:true };
    }
  }
  return { entries:[], approximate:false, regions, active:true };
}
