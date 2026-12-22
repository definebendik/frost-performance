import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../js/planner.js';
import * as M from '../js/meals.js';
import { LIBRARY } from '../js/library.js';
import { EVIDENCE } from '../js/evidence.js';

const ids = new Set(LIBRARY.map((e) => e.id));
const base = { age: 45, sex: 'mann', height: 185, weight: 105, target: 95, goal: 'fett', experience: 'erfaren', activity: 1.4, equipment: 'gym', days: [0, 2, 4], minutes: 60, meals: 4, diet: 'alt', allergies: [], injuries: [], health: [], lifts: [], avoid: [], priority: [] };
const today = '2026-12-22';

test('regneeksempel for forbrenning og grenser for underskudd', () => {
  const n = P.nutrition(base, 'kutt'); // 10*105 + 6.25*185 - 5*45 + 5 = 1986.25
  assert.equal(n.ree, 1986); assert.ok(n.delta >= -505 && n.delta < -480); assert.ok(n.kgPerWeek > -0.007 * 105);
  const small = P.nutrition({ ...base, sex: 'kvinne', weight: 58, height: 165 }, 'kutt'); assert.ok(small.kcal >= small.ree - 5 && small.kcal >= 1200);
});
test('alle profiler gir 5–10 faser og gyldige programmer uten forbudte øvelser', () => {
  let n = 0;
  for (const goal of Object.keys(P.GOALS)) for (const equipment of ['gym', 'db', 'bw']) for (const c of [2, 3, 4, 5, 6]) for (const inj of [[], ...Object.keys(P.INJURIES).flatMap((area) => [[{ area, pain: 2 }], [{ area, pain: 7, fresh: true }]])]) {
    const p = { ...base, goal, equipment, days: [0, 1, 2, 3, 4, 5].slice(0, c), injuries: inj }, phases = P.buildPhases(p), ban = P.avoided(p);
    assert.ok(phases.length >= 5 && phases.length <= 10);
    for (const f of phases.slice(0, 4)) {
      const q = P.buildProgram(p, f); n++;
      assert.equal(q.schedule.A.length, 7); assert.equal(q.sessions.length, c);
      for (const s of q.sessions) { assert.ok(s.exercises.length >= 2, `${goal} ${equipment} ${c} ${JSON.stringify(inj)} ${s.name}`); assert.ok(!s.exercises[0].ss); for (const e of s.exercises) { assert.ok(ids.has(e.ex), e.ex); assert.ok(e.min <= e.max && e.sets >= 1); if (!e.note) assert.ok(!ban.has(e.ex), e.ex); } }
      assert.ok(q.schedule.A.some((d) => d.type === 'rest') || c === 6);
      for (const id of P.phaseEvidence(p, f)) assert.ok(EVIDENCE[id], id);
    }
  }
  assert.ok(n > 1000);
});
test('rehab-øvelser er ikke selv på listen over det som skal unngås', () => {
  for (const area of Object.keys(P.INJURIES)) for (const pain of [2, 7]) {
    const p = { ...base, injuries: [{ area, pain }] }, ban = P.avoided(p);
    for (const s of P.buildProgram(p, P.buildPhases(p)[0]).sessions) for (const e of s.exercises) assert.ok(!ban.has(e.ex), area + ' ' + e.ex);
  }
});
test('faserekkefølge', () => {
  const k = (o) => P.buildPhases({ ...base, ...o }).map((f) => f.kind);
  assert.equal(k({})[0], 'grunn'); assert.equal(k({ injuries: [{ area: 'kne', pain: 6 }] })[0], 'rehab');
  assert.ok(!k({ phases: 10 }).join().includes('kutt,kutt,kutt'));
  assert.ok(!k({ health: ['hjerte'], goal: 'styrke', phases: 10 }).includes('styrke'));
  assert.equal(k({ phases: 8 }).length, 8);
  const f = P.buildPhases({ ...base, target: 100 }); assert.ok(f.at(-1).kind !== 'kutt'); assert.ok(Math.min(...f.map((x) => x.endWeight)) >= 99.9);
});
test('eldre får ikke 3 reps, og sett holder seg innenfor tiden', () => {
  const p = { ...base, age: 66, goal: 'styrke' }, f = P.buildPhases(p).find((x) => x.kind === 'styrke');
  for (const s of P.buildProgram(p, f).sessions) { assert.ok(s.exercises.every((e) => e.min >= 5)); assert.ok(s.exercises.reduce((a, e) => a + e.sets, 0) <= 19); }
});
test('startvekt fra oppgitt styrke', () => {
  const p = { ...base, lifts: [{ ex: 'belt-squat', kg: 100, reps: 8 }] }, e = P.buildProgram(p, P.buildPhases(p)[0]).sessions[0].exercises.find((x) => x.ex === 'belt-squat');
  assert.ok(e.start > 70 && e.start < 100); assert.equal(e.start % 5, 0);
});
test('profilen kontrolleres', () => {
  assert.deepEqual(P.validate(base), {}); assert.ok(P.validate({ ...base, age: 15 }).age); assert.ok(P.validate({ ...base, target: 60 }).target); assert.ok(P.validate({ ...base, health: ['hjerte'] }).cleared); assert.ok(P.validate({ ...base, days: [1] }).days);
});
test('vektsjekk justerer rolig', () => {
  const plan = { current: 1, kcalAdj: 0, phases: [{ n: 1, kind: 'kutt', weeks: 8, from: '2026-12-01' }] }, b = (r) => [0, 7, 14, 21].map((d) => ({ date: `2026-12-${String(d + 1).padStart(2, '0')}`, kg: 105 + (r * d) / 7 }));
  assert.equal(P.weightCheck(base, plan, b(0), today).adjust, -150); assert.equal(P.weightCheck(base, plan, b(-0.45), today).adjust, 0); assert.equal(P.weightCheck(base, plan, b(-1.2), today).adjust, 150); assert.equal(P.weightCheck(base, plan, b(0).slice(0, 2), today), null);
});
test('måltidsplanen treffer målene og respekterer kosthold', () => {
  let worst = 0, wp = 1;
  for (const diet of Object.keys(M.DIETS)) for (const meals of [3, 4, 5]) for (const o of [{}, { sex: 'kvinne', weight: 62, height: 168, target: 58 }, { activity: 1.85, goal: 'muskel', weight: 88 }]) for (const allergies of [[], ['gluten'], ['nott'], ['melk'], ['egg', 'fisk']]) for (const kind of ['kutt', 'bygg']) {
    const p = { ...base, ...o, diet, meals, allergies }, n = P.nutrition(p, kind);
    for (let d = 0; d < 7; d++) {
      const x = M.dayPlan(p, n, d), off = Math.abs(x.total.kcal - n.kcal) / n.kcal; worst = Math.max(worst, off); wp = Math.min(wp, x.total.p / n.protein);
      assert.equal(x.meals.length, meals, JSON.stringify([diet, meals, allergies]));
      for (const m of x.meals) for (const [id] of m.items) { const t = M.FOODS[id][4].split(' '); assert.ok(!allergies.some((a) => t.includes(a))); if (diet === 'vegan') assert.ok(!t.some((y) => ['kjott', 'fisk', 'skalldyr', 'egg', 'melk'].includes(y))); }
      if (off > 0.1 || x.total.p / n.protein < 0.9) console.log('AVVIK', diet, meals, allergies.join(), kind, d, n.kcal, Math.round(x.total.kcal), n.protein, Math.round(x.total.p), x.meals.map((m) => m.recipe.id).join());
    }
  }
  console.log('største avvik kcal', worst.toFixed(3), 'laveste protein', wp.toFixed(3));
  assert.ok(worst <= 0.1); assert.ok(wp >= 0.9);
});
