// Download population by age, births, consumer prices and country profiles from the World Bank.
// The file is replaced only when every part is complete.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { ageGroups, guestCountries, profileCodes, validLife } from '../src/life.mjs';

const path = new URL('../data/life.json', import.meta.url);
const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Tashkent' }).format(new Date());
const previous = await readFile(path, 'utf8').then(JSON.parse, error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});
const releases = [];

async function load(country, codes, query) {
  const url = new URL(`https://api.worldbank.org/v2/en/country/${country}/indicator/${codes}`);
  url.search = new URLSearchParams({ source:'2', format:'json', per_page:'20000', ...query });
  const request = () => fetch(url, { signal:AbortSignal.timeout(45_000) });
  const response = await request().catch(request);
  if (!response.ok) throw new Error(`${codes}: HTTP ${response.status}`);
  const [metadata, rows] = await response.json();
  if (metadata?.pages !== 1 || !Array.isArray(rows)) throw new Error(`${codes}: unexpected response`);
  releases.push(metadata.lastupdated);
  return rows.filter(row => row.value !== null && row.obs_status !== 'F' && /^\d{4}$/.test(row.date))
    .map(row => ({ code:row.indicator.id, country:row.countryiso3code.toLowerCase(), year:Number(row.date), value:row.value }));
}

const dates = { date:`1960:${today.slice(0, 4)}` };
const groups = sex => ageGroups.map(group => `SP.POP.${group}.${sex}.5Y`);
const [women, men, main, ...profiles] = await Promise.all([
  load('UZB', groups('FE').join(';'), dates),
  load('UZB', groups('MA').join(';'), dates),
  load('UZB', ['SP.POP.TOTL', 'SP.POP.TOTL.FE.IN', 'SP.POP.TOTL.MA.IN', 'SP.DYN.CBRT.IN', 'SP.DYN.LE00.IN', 'SP.DYN.TFRT.IN', 'FP.CPI.TOTL'].join(';'), dates),
  ...Object.values(profileCodes).map(code => load(['UZB', ...guestCountries.map(country => country.id.toUpperCase())].join(';'), code, { mrnev:'1' })),
]);

const series = (rows, code) => rows.filter(row => row.code === code).sort((a, b) => a.year - b.year);
const pick = (rows, code) => new Map(series(rows, code).map(row => [row.year, row.value]));
const short = (value, digits = 6) => Number(value.toPrecision(digits));
const total = pick(main, 'SP.POP.TOTL'), female = pick(main, 'SP.POP.TOTL.FE.IN'), male = pick(main, 'SP.POP.TOTL.MA.IN');
const shares = [[women, 'FE', female], [men, 'MA', male]].map(([rows, sex, all]) => {
  const maps = groups(sex).map(code => pick(rows, code));
  // Thousands of people, from the share of each group.
  return year => maps.map(map => short(map.get(year) * all.get(year) / 1e5, 5));
});
const people = [...total.keys()].filter(year => female.has(year) && male.has(year))
  .map(year => ({ year, total:short(total.get(year) / 1e3), women:shares[0](year), men:shares[1](year) }))
  .filter(row => [...row.women, ...row.men].every(Number.isFinite));
const pairs = code => series(main, code).map(row => [row.year, short(row.value)]);
const world = Object.fromEntries(['uzb', ...guestCountries.map(country => country.id)].map(id => [id,
  Object.fromEntries(Object.keys(profileCodes).map((name, i) => {
    const row = profiles[i].find(item => item.country === id);
    return [name, row ? [row.year, short(row.value, 7)] : null];
  }))]));
const life = {
  source_updated_at:releases.sort().at(-1), retrieved_at:today, people,
  births:series(main, 'SP.DYN.CBRT.IN').filter(row => total.has(row.year)).map(row => [row.year, Math.round(row.value * total.get(row.year) / 1e6) * 1e3]),
  life:pairs('SP.DYN.LE00.IN'), fertility:pairs('SP.DYN.TFRT.IN'), cpi:pairs('FP.CPI.TOTL'), world,
};
if (!validLife(life, previous)) throw new Error('World Bank response is incomplete. Keeping the last verified file.');
const temporary = new URL('life.json.tmp', path);
await writeFile(temporary, JSON.stringify(life) + '\n');
await rename(temporary, path);
console.log(`Life: ${people.length} years of population by age and ${Object.keys(world).length} countries verified on ${today}`);
