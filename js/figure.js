// Tegner øvelsene som en animert figur (SVG). Hver bevegelse er to stillinger, og leddene
// mellom dem regnes ut med faste kroppslengder. Alle deler er streker med runde ender.
const LEN = { thigh: 42, shank: 41, torso: 50, upper: 28, fore: 27 };
const rad = (d) => (d * Math.PI) / 180;
const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k];
const mix = (a, b, s) => (typeof a === 'number' ? a + ((b ?? a) - a) * s : Array.isArray(a) ? a.map((v, i) => mix(v, b?.[i], s)) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b?.[k], s)])) : a);
/** Retning fra vinkel: 0 er rett ned, positiv er fremover (mot høyre). */
const down = (d) => [Math.sin(rad(d)), Math.cos(rad(d))];
/** Midtledd mellom to punkter. side 1 er kne (bøyer frem), -1 er albue (bøyer bakover). */
function joint(p, q, l1, l2, side) {
  let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.5, d));
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [[p[0] + dx * a + dy * h * side, p[1] + dy * a - dx * h * side], [p[0] + dx * d, p[1] + dy * d]];
}

// ---------- Bevegelser ----------
const ST = { h: [110, 90], t: 3, f: [112, 172] }; // stående
const SIT = { h: [98, 126], t: -4, la: [88, 0] }; // sittende
const BENCH = { h: [130, 126], t: -90, f: [164, 172] }; // liggende på benk, hodet til venstre
const box = (x, y, w, h) => ['box', x, y, w, h], ln = (...p) => ['ln', ...p];
const seat = [box(78, 138, 46, 8), ln(100, 146, 100, 178), ln(80, 132, 74, 78)], flat = [box(62, 138, 84, 8), ln(74, 146, 74, 178), ln(134, 146, 134, 178)];
const m = (a, b, o = {}) => ({ a: { ...o.base, ...a }, b: { ...o.base, ...a, ...b }, ...o });
const walk = (o) => m({ la: [26, 14], l2: [-20, -34], aa: [-22, -6], a2: [24, 40] }, { la: [-20, -34], l2: [26, 14], aa: [24, 40], a2: [-22, -6] }, { base: { h: [110, 90], t: 3 }, m: 'quads calves', ...o });
const front = (a, b, o = {}) => ({ front: true, a: { sy: 48, hy: 98, cx: 120, ...a }, b: { sy: 48, hy: 98, cx: 120, ...a, ...b }, ...o });
const kneel = (a, b, o) => m({ kn: [92, 170], ...a }, b, o);
const cableR = (x, y) => ['cable', x, y];

const M = {
  squat: m({ hs: [10, 4] }, { h: [88, 130], t: 34 }, { base: ST, load: 'back', m: 'quads glutes', cue: 'Stram magen før du går ned\nKnærne følger tærne\nHele foten i gulvet hele veien' }),
  boxsquat: m({ hs: [14, 12] }, { h: [84, 128], t: 26 }, { base: ST, props: [box(58, 140, 40, 38)], m: 'quads glutes', cue: 'Sett hoften bakover mot benken\nBerør benken lett, uten å slippe spenningen\nPress deg opp gjennom hele foten' }),
  goblet: m({ hs: [15, 14] }, { h: [90, 134], t: 20 }, { base: ST, load: 'db', m: 'quads glutes', cue: 'Hold vekten tett inntil brystet\nGå ned mellom knærne med stolt bryst\nPress opp gjennom hele foten' }),
  belt: m({ hd: [148, 92] }, { h: [92, 130], t: 12 }, { base: ST, load: 'belt', props: [ln(150, 88, 150, 178), box(140, 86, 20, 5)], m: 'quads glutes', cue: 'Hold lett i håndtaket for balanse\nGå rolig ned med oppreist overkropp\nPress gulvet fra deg' }),
  hack: m({ h: [114, 92], t: -24, f: [144, 160], F: -20, hs: [12, 6] }, { h: [130, 127] }, { props: [ln(134, 169, 164, 180), ln(72, 24, 140, 174)], load: 'shoulder', m: 'quads glutes', cue: 'Hele ryggen mot puten\nGå så dypt du klarer med hælene nede\nIkke smell knærne i lås på toppen' }),
  legpress: m({ h: [84, 142], t: -46, f: [138, 88], F: -132, hd: [98, 144] }, { f: [114, 108] }, { load: 'platform', props: [ln(44, 98, 92, 156), box(76, 156, 36, 8)], m: 'quads glutes', cue: 'Setet og korsryggen ligger i ro mot puten\nSenk rolig til knærne er godt bøyd\nPress uten å låse knærne hardt' }),
  split: m({ h: [106, 96], t: 10, f: [130, 172], f2: [62, 142], F2: 130, hs: [0, 54] }, { h: [102, 127], t: 16 }, { load: 'db', props: [box(40, 150, 38, 28)], m: 'quads glutes', cue: 'Mesteparten av vekten på fremre fot\nGå rett ned, ikke fremover\nPress opp gjennom hele fremre fot' }),
  atg: m({ h: [102, 96], t: 2, f: [138, 172], f2: [54, 164], F2: 60, hs: [0, 54] }, { h: [116, 134], t: 0 }, { m: 'quads glutes' }),
  lunge: m({ f2: [108, 172], F2: 0, hs: [0, 54] }, { h: [92, 126], t: 8, f2: [44, 162], F2: 55 }, { base: ST, load: 'db', m: 'quads glutes', cue: 'Ta et langt og rolig steg\nBakre kne ned mot gulvet\nSkyv fra med hele fremre fot' }),
  stepup: m({ h: [102, 96], t: 16, f: [134, 148], f2: [98, 172], hs: [0, 54] }, { h: [132, 66], t: 3, f2: [124, 142] }, { props: [box(118, 156, 46, 22)], m: 'quads glutes', cue: 'Hele foten på kassen\nPress med øverste bein, ikke sprett fra gulvet\nKontroller hele veien ned' }),
  stepdown: m({ h: [112, 74], t: 3, f: [114, 156], f2: [128, 152], F2: -10, hs: [8, 52] }, { h: [101, 94], t: 14, f2: [142, 170], F2: -20 }, { props: [box(84, 164, 44, 14)], m: 'quads glutes', cue: 'Stå på kanten av en lav kasse\nBruk 3 sekunder ned\nKneet peker over tærne' }),
  spanish: m({ h: [84, 124], t: 4, f: [120, 172], hs: [46, 14] }, { h: [83, 130] }, { load: 'band', props: [ln(214, 60, 214, 178)], m: 'quads', hold: 1 }),
  sissy: m({ hd: [146, 86] }, { h: [106, 122], t: -32, f: [112, 164], F: 38 }, { base: ST, props: [ln(148, 84, 148, 178)], m: 'quads', cue: 'Hold i noe stødig\nLa knærne gå frem og hold hoften strak\nGå bare så langt det er smertefritt' }),
  sled: m({ h: [92, 100], t: -22, la: [38, 4], l2: [6, -34], hd: [122, 80] }, { la: [6, -34], l2: [38, 4] }, { load: 'sled', m: 'quads calves', cue: 'Len deg lett bakover\nSkyv fra med forfoten og strekk kneet\nKorte, jevne steg' }),
  deepsquat: m({ h: [90, 140], t: 24, hs: [24, 18] }, { h: [88, 143] }, { base: ST, m: 'quads glutes', hold: 1, cue: 'Hælene i gulvet\nAlbuene kan presse knærne lett ut\nPust rolig' }),
  legext: m({ la: [88, 2], F: 0, hs: [4, 52] }, { la: [88, 82], F: -70 }, { base: SIT, props: seat, load: 'shin', m: 'quads', cue: 'Knærne på linje med maskinens ledd\nStrekk helt ut og hold ett sekund\nSenk rolig' }),
  legcurl: m({ la: [88, 80], F: -70, hs: [16, 48] }, { la: [88, -18], F: 20 }, { base: SIT, props: seat, load: 'calf', m: 'hams', cue: 'Len deg lett frem og hold hoften nede\nDra hælene inn under setet\nSlipp rolig tilbake' }),
  lyingcurl: m({ h: [104, 124], t: 90, la: [-90, -90], F: 170, hd: [172, 158] }, { la: [-90, -196], F: -90 }, { props: [box(48, 134, 118, 8), ln(66, 142, 66, 178), ln(150, 142, 150, 178)], load: 'calf', m: 'hams', cue: 'Hoften presset ned i benken\nDra hælene mot setet\nSenk rolig til nesten strake bein' }),
  nordic: kneel({ kt: 2, t: 2, hs: [10, 22] }, { kt: 52, t: 52, hs: [22, 20] }, { props: [box(38, 156, 22, 7)], m: 'hams' }),
  rdl: m({ hd: [116, 95] }, { h: [88, 97], t: 74, hd: [124, 137] }, { base: ST, load: 'plate', m: 'hams glutes', cue: 'Skyv hoften bakover med nesten strake knær\nHold vekten tett inntil beina\nSnu når det strekker godt på baksiden' }),
  rdldb: m({ hd: [116, 95] }, { h: [88, 97], t: 74, hd: [124, 137] }, { base: ST, load: 'db', m: 'hams glutes', cue: 'Skyv hoften bakover med nesten strake knær\nHold hantlene tett inntil beina\nSnu når det strekker godt på baksiden' }),
  deadlift: m({ h: [84, 120], t: 52, hd: [120, 146] }, { h: [110, 90], t: 2, hd: [116, 95] }, { base: ST, load: 'plate', m: 'hams glutes back', cue: 'Stangen over midten av foten\nStram ryggen og magen før du løfter\nPress gulvet fra deg og hold stangen tett' }),
  swing: m({ h: [84, 100], t: 68, hd: [98, 124] }, { h: [110, 90], t: -2, hd: [164, 52] }, { base: ST, load: 'kb', m: 'glutes hams', fast: 1, cue: 'Kraften kommer fra hoften, ikke armene\nStram sete og mage på toppen\nLa vekten svinge tilbake mellom beina' }),
  backext: m({ h: [112, 104], t: 138, la: [-46, -46], F: 40, hc: 1 }, { t: 46 }, { props: [ln(104, 122, 126, 104), ln(114, 114, 114, 178), ln(40, 166, 66, 178)], m: 'hams glutes', cue: 'Puten rett under hoftekammen\nBøy i hoften og hold ryggen stiv\nStopp når kroppen er en rett linje' }),
  thrust: m({ h: [108, 152], t: -48, f: [158, 172], hh: 1 }, { h: [121, 118], t: -90 }, { load: 'hip', props: [box(34, 128, 42, 50)], m: 'glutes', cue: 'Skulderbladene på benken og haken lett inn\nPress gjennom hælene til hoften er strak\nHold ett sekund på toppen' }),
  bridge: m({ h: [112, 169], t: -90, f: [148, 172], aa: [87, 90] }, { h: [106, 146], t: -117 }, { m: 'glutes', cue: 'Hælene nær setet\nLøft til skulder, hofte og kne er på linje\nUnngå å svaie i korsryggen' }),
  kickback: m({ h: [104, 91], t: 18, f2: [112, 168], hd: [156, 84] }, { f2: [56, 146], F2: 40 }, { base: ST, props: [ln(158, 40, 158, 178)], load: 'ankle', m: 'glutes', cue: 'Stå støtt og hold i stativet\nFør beinet bakover fra hoften\nIkke svai i korsryggen' }),
  calf: m({ toe: [126, 166], F: -16, hd: [150, 78] }, { F: 38 }, { base: { t: 0 }, props: [box(120, 167, 30, 11), ln(152, 72, 152, 178)], m: 'calves', cue: 'Senk hælen til full strekk\nPress helt opp på tærne\nHold ett sekund på toppen' }),
  isocalf: m({ toe: [126, 178], F: 20, hd: [150, 88] }, { F: 24 }, { base: { t: 0 }, props: [ln(152, 80, 152, 178)], m: 'calves', hold: 1 }),
  seatcalf: m({ h: [84, 128], t: 0, toe: [140, 168], F: -16, hd: [118, 118] }, { F: 34 }, { props: [box(64, 140, 40, 8), ln(84, 148, 84, 178), box(130, 169, 30, 9)], load: 'knee', m: 'calves', cue: 'Puten rett over knærne\nSenk hælen rolig til full strekk\nPress opp og hold ett sekund' }),
  tib: m({ h: [98, 92], t: -2, f: [122, 172], F: 0, hs: [2, 54] }, { F: -36 }, { props: [ln(84, 6, 84, 178)], m: 'tib' }),
  bench: m({ hd: [90, 108] }, { hd: [84, 73] }, { base: BENCH, props: flat, load: 'plate', m: 'chest triceps', cue: 'Skulderbladene sammen og ned i benken\nSenk rolig til nedre del av brystet\nPress opp og litt tilbake' }),
  benchdb: m({ hd: [92, 108] }, { hd: [82, 73] }, { base: BENCH, props: flat, load: 'db', m: 'chest triceps', cue: 'Skulderbladene sammen og ned i benken\nAlbuene ca. 45 grader ut fra kroppen\nPress opp uten å slå hantlene sammen' }),
  incline: m({ h: [112, 140], t: -52, f: [152, 172], hd: [100, 90] }, { hd: [80, 55] }, { props: [ln(58, 104, 104, 150), box(94, 150, 38, 8), ln(108, 158, 108, 178)], load: 'db', m: 'chest delts triceps', cue: 'Benken på ca. 30 grader\nSenk til hantlene er ved øvre bryst\nPress opp med stabile skuldre' }),
  incbar: m({ h: [112, 140], t: -52, f: [152, 172], hd: [100, 90] }, { hd: [80, 55] }, { props: [ln(58, 104, 104, 150), box(94, 150, 38, 8), ln(108, 158, 108, 178)], load: 'plate', m: 'chest delts triceps', cue: 'Benken på ca. 30 grader\nSenk stangen til øvre del av brystet\nPress opp med stabile skuldre' }),
  machpress: m({ hd: [116, 88] }, { hd: [147, 82] }, { base: SIT, props: seat, load: 'handle', m: 'chest triceps', cue: 'Håndtakene i høyde med midten av brystet\nSkulderbladene mot puten\nPress frem og slipp rolig tilbake' }),
  machincline: m({ hd: [114, 76] }, { hd: [137, 47] }, { base: SIT, props: seat, load: 'handle', m: 'chest delts', cue: 'Håndtakene ved øvre bryst\nPress frem og opp\nHold skuldrene nede' }),
  dips: m({ h: [106, 86], t: 4, la: [4, -60], hd: [112, 91] }, { h: [98, 116], t: 20, la: [14, -84] }, { props: [ln(92, 94, 150, 94), ln(146, 94, 146, 178)], m: 'chest triceps', cue: 'Len deg lett frem\nSenk til overarmen er omtrent vannrett\nPress opp uten å heve skuldrene' }),
  pushup: m({ h: [126, 136], t: 70, f: [48, 162], F: 80, hd: [174, 174] }, { h: [130, 155], t: 84 }, { m: 'chest triceps core', cue: 'Kroppen er en rett linje\nSenk brystet mellom hendene\nPress gulvet fra deg' }),
  chestrow: m({ h: [92, 120], t: 42, f: [70, 172], hd: [130, 137] }, { hd: [110, 98] }, { props: [ln(98, 128, 140, 84), ln(116, 110, 116, 178)], load: 'db', m: 'back biceps', cue: 'Brystet blir liggende mot puten\nDra albuene bakover mot hoften\nStrekk helt ut nederst' }),
  bentrow: m({ h: [86, 97], t: 64, hd: [132, 130] }, { hd: [112, 104] }, { base: ST, load: 'plate', m: 'back biceps', cue: 'Bøy i hoften og hold ryggen rett\nDra stangen mot nedre del av magen\nSenk uten å reise deg' }),
  dbrow: m({ h: [90, 98], t: 76, f: [84, 172], f2: [70, 172], hd: [138, 141], d2: [150, 138] }, { hd: [112, 98] }, { props: [box(126, 142, 74, 8), ln(140, 150, 140, 178), ln(188, 150, 188, 178)], load: 'db', m: 'back biceps', cue: 'Støtt deg med den andre hånden\nDra albuen mot hoften\nHold overkroppen i ro' }),
  cablerow: m({ h: [84, 142], t: 14, f: [160, 140], F: -80, hd: [146, 104] }, { t: -6, hd: [104, 112] }, { props: [box(62, 154, 50, 8), ln(168, 112, 168, 160)], load: 'cable', c: cableR(214, 112), m: 'back biceps', cue: 'Sitt oppreist med lett bøy i knærne\nDra håndtaket mot magen\nSlipp frem til skulderbladene strekkes' }),
  pulldown: m({ hd: [114, 26] }, { hd: [116, 68], t: -12 }, { base: { h: [100, 128], t: -5, la: [86, 0] }, props: [box(80, 140, 44, 8), ln(102, 148, 102, 178), box(118, 108, 28, 8)], load: 'cablebar', c: cableR(114, -26), m: 'back biceps', cue: 'Dra albuene ned mot sidene\nStangen til øvre del av brystet\nSlipp rolig opp til full strekk' }),
  pullup: m({ h: [108, 86], t: -2, la: [-4, -46], hd: [112, -18] }, { h: [102, 48], t: -8 }, { props: [ln(76, -20, 148, -20)], m: 'back biceps', cue: 'Start fra strake armer\nDra brystet opp mot stangen\nSenk deg rolig hele veien' }),
  hang: m({ h: [108, 86], t: 0, la: [0, -6], hd: [112, -18] }, { h: [110, 87] }, { props: [ln(76, -20, 148, -20)], m: 'back', hold: 1, cue: 'Heng med strake armer\nPust rolig og slapp av i skuldrene\nTa støtte med føttene ved behov' }),
  trx: m({ h: [98, 120], t: -50, f: [162, 168], F: -30, hd: [108, 74] }, { h: [116, 103], t: -33, hd: [110, 72] }, { load: 'strap', c: cableR(156, -26), m: 'back biceps', cue: 'Kroppen er stiv som en planke\nDra brystet mot hendene\nGå nærmere festet for å gjøre det tyngre' }),
  straightarm: m({ h: [98, 92], t: 24, aa: [122, 118] }, { aa: [4, 12] }, { base: ST, load: 'cable', c: cableR(212, -14), m: 'back', cue: 'Nesten strake armer hele veien\nDra ned i en bue mot lårene\nHold overkroppen i ro' }),
  seatpress: m({ hd: [114, 70] }, { hd: [102, 22] }, { base: SIT, props: seat, load: 'db', m: 'delts triceps', cue: 'Ryggen mot puten og stram mage\nPress rett opp over skuldrene\nSenk til ørehøyde' }),
  machshoulder: m({ hd: [114, 70] }, { hd: [102, 22] }, { base: SIT, props: seat, load: 'handle', m: 'delts triceps', cue: 'Still setet så håndtakene er i skulderhøyde\nPress opp uten å svaie i ryggen\nSenk rolig' }),
  ohp: m({ hd: [124, 38] }, { hd: [114, -14] }, { base: ST, load: 'plate', m: 'delts triceps', cue: 'Stram sete og mage\nPress stangen tett forbi ansiktet\nAvslutt med stangen over midten av foten' }),
  curl: m({ aa: [2, 8] }, { aa: [-2, 142] }, { base: ST, load: 'db', m: 'biceps', cue: 'Albuene i ro langs siden\nLøft uten å svinge kroppen\nSenk rolig til strak arm' }),
  curlbar: m({ aa: [2, 8] }, { aa: [-2, 142] }, { base: ST, load: 'smallplate', m: 'biceps', cue: 'Albuene i ro langs siden\nLøft uten å svinge kroppen\nSenk rolig til strak arm' }),
  curlcable: m({ aa: [2, 14] }, { aa: [-2, 142] }, { base: ST, load: 'cable', c: cableR(196, 176), m: 'biceps', cue: 'Albuene i ro langs siden\nHold spenning i kabelen hele tiden\nSenk rolig til strak arm' }),
  preacher: m({ aa: [46, 50] }, { aa: [46, 166] }, { base: { ...SIT, t: 12 }, props: [box(78, 138, 46, 8), ln(100, 146, 100, 178), ln(112, 86, 146, 118), ln(134, 108, 134, 178)], load: 'smallplate', m: 'biceps', cue: 'Overarmen ligger i ro mot puten\nLøft til underarmen er nesten loddrett\nSenk rolig til nesten strak arm' }),
  pushdown: m({ t: 10, h: [106, 90], aa: [4, 112] }, { aa: [2, 8] }, { base: ST, load: 'cable', c: cableR(176, -22), m: 'triceps', cue: 'Albuene i ro langs siden\nPress ned til armene er strake\nSlipp opp til litt over 90 grader' }),
  overhead: m({ t: 8, aa: [168, 292] }, { aa: [168, 180] }, { base: ST, load: 'cable', c: cableR(44, 176), m: 'triceps', cue: 'Overarmene peker opp og holdes i ro\nStrekk armene helt ut\nSenk rolig bak hodet' }),
  skull: m({ aa: [190, 282] }, { aa: [190, 186] }, { base: BENCH, props: flat, load: 'smallplate', m: 'triceps', cue: 'Overarmene peker opp, lett bakover\nBøy bare i albuene\nSenk mot pannen eller rett bak hodet' }),
  plank: m({ h: [116, 145], t: 78, f: [36, 162], F: 80, aa: [0, 84] }, { h: [116, 147] }, { m: 'core', hold: 1, cue: 'Albuene under skuldrene\nStram sete og mage\nKroppen er en rett linje' }),
  sideplank: m({ h: [118, 158], t: 60, f: [38, 170], F: 20, aa: [0, 84], a2: [-150, -160] }, { h: [117, 144], t: 74, a2: [-178, -180] }, { m: 'core', cue: 'Albuen rett under skulderen\nLøft hoften til kroppen er rett\nIkke la hoften synke' }),
  copenhagen: m({ h: [122, 142], t: 82, f: [42, 124], F: 20, f2: [42, 166], aa: [0, 84] }, { h: [122, 132], t: 88, f2: [42, 138] }, { props: [box(20, 134, 44, 8), ln(30, 142, 30, 178), ln(56, 142, 56, 178)], m: 'adductors core', cue: 'Øverste bein på benken\nLøft hoften og klem beina sammen\nStart med kneet på benken hvis det er tungt' }),
  hollow: m({ h: [112, 166], t: -68, la: [102, 102], aa: [-112, -112] }, { la: [106, 106], t: -66 }, { m: 'core', hold: 1, cue: 'Korsryggen presses ned i gulvet\nLøft skuldre og bein litt opp\nBøy knærne hvis ryggen letter' }),
  deadbug: m({ h: [116, 168], t: -90, la: [178, 92], l2: [178, 92], aa: [180, 180], a2: [180, 180] }, { la: [98, 98], a2: [266, 266] }, { m: 'core', cue: 'Korsryggen holdes i gulvet\nSenk motsatt arm og bein samtidig\nPust ut på vei ned' }),
  kneeraise: m({ h: [108, 86], t: 0, la: [2, -10], hd: [112, -18] }, { la: [112, 18], t: -8 }, { props: [ln(76, -20, 148, -20)], m: 'core', cue: 'Heng uten å svinge\nLøft knærne og rull bekkenet opp\nSenk rolig' }),
  abwheel: kneel({ kn: [70, 170], kt: 12, t: 62, hd: [132, 160] }, { kt: 58, t: 82, hd: [204, 162] }, { load: 'wheel', m: 'core', cue: 'Stram mage og sete først\nRull ut så langt ryggen holdes rett\nDra tilbake med magen' }),
  crunch: kneel({ kn: [104, 170], kt: -6, t: 14, hk: 1 }, { t: 78 }, { load: 'cable', c: cableR(178, -20), m: 'core', cue: 'Hoften holdes i ro\nRull brystet ned mot bekkenet\nSlipp rolig opp igjen' }),
  pallof: m({ hs: [18, 16] }, { hs: [54, 12] }, { base: { h: [108, 92], t: 2, f: [116, 172] }, load: 'handle', m: 'core', cue: 'Stå med siden til kabelen\nPress hendene rett ut fra brystet\nIkke la kroppen vri seg' }),
  lateral: front({ e: [23, 28], w: [26, 55] }, { e: [44, 1], w: [71, 0] }, { load: 'db', m: 'delts', cue: 'Lett bøy i albuen\nLøft ut til skulderhøyde\nSenk rolig, uten å svinge' }),
  lateralcable: front({ e: [23, 28], w: [26, 55] }, { e: [44, 1], w: [71, 0] }, { load: 'fcable', c: cableR(0, 176), m: 'delts', cue: 'Stå med siden til kabelen\nLøft ut til skulderhøyde\nHold spenningen på vei ned' }),
  fly: front({ e: [42, 8], w: [68, 2] }, { e: [30, 20], w: [5, 18] }, { load: 'fcable', c: cableR(112, 20), m: 'chest', cue: 'Lett bøy i albuen hele veien\nFør hendene sammen foran brystet\nSlipp rolig ut til god strekk' }),
  flylow: front({ e: [36, 24], w: [56, 42] }, { e: [28, 14], w: [5, -4] }, { load: 'fcable', c: cableR(112, 176), m: 'chest', cue: 'Start med hendene lavt\nFør dem opp og sammen foran øvre bryst\nSlipp rolig ned igjen' }),
  pecdeck: front({ e: [42, 6], w: [66, 0] }, { e: [30, 14], w: [5, 10] }, { load: 'handle', m: 'chest', cue: 'Ryggen mot puten\nFør håndtakene sammen i en bue\nSlipp rolig tilbake' }),
  revfly: front({ e: [30, 14], w: [6, 10] }, { e: [44, 4], w: [70, 0] }, { load: 'handle', m: 'reardelts', cue: 'Brystet mot puten\nFør armene ut og bakover\nHold skuldrene nede' }),
  reardb: front({ sy: 82, hy: 98, e: [22, 26], w: [16, 52] }, { e: [44, 6], w: [70, 0] }, { bent: 1, load: 'db', m: 'reardelts', cue: 'Bøy i hoften med rett rygg\nLøft ut til siden med lett bøyde albuer\nSenk rolig' }),
  facepull: front({ e: [20, 6], w: [6, 2] }, { e: [44, 0], w: [36, -27] }, { load: 'handle', m: 'reardelts', cue: 'Tauet i ansiktshøyde\nDra mot pannen med høye albuer\nAvslutt med hendene bak albuene' }),
  extrot: front({ e: [22, 28], w: [-2, 32] }, { w: [47, 26] }, { load: 'handle', m: 'reardelts' }),
  walk: walk({ cue: 'Oppreist kropp\nRull fra hæl til tå\nHold et tempo der du kan snakke' }),
  incwalk: walk({ cue: 'Len deg lett inn i bakken\nUnngå å holde i rekkverket\nHold et jevnt tempo' }),
  carry: walk({ load: 'db', still: 1, m: 'core back', cue: 'Stå høy med skuldrene nede\nKorte, rolige steg\nHold vektene i ro langs siden' }),
  kneewall: m({ h: [100, 102], t: 4, f: [138, 172], f2: [66, 164], F2: 45, hd: [164, 84] }, { h: [117, 108] }, { props: [ln(170, 10, 170, 178)], m: 'calves', cue: 'Hælen blir i gulvet\nFør kneet rolig mot veggen\nFlytt foten litt bak når det blir lett' }),
  calfstretch: m({ h: [104, 96], t: 14, f: [138, 172], f2: [58, 170], F2: 5, hd: [166, 66] }, { h: [110, 98] }, { props: [ln(170, 10, 170, 178)], m: 'calves', hold: 1, cue: 'Bakre hæl i gulvet\nLen deg rolig mot veggen\nBare når det kjennes behagelig' }),
  roller: m({ h: [70, 160], t: -14, f: [152, 158], F: -80, hd: [44, 174] }, { h: [86, 160], hd: [48, 174] }, { props: [['dot', 132, 168, 20]], m: 'calves', cue: 'Leggen hviler på rullen\nRull rolig fra akilles mot knehasen\nStopp på ømme punkter' }),
  couch: m({ h: [108, 128], t: 30, f: [148, 172], l2: [-10, -168], F2: -90, hd: [146, 128] }, { t: 2 }, { props: [ln(82, 60, 82, 178)], m: 'quads', cue: 'Bakre kne inntil veggen\nStram setet\nRett overkroppen rolig opp' }),
  glutestretch: m({ h: [116, 168], t: -90, la: [150, 80], f2: [196, 170], hs: [34, -36] }, { la: [212, 100] }, { m: 'glutes', cue: 'Ligg på ryggen\nTrekk kneet rolig mot brystet\nPust ut og slapp av i hoften' }),
  breath: m({ h: [116, 168], t: -90, f: [152, 172], aa: [88, 108] }, { aa: [88, 116] }, { m: 'core', cue: 'Ligg på ryggen med bøyde knær\nPust inn gjennom nesen så magen hever seg\nPust langsomt ut' }),
  anklepump: m({ h: [70, 160], t: -14, f: [152, 158], F: -112, hd: [44, 174] }, { F: -48 }, { m: 'calves tib' }),
  shift: front({ cx: 116, e: [25, 26], w: [32, 50] }, { cx: 126 }, { m: 'calves' }),
  balance: m({ f2: [98, 144], F2: 30, hd: [148, 78] }, { h: [111, 90] }, { base: ST, props: [ln(152, 74, 152, 178)], m: 'calves glutes', hold: 1 }),
  chairext: m({ la: [88, 2], F: 0, hs: [4, 52] }, { la: [88, 82], F: -70 }, { base: SIT, props: seat, m: 'quads' }),
};
const USE = {
  squat: 'kneboy smith-squat-boks', boxsquat: 'box-squat', goblet: 'goblet-squat', belt: 'belt-squat', hack: 'hack-squat pendulum-squat', legpress: 'beinpress', split: 'bulgarsk-utfall', atg: 'atg-split-squat', lunge: 'utfall-bakover gaende-utfall', stepup: 'step-up', stepdown: 'step-down poliquin-step-up',
  spanish: 'spanish-squat', sissy: 'sissy-squat', sled: 'reverse-sled-drag', deepsquat: 'dyp-squat-hold', legext: 'leg-extension', legcurl: 'sittende-larcurl', lyingcurl: 'liggende-larcurl', nordic: 'nordic-hamstring', rdl: 'rumensk-markloft', rdldb: 'rumensk-hantelmark', deadlift: 'markloft', swing: 'kettlebell-swing', backext: 'rygghev',
  thrust: 'hip-thrust', bridge: 'glute-bridge', kickback: 'kabel-kickback', calf: 'staende-tahev tahev eksentrisk-tahev', isocalf: 'isometrisk-tahev', seatcalf: 'sittende-tahev sittende-tahev-ettbens', tib: 'tibialis-raise', bench: 'benkpress', benchdb: 'hantelpress', incline: 'skra-hantelpress', incbar: 'skra-benkpress skra-smith-press', machpress: 'brystpress-maskin konvergerende-brystpress', machincline: 'skra-brystpress',
  dips: 'dips', pushup: 'push-up', chestrow: 'bryststottet-roing t-bar-roing', bentrow: 'stangroing', dbrow: 'enarms-hantelroing', cablerow: 'kabelroing kabelroing-bred enarms-kabelroing', pulldown: 'nedtrekk-noytralt nedtrekk-bredt', pullup: 'pull-up chin-up', hang: 'heng-i-stang', trx: 'trx-roing', straightarm: 'straight-arm-pulldown', seatpress: 'sittende-skulderpress', machshoulder: 'skulderpress-maskin', ohp: 'militaerpress',
  curl: 'hantelcurl hammercurl', curlbar: 'ez-bar-curl', curlcable: 'kabelcurl', preacher: 'preacher-curl', pushdown: 'triceps-pushdown triceps-tau', overhead: 'triceps-overhead', skull: 'skullcrusher', plank: 'planke', sideplank: 'sideplanke', copenhagen: 'copenhagen-plank', hollow: 'hollow-hold', deadbug: 'dead-bug', kneeraise: 'hengende-kneloft', abwheel: 'ab-wheel', crunch: 'cable-crunch', pallof: 'pallof-press',
  lateral: 'hantel-sidehev', lateralcable: 'kabel-sidehev', fly: 'kabel-fly', flylow: 'kabel-fly-lav-hoy', pecdeck: 'pec-deck', revfly: 'reverse-pec-deck', reardb: 'rear-delt-fly', facepull: 'face-pull', extrot: 'utadrotasjon', walk: 'gange baklengs-gange', incwalk: 'gange-motbakke', carry: 'farmers-carry', kneewall: 'knee-to-wall', calfstretch: 'leggstrekk', roller: 'foam-roller-legg', couch: 'couch-stretch', glutestretch: 'glute-stretch', breath: 'diafragmapust', anklepump: 'ankelpump', shift: 'vektforskyvning', balance: 'balanse', chairext: 'sittende-knestrekk',
};
const BY = new Map(Object.entries(USE).flatMap(([k, v]) => v.split(' ').map((id) => [id, k])));
export const motionOf = (id) => BY.get(id) || null;
export const hasFigure = (id) => BY.has(id);
export const motionCue = (id) => M[BY.get(id)]?.cue || '';
export const MUSCLES = { quads: 'Fremside lår', hams: 'Bakside lår', glutes: 'Sete', calves: 'Legger', tib: 'Fremside legg', chest: 'Bryst', back: 'Rygg', delts: 'Skuldre', reardelts: 'Bakre skuldre', biceps: 'Biceps', triceps: 'Triceps', core: 'Kjerne', adductors: 'Innside lår' };
export const musclesOf = (id) => (M[BY.get(id)]?.m || '').split(' ').filter(Boolean).map((k) => MUSCLES[k]);

// ---------- Tegning ----------
const n1 = (v) => Math.round(v * 10) / 10;
const seg = (p, q) => `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1] + (p[0] === q[0] && p[1] === q[1] ? 0.1 : 0))}`;
const along = (p, q, a, b, off, side) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = (dy / l) * off * side, ny = (-dx / l) * off * side; return seg([p[0] + dx * a + nx, p[1] + dy * a + ny], [p[0] + dx * b + nx, p[1] + dy * b + ny]); };
function leg(h, o) {
  if (o.la) { const k = add(h, down(o.la[0]), LEN.thigh); return [k, add(k, down(o.la[1]), LEN.shank)]; }
  return joint(h, o.f, LEN.thigh, LEN.shank, 1);
}
const arm = (s, o) => { if (o.aa) { const e = add(s, down(o.aa[0]), LEN.upper); return [e, add(e, down(o.aa[1]), LEN.fore)]; } return joint(s, o.hd, LEN.upper, LEN.fore, -1); };
const foot = (a, F) => { const d = [Math.cos(rad(F)), Math.sin(rad(F))], n = [-d[1], d[0]]; return [add(add(a, d, -4), n, 5), add(add(a, d, 13), n, 6)]; };

/** Alle deler i én stilling: [klasse, tykkelse, bane]. Rekkefølgen er lik i alle stillinger. */
function side(M0, p) {
  const out = [], put = (c, w, d) => out.push([c, w, d]), on = new Set(M0.m.split(' ')), F = p.F ?? 0;
  let h = p.h, f = p.f, kneel = null;
  if (p.toe) { const d = [Math.cos(rad(F)), Math.sin(rad(F))], n = [-d[1], d[0]]; f = add(add(p.toe, d, -13), n, -6); h = h || add(f, [-2, -82.5]); }
  if (p.kn) { kneel = p.kn; h = add(kneel, [Math.sin(rad(p.kt)), -Math.cos(rad(p.kt))], LEN.thigh); }
  const u = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))], fr = [Math.cos(rad(p.t)), Math.sin(rad(p.t))], s = add(h, u, LEN.torso), head = add(add(s, u, 18), fr, 3);
  const [k, a] = kneel ? [kneel, add(kneel, [-1, 0.02], LEN.shank)] : leg(h, { la: p.la, f });
  const handAt = p.hc ? add(add(s, u, -12), fr, 12) : p.hh ? add(h, fr, 14) : p.hk ? add(add(s, u, 14), fr, 12) : p.hs ? add(s, p.hs) : p.hd;
  const [e, w] = arm(s, { aa: M0.still ? [0, 2] : p.aa, hd: handAt });
  const L = M0.load, far = p.f2 || p.l2;
  // Fjerneste arm og bein
  if (p.a2 || p.d2) { const [e2, w2] = arm(s, { aa: M0.still ? [0, 2] : p.a2, hd: p.d2 }); put('far', 9, seg(s, e2)); put('far', 7.5, seg(e2, w2)); }
  let a2;
  if (far) { const [k2, q] = leg(h, { la: p.l2, f: p.f2 }); a2 = q; const [x, y] = foot(q, p.F2 ?? 0); put('far', 15, seg(h, k2)); put('far', 10.5, seg(k2, q)); put('far', 7, seg(x, y)); }
  if (L === 'cable' || L === 'cablebar' || L === 'strap') put('wire', 2, seg([M0.c[1], M0.c[2]], w));
  if (L === 'ankle') put('wire', 2, seg([214, 172], a2));
  if (L === 'sled') { put('gear', 7, seg([178, 172], [214, 172])); put('gear', 5, seg([186, 168], [186, 140])); put('wire', 2, seg(w, [186, 150])); }
  if (L === 'platform') { const d = [Math.cos(rad(F)), Math.sin(rad(F))], n = [-d[1], d[0]], c = add(a, n, 10); put('gear', 7, seg(add(c, d, -16), add(c, d, 26))); }
  if (L === 'belt') { put('wire', 2.5, seg(add(h, [2, 6]), [h[0] + 4, 152])); put('gear', 13, seg([h[0] - 4, 158], [h[0] + 12, 158])); }
  // Kropp
  put('body', 15.5, seg(h, k)); put('body', 11, seg(k, a)); const [heel, toe] = kneel ? [add(a, [-2, -1]), add(a, [-10, 3])] : foot(a, F); put('shoe', 7, seg(heel, toe));
  put('body', 21, seg(add(h, u, 3), add(s, u, -5))); put('body', 9, seg(s, head)); put('head', 19, seg(head, head));
  // Muskler
  if (on.has('quads')) put('hot', 6.5, along(h, k, 0.22, 0.86, 3.4, 1)); if (on.has('hams')) put('hot', 6, along(h, k, 0.25, 0.88, 3.6, -1)); if (on.has('adductors')) put('hot', 6, along(h, k, 0.15, 0.75, 0, 1));
  if (on.has('glutes')) { const g = add(add(h, fr, -4.5), u, -1); put('hot', 12, seg(g, g)); }
  if (on.has('calves')) put('hot', 5.5, along(k, a, 0.14, 0.52, 2.4, -1)); if (on.has('tib')) put('hot', 4, along(k, a, 0.15, 0.7, 2.6, 1));
  const tor = (x, y, o, c) => put('hot', c, seg(add(add(h, u, x), fr, o), add(add(h, u, y), fr, o)));
  if (on.has('chest')) tor(32, 41, 5, 9); if (on.has('back')) tor(20, 42, -5.5, 8); if (on.has('core')) tor(8, 26, 5, 7);
  if (L === 'hip') { const c = add(h, fr, 13); put('plate', 30, seg(c, c)); put('hub', 7, seg(c, c)); }
  if (L === 'back') { const c = add(add(s, u, 3), fr, -8); put('plate', 32, seg(c, c)); put('hub', 7, seg(c, c)); }
  if (L === 'shoulder') put('gear', 9, seg(add(add(s, u, 7), fr, -3), add(add(s, u, 7), fr, 7)));
  if (L === 'knee') put('gear', 9, seg(add(k, [-12, -13]), add(k, [6, -13])));
  if (L === 'shin' || L === 'calf') { const d = add(a, [k[0] - a[0], k[1] - a[1]], 0.1), q = [a[0] - k[0], a[1] - k[1]], l = Math.hypot(...q), c = add(d, [q[1] / l, -q[0] / l], L === 'shin' ? 11 : -11); put('gear', 12, seg(c, c)); }
  if (L === 'band') put('band', 4, seg(add(k, [-6, 5]), [214, 116]));
  const weight = () => { if (L === 'plate') { put('plate', 32, seg(w, w)); put('hub', 7, seg(w, w)); } if (L === 'smallplate') { put('plate', 22, seg(w, w)); put('hub', 6, seg(w, w)); } if (L === 'db') { put('plate', 13, seg(add(w, [-5, 0]), add(w, [5, 0]))); put('hub', 4, seg(add(w, [-5, 0]), add(w, [5, 0]))); } if (L === 'kb') put('plate', 19, seg(add(w, down(p.t < 20 ? 90 : -20), 10), add(w, down(p.t < 20 ? 90 : -20), 10))); if (L === 'wheel') { put('plate', 26, seg(w, w)); put('hub', 7, seg(w, w)); } };
  weight();
  // Nærmeste arm
  put('arm', 10, seg(s, e)); put('arm', 8, seg(e, w));
  if (on.has('delts')) put('hot', 10, seg(add(s, u, -1), add(add(s, u, -1), [e[0] - s[0], e[1] - s[1]], 0.18)));
  if (on.has('biceps')) put('hot', 5, along(s, e, 0.3, 0.85, 2.2, 1)); if (on.has('triceps')) put('hot', 5, along(s, e, 0.25, 0.85, 2.2, -1));
  if (L === 'handle' || L === 'cable' || L === 'strap') put('grip', 6, seg(add(w, [0, -5]), add(w, [0, 5]))); if (L === 'cablebar') put('grip', 5, seg(add(w, [-9, 0]), add(w, [9, 0])));
  return out;
}
function frontal(M0, p) {
  const out = [], put = (c, w, d) => out.push([c, w, d]), on = new Set(M0.m.split(' ')), c = p.cx, L = M0.load, both = (fn) => [-1, 1].forEach(fn), hx = 12;
  if (L === 'fcable') both((q) => put('wire', 2, seg([120 + q * M0.c[1], M0.c[2]], [c + q * p.w[0], p.sy + p.w[1]])));
  both((q) => { const h = [c + q * 9, p.hy], a = [120 + q * hx, 170]; put('body', 15, seg(h, [(h[0] + a[0]) / 2 + q, 134])); put('body', 11, seg([(h[0] + a[0]) / 2 + q, 134], a)); put('shoe', 8, seg(add(a, [0, 5]), add(a, [q * 5, 6]))); if (on.has('calves')) put('hot', 6, seg([a[0] - q * 0.5, 142], [a[0], 154])); });
  put('body', 26, seg([c, p.hy - 4], [c, p.sy + 12])); put('body', 15, seg([c - 11, p.sy + 5], [c + 11, p.sy + 5]));
  if (M0.bent) put('head', 21, seg([c, p.sy + 10], [c, p.sy + 10])); else { put('body', 9, seg([c, p.sy], [c, p.sy - 12])); put('head', 20, seg([c, p.sy - 20], [c, p.sy - 20])); }
  if (on.has('chest')) both((q) => put('hot', 11, seg([c + q * 5, p.sy + 13], [c + q * 11, p.sy + 11])));
  both((q) => { const s = [c + q * 18, p.sy + 5], e = [c + q * (p.e[0]), p.sy + p.e[1]], w = [c + q * p.w[0], p.sy + p.w[1]]; put('arm', 10, seg(s, e)); put('arm', 8, seg(e, w)); if (on.has('delts') || on.has('reardelts')) put('hot', 10.5, seg(s, add(s, [e[0] - s[0], e[1] - s[1]], 0.22))); if (L === 'db') { put('plate', 14, seg(add(w, [0, -2]), add(w, [0, 2]))); put('hub', 5, seg(w, w)); } if (L === 'handle' || L === 'fcable') put('grip', 6, seg(add(w, [0, -5]), add(w, [0, 5]))); });
  return out;
}
const prop = ([k, a, b, c, d]) => (k === 'box' ? `<rect class="prop" x="${a}" y="${b}" width="${c}" height="${d}" rx="3"/>` : k === 'dot' ? `<circle class="gear" cx="${a}" cy="${b}" r="${c / 2}"/>` : `<path class="rail" d="M${a} ${b}L${c} ${d}"/>`);

const cache = new Map();
/** SVG for en øvelse. `move` gir animasjon, ellers vises stillingen `at` (0 er start, 1 er slutt). */
export function figure(id, { move = false, at = 0.8, label = '' } = {}) {
  const key = `${id}|${move}|${at}|${label}`; if (cache.has(key)) return cache.get(key);
  const mo = M[BY.get(id)]; if (!mo) return '';
  const draw = mo.front ? frontal : side, N = 12, frames = move ? Array.from({ length: N + 1 }, (_, i) => draw(mo, mix(mo.a, mo.b, (1 - Math.cos((i / N) * Math.PI)) / 2))) : [draw(mo, mix(mo.a, mo.b, at))];
  const dur = mo.fast ? 1.6 : mo.hold ? 4 : 3.2;
  const body = frames[0].map(([c, w, d], i) => {
    const v = frames.map((f) => f[i][2]), same = v.every((x) => x === d);
    return `<path class="${c}" stroke-width="${w}" d="${d}"${same ? '/>' : `><animate attributeName="d" dur="${dur}s" repeatCount="indefinite" values="${[...v, ...v.slice(0, -1).reverse()].join(';')}"/></path>`}`;
  }).join('');
  const svg = `<svg class="fig" viewBox="0 -34 240 222" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path class="floor" d="M14 181H226"/>${(mo.props || []).map(prop).join('')}${body}</svg>`;
  cache.set(key, svg); return svg;
}
