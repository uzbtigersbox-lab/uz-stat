import { hasAllPeriods, isPeriod } from '../src/catalog.mjs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { loadCbuCatalog } from './catalog-cbu.mjs';
import { loadSiatCatalog } from './catalog-siat.mjs';
import { loadWdiCatalog } from './catalog-wdi.mjs';

const dataDirectory = new URL('../data/', import.meta.url);
const snapshotPath = new URL('catalog.json', dataDirectory);
const rawDirectory = new URL('raw/catalog/', dataDirectory);
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent' }).format(new Date());
let previous = [];
try {
  previous = JSON.parse(await readFile(snapshotPath, 'utf8')).entries;
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

function validate(entries, provider, oldEntries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('empty source result');
  const ids = new Set();
  for (const entry of entries) {
    if (!entry.id.startsWith(provider + '-') || ids.has(entry.id) || entry.source.id !== provider) {
      throw new Error(`invalid or duplicate identifier ${entry.id}`);
    }
    ids.add(entry.id);
    if (!entry.series.length) throw new Error(`empty series ${entry.id}`);
    for (const [index, row] of entry.series.entries()) {
      if (!isPeriod(row.period, entry.series[0].period.length) ||
          (entry.frequency === 'quarterly' && !['03', '06', '09', '12'].includes(row.period.slice(-2))) ||
          !Number.isFinite(row.value) || (index && row.period <= entry.series[index - 1].period)) {
        throw new Error(`invalid observation ${entry.id} at ${row.period}`);
      }
    }
    const old = oldEntries.find(item => item.id === entry.id);
    if (old && !hasAllPeriods(old.series, entry.series)) {
      throw new Error(`missing previous periods for ${entry.id}`);
    }
  }
}

const sources = { siat: loadSiatCatalog, cbu: loadCbuCatalog, wdi: loadWdiCatalog };
const results = await Promise.all(Object.entries(sources).map(async ([provider, load]) => {
  const oldEntries = previous.filter(entry => entry.source.id === provider);
  const raw = new Map();
  try {
    const entries = await load({ today, strict: process.argv.includes('--strict'), previous: oldEntries, archive: (filename, content) => raw.set(filename, content) });
    validate(entries, provider, oldEntries);
    const count = entries.filter(entry => !entry.retrieved_at).length;
    if (!count) throw new Error('no new downloads');
    console.log(`${provider}: ${count} of ${entries.length} datasets verified on ${today}`);
    return { entries: entries.map(entry => ({ retrieved_at: today, ...entry })), raw, failed: false };
  } catch (error) {
    if (!oldEntries.length || process.argv.includes('--strict')) throw error;
    console.warn(`${provider}: kept last verified snapshot. ${error.message}`);
    return { entries: oldEntries, raw: new Map(), failed: true };
  }
}));

if (results.every(result => result.failed)) throw new Error('All source requests failed');
await mkdir(rawDirectory, { recursive: true });
for (const { raw } of results) {
  for (const [filename, content] of raw) {
    if (!/^[a-z0-9-]+\.json$/.test(filename)) throw new Error(`Invalid archive name: ${filename}`);
    const temp = new URL(`${filename}.tmp`, rawDirectory);
    await writeFile(temp, content);
    await rename(temp, new URL(filename, rawDirectory));
  }
}

const entries = results.flatMap(result => result.entries).sort((a, b) => a.id.localeCompare(b.id));
const temporarySnapshot = new URL('catalog.json.tmp', dataDirectory);
await writeFile(temporarySnapshot, JSON.stringify({ entries }) + '\n');
await rename(temporarySnapshot, snapshotPath);
