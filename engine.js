/* Kaj skuhati zdaj? — Engine (shared by the app and node tools; no dependencies)
 * Data: data/ingredients.json + data/recipes.json (language-neutral).
 * Definitions (documented in README, tested by tools/):
 *  - Hard filters (never violated): diet (all|veg|vegan|pesc), avoid[] (gluten, lactose, nuts, egg, pork, fish, sugar),
 *    meals[] (recipe must belong to at least one selected meal), fast (t <= 10 min).
 *  - Soft goals (raise the score only): healthy (<= 450 kcal/serving and not fried), protein (>= 25 g/serving),
 *    lowcarb (<= 20 g carbs/serving), quick (<= 15 min), cheap, kids, comfort (manual tags).
 *  - Nutrition is an ESTIMATE: sum(ingredient per 100 g × grams per serving), staples (oil, salt) ignored.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const AVOID = ['gluten', 'lactose', 'nuts', 'egg', 'pork', 'fish', 'sugar'];
  const GOALS = ['healthy', 'protein', 'lowcarb', 'quick', 'cheap', 'kids', 'comfort'];
  const MEALS = ['bf', 'br', 'lu', 'di', 'sn', 'de'];
  const CUIS = ['ce', 'med', 'asia', 'latam', 'me', 'us', 'in', 'intl'];
  const TAG2AVOID = { gluten: 'gluten', dairy: 'lactose', nuts: 'nuts', egg: 'egg', pork: 'pork', fish: 'fish', shellfish: 'fish', sugar: 'sugar' };

  let ING = {}, SUB = {}, RECIPES = [], BYID = {}, BYING = {};

  function derive(r) {
    const tags = new Set(), n = { kcal: 0, p: 0, c: 0, f: 0 };
    r.ing.forEach(([id, g]) => {
      const x = ING[id];
      if (!x) return;
      x.tags.forEach(t => tags.add(t));
      n.kcal += x.n[0] * g / 100; n.p += x.n[1] * g / 100; n.c += x.n[2] * g / 100; n.f += x.n[3] * g / 100;
    });
    Object.keys(n).forEach(k => (n[k] = Math.round(n[k])));
    const avoid = new Set();
    tags.forEach(t => TAG2AVOID[t] && avoid.add(TAG2AVOID[t]));
    const meat = tags.has('meat'), fish = tags.has('fish') || tags.has('shellfish');
    const animal = meat || fish || tags.has('egg') || tags.has('dairy') || tags.has('honey');
    const diets = { all: true, pesc: !meat, veg: !meat && !fish, vegan: !animal };
    const goals = new Set(r.tags || []);
    if (n.kcal <= 450 && !r.fried) goals.add('healthy');
    if (n.p >= 25) goals.add('protein');
    if (n.c <= 20) goals.add('lowcarb');
    if (r.t <= 15) goals.add('quick');
    return Object.assign(r, { _n: n, _avoid: avoid, _diet: diets, _goals: goals, _set: new Set(r.ing.map(x => x[0])) });
  }

  function init(ingData, recipes) {
    ING = ingData.ingredients; SUB = ingData.sub || {};
    RECIPES = recipes.map(derive); BYID = {}; BYING = {};
    RECIPES.forEach(r => { BYID[r.id] = r; r._set.forEach(i => (BYING[i] = BYING[i] || []).push(r)); });
    return api;
  }

  // f = {diet, avoid:[], meals:[], fast}
  function passHard(r, f = {}) {
    if (f.diet && f.diet !== 'all' && !r._diet[f.diet]) return false;
    if (f.avoid && f.avoid.some(a => r._avoid.has(a))) return false;
    if (f.meals && f.meals.length && !f.meals.some(m => r.meals.includes(m))) return false;
    if (f.fast && r.t > 10) return false;
    return true;
  }

  function score(r, sel, goals = []) {
    let m = 0; const have = [], miss = [], sub = [];
    r.ing.forEach(([x]) => {
      if (sel.includes(x)) { m++; have.push(x); }
      else {
        const s = (SUB[x] || []).find(y => sel.includes(y));
        if (s) { m += 0.6; sub.push([x, s]); } else miss.push(x);
      }
    });
    const k = r.ing.length;
    let sc = 0.6 * m / k + 0.4 * Math.min(1, m / Math.max(1, sel.length));
    const g = goals.filter(x => r._goals.has(x)).length;
    sc += 0.08 * g - 0.04 * miss.length;
    return { r, m, have, miss, sub, sc };
  }

  // candidates: recipes containing (or substituting) at least one selected ingredient
  function candidates(sel) {
    const out = new Set();
    sel.forEach(i => {
      (BYING[i] || []).forEach(r => out.add(r));
      Object.keys(SUB).forEach(k => SUB[k].includes(i) && (BYING[k] || []).forEach(r => out.add(r)));
    });
    return [...out];
  }

  const SENSIBLE = x => x.m >= 1 && x.miss.length <= 3 && x.m / x.r.ing.length >= 0.34;

  function pool(sel, f = {}, goals = []) {
    const base = sel.length ? candidates(sel) : RECIPES;
    return base.filter(r => passHard(r, f)).map(r => score(r, sel, goals))
      .filter(x => !sel.length || SENSIBLE(x))
      .sort((a, b) => b.sc - a.sc || a.r.t - b.r.t);
  }

  // 3 diverse ideas: prefer one per type (quick / classic / fresh), never 3 of the same cuisine or meal in a row
  function batch(sel, f, goals, shown = new Set(), n = 3) {
    const p = pool(sel, f, goals).filter(x => !shown.has(x.r.id)), out = [];
    const ok = x => !out.includes(x) && !(out.length >= 2 && out.every(o => o.r.cui === x.r.cui));
    [0, 1, 2].forEach(ty => { const c = p.find(x => x.r.type === ty && ok(x)); if (c && out.length < n) out.push(c); });
    while (out.length < n) { const c = p.find(ok) || p.find(x => !out.includes(x)); if (!c) break; out.push(c); }
    out.forEach(x => shown.add(x.r.id));
    return out;
  }

  // which single filter to drop to get more ideas: [{key, n}]
  function relax(sel, f, goals) {
    const res = [];
    if (f.diet && f.diet !== 'all') res.push({ key: f.diet, n: pool(sel, Object.assign({}, f, { diet: 'all' }), goals).length });
    (f.avoid || []).forEach(a => res.push({ key: a, n: pool(sel, Object.assign({}, f, { avoid: f.avoid.filter(x => x !== a) }), goals).length }));
    if (f.fast) res.push({ key: 'fast', n: pool(sel, Object.assign({}, f, { fast: 0 }), goals).length });
    if (f.meals && f.meals.length) res.push({ key: 'meals', n: pool(sel, Object.assign({}, f, { meals: [] }), goals).length });
    return res.filter(x => x.n >= 3).sort((a, b) => b.n - a.n);
  }

  function random(f, goals, rnd = Math.random) {
    const p = RECIPES.filter(r => passHard(r, f));
    if (!p.length) return null;
    const g = p.filter(r => goals.some(x => r._goals.has(x)));
    const src = g.length ? g : p;
    return src[Math.floor(rnd() * src.length)];
  }

  const api = { init, derive, passHard, score, pool, batch, relax, random, candidates,
    get recipes() { return RECIPES; }, get ing() { return ING; }, byId: id => BYID[id], AVOID, GOALS, MEALS, CUIS };
  return api;
});
