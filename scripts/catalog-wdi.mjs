import { hasAllPeriods, isPeriod } from '../src/catalog.mjs';
const sourceName = { uz: 'Jahon banki (WDI)', ru: 'Всемирный банк (WDI)' };
const percent = { uz: '%', ru: '%' };

const label = (ru, uz, en) => ({ru, uz, en});
const pct = label('%','%','%');
const subscriptions = label('подключений на 100 жителей','100 kishiga ulanishlar','subscriptions per 100 people');
const extra = [
  ['SP.POP.0014.TO.ZS','age-0-14','population',label('Дети до 15 лет в составе населения','Aholi tarkibida 15 yoshgacha boʻlgan bolalar ulushi','Population aged 0–14')],
  ['SP.POP.1564.TO.ZS','age-15-64','population',label('Доля жителей в возрасте 15–64 лет','15–64 yoshdagi aholi ulushi','Population aged 15–64')],
  ['SP.POP.65UP.TO.ZS','age-65-plus','population',label('Доля жителей от 65 лет','65 yosh va undan katta aholi ulushi','Population aged 65 and over')],
  ['SP.POP.TOTL.FE.ZS','women','population',label('Женщины и девочки в составе населения','Aholi tarkibida ayollar va qizlar ulushi','Women and girls as a share of the population')],
  ['SP.POP.TOTL.MA.ZS','men','population',label('Мужчины и мальчики в составе населения','Aholi tarkibida erkaklar va oʻgʻil bolalar ulushi','Men and boys as a share of the population')],
  ['SH.STA.BASS.ZS','sanitation','health',label('Население с доступом как минимум к базовым санитарным услугам','Kamida asosiy sanitariya xizmatlaridan foydalanuvchi aholi ulushi','Access to at least basic sanitation services')],
  ['SH.IMM.MEAS','measles','health',label('Дети 12–23 месяцев с прививкой от кори','Qizamiqqa qarshi emlangan 12–23 oylik bolalar ulushi','Measles vaccination coverage among children aged 12–23 months')],
  ['SH.IMM.IDPT','dpt','health',label('Дети 12–23 месяцев с тремя дозами АКДС','Uch doza AKDS olgan 12–23 oylik bolalar ulushi','Three-dose DPT vaccination coverage among children aged 12–23 months')],
  ['SH.XPD.OOPC.CH.ZS','out-of-pocket','health',label('Доля прямых платежей населения в текущих расходах на здравоохранение','Joriy sogʻliqni saqlash xarajatlarida aholining bevosita toʻlovlari ulushi','Out-of-pocket payments as a share of current health expenditure')],
  ['SH.DYN.NMRT','neonatal-mortality','health',label('Смертность в первые 28 дней жизни','Hayotning dastlabki 28 kunidagi oʻlim','Neonatal mortality in the first 28 days'),label('на 1 000 рождённых живыми','1 000 tirik tugʻilgan bolaga','per 1,000 live births')],
  ['EG.FEC.RNEW.ZS','renewable-energy','environment',label('Возобновляемые источники в конечном потреблении энергии','Yakuniy energiya isteʼmolida qayta tiklanuvchi manbalar ulushi','Renewables as a share of final energy consumption')],
  ['EG.ELC.RNEW.ZS','renewable-power','environment',label('Доля электроэнергии из возобновляемых источников','Elektr ishlab chiqarishda qayta tiklanuvchi manbalar ulushi','Share of electricity generated from renewable sources')],
  ['EG.CFT.ACCS.ZS','clean-cooking','environment',label('Доступ к чистому топливу и технологиям для приготовления пищи','Ovqat tayyorlash uchun toza yoqilgʻi va texnologiyalardan foydalanish imkoniyati','Access to clean cooking fuels and technologies')],
  ['AG.LND.FRST.ZS','forest','environment',label('Доля суши, покрытая лесами','Quruqlikning oʻrmon bilan qoplangan ulushi','Forest as a share of land area')],
  ['AG.LND.ARBL.ZS','arable','environment',label('Доля пашни в площади суши','Quruqlik maydonida haydaladigan yerlar ulushi','Arable land as a share of land area')],
  ['IT.CEL.SETS.P2','mobile','digital',label('Мобильная связь на 100 жителей','100 kishiga mobil aloqa ulanishlari','Mobile cellular subscriptions per 100 people'),subscriptions],
  ['IT.NET.BBND.P2','broadband','digital',label('Фиксированный широкополосный интернет на 100 жителей','100 kishiga statsionar keng polosali internet ulanishlari','Fixed broadband subscriptions per 100 people'),subscriptions],
  ['IT.NET.SECR.P6','secure-servers','digital',label('Защищённые интернет-серверы','Himoyalangan internet serverlari','Secure internet servers'),label('на 1 млн жителей','1 mln kishiga','per million people')],
  ['SE.XPD.TOTL.GD.ZS','education-spending','education',label('Государственные расходы на образование в процентах к ВВП','Davlatning taʼlim xarajatlari, YaIMga nisbatan','Government expenditure on education as a share of GDP')],
  ['SE.PRM.ENRR','primary-enrolment','education',label('Валовой охват начальным образованием','Boshlangʻich taʼlim bilan yalpi qamrov','Gross primary school enrolment ratio')],
  ['SL.TLF.CACT.FE.ZS','participation-women','labor',label('Участие женщин от 15 лет в рабочей силе, оценка МОТ','15 yosh va undan katta ayollarning ishchi kuchida ishtiroki, XMT bahosi','Labour force participation among women aged 15+ (ILO estimate)')],
  ['SL.TLF.CACT.MA.ZS','participation-men','labor',label('Участие мужчин от 15 лет в рабочей силе, оценка МОТ','15 yosh va undan katta erkaklarning ishchi kuchida ishtiroki, XMT bahosi','Labour force participation among men aged 15+ (ILO estimate)')],
  ['SL.TLF.TOTL.FE.ZS','workforce-women','labor',label('Доля женщин в рабочей силе','Ishchi kuchida ayollar ulushi','Women as a share of the labour force')],
  ['SL.AGR.EMPL.ZS','jobs-agriculture','labor',label('Доля занятых в сельском хозяйстве, оценка МОТ','Qishloq xoʻjaligida bandlar ulushi, XMT bahosi','Employment in agriculture (ILO estimate)')],
  ['SL.SRV.EMPL.ZS','jobs-services','labor',label('Доля занятых в сфере услуг, оценка МОТ','Xizmatlar sohasida bandlar ulushi, XMT bahosi','Employment in services (ILO estimate)')],
  ['SL.IND.EMPL.ZS','jobs-industry','labor',label('Доля занятых в промышленности и строительстве, оценка МОТ','Sanoat va qurilishda bandlar ulushi, XMT bahosi','Employment in industry and construction (ILO estimate)')],
  ['SL.EMP.VULN.ZS','vulnerable-employment','labor',label('Доля уязвимой занятости, оценка МОТ','Zaif bandlik ulushi, XMT bahosi','Vulnerable employment (ILO estimate)')],
  ['SL.EMP.WORK.ZS','employees','labor',label('Доля наёмных работников среди занятых, оценка МОТ','Bandlar orasida yollanma xodimlar ulushi, XMT bahosi','Wage and salaried workers as a share of employment (ILO estimate)')],
  ['SL.EMP.SELF.ZS','self-employed','labor',label('Доля работающих на себя среди занятых, оценка МОТ','Mustaqil ishlovchilarning bandlikdagi ulushi, XMT bahosi','Self-employment as a share of employment (ILO estimate)')],
  ['SL.EMP.TOTL.SP.ZS','employed-share','labor',label('Доля занятых среди жителей от 15 лет, оценка МОТ','15 yosh va undan katta aholi orasida bandlar ulushi, XMT bahosi','Employment rate among people aged 15+ (ILO estimate)')],
  ['FX.OWN.TOTL.ZS','account','economy',label('Жители от 15 лет со счётом в финансовой организации или сервисе мобильных денег','Moliya tashkiloti yoki mobil pul xizmatida hisobi bor 15 yosh va undan katta aholi ulushi','People aged 15+ with a financial institution or mobile money account')],
  ['FB.ATM.TOTL.P5','atms','economy',label('Банкоматы','Bankomatlar','ATMs'),label('на 100 000 взрослых','100 000 katta yoshli aholiga','per 100,000 adults')],
  ['FB.CBK.BRCH.P5','bank-branches','economy',label('Отделения коммерческих банков','Tijorat banklari filiallari','Commercial bank branches'),label('на 100 000 взрослых','100 000 katta yoshli aholiga','per 100,000 adults')],
  ['FB.AST.NPER.ZS','bad-loans','economy',label('Доля проблемных кредитов в кредитном портфеле банков','Bank kreditlari portfelida muammoli kreditlar ulushi','Non-performing bank loans as a share of total gross loans')],
  ['FB.BNK.CAPA.ZS','bank-capital','economy',label('Отношение капитала банков к активам','Banklar kapitalining aktivlarga nisbati','Bank capital to assets ratio')],
  ['EG.USE.ELEC.KH.PC','electricity-use','environment',label('Потребление электроэнергии на человека','Aholi jon boshiga elektr energiyasi isteʼmoli','Electricity consumption per person'),label('кВт·ч','kVt·soat','kWh')],
  ['EG.ELC.LOSS.ZS','grid-loss','environment',label('Потери в электросетях в процентах от выработки','Elektr tarmoqlaridagi yoʻqotishlar, ishlab chiqarishga nisbatan','Power transmission and distribution losses as a share of output')],
  ['EG.ELC.NGAS.ZS','gas-power','environment',label('Доля электроэнергии из природного газа','Elektr ishlab chiqarishda tabiiy gaz ulushi','Share of electricity generated from natural gas')],
  ['EG.ELC.HYRO.ZS','hydro','environment',label('Доля электроэнергии гидроэлектростанций','Elektr ishlab chiqarishda GESlar ulushi','Share of electricity generated by hydropower')],
  ['AG.LND.IRIG.AG.ZS','irrigated','environment',label('Доля орошаемых земель среди сельскохозяйственных угодий','Qishloq xoʻjaligi yerlarida sugʻoriladigan yerlar ulushi','Irrigated land as a share of agricultural land')],
  ['SE.SEC.ENRR','secondary-enrolment','education',label('Валовой охват средним образованием','Oʻrta taʼlim bilan yalpi qamrov','Gross secondary school enrolment ratio')],
  ['SE.TER.ENRR','tertiary-enrolment','education',label('Валовой охват третичным образованием','Oliy taʼlim bilan yalpi qamrov','Gross tertiary education enrolment ratio')],
  ['SE.PRM.TCHR','primary-teachers','education',label('Учителя начальной школы','Boshlangʻich sinf oʻqituvchilari','Primary school teachers'),label('человек','kishi','people')],
  ['SE.SEC.TCHR','secondary-teachers','education',label('Учителя средней школы','Oʻrta maktab oʻqituvchilari','Secondary school teachers'),label('человек','kishi','people')],
  ['IT.MLT.MAIN.P2','landlines','digital',label('Стационарные телефоны на 100 жителей','100 kishiga statsionar telefon ulanishlari','Fixed telephone subscriptions per 100 people'),subscriptions],
  ['SP.DYN.LE00.FE.IN','life-women','health',label('Ожидаемая продолжительность жизни девочек при рождении','Qizlarning tugʻilishdagi kutilayotgan umr davomiyligi','Female life expectancy at birth'),label('лет','yil','years')],
  ['SP.DYN.LE00.MA.IN','life-men','health',label('Ожидаемая продолжительность жизни мальчиков при рождении','Oʻgʻil bolalarning tugʻilishdagi kutilayotgan umr davomiyligi','Male life expectancy at birth'),label('лет','yil','years')],
  ['SH.H2O.SMDW.ZS','safe-water','health',label('Доля населения с безопасным питьевым водоснабжением','Xavfsiz boshqariladigan ichimlik suvi xizmatlaridan foydalanuvchilar ulushi','Access to safely managed drinking water services')],
  ['SH.STA.SMSS.ZS','safe-sanitation','health',label('Доля населения с безопасно организованными санитарными услугами','Xavfsiz boshqariladigan sanitariya xizmatlaridan foydalanuvchilar ulushi','Access to safely managed sanitation services')],
  ['SH.STA.DIAB.ZS','diabetes','health',label('Распространённость диабета среди жителей 20–79 лет','20–79 yoshdagi aholida diabetning tarqalishi','Diabetes prevalence among people aged 20–79')],
].map(([code, id, category, title, unit = pct]) => ({code, id:'wdi-' + id, category, title, unit}));

// Annual World Development Indicators. SIAT supplies the overlapping national series.
export const indicators = [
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
  ...extra,
];

function wdiEntry({ code, ...indicator }, series, source_updated_at) {
  return {
    ...indicator, series, source_updated_at,
    source: {
      id: 'wdi', name: sourceName,
      url: `https://data.worldbank.org/indicator/${code}?locations=UZ`,
    },
  };
}

async function loadBatch(batch, batchIndex, archive) {
  const codes = batch.map(({ code }) => code).join(';');
  const url = new URL(`https://api.worldbank.org/v2/en/country/UZB/indicator/${codes}`);
  url.search = new URLSearchParams({ source: '2', format: 'json', per_page: '500' });
  const byCode = new Map(batch.map(({ code }) => [code, new Map()]));
  let page = 1;
  let pageCount, release;

  do {
    url.searchParams.set('page', String(page));
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`WDI page ${page} for ${codes}: HTTP ${response.status}`);

    const raw = await response.text();
    const [metadata, rows] = JSON.parse(raw);
    archive?.(`wdi-${batchIndex + 1}-${page}.json`, raw);
    if (!isPeriod(metadata?.lastupdated, 10) || (release && metadata.lastupdated !== release)) {
      throw new Error('Missing or inconsistent WDI release date for ' + codes);
    }
    release = metadata.lastupdated;
    pageCount = Number(metadata.pages);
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

    const series = [...values.keys()].sort().map(period => ({ period, value: values.get(period) }));
    return wdiEntry({code, ...indicator}, series, release);
  });
}

// Keep failed batches at their last verified date without freezing unrelated indicators.
export const batchSize = 5;

export async function loadWdiCatalog({ archive, previous = [], strict = false } = {}) {
  const saved = new Map(previous.map(entry => [entry.id, entry]));
  const batches = [];
  for (let start = 0; start < indicators.length; start += batchSize) {
    batches.push(indicators.slice(start, start + batchSize));
  }
  const results = [];
  let next = 0;
  async function worker() {
    while (next < batches.length) {
      const index = next++;
      const batch = batches[index];
      const files = new Map();
      try {
        const fresh = await loadBatch(batch, index, (key, raw) => files.set(key, raw));
        for (const entry of fresh) {
          const old = saved.get(entry.id);
          if (old?.source_updated_at && entry.source_updated_at < old.source_updated_at) {
            throw new Error('Older WDI release for ' + entry.id);
          }
          if (!hasAllPeriods(old?.series ?? [], entry.series)) {
            throw new Error('Incomplete history for ' + entry.id);
          }
        }
        results[index] = fresh;
        for (const [key, raw] of files) archive?.(key, raw);
      } catch (error) {
        if (strict || batch.some(entry => !saved.has(entry.id))) throw error;
        console.warn('WDI batch ' + (index+1) + ' kept at previous release. ' + error.message);
        results[index] = batch.map(entry => saved.get(entry.id));
      }
    }
  }
  await Promise.all(Array.from({length:3}, worker));
  return results.flat();
}
