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
