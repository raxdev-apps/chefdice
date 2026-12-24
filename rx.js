/* ChefDice · RAXDEV ekonomija (mRX · RX · 💎). Trgovina, menjalnica in nakupi so v skupni /assets/rx-cloud/rx-shop.js.
   Cene morajo biti enake kot v tabeli rx_shop_items (app 'chefdice'). Recepti, filtri in shranjeni podatki ostanejo brezplačni. */
const RX = (() => {
  const day = (n = 0) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);   // enako kot reward()
  const L = (sl, en) => (P.lang === 'sl' ? sl : en);
  const svg = b => '<svg viewBox="0 0 54 54">' + b + '</svg>';
  let SHOP = null;
  const looks = () => { const d = document.documentElement.dataset; d.rxDice = SHOP && SHOP.active('zlate_kocke') ? '1' : ''; d.rxCook = SHOP && SHOP.active('zlata_kuhinja') ? '1' : ''; };
  // prekinjen niz: zadnjič kuhano pred 2 do 4 dnevi
  const lost = () => P.streak >= 2 && P.lastDay && P.lastDay < day(1) && P.lastDay >= day(4);
  window.RX_ECONOMY_APP = {
    sl: ['mRX zaslužiš, ko skuhaš recept do konca (do trikrat na dan) in z dnevnim metom kock.', 'Recepti, filtri in seznami so vedno brezplačni.', 'Zlate kocke so brezplačne po 7 dneh uporabe, zlata kuhinja po 14.', 'Za niz 30 dni kuhanja dobiš 10 💎.'],
    en: ['You earn mRX by cooking a recipe to the end (up to three a day) and with the daily dice roll.', 'Recipes, filters and lists are always free.', 'Golden dice are free after 7 days of use, the golden kitchen after 14.', 'A 30-day cooking streak gives you 10 💎.'] };
  if (window.RXShop) try {
    SHOP = RXShop.init({ app: 'chefdice', key: 'chefdice_rx1', lang: () => P.lang, walletSrc: window.RX_WALLET_SRC, test: window.RX_TEST,
      theme: { bg: '#fff6ec', head: '#ffe4cc', card: '#fffdfb', dim: '#ffeddc', ink: '#3b2416', soft: '#7a5844', acc: '#ea580c', acci: '#fff', accd: '#a53d06', ok: '#047857' },
      toast: m => toast(m), sound: k => snd(k === 'win' ? 'win' : 'stop'), onChange: looks,
      items: [
        { id: 'resi_niz', gem: 1, icon: svg('<path d="M28 5c3 9 14 13 14 27a15 15 0 0 1-30 0c0-7 4-11 7-14 1 4 3 6 5 6 1-6 0-12 4-19z" fill="#ea580c"/><path d="M27 26c2 5 7 7 7 13a7 7 0 0 1-14 0c0-5 5-7 7-13z" fill="#ffd60a"/>'),
          t: { sl: ['Reši kuharski niz', 'Prekinjen niz se nadaljuje, kot da nisi izpustil dneva.'], en: ['Save your cooking streak', 'A broken streak goes on as if you never missed a day.'] },
          wait: { sl: 'nov niz začneš z naslednjo kuho', en: 'your next meal starts a new streak' },
          ready: () => lost() || L('Tvoj niz ni prekinjen.', 'Your streak isn’t broken.'),
          give: () => { P.lastDay = day(1); save(); } },
        { id: 'zlate_kocke', gem: 3, once: true, days: 7, toggle: true, icon: svg('<rect x="6" y="14" width="26" height="26" rx="7" fill="#f0c24b"/><rect x="24" y="22" width="24" height="24" rx="7" fill="#ffe08a" stroke="#a8700e" stroke-width="2"/><g fill="#5b3a06"><circle cx="13" cy="21" r="2.500"/><circle cx="25" cy="33" r="2.500" opacity="0"/><circle cx="31" cy="29" r="2.500"/><circle cx="41" cy="39" r="2.500"/><circle cx="36" cy="34" r="2.500"/></g>'),
          t: { sl: ['Zlate kocke', 'Zlat okvir in sij pri metu za naključni recept.'], en: ['Golden dice', 'A golden frame and glow when you roll for a recipe.'] } },
        { id: 'zlata_kuhinja', gem: 5, once: true, days: 14, toggle: true, icon: svg('<path d="M10 26h34v8a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12z" fill="#f0c24b"/><rect x="6" y="21" width="42" height="7" rx="3.500" fill="#ffe08a"/><path d="M20 8q4 4 0 9M27 6q4 5 0 11M34 8q4 4 0 9" stroke="#a8700e" stroke-width="3" fill="none" stroke-linecap="round"/>'),
          t: { sl: ['Zlata kuhinja', 'Jed v kuharskem načinu dobi zlat krožnik.'], en: ['Golden kitchen', 'Your dish gets a golden plate in cooking mode.'] } }] });
    looks();
  } catch (e) { SHOP = null; console.warn('RXShop', e); }
  return {
    ok: () => !!SHOP, open: k => SHOP && SHOP.open(k || 'shop'),
    /* skuhan recept: vsak enkrat na dan, največ trije na dan */
    cooked: id => { if (!SHOP) return; const d = day(); let c = P.rxc; if (!c || c.d !== d) c = { d, ids: [] }; if (c.ids.includes(id) || c.ids.length >= 3) return; c.ids.push(id); P.rxc = c; save(); SHOP.earn(400); if (P.streak >= 30) SHOP.big('niz30'); },
    daily: () => { if (SHOP) SHOP.earn(100); } };
})();
