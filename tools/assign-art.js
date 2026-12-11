// Uporaba: node tools/assign-art.js  → vsakemu receptu v data/recipes.json doda polje "art" (tip ilustracije jedi), če ga še nima.
// Pravila po angleškem naslovu in sestavinah; ročni popravek: spremeni "art" v data/recipes.json (ne prepiše obstoječih).
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const recs = JSON.parse(fs.readFileSync(path.join(R, 'data/recipes.json'), 'utf8')), en = JSON.parse(fs.readFileSync(path.join(R, 'i18n/recipes.en.json'), 'utf8'));
const RULES = [
  ['glass', /shake|lassi|smoothie|ayran|hot chocolate/],
  ['soup', /soup|gazpacho|broth/],
  ['jar', /mousse|pudding|granita|overnight|cream with|yogurt with|esquites/],
  ['stack', /pancake|french toast/],
  ['skewer', /skewer|ćevap|cevap|kebab/],
  ['balls', /meatball|falafel|balls|onigiri|cakes|patties|polpett/],
  ['wrap', /tortilla|wrap|quesadilla|taco/],
  ['dip', /hummus|dip|ganoush|guacamole|pico de gallo|tzatziki|spread|paneer/],
  ['toast', /toast|bruschetta|bread|sandwich|burger|egg in a hole/],
  ['pan', /omelette|shakshuka|eggs|tamagoyaki|scrambled|çılbır|frittata/],
  ['pasta', /pasta|noodle|spaghetti|cacio|carbonara|bolognese|minestrone/],
  ['salad', /salad|coleslaw|carpaccio|caprese|pickled/],
  ['tray', /roast|baked|wedges|smashed|gratin|stuffed|grilled|cauliflower cheese|apples/],
  ['bowl', /curry|dal|chili|stew|goulash|risotto|pilaf|rice|couscous|bulgur|buckwheat|porridge|oat|polenta|mash|beans|picadillo|aloo|palak|tofu|sauce|veracruz|cabbage|lentil|quinoa|sauce|creamed|kale|peas/],
];
let n = 0; const cnt = {};
recs.forEach(r => {
  if (!r.art) {
    const t = en[r.id][0].toLowerCase(), ing = r.ing.map(x => x[0]);
    let a = (RULES.find(([, re]) => re.test(t)) || [])[0];
    if (!a && (ing.includes('testenine') || ing.includes('rezanci'))) a = 'pasta';
    if (!a) a = r.type === 2 ? 'salad' : 'plate';
    r.art = a; n++;
  }
  cnt[r.art] = (cnt[r.art] || 0) + 1;
});
fs.writeFileSync(path.join(R, 'data/recipes.json'), '[\n' + recs.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(`art: dodano ${n} · ` + Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(' · '));
