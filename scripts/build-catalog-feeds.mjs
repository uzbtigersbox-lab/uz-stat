import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isPeriod, latestObservationsByYear } from '../src/catalog.mjs';
import { withCalculations } from '../src/calculated.mjs';
import { topics } from '../src/portrait.mjs';
import { breakdowns, currencies, features } from '../src/overview.mjs';

const source = new URL('../data/catalog.json', import.meta.url);
const indicatorId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const highlightIds = [...topics[0].ids, ...breakdowns.flatMap(group => group.ids), ...features.map(item => item.id), ...currencies.map(code => 'cbu-' + code.toLowerCase())];

function compactEntries(snapshot) {
  if (!Array.isArray(snapshot?.entries) || !snapshot.entries.length) throw new Error('Missing catalog entries');
  const entries = new Map();
  for (const entry of snapshot.entries) {
    const { id, retrieved_at, source_updated_at, series } = entry ?? {};
    if (typeof id !== 'string' || !indicatorId.test(id) || entries.has(id)) {
      throw new Error(`Invalid or duplicate indicator ID: ${id}`);
    }
    if (!isPeriod(retrieved_at, 10) || !Array.isArray(series) || !series.length) {
      throw new Error(`Missing retrieval date or observations for ${id}`);
    }
    const length = series[0]?.period?.length;
    const points = series.map((point, index) => {
      const { period, value } = point ?? {};
      if (!isPeriod(period, length) || !Number.isFinite(value) || (index && period <= series[index - 1].period)) {
        throw new Error(`Invalid observation for ${id}: ${period}`);
      }
      return { period, value };
    });
    entries.set(id, { id, retrieved_at, source_updated_at, series: points });
  }
  return entries;
}

const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/build-catalog-feeds.mjs <output-directory>');

const snapshot = JSON.parse(await readFile(source, 'utf8'));
const entries = compactEntries({entries:withCalculations(snapshot.entries)});
const highlights = highlightIds.map(id => {
  const entry = entries.get(id);
  if (!entry) throw new Error(`Missing homepage indicator: ${id}`);
  return entry;
});
const index = [...entries.values()].map(entry => ({ ...entry, series: latestObservationsByYear(entry.series) }));
const seriesDirectory = join(output, 'catalog-series');
await mkdir(seriesDirectory, { recursive: true });

const writeJson = (path, content) => writeFile(path, JSON.stringify(content) + '\n');
await Promise.all([
  writeJson(join(output, 'catalog-index.json'), { entries: index }),
  writeJson(join(output, 'catalog-highlights.json'), { entries: highlights }),
  ...[...entries.values()].map(entry => writeJson(join(seriesDirectory, `${entry.id}.json`), entry)),
]);

const previousFiles = await readdir(seriesDirectory, { withFileTypes: true });
await Promise.all(previousFiles.filter(file => {
  const id = file.name.slice(0, -5);
  return file.isFile() && file.name.endsWith('.json') && indicatorId.test(id) && !entries.has(id);
}).map(file => unlink(join(seriesDirectory, file.name))));
