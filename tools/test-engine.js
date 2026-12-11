// Uporaba: node tools/test-engine.js [--strict]
// 1) Trdi filtri: noben predlog ne krši prehrane/izogibanj/obroka (deterministično, 3000 primerov) → napaka = exit 1
// 2) Protislovja zastavic (vegansko z živalskimi sestavinami ipd.) → exit 1
// 3) Pokritost: 1000 naključnih kombinacij 1–6 pogostih sestavin → delež z ≥ 3 smiselnimi, različnimi predlogi
//    (cilj 3.0: ≥ 95 %; z --strict pade, če cilj ni dosežen)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const E = require(path.join(R, 'engine.js'));
const rd = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
E.init(rd('data/ingredients.json'), rd('data/recipes.json'));
let seed = 42; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (a, k) => { const c = [...a], o = []; while (o.length < k && c.length) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return o; };
let bad = 0; const err = m => { bad++; if (bad < 20) console.log('✗', m); };
// 2) contradictions
E.recipes.forEach(r => {
  const tags = new Set(r.ing.flatMap(([i]) => E.ing[i].tags));
  if (r._diet.vegan && (tags.has('egg') || tags.has('dairy') || tags.has('meat') || tags.has('fish') || tags.has('honey'))) err(r.id + ' vegansko z živalskimi sestavinami');
  if (r._diet.veg && (tags.has('meat') || tags.has('fish'))) err(r.id + ' vegetarijansko z mesom/ribo');
  if (!r._avoid.has('gluten') && tags.has('gluten')) err(r.id + ' brez glutena z glutenom');
});
// 1) hard filters
const ALL = Object.keys(E.ing), DIETS = ['all', 'veg', 'vegan', 'pesc'];
for (let k = 0; k < 3000; k++) {
  const f = { diet: DIETS[k % 4], avoid: pick(E.AVOID, k % 3), meals: pick(E.MEALS, k % 2), fast: k % 7 === 0 };
  const sel = pick(ALL, 1 + (k % 6)), out = E.batch(sel, f, pick(E.GOALS, k % 2));
  out.forEach(x => { if (!E.passHard(x.r, f)) err(`filter kršen: ${x.r.id} za ${JSON.stringify(f)}`); });
  const tagsOf = r => new Set(r.ing.flatMap(([i]) => E.ing[i].tags));
  out.forEach(({ r }) => { const t = tagsOf(r);
    if (f.diet === 'vegan' && ['egg', 'dairy', 'meat', 'fish', 'honey'].some(x => t.has(x))) err('vegan kršen ' + r.id);
    if (f.diet === 'veg' && (t.has('meat') || t.has('fish'))) err('veg kršen ' + r.id);
    if (f.avoid.includes('lactose') && t.has('dairy')) err('laktoza kršena ' + r.id);
    if (f.avoid.includes('nuts') && t.has('nuts')) err('oreščki kršeni ' + r.id);
  });
}
// 3) coverage
const COMMON = ['jajca', 'cebula', 'cesen', 'krompir', 'testenine', 'riz', 'paradiznik', 'sir', 'mleko', 'kruh', 'piscanec', 'korenje', 'paprika', 'mleto', 'maslo', 'jogurt', 'moka', 'gobe', 'tuna', 'smetana', 'bucke', 'solata', 'kumare', 'fizol', 'limona', 'banana', 'jabolko', 'pasata', 'spinaca', 'klobase'].filter(i => E.ing[i]);
let ok = 0, okRelax = 0;
for (let k = 0; k < 1000; k++) {
  const sel = pick(COMMON, 1 + Math.floor(rnd() * 6)), out = E.batch(sel, {}, []);
  const distinct = new Set(out.map(x => x.r.id)).size >= 3 && new Set(out.map(x => x.r.type + x.r.cui)).size >= 2;
  if (distinct) ok++;
}
const pct = ok / 10;
console.log(`Recepti: ${E.recipes.length} · trdi filtri: ${bad ? 'NAPAKE' : 'OK (3000 primerov)'} · pokritost: ${pct} % kombinacij da ≥ 3 smiselne različne predloge (cilj 95 %)`);
const strict = process.argv.includes('--strict');
if (strict && pct < 95) { console.log('✗ pokritost pod ciljem'); bad++; }
console.log(bad ? bad + ' napak(e)' : 'OK');
process.exit(bad ? 1 : 0);
