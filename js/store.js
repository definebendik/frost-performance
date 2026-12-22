import { COLLECTIONS, clone } from './logic.js';

/**
 * Lokal-først lagring.
 * - Alt skrives til localStorage med en gang, så en økt overlever dårlig dekning og omstart.
 * - Når appen kjører som Artifact, legges endringen også i en kø som sendes til `db`.
 * - Et ventende dokument i køen vinner alltid over det som kommer fra skyen.
 */
export class Store {
  constructor({ storage, key = 'frost', retryMs = 5000 } = {}) {
    this.storage = storage; this.key = key; this.retryMs = retryMs;
    this.data = Object.fromEntries(COLLECTIONS.map((c) => [c, {}]));
    this.queue = {}; this.listeners = new Set(); this.db = null;
    this.mode = 'local'; this.synced = new Set(); this.error = null; this.localError = false; this.flushing = false;
    try {
      const saved = JSON.parse(storage?.getItem(key) || 'null');
      if (saved) { for (const c of COLLECTIONS) this.data[c] = saved.data?.[c] || {}; this.queue = saved.queue || {}; }
    } catch { /* tom start */ }
  }
  onChange(fn) { this.listeners.add(fn); }
  emit(kind) { this.listeners.forEach((f) => f(kind)); }
  persist() {
    try { this.storage?.setItem(this.key, JSON.stringify({ data: this.data, queue: this.queue })); this.localError = false; } catch { this.localError = true; }
  }
  all(c) { return Object.values(this.data[c]); }
  get(c, id) { return this.data[c][id]; }
  get ready() { return this.mode === 'local' || COLLECTIONS.every((c) => this.synced.has(c)); }
  get pending() { return Object.keys(this.queue).length; }

  put(c, doc) { this.data[c][doc.id] = clone(doc); this.changed(c, doc.id); }
  remove(c, id) { delete this.data[c][id]; this.changed(c, id); }
  changed(c, id) {
    if (this.mode === 'cloud') this.queue[`${c}/${id}`] = (this.queue[`${c}/${id}`] || 0) + 1;
    this.persist(); this.emit('local'); this.schedule(400);
  }

  schedule(ms) {
    if (!this.db || this.flushing || this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; this.flush(); }, ms);
  }
  async flush() {
    if (!this.db || this.flushing) return;
    this.flushing = true;
    let failed = false;
    for (const path of Object.keys(this.queue)) {
      const [c, id] = path.split('/'), rev = this.queue[path], doc = this.data[c][id];
      try {
        const ref = this.db.doc(path);
        await (doc ? ref.set(clone(doc)) : ref.delete());
        if (this.queue[path] === rev) delete this.queue[path];
        this.error = null;
      } catch (e) { failed = true; this.error = e?.code || 'unavailable'; }
    }
    this.flushing = false;
    this.persist(); this.emit('sync');
    if (this.pending) this.schedule(failed ? this.retryMs : 400);
  }

  expectCloud() { this.mode = 'cloud'; }
  connect(db) {
    this.mode = 'cloud'; this.db = db;
    for (const c of COLLECTIONS) {
      db.collection(c).onSnapshot((snap) => this.receive(c, snap), (e) => { this.error = e?.code || 'unavailable'; this.emit('sync'); });
    }
    this.schedule(0);
  }
  receive(c, snap) {
    const wasReady = this.ready, before = JSON.stringify(this.data[c]);
    const authoritative = !snap.metadata.fromCache;
    const next = {};
    for (const d of snap.docs) next[d.id] = clone(d.data());
    // En bufret visning kan være eldre enn det vi har, så den fyller bare hull.
    if (!authoritative) { for (const id in next) if (this.data[c][id] || this.queue[`${c}/${id}`]) delete next[id]; Object.assign(next, this.data[c]); }
    else {
      for (const path of Object.keys(this.queue)) {
        const [qc, id] = path.split('/');
        if (qc !== c) continue;
        if (this.data[c][id]) next[id] = this.data[c][id]; else delete next[id];
      }
      this.synced.add(c);
    }
    const sorted = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, canon(o[k])]));
    const same = sorted(JSON.parse(before)) === sorted(next);
    if (!same) { this.data[c] = next; this.persist(); }
    if (!same || wasReady !== this.ready) this.emit('remote');
  }
  export() { return { app: 'frost-performance', version: 1, exported: new Date().toISOString(), data: clone(this.data) }; }
}
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
