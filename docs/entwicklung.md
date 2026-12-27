# Doku für die Weiterarbeit

Kurzer Einstieg für alle, die später am Projekt weiterarbeiten. Beschreibt, was tatsächlich gebaut ist. Der [technische Entwurf](technik.md) enthält auch Ideen, die es im Code nicht gibt, etwa TypeScript, einen Worker oder einen Routingdienst.

## Aufbau

MissingMile ist eine statische Webseite aus HTML, CSS und JavaScript, ohne Server und ohne Datenbank. Alles liegt in `prototype/`.

| Datei | Aufgabe |
| --- | --- |
| `index.html`, `style.css` | Oberfläche ([Styleguide](styleguide.md)) |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Wegpunkt-Favicon (hell/dunkel) und iOS-Homescreen-Icon |
| `app.js` | Karte, Zeichnen, Öffnen, Kürzen, Rückgängig |
| `routing.js` | Wegenetz aus den Kartenkacheln und kürzester Weg |
| `gaps.js` | Lücken erkennen und Strecke kürzen |
| `gpx.js` | GPX lesen, prüfen und Angaben übernehmen, Programmcode aussortieren |
| `fit.js` | FIT lesen, ohne fremde Bibliothek |
| `formats.js` | FIT, TCX, KML, KMZ, GeoJSON und ZIP-Archive in GPX umwandeln |
| `times.js` | Zeiten lesen und verteilen |
| `elevation.js` | Höhen aus Geländekacheln |
| `lay.js` | Aufzeichnung auf die Wege legen |
| `save.js` | Speichermenü und GPX-Ausgabe |
| `language.js` | Sprache, Einheiten und Zahlen. Texte im Code mit ``say`…` `` schreiben, Deutsch ist der Schlüssel |
| `texts-en.js` | Englische Texte. `check.cjs` meldet fehlende und überflüssige |
| `basemap/` | Kartenstil und Dateizugriff aus OpenFireMapV2, [Herkunft](../prototype/basemap/README.md) |
| `vendor/`, `fonts/` | Leaflet und Kartenschriften |
| `build.cjs` | Bündelt die Karte nach `prototype/dist` (nicht im Repo) |

Eine Strecke ist eine Liste von Teilen. Jeder Teil ist aufgezeichnet, gezeichnet oder eine offene Lücke. So bleiben Messpunkte beim Bearbeiten erhalten, und die Karte kann Gemessenes und Ergänztes unterschiedlich zeigen.

## Fremde Dienste

Alle werden zur Laufzeit im Browser geladen. Kein Schlüssel und kein Konto nötig.

| Dienst | Wofür | Bei Ausfall |
| --- | --- | --- |
| OpenFireMap | Karte und Wege | OSM-Standardkarte, nur freies Zeichnen |
| tile.openstreetmap.org | Ersatzkarte | Kein Hintergrund |
| Bayerische Vermessungsverwaltung | Luftbild | Kein Luftbild |
| Terrain Tiles bei Amazon | Höhen, nur mit Häkchen | Speichern ohne Höhen |

**Wichtig bei einer neuen Adresse:** Der Kartenserver von OpenFireMap muss sie freigeben (CORS). Bisher ist dafür `http://localhost:8000` vorgesehen. Quellen und Lizenzen stehen unter [Herkunft und Tests](../prototype/README.md#herkunft-und-tests).

## Testen

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
npm run test:browsers
```

`npm test` baut die Karte und startet danach drei Prüfungen: `check.cjs` für Berechnungen und 40 Vergleichsrouten, `tests/garmin/pruefen.cjs` für die Garmin-Testdateien und `test.cjs` für die Bedienung in Chromium. `npm run test:browsers` wiederholt die Bedienung in Firefox und WebKit, je einmal schmal und breit. Die Tests laufen ohne echte Netzzugriffe. In GitHub laufen dieselben Prüfungen in sieben parallelen Teilen. `build` fasst sie zusammen und ist nur grün, wenn alle grün sind.

## Etwas ändern

1. Anforderung in [anforderungen.md](anforderungen.md) ergänzen oder anpassen, mit Abnahme.
2. Test schreiben, dann den Code.
3. Arbeitsbranch und Pull Request gegen `main`. Direkt auf `main` geht nichts.
4. Check `build` und Codex-Review abwarten. Den Merge entscheidet Frank März.

Nur erfundene Testtracks einchecken, keine echten Läufe. Alle Regeln stehen in [AGENTS.md](../AGENTS.md).

## Neuer Dienst oder neue Adresse

Die Seite darf nur die Adressen erreichen, die in `prototype/index.html` in der Sicherheitsregel (`Content-Security-Policy`) stehen. Kommt ein Dienst dazu, dort ergänzen und in `prototype/datenschutz/index.html` auf Deutsch und Englisch beschreiben, mit neuem Stand. Ein Test vergleicht beides.

## Noch offen vor einer öffentlichen Webseite

- [Garmin-Import testen](garmin-test.md)
- Echte Handys und Screenreader prüfen
- Hosting einrichten und die neue Adresse beim Kartenserver freigeben
