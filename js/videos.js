// Videoer som viser utførelsen. Lenkene fra Renaissance Periodization er hentet fra deres egne
// øvelseslister (help.rpstrength.com). For de andre er tittel og kanal kontrollert.
const RP = 'Renaissance Periodization', yt = (v) => `https://www.youtube.com/watch?v=${v}`;
const list = `benkpress gMgvBspQ9lk|hantelpress YQ2s_Y7g5Qk|brystpress-maskin NwzUje3z0qY|konvergerende-brystpress aV1U_mK3XOs|skra-hantelpress 5CECBjd7HLQ|skra-benkpress lJ2o89kcnxY|skra-brystpress TrTSvn5-MTk|skra-smith-press 8urE8Z8AMQ4|kabel-fly 4mfLHnFL0Uw|kabel-fly-lav-hoy e_8HLu59-to|pec-deck O-OBCfyh9Fw|push-up mm6_WcoCVTA|dips 4LA1kF7yCGo
bryststottet-roing 0UBRfiO4zDs|t-bar-roing _FrrYQxA6kc|nedtrekk-noytralt --utaPT7XYQ|nedtrekk-bredt YCKPD4BSD2E|kabelroing UCXxvVItLoM|enarms-hantelroing DMo3HJoawrU|straight-arm-pulldown G9uNaXGTJ4w|pull-up iWpoegdfgtc|chin-up 9JC1EwqezGY|trx-roing KOaCM1HMwU0|stangroing 6FZHJGzMFEc|markloft AweC3UaM14o
hantel-sidehev OuG1smZTsQQ|kabel-sidehev 2OMbdPF7mz4|reverse-pec-deck 5YK4bgzXDp0|rear-delt-fly 34gVHrkaiz0|face-pull -MODnZdnmAQ|sittende-skulderpress HzIiNhHhhtA|skulderpress-maskin WvLMauqrnK8|militaerpress G2qpTG1Eh40
kabelcurl opFVuRi_3b8|hantelcurl iixND1P2lik|preacher-curl sxA__DoLsgo|ez-bar-curl EK747VC37yE|hammercurl XOEL4MgekYE|triceps-pushdown 6Fzep104f0s|triceps-tau -xa-6cQaZKY|triceps-overhead 1u18yJELsh0|skullcrusher l3rHYPtMUo8
belt-squat L__-j2v_LPM|leg-extension m0FOpMEgero|kneboy i7J5h7BJ07g|hack-squat rYgNArpwE7E|beinpress yZmx_Ac3880|gaende-utfall eFWCn5iEbTU|utfall-bakover D-c2CWwEweo|sittende-larcurl Orxowest56U|liggende-larcurl n5WDXD_mpVY|rumensk-hantelmark cYKYGwcg0U8|rygghev 5_ejbGfdAQE|hip-thrust EF7jXP17DPE
staende-tahev N3awlEyTY98|tahev __qfDhdByMY|cable-crunch 6GMKPQVERzw|hengende-kneloft RD_A-Z15ER4`;
export const VIDEOS = {
  ...Object.fromEntries(list.split(/[|\n]/).map((x) => { const i = x.indexOf(' '); return [x.slice(0, i), { url: yt(x.slice(i + 1)), by: RP }]; })),
  'rumensk-markloft': { url: yt('_oyxCn2iSjU'), by: 'Jeff Nippard' },
  'nordic-hamstring': { url: yt('_e9vFU9-tkc'), by: 'E3 Rehab' },
  'copenhagen-plank': { url: yt('YRRnnZsRs9U'), by: 'E3 Rehab' },
  'dead-bug': { url: yt('bxn9FBrt4-A'), by: 'NASM' },
  'goblet-squat': { url: yt('nfX7IFK9UNI'), by: 'NASM' },
  'spanish-squat': { url: yt('NzBj2XEzySc'), by: 'Jake Tuura' },
  'step-up': { url: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/step-up/vid-20084661', by: 'Mayo Clinic' },
};
export const searchUrl = (name) => `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' exercise technique')}`;
