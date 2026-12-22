// Ren logikk uten DOM, slik at den kan testes med `npm test`.

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const clone = (x) => JSON.parse(JSON.stringify(x));

// ---- Datoer (alltid lokal dato, som 'YYYY-MM-DD') ----
export const iso = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return iso(d); };
export const weekday = (s) => (parseDay(s).getDay() + 6) % 7; // mandag = 0
export const monday = (s) => addDays(s, -weekday(s));
export const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);

// ---- Tall: godtar både komma og punktum ----
export const num = (v) => {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
};
export const fmt = (n, dec = 2) => (n === null || n === undefined ? '' : String(+Number(n).toFixed(dec)).replace('.', ','));

// ---- Program ----
export const programWeek = (p, today) =>
  p.startDate ? Math.floor(daysBetween(monday(p.startDate), monday(today)) / 7) + 1 : null;
export const startForWeek = (week, today) => addDays(monday(today), -7 * (week - 1));
export const weekType = (p, week) => {
  if (p.ab === false) return 'A';
  const odd = p.oddWeek || 'A';
  return Math.abs(week) % 2 === 1 ? odd : (odd === 'A' ? 'B' : 'A');
};
export const isDeload = (p, week) => !!p.deloadWeek && week === p.deloadWeek;
export const deloadSets = (sets) => Math.max(1, Math.round(sets * 0.65));

/** A1/A2-merking regnes ut av rekkefølge og `ss` (supersett med øvelsen over). */
export function labels(exercises) {
  const groups = supersets(exercises);
  return groups.flatMap((g, i) => {
    const letter = String.fromCharCode(65 + (i % 26));
    return g.map((_, j) => (g.length > 1 ? letter + (j + 1) : letter));
  });
}
export function supersets(exercises) {
  const out = [];
  exercises.forEach((e, i) => { if (e.ss && i > 0) out[out.length - 1].push(e); else out.push([e]); });
  return out;
}

// ---- Logg ----
export const doneSets = (entry) => (entry.sets || []).filter((s) => s.done && s.reps > 0);
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? (reps === 1 ? kg : kg * (1 + reps / 30)) : 0);
export const unitOf = (e) => e.unit || 'reps';
export const setVolume = (s) => (s.kg || 0) * (s.reps || 0);
const entryVolume = (e) => (unitOf(e) === 'reps' ? doneSets(e).reduce((b, s) => b + setVolume(s), 0) : 0);
export const logVolume = (log) => (log.entries || []).reduce((a, e) => a + entryVolume(e), 0);
export const logSets = (log) => (log.entries || []).reduce((a, e) => a + doneSets(e).length, 0);
const byTime = (a, b) => (a.date + (a.started || '')).localeCompare(b.date + (b.started || ''));

/** Alle fullførte utførelser av en øvelse, eldste først. */
export function exerciseHistory(logs, ex, skipId) {
  return logs
    .filter((l) => l.type === 'strength' && l.finished && l.id !== skipId)
    .sort(byTime)
    .flatMap((l) => l.entries.filter((e) => e.ex === ex && doneSets(e).length)
      .map((e) => ({ date: l.date, deload: !!l.deload, session: l.name, logId: l.id, min: e.min, max: e.max, target: e.target, unit: unitOf(e), sets: doneSets(e) })));
}

export function stats(h) {
  if (unitOf(h) !== 'reps') return { top: Math.max(...h.sets.map((s) => s.kg || 0)), e1rm: 0, volume: 0, reps: Math.max(...h.sets.map((s) => s.reps)) };
  return {
    top: Math.max(...h.sets.map((s) => s.kg || 0)),
    e1rm: Math.max(...h.sets.map((s) => e1rm(s.kg || 0, s.reps))),
    volume: h.sets.reduce((a, s) => a + setVolume(s), 0),
    reps: Math.max(...h.sets.map((s) => s.reps)),
  };
}

/** Omtrentlig arbeidsvekt for et antall reps med gitt RIR, ut fra beregnet 1RM. */
export const workingWeight = (max1, reps, rir, step = 2.5) => Math.max(step, +(Math.floor(max1 / (1 + (reps + rir) / 30) / step) * step).toFixed(2));

/**
 * Dobbel progresjon: øk reps innenfor området først, øk vekt når alle sett er på toppen.
 * Bruker siste økt med samme rep-område, ellers siste økt. Deload teller ikke som grunnlag.
 * I en deload-økt foreslås rundt 75 % av vanlig vekt.
 */
export function suggest(history, { min, max, sets, unit = 'reps', deload = false }, step = 2.5, valueStep = 1) {
  const normal = history.filter((h) => !h.deload && unitOf(h) === unit);
  if (!normal.length) return null;
  const same = normal.filter((h) => h.min === min && h.max === max);
  const last = (same.length ? same : normal).at(-1);
  const kg = Math.max(...last.sets.map((s) => s.kg || 0));
  const work = last.sets.filter((s) => (s.kg || 0) === kg);
  const reps = work.map((s) => s.reps);
  if (deload) return { kind: 'deload', kg: kg ? Math.max(step, +(Math.round((kg * 0.75) / step) * step).toFixed(2)) : 0, reps: min, last };
  if (!same.length) {
    const best = unit === 'reps' ? Math.max(...last.sets.map((s) => e1rm(s.kg || 0, s.reps))) : 0;
    return { kind: 'start', kg: best ? workingWeight(best, (min + max) / 2, 2, step) : kg, reps: min, last };
  }
  if (work.length >= Math.min(sets, last.target || sets) && reps.every((r) => r >= max)) {
    if (kg === 0) return { kind: 'harder', kg: 0, reps: max, last };
    return { kind: 'up', kg: +(kg + step).toFixed(2), reps: min, last };
  }
  const low = Math.min(...reps);
  return { kind: low < min ? 'hold' : 'reps', kg, reps: low < min ? min : Math.min(max, low + valueStep), last };
}

/** Rekorder satt i en økt, sammenlignet med alt som var logget før den. */
export function records(logs, log) {
  const before = logs.filter((l) => l.id !== log.id && byTime(l, log) < 0);
  const seen = new Set();
  return log.entries.flatMap((e) => {
    if (seen.has(e.ex) || !doneSets(e).length) return [];
    seen.add(e.ex);
    const unit = unitOf(e);
    const prev = exerciseHistory(before, e.ex).filter((h) => h.unit === unit).map(stats);
    if (!prev.length) return [];
    const now = stats({ unit, sets: log.entries.filter((x) => x.ex === e.ex && unitOf(x) === unit).flatMap(doneSets) });
    const top = Math.max(...prev.map((p) => p.top));
    const best = Math.max(...prev.map((p) => p.e1rm));
    if (now.top > top) return [{ ex: e.ex, kind: 'vekt', value: now.top }];
    if (now.e1rm > best + 0.05) return [{ ex: e.ex, kind: '1RM', value: now.e1rm }];
    if (!now.top && now.reps > Math.max(...prev.map((p) => p.reps))) return [{ ex: e.ex, kind: 'reps', unit, value: now.reps }];
    return [];
  });
}

export function setsPerGroup(logs, from, to, groupOf) {
  const out = {};
  for (const l of logs) {
    if (l.type !== 'strength' || l.routine || !l.finished || l.date < from || l.date > to) continue;
    for (const e of l.entries) { const g = groupOf(e.ex); out[g] = (out[g] || 0) + doneSets(e).length; }
  }
  return Object.entries(out).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
}

/** Lager en ny økt fra programmet. */
export function newLog(program, session, today, deload) {
  return {
    id: uid(), type: 'strength', programId: program?.id || null, sessionId: session.id, name: session.name, color: session.color,
    date: today, started: new Date().toISOString(), finished: null, week: program ? programWeek(program, today) : null, deload: !!(deload || session.deload), ...(session.routine ? { routine: true } : {}), ...(session.gentle ? { gentle: true } : {}), ...(session.rir ? { rir: session.rir } : {}), info: session.info || '', note: '',
    entries: session.exercises.map((e) => {
      const n = deload && !session.deload ? deloadSets(e.sets) : e.sets; // en ferdig deload-økt er allerede kuttet
      return { id: uid(), ex: e.ex, ss: !!e.ss, min: e.min, max: e.max, unit: unitOf(e), side: !!e.side, hint: e.note || '', ...(e.start ? { start: e.start } : {}), target: n, sets: Array.from({ length: n }, () => ({ kg: null, reps: null, rir: null, done: false })) };
    }),
  };
}

/** Tar bort sett og øvelser som ikke ble gjort når økten avsluttes. */
export function finishLog(log, now = new Date()) {
  const l = clone(log);
  let carry = false;
  l.entries = l.entries.filter((e) => {
    e.sets = doneSets(e);
    if (!e.sets.length) { if (!e.ss) carry = true; return false; }
    if (carry && e.ss) e.ss = false;
    carry = false;
    return true;
  });
  l.finished = l.finished || now.toISOString();
  return l;
}

/** Hvile starter først når siste øvelse i supersettet er gjort. */
export function restAfter(entries, index, setIndex) {
  const next = entries[index + 1];
  return !(next && next.ss && next.sets[setIndex] && !next.sets[setIndex].done);
}

// ---- Sikkerhetskopi ----
export const COLLECTIONS = ['programs', 'exercises', 'logs', 'body', 'settings'];
export function validateBackup(x) {
  if (!x || x.app !== 'frost-performance' || typeof x.data !== 'object' || !x.data) throw new Error('Filen er ikke en sikkerhetskopi fra Frost Performance.');
  const docs = [];
  for (const c of COLLECTIONS) for (const [id, d] of Object.entries(x.data[c] || {})) {
    if (!/^[\w.:-]{1,100}$/.test(id) || typeof d !== 'object' || !d || Array.isArray(d)) throw new Error('Filen har en ugyldig oppføring i ' + c + '.');
    if (c === 'programs' && !(Array.isArray(d.sessions) && d.schedule?.A && d.schedule?.B)) throw new Error('Et program i filen er ufullstendig.');
    if (c === 'logs' && (!d.date || (d.type === 'strength' && !Array.isArray(d.entries)))) throw new Error('En økt i filen er ufullstendig.');
    docs.push([c, id, d]);
  }
  return docs;
}
