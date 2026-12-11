# Načrt: Kaj skuhati zdaj? — od 2.0 do 3.0 (»hit app«)

Dokument je namenjen Claude Opus 5.5 (ali komurkoli, ki nadaljuje delo). Preberi ga skupaj z `README.md` in preglej `index.html`, preden karkoli spremeniš.

## DOPOLNITEV 2 (2026-12-11, ima prednost pred vsem spodaj): 168 receptov in tok »wau«
- **Cilj receptov: 168** (namesto 300) — kot minimalno število delovnih ur v mesecu. Zdaj 145 → manjka **23** (r146–r168), ena seja. Sestavine: cilj ~110 (namesto ~150). Zadnja serija cilja na najšibkejše pogoste sestavine (mleto meso, maslo, špinača, paprika, moka, pasata, fižol, piščanec, solata, klobase, kumare, tuna, smetana) z recepti iz 1–2 sestavin; nato vsebinski pregled vzorca 30 receptov.
- **Pokritost:** cilj ostane ≥ 95 %. Če ga 168 receptov ne doseže, se v seji odloči pošteno (npr. prag »smiselnega« predloga za izbor ene sestavine v `engine.js` ali »sprosti/dopolni« predlog), nikoli z izmišljenimi recepti; odločitev zapiši v CHANGELOG.
- **Tok uporabnika (glavni cilj 3.0):** predstran z wau učinkom → gumb v aplikacijo → (1) izbira obroka in filtrov (zajtrk, kosilo … / vegansko, hitro …) → (2) izbira sestavin ALI naključno → (3) **kocke »Presenet me« kot glavni wau UI**: zelo moderno, zasvojljivo (sloti/kocke z vzmetnim odbojem, zvok in haptika, tresenje telefona, »zakleni sestavino in vrzi znova«, Žreb dneva, nagrade XP) → (4) **wau UX razkritja**: recepti se prikažejo v trenutku (3D obrat kartice), vse razloženo na prvi pogled: čas, kcal, kaj imaš / kaj manjka, en dotik do kuhanja 2.0.
- **Ime:** kandidat **MealReady** (odločitev uporabnika še odprta). Ob potrditvi zamenjaj ime v vseh `i18n/ui.<jezik>.json` (`app`, `_meta.title`), `manifest.webmanifest`, `index.html`; logo ostane »<ime> by RAXDEV«.

## DOPOLNITEV (300 receptov je zamenjala DOPOLNITEV 2 → 168): globalni trg

### D1. Knjižnica 300 receptov
- Cilj: **300 resnično različnih receptov** (ne variacij istega), vsi 100 % prevedeni v 7 jezikov. Okvirna razporeditev: ~25 % hitro (≤ 15 min), ~45 % klasika, ~30 % sveže/lahko; večina z 3–6 običajnimi sestavinami. Razpršenost po kuhinjah (srednjeevropska, sredozemska, azijska, latinskoameriška, bližnjevzhodna, ameriška, indijska …) in po obrokih (zajtrk, kosilo, večerja, prigrizek, juhe, priloge, sladice).
- **Sestavine:** razširi s 45 na ~150 (začimbe, zelišča, žita, stročnice, ribe, morski sadeži, mlečni izdelki, omake, sadje), z ilustracijo in imeni v 7 jezikih; zamenjave (`SUB`) za vsaj 60 sestavin. Sol, poper, olje in voda ostanejo implicitni.
- **Zastavice:** vegetarijansko, vegansko, brez glutena, brez laktoze, brez sladkorja, brez oreščkov, brez svinjine, brez jajc. Kjer je mogoče, jih izračunaj iz sestavin; QA skripta naj preveri protislovja (npr. »vegansko« z jajci).
- **Obvezna sprememba arhitekture:** 300 receptov × 7 jezikov je ~0,7 MB surovega besedila, zato podatkov **ne smeš več držati v `index.html`**. Predlagana struktura: `data/recipes.json` (jezikovno nevtralno: id, čas, tip, kuhinja, `meals[]` (zajtrk, malica, kosilo, večerja, prigrizek, sladica), `goals[]`, hranilne vrednosti na porcijo (`kcal`, `protein`), sestavine s količinami, zastavice), `i18n/ui.<jezik>.json`, `i18n/recipes.<jezik>.json` (id → naslov, koraki). Recepti izbranega jezika se naložijo ob izbiri (lazy) in predpomnijo v service workerju. Proračun: začetni prenos < 150 KB gzip, recepti enega jezika ≲ 150 KB gzip.
- **Postopek v serijah (obvezno):** po 25 receptov naenkrat: (1) napiši recepte v izvornem jeziku + sestavine, (2) zaženi QA skripto, (3) prevedi v 6 jezikov, (4) zaženi QA skripto, (5) zapiši v `CHANGELOG.md`, (6) naslednja serija. Vseh 300 NE generiraj naenkrat.
- **Kakovost:** realni časi in temperature, varnost hrane (perutnina do 75 °C, jajca, ostanki), dovolj podrobni koraki, količine v metričnih in imperialnih enotah (preklopnik), brez blagovnih znamk in brez nevarnih ali izmišljenih kombinacij. Naključni vzorec 30 receptov preveri tudi vsebinsko (verodostojnost, ne le format).
- **Pokritost kombinacij:** testna skripta z 1000 naključnimi kombinacijami 1–6 pogostih sestavin; cilj ≥ 95 % kombinacij vrne ≥ 3 smiselne, različne predloge (različni tipi in kuhinje). Motor naj indeksira recepte po sestavinah in ostane takojšen.
- Prikaz predlogov naj ne pokaže treh enakih kuhinj/obrokov zapored.

### D2. Grafika »na maksimum« za globalni trg
- Kulturno nevtralen in vključujoč vizualni jezik; ilustracije hrane iz različnih kuhinj, brez stereotipov.
- Lastne SVG ilustracije za vseh ~150 sestavin in za jedi: isti slog, paleta in debelina črte, en SVG sprite. Emoji se na različnih telefonih izrišejo različno, zato lastne ilustracije zagotovijo enak videz povsod.
- Postavitev z logičnimi CSS lastnostmi (`margin-inline`, `padding-block` …), pripravljena na RTL (arabščina); preveri zrcaljenje.
- Tipografija z latinico, cirilico, grščino; za CJK, devanagari in arabščino ustrezen sistemski nabor ali podmnožice. Daljši nizi (nemščina, finščina) ne smejo lomiti postavitve.
- Zmogljivost za šibke telefone in počasna omrežja: začetni JS < 150 KB gzip, 60 fps animacije na srednjem Androidu (CPU throttling 4×), spoštuj `prefers-reduced-motion` in `prefers-reduced-data`.
- Lokalizacija mimo besedila: `Intl` za številke, čase in valute; ceno »1 €« pripravi za lokalno valuto (priprava, ne dejanski nakup); lokalizirane slike za deljenje in `og:image`.
- Kontrast AA v vseh temah, tipke ≥ 44 px, uporaba z eno roko.
- Zaupanje: preprosta politika zasebnosti (brez sledenja, brez piškotkov) in opozorilo o alergenih (»vedno preveri sestavine«).

### D3. Faza E — dodatni jeziki (po fazah A–D)
Dodajanje jezika naj bo ena datoteka na jezik (`ui.<koda>.json`, `recipes.<koda>.json`). Predlog naslednjih za svetovni doseg: pt, pl, nl, tr, ja, zh (poenostavljena), ko, ar (RTL), hi, id. Veljajo ista pravila kot v fazi A (QA skripta, 100 % pokritost). Jezika ne dodajaj, če ga ni mogoče pokriti 100 %.

### D4. Delitev dela po sejah (priporočilo)
Delo je preveliko za eno sejo: (1) smoke test + arhitektura podatkov + QA orodja; (2) grafika (ilustracije, maskota, postavitve); (3) serije receptov (npr. 6 sej × 50 receptov, vsaka: pisanje + prevod v 7 jezikov + QA); (4) profil, uvodni izbor, filtri po obroku/cilju in wau »Presenet me«; (5) funkcije rasti; (6) predstran + SEO; (7) PWA, Lighthouse, testi; (8) dodatni jeziki. Na začetku vsake seje model prebere `README.md`, `CHANGELOG.md` in `STATUS.md` (kaj je narejeno, kaj je naslednje) in `STATUS.md` ob koncu posodobi. Za sejo 1 in 2 (arhitektura, grafika) uporabi najmočnejši razpoložljiv model; serije receptov so dovolj ponovljive in preverljive s skriptami, da jih zmore tudi Opus 5.5.

### D5. Profil in uvodni izbor (brez trenja)
- Profil je **lokalen** (localStorage), brez računa. Polja: vzdevek (neobvezno), avatar (maskota/sestavina), prehrana (vse, vegetarijansko, vegansko, pescetarijansko), izogibanje (gluten, laktoza, oreščki, jajca, školjke, svinjina), cilji (zdravo in lahko, beljakovinsko, malo ogljikovih hidratov, hitro, poceni, otrokom prijazno, udobna hrana), število oseb, enote, jezik, tema.
- **Prehrana in izogibanje so TRDI filtri** (recept, ki jih krši, se nikoli ne prikaže; to testiraj s skripto). **Cilji so MEHKI** (dvignejo oceno v motorju). Opozorilo o alergenih ostane vidno.
- Uvodni izbor: največ 3 zasloni, ~15 s, vedno s povezavo »Preskoči — kuhaj zdaj«. Brez profila aplikacija deluje kot do zdaj (zero-friction). Profil je kadar koli dosegljiv v spodnji navigaciji (tam tudi XP, značke, shramba).
- Neobvezno: do 4 profili na napravi (družina), menjava z enim dotikom.
- Privzet obrok glede na uro (zajtrk, malica, kosilo, večerja, nočni prigrizek) kot predlog, nikoli vsiljen.

### D6. Filtri po obroku in cilju na glavnem zaslonu
- Vrstica 1 (obrok): Zajtrk, Malica, Kosilo, Večerja, Prigrizek, Sladica (več izbir hkrati, »Vse«).
- Vrstica 2 (cilj/dieta): Zdravo in lahko, Beljakovinsko, Vegansko, Vegetarijansko, Malo ogljikovih hidratov, Brez glutena/laktoze/sladkorja, Pod 10 min. Vrednosti se prednastavijo iz profila, uporabnik jih lahko za to sejo spremeni.
- Definicije zapiši v kodo in dokumentiraj, npr. »zdravo in lahko« ≤ 450 kcal na porcijo brez ocvrtega, »beljakovinsko« ≥ 25 g beljakovin na porcijo, »vegansko« brez živalskih sestavin (preverjeno samodejno). Hranilne vrednosti so **ocena**, izračunana iz tabele sestavin × količine; v vmesniku jih označi kot oceno.
- Če filter da manj kot 3 predloge, prikaži jasno rešitev z enim dotikom (»Sprosti filter X in dobiš N idej«). Cilj: ≥ 95 % naključnih kombinacij sestavin in filtrov da ≥ 3 smiselne predloge ali to rešitev.

### D7. Wau: gumb »Presenet me«
- Najbolj opazen gumb v aplikaciji (plavajoč, rahlo pulzira, maskota ga drži); prisoten tudi na uvodnem zaslonu in na predstrani.
- Doživetje (~2 s): dotik ali **tresenje telefona** (`devicemotion`; na iOS s prošnjo za dovoljenje ob prvi uporabi, vedno z nadomestkom z dotikom) → trije »sloti« sestavin se ustavijo drug za drugim z vzmetnim odbojem, zvok in haptika (izklopljiva), iskre/delci, odziv maskote → 3D obrat kartice razkrije recept z velikim naslovom.
- Spoštuje profil (trdi filtri) in izbrani obrok. Možnost »Zakleni to sestavino in zavrti ponovno« (igra po zgledu avtomatov).
- Variante: »po času dneva«, »iz moje shrambe«, »nov okus« (kuhinja, ki je še nisi poskusil), deljenje rezultata kot slika (»Žreb mi je dal …«).
- Dnevni »Žreb dneva« (ena brezplačna zavrtitev + bonus za dneve zapored).
- Zmogljivost: samo `transform`/`opacity`; ob `prefers-reduced-motion` kratek bleščeč prehod namesto vrtenja.

### D8. Faza F — Predstran najvišje kakovosti z wau učinkom
- Ločena javna stran: `/` = predstran, `/app/` = aplikacija (nastavi PWA `scope` in `start_url` na `/app/`). Statična, zelo hitra; generirana za vse jezike (`/sl/`, `/en/` …) s `hreflang`.
- **Wau elementi:** (1) hero z živo interaktivno predstavitvijo (ponev sledi kazalcu, sestavine padajo vanjo, klik razkrije recept); (2) animacije ob drsenju (CSS `animation-timeline: scroll()/view()` z nadomestkom za starejše brskalnike); (3) delujoč »Presenet me« že na predstrani, preden uporabnik namesti aplikacijo; (4) naslov, ki se menja po vseh jezikih; (5) 3D okvir telefona z živo aplikacijo ali skriptno SVG/CSS animacijo (brez težkih videov); (6) bento prikaz funkcij (profil, obroki, 7+ jezikov, offline, brez računa); (7) QR koda (generirana v JS) za namestitev na telefon z namizja; (8) maskota kot rdeča nit.
- **Vsebina:** problem (»Kaj bomo jedli?«) → rešitev v 3 korakih → za koga (zdravo, vegansko, beljakovinsko, hitro) → zasebnost (brez sledenja) → pogosta vprašanja → klic k dejanju. **Brez izmišljenih ocen, števila uporabnikov ali izjav**; uporabi samo resnične podatke ali izpusti.
- **SEO in globalni doseg:** `hreflang`, strukturirani podatki (`WebApplication`, `FAQPage`, za vzorčne recepte `Recipe`), `og:image` po jeziku, `sitemap.xml`; LCP < 2 s, CLS ≈ 0, JS < 100 KB gzip, dostopnost AA, `prefers-reduced-motion`.
- Neobvezno kasneje: statične strani receptov (300 × jeziki) z `Recipe` JSON-LD in gumbom »Kuhaj v aplikaciji«, ustvarjene s skripto; samo če je vsebina res kakovostna (ne tanke strani).

## 0. Prompt za kopiranje
> Priloženo imaš verzijo 2.0 aplikacije »Kaj skuhati zdaj?« (zip). Preberi `README.md` in `NACRT-3.0.md` ter celotno kodo. Nato dopelji aplikacijo do verzije 3.0 po fazah A–F iz načrta (dopolnitev na vrhu ima prednost): (A) 300 receptov, vsi 100 % prevedeni v 7 jezikov, (B) velik grafični upgrade za svetovni trg, (C) funkcije za rast in zadrževanje uporabnikov, (D) tehnična kakovost in PWA, (E) dodatni jeziki, (F) profesionalna predstran z wau učinkom in SEO; vključi tudi profil, filtre po obroku in cilju ter wau »Presenet me« (D5–D7). Delaj v sejah in serijah po 25 receptov; vodi `STATUS.md`. Po vsaki fazi poženi preverjanja (`node tools/check-i18n.js`, `node --check`, po možnosti Playwright smoke test), zapiši spremembe v `CHANGELOG.md` in na koncu dostavi `kaj-skuhati-zdaj-v3.0.zip`. Ne spraševaj po nepotrebnem: odločaj sam, predpostavke zapiši v `CHANGELOG.md`.

## 1. Izhodišče (v2.0)
- Stanje: 45 receptov, 45 sestavin, vmesnik v 7 jezikih (sl, en, hr, de, es, it, fr), recepti samo v SL in EN (ostali jeziki padejo na EN).
- Arhitektura: ena `index.html` (Tailwind CDN + vanilla JS), `sw.js`, `manifest.webmanifest`, `icon.svg`. Brez gradnje. Podrobnosti v `README.md`.
- Zastavica `UNLOCK_ALL=true` odpira vse Pro funkcije; nakup je simuliran.
- Koda NI bila preizkušena v pravih brskalnikih/napravah. Najprej naredi smoke test (Playwright ali ročno) in popravi, kar se izkaže za pokvarjeno.

## 2. Faza A — Prevodi in recepti (OBVEZNO, 100 %)
Cilj: **nobena vrstica besedila v aplikaciji ne sme pasti na angleščino ali slovenščino**, ko uporabnik izbere drug jezik.
1. Prevedi **vse recepte** (naslov + vsi koraki) v sl, en, hr, de, es, it, fr. Vključno z vsemi novimi recepti, ki jih dodaš.
2. Priporočena struktura (dovoljeno razbiti datoteko, če ostane brez gradnje in deluje na GitHub Pages): `data/recipes.json` (id, čas, tip, sestavine, zastavice) + `i18n/<jezik>.json` (naslovi in koraki po id-ju). Posodobi `sw.js`, da predpomni nove datoteke.
3. Kakovost: naravni, vsakdanji jezik, pravilna kuhinjska terminologija (ne dobesedni prevodi). Hrvaščina naj bo hrvaška, ne prirejena slovenščina. Enote (°C, min, žlica) naj sledijo navadam jezika. Številke in časi morajo biti v vseh jezikih enaki.
4. Dodaj `tools/check-i18n.js` za nov format in naj preverja: vsak recept ima vseh 7 jezikov, enako število korakov v vseh jezikih, številke (min, °C) se ujemajo med jeziki, brez praznih nizov, vse sestavine obstajajo, vsi UI nizi imajo 7 jezikov. Skripta mora vrniti napako (exit 1), če karkoli manjka.
5. Prevedi tudi: `<title>`, meta opis, og oznake, ime v manifestu (po jeziku, če je mogoče), sporočila (toast), slike za deljenje, besedilo ob deljenju.
6. Ko je to opravljeno, razširi vsebino na **300 receptov** (vsi v 7 jezikih), z več zastavicami (vegetarijansko, veganske, brez oreščkov) in realnimi količinami.

## 3. Faza B — Velik grafični upgrade
Cilj: aplikacija mora ob prvem pogledu izgledati kot ena najlepših kuharskih aplikacij leta 2026 — ne kot spletna stran z emoji-ji.
- **Lastna ilustracija namesto emoji:** enoten slog SVG ilustracij za vse sestavine in vsaj za vsak tip jedi (ali za vsak recept), vgrajene kot SVG sprite (brez zunanjih virov). Emoji ostane samo kot rezerva.
- **Maskota:** animiran lik (SVG, npr. jajce ali kuhar) z izrazi (veseli se, razmišlja, slavi). Pojavi se na uvodni strani, med nalaganjem in ob koncu kuhanja. Ohrani idejo ponve kot kazalca na uvodni strani.
- **Gibanje:** vzmetna (spring) fizika, deljeni elementi med zasloni (View Transitions z `view-transition-name`: sestavina → kartica → način kuhanja), delčni efekti na `canvas` (para, konfeti, iskre), mikro-interakcije na vsakem gumbu. Spoštuj `prefers-reduced-motion`.
- **Postavitev:** bento mreža, spodnja plavajoča navigacija (Izbira / Ideje / Shramba / Profil), velika tipografija, zasloni, ki izkoriščajo celoten zaslon telefona (varna območja, `dvh`).
- **Teme:** ohrani 3 teme in dodaj 2 novi (npr. kontrastna + sezonska); vsaka naj ima svojo paleto, sence, teksturo in obliko oblačka. Preveri kontrast AA.
- **Zvok in haptika:** subtilni zvoki (WebAudio, privzeto izklopljeni, stikalo v nastavitvah) in vibracija.
- **Način kuhanja 2.0:** ogromna tipografija, en korak na zaslon (poteg levo/desno), obroč časovnika, večji »Naprej«, skupni časovnik za več korakov.
- **Slike za deljenje:** formati 1080×1350 in 1080×1920 (story), z ilustracijami, brandingom in URL-jem; različni slogi.
- **Pravilo:** vsak zaslon naj bo videti dovršeno v vseh 5 temah, v 7 jezikih (daljši nemški/francoski nizi ne smejo lomiti postavitve) in na zaslonih od 320 do 430 px.

## 4. Faza C — Funkcije za rast in zadrževanje
- **Moja shramba:** shrani, kaj uporabnik običajno ima doma; en dotik za »kuhaj iz shrambe«.
- **Recept dneva** in dnevni izziv; dnevi zapored (streak) z lepšo vizualizacijo, značke, nivoji (že obstaja osnovni XP).
- **Glasovno upravljanje in branje korakov** (`SpeechRecognition` + `speechSynthesis`) v vseh 7 jezikih: »naprej«, »nazaj«, »ponovi«, »časovnik 5 minut«. Z nadomestkom, kjer brskalnik ne podpira.
- **Porcije:** količine pri sestavinah in preračun za 1–6 oseb.
- **Deljenje:** izboljšaj povezavo `#i=…&l=…` (npr. tudi izbran recept), »Izzovi prijatelja«, deljenje nakupovalnega seznama.
- **Ocene/»Skuhal sem!«** lokalno (brez računov), zbirka skuhanih jedi.
- **Brez zaledja:** vse naj ostane delujoče brez strežnika; Stripe/Supabase naj ostaneta pripravljena v `save()`/`Tier` kot priključna točka.

## 5. Faza D — Tehnična kakovost in PWA
- Zamenjaj Tailwind CDN (ni namenjen produkciji) s predkompiliranim `styles.css` ali ročno napisanim CSS-jem. Če omrežje v peskovniku ni na voljo, napiši lasten kompakten CSS.
- Pisave naj bodo gostovane lokalno (`woff2`), ne prek Google Fonts.
- Ikone: PNG 192/512 + maskable + apple-touch-icon; `og:image` PNG (1200×630) za vsak jezik; `robots.txt`, `sitemap.xml`.
- Service worker: strategija stale-while-revalidate za podatke, obvestilo »nova različica na voljo«, verzija cachea iz ene konstante.
- Dostopnost: semantični HTML, `aria-*`, upravljanje fokusa, tipkovnica, kontrast AA, `lang` ob menjavi jezika.
- Zmogljivost: Lighthouse ≥ 90 (Performance, A11y, Best Practices, SEO, PWA), LCP < 2 s na 4G, brez skokov postavitve.
- Odpravi znane pasti iz 2.0: `render()` vsakič zamenja ves `innerHTML` (iskalno polje izgubi fokus, animacije se ponavljajo) → preidi na ciljno posodabljanje ali majhen virtualni DOM; preveri `startViewTransition` + drsenje; preveri `navigator.vibrate` na iOS; test deljenja datotek (`navigator.canShare`).
- Testi: `node tools/check-i18n.js`, `node --check`, Playwright smoke test (uvodna stran → izbira → predlogi → kuhanje → deljenje) v vseh 7 jezikih in 3+ velikostih zaslona.

## 6. Pravila dela
- Delaj po fazah A → B → C → D; po vsaki fazi preveri in zapiši v `CHANGELOG.md`.
- Ne zlomi obstoječih funkcij: tri teme, 7 jezikov UI, deljenje, XP, favoriti, nakupovalni seznam, offline.
- Ohrani `UNLOCK_ALL` zastavico in komentarje o priključnih točkah (LLM `RecipeProvider`, Stripe).
- Brez sledenja uporabnikom, brez zunanjih skriptov razen izrecno dovoljenih.
- Vsaka odločitev, ki ni v tem načrtu, naj bo zapisana kot predpostavka.

## 7. Kaj mora biti dostavljeno
1. `kaj-skuhati-zdaj-v3.0.zip` (vse datoteke aplikacije, `README.md`, `CHANGELOG.md`, `tools/`).
2. Verzija `3.0.0` v `index.html` (`APP_VERSION`), `sw.js` (ime cachea) in v `README.md`.
3. Poročilo: kaj je narejeno, kaj ni, kaj je bilo preizkušeno in kako, ter seznam predpostavk.

## 8. Merila uspeha (v3.0 je »končan«, ko velja vse)
- [ ] `node tools/check-i18n.js` vrne OK; 100 % receptov v 7/7 jezikih; 300 receptov.
- [ ] Nobenega besedila ni mogoče videti v napačnem jeziku v nobenem zaslonu.
- [ ] Lastne ilustracije in maskota povsod; videz konsistenten v vseh temah.
- [ ] Deljenje, shramba, glasovno upravljanje in porcije delujejo.
- [ ] Lighthouse ≥ 90 v vseh kategorijah; deluje offline; namestljiva PWA s PNG ikonami.
- [ ] Smoke test za vseh 7 jezikov brez napak v konzoli.
- [ ] 300 različnih receptov, ~150 sestavin, podatki razbiti v `data/` in `i18n/` z lenim nalaganjem po jeziku.
- [ ] Test pokritosti: ≥ 95 % od 1000 naključnih kombinacij vrne ≥ 3 smiselne različne predloge.
- [ ] Videz preverjen za svetovni trg: lastne ilustracije, RTL-pripravljen CSS, šibek telefon (CPU 4×) ≥ 60 fps, začetni JS < 150 KB gzip.
- [ ] `STATUS.md` in `CHANGELOG.md` sta posodobljena.
- [ ] Profil (trdi/mehki filtri), filtri po obroku in cilju ter test: noben prikazan recept ne krši izbranih izogibanj.
- [ ] »Presenet me« ima doživetje (slot-animacija, 3D kartica, zvok/haptika, tresenje), deluje tudi z reduced-motion in na iOS brez dovoljenja za senzorje.
- [ ] Predstran: `/` + `/app/`, vsi jeziki, wau elementi iz D8, Lighthouse ≥ 90, brez izmišljenih ocen ali števil.
