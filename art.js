/* Kaj skuhati zdaj? — maskota (SVG) in delčni učinki (canvas). Brez odvisnosti. */
'use strict';
/* ===== Maskota: jajček v kuharski kapi. Razpoloženja: 'happy' (vesela), 'think' (razmišlja), 'party' (slavi). ===== */
const Mascot = (mood = 'happy', cls = '') => {
  const o = (w = 4) => `stroke="var(--m-ol)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`, O = o();
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#fffaf0" ${O}/>`;
  const arm = d => `<path d="${d}" fill="none" ${O}/>`;
  const eyes = {
    happy: `<g class="eyes"><ellipse cx="47" cy="88" rx="5.5" ry="7.5" fill="var(--m-ol)"/><ellipse cx="73" cy="88" rx="5.5" ry="7.5" fill="var(--m-ol)"/><circle cx="49" cy="85" r="2" fill="#fff"/><circle cx="75" cy="85" r="2" fill="#fff"/></g>`,
    think: `<g class="eyes"><ellipse cx="50" cy="86" rx="5" ry="7" fill="var(--m-ol)"/><ellipse cx="76" cy="86" rx="5" ry="7" fill="var(--m-ol)"/><circle cx="52" cy="82.5" r="2" fill="#fff"/><circle cx="78" cy="82.5" r="2" fill="#fff"/></g><path d="M41 73q7-5 13-2M68 72q6-2 12 1" fill="none" ${o(3.2)}/>`,
    party: `<path d="M40 90q7-10 14 0M66 90q7-10 14 0" fill="none" ${O}/>`,
  }[mood];
  const mouth = {
    happy: `<path d="M50 103Q60 116 70 103Z" fill="#9a3412" ${o(3.2)}/><path d="M55 108.5Q60 111.5 65 108.5" fill="none" stroke="#fb7185" stroke-width="3" stroke-linecap="round"/>`,
    think: `<path d="M57 108q5-3 10 0" fill="none" ${o(3.2)}/>`,
    party: `<path d="M45 101Q60 126 75 101Z" fill="#9a3412" ${o(3.2)}/><path d="M52 111Q60 118 68 111" fill="none" stroke="#fb7185" stroke-width="4" stroke-linecap="round"/>`,
  }[mood];
  const arms = {
    happy: arm('M26 102Q14 110 17 120') + hand(17, 121) + `<g class="wave">${arm('M94 98Q108 88 106 72')}${hand(106, 70)}</g>`,
    think: arm('M26 102Q14 110 17 120') + hand(17, 121) + arm('M93 104Q90 118 76 117') + hand(74, 116),
    party: `<g class="up">${arm('M27 94Q12 80 15 63')}${hand(15, 61)}${arm('M93 94Q108 80 105 63')}${hand(105, 61)}</g>`,
  }[mood];
  const extra = mood === 'think'
    ? `<g class="dots"><circle cx="99" cy="43" r="3.5" fill="#fffaf0" ${o(2.6)}/><circle cx="107" cy="31" r="5" fill="#fffaf0" ${o(2.6)}/><circle cx="114" cy="15" r="7" fill="#fffaf0" ${o(2.6)}/></g>`
    : mood === 'party' ? `<g class="spark">${[[8, 40, 1], [112, 36, .8], [100, 128, .7], [14, 126, .6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z" fill="#fcd34d" stroke="var(--m-ol)" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}</g>` : '';
  return `<svg class="mascot m-${mood} ${cls}" viewBox="-4 -4 128 156" aria-hidden="true" focusable="false">
  <ellipse class="m-sh" cx="60" cy="146" rx="30" ry="4.5" fill="#000" opacity=".12"/>
  <g class="m-body">
   <ellipse cx="47" cy="140" rx="10" ry="5.5" fill="#f59e0b" ${o(3.4)}/><ellipse cx="73" cy="140" rx="10" ry="5.5" fill="#f59e0b" ${o(3.4)}/>
   ${arms}
   <path d="M60 36C84 36 98 72 98 99C98 125 82 141 60 141S22 125 22 99C22 72 36 36 60 36Z" fill="#fffaf0" ${O}/>
   <path d="M86 70C93 82 95 104 88 120C82 132 70 137 60 138C78 128 88 104 86 70Z" fill="#f3e3c8"/>
   <circle cx="42" cy="22" r="13" fill="#fff" ${O}/><circle cx="78" cy="22" r="13" fill="#fff" ${O}/><circle cx="60" cy="14" r="16" fill="#fff" ${O}/>
   <rect x="36" y="27" width="48" height="16" rx="5" fill="#fff" ${O}/><path d="M50 30v10M60 30v10M70 30v10" stroke="#e5dccf" stroke-width="2.4" stroke-linecap="round"/>
   <ellipse cx="39" cy="101" rx="7.5" ry="4.5" fill="#fda4af" opacity=".85"/><ellipse cx="81" cy="101" rx="7.5" ry="4.5" fill="#fda4af" opacity=".85"/>
   ${eyes}${mouth}
  </g>${extra}</svg>`;
};

/* ===== Fx: en canvas čez zaslon; para, konfeti, iskre. Teče le, ko so delci; ob prefers-reduced-motion ne nariše ničesar. ===== */
const Fx = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  let cv = null, x = null, W = 0, H = 0, raf = 0, last = 0;
  const P = [], E = [];
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  function size() { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
  function ensure() {
    if (cv) return true; if (RM.matches) return false;
    cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    x = cv.getContext('2d'); size(); addEventListener('resize', size, { passive: true }); return true;
  }
  const kick = () => { if (!raf && !document.hidden && cv) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  function loop(now) {
    const dt = Math.min(3, (now - last) / 16.67); last = now;
    x.clearRect(0, 0, W, H);
    for (let k = E.length - 1; k >= 0; k--) { // emitters (steam sources)
      const e = E[k]; if (!e.el.isConnected) { E.splice(k, 1); continue; }
      const r = e.el.getBoundingClientRect(); e.off = r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || !r.width; if (e.off) continue;
      e.acc += e.rate * dt;
      while (e.acc >= 1) { e.acc--; P.push({ k: 'v', e, x: r.left + r.width * (.3 + Math.random() * .4), y: r.top + r.height * e.top, vx: (Math.random() - .5) * .3, vy: -(.55 + Math.random() * .5), r: r.width * .035 + Math.random() * 3, g: r.width * .0011 + .05, a: 0, life: 0, max: 70 + Math.random() * 40, ph: Math.random() * 6, c: e.c }); }
    }
    for (let k = P.length - 1; k >= 0; k--) {
      const p = P[k]; p.life += p.e && (p.e.off || !p.e.el.isConnected) ? dt * 6 : dt;
      if (p.life > p.max || p.y > H + 40) { P.splice(k, 1); continue; }
      const f = p.life / p.max;
      if (p.k === 'v') { // vapour
        p.x += (p.vx + Math.sin(p.ph + p.life * .06) * .35) * dt; p.y += p.vy * dt; p.r += p.g * dt;
        x.globalAlpha = Math.sin(Math.PI * f) * .2; x.fillStyle = `rgb(${p.c})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
      } else if (p.k === 'c') { // confetti
        p.vy += .22 * dt; p.vx *= Math.pow(.985, dt); p.vy *= Math.pow(.985, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        x.globalAlpha = f > .8 ? (1 - f) * 5 : 1; x.fillStyle = p.c;
        x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, Math.cos(p.life * .18 + p.ph)); x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
      } else { // sparkle
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.92, dt); p.vy *= Math.pow(.92, dt);
        const s = p.r * (1 - f); x.globalAlpha = 1 - f; x.fillStyle = p.c; x.beginPath();
        x.moveTo(p.x, p.y - s); x.lineTo(p.x + s * .3, p.y - s * .3); x.lineTo(p.x + s, p.y); x.lineTo(p.x + s * .3, p.y + s * .3);
        x.lineTo(p.x, p.y + s); x.lineTo(p.x - s * .3, p.y + s * .3); x.lineTo(p.x - s, p.y); x.lineTo(p.x - s * .3, p.y - s * .3); x.fill();
      }
    }
    x.globalAlpha = 1;
    raf = P.length || E.length ? requestAnimationFrame(loop) : 0;
    if (!raf) x.clearRect(0, 0, W, H);
  }
  const pal = () => [css('--acc'), css('--acc2'), css('--glow'), '#fcd34d', '#6cc15a', '#ef5a45', '#5aa9e6'];
  return {
    /** Konfeti iz točke (x, y) navzgor; n delcev. */
    confetti(cx = innerWidth / 2, cy = innerHeight * .45, n = 120) {
      if (!ensure()) return; const C = pal();
      for (let k = 0; k < n && P.length < 500; k++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 9; P.push({ k: 'c', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, ph: Math.random() * 6, c: C[k % C.length], life: 0, max: 150 + Math.random() * 60 }); }
      kick();
    },
    /** Iskre okoli elementa (mikro-interakcija). */
    spark(el, n = 10) {
      if (!el || !ensure()) return; const r = el.getBoundingClientRect(), C = pal(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let k = 0; k < n && P.length < 500; k++) { const a = Math.PI * 2 * k / n + Math.random() * .4, v = 3 + Math.random() * 3; P.push({ k: 's', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5 + Math.random() * 5, c: C[k % 4], life: 0, max: 28 + Math.random() * 12 }); }
      kick();
    },
    /** Para nad elementom, dokler je v DOM-u. top = višina izvora (delež elementa). */
    steam(el, rate = .28, top = .2) {
      if (!el || !ensure() || E.some(e => e.el === el)) return;
      E.push({ el, rate, top, acc: 0, c: css('--steam') || '150,120,100' }); kick();
    },
    clear() { P.length = 0; E.length = 0; },
  };
})();

/* ===== RecipeArt: ilustracija jedi za vsak recept (15 tipov posode × barve glavnih sestavin × sličice sestavin na vrhu).
   r.art = tip (data/recipes.json, nastavi tools/assign-art.js), pro = eleganten videz, pre = predpona simbolov ('i' / 'l'). ===== */
const RecipeArt = (() => {
  const COL = { testenine: '#f3d27a', riz: '#f4efe4', krompir: '#e3b36a', kruh: '#e6a95c', moka: '#f6ecd6', ovsc: '#e8cf9c', piscanec: '#e9a35c', mleto: '#b9634a', klobase: '#c9573c', tuna: '#c9a08a', sunka: '#f2a2a2', slanina: '#e8706a', losos: '#ff8f6b', cebula: '#e8c27a', cesen: '#f5ecdc', paradiznik: '#e5533d', paprika: '#e04a35', korenje: '#f08a2c', bucke: '#6cae4f', gobe: '#c99a6b', spinaca: '#4f9e47', solata: '#8fcf6a', kumare: '#7cbf6a', brokoli: '#3e9b4f', bucka: '#f39a3a', avokado: '#9cc46a', jajcevec: '#7b4ea3', olive: '#6b7a3a', jajca: '#fcd34d', mleko: '#f7f7f2', sir: '#fcd34d', smetana: '#fbf7ec', jogurt: '#fbf7f0', maslo: '#ffe17a', fizol: '#a8432f', lec: '#e07b39', koruza: '#fcd34d', pasata: '#c93a2c', med: '#f5a623', jabolko: '#ef5a45', banana: '#fcd34d', limona: '#fde68a', jagode: '#ef4444', oreski: '#c58b4f', cokolada: '#6b3a20', kuskus: '#f1cf6e', tortilje: '#f0cf8a', rezanci: '#f6d67a', govedina: '#a8473f', kozice: '#ff8f6b', polenta: '#f6c64a', zelje: '#c6e59a', cvetaca: '#f6efdc', grah: '#7cc36a', por: '#b7e07a', batata: '#f08a3c', cili: '#ef4444', mozzarella: '#fbf8f0', feta: '#fbf7ee', skuta: '#fbf7ee', cicerika: '#e9c27a', kokosovo: '#f7f3ea', sojina: '#6b3a20', kari: '#e9a321', persilj: '#4fae55', bazilika: '#3e9b4f', ingver: '#e3b46b', arasidovo: '#c98a45', pomaranca: '#f8963a', borovnice: '#4a5fb0', cimet: '#a0522d', kvinoja: '#efe0b8', ajda: '#a8743e', puran: '#e9b07a', origano: '#7f9a3a', meta: '#5fcf8a', rozmarin: '#4e8a5a', kumina: '#b07a3c', mletapaprika: '#d93a2a', mango: '#fbb03b', bulgur: '#d9a85a', tofu: '#f8f1dc', oslic: '#f2ede4', parmezan: '#f6dc8a', kislasmetana: '#fbf8f0', koriander: '#6cc15a', limeta: '#8fd16a', sladkor: '#fbfbfb', kakav: '#6b3a20', kis: '#f3d98a' };
  const NOTOP = new Set(['moka', 'mleko', 'maslo', 'sladkor', 'kis', 'sojina', 'pasata', 'smetana', 'kokosovo', 'kari', 'kakav', 'kumina', 'mletapaprika', 'cimet', 'ovsc', 'kislasmetana']);
  const GREEN = ['solata', 'spinaca', 'kumare', 'zelje', 'bucke', 'persilj', 'meta', 'koriander', 'brokoli', 'avokado'];
  const CUI = { ce: '#f07a5a', med: '#5aa9e6', asia: '#e2573f', latam: '#6cc15a', me: '#f5b83a', us: '#7b8cde', in: '#f8963a', intl: '#ef5a8a' };
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), to = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => { const x = hx(a), y = hx(b); return to(x.map((v, i) => v * (1 - k) + y[i] * k)); };
  const mute = h => { const [r, g, b] = hx(h), l = .3 * r + .59 * g + .11 * b; return mix(to([r, g, b].map(v => v * .78 + l * .22)), '#ece6dc', .28); };
  const P = (d, f, o, w, ex = '') => `<path d="${d}" fill="${f}" stroke="${o}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${ex}/>`;
  const E = (x, y, rx, ry, f, o, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${o}" stroke-width="${w}"/>`;
  const C = (x, y, r, f, o, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${o}" stroke-width="${w}"/>`;
  const POS = { soup: [[34, 30], [62, 27]], bowl: [[28, 16], [54, 10], [78, 17]], salad: [[28, 14], [54, 8], [78, 15]], pasta: [[70, 34], [30, 52]], pan: [[30, 40], [56, 46], [76, 36]], glass: [[78, 62]], jar: [[70, 14]], stack: [[48, 10]], toast: [[36, 28], [62, 30]], wrap: [[34, 34], [62, 32]], skewer: [[6, 68], [88, 72]], balls: [[84, 36]], dip: [[16, 58], [86, 56]], tray: [[24, 30], [52, 36], [78, 30]], plate: [[34, 40], [66, 42]] };
  function draw(kind, c1, c2, pro, o, w, cui) {
    const sh = pro ? '' : '<ellipse cx="60" cy="96" rx="46" ry="4" fill="#000" opacity=".1"/>';
    const white = pro ? '#fbfaf7' : '#fffdf8', bowlC = pro ? '#e9ebee' : (CUI[cui] || '#7cc6e8'), dark = pro ? '#c9c6c0' : '#3d4a5c', light = mix(c1, '#ffffff', .35);
    const plate = (cy = 66, rx = 52, ry = 26) => E(60, cy, rx, ry, white, o, w) + E(60, cy, rx * .74, ry * .72, white, o, w * .7);
    switch (kind) {
      case 'soup': return sh + P('M12 50H108C108 78 88 94 60 94S12 78 12 50Z', bowlC, o, w) + E(60, 50, 48, 11, c1, o, w) + E(60, 49, 30, 5, light, 'none', 0) + (pro ? '' : P('M44 34c-4-6 4-8 0-14M60 32c-4-6 4-8 0-14M76 34c-4-6 4-8 0-14', 'none', '#fff', 2.4, ' opacity=".6"'));
      case 'bowl': return sh + P('M18 52C24 30 96 30 102 52Z', c1, o, w) + C(44, 44, 5, c2, o, w * .7) + C(70, 42, 4.5, c2, o, w * .7) + C(58, 38, 4, light, o, w * .7) + P('M10 52H110C110 80 88 94 60 94S10 80 10 52Z', pro ? '#ece9e3' : bowlC, o, w) + (pro ? '' : P('M14 64H106', 'none', '#fff', 2.6, ' opacity=".55"'));
      case 'salad': return sh + P('M16 50C22 20 98 20 104 50Z', c1, o, w) + C(42, 38, 5, c2, o, w * .7) + C(72, 36, 5, light, o, w * .7) + P('M10 50H110C110 78 88 94 60 94S10 78 10 50Z', pro ? '#efe9df' : bowlC, o, w);
      case 'pasta': return sh + plate(62, 54, 30) + E(60, 60, 30, 15, c2, 'none', 0) + [0, 1, 2, 3].map(k => { const d = `M${30 + k * 8} ${54 + (k % 2) * 5}c6-8 12 8 18 0s12 8 18 0`; return P(d, 'none', o, (pro ? 4 : 6) + w) + P(d, 'none', c1, pro ? 4 : 6); }).join('');
      case 'pan': return sh + P('M98 56L118 46', 'none', o, w + 5) + P('M98 56L118 46', 'none', dark, 5) + E(58, 58, 46, 30, dark, o, w) + E(58, 58, 38, 24, c1, o, w * .8) + E(52, 52, 14, 6, light, 'none', 0);
      case 'glass': return sh + P('M66 6L58 30', 'none', mix(c2, '#ffffff', .2), 4) + P('M38 18H82L76 94H44Z', pro ? '#f3f6f8' : '#e8f2fb', o, w) + P('M41 40H79L76 92H44Z', c1, 'none', 0) + P('M42 44H78', 'none', light, 3) + P('M38 18H82L76 94H44Z', 'none', o, w);
      case 'jar': return sh + P('M36 26H84V86C84 92 80 94 74 94H46C40 94 36 92 36 86Z', pro ? '#f3f6f8' : '#e8f2fb', o, w) + P('M37 60H83V86C83 91 80 93 74 93H46C40 93 37 91 37 86Z', c1, 'none', 0) + P('M37 44H83V60H37Z', c2, 'none', 0) + P('M36 44C44 36 52 46 60 40S76 36 84 44', white, o, w * .8) + P('M36 26H84V86C84 92 80 94 74 94H46C40 94 36 92 36 86Z', 'none', o, w);
      case 'stack': return sh + plate(80, 50, 14) + [0, 1, 2].map(k => E(60, 72 - k * 11, 36, 9, pro ? '#e8c99a' : '#eab86a', o, w)).join('') + P('M30 48C40 56 52 44 60 52S82 46 90 50', 'none', c1, 4) ;
      case 'toast': return sh + P('M22 88V46C14 44 12 30 22 24C32 16 46 18 52 22C58 16 74 14 86 22C96 30 96 44 88 46V88Z', pro ? '#e2c49a' : '#e6a95c', o, w) + P('M30 82V50C24 48 22 38 28 32C36 26 46 28 52 32C58 26 72 24 82 32C88 38 86 48 80 50V82Z', pro ? '#f1e3c8' : '#f6d6a0', 'none', 0) + P('M28 52C40 42 74 42 84 50C80 60 34 62 28 52Z', c1, o, w * .8);
      case 'wrap': return sh + plate(76, 52, 16) + P('M20 72C20 38 100 38 100 72Z', pro ? '#efdcb4' : '#f0cf8a', o, w) + P('M30 60C40 44 80 44 90 60', c1, o, w * .8) + P('M36 54C46 46 74 46 84 54', c2, 'none', 0);
      case 'skewer': return sh + plate(70, 52, 22) + P('M14 62L106 44', 'none', pro ? '#b9a68a' : '#c9a271', 3) + [0, 1, 2, 3, 4].map(k => `<rect x="${24 + k * 15}" y="${41 - k * 3}" width="13" height="16" rx="4" fill="${k % 2 ? c2 : c1}" stroke="${o}" stroke-width="${w}" transform="rotate(-11 ${30 + k * 15} ${49 - k * 3})"/>`).join('');
      case 'balls': return sh + plate(66, 52, 26) + E(60, 64, 34, 14, c2, 'none', 0) + [[44, 56], [62, 52], [78, 58], [54, 66], [70, 68]].map(([x, y]) => C(x, y, 9, c1, o, w) + C(x - 3, y - 3, 2.5, light, 'none', 0)).join('');
      case 'dip': return sh + E(60, 62, 46, 26, pro ? '#ece9e3' : '#f7a6c0', o, w) + E(60, 60, 38, 20, c1, o, w * .7) + P('M40 60C46 50 62 70 72 58C76 54 80 56 82 60', 'none', mix(c1, '#000000', .18), 2.4) + C(58, 58, 3, pro ? '#c9b98a' : '#e8c15a', 'none', 0);
      case 'tray': return sh + `<rect x="10" y="44" width="100" height="44" rx="${pro ? 6 : 10}" fill="${dark}" stroke="${o}" stroke-width="${w}"/><rect x="16" y="49" width="88" height="34" rx="6" fill="${pro ? '#dedad3' : '#56657a'}"/>` + [[30, 64, c1], [50, 60, c2], [70, 66, c1], [88, 60, c2], [40, 74, c2], [64, 76, c1], [84, 74, c1]].map(([x, y, c]) => E(x, y, 9, 6, c, o, w * .8)).join('');
      default: return sh + plate(66, 54, 28) + P('M34 66C34 52 58 48 66 56C74 62 72 76 58 78C46 80 34 76 34 66Z', c1, o, w) + E(82, 64, 12, 8, c2, o, w * .8) + E(48, 60, 8, 4, light, 'none', 0);
    }
  }
  return function (r, pro, pre = 'i') {
    const o = 'currentColor', w = pro ? 1.4 : 2.4, by = r.ing.slice().sort((a, b) => b[1] - a[1]);
    const main = by.filter(x => x[1] >= 15).map(x => x[0]), cs = (main.length ? main : by.map(x => x[0])).map(i => COL[i] || '#e8c58a');
    let c1 = cs[0], c2 = cs[1] || mix(cs[0], '#000000', .15);
    if (r.art === 'pasta') { const p = by.find(x => x[0] === 'testenine' || x[0] === 'rezanci'); const s = by.find(x => x[0] !== (p && p[0])); c1 = COL[p ? p[0] : by[0][0]]; c2 = s ? COL[s[0]] || c2 : c2; }
    if (r.art === 'salad') { const g = by.find(x => GREEN.includes(x[0])); if (g) { c2 = c1; c1 = COL[g[0]]; } }
    if (pro) { c1 = mute(c1); c2 = mute(c2); }
    const tops = by.map(x => x[0]).filter((x, k, a) => a.indexOf(x) === k && !NOTOP.has(x)).slice(0, (POS[r.art] || POS.plate).length);
    const t = tops.map((i, k) => { const [x, y] = (POS[r.art] || POS.plate)[k]; return `<use href="#${pre}-${i}" x="${x}" y="${y}" width="26" height="26"/>`; }).join('');
    return `<svg class="art" viewBox="0 0 120 100" aria-hidden="true" focusable="false">${draw(r.art, c1, c2, pro, o, w, r.cui)}${t}</svg>`;
  };
})();
