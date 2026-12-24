import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';
import { LIBRARY, GROUPS, UNITS, parse } from '../js/library.js';
import { fase9 } from './fase9.js';
import { TEMPLATES, ROUTINES } from '../js/templates.js';

const p = fase9();
const log = (id, date, ex, sets, extra = {}) => ({ id, type: 'strength', date, started: date + 'T10:00', finished: 'x', name: 'T', entries: [{ ex, min: 6, max: 10, target: sets.length, sets: sets.map(([kg, reps]) => ({ kg, reps, done: true })) }], ...extra });

test('programmet viser bare til øvelser og økter som finnes', () => {
  const ids = new Set(LIBRARY.map((e) => e.id));
  assert.equal(ids.size, LIBRARY.length);
  for (const e of LIBRARY) { assert.ok(GROUPS.includes(e.group)); assert.match(e.id, /^[a-z0-9-]+$/); }
  for (const s of p.sessions) for (const e of s.exercises) assert.ok(ids.has(e.ex), e.ex);
  for (const w of ['A', 'B']) { assert.equal(p.schedule[w].length, 7); for (const d of p.schedule[w]) if (d.type === 'session') assert.ok(p.sessions.some((s) => s.id === d.id)); }
});
test('supersettmerking følger onepageren', () => {
  const l = (id) => L.labels(p.sessions.find((s) => s.id === id).exercises).join(' ');
  assert.equal(l('upper'), 'A1 A2 B1 B2 C1 C2 D1 D2');
  assert.equal(l('lower'), 'A1 A2 B1 B2 C1 C2 D');
  assert.equal(l('upper-hypertrophy'), 'A1 A2 B1 B2 C1 C2 D E');
});
test('uke, A/B og deload', () => {
  const q = { ...p, startDate: L.startForWeek(4, '2026-12-23') };
  assert.equal(q.startDate, '2026-11-30');
  assert.equal(L.programWeek(q, '2026-12-23'), 4);
  assert.equal(L.programWeek(q, '2026-12-27'), 4);
  assert.equal(L.programWeek(q, '2026-12-28'), 5);
  assert.equal(L.weekType(q, 4), 'B');
  assert.equal(L.weekType({ ...q, oddWeek: 'B' }, 4), 'A');
  assert.equal(L.programWeek({ startDate: '2026-03-23' }, '2026-03-30'), 2); // sommertid
  assert.deepEqual([2, 3, 4].map(L.deloadSets), [1, 2, 3]);
});
test('tall med komma', () => {
  assert.equal(L.num('22,5'), 22.5); assert.equal(L.num(''), null); assert.equal(L.num('abc'), null); assert.equal(L.num('-3'), null); assert.equal(L.fmt(22.5), '22,5'); assert.equal(L.fmt(0), '0');
});
test('dobbel progresjon', () => {
  const r = { min: 6, max: 10, sets: 3 }, h = (...sets) => L.exerciseHistory([log('a', '2026-01-01', 'x', sets)], 'x');
  assert.equal(L.suggest([], r), null);
  let s = L.suggest(h([30, 10], [30, 10], [30, 10]), r, 2); assert.deepEqual([s.kind, s.kg, s.reps], ['up', 32, 6]);
  s = L.suggest(h([30, 10], [30, 9], [30, 8]), r, 2); assert.deepEqual([s.kind, s.kg, s.reps], ['reps', 30, 9]);
  s = L.suggest(h([30, 6], [30, 5], [30, 4]), r, 2); assert.deepEqual([s.kind, s.kg, s.reps], ['hold', 30, 6]);
  s = L.suggest(h([30, 10]).map((x) => ({ ...x, target: 3 })), r, 2); assert.notEqual(s.kind, 'up');
  s = L.suggest(h([0, 10], [0, 10], [0, 10]), r, 2); assert.equal(s.kind, 'harder');
});
test('deload og annet rep-område styrer ikke forslaget', () => {
  const logs = [log('a', '2026-01-01', 'x', [[30, 8]]), log('b', '2026-01-08', 'x', [[20, 10]], { deload: true })];
  assert.equal(L.suggest(L.exerciseHistory(logs, 'x'), { min: 6, max: 10, sets: 1 }).kg, 30);
  assert.equal(L.suggest(L.exerciseHistory(logs, 'x'), { min: 15, max: 20, sets: 1 }).kind, 'start');
});
test('rekorder sammenlignes bare bakover i tid', () => {
  const a = log('a', '2026-01-01', 'x', [[30, 8]]), b = log('b', '2026-01-08', 'x', [[32, 8]]);
  assert.deepEqual(L.records([a, b], a), []);
  assert.equal(L.records([a, b], b)[0].kind, 'vekt');
});
test('ny økt, hvile i supersett og avslutning', () => {
  const l = L.newLog(p, p.sessions[0], '2026-12-22', false);
  assert.equal(l.entries.length, 8);
  assert.equal(L.restAfter(l.entries, 0, 0), false);
  assert.equal(L.restAfter(l.entries, 1, 0), true);
  l.entries[1].sets[0] = { kg: 40, reps: 10, rir: 1, done: true };
  const f = L.finishLog(l);
  assert.equal(f.entries.length, 1); assert.equal(f.entries[0].ss, false); assert.equal(f.entries[0].sets.length, 1); assert.ok(f.finished);
  assert.equal(L.newLog(p, p.sessions[0], '2026-12-22', true).entries[0].sets.length, 2);
});
test('sikkerhetskopi valideres', () => {
  assert.throws(() => L.validateBackup({ foo: 1 }));
  assert.throws(() => L.validateBackup({ app: 'frost-performance', data: { programs: { x: {} } } }));
  assert.equal(L.validateBackup({ app: 'frost-performance', data: { programs: { 'fase-9': p } } }).length, 1);
});

test('alle maler og rutiner er gyldige', () => {
  const ids = new Set(LIBRARY.map((e) => e.id));
  assert.equal(new Set([...TEMPLATES, ...ROUTINES].map((t) => t.id)).size, TEMPLATES.length + ROUTINES.length);
  const check = (s) => { for (const e of s.exercises) { assert.ok(ids.has(e.ex), e.ex); assert.ok(e.min <= e.max && e.sets > 0); assert.ok(UNITS[e.unit || 'reps']); } };
  for (const t of TEMPLATES) {
    t.sessions.forEach(check);
    for (const w of ['A', 'B']) { assert.equal(t.schedule[w].length, 7, t.id); for (const d of t.schedule[w]) if (d.type === 'session') assert.ok(t.sessions.some((s) => s.id === d.id), t.id + d.id); }
    assert.doesNotThrow(() => L.validateBackup({ app: 'frost-performance', data: { programs: { [t.id]: t } } }));
  }
  ROUTINES.forEach(check);
});
test('kortform for øvelser', () => {
  assert.throws(() => parse('x', 'finnes-ikke 3x10'));
  const [a, b] = parse('x', 'planke 3x30-45\n+copenhagen-plank 2x20 side | rolig');
  assert.deepEqual([a.unit, a.max, a.ss], ['sec', 45, false]); assert.deepEqual([b.side, b.ss, b.note, b.max], [true, true, 'rolig', 20]);
});
test('tid og distanse gir ikke volum eller 1RM, og blandes ikke med reps', () => {
  const l = log('a', '2026-01-01', 'x', [[20, 40], [20, 45]]); l.entries[0].unit = 'm'; l.entries[0].min = 30; l.entries[0].max = 45;
  assert.equal(L.logVolume(l), 0);
  const h = L.exerciseHistory([l], 'x'); assert.equal(L.stats(h[0]).e1rm, 0);
  assert.equal(L.suggest(h, { min: 30, max: 45, sets: 2 }), null);
  const s = L.suggest(h, { min: 30, max: 45, sets: 2, unit: 'm' }, 2, 5); assert.deepEqual([s.kind, s.reps], ['reps', 45]);
});
test('deload foreslår rundt 75 % av siste vanlige vekt', () => {
  const h = L.exerciseHistory([log('a', '2026-01-01', 'x', [[60, 8]])], 'x');
  const s = L.suggest(h, { min: 8, max: 10, sets: 1, deload: true }, 2.5); assert.deepEqual([s.kind, s.kg], ['deload', 45]);
  const d = TEMPLATES.find((t) => t.id === 'deload').sessions[0]; const l = L.newLog(null, d, '2026-01-01', false);
  assert.equal(l.deload, true); assert.equal(l.entries[0].sets.length, 3);
});
test('programmer uten A/B har lik uke, og rutiner teller ikke i ukesvolum', () => {
  assert.equal(L.weekType({ ab: false, oddWeek: 'A' }, 2), 'A');
  assert.deepEqual(L.setsPerGroup([log('a', '2026-01-01', 'x', [[1, 8]], { routine: true })], '2026-01-01', '2026-01-07', () => 'g'), []);
});

test('de ferdige programmene har egne navn og ulikt innhold', () => {
  assert.equal(new Set(TEMPLATES.map((t) => t.name)).size, TEMPLATES.length);
  for (const t of TEMPLATES) {
    assert.ok(!/^fase/i.test(t.name), t.name);
    const used = new Set(t.schedule.A.filter((d) => d.type === 'session').map((d) => d.id));
    if (t.id !== 'leggskade') assert.deepEqual([...used].sort(), t.sessions.map((s) => s.id).sort(), t.name);
  }
  const main = TEMPLATES.filter((t) => t.kind !== 'Rehab' && t.id !== 'deload'), ex = (t) => new Set(t.sessions.flatMap((s) => s.exercises.map((e) => e.ex)));
  for (const a of main) for (const b of main) if (a.id < b.id) {
    const x = ex(a), y = ex(b), both = [...x].filter((i) => y.has(i)).length, share = both / (x.size + y.size - both);
    assert.ok(share < 0.5, `${a.name} og ${b.name} er for like (${share.toFixed(2)})`);
  }
});
