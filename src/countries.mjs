// Uzbekistan next to its neighbours and a few larger economies. World Bank data, the same method for every country.
const text = (ru, uz, en) => ({ ru, uz, en });
const percent = text('%', '%', '%');

export const countries = [
  { id:'uzb', name:text('Узбекистан', 'Oʻzbekiston', 'Uzbekistan') },
  { id:'kaz', name:text('Казахстан', 'Qozogʻiston', 'Kazakhstan') },
  { id:'kgz', name:text('Кыргызстан', 'Qirgʻiziston', 'Kyrgyzstan') },
  { id:'tjk', name:text('Таджикистан', 'Tojikiston', 'Tajikistan') },
  { id:'tkm', name:text('Туркменистан', 'Turkmaniston', 'Turkmenistan') },
  { id:'afg', name:text('Афганистан', 'Afgʻoniston', 'Afghanistan') },
  { id:'aze', name:text('Азербайджан', 'Ozarbayjon', 'Azerbaijan') },
  { id:'tur', name:text('Турция', 'Turkiya', 'Türkiye') },
  { id:'rus', name:text('Россия', 'Rossiya', 'Russia') },
  { id:'chn', name:text('Китай', 'Xitoy', 'China') },
  { id:'wld', name:text('Весь мир', 'Butun dunyo', 'World') },
];

export const countryIndicators = [
  { id:'gdp-ppp', code:'NY.GDP.PCAP.PP.CD', unit:text('международных долларов', 'xalqaro dollar', 'international dollars'),
    title:text('ВВП на душу населения с учётом разницы цен (ППС)', 'Narxlar farqi hisobga olingan aholi jon boshiga YaIM (XQP)', 'GDP per capita adjusted for price differences (PPP)'),
    note:text('Одна и та же сумма в разных странах покупает разное количество товаров. Международный доллар убирает эту разницу, поэтому показатель лучше подходит для сравнения уровня жизни.', 'Bir xil summaga turli mamlakatlarda turlicha miqdorda tovar olish mumkin. Xalqaro dollar shu farqni yoʻqotadi, shuning uchun koʻrsatkich turmush darajasini taqqoslashga koʻproq mos keladi.', 'The same amount buys different quantities in different countries. The international dollar removes that gap, which makes this measure better for comparing living standards.') },
  { id:'gdp-usd', code:'NY.GDP.PCAP.CD', unit:text('долларов США', 'AQSH dollari', 'US dollars'),
    title:text('ВВП на душу населения в долларах США', 'Aholi jon boshiga YaIM, AQSH dollarida', 'GDP per capita in US dollars'),
    note:text('По текущему обменному курсу. На значение влияют и рост экономики, и курс национальной валюты.', 'Joriy ayirboshlash kursi boʻyicha. Qiymatga iqtisodiy oʻsish ham, milliy valyuta kursi ham taʼsir qiladi.', 'At current exchange rates. Both economic growth and the exchange rate affect the value.') },
  { id:'growth', code:'NY.GDP.MKTP.KD.ZG', unit:percent, title:text('Реальный рост ВВП за год', 'Yillik real YaIM oʻsishi', 'Real GDP growth over the year'),
    note:text('Изменение объёма производства без учёта роста цен.', 'Narxlar oʻsishi hisobga olinmagan ishlab chiqarish hajmining oʻzgarishi.', 'Change in output with price increases removed.') },
  { id:'inflation', code:'FP.CPI.TOTL.ZG', unit:percent, title:text('Инфляция в среднем за год', 'Yil davomida oʻrtacha inflyatsiya', 'Average annual inflation'),
    note:text('Изменение потребительских цен в среднем за год. Отличается от инфляции «месяц к тому же месяцу прошлого года» в каталоге.', 'Isteʼmol narxlarining yil davomidagi oʻrtacha oʻzgarishi. Katalogdagi «oʻtgan yilning shu oyiga nisbatan» inflyatsiyadan farq qiladi.', 'Average change in consumer prices over the year. It differs from the month-on-same-month inflation in the catalogue.') },
  { id:'unemployment', code:'SL.UEM.TOTL.ZS', unit:percent, title:text('Безработица, оценка МОТ', 'Ishsizlik, XMT bahosi', 'Unemployment, ILO estimate'),
    note:text('Международная организация труда считает безработицу по единой методике, поэтому значение отличается от национального.', 'Xalqaro mehnat tashkiloti ishsizlikni yagona uslubda hisoblaydi, shuning uchun qiymat milliy koʻrsatkichdan farq qiladi.', 'The International Labour Organization uses one method for all countries, so the figure differs from the national one.') },
  { id:'women-work', code:'SL.TLF.CACT.FE.ZS', unit:percent, title:text('Женщины от 15 лет, которые работают или ищут работу, оценка МОТ', '15 yosh va undan katta ishlayotgan yoki ish izlayotgan ayollar, XMT bahosi', 'Women aged 15+ who work or look for work, ILO estimate'),
    note:text('Доля среди всех женщин этого возраста.', 'Shu yoshdagi barcha ayollarga nisbatan ulushi.', 'Share of all women of that age.') },
  { id:'life', code:'SP.DYN.LE00.IN', unit:text('лет', 'yil', 'years'), title:text('Ожидаемая продолжительность жизни', 'Kutilayotgan umr davomiyligi', 'Life expectancy at birth'),
    note:text('Оценка по единой международной методике. Она может отличаться от национальных данных.', 'Yagona xalqaro uslub boʻyicha baho. Milliy maʼlumotlardan farq qilishi mumkin.', 'An estimate based on one international method. It can differ from national figures.') },
  { id:'fertility', code:'SP.DYN.TFRT.IN', unit:text('детей на женщину', 'bir ayolga nisbatan bolalar', 'children per woman'), title:text('Рождаемость', 'Tugʻilish koeffitsiyenti', 'Fertility rate'),
    note:text('Сколько детей в среднем родила бы женщина за жизнь, если бы рождаемость оставалась как в этом году. Для сохранения численности населения нужно около 2,1.', 'Tugʻilish darajasi shu yildagidek qolsa, bir ayol umri davomida oʻrtacha nechta farzand koʻrishi. Aholi soni saqlanishi uchun taxminan 2,1 kerak.', 'The number of children a woman would have if birth rates stayed as they were that year. About 2.1 keeps a population stable.') },
  { id:'child-mortality', code:'SH.DYN.MORT', unit:text('на 1 000 рождённых живыми', '1 000 tirik tugʻilishga', 'per 1,000 live births'), title:text('Смертность детей младше пяти лет', 'Besh yoshgacha bolalar oʻlimi', 'Under-five mortality'),
    note:text('Чем ниже значение, тем лучше.', 'Qiymat qanchalik past boʻlsa, shunchalik yaxshi.', 'Lower is better.') },
  { id:'internet', code:'IT.NET.USER.ZS', unit:percent, title:text('Жители, которые пользуются интернетом', 'Internetdan foydalanadigan aholi', 'People using the internet'),
    note:text('Доля тех, кто выходил в интернет за последние три месяца.', 'Soʻnggi uch oyda internetdan foydalanganlar ulushi.', 'Share of people who went online in the last three months.') },
  { id:'urban', code:'SP.URB.TOTL.IN.ZS', unit:percent, title:text('Доля городского населения', 'Shahar aholisi ulushi', 'Urban population share'),
    note:text('Каждая страна определяет город по-своему. Всемирный банк может использовать оценку, которая отличается от национальных данных.', 'Har bir mamlakat shaharni oʻzicha belgilaydi. Jahon banki bahosi milliy maʼlumotlardan farq qilishi mumkin.', 'Countries define urban areas differently. World Bank estimates can differ from national figures.') },
  { id:'remittances', code:'BX.TRF.PWKR.DT.GD.ZS', unit:percent, title:text('Денежные переводы из-за рубежа, в процентах ВВП', 'Xorijdan pul oʻtkazmalari, YaIMga nisbatan', 'Remittances received as a share of GDP'),
    note:text('Личные переводы и заработок людей, которые временно работают за границей.', 'Shaxsiy oʻtkazmalar va xorijda vaqtincha ishlayotganlarning daromadi.', 'Personal transfers and earnings of people working abroad temporarily.') },
  { id:'exports', code:'NE.EXP.GNFS.ZS', unit:percent, title:text('Экспорт товаров и услуг, в процентах ВВП', 'Tovar va xizmatlar eksporti, YaIMga nisbatan', 'Exports of goods and services as a share of GDP'),
    note:text('У больших стран эта доля обычно ниже, потому что у них крупный внутренний рынок.', 'Yirik mamlakatlarda bu ulush odatda pastroq, chunki ularning ichki bozori katta.', 'Large countries usually have a lower share because of their big domestic markets.') },
  { id:'agriculture', code:'NV.AGR.TOTL.ZS', unit:percent, title:text('Доля сельского хозяйства в ВВП', 'Qishloq xoʻjaligining YaIMdagi ulushi', 'Agriculture as a share of GDP'),
    note:text('Вместе с лесным и рыбным хозяйством.', 'Oʻrmon va baliq xoʻjaligi bilan birga.', 'Includes forestry and fishing.') },
  { id:'health-spending', code:'SH.XPD.CHEX.GD.ZS', unit:percent, title:text('Расходы на здравоохранение, в процентах ВВП', 'Sogʻliqni saqlash xarajatlari, YaIMga nisbatan', 'Health spending as a share of GDP'),
    note:text('Государственные и частные расходы вместе, включая платежи самих пациентов.', 'Davlat va xususiy xarajatlar birga, shu jumladan bemorlarning oʻz toʻlovlari.', 'Public and private spending combined, including what patients pay themselves.') },
];

// Cents and tenths say nothing about amounts in the thousands.
export const countryValue = value => Math.abs(value) >= 1000 ? Math.round(value) : value;

// Each country becomes a series that the shared chart code understands.
export function countrySeries(indicator, values, id) {
  const country = countries.find(item => item.id === id);
  return { id, title:country.name, unit:indicator.unit, series:(values[id] ?? []).map(([year, value]) => ({ period:String(year), value:countryValue(value) })) };
}

export function countryYears(values) {
  const count = new Map();
  for (const [id, rows] of Object.entries(values)) for (const [year] of rows) {
    count.set(year, (count.get(year) ?? 0) + (id === 'uzb' ? 100 : 1));
  }
  // Offer years with Uzbekistan and at least seven others.
  return [...count].filter(([, points]) => points >= 107).map(([year]) => year).sort((a, b) => b - a);
}

export function countryRanking(indicator, values, year) {
  const rows = countries.map(({ id, name }) => ({ id, name, value:values[id]?.some(point => point[0] === year) ? countryValue(values[id].find(point => point[0] === year)[1]) : null }));
  const known = rows.filter(row => row.value !== null).sort((a, b) => b.value - a.value);
  const top = Math.max(...known.map(row => Math.abs(row.value)), 1e-9);
  const places = known.filter(row => row.id !== 'wld');
  return {
    rows:[...known, ...rows.filter(row => row.value === null)].map(row => ({ ...row, width:row.value === null ? 0 : Math.round(1000 * Math.max(0, row.value) / top) / 10 })),
    place:places.findIndex(row => row.id === 'uzb') + 1, total:places.length,
  };
}

// Accept a newer file only when it is complete and well formed.
export function applyCountries(built, published) {
  if (!Array.isArray(published?.indicators) || !(published.source_updated_at >= built.source_updated_at)) return built;
  const fresh = new Map(published.indicators.map(item => [item?.id, item]));
  return { ...built, source_updated_at:published.source_updated_at, retrieved_at:published.retrieved_at,
    indicators:built.indicators.map(old => validCountryValues(fresh.get(old.id)?.values, old.values) ? fresh.get(old.id) : old) };
}

export function validCountryValues(values, previous = {}) {
  return Boolean(values) && countries.every(({ id }) => Array.isArray(values[id]) && values[id].length >= (previous[id]?.length ?? 0) * .8 &&
    values[id].every((point, i) => Array.isArray(point) && Number.isInteger(point[0]) && Number.isFinite(point[1]) && (!i || point[0] > values[id][i - 1][0])) &&
    (values[id].at(-1)?.[0] ?? 0) >= (previous[id]?.at(-1)?.[0] ?? 0));
}
