const endpoint = 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/';
const currencies = {
  USD: { uz: 'AQSH dollari', ru: 'Доллар США' },
  EUR: { uz: 'Yevro', ru: 'Евро' },
  RUB: { uz: 'Rossiya rubli', ru: 'Российский рубль' },
};

async function getQuotes(path = '') {
  const response = await fetch(endpoint + path, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`CBU: HTTP ${response.status} (${path || 'latest'})`);
  const text = await response.text();
  const records = JSON.parse(text);
  return {
    text,
    entries: Object.keys(currencies).map(code => {
      const row = records.find(item => item.Ccy === code);
      const [day, month, year] = (row?.Date ?? '').split('.');
      const period = `${year}-${month}-${day}`;
      const value = Number(row?.Rate) / Number(row?.Nominal);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(period) || !Number.isFinite(value) || value <= 0) {
        throw new Error(`CBU: invalid quote for ${code} (${path || 'latest'})`);
      }
      return { code, period, value };
    }),
  };
}

export async function loadCbuCatalog({ previous = [], archive, today } = {}) {
  const collected = Object.fromEntries(Object.keys(currencies).map(code => {
    const series = previous.find(item => item.id === `cbu-${code.toLowerCase()}`)?.series ?? [];
    return [code, new Map(series.map(({ period, value }) => [period, value]))];
  }));

  const latest = await getQuotes();
  const currentMonth = today.slice(0, 7);
  const history = [];
  for (let year = 2017; year <= Number(today.slice(0, 4)); year++) {
    for (let month = 1; month <= 12; month++) {
      const prefix = `${year}-${String(month).padStart(2, '0')}`;
      if (prefix >= currentMonth) break;
      if (Object.values(collected).every(series => [...series.keys()].some(period => period.startsWith(prefix)))) continue;
      history.push(`${prefix}-15`);
    }
  }

  function collect({ entries, text }, name) {
    archive?.(`cbu-${name}.json`, text);
    for (const { code, period, value } of entries) collected[code].set(period, value);
  }

  for (let start = 0; start < history.length; start += 6) {
    const batch = history.slice(start, start + 6);
    const quotes = await Promise.all(batch.map(date => getQuotes(`all/${date}/`)));
    quotes.forEach((quote, index) => collect(quote, batch[index]));
  }
  collect(latest, `retrieved-${today}`);

  return Object.entries(currencies).map(([code, title]) => ({
    id: `cbu-${code.toLowerCase()}`,
    category: 'prices',
    title,
    unit: { uz: `1 ${code} uchun soʻm`, ru: `сумов за 1 ${code}` },
    notes: {
      uz: 'Arxivda har oyning 15-kunida amalda boʻlgan kurs va yangilash vaqtida eʼlon qilingan yangi kurslar bor. Jadvalda kuchga kirgan sana koʻrsatiladi.',
      ru: 'В архиве курс, действовавший 15-го числа каждого месяца, и новые котировки, полученные при обновлениях. В таблице указана дата вступления курса в силу.',
    },
    source: {
      id: 'cbu',
      name: { uz: 'Oʻzbekiston Markaziy banki', ru: 'Центральный банк Узбекистана' },
      url: 'https://cbu.uz/ru/arkhiv-kursov-valyut/',
    },
    series: [...collected[code]].sort(([a], [b]) => a.localeCompare(b)).map(([period, value]) => ({ period, value })),
  }));
}
