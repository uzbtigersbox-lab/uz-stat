// Topics describe separate populations. A single input is paired with its complement.
const text = (ru, uz, en) => ({ru, uz, en});
export const topics = [
  {
    id:'age', ids:['wdi-age-0-14','wdi-age-15-64','wdi-age-65-plus'],
    title:text('Возраст','Yosh','Age'),
    question:text('Сколько жителей в каждой возрастной группе?','Har bir yosh guruhida nechta odam bor?', 'How old are the people of Uzbekistan?'),
    labels:[text('До 15 лет','15 yoshgacha','Under 15'),text('15–64 года','15–64 yosh','Aged 15–64'),text('65 лет и старше','65 yosh va undan katta','65 and over')],
  },
  {
    id:'internet',ids:['wdi-internet-users'],title:text('Интернет','Internet','Internet'),
    question:text('Сколько из 100 жителей пользуются интернетом?','100 kishidan nechtasi internetdan foydalanadi?','How many of 100 people use the internet?'),
    labels:[text('Пользуются интернетом','Internetdan foydalanadi','Use the internet'),text('Не пользуются','Foydalanmaydi','Do not use it')],
  },
  {
    id:'residence',ids:['calc-urban-share','calc-rural-share'],title:text('Город и село','Shahar va qishloq','Urban and rural'),
    question:text('Где живут люди на начало года?','Yil boshida aholi qayerda yashagan?','Where do people live at the start of the year?'),
    labels:[text('В городах','Shaharda','Urban'),text('В сельской местности','Qishloqda','Rural')],
  },
  {
    id:'jobs',ids:['wdi-jobs-services','wdi-jobs-agriculture','wdi-jobs-industry'],title:text('Отрасли','Tarmoqlar','Industries'),
    question:text('Где работают 100 занятых по оценке МОТ?','XMT bahosiga koʻra, 100 nafar band kishi qaysi sohalarda ishlaydi?','Where do 100 workers work, according to ILO estimates?'),
    labels:[text('Услуги','Xizmatlar','Services'),text('Сельское хозяйство','Qishloq xoʻjaligi','Agriculture'),text('Промышленность и строительство','Sanoat va qurilish','Industry and construction')],
  },
  {
    id:'account',ids:['wdi-account'],title:text('Банковские счета','Hisoblar','Accounts'),
    question:text('У скольких из 100 жителей от 15 лет есть счёт в финансовой организации или сервисе мобильных денег?','15 yosh va undan katta 100 kishidan nechtasining moliya tashkiloti yoki mobil pul xizmatida hisobi bor?','How many of 100 people aged 15+ have a financial institution or mobile money account?'),
    labels:[text('Есть счёт','Hisobi bor','Have an account'),text('Нет счёта','Hisobi yoʻq','No account')],
  },
  {
    id:'water',ids:['wdi-safe-water'],title:text('Питьевая вода','Ichimlik suvi','Drinking water'),
    question:text('Сколько из 100 жителей пользуются безопасно организованным питьевым водоснабжением?','100 kishidan nechtasi xavfsiz boshqariladigan ichimlik suvi xizmatidan foydalanadi?','How many of 100 people use safely managed drinking water services?'),
    labels:[text('Услуга соответствует критериям','Xizmat mezonlarga mos','Service meets the criteria'),text('Остальные жители','Qolgan aholi','Other residents')],
  },
  {
    id:'employment',ids:['wdi-employees','wdi-self-employed'],title:text('Тип занятости','Bandlik turi','Employment'),
    question:text('Сколько из 100 работающих трудятся по найму и на себя по оценке МОТ?','XMT bahosiga koʻra, 100 nafar band kishidan nechtasi yollanib yoki mustaqil ishlaydi?','How many of 100 workers are employees or self-employed, according to ILO estimates?'),
    labels:[text('По найму','Yollanib ishlaydi','Employees'),text('На себя','Mustaqil ishlaydi','Self-employed')],
  },
  {
    id:'poverty',ids:['siat-poverty-rate'],title:text('Бедность','Kambagʻallik','Poverty'),
    question:text('Сколько из 100 жителей живут за национальной чертой бедности?','100 kishidan nechtasi milliy kambagʻallik chegarasidan pastda yashaydi?','How many of 100 people live below the national poverty line?'),
    labels:[text('Ниже черты бедности','Chegaradan past','Below the poverty line'),text('На уровне черты или выше','Chegarada yoki undan yuqori','At or above the line')],
  },
  {
    id:'cooking',ids:['wdi-clean-cooking'],title:text('Быт','Turmush','Cooking'),
    question:text('Скольким из 100 жителей доступны чистое топливо и технологии для приготовления пищи?','100 kishidan nechtasi ovqat tayyorlash uchun toza yoqilgʻi va texnologiyalardan foydalana oladi?','How many of 100 people have access to clean cooking fuels and technologies?'),
    labels:[text('Есть доступ','Imkoniyat bor','Have access'),text('Нет доступа','Imkoniyat yoʻq','No access')],
  },
  {
    id:'sex',ids:['wdi-women','wdi-men'],title:text('Пол','Jins','Sex'),
    question:text('Как распределяется население по полу?','Aholi jinsi boʻyicha qanday taqsimlangan?','What is the population breakdown by sex?'),
    labels:[text('Женщины и девочки','Ayollar va qizlar','Women and girls'),text('Мужчины и мальчики','Erkaklar va oʻgʻil bolalar','Men and boys')],
  },
];
export const portraitCopy = {
  title:text('Узбекистан в 100 людях','100 kishida Oʻzbekiston','Uzbekistan in 100 people'),
  intro:text('Представьте, что вся страна — это 100 человек. Выберите тему и два года, чтобы увидеть перемены.','Butun mamlakatni 100 kishi sifatida tasavvur qiling. Oʻzgarishlarni koʻrish uchun mavzu va ikki yilni tanlang.','Imagine the country as 100 people. Choose a topic and two years to see what changed.'),
  first:text('Первый год','Birinchi yil','First year'),last:text('Второй год','Ikkinchi yil','Second year'),
  action:text('Сравнить годы и темы','Yillar va mavzularni taqqoslash','Compare years and topics'),
  change:text('Изменение долей','Ulushlar oʻzgarishi','Change in shares'),
  sources:text('Источники и история','Manbalar va tarix','Sources and history'),
  note:text('Каждая фигурка соответствует примерно 1% выбранной группы. Доли округлены до целых людей так, чтобы в сумме получилось 100. Изменения в процентных пунктах рассчитаны до округления.',
    'Har bir belgi tanlangan guruhning taxminan 1 foizini bildiradi. Jami 100 kishi chiqishi uchun sonlar yaxlitlangan. Foiz bandidagi farq yaxlitlashdan oldin hisoblangan.',
    'Each figure represents about 1% of the selected group. Counts are rounded to add up to 100. Percentage point changes use the unrounded shares.'),
};
export function portraitSeries(topic, entries) {
  const inputs = topic.ids.map(id => entries.find(entry => entry.id === id));
  const maps = inputs.map(entry => new Map(entry.series.map(point => [point.period, point.value])));
  const result = [];
  for (const year of maps[0].keys()) {
    const shares = maps.map(values => values.get(year));
    if (shares.some(value => !Number.isFinite(value) || value < 0 || value > 100)) continue;
    if (shares.length === 1) shares.push(100 - shares[0]);
    const total = shares.reduce((a,b) => a+b,0);
    if (Math.abs(total - 100) > .01) continue;
    // Largest remainders prevent a 99th or 101st person after rounding.
    const normalized = shares.map(value => value * 100 / total);
    const counts = normalized.map(Math.floor);
    const order = normalized.map((value,i) => ({i, remainder:value-counts[i]})).sort((a,b) => b.remainder-a.remainder);
    const left = 100 - counts.reduce((a,b) => a+b,0);
    for (const {i} of order.slice(0,left)) counts[i]++;
    result.push({year, shares, counts});
  }
  return result;
}

export function choosePeriods(series, from, to) {
  const last = series.find(row => row.year === to && row !== series[0]) ?? series.at(-1);
  const earlier = series.filter(row => row.year < last.year);
  const first = earlier.find(row => row.year === from) ?? earlier.find(row => row.year === '1991') ??
    earlier.find(row => Number(row.year) === Number(last.year) - 10) ?? earlier[0];
  return { first, last };
}

// Only residence and poverty have compatible regional series. Shares are based
// on each area's own population and never borrowed from national estimates.
export function areaSeries(topic, indicators, region) {
  if (topic.id === 'poverty') {
    const poverty = indicators.find(entry => entry.id === 'poverty-rate');
    return portraitSeries(topic, [{ id:topic.ids[0],
      series:poverty.series.map(row => ({period:row.period,value:row.values[region]})) }]);
  }
  if (topic.id !== 'residence') return [];
  const urban = indicators.find(entry => entry.id === 'urban-population');
  const rural = indicators.find(entry => entry.id === 'rural-population');
  const series = urban.series.map(row => {
    const town = row.values[region];
    const village = rural.series.find(point => point.period === row.period)?.values[region];
    return { period:row.period, value:100 * town / (town + village) };
  });
  return portraitSeries({ids:[topic.ids[0]]}, [{id:topic.ids[0], series}]);
}
