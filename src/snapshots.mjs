// Add English metadata at build time. Daily feeds replace only observations and retrieval dates.
import { withCalculations } from './calculated.mjs';
import { explanations } from './explanations.mjs';
import catalogData from '../data/catalog.json' with { type: 'json' };
import regionData from '../data/regions.json' with { type: 'json' };

const names = {
  'cbu-aed':'UAE dirham', 'cbu-cny':'Chinese yuan', 'cbu-eur':'Euro', 'cbu-gbp':'British pound',
  'cbu-rub':'Russian ruble', 'cbu-try':'Turkish lira', 'cbu-usd':'US dollar',
  'average-wage':'Average monthly nominal wage', births:'Live births', deaths:'Deaths',
  employment:'Employed people', exports:'Exports of goods and services',
  'fixed-broadband-subscriptions':'Fixed broadband subscriptions',
  'freight-turnover-ytd':'Freight turnover across all modes of transport, year to date',
  'freight-volume':'Freight carried by all modes of transport', gdp:'GDP at current prices',
  'gdp-per-capita':'GDP per capita at current prices', 'higher-education-graduates':'Higher education graduates',
  'higher-education-students':'Higher education students', 'hospital-beds':'Hospital beds',
  'housing-area-per-capita':'Housing floor area per person', imports:'Imports of goods and services',
  'inbound-tourist-trips':'Trips to Uzbekistan by foreign tourists', inflation:'Consumer price inflation, year on year',
  'life-expectancy':'Life expectancy at birth', 'monthly-exports-ytd':'Exports of goods and services, year to date',
  'monthly-imports-ytd':'Imports of goods and services, year to date',
  'monthly-trade-turnover-ytd':'Total trade in goods and services, year to date',
  'new-water-supply-networks-ytd':'New water supply lines in service, year to date',
  'outbound-tourist-trips':'Trips abroad by tourists from Uzbekistan',
  'passenger-turnover-ytd':'Passenger turnover across all modes of transport, year to date',
  physicians:'Physicians', population:'Resident population at the start of the year',
  'poverty-rate':'Poverty rate at the national poverty line',
  'preschool-coverage':'Preschool enrolment among children aged 3–6',
  'quarterly-gdp-ytd':'GDP at current prices, year to date', 'quarterly-population':'Resident population at quarter-end',
  'real-gdp-growth':'Real GDP growth', 'real-income-per-capita':'Real total income per person',
  'rural-population':'Rural population at the start of the year', 'school-students':'Students in general education schools',
  'small-business-value-added':'Small businesses’ share of gross value added',
  'trade-balance':'Trade balance in goods and services', 'trade-turnover':'Total trade in goods and services',
  unemployment:'Unemployment rate', 'urban-population':'Urban population at the start of the year',
  'wdi-age-dependency':'Age dependency ratio', 'wdi-agriculture-share':'Agriculture, forestry and fishing as a share of GDP',
  'wdi-child-mortality':'Under-five mortality rate', 'wdi-current-account':'Current account balance as a share of GDP',
  'wdi-drinking-water':'Access to at least basic drinking water services',
  'wdi-electricity-access':'Access to electricity', 'wdi-fertility':'Total fertility rate',
  'wdi-gdp-deflator':'Annual change in the GDP deflator', 'wdi-gdp-per-capita-usd':'GDP per capita in US dollars',
  'wdi-health-expenditure':'Current health expenditure as a share of GDP',
  'wdi-industry-share':'Industry and construction as a share of GDP', 'wdi-internet-users':'Share of people using the internet',
  'wdi-labor-participation':'Labour force participation rate (ILO estimate)',
  'wdi-manufactures-exports':'Manufactures as a share of merchandise exports',
  'wdi-manufactures-imports':'Manufactures as a share of merchandise imports', 'wdi-net-migration':'Net migration (estimate)',
  'wdi-remittances-share':'Personal remittances received as a share of GDP', 'wdi-services-share':'Services as a share of GDP',
  'wdi-usd-average':'Annual average official US dollar exchange rate',
  'wdi-youth-unemployment':'Youth unemployment rate (ILO estimate)',
};
const sectors = {
  administration:'Administrative and support services', agriculture:'Agriculture, forestry and fishing',
  construction:'Construction', culture:'Arts, entertainment and recreation', education:'Education',
  energy:'Electricity, gas, steam and air conditioning', finance:'Finance and insurance',
  health:'Health and social work', hospitality:'Accommodation and food services', information:'Information and communication',
  manufacturing:'Manufacturing', mining:'Mining and quarrying', other:'Other services',
  professional:'Professional, scientific and technical activities', public:'Public administration, defence and compulsory social security',
  'real-estate':'Real estate', trade:'Trade and vehicle repairs', transport:'Transport and storage',
  water:'Water supply, sewerage and waste management',
};
const prices = {
  'alcohol-tobacco':'Alcohol and tobacco', clothing:'Clothing and footwear', communications:'Information and communication',
  education:'Education', finance:'Insurance and financial services', food:'Food', health:'Health care',
  hospitality:'Restaurants and hotels', household:'Furnishings, appliances and household maintenance',
  nonfood:'Non-food goods', other:'Personal care, social protection and other goods and services',
  recreation:'Recreation, sport and culture', services:'Services', transport:'Transport',
  utilities:'Housing, water, electricity, gas and other fuels',
};
for (const [id, name] of Object.entries(sectors)) names['wage-' + id] = name + ' · average monthly wage';
for (const [id, name] of Object.entries(prices)) names[id + '-inflation'] = name + ' · annual price change';

const units = {
  '%':'%', 'сумов':'UZS', 'чел.':'people', 'тыс. чел.':'thousand people', 'млн долларов США':'million US dollars',
  'тыс. абонентов':'thousand subscribers', 'млрд тонно-км':'billion tonne-km', 'млн тонн':'million tonnes',
  'млрд сумов':'billion UZS', 'тыс. сумов':'thousand UZS', 'на 10 тыс. жителей':'per 10,000 people',
  'м² на человека':'m² per person', 'лет':'years', 'км':'km', 'млрд пассажиро-км':'billion passenger-km',
  '% от населения 15–64 лет':'% of people aged 15–64', 'на 1 000 рождённых живыми':'per 1,000 live births',
  '% населения':'% of the population', 'детей на женщину':'children per woman',
  'долларов США в текущих ценах':'current US dollars', '% населения в возрасте 15 лет и старше':'% of people aged 15+',
  'человек':'people', 'сумов за 1 доллар США':'UZS per US dollar', '% рабочей силы в возрасте 15–24 лет':'% of the labour force aged 15–24',
};
const sources = { siat:'National Statistics Committee of Uzbekistan (SIAT)', wdi:'World Bank (WDI)', cbu:'Central Bank of Uzbekistan' };
const notes = {
  'fixed-broadband-subscriptions':'SIAT includes fixed broadband connections with speeds of at least 256 kbit/s.',
  'freight-turnover-ytd':'For each shipment, weight is multiplied by distance travelled. The total covers January through the end of the quarter.',
  'freight-volume':'The annual weight includes paid baggage and mail.',
  'higher-education-graduates':'SIAT reports the number of graduates at the start of the academic year.',
  'housing-area-per-capita':'Total housing floor area divided by the number of residents. SIAT revised figures from 2019 onwards using census results.',
  'inbound-tourist-trips':'Registered arrivals for tourism include holidays and visits to relatives.',
  'monthly-exports-ytd':'Total exports from January through the selected month. The total resets each January.',
  'monthly-imports-ytd':'Total imports from January through the selected month. The total resets each January.',
  'monthly-trade-turnover-ytd':'Exports plus imports from January through the selected month.',
  'new-water-supply-networks-ytd':'Preliminary length of lines that entered service from January through the end of the quarter.',
  'outbound-tourist-trips':'Departures for tourism recorded at the border.',
  'passenger-turnover-ytd':'Passenger numbers are multiplied by distance travelled and added up from January through the end of the quarter.',
  'preschool-coverage':'Measured at year-end. Before 2023, SIAT excluded private family preschools set up through public–private partnerships.',
  'quarterly-gdp-ytd':'Each figure covers output from January through the end of the quarter. September includes all nine months.',
  'quarterly-population':'Estimates refer to the first day after the quarter ends. For example, Q4 2025 shows the population on 1 January 2026.',
  'small-business-value-added':'Includes sole proprietors and household activity. Figures from 2017 onwards reflect revisions following the population and agricultural census.',
  'trade-turnover':'The value of exports plus imports. Rounding may cause small differences from the sum of the published components.',
};
function note(id) {
  if (id.startsWith('cbu-')) return 'Rates in effect on the 15th of each month and quotes recorded during daily updates. Dates show when rates took effect.';
  if (id.endsWith('inflation')) return 'Prices are compared with the same month a year earlier. An index of 105 means prices rose by 5%.';
  if (id.startsWith('wage-')) return 'Average monthly earnings before tax and mandatory deductions, without adjusting for price changes.';
  return notes[id];
}
const descriptions = {
  ...notes,
  population:'Residents at the start of the year. SIAT recalculated the 2010–2026 series using the 2026 census.',
  'urban-population':'Residents of urban areas at the start of the year.',
  'rural-population':'Residents of rural areas at the start of the year. Tashkent city is separate from Tashkent region.',
  births:'Children born alive during the year.', deaths:'Deaths recorded during the year.',
  'life-expectancy':'Years a newborn would be expected to live if the selected year’s age-specific mortality rates stayed the same.',
  'gdp-per-capita':'Gross regional product at current prices divided by the region’s average population for the year.',
  'average-wage':'Average monthly earnings before deductions, without adjusting for price changes.',
  'real-income-per-capita':'Annual income per person adjusted for changes in consumer prices.',
  employment:'People employed in the regional economy.', unemployment:'Unemployed people as a share of the regional labour force.',
  'poverty-rate':'Share of residents below the national poverty line based on minimum consumer spending.',
  'school-students':'Students attending general education schools in the region.',
  'higher-education-students':'Students in regional higher education institutions. SIAT reports zero for Navoi in 1990 and 1991.',
  'higher-education-graduates':notes['higher-education-graduates'] + ' SIAT reports zero for Navoi in 1990 and 1991.',
  physicians:'Doctors per 10,000 residents.', 'hospital-beds':'Hospital beds per 10,000 residents.',
};
const extraNotes = {
  subscriptions: {
    ru:'Считаются подключения. У одного человека их может быть несколько, поэтому на 100 жителей иногда приходится больше 100 подключений.',
    uz:'Ulanishlar hisoblanadi. Bir kishida bir nechta ulanish boʻlishi mumkin, shuning uchun 100 kishiga 100 dan ortiq ulanish toʻgʻri kelishi mumkin.',
    en:'The measure counts subscriptions. People can have several, so the total may exceed 100 per 100 residents.',
  },
  enrolment: {
    ru:'Число учащихся всех возрастов делим на численность населения официального возраста обучения на этой ступени. Результат может превышать 100%.',
    uz:'Barcha yoshdagi oʻquvchilar soni ushbu bosqichda oʻqish uchun belgilangan rasmiy yoshdagi aholi soniga boʻlinadi. Natija 100 foizdan oshishi mumkin.',
    en:'All students at this level, regardless of age, are counted relative to the population of official school age for the level. The ratio can exceed 100%.',
  },
  water: {
    ru:'Улучшенный источник воды находится на территории домохозяйства. Вода доступна при необходимости и не содержит фекальных и приоритетных химических загрязнений.',
    uz:'Yaxshilangan suv manbai uy xoʻjaligi hududida joylashgan. Suv kerak paytda mavjud va najas hamda asosiy kimyoviy ifloslantiruvchilardan xoli.',
    en:'An improved water source is on the premises, available when needed and free from faecal and priority chemical contamination.',
  },
};
function localize(entry, regional = false) {
  const id = entry.id.replace(/^siat-/, '');
  const title = regional && id === 'gdp-per-capita' ? 'Gross regional product per person' : entry.title.en ?? names[id];
  const unit = id.startsWith('cbu-') ? 'UZS per ' + id.slice(4).toUpperCase() : entry.unit.en ?? units[entry.unit.ru];
  const explanation = id.endsWith('-enrolment') ? extraNotes.enrolment :
    id === 'wdi-safe-water' ? extraNotes.water :
    entry.unit.ru === 'подключений на 100 жителей' ? extraNotes.subscriptions :
    regional || entry.notes ? null : explanations[entry.id];
  const source = sources[regional ? 'siat' : entry.source.id];
  if (!title || !unit || !source || (entry.notes && !note(id)) || (regional && !descriptions[id])) {
    throw new Error('Missing English metadata for ' + entry.id);
  }
  return {
    ...entry, title:{...entry.title, en:title}, unit:{...entry.unit, en:unit},
    source:{...entry.source, name:{...entry.source.name, en:source}},
    ...(entry.notes && {notes:{...entry.notes, en:note(id)}}),
    ...(explanation && {notes:explanation}),
    ...(regional && {description:{...entry.description, en:descriptions[id]}}),
  };
}
const territories = { karakalpakstan:'Republic of Karakalpakstan', 'tashkent-region':'Tashkent region', 'tashkent-city':'Tashkent city' };
export const catalog = {...catalogData, entries:withCalculations(catalogData.entries.map(entry => localize(entry)))};
export const regional = {
  ...regionData, indicators:regionData.indicators.map(entry => localize(entry, true)),
  regions:regionData.regions.map(({id,name}) => ({id, name:{...name, ru:name.ru[0].toUpperCase() + name.ru.slice(1), en:territories[id] ?? id[0].toUpperCase() + id.slice(1)}})),
};
