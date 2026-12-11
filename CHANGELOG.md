# Changelog

## 3.0.1 (2026-12-11): popravki nastavitev
- **Popravek:** gumbi v spodnjih oknih (nastavitve: tema, videz, enote, profil, prijava) niso delovali — okno je ustavilo klik (`stopPropagation`). Odstranjeno; zapiranje ob kliku zunaj okna ostane.
- Preklop teme v nastavitvah: brez ponovnega izrisa s prehodom (hitreje), okno ohrani položaj drsenja.
- **Privzeta tema = rumeno-črna (Kontrast)** v igrivem videzu (velja za nove uporabnike; obstoječi obdržijo svojo izbiro).

## 3.0.0 — seje 6–8 (2026-12-11): ChefDice by RAXDEV
### Ime in znamka
- Novo ime **ChefDice** (7 jezikov, `manifest`, `<title>`, og). Logo = ploščica + »ChefDice« + »by RAXDEV«; klik na logo vedno vodi na uvod.
- Nova ikona aplikacije (kuharska kapa + 2 kocki) — `icon.svg`, `img/icon-192.png`, `img/icon-512.png`, `img/icon-maskable-512.png`, `img/apple-touch-icon.png`; deljena slika `img/og-image.jpg` (1200×630).
### Dva videza
- **Igriv** (maskota, 5 barvnih tem) in **Eleganten** (umirjene barvne ilustracije, tanjše črte, brez maskote in konfetov; teme Kamen / Oliva / Črnilo). Izbira na uvodu in v nastavitvah; vsak videz si zapomni svojo temo.
### Ilustracije receptov
- Vsak od 168 receptov ima svojo ilustracijo (`RecipeArt` v `art.js`): 15 vrst posode (skleda, solata, pekač, juha, krožnik, testenine, ponev, toast, namaz, kozarec, kroglice, kozarec za pijačo, zvitek, kup, nabodala) × barve glavnih sestavin × sličice sestavin na vrhu. Polje `art` v `data/recipes.json` (orodje `tools/assign-art.js`). Barva sklede sledi kuhinji. Obe različici (igriva / elegantna).
### Profil, shramba, recept dneva, deljenje
- **Moj profil** (samo v napravi): uvodni izbor ob prvem zagonu (prehrana, izogibanja = trdi filtri, cilji = mehki), gumb »Preskoči«; urejanje v nastavitvah.
- **Shramba**: »Shrani v shrambo« pri izbiri sestavin, zavihek Shramba v »Shranjeno«, »Kuhaj iz shrambe«; v kockah preklop »iz shrambe« (recept mora vsebovati vsaj 2 sestavini iz shrambe).
- **Recept dneva** na koraku »Kaj bi rad jedel?« (enak za vse na isti dan, upošteva profil).
- **Deljenje rezultata kock** (slika kartice + povezava, »Kocke so odločile: …«).
- Priključek za **prijavo z Google prek RAXDEV** (`Account` v `app.js`, gumb v nastavitvah z oznako »kmalu«) — brez delovanja, dokler ne povežemo RAXDEV/Supabase.
### Uvod in PWA
- Uvod: »Kako deluje« (3 koraki), številke (168 receptov, 90 sestavin, 7 jezikov, brez spleta), trak ilustracij, drugi gumb »Začni«, pasica **RAXDEV → raxdev-apps.github.io**.
- Obvestilo »Nova različica je na voljo → Osveži« (service worker), bližnjica `#roll` (Vrzi kocke) v manifestu, `robots.txt`, `sitemap.xml`, `.nojekyll`, canonical + og:image za `https://raxdev-apps.github.io/chefdice/`.
- 39 novih UI nizov v 7 jezikih.
### Preizkušeno
- `check-i18n` OK, `test-engine --strict` OK (97,1 %), `smoke.js` OK (21 zagonov, vključno z uvodnim profilom in receptom dneva); ročni posnetki 320/390 px, oba videza.
### Predpostavke
- Aplikacija ostane v korenu repozitorija (uvod je del aplikacije), ne v `/app/`.
- Naslov objave: `https://raxdev-apps.github.io/chefdice/` (repozitorij `chefdice` v organizaciji `raxdev-apps`). Če bo drugačen, popravi canonical/og v `index.html`, `robots.txt`, `sitemap.xml`.
- Profil je en (ne do 4), shramba je lokalna; v oblak gre šele s prijavo RAXDEV.
- Glasovno upravljanje in dodatni jeziki so prestavljeni v 3.1.

## 2.5.0 — seja 5 (2026-12-11): 168 receptov + tok »obrok → kocke → razkritje«
### Recepti r146–r168 (zadnja serija, skupaj **168**)
- 23 receptov za najšibkejše pogoste sestavine: pečena solata, solata s kislo smetano, solatni zvitki s tuno, hitre kisle kumarice, kumarični karpačo s feto, fižol v paradižnikovi omaki, tuna s fižolom po toskansko, fižolov namaz, paradižnikova juha s smetano, klobase v paradižnikovi omaki / z jabolki / s paprikami, smetanova špinača, pire s špinačo, zeleni smuti, mesne kroglice v paradižnikovi omaki, švedske mesne kroglice, piščančja juha, piščančje krače z medom, tunini polpeti, čebulna juha, testenine z maslom, domače tortilje iz moke.
- Postopek: sl → `check-i18n` → 6 prevodov → `check-i18n` OK → `test-engine --strict` OK. **Pokritost 86,1 → 97,1 %** (cilj 95 % dosežen brez spremembe motorja).
- Vsebinski pregled naključnega vzorca 30 receptov (časi, temperature 72/75 °C, kcal, zastavice): brez popravkov.
### Tok in »wau« (NACRT D2, D7)
- **Nov korak 1 »Kaj bi rad jedel?«** (`viewMeal`): velike kartice obrokov z oznako »zdaj« (obrok se predizbere po uri), želje (zdravo, beljakovinsko, vegansko …), velik gumb **»Vrzi kocke«** in »Izberem sestavine« → izbira sestavin (korak 2). »Začni« na uvodu vodi sem; uvod ima tudi gumb »Vrzi kocke«.
- **»Presenet me« 2.0** (cel zaslon): 3 slot koluti z ilustracijami, ustavljanje eden za drugim z vzmetnim odbojem, iskre in haptika ob vsakem ustavljanju; **zakleni sestavino in vrzi znova** (zaklenjena sestavina je vedno v novem receptu); zvok (WebAudio, privzeto izklopljen, gumb 🔊); **tresenje telefona** (iOS dovoljenje ob prvem metu, nadomestek z dotikom); **Žreb dneva** +5 XP ob prvem metu dneva; maskota razmišlja → slavi, konfeti; **3D obrat kartice** z receptom (čas, kcal, beljakovine, sestavine) → »Skuhaj to« (kuhanje 2.0) ali »Vse ideje« (3 predlogi).
- Spoštuje trde filtre (prehrana, izogibanja, obrok, hitro) in mehke cilje; `prefers-reduced-motion` = brez vrtenja, takojšen rezultat.
- Predlogi: prva kartica ima oznako »Najboljši zadetek«, kartice se prikažejo s 3D vstopom.
- 14 novih UI nizov v 7 jezikih (`mealQ`, `mealSub`, `now`, `roll`, `rollSub`, `pickIngs`, `rollAgain`, `lock`, `lockHint`, `allIdeas`, `daily`, `shake`, `sound`, `best`).
- `tools/smoke.js`: preveri korak obroka (predizbran obrok), kocke (3 koluti, razkritje, zaklepanje + ponovni met), preliv.
### Preizkušeno
- `check-i18n` OK (168 receptov, 90 sestavin, 97 UI nizov), `test-engine --strict` OK, `smoke.js` OK (21 zagonov); ročno pregledano pri 320/390 px v 2 temah.
### Predpostavke
- Novih sestavin v tej seji ni bilo treba (90 sestavin pokrije 168 receptov); cilj ~110 iz NACRT D2 zato ni dosežen in ni potreben.
- Obrok po uri: 5–10 zajtrk, 10–11:30 malica, 11:30–15 kosilo, 17:30–21:30 večerja, sicer prigrizek.
- Kocke izberejo naključen recept, ki ustreza filtrom, in na kolute postavijo njegove 3 glavne sestavine (recept z manj sestavinami pokaže jed na praznem kolutu).
- Ime aplikacije še ni zamenjano (kandidat MealReady) — zamenjava je ena vrstica na jezik.

## 2.4.0 — seja 4 (2026-12-11): recepti 96–145 + logo »by RAXDEV«
### Serija 1 (r096–r120)
- 25 receptov: tamagojaki, ocvrte paprike po špansko, pečena paprika s česnom, paprike s feto, vroča čokolada, bananin milkshake, domači paneer, kruh s paradižnikom po katalonsko, kvinojina solata z meto, jabolčna čežana, pire z olivnim oljem, zdrobljen krompir z rožmarinom, turški pilav, kokosov riž, onigiri s tuno, pečeno korenje s kumino, korenčkova juha z ingverjem, bučke na žaru z meto, gobe s česnom po špansko, čevapčiči, puranji ražnjiči, piščanec z mleto papriko, ajdova kaša z gobami, naan iz ponve, mango lassi.
- Postopek: sl → `check-i18n` (samo manjkajoči prevodi) → prevod v en, hr, de, es, it, fr → `check-i18n` OK → `test-engine` OK (pokritost 66,5 → 83,0 %).
### Serija 2 (r121–r145)
- 25 receptov: ajran, fižolova solata, limonina granita, bananine palačinke iz dveh sestavin, cacio e pepe, kitajska juha s koruzo in jajcem, kumarična solata s kislo smetano, čokoladni mousse, jajce v luknji, bulgur s paradižnikom, falafel, baba ganuš, turška lečina juha, turška jajca z jogurtom (čilbir), aloo gobi, palak tofu, masala omleta, esquites, pico de gallo, pikadiljo, oslič po veracruško, mapo tofu, tolčena kumarična solata, čokoladni kolač iz skodelice, gazpačo.
- Postopek enak → `check-i18n` OK, `test-engine` OK (pokritost 86,1 %).
### Sestavine (19 novih, skupaj 90)
- kvinoja, ajdova kaša, puran, origano, meta, rožmarin, rimska kumina, mleta paprika, mango (serija 1); bulgur, tofu, oslič, parmezan, kisla smetana, koriander, limeta, sladkor, kakav v prahu, kis (serija 2) — vsaka z ilustracijo v istem slogu (`tools/build-icons.js`), hranilnimi vrednostmi na 100 g, oznakami (gluten, mlečno, meso, riba, sladkor) in imeni v 7 jezikih.
- Zamenjave (SUB): s 40 na 61 (npr. puran ↔ piščanec, oslič ↔ losos, parmezan → sir, kisla smetana → jogurt/smetana, limeta ↔ limona, koriander ↔ peteršilj, kakav ↔ čokolada, kumina → kari, sladkor → med).
### Logo
- V zgornji vrstici je pod imenom aplikacije napis »by RAXDEV« (enako kot pri ostalih RAXDEV aplikacijah); klik na logo zdaj vedno pelje na **začetno stran** (prej na izbiro sestavin).
### Vsebinski pregled (vzorec 10: r096, r102, r110, r115, r117, r123, r131, r134, r141, r142)
- Časi, temperature (perutnina 75 °C, mleto meso 72 °C, riba 63 °C, cvrtje 175 °C), količine na porcijo, ocena kcal/beljakovin in zastavice (vegansko, brez glutena, brez laktoze …) preverjeni; brez popravkov.
### Preizkušeno
- `node tools/check-i18n.js` → OK (7 jezikov, 145 receptov, 90 sestavin), `node tools/test-engine.js` → OK (3000 primerov trdih filtrov, pokritost 86,1 %), `node tools/smoke.js` → OK (21 zagonov, 7 jezikov × 320/390/430 px, vse teme izmenično); ročni pregled novih ilustracij in logotipa; klik na logo → začetna stran.
### Predpostavke
- Za pokritost (cilj 95 %) je več receptov namenoma iz 1–2 pogostih sestavin (+ sol, olje, poper, voda): to so resnične jedi (npr. pan con tomate, pilav, čevapčiči), motor pa za izbor ene sestavine zahteva recept z največ 2 sestavinama.
- »Kumina« je **rimska kumina** (cumin), ne navadna kumina (kim). »Koriander« = sveži listi. »Kakav« = nesladkan kakav v prahu.
- Tofu nima posebne alergenske oznake (soja ni med izogibanji v aplikaciji); sesama nisem uporabil, ker ga sistem oznak ne pozna.
- Onigiri: priporočen okrogel (lepljiv) riž; falafel iz kuhane čičerike z žlico moke (različica brez namakanja suhe čičerike); čilbir: mehak rumenjak z navedeno možnostjo 5 min za trdega.
- Testenine (cacio e pepe) s parmezanom namesto pecorina (lažje dobiti).
- Pecilni prašek (naan) in led sta implicitna, kot pri seriji 3.
- Ime aplikacije ostaja »Kaj skuhati zdaj?«, dokler ne izbereš novega (predlogi so v pogovoru).
- Recepti 1–95 in koda motorja niso spremenjeni.

## 2.3.0 — seja 3 (2026-12-11): recepti 46–95
### Serija 1 (r046–r070)
- 25 receptov: šakšuka, humus, piščančji kari s kokosom, čičerikin kari, rezanci z arašidovo omako, piščanec iz voka, tortilje z govedino, kesadilja, gvakamole, kuskus solata, kapreze, testenine s paradižnikom in baziliko, pečena feta, omleta s feto in špinačo, mineštra, dušeno zelje s klobaso, zeljna solata, polenta s sirom, testenine s kozicami, kozice v kokosovi omaki, goveja obara, govedina z brokolijem, domači burger, ameriške palačinke z borovnicami, ovseni kosmiči čez noč.
- Postopek: sl → `check-i18n` (OK razen manjkajočih prevodov) → prevod v en, hr, de, es, it, fr → `check-i18n` OK → `test-engine` OK (pokritost 61,9 %).
### Serija 2 (r071–r095)
- 25 receptov: lečin dal, pečena cvetača s karijem, zapečena cvetača s sirom, rižota z grahom, grahova juha, porova juha, krompirjevi krhlji z jogurtom, skleda s sladkim krompirjem in čičeriko, kuskus z zelenjavo, piščančja tortilja, riž s fižolom in koruzo, mehiška jajca na tortilji, kokosova juha z gobami, piščanec v gobovi omaki, losos z medom in sojo, piščančja solata s kumarami, polnjene bučke, skutna krema z jagodami, rižev puding, pečena jabolka, ovsene kroglice, smuti, testenine s tuno, pica toast, pražen riž s kozicami.
- Postopek enak kot pri seriji 1 → `check-i18n` OK, `test-engine` OK (pokritost 66,5 %).
### Sestavine
- **26 novih** (skupaj 71): kuskus, tortilje, rezanci, govedina, kozice, polenta, zelje, cvetača, grah, por, sladki krompir, čili, mozzarella, feta, skuta, čičerika, kokosovo mleko, sojina omaka, kari, peteršilj, bazilika, ingver, arašidovo maslo, pomaranča, borovnice, cimet — vsaka z ilustracijo v istem slogu (`tools/build-icons.js`), hranilnimi vrednostmi na 100 g, oznakami (gluten, mlečno, oreščki, meso, morski sadeži) in imeni v 7 jezikih.
- **Zamenjave (SUB)**: s 15 na 40 sestavin (npr. govedina ↔ mleto/piščanec, kozice ↔ tuna/losos, kuskus ↔ riž, feta ↔ sir/skuta, čičerika ↔ fižol/leča, borovnice ↔ jagode).
### Vsebinski pregled (vzorec 10: r046, r056, r060, r062, r072, r073, r080, r082, r083, r092)
- Časi, temperature (perutnina 75 °C, mleto meso 72 °C, kozice »rožnate in neprozorne«), količine na porcijo in zastavice (vegansko/brez glutena …) preverjeni. Popravek: piščančja tortilja (r080) z 2 na 1 tortiljo na porcijo (bila je 526 kcal za »lahko« jed).
- Testenine s paradižnikom in baziliko (r057) ter s kozicami (r064) prerazvrščene v »hitro« (15 min, omaka nastaja med kuhanjem testenin).
### Preizkušeno
- `node tools/check-i18n.js` → OK (7 jezikov, 95 receptov, 71 sestavin, ujemanje številk v vseh korakih), `node tools/test-engine.js` → OK, `node tools/smoke.js` → OK (21 zagonov, vseh 5 tem); pregled izbirne strani z novimi ploščicami pri 390 px.
### Predpostavke
- Navodila za sejo predvidevajo 2 seriji po 25 (50 receptov), zato je seja 3 dodala 50 namesto 25.
- »Govedina« = pusto goveje meso (trakovi/kocke); burger uporablja obstoječe »mleto meso«. »Skuta« je v drugih jezikih prevedena kot ricotta/svježi sir/requesón.
- Sojina omaka ima oznako gluten (običajno vsebuje pšenico), arašidovo maslo oznako »oreščki« (alergen).
- Pecilni prašek, ščepec soli in voda niso sestavine (osnovne, kot sol/olje/poper).
- Recepti 1–45 niso spremenjeni.

## 2.2.0 — seja 2 (2026-12-11): grafika
### Narejeno
- **Lastne SVG ilustracije v enem spritu `icons.svg`** (≈ 7 KB gzip): vseh 45 sestavin, 3 tipi jedi (ponev z jajcem = hitro, lonec = klasika, skleda solate = sveže), kocka za »Presenet me« in 4 črtne UI ikone (spodnja navigacija). En slog: polne barve iz skupne palete, obroba debeline 2,5 v okvirju 48×48 (`currentColor` → barva obrobe iz teme `--ol`), bel odsev, mehka senca. Sprite se vgradi v stran ob zagonu; **emoji ostane samo rezerva** (če sprite manjka ali sestavina še nima ilustracije, npr. ročno vpisana).
- **Generator `tools/build-icons.js`**: ilustracije so zapisane kot koda (paleta + pomočniki), nova sestavina = en vnos + `node tools/build-icons.js`; opozori na sestavine brez ilustracije.
- **Maskota »jajček kuhar«** (`art.js`, SVG z animiranimi deli): vesela (maha) na uvodni strani, razmišlja (oblački misli) pri »Mešam ideje« in v praznih stanjih, slavi (skače, iskre) ob koncu kuhanja in na sliki za deljenje. Mežikanje, pozibavanje.
- **Način kuhanja 2.0**: celozaslonski, uvodni zaslon (jed, čas, porcije, sestavine s količinami) → en korak na zaslon → zaključni zaslon. Poteg levo/desno (CSS scroll-snap, deluje tudi v RTL), puščice na tipkovnici, ogromna tipografija (številka koraka + besedilo do 2,4 rem), velik gumb »Naprej« / »Končano!« in »Nazaj«, napredek v obliki segmentov. Korak z minutami ima **obroč časovnika** »Zaženi N min«; skupni časovnik teče čez vse korake in je viden kot mini obroč zgoraj (dotik = ustavi). Ob koncu: maskota slavi, konfeti, +10 XP, deljenje.
- **View Transitions**: sestavine iz pladnja poletijo v lonec pri mešanju, od tam na krožnik prve kartice (ali v vrstico izbranih); jed + naslov kartice se prelijeta v uvodni zaslon kuhanja in nazaj (tudi iz seznama priljubljenih). Brez podpore ali ob zmanjšanem gibanju → navaden prikaz.
- **Delci na canvasu** (`Fx` v `art.js`): para nad loncem in jedjo, konfeti ob koncu, iskre ob izbiri sestavine, »Presenet me« in koncu časovnika. En canvas, teče le, ko so delci; ustavi se, ko je zavihek skrit.
- **`prefers-reduced-motion`**: brez canvasa, brez View Transitions, brez lebdečih ilustracij; poteg med koraki brez gladkega drsenja.
- Temne teme (Sladka noč, Kontrast): ilustracije dobijo tanek svetel obris, da ostanejo berljive.
- Slika za deljenje (1080×1350) zdaj uporablja ilustracije in maskoto namesto emoji.
- Novi UI nizi v 7 jezikih: `next`, `finish`, `startTm`, `swipe`.
- `tools/smoke.js` posodobljen: preveri maskoto (uvod, mešanje, konec), da so ploščice ilustracije (ne emoji), celoten tok kuhanja 2.0 z »Naprej«, nagrado XP, preliv besedila korakov; teme se menjajo po zagonih, `--all` = vseh 5 tem × 7 jezikov × 3 velikosti.

### Preizkušeno
- `node --check` (app, art, engine, sw), `node tools/check-i18n.js` → OK, `node tools/test-engine.js` → OK (3000 primerov trdih filtrov), `node tools/smoke.js` → OK (7 jezikov × 320/390/430 px, vseh 5 tem, brez napak v konzoli, brez preliva).
- Ročni pregled posnetkov: 5 tem × uvod/izbira/predlogi/kuhanje/korak/konec; nemščina pri 320 px; časovnik (obroč + mini obroč); `prefers-reduced-motion: reduce` (ni canvasa, tok deluje); brez opozoril o podvojenih `view-transition-name`.
- Podatki receptov in sestavin **niso spremenjeni**.

### Predpostavke
- Maskota je jajček s kuharsko kapo (kulturno nevtralen, brez besedila, brez imena — ime lahko dodamo pozneje v vseh jezikih).
- Emoji v `data/ingredients.json` (`e`) ostanejo kot rezerva in za besedilo pri deljenju (navaden tekst ne more vsebovati SVG).
- Ilustracija »Smetana« je vrč smetane (emoji 🍦 je bil zavajajoč), »Oreščki« = oreh + mandelj, »Leča« = zajemalka leče, »Fižol« = rdeča zrna.
- Emoji ostanejo pri čipih filtrov (obrok/prehrana), oznakah kuhinje, ⏱/🔥/💪 in zastavicah jezikov — to so UI simboli, ne ilustracije hrane.
- Para pod kartico predloga ostane CSS (lažje za 3 kartice hkrati); canvas para je na mešanju in v kuhanju.
- Časovnik se ob kliku na obroč prišteje obstoječemu (kot prej z gumbi +min); dotik mini obroča ga ustavi.
- Prehod v kuhanje iz zadnjega koraka nazaj na predloge nima deljenega prehoda (jed je izven zaslona) — samo navaden preliv.

## 2.1.0 — seja 1 (2026-12-11): arhitektura, QA, nov vmesnik
### Narejeno
- **Podatki razbiti** iz `index.html` v `data/recipes.json`, `data/ingredients.json`, `i18n/ui.<jezik>.json`, `i18n/recipes.<jezik>.json`; jezik se naloži leno, SW ga predpomni (stale-while-revalidate).
- **Vseh 45 receptov 100 % v 7 jezikih** (dodani hr, de, es, it, fr). Nobeno besedilo več ne pade na EN.
- Recepti dobili: kuhinjo, obroke, količine v g na porcijo, oznake (poceni, otrokom, udobno). Sestavine: hranilne vrednosti, alergenske oznake, teža kosa.
- **Varnost hrane:** pri piščancu dodano »do 75 °C v sredini« (r011, r020); ocvrt riž iz ohlajenega riža (r007).
- **`engine.js`**: indeks po sestavinah, trdi filtri (prehrana, izogibanja, obrok, hitro), mehki cilji, ocena kcal/beljakovin, 3 raznoliki predlogi (ne 3 iste kuhinje), predlog »sprosti filter«.
- **QA orodja**: `check-i18n.js` (nov format), `test-engine.js` (3000 primerov trdih filtrov, protislovja, pokritost), `smoke.js` (Playwright 7 jezikov × 3 velikosti).
- **Nov vmesnik brez Tailwind CDN in brez Google Fonts**: lasten `styles.css`, spodnja plavajoča navigacija (Sestavine / Ideje / Shranjeno / Nastavitve), filtri po obroku in cilju (D6), plavajoči 🎲 »Presenet me«, kartice s kcal/beljakovinami (ocena), porcije 1–6, metrične/imperialne enote, opozorilo o alergenih, deljenje nakupovalnega seznama, povezava `#…&r=<id>` odpre recept.
- **5 tem**: Marelica, Meta, Sladka noč + Kontrast (AA+) + Zimska pravljica (sezonska, sneg).
- Ciljno posodabljanje izbire (ploščice in pladenj brez celotnega `innerHTML`) → iskalno polje ne izgubi fokusa.
- RTL-pripravljen CSS (samo logične lastnosti), `dir` iz `_meta`.

### Preizkušeno
- `node --check` (app, engine, sw), `check-i18n.js` OK, `test-engine.js` OK, `smoke.js` OK (7 jezikov × 320/390/430 px, brez napak v konzoli, brez preliva).
- Začetni prenos ≈ 26 KB gzip (proračun 150 KB).

### Predpostavke
- Mleto meso je označeno kot svinjina (mešano meso; konzervativno za filter »brez svinjine«). Ovseni kosmiči = gluten (navzkrižna kontaminacija). Čokolada = mlečna (laktoza + sladkor).
- Hrvaška »malica« = »Užina«; španska »malica« = »Almuerzo« (dopoldanski obrok v Španiji).
- Pokritost kombinacij s 45 recepti je 58,1 % (cilj 95 % velja za 300 receptov; test teče brez `--strict`).
- Privzeti jezik za nepodprt jezik naprave je zdaj angleščina (prej slovenščina).
- Pro-zaklepi ostanejo v kodi, `UNLOCK_ALL=true`; gumb Pro je v glavi skrit, dokler je vse odklenjeno.
