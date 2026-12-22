// Population by age and sex, births, prices and a short profile of other countries. World Bank data.
const text = (ru, uz, en) => ({ ru, uz, en });

// Five-year groups. The last one is open-ended.
export const ageGroups = Array.from({ length:17 }, (_, i) => i === 16 ? '80UP' : String(i * 5).padStart(2, '0') + String(i * 5 + 4).padStart(2, '0'));
export const ageLabel = index => index === 16 ? '80+' : `${index * 5}–${index * 5 + 4}`;

export const guestCountries = [
  ['USA', 'США', 'AQSH', 'United States'], ['ARE', 'ОАЭ', 'BAA', 'United Arab Emirates'], ['AUS', 'Австралия', 'Avstraliya', 'Australia'],
  ['AUT', 'Австрия', 'Avstriya', 'Austria'], ['AZE', 'Азербайджан', 'Ozarbayjon', 'Azerbaijan'], ['AFG', 'Афганистан', 'Afgʻoniston', 'Afghanistan'],
  ['BLR', 'Беларусь', 'Belarus', 'Belarus'], ['GBR', 'Великобритания', 'Buyuk Britaniya', 'United Kingdom'], ['DEU', 'Германия', 'Germaniya', 'Germany'],
  ['GEO', 'Грузия', 'Gruziya', 'Georgia'], ['ISR', 'Израиль', 'Isroil', 'Israel'], ['IND', 'Индия', 'Hindiston', 'India'],
  ['IDN', 'Индонезия', 'Indoneziya', 'Indonesia'], ['IRN', 'Иран', 'Eron', 'Iran'], ['ESP', 'Испания', 'Ispaniya', 'Spain'],
  ['ITA', 'Италия', 'Italiya', 'Italy'], ['KAZ', 'Казахстан', 'Qozogʻiston', 'Kazakhstan'], ['CAN', 'Канада', 'Kanada', 'Canada'],
  ['CHN', 'Китай', 'Xitoy', 'China'], ['KOR', 'Южная Корея', 'Janubiy Koreya', 'South Korea'], ['KGZ', 'Кыргызстан', 'Qirgʻiziston', 'Kyrgyzstan'],
  ['MYS', 'Малайзия', 'Malayziya', 'Malaysia'], ['NLD', 'Нидерланды', 'Niderlandiya', 'Netherlands'], ['PAK', 'Пакистан', 'Pokiston', 'Pakistan'],
  ['POL', 'Польша', 'Polsha', 'Poland'], ['RUS', 'Россия', 'Rossiya', 'Russia'], ['SAU', 'Саудовская Аравия', 'Saudiya Arabistoni', 'Saudi Arabia'],
  ['SGP', 'Сингапур', 'Singapur', 'Singapore'], ['TJK', 'Таджикистан', 'Tojikiston', 'Tajikistan'], ['TKM', 'Туркменистан', 'Turkmaniston', 'Turkmenistan'],
  ['TUR', 'Турция', 'Turkiya', 'Türkiye'], ['UKR', 'Украина', 'Ukraina', 'Ukraine'], ['FRA', 'Франция', 'Fransiya', 'France'],
  ['CZE', 'Чехия', 'Chexiya', 'Czechia'], ['CHE', 'Швейцария', 'Shveytsariya', 'Switzerland'], ['SWE', 'Швеция', 'Shvetsiya', 'Sweden'],
  ['JPN', 'Япония', 'Yaponiya', 'Japan'],
].map(([code, ru, uz, en]) => ({ id:code.toLowerCase(), name:text(ru, uz, en) }));

// The order is the column order in data/life.json.
export const profileCodes = {
  population:'SP.POP.TOTL', area:'AG.LND.TOTL.K2', ppp:'NY.GDP.PCAP.PP.CD', usd:'NY.GDP.PCAP.CD',
  life:'SP.DYN.LE00.IN', fertility:'SP.DYN.TFRT.IN', internet:'IT.NET.USER.ZS', young:'SP.POP.0014.TO.ZS',
};

export const pointAt = (series, year) => series.find(point => point[0] === year)?.[1] ?? null;

const increasing = series => Array.isArray(series) && series.length > 0 && series.every((point, i) =>
  Array.isArray(point) && Number.isInteger(point[0]) && Number.isFinite(point[1]) && point[1] > 0 && (!i || point[0] > series[i - 1][0]));

export function validLife(life, previous) {
  if (!life || !/^\d{4}-\d{2}-\d{2}$/.test(life.source_updated_at) || !/^\d{4}-\d{2}-\d{2}$/.test(life.retrieved_at)) return false;
  if (!['births', 'life', 'fertility', 'cpi'].every(name => increasing(life[name]) &&
    (!previous || (life[name].length >= previous[name].length && life[name].at(-1)[0] >= previous[name].at(-1)[0])))) return false;
  if (!Array.isArray(life.people) || !life.people.length || (previous && life.people.length < previous.people.length)) return false;
  // Counts by age add up to the total for the year, with a small allowance for rounding.
  if (!life.people.every((row, i) => Number.isInteger(row.year) && (!i || row.year === life.people[i - 1].year + 1) &&
    [row.women, row.men].every(list => list?.length === ageGroups.length && list.every(value => value > 0)) &&
    Math.abs([...row.women, ...row.men].reduce((sum, value) => sum + value, 0) / row.total - 1) < .002)) return false;
  return ['uzb', ...guestCountries.map(country => country.id)].every(id => Object.keys(profileCodes).every(name => {
    const point = life.world?.[id]?.[name];
    return point === null || (Array.isArray(point) && Number.isInteger(point[0]) && point[1] > 0);
  }) && ['population', 'area', 'life'].every(name => life.world[id][name]));
}

export const applyLife = (built, published) =>
  published?.source_updated_at >= built.source_updated_at && validLife(published, built) ? published : built;

// Share of residents born after a given year. People are spread evenly inside each five-year group.
export function youngerShare(row, birthYear) {
  const age = row.year - birthYear;
  const counts = row.women.map((value, i) => value + row.men[i]);
  const total = counts.reduce((sum, value) => sum + value, 0);
  if (age <= 0) return 0;
  const index = Math.min(16, Math.floor(age / 5));
  const below = counts.slice(0, index).reduce((sum, value) => sum + value, 0);
  // The open group covers ages from 80 to about 100.
  const inside = index === 16 ? Math.min(1, (age - 80) / 20) : (age - index * 5) / 5;
  return 100 * (below + counts[index] * inside) / total;
}
