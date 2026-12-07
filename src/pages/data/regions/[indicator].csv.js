import { regionalCsvRows } from '../../../regions.mjs';
import snapshot from '../../../../data/regions.json';

export function getStaticPaths() {
  return snapshot.indicators.map((indicator) => ({
    params: { indicator: indicator.id },
    props: { indicator },
  }));
}

export function GET({ props }) {
  const rows = regionalCsvRows(snapshot.regions, props.indicator);
  return new Response(`${rows.join('\r\n')}\r\n`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
}
