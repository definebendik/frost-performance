// Fase 9, brukt som eksempelprogram i testene.
import { GROUPS, LIBRARY } from '../js/library.js';

export { GROUPS, LIBRARY };

// '+' foran = supersett med øvelsen over.
const ses = (id, name, color, rows) => ({
  id, name, color,
  exercises: rows.map(([ex, sets, min, max], i) => ({
    id: `${id}-${i + 1}`, ex: ex.replace('+', ''), ss: ex[0] === '+', sets, min, max,
  })),
});
const S = (id) => ({ type: 'session', id });
const Z = (label) => ({ type: 'cardio', label });
const H = (label) => ({ type: 'rest', label });

export const fase9 = () => ({
  id: 'fase-9',
  name: 'Fase 9',
  subtitle: 'Recomposition – muskelbygging, fettreduksjon og form',
  weeks: 8,
  deloadWeek: 8,
  startDate: null,
  oddWeek: 'A',
  rest: 90,
  schedule: {
    A: [S('upper'), Z('Sone 2, 45–60 min'), S('lower'), H('Hvile / mobilitet'), S('full-body'), Z('Sone 2, 45–60 min'), H('Hvile / rolig aktivitet')],
    B: [S('push'), Z('Sone 2, 45 min'), S('pull'), H('Hvile / mobilitet'), S('legs'), S('upper-hypertrophy'), Z('Sone 2, 45–60 min')],
  },
  sessions: [
    ses('upper', 'Upper', 'green', [
      ['skra-hantelpress', 3, 6, 10], ['+bryststottet-roing', 3, 8, 12],
      ['nedtrekk-noytralt', 3, 10, 12], ['+kabel-sidehev', 3, 15, 20],
      ['brystpress-maskin', 2, 10, 12], ['+reverse-pec-deck', 2, 15, 20],
      ['triceps-pushdown', 2, 12, 15], ['+kabelcurl', 2, 12, 15]]),
    ses('lower', 'Lower', 'blue', [
      ['belt-squat', 3, 8, 12], ['+sissy-squat', 2, 12, 15],
      ['sittende-larcurl', 3, 10, 15], ['+rumensk-hantelmark', 3, 8, 12],
      ['hip-thrust', 2, 10, 12], ['+sittende-tahev', 2, 15, 20],
      ['cable-crunch', 3, 12, 15]]),
    ses('full-body', 'Full Body', 'purple', [
      ['skra-brystpress', 3, 10, 12], ['+kabelroing', 2, 10, 12],
      ['leg-extension', 2, 15, 20], ['+sittende-larcurl', 2, 12, 15],
      ['kabel-sidehev', 2, 15, 20], ['+triceps-overhead', 2, 12, 15],
      ['rygghev', 2, 12, 15]]),
    ses('push', 'Push', 'orange', [
      ['skra-hantelpress', 3, 6, 10], ['+kabel-fly-lav-hoy', 2, 12, 15],
      ['sittende-skulderpress', 2, 8, 12], ['+kabel-sidehev', 4, 15, 20],
      ['triceps-overhead', 3, 10, 15]]),
    ses('pull', 'Pull', 'blue', [
      ['nedtrekk-noytralt', 3, 8, 12], ['+bryststottet-roing', 3, 8, 12],
      ['enarms-kabelroing', 2, 10, 15], ['+straight-arm-pulldown', 2, 12, 15],
      ['reverse-pec-deck', 3, 15, 20], ['+preacher-curl', 3, 10, 12],
      ['kabelcurl', 2, 12, 15]]),
    ses('legs', 'Legs', 'green', [
      ['belt-squat', 3, 8, 12], ['+sissy-squat', 2, 12, 15],
      ['sittende-larcurl', 3, 10, 15], ['+rumensk-hantelmark', 3, 8, 12],
      ['rygghev', 2, 12, 15], ['+sittende-tahev', 2, 15, 20],
      ['hengende-kneloft', 3, 12, 15]]),
    ses('upper-hypertrophy', 'Upper Hypertrophy', 'purple', [
      ['skra-brystpress', 3, 10, 12], ['+kabel-fly', 2, 15, 20],
      ['kabel-sidehev', 4, 15, 25], ['+reverse-pec-deck', 2, 15, 20],
      ['bryststottet-roing', 2, 12, 15], ['+hantelcurl', 3, 10, 15],
      ['triceps-pushdown', 3, 12, 15], ['ab-wheel', 2, 8, 12]]),
  ],
  notes: [
    { title: 'Mål', text: 'Lavere fettprosent (midje ned)\nMer muskel og definisjon\nBevare styrken\nBedre kondisjon og form\nMer energi og overskudd' },
    { title: 'Intensitet', text: 'RIR 1–2, siste sett 0–1\nPauser 60–120 sek\nØk repetisjoner før du øker vekt\nHold god teknikk og muskelkontakt' },
    { title: 'Progresjon', text: 'Uke 1–2: tilvenning, teknikk, moderat belastning\nUke 3–4: øk reps/vekt gradvis\nUke 5–6: høyeste produktive belastning\nUke 7: videre progresjon hvis overskudd\nUke 8: deload (−30–40 % volum)' },
    { title: 'Kardio', text: 'Sone 2: 45–60 min (løping, sykkel, ellipse)\nEventuell 3. økt: 30–45 min rolig løp/gange\nHold jevn, moderat intensitet\nIntervaller kan legges inn etter 2–3 uker' },
    { title: 'Kosthold', text: '2 800–2 900 kcal per dag\nProtein 200–220 g\nFett 80–90 g\nKarbohydrat 300–330 g\nKaloriunderskudd 300–500 kcal\nVektnedgang 0,25–0,5 kg per uke' },
    { title: 'Supplement', text: 'Kreatin monohydrat 5 g daglig\nOmega-3 (EPA/DHA) 2–3 g\nMagnesium (glycinat) 200–400 mg\nSink 15–30 mg\nVitamin D3 2 000–4 000 IE ved behov\nVitamin K2 100–200 µg' },
    { title: 'Forventet utvikling', text: 'Vekt: −2 til −4 kg\nMidje: −3 til −6 cm\nBedre definisjon og fylde i overkropp' },
    { title: 'Nøkkelprinsipper', text: 'Bruk supersett for høyere intensitet og tidsbruk\nKombiner push + pull, og bein + skuldre\nPrioriter kvalitet, muskelkontakt og progresjon\n2–3 lengre kardioøkter for fettforbrenning og form\nSøvn 7–9 t, stresskontroll og jevn restitusjon' },
  ],
});
