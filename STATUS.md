# STATUS — ChefDice

**Trenutna verzija:** 3.0.1 · **Zadnja seja:** 6–8 — ChefDice, dva videza, ilustracije receptov, profil, shramba, recept dneva, PWA, objava (2026-12-11)

## Narejeno (pot do 3.0 ✓)
- [x] Seje 1–3: arhitektura, QA orodja, ilustracije sestavin, maskota, kuhanje 2.0, 95 receptov.
- [x] Seja 4: recepti r096–r145, 19 novih sestavin, logo »by RAXDEV«.
- [x] Seja 5: 168 receptov (pokritost 97,1 %), korak »Kaj bi rad jedel?«, kocke 2.0.
- [x] Seje 6–8: ime ChefDice, dva videza, ilustracija za vsak recept, profil + uvodni izbor, shramba, recept dneva, deljenje kock, bogatejši uvod, PNG ikone, og slika, obvestilo o posodobitvi, robots/sitemap.

## Številke
- Recepti **168** · sestavine **90** (ilustrirane 90/90) · ilustracije receptov **168/168** (× 2 videza) · zamenjave **61** · pokritost **97,1 %** · 7 jezikov · UI nizov 140.

## Naslednje (3.1+)
1. **Prijava z Google prek RAXDEV** (Supabase): `Account.signIn()` v `app.js` → shrani `P` (priljubljene, shramba, profil, XP) v oblak.
2. Glasovno upravljanje pri kuhanju (`data-act=ckgo`).
3. Dodatni jeziki (pt, pl, nl, tr …), og slika po jeziku, lokalne pisave woff2.
4. Play Store (TWA/APK) iz iste PWA.

## Znano / odprto
- Vibracija na iOS ne deluje (Safari) — tiho prezrto.
- View Transitions: Firefox brez prehoda (vse deluje).
- Privzeta tema: rumeno-črna (Kontrast), igriv videz.
