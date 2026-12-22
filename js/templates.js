// Programmer og rutiner fra onepagerne. Alt kopieres inn når det tas i bruk, så malene endres aldri.
import { parse } from './library.js';
import { fase9 } from './data.js';

const ses = (id, name, color, info, text) => ({ id, name, color, info, exercises: parse(id, text) });
const R = (label = 'Hvile') => ({ type: 'rest', label });
const C = (label) => ({ type: 'cardio', label });
const week = (...days) => days.map((d) => (typeof d === 'string' ? { type: 'session', id: d } : d));
const prog = (id, kind, name, subtitle, weeks, deloadWeek, days, sessions, notes, rest = 90) => ({
  id, kind, name, subtitle, weeks, deloadWeek, ab: false, oddWeek: 'A', startDate: null, rest,
  schedule: { A: days, B: days.map((d) => ({ ...d })) }, sessions,
  notes: Object.entries(notes).map(([title, text]) => ({ title, text })),
});

const WARM = (x) => `Oppvarming (10–15 min):\n5 min baklengs gange på mølle\nAkilles-program (kort)\n${x}`;
const WARM6 = (x, after) => `Oppvarming (10–15 min):\n5 min lett kondisjon\n${x}\nAktiveringssett\n\nEtter økten: ${after}`;
const BEIN = 'Øk belastningen med 5–10 % per uke bare når alle tre stemmer:\nIngen smerte over 2–3/10 under økten\nIngen økt hevelse eller halting samme dag\nLeggen føles lik eller bedre morgenen etter';
const RIR = '0: klarer ikke flere\n1: 1 rep igjen\n2: 2 reps igjen\n3: 3 reps igjen\n4+: mer enn 4 reps igjen';
const SUNDAY = 'A. Upper pump: 2–3 øvelser, 3 sett hver, 12–20 reps\nB. Aktiv restitusjon: 30–60 min sone 2, mobilitet, akilles-program og pust\nC. Fri dag';
const PROG34 = 'Øk repetisjoner innenfor området først\nNår du treffer øvre reps på alle sett med god teknikk og RIR 1–2, øk vekten med 2,5–5 %\nHold øktene korte, fokuserte og effektive\nDeload hver 4.–6. uke: −10–15 % volum eller belastning\nDårlig søvn eller stress: reduser belastningen';
const KOST = '2 900 kcal per dag\nProtein 210 g\nFett 85 g\nKarbohydrat 324 g';
const ONS = 'Sone 2, 40–45 min + mobilitet';

export const TEMPLATES = [
  { ...fase9(), kind: 'Faser' },
  prog('fase-8', 'Faser', 'Fase 8', 'Hypertrophy & Lean – mer muskel, mindre fett', 8, 4,
    week('push', 'lower-a', C(ONS), 'pull', 'lower-b', 'upper-pump', C('Sone 2, 45–60 min')), [
      ses('push', 'Push', 'green', '', `skra-hantelpress 3x6-10
brystpress-maskin 3x10-12
kabel-fly-lav-hoy 3x12-15
sittende-skulderpress 2x8-12
kabel-sidehev 4x15-20
triceps-pushdown 3x12-15
cable-crunch 3x12-15`),
      ses('lower-a', 'Lower A', 'blue', '', `belt-squat 4x8-12
sissy-squat 2x12-15
leg-extension 3x15-20
sittende-larcurl 3x10-15
hip-thrust 3x10-12
staende-tahev 3x12-20
pallof-press 3x12 side`),
      ses('pull', 'Pull', 'purple', '', `nedtrekk-noytralt 3x8-12
bryststottet-roing 3x8-12
enarms-kabelroing 3x10-15
straight-arm-pulldown 2x12-15
reverse-pec-deck 3x15-20
hantelcurl 3x10-12
kabelcurl 2x12-15`),
      ses('lower-b', 'Lower B', 'orange', '', `rumensk-markloft 3x8-12
bulgarsk-utfall 2x10-12
liggende-larcurl 4x10-15
rygghev 3x12-15
glute-bridge 2x12-15 | Eller hip thrust
sittende-tahev 3x15-20
hengende-kneloft 3x12-15`),
      ses('upper-pump', 'Upper Pump', 'green', 'Etter økten: sone 2, 25–30 min', `skra-brystpress 3x10-12
kabel-fly 2x15-20
kabel-sidehev 4x15-25 | Kabel eller hantel
rear-delt-fly 3x15-20
kabelcurl 3x12-15
triceps-pushdown 3x12-15
ab-wheel 3x8-12`),
    ], {
      Mål: 'Redusere fett (midje ned)\nØke muskelvolum og fylde\nBeholde styrke\nBedre proporsjoner (bryst, skuldre, rygg)\nLeddvennlig og bærekraftig',
      'Progresjon og intensitet': 'RIR 1–2 på de fleste sett\n6–10 reps på hovedøvelser, 10–15 på sekundære, 15–20 på isolasjon\nØk repetisjoner først, deretter vekt\nKontrollert tempo (2–3 sek eksentrisk)\nIkke failure på alle sett\nDeload i uke 4 (−30–40 % volum)\nNy progresjon fra uke 5–8',
      Kondisjon: 'Sone 2: 120–150 min per uke\nOnsdag 40–45 min, lørdag 25–30 min, søndag 45–60 min\n8 000–10 000 skritt per dag\nOnsdag også: mobilitet 8–10 min, akilles-program 2–3 runder og eventuelt lett kjerne',
      Kosthold: KOST + '\nModerat underskudd, 300–400 kcal',
    }),
  prog('fase-7', 'Faser', 'Fase 7', 'Recomposition – mindre fett og mer muskel', 12, null,
    week('push', 'lower-a', C('Sone 2, 40–50 min + mobilitet'), 'pull', 'lower-b', 'upper-pump', C('Valgfri sone 2, 30–45 min')), [
      ses('push', 'Push', 'green', '', `skra-hantelpress 4x6-10
brystpress-maskin 3x8-12
sittende-skulderpress 3x6-10
kabel-sidehev 3x12-15
kabel-fly 2x12-15 | Eller pec deck
triceps-pushdown 3x10-12
triceps-overhead 2x12-15`),
      ses('lower-a', 'Lower A', 'blue', '', `belt-squat 4x6-10
leg-extension 4x10-15
sissy-squat 3x8-12
sittende-larcurl 2x12-15
staende-tahev 4x12-15
pallof-press 3x12 side`),
      ses('pull', 'Pull', 'purple', '', `nedtrekk-noytralt 4x6-10
bryststottet-roing 3x8-12
reverse-pec-deck 3x12-15
hantelcurl 3x8-12
hammercurl 2x10-12
triceps-pushdown 2x12-15`),
      ses('lower-b', 'Lower B', 'orange', '', `rumensk-markloft 4x6-10
liggende-larcurl 3x10-15
hip-thrust 3x8-12
gaende-utfall 2x10 side
sittende-tahev 3x12-15
hengende-kneloft 3x12-15`),
      ses('upper-pump', 'Upper Pump', 'green', '', `hantelpress 3x8-12
kabel-fly 3x12-15
kabelroing 3x10-12
kabel-sidehev 3x15-20 | Kabel eller hantel
kabelcurl 2x12-15
triceps-tau 2x12-15
face-pull 2x15-20`),
    ], {
      'Progresjon og intensitet': 'RIR 1–2\n+1–2 reps, eller +2,5–5 % vekt når du treffer øvre rep-intervall\nHold teknikk og full bevegelsesbane\nFailure bare på siste sett av utvalgte isolasjonsøvelser\nDeload hver 4.–6. uke ved behov',
      Kondisjon: 'Sone 2: 120–150 min per uke\nOnsdag 40–50 min, pluss to valgfrie økter på 30–45 min\n8 000–10 000 skritt per dag\nOnsdag også: mobilitet 8–10 min og akilles-program 2–3 runder',
      Kosthold: KOST,
      'Måltidsplan (eksempel)': '11:00 Frokost: 6 egg, havregryn 60 g, bær 100 g (670 kcal)\n14:00 Lunsj: kylling/kjøtt 200 g, ris/potet 150 g, grønnsaker 200 g, olivenolje 10 g (650 kcal)\n17:30 Etter trening: proteinshake 40 g, banan, havregryn 40 g (390 kcal)\n20:00 Middag: kjøtt/fisk 400 g, potet/ris 200 g, grønnsaker 200 g, smør/olivenolje 10 g (880 kcal)\nKveld: gresk yoghurt 300 g, bær 100 g, nøtter 15 g (310 kcal)',
      'Justering ved behov': 'Følg vekten om morgenen, som 7-dagers snitt\nMål: −0,25–0,5 kg per uke\nStår vekten stille i 2–3 uker: reduser med 150–200 kcal eller øk aktiviteten 10–15 min\nFaller styrken eller energien: behold kaloriene og prioriter søvn',
    }),
  prog('fase-6', 'Faser', 'Fase 6', 'Strength × Hypertrophy – tyngre belastning, mer muskler', 8, null,
    week('push', 'lower-a', C('Sone 2, 45–60 min + mobilitet'), 'pull', 'lower-b', 'upper-pump', C('Aktiv restitusjon, 45–60 min')), [
      ses('push', 'Push', 'green', WARM6('Dynamisk skuldermobilitet', 'sone 2, 15–20 min'), `skra-hantelpress 4x6-8
+ab-wheel 3x8-12
konvergerende-brystpress 4x6-8
+cable-crunch 3x10-15
kabel-fly-lav-hoy 3x10-12
+dead-bug 3x10-15
sittende-skulderpress 3x6-8
kabel-sidehev 3x12-15
triceps-overhead 3x10-12`),
      ses('lower-a', 'Lower A', 'blue', WARM6('Hofte- og ankelmobilitet', 'akilles og mobilitet, 10–15 min'), `belt-squat 4x6-8 | Tung hovedøvelse
sissy-squat 3x8-12
leg-extension 3x10-12
sittende-larcurl 3x8-10
hip-thrust 3x6-8
staende-tahev 4x10-15
copenhagen-plank 3x20-40 side`),
      ses('pull', 'Pull', 'purple', WARM6('Skulder- og brystryggmobilitet', 'sone 2, 10–15 min (valgfritt)'), `nedtrekk-noytralt 4x6-8
+hengende-kneloft 3x10-15
t-bar-roing 4x6-8
+pallof-press 3x10-12 side
enarms-kabelroing 3x8-10
straight-arm-pulldown 3x10-12
reverse-pec-deck 3x12-15
preacher-curl 3x8-10
kabelcurl 2x10-12
triceps-pushdown 3x10-12`),
      ses('lower-b', 'Lower B', 'orange', WARM6('Hofte- og ankelmobilitet', 'sone 2, 15–20 min (sykkel/ellipse)'), `rumensk-markloft 4x6-8
bulgarsk-utfall 3x8-10
liggende-larcurl 3x8-10
leg-extension 4x10-12
rygghev 3x10-15
sittende-tahev 4x10-15
kabel-kickback 3x12-15`),
      ses('upper-pump', 'Upper Pump + Core', 'green', 'Core-sirkelen til slutt går i 3 runder.\nEtter økten: sone 2, 20–30 min (valgfritt)', `skra-brystpress 3x8-10
kabel-fly 3x10-12
kabel-sidehev 3x12-15
rear-delt-fly 3x12-15
hantelcurl 3x10-12
triceps-pushdown 3x10-12
cable-crunch 3x12-15
+sideplanke 3x30-45
+hollow-hold 3x30-45`),
    ], {
      Prinsipper: '5–8 reps på hovedøvelser, 8–10 på sammensatte, 10–15 på isolasjon\nRIR 1–2, sjelden failure\n2–3 sek kontrollert senkefase\nFull bevegelse og god teknikk',
      '8-ukers progresjon': 'Uke 1: bygge fundament, RIR 2–3, 8–10 / 12–15 reps\nUke 2: øk belastning, RIR 2, 6–10 / 10–15, volum +5–10 %\nUke 3: større volum, RIR 1–2, 6–8 / 10–15\nUke 4: konsolider, RIR 1–2, 6–8 / 10–15\nUke 5: valgfri deload, −10–15 % volum eller belastning\nUke 6: ny oppbygging, RIR 2, 5–8 / 10–15\nUke 7: topp volum, RIR 1–2, 5–8 / 10–15, volum +5–10 %\nUke 8: testuke, RIR 1, 5–8 / 10–15',
      Kondisjon: '150–180 min sone 2 per uke, fordelt på 3–4 økter\n60–70 % av makspuls, snakketempo\nKan deles i økter på 20–40 min',
      'RIR-skala': RIR,
    }),
  prog('fase-5', 'Faser', 'Fase 5', 'Løp og styrke – balanse og progresjon', 8, null,
    week('styrke-a', C('Intervall, 6–7 km: 1 km rolig, 5 × 1 km, 1 km rolig'), R('Hvile / lett aktivitet'), 'styrke-b', C('Rolig løp, 5–6 km'), C('Langtur, 10 km'), R('Hvile / mobilitet')), [
      ses('styrke-a', 'Styrke A', 'blue', 'Maks 85 % belastning og 1–2 RIR på alle øvelser.', `kneboy 3x6-10
benkpress 3x6-10
kabelroing 3x6-10
rumensk-markloft 3x6-10
militaerpress 3x6-10
pull-up 3x6-10 | Eller nedtrekk
gaende-utfall 3x6-10
planke 3x30-60`),
      ses('styrke-b', 'Styrke B', 'blue', 'Maks 85 % belastning og 1–2 RIR på alle øvelser.', `markloft 3x6-12
skra-hantelpress 3x6-12
bulgarsk-utfall 3x6-12
enarms-hantelroing 3x6-12
hantel-sidehev 3x6-12
face-pull 3x6-12
hip-thrust 3x6-12
ab-wheel 3x6-12`),
    ], {
      'Intervall, 6–7 km': '1 km rolig oppvarming\n5 × 1 km i kontrollert hardt tempo (ca. 85 % innsats)\n2 min rolig jogg mellom dragene\n1 km rolig nedjogg',
      'Rolig løp, 5–6 km': 'Behagelig snakketempo (65–75 % av maks)\nFokus på flyt og lav puls',
      'Langtur, 10 km': 'Rolig og jevnt tempo (70–75 % av maks)\nIkke stress med tid\nSkal føles kontrollert',
      Prinsipper: 'Ingen maksøkter\nFokus på teknikk og kvalitet\nBygg gradvis, og juster etter dagsformen\n5–10 min mobilitet etter øktene',
    }),
  prog('fase-4', 'Faser', 'Fase 4', 'Hypertrophy & Longevity – mer muskelmasse, mer trykk', 8, null,
    week('push', 'lower-a', 'pull', R(), 'upper-volume', 'lower-b', R('Valgfri: pump, sone 2 eller fri')), [
      ses('push', 'Push', 'green', WARM('Dynamisk skulder- og hoftemobilitet'), `skra-benkpress 4x6-10
hantelpress 4x8-12
kabel-fly 3x12-15
dips 3x8-12 | Brystfokus
sittende-skulderpress 3x8-12 | Maskin eller hantler
kabel-sidehev 4x12-20
triceps-pushdown 3x10-15`),
      ses('lower-a', 'Lower A', 'blue', WARM('Dynamisk skulder- og hoftemobilitet') + '\n\nEtter økten: hele akilles-programmet', `belt-squat 4x8-12
leg-extension 4x10-15
sittende-larcurl 4x10-15
hip-thrust 3x8-12
staende-tahev 3x12-20`),
      ses('pull', 'Pull', 'green', WARM('Dynamisk skulder- og hoftemobilitet'), `chin-up 4x6-10 | Eller pull-up
kabelroing 4x8-12
nedtrekk-bredt 4x8-12
enarms-hantelroing 3x10-12
face-pull 3x15-20
hantelcurl 3x10-15
hammercurl 2x12-15 | 2–3 sett`),
      ses('upper-volume', 'Upper Volume', 'purple', WARM('Dynamisk skulder- og hoftemobilitet'), `skra-hantelpress 3x8-12
pec-deck 3x12-15
kabel-sidehev 4x12-20
rear-delt-fly 3x15-20
kabel-fly-lav-hoy 3x12-15
triceps-overhead 3x10-15
ez-bar-curl 3x10-15`),
      ses('lower-b', 'Lower B', 'orange', WARM('Dynamisk skulder- og hoftemobilitet') + '\n\nEtter økten: hele akilles-programmet', `belt-squat 3x12-15
leg-extension 3x15-20 | RIR 0–1, siste sett med intensitetsteknikk
liggende-larcurl 4x10-15
rumensk-markloft 3x8-12 | RIR 2
kabel-kickback 3x15-20
sittende-tahev 3x15-20`),
    ], {
      Prinsipper: '8–15 reps på baseøvelser, 10–20 på isolasjon\nRIR 1–2 (siste sett på isolasjon kan kjøres til 0–1)\n2–3 sek kontrollert senkefase\nFull strekk og god muskelkontakt',
      Progresjon: PROG34, 'Økning på bein og legg': BEIN, 'Valgfri søndag': SUNDAY, 'RIR-skala': RIR,
    }),
  prog('fase-3', 'Faser', 'Fase 3', 'Hypertrophy & Longevity – bredde, bakside og skadefri', 8, null,
    week('push', 'lower-a', 'pull', R(), 'upper-volume', 'lower-b', R('Valgfri: pump, sone 2 eller fri')), [
      ses('push', 'Push', 'green', WARM('Dynamisk skuldermobilitet'), `skra-hantelpress 4x8-10
brystpress-maskin 3x10-12
kabel-fly-lav-hoy 3x12-15
sittende-skulderpress 3x8-10 | Maskin eller hantler
kabel-sidehev 4x15-20
triceps-pushdown 3x12-15
triceps-overhead 2x12-15`),
      ses('lower-a', 'Lower A', 'blue', WARM('Hofte- og ankelmobilitet') + '\n\nEtter økten: hele akilles-programmet', `belt-squat 4x8-12 | Alternativ: pendulum squat, Smith squat til boks eller goblet squat
leg-extension 4x12-15
sittende-larcurl 3x10-12
hip-thrust 4x8-12
staende-tahev 4x12-20`),
      ses('pull', 'Pull', 'green', WARM('Skulder- og brystryggmobilitet'), `kabelroing 4x8-10
nedtrekk-bredt 4x8-10
bryststottet-roing 3x10-12
face-pull 3x15-20
reverse-pec-deck 3x15-20
hantelcurl 3x10-12
hammercurl 2x12-15 | 2–3 sett`),
      ses('upper-volume', 'Upper Volume', 'purple', WARM('Skuldermobilitet'), `skra-smith-press 4x10-12
pec-deck 3x15
kabel-fly-lav-hoy 3x15-20
kabel-sidehev 4x15-20
kabelroing 3x12
triceps-pushdown 3x12-15
+hantelcurl 3x12-15`),
      ses('lower-b', 'Lower B', 'orange', WARM('Hofte- og ankelmobilitet'), `rumensk-markloft 4x8-12
liggende-larcurl 4x10-12
glute-bridge 3x12-15 | Eller lett hip thrust
kabel-kickback 3x15-20
copenhagen-plank 3x20-30 side
sittende-tahev 4x15-20`),
    ], {
      Prinsipper: '8–15 reps (legg 12–20)\nRIR 1–3 på de fleste sett\n2–3 sek kontrollert senkefase\nFull strekk og god muskelkontakt',
      Progresjon: PROG34, 'Økning på legg og bein': BEIN, 'Valgfri søndag': SUNDAY, 'RIR-skala': RIR,
    }),
  prog('fase-2', 'Faser', 'Fase 2', 'Estetikk og robusthet', 4, null,
    week('push', 'lower-a', 'pull', C('Sone 2, 30–45 min + mobilitet'), 'upper-volume', 'lower-b', R('Valgfri: pump, sone 2 eller fri')), [
      ses('push', 'Push', 'green', WARM('Dynamisk skuldermobilitet'), `skra-hantelpress 4x8-10
brystpress-maskin 3x10-12
kabel-fly-lav-hoy 3x12-15
sittende-skulderpress 3x8-10
hantel-sidehev 4x15-20
triceps-pushdown 3x12
triceps-overhead 2x12`),
      ses('lower-a', 'Lower A', 'blue', WARM('Start rolig, se «Gradvis progresjon» i programmet'), `belt-squat 3x12-15 | Start med 30–40 % av normal belastning
hack-squat 2x10-12 | 2–3 sett, start med 30–40 % av normal belastning
leg-extension 3x15
sittende-larcurl 3x12
hip-thrust 3x10`),
      ses('pull', 'Pull', 'green', WARM('Skuldermobilitet'), `kabelroing 4x8-10
nedtrekk-bredt 4x8-10
bryststottet-roing 3x10-12
face-pull 3x15
reverse-pec-deck 3x15
hammercurl 3x12`),
      ses('upper-volume', 'Upper Volume', 'green', WARM('Skuldermobilitet'), `skra-smith-press 4x10-12
pec-deck 3x12-15
kabel-fly-lav-hoy 3x15
hantel-sidehev 4x15-20
kabelroing 3x12
triceps-tau 3x12
+hantelcurl 3x12`),
      ses('lower-b', 'Lower B', 'blue', WARM('Start rolig, se «Gradvis progresjon» i programmet'), `rumensk-markloft 3x8-10 | Start med 40 % av normal belastning
bulgarsk-utfall 2x10 | 2–3 sett, start med kroppsvekt eller lett manual
liggende-larcurl 3x12
copenhagen-plank 3x20-30 side
pallof-press 3x12 side
sittende-tahev 3x15 | Lett belastning`),
    ], {
      Prinsipper: '8–15 reps\nRIR 2–3 (2–1 på isolasjon)\n3 sek kontrollert senkefase\nFull strekk og god muskelkontakt',
      'Gradvis progresjon, bein og legg': 'Uke 1: 30–40 %, tilvenning og teknikk\nUke 2: 50–60 %, bygge toleranse\nUke 3: 65–75 %, bygge styrke og volum\nUke 4: 75–85 %, nærme seg normal belastning\nØk bare uten hevelse, halting eller smerte over 2–3/10, og med god kontroll på øvelsene\nEtter uke 4: øk 5–10 % per uke mot normal arbeidsvekt',
      'Valgfri søndag': SUNDAY,
    }),
  prog('leg-recovery', 'Faser', 'Leg Recovery', 'Chest Priority – hold formen, bygg overkropp, beskytt legg', 3, null,
    week('upper-strength', C('Aktiv restitusjon og mobilitet'), 'lower', 'upper-hypertrophy', R('Hvile, mobilitet og kjerne'), 'posterior', R('Fri / rolig aktivitet')), [
      ses('upper-strength', 'Upper Strength', 'blue', 'Oppvarming:\n5–10 min rolig cardio (romaskin/sykkel)\n5–8 min dynamisk mobilitet\nLette aktiveringssett\nGradvis opp på arbeidsvekter', `skra-hantelpress 4x6-10
kabelroing 4x6-10
sittende-skulderpress 4x6-10
nedtrekk-bredt 4x6-10
hantel-sidehev 3x12-15
hantelcurl 3x10-12
triceps-pushdown 3x10-12`),
      ses('lower', 'Lower', 'blue', 'Quads og hamstrings uten å belaste leggen.\nStopp øvelsen hvis du kjenner noe i leggen. Ingen smerte over 3/10.', `leg-extension 5x12-20 | 2–3 sek ned, 1 sek opp, hold på toppen
sittende-larcurl 5x12-15 | 2 sek ned, 1 sek opp
liggende-larcurl 3x12-15 | 2 sek ned, 1 sek opp
hip-thrust 4x8-12 | Hvis smertefri. 2 sek ned, 1 sek opp, klem på toppen
glute-bridge 3x12-15 | Alternativ til hip thrust. Hold 2 sek på toppen`),
      ses('upper-hypertrophy', 'Upper Hypertrophy', 'blue', '', `brystpress-maskin 4x10-15
kabel-fly-lav-hoy 3x12-15 | 3–4 sett
pec-deck 3x12-15
kabelroing-bred 3x10-15 | 3–4 sett
face-pull 3x15-20
reverse-pec-deck 3x15-20
hantelcurl 3x10-15
+triceps-pushdown 3x10-15`),
      ses('posterior', 'Posterior Chain', 'blue', 'Hofteekstensjon og bakside lår uten belastning på leggen.', `hip-thrust 4x8-12 | 2 sek ned, 1 sek opp
rumensk-markloft 3x8-15 | Lett, hvis smertefri. 3 sek ned, 1 sek opp
sittende-larcurl 3x10-15
kabel-kickback 3x12-15 side
copenhagen-plank 3x20-30 side | Hvis lysken tillater`),
    ], {
      Prinsipper: 'Ingen smerte over 3/10 under eller etter trening\nRIR 2–3 på de fleste sett\nKontrollerte bevegelser og god teknikk\nProgresjon i små steg hver uke',
      'Ikke gjør nå': 'Beinpress (frarådet av kiropraktor)\nKnebøy, utfall, bulgarsk splittbøy\nHopp, sprint, tunge tåhev\nFarmer walk, step-ups',
      '3 ukers progresjon': 'Uke 1: finn riktig belastning, RIR 3, ingen smerte i leggen\nUke 2: øk vekten 2,5–5 % eller 1–2 reps per sett, legg til 5–10 min sone 2 2–3 ganger\nUke 3: samme eller +1 vekt, test baklengs gange 5–10 min hvis smertefritt',
    }),
  prog('deload', 'Deload og helkropp', 'Deload-uke', 'Aktiv restitusjon og overskudd, 5–7 dager', 1, null,
    week('push', 'lower-a', C('Rolig cardio, 25–35 min + mobilitet'), 'pull', 'lower-b', C('Valgfri rolig tur, 30–45 min'), R('Hvile / reset')), [
      ses('push', 'Push', 'green', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `skra-hantelpress 3x8-10
brystpress-maskin 2x10-12
sittende-skulderpress 2x10
kabel-sidehev 2x15 | Kabel eller hantel
triceps-pushdown 2x12`),
      ses('lower-a', 'Lower A', 'blue', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `belt-squat 3x8-10
leg-extension 2x12-15
sittende-larcurl 2x12
staende-tahev 2x12-15
copenhagen-plank 2x20-30 side`),
      ses('pull', 'Pull', 'purple', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `nedtrekk-noytralt 3x8-10
bryststottet-roing 2x10 | 2–3 sett
reverse-pec-deck 2x15
hantelcurl 2x12 | Hantel eller kabel
triceps-pushdown 2x12`),
      ses('lower-b', 'Lower B', 'orange', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `hip-thrust 3x8-10
rumensk-markloft 2x10 | Lett
rygghev 2x12-15
pallof-press 2x10 side
dead-bug 2x10 side`),
    ].map((s) => ({ ...s, deload: true })), {
      'Prinsipper for deload': 'Samme øvelser og struktur\nCa. 70–80 % av vanlig vekt\n30–40 % færre sett\nRIR 4–5, ingen failure eller dropsett\nHold treningsfrekvensen (4–5 økter)\nØktene tar 30–45 min',
      'Veien videre': 'Uke 1: øk til ca. 80–90 % av vanlig volum og vekt\nUke 2: full belastning og progresjon igjen\nFølg med på energi, søvn, leddfølelse, kroppsvekt og midjemål',
      'Kosthold og søvn': 'Protein 180–220 g per dag\nSpis normalt, og ikke start en hard diett denne uken\n2–3 liter vann med salt/mineraler\n7–9 timer søvn og fast leggetid',
    }),
  prog('atletisk-helkropp', 'Deload og helkropp', 'Atletisk helkroppsuke', 'Styrke, arbeidskapasitet og funksjonell form', 8, null,
    week('posterior', 'sirkel', C('Romaskin: 6 × 500 m raskt, 3 min lett roing mellom'), 'unilateral', 'kapasitet', C('Aktiv restitusjon: 20–40 min gåtur eller sykkel'), R()), [
      ses('posterior', 'Styrke / posterior', 'blue', 'Oppvarming: 8–10 min rolig roing eller gange', `hip-thrust 4x6-10
enarms-hantelroing 3x10 side
brystpress-maskin 3x8-12
dead-bug 3x8 side`),
      ses('sirkel', 'Funksjonell sirkel', 'purple', 'Sirkel: 3–4 runder, 60–90 sek pause ved behov.', `box-squat 3x10
+pull-up 3x8-10 | Eller nedtrekk
+push-up 3x10-15
+kettlebell-swing 3x12
+utfall-bakover 3x8-10 side`),
      ses('unilateral', 'Styrke / unilateral', 'blue', '', `bulgarsk-utfall 4x6-8 side | Med hantler
hip-thrust 3x8-12
sittende-skulderpress 3x8-10 | Med hantler
push-up 3x8-20 | Stopp før teknikken svikter`),
      ses('kapasitet', 'Arbeidskapasitet', 'orange', '', `farmers-carry 4x30-40
step-up 3x8 side | Eller utfall bakover
trx-roing 3x10
planke 3x30-45`),
    ], {
      'Intervall på romaskin': 'Oppvarming: 8–10 min rolig roing\n6 × 500 m i raskt tempo\n3 min aktiv pause med lett roing\n5–10 min rolig avslutning',
      'Aktiv restitusjon': '20–40 min rolig gåtur eller lett sykkel\n5–10 min mobilitet for hofte, rygg og ankler\nLett tøying og bevegelighet',
      Progresjon: 'Når alle sett er solide, øk belastningen litt eller legg til 1 repetisjon\nHold 1–3 reps i reserve\nFokus på god teknikk og full bevegelsesbane',
    }),
  prog('kneprogram', 'Rehab', 'Kneprogram', 'Rehab og prestér – bygg sterke knær', 8, null,
    week('kne', R(), 'kne', R(), 'kne', R(), R()), [
      ses('kne', 'Knestyrke', 'blue', 'De tre første øvelsene er oppvarming (5 min).', `baklengs-gange 1x2
tibialis-raise 2x20
tahev 2x20
poliquin-step-up 3x12 side
atg-split-squat 3x8-10 side
spanish-squat 3x30-45
reverse-sled-drag 5x30-60
nordic-hamstring 3x5
staende-tahev 3x15-20`),
    ], { Reglene: 'Tren 2–3 ganger per uke\nIkke tren gjennom smerte\nØk belastningen gradvis\nKvalitet før vekt', Hver_dag: 'Rutinen «Knevedlikehold» tar 5 minutter og ligger under I dag.' }, 60),
  prog('kneplager', 'Rehab', 'Kneplager', '2 hovedøvelser – enkelt, effektivt, bærekraftig', 12, null,
    week('kneplager', R(), 'kneplager', R(), 'kneplager', R(), R()), [
      ses('kneplager', 'Kneplager', 'blue', 'Litt ubehag kan være ok. Skarp eller økende knesmerte er ikke målet.', `tibialis-raise 3x15-25
baklengs-gange 1x3-5`),
    ], {
      'Fire faser': 'Uke 1–2, ro og kontroll: finn smertefri bevegelse, lett belastning\nUke 3–4, bygg vanen: øk repetisjoner og tid på mølle til 3–5 min\nUke 5–8, øk belastning: flere reps eller sett, mer tid og hastighet på mølle\nUke 9 og videre: tilpass til aktivitet og mål, 2–4 ganger per uke',
      Hyppighet: '3–5 ganger per uke. Legg inn flere dager i ukeplanen hvis du vil.',
    }, 60),
  prog('leggskade', 'Rehab', 'Leggskade-rehab', 'Tilbake til normal gange, full styrke og normal aktivitet', 12, null,
    week('fase-1', 'fase-1', 'fase-1', 'fase-1', 'fase-1', 'fase-1', 'fase-1'), [
      ses('fase-1', 'Fase 1: akutt', 'blue', 'Ca. dag 0–7. Gjøres 3–5 ganger daglig.\nLegg beinet høyt når du hviler hvis det er hevelse.\nIkke tøy hardt, masser skaden, løp, hopp eller ta tunge tåhev.', `ankelpump 1x20
ankelrotasjon 1x10 | 10 hver vei
sittende-knestrekk 1x10-15
gange 1x5-10 | Korte turer flere ganger daglig, så normalt gangmønster som mulig`),
      ses('fase-2', 'Fase 2: aktivere leggen', 'blue', 'Når vanlig gange er komfortabel.\nIngen aggressiv tøying. Alt skal være smertefritt til lett ubehag (0–3/10).', `sittende-tahev 3x12-15
isometrisk-tahev 5x10
vektforskyvning 2x10
leggstrekk 3x20-30`),
      ses('fase-3', 'Fase 3: bygge styrke', 'green', 'Når du går normalt uten tydelig smerte eller hevelse.', `tahev 3x12
sittende-tahev 3x15 | Legg eventuelt lett vekt på kneet etter hvert
step-up 3x8-10
balanse 3x20-30`),
      ses('fase-4', 'Fase 4: full funksjon', 'green', 'Når du har god kontroll og styrke.', `staende-tahev 3x8-12 | Øk gradvis med ryggsekk eller manualer
step-up 3x10
step-down 3x8
gange-motbakke 1x10-15`),
    ], {
      'Søk lege ved tegn på blodpropp': 'Økende ensidig hevelse i leggen\nVarme, rødhet eller mørkere hud\nØkende ømhet eller dunkende smerte\n\nRing 113 ved plutselig tungpust, brystsmerter eller hoste med blod.',
      Smerteregelen: '0–2/10: fullfør øvelsen\n3/10: akseptabelt hvis det ikke øker under eller etter økten\n4+/10: reduser belastningen\nSkarp eller stikkende smerte: stopp øvelsen\nEr leggen verre eller mer hoven neste morgen, var belastningen for høy',
      'Gå til neste fase når du': 'Går raskt uten smerte\nGår i trapper normalt\nGjør 20–25 kontrollerte tåhev på to bein\nGjør 10–15 tåhev på skadet bein\nHar omtrent lik bevegelighet i begge ankler\nIkke har økende hevelse etter trening\n\nBytt økt i ukeplanen når du går til neste fase.',
      Hyppighet: 'Styrkeøvelser: 3–5 dager i uken\nBevegelighet og ankelpump: 3–5 ganger daglig\nGange: daglig, flere korte turer',
    }, 60),
];
// Rehab-økter får forsiktigere forslag om vekt.
for (const t of TEMPLATES) if (t.kind === 'Rehab') for (const s of t.sessions) s.gentle = true;
for (const t of TEMPLATES) for (const n of t.notes) n.title = n.title.replace('_', ' ');

const rut = (id, name, info, text) => ({ ...ses(id, name, 'grey', info, text), routine: true, gentle: true });
export const ROUTINES = [
  rut('rutine-akilles', 'Akilles-program', 'Daglig, 10–15 min. Ingen smerte over 3/10.', `tahev 3x15-20
knee-to-wall 3x10 side
foam-roller-legg 1x1-2
sittende-tahev 3x15-20
eksentrisk-tahev 3x12 side`),
  rut('rutine-hofter', 'Hofter og mobilitet', 'Daglig.', `couch-stretch 1x60-120 side
hofte-90-90 1x60-120 side
baklengs-gange 1x5-10
diafragmapust 1x2-5`),
  rut('rutine-kne', 'Knevedlikehold', 'Daglig, 5 minutter.', `tibialis-raise 2x25
tahev 2x25
baklengs-gange 1x2
dyp-squat-hold 1x60`),
  rut('rutine-core', 'Core-sirkel', '3 runder.', `cable-crunch 3x12-15
+sideplanke 3x30-45
+hollow-hold 3x30-45`),
  rut('rutine-mobilitet', 'Kort mobilitet', '5–10 min.', `couch-stretch 2x60 side
hofte-90-90 1x60-120
glute-stretch 2x60 side
heng-i-stang 1x30-60`),
];
