const people = { uz: 'kishi', ru: 'чел.' }
const thousandPeople = { uz: 'ming kishi', ru: 'тыс. чел.' }
const thousandSoums = { uz: 'ming soʻm', ru: 'тыс. сумов' }
const millionDollars = { uz: 'mln AQSH dollari', ru: 'млн долларов США' }
const percent = { uz: '%', ru: '%' }

const sectorWages = [
  ['A', 'agriculture', 'Qishloq, oʻrmon va baliq xoʻjaligi', 'Сельское, лесное и рыбное хозяйство'],
  ['B', 'mining', 'Togʻ-kon sanoati va ochiq konlar', 'Добыча полезных ископаемых и разработка карьеров'],
  ['C', 'manufacturing', 'Ishlab chiqarish sanoati', 'Обрабатывающая промышленность'],
  ['D', 'energy', 'Elektr, gaz, bugʻ taʼminoti va konditsiyalash', 'Электроснабжение, газ, пар и кондиционирование воздуха'],
  ['E', 'water', 'Suv taʼminoti, kanalizatsiya va chiqindilar', 'Водоснабжение, канализация и утилизация отходов'],
  ['F', 'construction', 'Qurilish', 'Строительство'],
  ['G', 'trade', 'Savdo, avtomobil va mototsikllarni taʼmirlash', 'Торговля, ремонт автомобилей и мотоциклов'],
  ['H', 'transport', 'Tashish va saqlash', 'Перевозка и хранение'],
  ['I', 'hospitality', 'Yashash va ovqatlanish xizmatlari', 'Гостиницы и общественное питание'],
  ['J', 'information', 'Axborot va aloqa', 'Информация и связь'],
  ['K', 'finance', 'Moliya va sugʻurta', 'Финансы и страхование'],
  ['L', 'real-estate', 'Koʻchmas mulk bilan operatsiyalar', 'Операции с недвижимостью'],
  ['M', 'professional', 'Kasbiy, ilmiy va texnik faoliyat', 'Профессиональная, научная и техническая деятельность'],
  ['N', 'administration', 'Boshqaruv va yordamchi xizmatlar', 'Административные и вспомогательные услуги'],
  ['O', 'public', 'Davlat boshqaruvi, mudofaa va majburiy ijtimoiy taʼminot', 'Госуправление, оборона и обязательное социальное обеспечение'],
  ['P', 'education', 'Taʼlim', 'Образование'],
  ['Q', 'health', 'Sogʻliqni saqlash va ijtimoiy xizmatlar', 'Здравоохранение и социальные услуги'],
  ['R', 'culture', 'Sanʼat, koʻngilochar xizmatlar va dam olish', 'Искусство, развлечения и отдых'],
  ['S', 'other', 'Boshqa xizmatlar', 'Прочие услуги'],
].map(([rowCode, sector, uz, ru]) => ({
  dataset: 464, rowCode, id: `wage-${sector}`, category: 'wages', unit: { uz: 'soʻm', ru: 'сумов' },
  title: { uz: `${uz} · oʻrtacha oylik ish haqi`, ru: `${ru} · средняя зарплата за месяц` },
  notes: {
    uz: 'Oʻrtacha oylik nominal hisoblangan ish haqiga soliqlar va boshqa majburiy toʻlovlar kiradi. Narxlar oʻzgarishiga tuzatish kiritilmagan.',
    ru: 'Среднемесячная начисленная зарплата до удержания налогов и других обязательных платежей. Поправка на изменение цен не применяется.',
  },
}))

const priceGroups = [
  ['1.03', 'nonfood', 'Nooziq-ovqat mahsulotlari', 'Непродовольственные товары'],
  ['1.04', 'services', 'Xizmatlar', 'Услуги'],
  ['02', 'alcohol-tobacco', 'Spirtli ichimliklar va tamaki mahsulotlari', 'Алкогольные напитки и табачные изделия'],
  ['03', 'clothing', 'Kiyim va poyafzal', 'Одежда и обувь'],
  ['04', 'utilities', 'Turar joy xizmatlari, suv, elektr, gaz va boshqa yoqilgʻi', 'Жилищные услуги, вода, электроэнергия, газ и другое топливо'],
  ['05', 'household', 'Uy-roʻzgʻor buyumlari, maishiy texnika va uyga xizmat koʻrsatish', 'Товары для дома, бытовая техника и текущее обслуживание жилья'],
  ['06', 'health', 'Sogʻliqni saqlash', 'Здравоохранение'],
  ['07', 'transport', 'Transport', 'Транспорт'],
  ['08', 'communications', 'Axborot va aloqa', 'Информация и связь'],
  ['09', 'recreation', 'Dam olish, sport va madaniyat', 'Отдых, спорт и культура'],
  ['10', 'education', 'Taʼlim xizmatlari', 'Услуги образования'],
  ['11', 'hospitality', 'Restoranlar va mehmonxonalar xizmatlari', 'Рестораны и гостиницы'],
  ['12', 'finance', 'Sugʻurta va moliyaviy xizmatlar', 'Страхование и финансовые услуги'],
  ['13', 'other', 'Maishiy tovar va xizmatlar, ijtimoiy himoya va boshqa tovar va xizmatlar', 'Бытовые товары и услуги, социальная защита и прочие товары и услуги'],
].map(([rowCode, group, uz, ru]) => ({
  dataset: 4689, rowCode, id: `${group}-inflation`, category: 'prices', unit: percent,
  monthly: true, indexToChange: true,
  title: { uz: `${uz} · narxlarning yillik oʻzgarishi`, ru: `${ru} · изменение цен год к году` },
  notes: {
    uz: 'Narxlar oʻtgan yilning shu oyiga nisbatan taqqoslanadi. Masalan, 105 indeks narxlarning 5 foizga oshganini bildiradi.',
    ru: 'Цены сравниваются с тем же месяцем прошлого года. Например, индекс 105 соответствует росту цен на 5%.',
  },
}))

export const definitions = [
  ...sectorWages,
  ...priceGroups,
  {
    dataset: 246, id: 'population', category: 'population', unit: thousandPeople,
    title: { uz: 'Yil boshidagi doimiy aholi', ru: 'Постоянное население на начало года' },
  },
  {
    dataset: 3404, id: 'quarterly-population', category: 'population', unit: thousandPeople,
    frequency: 'quarterly',
    title: { uz: 'Chorak yakunidagi doimiy aholi', ru: 'Постоянное население на конец квартала' },
    notes: {
      uz: 'Chorakning oxirgi oyi keyingi chorakning birinchi kunidagi aholi bahosini bildiradi. Masalan, sentabr uchun sana — 1-oktabr.',
      ru: 'Последний месяц квартала обозначает оценку на первый день следующего квартала. Например, для сентября это 1 октября.',
    },
  },
  {
    dataset: 248, id: 'urban-population', category: 'population', unit: thousandPeople,
    title: { uz: 'Yil boshidagi shahar aholisi', ru: 'Городское население на начало года' },
  },
  {
    dataset: 247, id: 'rural-population', category: 'population', unit: thousandPeople,
    title: { uz: 'Yil boshidagi qishloq aholisi', ru: 'Сельское население на начало года' },
  },
  {
    dataset: 223, id: 'births', category: 'population', unit: people,
    title: { uz: 'Tirik tugʻilganlar soni', ru: 'Число живорождений' },
  },
  {
    dataset: 226, id: 'deaths', category: 'population', unit: people,
    title: { uz: 'Vafot etganlar soni', ru: 'Число умерших' },
  },
  {
    dataset: 295, id: 'life-expectancy', category: 'population', unit: { uz: 'yil', ru: 'лет' },
    title: { uz: 'Tugʻilishda kutilayotgan umr davomiyligi', ru: 'Ожидаемая продолжительность жизни при рождении' },
  },
  {
    dataset: 1920, id: 'gdp', category: 'economy', unit: { uz: 'mlrd soʻm', ru: 'млрд сумов' },
    title: { uz: 'Joriy narxlardagi YaIM', ru: 'ВВП в текущих ценах' },
  },
  {
    dataset: 3695, id: 'quarterly-gdp-ytd', category: 'economy', unit: { uz: 'mlrd soʻm', ru: 'млрд сумов' },
    frequency: 'quarterly', cumulative: true,
    title: { uz: 'Yil boshidan joriy narxlardagi YaIM', ru: 'ВВП в текущих ценах с начала года' },
    notes: {
      uz: 'Har bir qiymat 1-yanvardan chorak oxirigacha ishlab chiqarilgan yakuniy tovar va xizmatlarni qamrab oladi. Masalan, sentabrdagi qiymat yanvar–sentabr davriga tegishli.',
      ru: 'Каждое значение охватывает выпуск с 1 января до конца квартала. Например, значение за сентябрь охватывает январь–сентябрь.',
    },
  },
  {
    dataset: 1921, id: 'real-gdp-growth', category: 'economy', unit: percent, indexToChange: true,
    title: { uz: 'YaIMning real oʻsishi', ru: 'Реальный рост ВВП' },
  },
  {
    dataset: 660, id: 'gdp-per-capita', category: 'economy', unit: thousandSoums,
    title: { uz: 'Joriy narxlardagi jon boshiga YaIM', ru: 'ВВП на душу населения в текущих ценах' },
  },
  {
    dataset: 1840, id: 'small-business-value-added', category: 'economy', unit: percent,
    title: { uz: 'Yalpi qoʻshilgan qiymatda kichik biznes ulushi', ru: 'Доля малого бизнеса в валовой добавленной стоимости' },
    notes: {
      uz: 'Hisobga yakka tartibdagi tadbirkorlar va uy xoʻjaliklari faoliyati ham kiradi. 2017-yildan boshlab maʼlumotlar aholi va qishloq xoʻjaligini roʻyxatga olish natijalari asosida qayta koʻrib chiqilgan.',
      ru: 'В расчёт входят индивидуальные предприниматели и деятельность домашних хозяйств. Данные с 2017 года пересмотрены по итогам переписи населения и сельского хозяйства.',
    },
  },
  {
    dataset: 1038, id: 'inbound-tourist-trips', category: 'economy', unit: thousandPeople,
    title: { uz: 'Xorijiy fuqarolarning Oʻzbekistonga turistik safarlari', ru: 'Туристические поездки иностранных граждан в Узбекистан' },
    notes: {
      uz: 'Chegaradan oʻtishda rasmiy qayd etilgan turistik safarlar, shu jumladan dam olish va qarindoshlarni ziyorat qilish hisobga olinadi.',
      ru: 'Учитываются официально зарегистрированные въезды с туристическими целями, включая поездки на отдых и к родственникам.',
    },
  },
  {
    dataset: 3278, id: 'passenger-turnover-ytd', category: 'economy',
    unit: { uz: 'mlrd yoʻlovchi-km', ru: 'млрд пассажиро-км' },
    frequency: 'quarterly', cumulative: true,
    title: { uz: 'Yil boshidan transportning jami yoʻlovchi aylanmasi', ru: 'Пассажирооборот всех видов транспорта с начала года' },
    notes: {
      uz: 'Koʻrsatkich tashilgan yoʻlovchilar soni va ular bosib oʻtgan masofani hisobga oladi. Qiymatlar 1-yanvardan chorak oxirigacha jamlanadi.',
      ru: 'Показатель учитывает число перевезённых пассажиров и пройденное ими расстояние. Значения суммируются с 1 января по конец квартала.',
    },
  },
  {
    dataset: 4689, rowCode: '1', id: 'inflation', category: 'prices', unit: percent,
    monthly: true, indexToChange: true,
    title: { uz: 'Inflyatsiya: isteʼmol narxlarining yillik oʻzgarishi', ru: 'Инфляция: рост потребительских цен год к году' },
  },
  {
    dataset: 4689, rowCode: '1.02', id: 'food-inflation', category: 'prices', unit: percent,
    monthly: true, indexToChange: true,
    title: { uz: 'Oziq-ovqat narxlarining yillik oʻzgarishi', ru: 'Изменение цен на продукты год к году' },
  },
  {
    dataset: 1875, id: 'unemployment', category: 'labor', unit: percent,
    title: { uz: 'Ishsizlik darajasi', ru: 'Уровень безработицы' },
  },
  {
    dataset: 567, id: 'employment', category: 'labor', unit: thousandPeople,
    title: { uz: 'Band aholi soni', ru: 'Численность занятого населения' },
  },
  {
    dataset: 500, id: 'average-wage', category: 'labor', unit: { uz: 'soʻm', ru: 'сумов' },
    title: { uz: 'Oʻrtacha oylik nominal ish haqi', ru: 'Средняя месячная номинальная зарплата' },
  },
  {
    dataset: 403, id: 'real-income-per-capita', category: 'labor', unit: thousandSoums,
    title: { uz: 'Aholi jon boshiga real jami daromad', ru: 'Реальный совокупный доход на душу населения' },
  },
  {
    dataset: 1142, id: 'exports', category: 'trade', unit: millionDollars,
    title: { uz: 'Tovar va xizmatlar eksporti', ru: 'Экспорт товаров и услуг' },
  },
  {
    dataset: 1149, id: 'imports', category: 'trade', unit: millionDollars,
    title: { uz: 'Tovar va xizmatlar importi', ru: 'Импорт товаров и услуг' },
  },
  {
    dataset: 2407, id: 'monthly-exports-ytd', category: 'trade', unit: millionDollars,
    frequency: 'monthly', cumulative: true,
    title: { uz: 'Yil boshidan tovar va xizmatlar eksporti', ru: 'Экспорт товаров и услуг с начала года' },
    notes: {
      uz: 'Qiymat yil boshidan koʻrsatilgan oy oxirigacha boʻlgan jami eksportni bildiradi. Hisob har yanvarda yangidan boshlanadi.',
      ru: 'Значение показывает суммарный экспорт с начала года по конец указанного месяца. Каждый январь отсчёт начинается заново.',
    },
  },
  {
    dataset: 2414, id: 'monthly-imports-ytd', category: 'trade', unit: millionDollars,
    frequency: 'monthly', cumulative: true,
    title: { uz: 'Yil boshidan tovar va xizmatlar importi', ru: 'Импорт товаров и услуг с начала года' },
    notes: {
      uz: 'Qiymat yil boshidan koʻrsatilgan oy oxirigacha boʻlgan jami importni bildiradi. Hisob har yanvarda yangidan boshlanadi.',
      ru: 'Значение показывает суммарный импорт с начала года по конец указанного месяца. Каждый январь отсчёт начинается заново.',
    },
  },
  {
    dataset: 1186, id: 'trade-balance', category: 'trade', unit: millionDollars,
    title: { uz: 'Tovar va xizmatlar savdosi saldosi', ru: 'Сальдо торговли товарами и услугами' },
  },
  {
    dataset: 3495, id: 'poverty-rate', category: 'social', unit: percent,
    title: { uz: 'Milliy mezon boʻyicha kambagʻallik darajasi', ru: 'Уровень бедности по национальной черте' },
  },
  {
    dataset: 1440, id: 'school-students', category: 'social', unit: people,
    title: { uz: 'Umumtaʼlim tashkilotlari oʻquvchilari', ru: 'Число учащихся общеобразовательных организаций' },
  },
  {
    dataset: 767, id: 'preschool-coverage', category: 'social', unit: percent,
    title: { uz: '3–6 yoshli bolalarning maktabgacha taʼlim bilan qamrovi', ru: 'Охват дошкольным образованием детей 3–6 лет' },
    notes: {
      uz: 'Yil oxiridagi holat. SIAT maʼlumotiga koʻra, 2023-yilgacha davlat-xususiy sheriklik doirasida tashkil etilgan oilaviy nodavlat bogʻchalar hisobga olinmagan.',
      ru: 'По состоянию на конец года. По данным SIAT, до 2023 года в статистику не входили семейные негосударственные детские сады, созданные в рамках государственно-частного партнёрства.',
    },
  },
  {
    dataset: 1357, id: 'higher-education-students', category: 'social', unit: people,
    title: { uz: 'Oliy taʼlim tashkilotlari talabalari', ru: 'Число студентов вузов' },
  },
  {
    dataset: 3193, id: 'physicians', category: 'social',
    unit: { uz: '10 ming kishiga', ru: 'на 10 тыс. жителей' },
    title: { uz: 'Shifokorlar soni', ru: 'Число врачей' },
  },
  {
    dataset: 3194, id: 'hospital-beds', category: 'social',
    unit: { uz: '10 ming kishiga', ru: 'на 10 тыс. жителей' },
    title: { uz: 'Shifoxona oʻrinlari', ru: 'Число больничных коек' },
  },
  {
    dataset: 3198, id: 'housing-area-per-capita', category: 'social',
    unit: { uz: 'm²/kishi', ru: 'м² на человека' },
    title: { uz: 'Aholi jon boshiga uy-joy maydoni', ru: 'Площадь жилищного фонда на одного жителя' },
    notes: {
      uz: 'Uy-joy fondining umumiy maydoni bir kishiga hisoblangan. SIAT 2019-yildan boshlab maʼlumotlarni aholini roʻyxatga olish natijalari asosida qayta koʻrib chiqqan.',
      ru: 'Общая площадь жилищного фонда в расчёте на одного жителя. SIAT пересмотрел данные с 2019 года по итогам переписи населения.',
    },
  },
  {
    dataset: 2006, id: 'new-water-supply-networks-ytd', category: 'social', unit: { uz: 'km', ru: 'км' },
    frequency: 'quarterly', cumulative: true,
    title: { uz: 'Yil boshidan foydalanishga topshirilgan suv taʼminoti tarmoqlari', ru: 'Протяжённость водопроводных сетей, введённых с начала года' },
    notes: {
      uz: 'Dastlabki maʼlumotlar. 1-yanvardan chorak oxirigacha foydalanishga topshirilgan tarmoqlar uzunligi hisoblanadi.',
      ru: 'Предварительные данные. Учитывается длина сетей, введённых в эксплуатацию с 1 января по конец квартала.',
    },
  },
  {
    dataset: 3178, id: 'fixed-broadband-subscriptions', category: 'social',
    unit: { uz: 'ming abonent', ru: 'тыс. абонентов' },
    title: { uz: 'Statsionar keng polosali internet abonentlari', ru: 'Абоненты фиксированного широкополосного интернета' },
    notes: {
      uz: 'SIAT kamida 256 kbit/s tezlikdagi statsionar keng polosali ulanishlarni hisobga oladi.',
      ru: 'SIAT учитывает фиксированные широкополосные подключения со скоростью от 256 кбит/с.',
    },
  },
  {
    dataset: 694, id: 'higher-education-graduates', category: 'social', unit: people,
    title: { uz: 'Oliy taʼlim tashkilotlari bitiruvchilari', ru: 'Число выпускников вузов' },
    notes: {
      uz: 'SIAT bitiruvchilar sonini oʻquv yili boshidagi holat boʻyicha eʼlon qiladi.',
      ru: 'SIAT публикует число выпускников по состоянию на начало учебного года.',
    },
  },
  {
    dataset: 2358, id: 'trade-turnover', category: 'trade', unit: millionDollars,
    title: { uz: 'Tovar va xizmatlar tashqi savdo aylanmasi', ru: 'Внешнеторговый оборот товаров и услуг' },
    notes: {
      uz: 'Eksport va import qiymatlari yigʻindisi. SIAT yaxlitlagan raqamlarda kichik tafovutlar boʻlishi mumkin.',
      ru: 'Сумма стоимости экспорта и импорта. Из-за округления она может немного отличаться от суммы опубликованных компонентов.',
    },
  },
  {
    dataset: 1145, id: 'monthly-trade-turnover-ytd', category: 'trade', unit: millionDollars,
    frequency: 'monthly', cumulative: true,
    title: { uz: 'Yil boshidan tovar va xizmatlar tashqi savdo aylanmasi', ru: 'Внешнеторговый оборот товаров и услуг с начала года' },
    notes: {
      uz: '1-yanvardan koʻrsatilgan oy oxirigacha boʻlgan eksport va import qiymatlari yigʻindisi.',
      ru: 'Сумма экспорта и импорта с 1 января по конец указанного месяца.',
    },
  },
  {
    dataset: 974, id: 'outbound-tourist-trips', category: 'economy', unit: thousandPeople,
    title: { uz: 'Oʻzbekiston fuqarolarining chet elga turistik safarlari', ru: 'Туристические поездки граждан Узбекистана за рубеж' },
    notes: {
      uz: 'Chegaradan oʻtishda rasman qayd etilgan turistik maqsaddagi chiqishlar hisobga olinadi.',
      ru: 'Учитываются выезды с туристическими целями, официально зарегистрированные при пересечении границы.',
    },
  },
  {
    dataset: 517, id: 'freight-volume', category: 'economy', unit: { uz: 'mln tonna', ru: 'млн тонн' },
    title: { uz: 'Barcha transport turlarida tashilgan yuklar', ru: 'Объём грузов, перевезённых всеми видами транспорта' },
    notes: {
      uz: 'Yil davomida tashilgan yuklar ogʻirligiga pullik bagaj va pochta ham kiradi.',
      ru: 'В общий вес грузов, перевезённых за год, включены платный багаж и почта.',
    },
  },
  {
    dataset: 3267, id: 'freight-turnover-ytd', category: 'economy', unit: { uz: 'mlrd tonna-km', ru: 'млрд тонно-км' },
    frequency: 'quarterly', cumulative: true,
    title: { uz: 'Yil boshidan transportning jami yuk aylanmasi', ru: 'Грузооборот всех видов транспорта с начала года' },
    notes: {
      uz: 'Har bir yukning ogʻirligi bosib oʻtilgan masofaga koʻpaytiriladi. Natijalar 1-yanvardan chorak oxirigacha jamlanadi.',
      ru: 'Вес каждой партии груза умножают на пройденное расстояние. Результаты суммируют с 1 января по конец квартала.',
    },
  },
]
