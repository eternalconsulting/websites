/* One question per screen. Answers stay on this phone until the person sends them.
   The private link carries who it is for: #c=<their code>&f=<field>&l=<hi or en>. Their first name and
   the video we watched are fetched from the owner's sheet with that code, so no one is named in this file.
   (#k=<key> is the older single-creator link.) What differs by field lives in fields.js. */
(async function () {
  'use strict';
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzF7xGVxSkKODa1XR7Rq6fibxNw_0rpY4MS3P5CIZOfbMNyJ9SvKoerOGuMmxVAlPf6Lg/exec';
  const LINK = new URLSearchParams(location.hash.slice(1));
  const KEY = LINK.get('k') || '', CODE = LINK.get('c') || '', EN = LINK.get('l') === 'en' ? 1 : 0;
  const STORE = 'reel-style-v2' + (CODE ? '-' + CODE : '');
  const L = (hi, en) => EN ? en : hi;

  /* What we learnt about this creator: name, video, colours, viewers, on-screen ideas, sample words.
     Kept on their phone after the first visit. Without it, the page falls back to their field. */
  async function getLead() {
    const kept = STORE + '-who';
    document.getElementById('sheet').textContent = L('Khul raha hai...', 'Opening...');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 8000);
    try {
      const d = await (await fetch(ENDPOINT + '?who=' + encodeURIComponent(CODE), { signal: stop.signal })).json();
      if (d.ok && d.lead) { try { localStorage.setItem(kept, JSON.stringify(d.lead)); } catch (e) { /* private mode */ } return d.lead; }
    } catch (e) { /* use the kept copy */ } finally { clearTimeout(timer); }
    try { return JSON.parse(localStorage.getItem(kept)) || {}; } catch (e) { return {}; }
  }
  const lead = CODE ? await getLead() : {}, many = (x, n) => Array.isArray(x) && x.length >= n;
  const BASE = window.FIELDS[LINK.get('f')] || window.FIELDS.ayurveda, KHAL = BASE.theme === 'khal' && !lead.look;
  const same = (x, art) => [x, x, art];
  const FIELD = { ...BASE,
    topics: many(lead.topics, 3) ? lead.topics.slice(0, 7).map(x => same(x)) : BASE.topics,
    audience: many(lead.audience, 3) ? lead.audience.slice(0, 5).map(x => same(x, 0)) : BASE.audience,
    screen: many(lead.screen, 3) ? lead.screen.slice(0, 4).map(x => { const [t, art] = x.split('>').map(y => y.trim()); return same(t, Sketch.has(art) ? art : 'drawing'); }) : BASE.screen,
    caps: many(lead.caps, 4) ? lead.caps : BASE.caps,
    motif: Sketch.has(lead.motif) ? lead.motif : BASE.motif };
  const TERM = i => many(lead.terms, i + 1) ? lead.terms[i] : null;
  const OWN = theme(lead.look);

  /* Their colours on the page. Text and buttons are darkened or lightened until they are easy to read. */
  function theme(look) {
    const ok = x => /^#[0-9a-f]{6}$/i.test(x || '');
    if (!look || !ok(look.bg)) return null;
    const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), hex = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
    const mix = (a, b, k) => hex(rgb(a).map((n, i) => n + (rgb(b)[i] - n) * k));
    const lum = x => { const [r, g, b] = rgb(x).map(n => (n /= 255) <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const con = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const until = (x, on, to, min) => { for (let k = 0; k <= 1; k += 0.05) { const y = mix(x, to, k); if (con(y, on) >= min) return y; } return to; };
    const acc = ok(look.acc) ? look.acc : mix(look.bg, '#ffffff', 0.5), dark = con(look.bg, '#ffffff') > con(look.bg, '#241a18');
    const vivid = x => { const v = rgb(x); return Math.max(...v) - Math.min(...v); };
    const main = until(con(look.bg, '#ffffff') > con(acc, '#ffffff') ? look.bg : acc, '#ffffff', '#1a1412', 5), root = document.documentElement.style;
    const btn = vivid(acc) > 40 || vivid(look.bg) < 40 ? acc : look.bg, light = con(btn, '#241a18') >= con(btn, '#ffffff');
    const set = { '--haldi': look.bg, '--haldi-soft': mix(vivid(look.bg) > 30 ? look.bg : acc, '#ffffff', 0.82), '--kumkum': main, '--kumkum-dark': mix(main, '#000000', 0.25), '--btn': btn, '--btn-dark': mix(btn, light ? '#ffffff' : '#000000', 0.2), '--btn-ink': light ? '#241a18' : '#ffffff', '--on-page': dark ? '#ffffff' : until('#241a18', look.bg, '#000000', 4.5), '--line': mix(main, '#ffffff', 0.65) };
    Object.keys(set).forEach(k => root.setProperty(k, set[k]));
    const face = { classic: '"Tiro Devanagari Hindi", serif', modern: '"Mukta", sans-serif', bold: '"Mukta", sans-serif' }[look.feel];
    if (face) { root.setProperty('--hand', face); if (look.feel !== 'classic') root.setProperty('--wobble', '14px'); }
    document.body.classList.toggle('on-dark', dark);
    document.querySelector('meta[name="theme-color"]').content = look.bg;
    return { bg: look.bg, ink: dark ? '#ffffff' : '#241a18', acc: con(acc, look.bg) < 1.4 ? mix(acc, dark ? '#ffffff' : '#000000', 0.5) : acc, card: mix(look.bg, dark ? '#ffffff' : '#000000', 0.25) };
  }
  /* an option: saved value, drawing, "only this one", label shown */
  const o = (hi, en, art, only) => [hi, art, only, L(hi, en)];
  const opts = list => list.map(x => o(...x));

  const PALETTES = {
    ...(OWN ? { 'Abhi wale rang': OWN } : {}),
    'Haldi-kesar': { bg: '#f5bd2f', ink: '#4a1710', acc: '#e4572e', card: '#fff3cc' },
    'Neem-tulsi': { bg: '#24533a', ink: '#f6f3dc', acc: '#f0b429', card: '#a9c46c' },
    'Gulab-chandan': { bg: '#8e2f4f', ink: '#fff1ec', acc: '#f7b7a3', card: '#e9d3a4' },
    'Mitti-tamba': { bg: '#97421f', ink: '#fff0dd', acc: '#f2b84b', card: '#d98a55' },
    'Raat-neel': { bg: '#1f2f57', ink: '#f5efd8', acc: '#e9a23b', card: '#8fa7cf' }
  };
  const LETTERS = {
    'Shaahi': { f: '"Rozha One", serif', w: 400 },
    'Granth jaisa': { f: '"Tiro Devanagari Hindi", serif', w: 400 },
    'Modern': { f: '"Mukta", sans-serif', w: 800 },
    'Haath se likha': { f: '"Kalam", cursive', w: 700 }
  };
  const CAPTIONS = { 'Poori Hindi': FIELD.caps[0], 'Hindi + English': FIELD.caps[1], 'Hinglish': FIELD.caps[2], 'English': FIELD.caps[3] };
  const PAPER = KHAL ? ['Purana granth', 'Old manuscript', 'granth'] : ['Kaagaz aur notebook', 'Paper and notebook', 'likho'];
  const VISUALS = [['Haath ki drawing', 'Hand-drawn', 'drawing'], ['Meri apni photos aur clips', 'My own photos and clips', 'photo'], PAPER, ['Saaf icons', 'Clean icons', 'icons']];

  /* An optional box under the fixed options. Writing here counts as an answer. */
  const write = (of, col, hi, en, when) => ({ id: of + 'Words', of, col: col + ': own words', text: L('Apne shabdon mein', 'In your own words'), small: L('Chahein to', 'If you like'), ph: L('Jaise: ' + hi, 'For example: ' + en), long: true, max: 400, alt: true, when });

  const Q = [
    { t: L('Aapki videos zyadatar kis baare mein hoti hain?', 'What are your videos mostly about?'), parts: [
      { id: 'topics', col: 'Topics', max: 3, look: KHAL && !many(lead.topics, 3) ? 'tiles' : 'chips', opts: opts(KHAL && !many(lead.topics, 3) ? FIELD.topics.map((x, i) => [...x, ['khana', 'skin', 'pet', 'kamal', 'suraj', 'buti', 'granth'][i]]) : FIELD.topics).concat([o('Kuch aur', 'Something else', KHAL ? 'likho' : 0)]) },
      { id: 'topicsOther', col: 'Topics: other', text: L('Kis baare mein?', 'What about?'), ph: TERM(0) && L('Jaise: ', 'For example: ') + TERM(0), need: true, when: a => has(a.topics, 'Kuch aur') }] },
    { t: L('Aapki videos zyadatar kaun dekhta hai?', 'Who mostly watches your videos?'), parts: [
      { id: 'audience', col: 'Audience', max: 2, look: 'chips', opts: opts(FIELD.audience).concat([o('Pata nahi', 'Not sure', 0, true)]) },
      write('audience', 'Audience', 'nayi maayein', 'new mothers')] },
    { t: L('Videos mein aap kaise lagna chahenge?', 'How would you like to come across?'), parts: [
      { id: 'feel', col: 'Personality', max: 2, look: 'tiles', opts: opts([FIELD.trust, ['Khayal rakhne wale dost', 'Caring friend', 'dost'], ['Shaant guru', 'Calm guide', 'guru'], ['Energetic teacher', 'Energetic teacher', 'teacher'], ['Modern expert', 'Modern expert', KHAL ? 'modern' : 'icons']]) },
      write('feel', 'Personality', 'ghar ke bade jaisa apnapan', 'like an elder in the family')] },
    { t: L('Video mein aapka chehra kab dikhe?', 'When should your face be on screen?'), parts: [
      { id: 'layout', col: 'Layout', max: 1, look: 'tiles tall', opts: opts([['Shuru aur ant mein, beech mein drawings', 'Start and end, drawings in between', 'lay1'], ['Poore time, drawings aas-paas', 'All the time, drawings around me', 'lay2'], ['Upar main, neeche drawings', 'Me on top, drawings below', 'lay3']]) },
      write('layout', 'Layout', 'har 3 second mein kuch badle', 'something changes every 3 seconds')] },
    { t: L('Kaunse rang aapke lagte hain?', 'Which colours feel like you?'), hint: OWN ? L('Pehla rang aapki videos se liya hai.', 'The first set comes from your videos.') : L('Chuniye aur phone mein dekhiye.', 'Pick one and look at the phone.'), parts: [
      { id: 'palette', col: 'Colours', max: 1, look: 'tiles', opts: Object.keys(PALETTES).map(n => [n, { heaps: [PALETTES[n].bg, PALETTES[n].acc, PALETTES[n].card, PALETTES[n].ink] }, false, n === 'Abhi wale rang' ? L('Jo rang aapki videos mein hain', 'The colours you use now') : L(n, { 'Haldi-kesar': 'Turmeric', 'Neem-tulsi': 'Neem green', 'Gulab-chandan': 'Rose', 'Mitti-tamba': 'Clay', 'Raat-neel': 'Night blue' }[n])]).concat([o('Mere apne colours', 'My own colours', 'likho')]) },
      { id: 'paletteOwn', col: 'Colours: own', text: L('Kaunse colours?', 'Which colours?'), ph: L('Jaise: hara aur safed', 'For example: green and white'), need: true, when: a => has(a.palette, 'Mere apne colours') },
      write('palette', 'Colours', 'thoda halka hara', 'a slightly lighter green', a => !has(a.palette, 'Mere apne colours'))] },
    { t: L('Title ke akshar kaise hon?', 'How should the title letters look?'), parts: [
      { id: 'letters', col: 'Title letters', max: 1, look: 'rows', opts: [['Shaahi', 'Royal'], ['Granth jaisa', 'Like a book'], ['Modern', 'Modern'], ['Haath se likha', 'Handwritten']].map(x => o(x[0], x[1], { sample: 1, font: LETTERS[x[0]] })) },
      write('letters', 'Title letters', 'akshar thode mote hon', 'slightly thicker letters')] },
    { t: L('Neeche captions kis bhasha mein hon?', 'Which language should the captions be in?'), parts: [
      { id: 'captions', col: 'Caption language', max: 1, look: 'rows', opts: [['Poori Hindi', 'Hindi only'], ['Hindi + English', 'Hindi + English'], ['Hinglish', 'Hinglish'], ['English', 'English']].map(x => o(x[0], x[1], { cap: CAPTIONS[x[0]] })) },
      write('captions', 'Caption language', 'mushkil shabd Hindi mein', 'hard words in Hindi')] },
    { t: L('Video mein kaisi tasveerein aayein?', 'What kind of pictures should we use?'), parts: [
      { id: 'visuals', col: 'Visual style', max: 2, look: 'tiles', opts: opts(VISUALS) },
      write('visuals', 'Visual style', 'mere office ki photos', 'photos of my office')] },
    { t: L(...FIELD.screenQ), parts: [
      { id: 'screen', col: 'On screen', max: 2, look: 'tiles', opts: opts(FIELD.screen) },
      write('screen', 'On screen', TERM(1) || 'ek waqt mein ek hi baat', TERM(1) || 'only one point at a time')] },
    { t: L('Video ki raftaar aur music?', 'Pace and music?'), parts: [
      { id: 'pace', col: 'Pace', label: L('Raftaar', 'Pace'), max: 1, look: 'three', opts: opts([['Shaant', 'Calm', 'dheere'], ['Beech ki', 'Medium', 'beech'], ['Josh wali', 'Fast', 'josh']]) },
      { id: 'music', col: 'Music', label: 'Music', max: 1, look: 'tiles', opts: opts([['Bansuri aur sitar', 'Flute and sitar', 'bansuri'], ['Halka piano', 'Soft piano', 'piano'], ['Modern beat', 'Modern beat', 'beat'], ['Music nahi', 'No music', 'chup']]) },
      write('music', 'Pace and music', 'shuru mein tez, phir shaant', 'fast at first, then calm')] },
    { t: L('Aapka naam, aur video ka ant', 'Your name, and how videos end'), parts: [
      { id: 'name', col: 'Name on video', text: L('Video par naam kaise likhein?', 'How should your name appear?'), ph: L('Jaise: Asha Sharma', 'For example: Asha Sharma'), need: true, max: 60 },
      { id: 'handle', col: 'Handle', text: L('Instagram ya YouTube ka naam', 'Instagram or YouTube handle'), small: L('Dikhana ho to', 'If you want it shown'), ph: L('@aapka_naam', '@your_name'), max: 60 },
      { id: 'ending', col: 'Ending', label: L('Video ke ant mein kya kahein?', 'What should the ending ask for?'), max: 2, look: 'tiles', opts: opts([['Follow ya subscribe karein', 'Follow or subscribe', 'follow'], ['Save aur share karein', 'Save and share', 'save'], ['Comment mein poochhein', 'Ask in the comments', 'comment'], ['Call ya appointment lein', 'Call or book', 'book']]) },
      { id: 'bookOn', col: 'Booking number or link', text: L('Kis number ya link par?', 'On which number or link?'), small: L('Yeh video mein sabko dikhega', 'Everyone will see this in the video'), need: true, max: 200, when: a => has(a.ending, 'Call ya appointment lein') },
      write('ending', 'Ending', 'meri website dikhayein', 'show my website')] },
    { t: L('Aapki videos mein kya kabhi nahi hona chahiye?', 'What should never appear in your videos?'), hint: L('Jitne chahein, utne chuniye.', 'Pick as many as you like.'), parts: [
      { id: 'never', col: 'Never use', max: 9, look: 'chips', opts: opts([['Tez music', 'Loud music'], ['Bahut saare emojis', 'Lots of emojis'], ['Chamakta hua text', 'Flashing text'], ['Chehre par zoom', 'Zooming into my face'], FIELD.never, ['Doosron ki stock photos', 'Stock photos'], ['Bahut saare rang', 'Too many colours'], ['Sab theek hai', 'Anything is fine', 0, true]]) },
      { id: 'neverOther', col: 'Never use: other', text: L('Apne shabdon mein', 'In your own words'), small: L('Chahein to', 'If you like'), ph: L('Jaise: screen par bahut saara text', 'For example: too much text on screen'), long: true, max: 400, of: 'never', alt: true }] },
    { t: L('Bas itna aur', 'Just a little more'), hint: L('Yeh sab aapki marzi par hai. Seedha aage bhi badh sakte hain.', 'All of this is optional. You can go straight on.'), extra: true, parts: [
      { id: 'raw', col: 'Raw video link', text: L('Aapki raw video ka link', 'Link to your raw video'), small: L('1-2 minute, bina editing ki. Google Drive link sabse achha', '1-2 minutes, unedited. A Google Drive link works best'), ph: 'https://', max: 400 },
      { id: 'reel', col: 'Reel they like', text: L('Koi reel jiski editing aapko pasand ho', 'A reel whose editing you like'), small: L('Link paste kijiye', 'Paste the link'), ph: 'https://', max: 300 },
      { id: 'permission', col: 'OK to show as example', label: L('Aapki reel post hone ke baad, kya hum uska link doosre creators ko dikha sakte hain?', 'After you post your reel, may we show its link to other creators?'), soft: true, max: 1, look: 'chips', opts: opts([['Haan, dikha sakte hain', 'Yes, you may'], ['Nahi', 'No'], ['Baad mein batayenge', 'I will decide later']]) },
      { id: 'more', col: 'Anything else', text: L('Kuch aur batana chahein?', 'Anything else you want to tell us?'), small: L('Jo bhi mann mein ho, yahan likh dijiye', 'Write whatever is on your mind'), long: true, max: 1000 }] }
  ];
  const COUNT = 12, REVIEW = Q.length + 1, THANKS = REVIEW + 1; // 0 is the opening screen

  function has(v, x) { return Array.isArray(v) && v.includes(x); }


  /* ---------- state ---------- */
  let s = { i: 0, a: {}, id: '', far: 0 };
  try { const old = JSON.parse(localStorage.getItem(STORE)); if (old && old.a) s = Object.assign(s, old); } catch (e) { /* private mode */ }
  if (!s.id) s.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* private mode */ } };

  /* ---------- helpers ---------- */
  const $ = id => document.getElementById(id);
  const sheet = $('sheet'), live = $('live'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  function h(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'on') for (const e in props.on) n.addEventListener(e, props.on[e]);
      else if (k === 'style') for (const p in props.style) n.style.setProperty(p, props.style[p]);
      else if (props[k] !== undefined && props[k] !== false) n.setAttribute(k, props[k] === true ? '' : props[k]);
    }
    kids.flat().forEach(c => { if (c != null) n.append(c); });
    return n;
  }
  const btn = (label, cls, fn) => h('button', { type: 'button', class: 'btn ' + cls, on: { click: fn } }, label);
  const answered = q => q.parts.some(p => { const v = s.a[p.id]; return Array.isArray(v) ? v.length : v; });

  /* ---------- phone preview ---------- */
  function phone() {
    const a = s.a, P = PALETTES[(a.palette || [])[0]] || OWN, L = LETTERS[(a.letters || [])[0]];
    const style = {};
    if (P) Object.assign(style, { '--pbg': P.bg, '--pink': P.ink, '--pacc': P.acc, '--pcard': P.card });
    if (L) Object.assign(style, { '--pfont': L.f, '--pweight': L.w });
    const cap = CAPTIONS[(a.captions || [])[0]] || CAPTIONS['Hindi + English'];
    const pick = (id, list) => { const x = list.find(y => y[0] === (a[id] || [])[0]); return x && x[2]; };
    const motif = h('div', { class: 'p-motif' }, Sketch.art(pick('screen', FIELD.screen) || pick('visuals', VISUALS) || FIELD.motif));
    const lay = Q[3].parts[0].opts.findIndex(x => has(a.layout, x[0])) + 1;
    const el = h('div', { class: 'phone lay' + lay, style },
      h('div', { class: 'screen' },
        h('div', { class: 'p-title' + ((lead.title || FIELD.title).length > 11 ? ' long' : ''), lang: 'hi' }, lead.title || FIELD.title), motif,
        h('div', { class: 'p-person' }, Sketch.art('speaker')),
        h('div', { class: 'p-foot' }, h('div', { class: 'p-cap' }, h('span', {}, cap)),
          a.name ? h('div', { class: 'p-name' }, h('span', {}, a.name)) : null)));
    Sketch.frame(el, { r: 16, width: 2.2, seed: 4 });
    return el;
  }

  /* ---------- shelf and mortar ---------- */
  const jars = Sketch.jars.map((_, i) => h('span', { class: 'jar' }, Sketch.jar(i, !KHAL)));
  const plank = () => Sketch.make([['l', 2, 3, 298, 3]], [300, 6], { width: 2.4 });
  $('shelf').append(...jars.slice(0, 6), Object.assign(plank(), {}), ...jars.slice(6), plank());
  $('shelf').querySelectorAll(':scope > svg').forEach(x => { x.classList.add('plank'); x.setAttribute('preserveAspectRatio', 'none'); });
  let pestle;
  function stage() {
    const done = Q.slice(0, COUNT).filter((q, k) => k < s.far && answered(q)).length;
    jars.forEach((j, k) => { j.classList.toggle('done', k < s.far); j.classList.toggle('now', k === s.i - 1); });
    pestle = Sketch[KHAL ? 'mortar' : 'stand']($('mortar'), s.i === 0 ? 0.45 : done / COUNT);
    $('shelf').setAttribute('aria-valuenow', done);
    $('count').textContent = s.i > 0 && s.i <= COUNT ? `${L('Sawaal', 'Question')} ${s.i} / ${COUNT}` : s.i === COUNT + 1 ? L('Aakhri page', 'Last page') : '';
    $('phoneSlot').replaceChildren(phone());
  }
  function drop(k) {
    if (calm.matches || k < 0 || k >= COUNT || !document.body.animate) return;
    const a = jars[k].getBoundingClientRect(), b = $('mortar').getBoundingClientRect();
    if (!a.width || !b.width) return;
    const f = h('div', { class: 'fly' }, Sketch.jar(k, !KHAL));
    f.style.left = a.left + 'px'; f.style.top = a.top + 'px';
    document.body.append(f);
    const x = b.left + b.width * 0.42 - a.left, y = b.top + b.height * 0.2 - a.top;
    const run = f.animate([{ transform: 'none', offset: 0 }, { transform: `translate(${x * 0.45}px, ${Math.min(-14, y * 0.1)}px) rotate(70deg)`, offset: 0.35 }, { transform: `translate(${x}px, ${y}px) rotate(190deg) scale(.6)`, offset: 1 }], { duration: 520, easing: 'cubic-bezier(.4,0,.6,1)' });
    run.onfinish = run.oncancel = () => { f.remove(); if (pestle) pestle.classList.add('grind'); };
  }

  /* ---------- one question ---------- */
  function countHint(p) { return p.max === 1 || p.soft || p.max > 5 ? '' : L(`${p.max} tak chun sakte hain`, `Pick up to ${p.max}`); }

  function option(p, o, n, refresh) {
    const [name, look, only, label] = o, one = p.max === 1;
    const input = h('input', { type: one ? 'radio' : 'checkbox', name: p.id, value: name });
    input.checked = has(s.a[p.id], name);
    const kids = [];
    if (typeof look === 'string') kids.push(h('span', { class: 'art' }, Sketch.art(look)));
    else if (look && look.heaps) kids.push(h('span', { class: 'art' }, Sketch.heaps(look.heaps)));
    else if (look && look.sample) kids.push(h('span', { class: 'sample', lang: 'hi', style: { 'font-family': look.font.f, 'font-weight': look.font.w } }, lead.title || FIELD.title));
    else if (look && look.cap) kids.push(h('span', { class: 'sample cap' }, look.cap));
    const box = h('label', { class: 'opt' }, input, kids, h('span', { class: 'name' }, label), h('span', { class: 'tick' }, Sketch.art('tick')));
    Sketch.frame(box, { seed: n + 3, r: p.look === 'chips' ? 20 : 14 });
    input.addEventListener('change', () => {
      let v = (s.a[p.id] || []).slice();
      const solo = p.opts.filter(x => x[2]).map(x => x[0]);
      if (one) v = [name];
      else if (!input.checked) v = v.filter(x => x !== name);
      else if (only) v = [name];
      else {
        v = v.filter(x => !solo.includes(x));
        if (v.length >= p.max) { input.checked = false; say(L(`Sirf ${p.max} chun sakte hain. Pehle ek hatayiye.`, `You can pick only ${p.max}. Remove one first.`)); box.classList.add('full'); setTimeout(() => box.classList.remove('full'), 260); return; }
        v.push(name);
      }
      s.a[p.id] = v;
      say(''); save(); refresh();
    });
    return box;
  }

  let msg;
  function say(t) { if (msg) msg.textContent = t; live.textContent = t; }

  function part(p, q, refresh) {
    if (p.text) {
      const id = 'f-' + p.id, shut = p.alt && !(s.a[p.id] || '').trim(), input = h(p.long ? 'textarea' : 'input', { id, type: p.long ? undefined : 'text', rows: p.alt ? 2 : p.long ? 4 : undefined, maxlength: p.max || 120, placeholder: p.ph, autocomplete: 'off' });
      input.value = s.a[p.id] || '';
      input.addEventListener('input', () => { s.a[p.id] = input.value; save(); say(''); if (p.id === 'name') $('phoneSlot').replaceChildren(phone()); });
      const box = h('div', { class: 'field' }, input);
      Sketch.frame(box, { seed: 9 });
      const label = h('label', { class: 'label', for: id }, p.text, p.small ? h('small', {}, p.small) : null);
      if (!shut) return h('div', { class: 'part' }, label, box);
      label.hidden = box.hidden = true;
      const open = h('button', { type: 'button', class: 'write', on: { click: () => {
        open.hidden = true; label.hidden = box.hidden = false;
        input.focus(); label.parentNode.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
      } } }, Sketch.art('likho'), L('Apne shabdon mein likhein', 'Write in your own words'));
      return h('div', { class: 'part' }, open, label, box);
    }
    const tip = countHint(p);
    return h('fieldset', { class: 'part' },
      h('legend', { class: p.label ? undefined : 'sr' }, p.label || q.t, p.label && tip ? h('small', {}, tip) : null),
      h('div', { class: 'opts ' + p.look }, p.opts.map((o, n) => option(p, o, n, refresh))));
  }

  function question(q) {
    const nodes = new Map();
    const refresh = () => {
      q.parts.forEach(p => {
        const n = nodes.get(p); n.hidden = !!p.when && !p.when(s.a);
        if (!p.text) n.querySelectorAll('input').forEach(x => { x.checked = has(s.a[p.id], x.value); });
      });
      $('phoneSlot').replaceChildren(phone());
    };
    q.parts.forEach(p => nodes.set(p, part(p, q, refresh)));
    const first = q.parts[0], tip = q.hint || (first.label || first.text ? '' : countHint(first));
    msg = h('p', { class: 'msg' });
    const fromCard = s.edit;
    sheet.replaceChildren(
      h('div', { class: 'body enter' }, h('h2', { tabindex: '-1' }, q.t), tip ? h('p', { class: 'hint' }, tip) : null, [...nodes.values()]),
      bar(msg, fromCard ? null : btn(L('Peeche', 'Back'), 'quiet', () => go(s.i - 1)), btn(fromCard ? L('Ho gaya', 'Done') : L('Aage', 'Next'), 'main', next)));
    q.parts.forEach(p => { nodes.get(p).hidden = !!p.when && !p.when(s.a); });
  }
  const bar = (m, a, b) => h('div', { class: 'bar' }, m, h('div', { class: 'row' }, a, b));

  function next() {
    const q = Q[s.i - 1], alt = q.parts.find(p => p.alt && (!p.when || p.when(s.a)));
    const wrote = alt && (s.a[alt.id] || '').trim();
    for (const p of q.parts) {
      if ((p.when && !p.when(s.a)) || p.soft || (wrote && !p.text)) continue;
      const v = s.a[p.id], empty = Array.isArray(v) ? !v.length : !(v || '').trim();
      if (!empty || (p.text && !p.need)) continue;
      say(p.text ? L('Yahan kuch likh dijiye.', 'Please write something here.') : p.label ? L(`"${p.label}" mein ek chuniye.`, `Pick one under "${p.label}".`) : alt ? L('Ek option chuniye, ya apne shabdon mein likhiye.', 'Pick an option, or write in your own words.') : L('Ek option chuniye.', 'Pick an option.'));
      const f = p.text ? $('f-' + p.id) : sheet.querySelector(`[name="${p.id}"]`);
      if (f) { f.focus({ preventScroll: true }); f.closest('.part').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }
      return;
    }
    const k = s.i - 1, fresh = s.i > s.far;
    s.far = Math.max(s.far, s.i);
    const to = s.edit ? REVIEW : s.i + 1; s.edit = false;
    go(to);
    if (fresh) drop(k);
  }

  /* ---------- opening ---------- */
  function intro() {
    const back = s.far > 0;
    sheet.replaceChildren(
      h('div', { class: 'body enter' },
        h('h1', { tabindex: '-1' }, lead.name ? L(`Namaste ${lead.name}, aapki videos ka apna style`, `Hello ${lead.name}, let's find your video style`) : L('Aapki videos ka apna style', 'Your own video style')),
        lead.opening ? h('p', { class: 'lede' }, lead.opening) : lead.video ? h('p', { class: 'lede' }, L(`Humne aapki video "${lead.video}" dekhi. Ab bataiye, aapki agli reel kaisi dikhni chahiye.`, `We watched your video "${lead.video}". Now tell us how your next reel should look.`)) : null,
        h('p', { class: 'lede' }, L(`${COUNT} chhote sawaal hain. Bas tap kijiye, ya chahein to apne shabdon mein likhiye.`, `${COUNT} short questions. Just tap, or write in your own words if you like.`)),
        lead.offer ? h('p', { class: 'note' }, lead.offer) : null,
        h('p', { class: 'small' }, L('Lagbhag 5 minute lagenge. Beech mein band ho jaye to jawab isi phone mein bache rahenge. Aapke jawab sirf aapki videos banane ke liye istemal honge.', 'It takes about 5 minutes. If you stop midway, your answers stay on this phone. We use them only to make your videos.'))),
      bar(h('p', { class: 'msg' }), back ? btn(L('Shuru se', 'Start again'), 'quiet', () => { s = { i: 0, a: {}, id: '', far: 0 }; s.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); go(1); }) : null,
        btn(back ? L('Jahan chhoda tha, wahin se', 'Continue') : L('Shuru karein', 'Start'), 'main', () => go(back ? Math.min(s.far + 1, REVIEW) : 1))));
  }

  /* ---------- style card ---------- */
  function shown() {
    const out = [];
    Q.forEach((q, k) => q.parts.forEach(p => {
      if (p.when && !p.when(s.a)) return;
      const v = s.a[p.id], raw = Array.isArray(v) ? v.join(', ') : (v || '').trim();
      const t = Array.isArray(v) ? v.map(x => (p.opts.find(y => y[0] === x) || [])[3] || x).join(', ') : raw;
      if (raw) out.push({ k, p, t, raw });
    }));
    return out;
  }
  const NAMES = Object.fromEntries(Object.entries({ topics: ['Vishay', 'Topics'], topicsOther: ['Aur vishay', 'Other topics'], audience: ['Dekhne wale', 'Viewers'], feel: ['Aapka andaaz', 'Your manner'], layout: ['Aapka chehra', 'Your face'], palette: ['Rang', 'Colours'], paletteOwn: ['Aapke rang', 'Your colours'], letters: ['Title ke akshar', 'Title letters'], captions: ['Captions', 'Captions'], visuals: ['Tasveerein', 'Pictures'], screen: ['Screen par', 'On screen'], pace: ['Raftaar', 'Pace'], music: ['Music', 'Music'], name: ['Naam', 'Name'], handle: ['Channel', 'Channel'], ending: ['Video ka ant', 'Ending'], bookOn: ['Number ya link', 'Number or link'], never: ['Kabhi nahi', 'Never'], raw: ['Raw video', 'Raw video'], reel: ['Pasand ki reel', 'A reel you like'], permission: ['Example ke liye', 'As an example'], more: ['Aur baat', 'Anything else'] }).map(([k, v]) => [k, L(...v)]));

  const nameOf = p => p.of ? NAMES[p.of] + L(' (aapke shabd)', ' (your words)') : NAMES[p.id];

  function review() {
    const rows = shown().map(r => h('div', { class: 'item' }, h('div', {}, h('dt', {}, nameOf(r.p)), h('dd', {}, r.t)),
      h('button', { type: 'button', class: 'edit', 'aria-label': L(nameOf(r.p) + ' badlein', 'Change ' + nameOf(r.p)), on: { click: () => { s.edit = true; go(r.k + 1); } } }, L('Badlein', 'Change'))));
    msg = h('p', { class: 'msg' });
    const send = btn(L('Haan, bhej dijiye', 'Yes, send it'), 'main', () => submit(send));
    sheet.replaceChildren(
      h('div', { class: 'body enter' },
        h('h2', { tabindex: '-1' }, L('Yeh raha aapka style card', 'Here is your style card')),
        h('p', { class: 'hint' }, L('Kuch theek na lage to badal dijiye. Phone sirf ek jhalak hai, asli video isse behtar banegi.', 'Change anything that looks wrong. The phone is only a rough idea; the real video will look better.')),
        h('div', { class: 'card' }, phone(), h('dl', {}, rows)),
        KEY || CODE ? null : h('p', { class: 'note' }, L('Yeh dekhne wala link hai. Yahan se jawab save nahi honge.', 'This is a view-only link. Answers will not be saved from here.'))),
      bar(msg, btn(L('Peeche', 'Back'), 'quiet', () => go(Q.length)), send));
  }

  async function submit(b) {
    if (!KEY && !CODE) { say(L('Is link se jawab save nahi hote. Message mein aaya poora link kholiye.', 'This link cannot save answers. Please open the full link from your message.')); return; }
    const answers = { 'Submission': s.id };
    Q.forEach(q => q.parts.forEach(p => { const r = shown().find(x => x.p === p); answers[p.col] = r ? r.raw : ''; }));
    b.disabled = true; b.textContent = L('Bhej rahe hain...', 'Sending...'); say('');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 30000);
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(CODE ? { code: CODE, answers } : { key: KEY, answers }), signal: stop.signal });
      if (!(await r.json()).ok) throw new Error('refused');
      go(THANKS);
    } catch (e) {
      b.disabled = false; b.textContent = L('Phir se bhejein', 'Try again');
      say(L('Jawab nahi pahunche. Internet dekhkar phir se bhejiye, ya kisi aur tarah bhej dijiye.', 'Your answers did not reach us. Check the internet and try again, or send them another way.'));
      if (!$('share')) { const x = btn(L('Kisi aur tarah bhejein', 'Send another way'), 'quiet', share); x.id = 'share'; b.parentNode.querySelector('.quiet').replaceWith(x); }
    } finally { clearTimeout(timer); }
  }
  async function share() {
    const text = L('Mere jawab:\n', 'My answers:\n') + shown().map(r => `${nameOf(r.p)}: ${r.t}`).join('\n');
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text); say(L('Jawab copy ho gaye. Ab message mein paste kar dijiye.', 'Answers copied. Now paste them into a message.'));
    } catch (e) { if (e.name !== 'AbortError') say(L('Copy nahi hua. Is card ka screenshot bhej dijiye.', 'Could not copy. Please send a screenshot of this card.')); }
  }

  /* One box for a raw video link. Used after the form, and on its own when the link ends in &v=1. */
  function videoBox() {
    const box = h('input', { type: 'url', inputmode: 'url', id: 'later', placeholder: 'https://drive.google.com/...', maxlength: '400', autocomplete: 'off' }), note = h('p', { class: 'msg', role: 'status' });
    const b = btn(L('Video ka link bhejein', 'Send the video link'), 'main', async () => {
      const video = box.value.trim();
      if (!/^https?:\/\/\S{4,}$/.test(video)) { note.textContent = L('Poora link daaliye, https:// se shuru hone wala.', 'Please paste the full link, starting with https://.'); box.focus(); return; }
      b.disabled = true; note.textContent = '';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ code: CODE, video }) });
        if (!(await r.json()).ok) throw new Error('refused');
        box.value = ''; note.textContent = L('Video ka link pahunch gaya. Shukriya! Ek aur ho to woh bhi bhej sakte hain.', 'Your video link has reached us. Thank you! You can send another one too.');
      } catch (e) { note.textContent = L('Link nahi pahuncha. Phir se bhejiye, ya email ke reply mein bhej dijiye.', 'The link did not reach us. Try again, or send it in a reply to our email.'); }
      b.disabled = false;
    });
    return h('div', { class: 'later' }, h('label', { for: 'later' }, L('Raw video ka link', 'Raw video link')), box, note, b);
  }
  function videoOnly() {
    sheet.replaceChildren(h('div', { class: 'body enter' },
      h('h1', { tabindex: '-1' }, L('Apni raw video bhejiye', 'Send your raw video')),
      h('p', { class: 'lede' }, L('1-2 minute ki, bina editing ke. Google Drive link sabse achha hai. Drive mein "Anyone with the link" chun lijiye, taaki hum dekh sakein.', '1-2 minutes, unedited. A Google Drive link works best. In Drive, choose "Anyone with the link" so that we can open it.')),
      videoBox()));
  }

  function thanks() {
    const li = (art, t) => h('li', {}, Sketch.art(art), h('span', {}, t));
    sheet.replaceChildren(
      h('div', { class: 'body enter' },
        h('h2', { tabindex: '-1' }, L('Shukriya! Aapke jawab pahunch gaye.', 'Thank you! Your answers have reached us.')),
        h('p', { class: 'lede' }, CODE ? (s.a.raw ? L('Raw video bhi mil gayi. Reel taiyaar hote hi email karenge.', 'We have your raw video too. We will email you when the reel is ready.') : L('Ab bas ek raw video chahiye: 1-2 minute, bina editing ki.', 'Now we only need one raw video: 1-2 minutes, unedited.')) : L('Ab jis message mein yeh link aaya tha, usi ke jawab mein yeh bhej dijiye:', 'Now reply to the message that brought you here with:')),
        CODE ? null : h('ul', { class: 'todo' }, s.a.raw ? null : li('video', L('Ek raw video, 1-2 minute ki, bina editing ke', 'One raw video, 1-2 minutes, unedited')), li('kamal', L('Logo, agar hai to', 'Your logo, if you have one'))),
        CODE && !s.a.raw ? videoBox() : null,
        h('p', { class: 'note' }, CODE ? L('Google Drive mein "Anyone with the link" chun lijiye. Link abhi na ho to baad mein hamare email ke reply mein bhej dijiye. Logo ho to woh bhi.', 'In Google Drive, choose "Anyone with the link". If you do not have the link yet, reply to our email with it later. Send your logo too, if you have one.') : L('Google Drive link sabse achha hai. WhatsApp par bhejein to Document ki tarah bhejiye, taaki quality kam na ho.', 'A Google Drive link works best. On WhatsApp, send it as a Document so the quality stays high.'))),
      bar(h('p', { class: 'msg' }), btn(L('Jawab badalne hain', 'Change my answers'), 'quiet', () => go(REVIEW)), null));
  }

  /* ---------- moving between screens ---------- */
  function render(focus) {
    document.body.classList.toggle('is-intro', s.i === 0);
    document.body.classList.toggle('is-review', s.i === REVIEW);
    stage();
    if (s.i === 0) intro(); else if (s.i <= Q.length) question(Q[s.i - 1]); else if (s.i === REVIEW) review(); else thanks();
    if (focus) { window.scrollTo(0, 0); const t = sheet.querySelector('h1, h2'); if (t) t.focus({ preventScroll: true }); }
  }
  function go(i, fromBack) {
    s.i = Math.max(0, Math.min(THANKS, i)); save();
    if (!fromBack) history.pushState({ i: s.i }, '');
    live.textContent = '';
    render(true);
  }
  addEventListener('popstate', e => { if (e.state && e.state.i != null) { s.edit = false; go(e.state.i, true); } });
  if (s.i > 0 && s.i < THANKS) s.i = 0; // reopening offers "continue"
  s.edit = false;
  history.replaceState({ i: s.i }, '');
  document.documentElement.lang = L('hi-Latn', 'en');
  document.title = L('Aapki videos ka style', 'Your video style');
  $('shelf').setAttribute('aria-label', L('Kitne sawaal ho gaye', 'Questions done'));
  if (CODE && LINK.get('v')) { s.i = 0; document.body.classList.add('is-intro'); stage(); videoOnly(); } else render(false);
})();
