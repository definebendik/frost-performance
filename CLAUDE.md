# Regler for repoet

## Versjoner

Hver endring som sendes ut får neste versjonsnummer: 0.2, 0.3, 0.4 og så videre. 0.2 er betaen.

1. Øk `VERSION` i `js/version.js`, og legg endringene øverst i `CHANGES`.
2. Skriv det samme i `CHANGELOG.md`.
3. Sett samme nummer i `package.json` (`0.3.0`) og i `CACHE` i `sw.js` (`frost-v0.3`).
4. Nye filer i `js/` skal inn i `FILES` i `sw.js`.
5. Kjør `npm test`. En test feiler hvis numrene ikke er like.
6. Merk commiten med en tagg, for eksempel `v0.3`.

## Kode

- Ingen avhengigheter og ikke noe byggesteg.
- Øvelses-id-er endres aldri, for loggen peker på dem.
- Ingen personlige data i koden. Repoet er åpent.
- Videoer i `js/videos.js` skal ha kontrollert tittel og kanal.
