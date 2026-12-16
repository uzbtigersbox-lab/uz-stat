import { catalog as snapshot } from '../../snapshots.mjs';
import { selectionCsv } from '../../catalog.mjs';

export function getStaticPaths() {
  return ['uz', 'ru', 'en'].map(lang => ({ params: { lang } }));
}

export function GET({ params }) {
  const rows = snapshot.entries.map(entry => ({ entry, point: entry.series.at(-1) }));
  return new Response(selectionCsv(rows, params.lang).join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
}
