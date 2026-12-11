// Uporaba: node tools/check-i18n.js   (iz korena projekta)
// Preveri: vsak recept ima vseh N jezikov, enako število korakov, ujemanje številk (min, °C, količine),
// brez praznih nizov, vse sestavine obstajajo in imajo ime v vsakem jeziku, vsi UI nizi v vseh jezikih (enaka oblika),
// zastavice brez protislovij, unikatni id-ji in naslovi. Vrne exit 1 ob kakršni koli napaki.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const LANGS = fs.readdirSync(path.join(R, 'i18n')).filter(f => /^ui\.\w+\.json$/.test(f)).map(f => f.split('.')[1]).sort((a, b) => a === 'sl' ? -1 : b === 'sl' ? 1 : a.localeCompare(b));
let bad = 0, warn = 0; const err = m => { bad++; if (bad < 60) console.log('✗', m); }, w = m => { warn++; console.log('⚠', m); };
const ingD = rd('data/ingredients.json'), ING = ingD.ingredients, recs = rd('data/recipes.json');
const MEALS = ['bf', 'br', 'lu', 'di', 'sn', 'de'], CUIS = ['ce', 'med', 'asia', 'latam', 'me', 'us', 'in', 'intl'], TAGS = ['cheap', 'kids', 'comfort'];
const ids = new Set(), slugs = new Set();
recs.forEach(r => {
  if (ids.has(r.id)) err('podvojen id ' + r.id); ids.add(r.id);
  if (slugs.has(r.slug)) err('podvojen slug ' + r.slug); slugs.add(r.slug);
  if (!(r.t > 0 && r.t <= 600)) err(r.id + ': čas ' + r.t);
  if (![0, 1, 2].includes(r.type)) err(r.id + ': tip ' + r.type);
  if (!CUIS.includes(r.cui)) err(r.id + ': kuhinja ' + r.cui);
  if (!r.meals.length || r.meals.some(m => !MEALS.includes(m))) err(r.id + ': obroki ' + r.meals);
  (r.tags || []).forEach(t => TAGS.includes(t) || err(r.id + ': neznana oznaka ' + t));
  if (r.ing.length < 1 || r.ing.length > 8) err(r.id + ': število sestavin ' + r.ing.length);
  r.ing.forEach(([i, g]) => { if (!ING[i]) err(r.id + ': neznana sestavina ' + i); if (!(g > 0 && g < 1000)) err(r.id + ': količina ' + i + ' ' + g); });
  if (r.type === 0 && r.t > 15) w(r.id + ': tip »hitro« traja ' + r.t + ' min');
});
for (const k in ingD.sub || {}) [k, ...ingD.sub[k]].forEach(i => ING[i] || err('SUB: neznana sestavina ' + i));
for (const i in ING) { const x = ING[i]; if (!x.n || x.n.length !== 4) err('sestavina ' + i + ': manjka hranilna vrednost'); if (x.tags.includes('meat') && x.tags.includes('vegan')) err(i + ': protislovne oznake'); }
// languages
const nums = s => (s.match(/\d+/g) || []).join(',');
const uiBase = rd('i18n/ui.sl.json'), recBase = rd('i18n/recipes.sl.json');
const titles = {};
LANGS.forEach(l => {
  const u = rd(`i18n/ui.${l}.json`), rt = rd(`i18n/recipes.${l}.json`);
  if (!u.ui._meta || !u.ui._meta.dir || !u.ui._meta.title) err(l + ': manjka _meta (dir/title)');
  for (const k in uiBase.ui) {
    const a = uiBase.ui[k], b = u.ui[k];
    if (b === undefined || b === '' || (Array.isArray(b) && b.some(x => !x))) { err(`${l}: UI niz "${k}" manjka/prazen`); continue; }
    if (Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)) err(`${l}: UI niz "${k}" ima drugačno obliko`);
    if (typeof a === 'string') ['{f}', '{n}', '{a}', '{b}'].forEach(p => a.includes(p) !== b.includes(p) && err(`${l}: UI "${k}" nadomestek ${p}`));
  }
  for (const k in u.ui) if (!(k in uiBase.ui)) err(`${l}: odvečen UI niz "${k}"`);
  for (const i in ING) if (!u.ing[i]) err(`${l}: sestavina ${i} nima imena`);
  titles[l] = new Set();
  recs.forEach(r => {
    const x = rt[r.id], s = recBase[r.id];
    if (!x) return err(`${l}: recept ${r.id} ni preveden`);
    const [t, st] = x;
    if (!t || !st || !st.length || st.some(q => !q || !q.trim())) err(`${l}: ${r.id} prazen naslov/korak`);
    if (titles[l].has(t)) w(`${l}: podvojen naslov "${t}"`); titles[l].add(t);
    if (st.length !== s[1].length) err(`${l}: ${r.id} ima ${st.length} korakov, sl ${s[1].length}`);
    else st.forEach((q, n) => nums(q) !== nums(s[1][n]) && err(`${l}: ${r.id} korak ${n + 1} številke [${nums(q)}] ≠ sl [${nums(s[1][n])}]`));
  });
  for (const id in rt) if (!ids.has(id)) err(`${l}: odvečen recept ${id}`);
});
console.log(`Jeziki: ${LANGS.length} (${LANGS.join(', ')}) · UI nizov: ${Object.keys(uiBase.ui).length} · sestavin: ${Object.keys(ING).length} · receptov: ${recs.length}`);
console.log(`Pokritost prevodov receptov: ${LANGS.length}/${LANGS.length} jezikov` + (bad ? ' (z napakami)' : ''));
console.log(bad ? bad + ' napak(e)' : 'OK' + (warn ? ` (${warn} opozoril)` : ''));
process.exit(bad ? 1 : 0);
