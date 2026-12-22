import { catalog, regional } from '../../snapshots.mjs';
import { catalogCopy, searchTerms } from '../../catalog.mjs';
import { headline } from '../../insights.mjs';
import { byImportance } from '../../topics.mjs';

export const getStaticPaths = () => ['uz', 'ru', 'en'].map(lang => ({ params:{ lang } }));

// Loaded when someone starts typing in the search box on the home page.
export function GET({ params:{ lang } }) {
  const { categories } = catalogCopy[lang];
  return Response.json({
    entries:byImportance(catalog.entries, lang).map(entry => ({
      id:entry.id, category:entry.category, title:{ [lang]:entry.title[lang] }, name:headline(entry, lang) ?? entry.title[lang], searchText:searchTerms(entry),
    })),
    topics:Object.entries(categories).filter(([id]) => catalog.entries.some(entry => entry.category === id)),
    regions:regional.regions.map(({ id, name }) => [id, name[lang]]),
  });
}
