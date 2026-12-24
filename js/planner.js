// Lager en personlig faseplan og treningsprogram fra profilen. Ren logikk uten DOM.
import { LIBRARY, parse } from './library.js';
import { e1rm, workingWeight, uid, addDays, monday } from './logic.js';

export const GOALS = { fett: 'Ned i fett', recomp: 'Mindre fett og mer muskel', muskel: 'Mer muskel', styrke: 'Bli sterkere', helse: 'Bedre form og helse' };
export const EXPERIENCE = { ny: 'Ny, under 6 måneder', middels: 'Middels, 6 måneder til 3 år', erfaren: 'Erfaren, over 3 år' };
export const ACTIVITY = { 1.4: 'Stillesittende jobb, lite gange', 1.55: 'Noe bevegelse i hverdagen', 1.7: 'På beina store deler av dagen', 1.85: 'Fysisk tungt arbeid' };
export const EQUIPMENT = { gym: 'Treningssenter', db: 'Hantler og benk hjemme', bw: 'Bare kroppsvekt' };
export const HEALTH = {
  bryst: 'Brystsmerter, svimmelhet eller besvimelse ved anstrengelse', hjerte: 'Hjerte- eller karsykdom', trykk: 'Høyt blodtrykk som ikke er regulert', operasjon: 'Operert siste 3 måneder',
  insulin: 'Diabetes med insulin', nyre: 'Nyresykdom', gravid: 'Gravid eller ammende', spise: 'Spiseforstyrrelse, nå eller tidligere',
};
const HEART = ['bryst', 'hjerte', 'trykk'];
const NO_DIET = { insulin: 'insulinbruk', nyre: 'nyresykdom', gravid: 'graviditet eller amming', spise: 'spiseforstyrrelse' };

const RED = 'Oppsøk lege eller fysioterapeut hvis smerten er ny og kraftig, øker, varer over natten, eller du mister kraft eller følelse.';
export const INJURIES = {
  kne: { name: 'Kne', mild: 'sissy-squat hack-squat gaende-utfall utfall-bakover', hard: 'kneboy leg-extension bulgarsk-utfall step-up pendulum-squat smith-squat-boks beinpress goblet-squat belt-squat dyp-squat-hold', rehab: 'spanish-squat 3x30-45\nglute-bridge 3x12-15\ntibialis-raise 2x15-25', on: 'ben', cardio: ['sykkel', 'ellipse'], ev: ['kneframme', 'kneartrose'] },
  akilles: { name: 'Akilles', mild: 'gaende-utfall kettlebell-swing', hard: 'staende-tahev step-up farmers-carry', rehab: 'isometrisk-tahev 5x30-45\nsittende-tahev 3x12-15', on: 'alle', cardio: ['sykkel', 'romaskin'], ev: ['akilles'] },
  legg: { name: 'Legg', mild: 'gaende-utfall kettlebell-swing', hard: 'staende-tahev step-up farmers-carry eksentrisk-tahev', rehab: 'isometrisk-tahev 5x10-30\nsittende-tahev 3x12-15', on: 'ben', cardio: ['sykkel'], ev: [] },
  hofte: { name: 'Hofte eller lyske', mild: 'kneboy hack-squat gaende-utfall copenhagen-plank sissy-squat', hard: 'bulgarsk-utfall step-up utfall-bakover rumensk-markloft beinpress goblet-squat pendulum-squat', rehab: 'glute-bridge 3x12-15\ndead-bug 2x8-10 side', on: 'ben', cardio: ['ellipse', 'gange'], ev: [] },
  rygg: { name: 'Korsrygg', mild: 'markloft stangroing kneboy kettlebell-swing', hard: 'rumensk-markloft rumensk-hantelmark rygghev hack-squat enarms-hantelroing kabelroing goblet-squat farmers-carry', rehab: 'dead-bug 3x8-10 side\nsideplanke 2x20-30 side', on: 'alle', cardio: ['gange', 'ellipse'], ev: ['rygg'] },
  skulder: { name: 'Skulder', mild: 'dips militaerpress nedtrekk-bredt benkpress pull-up', hard: 'sittende-skulderpress skulderpress-maskin skra-hantelpress skra-benkpress hantelpress kabel-fly kabel-fly-lav-hoy pec-deck kabel-sidehev hantel-sidehev triceps-overhead chin-up push-up', rehab: 'utadrotasjon 3x12-15 side\nface-pull 3x15-20', on: 'over', cardio: ['sykkel', 'gange'], ev: ['skulder'] },
  albue: { name: 'Albue', mild: 'skullcrusher chin-up pull-up ez-bar-curl triceps-overhead', hard: 'preacher-curl kabelcurl hantelcurl triceps-pushdown triceps-tau dips', rehab: '', on: 'over', cardio: null, ev: [] },
  handledd: { name: 'Håndledd', mild: 'push-up ez-bar-curl benkpress ab-wheel', hard: 'skra-hantelpress hantelpress skra-benkpress kabelcurl hantelcurl planke militaerpress sittende-skulderpress', rehab: '', on: 'over', cardio: null, ev: [] },
  nakke: { name: 'Nakke', mild: 'militaerpress dips nedtrekk-bredt', hard: 'sittende-skulderpress skulderpress-maskin farmers-carry cable-crunch', rehab: 'face-pull 2x15-20', on: 'over', cardio: ['gange', 'sykkel'], ev: [] },
};
export const isHard = (i) => i.fresh || i.pain >= 4;

// ---------- Kontroll av profilen ----------
export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
export function validate(p) {
  const e = {};
  if (!(p.age >= 18 && p.age <= 90)) e.age = 'Alderen må være mellom 18 og 90. Planen er ikke laget for barn og ungdom.';
  if (!(p.height >= 140 && p.height <= 220)) e.height = 'Skriv høyden i cm, mellom 140 og 220.';
  if (!(p.weight >= 40 && p.weight <= 250)) e.weight = 'Skriv vekten i kg, mellom 40 og 250.';
  if (!p.sex) e.sex = 'Velg ett. Formelen for forbrenning trenger det.';
  if (!GOALS[p.goal]) e.goal = 'Velg et hovedmål.';
  if (p.goal === 'fett' && !e.height && !e.weight) {
    if (!(p.target > 0)) e.target = 'Skriv ønsket vekt.';
    else if (p.target >= p.weight) e.target = 'Ønsket vekt må være lavere enn vekten nå.';
    else if (bmi(p.target, p.height) < 20) e.target = `Det er for lavt for høyden din. Velg minst ${Math.ceil(20 * (p.height / 100) ** 2)} kg.`;
  }
  if (!((p.days || []).length >= 2 && p.days.length <= 6)) e.days = 'Velg 2 til 6 dager med styrke.';
  if ((p.health || []).length && !p.cleared) e.cleared = 'Avklar treningen med lege, og huk av når det er gjort.';
  return e;
}

// ---------- Faser ----------
export const KINDS = {
  rehab: { name: 'Ro og toleranse', weeks: 4, vol: 0.5, rir: '4', reps: [[10, 15], [10, 15], [12, 15]], cardio: 90, kcal: 'hold', goal: 'Finne øvelser du tåler, og holde resten av kroppen i gang.', why: ['smerte'] },
  grunn: { name: 'Grunnlag', weeks: 4, vol: 0.6, rir: '3', reps: [[8, 12], [10, 15], [12, 15]], cardio: 90, kcal: 'hold', goal: 'Lære øvelsene, finne riktige vekter og venne kroppen til belastningen.', why: ['volum', 'rir', 'samtidig'] },
  kutt: { name: 'Fettreduksjon', weeks: 8, vol: 0.85, rir: '1–3', reps: [[6, 10], [8, 12], [12, 15]], cardio: 160, kcal: 'kutt', deload: true, goal: 'Gå ned i fett og holde på muskler og styrke.', why: ['underskudd', 'tempo', 'proteinkutt', 'belastning', 'kondisjonfett'] },
  recomp: { name: 'Rekomposisjon', weeks: 8, vol: 1, rir: '1–2', reps: [[6, 10], [8, 12], [12, 15]], cardio: 150, kcal: 'recomp', deload: true, goal: 'Bygge muskler mens fettprosenten går rolig ned.', why: ['volum', 'rir', 'proteinkutt', 'underskudd', 'aktivitet'] },
  bygg: { name: 'Muskelbygging', weeks: 8, vol: 1, rir: '1–2', reps: [[6, 10], [8, 12], [12, 20]], cardio: 100, kcal: 'bygg', deload: true, goal: 'Mer muskelmasse med nok volum og litt ekstra mat.', why: ['volum', 'belastning', 'rir', 'overskudd', 'protein'] },
  styrke: { name: 'Styrke', weeks: 6, vol: 0.75, rir: '2', reps: [[3, 6], [6, 10], [10, 15]], cardio: 80, kcal: 'hold', deload: true, rest: 120, goal: 'Gjøre musklene sterkere med tyngre vekter og færre reps.', why: ['belastning', 'periodisering', 'volum', 'pauser'] },
  helse: { name: 'Kondisjon og helse', weeks: 8, vol: 0.7, rir: '2–3', reps: [[8, 12], [10, 15], [12, 15]], cardio: 180, kcal: 'recomp', deload: true, goal: 'Bedre kondisjon, med nok styrke til å vedlikeholde og bygge litt.', why: ['aktivitet', 'samtidig', 'volum'] },
  stabil: { name: 'Vedlikehold', weeks: 3, vol: 0.55, rir: '3', reps: [[6, 10], [8, 12], [12, 15]], cardio: 90, kcal: 'hold', goal: 'Hente inn overskudd og holde vekten stabil før neste løft.', why: ['deload', 'protein'] },
};
const CYCLE = { muskel: ['bygg', 'bygg', 'styrke'], recomp: ['recomp', 'recomp', 'styrke'], styrke: ['bygg', 'styrke', 'styrke'], helse: ['helse', 'helse', 'styrke'], fett: ['kutt', 'kutt', 'styrke'], etter: ['bygg', 'styrke', 'bygg'] };

export const latestWeight = (p, body = []) => body.filter((b) => b.kg > 0).sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.kg || p.weight;
export const dietBlocked = (p) => (p.health || []).filter((h) => NO_DIET[h]).map((h) => NO_DIET[h]);

/** Energi og makro for en fase. `adj` er justeringen etter faktisk vektutvikling. */
export function nutrition(p, kind, weight = p.weight, adj = 0) {
  const base = 10 * weight + 6.25 * p.height - 5 * p.age, ree = base + (p.sex === 'mann' ? 5 : -161), burn = ree * Number(p.activity || 1.4);
  const b = bmi(weight, p.height), mode = dietBlocked(p).length ? 'hold' : KINDS[kind].kcal;
  let delta = 0;
  if (mode === 'kutt') delta = -Math.min(500, (0.007 * weight * 7700) / 7);
  if (mode === 'recomp') delta = b >= 25 ? -250 : 0;
  if (mode === 'bygg') delta = b >= 27 ? 0 : Math.min(250, burn * 0.08);
  const floor = Math.max(ree, p.sex === 'mann' ? 1500 : 1200);
  const kcal = Math.round(Math.max(floor, burn + delta + adj) / 10) * 10;
  // Ved høy KMI regnes protein og fett av vekten ved KMI 27,5, ellers blir tallene urimelig høye.
  const ref = b > 30 ? 27.5 * (p.height / 100) ** 2 : weight, low = kcal - burn < -100;
  const protein = Math.round(ref * (low ? 2 : 1.6)), fat = Math.round(Math.max(0.8 * ref, (0.25 * kcal) / 9)), carb = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, fat, carb, ree: Math.round(ree), burn: Math.round(burn), delta: Math.round(kcal - burn), kgPerWeek: ((kcal - burn) * 7) / 7700 };
}

function nextKind(p, prev, weight, hard) {
  if (hard && prev.at(-1) !== 'rehab') return 'rehab';
  if (!prev.length) return 'grunn';
  if (prev.at(-1) === 'rehab' && !prev.includes('grunn')) return 'grunn';
  let streak = 0; for (let i = prev.length - 1; i >= 0 && !['stabil', 'grunn', 'rehab'].includes(prev[i]); i--) streak++;
  if (streak >= 3) return 'stabil';
  const reached = p.goal === 'fett' && weight <= p.target + 0.5;
  const kind = CYCLE[reached ? 'etter' : p.goal][streak];
  return kind === 'styrke' && (p.health || []).some((h) => HEART.includes(h)) ? 'helse' : kind;
}
/** Bygger fasene. `done` er faser som alt er startet og skal stå urørt. */
export function buildPhases(p, { count = p.phases || 0, done = [], weight = p.weight } = {}) {
  const hard = (p.injuries || []).some(isHard), out = done.map((x) => ({ ...x })); let kg = weight, reachedAt = 0;
  const max = count || (dietBlocked(p).length ? 7 : 10), auto = !count;
  while (out.length < max) {
    const kind = nextKind(p, out.map((x) => x.kind), kg, hard && out.length === done.length), k = KINDS[kind], n = nutrition(p, kind, kg);
    kg = Math.max(p.goal === 'fett' && kind === 'kutt' ? p.target : 0, kg + n.kgPerWeek * k.weeks);
    const same = out.filter((x) => x.kind === kind).length;
    out.push({ n: out.length + 1, kind, name: k.name + (same ? ' ' + (same + 1) : ''), weeks: k.weeks, endWeight: Math.round(kg * 10) / 10 });
    if (p.goal === 'fett' && !reachedAt && kg <= p.target + 0.5) reachedAt = out.length;
    if (auto && out.length >= 5 && (p.goal === 'fett' ? reachedAt && out.length > reachedAt : out.length >= 6)) break;
  }
  return out;
}
export const createPlan = (p, today) => ({ id: 'plan', created: today, current: 0, kcalAdj: 0, phases: buildPhases(p) });
/** Startdato per fase: faktisk når den er startet, ellers anslått fra fasen før. */
export function phaseDates(plan, today) {
  let next = monday(today); if (!plan.current && next < today) next = addDays(next, 7);
  return plan.phases.map((f) => { const from = f.from || next; next = addDays(from, f.weeks * 7); return { from, to: addDays(next, -1) }; });
}

// ---------- Program ----------
// Mønster: [muskelgruppe, rolle (0 = hovedløft, 1 = støtte, 2 = isolasjon), øvelser i prioritert rekkefølge]
const PAT = {
  incline: ['Bryst', 0, 'skra-hantelpress skra-brystpress skra-benkpress push-up'], press: ['Bryst', 1, 'brystpress-maskin hantelpress benkpress push-up'], fly: ['Bryst', 2, 'kabel-fly-lav-hoy pec-deck kabel-fly'],
  vpull: ['Rygg', 0, 'nedtrekk-noytralt nedtrekk-bredt chin-up pull-up'], row: ['Rygg', 0, 'bryststottet-roing kabelroing enarms-hantelroing trx-roing'], row2: ['Rygg', 1, 'kabelroing enarms-kabelroing bryststottet-roing enarms-hantelroing trx-roing'], pullover: ['Rygg', 2, 'straight-arm-pulldown'],
  vpress: ['Skuldre', 1, 'sittende-skulderpress skulderpress-maskin militaerpress'], lateral: ['Skuldre', 2, 'kabel-sidehev hantel-sidehev'], rear: ['Skuldre', 2, 'reverse-pec-deck rear-delt-fly face-pull'],
  squat: ['Lår', 0, 'belt-squat beinpress kneboy hack-squat goblet-squat box-squat'], ext: ['Lår', 2, 'leg-extension sissy-squat'], single: ['Lår', 1, 'bulgarsk-utfall step-up utfall-bakover goblet-squat'],
  hinge: ['Bakside', 0, 'rumensk-markloft rumensk-hantelmark rygghev'], curl: ['Bakside', 2, 'sittende-larcurl liggende-larcurl nordic-hamstring'], hip: ['Sete', 1, 'hip-thrust glute-bridge'],
  calf: ['Legger', 2, 'staende-tahev sittende-tahev tahev'], calf2: ['Legger', 2, 'sittende-tahev staende-tahev tahev'], bi: ['Biceps', 2, 'kabelcurl hantelcurl hammercurl preacher-curl'], bi2: ['Biceps', 2, 'preacher-curl hammercurl hantelcurl kabelcurl'],
  tri: ['Triceps', 2, 'triceps-pushdown triceps-overhead triceps-tau dips'], tri2: ['Triceps', 2, 'triceps-overhead triceps-pushdown triceps-tau'], core: ['Kjerne', 2, 'cable-crunch dead-bug hengende-kneloft planke'], core2: ['Kjerne', 2, 'pallof-press dead-bug ab-wheel planke'],
};
const SESSION = {
  fullA: ['Fullkropp A', 'green', 'squat incline row curl lateral tri core'], fullB: ['Fullkropp B', 'blue', 'hinge vpull press single rear bi calf'], fullC: ['Fullkropp C', 'purple', 'hip row2 vpress ext curl fly lateral core2'],
  upperA: ['Upper A', 'green', 'incline row vpull press lateral rear tri bi'], upperB: ['Upper B', 'purple', 'vpull press row2 vpress fly lateral bi2 tri2'],
  lowerA: ['Lower A', 'blue', 'squat hinge ext curl calf core'], lowerB: ['Lower B', 'orange', 'hip single curl ext calf2 core2'],
  push: ['Push', 'green', 'incline press vpress fly lateral tri core'], pull: ['Pull', 'purple', 'vpull row row2 pullover rear bi bi2'],
};
const SPLIT = { 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'], 5: ['push', 'lowerA', 'pull', 'lowerB', 'upperB'], 6: ['push', 'lowerA', 'pull', 'upperA', 'lowerB', 'upperB'] };
const HOME = new Set('skra-hantelpress hantelpress push-up enarms-hantelroing sittende-skulderpress hantel-sidehev rear-delt-fly goblet-squat box-squat bulgarsk-utfall step-up utfall-bakover rumensk-hantelmark glute-bridge tahev hantelcurl hammercurl triceps-overhead dead-bug planke sideplanke tibialis-raise isometrisk-tahev sittende-tahev ab-wheel'.split(' '));
const BODY = new Set('push-up trx-roing box-squat step-up utfall-bakover glute-bridge nordic-hamstring tahev dead-bug planke sideplanke tibialis-raise isometrisk-tahev'.split(' '));
const lib = new Map(LIBRARY.map((e) => [e.id, e]));
const words = (s) => (s ? s.split(' ') : []);
const allowed = (p) => (id) => p.equipment === 'db' ? HOME.has(id) || BODY.has(id) : p.equipment === 'bw' ? BODY.has(id) : true;

export function avoided(p) {
  const out = new Set(p.avoid || []);
  for (const i of p.injuries || []) { const r = INJURIES[i.area]; if (!r || (!i.fresh && !i.pain)) continue; words(r.mild).forEach((x) => out.add(x)); if (isHard(i)) words(r.hard).forEach((x) => out.add(x)); }
  return out;
}
/** Beste kjente 1RM per øvelse, fra profilen og loggen. */
export function knownMax(p, history = {}) {
  const m = {}; for (const l of p.lifts || []) if (l.kg > 0 && l.reps > 0) m[l.ex] = Math.max(m[l.ex] || 0, e1rm(l.kg, Math.min(l.reps, 15)));
  return { ...m, ...history };
}

export function buildProgram(p, phase, { history = {}, used = [] } = {}) {
  const k = KINDS[phase.kind], ban = avoided(p), ok = allowed(p), max1 = knownMax(p, history), fav = new Set([...used, ...(p.lifts || []).map((l) => l.ex)]);
  const days = [...p.days].sort((a, b) => a - b), types = SPLIT[days.length], active = (p.injuries || []).filter((i) => i.pain || i.fresh), heart = (p.health || []).some((h) => HEART.includes(h));
  const reps = k.reps.map((r) => [...r]); if (phase.kind === 'styrke' && p.age >= 60) reps[0] = [5, 8];
  const chosen = types.map((t) => {
    const taken = new Set(), pats = words(SESSION[t][2]); let n = 0;
    // Blir det for få øvelser igjen på grunn av skade eller utstyr, fylles økten med resten av kroppen
    return [...pats, ...words('core core2 row hip squat curl hinge calf').filter((x) => !pats.includes(x))].flatMap((pat, i) => {
      if (i >= pats.length && n >= 4) return [];
      const [group, role, list] = PAT[pat], c = words(list).filter((x) => ok(x) && !ban.has(x) && !taken.has(x)); if (!c.length) return [];
      const ex = c.find((x) => fav.has(x)) || c[0]; taken.add(ex); n++; return [{ ex, group, role }];
    }).sort((a, b) => a.role - b.role);
  });
  // Ukentlige sett per muskel, fordelt på gangene den trenes
  const base = { ny: 8, middels: 11, erfaren: 14 }[p.experience] || 10, times = {};
  chosen.flat().forEach((s) => { times[s.group] = (times[s.group] || 0) + 1; });
  const small = new Set(['Biceps', 'Triceps', 'Legger', 'Kjerne', 'Sete']), prio = new Set(p.priority || []);
  const cap = { 45: 14, 60: 19, 75: 24, 90: 28 }[p.minutes] || 19;
  const extra = types.map((t, ti) => active.flatMap((i) => {
    const r = INJURIES[i.area], leg = /lower|full/.test(t), up = !/lower/.test(t); if (!r.rehab || !(r.on === 'alle' || (r.on === 'ben' ? leg : up))) return [];
    return parse('r', r.rehab).filter((e) => ok(e.ex) && !(p.avoid || []).includes(e.ex)).map((e) => ({ ...e, note: `For ${r.name.toLowerCase()}. Høyst 3 av 10 i smerte` }));
  }).filter((e, i, a) => a.findIndex((x) => x.ex === e.ex) === i && !(e.ex === 'glute-bridge' && chosen[ti].some((s) => s.ex === 'hip-thrust'))).slice(0, 3));

  const sessions = types.map((t, ti) => {
    const have = new Set(extra[ti].map((e) => e.ex));
    const calves = active.some((i) => ['akilles', 'legg'].includes(i.area));
    let slots = chosen[ti].filter((s) => !have.has(s.ex) && !(calves && s.group === 'Legger')).map((s) => {
      const goal = base * k.vol * (small.has(s.group) ? 0.65 : 1) * (prio.has(s.group) ? 1.35 : 1);
      return { ...s, sets: Math.min(prio.has(s.group) ? 5 : 4, Math.max(phase.kind === 'styrke' && s.role === 0 ? 3 : 2, Math.round(goal / times[s.group]))) };
    });
    const min = (s) => (phase.kind === 'styrke' && s.role === 0 ? 3 : 2);
    const total = () => slots.reduce((a, s) => a + s.sets, 0) + Math.ceil(extra[ti].reduce((a, e) => a + e.sets, 0) / 2);
    const rank = (s) => (prio.has(s.group) ? -2 : 0) + s.role;
    while (total() > cap && slots.length > 3) {
      const big = slots.filter((s) => s.sets > min(s) && (!prio.has(s.group) || slots.length <= 5)).sort((a, b) => rank(b) - rank(a) || b.sets - a.sets)[0];
      if (big) big.sets--; else slots = slots.filter((s) => s !== [...slots].reverse().sort((a, b) => rank(b) - rank(a))[0]);
    }
    const strength = phase.kind === 'styrke', list = slots.map((s, i) => {
      const e = lib.get(s.ex), u = e.unit || 'reps', [min, max] = u !== 'reps' ? [30, 45] : strength && s.role === 0 && s.group === 'Rygg' ? [5, 8] : reps[s.role], first = strength ? 1 : 0;
      const start = u === 'reps' && max1[s.ex] ? workingWeight(max1[s.ex], (min + max) / 2, Number(k.rir.at(-1)), e.step) : 0;
      return { id: `${t}-${i + 1}`, ex: s.ex, ss: i > first && (i - first) % 2 === 1 && slots[i - 1].group !== s.group, sets: s.sets, min, max, unit: u, side: ['bulgarsk-utfall', 'step-up', 'utfall-bakover', 'pallof-press', 'dead-bug', 'enarms-hantelroing', 'enarms-kabelroing'].includes(s.ex), note: '', ...(start ? { start } : {}) };
    });
    const [name, color] = SESSION[t];
    return { id: t, name, color, rir: k.rir, gentle: active.length > 0 || phase.kind === 'rehab', info: '', exercises: [...list, ...extra[ti].map((e, i) => ({ ...e, id: `${t}-r${i + 1}` }))] };
  });

  // Kondisjon på ledige dager, minst én hviledag. Resten legges etter styrkeøkter.
  const free = [0, 1, 2, 3, 4, 5, 6].filter((d) => !days.includes(d)), slots = free.length > 1 ? free.slice(0, -1) : [];
  const modes = active.map((i) => INJURIES[i.area].cardio).filter(Boolean), how = (modes[0] || ['gange', 'sykkel', 'løping']).filter((m) => modes.every((x) => x.includes(m))), mode = (how.length ? how : ['sykkel']).join(', ').replace(/, ([^,]+)$/, ' eller $1');
  const each = slots.length ? Math.min(60, Math.max(25, Math.round(k.cardio / slots.length / 5) * 5)) : 0, left = Math.max(0, k.cardio - each * slots.length), after = Math.round(left / days.length / 5) * 5;
  const hard4 = ['helse', 'bygg', 'recomp', 'styrke'].includes(phase.kind) && slots.length > 1 && !heart && !active.length && p.experience !== 'ny';
  const week = [0, 1, 2, 3, 4, 5, 6].map((d) => days.includes(d) ? { type: 'session', id: types[days.indexOf(d)] }
    : slots.includes(d) ? { type: 'cardio', label: hard4 && slots.indexOf(d) === 1 ? `Intervaller 4 × 4 min (${mode})` : `Rolig, ${each} min (${mode})` } : { type: 'rest', label: 'Hvile' });
  for (const s of sessions) s.info = [`Oppvarming: 5–10 min lett, og 1–3 lettere sett før de tyngste øvelsene.`, `Stopp med ${k.rir} reps til gode.`, after >= 10 && `Etter økten: rolig kondisjon, ${after} min (${mode}).`, active.length && 'Smerte opp til 3 av 10 er greit hvis den er borte neste morgen. Ellers går du ned i vekt eller bytter øvelse.'].filter(Boolean).join('\n');
  const limits = active.map((i) => `${INJURIES[i.area].name}: smerte ${i.pain} av 10${i.fresh ? ', ny eller akutt' : ''}. ${i.note || ''}`.trim());
  return {
    id: `plan-${phase.n}-${uid()}`, planPhase: phase.n, name: `Fase ${phase.n}: ${phase.name}`, subtitle: k.goal, weeks: phase.weeks, deloadWeek: k.deload ? phase.weeks : null, ab: false, oddWeek: 'A', startDate: null, rest: k.rest || 90,
    schedule: { A: week, B: week.map((d) => ({ ...d })) }, sessions,
    notes: [
      { title: 'Mål for fasen', text: `${k.goal}\nReps til gode: ${k.rir}\nKondisjon: ca. ${k.cardio} min per uke` },
      { title: 'Slik går du videre', text: 'Øk reps først. Når alle sett er på toppen av området, øker du vekten.\nAppen foreslår neste vekt for deg.' },
      ...(limits.length ? [{ title: 'Skader det er tatt hensyn til', text: limits.join('\n') + '\n\n' + RED }] : []),
      ...(p.limits ? [{ title: 'Begrensninger du har skrevet', text: p.limits }] : []),
    ],
  };
}
export function phaseEvidence(p, phase) {
  const inj = (p.injuries || []).filter((i) => i.pain || i.fresh);
  return [...new Set([...KINDS[phase.kind].why, ...(p.age >= 60 && phase.kind === 'styrke' ? ['alder'] : []), ...(inj.length ? ['smerte'] : []), ...inj.flatMap((i) => INJURIES[i.area].ev)])];
}

/** Sammenligner vekten de siste ukene med planen, og foreslår en justering. */
export function weightCheck(p, plan, body, today) {
  const f = plan.phases[plan.current - 1]; if (!f?.from) return null;
  const since = [f.from, addDays(today, -28), plan.adjusted || ''].sort().at(-1), pts = body.filter((b) => b.kg > 0 && b.date >= since && b.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  if (pts.length < 3) return null;
  const x = pts.map((b) => (Date.parse(b.date) - Date.parse(pts[0].date)) / 6048e5); if (x.at(-1) < 1.99) return null;
  const mx = x.reduce((a, b) => a + b) / x.length, my = pts.reduce((a, b) => a + b.kg, 0) / x.length;
  const rate = x.reduce((a, v, i) => a + (v - mx) * (pts[i].kg - my), 0) / x.reduce((a, v) => a + (v - mx) ** 2, 0);
  const want = nutrition(p, f.kind, pts.at(-1).kg, plan.kcalAdj).kgPerWeek - (plan.kcalAdj * 7) / 7700, diff = want - rate;
  // Litt nedgang i en rolig fase er bare bra når målet er mindre fett
  const fine = ['fett', 'recomp'].includes(p.goal) && want > -0.1 && rate < 0 && rate > -0.007 * pts.at(-1).kg;
  const adjust = fine || Math.abs(diff) < Math.max(0.15, pts.at(-1).kg * 0.002) ? 0 : Math.sign(diff) * 150;
  return { rate, want, adjust };
}
