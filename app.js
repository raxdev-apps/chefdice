/* ChefDice (ex »Kaj skuhati zdaj?«) — app (vanilla JS, no build). Data: data/*.json, texts: i18n/<lang>.json (lazy per language).
   Art: icons.svg (sprite, injected inline), art.js (Mascot + Fx canvas particles). */
'use strict';
const APP_VERSION = '3.0.1';
const UNLOCK_ALL = true; // true = all Pro features open for everyone; set to false to restore Free/€1 tiers (hook: Tier.set → Stripe)
const LANGS = [['sl', '🇸🇮', 'Slovenščina'], ['en', '🇬🇧', 'English'], ['hr', '🇭🇷', 'Hrvatski'], ['de', '🇩🇪', 'Deutsch'], ['es', '🇪🇸', 'Español'], ['it', '🇮🇹', 'Italiano'], ['fr', '🇫🇷', 'Français']];
const THEMES_PLAY = ['apricot', 'mint', 'night', 'contrast', 'winter'], THEMES_PRO = ['stone', 'olive', 'ink'];
const THC = { apricot: '#ea580c', mint: '#047857', night: '#f472b6', contrast: '#ffd60a', winter: '#1d4ed8', stone: '#1f1f22', olive: '#4d5d33', ink: '#e8dcc4' };
const isPro = () => P.look === 'pro';
const THEMES = new Proxy([], { get: (_, k) => { const a = isPro() ? THEMES_PRO : THEMES_PLAY; const v = a[k]; return typeof v === 'function' ? v.bind(a) : v; } }); // active look's themes
const curTheme = () => isPro() ? P.ptheme : P.theme;
const thNames = () => isPro() ? t('thPro') : t('th');
const DISH = ['🍳', '🍲', '🥗']; // emoji fallback only
const LIQ = new Set(['mleko', 'smetana', 'pasata']);
const RM = matchMedia('(prefers-reduced-motion: reduce)');

/* ===== state (localStorage key 'ksz'; Supabase/Stripe hook: save()) ===== */
const dl = (navigator.language || 'sl').slice(0, 2);
const P = Object.assign({ pro: false, theme: 'contrast', lang: LANGS.some(x => x[0] === dl) ? dl : 'en', favs: [], shop: [], xp: 0, streak: 0, lastDay: '', units: 'metric', serv: 2, sound: 0, rollDay: '', rolls: 0, look: 'play', ptheme: 'stone', diet: 'all', avoid: [], goals: [], pantry: [], onb: 0 },
  JSON.parse(localStorage.getItem('ksz') || '{}'));
P.favs = P.favs.map(x => typeof x === 'number' ? 'r' + String(x + 1).padStart(3, '0') : x); // migrate v2 numeric ids
if (UNLOCK_ALL) P.pro = true;
const save = () => { try { localStorage.setItem('ksz', JSON.stringify(P)); } catch (e) {} };
const S = { view: 'land', sel: [], q: '', f: { diet: 'all', avoid: [], meals: [], fast: 0 }, goals: [], res: [], shown: new Set(), tab: 'fav', cook: null, ci: 0, tm: { left: 0, total: 0, iv: null }, last: null, anim: 0, relax: [], vtIng: 0, vtCard: '' };
const Tier = { set(v) { P.pro = v; save(); closeModal(); render(); toast(v ? 'Pro ✓' : t('free')); } };

/* ===== i18n (lazy) ===== */
const cache = {}; let T = null, RT = null;
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
async function loadLang(l) {
  if (!cache[l]) cache[l] = Promise.all([getJSON(`i18n/ui.${l}.json`), getJSON(`i18n/recipes.${l}.json`)]);
  const [u, r] = await cache[l]; T = u; RT = r; P.lang = l;
  const m = u.ui._meta, de = document.documentElement;
  de.lang = l; de.dir = m.dir; document.title = m.title;
  const d = document.querySelector('meta[name=description]'); if (d) d.content = u.ui.tag;
}
const t = k => (T && T.ui[k] !== undefined ? T.ui[k] : k);
const tf = (k, o) => t(k).replace(/\{(\w)\}/g, (_, x) => o[x]);
const nm = i => (T && T.ing[i]) || i;
const em = i => (Engine.ing[i] ? Engine.ing[i].e : '🍽️');
const ttl = r => RT[r.id][0], stp = r => RT[r.id][1];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = () => new Intl.NumberFormat(P.lang, { maximumFractionDigits: 1 });

/* ===== illustrations: icons.svg sprite (inlined once), emoji = fallback ===== */
const SPR = new Set();
async function loadSprite() {
  try {
    const s = await fetch('icons.svg').then(r => r.ok ? r.text() : '');
    if (!s.includes('<symbol')) return;
    const d = document.createElement('div'); d.id = 'sprite'; d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;inline-size:0;block-size:0;overflow:hidden'; d.innerHTML = s; document.body.prepend(d);
    d.querySelectorAll('symbol').forEach(x => SPR.add(x.id));
  } catch (e) {}
}
const vtn = n => n ? ` style="view-transition-name:${n}"` : '';
/** ingredient illustration (or emoji fallback); n = optional view-transition-name */
const ic = (i, c = '', n = '') => SPR.has('i-' + i) ? `<svg class="ic ${c}" aria-hidden="true" focusable="false"${vtn(n)}><use href="#${isPro() ? 'l' : 'i'}-${i}"/></svg>` : `<span class="emo ${c}" aria-hidden="true"${vtn(n)}>${em(i)}</span>`;
const dish = (k, c = '', n = '') => SPR.has('d-' + k) ? `<svg class="ic ${c}" aria-hidden="true" focusable="false"${vtn(n)}><use href="#${isPro() ? 'ld' : 'd'}-${k}"/></svg>` : `<span class="emo ${c}" aria-hidden="true"${vtn(n)}>${DISH[k]}</span>`;
/** recipe illustration (dish type × ingredient colours × ingredient icons), both looks */
const art = (r, c = '', n = '') => `<span class="art-w ${c}"${vtn(n)}>${RecipeArt(r, isPro(), isPro() ? 'l' : 'i')}</span>`;
const uic = (k, fb) => SPR.has('u-' + k) ? `<svg class="ic ${k === 'dice' ? '' : 'ui'}" aria-hidden="true" focusable="false"><use href="#u-${k}"/></svg>` : fb;

/* ===== helpers ===== */
const conf = (x, y, n) => { if (!isPro()) Fx.confetti(x, y, n); }; // elegant look: no confetti (sparks only)
const $ = s => document.querySelector(s);
const haptic = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('show'), 1900); }
function closeModal() { $('#modal').innerHTML = ''; if (typeof tick === 'function') tick(0); if (typeof R === 'object') R.busy = 0; }
const sheet = c => `<div class="scrim" data-act="closeModal"><div class="sheet surface" role="dialog" aria-modal="true">${c}</div></div>`;
const needPro = () => { if (P.pro) return false; openPro(); return true; };
const isRtl = () => document.documentElement.dir === 'rtl';

function qty(id, g) {
  const n = g * P.serv, x = Engine.ing[id], f = NF();
  if (x && x.pc) { const c = Math.max(.5, Math.round(n / x.pc * 2) / 2); return (c % 1 ? (c > 1 ? f.format(Math.floor(c)) + ' ' : '') + '½' : f.format(c)) + ' ' + t('pc'); }
  if (P.units === 'imperial') return LIQ.has(id) ? f.format(Math.round(n / 29.57 * 2) / 2) + ' fl oz' : f.format(Math.round(n / 28.35 * 2) / 2) + ' oz';
  const r = n >= 100 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5 || n;
  return f.format(r) + (LIQ.has(id) ? ' ml' : ' g');
}

/* ===== views ===== */
let mx = innerWidth / 2, my = innerHeight * .62;
const FLY = ['paradiznik', 'sir', 'korenje', 'jajca', 'avokado', 'gobe', 'limona', 'testenine', 'jagode', 'piscanec', 'paprika', 'brokoli', 'banana', 'kruh'];
function viewLand() {
  return `<main class="land">
  <div style="position:absolute;top:12px;inset-inline-end:12px;z-index:30"><span data-rx-slot></span></div>
  <div id="pan" style="left:${mx}px;top:${my}px" aria-hidden="true">${dish(0)}</div>
  ${FLY.map((x, k) => `<span class="fly" aria-hidden="true" style="inset-inline-start:${k % 2 ? 74 + (k * 7) % 20 : 2 + (k * 13) % 20}%;inset-block-start:${(k * 53) % 86 + 3}%;transform:translate(calc(var(--px,0)*${(k % 3 + 1) * -26}px),calc(var(--py,0)*${(k % 3 + 1) * -26}px))"><span style="font-size:${1.8 + k % 3 * .8}rem;opacity:${.5 + k % 3 * .15};--d:${3 + k % 3}s;--dl:${k * .35}s;${k % 4 === 0 ? 'filter:blur(2px)' : ''}">${ic(x)}</span></span>`).join('')}
  <div class="land-hero" style="position:relative;z-index:2">
   <div class="hero" aria-hidden="true">${ic('paradiznik', 'h-side')}${Mascot('happy', 'hero-m')}<span class="pro-mark">${dish(1)}</span>${ic('sir', 'h-side h-r')}</div>
   <h1 class="gt">${t('app')}</h1>
   <p class="lead mut">${t('tag')}</p>
   <div class="land-cta"><button data-act="start" class="btn lg cta-ring" style="padding-inline:2.4rem">${t('start')} <span class="fwd" aria-hidden="true">→</span></button>
   <button data-act="roll" class="btn ghost lg land-roll">${uic('dice', '🎲')} ${t('roll')}</button></div>
   <div class="row wrap" style="justify-content:center;margin-block-start:1.8rem">${LANGS.map(([c, f, n]) => `<button data-act="lang" data-l="${c}" class="chip ${P.lang === c ? 'on' : ''}" aria-label="${n}" aria-pressed="${P.lang === c}">${f}</button>`).join('')}</div>
   <div class="seg look-seg" role="group" aria-label="${t('look')}" style="margin-block-start:1.2rem">${['play', 'pro'].map(k => `<button data-act="look" data-k="${k}" aria-pressed="${P.look === k}">${k === 'play' ? '🥚 ' : ''}${t(k === 'play' ? 'lookPlay' : 'lookPro')}</button>`).join('')}</div>
   <div class="swatches" style="margin-block-start:1rem">${THEMES.map((k, n) => `<button data-act="theme" data-k="${k}" class="swatch" style="background:${THC[k]}" aria-label="${thNames()[n]}" aria-pressed="${curTheme() === k}"></button>`).join('')}</div>
   <p class="privacy mut">🔒 ${t('privacy')}</p>
   <div class="scroll-cue" aria-hidden="true">⌄</div>
  </div>
  <section class="land-more" aria-label="${t('howT')}">
   <h2 class="lm-h">${t('howT')}</h2>
   <ol class="how">${[[1, 'happy', 'how1'], [2, 'party', 'how2'], [3, 'cook', 'how3']].map(([n, m, k]) => `<li class="surface"><span class="hn">${n}</span><div class="hm">${n === 2 ? `<span class="dice3" aria-hidden="true"><i>${uic('dice', '🎲')}</i><i>${uic('dice', '🎲')}</i></span>` : ic(n === 1 ? 'jajca' : 'paradiznik', 'how-i')}</div><b>${t(k)}</b><span class="mut">${t(k + 'd')}</span></li>`).join('')}</ol>
   <div class="stats">${[[Engine.recipes.length, 'stR'], [Object.keys(Engine.ing).length, 'stI'], [LANGS.length, 'stL'], ['✓', 'stO']].map(([v, k]) => `<div class="surface"><b>${v}</b><span class="mut">${t(k)}</span></div>`).join('')}</div>
   <div class="art-strip" aria-hidden="true">${['pasta', 'pan', 'stack', 'skewer', 'toast', 'salad'].map(k => Engine.recipes.find(r => r.art === k)).filter(Boolean).map(r => art(r)).join('')}</div>
   <button data-act="start" class="btn lg block cta-ring">${t('start')} <span class="fwd" aria-hidden="true">→</span></button>
   <a class="rx-banner" href="https://raxdev-apps.github.io/" target="_blank" rel="noopener"><span class="rx-m">RX</span><span class="grow"><b>RAXDEV</b><small>${t('moreApps')}</small></span><span aria-hidden="true">↗</span></a>
  </section></main>`;
}
const appbar = () => `<header class="appbar"><button data-act="home" class="logo" aria-label="${t('app')} — by RAXDEV"><i aria-hidden="true">${dish(0)}</i><span class="lg-t"><b>${t('app')}</b><small>by RAXDEV</small></span></button><span class="grow"></span>
 ${UNLOCK_ALL ? '' : `<button data-act="openPro" class="chip sm ${P.pro ? 'on' : ''}">${P.pro ? '★ Pro' : t('free')}</button>`}
 <button data-act="openLang" class="icon-btn" aria-label="${t('lang')}">${LANGS.find(x => x[0] === P.lang)[1]}</button>
 <button data-act="cyc" class="icon-btn" aria-label="${t('theme')}">🎨</button><span data-rx-slot></span></header>`;
const nav = () => {
  const it = [['sel', uic('basket', '🧺'), t('ings')], ['res', uic('bulb', '💡'), t('ideas')], ['list', uic('heart', '❤️'), t('saved')], ['set', uic('gear', '⚙️'), t('settings')]];
  return `<nav class="nav glass surface" aria-label="Menu">${it.map(([k, i, l]) => `<button data-act="nav" data-k="${k}" ${S.view === k ? 'aria-current="page"' : ''}><b aria-hidden="true">${i}</b><span>${l}</span>${k === 'list' && P.shop.filter(x => !x.d).length ? `<i class="badge">${P.shop.filter(x => !x.d).length}</i>` : ''}</button>`).join('')}</nav>`;
};

const DIETCH = [['healthy', '🥗', 'g'], ['protein', '💪', 'g'], ['vegan', '🌱', 'd'], ['veg', '🥕', 'd'], ['lowcarb', '🥩', 'g'], ['gf', '🌾', 'a:gluten'], ['lf', '🥛', 'a:lactose'], ['sf', '🍬', 'a:sugar'], ['fast', '⚡', 'fast']];
const MEALI = ['🌅', '🥐', '🍽️', '🌙', '🍿', '🍰'];
function chipOn(k, kind) {
  if (kind === 'g') return S.goals.includes(k);
  if (kind === 'd') return S.f.diet === k;
  if (kind === 'fast') return !!S.f.fast;
  return S.f.avoid.includes(kind.slice(2));
}
const dietHtml = () => `<div class="scroller" role="group" aria-label="${t('diet')}">${DIETCH.map(([k, i, kind]) => { const on = chipOn(k, kind); return `<button data-act="diet" data-k="${k}" data-kind="${kind}" class="chip sm ${on ? 'on' : ''}" aria-pressed="${on}">${i} ${t(k)}</button>`; }).join('')}</div>`;
const filtersHtml = () => `<div class="scroller" role="group" aria-label="${t('meal')}"><button data-act="meal" data-k="" class="chip sm ${S.f.meals.length ? '' : 'on'}">${t('all')}</button>${Engine.MEALS.map((m, n) => `<button data-act="meal" data-k="${m}" class="chip sm ${S.f.meals.includes(m) ? 'on' : ''}" aria-pressed="${S.f.meals.includes(m)}">${MEALI[n]} ${t('meals')[n]}</button>`).join('')}</div>
 <div class="scroller" role="group" aria-label="${t('diet')}">${DIETCH.map(([k, i, kind]) => { const on = chipOn(k, kind); return `<button data-act="diet" data-k="${k}" data-kind="${kind}" class="chip sm ${on ? 'on' : ''}" aria-pressed="${on}">${i} ${t(k)}</button>`; }).join('')}</div>`;
const trayHtml = () => `<div class="picked">${S.sel.length ? S.sel.map(i => `<button data-act="tog" data-i="${esc(i)}" class="chip sm on ${i === S.last ? 'pp' : ''}">${ic(i)} ${esc(nm(i))} <span aria-hidden="true">✕</span></button>`).join('') : `<span class="mut" style="font-size:.9rem;padding-inline:.4rem">${t('tap')}</span>`}</div>
 <button data-act="go" class="btn block" ${S.sel.length ? '' : 'disabled'}>${t('show')}</button><small class="mut">${t('sel')}: ${S.sel.length}/6 · ${t('hint')} · ${t('staples')}</small>`;
const tileHtml = i => `<button data-act="tog" data-i="${i}" class="tile" aria-pressed="${S.sel.includes(i)}"><b aria-hidden="true">${ic(i)}</b><span>${nm(i)}</span></button>`;
function viewSel() {
  const lvl = 1 + Math.floor(P.xp / 30), pc = (P.xp % 30) / 30 * 100;
  const cats = [0, 1, 2, 3].map(c => `<section class="cat"><h2 class="h-eyebrow">${t('cats')[c]}</h2><div class="grid">${Object.keys(Engine.ing).filter(i => Engine.ing[i].cat === c).map(tileHtml).join('')}</div></section>`).join('');
  return `${appbar()}<main class="page">
  <div class="hello surface"><span>🔥 <b>${P.streak}</b> <span class="mut">${t('streak')}</span></span><b>${t('lvl')} ${lvl}</b><div class="bar" role="progressbar" aria-valuenow="${Math.round(pc)}" aria-valuemin="0" aria-valuemax="100"><i style="inline-size:${pc}%"></i></div>${ip ? `<button data-act="install" class="chip sm">📲 ${t('install')}</button>` : ''}</div>
  <h1 class="title-xl">${t('pick')}</h1>
  <div class="row wrap pantry-bar">${P.pantry.length ? `<button data-act="pantryuse" class="chip">🧺 ${t('pantryUse')} <b>${P.pantry.length}</b></button>` : ''}<button data-act="pantryadd" class="chip" ${S.sel.length ? '' : 'disabled'}>＋ ${t('pantryAdd')}</button></div>
  <div id="filters">${filtersHtml()}</div>
  <div class="search"><span aria-hidden="true">🔍</span><input id="q" value="${esc(S.q)}" autocomplete="off" enterkeyhint="done" placeholder="${t('search')}" aria-label="${t('search')}"><div id="sug" class="sug surface" hidden></div></div>
  ${cats}<div class="spacer-tray"></div></main>
  <button data-act="surprise" class="fab" aria-label="${t('surprise')}" title="${t('surprise')}">${uic('dice', '🎲')}</button>
  <div id="tray" class="tray glass surface">${trayHtml()}</div>`;
}

/* profile (local, no account): diet + avoid = HARD filters, goals = SOFT; applied as session defaults. Google login later via RAXDEV hub (Account hook). */
const Account = { user: null, async signIn() { toast(t('soon')); } }; // hook: RAXDEV → Supabase Google OAuth, cloud save of P
const AVO = [['gluten', 'gf'], ['lactose', 'lf'], ['nuts', 'nutsF'], ['egg', 'eggF'], ['pork', 'porkF'], ['fish', 'fishF'], ['sugar', 'sf']];
const applyProfile = () => { S.f.diet = P.diet; S.f.avoid = [...P.avoid]; S.goals = [...P.goals]; };
function viewOnb() {
  const dd = [['all', t('all')], ['veg', t('veg')], ['vegan', t('vegan')], ['pesc', t('pesc')]];
  return `${appbar()}<main class="page onb">
  <p class="step">👤 ${t('profile')}</p><h1 class="title-xl">${t('onbT')}</h1><p class="mut sub">${t('onbSub')}</p>
  <h3 class="h-eyebrow">${t('dietL')}</h3><div class="seg dseg">${dd.map(([k, l]) => `<button data-act="pdiet" data-k="${k}" aria-pressed="${P.diet === k}">${l}</button>`).join('')}</div>
  <h3 class="h-eyebrow">${t('avoidL')}</h3><div class="row wrap">${AVO.map(([k, l]) => `<button data-act="pavoid" data-k="${k}" class="chip ${P.avoid.includes(k) ? 'on' : ''}" aria-pressed="${P.avoid.includes(k)}">${t(l)}</button>`).join('')}</div>
  <h3 class="h-eyebrow">${t('goalsL')}</h3><div class="row wrap">${['healthy', 'protein', 'lowcarb', 'quick', 'cheap', 'kids', 'comfort'].map(k => `<button data-act="pgoal" data-k="${k}" class="chip ${P.goals.includes(k) ? 'on' : ''}" aria-pressed="${P.goals.includes(k)}">${t(k === 'quick' ? 'fast' : k === 'cheap' ? 'cheapG' : k === 'kids' ? 'kidsG' : k === 'comfort' ? 'comfortG' : k)}</button>`).join('')}</div>
  <p class="note mut">${t('allergen')}</p>
  <div class="go2"><button data-act="onbsave" class="btn lg block">${t('onbSave')} <span class="fwd" aria-hidden="true">→</span></button>
  ${S.onbEdit ? '' : `<button data-act="onbskip" class="btn ghost block">${t('onbSkip')}</button>`}</div></main>`;
}
/* recipe of the day: deterministic per local date among recipes that pass the profile's hard filters */
function dayRecipe() {
  const d = new Date(), key = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), f = { diet: P.diet, avoid: P.avoid };
  const pool = Engine.recipes.filter(r => Engine.passHard(r, f)); if (!pool.length) return null;
  let h = key; h = (h ^ 61) ^ (h >>> 16); h = h + (h << 3); h ^= h >>> 4; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 15;
  return pool[Math.abs(h) % pool.length];
}

/* step 1: meal + wishes → dice or ingredients */
function nowMeal() { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h >= 5 && h < 10 ? 'bf' : h >= 10 && h < 11.5 ? 'br' : h >= 11.5 && h < 15 ? 'lu' : h >= 17.5 && h < 21.5 ? 'di' : 'sn'; }
function viewMeal() {
  const now = nowMeal();
  if (!S.mealInit) { S.mealInit = 1; if (!S.f.meals.length) S.f.meals = [now]; }
  return `${appbar()}<main class="page meal-v">
  <p class="step">1 / 2</p><h1 class="title-xl">${t('mealQ')}</h1><p class="mut sub">${t('mealSub')}</p>
  <div class="meal-grid">${Engine.MEALS.map((m, n) => `<button data-act="mpick" data-k="${m}" class="mcard" aria-pressed="${S.f.meals.includes(m)}"><b aria-hidden="true">${MEALI[n]}</b><span>${t('meals')[n]}</span>${m === now ? `<i>${t('now')}</i>` : ''}</button>`).join('')}</div>
  <div id="filters">${dietHtml()}</div>
  ${(() => { const r = dayRecipe(); return r ? `<button data-act="daycook" data-id="${r.id}" class="dayc surface"><span class="dayc-a">${art(r)}</span><span class="grow"><small>⭐ ${t('dayR')}</small><b>${esc(ttl(r))}</b><span class="mut">⏱ ${r.t} min · ~${NF().format(r._n.kcal)} ${t('kcal')}</span></span><span class="fwd" aria-hidden="true">→</span></button>` : ''; })()}
  <div class="go2">
   <button data-act="roll" class="rollbtn"><span class="dice3" aria-hidden="true"><i>${uic('dice', '🎲')}</i><i>${uic('dice', '🎲')}</i></span><span class="grow"><b>${t('roll')}</b><small>${t('rollSub')}</small></span><span class="fwd" aria-hidden="true">→</span></button>
   <button data-act="pickings" class="btn ghost lg block">${uic('basket', '🧺')} ${t('pickIngs')} <span class="fwd" aria-hidden="true">→</span></button>
  </div></main>`;
}

/* plate: ingredients ➜ dish. vt = Set of ingredient ids that carry a shared view-transition-name here */
function plate(r, an) {
  return `<div class="plate" aria-hidden="true"><span class="badge-t tag">${t('types')[r.type]}</span>
  <span class="dish vt-d" style="${an ? 'animation:pop .7s .15s var(--spring) both;' : ''}${S.vtCard === r.id ? 'view-transition-name:vt-dish' : ''}">${art(r)}<i class="steam" style="inset-inline-start:34%"></i><i class="steam" style="inset-inline-start:60%;animation-delay:.9s"></i></span></div>`;
}
function recCard(x, k, an, vt) {
  const { r, have, miss, sub } = x, fv = P.favs.includes(r.id), n = r._n, f = NF();
  return `<article class="rec surface ${an ? 'in' : ''}" data-card="${r.id}" style="${an ? `animation-delay:${k * .12}s` : ''}">
  <div style="position:relative">${plate(r, an)}<button data-act="favtog" data-id="${r.id}" class="icon-btn fav" aria-label="${t('fav')}" aria-pressed="${fv}">${P.pro ? (fv ? '❤️' : '🤍') : '🔒'}</button></div>
  <div class="row wrap" style="gap:.3rem;margin-block-end:.35rem">${k === 0 ? `<span class="tag best">⭐ ${t('best')}</span>` : ''}<span class="tag">${t('cuis')[Engine.CUIS.indexOf(r.cui)]}</span>${r.meals.slice(0, 3).map(m => `<span class="tag">${MEALI[Engine.MEALS.indexOf(m)]} ${t('meals')[Engine.MEALS.indexOf(m)]}</span>`).join('')}</div>
  <h3 class="vt-t"${S.vtCard === r.id ? vtn('vt-title') : ''}>${esc(ttl(r))}</h3>
  <div class="meta"><span>⏱ <b>${r.t}</b> min</span><span>🔥 <b>~${f.format(n.kcal)}</b> ${t('kcal')}</span><span>💪 <b>${f.format(n.p)} g</b> ${t('prot')}</span><span class="est">${t('est')}</span></div>
  <div class="row wrap" style="gap:.3rem">${have.map(i => `<span class="tag">✓ ${ic(i)} ${esc(nm(i))}</span>`).join('')}${sub.map(([a, b]) => `<span class="tag sub">≈ ${ic(b)} ${esc(nm(b))} ${t('inst')} ${nm(a)}</span>`).join('')}${miss.map(i => `<button data-act="addshop" data-i="${i}" class="tag miss">＋ ${ic(i)} ${nm(i)}</button>`).join('')}</div>
  <details class="more"><summary>${t('ings')} · ${t('steps')}</summary>
   <div class="row" style="justify-content:space-between;margin-block:.3rem"><span class="mut" style="font-weight:700">${t('servings')}</span>${stepper()}</div>
   <div class="qty">${r.ing.map(([i, g]) => `<span>${ic(i)} ${nm(i)}</span><span>${qty(i, g)}</span>`).join('')}</div>
   <ol class="steps">${stp(r).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  </details>
  <div class="row" style="margin-block-start:.9rem;gap:.5rem"><button data-act="cook" data-id="${r.id}" class="btn grow">👨‍🍳 ${t('cook')}</button><button data-act="share" data-id="${r.id}" class="btn ghost" aria-label="${t('share')}">↗</button></div>
  <p class="note mut">${t('allergen')}</p></article>`;
}
const stepper = () => `<span class="stepper"><button data-act="serv" data-d="-1" aria-label="−">−</button><output>${P.serv}</output><button data-act="serv" data-d="1" aria-label="+">+</button></span>`;
function relaxHtml() {
  if (!S.relax.length) return '';
  const lbl = k => k === 'meals' ? t('meal') : k === 'gluten' ? t('gf') : k === 'lactose' ? t('lf') : k === 'sugar' ? t('sf') : t(k);
  return `<div class="relax surface"><p style="font-weight:750;margin-block-end:.5rem">${t('few')}</p><div class="row wrap">${S.relax.slice(0, 3).map(x => `<button data-act="relax" data-k="${x.key}" class="chip on">${esc(tf('relax', { f: lbl(x.key), n: x.n }))}</button>`).join('')}</div></div>`;
}
function viewRes(an) {
  // shared-element names: ingredients from the mixing screen land on the first card's plate (or on the chip row)
  const onPlate = new Set(), onChip = new Set();
  if (S.vtIng && S.res.length) { const p = S.res[0].r.ing.slice(0, 4).map(x => x[0]); S.sel.forEach(i => { if (Engine.ing[i]) onChip.add(i); }); void p; }
  return `${appbar()}<main class="page">
  <div class="row wrap" style="gap:.3rem;margin-block-end:.8rem">${S.sel.map(i => `<span class="chip sm on">${ic(i, '', onChip.has(i) ? 'vt-' + i : '')} ${esc(nm(i))}</span>`).join('')}<button data-act="nav" data-k="sel" class="chip sm">✎ ${t('back')}</button></div>
  ${relaxHtml()}
  ${S.res.length ? S.res.map((x, k) => recCard(x, k, an && !(S.vtIng && k === 0), k === 0 ? onPlate : null)).join('') + `<button data-act="more" class="btn ghost block">${P.pro ? '' : '📺 '}${t('more')}</button>` : `<div class="empty">${Mascot('think', 'sm-m')}<p>${t('none')}</p></div>`}
  </main>`;
}

/* ===== cooking mode 2.0: intro → one step per screen → done; swipe (scroll-snap) or »Next« ===== */
const MINRE = /(\d+)\s?(min|Min\.)/;
const minOf = s => { const m = s.match(MINRE); return m ? +m[1] : 0; };
const clock = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
const CIRC = 276.46; // 2π·44
const ringOff = () => CIRC * (1 - (S.tm.total ? Math.max(0, S.tm.left) / S.tm.total : 0));
const ringSvg = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="tm-bg"/><circle cx="50" cy="50" r="44" class="tm-c" style="stroke-dashoffset:${ringOff()}"/></svg>`;
const hiMin = s => esc(s).replace(/(\d+)\s?(min|Min\.)/g, '<b class="tmh">$1 $2</b>');
function viewCook() {
  const r = Engine.byId(S.cook), st = stp(r), n = st.length;
  const intro = `<section class="ck-slide ck-intro"><div class="ck-in">
   <div class="ck-dish">${art(r, '', 'vt-dish')}</div>
   <h1 class="ck-title"${vtn('vt-title')}>${esc(ttl(r))}</h1>
   <div class="row wrap ck-meta"><span class="tag">⏱ ${r.t} min</span><span class="tag">${t('types')[r.type]}</span><span class="grow"></span>${stepper()}</div>
   <div class="qty ck-qty">${r.ing.map(([i, g]) => `<span>${ic(i)} ${esc(nm(i))}</span><span>${qty(i, g)}</span>`).join('')}</div>
   <p class="ck-hint mut"><span class="ck-swipe" aria-hidden="true">👆</span> ${t('swipe')}</p></div></section>`;
  const steps = st.map((s, i) => { const m = minOf(s); return `<section class="ck-slide" aria-label="${t('step')} ${i + 1}/${n}"><div class="ck-in">
   <div class="ck-num" aria-hidden="true"><span class="gt">${i + 1}</span><small>/${n}</small></div>
   <p class="ck-text">${hiMin(s)}</p>
   ${m ? `<button data-act="tm" data-m="${m}" class="ck-ring" aria-label="${esc(tf('startTm', { n: m }))}"><span class="ring">${ringSvg()}<span class="tm-t" role="timer">${S.tm.left > 0 ? clock(S.tm.left) : clock(m * 60)}</span></span><b>${esc(tf('startTm', { n: m }))}</b></button>` : ''}
   </div></section>`; }).join('');
  const done = `<section class="ck-slide ck-done"><div class="ck-in">${Mascot('party', 'done-m')}
   <h2 class="gt">${t('enjoy')}</h2><p class="lead">${t('cooked')}</p>
   <button data-act="share" data-id="${r.id}" class="btn lg block cta-ring">↗ ${t('share')}</button>
   <button data-act="exit" class="btn ghost block" style="margin-block-start:.6rem"><span class="back" aria-hidden="true">←</span> ${t('ideas')}</button>
   <p class="note mut center">${t('allergen')}</p></div></section>`;
  return `<main class="cook ${S.tm.left > 0 ? 'timing' : ''}" id="cook">
  <header class="ck-top"><button data-act="exit" class="icon-btn" aria-label="${t('back')}">✕</button>
   <div class="ck-prog" aria-hidden="true">${st.map(() => '<i></i>').join('')}</div>
   <button data-act="tmstop" class="ck-mini" aria-label="■ ${t('done')}"><span class="ring">${ringSvg()}</span><span class="tm-t">${clock(Math.max(0, S.tm.left))}</span></button>
   ${'wakeLock' in navigator ? `<span class="sr">${t('wake')}</span>` : ''}</header>
  <div class="ck-track" id="track" tabindex="0">${intro}${steps}${done}</div>
  <footer class="ck-dock" id="dock">${dockHtml()}</footer></main>`;
}
function dockHtml() {
  const n = stp(Engine.byId(S.cook)).length, i = S.ci;
  if (i >= n + 1) return '';
  if (i === 0) return `<button data-act="ckgo" data-d="1" class="btn lg grow ck-next">${t('start')} <span class="fwd" aria-hidden="true">→</span></button>`;
  return `<button data-act="ckgo" data-d="-1" class="ck-prev" aria-label="${t('back')}"><span class="back" aria-hidden="true">←</span></button>
   <button data-act="ckgo" data-d="1" class="btn lg grow ck-next">${i === n ? t('finish') : `${t('next')} <span class="fwd" aria-hidden="true">→</span>`}</button>`;
}
function ckGo(i, smooth = true) {
  const tr = $('#track'); if (!tr) return;
  i = Math.max(0, Math.min(tr.children.length - 1, i));
  S.lock = performance.now() + 700; setCi(i);
  tr.scrollTo({ left: (isRtl() ? -1 : 1) * i * tr.clientWidth, behavior: smooth && !RM.matches ? 'smooth' : 'auto' });
}
function setCi(i) {
  const prev = S.ci; S.ci = i;
  const n = stp(Engine.byId(S.cook)).length;
  document.querySelectorAll('.ck-prog i').forEach((e, k) => e.classList.toggle('on', k < i));
  document.querySelectorAll('.ck-slide').forEach((e, k) => { if (k === i) e.removeAttribute('inert'); else e.setAttribute('inert', ''); });
  const d = $('#dock'); if (d && (prev !== i || !d.innerHTML)) d.innerHTML = dockHtml();
  if (i === n + 1 && prev !== i) finishCook();
}
function finishCook() {
  if (!S.rewarded) { reward(); RX.cooked(S.cook); }
  const m = $('.done-m'); setTimeout(() => { const r = m && m.getBoundingClientRect(); conf(innerWidth / 2, r ? r.top + r.height / 2 : innerHeight * .4, 140); }, 260);
  haptic([30, 40, 30, 40, 60]);
}
function bindCook() {
  const tr = $('#track'); if (!tr) return;
  const sync = () => { if (performance.now() < (S.lock || 0)) return; setCi(Math.round(Math.abs(tr.scrollLeft) / tr.clientWidth)); };
  tr.addEventListener('scroll', () => { clearTimeout(S.sto); S.sto = setTimeout(sync, 110); }, { passive: true });
  if ('onscrollend' in window) tr.addEventListener('scrollend', () => { S.lock = 0; sync(); });
  ckGo(S.ci, false); setCi(S.ci);
  Fx.steam($('.ck-dish'), .3, .12);
}

function viewList() {
  const seg = `<div class="seg" role="group">${['fav', 'shop', 'pantry'].map(k => `<button data-act="tab" data-k="${k}" aria-pressed="${S.tab === k}">${t(k)}</button>`).join('')}</div>`;
  const none = `<div class="empty">${Mascot('think', 'sm-m')}<p>${t('empty')}</p></div>`;
  let body;
  if (S.tab === 'fav') body = P.favs.filter(Engine.byId).length ? P.favs.filter(Engine.byId).map(id => { const r = Engine.byId(id); return `<div class="item surface" data-card="${id}"><span class="em vt-d">${art(r)}</span><div class="grow"><b class="vt-t" style="display:block">${esc(ttl(r))}</b><div class="mut ings-s">${r.ing.map(([i]) => ic(i)).join(' ')} · ⏱ ${r.t} min</div></div><button data-act="cook" data-id="${id}" class="btn" style="min-block-size:2.6rem;padding-inline:1rem">${t('cook')}</button><button data-act="favtog" data-id="${id}" class="icon-btn" aria-label="✕">✕</button></div>`; }).join('') : none;
  else if (S.tab === 'pantry') body = P.pantry.length ? `<div class="row wrap">${P.pantry.map(i => `<button data-act="pantryrm" data-i="${esc(i)}" class="chip on">${ic(i)} ${esc(nm(i))} <span aria-hidden="true">✕</span></button>`).join('')}</div><button data-act="pantryuse" class="btn block" style="margin-block-start:1rem">🧺 ${t('pantryUse')}</button>` : `<div class="empty">${Mascot('think', 'sm-m')}<p>${t('pantryEmpty')}</p></div>`;
  else body = P.shop.length ? P.shop.map((x, i) => `<button data-act="shopchk" data-n="${i}" class="item surface ${x.d ? 'done' : ''}" style="inline-size:100%;text-align:start"><span class="check">${x.d ? '✓' : ''}</span><span class="lbl">${esc(x.n)}</span></button>`).join('') + `<button data-act="shopclear" class="chip" style="margin-block-start:.5rem">${t('clear')}</button> <button data-act="shopshare" class="chip" style="margin-block-start:.5rem">↗ ${t('share')}</button>` : none;
  return `${appbar()}<main class="page"><h1 class="title-xl" style="margin-block-end:.8rem">${t('saved')}</h1>${seg}<div style="margin-block-start:1rem">${body}</div></main>`;
}

function openSettings() {
  const st = $('#modal .sheet'), y = st ? st.scrollTop : 0;
  $('#modal').innerHTML = sheet(`<h3>${t('lang')}</h3><div class="lang-grid">${LANGS.map(([c, f, n]) => `<button data-act="lang" data-l="${c}" class="chip ${P.lang === c ? 'on' : ''}" lang="${c}">${f} ${n}</button>`).join('')}</div>
  <h3>${t('look')}</h3><div class="seg">${['play', 'pro'].map(k => `<button data-act="look" data-k="${k}" aria-pressed="${P.look === k}">${t(k === 'play' ? 'lookPlay' : 'lookPro')}</button>`).join('')}</div>
  <h3>${t('theme')}</h3><div class="row wrap">${THEMES.map((k, n) => `<button data-act="theme" data-k="${k}" class="chip ${curTheme() === k ? 'on' : ''}"><i class="swatch" style="inline-size:1.1rem;block-size:1.1rem;border-width:2px;background:${THC[k]}"></i>${thNames()[n]}</button>`).join('')}</div>
  <h3>${t('units')}</h3><div class="seg">${['metric', 'imperial'].map((u, n) => `<button data-act="units" data-u="${u}" aria-pressed="${P.units === u}">${t('unitNames')[n]}</button>`).join('')}</div>
  <h3>${t('profile')}</h3><div class="row wrap"><button data-act="profile" class="chip">👤 ${t('profile')}</button><button data-act="login" class="chip">🔐 ${t('login')} <span class="tag">${t('soon')}</span></button>${RX.ok() ? `<button data-act="rxshop" class="chip">💎 ${P.lang === 'sl' ? 'Trgovina' : P.lang === 'hr' ? 'Trgovina' : 'Shop'} · mRX · RX · 💎</button>` : ''}</div>
  <p class="mut" style="font-size:.82rem;margin-block-start:1.2rem">🔒 ${t('privacy')}<br>${t('allergen')}<br>${t('version')} ${APP_VERSION}</p>`);
  if (y) $('#modal .sheet').scrollTop = y;
}
function openLang() {
  $('#modal').innerHTML = sheet(`<h3>${t('lang')}</h3><div class="lang-grid">${LANGS.map(([c, f, n]) => `<button data-act="lang" data-l="${c}" class="chip ${P.lang === c ? 'on' : ''}" lang="${c}">${f} ${n}</button>`).join('')}</div>`);
}
function openPro() {
  $('#modal').innerHTML = sheet(`<h3>${t('pkg')}</h3><ul style="padding-inline-start:1.1rem"><li>${t('noads')}</li><li>${t('gf')}, ${t('lf')}, ${t('sf')}, ${t('fast')}</li><li>${t('fav')}</li><li>${t('shop')}</li><li>${t('more')}</li></ul>
  ${P.pro ? `<button data-act="setPro" data-v="0" class="btn ghost block">${t('revert')}</button>` : `<button data-act="setPro" data-v="1" class="btn block">${t('unlock')}</button>`}`);
}

/* ===== render: full paint on view change (with View Transition), targeted updates inside views ===== */
const canVT = () => !!document.startViewTransition && !RM.matches;
const clearVT = () => { document.querySelectorAll('[style*="view-transition-name"]').forEach(e => { e.style.viewTransitionName = ''; }); S.vtIng = 0; S.vtCard = ''; };
function render(pre) {
  const run = () => { if (pre) pre(); paint(); };
  if (canVT() && S.pv && S.pv !== S.view) { S.pv = S.view; try { document.startViewTransition(run).finished.finally(clearVT); } catch (e) { run(); clearVT(); } }
  else { S.pv = S.view; run(); }
}
function paint() {
  const de = document.documentElement; de.dataset.theme = curTheme(); de.dataset.look = P.look;
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = THC[curTheme()];
  const an = S.anim; S.anim = 0;
  const v = { land: viewLand, onb: viewOnb, meal: viewMeal, sel: viewSel, res: () => viewRes(an), cook: viewCook, list: viewList }[S.view]();
  const app = $('#app'); const showNav = S.view !== 'land' && S.view !== 'cook';
  app.className = showNav ? '' : 'no-nav';
  app.innerHTML = v + (showNav ? nav() : '');
  if (S.view === 'sel') bindSearch();
  if (S.view === 'cook') bindCook();
  S.last = null;
  if (S.sv !== S.view) { scrollTo(0, 0); S.sv = S.view; }
}
function updSel() { // targeted update: tiles + tray, keeps search focus & scroll
  document.querySelectorAll('.tile').forEach(b => b.setAttribute('aria-pressed', S.sel.includes(b.dataset.i)));
  const tr = $('#tray'); if (tr) tr.innerHTML = trayHtml();
  S.last = null;
}
function updFilters() { const f = $('#filters'); if (f) f.innerHTML = S.view === 'meal' ? dietHtml() : filtersHtml(); }
function bindSearch() {
  const q = $('#q'), b = $('#sug');
  const show = () => {
    S.q = q.value; const v = q.value.trim().toLocaleLowerCase(P.lang);
    const m = v ? Object.keys(Engine.ing).filter(i => nm(i).toLocaleLowerCase(P.lang).includes(v)).slice(0, 6) : [];
    b.innerHTML = m.map(i => `<button data-act="sugpick" data-i="${i}">${ic(i)}${nm(i)}</button>`).join('') + (v && !m.some(i => nm(i).toLocaleLowerCase(P.lang) === v) ? `<button data-act="sugpick" data-i="${esc(q.value.trim())}" class="acc">＋ ${esc(q.value.trim())}</button>` : '');
    b.hidden = !v;
  };
  q.oninput = show;
  q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { const f = b.querySelector('button'); if (f) f.click(); } if (e.key === 'Escape') { q.value = ''; show(); } };
}

/* ===== timer (shared across steps), wake lock, sound ===== */
function updTimer() {
  const off = ringOff();
  document.querySelectorAll('.tm-c').forEach(c => { c.style.strokeDashoffset = off; });
  document.querySelectorAll('.cook .tm-t').forEach(e => { if (S.tm.left > 0 || e.closest('.ck-mini')) e.textContent = clock(Math.max(0, S.tm.left)); });
  const c = $('#cook'); if (c) c.classList.toggle('timing', S.tm.left > 0);
}
function addTimer(m) {
  S.tm.left = Math.max(0, S.tm.left) + m * 60; S.tm.total = Math.max(S.tm.total || 0, S.tm.left);
  clearInterval(S.tm.iv);
  S.tm.iv = setInterval(() => { S.tm.left--; updTimer(); if (S.tm.left <= 0) { clearInterval(S.tm.iv); beep(); toast(t('done')); Fx.spark($('.ck-mini'), 14); A.tmstop(); } }, 1000);
  updTimer(); haptic(20);
}
let actx = null;
function beep() {
  haptic([300, 150, 300, 150, 300]);
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); [0, .25, .5].forEach(d => { const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination); o.frequency.value = 880; g.gain.setValueAtTime(.2, actx.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d + .2); o.start(actx.currentTime + d); o.stop(actx.currentTime + d + .2); }); } catch (e) {}
}
let wl = null;
async function wake(on) { try { if (on && 'wakeLock' in navigator) wl = await navigator.wakeLock.request('screen'); else if (wl) { await wl.release(); wl = null; } } catch (e) {} }

/* ===== generate (tray → mixing pot → card), surprise, share ===== */
const mixHtml = () => `<div class="mix" role="status">${Mascot('think', 'mix-m')}<div class="pot" aria-hidden="true">${dish(1)}</div><div class="row hop" aria-hidden="true">${S.sel.map((i, k) => `<span style="animation-delay:${k * .12}s">${ic(i, '', Engine.ing[i] ? 'vt-' + i : '')}</span>`).join('')}</div><p class="acc" style="font-weight:800">${t('mix')}</p></div>`;
const RecipeProvider = { async get(sel, f, goals, shown) { return Engine.batch(sel, f, goals, shown); } }; // plug an LLM API here later (same return shape)
function generate() {
  const show = () => { $('#modal').innerHTML = mixHtml(); Fx.steam($('.mix .pot'), .4, .15); };
  const tray = [...document.querySelectorAll('#tray .chip[data-i]')].filter(e => Engine.ing[e.dataset.i] && S.sel.includes(e.dataset.i));
  const fromSel = S.view !== 'res';
  if (canVT() && tray.length) {
    tray.forEach(e => { const q = e.querySelector('.ic,.emo'); if (q) q.style.viewTransitionName = 'vt-' + e.dataset.i; });
    try { document.startViewTransition(() => { tray.forEach(e => { const q = e.querySelector('.ic,.emo'); if (q) q.style.viewTransitionName = ''; }); show(); }); } catch (e) { show(); }
  } else show();
  Promise.all([RecipeProvider.get(S.sel, S.f, S.goals, S.shown), new Promise(r => setTimeout(r, RM.matches ? 50 : 1100))]).then(([r]) => {
    S.res = r; S.relax = r.length < 3 ? Engine.relax(S.sel, S.f, S.goals) : [];
    S.vtIng = canVT() && fromSel ? 1 : 0; S.view = 'res'; S.anim = 1;
    if (!fromSel) { closeModal(); paint(); } else render(closeModal);
    haptic([20, 30, 20]);
  });
}
/* ===== »Presenet me« 2.0: three slot reels (spring stop) → lock & re-roll → 3D card reveal; sound, haptics, shake, roll of the day ===== */
const R = { reels: [null, null, null], lock: [false, false, false], r: null, busy: 0 };
const shakeOk = 'DeviceMotionEvent' in window && matchMedia('(pointer:coarse)').matches;
const cellH = i => `<span class="cell">${i ? ic(i) : dish(R.r ? R.r.type : 0)}</span>`;
function rollHtml() {
  return `<div class="roll" role="dialog" aria-modal="true" aria-label="${t('surprise')}">
  <header class="roll-top"><button data-act="rclose" class="icon-btn" aria-label="${t('back')}">✕</button><b class="grow">${t('surprise')}</b>
   <button data-act="rsound" class="icon-btn" aria-pressed="${!!P.sound}" aria-label="${t('sound')}">${P.sound ? '🔊' : '🔇'}</button></header>
  <div class="roll-stage">
   <div class="roll-m" aria-hidden="true">${Mascot('think', 'rm')}</div>
   <div class="reels">${[0, 1, 2].map(k => `<div class="rslot" id="rs${k}"><div class="reel" id="reel${k}"><div class="strip">${cellH(R.reels[k])}</div></div><span class="rname" id="rn${k}">&nbsp;</span><button data-act="rlock" data-k="${k}" class="rlock" aria-pressed="false">🔓 ${t('lock')}</button></div>`).join('')}</div>
   <p class="rhint mut">${t('lockHint')}${shakeOk ? ` · 📳 ${t('shake')}` : ''}</p>
   ${P.pantry.length >= 2 ? `<button data-act="rpantry" class="chip sm ${R.pan ? 'on' : ''}" aria-pressed="${!!R.pan}">🧺 ${t('fromPantry')}</button>` : ''}
   <div class="rcard-wrap" id="rcard" aria-live="polite"></div>
  </div>
  <footer class="roll-dock"><button data-act="reroll" class="btn lg block rollgo">${uic('dice', '🎲')} ${t('rollAgain')}</button></footer></div>`;
}
function openRoll() {
  R.lock = [false, false, false]; R.reels = [null, null, null]; R.r = null; R.busy = 0;
  if (shakeOk) enableShake();
  $('#modal').innerHTML = rollHtml(); haptic(15);
  setTimeout(roll, RM.matches ? 0 : 260);
}
function pickRoll() {
  const lk = [0, 1, 2].filter(k => R.lock[k] && R.reels[k]).map(k => R.reels[k]);
  const pan = new Set(P.pantry), inPan = r => !R.pan || r.ing.filter(([i]) => pan.has(i)).length >= Math.min(2, r.ing.length);
  const hard = r => Engine.passHard(r, S.f) && inPan(r), ok = r => hard(r) && lk.every(i => r._set.has(i));
  let pool = Engine.recipes.filter(r => ok(r) && r.ing.length >= 3);
  if (!pool.length) pool = Engine.recipes.filter(ok);
  if (!pool.length && lk.length) { R.lock = [false, false, false]; updLocks(); return pickRoll(); }
  if (!pool.length) pool = Engine.recipes.filter(hard);
  if (!pool.length) return null;
  if (S.goals.length) { const g = pool.filter(r => S.goals.some(x => r._goals.has(x))); if (g.length) pool = g; }
  if (pool.length > 1 && R.r) pool = pool.filter(r => r.id !== R.r.id);
  const r = pool[Math.floor(Math.random() * pool.length)];
  const rest = r.ing.slice().sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(i => !lk.includes(i));
  const reels = [0, 1, 2].map(k => (R.lock[k] && R.reels[k]) || null);
  for (let k = 0, j = 0; k < 3; k++) if (!reels[k]) reels[k] = rest[j++] || null;
  return { r, reels };
}
function updLocks() { [0, 1, 2].forEach(k => { const b = document.querySelector(`.rlock[data-k="${k}"]`), sl = $('#rs' + k); if (!b) return; b.setAttribute('aria-pressed', R.lock[k]); b.innerHTML = (R.lock[k] ? '🔒 ' : '🔓 ') + t('lock'); sl.classList.toggle('locked', R.lock[k]); }); }
const setMascot = m => { const e = $('.roll-m'); if (e) e.innerHTML = Mascot(m, 'rm'); };
function roll() {
  if (R.busy || !$('.roll')) return;
  const pk = pickRoll(); if (!pk) return toast(t('none'));
  R.busy = 1; R.r = pk.r; R.reels = pk.reels;
  $('#rcard').innerHTML = ''; setMascot('think'); tick(1);
  const pool = Object.keys(Engine.ing); let stopped = 0;
  const done = () => { if (++stopped === 3) reveal(); };
  [0, 1, 2].forEach(k => {
    const reel = $('#reel' + k), st = reel.querySelector('.strip'), h = reel.clientHeight;
    $('#rn' + k).textContent = R.lock[k] ? nm(R.reels[k]) : ' ';
    if (R.lock[k] && R.reels[k]) return done();
    const N = RM.matches ? 0 : 9 + k * 5, dur = RM.matches ? 0 : 950 + k * 430;
    const items = Array.from({ length: N }, () => pool[Math.floor(Math.random() * pool.length)]);
    st.style.transition = 'none'; st.style.transform = 'translateY(0)';
    st.innerHTML = [...items, R.reels[k]].map(cellH).join('');
    void st.offsetHeight;
    st.style.transition = dur ? `transform ${dur}ms cubic-bezier(.12,.86,.24,1.12)` : 'none';
    st.style.transform = `translateY(${-N * h}px)`;
    setTimeout(() => {
      if (!reel.isConnected) return;
      reel.classList.remove('hit'); void reel.offsetWidth; reel.classList.add('hit');
      $('#rn' + k).textContent = R.reels[k] ? nm(R.reels[k]) : t('types')[R.r.type];
      haptic(18); snd('stop'); Fx.spark(reel, 10); done();
    }, dur + 40);
  });
}
function reveal() {
  tick(0); R.busy = 0; const r = R.r; if (!r || !$('.roll')) return;
  S.sel = [...new Set(R.reels.filter(Boolean))]; S.shown = new Set([r.id]); S.relax = [];
  const best = Engine.score(r, S.sel, S.goals);
  S.res = [best, ...Engine.batch(S.sel, S.f, S.goals, S.shown, 2)];
  const n = r._n, f = NF();
  $('#rcard').innerHTML = `<article class="rcard surface" data-card="${r.id}">
   <div class="row wrap" style="gap:.3rem;justify-content:center"><span class="tag best">⭐ ${t('best')}</span><span class="tag">${t('types')[r.type]}</span><span class="tag">${t('cuis')[Engine.CUIS.indexOf(r.cui)]}</span></div>
   <div class="rc-dish vt-d">${art(r)}</div>
   <h2 class="rc-title vt-t">${esc(ttl(r))}</h2>
   <div class="meta"><span>⏱ <b>${r.t}</b> min</span><span>🔥 <b>~${f.format(n.kcal)}</b> ${t('kcal')}</span><span>💪 <b>${f.format(n.p)} g</b> ${t('prot')}</span><span class="est">${t('est')}</span></div>
   <div class="row wrap rc-ings">${r.ing.map(([i]) => `<span class="tag">${ic(i)} ${esc(nm(i))}</span>`).join('')}</div>
   <div class="row" style="gap:.5rem;margin-block-start:.9rem"><button data-act="rcook" class="btn grow">👨‍🍳 ${t('cook')}</button><button data-act="rall" class="btn ghost">💡 ${t('allIdeas')}</button><button data-act="rshare" class="btn ghost" aria-label="${t('share')}">↗</button></div>
  </article>`;
  setMascot('party'); snd('win'); haptic([30, 40, 30]);
  const c = $('#rcard .rcard'), b = c && c.getBoundingClientRect();
  setTimeout(() => conf(innerWidth / 2, b ? b.top + 40 : innerHeight * .5, 70), 200);
  P.rolls = (P.rolls || 0) + 1;
  const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  if (P.rollDay !== day) { P.rollDay = day; P.xp += 5; RX.daily(); setTimeout(() => { toast('🎁 ' + t('daily')); conf(innerWidth / 2, innerHeight * .3, 90); }, 700); }
  save();
}
let tickIv = 0;
function tick(on) { clearInterval(tickIv); if (on && P.sound && !RM.matches) tickIv = setInterval(() => snd('tick'), 75); }
function snd(k) {
  if (!P.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const n = actx.currentTime;
    const tone = (f, s, d, v, type = 'triangle', f2) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.connect(g); g.connect(actx.destination); o.frequency.setValueAtTime(f, n + s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + s + d); g.gain.setValueAtTime(v, n + s); g.gain.exponentialRampToValueAtTime(.001, n + s + d); o.start(n + s); o.stop(n + s + d + .02); };
    if (k === 'tick') tone(1300 + Math.random() * 400, 0, .035, .035, 'square');
    else if (k === 'stop') tone(560, 0, .14, .16, 'triangle', 260);
    else [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .26, .14));
  } catch (e) {}
}
let lastShake = 0, shakeOn = 0;
function onMotion(e) { const a = e.accelerationIncludingGravity || e.acceleration; if (!a || !$('.roll')) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 24 && performance.now() - lastShake > 1500 && !R.busy) { lastShake = performance.now(); haptic(40); roll(); } }
async function enableShake() { if (shakeOn) return; try { if (typeof DeviceMotionEvent.requestPermission === 'function' && (await DeviceMotionEvent.requestPermission()) !== 'granted') return; addEventListener('devicemotion', onMotion); shakeOn = 1; } catch (e) {} }
function surprise() { Fx.spark($('.fab'), 14); openRoll(); }
let ip = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ip = e; if (S.view === 'sel') render(); });
function reward() {
  S.rewarded = 1; const d = new Date().toISOString().slice(0, 10), y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (P.lastDay !== d) { P.streak = P.lastDay === y ? P.streak + 1 : 1; P.lastDay = d; }
  P.xp += 10; save(); haptic([30, 40, 30]); toast('+10 XP 🔥 ' + P.streak);
}
/* share image: illustrations drawn from the sprite (SVG → Image), emoji only as fallback */
const imgC = {};
function svgImg(svg) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }
function symImg(id, ol) {
  const k = id + ol; if (imgC[k]) return imgC[k];
  const s = document.getElementById(id); if (!s) return Promise.resolve(null);
  return imgC[k] = svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.getAttribute('viewBox')}" width="480" height="480" color="${ol}">${s.innerHTML}</svg>`);
}
const wrapTxt = (x, tx, cx, y, mw, lh) => { let l = ''; const L = []; tx.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (x.measureText(n).width > mw && l) { L.push(l); l = w; } else l = n; }); L.push(l); L.slice(0, 3).forEach((q, k) => x.fillText(q, cx, y + k * lh)); };
async function cardImg(r) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), cs = getComputedStyle(document.documentElement), v = k => cs.getPropertyValue(k).trim(), g = x.createLinearGradient(0, 0, 0, 1350), E = '"Apple Color Emoji","Noto Color Emoji",sans-serif', F = 'system-ui,sans-serif';
  const ol = v('--ol') || '#3b2416';
  const [dI, mI, ...iI] = await Promise.all([symImg('d-' + r.type, ol), svgImg(Mascot('party').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="364" ').replace(/var\(--m-ol\)/g, '#2d1b10')), ...r.ing.map(([i]) => symImg('i-' + i, ol))]);
  g.addColorStop(0, v('--bg')); g.addColorStop(1, v('--bg2')); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); x.textAlign = 'center';
  x.fillStyle = v('--acc'); x.font = '800 56px ' + F; x.fillText(t('app'), 540, 120);
  if (dI) x.drawImage(dI, 360, 180, 360, 360); else { x.font = '300px ' + E; x.fillText(DISH[r.type], 540, 560); }
  const sz = r.ing.length > 5 ? 110 : 130, gap = sz + 20;
  r.ing.forEach(([i], k) => { const cx = 540 + (k - (r.ing.length - 1) / 2) * gap; if (iI[k]) x.drawImage(iI[k], cx - sz / 2, 600, sz, sz); else { x.font = '110px ' + E; x.fillText(em(i), cx, 700); } });
  x.fillStyle = v('--ink'); x.font = '800 80px ' + F; wrapTxt(x, ttl(r), 540, 870, 900, 94);
  x.fillStyle = v('--mut'); x.font = '600 46px ' + F; x.fillText('⏱ ' + r.t + ' min · ~' + r._n.kcal + ' kcal', 540, 1170);
  if (mI) x.drawImage(mI, 60, 1120, 150, 182);
  x.fillStyle = v('--acc'); x.font = '700 44px ' + F; x.fillText(location.host || t('app'), 540, 1280);
  return new Promise(res => { try { c.toBlob(b => res(b ? new File([b], 'recipe.png', { type: 'image/png' }) : null), 'image/png'); } catch (e) { res(null); } });
}
async function shareRecipe(id, pre = '') {
  const r = Engine.byId(id), url = location.href.split('#')[0] + '#i=' + r.ing.map(x => x[0]).join(',') + '&r=' + r.id + '&l=' + P.lang, text = (pre ? pre + ' ' : '') + DISH[r.type] + ' ' + ttl(r) + ' — ' + t('app') + ' ' + url;
  try { const f = await cardImg(r); if (f && navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text }); } catch (e) { if (e.name === 'AbortError') return; }
  copyOrShare(text, url);
}
async function copyOrShare(text, url) { try { if (navigator.share) await navigator.share({ title: t('app'), text, url }); else { await navigator.clipboard.writeText(text); toast(t('copied')); } } catch (e) {} }
function addShop(n) { if (needPro()) return; if (!P.shop.some(x => x.n === n)) { P.shop.push({ n, d: 0 }); save(); toast('＋ ' + n); } }

/* ===== actions (event delegation via data-act) ===== */
function markCard(id) { // shared element: dish + title of the card/list row we leave from
  const c = document.querySelector(`[data-card="${id}"]`); if (!c) return;
  const a = c.querySelector('.vt-d'), b = c.querySelector('.vt-t');
  if (a) a.style.viewTransitionName = 'vt-dish'; if (b) b.style.viewTransitionName = 'vt-title';
}
const A = {
  closeModal, openPro, openLang, surprise, share: d => shareRecipe(d.id),
  install: () => { ip && ip.prompt(); ip = null; render(); },
  start: () => { const p = $('#pan'); haptic(15); if (p && getComputedStyle(p).display !== 'none') { p.classList.add('flip'); setTimeout(() => { S.view = P.onb ? 'meal' : 'onb'; render(); }, 420); } else { S.view = P.onb ? 'meal' : 'onb'; render(); } },
  mpick: d => { haptic(8); S.f.meals = S.f.meals.includes(d.k) ? S.f.meals.filter(x => x !== d.k) : [...S.f.meals, d.k]; document.querySelectorAll('.mcard').forEach(b => b.setAttribute('aria-pressed', S.f.meals.includes(b.dataset.k))); Fx.spark(document.querySelector(`.mcard[data-k="${d.k}"] b`), 8); },
  pickings: () => { S.view = 'sel'; render(); },
  pdiet: d => { P.diet = d.k; haptic(8); paint(); },
  pavoid: d => { P.avoid = P.avoid.includes(d.k) ? P.avoid.filter(x => x !== d.k) : [...P.avoid, d.k]; haptic(8); paint(); },
  pgoal: d => { P.goals = P.goals.includes(d.k) ? P.goals.filter(x => x !== d.k) : [...P.goals, d.k]; haptic(8); paint(); },
  onbsave: () => { P.onb = 1; save(); applyProfile(); S.mealInit = 0; const e = S.onbEdit; S.onbEdit = 0; S.view = e ? (S.back || 'meal') : 'meal'; toast('✓ ' + t('profile')); render(); },
  onbskip: () => { P.onb = 1; save(); S.view = 'meal'; render(); },
  profile: () => { closeModal(); S.onbEdit = 1; S.back = S.view === 'onb' ? 'meal' : S.view; S.view = 'onb'; render(); },
  login: () => Account.signIn(),
  rxshop: () => { closeModal(); RX.open(); },
  daycook: d => { const r = Engine.byId(d.id); S.sel = r.ing.map(x => x[0]).slice(0, 6); S.res = [Engine.score(r, S.sel, S.goals)]; S.shown = new Set([r.id]); S.relax = []; S.view = 'res'; S.anim = 1; render(); },
  pantryadd: () => { if (!S.sel.length) return; const n = S.sel.filter(i => Engine.ing[i] && !P.pantry.includes(i)); P.pantry = [...P.pantry, ...n]; save(); toast('🧺 +' + n.length + ' · ' + t('pantry')); if (S.view === 'sel') render(); },
  pantryuse: () => { if (!P.pantry.length) return; const a = [...P.pantry].sort(() => Math.random() - .5).slice(0, 5); S.sel = a; S.shown = new Set(); S.view = 'sel'; render(); generate(); },
  pantryrm: d => { P.pantry = P.pantry.filter(x => x !== d.i); save(); render(); },
  rpantry: () => { R.pan = !R.pan; const b = document.querySelector('[data-act=rpantry]'); if (b) { b.classList.toggle('on', R.pan); b.setAttribute('aria-pressed', R.pan); } haptic(10); if (!R.busy) roll(); },
  rshare: () => shareRecipe(R.r.id, '🎲 ' + t('rollShare')),
  roll: () => openRoll(), reroll: () => { haptic(20); roll(); },
  rlock: d => { const k = +d.k; if (R.busy || !R.reels[k]) return; R.lock[k] = !R.lock[k]; haptic(12); updLocks(); },
  rsound: () => { P.sound = P.sound ? 0 : 1; save(); const b = document.querySelector('[data-act=rsound]'); if (b) { b.textContent = P.sound ? '🔊' : '🔇'; b.setAttribute('aria-pressed', !!P.sound); } snd('stop'); },
  rclose: () => { tick(0); R.busy = 0; closeModal(); if (S.view === 'sel') updSel(); },
  rcook: () => { const id = R.r.id; tick(0); closeModal(); A.cook({ id }); },
  rall: () => { tick(0); closeModal(); S.view = 'res'; S.anim = 1; render(); },
  setPro: d => Tier.set(d.v === '1'),
  lang: async d => { await loadLang(d.l); save(); closeModal(); render(); },
  theme: d => { if (isPro()) P.ptheme = d.k; else P.theme = d.k; save(); haptic(10); if ($('#modal').innerHTML) openSettings(); paint(); },
  look: d => { P.look = d.k; save(); haptic(15); if ($('#modal').innerHTML) openSettings(); paint(); toast((P.look === 'pro' ? '' : '🥚 ') + t(P.look === 'pro' ? 'lookPro' : 'lookPlay')); },
  cyc: () => { const n = THEMES[(THEMES.indexOf(curTheme()) + 1) % THEMES.length]; if (isPro()) P.ptheme = n; else P.theme = n; save(); render(); toast('🎨 ' + thNames()[THEMES.indexOf(n)]); },
  units: d => { P.units = d.u; save(); openSettings(); if (S.view === 'res' || S.view === 'cook') paint(); },
  home: () => { S.view = 'land'; render(); scrollTo(0, 0); },
  nav: d => { if (d.k === 'set') return openSettings(); if (d.k === 'res' && !S.res.length) { S.view = 'sel'; render(); return toast(t('tap')); } if (d.k === 'list' && needPro()) return; S.view = d.k; render(); },
  tog: d => {
    haptic(10); const i = d.i;
    if (S.sel.includes(i)) S.sel = S.sel.filter(x => x !== i);
    else { if (S.sel.length >= 6) return toast(t('max')); S.sel.push(i); S.last = i; Fx.spark(document.querySelector(`.tile[data-i="${CSS.escape(i)}"] b`), 9); }
    updSel();
  },
  sugpick: d => { if (!S.sel.includes(d.i)) { if (S.sel.length >= 6) return toast(t('max')); S.sel.push(d.i); S.last = d.i; } S.q = ''; const q = $('#q'); q.value = ''; $('#sug').hidden = true; updSel(); q.focus(); },
  meal: d => { haptic(8); S.f.meals = !d.k ? [] : S.f.meals.includes(d.k) ? S.f.meals.filter(x => x !== d.k) : [...S.f.meals, d.k]; updFilters(); },
  diet: d => {
    if (needPro()) return; haptic(8); const k = d.k, kind = d.kind;
    if (kind === 'g') S.goals = S.goals.includes(k) ? S.goals.filter(x => x !== k) : [...S.goals, k];
    else if (kind === 'd') S.f.diet = S.f.diet === k ? 'all' : k;
    else if (kind === 'fast') S.f.fast = S.f.fast ? 0 : 1;
    else { const a = kind.slice(2); S.f.avoid = S.f.avoid.includes(a) ? S.f.avoid.filter(x => x !== a) : [...S.f.avoid, a]; }
    updFilters();
  },
  relax: d => { const k = d.k; if (k === 'meals') S.f.meals = []; else if (k === 'fast') S.f.fast = 0; else if (Engine.AVOID.includes(k)) S.f.avoid = S.f.avoid.filter(x => x !== k); else S.f.diet = 'all'; S.shown = new Set(); generate(); },
  go: () => { S.shown = new Set(); generate(); },
  more: () => generate(),
  serv: d => { P.serv = Math.min(6, Math.max(1, P.serv + +d.d)); save(); const o = [...document.querySelectorAll('details.more')].map(x => x.open), y = scrollY; paint(); document.querySelectorAll('details.more').forEach((x, k) => x.open = !!o[k]); scrollTo(0, y); },
  favtog: d => { if (needPro()) return; const id = d.id; P.favs = P.favs.includes(id) ? P.favs.filter(x => x !== id) : [...P.favs, id]; save(); haptic(15); render(); },
  cook: d => { markCard(d.id); S.cook = d.id; S.rewarded = 0; S.ci = 0; S.tm.left = 0; S.tm.total = 0; clearInterval(S.tm.iv); S.view = 'cook'; render(); wake(true); },
  exit: () => {
    clearInterval(S.tm.iv); S.tm.left = 0; S.tm.total = 0; wake(false);
    if (S.ci === 0) { const a = $('.ck-dish .art-w'), b = $('.ck-title'); if (a) a.style.viewTransitionName = 'vt-dish'; if (b) b.style.viewTransitionName = 'vt-title'; S.vtCard = S.cook; }
    else document.querySelectorAll('.cook [style*="view-transition-name"]').forEach(e => { e.style.viewTransitionName = ''; });
    S.view = S.res.length ? 'res' : 'sel'; render();
  },
  ckgo: d => ckGo(S.ci + +d.d),
  tm: d => addTimer(+d.m),
  tmstop: () => { clearInterval(S.tm.iv); S.tm.left = 0; S.tm.total = 0; updTimer(); document.querySelectorAll('.ck-ring').forEach(b => { const e = b.querySelector('.tm-t'); if (e) e.textContent = clock(+b.dataset.m * 60); }); },
  addshop: d => addShop(nm(d.i)),
  tab: d => { S.tab = d.k; render(); },
  shopchk: d => { P.shop[+d.n].d = !P.shop[+d.n].d; save(); render(); },
  shopclear: () => { P.shop = P.shop.filter(x => !x.d); save(); render(); },
  shopshare: () => copyOrShare('🛒 ' + t('shop') + ':\n' + P.shop.filter(x => !x.d).map(x => '• ' + x.n).join('\n'), location.href.split('#')[0]),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) { if (b.classList.contains('scrim') && e.target !== b) return; A[b.dataset.act](b.dataset); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal').innerHTML) return closeModal();
  if (S.view === 'cook' && !$('#modal').innerHTML && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); ckGo(S.ci + ((e.key === 'ArrowRight') !== isRtl() ? 1 : -1)); }
});
const mv = e => { mx = e.clientX; my = e.clientY; const d = document.documentElement.style; d.setProperty('--px', mx / innerWidth - .5); d.setProperty('--py', my / innerHeight - .5); const p = $('#pan'); if (p) { p.style.left = mx + 'px'; p.style.top = my + 'px'; } };
document.addEventListener('pointermove', mv, { passive: true });
document.addEventListener('visibilitychange', () => { if (S.view === 'cook' && document.visibilityState === 'visible') wake(true); });
addEventListener('resize', () => { if (S.view === 'cook') ckGo(S.ci, false); }, { passive: true });
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(reg => {
  const ask = w => { if (!w || !navigator.serviceWorker.controller) return; const b = document.createElement('div'); b.className = 'upd surface'; b.innerHTML = `<span>✨ ${t('updNew')}</span><button class="btn sm">${t('updGo')}</button>`; b.querySelector('button').onclick = () => w.postMessage('skip'); document.body.appendChild(b); };
  if (reg.waiting) ask(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => w.state === 'installed' && ask(w)); });
  let done = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!done) { done = 1; location.reload(); } });
}).catch(() => {}));

/* ===== boot ===== */
(async function boot() {
  try {
    const [ing, recs] = await Promise.all([getJSON('data/ingredients.json'), getJSON('data/recipes.json'), loadLang(P.lang).catch(() => loadLang('en')), loadSprite()]);
    Engine.init(ing, recs); applyProfile();
    const H = new URLSearchParams(location.hash.slice(1)), ids = (H.get('i') || '').split(',').filter(i => Engine.ing[i]).slice(0, 6);
    if (LANGS.some(x => x[0] === H.get('l')) && H.get('l') !== P.lang) await loadLang(H.get('l'));
    const rr = Engine.byId(H.get('r') || '');
    if (rr) { S.sel = ids.length ? ids : rr.ing.map(x => x[0]); S.res = [Engine.score(rr, S.sel, [])]; S.shown = new Set([rr.id]); S.view = 'res'; S.anim = 1; render(); }
    else if (ids.length) { S.sel = ids; S.view = 'sel'; render(); generate(); }
    else if (location.hash === '#roll') { P.onb = 1; S.view = 'meal'; render(); history.replaceState(null, '', location.pathname); openRoll(); }
    else render();
  } catch (e) {
    $('#app').innerHTML = `<div class="splash"><b>⚠️</b><span>Offline? ${esc(e.message)}</span></div>`;
  }
})();
