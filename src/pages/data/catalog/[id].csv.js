import { catalog as snapshot } from '../../../snapshots.mjs';

export function getStaticPaths() {
  return snapshot.entries.map(entry => ({ params: { id: entry.id }, props: { entry } }));
}

export function GET({ props }) {
  const rows = ['period,value', ...props.entry.series.map(({ period, value }) => `${period},${value}`)];
  return new Response(rows.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
