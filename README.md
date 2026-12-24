# Frost Performance

**Versjon 0.5 beta.** Se [CHANGELOG.md](CHANGELOG.md) for endringer.

Personlig treningsapp på norsk, laget for mobilen i gymmet. Ingen abonnement, ingen byggesteg og ingen avhengigheter.

## Hva den gjør

- **Profil**: alder, høyde, vekt, mål, styrke, skader og begrensninger er det første du fyller ut.
- **Faseplan**: 5–10 faser laget fra profilen. Hver fase tilpasses med vekt og smerte når den starter.
- **Mat**: kalorier, makro, sju dager med måltider og handleliste, justert etter vektutviklingen.
- **Teknikk**: animerte figurer viser bevegelsen og musklene, med stikkord og video.
- **Kilder**: hver fase viser artiklene i PubMed den bygger på, og hva som er praktiske valg.
- **I dag**: viser dagens økt ut fra uke og A/B-plan, og lar deg starte en hvilken som helst økt.
- **Logging**: kg, reps og RIR per sett, supersett (A1/A2), pauseklokke, bytte av øvelse underveis.
- **Progresjon**: forslag til neste vekt, grafer per øvelse, rekorder, sett per muskelgruppe, vekt og midje.
- **Program**: rediger økter, øvelser, ukeplan og notater, eller kopier programmet til en ny fase.
- **Programbibliotek**: programmer med ulikt fokus, som V-form, Tunge løft, 30 minutter og Hjemme med hantler, i tillegg til rolige perioder og rehab.
- **Rutiner**: korte økter som akilles-program og hoftemobilitet, uavhengig av programmet.
- **Måleenheter**: reps, sekunder, minutter eller meter, også per side.
- **Sikkerhetskopi**: lagre og hent inn alt som én JSON-fil.

## Slik foreslås neste vekt

Dobbel progresjon: øk reps innenfor rep-området først. Når alle settene er på toppen, øker vekten med øvelsens steg, og du begynner nederst i området igjen. Deload-økter har rundt 35 % færre sett og 75 % av vanlig vekt, og påvirker ikke senere forslag.

## Slik lages planen

Reglene ligger i `js/planner.js`. Kilder med funn og bruk ligger i `js/evidence.js`, og bare artikler der sammendraget er lest er tatt med. Næringsverdiene i `js/meals.js` er fra Matvaretabellen. Underskuddet er høyst 500 kcal per dag og 0,7 % av kroppsvekten per uke. Appen lager ikke kaloriplan ved insulinbruk, nyresykdom, graviditet, amming eller spiseforstyrrelse. Planen erstatter ikke helsepersonell.

## Kjør lokalt

```sh
npm start   # http://localhost:8080
npm test
```

## Oppbygging

| Fil | Innhold |
|---|---|
| `js/library.js` | Øvelsesbibliotek og måleenheter |
| `js/templates.js` | Programmer og rutiner i kortform |
| `js/logic.js` | Progresjon, uker og logg, uten DOM |
| `js/personal.js` | Profil, faseplan og mat på skjermen |
| `js/planner.js` | Faser, program og kalorier, uten DOM |
| `js/meals.js` | Matvarer, retter og mengder |
| `js/evidence.js` | Forskningen bak planen |
| `js/figure.js` | Animerte øvelsesfigurer |
| `js/videos.js` | Lenker til videoer |
| `js/version.js` | Versjon og endringer |
| `js/store.js` | Lokal-først lagring med valgfri synk |
| `js/app.js` | Skjermbilder og handlinger |
| `js/chart.js` | Linjediagram |
| `sw.js`, `manifest.webmanifest` | Installerbar app som virker uten nett |

Som vanlig nettside lagres alt i nettleseren på enheten. Som Claude Artifact synkes dataene også mellom enhetene dine.
