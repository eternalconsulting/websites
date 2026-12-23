/* One question per screen. Answers stay on this phone until the person sends them.
   The save key comes from the private link (#k=...), never from this file. */
(function () {
  'use strict';
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzF7xGVxSkKODa1XR7Rq6fibxNw_0rpY4MS3P5CIZOfbMNyJ9SvKoerOGuMmxVAlPf6Lg/exec';
  const STORE = 'reel-style-v1';
  const KEY = new URLSearchParams(location.hash.slice(1)).get('k') || '';

  const PALETTES = {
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
  const CAPTIONS = {
    'Poori Hindi': 'फल और दूध, एक साथ नहीं',
    'Hindi + English': 'Fruit और दूध, एक साथ नहीं',
    'Hinglish': 'Fruit aur doodh, ek saath nahi',
    'English': 'Fruit and milk, not together'
  };
  const VISUAL_ART = { 'Haath ki drawing': 'drawing', 'Asli photo aur video': 'photo', 'Purana granth': 'granth', 'Saaf icons': 'icons' };
  const CHANGE = ['Colours', 'Captions', 'Shlok', 'Photo aur drawing', 'Speed', 'Music'];

  /* An optional box under the fixed options. Writing here counts as an answer. */
  const write = (of, col, ph, when) => ({ id: of + 'Words', of, col: col + ': own words', text: 'Apne shabdon mein', small: 'Chahein to', ph: 'Jaise: ' + ph, long: true, max: 400, alt: true, when });

  const Q = [
    { t: 'Aapki videos zyadatar kis baare mein hoti hain?', parts: [
      { id: 'topics', col: 'Topics', max: 3, look: 'tiles', opts: [['Khaan-paan', 'khana'], ['Skin aur baal', 'skin'], ['Digestion', 'pet'], ['Mahila swasthya', 'kamal'], ['Dincharya', 'suraj'], ['Jadi-booti', 'buti'], ['Shlok aur granth', 'granth'], ['Kuch aur', 'likho']] },
      { id: 'topicsOther', col: 'Topics: other', text: 'Kis baare mein?', need: true, when: a => has(a.topics, 'Kuch aur') }] },
    { t: 'Aapki videos zyadatar kaun dekhta hai?', parts: [
      { id: 'audience', col: 'Audience', max: 2, look: 'tiles', opts: [['Mere patients', 'mareez'], ['Young log', 'yuva'], ['Parents aur parivar', 'parivar'], ['Bade-buzurg', 'bade'], ['Ayurveda students', 'chhatra'], ['Pata nahi', 'pata', true]] },
      write('audience', 'Audience', 'nayi maayein')] },
    { t: 'Videos mein aap kaise lagna chahenge?', parts: [
      { id: 'feel', col: 'Personality', max: 2, look: 'tiles', opts: [['Bharosemand doctor', 'doctor'], ['Khayal rakhne wale dost', 'dost'], ['Shaant guru', 'guru'], ['Energetic teacher', 'teacher'], ['Modern expert', 'modern']] },
      write('feel', 'Personality', 'ghar ke bade jaisa apnapan')] },
    { t: 'Teen versions mein se kaunsa sabse achha laga?', hint: 'Wahi teen videos jo aapko WhatsApp par bheji hain.', parts: [
      { id: 'version', col: 'Favourite version', max: 1, look: 'tiles tall', opts: [['1 · Gulabi', 'v1'], ['2 · Kaagaz wala', 'v2'], ['3 · Maroon', 'v3'], ['Abhi dekhe nahi', 'vNa']] },
      { id: 'liked', col: 'Liked in it', label: 'Usmein kya achha laga?', soft: true, max: 6, look: 'chips', opts: CHANGE.map(x => [x]), clash: 'change', when: seenOne },
      { id: 'change', col: 'Change in it', label: 'Aur kya badalna chahiye?', soft: true, max: 6, look: 'chips', opts: CHANGE.map(x => [x]), clash: 'liked', when: seenOne },
      write('version', 'Favourite version', '2 ka title, 3 ki photos')] },
    { t: 'Kaunse rang aapke lagte hain?', hint: 'Chuniye aur phone mein dekhiye.', parts: [
      { id: 'palette', col: 'Colours', max: 1, look: 'tiles', opts: Object.keys(PALETTES).map(n => [n, { heaps: [PALETTES[n].bg, PALETTES[n].acc, PALETTES[n].card, PALETTES[n].ink] }]).concat([['Mere apne colours', 'likho']]) },
      { id: 'paletteOwn', col: 'Colours: own', text: 'Kaunse colours?', ph: 'Jaise: hara aur safed', need: true, when: a => has(a.palette, 'Mere apne colours') },
      write('palette', 'Colours', 'thoda halka hara', a => !has(a.palette, 'Mere apne colours'))] },
    { t: 'Title ke akshar kaise hon?', parts: [
      { id: 'letters', col: 'Title letters', max: 1, look: 'rows', opts: Object.keys(LETTERS).map(n => [n, { sample: 'दूध और फल?', font: LETTERS[n] }]) },
      write('letters', 'Title letters', 'akshar thode mote hon')] },
    { t: 'Neeche captions kis bhasha mein hon?', parts: [
      { id: 'captions', col: 'Caption language', max: 1, look: 'rows', opts: Object.keys(CAPTIONS).map(n => [n, { cap: CAPTIONS[n] }]) },
      write('captions', 'Caption language', 'mushkil shabd Hindi mein')] },
    { t: 'Video mein kaisi tasveerein aayein?', parts: [
      { id: 'visuals', col: 'Visual style', max: 2, look: 'tiles', opts: Object.keys(VISUAL_ART).map(n => [n, VISUAL_ART[n]]) },
      write('visuals', 'Visual style', 'meri clinic ki photos')] },
    { t: 'Jab aap shlok bolein, to screen par kya dikhe?', parts: [
      { id: 'shlok', col: 'Shlok display', max: 1, look: 'tiles', opts: [['Shlok, matlab aur granth ka naam', 'shlokFull'], ['Sirf aasaan matlab', 'shlokMatlab'], ['Main shlok kam bolti hoon', 'shlokKam']] },
      write('shlok', 'Shlok display', 'shlok bada, matlab chhota')] },
    { t: 'Video ki raftaar aur music?', parts: [
      { id: 'pace', col: 'Pace', label: 'Raftaar', max: 1, look: 'three', opts: [['Shaant', 'dheere'], ['Beech ki', 'beech'], ['Josh wali', 'josh']] },
      { id: 'music', col: 'Music', label: 'Music', max: 1, look: 'tiles', opts: [['Bansuri aur sitar', 'bansuri'], ['Halka piano', 'piano'], ['Modern beat', 'beat'], ['Music nahi', 'chup']] },
      write('music', 'Pace and music', 'shuru mein tez, phir shaant')] },
    { t: 'Aapka naam, aur video ka ant', parts: [
      { id: 'name', col: 'Name on video', text: 'Video par naam kaise likhein?', ph: 'Jaise: Dr. Asha Sharma, BAMS', need: true, max: 60 },
      { id: 'handle', col: 'Handle', text: 'Instagram ya YouTube ka naam', small: 'Dikhana ho to', ph: '@aapka_naam', max: 60 },
      { id: 'ending', col: 'Ending', label: 'Video ke ant mein kya kahein?', max: 2, look: 'tiles', opts: [['Follow ya subscribe karein', 'follow'], ['Save aur share karein', 'save'], ['Comment mein poochhein', 'comment'], ['Appointment lein', 'book']] },
      write('ending', 'Ending', 'WhatsApp number dikhayein')] },
    { t: 'Aapki videos mein kya kabhi nahi hona chahiye?', hint: 'Jitne chahein, utne chuniye.', parts: [
      { id: 'never', col: 'Never use', max: 9, look: 'chips', opts: [['Tez music'], ['Bahut saare emojis'], ['Chamakta hua text'], ['Chehre par zoom'], ['Darane wali baatein'], ['Pakka ilaaj ka vaada'], ['Doosron ki stock photos'], ['Bahut saare rang'], ['Sab theek hai', null, true]] },
      { id: 'neverOther', col: 'Never use: other', text: 'Apne shabdon mein', small: 'Chahein to', ph: 'Jaise: screen par bahut saara text', long: true, max: 400, of: 'never', alt: true }] },
    { t: 'Teen chhoti baatein aur', hint: 'Teeno aapki marzi par hain. Seedha aage bhi badh sakte hain.', extra: true, parts: [
      { id: 'reel', col: 'Reel they like', text: 'Koi reel jiski editing aapko pasand ho', small: 'Link paste kijiye', ph: 'https://', max: 300 },
      { id: 'permission', col: 'OK to show as example', label: 'Aapki reel post hone ke baad, kya hum uska link doosre creators ko dikha sakte hain?', soft: true, max: 1, look: 'chips', opts: [['Haan, dikha sakte hain'], ['Nahi'], ['Baad mein bataungi']] },
      { id: 'more', col: 'Anything else', text: 'Kuch aur batana chahein?', small: 'Jo bhi mann mein ho, yahan likh dijiye', long: true, max: 1000 }] }
  ];
  const COUNT = 12, REVIEW = Q.length + 1, THANKS = REVIEW + 1; // 0 is the opening screen

  function has(v, x) { return Array.isArray(v) && v.includes(x); }
  function seenOne(a) { return Array.isArray(a.version) && a.version.length > 0 && !has(a.version, 'Abhi dekhe nahi'); }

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
    const a = s.a, P = PALETTES[(a.palette || [])[0]], L = LETTERS[(a.letters || [])[0]];
    const style = {};
    if (P) Object.assign(style, { '--pbg': P.bg, '--pink': P.ink, '--pacc': P.acc, '--pcard': P.card });
    if (L) Object.assign(style, { '--pfont': L.f, '--pweight': L.w });
    const cap = CAPTIONS[(a.captions || [])[0]] || CAPTIONS['Hindi + English'];
    const vis = (a.visuals || [])[0];
    const motif = h('div', { class: 'p-motif' }, Sketch.art(vis ? VISUAL_ART[vis] : 'khana'));
    const el = h('div', { class: 'phone', style },
      h('div', { class: 'screen' },
        h('div', { class: 'p-title', lang: 'hi' }, 'दूध और फल?'), motif,
        h('div', { class: 'p-person' }, Sketch.art('speaker')),
        h('div', { class: 'p-foot' }, h('div', { class: 'p-cap' }, h('span', {}, cap)),
          a.name ? h('div', { class: 'p-name' }, h('span', {}, a.name)) : null)));
    Sketch.frame(el, { r: 16, width: 2.2, seed: 4 });
    return el;
  }

  /* ---------- shelf and mortar ---------- */
  const jars = Sketch.jars.map((_, i) => h('span', { class: 'jar' }, Sketch.jar(i)));
  const plank = () => Sketch.make([['l', 2, 3, 298, 3]], [300, 6], { width: 2.4 });
  $('shelf').append(...jars.slice(0, 6), Object.assign(plank(), {}), ...jars.slice(6), plank());
  $('shelf').querySelectorAll(':scope > svg').forEach(x => { x.classList.add('plank'); x.setAttribute('preserveAspectRatio', 'none'); });
  let pestle;
  function stage() {
    const done = Q.slice(0, COUNT).filter((q, k) => k < s.far && answered(q)).length;
    jars.forEach((j, k) => { j.classList.toggle('done', k < s.far); j.classList.toggle('now', k === s.i - 1); });
    pestle = Sketch.mortar($('mortar'), s.i === 0 ? 0.45 : done / COUNT);
    $('shelf').setAttribute('aria-valuenow', done);
    $('count').textContent = s.i > 0 && s.i <= COUNT ? `Sawaal ${s.i} / ${COUNT}` : s.i === COUNT + 1 ? 'Aakhri page' : '';
    $('phoneSlot').replaceChildren(phone());
  }
  function drop(k) {
    if (calm.matches || k < 0 || k >= COUNT || !document.body.animate) return;
    const a = jars[k].getBoundingClientRect(), b = $('mortar').getBoundingClientRect();
    if (!a.width || !b.width) return;
    const f = h('div', { class: 'fly' }, Sketch.jar(k));
    f.style.left = a.left + 'px'; f.style.top = a.top + 'px';
    document.body.append(f);
    const x = b.left + b.width * 0.42 - a.left, y = b.top + b.height * 0.2 - a.top;
    const run = f.animate([{ transform: 'none', offset: 0 }, { transform: `translate(${x * 0.45}px, ${Math.min(-14, y * 0.1)}px) rotate(70deg)`, offset: 0.35 }, { transform: `translate(${x}px, ${y}px) rotate(190deg) scale(.6)`, offset: 1 }], { duration: 520, easing: 'cubic-bezier(.4,0,.6,1)' });
    run.onfinish = run.oncancel = () => { f.remove(); if (pestle) pestle.classList.add('grind'); };
  }

  /* ---------- one question ---------- */
  function countHint(p) { return p.max === 1 || p.soft || p.max > 5 ? '' : `${p.max} tak chun sakte hain`; }

  function option(p, o, n, refresh) {
    const [name, look, only] = o, one = p.max === 1;
    const input = h('input', { type: one ? 'radio' : 'checkbox', name: p.id, value: name });
    input.checked = has(s.a[p.id], name);
    const kids = [];
    if (typeof look === 'string') kids.push(h('span', { class: 'art' }, Sketch.art(look)));
    else if (look && look.heaps) kids.push(h('span', { class: 'art' }, Sketch.heaps(look.heaps)));
    else if (look && look.sample) kids.push(h('span', { class: 'sample', lang: 'hi', style: { 'font-family': look.font.f, 'font-weight': look.font.w } }, look.sample));
    else if (look && look.cap) kids.push(h('span', { class: 'sample cap' }, look.cap));
    const box = h('label', { class: 'opt' }, input, kids, h('span', { class: 'name' }, name), h('span', { class: 'tick' }, Sketch.art('tick')));
    Sketch.frame(box, { seed: n + 3, r: p.look === 'chips' ? 20 : 14 });
    input.addEventListener('change', () => {
      let v = (s.a[p.id] || []).slice();
      const solo = p.opts.filter(x => x[2]).map(x => x[0]);
      if (one) v = [name];
      else if (!input.checked) v = v.filter(x => x !== name);
      else if (only) v = [name];
      else {
        v = v.filter(x => !solo.includes(x));
        if (v.length >= p.max) { input.checked = false; say(`Sirf ${p.max} chun sakte hain. Pehle ek hatayiye.`); box.classList.add('full'); setTimeout(() => box.classList.remove('full'), 260); return; }
        v.push(name);
      }
      s.a[p.id] = v;
      if (p.clash && has(s.a[p.clash], name)) s.a[p.clash] = s.a[p.clash].filter(x => x !== name);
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
      } } }, Sketch.art('likho'), 'Apne shabdon mein likhein');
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
      bar(msg, fromCard ? null : btn('Peeche', 'quiet', () => go(s.i - 1)), btn(fromCard ? 'Ho gaya' : 'Aage', 'main', next)));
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
      say(p.text ? 'Yahan kuch likh dijiye.' : p.label ? `"${p.label}" mein ek chuniye.` : alt ? 'Ek option chuniye, ya apne shabdon mein likhiye.' : 'Ek option chuniye.');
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
        h('h1', { tabindex: '-1' }, 'Aapki videos ka apna style'),
        h('p', { class: 'lede' }, `${COUNT} chhote sawaal hain. Bas tap kijiye, ya chahein to apne shabdon mein likhiye. Aapki pasand saath-saath dikhti jayegi.`),
        h('p', { class: 'small' }, 'Lagbhag 5 minute lagenge. Beech mein band ho jaye to jawab isi phone mein bache rahenge.')),
      bar(h('p', { class: 'msg' }), back ? btn('Shuru se', 'quiet', () => { s = { i: 0, a: {}, id: '', far: 0 }; s.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); go(1); }) : null,
        btn(back ? 'Jahan chhoda tha, wahin se' : 'Shuru karein', 'main', () => go(back ? Math.min(s.far + 1, REVIEW) : 1))));
  }

  /* ---------- style card ---------- */
  function shown() {
    const out = [];
    Q.forEach((q, k) => q.parts.forEach(p => {
      if (p.when && !p.when(s.a)) return;
      const v = s.a[p.id], t = Array.isArray(v) ? v.join(', ') : (v || '').trim();
      if (t) out.push({ k, p, t });
    }));
    return out;
  }
  const NAMES = { topics: 'Vishay', topicsOther: 'Aur vishay', audience: 'Dekhne wale', feel: 'Aapka andaaz', version: 'Pasandida version', liked: 'Achha laga', change: 'Badalna hai', palette: 'Rang', paletteOwn: 'Aapke rang', letters: 'Title ke akshar', captions: 'Captions', visuals: 'Tasveerein', shlok: 'Shlok', pace: 'Raftaar', music: 'Music', name: 'Naam', handle: 'Channel', ending: 'Video ka ant', never: 'Kabhi nahi', reel: 'Pasand ki reel', permission: 'Example ke liye', more: 'Aur baat' };

  const nameOf = p => p.of ? NAMES[p.of] + ' (aapke shabd)' : NAMES[p.id];

  function review() {
    const rows = shown().map(r => h('div', { class: 'item' }, h('div', {}, h('dt', {}, nameOf(r.p)), h('dd', {}, r.t)),
      h('button', { type: 'button', class: 'edit', 'aria-label': nameOf(r.p) + ' badlein', on: { click: () => { s.edit = true; go(r.k + 1); } } }, 'Badlein')));
    msg = h('p', { class: 'msg' });
    const send = btn('Haan, bhej dijiye', 'main', () => submit(send));
    sheet.replaceChildren(
      h('div', { class: 'body enter' },
        h('h2', { tabindex: '-1' }, 'Yeh raha aapka style card'),
        h('p', { class: 'hint' }, 'Kuch theek na lage to badal dijiye. Phone sirf ek jhalak hai, asli video isse behtar banegi.'),
        h('div', { class: 'card' }, phone(), h('dl', {}, rows)),
        KEY ? null : h('p', { class: 'note' }, 'Yeh dekhne wala link hai. Yahan se jawab save nahi honge.')),
      bar(msg, btn('Peeche', 'quiet', () => go(Q.length)), send));
  }

  async function submit(b) {
    if (!KEY) { say('Is link se jawab save nahi hote. Poora link WhatsApp se kholiye.'); return; }
    const answers = { 'Submission': s.id };
    Q.forEach(q => q.parts.forEach(p => { const r = shown().find(x => x.p === p); answers[p.col] = r ? r.t : ''; }));
    b.disabled = true; b.textContent = 'Bhej rahe hain...'; say('');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 30000);
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: KEY, answers }), signal: stop.signal });
      if (!(await r.json()).ok) throw new Error('refused');
      go(THANKS);
    } catch (e) {
      b.disabled = false; b.textContent = 'Phir se bhejein';
      say('Jawab nahi pahunche. Internet dekhkar phir se bhejiye, ya WhatsApp par bhej dijiye.');
      if (!$('share')) { const x = btn('WhatsApp par bhejein', 'quiet', share); x.id = 'share'; b.parentNode.querySelector('.quiet').replaceWith(x); }
    } finally { clearTimeout(timer); }
  }
  async function share() {
    const text = 'Mere jawab:\n' + shown().map(r => `${nameOf(r.p)}: ${r.t}`).join('\n');
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text); say('Jawab copy ho gaye. Ab WhatsApp par paste kar dijiye.');
    } catch (e) { if (e.name !== 'AbortError') say('Copy nahi hua. Is card ka screenshot bhej dijiye.'); }
  }

  function thanks() {
    const li = (art, t) => h('li', {}, Sketch.art(art), h('span', {}, t));
    sheet.replaceChildren(
      h('div', { class: 'body enter' },
        h('h2', { tabindex: '-1' }, 'Shukriya! Aapke jawab pahunch gaye.'),
        h('p', { class: 'lede' }, 'Ab bas yeh cheezein WhatsApp par bhej dijiye:'),
        h('ul', { class: 'todo' }, li('link', 'Aapke channel ya Instagram ka link'), li('kamal', 'Logo, agar hai to'), li('video', 'Is reel ki original recording'), li('photo', 'Do aur raw clips, 1-2 minute ki')),
        h('p', { class: 'note' }, 'Videos ko WhatsApp par Document ki tarah bhejiye, taaki quality kam na ho.')),
      bar(h('p', { class: 'msg' }), btn('Jawab badalne hain', 'quiet', () => go(REVIEW)), null));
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
  render(false);
})();
