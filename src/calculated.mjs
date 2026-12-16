// Derived observations always use two SIAT series for the same reporting period.
const label = (ru, uz, en) => ({ru, uz, en});
const sourceName = label('Расчёт OʻzStatistika по данным SIAT', 'SIAT maʼlumotlari asosida OʻzStatistika hisobi', 'OʻzStatistika calculation using SIAT data');
const percent = label('%', '%', '%');
const share = (a, b) => a + b > 0 ? a * 100 / (a + b) : null;
const difference = (a, b) => a - b;
const definitions = [
  {
    id:'natural-increase', inputs:['births', 'deaths'], calculate:difference, category:'population',
    title:label('Естественный прирост населения', 'Aholining tabiiy oʻsishi', 'Natural population increase'),
    notes:label('Родившиеся живыми минус умершие за год. Миграция не учитывается.',
      'Yil davomida tirik tugʻilganlar sonidan vafot etganlar soni ayriladi. Migratsiya hisobga olinmaydi.',
      'Live births minus deaths during the year. This excludes migration.'),
  },
  ...['urban', 'rural'].map((area, index) => ({
    id:area + '-share', inputs:index ? ['rural-population','urban-population'] : ['urban-population','rural-population'],
    category:'population', calculate:share,
    title:index ? label('Доля сельского населения', 'Qishloq aholisining ulushi', 'Rural share of the population')
      : label('Доля городского населения', 'Shahar aholisining ulushi', 'Urban share of the population'),
    notes:index
      ? label('Сельское население на начало года делим на сумму городского и сельского населения и умножаем на 100.',
          'Yil boshidagi qishloq aholisi sonini shahar va qishloq aholisi yigʻindisiga boʻlib, 100 ga koʻpaytiramiz.',
          'Rural residents divided by the sum of urban and rural residents at the start of the year, multiplied by 100.')
      : label('Городское население на начало года делим на сумму городского и сельского населения и умножаем на 100.',
          'Yil boshidagi shahar aholisi sonini shahar va qishloq aholisi yigʻindisiga boʻlib, 100 ga koʻpaytiramiz.',
          'Urban residents divided by the sum of urban and rural residents at the start of the year, multiplied by 100.'),
  })),
];
for (const cumulative of [false,true]) {
  const span = id => cumulative ? 'monthly-' + id + '-ytd' : id;
  for (const side of ['exports', 'imports']) {
    const exp = side === 'exports';
    const ru = exp ? 'экспорта' : 'импорта';
    const uz = exp ? 'Eksport' : 'Import';
    definitions.push({
      id:span(side + '-share'), inputs:[span(side), span(exp ? 'imports' : 'exports')], category:'trade', calculate:share,
      title:label(`Доля ${ru} во внешней торговле${cumulative ? ' с начала года' : ' за год'}`,
        `${uz}ning tashqi savdodagi ulushi ${cumulative ? 'yil boshidan' : 'yil davomida'}`,
        `${exp ? 'Export' : 'Import'} share of total trade, ${cumulative ? 'year to date' : 'annual'}`),
      notes:label(`Стоимость ${ru} делим на сумму экспорта и импорта товаров и услуг за тот же период и умножаем на 100.`,
        `${uz} qiymatini shu davrdagi tovarlar va xizmatlar eksporti va importi yigʻindisiga boʻlib, 100 ga koʻpaytiramiz.`,
        `${exp ? 'Exports' : 'Imports'} divided by the sum of exports and imports of goods and services for the same period, multiplied by 100.`),
    });
  }
}
definitions.push({
  id:'monthly-trade-balance-ytd', inputs:['monthly-exports-ytd','monthly-imports-ytd'], calculate:difference, category:'trade',
  title:label('Сальдо внешней торговли с начала года', 'Yil boshidan tashqi savdo saldosi', 'Trade balance, year to date'),
  notes:label('Экспорт минус импорт товаров и услуг с января до конца указанного месяца. Минус означает, что импорт превышает экспорт.',
    'Yanvardan koʻrsatilgan oy oxirigacha tovarlar va xizmatlar eksportidan import ayriladi. Manfiy qiymat import eksportdan koʻpligini bildiradi.',
    'Exports minus imports of goods and services from January through the selected month. A negative balance means imports exceeded exports.'),
});

export function withCalculations(entries) {
  const lookup = new Map(entries.map(entry => [entry.id,entry]));
  return entries.concat(definitions.map(({id,inputs,category,title,notes,calculate}) => {
    const [first, second] = inputs.map(key => lookup.get('siat-' + key));
    if (!first || !second || first.unit.ru !== second.unit.ru || first.frequency !== second.frequency ||
        Boolean(first.cumulative) !== Boolean(second.cumulative)) throw new Error('Incompatible inputs for ' + id);
    const matches = new Map(second.series.map(point => [point.period,point.value]));
    const series = [];
    for (const {period, value} of first.series) {
      if (!matches.has(period)) continue;
      const result = calculate(value,matches.get(period));
      if (Number.isFinite(result)) series.push({period, value:Number(result.toFixed(8))});
    }
    if (!series.length) throw new Error('No matching observations for ' + id);
    return {
      id:'calc-' + id, category, title, notes, series, unit:calculate === share ? percent : first.unit,
      frequency:first.frequency, cumulative:first.cumulative,
      retrieved_at:[first.retrieved_at,second.retrieved_at].sort()[0],
      source:{id:'calculated', name:sourceName, url:'https://siat.stat.uz/'},
      inputs:[first,second].map(({id,title,source}) => ({id,title,url:source.url})),
    };
  }));
}
