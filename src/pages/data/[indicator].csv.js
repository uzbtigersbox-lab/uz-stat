// Preserve the original public URLs, units and frequency using the current catalog.
import snapshot from '../../../data/catalog.json';
export { GET } from './catalog/[id].csv.js';

export function getStaticPaths() {
  return ['population', 'gdp', 'inflation'].map(indicator => {
    const entry = snapshot.entries.find(item => item.id === `siat-${indicator}`);
    if (!entry) throw new Error(`Missing source for ${indicator}.csv`);
    return { params: { indicator }, props: { entry } };
  });
}
