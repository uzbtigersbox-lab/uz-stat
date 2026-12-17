// Keep the release definitions and merge newer, complete observations from statistics-data.
import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { applyPublishedEntries } from '../src/catalog.mjs';
import { applyRegionalSnapshot } from '../src/regions.mjs';

const previous = process.argv[2];
if (!previous) throw new Error('Expected a statistics-data checkout data directory');
const load = async path => JSON.parse(await readFile(path, 'utf8'));
const save = (name, data) => writeFile(join('data', name), JSON.stringify(data) + '\n');
const release = await load('data/catalog.json');
const historical = await load(join(previous, 'catalog.json'));
const byId = new Map(release.entries.map(item => [item.id, item]));
const compatible = historical.entries.filter(item => {
  const current = byId.get(item.id);
  return current && current.source.url === item.source.url && current.unit.ru === item.unit.ru &&
    current.retrieved_at < item.retrieved_at;
});
const entries = applyPublishedEntries(release.entries, compatible);
for (const [index, entry] of entries.entries()) {
  if (entry !== release.entries[index] && entry.source.extract) {
    const { extract, ...source } = entry.source;
    entry.source = source;
  }
}
const raw = join('raw', 'catalog');
const copied = new Set();
for (const [index, entry] of entries.entries()) {
  if (entry === release.entries[index] || entry.source.id !== 'siat') continue;
  const id = new URL(entry.source.url).pathname.match(/^\/data\/(\d+)\/$/)[1];
  if (copied.has(id)) continue;
  const file = join(raw, `siat-${id}.json`);
  await cp(join(previous, file), join('data', file));
  copied.add(id);
}
if (entries.some((entry, i) => entry.source.id === 'wdi' && entry !== release.entries[i])) {
  await cp(join(previous, raw), join('data', raw), {
    recursive: true,
    filter: src => src === join(previous, raw) || /\/wdi-\d+-\d+\.json$/.test(src),
  });
}
// Include dated CBU exports and legacy regional archives without overwriting this release.
await cp(join(previous, 'raw'), join('data', 'raw'), { recursive: true, force: false });
const regions = await load('data/regions.json');
const older = await load(join(previous, 'regions.json'));
regions.indicators = applyRegionalSnapshot(regions, older);
await save('catalog.json', { entries });
await save('regions.json', regions);
