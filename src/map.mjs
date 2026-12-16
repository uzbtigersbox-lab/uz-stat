import { amount, magnitude, displayUnit, observationLabel } from './display.mjs';

export function regionMap(container) {
  const root = container.querySelector('[data-region-map]');
  const lang = root.dataset.locale;
  const select = root.querySelector('[data-area-select]');
  const areas = root.querySelectorAll('[data-area]');
  const key = root.querySelectorAll('.map-key span');
  const link = root.querySelector('.map-link');
  const requested = new URLSearchParams(location.search).get('region');
  if ([...select.options].some(option => option.value === requested)) select.value = requested;
  let values, currentMetric;
  function highlight(id) {
    select.value = id;
    if (link) {
      const url = new URL(link.href);
      url.searchParams.set('region',id);
      link.href = url;
    }
    for (const row of container.querySelectorAll('[data-record]')) {
      row.classList.toggle('selected',row.dataset.record === id);
    }
    root.querySelector('[data-map-value]').textContent = amount(currentMetric, values[id], lang);
    root.querySelector('[data-map-reading]').textContent = magnitude(currentMetric, values[id], lang);
    for (const area of areas) area.setAttribute('aria-pressed', String(area.dataset.area === id));
  }
  function selectRegion(id) {
    highlight(id);
    const url = new URL(location.href);
    url.searchParams.set('region', id);
    history.replaceState(null, '', url);
  }
  for (const area of areas) {
    const activate = () => selectRegion(area.dataset.area);
    area.addEventListener('click', activate);
    area.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') highlight(area.dataset.area);
    });
    area.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  }
  select.addEventListener('change', () => selectRegion(select.value));
  return (metric, point = metric.series.at(-1)) => {
    currentMetric = metric;
    values = point.values;
    const min = Math.min(...Object.values(values));
    const max = Math.max(...Object.values(values));
    key[0].textContent = amount(metric, min, lang);
    key[1].textContent = amount(metric, max, lang);
    root.querySelector('[data-map-unit]').textContent = displayUnit(metric, lang) + ' · ' + observationLabel(metric, point.period, lang);
    for (const area of areas) {
      const v = values[area.dataset.area];
      area.style.setProperty('--level', Math.round(100 * (v - min) / (max - min || 1)) + '%');
    }
    highlight(select.value);
  };
}
