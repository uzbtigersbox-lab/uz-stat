import { catalogCopy, hasAllPeriods, isPeriod } from './catalog.mjs';

export const regionCopy = {
  en: {
    rank: (rank, total) => `Rank by value · ${rank} of ${total}`,
    title:'Compare regions',
    description:'Compare the Republic of Karakalpakstan, 12 regions and Tashkent city. Select two years to see what changed in each area.',
    indicator:'Indicator', year:'Year', order:'Sort by', byValue:'Value', byName:'Name', byChange:'Change', region:'Region',
    csv:'CSV for all years', coverage:count => `14 areas · ${count} indicators`, national:'National figures',
    comparison:(year, baseline) => `Change = value in ${year} − value in ${baseline}`,
  },
  uz: {
    rank: (rank, total) => `Qiymat boʻyicha · ${total} tadan ${rank}-oʻrin`,
    title: 'Hududlarni taqqoslash',
    description: 'Qoraqalpogʻiston Respublikasi, 12 viloyat va Toshkent shahri boʻyicha koʻrsatkichlarni solishtiring. Ikki yilni tanlab, har bir hududdagi oʻzgarishni koʻring.',
    indicator: 'Koʻrsatkich',
    year: 'Yil',
    order: 'Saralash',
    byValue: 'Qiymat boʻyicha',
    byName: 'Nom boʻyicha',
    byChange: 'Farq boʻyicha',
    region: 'Hudud',
    csv: 'Barcha yillar uchun CSV',
    coverage: count => `14 hudud · ${count} ta koʻrsatkich`,
    national: 'Respublika koʻrsatkichi',
    comparison: (year, baseline) => `Farq = ${year}-yil qiymati − ${baseline}-yil qiymati`,
  },
  ru: {
    rank: (rank, total) => `По величине · ${rank} из ${total}`,
    title: 'Сравнение регионов',
    description: 'Сравните показатели Республики Каракалпакстан, 12 областей и города Ташкента. Выберите два года, чтобы увидеть изменения в каждом регионе.',
    indicator: 'Показатель',
    year: 'Год',
    order: 'Сортировка',
    byValue: 'По значению',
    byName: 'По названию',
    byChange: 'По разнице',
    region: 'Регион',
    csv: 'CSV за все годы',
    coverage: count => {
      const plural = new Intl.PluralRules('ru').select(count);
      return `14 территорий · ${count} ${plural === 'one' ? 'показатель' : plural === 'few' ? 'показателя' : 'показателей'}`;
    },
    national: 'Показатель по стране',
    comparison: (year, baseline) => `Разница = значение за ${year} год − значение за ${baseline} год`,
  },
};

const rounded = value => Number(value.toFixed(8));

export function compareRegions(regions, values, lang, order = 'value', baseline) {
  const locale = lang;
  const collator = new Intl.Collator(locale);
  const scale = Math.max(...regions.map(({ id }) => values[id])) || 1;
  const field = order === 'change' && baseline ? 'difference' : 'value';
  return regions.map(({ id, name }) => ({
    id, name: name[lang], value: values[id], width: values[id] / scale * 100,
    ...(baseline && { baseline: baseline[id], difference: rounded(values[id] - baseline[id]) }),
  })).sort((a, b) => (order === 'name' ? 0 : b[field] - a[field]) || collator.compare(a.name, b.name));
}

const quote = value => `"${value.replaceAll('"', '""')}"`;

export function regionalCsvRows(regions, indicator) {
  const rows = ['period,region_id,region_uz,region_ru,value,unit_uz,unit_ru,region_en,unit_en'];
  for (const { period, values } of indicator.series) {
    for (const { id, name } of regions) {
      rows.push([period, id, quote(name.uz), quote(name.ru), rounded(values[id]),
        quote(indicator.unit.uz), quote(indicator.unit.ru), quote(name.en), quote(indicator.unit.en)].join(','));
    }
  }
  return rows;
}

export function differenceUnit(metric, lang) {
  return metric.unit.ru === '%' ? catalogCopy[lang].percentagePoints : metric.unit[lang];
}

export function regionalComparisonCsv(rows, metric, year, comparison, lang) {
  return [
    'region_id,region,year,value,baseline_year,baseline_value,unit,difference,difference_unit',
    ...rows.map(row => [
      row.id, quote(row.name), year, rounded(row.value), comparison, rounded(row.baseline),
      quote(metric.unit[lang]), row.difference, quote(differenceUnit(metric, lang)),
    ].join(',')),
  ];
}

export function applyRegionalSnapshot(built, published) {
  if (!Array.isArray(published?.indicators)) return built.indicators;
  const ids = built.regions.map(region => region.id);
  const updates = new Map(published.indicators.map(indicator => [indicator?.id, indicator]));
  return built.indicators.map(indicator => {
    const update = updates.get(indicator.id);
    if (!update || !isPeriod(update.retrieved_at, 10) || update.retrieved_at < indicator.retrieved_at ||
        !Array.isArray(update.series) || !update.series.length ||
        !update.series.every((row, index) => row && isPeriod(row.period, 4) &&
          (!index || row.period > update.series[index - 1].period) &&
          ids.every(id => Number.isFinite(row.values?.[id]) && row.values[id] >= 0 &&
            (indicator.unit.ru !== '%' || row.values[id] <= 100))) ||
        !hasAllPeriods(indicator.series, update.series)) {
      return indicator;
    }
    const unchanged = update.series.length === indicator.series.length &&
      update.series.every((row, index) => ids.every(id => row.values[id] === indicator.series[index].values[id]));
    if (unchanged && update.retrieved_at === indicator.retrieved_at) return indicator;
    return { ...indicator, retrieved_at: update.retrieved_at, series: unchanged ? indicator.series : update.series };
  });
}

const additive = new Set(['чел.', 'тыс. чел.', 'млн долларов США']);

// Every indicator for one area, with its rank, the national figure and the change from the previous year.
export function regionProfile(id, indicators, national) {
  return indicators.map(metric => {
    const point = metric.series.at(-1);
    const value = point.values[id];
    const country = national.find(entry => entry.id === 'siat-' + metric.id)?.series.find(row => row.period === point.period)?.value;
    const previous = metric.series.find(row => row.period === String(Number(point.period) - 1));
    return {
      metric, period:point.period, value, country,
      rank:1 + Object.values(point.values).filter(other => other > value).length,
      additive:additive.has(metric.unit.ru),
      share:additive.has(metric.unit.ru) && country > 0 ? value / country * 100 : null,
      previous:previous && { period:previous.period, value:previous.values[id] },
    };
  });
}
