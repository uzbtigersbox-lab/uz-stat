import snapshot from '../../../../data/regions.json';

export function getStaticPaths() {
  return snapshot.indicators.map((indicator) => ({
    params: { indicator: indicator.id },
    props: { indicator },
  }));
}

function quote(value) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function GET({ props }) {
  const { indicator } = props;
  const rows = ['period,region_id,region_uz,region_ru,value,unit_uz,unit_ru'];
  for (const { period, values } of indicator.series) {
    for (const { id, name } of snapshot.regions) {
      rows.push([period, id, quote(name.uz), quote(name.ru), values[id], quote(indicator.unit.uz), quote(indicator.unit.ru)].join(','));
    }
  }
  return new Response(`${rows.join('\r\n')}\r\n`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
}
