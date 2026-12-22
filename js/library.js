// Øvelsesbibliotek. Id-ene brukes i loggen og må aldri endres.

export const GROUPS = ['Bryst', 'Rygg', 'Skuldre', 'Biceps', 'Triceps', 'Lår', 'Bakside', 'Sete', 'Legger', 'Kjerne', 'Mobilitet'];

// Målenhet: forkortelse i kolonne, tekst, standardområde og steg for forslag.
export const UNITS = {
  reps: { col: 'Reps', name: 'Repetisjoner', text: '', range: [8, 12], step: 1 },
  sec: { col: 'Sek', name: 'Sekunder', text: ' sek', range: [30, 45], step: 5 },
  min: { col: 'Min', name: 'Minutter', text: ' min', range: [2, 5], step: 1 },
  m: { col: 'Meter', name: 'Meter', text: ' m', range: [30, 40], step: 5 },
};

// id | navn | vektøkning i kg | enhet (tom = reps)
const RAW = {
  Bryst: `skra-hantelpress|Skrå hantelpress|2
brystpress-maskin|Brystpress (maskin)|2.5
konvergerende-brystpress|Konvergerende brystpress|2.5
skra-brystpress|Skrå brystpress (maskin)|2.5
skra-smith-press|Skrå Smith-press|2.5
kabel-fly|Kabel-fly|2.5
kabel-fly-lav-hoy|Kabel-fly (lav–høy)|2.5
pec-deck|Pec deck|2.5
benkpress|Benkpress|2.5
skra-benkpress|Skrå benkpress (stang)|2.5
hantelpress|Hantelpress (flat)|2
dips|Dips|2.5
push-up|Push-up|2.5`,
  Rygg: `bryststottet-roing|Bryststøttet roing|2.5
t-bar-roing|T-bar-roing (bryststøttet)|2.5
nedtrekk-noytralt|Nedtrekk (nøytralt)|2.5
nedtrekk-bredt|Nedtrekk (bredt)|2.5
kabelroing|Sittende kabelroing|2.5
kabelroing-bred|Sittende kabelroing (bredt grep)|2.5
enarms-kabelroing|Enarms kabelroing|2.5
enarms-hantelroing|Enarms hantelroing|2
straight-arm-pulldown|Straight-arm pulldown|2.5
pull-up|Pull-up|2.5
chin-up|Chin-up|2.5
trx-roing|TRX-/ringroing|2.5
stangroing|Stangroing|2.5
markloft|Markløft|5`,
  Skuldre: `kabel-sidehev|Kabel sidehev|1.25
hantel-sidehev|Hantel sidehev|1
reverse-pec-deck|Reverse pec deck|2.5
rear-delt-fly|Rear delt fly|1
face-pull|Face pull|2.5
sittende-skulderpress|Sittende skulderpress|2
skulderpress-maskin|Skulderpress (maskin)|2.5
militaerpress|Militærpress|2.5
utadrotasjon|Utadrotasjon i kabel|1.25`,
  Biceps: `kabelcurl|Kabelcurl|2.5
hantelcurl|Hantelcurl|1
preacher-curl|Preacher curl|2.5
ez-bar-curl|EZ-bar curl|2.5
hammercurl|Hammercurl|1`,
  Triceps: `triceps-pushdown|Triceps pushdown|2.5
triceps-tau|Triceps pushdown (tau)|2.5
triceps-overhead|Triceps overhead|2.5
skullcrusher|Skullcrusher|2.5`,
  Lår: `belt-squat|Belt squat|5
sissy-squat|Sissy squat|2.5
leg-extension|Leg extension|2.5
kneboy|Knebøy|2.5
hack-squat|Hack squat|5
pendulum-squat|Pendulum squat|5
smith-squat-boks|Smith squat til boks|5
goblet-squat|Goblet squat|2
box-squat|Box squat til benk|2.5
beinpress|Beinpress|5
bulgarsk-utfall|Bulgarsk utfall|2
gaende-utfall|Gående utfall|2
utfall-bakover|Utfall bakover|2
step-up|Step-up|2
step-down|Step-down|2
poliquin-step-up|Poliquin step-up|2
atg-split-squat|ATG split squat|2
spanish-squat|Spanish squat|2.5|sec
reverse-sled-drag|Reverse sled drag|5|m
dyp-squat-hold|Dyp squat-hold|2|sec
sittende-knestrekk|Sittende knestrekk (uten vekt)|1`,
  Bakside: `sittende-larcurl|Sittende lårcurl|2.5
liggende-larcurl|Liggende lårcurl|2.5
rumensk-hantelmark|Rumensk hantelmark|2
rumensk-markloft|Rumensk markløft|5
nordic-hamstring|Nordic hamstring|1
rygghev|Rygghev|2.5`,
  Sete: `hip-thrust|Hip thrust|5
glute-bridge|Glute bridge|5
kettlebell-swing|Kettlebell-swing|4
kabel-kickback|Kabel kickback|2.5`,
  Legger: `sittende-tahev|Sittende tåhev|2.5
sittende-tahev-ettbens|Sittende ettbens tåhev|2.5
staende-tahev|Stående tåhev|5
tahev|Tåhev (kroppsvekt)|2.5
eksentrisk-tahev|Eksentrisk tåhev|2.5
isometrisk-tahev|Isometrisk tåhev|2.5|sec
tibialis-raise|Tibialis raise|2.5`,
  Kjerne: `cable-crunch|Cable crunch|2.5
hengende-kneloft|Hengende kneløft|1
ab-wheel|Ab wheel|1
planke|Planke|2.5|sec
sideplanke|Sideplanke|2.5|sec
copenhagen-plank|Copenhagen plank|2.5|sec
hollow-hold|Hollow hold|1|sec
dead-bug|Dead bug|1
pallof-press|Pallof press|2.5
farmers-carry|Farmer's carry|2|m`,
  Mobilitet: `knee-to-wall|Knee to wall|1
foam-roller-legg|Foam roller bakside legg|1|min
couch-stretch|Couch stretch|1|sec
hofte-90-90|90/90 hofterotasjon|1|sec
glute-stretch|Hofteekstensjon / glute stretch|1|sec
heng-i-stang|Heng i stang|1|sec
baklengs-gange|Baklengs gange|1|min
gange|Gange|1|min
gange-motbakke|Gange i motbakke|1|min
diafragmapust|Diafragmapust|1|min
ankelpump|Ankelpump|1
ankelrotasjon|Ankelrotasjoner|1
vektforskyvning|Stående vektforskyvning|1
leggstrekk|Lett leggstrekk|1|sec
balanse|Balansetrening|1|sec`,
};

const CUES = {
  'poliquin-step-up': 'Lav kasse (5–15 cm)\nHæl i bakken\nKne over tær\nKontroller ned',
  'atg-split-squat': 'Full kontroll\nFremre hæl i bakken\nBakre kne langt ned\nKun smertefritt utslag',
  'spanish-squat': 'Strikk bak knærne\nOppreist overkropp\nKjenn trykk i quadriceps\nHold eller ta reps',
  'reverse-sled-drag': 'Alternativ: baklengs gange på mølle uten helning, eller i motbakke',
  'nordic-hamstring': 'Kontrollert ned\nHjelp på vei opp',
  'staende-tahev': 'Full strekk\nPause på toppen',
  'tibialis-raise': 'Stå med ryggen mot veggen\nLøft forfoten opp mot leggen\nRolig tempo og full kontroll',
  'baklengs-gange': 'Gå baklengs på mølle som er avslått, så du driver beltet selv\nJevnt tempo\nØk først tid, deretter hastighet',
  ankelpump: 'Trekk tærne mot deg, og pek dem så fra deg',
  ankelrotasjon: 'Rolige sirkler, like mange hver vei',
  'sittende-knestrekk': 'Sitt på stol\nStrekk kneet rolig, og før det tilbake',
  'isometrisk-tahev': 'Press forfoten ned i gulvet uten å løfte hælen',
  vektforskyvning: 'Hold i en kjøkkenbenk eller stol\nFlytt vekten gradvis over på det skadede beinet',
  leggstrekk: 'Bare når det kjennes behagelig',
  tahev: 'Hold i noe stabilt\nProgresjon: to bein, så mer vekt på ett bein, så ett bein',
  'step-up': 'Lav kasse eller trapp\nKontrollert opp og ned',
  'step-down': 'Lav kasse\nKontrollert ned',
  balanse: 'Hold lett i vegg eller stol\nBegge bein, så tandemstående, så ett bein med støtte',
  utadrotasjon: 'Albuen inntil siden, bøyd 90 grader\nRoter hånden rolig utover\nLett vekt og full kontroll',
  diafragmapust: 'Ligg på ryggen og pust rolig ned i magen',
};

export const LIBRARY = Object.entries(RAW).flatMap(([group, text]) => text.split('\n').map((line) => {
  const [id, name, step, unit] = line.split('|');
  return { id, name, group, step: Number(step), unit: unit || 'reps', ...(CUES[id] ? { cue: CUES[id] } : {}) };
}));
const byId = new Map(LIBRARY.map((e) => [e.id, e]));

/**
 * Leser øvelser i kortform, én per linje: `[+]id SETTxFRA[-TIL][s|m|min|r] [side] [| notat]`.
 * `+` betyr supersett med øvelsen over. Uten enhet brukes øvelsens egen.
 */
export function parse(prefix, text) {
  return text.trim().split('\n').map((line, i) => {
    const m = line.trim().match(/^(\+?)([a-z0-9-]+) (\d+)x(\d+)(?:-(\d+))?(s|min|m|r)?( side)?(?: \| (.+))?$/);
    if (!m || !byId.has(m[2])) throw new Error('Ugyldig øvelseslinje: ' + line);
    return {
      id: `${prefix}-${i + 1}`, ex: m[2], ss: m[1] === '+', sets: +m[3], min: +m[4], max: +(m[5] || m[4]),
      unit: { s: 'sec', min: 'min', m: 'm', r: 'reps' }[m[6]] || byId.get(m[2]).unit, side: !!m[7], note: m[8] || '',
    };
  });
}
