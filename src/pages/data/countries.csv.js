import data from '../../../data/countries.json' with { type:'json' };
import { countries, countryIndicators } from '../../countries.mjs';

const quote = value => `"${value.replaceAll('"', '""')}"`;
export function GET() {
  const rows = data.indicators.flatMap(({ id, values }) => {
    const { code, title, unit } = countryIndicators.find(item => item.id === id);
    return countries.flatMap(country => values[country.id].map(([year, value]) =>
      [code, quote(title.en), country.id.toUpperCase(), quote(country.name.en), year, value, quote(unit.en), data.retrieved_at].join(',')));
  });
  return new Response(['indicator_code,indicator,country_code,country,year,value,unit,retrieved_at', ...rows].join('\r\n') + '\r\n', { headers:{ 'Content-Type':'text/csv; charset=utf-8' } });
}
