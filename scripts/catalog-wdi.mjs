const sourceName = { uz: 'Jahon banki (WDI)', ru: 'Всемирный банк (WDI)' };
const percent = { uz: '%', ru: '%' };

// Annual World Development Indicators. SIAT supplies the overlapping national series.
const indicators = [
  {
    code: 'SP.DYN.TFRT.IN', id: 'wdi-fertility', category: 'population',
    title: { uz: 'Tugʻilishning yigʻindi koeffitsiyenti', ru: 'Суммарный коэффициент рождаемости' },
    unit: { uz: 'har bir ayolga bola', ru: 'детей на женщину' },
  },
  {
    code: 'SP.POP.DPND', id: 'wdi-age-dependency', category: 'population',
    title: { uz: 'Demografik yuklama', ru: 'Коэффициент демографической нагрузки' },
    unit: { uz: '% (15–64 yoshdagilarga nisbatan)', ru: '% от населения 15–64 лет' },
  },
  {
    code: 'SM.POP.NETM', id: 'wdi-net-migration', category: 'population',
    title: { uz: 'Migratsiya saldosi (baholash)', ru: 'Сальдо миграции (оценка)' },
    unit: { uz: 'kishi', ru: 'человек' },
  },
  {
    code: 'NY.GDP.PCAP.CD', id: 'wdi-gdp-per-capita-usd', category: 'economy',
    title: { uz: 'Aholi jon boshiga YaIM, AQSH dollarida', ru: 'ВВП на душу населения в долларах США' },
    unit: { uz: 'AQSH dollari, joriy narxlarda', ru: 'долларов США в текущих ценах' },
  },
  {
    code: 'NV.AGR.TOTL.ZS', id: 'wdi-agriculture-share', category: 'economy',
    title: { uz: 'Qishloq, oʻrmon va baliq xoʻjaligining YaIMdagi ulushi', ru: 'Доля сельского, лесного и рыбного хозяйства в ВВП' },
    unit: percent,
  },
  {
    code: 'NV.IND.TOTL.ZS', id: 'wdi-industry-share', category: 'economy',
    title: { uz: 'Sanoat va qurilishning YaIMdagi ulushi', ru: 'Доля промышленности и строительства в ВВП' },
    unit: percent,
  },
  {
    code: 'NV.SRV.TOTL.ZS', id: 'wdi-services-share', category: 'economy',
    title: { uz: 'Xizmatlar sohasining YaIMdagi ulushi', ru: 'Доля сферы услуг в ВВП' },
    unit: percent,
  },
  {
    code: 'PA.NUS.FCRF', id: 'wdi-usd-average', category: 'prices',
    title: { uz: 'AQSH dollarining yillik oʻrtacha rasmiy kursi', ru: 'Среднегодовой официальный курс доллара США' },
    unit: { uz: '1 AQSH dollariga soʻm', ru: 'сумов за 1 доллар США' },
  },
  {
    code: 'NY.GDP.DEFL.KD.ZG', id: 'wdi-gdp-deflator', category: 'prices',
    title: { uz: 'YaIM deflyatorining yillik oʻzgarishi', ru: 'Годовое изменение дефлятора ВВП' },
    unit: percent,
  },
  {
    code: 'SL.TLF.CACT.ZS', id: 'wdi-labor-participation', category: 'labor',
    title: { uz: 'Mehnat bozorida ishtirok (XMT bahosi)', ru: 'Участие в рабочей силе (оценка МОТ)' },
    unit: { uz: '% (15 yosh va undan kattalar orasida)', ru: '% населения в возрасте 15 лет и старше' },
  },
  {
    code: 'SL.UEM.1524.ZS', id: 'wdi-youth-unemployment', category: 'labor',
    title: { uz: 'Yoshlar ishsizligi (XMT bahosi)', ru: 'Безработица среди молодёжи (оценка МОТ)' },
    unit: { uz: '% (15–24 yoshdagi ishchi kuchi orasida)', ru: '% рабочей силы в возрасте 15–24 лет' },
  },
  {
    code: 'BX.TRF.PWKR.DT.GD.ZS', id: 'wdi-remittances-share', category: 'labor',
    title: { uz: 'Olingan shaxsiy pul oʻtkazmalarining YaIMdagi ulushi', ru: 'Полученные личные денежные переводы в процентах ВВП' },
    unit: percent,
  },
  {
    code: 'BN.CAB.XOKA.GD.ZS', id: 'wdi-current-account', category: 'trade',
    title: { uz: 'Joriy operatsiyalar hisobi saldosining YaIMga nisbati', ru: 'Сальдо счёта текущих операций в процентах ВВП' },
    unit: percent,
  },
  {
    code: 'TX.VAL.MANF.ZS.UN', id: 'wdi-manufactures-exports', category: 'trade',
    title: { uz: 'Tovarlar eksportida qayta ishlash sanoati mahsulotlari ulushi', ru: 'Доля продукции обрабатывающей промышленности в товарном экспорте' },
    unit: percent,
  },
  {
    code: 'TM.VAL.MANF.ZS.UN', id: 'wdi-manufactures-imports', category: 'trade',
    title: { uz: 'Tovarlar importida qayta ishlash sanoati mahsulotlari ulushi', ru: 'Доля продукции обрабатывающей промышленности в товарном импорте' },
    unit: percent,
  },
  {
    code: 'SH.DYN.MORT', id: 'wdi-child-mortality', category: 'social',
    title: { uz: 'Besh yoshgacha bolalar oʻlimi', ru: 'Смертность детей младше пяти лет' },
    unit: { uz: '1 000 tirik tugʻilishga', ru: 'на 1 000 рождённых живыми' },
  },
  {
    code: 'SH.XPD.CHEX.GD.ZS', id: 'wdi-health-expenditure', category: 'social',
    title: { uz: 'Sogʻliqni saqlashga joriy xarajatlarning YaIMdagi ulushi', ru: 'Доля текущих расходов на здравоохранение в ВВП' },
    unit: percent,
  },
  {
    code: 'IT.NET.USER.ZS', id: 'wdi-internet-users', category: 'social',
    title: { uz: 'Internetdan foydalanuvchi aholi ulushi', ru: 'Доля населения, пользующегося интернетом' },
    unit: percent,
  },
  {
    code: 'SH.H2O.BASW.ZS', id: 'wdi-drinking-water', category: 'social',
    title: { uz: 'Kamida bazaviy ichimlik suvi xizmatidan foydalanuvchi aholi', ru: 'Население с доступом как минимум к базовой услуге питьевого водоснабжения' },
    unit: { uz: '% (aholi ulushi)', ru: '% населения' },
  },
  {
    code: 'EG.ELC.ACCS.ZS', id: 'wdi-electricity-access', category: 'social',
    title: { uz: 'Elektr energiyasidan foydalanish imkoniga ega aholi', ru: 'Население с доступом к электроэнергии' },
    unit: { uz: '% (aholi ulushi)', ru: '% населения' },
  },
];

async function loadBatch(batch, batchIndex, archive) {
  const codes = batch.map(({ code }) => code).join(';');
  const url = new URL(`https://api.worldbank.org/v2/en/country/UZB/indicator/${codes}`);
  url.search = new URLSearchParams({ source: '2', format: 'json', per_page: '500' });
  const byCode = new Map(batch.map(({ code }) => [code, new Map()]));
  let page = 1;
  let pageCount;

  do {
    url.searchParams.set('page', String(page));
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`WDI page ${page} for ${codes}: HTTP ${response.status}`);

    const raw = await response.text();
    const [metadata, rows] = JSON.parse(raw);
    archive?.(`wdi-${batchIndex + 1}-${page}.json`, raw);
    pageCount = Number(metadata?.pages);
    if (Number(metadata?.page) !== page || !Number.isInteger(pageCount) || pageCount < page || !Array.isArray(rows)) {
      throw new Error(`WDI returned unexpected pagination for ${codes}`);
    }

    for (const row of rows) {
      const values = byCode.get(row.indicator?.id);
      if (row.countryiso3code !== 'UZB' || !values || !/^\d{4}$/.test(row.date)) {
        throw new Error(`WDI returned an unexpected observation for ${codes}`);
      }
      if (row.value === null || row.obs_status === 'F') continue;
      if (!Number.isFinite(row.value) || values.has(row.date)) {
        throw new Error(`Invalid or repeated WDI value for ${row.indicator.id} in ${row.date}`);
      }
      values.set(row.date, row.value);
    }
    page += 1;
  } while (page <= pageCount);

  return batch.map(({ code, ...indicator }) => {
    const values = byCode.get(code);
    if (values.size === 0) throw new Error(`WDI returned no observations for ${code}`);

    return {
      ...indicator,
      source: {
        id: 'wdi', name: sourceName,
        url: `https://data.worldbank.org/indicator/${code}?locations=UZ`,
      },
      series: [...values.keys()].sort().map((period) => ({ period, value: values.get(period) })),
    };
  });
}

export async function loadWdiCatalog({ archive } = {}) {
  const batches = [];
  for (let start = 0; start < indicators.length; start += 5) {
    batches.push(indicators.slice(start, start + 5));
  }
  return (await Promise.all(batches.map((batch, index) => loadBatch(batch, index, archive)))).flat();
}
