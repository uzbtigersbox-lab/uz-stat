import { copy, projectName } from '../content.mjs';

// Lets phones and computers install the site as an app.
export const getStaticPaths = () => ['uz', 'ru', 'en'].map(lang => ({ params:{ lang } }));

export function GET({ params:{ lang } }) {
  const base = import.meta.env.BASE_URL, home = `${base}${lang === 'uz' ? '' : lang + '/'}`;
  const pick = (ru, uz, en) => ({ ru, uz, en })[lang];
  const icon = (name, size, purpose) => ({ src:`${base}icons/${name}.png`, sizes:`${size}x${size}`, type:'image/png', purpose });
  const shortcut = (name, path) => ({ name, url:home + path });
  return new Response(JSON.stringify({
    id:base, name:`${projectName}. ${copy[lang].title}`, short_name:projectName, description:copy[lang].description ?? copy[lang].title, lang:lang === 'uz' ? 'uz-Latn' : lang,
    start_url:home, scope:base, display:'standalone', background_color:'#0a3374', theme_color:'#0a3374',
    icons:[icon('icon-192', 192, 'any'), icon('icon-512', 512, 'any'), icon('maskable-512', 512, 'maskable')],
    shortcuts:[shortcut(pick('Мои деньги', 'Mening pulim', 'My money'), 'money/'), shortcut(pick('Вы в цифрах', 'Siz raqamlarda', 'You in numbers'), 'me/'),
      shortcut(pick('Курсы и цены', 'Kurslar va narxlar', 'Rates and prices'), 'topics/prices/'), shortcut(pick('Гостям', 'Mehmonlarga', 'Visitors'), 'visitors/')],
  }), { headers:{ 'Content-Type':'application/manifest+json; charset=utf-8' } });
}
