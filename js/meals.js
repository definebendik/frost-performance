// Måltidsplan. Næringsverdier per 100 g er fra Matvaretabellen (matvaretabellen.no), unntatt proteinpulver.
// id: [navn, protein, fett, karbohydrat, allergener og type, største mengde i gram]
export const FOODS = {
  kylling: ['Kyllingfilet, rå', 23, 2.1, 0, 'kjott', 350], kalkun: ['Kalkunfilet, rå', 25.3, 1.4, 0, 'kjott', 350], karbonade: ['Karbonadedeig, 4,5 % fett', 20.7, 4.5, 0, 'kjott', 350],
  laks: ['Laks, rå', 19.9, 15.9, 0, 'fisk', 300], torsk: ['Torsk, rå', 17.4, 1, 0, 'fisk', 400], tunfisk: ['Tunfisk i vann, avrent', 24.1, 1, 0, 'fisk', 250], reker: ['Reker, rå', 21, 2, 0, 'skalldyr', 300],
  egg: ['Egg', 13, 10.5, 0, 'egg', 240], skyr: ['Skyr med bringebær', 9, 0.2, 4, 'melk', 500], kvarg: ['Kesam, 1 % fett', 10, 1, 4.3, 'melk', 500], yoghurt: ['Gresk yoghurt, 2 % fett', 9.2, 2.1, 3.4, 'melk', 500], cottage: ['Cottage cheese', 13, 4.3, 1.5, 'melk', 350],
  tofu: ['Tofu', 13.4, 8.5, 0.6, 'soya', 400], linser: ['Røde linser, tørre', 22.5, 2.2, 31.9, '', 180], kikerter: ['Kikerter, hermetiske', 6.2, 2.3, 8.2, '', 250], pulver: ['Proteinpulver (vanlig innhold, se pakken)', 80, 6, 6, '', 70],
  havre: ['Havregryn', 14.1, 6.7, 57.2, 'gluten', 150], brod: ['Grovt brød', 9.4, 3.1, 40.6, 'gluten', 240], ris: ['Ris, tørr', 7.8, 0.7, 75.9, '', 180], pasta: ['Fullkornspasta, tørr', 12.6, 2.5, 68.3, 'gluten', 190], potet: ['Potet, rå', 1.9, 0.1, 17.1, '', 700], sotpotet: ['Søtpotet, rå', 1.6, 0.1, 16.8, '', 650], quinoa: ['Quinoa, tørr', 13.9, 6.7, 52.2, '', 170], banan: ['Banan', 1.1, 0.2, 19.7, '', 350],
  olje: ['Olivenolje', 0, 99, 0, '', 35], mandler: ['Mandler', 21.2, 52.1, 6.6, 'nott', 60], peanott: ['Peanøttsmør', 22.8, 51.8, 13.1, 'nott', 60], avokado: ['Avokado', 1.8, 19.6, 0.4, '', 200],
  brokkoli: ['Brokkoli', 2.9, 0, 2.2, '', 0], paprika: ['Paprika', 0.8, 0, 4.2, '', 0], gulrot: ['Gulrot', 0, 0, 5.3, '', 0], tomat: ['Tomat', 0.4, 0, 2.1, '', 0], blabar: ['Blåbær', 1, 0.9, 7.5, '', 0], bringebar: ['Bringebær', 1.1, 0, 3.3, '', 0], eple: ['Eple', 0, 0, 10.1, '', 0],
};
const R = (slot, id, name, p, c, f, fixed, how) => ({ slot, id, name, p, c, f, fixed: fixed.split(' ').map((x) => { const [a, b] = x.split(':'); return [a, +b]; }), how });
export const RECIPES = [
  R('frokost', 'havreskyr', 'Havregryn med skyr og bær', 'skyr', 'havre', 'mandler', 'blabar:100', 'Bløtlegg havregrynene i litt vann eller kok grøt. Topp med skyr, bær og nøtter.'),
  R('frokost', 'eggbrod', 'Egg og cottage cheese på grovt brød', 'cottage', 'brod', 'avokado', 'egg:120 tomat:100', 'Stek eller kok eggene. Server på brødet med avokado og tomat.'),
  R('frokost', 'eggpotet', 'Eggepanne med potet', 'egg', 'potet', 'olje', 'paprika:150', 'Stek potet i små terninger, ha i paprika og hell over sammenvispet egg.'),
  R('frokost', 'havreprotein', 'Proteingrøt med banan', 'pulver', 'havre', 'peanott', 'banan:100', 'Kok grøten med vann, og rør inn proteinpulveret når den er tatt av varmen.'),
  R('frokost', 'tofuscramble', 'Tofurøre med søtpotet', 'tofu', 'sotpotet', 'olje', 'paprika:100 tomat:100', 'Smuldre tofuen og stek den med krydder. Server med ovnsbakt søtpotet.'),
  R('lunsj', 'kyllingris', 'Kylling, ris og brokkoli', 'kylling', 'ris', 'olje', 'brokkoli:200', 'Stek kyllingen, kok risen og damp brokkolien.'),
  R('lunsj', 'tunfiskpasta', 'Pastasalat med tunfisk', 'tunfisk', 'pasta', 'olje', 'paprika:100 tomat:150', 'Bland kald pasta med tunfisk, grønnsaker og olje.'),
  R('lunsj', 'kalkunbrod', 'Kalkun på grovt brød', 'kalkun', 'brod', 'avokado', 'tomat:100 eple:150', 'Stek kalkunen på forhånd og skjær den i skiver.'),
  R('lunsj', 'linsesuppe', 'Linsesuppe med tofu', 'tofu', 'linser', 'olje', 'gulrot:150 tomat:200', 'Kok linser, gulrot og tomat til suppe. Ha i stekt tofu.'),
  R('lunsj', 'quinoabolle', 'Quinoabolle med kikerter og tofu', 'tofu', 'quinoa', 'olje', 'kikerter:120 brokkoli:150', 'Kok quinoaen, stek tofuen og bland alt.'),
  R('mellom', 'skyrbanan', 'Skyr med banan', 'skyr', 'banan', 'mandler', 'bringebar:75', 'Klart til å ta med.'),
  R('mellom', 'shake', 'Proteinshake med banan', 'pulver', 'banan', 'peanott', 'blabar:75', 'Bland med vann og isbiter i blender.'),
  R('mellom', 'cottageeple', 'Cottage cheese og eple', 'cottage', 'brod', 'mandler', 'eple:150', 'Klart til å ta med.'),
  R('middag', 'lakspotet', 'Laks med potet og brokkoli', 'laks', 'potet', 'olje', 'brokkoli:200', 'Bak laksen på 180 grader i 15 minutter.'),
  R('middag', 'karbonadepasta', 'Fullkornspasta med kjøttsaus', 'karbonade', 'pasta', 'olje', 'tomat:200 gulrot:100', 'Stek deigen, tilsett tomat og revet gulrot, og la det småkoke.'),
  R('middag', 'torskpotet', 'Torsk med potet og gulrot', 'torsk', 'potet', 'olje', 'gulrot:200', 'Trekk torsken i lettsaltet vann i 8 minutter.'),
  R('middag', 'kyllingwok', 'Kyllingwok med ris', 'kylling', 'ris', 'olje', 'paprika:150 brokkoli:150', 'Stek kyllingen først, og grønnsakene raskt på høy varme.'),
  R('middag', 'taco', 'Tacobolle med ris', 'karbonade', 'ris', 'avokado', 'paprika:100 tomat:150', 'Stek deigen med tacokrydder, og server i bolle.'),
  R('middag', 'rekepasta', 'Pasta med reker', 'reker', 'pasta', 'olje', 'tomat:200 brokkoli:100', 'Varm rekene forsiktig i olje og hvitløk til slutt.'),
  R('middag', 'linsegryte', 'Linsegryte med ris og tofu', 'tofu', 'ris', 'olje', 'linser:60 gulrot:150 tomat:150', 'Kok linsene i tomat og krydder. Ha i stekt tofu.'),
  R('middag', 'tofuwok', 'Tofuwok med ris', 'tofu', 'ris', 'olje', 'brokkoli:200 paprika:150', 'Press tofuen tørr, og stek den sprø før grønnsakene.'),
  R('kveld', 'kvargbar', 'Kesam med bær', 'kvarg', 'havre', 'mandler', 'bringebar:100', 'Rør sammen og topp med bær.'),
  R('kveld', 'yoghurtbar', 'Gresk yoghurt med bær', 'yoghurt', 'havre', 'peanott', 'blabar:100', 'Rør sammen og topp med bær.'),
  R('kveld', 'eggkveld', 'Egg og grovt brød', 'egg', 'brod', 'avokado', 'paprika:100', 'Kok eggene på forhånd.'),
  R('kveld', 'kveldsshake', 'Proteinshake og eple', 'pulver', 'banan', 'avokado', 'eple:100', 'Bland med vann i blender.'),
];
export const DIETS = { alt: 'Spiser alt', pescetar: 'Fisk, men ikke kjøtt', vegetar: 'Vegetar', vegan: 'Vegan' };
export const ALLERGIES = { melk: 'Melk', egg: 'Egg', gluten: 'Gluten', nott: 'Nøtter', fisk: 'Fisk', skalldyr: 'Skalldyr', soya: 'Soya' };
export const SLOTS = { frokost: 'Frokost', lunsj: 'Lunsj', mellom: 'Mellommåltid', middag: 'Middag', kveld: 'Kvelds' };
const SHARE = { 3: { frokost: 0.3, lunsj: 0.32, middag: 0.38 }, 4: { frokost: 0.25, lunsj: 0.28, mellom: 0.17, middag: 0.3 }, 5: { frokost: 0.22, lunsj: 0.25, mellom: 0.14, middag: 0.26, kveld: 0.13 } };
const DIET_BAN = { alt: [], pescetar: ['kjott'], vegetar: ['kjott', 'fisk', 'skalldyr'], vegan: ['kjott', 'fisk', 'skalldyr', 'egg', 'melk'] };

const banOf = (p) => new Set([...(DIET_BAN[p.diet] || []), ...(p.allergies || [])]);
const fits = (id, ban) => !FOODS[id][4] || !FOODS[id][4].split(' ').some((t) => ban.has(t));
/** Fettkilden byttes hvis den ikke kan brukes, de andre delene må passe. */
export function options(p, slot) {
  const ban = banOf(p);
  return RECIPES.filter((r) => r.slot === slot && [r.p, r.c, ...r.fixed.map((x) => x[0])].every((x) => fits(x, ban))).map((r) => (fits(r.f, ban) ? r : { ...r, f: 'avokado' }));
}
export const macros = (items) => items.reduce((a, [id, g]) => { const f = FOODS[id]; a.p += (f[1] * g) / 100; a.f += (f[2] * g) / 100; a.c += (f[3] * g) / 100; a.kcal = a.p * 4 + a.f * 9 + a.c * 4; return a; }, { p: 0, f: 0, c: 0, kcal: 0 });

/** Finner mengder som treffer målet for måltidet. */
export function portion(r, t) {
  // Store måltider får større øvre grenser
  const scale = Math.max(1, (t.p * 4 + t.f * 9 + t.c * 4) / 700), g = { [r.p]: 0, [r.c]: 0, [r.f]: 0 }, want = [[r.p, 'p', 1], [r.c, 'c', 3], [r.f, 'f', 2]];
  for (let i = 0; i < 40; i++) for (const [id, k, col] of want) {
    const rest = macros([...r.fixed, ...Object.entries(g).filter(([x]) => x !== id)])[k];
    g[id] = Math.min(FOODS[id][5] * scale, Math.max(0, ((t[k] - rest) / FOODS[id][col]) * 100));
  }
  const round = (id, v) => { const s = id === 'egg' ? 60 : v > 60 ? 10 : 5; return Math.round(v / s) * s; };
  return [...Object.entries(g).map(([id, v]) => [id, round(id, v)]).filter(([, v]) => v), ...r.fixed].reduce((a, [id, v]) => { const x = a.find((y) => y[0] === id); if (x) x[1] += v; else a.push([id, v]); return a; }, []);
}

function fill(p, n, meals, picks) {
  const share = SHARE[p.meals] || SHARE[4], left = { p: n.protein, f: n.fat, c: n.carb }, out = {};
  // Måltidene fylles fra minst til størst, og det som mangler tas igjen i de neste.
  const order = [...meals].sort((a, b) => share[a.slot] - share[b.slot]); let sum = order.reduce((a, m) => a + share[m.slot], 0);
  for (const m of order) {
    const recipe = m.all[picks[m.slot]], q = share[m.slot] / sum, items = portion(recipe, { p: left.p * q, f: left.f * q, c: left.c * q }), got = macros(items);
    out[m.slot] = { slot: m.slot, recipe, items, sum: got, count: m.all.length };
    for (const k of ['p', 'f', 'c']) left[k] = Math.max(0, left[k] - got[k]); sum -= share[m.slot];
  }
  const list = meals.map((m) => out[m.slot]), total = macros(list.flatMap((m) => m.items));
  return { meals: list, total, miss: Math.abs(total.kcal - n.kcal) / n.kcal + Math.max(0, 0.97 - total.p / n.protein) };
}
/** Én dag med mat. `swaps` er rettene brukeren har byttet til, og de blir aldri overstyrt. */
export function dayPlan(p, n, day, swaps = {}) {
  const meals = Object.keys(SHARE[p.meals] || SHARE[4]).map((slot) => ({ slot, all: options(p, slot) })).filter((m) => m.all.length);
  const picks = Object.fromEntries(meals.map((m) => [m.slot, (swaps[`${day}-${m.slot}`] ?? day) % m.all.length]));
  let best = fill(p, n, meals, picks);
  // Passer ikke rettene sammen, byttes én om gangen til dagen treffer målet.
  for (let round = 0; round < 3 && best.miss > 0.05; round++) {
    let better = null;
    for (const m of meals) if (swaps[`${day}-${m.slot}`] == null) for (let i = 0; i < m.all.length; i++) {
      const q = { ...picks, [m.slot]: i }, x = fill(p, n, meals, q); if (x.miss < (better?.x || best).miss - 0.005) better = { x, q };
    }
    if (!better) break; best = better.x; Object.assign(picks, better.q);
  }
  best.meals.forEach((m) => { m.pick = picks[m.slot]; });
  return best;
}
export function shopping(p, n, swaps) {
  const sum = {}; for (let d = 0; d < 7; d++) for (const m of dayPlan(p, n, d, swaps).meals) for (const [id, g] of m.items) sum[id] = (sum[id] || 0) + g;
  return Object.entries(sum).sort((a, b) => FOODS[a[0]][0].localeCompare(FOODS[b[0]][0], 'nb'));
}
