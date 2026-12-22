// A square-ish picture of personal results for messengers and social networks. Drawn in the browser.
const width = 1080, height = 1350, edge = 80;

function lines(context, text, limit) {
  const result = [''];
  for (const word of text.split(' ')) {
    const next = result.at(-1) ? result.at(-1) + ' ' + word : word;
    if (result.at(-1) && context.measureText(next).width > limit) result.push(word);
    else result[result.length - 1] = next;
  }
  return result;
}

// An eight-pointed star, the figure found in Uzbek tilework.
function star(context, x, y, radius) {
  context.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = Math.PI * i / 8, size = i % 2 ? radius * .765 : radius;
    context[i ? 'lineTo' : 'moveTo'](x + size * Math.cos(angle), y + size * Math.sin(angle));
  }
  context.closePath();
}

export async function shareCard({ title, big, rows, footer }) {
  await document.fonts.ready;
  const family = getComputedStyle(document.documentElement).fontFamily;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const font = (weight, size) => { context.font = `${weight} ${size}px ${family}`; };
  const shade = context.createLinearGradient(0, 0, width, height);
  for (const [at, color] of [[0, '#061f4d'], [.55, '#0a3f8c'], [1, '#0d7ba6']]) shade.addColorStop(at, color);
  context.fillStyle = shade;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#8fe4ff';
  context.lineWidth = 2;
  for (const [x, y, radius] of [[930, 215, 250], [930, 215, 190], [930, 215, 130], [930, 215, 70]]) {
    context.globalAlpha = .14 + (250 - radius) / 1200;
    star(context, x, y, radius);
    context.stroke();
  }
  context.globalAlpha = 1;
  context.fillStyle = '#bfe3ff';
  font(600, 38);
  context.fillText(title, edge, 132, width - edge * 2);
  context.fillStyle = 'white';
  font(750, 190);
  context.fillText(big, edge - 6, 320, width - edge * 2);
  let y = 400;
  const space = (height - 150 - y) / rows.length;
  for (const row of rows) {
    context.fillStyle = '#ffffff2e';
    context.fillRect(edge, y, width - edge * 2, 2);
    context.fillStyle = '#7df0dc';
    font(720, 66);
    context.fillText(row.big, edge, y + 84, width - edge * 2);
    context.fillStyle = '#e6f2ff';
    font(480, 34);
    lines(context, row.label, width - edge * 2).slice(0, 2).forEach((line, i) => context.fillText(line, edge, y + 136 + i * 42));
    y += space;
  }
  font(720, 34);
  context.fillStyle = 'white';
  context.fillText('OʻzStatistika', edge, height - 66);
  font(480, 28);
  context.fillStyle = '#bfe3ff';
  context.textAlign = 'right';
  context.fillText(footer, width - edge, height - 66, 620);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

export function saveFile(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

// Phones open their own share sheet. Elsewhere the link goes to the clipboard. Returns what happened.
export async function sharePage({ title, url, blob, filename }) {
  const files = blob ? [new File([blob], filename, { type:'image/png' })] : [];
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      await navigator.share(files.length && navigator.canShare?.({ files }) ? { title, url, files } : { title, url });
      return 'shared';
    }
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch (error) {
    return error?.name === 'AbortError' ? 'cancelled' : 'failed';
  }
}
