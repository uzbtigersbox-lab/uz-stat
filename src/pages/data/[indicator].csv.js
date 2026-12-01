import snapshot from '../../../data/highlights.json';

export function getStaticPaths() {
  return snapshot.indicators.map((indicator) => ({
    params: { indicator: indicator.id },
    props: { indicator },
  }));
}

export function GET({ props }) {
  const rows = ['period,value', ...props.indicator.series.map(({ period, value }) => `${period},${value}`)];
  return new Response(`${rows.join('\r\n')}\r\n`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
}
