import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { previewSvg, previews } from '../../preview.mjs';

// The picture must look the same on every build machine, so only the fonts of the site are used.
process.env.FONTCONFIG_FILE = join(process.cwd(), 'src/fonts/cards/fonts.conf');
const { default:sharp } = await import('sharp');
const city = readFileSync('public/samarkand.svg');
let picture;

export const getStaticPaths = () => previews.map(({ lang, page, make }) => ({ params:{ name:`${lang}/${page}` }, props:{ make } }));

export async function GET({ props }) {
  picture ??= sharp(city, { density:110 }).resize({ height:350 }).png().toBuffer({ resolveWithObject:true })
    .then(({ data, info }) => `<image x="${1200 - Math.round(info.width * .82)}" y="${630 - info.height}" width="${info.width}" height="${info.height}" xlink:href="data:image/png;base64,${data.toString('base64')}"/>`);
  const content = props.make();
  const svg = previewSvg(content, content.art === 'samarkand' ? await picture : '');
  return new Response(await sharp(Buffer.from(svg)).jpeg({ quality:76, mozjpeg:false }).toBuffer(), { headers:{ 'Content-Type':'image/jpeg' } });
}
