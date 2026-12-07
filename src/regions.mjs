import { isPeriod } from './catalog.mjs';

export const regionCopy = {
  uz: {
    title: 'Hududlarni taqqoslash',
    description: 'Qoraqalpogʻiston Respublikasi, 12 viloyat va Toshkent shahri boʻyicha rasmiy koʻrsatkichlarni taqqoslang.',
    indicator: 'Koʻrsatkich',
    year: 'Yil',
    order: 'Saralash',
    byValue: 'Qiymat boʻyicha',
    byName: 'Nom boʻyicha',
    region: 'Hudud',
    csv: 'Barcha yillar uchun CSV',
    coverage: '14 hudud',
  },
  ru: {
    title: 'Сравнение регионов',
    description: 'Сравните официальные показатели Республики Каракалпакстан, 12 областей и города Ташкента.',
    indicator: 'Показатель',
    year: 'Год',
    order: 'Сортировка',
    byValue: 'По значению',
    byName: 'По названию',
    region: 'Регион',
    csv: 'CSV за все годы',
    coverage: '14 территорий',
  },
};

export function compareRegions(regions, values, lang, order = 'value') {
  const locale = lang === 'ru' ? 'ru-RU' : 'uz-Latn-UZ';
  const collator = new Intl.Collator(locale);
  const scale = Math.max(...Object.values(values)) || 1;
  return regions.map(({ id, name }) => ({ name: name[lang], value: values[id] }))
    .sort((a, b) => (order === 'name' ? 0 : b.value - a.value) || collator.compare(a.name, b.name))
    .map((row) => ({ ...row, width: row.value / scale * 100 }));
}

export function regionalCsvRows(regions, indicator) {
  const quote = value => `"${value.replaceAll('"', '""')}"`;
  const rows = ['period,region_id,region_uz,region_ru,value,unit_uz,unit_ru'];
  for (const { period, values } of indicator.series) {
    for (const { id, name } of regions) {
      rows.push([period, id, quote(name.uz), quote(name.ru), values[id],
        quote(indicator.unit.uz), quote(indicator.unit.ru)].join(','));
    }
  }
  return rows;
}

export function applyRegionalSnapshot(built, published) {
  if (!Array.isArray(published?.indicators)) return built.indicators;
  const ids = built.regions.map(region => region.id);
  const updates = new Map(published.indicators.map(indicator => [indicator?.id, indicator]));
  return built.indicators.map(indicator => {
    const update = updates.get(indicator.id);
    if (!update || !isPeriod(update.retrieved_at, 10) || update.retrieved_at < indicator.retrieved_at ||
        !Array.isArray(update.series) || !update.series.length ||
        !update.series.every((row, index) => row && /^\d{4}$/.test(row.period) &&
          (!index || row.period > update.series[index - 1].period) &&
          ids.every(id => Number.isFinite(row.values?.[id]))) ||
        update.series.at(-1).period < indicator.series.at(-1).period) {
      return indicator;
    }
    return { ...indicator, retrieved_at: update.retrieved_at, series: update.series };
  });
}
