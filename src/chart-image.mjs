// Save a chart as a PNG with its title and source. It is drawn again at a set width, so text stays readable
// no matter how wide the page is.
export const imageChartWidth = 680;
const width = 1200, edge = 56;

function wrap(context, text, limit) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (lines.at(-1) && context.measureText(next).width > limit) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

export async function saveChart(svg, place, { title, subtitle, legend = [], source, filename }) {
  const host = document.createElement('div');
  host.className = place.className;
  host.style.cssText = `position:absolute;left:-9999px;top:0;width:${imageChartWidth}px`;
  place.append(host);
  host.append(svg);
  await document.fonts.ready;
  const styles = getComputedStyle(document.documentElement);
  const probe = document.createElement('i');
  document.body.append(probe);
  const color = name => {
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe).color;
  };
  const [ink, muted, surface, accent] = ['--ink', '--muted', '--surface', '--accent'].map(color);
  probe.remove();
  const font = (weight, size) => `${weight} ${size}px ${styles.fontFamily}`;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const box = svg.viewBox.baseVal;
  const scale = (width - edge * 2) / box.width;
  context.font = font(700, 40);
  const heading = wrap(context, title, width - edge * 2);
  context.font = font(500, 23);
  const legendWidths = legend.map(item => context.measureText(item.label).width + 58);
  const legendRows = [[]];
  let used = 0;
  legend.forEach((item, i) => {
    if (used + legendWidths[i] > width - edge * 2 && legendRows.at(-1).length) { legendRows.push([]); used = 0; }
    legendRows.at(-1).push({ ...item, x:edge + used });
    used += legendWidths[i];
  });
  const chartTop = edge + heading.length * 50 + 46 + (legend.length ? legendRows.length * 36 + 8 : 0);
  canvas.width = width;
  canvas.height = Math.round(chartTop + box.height * scale + 92);
  context.fillStyle = surface;
  context.fillRect(0, 0, width, canvas.height);
  context.textBaseline = 'alphabetic';
  context.fillStyle = ink;
  context.font = font(700, 40);
  heading.forEach((line, i) => context.fillText(line, edge, edge + 32 + i * 50));
  context.fillStyle = muted;
  context.font = font(500, 23);
  context.fillText(subtitle, edge, edge + 26 + heading.length * 50);
  legendRows.forEach((row, i) => row.forEach(item => {
    const y = edge + 72 + heading.length * 50 + i * 36;
    context.fillStyle = item.color;
    context.fillRect(item.x, y - 11, 24, 6);
    context.fillStyle = ink;
    context.fillText(item.label, item.x + 34, y);
  }));
  context.save();
  context.translate(edge, chartTop);
  context.scale(scale, scale);
  const read = (element, name) => Number(element.getAttribute(name));
  for (const element of svg.querySelectorAll('text,line,polygon,polyline,circle')) {
    if (element.closest('[data-skip-image]')) continue;
    const style = getComputedStyle(element);
    context.globalAlpha = Number(style.opacity);
    context.setLineDash(style.strokeDasharray === 'none' ? [] : style.strokeDasharray.split(/[ ,]+/).map(parseFloat));
    context.lineWidth = parseFloat(style.strokeWidth) || 1;
    context.lineJoin = context.lineCap = 'round';
    context.strokeStyle = style.stroke === 'none' ? 'transparent' : style.stroke;
    context.beginPath();
    if (element.tagName === 'text') {
      context.font = `${style.fontWeight} ${style.fontSize} ${styles.fontFamily}`;
      context.fillStyle = style.fill;
      context.textAlign = { middle:'center', end:'right' }[element.getAttribute('text-anchor')] ?? 'left';
      context.textBaseline = element.hasAttribute('dominant-baseline') ? 'middle' : 'alphabetic';
      context.fillText(element.textContent, read(element, 'x'), read(element, 'y'));
    } else if (element.tagName === 'line') {
      context.moveTo(read(element, 'x1'), read(element, 'y1'));
      context.lineTo(read(element, 'x2'), read(element, 'y2'));
      context.stroke();
    } else if (element.tagName === 'circle') {
      context.arc(read(element, 'cx'), read(element, 'cy'), read(element, 'r'), 0, Math.PI * 2);
      context.fillStyle = style.fill;
      context.fill();
      context.stroke();
    } else {
      [...element.points].forEach(({ x, y }, i) => context[i ? 'lineTo' : 'moveTo'](x, y));
      if (element.tagName === 'polygon') {
        context.globalAlpha = .1;
        context.fillStyle = style.color;
        context.fill();
      } else context.stroke();
    }
  }
  host.remove();
  context.restore();
  context.globalAlpha = 1;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = font(500, 20);
  context.fillStyle = muted;
  context.fillText(source, edge, canvas.height - 34, width - edge * 2 - 220);
  context.font = font(700, 22);
  context.fillStyle = accent;
  context.textAlign = 'right';
  context.fillText('OʻzStatistika', width - edge, canvas.height - 34);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
