// Before a hosted build, bring in the observations already verified by the daily refresh.
// The published HTML then carries current figures for search engines and readers without JavaScript.
// Local builds keep the committed snapshot. Set SYNC_PUBLISHED=1 to opt in.
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { applyPublishedEntries } from '../src/catalog.mjs';
import { applyCountries } from '../src/countries.mjs';
import { applyLife } from '../src/life.mjs';
import { applyRegionalSnapshot } from '../src/regions.mjs';

if (process.env.RENDER || process.env.SYNC_PUBLISHED) {
  const run = promisify(execFile);
  const repository = 'https://github.com/uzbtigersbox-lab/uz-stat.git';
  const options = { maxBuffer:256 * 1024 * 1024, timeout:60_000 };
  const file = name => new URL('../data/' + name, import.meta.url);
  try {
    // Git reads the branch directly. The raw file host can lag behind by several minutes.
    await run('git', ['fetch', '--depth=1', '--no-tags', repository, 'refs/heads/statistics-data'], options);
    const published = async name => JSON.parse((await run('git', ['show', 'FETCH_HEAD:data/' + name], options)).stdout);
    const [catalog, regions, newCatalog, newRegions] = await Promise.all([
      readFile(file('catalog.json'), 'utf8').then(JSON.parse), readFile(file('regions.json'), 'utf8').then(JSON.parse),
      published('catalog.json'), published('regions.json'),
    ]);
    const current = new Map(catalog.entries.map(entry => [entry.id, entry]));
    const compatible = newCatalog.entries.filter(entry => {
      const old = current.get(entry.id);
      return old && old.source.url === entry.source.url && old.unit.ru === entry.unit.ru;
    });
    const entries = applyPublishedEntries(catalog.entries, compatible);
    const updated = entries.filter((entry, index) => entry !== catalog.entries[index]).length;
    await writeFile(file('catalog.json'), JSON.stringify({ ...catalog, entries }) + '\n');
    await writeFile(file('regions.json'), JSON.stringify({ ...regions, indicators:applyRegionalSnapshot(regions, newRegions) }) + '\n');
    // The country file is newer than the first published snapshots, so it may be missing there.
    const newCountries = await published('countries.json').catch(() => null);
    if (newCountries) {
      const countries = JSON.parse(await readFile(file('countries.json'), 'utf8'));
      await writeFile(file('countries.json'), JSON.stringify(applyCountries(countries, newCountries)) + '\n');
    }
    const newLife = await published('life.json').catch(() => null);
    if (newLife) {
      const life = JSON.parse(await readFile(file('life.json'), 'utf8'));
      await writeFile(file('life.json'), JSON.stringify(applyLife(life, newLife)) + '\n');
    }
    console.log(`Build data: ${updated} of ${entries.length} series updated from the daily refresh.`);
  } catch (error) {
    console.warn('Build data: could not read the daily refresh, using the committed snapshot. ' + error.message);
  }
}
