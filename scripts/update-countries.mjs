// Download the country comparison from the World Bank. A failed indicator keeps its last verified values.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { countries, countryIndicators, validCountryValues } from '../src/countries.mjs';
import { isPeriod } from '../src/catalog.mjs';

const path = new URL('../data/countries.json', import.meta.url);
const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Tashkent' }).format(new Date());
let previous = { indicators:[] };
try {
  previous = JSON.parse(await readFile(path, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const codes = countries.map(country => country.id.toUpperCase()).join(';');

async function load({ id, code }) {
  const url = new URL(`https://api.worldbank.org/v2/en/country/${codes}/indicator/${code}`);
  url.search = new URLSearchParams({ source:'2', format:'json', per_page:'5000', date:`1990:${today.slice(0, 4)}` });
  // The API is slow at times. One retry is enough in practice.
  const request = () => fetch(url, { signal:AbortSignal.timeout(45_000) });
  const response = await request().catch(request);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const [metadata, rows] = await response.json();
  if (metadata?.pages !== 1 || !isPeriod(metadata.lastupdated, 10) || !Array.isArray(rows)) throw new Error('unexpected response');
  const values = Object.fromEntries(countries.map(country => [country.id, []]));
  for (const row of rows) {
    const list = values[row.countryiso3code.toLowerCase()];
    if (!list || row.indicator?.id !== code || !/^\d{4}$/.test(row.date)) throw new Error('unexpected observation');
    if (row.value === null || row.obs_status === 'F') continue;
    list.push([Number(row.date), Number(row.value.toPrecision(7))]);
  }
  for (const list of Object.values(values)) list.sort((a, b) => a[0] - b[0]);
  if (!values.uzb.length) throw new Error('no values for Uzbekistan');
  if (!validCountryValues(values, previous.indicators.find(item => item.id === id)?.values)) throw new Error('incomplete history');
  return { release:metadata.lastupdated, entry:{ id, values } };
}

const releases = [];
const indicators = [];
for (const indicator of countryIndicators) {
  try {
    const { release, entry } = await load(indicator);
    releases.push(release);
    indicators.push(entry);
  } catch (error) {
    const saved = previous.indicators.find(item => item.id === indicator.id);
    if (!saved || process.argv.includes('--strict')) throw new Error(`${indicator.code}: ${error.message}`, { cause:error });
    console.warn(`${indicator.code}: kept last verified values. ${error.message}`);
    indicators.push(saved);
  }
}
if (!releases.length) throw new Error('All World Bank requests failed');
const temporary = new URL('countries.json.tmp', path);
await writeFile(temporary, JSON.stringify({ source_updated_at:releases.sort().at(-1), retrieved_at:today, indicators }) + '\n');
await rename(temporary, path);
console.log(`Countries: ${releases.length} of ${countryIndicators.length} indicators verified on ${today}`);
