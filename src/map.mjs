import { amount, displayUnit, observationLabel } from './display.mjs';
import { regionCopy } from './regions.mjs';

export function regionMap(container) {
  const root = container.querySelector('[data-region-map]');
  const lang = root.dataset.locale;
  const select = root.querySelector('[data-area-select]');
  const areas = root.querySelectorAll('[data-area]');
  const key = root.querySelectorAll('.map-key b');
  const link = root.querySelector('[data-compare-regions]');
  const profile = root.querySelector('[data-profile]');
  const requested = new URLSearchParams(location.search).get('region');
  if ([...select.options].some(option => option.value === requested)) select.value = requested;
  const plot = root.querySelector('.map-plot');
  const tip = root.querySelector('.map-tip');
  let values, currentMetric;
  function preview(area) {
    const bounds = plot.getBoundingClientRect();
    const box = area.getBoundingClientRect();
    tip.querySelector('b').textContent = area.dataset.name;
    tip.querySelector('span').textContent = amount(currentMetric, values[area.dataset.area], lang) + ' ' + displayUnit(currentMetric, lang);
    tip.hidden = false;
    const center = box.left - bounds.left + box.width / 2;
    tip.style.left = Math.max(0, Math.min(center - tip.offsetWidth / 2, bounds.width - tip.offsetWidth)) + 'px';
    tip.style.top = Math.max(0, box.top - bounds.top - tip.offsetHeight - 6) + 'px';
  }
  function dismiss() { tip.hidden = true; }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismiss();
  });
  function highlight(id) {
    dismiss();
    select.value = id;
    const all = Object.values(values);
    const rank = 1 + all.filter(value => value > values[id]).length;
    root.querySelector('[data-map-rank]').textContent = regionCopy[lang].rank(rank, all.length);
    profile.href = `${profile.dataset.base}${id}/`;
    if (link) {
      const url = new URL(link.href);
      url.searchParams.set('region',id);
      link.href = url;
    }
    for (const row of container.querySelectorAll('[data-record]')) {
      row.classList.toggle('selected',row.dataset.record === id);
    }
    root.querySelector('[data-map-value]').textContent = amount(currentMetric, values[id], lang);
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
      if (e.pointerType === 'mouse') preview(area);
    });
    area.addEventListener('pointerleave', dismiss);
    area.addEventListener('focus', () => {
      if (area.matches(':focus-visible')) preview(area);
    });
    area.addEventListener('blur', dismiss);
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
      area.setAttribute('aria-label', area.dataset.name + ', ' + amount(metric, v, lang) + ' ' + displayUnit(metric, lang));
      area.style.setProperty('--level', Math.round(100 * (v - min) / (max - min || 1)) + '%');
    }
    highlight(select.value);
  };
}
