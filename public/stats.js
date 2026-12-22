(() => {
  'use strict';
  const site = location.hostname.split('.')[0];
  if (!['solishtir','uz-stat','fuqaro-qollanmasi','neurouz'].includes(site) || location.hostname !== site+'.onrender.com') return;
  const solo = site === 'solishtir';
  const bridge = solo && location.pathname === '/visit.html';
  const key = 'audience-v1';
  const lang = () => solo ? (new URLSearchParams(location.search).get('lang') === 'uz' ? 'uz' : 'ru') :
    (document.documentElement.lang.match(/^(uz|en|ru)/)?.[1] || 'ru');
  const words = {
    ru:['Статистика','Разрешить','Отказаться','Поможете улучшить сайт? С вашего согласия NeuroUz получит случайный код браузера для этого сайта, раздел, источник, язык, тип устройства и страну, если известна. Хранение до 30 дней. Без текстов, файлов и параметров ссылок.','Также учитываем время видимости страницы.','Отправка на отдельной странице до начала сверки. Редактор работает без подключения к аналитике.','Вернуться к сверке'],
    uz:['Statistika','Ruxsat berish','Rad etish','Saytni yaxshilashga yordam berasizmi? Roziligingiz bilan NeuroUz shu sayt uchun tasodifiy brauzer kodi, boʻlim, manba, til, qurilma turi va mavjud boʻlsa mamlakatni 30 kungacha saqlaydi. Matnlar, fayllar va havola parametrlari yuborilmaydi.','Sahifaning koʻrinish vaqti ham hisoblanadi.','Maʼlumotlar tekshiruvdan oldin alohida sahifadan yuboriladi. Muharrir analitikaga ulanmaydi.','Tekshiruvga qaytish'],
    en:['Statistics','Allow','Decline','Help improve this site? With your permission NeuroUz stores a random site-specific browser ID, page, source, language, device type and country if available for up to 30 days. No texts, files or URL parameters.','We also measure visible time.']
  };
  const w = words[lang()];
  let pref;
  try { pref = JSON.parse(localStorage.getItem(key)); } catch { return; }
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const allowed = () => pref?.until > Date.now() && /^[a-f0-9]{32}$/.test(pref.id) &&
    read()?.id === pref.id && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
  function source() {
    const aliases = {google:'Google',yandex:'Yandex',telegram:'Telegram',tg:'Telegram',bing:'Bing',instagram:'Instagram',facebook:'Facebook',youtube:'YouTube',vk:'VK'};
    const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (Object.hasOwn(aliases,tag)) return aliases[tag];
    if (!document.referrer) return 'Direct';
    try {
      const h = new URL(document.referrer).hostname;
      if (h === location.hostname) return 'Internal';
      if (h === 't.me') return 'Telegram';
      for (const k of Object.keys(aliases)) if (h.startsWith(k+'.') || h.includes('.'+k+'.')) return aliases[k];
    } catch {}
    return 'Other';
  }
  const src = bridge && ['internal','other'].includes(new URLSearchParams(location.search).get('utm_source')) ?
    (new URLSearchParams(location.search).get('utm_source')==='internal'?'Internal':'Other') : source();
  const send = sec => {
    if (!allowed() || (solo && !bridge)) return;
    const device = /ipad|tablet|android(?!.*mobile)/i.test(navigator.userAgent) ? 'Tablet' :
      /mobi/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';
    const page = solo ? '/' : location.pathname;
    const body = JSON.stringify({id:pref.id, page, src, device, lang:lang(), sec});
    fetch('https://neurouz.onrender.com/api/site-stats', {
      method:'POST', body, credentials:'omit', referrerPolicy:'no-referrer',
      keepalive:true, redirect:'error', mode:'cors'
    }).catch(()=>{});
  };
  if (bridge) {
    if (allowed()) send(0);
    location.replace('/?lang='+lang()+'#measured');
    return;
  }
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  let timer, since;
  function tick() {
    if (since != null) {
      const elapsed = Math.floor((performance.now()-since)/1000);
      if (elapsed>0) send(Math.min(60,elapsed));
    }
    since = document.hidden ? null : performance.now();
  }
  function start() {
    if (solo || timer || !allowed()) return;
    send(0);
    since = document.hidden ? null : performance.now();
    timer = setInterval(tick,60000);
    document.addEventListener('visibilitychange',tick);
  }
  const settings = document.createElement('button');
  settings.type='button';
  settings.textContent=w[0];
  settings.className='aud-settings';
  const card=document.createElement('aside');
  card.className='aud-card';
  card.setAttribute('aria-label', w[0]);
  const text=document.createElement('p');
  text.textContent=w[3]+' '+w[solo?5:4];
  const privacy=document.querySelector('[data-privacy]');
  if (site==='uz-stat' && privacy) {
    const brief={
      ru:['Настройки статистики','Поможете улучшить сайт? С вашего согласия сервис NeuroUz получит случайный код браузера, страницу, источник перехода, язык, тип устройства, время просмотра и страну, если известна. Хранение до 30 дней.','Подробнее'],
      uz:['Statistika sozlamalari','Saytni yaxshilashga yordam berasizmi? Roziligingiz bilan NeuroUz xizmati tasodifiy brauzer kodi, sahifa, oʻtish manbai, til, qurilma turi, koʻrish vaqti va aniqlansa mamlakatni oladi. 30 kungacha saqlanadi.','Batafsil'],
      en:['Statistics settings','Help improve this site? With your consent, the NeuroUz service receives a random browser code, page, traffic source, language, device type, viewing time and country if known. Kept for up to 30 days.','Details']
    }[lang()];
    settings.textContent=brief[0];
    text.textContent=brief[1]+' ';
    const more=document.createElement('a');
    more.href=privacy.href;
    more.textContent=brief[2];
    text.append(more);
  }
  card.append(text);
  function choose(yes){
    pref = {until:Date.now()+30*86400000, id:yes?crypto.randomUUID().replaceAll('-',''):null};
    try{localStorage.setItem(key, JSON.stringify(pref));}catch{}
    card.hidden=true;
    if (!yes) {
      clearInterval(timer); timer=null;
      document.removeEventListener('visibilitychange',tick);
      return;
    }
    if (solo && allowed()) {
      location.replace('/visit.html?lang='+lang()+'&utm_source='+src.toLowerCase());
    } else start();
  }
  for (const yes of [true,false]) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=w[yes?1:2];
    button.onclick=()=>choose(yes);
    card.append(button);
  }
  settings.onclick=()=>{card.hidden=!card.hidden; if(!card.hidden)card.scrollIntoView({block:'nearest'});};
  card.hidden=pref?.until>Date.now();
  if (solo) {
    // Only navigate before the document UI exists. Never read the editor.
    if (location.hash==='#measured') history.replaceState(null,'',location.pathname+location.search);
    else if (allowed() && !location.hash && performance.getEntriesByType('navigation')[0]?.type==='navigate') {
      location.replace('/visit.html?lang='+lang()+'&utm_source='+src.toLowerCase());
      return;
    }
    const container=document.createElement('div');
    container.className='aud-pre';
    container.append(settings,card);
    document.body.prepend(container);
    function lock(e){
      if(container.contains(e.target))return;
      card.hidden=true;
      card.querySelector('button').disabled=true;
      settings.disabled=!allowed();
    }
    for(const event of ['input','pointerdown','focusin','drop','paste','click'])
      document.addEventListener(event,lock,true);
  } else {
    (document.querySelector('footer') || document.body).append(settings);
    document.body.append(card);
    start();
  }
})();
