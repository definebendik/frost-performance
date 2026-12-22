# Frost Performance

Personlig treningsapp på norsk, laget for mobilen i gymmet. Ingen abonnement, ingen byggesteg og ingen avhengigheter.

## Hva den gjør

- **I dag**: viser dagens økt ut fra uke og A/B-plan, og lar deg starte en hvilken som helst økt.
- **Logging**: kg, reps og RIR per sett, supersett (A1/A2), pauseklokke, bytte av øvelse underveis.
- **Progresjon**: forslag til neste vekt, grafer per øvelse, rekorder, sett per muskelgruppe, vekt og midje.
- **Program**: rediger økter, øvelser, ukeplan og notater, eller kopier programmet til en ny fase.
- **Programbibliotek**: Fase 2–9, deload-uke, helkroppsuke og rehab, som kopieres inn når du velger dem.
- **Rutiner**: korte økter som akilles-program og hoftemobilitet, uavhengig av programmet.
- **Måleenheter**: reps, sekunder, minutter eller meter, også per side.
- **Sikkerhetskopi**: lagre og hent inn alt som én JSON-fil.

## Slik foreslås neste vekt

Dobbel progresjon: øk reps innenfor rep-området først. Når alle settene er på toppen, øker vekten med øvelsens steg, og du begynner nederst i området igjen. Deload-økter har rundt 35 % færre sett og 75 % av vanlig vekt, og påvirker ikke senere forslag.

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
| `js/data.js` | Fase 9 |
| `js/logic.js` | Progresjon, uker og logg, uten DOM |
| `js/store.js` | Lokal-først lagring med valgfri synk |
| `js/app.js` | Skjermbilder og handlinger |
| `js/chart.js` | Linjediagram |
| `sw.js`, `manifest.webmanifest` | Installerbar app som virker uten nett |

Som vanlig nettside lagres alt i nettleseren på enheten. Som Claude Artifact synkes dataene også mellom enhetene dine.
