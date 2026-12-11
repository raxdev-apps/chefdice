// Uporaba: node tools/build-icons.js   (iz korena projekta) → zapiše icons.svg
// En SVG sprite za vse ilustracije. Slog: »nalepka« — polne barve iz skupne palete, obroba currentColor
// (barvo obrobe določi tema prek CSS --ol), debelina 2,5 v okvirju 48×48, zaobljeni spoji, bel odsev, mehka senca.
// Nova sestavina: dodaj vnos v I (ključ = id iz data/ingredients.json) in ponovno zaženi skripto.
const fs = require('fs'), path = require('path');

/* ---------- paleta (ena za vse) ---------- */
const C = {
  red: '#ef5a45', red2: '#c93a2c', org: '#f8963a', org2: '#d9731e', yel: '#fcd34d', yel2: '#e8a91e', crm: '#fff3d6', wht: '#fffdf8',
  grn: '#6cc15a', grn2: '#3e9b4f', lgr: '#b7e07a', brn: '#a0643a', lbr: '#e3a75f', pnk: '#f59a9a', pnk2: '#d96b6f', pur: '#7b4ea3',
  sal: '#ff8f6b', gry: '#dfe6ee', blu: '#5aa9e6', blu2: '#bfe0f7', drk: '#3d4a5c', choc: '#7a4527',
};
const SW = 2.5;
/* ---------- pomočniki ---------- */
const sh = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`;                       // oblika z obrobo
const ns = (d, f, x = '') => `<path d="${d}" fill="${f}" stroke="none"${x}/>`;          // brez obrobe
const det = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; // detajl
const hl = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.2"/>`; // odsev
const ci = (x, y, r, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${ex}/>`;
const el = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${ex}/>`;
const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`;
const stem = (d, c, w = 2.6) => `<path d="${d}" fill="none" stroke-width="${w + SW * 2}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const shadow = `<ellipse cx="24" cy="44.6" rx="15" ry="2.1" fill="currentColor" opacity=".13" stroke="none"/>`;
const bowl = (f, band) => sh('M6 25H42C42 35 34 42 24 42S6 35 6 25Z', f) + det('M8.5 31H39.5', band, 2.4);
const bean = 'M0 4C0 0 6-1 8 1C9 2 10 2 11 1C13-1 17 1 16 5C15 9 11 10 7 9C3 9 0 8 0 4Z';

/* ---------- sestavine ---------- */
const I = {
  testenine: sh('M22 20C16 14 10 10 7 13C4 20 4 28 7 35C10 38 16 34 22 28Z', C.yel) + sh('M26 20C32 14 38 10 41 13C44 20 44 28 41 35C38 38 32 34 26 28Z', C.yel)
    + det('M11 15.5L10.5 32.5M15.5 17.5L15 30.5', C.yel2) + det('M37 15.5L37.5 32.5M32.5 17.5L33 30.5', C.yel2) + sh('M20 19H28V29H20Z', C.yel2, ' rx="3"') + hl('M8.5 18C8 21 8 24 8.3 27'),
  riz: sh('M9 25C9 15 16 10 24 10S39 15 39 25Z', C.wht) + bowl('#e8f0f8', C.red)
    + [[16, 18], [21, 14], [27, 15], [32, 20], [19, 21], [26, 21], [13, 23], [35, 24]].map(([x, y]) => el(x, y, 1.7, .9, '#e9dcc4', ' stroke="none"')).join('') + hl('M12 34C14 37 17 38.5 20 39'),
  krompir: sh('M10 21C10 12 20 8 28 10C38 12 42 20 40 29C38 38 28 41 19 39C11 37 10 29 10 21Z', C.lbr)
    + dot(19, 18, 1.4, C.brn) + dot(30, 16, 1.2, C.brn) + dot(33, 29, 1.4, C.brn) + dot(22, 31, 1.2, C.brn) + hl('M15 15C17 13 20 12 22 12'),
  kruh: sh('M6 22C6 14 14 11 24 11S42 14 42 22C42 25 40.5 26 39 27V38Q39 40 37 40H11Q9 40 9 38V27C7.5 26 6 25 6 22Z', '#e6a95c')
    + det('M15 16L19 21M22.5 15L26.5 20M30 16L34 21', 'currentColor', 2) + ns('M12 29H36V37H12Z', '#f3c88a', ' opacity=".55"') + hl('M10 19C11 16.5 13 15 15.5 14.5'),
  moka: sh('M12 15Q10 27 11 38Q11 41 14 41H34Q37 41 37 38Q38 27 36 15Z', C.crm) + sh('M12 15Q24 19 36 15L34 8Q24 11 14 8Z', '#f1dcae')
    + det('M24 37V23', C.yel2, 1.8) + [26, 30, 34].map(y => el(21.5, y - 2, 2.2, 1.2, C.yel2, ` stroke="none" transform="rotate(-35 21.5 ${y - 2})"`) + el(26.5, y - 2, 2.2, 1.2, C.yel2, ` stroke="none" transform="rotate(35 26.5 ${y - 2})"`)).join('') + dot(24, 21.5, 1.6, C.yel2),
  ovsc: stem('M33 22L42 7', '#c9a271', 2.2) + sh('M9 25C9 18 16 15 24 15S39 18 39 25Z', '#ecd3a0') + bowl(C.grn, C.wht)
    + [[15, 21, 20], [21, 18, -15], [28, 19, 30], [33, 22, -25], [19, 23, 5], [26, 23, -40]].map(([x, y, a]) => el(x, y, 2.3, 1.3, '#d9b77a', ` stroke-width="1.2" transform="rotate(${a} ${x} ${y})"`)).join(''),
  piscanec: stem('M23 28L13.5 37.5', C.wht, 4) + ci(11, 37, 3.4, C.wht) + ci(14.5, 40.5, 3.4, C.wht)
    + sh('M30 8C40 8 44 18 38 26C34 31 27 31 23 28C19 24 20 12 30 8Z', '#e98a3c') + hl('M30 12C35 12 38 15 38.5 19') + dot(28, 20, 1.2, '#c96a22') + dot(33, 24, 1.2, '#c96a22'),
  mleto: sh('M5 34H43L40 41H8Z', C.gry) + sh('M9 34C9 24 16 18 24 18S39 24 39 34Z', C.pnk)
    + det('M14 29q2-2 4 0t4 0M19 24q2-2 4 0t4 0M25 30q2-2 4 0t4 0M28 25q2-2 3.5 0', C.pnk2, 1.6) + hl('M13 27C14 24 16 22 18 21'),
  klobase: `<g transform="rotate(-14 24 18)">${sh('M10 13H38A5 5 0 0 1 38 23H10A5 5 0 0 1 10 13Z', '#d0613f')}${hl('M12 16H22')}</g>`
    + `<g transform="rotate(10 24 31)">${sh('M10 26H38A5 5 0 0 1 38 36H10A5 5 0 0 1 10 26Z', '#e57a4f')}${hl('M13 29H24')}</g>` + det('M4.5 20.5L2.5 22M45 29L47 30.5', 'currentColor', 2),
  tuna: sh('M8 22V34C8 39 40 39 40 34V22Z', C.gry) + ns('M8 25.5V32C8 36 40 36 40 32V25.5C40 29.5 8 29.5 8 25.5Z', C.blu)
    + el(24, 22, 16, 5, '#eef2f7') + el(24, 22, 11, 3, 'none', ' stroke-width="1.4"') + ns('M18 31.5C20 29 25 29 27 31.5C25 34 20 34 18 31.5ZM27 31.5L31 29.2V33.8Z', C.wht),
  sunka: el(24, 26, 19, 14, '#fbd5cf') + el(24, 27, 15, 10.5, '#f3929a', ' stroke="none"') + det('M15 25C19 23 23 28 28 25M19 31C23 29 27 33 32 30', '#e8747e', 1.5) + hl('M11 22C13 18 17 15.5 21 14.5'),
  slanina: [12, 26].map(y => sh(`M6 ${y + 2}C12 ${y - 2} 16 ${y + 6} 22 ${y + 2}C28 ${y - 2} 32 ${y + 6} 42 ${y + 1}V${y + 9}C32 ${y + 14} 28 ${y + 6} 22 ${y + 10}C16 ${y + 14} 12 ${y + 6} 6 ${y + 10}Z`, '#e8706a')
    + det(`M7 ${y + 6}C12 ${y + 2} 16 ${y + 10} 22 ${y + 6}C28 ${y + 2} 32 ${y + 10} 41 ${y + 5}`, '#fde2d8', 2.4)).join(''),
  losos: sh('M5 30C9 18 26 13 43 18C45 25 40 33 30 35C20 37 9 37 5 30Z', C.sal) + det('M14 23.5C16 28 15 32 14 34.5M21 20.5C23 26 22 31 21 35.5M28 19.3C30 25 29 30 28 35M35 19.3C36.5 24 35.5 28.5 34 32.5', '#ffd9c7', 1.8) + hl('M9 27C11 23 14 21 17 19.5'),
  cebula: det('M22 42L20 44.5M24 42V45M26 42L28 44.5', 'currentColor', 1.6) + sh('M24 8C27 14 40 18 40 30C40 38 33 42 24 42S8 38 8 30C8 18 21 14 24 8Z', '#eab56a')
    + det('M24 12C19 20 18 32 21 41M24 12C29 20 30 32 27 41M24 12V41', '#c98d3e', 1.4) + stem('M24 8L23 3.5', '#9ac46b', 2) + hl('M13 26C13.5 22 15.5 19 18 17.5'),
  cesen: sh('M24 7C24 12 38 18 38 30C38 38 32 41 24 41S10 38 10 30C10 18 24 12 24 7Z', '#fbf1e1')
    + det('M24 15C20 22 19 32 22 41M24 15C28 22 29 32 26 41M17 22C14 28 15 36 17.5 40M31 22C34 28 33 36 30.5 40', '#d8c3a2', 1.5) + det('M20 42L19 44.5M24 42V45M28 42L29 44.5', 'currentColor', 1.5) + hl('M15 27C15.5 24 17 21.5 19 19.5'),
  paradiznik: sh('M24 13C34 12 42 18 42 27S34 42 24 42 6 36 6 27 14 12 24 13Z', C.red) + sh('M24 14L19 9.5L23 12.5L24 6.5L25 12.5L29 9.5L26.5 14L31.5 15.5L24 16.5L16.5 15.5Z', C.grn2, ' stroke-width="1.8"') + hl('M12 22C13 19.5 15 18 17.5 17'),
  paprika: sh('M14 14C10 16 8 24 10 32C11 38 15 42 19 41C21 40 22 39 24 40C26 39 27 40 29 41C33 42 37 38 38 32C40 24 38 16 34 14C30 12 27 14 24 14C21 14 18 12 14 14Z', C.grn)
    + det('M24 17C23 26 23 33 24 39M17 18C15 25 15 32 17 38', C.grn2, 1.5) + stem('M24 14C24 10 26 7 29 6', '#4f8a3a', 2.6) + hl('M31 18C33 21 34 25 34 29'),
  korenje: sh('M38 12C42 16 40 20 36 24L13 42C10.5 43.5 8 41 9.3 38.6L28 14C31 10 35 9 38 12Z', C.org) + det('M26.5 22.5L30 25M21 29.5L24.5 32M16 35.5L19 37.5', C.org2, 1.6)
    + sh('M36.5 12C36 6 39 3 43 3C43 7 41 10 37.5 12.5Z', C.grn) + sh('M38 13.5C41 10 45 10 46.5 12C44 15 41 15.5 38 14Z', C.grn2) + hl('M30 15.5C27 19 24 23 21 27'),
  bucke: sh('M8 38C6 34 10 30 14 26L30 10C34 6 40 6 42 10C44 14 40 18 36 22L20 38C16 42 10 42 8 38Z', C.grn2) + det('M13 33L32 14M18 36L36 18', '#7cc36a', 1.6)
    + sh('M38 8.5L42.5 4.5L45 7L41 11Z', '#9ac46b', ' stroke-width="2"') + ci(9.5, 39.5, 2.4, C.yel, ' stroke-width="1.6"'),
  gobe: sh('M18 27C17 33 17 38 19 41H29C31 38 31 33 30 27Z', C.crm) + sh('M6 24C6 13 14 8 24 8S42 13 42 24C42 26 40 27.5 38 27.5H10C8 27.5 6 26 6 24Z', '#c98a55')
    + dot(16, 17, 2.2, '#e6b88c') + dot(28, 13, 1.8, '#e6b88c') + dot(33, 21, 2.4, '#e6b88c') + hl('M11 18C12.5 14.5 15 12.5 18 11.5'),
  spinaca: sh('M24 42C14 38 6 28 9 15C18 13 26 22 24 42Z', C.grn) + sh('M24 42C34 38 42 28 39 15C30 13 22 22 24 42Z', C.grn) + sh('M24 42C17 32 16 16 24 6C32 16 31 32 24 42Z', C.grn2)
    + det('M24 40V12M24 22L20 18M24 28L28 24', '#8fd17a', 1.4) + det('M23 41C19 33 15 26 11 18M25 41C29 33 33 26 37 18', '#2f7a3e', 1.3),
  solata: sh('M24 8C30 8 33 12 36 12C41 13 42 18 42 22C44 26 42 32 40 34C38 40 32 42 24 42S10 40 8 34C6 32 4 26 6 22C6 18 7 13 12 12C15 12 18 8 24 8Z', '#a6dc72')
    + sh('M24 16C30 16 34 22 33 30C32 36 28 39 24 39S16 36 15 30C14 22 18 16 24 16Z', C.grn) + det('M24 20V37M24 26L20 23M24 31L28 28', '#4f9e47', 1.4) + hl('M11 19C12 16 14 14 16.5 13.5'),
  kumare: sh('M10 30C8 26 12 22 16 18L28 8C32 5 38 5 40 9C42 13 39 17 35 21L24 31', '#4fae55') + dot(22, 15, 1, '#2f7a3e') + dot(30, 11, 1, '#2f7a3e') + dot(33, 17, 1, '#2f7a3e') + dot(27, 21, 1, '#2f7a3e')
    + ci(17, 33, 10, '#d9f2c0') + ci(17, 33, 7, 'none', ` stroke="${C.grn}" stroke-width="1.6"`) + [[17, 29.5], [20, 33], [17, 36.5], [14, 33]].map(([x, y]) => el(x, y, 1.3, .8, '#9cc67e', ' stroke="none"')).join(''),
  brokoli: sh('M20 26L17 42H31L28 26Z', '#8fcf6a') + det('M24 30V40', '#6fb24c', 1.5) + ci(14, 20, 7.5, C.grn2) + ci(34, 20, 7.5, C.grn2) + ci(24, 13, 9, C.grn2) + ci(24, 24, 7.5, '#4fae55')
    + dot(21, 10, 1.4, '#7cc36a') + dot(27, 12, 1.2, '#7cc36a') + dot(12, 18, 1.2, '#7cc36a') + dot(35, 17, 1.3, '#7cc36a'),
  bucka: stem('M24 15C24 11 25 8 28 6', '#6b8e3a', 3) + el(15, 28, 9.5, 12.5, C.org) + el(33, 28, 9.5, 12.5, C.org) + el(24, 28, 8.5, 13.5, '#fba94f')
    + sh('M27 9C31 5 36 6 38 8C35 11 31 11 27 9Z', C.grn, ' stroke-width="2"') + hl('M10 22C10.5 20 11.5 18.5 13 17.5'),
  avokado: sh('M24 6C31 6 34 13 36 19C40 26 41 32 38 37C35 42 29 43 24 43S13 42 10 37C7 32 8 26 12 19C14 13 17 6 24 6Z', '#3e7a34')
    + ns('M24 10C29 10 31 15 33 20C36 26 37 31 35 35C32 39 28 40 24 40S16 39 13 35C11 31 12 26 15 20C17 15 19 10 24 10Z', '#d7ea94') + ci(24, 30, 6.5, C.brn) + hl('M21.5 27.5C22 26.5 23 26 24 25.8'),
  jajcevec: sh('M14 41C8 37 8 28 14 22C20 16 24 12 30 12C36 12 40 16 38 22C36 30 30 36 24 40C20 42 16 42.5 14 41Z', C.pur)
    + sh('M28 12.5C30 9 34 8 37 9C38 12 40 14 39.5 17C37 15 33 14 28 12.5Z', C.grn2, ' stroke-width="2"') + stem('M36 9.5L40 5', '#4f8a3a', 2.2) + hl('M15 27C17 24 20 21 23 18.5'),
  olive: stem('M5 42C15 34 27 22 41 7', '#6b8e3a', 2) + sh('M18 30C14 24 15 18 18 15C21 19 21 25 18 30Z', C.grn) + sh('M30 20C33 13 38 11 42 11C41 16 36 20 30 20Z', C.grn)
    + el(28, 31, 5, 6.5, '#8aa83a', ' transform="rotate(-30 28 31)"') + el(14, 38, 4.5, 6, '#3b2f4a', ' transform="rotate(20 14 38)"') + el(36, 24, 4, 5.5, '#8aa83a', ' transform="rotate(-40 36 24)"') + hl('M26.5 28.5C27 27.5 28 27 29 27'),
  jajca: sh('M30 9C37 9 42 19 42 27C42 34 37 38 30 38S18 34 18 27C18 19 23 9 30 9Z', '#f1d2a9') + sh('M18 13C25 13 30 23 30 31C30 38 25 42 18 42S6 38 6 31C6 23 11 13 18 13Z', C.wht) + hl('M11 24C11.5 21.5 13 19 14.5 17.5') + hl('M35 15C36.5 16.5 37.5 18.5 38 20.5'),
  mleko: sh('M12 18H36V41H12Z', C.wht) + sh('M12 18L18 9H30L36 18Z', C.blu2) + sh('M18 9V5H30V9', '#e8f2fb') + ns('M12 24H36V34H12Z', C.blu) + ns('M24 25.5C26.5 28.5 27.5 30 27.5 31.3A3.5 3.5 0 0 1 20.5 31.3C20.5 30 21.5 28.5 24 25.5Z', C.wht) + det('M12 24H36M12 34H36', 'currentColor', 1.4),
  sir: sh('M6 23H42V38H6Z', C.yel) + sh('M6 23L32 10L42 23Z', '#ffe37f') + ci(14, 30, 3, C.yel2, ' stroke-width="1.5"') + ci(26, 33, 2.4, C.yel2, ' stroke-width="1.5"') + ci(35, 28.5, 2, C.yel2, ' stroke-width="1.5"') + el(30, 18, 2.2, 1.2, C.yel2, ' stroke-width="1.4"'),
  smetana: stem('M33 20C40 20 40 32 33 33', C.wht, 2.4) + sh('M13 14H33C33 22 36 30 33 41H15C12 30 13 22 13 14Z', C.wht) + sh('M13 14L7.5 11.5L12 18.5', C.wht)
    + ns('M14 26H34.2C34.5 28.5 34.5 31 34.2 33H13.4C13.3 31 13.4 28.5 14 26Z', C.blu2) + ns('M14 14H33V17C28 19 19 16 14 18Z', '#f6ecda') + hl('M17 20V24'),
  jogurt: stem('M29 14L39 4', C.gry, 2.4) + el(39.5, 3.5, 3, 2, C.gry, ' transform="rotate(-45 39.5 3.5)"') + sh('M12 17L15 41H33L36 17Z', C.wht) + sh('M10 12H38V17H10Z', '#f7a6c0', ' rx="2"')
    + ns('M12.9 25H35.1L34.2 33H13.8Z', '#f7a6c0') + ns('M24 27C25.7 25.5 28 27 24 31.5C20 27 22.3 25.5 24 27Z', C.wht) + hl('M16.5 20L18 36'),
  maslo: sh('M4 36H44L40 41H8Z', '#dbe6f1') + sh('M10 22H34V36H10Z', '#ffe17a') + sh('M10 22L16 16H40L34 22Z', '#fff0a8') + sh('M34 22L40 16V30L34 36Z', '#f5c94a') + hl('M13 26H22'),
  fizol: [[6, 24, -10], [22, 14, 15], [24, 29, -25]].map(([x, y, a]) => `<path d="${bean}" fill="#a8432f" transform="translate(${x} ${y}) rotate(${a} 8 4.5) scale(1.05)"/>` + `<path d="M3 3.5C4 2 6 2 7 3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" transform="translate(${x} ${y}) rotate(${a} 8 4.5)"/>`).join(''),
  lec: sh('M4 30C9 26 14 26 18 28L42 20L44 24L20 34C16 38 8 38 4 30Z', '#c98d4e') + ns('M7 30C11 26.5 15 27 17.5 29.5C15 33.5 10 34 7 30Z', '#e8b56b')
    + [[9, 29], [12, 27.5], [15, 29], [11, 31], [14, 31.5], [17, 30.5], [12, 25.3], [15.5, 26.5], [8.5, 27]].map(([x, y], k) => el(x, y, 1.6, 1.1, k % 3 ? '#e07b39' : '#9c6b2f', ' stroke-width="1"')).join('')
    + [[22, 37], [29, 39], [35, 36], [26, 41.5], [32, 42]].map(([x, y], k) => el(x, y, 2, 1.3, k % 2 ? '#e07b39' : '#9c6b2f', ' stroke-width="1.1"')).join(''),
  koruza: `<g transform="rotate(-20 24 24)">${sh('M24 4C30 4 32 12 32 22C32 32 29 38 24 38S16 32 16 22C16 12 18 4 24 4Z', C.yel)}`
    + det('M17 12H31M16.5 18H31.5M16.3 24H31.7M16.8 30H31.2M24 5V37M20 6V36M28 6V36', C.yel2, 1.2)
    + sh('M24 44C16 40 12 32 14 22C18 26 22 32 24 44Z', C.grn) + sh('M24 44C32 40 36 32 34 22C30 26 26 32 24 44Z', C.grn2) + '</g>',
  pasata: sh('M19 8H29V13C29 15 34 17 34 23V40C34 42 32 43 30 43H18C16 43 14 42 14 40V23C14 17 19 15 19 13Z', C.red2) + sh('M18 4H30V9H18Z', '#e9b44c', ' rx="1.5"')
    + sh('M14 26H34V37H14Z', C.crm) + ci(24, 31.5, 3.6, C.red, ' stroke-width="1.5"') + det('M24 28L23 26.5M24 28L25.5 26.8', C.grn2, 1.4) + hl('M17 21C17.5 19.5 18.5 18 20 17'),
  med: sh('M12 16H36V36C36 40 33 42 29 42H19C15 42 12 40 12 36Z', '#f5a623') + sh('M10 10H38V17H10Z', '#c97a34', ' rx="2"') + ns('M12 17H36V20C34 22 33 19 31 21C30 25 28 25 27.5 21C26 19 22 21 20 20C18 24 16 24 15.5 20C14 18 13 19 12 20Z', '#ffd27a')
    + sh('M24 26L28 28.3V32.7L24 35L20 32.7V28.3Z', C.crm, ' stroke-width="1.6"') + hl('M15.5 24V35'),
  jabolko: stem('M24 14C24 10 25 7 27 5', C.brn, 2.2) + sh('M24 14C28 10 36 10 40 16C44 24 40 36 34 40C30 42 27 41 24 40C21 41 18 42 14 40C8 36 4 24 8 16C12 10 20 10 24 14Z', C.red)
    + sh('M26.5 9C30 4 36 4 38.5 6C35.5 10 30.5 11 26.5 9Z', C.grn, ' stroke-width="2"') + hl('M11 21C11.5 18.5 13 16.5 15 15.5'),
  banana: sh('M8 18C12 30 22 38 36 36C40 35 42.5 33 42.5 31C34 33 24 30 16.5 20C14 17 12.5 14 10.5 13C8.5 13 7 15 8 18Z', C.yel) + det('M11 17.5C16 28 26 34 40 32.5', C.yel2, 1.5)
    + sh('M8.5 13.5L7 10L10 9.5L11 12.5Z', C.brn, ' stroke-width="1.8"') + dot(42, 31.7, 1.2, C.brn) + hl('M14 25C17 29 21 32 25 33.5'),
  limona: sh('M6 26C6 22 8 21 10 20C14 13 22 11 30 13C36 15 40 19 41 22C43 23 44 25 43 27C42 30 40 31 38 32C34 38 26 41 18 39C12 37 9 33 8 31C6 30 6 28 6 26Z', C.yel)
    + sh('M30 13C32 8 37 6 41 7C40 11 35 14 30 13Z', C.grn, ' stroke-width="2"') + dot(17, 26, .9, C.yel2) + dot(26, 31, .9, C.yel2) + dot(31, 22, .9, C.yel2) + hl('M13 22C15 19 18 17 21 16'),
  jagode: sh('M24 42C14 36 8 26 10 18C11 13 16 11 24 13C32 11 37 13 38 18C40 26 34 36 24 42Z', C.red)
    + [[16, 20], [22, 19], [29, 19], [34, 21], [14, 26], [20, 25], [26, 25], [32, 27], [18, 31], [24, 31], [29, 32], [23, 37]].map(([x, y]) => el(x, y, .8, 1.3, C.yel, ' stroke="none"')).join('')
    + sh('M24 15L17 13L21 11L19 6L24 9L29 6L27 11L31 13Z', C.grn, ' stroke-width="1.8"'),
  oreski: sh('M28 9C36 9 42 15 42 23S36 37 28 37 14 31 14 23 20 9 28 9Z', '#c58b4f') + det('M28 10V36M21 15C24 18 22 21 25 23S23 29 26 31M35 15C32 18 34 21 31 23S33 29 30 31', '#8f5a2c', 1.5)
    + sh('M12 22C16 24 20 30 19 36C18 41 14 43 11 41C7 38 6 32 8 27C9 24 10 22 12 22Z', '#e0a86a') + det('M12 27C12 31 13 35 14.5 38', '#b47a3d', 1.4),
  cokolada: `<g transform="rotate(-14 24 24)">${sh('M13 5H35V41H13Z', C.choc, ' rx="2"')}${det('M24 6V21M14 12H34M14 18H34', '#4e2a16', 1.6)}${sh('M12 21H36V42H12Z', C.red, ' rx="2"')}`
    + `${ns('M12 21L15 18.8L18 21L21 18.8L24 21L27 18.8L30 21L33 18.8L36 21V23.5H12Z', '#e5ebf2')}${det('M18 30H30M18 34H27', C.wht, 1.8)}</g>`,
  /* --- seja 3 --- */
  kuskus: sh('M9 25C9 17 16 13 24 13S39 17 39 25Z', '#f1cf6e') + [[14, 22], [18, 18], [23, 16], [28, 17], [33, 20], [20, 22], [26, 21], [31, 23], [16, 24], [36, 24]].map(([x, y]) => dot(x, y, .9, '#d9a93e')).join('') + bowl(C.blu2, C.org) + hl('M12 34C14 37 17 38.5 20 39'),
  tortilje: el(24, 32, 19, 8, '#e9c48a') + el(24, 25, 19, 8, '#f6dfae') + [[15, 24], [22, 22], [30, 26], [34, 23], [19, 27], [27, 24.5]].map(([x, y]) => el(x, y, 1.6, .9, '#c98d4e', ' stroke="none"')).join('') + det('M7 34C14 38 34 38 41 34', '#d4a86a', 1.4),
  rezanci: stem('M30 18L43 4', '#c98d4e', 2) + stem('M34 20L46 8', '#c98d4e', 2) + sh('M9 25C9 17 16 12 24 12S39 17 39 25Z', '#fbe08a')
    + det('M12 22C15 17 18 25 21 19S27 24 30 18 34 23 36 20M14 24C17 20 20 26 24 21S30 25 34 22', '#e3b03e', 1.4) + bowl('#e2573f', C.wht) + hl('M12 34C14 37 17 38.5 20 39'),
  govedina: sh('M7 23C7 13 18 9 28 10C38 11 43 18 41 27C39 36 29 40 19 38C11 36 7 31 7 23Z', '#fbd3cf') + ns('M11 23C11 16 19 13 27 14C35 15 38 20 37 27C35 33 28 35 20 34C14 33 11 29 11 23Z', '#d0473f')
    + det('M16 20C19 22 22 19 25 22M22 28C25 26 28 30 31 27M28 18C30 20 32 19 33 21', '#f29a92', 1.4) + ci(30, 24, 3.2, C.wht, ' stroke-width="1.8"'),
  kozice: sh('M14 32L5 28L7 38L13 37Z', C.sal, ' stroke-width="2"') + sh('M33 11C42 15 43 30 35 36C28 41 17 40 12 34L18 30C21 33 27 33 30 30C34 26 33 19 28 16Z', C.sal)
    + det('M36 16L31 19M39 23L33 24M37 30L31 28M30 35L27 30M22 37L22 32', '#e0623f', 1.5) + dot(34, 14, 1.4, 'currentColor') + det('M35 11C38 7 41 5 45 4M33 10C34 6 36 3 39 1.5', 'currentColor', 1.3),
  polenta: sh('M3 35H45L42 41H6Z', '#c98d4e') + sh('M8 23H36V35H8Z', '#f6c64a') + sh('M8 23L14 17H42L36 23Z', '#fbd96b') + sh('M36 23L42 17V29L36 35Z', '#e8a91e') + det('M18 22L23 18M24 22L29 18M30 22L35 18', '#c98a1e', 1.6),
  zelje: sh('M6 32C4 22 10 14 16 14C12 22 12 32 16 40C11 40 7 37 6 32Z', '#8fcf6a') + sh('M42 32C44 22 38 14 32 14C36 22 36 32 32 40C37 40 41 37 42 32Z', '#8fcf6a')
    + ci(24, 27, 15, '#c6e59a') + det('M24 41V18M24 26C20 24 17 21 15 18M24 31C28 29 31 26 33 22M24 35C20 34 17 32 13 29', '#8fc46a', 1.5) + hl('M14 22C15 19.5 17 17.5 19.5 16.5'),
  cvetaca: sh('M5 28C9 40 19 44 24 44S39 40 43 28C35 33 13 33 5 28Z', C.grn2) + [[15, 24, 7], [33, 24, 7], [20, 16, 7.5], [29, 15, 7.5], [24, 26, 7]].map(([x, y, r]) => ci(x, y, r, '#fbf4e2')).join('')
    + dot(18, 14, 1.2, '#e8dcc0') + dot(31, 13, 1.2, '#e8dcc0') + dot(13, 22, 1.2, '#e8dcc0') + dot(35, 22, 1.2, '#e8dcc0'),
  grah: sh('M4 29C11 18 30 11 44 13C41 25 26 35 7 35Z', '#5bb85d') + ns('M8 30C15 22 29 16 40 16C37 24 25 31 9 32Z', '#9ad47a') + [[13, 28], [20, 25], [27, 22], [34, 19]].map(([x, y]) => ci(x, y, 3.8, '#b7e07a', ' stroke-width="1.6"')).join('') + stem('M44 13L46 8', '#3e9b4f', 2),
  por: `<g transform="translate(-2 3) rotate(-38 24 24) scale(.9) translate(2.6 2.6)">${sh('M19 22H29V42C29 44 19 44 19 42Z', '#f6f8ea')}${ns('M19 22H29V28H19Z', '#dfeeb0')}${sh('M19 22C18 14 15 8 11 2C17 4 21 10 23 18Z', C.grn2)}${sh('M29 22C30 14 33 8 37 2C31 4 27 10 25 18Z', C.grn)}${sh('M22 22C22 13 23 6 24 0C25 6 26 13 26 22Z', '#4fae55')}${det('M21 44.5L20 47M24 45V47.5M27 44.5L28 47', 'currentColor', 1.3)}</g>`,
  batata: sh('M5 30C7 22 18 15 30 14C38 13 43 16 43 20C43 26 34 34 22 36C14 37 5 36 5 30Z', '#b8473f') + el(39.5, 20, 4, 5.8, C.org, ' stroke-width="2" transform="rotate(20 39.5 20)"')
    + det('M12 27C16 25 20 25 24 26M18 32C22 30 26 30 30 30M24 20C27 19 30 19 33 20', '#8f2f2a', 1.4) + hl('M10 26C12 23 15 21 18 19.5'),
  cili: sh('M14 11C12 21 18 33 30 41C34 43 40 43 42 41C34 37 26 28 22 14Z', C.red) + sh('M12 12C13 9 18 8 22 11C21 14 15 14 12 12Z', C.grn2, ' stroke-width="2"') + stem('M16 9.5C15 6 13 4 10 3', '#4f8a3a', 2) + hl('M18 18C19 24 22 29 26 33'),
  mozzarella: ci(19, 29, 13, C.wht) + el(35, 34, 8, 6.5, '#fffaf0') + el(35, 34, 5, 3.8, '#f3ede0', ' stroke="none"') + sh('M20 17C21 10 27 7 33 8C32 14 26 18 20 17Z', C.grn2, ' stroke-width="2"') + det('M21.5 16L30 10', '#8fd17a', 1.1) + hl('M10 26C10.5 23.5 12 21.5 14 20.5'),
  feta: sh('M8 24H32V40H8Z', '#fbf7ee') + sh('M8 24L16 17H40L32 24Z', C.wht) + sh('M32 24L40 17V33L32 40Z', '#e8e2d2') + dot(14, 30, 1.2, '#ded3bd') + dot(24, 34, 1.2, '#ded3bd') + dot(19, 36, 1, '#ded3bd') + dot(27, 28, 1, '#ded3bd')
    + `<rect x="38" y="36" width="5" height="5" rx="1" fill="#fbf7ee" stroke-width="1.8"/><rect x="42" y="31" width="4" height="4" rx="1" fill="#fbf7ee" stroke-width="1.6"/>`,
  skuta: sh('M10 25C10 19 14 18 17 19C18 15 22 14 25 16C28 13 33 15 34 19C37 18 39 21 38 25Z', C.wht) + dot(17, 22, 1.3, '#ece4d4') + dot(24, 20, 1.3, '#ece4d4') + dot(30, 21, 1.3, '#ece4d4') + dot(21, 23.5, 1, '#ece4d4') + bowl('#f7a6c0', C.wht) + hl('M12 34C14 37 17 38.5 20 39'),
  cicerika: [[14, 33], [26, 34], [37, 31], [20, 23], [32, 21], [26, 12]].map(([x, y]) => ci(x, y, 6.3, '#e9c27a') + det(`M${x - 2.5} ${y - 3}C${x - 1} ${y - 4.5} ${x + 1} ${y - 4.5} ${x + 2} ${y - 3}`, '#c99a4a', 1.2)).join(''),
  kokosovo: ns('M24 3C27 7 28 9 28 11A4 4 0 0 1 20 11C20 9 21 7 24 3Z', C.wht) + det('M24 3C27 7 28 9 28 11A4 4 0 0 1 20 11C20 9 21 7 24 3Z', 'currentColor', 2) + sh('M5 23A19 19 0 0 0 43 23Z', '#8b5a2b')
    + el(24, 23, 19, 5.5, C.wht) + el(24, 23, 14, 3.5, '#f3efe6', ' stroke="none"') + det('M12 30L15 33M20 34L22 38M30 34L28 38M36 30L33 33', '#6b4220', 1.5),
  sojina: sh('M18 13H30V17C34 19 36 23 36 28V40C36 42 34 43 32 43H16C14 43 12 42 12 40V28C12 23 14 19 18 17Z', '#5a2e1a') + sh('M17 5H31V13H17Z', C.red, ' rx="2"') + det('M20 7V11M24 7V11M28 7V11', '#c93a2c', 1.4)
    + sh('M12 27H36V37H12Z', C.crm) + ns('M24 28.5C26 31 27 32.5 27 33.6A3 3 0 0 1 21 33.6C21 32.5 22 31 24 28.5Z', '#5a2e1a') + hl('M15 22C15.5 20.5 16.5 19 18 18'),
  kari: sh('M10 26C10 18 17 15 24 15S38 18 38 26Z', '#e9a321') + dot(18, 21, 1, '#c77d12') + dot(26, 19, 1, '#c77d12') + dot(31, 23, 1, '#c77d12') + dot(22, 24, .8, '#fbd06b') + sh('M7 26H41C41 35 33 41 24 41S7 35 7 26Z', C.wht) + det('M9.5 31H38.5', C.org, 2.2) + hl('M12 34C14 37 17 38.5 20 39'),
  persilj: det('M24 44C24 34 22 26 16 18M24 44C25 32 28 24 34 16M24 44C24 34 24 22 24 12', '#4f9e47', 2)
    + [[16, 16, -30], [34, 14, 30], [24, 9, 0], [12, 24, -60], [37, 23, 60]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${ci(x - 4, y, 4, C.grn)}${ci(x + 4, y, 4, C.grn)}${ci(x, y - 4, 4.5, '#4fae55')}</g>`).join(''),
  bazilika: sh('M24 44C14 42 6 32 8 18C18 18 26 28 24 44Z', '#4fae55') + sh('M24 44C34 42 42 32 40 18C30 18 22 28 24 44Z', '#5bb85d') + sh('M24 40C17 32 16 16 24 4C32 16 31 32 24 40Z', C.grn2)
    + det('M24 37V10M23 43C19 36 15 29 11 22M25 43C29 36 33 29 37 22', '#8fd17a', 1.3) + hl('M21 14C20.5 17 20.5 20 21 23'),
  ingver: sh('M6 30C5 24 10 20 15 22C16 17 22 15 25 19C28 14 35 14 37 19C42 19 44 24 41 28C43 33 38 38 33 35C30 40 23 40 21 36C16 40 8 37 6 30Z', '#e3b46b')
    + det('M14 26C15 29 15 32 14 34M24 23C25 27 25 31 24 35M33 22C34 26 34 29 33 32', '#c08a3e', 1.4) + ns('M35 16C36 14 39 13 41 15C40 17 37 18 35 16Z', '#f3d4a0') + hl('M10 27C11 25 12.5 24 14 23.5'),
  arasidovo: sh('M11 15H37V37C37 41 34 43 30 43H18C14 43 11 41 11 37Z', '#d08a45') + sh('M9 9H39V16H9Z', C.grn2, ' rx="2"') + sh('M11 23H37V35H11Z', C.crm)
    + sh('M20 27C20 24.5 23 24.5 24 26C25 24.5 28 24.5 28 27C28 29 26 29.5 24 31C22 29.5 20 29 20 27Z', '#e0a86a', ' stroke-width="1.4"') + hl('M14.5 19V21M14.5 37V39'),
  pomaranca: ci(24, 27, 16, C.org) + stem('M24 11V7', C.brn, 2) + sh('M25 9C29 4 35 4 37 6C34 10 29 11 25 9Z', C.grn, ' stroke-width="2"')
    + dot(17, 24, .9, C.org2) + dot(29, 22, .9, C.org2) + dot(22, 33, .9, C.org2) + dot(32, 31, .9, C.org2) + dot(26, 27, .9, C.org2) + hl('M12 22C13 19 15 17 18 15.5'),
  borovnice: [[15, 30, 8], [31, 31, 8], [23, 18, 8.5], [24, 37, 6.5]].map(([x, y, r]) => ci(x, y, r, '#4a5fb0') + ns(`M${x - 2.5} ${y - r + 2}L${x} ${y - r + 4}L${x + 2.5} ${y - r + 2}L${x + 1.5} ${y - r + 5}H${x - 1.5}Z`, '#2e3f86') + dot(x - r * .45, y - r * .1, 1.3, '#9fb1ec')).join('') + sh('M23 9.5C25 5 29 3 32 4C31 8 27 10 23 9.5Z', C.grn, ' stroke-width="1.8"'),
  cimet: [[12, -24], [22, -20]].map(([y, a]) => `<g transform="rotate(${a} 24 ${y + 6})">${sh(`M7 ${y}H41V${y + 9}H7Z`, '#a0522d', ' rx="2"')}${el(41, y + 4.5, 2.5, 4.5, '#c8784a', ' stroke-width="1.8"')}${det(`M40 ${y + 3}C42 ${y + 3} 42 ${y + 6} 40.5 ${y + 6}`, '#7a3a1d', 1)}${det(`M10 ${y + 3}H36`, '#c8784a', 1.2)}</g>`).join(''),
  /* --- seja 4 --- */
  kvinoja: sh('M9 25C9 17 16 13 24 13S39 17 39 25Z', '#f1e2b8') + [[14, 22, '#c9584a'], [18, 18, '#f6efe0'], [23, 16, '#c9a24a'], [28, 17, '#c9584a'], [33, 20, '#f6efe0'], [20, 22, '#c9a24a'], [26, 21, '#f6efe0'], [31, 23, '#c9584a'], [16, 24, '#f6efe0'], [36, 24, '#c9a24a'], [24, 19, '#c9584a']].map(([x, y, c]) => ci(x, y, 1.3, c, ' stroke-width=".8"')).join('') + bowl('#f3c88a', C.grn2) + hl('M12 34C14 37 17 38.5 20 39'),
  ajda: sh('M9 25C9 16 16 12 24 12S39 16 39 25Z', '#b98250') + [[15, 21], [19, 17], [24, 15], [29, 17], [33, 21], [21, 22], [27, 21], [17, 24], [31, 24], [24, 19]].map(([x, y]) => ns(`M${x} ${y - 1.8}L${x + 1.7} ${y + 1.2}H${x - 1.7}Z`, '#7a4a24')).join('') + bowl(C.blu2, C.red) + hl('M12 34C14 37 17 38.5 20 39'),
  puran: sh('M3 37H45L42 42H6Z', C.gry) + stem('M15 22L11 13', C.wht, 3.2) + ci(9.6, 11.4, 2.3, C.wht) + ci(12.4, 10.6, 2.3, C.wht) + stem('M33 22L37 13', C.wht, 3.2) + ci(38.4, 11.4, 2.3, C.wht) + ci(35.6, 10.6, 2.3, C.wht)
    + sh('M8 33C8 22 15 15 24 15S40 22 40 33C40 36 36 37 24 37S8 36 8 33Z', '#d98a3c') + det('M16 22C19 20 22 19 25 19', '#f2b46a', 2) + det('M24 21C23 26 24 31 26 35', '#b8662a', 1.4) + hl('M13 25C14 22 16 20 18.5 19'),
  origano: stem('M9 43C17 33 27 20 39 5', '#6b8e3a', 2) + [[14, 36, 1], [19, 30, -1], [23, 25, 1], [28, 19, -1], [32, 14, 1], [36, 9, -1]].map(([x, y, s]) => el(x + s * 4, y + s * 1.5, 3.6, 2.2, s > 0 ? '#8aa83a' : '#7f9a3a', ` stroke-width="1.6" transform="rotate(${s > 0 ? 30 : -60} ${x + s * 4} ${y + s * 1.5})"`) + el(x - s * 3.5, y - s * 1.2, 3.2, 2, '#9cb84a', ` stroke-width="1.6" transform="rotate(${s > 0 ? -60 : 30} ${x - s * 3.5} ${y - s * 1.2})"`)).join(''),
  meta: stem('M24 44V30', '#3e9b4f', 2.4) + sh('M24 32C14 34 6 26 7 14C17 13 25 21 24 32Z', '#5fcf8a') + sh('M24 32C34 34 42 26 41 14C31 13 23 21 24 32Z', '#4fbf7a') + sh('M24 22C18 16 19 8 24 3C29 8 30 16 24 22Z', '#6fdc94')
    + det('M23 31C19 26 15 22 10 17M25 31C29 26 33 22 38 17M24 20V7', '#2f8a4e', 1.3) + det('M8 18L6.5 19.5M10 23L8 24M40 18L41.5 19.5M38 23L40 24', '#2f8a4e', 1.2),
  rozmarin: stem('M8 42C18 32 28 20 40 6', '#7a5a3a', 1.8) + Array.from({ length: 9 }, (_, k) => { const x = 11 + k * 3.3, y = 38.5 - k * 3.8; return det(`M${x} ${y}L${x - 3} ${y - 5.5}`, '#4e8a5a', 2.6) + det(`M${x} ${y}L${x + 5.5} ${y - 2}`, '#5f9e6a', 2.6); }).join('') + dot(40, 6, 1.6, '#4e8a5a'),
  kumina: sh('M4 38H44L40 43H8Z', '#e8dcc0') + sh('M8 38C10 28 17 22 24 22S38 28 40 38Z', '#b07a3c')
    + [[14, 34, 30], [19, 30, -20], [24, 27, 10], [29, 30, 40], [34, 34, -30], [22, 34, 60], [28, 35, -10], [18, 36, 15], [31, 26, -50]].map(([x, y, a]) => el(x, y, 2, .9, '#7d5124', ` stroke="none" transform="rotate(${a} ${x} ${y})"`)).join('') + hl('M13 32C14 29 16 27 18 25.5'),
  mletapaprika: stem('M27 26L44 9', '#c98d4e', 3.2) + sh('M5 32C5 24 11 19 19 19S33 24 33 32C33 37 27 40 19 40S5 37 5 32Z', '#e3b46b') + sh('M8 30C9 23 13 21 19 21S29 23 30 30C28 33 24 34 19 34S10 33 8 30Z', '#d93a2a')
    + dot(13, 27, .9, '#ff7a5a') + dot(19, 25, .9, '#ff7a5a') + dot(24, 28, .9, '#ff7a5a') + dot(17, 30, .8, '#a82a1e') + det('M12 37C16 38.5 22 38.5 26 37', '#c98d4e', 1.4),
  mango: sh('M10 28C8 18 16 9 27 9C37 9 43 17 41 27C39 37 30 43 21 42C14 41 11 35 10 28Z', '#fbb03b') + ns('M27 10C37 10 42 17 40.5 26C39 33 33 38 27 40C34 33 36 22 27 10Z', '#f8963a') + ns('M12 30C11 22 15 15 21 12C16 18 14 26 17 36C14 35 12.5 33 12 30Z', '#ef5a45', ' opacity=".55"')
    + sh('M27 9C29 4 34 2 38 3C37 7 32 10 27 9Z', C.grn, ' stroke-width="2"') + stem('M26 10L24.5 6', C.brn, 1.8) + hl('M14 22C15 18 17.5 15 20.5 13'),
  bulgur: sh('M9 25C9 16 16 12 24 12S39 16 39 25Z', '#d9a85a') + [[14, 22, 20], [18, 17, -30], [23, 15, 10], [29, 16, 45], [33, 21, -15], [20, 21, 60], [26, 20, -40], [31, 24, 25], [16, 24, -10], [24, 23, 35]].map(([x, y, a]) => `<rect x="${x - 1.4}" y="${y - .8}" width="2.8" height="1.6" fill="#a8742e" stroke="none" transform="rotate(${a} ${x} ${y})"/>`).join('') + bowl(C.grn, C.wht) + hl('M12 34C14 37 17 38.5 20 39'),
  tofu: sh('M3 34H45L42 41H6Z', C.blu2) + sh('M9 20H31V36H9Z', '#fbf6e6') + sh('M9 20L17 13H39L31 20Z', '#fffdf4') + sh('M31 20L39 13V29L31 36Z', '#e9dfc2') + det('M20 20L28 13M9 28H31M31 28L39 21', '#e2d6b4', 1.2) + hl('M12 24V31'),
  oslic: sh('M4 24C10 14 26 11 36 18L44 11V37L36 30C26 37 10 34 4 24Z', '#a9c3d6') + ns('M7 26C14 31 26 32 35 28C26 34 12 33 7 26Z', '#e6eef5') + sh('M18 15C21 11 26 10 29 12L26 16Z', '#8aa9c0', ' stroke-width="1.8"')
    + ci(12, 22, 2.2, C.wht, ' stroke-width="1.4"') + dot(12.4, 22, 1, 'currentColor') + det('M17 19C18 22 18 25 17 28', '#7f9fb6', 1.4) + det('M22 21L30 21M23 25L31 25', '#c2d6e4', 1.3),
  parmezan: sh('M5 34L40 16L43 34Z', '#f6dc8a') + sh('M5 34H43V40H5Z', '#d9a63a') + sh('M40 16L43 34V40', 'none') + [[18, 31], [26, 28], [33, 25], [30, 32], [38, 30], [22, 33]].map(([x, y]) => dot(x, y, .9, '#d9b25a')).join('') + det('M9 37H40', '#b8862a', 1.2) + hl('M13 31L30 22'),
  kislasmetana: sh('M11 20L14 41H34L37 20Z', C.wht) + sh('M9 15H39V20H9Z', C.grn, ' rx="2"') + sh('M14 15C14 9 20 6 24 3C26 6 34 8 34 15Z', '#fffdf8') + det('M18 13C21 11 25 12 27 9M20 9C22 7 24 7 25 5', '#e9e1cf', 1.3)
    + ns('M12.6 27H35.4L34.6 34H13.4Z', C.grn) + ns('M17 30.5H31', C.wht) + det('M18 30.5H30', C.wht, 1.8) + hl('M16 23L17.5 37'),
  koriander: det('M24 44C24 34 21 26 14 19M24 44C25 33 28 25 35 18M24 44V14', '#4f9e47', 1.8)
    + [[13, 17], [36, 16], [24, 10], [16, 30], [33, 29]].map(([x, y]) => sh(`M${x} ${y + 4}C${x - 6} ${y + 3} ${x - 7} ${y - 3} ${x - 3} ${y - 4}C${x - 2} ${y - 7} ${x + 2} ${y - 7} ${x + 3} ${y - 4}C${x + 7} ${y - 3} ${x + 6} ${y + 3} ${x} ${y + 4}Z`, '#6cc15a', ' stroke-width="1.8"') + det(`M${x} ${y + 3}V${y - 3}M${x} ${y}L${x - 3} ${y - 2}M${x} ${y}L${x + 3} ${y - 2}`, '#3e9b4f', 1)).join(''),
  limeta: ci(19, 25, 14, '#5bb85d') + dot(13, 21, .9, '#3e9b4f') + dot(22, 16, .9, '#3e9b4f') + dot(15, 31, .9, '#3e9b4f') + hl('M9 21C10 17 12.5 14.5 15.5 13')
    + ci(32, 31, 11, '#5bb85d') + ci(32, 31, 8.4, '#d6f0a0', ' stroke="none"') + Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return det(`M32 31L${(32 + 7.6 * Math.cos(a)).toFixed(1)} ${(31 + 7.6 * Math.sin(a)).toFixed(1)}`, '#a8d86a', 1.2); }).join('') + dot(32, 31, 1.4, '#f4fbe0'),
  sladkor: [[7, 26], [23, 26], [15, 13]].map(([x, y]) => sh(`M${x} ${y + 4}H${x + 13}V${y + 15}H${x}Z`, C.wht) + sh(`M${x} ${y + 4}L${x + 4} ${y}H${x + 17}L${x + 13} ${y + 4}Z`, '#fffdf8') + sh(`M${x + 13} ${y + 4}L${x + 17} ${y}V${y + 11}L${x + 13} ${y + 15}Z`, '#e8eef5') + dot(x + 4, y + 8, .7, '#dfe6ee') + dot(x + 8, y + 11, .7, '#dfe6ee')).join('') + det('M40 8V14M37 11H43', C.yel2, 1.6),
  kakav: sh('M9 26C9 17 16 13 24 13S39 17 39 26Z', '#6b3a20') + dot(18, 20, 1, '#8a5232') + dot(25, 17, 1, '#8a5232') + dot(30, 22, 1, '#8a5232') + dot(21, 24, .8, '#4e2a16') + bowl(C.crm, C.choc) + el(39, 10, 4, 6.5, '#a0522d', ' transform="rotate(35 39 10)"') + det('M36 7C38 9 40 11 42 13', '#7a3a1d', 1.2),
  kis: sh('M20 4H28V9H20Z', '#c98d4e', ' rx="1"') + sh('M20 9H28V14C28 16 34 18 34 24V40C34 42 32 43 30 43H18C16 43 14 42 14 40V24C14 18 20 16 20 14Z', '#eef6f8') + ns('M15.3 27H32.7V40C32.7 41.2 31.5 41.8 30 41.8H18C16.5 41.8 15.3 41.2 15.3 40Z', '#f3d98a')
    + sh('M17 29H31V37H17Z', C.wht, ' stroke-width="1.6"') + ci(24, 33, 2.2, C.red, ' stroke-width="1.2"') + hl('M18 19V24'),
};

/* ---------- jedi (tip 0 hitro, 1 klasika, 2 sveže) ---------- */
const D = [
  sh('M33 21.5L45 15.5L47 19.5L35.5 26.5Z', '#2b2f3a') + ci(20, 26, 16, C.drk) + ci(20, 26, 12.5, '#56657a', ' stroke-width="1.6"')
    + ns('M12 22C14 16 22 15 26 18C31 20 30 27 27 30C24 34 16 34 13 31C10 28 11 25 12 22Z', C.wht) + det('M12 22C14 16 22 15 26 18C31 20 30 27 27 30C24 34 16 34 13 31C10 28 11 25 12 22Z', 'currentColor', 1.4)
    + ci(20, 25, 4.6, C.yel2, ' stroke-width="1.6"') + dot(18.6, 23.6, 1.3, '#fff3c4'),
  sh('M4.5 23H9M39 23H43.5', 'none', ' stroke-width="5"') + sh('M8 20H40V36C40 40 37 42 33 42H15C11 42 8 40 8 36Z', '#e2573f') + det('M8 28H40', '#c93a2c', 2)
    + sh('M6 20C6 14 14 11 24 11S42 14 42 20Z', '#f07a5a') + sh('M20 11V8C20 6 28 6 28 8V11', C.drk) + hl('M11 17C13 15 16 14 19 13.5') + hl('M12 32V36'),
  sh('M9 25C10 18 13 15 17 16C18 12 22 10 26 12C29 10 34 11 35 15C38 15 40 19 39 25Z', C.grn) + sh('M14 25C13 20 16 17 19 18C20 21 19 23 18 25Z', C.lgr, ' stroke-width="1.8"')
    + ci(30, 20, 4.2, C.red, ' stroke-width="1.8"') + dot(30, 20, 1.6, '#ff9a8a') + ci(22, 19.5, 3.6, '#d9f2c0', ' stroke-width="1.6"') + sh('M33 24C34 21 37 21 38 23Z', C.yel, ' stroke-width="1.6"')
    + bowl('#7cc6e8', C.wht) + hl('M12 34C14 37 17 38.5 20 39'),
];

/* ---------- UI ikone (črtne, barva = currentColor, okvir 24×24) ---------- */
const U = {
  basket: '<path d="M4 10h16l-1.6 8.4A2 2 0 0 1 16.4 20H7.6a2 2 0 0 1-2-1.6Z"/><path d="M8 10l3-6M16 10l-3-6M9.5 14v2.5M14.5 14v2.5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.4 1.1 2.2h5c0-.8.3-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.4"/>',
};
const DICE = '<rect x="7" y="7" width="34" height="34" rx="9" fill="#fffdf8" transform="rotate(-10 24 24)"/>' + [[17, 17], [31, 15], [24, 24], [17, 33], [31, 31]].map(([x, y]) => dot(x, y, 2.9, '#e2573f')).join('');

const g = c => `<g stroke="currentColor" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">${c}</g>`;
const sym = (id, c, vb = '0 0 48 48') => `<symbol id="${id}" viewBox="${vb}">${c}</symbol>`;
const R = path.join(__dirname, '..');
const ids = Object.keys(JSON.parse(fs.readFileSync(path.join(R, 'data/ingredients.json'), 'utf8')).ingredients);
const missing = ids.filter(i => !I[i]);
if (missing.length) console.log('⚠ brez ilustracije (prikaže se emoji):', missing.join(', '));
/* elegantni videz (»Eleganten«): ista oblika, tanka črta (×0,6), brez odsevov in sence; barve ostanejo, a utišane (mešanica s toplo sivo) */
const hex = h => { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, x => x + x); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mute = (h, k = .28, t = '#ece6dc') => { const a = hex(h), b = hex(t); return '#' + a.map((v, i) => Math.round(v * (1 - k) + b[i] * k).toString(16).padStart(2, '0')).join(''); };
const desat = h => { const [r, g, b] = hex(h), l = .3 * r + .59 * g + .11 * b, k = .22; return '#' + [r, g, b].map(v => Math.round(v * (1 - k) + l * k).toString(16).padStart(2, '0')).join(''); };
const line = c => c.replace(/<path[^>]*stroke-opacity="\.8"[^>]*\/>/g, '')
  .replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (m, h) => `fill="${mute(desat(h))}"`)
  .replace(/stroke="(#[0-9a-fA-F]{3,6})"/g, (m, h) => `stroke="${mute(desat(h), .2)}"`)
  .replace(/stroke-width="(\d*\.?\d+)"/g, (m, w) => `stroke-width="${Math.round(w * 60) / 100}"`); // vse črte ×0,6 (stebla ohranijo obris)
const gl = c => `<g stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${line(c)}</g>`;
const out = `<svg xmlns="http://www.w3.org/2000/svg"><!-- ChefDice — ilustracije (generirano: node tools/build-icons.js); i-/d- = igriv videz, l-/ld- = eleganten videz -->\n`
  + Object.entries(I).map(([k, v]) => sym('i-' + k, shadow + g(v))).join('\n') + '\n'
  + D.map((v, k) => sym('d-' + k, shadow + g(v))).join('\n') + '\n'
  + Object.entries(I).map(([k, v]) => sym('l-' + k, gl(v))).join('\n') + '\n'
  + D.map((v, k) => sym('ld-' + k, gl(v))).join('\n') + '\n'
  + sym('u-dice', g(DICE)) + '\n'
  + Object.entries(U).map(([k, v]) => sym('u-' + k, `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${v}</g>`, '0 0 24 24')).join('\n')
  + '\n</svg>\n';
fs.writeFileSync(path.join(R, 'icons.svg'), out);
console.log(`icons.svg: ${Object.keys(I).length} sestavin × 2 videza, ${D.length} jedi × 2, ${Object.keys(U).length + 1} UI · ${(out.length / 1024).toFixed(1)} KB`);
