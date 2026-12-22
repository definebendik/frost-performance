import test from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../js/store.js';

const mem = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const snap = (docs, fromCache = false) => ({ metadata: { fromCache }, docs: Object.entries(docs).map(([id, d]) => ({ id, data: () => d })) });
function fakeDb() {
  const o = { docs: {}, fail: false, subs: {}, writes: 0 };
  o.collection = (c) => ({ onSnapshot: (f) => { o.subs[c] = f; } });
  o.doc = (path) => ({ set: async (d) => { o.writes++; if (o.fail) throw { code: 'unavailable' }; o.docs[path] = d; }, delete: async () => { if (o.fail) throw { code: 'unavailable' }; delete o.docs[path]; } });
  return o;
}
test('lokal lagring overlever omstart', () => {
  const storage = mem(); new Store({ storage }).put('body', { id: 'a', kg: 90 });
  assert.equal(new Store({ storage }).get('body', 'a').kg, 90);
});
test('endringer uten nett sendes senere og overskrives ikke av skyen', async () => {
  const storage = mem(), db = fakeDb(); db.fail = true;
  const s = new Store({ storage, retryMs: 20 }); s.connect(db);
  s.put('logs', { id: 'x', v: 2 }); await wait(450);
  assert.equal(s.pending, 1);
  db.subs.logs(snap({ x: { id: 'x', v: 1 }, y: { id: 'y', v: 1 } }));
  assert.equal(s.get('logs', 'x').v, 2); assert.equal(s.get('logs', 'y').v, 1);
  db.fail = false; await wait(80);
  assert.equal(s.pending, 0); assert.equal(db.docs['logs/x'].v, 2);
});
test('bufret, tom visning sletter ingenting og regnes ikke som svar', () => {
  const s = new Store({ storage: mem() }); s.put('logs', { id: 'x' }); s.connect(fakeDb());
  s.receive('logs', snap({}, true)); assert.ok(s.get('logs', 'x')); assert.equal(s.ready, false);
  s.receive('logs', snap({})); assert.equal(s.get('logs', 'x'), undefined);
});
test('raske endringer samles til én skriving', async () => {
  const db = fakeDb(), s = new Store({ storage: mem() }); s.connect(db); await wait(5);
  for (let i = 0; i < 10; i++) s.put('logs', { id: 'x', i });
  await wait(450); assert.equal(db.writes, 1); assert.equal(db.docs['logs/x'].i, 9);
});
