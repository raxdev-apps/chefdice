// Uporaba: (1) python3 -m http.server 8080  (2) node tools/smoke.js [http://localhost:8080/] [--all]
// Playwright smoke test: uvod → izbira → mešanje → predlogi → kuhanje 2.0 (vsi koraki, »Naprej«) → konec → seznam,
// v vseh jezikih in 3 velikostih zaslona; teme se menjajo po vrsti (vsaka tema večkrat). --all = vseh 5 tem × jeziki × velikosti.
// Preveri: brez napak v konzoli, brez slovenskih UI nizov v drugih jezikih, brez vodoravnega preliva (320–430 px),
// ilustracije iz spritea (ne emoji), maskota na uvodu / pri mešanju / na koncu kuhanja, besedilo korakov se ne preliva.
// Posnetki: /tmp/smoke-<jezik>-<tema>-<širina>-<zaslon>.png (samo 390 px ali --all).
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const ARGS = process.argv.slice(2), ALL = ARGS.includes('--all');
const URL = ARGS.find(a => !a.startsWith('--')) || 'http://localhost:8080/', R = path.join(__dirname, '..');
const LANGS = fs.readdirSync(path.join(R, 'i18n')).filter(f => /^ui\./.test(f)).map(f => f.split('.')[1]);
const THEMES = ['apricot', 'mint', 'night', 'contrast', 'winter'];
const SL = JSON.parse(fs.readFileSync(path.join(R, 'i18n/ui.sl.json'))).ui;
const MARKS = ['pick', 'show', 'ings', 'ideas', 'settings', 'privacy', 'tap', 'next', 'swipe', 'mealQ', 'roll', 'pickIngs'];
const slMarks = l => { const u = JSON.parse(fs.readFileSync(path.join(R, `i18n/ui.${l}.json`))).ui; return MARKS.filter(k => SL[k] !== u[k]).map(k => SL[k]); };
const SIZES = [[320, 640], [390, 844], [430, 932]];
const ovf = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
(async () => {
  const b = await pw.chromium.launch(); let bad = 0, runs = 0; const err = m => { bad++; console.log('✗', m); };
  const jobs = [];
  LANGS.forEach((l, li) => SIZES.forEach((s, si) => (ALL ? THEMES : [THEMES[(li + si) % THEMES.length]]).forEach(th => jobs.push([l, s, th]))));
  for (const [l, [w, h], th] of jobs) {
    runs++; const id = `${l} ${th} ${w}px`, shot = w === 390 || ALL;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: l, hasTouch: w < 400 });
    const p = await ctx.newPage(); const logs = [];
    p.on('console', m => m.type() === 'error' && logs.push(m.text())); p.on('pageerror', e => logs.push(e.message));
    await p.addInitScript(([lang, theme]) => localStorage.setItem('ksz', JSON.stringify({ lang, theme })), [l, th]);
    const snap = n => shot && p.screenshot({ path: `/tmp/smoke-${l}-${th}-${w}-${n}.png` });
    try {
      await p.goto(URL); await p.waitForSelector('[data-act=start]');
      if (!await p.locator('.land .mascot.m-happy').count()) err(`${id}: ni maskote na uvodu`);
      if (await ovf(p)) err(`${id}: preliv na uvodu`);
      await snap('1uvod');
      await p.click('[data-act=start]'); await p.waitForSelector('.onb').catch(() => err(`${id}: ni uvodnega profila`));
      if (await ovf(p)) err(`${id}: preliv na profilu`);
      await snap('1cprofil');
      if (runs % 2) { await p.click('[data-act=pavoid][data-k=nuts]'); await p.click('[data-act=pgoal][data-k=quick]'); await p.click('[data-act=onbsave]'); } else await p.click('[data-act=onbskip]');
      await p.waitForSelector('.meal-grid');
      if (!await p.locator('.dayc').count()) err(`${id}: ni recepta dneva`);
      if (await p.locator('.mcard[aria-pressed=true]').count() < 1) err(`${id}: ni predizbranega obroka (po uri)`);
      if (await ovf(p)) err(`${id}: preliv na izbiri obroka`);
      await snap('1bobrok');
      // »Presenet me« 2.0: kocke → kartica
      await p.click('.rollbtn'); await p.waitForSelector('.roll .rcard', { timeout: 6000 }).catch(() => err(`${id}: kocke niso razkrile recepta`));
      if (await p.locator('.roll .reel').count() !== 3) err(`${id}: ni 3 kolutov`);
      if (await ovf(p)) err(`${id}: preliv pri kockah`);
      await p.waitForTimeout(500); await snap('1ckocke');
      await p.click('.rlock[data-k="0"]'); await p.click('[data-act=reroll]'); await p.waitForSelector('.roll .rcard', { timeout: 6000 });
      const lockOk = await p.evaluate(() => R.lock[0] && R.r && R.r._set.has(R.reels[0]));
      if (!lockOk) err(`${id}: zaklenjena sestavina ni v novem receptu`);
      await p.click('[data-act=rclose]');
      await p.click('[data-act=pickings]'); await p.waitForSelector('.tile');
      const ill = await p.locator('.tile svg.ic use').count(), tiles = await p.locator('.tile').count();
      if (ill !== tiles) err(`${id}: ilustracij ${ill}/${tiles} (manjka sprite?)`);
      for (const i of ['jajca', 'sir', 'paradiznik']) await p.click(`.tile[data-i=${i}]`);
      if (await ovf(p)) err(`${id}: vodoravni preliv na izbiri`);
      if (l !== 'sl') { const txt = await p.innerText('body'); slMarks(l).forEach(s => txt.includes(s) && err(`${l}: slovenski niz »${s}«`)); }
      await snap('2izbira');
      await p.click('[data-act=go]'); await p.waitForSelector('.mix .mascot.m-think', { timeout: 3000 }).catch(() => err(`${id}: ni maskote pri mešanju`));
      await p.waitForSelector('.rec', { timeout: 5000 }); await p.waitForTimeout(700);
      const n = await p.locator('.rec').count(); if (n < 1) err(`${l}: ni predlogov`);
      await p.click('.rec summary'); await p.click('.rec [data-act=serv][data-d="1"]');
      if (l !== 'sl') { const txt = await p.innerText('body'); slMarks(l).forEach(s => txt.includes(s) && err(`${l}: slovenski niz na predlogih »${s}«`)); }
      if (await ovf(p)) err(`${id}: preliv na predlogih`);
      await snap('3predlogi');
      // cooking mode 2.0
      await p.click('.rec [data-act=cook]'); await p.waitForSelector('.ck-slide'); await p.waitForTimeout(600);
      const steps = await p.locator('.ck-prog i').count();
      await snap('4kuhanje');
      for (let k = 0; k <= steps; k++) {
        await p.click('#dock [data-act=ckgo][data-d="1"]'); await p.waitForTimeout(450);
        const ci = await p.evaluate(() => S.ci); if (ci !== k + 1) { err(`${id}: po »Naprej« korak ${ci}, pričakovan ${k + 1}`); break; }
        if (k === 0) await snap('5korak');
      }
      const tx = await p.evaluate(() => [...document.querySelectorAll('.ck-text,.ck-title')].filter(e => e.scrollWidth > e.clientWidth + 1).length);
      if (tx) err(`${id}: ${tx} besedil korakov se vodoravno preliva`);
      if (await ovf(p)) err(`${id}: preliv v načinu kuhanja`);
      await p.waitForSelector('.ck-done .mascot.m-party', { state: 'visible', timeout: 2000 }).catch(() => err(`${id}: ni maskote ob koncu kuhanja`));
      await p.waitForTimeout(500); await snap('6konec');
      if (!await p.evaluate(() => S.rewarded)) err(`${id}: ob koncu ni nagrade (XP)`);
      await p.click('.ck-done [data-act=exit]'); await p.waitForSelector('.rec');
      await p.click('[data-act=nav][data-k=list]'); await p.waitForSelector('.seg');
      await p.click('[data-act=nav][data-k=set]'); await p.waitForSelector('.sheet');
    } catch (e) { err(`${id}: ${e.message.split('\n')[0]}`); }
    logs.forEach(x => err(`${id} konzola: ${x}`));
    await ctx.close();
  }
  await b.close();
  console.log(`Smoke: ${LANGS.length} jezikov × ${SIZES.length} velikosti${ALL ? ' × 5 tem' : ' (teme izmenično)'} = ${runs} zagonov → ${bad ? bad + ' napak' : 'OK'}`); process.exit(bad ? 1 : 0);
})();
