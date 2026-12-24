import { LIBRARY, GROUPS, UNITS } from './library.js';
import { TEMPLATES, ROUTINES } from './templates.js';
import * as L from './logic.js';
import { Store } from './store.js';
import { lineChart } from './chart.js';
import { personal } from './personal.js';
import { figure, hasFigure, motionCue, musclesOf } from './figure.js';
import { VIDEOS, searchUrl } from './videos.js';
import { VERSION, STAGE, CHANGES } from './version.js';

const { fmt, num, iso, clone, uid } = L;
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const DAYS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
const DAYS_LONG = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
const COLORS = { green: 'Grønn', blue: 'Blå', purple: 'Lilla', orange: 'Oransje' };
const CARDIO = ['Løping', 'Sykkel', 'Ellipse', 'Gange', 'Roing', 'Ski', 'Annet'];
const TABS = [['idag', 'I dag', 'bolt'], ['program', 'Program', 'list'], ['mat', 'Mat', 'food'], ['fremgang', 'Fremgang', 'chart'], ['historikk', 'Historikk', 'clock']];
const P = {
  food: '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21V3c-2.5 1.5-3.5 4-3.5 7 0 2 1 3 3.5 3"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>', chart: '<path d="M3 3v18h18M7 15l4-5 4 3 5-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check: '<path d="m5 12 5 5 9-10"/>', back: '<path d="m15 5-7 7 7 7"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const ibtn = (a, ic, label, extra = '') => `<button class="icon" data-a="${a}" aria-label="${esc(label)}" ${extra}>${icon(ic)}</button>`;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const fig = (id, move) => figure(id, { move: move && !still.matches });
/** Antatt varighet: 8 minutter oppvarming, 45 sekunder per sett og pausene. */
const guess = (s, rest = 90) => { const n = s.exercises.reduce((a, e) => a + e.sets * (e.side ? 1.5 : 1), 0), ss = s.exercises.filter((e) => e.ss).reduce((a, e) => a + e.sets, 0); return Math.max(5, Math.round((480 + n * 45 + (n - ss) * rest) / 300) * 5); };
const ring = (part, text) => `<svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${text}"><circle cx="32" cy="32" r="27"/><circle class="on" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${Math.round(part * 100)} 100"/><text x="32" y="38">${Math.round(part * 100)}%</text></svg>`;
const BAR = '<svg class="bar" viewBox="0 0 300 190" aria-hidden="true"><path d="M0 88h300v14H0z"/><rect x="70" y="5" width="34" height="180" rx="8"/><rect x="110" y="25" width="28" height="140" rx="7"/><rect x="144" y="50" width="20" height="90" rx="6"/><rect x="170" y="74" width="14" height="42" rx="4"/></svg>';
const date = (s, o = { day: 'numeric', month: 'short' }) => L.parseDay(s).toLocaleDateString('nb-NO', o);

// ---------- Tilstand ----------
let storage = null;
try { storage = window.localStorage; } catch { /* sperret */ }
const store = new Store({ storage });
const ui = { tab: 'idag', sub: null, week: null, metric: 'e1rm', ex: null, slow: false };
let dirty = false, today = iso();

const exercises = () => { const m = new Map(LIBRARY.map((e) => [e.id, e])); for (const e of store.all('exercises')) m.set(e.id, { ...m.get(e.id), ...e }); return m; };
const exOf = (id) => exercises().get(id) || { id, name: id, group: 'Annet', step: 2.5 };
const program = () => { const all = store.all('programs'); return store.get('programs', store.get('settings', 'app')?.activeProgram) || all[0] || null; };
const logs = () => store.all('logs').sort((a, b) => (b.date + (b.started || '')).localeCompare(a.date + (a.started || '')));
const active = () => store.all('logs').find((l) => l.type === 'strength' && !l.finished) || null;
const historyFor = (ex, log) => L.exerciseHistory(store.all('logs').filter((l) => !log || (l.date + (l.started || '')) < (log.date + (log.started || ''))), ex, log?.id);
const setsText = (sets, u = 'reps') => {
  const out = []; for (const s of sets) { const k = s.kg || 0, l = out.at(-1); if (l && l.k === k) l.r.push(s.reps); else out.push({ k, r: [s.reps] }); }
  return out.map((o) => (o.k ? `${fmt(o.k)} kg × ` : u === 'reps' ? 'Kroppsvekt × ' : '') + o.r.join(', ')).join(' · ') + (UNITS[u] || UNITS.reps).text;
};
const range = (e) => (e.min === e.max ? `${e.min}` : `${e.min}–${e.max}`);
const unit = (e) => UNITS[e.unit] || UNITS.reps;
const spec = (e, sets = e.sets) => `${sets} × ${range(e)}${unit(e).text}${e.side ? ' per side' : ''}`;
/** Ny øvelse i en økt eller et program, med område som passer måleenheten. */
const planned = (ex, sets) => { const u = exOf(ex).unit || 'reps', [min, max] = UNITS[u].range; return { id: uid(), ex, ss: false, sets, min, max, unit: u, side: false, note: '' }; };
/** Bytter øvelse, og nullstiller området bare når måleenheten er en annen. */
const swap = (e, ex) => { const u = exOf(ex).unit || 'reps', was = e.unit || 'reps'; e.ex = ex; if (u !== was) { [e.min, e.max] = UNITS[u].range; e.unit = u; } };
const routines = () => ROUTINES.map((x) => store.get('settings', x.id) || x);
const exList = (s) => { const lab = L.labels(s.exercises); return s.exercises.map((e, i) => `<li><button data-a="how" data-id="${esc(e.ex)}"><span class="tag">${lab[i]}</span><span>${esc(exOf(e.ex).name)}</span><span>${spec(e)}</span></button></li>`).join('') || '<li class="muted">Ingen øvelser ennå</li>'; };

// ---------- Tegning ----------
function render() {
  dirty = false; today = iso();
  const inLog = ui.sub?.v === 'log' && store.get('logs', ui.sub.id);
  if (ui.sub?.v === 'log' && !inLog) ui.sub = null;
  me.ensure();
  const p = program();
  if (ui.sub?.v === 'session' && !subSession()) ui.sub = null;
  document.body.classList.toggle('focus', !!ui.sub);
  $('#tabs').hidden = !!ui.sub || !p;
  $('#tabs').innerHTML = `<div>${TABS.map(([id, n, ic]) => `<button data-a="tab" data-id="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${icon(ic)}${n}</button>`).join('')}</div>`;
  const app = $('#app');
  if (ui.sub?.v === 'profile' || (!ui.sub && me.wanted())) { $('#tabs').hidden = true; header(ui.sub ? 'Profil' : ''); app.innerHTML = me.profileView(); return; }
  if (!p) { header(); app.innerHTML = startView(); return; }
  if (inLog) { app.innerHTML = logView(inLog); logHeader(inLog); }
  else if (ui.sub?.v === 'session') { app.innerHTML = sessionView(subSession()); header(ui.sub.routine ? 'Rediger rutine' : 'Rediger økt'); }
  else if (ui.sub?.v === 'schedule') { app.innerHTML = scheduleView(p); header('Ukeplan'); }
  else { header(); app.innerHTML = { idag: homeView, program: programView, mat: me.foodView, fremgang: progressView, historikk: historyView }[ui.tab](p); }
  drawCharts(); wake();
}
const subSession = () => (ui.sub.routine ? routines() : program()?.sessions || []).find((s) => s.id === ui.sub.id);
function header(back) {
  $('#top').innerHTML = `<div class="wrap row">${back ? ibtn('back', 'back', 'Tilbake') + `<b class="grow">${back}</b>`
    : `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1 29 5v11c0 8-6 12-13 15C9 28 3 24 3 16V5z" fill="#a4ee1f"/><path d="M11 8h11v4h-7v3h6v4h-6v6h-4z" fill="#0b0d0b"/></svg><b class="grow">Frost Performance</b>`}<span id="sync" class="sync"></span></div>`;
  sync();
}
function sync() {
  const e = $('#sync'); if (!e) return;
  const bad = store.localError || ['quota_exceeded', 'revoked', 'invalid_argument', 'not_granted'].includes(store.error);
  e.className = 'sync' + (bad ? ' bad' : '');
  e.textContent = store.localError && store.mode === 'local' ? 'Kan ikke lagre på denne enheten' : store.mode === 'local' ? '' : bad ? 'Synkes ikke' : store.pending ? (store.error || ui.slow ? 'Venter på nett' : 'Lagrer') : store.ready ? 'Lagret' : ui.slow ? 'Uten nett' : 'Kobler til';
}

function startView() {
  if (!store.ready) return `<div class="wrap"><p class="empty">${ui.slow ? 'Får ikke kontakt med lagringen akkurat nå. Sjekk nettet. Appen fortsetter å prøve av seg selv.' : 'Henter programmet ditt …'}</p></div>`;
  return `<div class="hero green art"><div class="stage">${fig('goblet-squat', true)}</div><div class="wrap"><p>Velkommen</p><h1 class="long">Få din egen treningsplan</h1><p>Svar på noen spørsmål, så lager appen faser, økter og måltider for deg.</p><div class="bottom" style="padding-top:24px"><button class="btn wide" data-a="profile">Lag min plan</button></div></div></div>
  <div class="wrap"><section><h2>Eller start med noe ferdig</h2><div class="list"><button class="item" data-a="templates"><span class="grow"><b style="font-weight:600">Velg et program</b><br><span class="muted small">${TEMPLATES.length} programmer med ulikt fokus</span></span></button><button class="item" data-a="newProgram"><span class="grow"><b style="font-weight:600">Bygg ditt eget</b><br><span class="muted small">Start med et tomt program</span></span></button><button class="item" data-a="import"><span class="grow"><b style="font-weight:600">Hent sikkerhetskopi</b><br><span class="muted small">Fortsett med data fra en annen enhet</span></span></button></div></section><button class="textbtn" style="margin-top:16px" data-a="version">Versjon ${VERSION} ${STAGE}</button></div>`;
}

function homeView(p) {
  const w = L.programWeek(p, today), a = active(), d = L.weekday(today), mon = L.monday(today);
  const type = L.weekType(p, w ?? 1), shown = p.ab === false ? 'A' : ui.week || type;
  const inWeek = logs().filter((l) => l.finished && l.date >= mon && l.date <= L.addDays(mon, 6));
  const sDone = (id) => inWeek.find((l) => l.sessionId === id && l.programId === p.id);
  const plan = p.schedule[type][d], ses = plan.type === 'session' && p.sessions.find((s) => s.id === plan.id);
  const where = w === null || w < 1 ? DAYS_LONG[d] : `${DAYS_LONG[d]}, uke ${w} av ${p.weeks}${L.isDeload(p, w) ? ' (deload)' : ''}`;
  const hero = (c, h, text, btns, art = '', extra = '') => `<div class="hero ${c} art">${art ? `<div class="stage">${art}</div>` : BAR}<div class="wrap"><p>${where}</p><h1 class="${h.length > 11 ? 'long' : ''}">${esc(h)}</h1><p>${text}</p>${extra}<div class="bottom row wrapd">${btns}</div></div></div>`;
  const facts = (...x) => `<dl class="facts">${x.map(([v, l]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`, groups = (es) => [...new Set(es.map((e) => exOf(e.ex).group))].slice(0, 3).join(', ');
  const lead = (es) => { const e = es.find((x) => hasFigure(x.ex)); return e ? fig(e.ex, true) : ''; };
  let top;
  if (a) { const all = a.entries.reduce((n, e) => n + e.sets.length, 0), did = L.logSets(a), next = a.entries.filter((e) => e.sets.some((s) => !s.done)); top = hero(a.color || 'green', a.name, next[0] ? `${did ? 'Neste' : 'Først'}: ${esc(exOf(next[0].ex).name)}` : 'Alle sett er gjort.', `<button class="btn grow" data-a="openLog" data-id="${a.id}">${did ? 'Fortsett økten' : 'Kom i gang'}</button>`, lead(next.length ? next : a.entries), facts([`${did} av ${all}`, 'sett gjort'], [a.entries.length, 'øvelser'])); }
  else if (w !== null && w > p.weeks && me.phaseEnd(p)) { const e = me.phaseEnd(p); top = hero('green', 'Fasen er ferdig', esc(e.text), e.btn); }
  else if (w !== null && w > p.weeks) top = hero('green', `${p.name} er ferdig`, `Du har vært gjennom alle ${p.weeks} ukene. Lag neste fase som en kopi, og juster den.`, `<button class="btn" data-a="copyProgram">Lag neste fase</button><button class="btn alt" data-a="programSettings">Endre uke</button>`);
  else if (w !== null && w < 1) top = hero('grey', p.name, `Starter ${date(L.monday(p.startDate), { weekday: 'long', day: 'numeric', month: 'long' })}.`, `<button class="btn grow" data-a="startNow">Start denne uken</button>`, lead(p.sessions.flatMap((s) => s.exercises)));
  else if (ses && sDone(ses.id)) top = hero('grey', `${ses.name} er gjort`, `${L.logSets(sDone(ses.id))} sett og ${fmt(L.logVolume(sDone(ses.id)), 0)} kg løftet.`, `<button class="btn" data-a="openLog" data-id="${sDone(ses.id).id}">Se økten</button>`, lead(ses.exercises));
  else if (ses) {
    top = hero(ses.color, ses.name, esc(groups(ses.exercises)), `<button class="btn grow" data-a="start" data-id="${esc(ses.id)}">Start økten</button>`, lead(ses.exercises), facts([ses.exercises.length, 'øvelser'], [ses.exercises.reduce((n, e) => n + (L.isDeload(p, w) ? L.deloadSets(e.sets) : e.sets), 0), 'sett'], ['ca. ' + guess(ses, p.rest), 'minutter']));
  } else if (plan.type === 'cardio') {
    const c = inWeek.find((l) => l.type === 'cardio' && l.date === today);
    top = c ? hero('grey', 'Kardio er gjort', `${esc(c.kind)}, ${fmt(c.minutes)} min.`, '<button class="btn" data-a="cardio">Logg en til</button>', fig('gange')) : hero('orange', 'Kardio', esc(plan.label), '<button class="btn grow" data-a="cardio">Logg kardio</button>', fig('gange', true));
  } else top = hero('grey', 'Hvile', esc(plan.label || 'Ingen økt i dag'), '<button class="btn" data-a="body">Logg vekt og midje</button>', fig('leggstrekk', true));

  const ask = w === null && store.get('settings', 'plan') ? '' : w === null ? `<section><h2>Hvilken uke er du i nå?</h2><div class="pick">${Array.from({ length: p.weeks }, (_, i) => `<button data-a="setWeek" data-n="${i + 1}">${i + 1}</button>`).join('')}</div><p class="muted small" style="margin-top:8px">Da vet appen hvor du er i programmet, og når du skal ha deload.</p></section>`
    : `<section><div class="weeks" role="img" aria-label="Uke ${w} av ${p.weeks}">${Array.from({ length: p.weeks }, (_, i) => `<span class="${i + 1 < w ? 'past' : i + 1 === w ? 'now' : ''}"></span>`).join('')}</div></section>`;
  const rows = p.schedule[shown].map((it, i) => {
    const s = it.type === 'session' && p.sessions.find((x) => x.id === it.id), dt = L.addDays(mon, i), now = shown === type;
    const done = now && (s ? sDone(s.id) : it.type === 'cardio' && inWeek.find((l) => l.type === 'cardio' && l.date === dt));
    return `<div class="item ${now && i === d ? 'today' : ''}"><span class="day">${DAYS[i]}</span>${s ? `<span class="dot ${s.color}"></span>` : ''}<span class="grow ${s ? '' : 'muted'}">${esc(s ? s.name : it.label || 'Hvile')}</span>${done ? `<button class="done icon" data-a="openLog" data-id="${done.id}" aria-label="Gjort, se økten">${icon('check')}</button>` : s ? `<button class="go" data-a="start" data-id="${esc(s.id)}" aria-label="Start ${esc(s.name)}">Start</button>` : ''}</div>`;
  }).join('');
  return `${top}<div class="wrap">${me.homeCard(p)}${ask}<section><div class="row"><h2 class="grow">Ukeplan</h2>${p.ab === false ? '' : `<div class="seg">${['A', 'B'].map((x) => `<button data-a="showWeek" data-id="${x}" aria-pressed="${shown === x}">Uke ${x}</button>`).join('')}</div>`}</div><div class="list">${rows}</div></section>
  <section class="grid2"><button class="btn" data-a="cardio">Logg kardio</button><button class="btn" data-a="body">Vekt og midje</button></section>
  <section><h2>Rutiner</h2><div class="list">${routines().map((x) => { const done = inWeek.find((l) => l.sessionId === x.id && l.date === today); return `<div class="item"><button class="grow" data-a="routine" data-id="${x.id}">${esc(x.name)}<br><span class="muted small">${x.exercises.length} øvelser</span></button>${done ? `<button class="done icon" data-a="openLog" data-id="${done.id}" aria-label="Gjort i dag, se rutinen">${icon('check')}</button>` : `<button class="go" data-a="startRoutine" data-id="${x.id}" aria-label="Start ${esc(x.name)}">Start</button>`}</div>`; }).join('')}</div></section></div>`;
}

// ---------- Økt ----------
const clockText = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
function logHeader(l) {
  $('#top').innerHTML = `<div class="wrap row">${ibtn('back', 'back', 'Tilbake')}<b class="grow">${l.finished ? 'Fullført økt' : 'Økt'}</b>${l.finished ? '' : '<span class="muted" id="elapsed"></span>'}<button class="go" style="background:var(--lime);color:var(--on)" data-a="finish">${l.finished ? 'Lagre' : 'Fullfør'}</button></div>`;
  tickClock();
}
function plan(l, e) {
  const h = historyFor(e.ex, l), s = L.suggest(h, { min: e.min, max: e.max, sets: e.target, unit: e.unit, deload: l.deload }, exOf(e.ex).step, unit(e).step);
  return { h, s };
}
function placeholder(l, e, i, s) {
  const prev = e.sets.slice(0, i).reverse().find((x) => x.kg !== null && x.kg !== undefined);
  return { kg: prev ? prev.kg : s ? s.kg : e.start || null, reps: s ? s.reps : null };
}
function hintText(e, s, gentle, rir = '1–2') {
  const u = unit(e), reps = u === UNITS.reps;
  if (!s && e.start) return `Første gang. <b>Prøv ${fmt(e.start)} kg</b>, og juster så du har ${rir} reps til gode.`;
  if (!s) return reps && !gentle && exOf(e.ex).group !== 'Mobilitet' ? 'Første gang. Finn en vekt som gir ' + rir + ' reps til gode.' : 'Første gang. Start rolig og kontrollert, uten smerte.';
  const last = `Sist: ${setsText(s.last.sets, e.unit)}.`;
  const kg = s.kg ? fmt(s.kg) + ' kg' : 'kroppsvekt';
  return last + ' ' + ({
    up: `<b>Øk til ${kg}</b>, start på ${s.reps}${u.text || ' reps'}${gentle ? ', bare hvis det er smertefritt' : ''}.`, reps: `<b>Mål: ${reps || s.kg ? kg + ' × ' : ''}${s.reps}${u.text}</b> i alle sett.`,
    hold: `<b>Behold ${kg}</b> til alle sett når ${e.min}${u.text || ' reps'}.`, harder: `<b>Alle sett på toppen.</b> Gjør den litt tyngre${gentle ? ' hvis det er smertefritt' : ''}, eller hold frem.`,
    deload: s.kg ? `<b>Deload: ca. ${kg}</b>, stopp med 4–5 reps til gode.` : '<b>Deload:</b> stopp med god margin.',
    start: 'Annet område i dag, så juster vekten.' }[s.kind]);
}
function logView(l) {
  const labs = L.labels(l.entries); let n = 0;
  const open = (e) => !l.finished && e.sets.some((s) => !s.done), now = l.entries.find(open), total = l.entries.reduce((a, e) => a + e.sets.length, 0), did = L.logSets(l);
  const nextIn = (g) => { for (let i = 0; i < 20; i++) for (const e of g) if (e.sets[i] && !e.sets[i].done) return e.id + i; return ''; };
  const cards = L.supersets(l.entries).map((g) => `<div class="card work ${!l.finished && !g.some(open) ? 'ready' : ''}">${g.map((e) => {
    const { s } = plan(l, e), idx = n++, up = g.some((x) => x === now), hit = up && nextIn(g), mus = musclesOf(e.ex);
    return `<div class="ex">${hasFigure(e.ex) ? `<button class="stage" data-a="how" data-id="${esc(e.ex)}" aria-label="Vis hvordan du gjør ${esc(exOf(e.ex).name)}">${fig(e.ex, up)}<span class="chipset">${mus.slice(0, 3).map((x) => `<i>${x}</i>`).join('')}</span><span class="look">Vis teknikk</span></button>` : ''}<div class="exh"><span class="tag">${labs[idx]}</span><div class="grow"><h3>${esc(exOf(e.ex).name)}</h3><span class="muted small">${spec(e, e.target)}${l.deload ? ', deload' : ''}</span></div>${ibtn('exMenu', 'more', 'Valg for ' + exOf(e.ex).name, `data-e="${e.id}"`)}</div>
    ${e.hint ? `<p class="hint muted">${esc(e.hint)}</p>` : ''}<p class="hint">${hintText(e, s, l.gentle, l.rir)}</p><div class="sets"><small></small><small>Kg</small><small>${unit(e).col}</small><small>${unit(e) === UNITS.reps ? 'RIR' : ''}</small><small></small>${e.sets.map((x, i) => {
      const ph = placeholder(l, e, i, s), f = (k, mode, lab, v) => `<input data-f="set" data-e="${e.id}" data-i="${i}" data-k="${k}" inputmode="${mode}" autocomplete="off" aria-label="Sett ${i + 1}, ${lab}" class="${x.done ? 'ok' : ''}" value="${esc(fmt(x[k]))}" placeholder="${esc(v)}">`;
      return `<i class="${hit === e.id + i ? 'next' : ''}">${i + 1}</i>${f('kg', 'decimal', 'kilo', ph.kg ? fmt(ph.kg) : '–')}${f('reps', 'numeric', unit(e).name.toLowerCase(), ph.reps ?? range(e))}${unit(e) === UNITS.reps ? f('rir', 'numeric', 'reps til gode', '–') : '<span></span>'}<button class="tick" data-a="tick" data-e="${e.id}" data-i="${i}" aria-pressed="${!!x.done}" aria-label="Sett ${i + 1} gjort">${icon('check')}</button>`;
    }).join('')}</div><button class="textbtn" data-a="addSet" data-e="${e.id}">Legg til sett</button></div>`;
  }).join('')}</div>`).join('');
  return `<div class="sesbar ${l.color || 'green'}"><div class="wrap row">${ring(total ? did / total : 0, `${did} av ${total} sett`)}<div class="grow"><h1>${esc(l.name)}</h1><p>${did} av ${total} sett, ${l.entries.length} øvelser</p></div></div></div><div class="wrap">${l.deload ? '<p class="card">Deload: færre sett og rundt 75 % av vanlig vekt. Det skal føles lett.</p>' : ''}${l.info ? `<details ${L.logSets(l) ? '' : 'open'} style="margin-top:12px"><summary>Om økten</summary><div>${esc(l.info)}</div></details>` : ''}${l.finished ? `<div class="card"><label class="f">Dato<input type="date" data-f="logDate" value="${l.date}"></label></div>` : ''}${cards || '<p class="empty">Ingen øvelser ennå.</p>'}
  <section><button class="btn wide" data-a="addEx">Legg til øvelse</button></section><section><label class="f">Notat<textarea data-f="logNote" placeholder="Dagsform, teknikk, smerter …">${esc(l.note)}</textarea></label></section>
  <section class="row"><button class="btn bad" data-a="deleteLog">${l.finished ? 'Slett økt' : 'Forkast'}</button><button class="btn main grow" data-a="finish">${l.finished ? 'Lagre' : 'Fullfør økten'}</button></section></div>`;
}
const curLog = () => clone(store.get('logs', ui.sub.id));
const saveLog = (l) => store.put('logs', l);
function minutes(l) {
  const at = l.entries.flatMap((e) => e.sets.map((s) => s.at)).filter(Boolean).sort().at(-1);
  const m = at && l.started ? Math.round((new Date(at) - new Date(l.started)) / 6e4) : 0;
  return m > 0 && m < 600 ? m : 0;
}

// ---------- Program ----------
function programView(p) {
  const w = L.programWeek(p, today), all = store.all('programs');
  return `<div class="wrap">${me.planSection()}<section><div class="row"><div class="grow"><h1 style="font-size:44px">${esc(p.name)}</h1></div><button class="btn" data-a="programSettings">Innstillinger</button></div><p class="muted">${esc(p.subtitle)}</p><p style="margin-top:6px">${w === null ? `${p.weeks} uker, startuke ikke valgt` : `Uke ${w} av ${p.weeks}, startet ${date(p.startDate, { day: 'numeric', month: 'long' })}`}</p>
  ${all.length > 1 ? `<label class="f" style="margin-top:12px">Aktivt program<select data-f="activeProgram">${all.map((x) => `<option value="${esc(x.id)}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}</section>
  <section class="grid2"><button class="btn" data-a="templates">Alle programmer</button><button class="btn" data-a="library">Øvelser</button></section>
  <section><div class="row"><h2 class="grow">Økter</h2><button class="btn" data-a="addSession">Ny økt</button></div><div class="prog">${p.sessions.map((s) => `<article><button class="ph ${s.color}" data-a="editSession" data-id="${esc(s.id)}" aria-label="Rediger ${esc(s.name)}"><h3>${esc(s.name)}</h3><span class="icon">${icon('edit')}</span></button><ul>${exList(s)}</ul><button class="textbtn start" data-a="start" data-id="${esc(s.id)}">Start økten</button></article>`).join('')}</div></section>
  <section><div class="row"><h2 class="grow">Ukeplan</h2><button class="btn" data-a="editSchedule">Rediger</button></div><div class="list">${DAYS.map((d, i) => `<div class="item"><span class="day">${d}</span>${weeksOf(p).map((t) => { const it = p.schedule[t][i], s = p.sessions.find((x) => x.id === it.id); return `<span class="grow ${s ? '' : 'muted'}" style="flex-basis:0">${p.ab === false ? '' : `<span class="muted small">${t}</span> `}${esc(s ? s.name : it.label || 'Hvile')}</span>`; }).join('')}</div>`).join('')}</div></section>
  <section><div class="row"><h2 class="grow">Om programmet</h2><button class="btn" data-a="editNote" data-i="-1">Nytt punkt</button></div>${(p.notes || []).map((n, i) => `<details><summary>${esc(n.title)}</summary><div>${esc(n.text)}<br><button class="btn" data-a="editNote" data-i="${i}">Rediger</button></div></details>`).join('')}</section>
  <section class="grid2"><button class="btn" data-a="copyProgram">Kopier til ny fase</button><button class="btn" data-a="newProgram">Tomt program</button></section></div>`;
}
const weeksOf = (p) => (p.ab === false ? ['A'] : ['A', 'B']);
function sessionView(s) {
  const lab = L.labels(s.exercises);
  const n = (e, k, l) => `<label class="f">${l}<input data-f="ex" data-e="${e.id}" data-k="${k}" inputmode="numeric" value="${e[k]}"></label>`;
  return `<div class="wrap"><section class="grid2"><label class="f">Navn<input data-f="sesName" value="${esc(s.name)}" maxlength="40"></label><label class="f">Farge<select data-f="sesColor">${Object.entries(COLORS).map(([k, v]) => `<option value="${k}" ${s.color === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></section><section><label class="f">Om økten (oppvarming, kardio etterpå)<textarea data-f="sesInfo">${esc(s.info)}</textarea></label></section>
  <section>${s.exercises.map((e, i) => `<div class="card"><div class="exh"><span class="tag">${lab[i]}</span><h3 class="grow">${esc(exOf(e.ex).name)}</h3>${ibtn('moveEx', 'up', 'Flytt opp', `data-e="${e.id}" data-d="-1" ${i ? '' : 'disabled'}`)}${ibtn('moveEx', 'down', 'Flytt ned', `data-e="${e.id}" data-d="1" ${i < s.exercises.length - 1 ? '' : 'disabled'}`)}</div>
    <div class="grid3" style="margin-top:12px">${n(e, 'sets', 'Sett')}${n(e, 'min', 'Fra')}${n(e, 'max', 'Til')}</div><div class="grid2" style="margin-top:10px"><label class="f">Måles i<select data-f="unit" data-e="${e.id}">${Object.entries(UNITS).map(([k, u]) => `<option value="${k}" ${(e.unit || 'reps') === k ? 'selected' : ''}>${u.name}</option>`).join('')}</select></label><label class="f">Notat<input data-f="exNote" data-e="${e.id}" value="${esc(e.note)}" maxlength="140"></label></div><label class="chk"><input type="checkbox" data-f="side" data-e="${e.id}" ${e.side ? 'checked' : ''}>Per side</label>${i ? `<label class="chk"><input type="checkbox" data-f="ss" data-e="${e.id}" ${e.ss ? 'checked' : ''}>Supersett med øvelsen over</label>` : ''}
    <div class="row" style="margin-top:8px"><button class="btn grow" data-a="swapPlan" data-e="${e.id}">Bytt øvelse</button><button class="btn bad" data-a="removePlan" data-e="${e.id}">Fjern</button></div></div>`).join('') || '<p class="empty">Ingen øvelser ennå.</p>'}</section>
  <section><button class="btn main wide" data-a="addPlan">Legg til øvelse</button></section><section>${s.routine ? '<button class="btn bad wide" data-a="resetRoutine">Tilbakestill rutinen</button>' : '<button class="btn bad wide" data-a="deleteSession">Slett økten</button>'}</section></div>`;
}
function scheduleView(p) {
  return `<div class="wrap">${weeksOf(p).map((t) => `<section><h2>${p.ab === false ? 'Hver uke' : 'Uke ' + t}</h2>${p.schedule[t].map((it, i) => `<div class="card"><div class="grid2"><label class="f">${DAYS_LONG[i]}<select data-f="plan" data-t="${t}" data-i="${i}">${p.sessions.map((s) => `<option value="s:${esc(s.id)}" ${it.type === 'session' && it.id === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}<option value="cardio" ${it.type === 'cardio' ? 'selected' : ''}>Kardio</option><option value="rest" ${it.type === 'rest' || (it.type === 'session' && !p.sessions.some((s) => s.id === it.id)) ? 'selected' : ''}>Hvile</option></select></label>${it.type === 'session' ? '<span></span>' : `<label class="f">Beskrivelse<input data-f="planLabel" data-t="${t}" data-i="${i}" value="${esc(it.label)}" maxlength="60"></label>`}</div></div>`).join('')}</section>`).join('')}</div>`;
}
const editProgram = (fn, draw = true) => { const p = clone(program()); fn(p); store.put('programs', p); if (draw) render(); };
const editSes = (fn, draw = true) => {
  if (!ui.sub.routine) return editProgram((p) => fn(p.sessions.find((s) => s.id === ui.sub.id)), draw);
  const s = clone(subSession()); fn(s); store.put('settings', s); if (draw) render();
};

// ---------- Fremgang ----------
let charts = [];
const METRICS = { e1rm: ['Beregnet 1RM', 'kg'], top: ['Tyngste sett', 'kg'], volume: ['Volum', 'kg'], reps: ['Reps', 'reps'] };
function progressView() {
  charts = [];
  const mon = L.monday(today), done = logs().filter((l) => l.type === 'strength' && l.finished), used = [...new Set(done.flatMap((l) => l.entries.filter((e) => L.doneSets(e).length).map((e) => e.ex)))];
  const ex = used.includes(ui.ex) ? ui.ex : used[0];
  let top = '<section><h1 style="font-size:44px">Fremgang</h1><p class="empty">Her kommer grafene når du har fullført den første økten. Du ser utviklingen for hver øvelse, sett per muskelgruppe og kroppsvekt.</p></section>';
  if (ex) {
    const h0 = historyFor(ex), un = h0.at(-1).unit, U = UNITS[un] || UNITS.reps, h = h0.filter((x) => x.unit === un), st = h.map((x) => ({ ...x, ...L.stats(x) })), timed = U !== UNITS.reps, bw = timed || st.every((x) => !x.top), m = bw ? 'reps' : ui.metric === 'reps' ? 'e1rm' : ui.metric, [name, unit] = timed ? ['Beste sett', U.text.trim()] : METRICS[m];
    const first = st[0][m], last = st.at(-1)[m], best = Math.max(...st.map((x) => x[m])), diff = last - first;
    charts.push(['c-ex', st.map((x) => ({ date: x.date, y: x[m] })), unit]);
    const opts = used.map((id) => exOf(id)).sort((a, b) => a.name.localeCompare(b.name, 'nb'));
    top = `<section><label class="f">Øvelse<select data-f="progEx" style="font-size:19px;font-weight:600">${opts.map((e) => `<option value="${esc(e.id)}" ${e.id === ex ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select></label>
    <div class="kpi"><div><b>${fmt(last, m === 'e1rm' ? 1 : 2)}</b><span>${name} sist, ${unit}</span></div><div><b>${fmt(best, m === 'e1rm' ? 1 : 2)}</b><span>Beste, ${unit}</span></div><div><b>${diff > 0 ? '+' : diff < 0 ? '−' : ''}${fmt(Math.abs(diff), 1)}</b><span>Siden start, ${unit}</span></div></div>
    ${bw ? '' : `<div class="seg">${['e1rm', 'top', 'volume'].map((k) => `<button data-a="metric" data-id="${k}" aria-pressed="${m === k}">${METRICS[k][0]}</button>`).join('')}</div>`}<div class="chart" id="c-ex"></div>
    <table><thead><tr><th>Dato</th><th>Økt</th><th>Sett</th></tr></thead><tbody>${st.slice(-8).reverse().map((x) => `<tr><td>${date(x.date)}</td><td>${esc(x.session)}</td><td>${setsText(x.sets, x.unit)}</td></tr>`).join('')}</tbody></table>
    <button class="textbtn" data-a="editExercise" data-id="${esc(ex)}">Rediger øvelsen</button></section>`;
  }
  const g = L.setsPerGroup(done, mon, L.addDays(mon, 6), (id) => exOf(id).group), mx = Math.max(1, ...g.map((x) => x[1]));
  const body = store.all('body').sort((a, b) => a.date.localeCompare(b.date));
  const bc = (k, t, u) => { const pts = body.filter((b) => b[k] > 0).map((b) => ({ date: b.date, y: b[k] })); if (!pts.length) return ''; charts.push(['c-' + k, pts, u]); const d = pts.at(-1).y - pts[0].y; return `<h3 style="margin-top:20px">${t}: ${fmt(pts.at(-1).y, 1)} ${u}</h3><p class="muted small">${pts.length > 1 ? `${d > 0 ? '+' : d < 0 ? '−' : ''}${fmt(Math.abs(d), 1)} ${u} siden ${date(pts[0].date)}` : 'Første måling'}</p><div class="chart" id="c-${k}"></div>`; };
  const bodyHtml = bc('kg', 'Kroppsvekt', 'kg') + bc('waist', 'Midje', 'cm');
  return `<div class="wrap">${top}${ex ? `<section><h2>Sett denne uken</h2>${g.map(([n, c]) => `<div class="hb"><span>${esc(n)}</span><div><i style="width:${(c / mx) * 100}%"></i></div><b>${c}</b></div>`).join('') || '<p class="muted">Ingen sett logget denne uken ennå.</p>'}</section>` : ''}<section><div class="row"><h2 class="grow">Vekt og midje</h2><button class="btn" data-a="body">Ny måling</button></div>${bodyHtml || '<p class="muted">Ingen målinger ennå. Mål på samme tidspunkt hver uke for å se trenden.</p>'}</section></div>`;
}
function drawCharts() { if (ui.sub || ui.tab !== 'fremgang') return; for (const [id, pts, u] of charts) { const b = document.getElementById(id); if (b) lineChart(b, pts, u); } }

// ---------- Historikk ----------
function historyView() {
  const items = [...logs().filter((l) => l.finished).map((l) => ({ ...l, k: 'log' })), ...store.all('body').map((b) => ({ ...b, k: 'body' }))].sort((a, b) => b.date.localeCompare(a.date));
  const months = Map.groupBy ? Map.groupBy(items, (x) => x.date.slice(0, 7)) : items.reduce((m, x) => m.set(x.date.slice(0, 7), [...(m.get(x.date.slice(0, 7)) || []), x]), new Map());
  const row = (x) => {
    const mins = x.k === 'log' && x.type === 'strength' ? minutes(x) : 0;
    const [c, t, d] = x.k === 'body' ? ['grey', 'Måling', [x.kg && fmt(x.kg, 1) + ' kg', x.waist && 'midje ' + fmt(x.waist, 1) + ' cm'].filter(Boolean).join(', ')]
      : x.type === 'cardio' ? ['orange', x.kind, [fmt(x.minutes) + ' min', x.km && fmt(x.km) + ' km', x.pulse && 'puls ' + x.pulse].filter(Boolean).join(', ')]
        : [x.color || 'green', x.name, `${L.logSets(x)} sett, ${fmt(L.logVolume(x), 0)} kg${mins ? `, ${mins} min` : ''}`];
    return `<button class="item" data-a="${x.k === 'body' ? 'body' : 'openLog'}" data-id="${esc(x.id)}"><span class="dot ${c}"></span><span class="grow"><b style="font-weight:600">${esc(t)}</b><br><span class="muted small">${esc(d)}</span></span><span class="muted">${date(x.date, { weekday: 'short', day: 'numeric' })}</span></button>`;
  };
  return `<div class="wrap"><section><h1 style="font-size:44px">Historikk</h1>${items.length ? '' : '<p class="empty">Øktene dine samles her når du har fullført dem.</p>'}</section>
  ${[...months].map(([m, xs]) => `<section><h2 style="text-transform:capitalize">${date(m + '-01', { month: 'long', year: 'numeric' })}</h2><div class="list">${xs.map(row).join('')}</div></section>`).join('')}
  <section><button class="btn wide" data-a="version">Versjon ${VERSION} ${STAGE}: se hva som er nytt</button></section>
  <section><h2>Sikkerhetskopi</h2><p class="muted" style="margin-bottom:12px">Lagre alt du har logget i en fil, eller hent det inn igjen.</p><div class="grid2"><button class="btn" data-a="export">Lagre kopi</button><button class="btn" data-a="import">Hent inn</button></div></section></div>`;
}

// ---------- Ark (dialoger) ----------
const sheet = $('#sheet');
let onSubmit = null;
function openSheet(title, html, submit) {
  onSubmit = submit || null;
  sheet.innerHTML = `<div class="row"><h2>${esc(title)}</h2>${ibtn('close', 'x', 'Lukk')}</div>${html}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
const closeSheet = () => { onSubmit = null; if (sheet.open) sheet.close(); };
const confirmSheet = (title, text, yes, fn) => openSheet(title, `<p style="margin:10px 0 18px">${esc(text)}</p><form><button class="btn bad wide">${esc(yes)}</button></form>`, () => { closeSheet(); fn(); });
const err = (m) => { const e = $('.err', sheet) || $('form', sheet).insertAdjacentElement('beforeend', Object.assign(document.createElement('p'), { className: 'err' })); e.style.color = 'var(--bad)'; e.textContent = m; };

function pickExercise(title, cb) {
  let group = '';
  openSheet(title, `<input id="q" type="search" placeholder="Søk eller skriv ny øvelse" autocomplete="off" aria-label="Søk etter øvelse" style="margin-top:8px"><select id="qg" aria-label="Muskelgruppe" style="margin:8px 0 12px"><option value="">Alle muskelgrupper</option>${GROUPS.map((g) => `<option>${g}</option>`).join('')}</select><div class="list" id="ql"></div>`);
  const draw = () => {
    const q = $('#q', sheet).value.trim(), lq = q.toLowerCase();
    const hit = [...exercises().values()].filter((e) => (!group || e.group === group) && lq.split(/\s+/).every((w) => (e.name + ' ' + e.group).toLowerCase().includes(w))).sort((a, b) => a.name.localeCompare(b.name, 'nb'));
    $('#ql', sheet).innerHTML = hit.map((e) => `<button class="item" data-pick="${esc(e.id)}"><span class="grow">${esc(e.name)}</span><span class="muted small">${esc(e.group)}</span></button>`).join('')
      + (q && !hit.some((e) => e.name.toLowerCase() === lq) ? `<button class="item" data-pick="+"><span class="grow">Lag ny øvelse: <b>${esc(q)}</b></span></button>` : '') || '<p class="item muted">Ingen treff</p>';
  };
  draw(); $('#q', sheet).oninput = draw; $('#qg', sheet).onchange = (e) => { group = e.target.value; draw(); };
  $('#ql', sheet).onclick = (ev) => {
    const b = ev.target.closest('[data-pick]'); if (!b) return;
    if (b.dataset.pick === '+') return exerciseForm({ name: $('#q', sheet).value.trim(), group: group || GROUPS[0], step: 2.5, unit: 'reps' }, cb);
    closeSheet(); cb(b.dataset.pick);
  };
}
function exerciseForm(e, cb) {
  openSheet(e.id ? 'Rediger øvelse' : 'Ny øvelse', `<form style="margin-top:12px"><label class="f">Navn<input name="name" value="${esc(e.name)}" required maxlength="60"></label><label class="f">Muskelgruppe<select name="group">${GROUPS.map((g) => `<option ${g === e.group ? 'selected' : ''}>${g}</option>`).join('')}</select></label><div class="grid2"><label class="f">Måles i<select name="unit">${Object.entries(UNITS).map(([k, u]) => `<option value="${k}" ${(e.unit || 'reps') === k ? 'selected' : ''}>${u.name}</option>`).join('')}</select></label><label class="f">Øk vekten med (kg)<input name="step" inputmode="decimal" value="${fmt(e.step)}"></label></div><label class="f">Slik gjør du<textarea name="cue">${esc(e.cue)}</textarea></label><button class="btn main">Lagre</button></form>`, (f) => {
    if (!f.name.trim()) return err('Øvelsen må ha et navn.');
    const id = e.id || 'egen-' + uid();
    store.put('exercises', { id, name: f.name.trim(), group: f.group, step: num(f.step) || 2.5, unit: f.unit, cue: f.cue.trim() }); closeSheet(); cb(id);
  });
}
const dateField = (v) => `<label class="f">Dato<input type="date" name="date" value="${v}" max="${iso()}" required></label>`;
function cardioForm(l) {
  const v = l || { date: today, kind: CARDIO[0] };
  openSheet(l ? 'Rediger kardio' : 'Logg kardio', `<form style="margin-top:12px"><div class="grid2">${dateField(v.date)}<label class="f">Type<select name="kind">${CARDIO.map((k) => `<option ${k === v.kind ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div><div class="grid3"><label class="f">Minutter<input name="minutes" inputmode="decimal" value="${fmt(v.minutes)}"></label><label class="f">Km<input name="km" inputmode="decimal" value="${fmt(v.km)}"></label><label class="f">Snittpuls<input name="pulse" inputmode="numeric" value="${fmt(v.pulse)}"></label></div><label class="f">Notat<textarea name="note">${esc(v.note)}</textarea></label><button class="btn main">Lagre</button>${l ? '<button type="button" class="btn bad" data-a="deleteDoc" data-c="logs" data-id="' + esc(l.id) + '">Slett</button>' : ''}</form>`, (f) => {
    if (!num(f.minutes)) return err('Skriv hvor mange minutter du holdt på.');
    const now = new Date().toISOString();
    store.put('logs', { id: l?.id || uid(), type: 'cardio', date: f.date || today, started: l?.started || now, finished: l?.finished || now, kind: f.kind, minutes: num(f.minutes), km: num(f.km), pulse: num(f.pulse), note: f.note }); closeSheet(); render(); toast('Kardio er lagret');
  });
}
function bodyForm(b) {
  const v = b || { date: today };
  openSheet(b ? 'Rediger måling' : 'Vekt og midje', `<form style="margin-top:12px">${dateField(v.date)}<div class="grid2"><label class="f">Vekt (kg)<input name="kg" inputmode="decimal" value="${fmt(v.kg)}"></label><label class="f">Midje (cm)<input name="waist" inputmode="decimal" value="${fmt(v.waist)}"></label></div><button class="btn main">Lagre</button>${b ? `<button type="button" class="btn bad" data-a="deleteDoc" data-c="body" data-id="${esc(b.id)}">Slett</button>` : ''}</form>`, (f) => {
    const kg = num(f.kg), waist = num(f.waist), d = f.date || today; if (!kg && !waist) return err('Fyll inn vekt eller midje.');
    const same = store.get('body', d);
    if (b && b.id !== d) store.remove('body', b.id);
    store.put('body', { id: d, date: d, kg: kg ?? (b ? null : same?.kg ?? null), waist: waist ?? (b ? null : same?.waist ?? null) }); closeSheet(); render(); toast('Målingen er lagret');
  });
}
function programSettings() {
  const p = program(), w = L.programWeek(p, today);
  openSheet('Innstillinger', `<form style="margin-top:12px"><label class="f">Navn<input name="name" value="${esc(p.name)}" required maxlength="40"></label><label class="f">Beskrivelse<input name="subtitle" value="${esc(p.subtitle)}" maxlength="120"></label><div class="grid2"><label class="f">Antall uker<input name="weeks" inputmode="numeric" value="${p.weeks}"></label><label class="f">Denne uken er uke<input name="week" inputmode="numeric" value="${w ?? ''}" placeholder="1"></label><label class="f">Deload i uke<input name="deload" inputmode="numeric" value="${p.deloadWeek || ''}" placeholder="Ingen"></label><label class="f">Pause (sek)<input name="rest" inputmode="numeric" value="${p.rest}"></label></div><label class="f">Ukeplan<select name="odd"><option value="same" ${p.ab === false ? 'selected' : ''}>Lik hver uke</option><option value="A" ${p.ab !== false && p.oddWeek !== 'B' ? 'selected' : ''}>A- og B-uke, uke 1 er A</option><option value="B" ${p.ab !== false && p.oddWeek === 'B' ? 'selected' : ''}>A- og B-uke, uke 1 er B</option></select></label><button class="btn main">Lagre</button>${store.all('programs').length > 1 ? '<button type="button" class="btn bad" data-a="deleteProgram">Slett programmet</button>' : ''}</form>`, (f) => {
    const weeks = Math.round(num(f.weeks) || 0), wk = num(f.week); if (weeks < 1 || weeks > 52) return err('Antall uker må være mellom 1 og 52.');
    editProgram((x) => {
      Object.assign(x, { name: f.name.trim() || x.name, subtitle: f.subtitle.trim(), weeks, deloadWeek: Math.round(num(f.deload) || 0) || null, rest: Math.min(600, Math.round(num(f.rest) || 90)), ab: f.odd !== 'same', oddWeek: f.odd === 'B' ? 'B' : 'A' });
      if (wk && Math.round(wk) !== w) x.startDate = L.startForWeek(Math.round(wk), today);
    }); closeSheet();
  });
}
function noteForm(i) {
  const n = program().notes?.[i] || { title: '', text: '' };
  openSheet(i < 0 ? 'Nytt punkt' : 'Rediger punkt', `<form style="margin-top:12px"><label class="f">Tittel<input name="title" value="${esc(n.title)}" required maxlength="60"></label><label class="f">Tekst<textarea name="text" rows="8">${esc(n.text)}</textarea></label><button class="btn main">Lagre</button>${i < 0 ? '' : `<button type="button" class="btn bad" data-a="deleteNote" data-i="${i}">Slett</button>`}</form>`, (f) => { editProgram((p) => { p.notes = p.notes || []; const v = { title: f.title.trim() || 'Uten tittel', text: f.text.trim() }; if (i < 0) p.notes.push(v); else p.notes[i] = v; }); closeSheet(); });
}

const perWeek = (t) => { const n = t.schedule.A.filter((d) => d.type === 'session').length; return `${n} ${n === 1 ? 'økt' : 'økter'} i uken, ${t.weeks} ${t.weeks === 1 ? 'uke' : 'uker'}`; };
function templatesSheet() {
  const kinds = [...new Set(TEMPLATES.map((t) => t.kind))];
  openSheet('Alle programmer', kinds.map((k) => `<h3 style="margin:18px 0 8px">${k}</h3><div class="list">${TEMPLATES.filter((t) => t.kind === k).map((t) => `<button class="item" data-a="template" data-id="${t.id}"><span class="grow"><b style="font-weight:600">${esc(t.name)}</b><br><span class="muted small">${esc(t.subtitle)}<br>${perWeek(t)}</span></span></button>`).join('')}</div>`).join(''));
}
function templateSheet(id) {
  const t = TEMPLATES.find((x) => x.id === id), cur = program();
  openSheet(t.name, `<p class="muted">${esc(t.subtitle)}</p><p style="margin-top:6px">${perWeek(t)}${t.deloadWeek ? `, deload i uke ${t.deloadWeek}` : ''}</p><div class="menu"><button class="btn main" data-a="useTemplate" data-id="${id}" data-now="1">${cur ? 'Bytt til dette programmet' : 'Start dette programmet'}</button>${cur ? `<button class="btn" data-a="useTemplate" data-id="${id}">Legg til uten å bytte</button>` : ''}<button class="btn" data-a="templates">Tilbake til listen</button></div>
  <div class="prog" style="margin-top:18px">${t.sessions.map((s) => `<article><div class="ph ${s.color}"><h3>${esc(s.name)}</h3></div>${s.info ? `<p class="small" style="padding:10px 14px 4px;white-space:pre-line">${esc(s.info)}</p>` : ''}<ul>${exList(s)}</ul>${cur ? `<button class="textbtn start" data-a="copySession" data-id="${id}" data-s="${s.id}">Kopier økten til ${esc(cur.name)}</button>` : ''}</article>`).join('')}</div>
  ${t.notes.map((n) => `<details><summary>${esc(n.title)}</summary><div>${esc(n.text)}</div></details>`).join('')}`);
}
function routineSheet(id) {
  const x = routines().find((q) => q.id === id);
  openSheet(x.name, `<p class="muted" style="white-space:pre-line">${esc(x.info)}</p><div class="prog" style="margin-top:12px"><article><ul>${exList(x)}</ul></article></div><div class="menu"><button class="btn main" data-a="startRoutine" data-id="${id}">Start</button><button class="btn" data-a="editRoutine" data-id="${id}">Rediger</button></div>`);
}
const librarySheet = () => pickExercise('Øvelser', (id) => {
  const e = exOf(id), h = historyFor(id).slice(-5).reverse();
  openSheet(e.name, `<p class="muted">${esc(e.group)}, måles i ${(UNITS[e.unit] || UNITS.reps).name.toLowerCase()}</p>${hasFigure(id) ? `<div class="stage big" style="margin-top:12px">${fig(id, true)}</div>` : ''}<div class="menu"><button class="btn" data-a="how" data-id="${esc(id)}">Vis teknikk og video</button></div><h3 style="margin:18px 0 6px">Logget</h3>${h.length ? `<table>${h.map((x) => `<tr><td>${date(x.date)}</td><td>${setsText(x.sets, x.unit)}</td></tr>`).join('')}</table>` : '<p class="muted">Ikke logget ennå.</p>'}<div class="menu"><button class="btn" data-a="editExercise" data-id="${esc(id)}">Rediger øvelsen</button><button class="btn" data-a="library">Tilbake til listen</button></div>`);
});

// ---------- Melding med angre ----------
let toastT, toastFn;
function toast(text, label, fn) {
  const t = $('#toast'); toastFn = fn || null; clearTimeout(toastT);
  t.innerHTML = `<span>${esc(text)}</span>${fn ? `<button data-a="toast">${esc(label)}</button>` : ''}`; t.hidden = false;
  toastT = setTimeout(() => { t.hidden = true; }, fn ? 8000 : 3000);
}
const undo = (text, c, doc) => toast(text, 'Angre', () => { store.put(c, doc); render(); });

// ---------- Pauseklokke ----------
let rest = null, audio = null, lock = null;
function startRest(sec) { rest = { end: Date.now() + sec * 1000, rang: false }; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } drawRest(); }
function drawRest() {
  const box = $('#rest'); if (!rest) { box.hidden = true; return; }
  const left = Math.ceil((rest.end - Date.now()) / 1000);
  if (left <= 0 && !rest.rang) {
    rest.rang = true; try { navigator.vibrate?.([200, 100, 200]); } catch { /* ikke støttet */ }
    if (audio && left > -3) for (const t of [0, 0.25]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = 0.2; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.15); }
  }
  if (left < -60) { rest = null; box.hidden = true; return; }
  if (box.hidden || !box.firstChild) box.innerHTML = '<div class="wrap row"><b></b><span class="grow"></span><button data-a="rest" data-n="-15">−15</button><button data-a="rest" data-n="15">+15</button><button data-a="restStop">Ferdig</button></div>';
  box.hidden = false; box.classList.toggle('over', left <= 0);
  $('b', box).textContent = left > 0 ? clockText(left) : '0:00'; $('span', box).textContent = left > 0 ? 'Pause' : 'Neste sett';
}
function tickClock() { const e = $('#elapsed'), l = ui.sub?.v === 'log' && store.get('logs', ui.sub.id); if (e && l) { const m = Math.max(0, Math.floor((Date.now() - new Date(l.started)) / 6e4)); e.textContent = m < 600 ? `${m} min` : ''; } }
async function wake() {
  const want = ui.sub?.v === 'log' && !store.get('logs', ui.sub.id)?.finished && document.visibilityState === 'visible';
  try { if (want && !lock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; } else if (!want && lock) { await lock.release(); lock = null; } } catch { lock = null; }
}
setInterval(() => { if (rest) drawRest(); tickClock(); if (today !== iso() && !busy()) render(); }, 500);

// ---------- Handlinger ----------
function go(sub, tab) { ui.sub = sub; if (tab) ui.tab = tab; render(); scrollTo(0, 0); }
function activate(p) { store.put('programs', p); store.put('settings', { ...(store.get('settings', 'app') || {}), id: 'app', activeProgram: p.id }); }
const entry = (l, id) => l.entries.find((e) => e.id === id);
const cueText = (id) => exOf(id).cue || motionCue(id);
function howSheet(id) {
  const e = exOf(id), v = VIDEOS[id], c = cueText(id), mus = musclesOf(id);
  const pic = !hasFigure(id) ? '' : still.matches ? `<div class="stage big two">${figure(id, { at: 0, label: 'Start' })}${figure(id, { at: 1, label: 'Slutt' })}</div>` : `<div class="stage big">${figure(id, { move: true, label: 'Animasjon av bevegelsen' })}</div>`;
  openSheet(e.name, `${pic}${mus.length ? `<p class="chipset">${mus.map((x) => `<i>${x}</i>`).join('')}</p>` : ''}${c ? `<ol class="steps">${c.split('\n').map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}<div class="menu">${v ? `<a class="btn main" href="${v.url}" target="_blank" rel="noopener">Se video fra ${v.by}</a>` : `<a class="btn" href="${esc(searchUrl(e.name))}" target="_blank" rel="noopener">Søk etter video på YouTube</a>`}</div>${pic ? '<p class="muted small" style="margin-top:12px">Figuren viser hovedbevegelsen, forenklet. Grønt er musklene som jobber mest.</p>' : ''}`);
}
const A = {
  tab: (d) => { ui.sub = null; ui.tab = d.id; ui.week = null; if (location.hash !== '#' + d.id) location.hash = d.id; render(); scrollTo(0, 0); },
  how: (d) => howSheet(d.id),
  version: () => openSheet(`Versjon ${VERSION} ${STAGE}`, CHANGES.map((c) => `<h3 style="margin:18px 0 0">v${c.v}</h3><p class="muted small">${date(c.date, { day: 'numeric', month: 'long', year: 'numeric' })}</p><ul class="plain">${c.items.map((i) => `<li>${i}</li>`).join('')}</ul>`).join('')),
  back: () => go(null), close: closeSheet, toast: () => { $('#toast').hidden = true; toastFn?.(); },
  setWeek: (d) => editProgram((p) => { p.startDate = L.startForWeek(+d.n, today); }),
  showWeek: (d) => { ui.week = d.id; render(); },
  start: (d) => {
    const a = active(); if (a) { go({ v: 'log', id: a.id }); return toast(`${a.name} pågår allerede. Fullfør eller forkast den først.`); }
    const p = program(), l = L.newLog(p, p.sessions.find((s) => s.id === d.id), today, L.isDeload(p, L.programWeek(p, today))); store.put('logs', l); go({ v: 'log', id: l.id });
  },
  templates: templatesSheet, template: (d) => templateSheet(d.id), library: () => librarySheet(), routine: (d) => routineSheet(d.id),
  useTemplate: (d) => {
    const { kind, ...t } = clone(TEMPLATES.find((x) => x.id === d.id)); if (store.get('programs', t.id)) t.id += '-' + uid();
    closeSheet();
    if (!d.now) { const cur = program(); store.put('programs', t); store.put('settings', { ...(store.get('settings', 'app') || {}), id: 'app', activeProgram: cur.id }); render(); return toast(`${t.name} ligger nå under Aktivt program`); }
    const before = program()?.id; t.startDate = L.monday(today); activate(t); go(null, 'idag');
    toast(`${t.name} er aktiv, uke 1`, before ? 'Angre' : '', before ? () => { store.put('settings', { ...store.get('settings', 'app'), activeProgram: before }); store.remove('programs', t.id); render(); } : null);
  },
  copySession: (d) => { const s = clone(TEMPLATES.find((x) => x.id === d.id).sessions.find((x) => x.id === d.s)); s.id = 'okt-' + uid(); editProgram((p) => p.sessions.push(s)); toast(`${s.name} er lagt til i ${program().name}`); closeSheet(); },
  startRoutine: (d) => {
    closeSheet(); const a = active(); if (a) { go({ v: 'log', id: a.id }); return toast(`${a.name} pågår allerede. Fullfør eller forkast den først.`); }
    const l = L.newLog(null, routines().find((x) => x.id === d.id), today, false); store.put('logs', l); go({ v: 'log', id: l.id });
  },
  editRoutine: (d) => { closeSheet(); go({ v: 'session', id: d.id, routine: true }); },
  resetRoutine: () => { const s = clone(subSession()); store.remove('settings', s.id); render(); undo('Rutinen er tilbakestilt', 'settings', s); },
  openLog: (d) => { const l = store.get('logs', d.id); if (l.type === 'cardio') cardioForm(l); else go({ v: 'log', id: l.id }); },
  tick: (d) => {
    const l = curLog(), i = l.entries.findIndex((e) => e.id === d.e), e = l.entries[i], s = e.sets[+d.i];
    if (s.done) s.done = false;
    else {
      const ph = placeholder(l, e, +d.i, plan(l, e).s);
      if (!s.reps && !ph.reps) { $(`[data-e="${d.e}"][data-i="${d.i}"][data-k="reps"]`).focus(); return toast(`Skriv inn ${unit(e).name.toLowerCase()} først`); }
      s.kg = s.kg ?? ph.kg; s.reps = s.reps || ph.reps; s.done = true;
      if (!l.finished) { s.at = new Date().toISOString(); if (l.routine) return void (saveLog(l), render()); if (L.restAfter(l.entries, i, +d.i)) startRest(program().rest || 90); else { rest = null; drawRest(); } }
    }
    saveLog(l); render();
  },
  addSet: (d) => { const l = curLog(); entry(l, d.e).sets.push({ kg: null, reps: null, rir: null, done: false }); saveLog(l); render(); },
  exMenu: (d) => { const l = curLog(), e = entry(l, d.e), h = historyFor(e.ex, l).slice(-6).reverse(); openSheet(exOf(e.ex).name, `<div class="menu"><button class="btn" data-a="how" data-id="${esc(e.ex)}">Vis teknikk</button><button class="btn" data-a="swapLog" data-e="${e.id}">Bytt øvelse</button><button class="btn" data-a="removeSet" data-e="${e.id}">Fjern siste sett</button><button class="btn bad" data-a="removeLogEx" data-e="${e.id}">Fjern øvelsen fra økten</button></div><h3 style="margin:20px 0 6px">Tidligere</h3>${h.length ? `<table>${h.map((x) => `<tr><td>${date(x.date)}</td><td>${setsText(x.sets, x.unit)}</td></tr>`).join('')}</table>` : '<p class="muted">Ikke logget før.</p>'}`); },
  swapLog: (d) => pickExercise('Bytt til', (id) => {
    const l = curLog(), e = entry(l, d.e), old = e.ex; swap(e, id); e.hint = ''; e.sets.forEach((s) => { if (!s.done) Object.assign(s, { kg: null, reps: null, rir: null }); }); saveLog(l); render();
    const p = store.get('programs', l.programId), s = p?.sessions.find((x) => x.id === l.sessionId);
    if (s?.exercises.some((x) => x.ex === old)) toast('Byttet i denne økten', 'Bytt i programmet også', () => { const q = clone(store.get('programs', l.programId)); q.sessions.find((x) => x.id === l.sessionId).exercises.filter((x) => x.ex === old).slice(0, 1).forEach((x) => swap(x, id)); store.put('programs', q); toast('Programmet er oppdatert'); });
  }),
  removeSet: (d) => { const before = curLog(), l = clone(before), e = entry(l, d.e); closeSheet(); if (e.sets.length < 2) return toast('Øvelsen har bare ett sett'); e.sets.pop(); saveLog(l); render(); undo('Settet er fjernet', 'logs', before); },
  removeLogEx: (d) => { const before = curLog(), l = clone(before), i = l.entries.findIndex((e) => e.id === d.e); if (l.entries[i + 1] && !l.entries[i].ss) l.entries[i + 1].ss = false; l.entries.splice(i, 1); closeSheet(); saveLog(l); render(); undo('Øvelsen er fjernet fra økten', 'logs', before); },
  addEx: () => pickExercise('Legg til øvelse', (id) => { const l = curLog(); const { sets: target, note, ...x } = planned(id, 3); l.entries.push({ ...x, hint: note, target, sets: Array.from({ length: 3 }, () => ({ kg: null, reps: null, rir: null, done: false })) }); saveLog(l); render(); }),
  finish: () => {
    const l = curLog(), was = l.finished, left = l.entries.reduce((n, e) => n + e.sets.filter((s) => !s.done).length, 0);
    if (!L.logSets(l)) return toast('Huk av minst ett sett først');
    const end = () => {
      const f = L.finishLog(l); saveLog(f); rest = null; drawRest(); go(null); if (was) return toast('Økten er lagret');
      const pr = L.records(store.all('logs').filter((x) => x.type === 'strength'), f), m = minutes(f);
      openSheet(`${f.name} er fullført`, `<div class="kpi"><div><b>${L.logSets(f)}</b><span>sett</span></div><div><b>${fmt(L.logVolume(f), 0)}</b><span>kg løftet</span></div><div><b>${m || '–'}</b><span>minutter</span></div></div>${pr.length ? `<h3>Nye rekorder</h3><table>${pr.map((r) => `<tr><td>${esc(exOf(r.ex).name)}</td><td>${r.kind === 'reps' ? r.value + (UNITS[r.unit]?.text || ' reps') : fmt(r.value, 1) + ' kg' + (r.kind === '1RM' ? ' beregnet 1RM' : '')}</td></tr>`).join('')}</table>` : ''}<div class="menu"><button class="btn main" data-a="close">Ferdig</button></div>`);
    };
    if (left && !was) openSheet('Fullføre økten?', `<p style="margin:10px 0 18px">${left} sett er ikke huket av. De blir ikke lagret.</p><form><button class="btn main wide">Fullfør likevel</button></form>`, () => { closeSheet(); end(); }); else end();
  },
  deleteLog: () => { const l = curLog(); confirmSheet(l.finished ? 'Slette økten?' : 'Forkaste økten?', 'Alle settene i økten blir borte.', l.finished ? 'Slett' : 'Forkast', () => { store.remove('logs', l.id); rest = null; drawRest(); go(null); undo('Økten er slettet', 'logs', l); }); },
  deleteDoc: (d) => { const x = clone(store.get(d.c, d.id)); store.remove(d.c, d.id); closeSheet(); render(); undo('Slettet', d.c, x); },
  cardio: () => cardioForm(), body: (d) => bodyForm(d.id && clone(store.get('body', d.id))),
  metric: (d) => { ui.metric = d.id; render(); },
  editExercise: (d) => exerciseForm(exOf(d.id), () => render()),
  programSettings, editNote: (d) => noteForm(+d.i), deleteNote: (d) => { const p = clone(program()); editProgram((x) => x.notes.splice(+d.i, 1)); closeSheet(); undo('Punktet er slettet', 'programs', p); },
  editSession: (d) => go({ v: 'session', id: d.id }), editSchedule: () => go({ v: 'schedule' }),
  addSession: () => { const id = 'okt-' + uid(); editProgram((p) => p.sessions.push({ id, name: 'Ny økt', color: 'green', exercises: [] }), false); go({ v: 'session', id }); },
  deleteSession: () => { const p = clone(program()), id = ui.sub.id; editProgram((x) => { x.sessions = x.sessions.filter((s) => s.id !== id); for (const t of ['A', 'B']) x.schedule[t] = x.schedule[t].map((i) => (i.id === id ? { type: 'rest', label: 'Hvile' } : i)); }, false); go(null); undo('Økten er slettet fra programmet', 'programs', p); },
  moveEx: (d) => editSes((s) => { const i = s.exercises.findIndex((e) => e.id === d.e), j = i + +d.d; [s.exercises[i], s.exercises[j]] = [s.exercises[j], s.exercises[i]]; s.exercises[0].ss = false; }),
  swapPlan: (d) => pickExercise('Bytt til', (id) => editSes((s) => { swap(s.exercises.find((e) => e.id === d.e), id); })),
  addPlan: () => pickExercise('Legg til øvelse', (id) => editSes((s) => s.exercises.push(planned(id, 3)))),
  removePlan: (d) => { const [c, p] = ui.sub.routine ? ['settings', clone(subSession())] : ['programs', clone(program())]; editSes((s) => { const i = s.exercises.findIndex((e) => e.id === d.e); if (s.exercises[i + 1] && !s.exercises[i].ss) s.exercises[i + 1].ss = false; s.exercises.splice(i, 1); }); undo('Øvelsen er fjernet', c, p); },
  copyProgram: () => { const p = program(), q = clone(p), m = p.name.match(/^(.*?)(\d+)\s*$/); q.id = 'program-' + uid(); q.name = m ? m[1] + (+m[2] + 1) : p.name + ' (kopi)'; q.startDate = L.monday(today); activate(q); go(null, 'program'); programSettings(); toast(`${q.name} er laget og aktiv`); },
  newProgram: () => { const r = () => Array.from({ length: 7 }, () => ({ type: 'rest', label: 'Hvile' })); activate({ id: 'program-' + uid(), name: 'Nytt program', subtitle: '', weeks: 8, deloadWeek: null, startDate: L.monday(today), ab: false, oddWeek: 'A', rest: 90, schedule: { A: r(), B: r() }, sessions: [], notes: [] }); go(null, 'program'); programSettings(); },
  deleteProgram: () => { const p = clone(program()); confirmSheet(`Slette ${p.name}?`, 'Øktene du har logget beholdes.', 'Slett', () => { store.remove('programs', p.id); go(null); undo('Programmet er slettet', 'programs', p); }); },
  rest: (d) => { rest.end = Math.max(Date.now(), rest.end) + +d.n * 1000; rest.rang = false; drawRest(); }, restStop: () => { rest = null; drawRest(); },
  export: async () => {
    const text = JSON.stringify(store.export(), null, 1), filename = `frost-performance-${today}.json`;
    if (!window.claude?.use) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); return; }
    try { const dl = await window.claude.use('downloads'); if (!dl) throw 0; await dl.save({ filename, data: text }); } catch { openSheet('Kopier sikkerhetskopien', `<p style="margin:10px 0">Filen ble ikke lagret. Du kan kopiere innholdet i stedet.</p><textarea readonly rows="8"></textarea>`); $('textarea', sheet).value = text; }
  },
  import: () => {
    openSheet('Hent inn sikkerhetskopi', `<form style="margin-top:12px"><p>Det som ligger i filen legges inn. Oppføringer med samme id blir erstattet.</p><input type="file" name="file" accept=".json,application/json" aria-label="Velg fil"><button class="btn main">Hent inn</button></form>`, async () => {
      const file = $('input', sheet).files[0]; if (!file) return err('Velg en fil først.');
      try { const docs = L.validateBackup(JSON.parse(await file.text())); for (const [c, id, d] of docs) store.put(c, { ...d, id }); closeSheet(); render(); toast(`${docs.length} oppføringer er hentet inn`); } catch (e) { err(e instanceof SyntaxError ? 'Filen kan ikke leses.' : e.message); }
    });
  },
};
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset); else if (ev.target === sheet) closeSheet(); });
sheet.addEventListener('submit', (ev) => { ev.preventDefault(); onSubmit?.(Object.fromEntries(new FormData(ev.target))); });
sheet.addEventListener('close', () => { if (sheet.open) return; onSubmit = null; sheet.replaceChildren(); if (dirty) render(); });

const int = (v, lo, hi) => { const n = num(v); return n === null ? null : Math.min(hi, Math.max(lo, Math.round(n))); };
const F = {
  set: (d, v) => { const l = curLog(), s = entry(l, d.e).sets[+d.i]; s[d.k] = d.k === 'kg' ? num(v) : int(v, 0, 999); if (d.k === 'reps' && !s.reps) s.done = false; saveLog(l); },
  logNote: (d, v) => { const l = curLog(); l.note = v; saveLog(l); },
  ex: (d, v) => { const n = int(v, 1, d.k === 'sets' ? 12 : 999); if (n) editSes((s) => { s.exercises.find((e) => e.id === d.e)[d.k] = n; }, false); },
  sesInfo: (d, v) => editSes((s) => { s.info = v; }, false), exNote: (d, v) => editSes((s) => { s.exercises.find((e) => e.id === d.e).note = v; }, false),
  sesName: (d, v) => { if (v.trim()) editSes((s) => { s.name = v.trim(); }, false); },
  planLabel: (d, v) => editProgram((p) => { p.schedule[d.t][+d.i].label = v; }, false),
};
const C = {
  logDate: (d, v) => { if (v) { const l = curLog(); l.date = v; saveLog(l); render(); } },
  sesColor: (d, v) => editSes((s) => { s.color = v; }), ss: (d, v, el) => editSes((s) => { s.exercises.find((e) => e.id === d.e).ss = el.checked; }),
  unit: (d, v) => editSes((s) => { const e = s.exercises.find((x) => x.id === d.e); e.unit = v; [e.min, e.max] = UNITS[v].range; }), side: (d, v, el) => editSes((s) => { s.exercises.find((e) => e.id === d.e).side = el.checked; }, false),
  ex: (d, v, el) => { editSes((s) => { const e = s.exercises.find((x) => x.id === d.e); if (e.max < e.min) { if (d.k === 'min') e.max = e.min; else e.min = e.max; } const q = (k) => { const i = $(`[data-f="ex"][data-e="${d.e}"][data-k="${k}"]`); if (i) i.value = e[k]; }; ['sets', 'min', 'max'].forEach(q); }, false); },
  plan: (d, v) => editProgram((p) => { p.schedule[d.t][+d.i] = v.startsWith('s:') ? { type: 'session', id: v.slice(2) } : v === 'cardio' ? { type: 'cardio', label: 'Sone 2, 45 min' } : { type: 'rest', label: 'Hvile' }; }),
  activeProgram: (d, v) => { store.put('settings', { ...(store.get('settings', 'app') || {}), id: 'app', activeProgram: v }); render(); },
  progEx: (d, v) => { ui.ex = v; render(); },
};
const me = personal({ store, ui, esc, date, render, go, openSheet, closeSheet, pickExercise, confirmSheet, toast, err, exOf, exList, program, activate, active, $ });
Object.assign(A, me.actions); Object.assign(F, me.inputs); Object.assign(C, me.changes);
document.addEventListener('input', (ev) => { const d = ev.target.dataset; if (d?.f) F[d.f]?.(d, ev.target.value, ev.target); });
document.addEventListener('change', (ev) => { const d = ev.target.dataset; if (d?.f) C[d.f]?.(d, ev.target.value, ev.target); });

// ---------- Oppstart ----------
const busy = () => sheet.open || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
store.onChange((k) => { sync(); if (k === 'remote') { if (busy()) dirty = true; else render(); } });
document.addEventListener('focusout', () => setTimeout(() => { if (dirty && !busy()) render(); }, 400));
document.addEventListener('visibilitychange', () => { wake(); if (document.visibilityState === 'visible') { drawRest(); store.schedule(0); } });
window.addEventListener('online', () => store.schedule(0));
const route = () => { const h = location.hash.slice(1); if (TABS.some(([id]) => id === h) && (h !== ui.tab || ui.sub)) { ui.tab = h; ui.sub = null; render(); } };
window.addEventListener('hashchange', route);

function boot(saved) {
  if (saved?.tab) Object.assign(ui, saved); else if (TABS.some(([id]) => id === location.hash.slice(1))) ui.tab = location.hash.slice(1);
  const cloud = !!window.claude?.use;
  if (cloud) store.expectCloud();
  render();
  if (cloud) {
    const slow = setTimeout(() => { if (!store.ready) { ui.slow = true; sync(); if (!program()) render(); } }, 10000);
    store.onChange(() => { if (store.ready) { ui.slow = false; clearTimeout(slow); } });
    window.claude.use('db').then((db) => { if (db) store.connect(db); else { ui.slow = true; store.error = 'not_granted'; if (!program()) render(); sync(); } });
  } else if (location.protocol.startsWith('http')) {
    document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/icon-192.png">');
    navigator.serviceWorker?.register('sw.js').catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
  }
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ tab: ui.tab, sub: ui.sub, metric: ui.metric, ex: ui.ex, day: ui.day, step: ui.step }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
