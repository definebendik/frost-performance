// Profil, faseplan og mat. Får verktøyene fra app.js inn, så filen ikke eier noen tilstand selv.
import { GROUPS } from './library.js';
import * as L from './logic.js';
import * as P from './planner.js';
import * as M from './meals.js';
import { EVIDENCE, PRACTICAL, url } from './evidence.js';

const DAYS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
const STEPS = ['Om deg', 'Målet ditt', 'Trening og styrke', 'Skader og helse', 'Mat og hverdag'];
const FIELD_STEP = { age: 0, sex: 0, height: 0, weight: 0, goal: 1, target: 1, days: 2, cleared: 3 };
const NUMBERS = ['age', 'height', 'weight', 'waist', 'target', 'minutes', 'phases', 'meals', 'activity'];
const DEFAULTS = { id: 'profil-utkast', experience: 'middels', activity: 1.4, equipment: 'gym', minutes: 60, meals: 4, diet: 'alt', phases: 0, days: [], priority: [], lifts: [], injuries: [], avoid: [], health: [], allergies: [], limits: '' };
const { num, fmt, clone } = L;

export function personal(x) {
  const { store, ui, esc, date, render, go, openSheet, closeSheet, pickExercise, confirmSheet, toast, err, exOf, exList, program, activate, active, $ } = x;
  const get = (id) => store.get('settings', id), profile = () => get('profil'), plan = () => get('plan');
  const body = () => store.all('body');
  const put = (doc) => store.put('settings', doc);
  const links = (ids) => ids.map((id) => { const e = EVIDENCE[id]; return `<li><p>${esc(e.finding)}</p><p class="muted small">I planen: ${esc(e.use)}</p><a href="${url(id)}" target="_blank" rel="noopener">${esc(e.cite)} (${esc(e.type.toLowerCase())})</a></li>`; }).join('');
  const why = (ids) => (ids.length ? `<ul class="src">${links(ids)}</ul>` : '');
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // ---------- Profil ----------
  const draft = () => {
    const d = get('profil-utkast'); if (d) return { ...DEFAULTS, ...d };
    const last = (k) => body().filter((b) => b[k] > 0).sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.[k];
    const p = profile() || {}; return { ...DEFAULTS, ...p, ...(last('kg') ? { weight: last('kg') } : {}), ...(last('waist') ? { waist: last('waist') } : {}), id: 'profil-utkast' };
  };
  const edit = (fn, draw) => { const d = clone(draft()); fn(d); put(d); if (draw) render(); };
  /** Profilen er det første du møter, men en økt som er i gang går foran. */
  const wanted = () => store.ready && !profile() && !store.get('settings', 'app')?.skipProfile && !(active() && L.logSets(active()));

  function profileView() {
    const d = draft(), s = ui.sub?.step ?? ui.step ?? 0, bad = ui.tried ? P.validate(d) : {};
    const e = (k) => (bad[k] ? `<span class="bad" role="alert">${esc(bad[k])}</span>` : '');
    const n = (k, l, mode = 'decimal', ph = '') => `<label class="f">${l}<input data-f="pf" data-k="${k}" inputmode="${mode}" autocomplete="off" value="${esc(fmt(d[k]))}" placeholder="${ph}">${e(k)}</label>`;
    const sel = (k, l, o) => `<label class="f">${l}<select data-f="pf" data-k="${k}">${Object.entries(o).map(([v, t]) => `<option value="${v}" ${String(d[k]) === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    const one = (k, l, o) => `<fieldset><legend>${l}</legend><div class="chips ${k === 'goal' ? 'tall' : ''}">${Object.entries(o).map(([v, t]) => `<button data-a="pfOne" data-k="${k}" data-v="${v}" aria-pressed="${String(d[k]) === v}">${esc(t)}</button>`).join('')}</div>${e(k)}</fieldset>`;
    const many = (k, l, o, help = '') => `<fieldset><legend>${l}</legend>${help ? `<p class="muted small">${help}</p>` : ''}<div class="chips">${Object.entries(o).map(([v, t]) => `<button data-a="pfMany" data-k="${k}" data-v="${v}" aria-pressed="${d[k].map(String).includes(v)}">${esc(t)}</button>`).join('')}</div>${e(k)}</fieldset>`;
    const pages = [
      () => `<div class="grid2">${n('age', 'Alder', 'numeric')}${n('height', 'Høyde (cm)')}${n('weight', 'Vekt (kg)')}${n('waist', 'Midje (cm)', 'decimal', 'Valgfritt')}</div>${one('sex', 'Kjønn, brukes i formelen for forbrenning', { mann: 'Mann', kvinne: 'Kvinne' })}`,
      () => `${one('goal', 'Hva er det viktigste målet?', P.GOALS)}${d.goal === 'fett' ? n('target', 'Ønsket vekt (kg)') : ''}${many('priority', 'Vil du prioritere noen muskler?', Object.fromEntries(GROUPS.filter((g) => !['Mobilitet', 'Kjerne', 'Annet', 'Helkropp'].includes(g)).map((g) => [g, g])), 'Velg gjerne én eller to. De får flere sett.')}${sel('phases', 'Antall faser', { 0: 'La planen velge (5–10)', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10' })}`,
      () => `${one('experience', 'Erfaring med styrketrening', P.EXPERIENCE)}${one('equipment', 'Hvor trener du?', P.EQUIPMENT)}${many('days', 'Hvilke dager kan du trene styrke?', Object.fromEntries(DAYS.map((v, i) => [i, v])), 'Velg 2 til 6 dager.')}${one('minutes', 'Tid per økt', { 45: '45 min', 60: '60 min', 75: '75 min', 90: '90 min' })}
        <fieldset><legend>Styrken din nå</legend><p class="muted small">Legg inn et tungt sett du klarer med god teknikk. Da får du forslag til startvekt. Du kan hoppe over dette.</p>${d.lifts.map((l, i) => `<div class="card"><div class="row"><b class="grow">${esc(exOf(l.ex).name)}</b><button class="textbtn" data-a="pfDrop" data-k="lifts" data-i="${i}">Fjern</button></div><div class="grid2"><label class="f">Kg<input data-f="pfList" data-k="lifts" data-i="${i}" data-p="kg" inputmode="decimal" value="${esc(fmt(l.kg))}"></label><label class="f">Reps<input data-f="pfList" data-k="lifts" data-i="${i}" data-p="reps" inputmode="numeric" value="${esc(fmt(l.reps))}"></label></div></div>`).join('')}<button class="btn wide" data-a="pfLift">Legg til øvelse</button></fieldset>`,
      () => `<fieldset><legend>Har du skader eller vondt noe sted?</legend><div class="chips">${Object.entries(P.INJURIES).map(([k, v]) => `<button data-a="pfInjury" data-v="${k}" aria-pressed="${d.injuries.some((i) => i.area === k)}">${v.name}</button>`).join('')}</div>${d.injuries.map((i, j) => `<div class="card"><b>${P.INJURIES[i.area].name}</b><label class="f">Verste smerte siste uke: <output>${i.pain}</output> av 10<input type="range" min="0" max="10" data-f="pfList" data-k="injuries" data-i="${j}" data-p="pain" value="${i.pain}"></label><label class="chk"><input type="checkbox" data-f="pfFresh" data-i="${j}" ${i.fresh ? 'checked' : ''}>Ny eller akutt, under 6 uker</label><label class="f">Diagnose eller beskrivelse<input data-f="pfList" data-k="injuries" data-i="${j}" data-p="note" maxlength="120" value="${esc(i.note)}" placeholder="Valgfritt"></label></div>`).join('')}</fieldset>
        <fieldset><legend>Øvelser du vil unngå</legend>${d.avoid.length ? `<div class="list">${d.avoid.map((v, i) => `<div class="item"><span class="grow">${esc(exOf(v).name)}</span><button class="textbtn" data-a="pfDrop" data-k="avoid" data-i="${i}">Fjern</button></div>`).join('')}</div>` : ''}<button class="btn wide" data-a="pfAvoid">Velg øvelse</button></fieldset>
        <label class="f">Andre begrensninger<textarea data-f="pf" data-k="limits" maxlength="600" placeholder="For eksempel lite søvn eller skiftarbeid">${esc(d.limits)}</textarea></label><p class="muted small">Teksten blir en påminnelse i programmet. Appen kan ikke tolke den, så bruk valgene over for skader og øvelser.</p>
        <fieldset><legend>Gjelder noe av dette deg?</legend>${Object.entries(P.HEALTH).map(([k, v]) => `<label class="chk"><input type="checkbox" data-f="pfHealth" data-v="${k}" ${d.health.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}${d.health.length ? `<div class="card warn"><p>Snakk med lege før du starter.${d.health.includes('bryst') ? ' Ved brystsmerter nå ringer du 113.' : ''}</p><label class="chk"><input type="checkbox" data-f="pfCleared" ${d.cleared ? 'checked' : ''}>Legen har sagt at jeg kan trene</label>${e('cleared')}</div>` : ''}</fieldset>`,
      () => `${one('activity', 'Hverdagen utenom trening', P.ACTIVITY)}${one('meals', 'Måltider per dag', { 3: '3', 4: '4', 5: '5' })}${one('diet', 'Kosthold', M.DIETS)}${many('allergies', 'Tåler du ikke noe av dette?', M.ALLERGIES)}`,
    ];
    return `<div class="wrap"><section><div class="weeks" role="img" aria-label="Steg ${s + 1} av ${STEPS.length}">${STEPS.map((_, i) => `<span class="${i < s ? 'past' : i === s ? 'now' : ''}"></span>`).join('')}</div><h1 style="font-size:44px;margin-top:18px">${STEPS[s]}</h1>${s ? '' : '<p class="muted">Svarene brukes til å lage en faseplan og måltidsplan for deg. De lagres bare sammen med treningsdataene dine.</p>'}</section><section class="stack">${pages[s]()}</section>
    <section class="row">${s ? '<button class="btn" data-a="pfStep" data-d="-1">Tilbake</button>' : ''}<button class="btn main grow" data-a="${s === STEPS.length - 1 ? 'pfDone' : 'pfStep'}" data-d="1">${s < STEPS.length - 1 ? 'Neste' : plan() ? 'Lagre og oppdater planen' : 'Lag planen min'}</button></section>${s || profile() ? '' : `<button class="textbtn" style="margin-top:8px" data-a="pfSkip">Hopp over, og bruk ${program() ? 'programmet jeg har' : 'et ferdig program'}</button>`}</div>`;
  }
  const setStep = (n) => { if (ui.sub) ui.sub.step = n; else ui.step = n; render(); scrollTo(0, 0); };
  const step = () => ui.sub?.step ?? ui.step ?? 0;

  // ---------- Faseplan ----------
  const history = () => { const out = {}, from = L.addDays(L.iso(), -180); for (const l of store.all('logs')) if (l.type === 'strength' && l.finished && l.date >= from) for (const e of l.entries) if ((e.unit || 'reps') === 'reps') for (const s of L.doneSets(e)) if (s.kg > 0) out[e.ex] = Math.max(out[e.ex] || 0, L.e1rm(s.kg, Math.min(s.reps, 15))); return out; };
  const used = () => [...store.all('logs').flatMap((l) => (l.entries || []).filter((e) => L.doneSets(e).length).map((e) => e.ex)), ...(program()?.sessions || []).flatMap((s) => s.exercises.map((e) => e.ex))];
  const make = (p, f) => P.buildProgram(p, f, { history: history(), used: used() });
  const kcalText = (p, f, w, adj) => { const n = P.nutrition(p, f.kind, w, adj); return P.dietBlocked(p).length ? '' : `${n.kcal} kcal og ${n.protein} g protein per dag`; };
  const span = (d) => `${date(d.from)} – ${date(d.to, { day: 'numeric', month: 'short', year: 'numeric' })}`;

  function planSection() {
    const p = profile(), pl = plan();
    if (!p || !pl) return '<section class="card"><h2>Lag din egen plan</h2><p style="margin:8px 0 14px">Svar på noen spørsmål om deg, målet og eventuelle skader, så får du en plan på 5–10 faser.</p><button class="btn main wide" data-a="profile">Kom i gang</button></section>';
    const ds = P.phaseDates(pl, L.iso()), end = pl.phases.at(-1), lose = p.goal === 'fett' && !P.dietBlocked(p).length;
    return `<section><div class="row"><h2 class="grow">Planen din</h2><button class="btn" data-a="profile">Endre profil</button></div><p class="muted">${esc(P.GOALS[p.goal])}. ${pl.phases.length} faser, ${pl.phases.reduce((a, f) => a + f.weeks, 0)} uker.${lose ? ` ${end.endWeight <= p.target + 0.5 ? `Anslaget er ca. ${fmt(p.target)} kg når planen er ferdig.` : `Med trygt tempo er anslaget ${fmt(end.endWeight, 0)} kg når planen er ferdig. Resten tar du i neste plan.`}` : ''}</p>
    <div class="list" style="margin-top:12px">${pl.phases.map((f, i) => `<button class="item ${f.n === pl.current ? 'today' : ''}" data-a="phase" data-n="${f.n}"><span class="tag ${f.n < pl.current ? 'old' : ''}">${f.n}</span><span class="grow"><b style="font-weight:600">${esc(f.name)}</b><br><span class="muted small">${f.weeks} uker, ${span(ds[i])}</span></span><span class="muted small">${f.n === pl.current ? 'Nå' : lose && f.n > pl.current ? `ca. ${fmt(f.endWeight, 0)} kg` : ''}</span></button>`).join('')}</div>
    ${pl.current < pl.phases.length ? `<button class="btn ${pl.current ? '' : 'main'} wide" style="margin-top:12px" data-a="startPhase">Start fase ${pl.current + 1}</button>` : ''}<button class="textbtn" data-a="sources">Forskningen bak planen</button></section>`;
  }
  function phaseSheet(n) {
    const p = profile(), pl = plan(), f = pl.phases[n - 1], k = P.KINDS[f.kind], w = n > 1 && n > pl.current ? pl.phases[n - 2].endWeight : P.latestWeight(p, body());
    const mine = f.programId && store.get('programs', f.programId), q = mine || make(p, f), food = kcalText(p, f, w, n === pl.current ? pl.kcalAdj : 0);
    openSheet(`Fase ${n}: ${f.name}`, `<p>${esc(k.goal)}</p><table style="margin-top:10px"><tr><td>Lengde</td><td>${f.weeks} uker${k.deload ? ', den siste er deload' : ''}</td></tr><tr><td>Reps</td><td>${k.reps[0].join('–')} på hovedløft, ${k.reps[2].join('–')} på isolasjon</td></tr><tr><td>Innsats</td><td>Stopp med ${k.rir} reps til gode</td></tr><tr><td>Kondisjon</td><td>Ca. ${k.cardio} min per uke</td></tr>${food ? `<tr><td>Mat</td><td>${food}</td></tr>` : ''}</table>
    <div class="menu">${n === pl.current + 1 ? `<button class="btn main" data-a="startPhase">Start fase ${n}</button>` : ''}${n === pl.current && mine ? '<button class="btn" data-a="regen">Lag øktene på nytt fra profilen</button>' : ''}</div>
    <h3 style="margin:20px 0 8px">Økter</h3>${mine || n === pl.current + 1 ? '' : '<p class="muted small">Forslag. Øktene lages på nytt når fasen starter, med vekten og formen du har da.</p>'}<div class="prog" style="margin-top:8px">${q.sessions.map((s) => `<article><div class="ph ${s.color}"><h3>${esc(s.name)}</h3></div><ul>${exList(s)}</ul></article>`).join('')}</div><h3 style="margin:20px 0 0">Hvorfor</h3>${why(P.phaseEvidence(p, f))}`);
  }
  /** Foreslått start: denne uken hvis minst halvparten av treningsdagene gjenstår, ellers neste mandag. */
  const soon = (p) => p.days.filter((d) => d >= L.weekday(L.iso())).length >= p.days.length / 2;
  /** Lager øktene for neste fase og gjør programmet aktivt. */
  function begin(q, pl, when) {
    const today = L.iso(), next = clone(pl), g = next.phases[pl.current], prog = make(q, g), a = active(); prog.startDate = L.addDays(L.monday(today), when);
    Object.assign(g, { from: prog.startDate, programId: prog.id }); next.current = g.n; next.kcalAdj = 0; delete next.adjusted;
    if (a && !L.logSets(a)) store.remove('logs', a.id); // en påbegynt økt uten sett
    put(next); activate(prog); return g;
  }
  /** Har du en plan, men ikke noe program, lages øktene. Det retter også profiler fylt ut i v0.3 og eldre. */
  function ensure() {
    const p = profile(), pl = plan(); if (!store.ready || program() || !p || !pl) return false;
    const at = pl.current ? { ...pl, current: pl.current - 1 } : pl, from = pl.phases[pl.current - 1]?.from; begin(p, at, soon(p) ? 0 : 7);
    if (from) { const q = clone(program()), z = clone(plan()); q.startDate = from; z.phases[z.current - 1].from = from; store.put('programs', q); put(z); }
    return true;
  }
  function readySheet(before) {
    const p = profile(), pl = plan(), f = pl.phases[0], prog = program(), n = P.nutrition(p, f.kind, P.latestWeight(p, body())), stop = P.dietBlocked(p).length, later = prog.startDate > L.iso();
    openSheet('Planen din er klar', `<p style="margin-top:6px">${esc(P.GOALS[p.goal])}: ${pl.phases.length} faser over ${pl.phases.reduce((a, x) => a + x.weeks, 0)} uker. Du starter med ${esc(f.name.toLowerCase())}${later ? ` mandag ${date(prog.startDate, { day: 'numeric', month: 'long' })}` : ' denne uken'}.</p>
    <h3 style="margin:20px 0 8px">Treningsprogram</h3><div class="list">${prog.schedule.A.map((d, i) => { const s = prog.sessions.find((y) => y.id === d.id); return s ? `<div class="item"><span class="day">${DAYS[i]}</span><span class="dot ${s.color}"></span><span class="grow">${esc(s.name)}</span><span class="muted small">${s.exercises.length} øvelser</span></div>` : ''; }).join('')}</div>
    <h3 style="margin:20px 0 8px">Kostholdsplan</h3>${stop ? '<p>Du har oppgitt en helsetilstand som gjør at maten bør planlegges sammen med lege eller klinisk ernæringsfysiolog.</p>' : `<p>${n.kcal} kcal per dag, med ${n.protein} g protein, ${n.carb} g karbo og ${n.fat} g fett. Du får måltider for sju dager og en handleliste.</p>`}
    <div class="menu"><button class="btn main" data-a="showProgram">Se programmet</button>${stop ? '' : '<button class="btn" data-a="showFood">Se måltidene</button>'}</div>${before ? `<p class="muted small" style="margin-top:14px">${esc(before)} ligger fortsatt under Aktivt program, hvis du vil bytte tilbake.</p>` : ''}`);
  }
  function startSheet() {
    const p = profile(), pl = plan(), f = pl.phases[pl.current], today = L.iso(), a = active();
    openSheet(`Start fase ${f.n}`, `<form style="margin-top:12px"><p>${esc(f.name)}, ${f.weeks} uker. ${pl.current ? 'Sjekk inn først, så tilpasses fasen.' : 'Programmet du bruker nå blir liggende, og du kan bytte tilbake.'}</p><label class="f">Vekt nå (kg)<input name="kg" inputmode="decimal" value="${esc(fmt(P.latestWeight(p, body())))}"></label>
    ${p.injuries.map((i, j) => `<label class="f">${P.INJURIES[i.area].name}, verste smerte siste uke<select name="pain${j}">${Array.from({ length: 11 }, (_, v) => `<option ${v === i.pain ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}
    <label class="f">Når starter du?<select name="when"><option value="0" ${soon(p) ? 'selected' : ''}>Denne uken</option><option value="7" ${soon(p) ? '' : 'selected'}>Mandag ${date(L.addDays(L.monday(today), 7))}</option></select></label><button class="btn main">Start fasen</button></form>`, (v) => {
      if (a && L.logSets(a)) return err(`Fullfør eller forkast ${a.name} først.`);
      const kg = num(v.kg); if (!(kg >= 40 && kg <= 250)) return err('Skriv vekten i kg, mellom 40 og 250.');
      const q = clone(p), next = clone(pl); q.weight = kg; q.injuries.forEach((i, j) => { i.pain = +v['pain' + j]; if (pl.current) i.fresh = false; });
      next.phases = P.buildPhases(q, { count: q.phases && Math.max(q.phases, pl.current + 1), done: pl.phases.slice(0, pl.current), weight: kg });
      const old = store.get('body', today); store.put('body', { waist: null, ...old, id: today, date: today, kg });
      put(q); const g = begin(q, next, +v.when); closeSheet(); go(null, 'idag'); toast(g.kind !== f.kind ? `${g.name} er lagt inn først, på grunn av smertene` : `Fase ${g.n} er i gang`);
    });
  }
  const sourcesSheet = () => openSheet('Forskningen bak planen', `<p style="margin-top:8px">Planen bygger på disse artiklene i PubMed. Sammendragene er lest, ikke alle artiklene i sin helhet.</p><ul class="src">${links(Object.keys(EVIDENCE))}</ul><h3 style="margin:22px 0 8px">Dette er praktiske valg</h3><p>Forskningen gir ikke noe fasitsvar her:</p><ul class="plain">${PRACTICAL.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p style="margin-top:14px">Planen erstatter ikke lege, fysioterapeut eller ernæringsfysiolog.</p>`);

  // ---------- Hjem ----------
  function homeCard(p) {
    const pl = plan(); if (!pl) return '';
    if (!pl.current) return '<section class="card"><h2>Planen din er klar</h2><p style="margin:8px 0 14px">Se gjennom fasene, og start fase 1 når du er klar.</p><div class="row wrapd"><button class="btn main grow" data-a="startPhase">Start fase 1</button><button class="btn" data-a="tab" data-id="program">Se planen</button></div></section>';
    return p.planPhase === pl.current ? '' : `<section class="card"><p>Du bruker et program utenfor planen. Du er i fase ${pl.current} av ${pl.phases.length}.</p><button class="textbtn" data-a="tab" data-id="program">Se planen</button></section>`;
  }
  /** Tekst og knapp når en fase i planen er ferdig. */
  function phaseEnd(p) {
    const pl = plan(); if (!pl || !p.planPhase || p.planPhase !== pl.current) return null;
    const n = pl.phases[pl.current]; return n ? { text: `Neste er fase ${n.n}: ${n.name}. Sjekk inn med vekt og form, så tilpasses fasen.`, btn: `<button class="btn grow" data-a="startPhase">Start fase ${n.n}</button>` } : { text: 'Du har fullført hele planen. Oppdater profilen, så lages en ny.', btn: '<button class="btn grow" data-a="newPlan">Lag ny plan</button>' };
  }

  // ---------- Mat ----------
  const foodNow = () => { const p = profile(), pl = plan(), f = pl.phases[Math.max(0, pl.current - 1)]; const w = P.latestWeight(p, body()); return { p, pl, f, w, n: P.nutrition(p, f.kind, w, pl.kcalAdj) }; };
  function foodView() {
    const head = '<section><h1 style="font-size:44px">Mat</h1>';
    if (!profile() || !plan()) return `<div class="wrap">${head}<p style="margin:12px 0 16px">Måltidsplanen regnes ut fra vekt, høyde, alder, aktivitet og mål. Fyll ut profilen først.</p><button class="btn main wide" data-a="profile">Fyll ut profilen</button></section></div>`;
    const { p, pl, f, w, n } = foodNow(), stop = P.dietBlocked(p);
    if (stop.length) return `<div class="wrap">${head}<p style="margin-top:12px">Du har oppgitt ${esc(stop.join(' og '))}. Da lager ikke appen kalorimål eller måltidsplan, fordi rådene må tilpasses deg av lege eller klinisk ernæringsfysiolog.</p></section></div>`;
    const day = ui.day ?? L.weekday(L.iso()), d = M.dayPlan(p, n, day, pl.swaps), c = P.weightCheck(p, pl, body(), L.iso()), t = d.total;
    const rate = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), 2)} kg`;
    return `<div class="wrap">${head}<p class="muted">Fase ${f.n}: ${esc(f.name)}. Regnet fra ${fmt(w, 1)} kg.</p><div class="kpi four"><div><b>${n.kcal}</b><span>kcal</span></div><div><b>${n.protein}</b><span>g protein</span></div><div><b>${n.carb}</b><span>g karbo</span></div><div><b>${n.fat}</b><span>g fett</span></div></div>
    <p class="small muted">${n.delta < -50 ? `${-n.delta} kcal under anslått forbruk, ca. ${fmt(-n.kgPerWeek, 1)} kg ned i uken.` : n.delta > 50 ? `${n.delta} kcal over anslått forbruk.` : 'Omtrent det du forbruker.'} Tallene er et startpunkt og justeres etter vekten din.</p></section>
    ${c ? `<section class="card"><h3>Vekten din</h3><p style="margin:6px 0">Du endrer ${rate(c.rate)} i uken. ${Math.abs(c.want) < 0.05 ? 'Planen er stabil vekt.' : `Planen er ${rate(c.want)}.`}</p>${c.adjust ? `<button class="btn main wide" data-a="adjust" data-n="${c.adjust}">${c.adjust > 0 ? 'Øk' : 'Senk'} med ${Math.abs(c.adjust)} kcal per dag</button>` : '<p>Det passer med målet, så maten er uendret.</p>'}</section>` : '<section class="card row"><p class="grow">Logg vekten minst én gang i uken. Etter to uker og tre målinger kan appen justere kaloriene.</p><button class="btn" data-a="body">Logg vekt</button></section>'}
    <section><div class="chips days">${DAYS.map((x, i) => `<button data-a="foodDay" data-n="${i}" aria-pressed="${i === day}">${x}</button>`).join('')}</div>
    ${d.meals.map((m) => `<article class="card"><div class="row"><div class="grow"><span class="muted small">${M.SLOTS[m.slot]}</span><h3>${esc(m.recipe.name)}</h3></div>${m.count > 1 ? `<button class="btn" data-a="swapMeal" data-k="${day}-${m.slot}" data-n="${(m.pick + 1) % m.count}" aria-label="Bytt ${esc(m.recipe.name)}">Bytt</button>` : ''}</div><ul class="food">${m.items.map(([id, g]) => `<li><span>${esc(M.FOODS[id][0])}</span><b>${id === 'egg' ? `${count(Math.round(g / 60), 'stk', 'stk')}` : g + ' g'}</b></li>`).join('')}</ul><p class="small">${esc(m.recipe.how)}</p><p class="small muted" style="margin-top:6px">${Math.round(m.sum.kcal)} kcal, ${Math.round(m.sum.p)} g protein, ${Math.round(m.sum.c)} g karbo, ${Math.round(m.sum.f)} g fett</p></article>`).join('')}
    <p style="margin-top:14px"><b>Hele dagen:</b> ${Math.round(t.kcal)} kcal, ${Math.round(t.p)} g protein, ${Math.round(t.c)} g karbo og ${Math.round(t.f)} g fett.</p><button class="btn wide" style="margin-top:14px" data-a="shop">Handleliste for uken</button></section>
    <section><h2>Hvorfor</h2>${why(['hvile', f.kind === 'kutt' || n.delta < -100 ? 'proteinkutt' : 'protein', 'maaltid', ...(n.delta < -100 ? ['underskudd', 'tempo'] : n.delta > 100 ? ['overskudd'] : []), ...((p.health || []).length ? [] : ['kreatin'])])}<p class="small muted" style="margin-top:14px">Næringsinnholdet er fra Matvaretabellen. Proteinpulver og ferdigvarer varierer, så sjekk pakken, særlig ved allergi.</p></section></div>`;
  }

  // ---------- Handlinger ----------
  const toggle = (list, v) => (list.includes(v) ? list.filter((y) => y !== v) : [...list, v]);
  const actions = {
    profile: () => { closeSheet(); $('#toast').hidden = true; ui.tried = false; go({ v: 'profile', step: 0 }); },
    pfStep: (d) => { const at = step(), bad = P.validate(draft()), stop = +d.d > 0 && Object.keys(bad).some((k) => FIELD_STEP[k] === at); ui.tried = stop; if (stop) { render(); $('.bad')?.scrollIntoView({ block: 'center' }); } else setStep(at + +d.d); },
    pfOne: (d) => edit((p) => { p[d.k] = NUMBERS.includes(d.k) ? +d.v : d.v; }, true),
    pfMany: (d) => edit((p) => { p[d.k] = toggle(p[d.k], d.k === 'days' ? +d.v : d.v); }, true),
    pfInjury: (d) => edit((p) => { p.injuries = p.injuries.some((i) => i.area === d.v) ? p.injuries.filter((i) => i.area !== d.v) : [...p.injuries, { area: d.v, pain: 3, fresh: false, note: '' }]; }, true),
    pfDrop: (d) => edit((p) => p[d.k].splice(+d.i, 1), true),
    pfLift: () => pickExercise('Hvilken øvelse?', (ex) => edit((p) => { if (!p.lifts.some((l) => l.ex === ex)) p.lifts.push({ ex, kg: null, reps: null }); }, true)),
    pfAvoid: () => pickExercise('Unngå øvelse', (ex) => edit((p) => { if (!p.avoid.includes(ex)) p.avoid.push(ex); }, true)),
    pfSkip: () => { put({ ...(get('app') || {}), id: 'app', skipProfile: true }); ui.sub = null; render(); if (program()) toast('Du finner profilen under Program'); },
    pfDone: () => {
      const d = draft(), bad = Object.keys(P.validate(d)); if (bad.length) { ui.tried = true; return setStep(Math.min(...bad.map((k) => FIELD_STEP[k]))); }
      const p = { ...d, id: 'profil' }, pl = plan(), today = L.iso(); put(p); store.remove('settings', 'profil-utkast');
      const old = store.get('body', today); if (old?.kg !== p.weight || (p.waist && old?.waist !== p.waist)) store.put('body', { id: today, date: today, kg: p.weight, waist: p.waist || old?.waist || null });
      if (pl?.current && !ui.sub?.fresh) { put({ ...pl, swaps: {}, phases: P.buildPhases(p, { count: p.phases && Math.max(p.phases, pl.current), done: pl.phases.slice(0, pl.current), weight: p.weight }) }); toast('Profilen er lagret, og fasene som kommer er oppdatert'); } else {
        const before = program()?.name, a = active(), busy = a && L.logSets(a); put(P.createPlan(p, today));
        if (!busy) { begin(p, plan(), soon(p) ? 0 : 7); ui.tried = false; ui.step = 0; go(null, 'program'); return readySheet(before); }
        toast(`Planen er klar. Fullfør ${a.name}, og start fase 1`);
      }
      ui.tried = false; ui.step = 0; go(null, 'program');
    },
    phase: (d) => phaseSheet(+d.n), startPhase: startSheet, sources: sourcesSheet,
    showProgram: () => { closeSheet(); go(null, 'program'); }, showFood: () => { closeSheet(); go(null, 'mat'); },
    startNow: () => { const q = clone(program()), pl = clone(plan() || {}), f = pl.phases?.[pl.current - 1]; q.startDate = L.monday(L.iso()); store.put('programs', q); if (f?.programId === q.id) { f.from = q.startDate; put(pl); } render(); },
    newPlan: () => { actions.profile(); ui.sub.fresh = true; },
    regen: () => confirmSheet('Lage øktene på nytt?', 'Endringer du har gjort i øktene i denne fasen blir erstattet. Loggen beholdes.', 'Lag på nytt', () => {
      const pl = plan(), f = pl.phases[pl.current - 1], old = clone(store.get('programs', f.programId)), q = make(profile(), f); store.put('programs', { ...q, id: old.id, startDate: old.startDate }); render(); toast('Øktene er laget på nytt', 'Angre', () => { store.put('programs', old); render(); });
    }),
    foodDay: (d) => { ui.day = +d.n; render(); },
    swapMeal: (d) => { const pl = plan(); put({ ...pl, swaps: { ...pl.swaps, [d.k]: +d.n } }); render(); },
    adjust: (d) => { const pl = plan(); put({ ...pl, kcalAdj: Math.max(-450, Math.min(450, pl.kcalAdj + +d.n)), adjusted: L.iso() }); render(); toast('Kalorimålet er oppdatert'); },
    shop: () => { const { p, pl, n } = foodNow(); openSheet('Handleliste for uken', `<p class="muted small" style="margin-top:6px">For én person i sju dager. Vektene er rå eller tørre varer.</p><ul class="food" style="margin-top:10px">${M.shopping(p, n, pl.swaps).map(([id, g]) => `<li><span>${esc(M.FOODS[id][0])}</span><b>${id === 'egg' ? Math.ceil(g / 60) + ' stk' : g >= 1000 ? fmt(g / 1000, 1) + ' kg' : g + ' g'}</b></li>`).join('')}</ul>`); },
  };
  const inputs = {
    pf: (d, v) => edit((p) => { p[d.k] = NUMBERS.includes(d.k) ? (d.k === 'phases' ? +v : num(v)) : v; }),
    pfList: (d, v, el) => { edit((p) => { p[d.k][+d.i][d.p] = d.p === 'note' ? v : num(v); }); if (d.p === 'pain') $('output', el.parentElement).textContent = v; },
  };
  const changes = {
    pfFresh: (d, v, el) => edit((p) => { p.injuries[+d.i].fresh = el.checked; }), pfCleared: (d, v, el) => edit((p) => { p.cleared = el.checked; }),
    pfHealth: (d, v, el) => edit((p) => { p.health = el.checked ? [...p.health, d.v] : p.health.filter((y) => y !== d.v); if (!p.health.length) p.cleared = false; }, true),
  };
  return { wanted, ensure, profileView, planSection, homeCard, phaseEnd, foodView, actions, inputs, changes };
}
