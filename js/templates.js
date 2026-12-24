// Ferdige programmer med hvert sitt fokus, og korte rutiner. Alt kopieres inn når det tas i bruk, så malene endres aldri.
import { parse } from './library.js';

const ses = (id, name, color, info, text) => ({ id, name, color, info, exercises: parse(id, text) });
const R = (label = 'Hvile') => ({ type: 'rest', label });
const C = (label) => ({ type: 'cardio', label });
const week = (...days) => days.map((d) => (typeof d === 'string' ? { type: 'session', id: d } : d));
const prog = (id, kind, name, subtitle, weeks, deloadWeek, days, sessions, notes, rest = 90) => ({
  id, kind, name, subtitle, weeks, deloadWeek, ab: false, oddWeek: 'A', startDate: null, rest,
  schedule: { A: days, B: days.map((d) => ({ ...d })) }, sessions,
  notes: Object.entries(notes).map(([title, text]) => ({ title, text })),
});

const PROGRESJON = 'Øk repetisjoner innenfor området først\nNår alle settene er på toppen med god teknikk, øk vekten og begynn nederst igjen\nHold 1–2 reps i reserve på de fleste settene\nSøvn eller form dårligere enn vanlig: behold vekten';

export const TEMPLATES = [
  prog('hele-kroppen-fem-dager', 'Bygg muskler', 'Fem dager, hele kroppen', 'Jevn muskelvekst med mye volum, for deg som trener ofte', 8, 4,
    week('press', 'larfokus', C('Sone 2, 40–45 min + mobilitet'), 'trekk', 'bakside', 'pump', R()), [
      ses('press', 'Press', 'green', '', `skra-hantelpress 3x6-10
brystpress-maskin 3x10-12
sittende-skulderpress 3x8-12
kabel-sidehev 3x15-20
triceps-pushdown 3x12-15
cable-crunch 3x12-15`),
      ses('larfokus', 'Forside lår', 'blue', '', `hack-squat 4x8-12
leg-extension 3x12-15
gaende-utfall 2x10-12 side
sittende-larcurl 3x10-15
staende-tahev 3x12-20`),
      ses('trekk', 'Trekk', 'purple', '', `nedtrekk-noytralt 3x8-12
bryststottet-roing 3x8-12
enarms-kabelroing 2x10-15
reverse-pec-deck 3x15-20
hantelcurl 3x10-12
hengende-kneloft 3x10-15`),
      ses('bakside', 'Bakside og sete', 'orange', '', `rumensk-markloft 3x8-12
hip-thrust 3x8-12
liggende-larcurl 3x10-15
bulgarsk-utfall 2x10-12 side
sittende-tahev 3x15-20`),
      ses('pump', 'Overkropp, lett og mange reps', 'green', '', `kabel-fly 3x15-20
kabelroing 3x12-15
+kabel-sidehev 3x15-20
kabelcurl 3x12-15
+triceps-tau 3x12-15`),
    ], { Fokus: 'Alle store muskelgrupper får arbeid to ganger i uken\nTre dager overkropp og to dager bein', Progresjon: PROGRESJON }),
  prog('v-form', 'Bygg muskler', 'V-form', 'Bred rygg og runde skuldre, med vedlikehold av resten', 8, 8,
    week('bredde', 'bein', R(), 'skuldre', 'tykkelse', C('Valgfri sone 2, 30–45 min'), R()), [
      ses('bredde', 'Ryggbredde', 'purple', '', `pull-up 4x6-10 | Eller nedtrekk
nedtrekk-bredt 3x8-12
straight-arm-pulldown 3x12-15
kabel-sidehev 4x12-20
hammercurl 3x10-12`),
      ses('bein', 'Bein, vedlikehold', 'blue', '', `belt-squat 4x8-12
rumensk-hantelmark 3x8-12
leg-extension 2x12-15
liggende-larcurl 3x10-15
staende-tahev 3x12-20`),
      ses('skuldre', 'Skuldre og bryst', 'orange', '', `skulderpress-maskin 4x8-12
hantel-sidehev 4x12-20
skra-smith-press 3x8-12
rear-delt-fly 3x15-20
triceps-overhead 3x10-15`),
      ses('tykkelse', 'Ryggtykkelse', 'purple', '', `t-bar-roing 4x6-10
kabelroing-bred 3x10-12
enarms-hantelroing 3x10-12 side
face-pull 3x15-20
+hantel-sidehev 3x15-20
preacher-curl 3x10-12`),
    ], { Fokus: 'Ryggen trenes to ganger i uken, først i bredden og så i tykkelsen\nSidehev ligger i tre av fire økter\nBein og bryst får nok til å holde formen', Progresjon: PROGRESJON }),
  prog('bryst-og-armer', 'Bygg muskler', 'Bryst og armer', 'Ekstra arbeid for bryst, biceps og triceps', 6, 6,
    week('bryst-tungt', 'bein', R(), 'rygg-biceps', R('Hvile eller rolig gange'), 'bryst-armer', R()), [
      ses('bryst-tungt', 'Bryst tungt', 'green', '', `benkpress 4x5-8
skra-hantelpress 3x8-10
dips 3x8-12 | Len deg litt frem
pec-deck 3x12-15
skullcrusher 3x8-12
triceps-pushdown 2x12-15`),
      ses('bein', 'Bein og kjerne', 'blue', '', `kneboy 3x6-10
sittende-larcurl 3x10-15
bulgarsk-utfall 2x10-12 side
sittende-tahev 3x12-20
ab-wheel 3x8-12`),
      ses('rygg-biceps', 'Rygg og biceps', 'purple', '', `chin-up 4x6-10 | Eller nedtrekk
kabelroing 4x8-12
reverse-pec-deck 3x15-20
ez-bar-curl 4x8-12
hammercurl 3x10-15`),
      ses('bryst-armer', 'Bryst og armer', 'orange', 'Armøvelsene går som supersett, så økten holder seg kort.', `konvergerende-brystpress 4x8-12
kabel-fly-lav-hoy 3x12-15
preacher-curl 3x10-12
+triceps-overhead 3x10-15
kabelcurl 3x12-15
+triceps-tau 3x12-15
kabel-sidehev 3x15-20`),
    ], { Fokus: 'Bryst og armer trenes to ganger i uken\nTungt først i uken, flere repetisjoner på slutten', Progresjon: PROGRESJON }),
  prog('bein-og-sete', 'Bygg muskler', 'Bein og sete', 'Tre beinøkter med ulik vinkel, og én økt for overkroppen', 8, 8,
    week('sete-tungt', 'overkropp', R(), 'forside', R('Hvile eller rolig gange'), 'sete-bakside', R()), [
      ses('sete-tungt', 'Sete tungt', 'orange', '', `hip-thrust 4x6-10
rumensk-markloft 3x6-10
gaende-utfall 3x10-12 side
kabel-kickback 3x12-15 side
sideplanke 3x30-45 side`),
      ses('overkropp', 'Overkropp', 'green', '', `hantelpress 4x8-12
nedtrekk-noytralt 4x8-12
sittende-skulderpress 3x8-12
+kabelroing 3x10-12
hantelcurl 2x10-15
+triceps-pushdown 2x10-15`),
      ses('forside', 'Forside lår', 'blue', '', `kneboy 4x6-10
beinpress 3x10-15
leg-extension 3x12-15
sissy-squat 2x10-15
staende-tahev 4x10-15`),
      ses('sete-bakside', 'Sete og bakside lår', 'purple', '', `bulgarsk-utfall 3x8-12 side | Len deg litt frem for mer sete
liggende-larcurl 4x10-15
glute-bridge 3x12-15
rygghev 3x12-15
sittende-tahev 3x15-20
copenhagen-plank 2x20-30 side`),
    ], { Fokus: 'Sete, lår og legger får det meste av volumet\nMinst én dag mellom de tunge beinøktene', Progresjon: PROGRESJON }),

  prog('tunge-loft', 'Bli sterkere', 'Tunge løft', 'Knebøy, benkpress og markløft med få repetisjoner', 8, 8,
    week('kneboy', R(), 'benk', R(), 'markloft', C('Valgfri rolig tur, 30–45 min'), R()), [
      ses('kneboy', 'Knebøydag', 'blue', 'Varm opp med 3–4 lettere sett før hovedløftet.', `kneboy 5x3-5
benkpress 3x6-8
rumensk-markloft 3x6-8
planke 3x30-60`),
      ses('benk', 'Benkdag', 'green', 'Varm opp med 3–4 lettere sett før hovedløftet.', `benkpress 5x3-5
kneboy 3x6-8 | Lettere enn på knebøydagen
stangroing 4x6-8
militaerpress 3x5-8`),
      ses('markloft', 'Markløftdag', 'orange', 'Varm opp med 3–4 lettere sett før hovedløftet.', `markloft 4x3-5
skra-benkpress 3x6-8
pull-up 4x5-8 | Eller nedtrekk
ab-wheel 3x8-12`),
    ], { Fokus: 'Hvert hovedløft har sin egen dag\nKnebøy og benkpress trenes to ganger i uken', Progresjon: 'Uke 1–2: finn vekter med 3 reps i reserve\nUke 3–7: øk med minste steg når alle settene er på toppen, og behold 1–2 reps i reserve\nUke 8: deload', Pauser: '3–5 minutter på hovedløftet\n2 minutter på resten', Sikkerhet: 'Bruk sikringsstenger eller en som sikrer\nAvslutt settet når teknikken svikter' }, 180),
  prog('tungt-og-volum', 'Bli sterkere', 'Tungt og volum', 'To tunge dager for styrke og to med volum for muskler', 8, 8,
    week('over-tung', 'under-tung', R(), 'over-volum', 'under-volum', C('Sone 2, 30–45 min'), R()), [
      ses('over-tung', 'Overkropp tung', 'green', 'Pause 2–3 minutter mellom settene.', `skra-benkpress 4x4-6
stangroing 4x4-6
militaerpress 3x5-8
nedtrekk-noytralt 3x6-8`),
      ses('under-tung', 'Underkropp tung', 'blue', 'Pause 2–3 minutter mellom settene.', `belt-squat 4x4-6
rumensk-markloft 4x5-8
hip-thrust 3x6-8
pallof-press 3x10-12 side`),
      ses('over-volum', 'Overkropp volum', 'purple', 'Pause 60–90 sekunder mellom settene.', `hantelpress 3x10-15
bryststottet-roing 3x10-15
kabel-fly 3x12-15
+face-pull 3x15-20
hantel-sidehev 4x12-20
kabelcurl 3x12-15
+triceps-overhead 3x12-15`),
      ses('under-volum', 'Underkropp volum', 'orange', 'Pause 60–90 sekunder mellom settene.', `pendulum-squat 3x10-15
gaende-utfall 3x10-12 side
sittende-larcurl 4x10-15
leg-extension 3x12-20
staende-tahev 4x10-15`),
    ], { Fokus: 'Samme muskler trenes tungt og med mange reps i samme uke\nBruk ulike øvelser på tung dag og volumdag', Progresjon: PROGRESJON }, 120),

  prog('slank-og-sterk', 'Form og kondisjon', 'Slank og sterk', 'Behold muskler i kaloriunderskudd, med tre helkroppsøkter og rolig kondisjon', 8, 5,
    week('helkropp-a', C('Sone 2, 45–60 min'), 'helkropp-b', C('Sone 2, 30–45 min'), 'helkropp-c', C('Sone 2, 45–60 min'), R()), [
      ses('helkropp-a', 'Helkropp A', 'green', '', `belt-squat 3x6-10
skra-hantelpress 3x6-10
+bryststottet-roing 3x8-12
sittende-larcurl 2x10-15
+kabel-sidehev 2x15-20
cable-crunch 3x12-15`),
      ses('helkropp-b', 'Helkropp B', 'blue', '', `rumensk-hantelmark 3x8-12
nedtrekk-bredt 3x8-12
+skulderpress-maskin 3x8-12
leg-extension 2x12-15
+hantelcurl 2x10-15
triceps-pushdown 2x12-15`),
      ses('helkropp-c', 'Helkropp C', 'purple', '', `hip-thrust 3x8-12
brystpress-maskin 3x8-12
+kabelroing 3x8-12
step-up 2x10-12 side
+rear-delt-fly 2x15-20
hengende-kneloft 3x10-15`),
    ], { Fokus: 'Hold vektene oppe, for det hjelper deg å beholde muskler når du går ned i vekt\nKondisjonen er rolig, så den ikke går ut over styrkeøktene', Progresjon: PROGRESJON, Mat: 'Fyll ut profilen, så regner appen ut kalorier og protein for deg.' }),
  prog('lop-og-styrke', 'Form og kondisjon', 'Løp og styrke', 'Tre løpeøkter og to styrkeøkter i uken', 8, null,
    week('styrke-a', C('Intervall, 6–7 km: 1 km rolig, 5 × 1 km, 1 km rolig'), R('Hvile / lett aktivitet'), 'styrke-b', C('Rolig løp, 5–6 km'), C('Langtur, 10 km'), R('Hvile / mobilitet')), [
      ses('styrke-a', 'Styrke A', 'blue', 'Hold 1–2 reps i reserve på alle øvelser.', `kneboy 3x5-8
benkpress 3x6-10
kabelroing 3x6-10
utfall-bakover 2x8-10 side
staende-tahev 3x8-12
planke 3x30-60`),
      ses('styrke-b', 'Styrke B', 'orange', 'Hold 1–2 reps i reserve på alle øvelser.', `markloft 3x5-6
step-up 3x8-10 side
militaerpress 3x6-10
pull-up 3x6-10 | Eller nedtrekk
eksentrisk-tahev 3x10-15 side
sideplanke 2x30-45 side`),
    ], {
      Fokus: 'Styrkeøktene støtter løpingen, med tunge løft, ettbensøvelser og legger',
      'Intervall, 6–7 km': '1 km rolig oppvarming\n5 × 1 km i kontrollert hardt tempo (ca. 85 % innsats)\n2 min rolig jogg mellom dragene\n1 km rolig nedjogg',
      'Rolig løp, 5–6 km': 'Behagelig snakketempo',
      'Langtur, 10 km': 'Rolig og jevnt tempo\nIkke stress med tid\nForkort turen hvis du ikke løper så langt fra før',
    }, 120),
  prog('atletisk-helkropp', 'Form og kondisjon', 'Atletisk helkropp', 'Styrke, sirkeltrening og bæring for allsidig form', 8, null,
    week('posterior', 'sirkel', C('Romaskin: 6 × 500 m raskt, 3 min lett roing mellom'), 'unilateral', 'kapasitet', C('Aktiv restitusjon: 20–40 min gåtur eller sykkel'), R()), [
      ses('posterior', 'Sete og rygg', 'blue', 'Oppvarming: 8–10 min rolig roing eller gange', `hip-thrust 4x6-10
enarms-hantelroing 3x10 side
brystpress-maskin 3x8-12
dead-bug 3x8 side`),
      ses('sirkel', 'Funksjonell sirkel', 'purple', 'Sirkel: 3–4 runder, 60–90 sek pause ved behov.', `box-squat 3x10
+pull-up 3x8-10 | Eller nedtrekk
+push-up 3x10-15
+kettlebell-swing 3x12
+utfall-bakover 3x8-10 side`),
      ses('unilateral', 'Ettbensstyrke', 'blue', '', `bulgarsk-utfall 4x6-8 side | Med hantler
hip-thrust 3x8-12
sittende-skulderpress 3x8-10 | Med hantler
push-up 3x8-20 | Stopp før teknikken svikter`),
      ses('kapasitet', 'Arbeidskapasitet', 'orange', '', `farmers-carry 4x30-40 | Gå rolig med rak rygg
step-up 3x8 side | Eller utfall bakover
trx-roing 3x10
planke 3x30-45`),
    ], {
      'Intervall på romaskin': 'Oppvarming: 8–10 min rolig roing\n6 × 500 m i raskt tempo\n3 min aktiv pause med lett roing\n5–10 min rolig avslutning',
      'Aktiv restitusjon': '20–40 min rolig gåtur eller lett sykkel\n5–10 min mobilitet for hofte, rygg og ankler\nLett tøying og bevegelighet',
      Progresjon: 'Når alle sett er solide, øk belastningen litt eller legg til 1 repetisjon\nHold 1–3 reps i reserve\nFokus på god teknikk og full bevegelsesbane',
    }),
  prog('kom-i-gang', 'Lite tid eller utstyr', 'Kom i gang', 'To enkle helkroppsøkter i uken for nybegynnere', 8, null,
    week('okt-a', R(), R('Hvile eller gåtur'), 'okt-b', R(), C('Rolig tur, 30 min'), R()), [
      ses('okt-a', 'Økt A', 'green', 'Velg vekter der du kunne tatt 3 reps til.', `goblet-squat 3x8-12
brystpress-maskin 3x8-12
kabelroing 3x8-12
sittende-larcurl 2x10-15
planke 2x20-40`),
      ses('okt-b', 'Økt B', 'blue', 'Velg vekter der du kunne tatt 3 reps til.', `beinpress 3x8-12
nedtrekk-bredt 3x8-12
skulderpress-maskin 3x8-12
rumensk-hantelmark 2x10-12
dead-bug 2x8-10 side`),
    ], { Fokus: 'Lær bevegelsene og få inn vanen\nTrykk på en øvelse for å se hvordan den gjøres', Progresjon: 'Uke 1–2: lette vekter og god teknikk\nEtterpå: øk vekten litt når alle settene er på toppen av området', 'Veien videre': 'Etter åtte uker kan du gå over til «30 minutter» eller et program med fire økter.' }),
  prog('tretti-minutter', 'Lite tid eller utstyr', '30 minutter', 'Tre korte økter med supersett, for travle uker', 8, null,
    week('kort-a', R(), 'kort-b', R(), 'kort-c', R(), R()), [
      ses('kort-a', 'Kort A', 'green', 'To øvelser etter hverandre, så pause i 60 sekunder.', `hack-squat 3x8-12
+hantelpress 3x8-12
enarms-kabelroing 3x10-12 side
+cable-crunch 3x12-15`),
      ses('kort-b', 'Kort B', 'blue', 'To øvelser etter hverandre, så pause i 60 sekunder.', `rumensk-hantelmark 3x8-12
+sittende-skulderpress 3x8-12
nedtrekk-noytralt 3x8-12
+utfall-bakover 3x8-12 side`),
      ses('kort-c', 'Kort C', 'orange', 'To øvelser etter hverandre, så pause i 60 sekunder.', `hip-thrust 3x8-12
+skra-brystpress 3x8-12
bryststottet-roing 3x8-12
+leg-extension 3x12-15`),
    ], { Fokus: 'Store øvelser som trener mye på kort tid\nØvelsene i et supersett bruker ulike muskler', Progresjon: PROGRESJON }, 60),
  prog('hjemme-med-hantler', 'Lite tid eller utstyr', 'Hjemme med hantler', 'Tre økter med et par hantler og en stol', 8, null,
    week('hjemme-a', R(), 'hjemme-b', R(), 'hjemme-c', C('Rask gange, 30–45 min'), R()), [
      ses('hjemme-a', 'Hjemme A', 'green', '', `goblet-squat 4x10-15
push-up 4x8-20 | Hendene på en stol gjør det lettere
enarms-hantelroing 4x8-15 side
hantel-sidehev 3x12-20
planke 3x30-60`),
      ses('hjemme-b', 'Hjemme B', 'blue', '', `rumensk-hantelmark 4x10-15
sittende-skulderpress 3x8-12 | Sitt på en stabil stol
utfall-bakover 3x10-15 side
hantelcurl 3x10-15
dead-bug 3x8-12 side`),
      ses('hjemme-c', 'Hjemme C', 'purple', '', `bulgarsk-utfall 3x8-15 side | Bakre fot på en stabil stol
enarms-hantelroing 4x10-15 side
push-up 3x8-20
glute-bridge 3x15-20 | Hantel over hoften
hammercurl 2x10-15
tahev 3x15-25`),
    ], { Fokus: 'Hele kroppen uten treningssenter', 'Når hantlene blir for lette': 'Ta flere repetisjoner\nSenk vekten på 3–4 sekunder\nTa en kort pause nederst i bevegelsen' }, 75),

  prog('tilbake-etter-pause', 'Rolig periode', 'Tilbake etter pause', 'Fire uker med gradvis økning etter ferie, sykdom eller lang pause', 4, null,
    week('rolig-a', R(), 'rolig-b', R(), 'rolig-c', C('Rolig tur, 30–45 min'), R()), [
      ses('rolig-a', 'Rolig A', 'green', 'Start med omtrent halvparten av det du løftet før.', `belt-squat 2x12-15
brystpress-maskin 2x12-15
kabelroing 2x12-15
sittende-larcurl 2x12-15
pallof-press 2x10-12 side`),
      ses('rolig-b', 'Rolig B', 'blue', 'Start med omtrent halvparten av det du løftet før.', `glute-bridge 2x12-15
nedtrekk-bredt 2x12-15
skulderpress-maskin 2x12-15
leg-extension 2x12-15
sittende-tahev 2x15-20`),
      ses('rolig-c', 'Rolig C', 'purple', 'Start med omtrent halvparten av det du løftet før.', `rumensk-hantelmark 2x12-15
skra-brystpress 2x12-15
bryststottet-roing 2x12-15
step-up 2x10-12 side
dead-bug 2x8-10 side`),
    ], { Fokus: 'Kom tilbake uten å bli unødvendig støl', 'Uke for uke': 'Uke 1: halv vekt og 4 reps i reserve\nUke 2: litt mer vekt, 3 reps i reserve\nUke 3: legg til ett sett på de tre første øvelsene\nUke 4: 2 reps i reserve\nEtterpå er du klar for et vanlig program', Helse: 'Har du vært syk eller skadet, avklar oppstarten med lege eller fysioterapeut.' }),
  prog('overkropp-med-rolige-bein', 'Rolig periode', 'Overkropp med rolige bein', 'Bygg overkroppen mens leggene får hvile', 3, null,
    week('upper-strength', C('Aktiv restitusjon og mobilitet'), 'lower', 'upper-hypertrophy', R('Hvile, mobilitet og kjerne'), 'posterior', R('Fri / rolig aktivitet')), [
      ses('upper-strength', 'Overkropp tung', 'blue', 'Oppvarming:\n5–10 min rolig cardio (romaskin/sykkel)\n5–8 min dynamisk mobilitet\nLette aktiveringssett\nGradvis opp på arbeidsvekter', `skra-hantelpress 4x6-10
kabelroing 4x6-10
sittende-skulderpress 4x6-10
nedtrekk-bredt 4x6-10
hantel-sidehev 3x12-15
hantelcurl 3x10-12
triceps-pushdown 3x10-12`),
      ses('lower', 'Lår og sete', 'blue', 'Quads og hamstrings uten å belaste leggen.\nStopp øvelsen hvis du kjenner noe i leggen. Ingen smerte over 3/10.', `leg-extension 5x12-20 | 2–3 sek ned, 1 sek opp, hold på toppen
sittende-larcurl 5x12-15 | 2 sek ned, 1 sek opp
liggende-larcurl 3x12-15 | 2 sek ned, 1 sek opp
hip-thrust 4x8-12 | Hvis smertefri. 2 sek ned, 1 sek opp, klem på toppen
glute-bridge 3x12-15 | Alternativ til hip thrust. Hold 2 sek på toppen`),
      ses('upper-hypertrophy', 'Overkropp volum', 'blue', '', `brystpress-maskin 4x10-15
kabel-fly-lav-hoy 3x12-15 | 3–4 sett
pec-deck 3x12-15
kabelroing-bred 3x10-15 | 3–4 sett
face-pull 3x15-20
reverse-pec-deck 3x15-20
hantelcurl 3x10-15
+triceps-pushdown 3x10-15`),
      ses('posterior', 'Sete og bakside', 'blue', 'Hofteekstensjon og bakside lår uten belastning på leggen.', `hip-thrust 4x8-12 | 2 sek ned, 1 sek opp
rumensk-markloft 3x8-15 | Lett, hvis smertefri. 3 sek ned, 1 sek opp
sittende-larcurl 3x10-15
kabel-kickback 3x12-15 side
copenhagen-plank 3x20-30 side | Hvis lysken tillater`),
    ], {
      Fokus: 'Brystet og ryggen får mest arbeid\nØvelsene for lår og sete belaster leggen lite',
      Prinsipper: 'Ingen smerte over 3/10 under eller etter trening\nRIR 2–3 på de fleste sett\nKontrollerte bevegelser og god teknikk\nProgresjon i små steg hver uke',
      'Ikke gjør nå': 'Beinpress\nKnebøy, utfall, bulgarsk splittbøy\nHopp, sprint, tunge tåhev\nFarmer walk, step-ups',
      '3 ukers progresjon': 'Uke 1: finn riktig belastning, RIR 3, ingen smerte i leggen\nUke 2: øk vekten 2,5–5 % eller 1–2 reps per sett, legg til 5–10 min sone 2 2–3 ganger\nUke 3: samme eller +1 vekt, test baklengs gange 5–10 min hvis smertefritt',
      Helse: 'Er leggen skadet, avklar treningen med lege eller fysioterapeut.',
    }),
  prog('deload', 'Rolig periode', 'Deload-uke', 'Aktiv restitusjon og overskudd, 5–7 dager', 1, null,
    week('push', 'lower-a', C('Rolig cardio, 25–35 min + mobilitet'), 'pull', 'lower-b', C('Valgfri rolig tur, 30–45 min'), R('Hvile / reset')), [
      ses('push', 'Press', 'green', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `skra-hantelpress 3x8-10
brystpress-maskin 2x10-12
sittende-skulderpress 2x10
kabel-sidehev 2x15 | Kabel eller hantel
triceps-pushdown 2x12`),
      ses('lower-a', 'Forside lår', 'blue', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `belt-squat 3x8-10
leg-extension 2x12-15
sittende-larcurl 2x12
staende-tahev 2x12-15
copenhagen-plank 2x20-30 side`),
      ses('pull', 'Trekk', 'purple', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `nedtrekk-noytralt 3x8-10
bryststottet-roing 2x10 | 2–3 sett
reverse-pec-deck 2x15
hantelcurl 2x12 | Hantel eller kabel
triceps-pushdown 2x12`),
      ses('lower-b', 'Bakside og sete', 'orange', 'Bruk 70–80 % av vanlig vekt og RIR 4–5.', `hip-thrust 3x8-10
rumensk-markloft 2x10 | Lett
rygghev 2x12-15
pallof-press 2x10 side
dead-bug 2x10 side`),
    ].map((s) => ({ ...s, deload: true })), {
      'Prinsipper for deload': 'Samme øvelser og struktur\nCa. 70–80 % av vanlig vekt\n30–40 % færre sett\nRIR 4–5, ingen failure eller dropsett\nHold treningsfrekvensen (4–5 økter)\nØktene tar 30–45 min',
      'Veien videre': 'Uke 1: øk til ca. 80–90 % av vanlig volum og vekt\nUke 2: full belastning og progresjon igjen\nFølg med på energi, søvn, leddfølelse, kroppsvekt og midjemål',
      'Kosthold og søvn': 'Spis normalt, med nok protein, og ikke start en hard diett denne uken\n2–3 liter vann med salt/mineraler\n7–9 timer søvn og fast leggetid',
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
      ses('fase-1', 'Steg 1: akutt', 'blue', 'Ca. dag 0–7. Gjøres 3–5 ganger daglig.\nLegg beinet høyt når du hviler hvis det er hevelse.\nIkke tøy hardt, masser skaden, løp, hopp eller ta tunge tåhev.', `ankelpump 1x20
ankelrotasjon 1x10 | 10 hver vei
sittende-knestrekk 1x10-15
gange 1x5-10 | Korte turer flere ganger daglig, så normalt gangmønster som mulig`),
      ses('fase-2', 'Steg 2: aktivere leggen', 'blue', 'Når vanlig gange er komfortabel.\nIngen aggressiv tøying. Alt skal være smertefritt til lett ubehag (0–3/10).', `sittende-tahev 3x12-15
isometrisk-tahev 5x10
vektforskyvning 2x10
leggstrekk 3x20-30`),
      ses('fase-3', 'Steg 3: bygge styrke', 'green', 'Når du går normalt uten tydelig smerte eller hevelse.', `tahev 3x12
sittende-tahev 3x15 | Legg eventuelt lett vekt på kneet etter hvert
step-up 3x8-10
balanse 3x20-30`),
      ses('fase-4', 'Steg 4: full funksjon', 'green', 'Når du har god kontroll og styrke.', `staende-tahev 3x8-12 | Øk gradvis med ryggsekk eller manualer
step-up 3x10
step-down 3x8
gange-motbakke 1x10-15`),
    ], {
      'Søk lege ved tegn på blodpropp': 'Økende ensidig hevelse i leggen\nVarme, rødhet eller mørkere hud\nØkende ømhet eller dunkende smerte\n\nRing 113 ved plutselig tungpust, brystsmerter eller hoste med blod.',
      Smerteregelen: '0–2/10: fullfør øvelsen\n3/10: akseptabelt hvis det ikke øker under eller etter økten\n4+/10: reduser belastningen\nSkarp eller stikkende smerte: stopp øvelsen\nEr leggen verre eller mer hoven neste morgen, var belastningen for høy',
      'Gå til neste steg når du': 'Går raskt uten smerte\nGår i trapper normalt\nGjør 20–25 kontrollerte tåhev på to bein\nGjør 10–15 tåhev på skadet bein\nHar omtrent lik bevegelighet i begge ankler\nIkke har økende hevelse etter trening\n\nBytt økt i ukeplanen når du går til neste steg.',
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
