# ChefDice by RAXDEV — verzija 3.0.1

PWA: »povej, kaj imaš doma, vrzi kocke, kuhaj«. 168 receptov, 7 jezikov, dva videza (igriv / eleganten). Brez ogrodja, brez gradnje, brez računa in sledenja. Deluje na GitHub Pages (https).

## Zgradba
| Datoteka | Vsebina |
|---|---|
| `index.html` | lupina (meta, splash), naloži `styles.css`, `engine.js`, `art.js`, `app.js` |
| `styles.css` | lasten design system (brez Tailwind CDN), 5 tem, logične CSS lastnosti (RTL-pripravljeno), `prefers-reduced-motion` |
| `engine.js` | motor (UMD: brskalnik + Node): indeks po sestavinah, trdi filtri, mehki cilji, ocena hranilnih vrednosti, raznolik izbor 3 predlogov, »sprosti filter« |
| `app.js` | vmesnik: pogledi `land / meal / sel / res / cook / list` + »Presenet me« 2.0 (koluti, zaklepanje, Žreb dneva), nastavitve, deljenje, časovnik, XP, View Transitions, način kuhanja 2.0 |
| `art.js` | `Mascot(mood)` → SVG maskote; `Fx` → canvas delci; `RecipeArt(recept, pro, predpona)` → ilustracija jedi (polje `art` v receptu) |
| `img/` | PNG ikone (192, 512, maskable, apple-touch), `og-image.jpg` |
| `robots.txt`, `sitemap.xml`, `.nojekyll` | za GitHub Pages / iskalnike |
| `icons.svg` | sprite ilustracij: `i-<id sestavine>`, `d-0/1/2` (jedi), `u-*` (UI). **Ne urejaj ročno** — generira ga `tools/build-icons.js` |
| `data/ingredients.json` | sestavine: `e` emoji, `cat` 0–3, `n` [kcal, beljakovine, OH, maščobe] na 100 g, `tags` (gluten, dairy, egg, meat, pork, fish, shellfish, nuts, sugar, honey), `pc` g na kos; `sub` zamenjave |
| `data/recipes.json` | recepti (jezikovno nevtralno): `id`, `slug`, `t` min, `type` 0 hitro / 1 klasika / 2 sveže, `cui` kuhinja, `meals[]`, `ing` [[id, g na porcijo]], `tags` (cheap, kids, comfort), neobvezno `fried` |
| `i18n/ui.<jezik>.json` | `{ui:{…, _meta:{lang,dir,title}}, ing:{id:ime}}` |
| `i18n/recipes.<jezik>.json` | `{id: [naslov, [koraki…]]}` — naloži se leno ob izbiri jezika |
| `tools/` | `check-i18n.js`, `test-engine.js`, `smoke.js`, `build-icons.js` |

Kode: obroki `bf` zajtrk, `br` malica, `lu` kosilo, `di` večerja, `sn` prigrizek, `de` sladica. Kuhinje `ce, med, asia, latam, me, us, in, intl`.

## Definicije filtrov (v `engine.js`)
- **Trdi** (nikoli kršeni, testirano): prehrana `all|veg|vegan|pesc`, izogibanje `gluten, lactose, nuts, egg, pork, fish, sugar`, obrok, »pod 10 min«.
- **Mehki cilji** (dvignejo oceno): zdravo in lahko (≤ 450 kcal/porcijo, ni ocvrto), beljakovinsko (≥ 25 g), malo OH (≤ 20 g), hitro (≤ 15 min), poceni / otrokom prijazno / udobna hrana (ročne oznake).
- Zastavice se **izračunajo iz sestavin**. Hranilne vrednosti so **ocena** (sestavine × količine; olje/sol niso šteti), v UI označeno.

## Preverjanje (pred vsako izdajo)
```
node tools/check-i18n.js        # prevodi 100 %, koraki, številke, sestavine, UI nizi → exit 1 ob napaki
node tools/test-engine.js       # trdi filtri (3000 primerov), protislovja, pokritost 1000 kombinacij (--strict = cilj 95 %)
python3 -m http.server 8080 & node tools/smoke.js   # Playwright: 7 jezikov × 320/390/430 px, teme izmenično, kuhanje 2.0, maskota, ilustracije
node tools/smoke.js --all                            # vseh 5 tem × 7 jezikov × 3 velikosti (~20 min)
```

## Dodajanje recepta
1. Vrstica v `data/recipes.json` (nov `id` `rNNN`, unikaten `slug`; količine v g na porcijo).
2. Vrstica z istim `id` v **vseh** `i18n/recipes.<jezik>.json` (enako število korakov, enake številke).
3. Nove sestavine: `data/ingredients.json` + ime v vseh `i18n/ui.<jezik>.json` → `ing` + ilustracija v `tools/build-icons.js` (objekt `I`, ista paleta `C` in pomočniki) → `node tools/build-icons.js`.
4. `node tools/check-i18n.js && node tools/test-engine.js`.

## Dodajanje jezika
Kopiraj `i18n/ui.en.json` in `i18n/recipes.en.json` v `<koda>`, prevedi vse, nastavi `_meta.dir` (`rtl` za arabščino), dodaj vrstico v `LANGS` v `app.js`. QA mora vrniti OK (100 %).

## Objava (GitHub Pages)
Repozitorij `raxdev-apps/chefdice` → naloži vse datoteke v koren → Settings → Pages → Deploy from a branch → `main` / `(root)`. Naslov: https://raxdev-apps.github.io/chefdice/ Ob izdaji spremeni `VERSION` v `sw.js` in `APP_VERSION` v `app.js`.

## Grafika (slog)
Ilustracije: okvir 48×48, obroba 2,5 (`currentColor` = `--ol` teme), polne barve iz palete `C`, bel odsev (`hl`), senca. Uporaba v kodi: `ic(id)`, `dish(tip)`, `uic(ime, emojiRezerva)`. Maskota: `Mascot('happy'|'think'|'party', razred)`. Delci: `Fx.confetti(x,y,n)`, `Fx.spark(el)`, `Fx.steam(el)`.

## Priključne točke
`UNLOCK_ALL` (app.js) odklene Pro; `Tier.set` / `save()` za Stripe/Supabase; `RecipeProvider.get` za LLM (vrne obliko `Engine.batch`).

Stanje in naslednji koraki: `STATUS.md` (ali `NAVODILA-ZA-NASLEDNJO-SEJO.txt`). Načrt: `NACRT-3.0.md`.
