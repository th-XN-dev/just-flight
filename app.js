{
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
let english = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- time of day: neighbouring pictures of the same view are mixed */
const skies = [6.2, 9, 13, 17.6, 18.7, 21.5].map(h => ({ h, img: null }));
const small = matchMedia('(max-width: 760px)').matches ? '-s' : '';
let touched = false;
function load(s) { if (s.img) return s.img; s.img = new Image(); s.img.alt = ''; s.img.src = `img/sky-${String(s.h).replace('.', '-')}${small}.webp`; return s.img; }
for (const s of skies) $('sky').append(load(s));
function showHour(h) {
  let i = skies.findIndex((s, k) => k === skies.length - 1 || h < skies[k + 1].h);
  const next = skies[i + 1], t = next ? (h - skies[i].h) / (next.h - skies[i].h) : 0;
  skies.forEach((s, k) => { s.img.style.opacity = k === i ? 1 : k === i + 1 ? t : 0; });
  const m = Math.round(h * 60), text = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  $('time').textContent = text; $('hour').setAttribute('aria-valuetext', text);
}
$('hour').addEventListener('input', e => { touched = true; showHour(+e.target.value); });
const ready = s => s.img.decode().catch(() => {});
showHour(13);
/* once, on arrival: the afternoon passes into dusk */
if (!calm) Promise.all([skies[2], skies[3], skies[4]].map(ready)).then(() => {
  const from = performance.now() + 900, length = 4200;
  const step = now => {
    if (touched) return;
    const t = Math.min(1, Math.max(0, (now - from) / length)), k = t * t * (3 - 2 * t), h = 13 + (18.7 - 13) * k;
    $('hour').value = h; showHour(h); if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

/* ---- aircraft: figures from the flight data of the game */
const jets = [
  { id: 'kestrel', name: 'Kestrel', level: 1, price: 0, award: false, top: 776, stall: 139, climb: 1.10, roll: 240,
    role: 'Universal pilotaj qiruvchisi', roleEn: 'All-round display fighter',
    text: 'Muvozanatli va itoatkor. Kreyser tezligidan sirtmoq qilishga kuchi yetadi, bochkani aniq to‘xtatishga yengil.',
    textEn: 'Balanced and honest. Strong enough to loop from cruise speed, light enough to stop a roll on a mark.' },
  { id: 'swift', name: 'Swift', level: 2, price: 600, award: false, top: 573, stall: 116, climb: 0.80, roll: 280,
    role: 'Yengil pilotaj samolyoti', roleEn: 'Aerobatic light jet',
    text: 'Keng qanot va kam og‘irlik. Tor buriladi va sekin ucha oladi, lekin uzoq ko‘tarilishda kuchi yetmaydi.',
    textEn: 'Broad, gently swept wings and little weight. Turns tightly and flies slowly, but runs out of power in long climbs.' },
  { id: 'tusk', name: 'Tusk', level: 3, price: 1200, award: false, top: 546, stall: 123, climb: 0.70, roll: 185,
    role: 'Zarbachi samolyot', roleEn: 'Strike aircraft',
    text: 'Mustahkam va barqaror. Og‘ir qurol ko‘taradi, lekin sekinroq.',
    textEn: 'Tough and steady. Carries heavy weapons, but is slower.' },
  { id: 'halberd', name: 'Halberd', level: 4, price: 1800, award: false, top: 1069, stall: 157, climb: 1.20, roll: 210,
    role: 'Tezkor tutuvchi', roleEn: 'High-speed interceptor',
    text: 'Uzun burun, o‘tkir qanot va og‘irligidan katta tortish. To‘g‘ri chiziq va tik parvozda tengsiz, burilishi keng.',
    textEn: 'Long nose, sharp wings and more thrust than weight. Unbeatable in a straight line and in the vertical, wide in the turn.' },
  { id: 'bulwark', name: 'Bulwark', level: 5, price: 2800, award: false, top: 721, stall: 136, climb: 1.11, roll: 195,
    role: 'Og‘ir qiruvchi', roleEn: 'Heavy fighter',
    text: 'Kuchli dvigatel, katta qanot va ko‘p qurol. Burilishga shoshilmaydi.',
    textEn: 'Strong engine, large wing and plenty of weapons. Takes its time to turn.' },
  { id: 'lynx', name: 'Lynx', level: 6, price: 3400, award: false, top: 704, stall: 112, climb: 1.13, roll: 265,
    role: 'Ko‘p vazifali qiruvchi', roleEn: 'Multirole fighter',
    text: 'Oldingi kichik qanotli delta. Katta burchaklarda ham boshqaruvni yo‘qotmaydi.',
    textEn: 'A delta with canards that keeps control at high angles.' },
  { id: 'nimbus', name: 'Nimbus', level: 8, price: 5000, award: true, top: 764, stall: 107, climb: 1.28, roll: 300,
    role: 'Tajriba qiruvchisi', roleEn: 'Experimental fighter',
    text: 'Oldinga qaragan qanot. Eng chaqqon samolyot, ammo zarbaga chidamsizroq.',
    textEn: 'Forward-swept wing. The most agile of all, but less able to take hits.' },
  { id: 'vesper', name: 'Vesper', level: 10, price: 7000, award: true, top: 873, stall: 114, climb: 1.38, roll: 235,
    role: 'Tajriba tutib oluvchisi', roleEn: 'Experimental interceptor',
    text: 'Gorizontal dumsiz, juda tez samolyot. Tezlikni yaxshi saqlaydi.',
    textEn: 'A very fast aircraft without a tailplane. Holds its speed well.' }
];
const words = {
  uz: { top: 'Eng katta tezlik', climb: 'Tortish / og‘irlik', roll: 'Kren tezligi', stall: 'Uzilish tezligi', level: (l, c) => c ? `${l}-darajada ${c.toLocaleString('ru')} tangaga ochiladi` : 'Boshidan ochiq', award: ', maxsus mukofot bilan' },
  en: { top: 'Top speed', climb: 'Thrust / weight', roll: 'Roll rate', stall: 'Stall speed', level: (l, c) => c ? `Opens at level ${l} for ${c.toLocaleString('en')} coins` : 'Yours from the start', award: ', with a special award' }
};
let jet = 5;
const best = k => Math.max(...jets.map(j => j[k]));
jets.forEach((j, i) => {
  const b = el('button', j.name); b.type = 'button'; b.setAttribute('role', 'radio');
  b.addEventListener('click', () => choose(i));
  b.addEventListener('pointerenter', () => picture(i));
  $('picker').append(b);
});
$('picker').addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
  e.preventDefault(); choose((jet + d + jets.length) % jets.length); $('picker').children[jet].focus();
});
function picture(i) {
  let img = $('stage').querySelector(`[data-i="${i}"]`);
  if (!img) { img = new Image(); img.dataset.i = i; img.src = `img/jet-${jets[i].id}.webp`; $('stage').append(img); }
  return img;
}
function choose(i) {
  jet = i; const j = jets[i], w = words[english ? 'en' : 'uz'], img = picture(i);
  img.alt = `${j.name}: ${english ? j.roleEn : j.role}`;
  img.decode().catch(() => {}).then(() => { if (jet === i) for (const o of $('stage').children) { o.classList.toggle('on', o === img); if (o !== img) o.alt = ''; } });
  $('jet-name').textContent = j.name; $('jet-role').textContent = english ? j.roleEn : j.role; $('jet-text').textContent = english ? j.textEn : j.text;
  $('jet-figures').replaceChildren(...[['top', `${j.top} kt`], ['climb', j.climb.toFixed(2)], ['roll', `${j.roll}°/s`], ['stall', `${j.stall} kt`]].map(([k, v]) => {
    const row = el('div'), bar = el('i'); bar.style.setProperty('--v', `${j[k] / best(k) * 100}%`); row.append(el('dt', w[k]), el('dd', v), bar); return row;
  }));
  $('jet-gate').textContent = w.level(j.level, j.price) + (j.award ? w.award : '');
  [...$('picker').children].forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
}

/* ---- keys */
const keys = [
  ['Burun yuqoriga / pastga', 'Nose up / down', 'S / W'], ['Chapga / o‘ngga og‘ish', 'Roll left / right', 'A / D'], ['Rul', 'Rudder', 'Q / E'],
  ['Tortishni oshirish / kamaytirish', 'Thrust up / down', 'Shift / Ctrl'], ['Forsaj', 'Afterburner', 'Probel', 'Space'], ['Shassi', 'Landing gear', 'L'], ['Tutun', 'Smoke', 'X'],
  ['Kabina / orqa ko‘rinish', 'Cockpit / chase view', 'C'], ['To‘p', 'Gun', 'F'], ['Raketa', 'Missile', 'G'], ['Qurolni almashtirish', 'Next weapon', 'Z'], ['Keyingi nishon', 'Next target', 'Tab'],
  ['Himoya vositalari', 'Countermeasures', 'B'], ['Pauza', 'Pause', 'Esc']
];
const showKeys = () => $('keys').replaceChildren(...keys.map(([uz, en, k, kEn]) => { const d = el('div'); d.append(el('dt', english ? en : uz), el('dd', english && kEn || k)); return d; }));

/* ---- downloads: names, sizes and sums come from downloads.js */
const system = /Win/.test(navigator.userAgent) ? 'win' : /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints < 2 ? 'mac' : null;
const size = b => `${english ? (b / 1e6).toFixed(0) : (b / 1e6).toFixed(0)} MB`;
function showDownloads() {
  $('version').textContent = RELEASE.version;
  for (const a of document.querySelectorAll('[data-file]')) {
    const f = RELEASE[a.dataset.file]; a.lastElementChild.textContent = f ? `${f.name.split('.').pop().toUpperCase()}, ${size(f.bytes)}` : english ? 'In preparation' : 'Tayyorlanmoqda';
    if (f) a.href = RELEASE.base + f.name; else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
  }
  for (const c of document.querySelectorAll('[data-sum]')) c.textContent = RELEASE[c.dataset.sum]?.sha256 ?? '';
  const f = system && RELEASE[system]; if (!f) return;
  const name = system === 'mac' ? 'macOS' : 'Windows'; $('main-get').querySelector('b').textContent = english ? `Download for ${name}` : `${name} uchun yuklash`;
  $('main-note').textContent = `${size(f.bytes)}, ${english ? 'free' : 'bepul'}`;
}

/* ---- language: Uzbek is written in the page, English beside it */
const store = { get: () => { try { return localStorage.getItem('jf-lang'); } catch { return null; } }, set: v => { try { localStorage.setItem('jf-lang', v); } catch { } } };
function language(en) {
  english = en; document.documentElement.lang = en ? 'en' : 'uz';
  for (const e of document.querySelectorAll('[data-en]')) { e.dataset.uz ??= e.textContent; e.textContent = en ? e.dataset.en : e.dataset.uz; }
  for (const e of document.querySelectorAll('[data-en-alt]')) { e.dataset.uzAlt ??= e.alt; e.alt = en ? e.dataset.enAlt : e.dataset.uzAlt; }
  for (const e of document.querySelectorAll('[data-en-label]')) { e.dataset.uzLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', en ? e.dataset.enLabel : e.dataset.uzLabel); }
  $('lang').textContent = en ? 'O‘zbekcha' : 'English'; $('lang').lang = en ? 'uz' : 'en';
  choose(jet); showKeys(); showDownloads();
}
$('lang').addEventListener('click', () => { language(!english); store.set(english ? 'en' : 'uz'); });
language(store.get() === 'en');
}
