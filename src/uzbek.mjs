// Numbers in Uzbek words, for reading and saying prices.
const ones = ['', 'bir', 'ikki', 'uch', 'toʻrt', 'besh', 'olti', 'yetti', 'sakkiz', 'toʻqqiz'];
const tens = ['', 'oʻn', 'yigirma', 'oʻttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'toʻqson'];

function underThousand(value) {
  const hundreds = Math.floor(value / 100);
  return [hundreds ? (hundreds > 1 ? ones[hundreds] + ' ' : '') + 'yuz' : '', tens[Math.floor(value / 10) % 10], ones[value % 10]].filter(Boolean).join(' ');
}

export function uzbekNumber(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value >= 1e12) return '';
  if (!value) return 'nol';
  const words = [];
  for (const [size, name] of [[1e9, 'milliard'], [1e6, 'million'], [1e3, 'ming']]) {
    const part = Math.floor(value / size) % 1000;
    // People say "ming", not "bir ming", at the start of a price.
    if (part) words.push(size === 1e3 && part === 1 && !words.length ? name : `${underThousand(part)} ${name}`);
  }
  if (value % 1000) words.push(underThousand(value % 1000));
  return words.join(' ');
}

const pairs = [['yoʻ', 'йў'], ['oʻ', 'ў'], ['gʻ', 'ғ'], ['sh', 'ш'], ['ch', 'ч'], ['yo', 'ё'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'],
  ...Object.entries({ a:'а', b:'б', d:'д', e:'е', f:'ф', g:'г', h:'ҳ', i:'и', j:'ж', k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'қ', r:'р', s:'с', t:'т', u:'у', v:'в', x:'х', y:'й', z:'з', 'ʼ':'ъ' })];

export function uzbekCyrillic(text) {
  let result = '';
  for (let i = 0; i < text.length;) {
    const part = text.slice(i).toLowerCase();
    const match = pairs.find(([latin]) => part.startsWith(latin));
    // A word that starts with "e" is written with "э".
    const letter = match?.[0] === 'e' && !/\p{L}/u.test(text[i - 1] ?? '') ? 'э' : match?.[1] ?? text[i];
    result += /\p{Lu}/u.test(text[i]) ? letter[0].toUpperCase() + letter.slice(1) : letter;
    i += match?.[0].length ?? 1;
  }
  return result;
}

// Public holidays with a fixed date. The two religious holidays move and are announced each year.
export const holidays = [
  ['01-01', 'Новый год', 'Yangi yil', 'New Year'], ['03-08', 'Женский день', 'Xotin-qizlar kuni', 'Women’s Day'],
  ['03-21', 'Навруз', 'Navroʻz', 'Navruz'], ['05-09', 'День памяти и почестей', 'Xotira va qadrlash kuni', 'Day of Remembrance and Honour'],
  ['09-01', 'День независимости', 'Mustaqillik kuni', 'Independence Day'], ['10-01', 'День учителя и наставника', 'Oʻqituvchi va murabbiylar kuni', 'Teachers’ Day'],
  ['12-08', 'День Конституции', 'Konstitutsiya kuni', 'Constitution Day'],
].map(([date, ru, uz, en]) => ({ date, name:{ ru, uz, en } }));

// `today` is a YYYY-MM-DD date in Tashkent.
export function nextHoliday(today) {
  const year = Number(today.slice(0, 4));
  const days = holidays.flatMap(item => [year, year + 1].map(value => ({ ...item, date:`${value}-${item.date}` })))
    .filter(item => item.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return { ...days[0], days:Math.round((Date.parse(days[0].date) - Date.parse(today)) / 86_400_000) };
}
