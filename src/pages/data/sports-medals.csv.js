import { athleteSource, editions, results } from '../../sports-data.mjs';
import { eventName } from '../../sports-events.mjs';
import { editionKey, sportName } from '../../sports.mjs';

export function GET() {
  const games = new Map(editions.map(row => [editionKey(row), row.city]));
  const cell = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = ['athlete_id,name,name_ru,games,year,season,city_ru,city_uz,sport,sport_ru,sport_uz,event,event_ru,event_uz,medal,team,date,mark,unit,opponent,opponent_code,source,athlete_source,opponent_source,city_en'];
  for (const row of results) {
    const city = games.get(editionKey(row));
    rows.push([row.id, row.name, row.name_ru, row.game, row.year, row.season, city.ru, city.uz, row.sport,
      sportName(row.sport, 'ru'), sportName(row.sport, 'uz'), row.event, eventName(row.event, 'ru'), eventName(row.event, 'uz'),
      row.medal, row.team, row.date, row.mark, row.unit, row.opponent, row.opponent_code, row.source,
      athleteSource(row.id), row.opponent_source, city.en].map(cell).join(','));
  }
  return new Response(rows.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
