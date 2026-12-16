// Keep the source event label untouched in the archive and in the export.
const disciplines = {
  'Aerials': ['Лыжная акробатика', 'Changʻi akrobatikasi'],
  'Parallel Bars': ['Параллельные брусья', 'Parallel qoʻshpoya'],
  'Individual': ['Индивидуальные прыжки', 'Yakkalik bahslari'],
  'Javelin': ['Метание копья', 'Nayza uloqtirish'],
  'Discus': ['Метание диска', 'Disk uloqtirish'],
  'Discus Throw': ['Метание диска', 'Disk uloqtirish'],
  'Shot Put': ['Толкание ядра', 'Yadro uloqtirish'],
  'Long Jump': ['Прыжки в длину', 'Uzunlikka sakrash'],
  'High Jump': ['Прыжки в высоту', 'Balandlikka sakrash'],
  '4x100 m': ['Эстафета 4 × 100 м', '4 × 100 m estafeta'],
  '50 m Freestyle': ['50 м вольным стилем', '50 m erkin usulda suzish'],
  '400 m Freestyle': ['400 м вольным стилем', '400 m erkin usulda suzish'],
  '100 m Breaststroke': ['100 м брассом', '100 m brass usulida suzish'],
  '100 m Butterfly': ['100 м баттерфляем', '100 m batterflyay usulida suzish'],
  '200 m Individual Medley': ['200 м комплексным плаванием', '200 m kompleks suzish'],
  'P1 - 10 m Air Pistol': ['P1, 10 м', 'P1, 10 m'],
  'P4 - 50m Pistol': ['P4, 50 м', 'P4, 50 m'],
};

export function eventName(event, lang) {
  if (lang === 'en') return event;
  const ru = lang === 'ru';
  const group = /Women/.test(event) ? (ru ? 'женщины' : 'ayollar')
    : /Mixed/.test(event) ? (ru ? 'смешанная категория' : 'aralash')
    : (ru ? 'мужчины' : 'erkaklar');
  const code = event.match(/ (?:[SFJT]|SB|SM|SH|K)\d+(?:-\d+)?$/)?.[0] ?? '';
  const label = event.replace(/, (Men|Women)$|(?:Men's|Women's|Mixed) /, '');
  const discipline = code ? label.slice(0, -code.length) : label;
  const weight = discipline.match(/(≤|>|\+|-|Up to )?(\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?)\s*(?:kilograms|kg)\)?$/);
  let text = disciplines[discipline]?.[ru ? 0 : 1];
  if (weight) {
    const over = weight[1] === '>' || weight[1] === '+';
    const limit = weight[2].replace(/\.00$/, '').replace('.', ',').replace('-', '–');
    const range = limit.includes('–');
    text = ru
      ? `${range ? '' : over ? 'Свыше ' : 'До '}${limit} кг`
      : `${limit} kg${range ? '' : over ? ' dan yuqori' : ' gacha'}`;
    if (discipline.includes('Greco-Roman')) text = (ru ? 'Греко-римская борьба, ' : 'Yunon-rum kurashi, ') + text.toLowerCase();
    if (discipline.includes('Freestyle')) text = (ru ? 'Вольная борьба, ' : 'Erkin kurash, ') + text.toLowerCase();
  }
  if (!text) throw new Error(`Missing event translation: ${event}`);
  return `${text}${code} · ${group}`;
}

export function resultDetail(row, lang) {
  const ru = lang === 'ru';
  if (lang === 'en') {
    if (row.mark) return row.unit === 'time' ? row.mark : `${row.mark} ${row.unit}`;
    if (!row.opponent) return '';
    const stage = row.medal !== 'bronze' ? 'Final' : row.sport === 'Boxing' ? 'Semi-final' : 'Bronze medal match';
    return `${stage} · ${row.opponent} (${row.opponent_code})`;
  }
  if (row.mark) {
    const points = Number.isInteger(Number(row.mark)) ? 'баллов' : 'балла';
    const unit = { kg: ru ? 'кг' : 'kg', points: ru ? points : 'ball', m: ru ? 'м' : 'm', time: '' }[row.unit];
    return `${row.mark.replace('.', ',')} ${unit}`.trim();
  }
  if (!row.opponent) return '';
  const stage = row.medal !== 'bronze' ? (ru ? 'Финал' : 'Final')
    : row.sport === 'Boxing' ? (ru ? 'Полуфинал' : 'Yarim final')
    : (ru ? 'За бронзу' : 'Bronza uchun');
  return `${stage} · ${row.opponent} (${row.opponent_code})`;
}
