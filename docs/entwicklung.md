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
| `fit.js` | FIT lesen und schreiben, ohne fremde Bibliothek. In den Tests liest `fit-file-parser` (MIT) die Dateien gegen |
| `formats.js` | FIT, TCX, KML, KMZ, GeoJSON und ZIP-Archive in GPX umwandeln |
| `export.js` | FIT, TCX, KML, KMZ und GeoJSON aus dem fertigen GPX schreiben |
| `times.js` | Zeiten lesen und verteilen |
| `elevation.js` | Höhen aus Geländekacheln |
| `aerial.js`, `aerial.json` | Luftbilddienste je Gebiet, Auswahl nach Kartenmitte und Gebietsgrenzen |
| `profile.js` | Höhenprofil unter der Karte, Marken je Kilometer oder Meile |
| `sheet.js` | A4-Blatt zeichnen, als PDF oder Bild ausgeben |
| `link.js` | Strecke als Text für Link und QR-Code, lesen und schreiben (A21) |
| `share.js` | Link kopieren und öffnen, Größe und Voreinstellung des QR-Codes |
| `find.js` | Eigener Standort und Ortssuche auf der leeren Karte |
| `update.js` | Hinweis auf eine neue Version. Die Nummer berechnet `site.cjs` aus dem Inhalt aller Dateien, es ist nichts von Hand zu pflegen |
| `lay.js` | Aufzeichnung auf die Wege legen |
| `direction.js` | Strecke zeichnen, mit Richtungspfeilen und getrenntem Hin- und Rückweg |
| `save.js` | Speichermenü und GPX-Ausgabe |
| `about.js` | Infodialog mit den beiden Pfaden (A01) |
| `story.js` | Setzt die stumme Geschichte in den Kopf der Startseite (A01). Die Geschichte selbst kommt aus `vendor/strichlauf/` |
| `vendor/strichlauf/` | Geschichte und alle Strichmännchen als fertige Datei aus dem Projekt [Strichlauf](https://github.com/FrnkMrz/strichlauf), [Styleguide](styleguide.md#strichmännchen). Nie von Hand ändern, siehe [unten](#neue-fassung-der-geschichte-übernehmen) |
| `hilfe/` | Hilfeseite auf Deutsch. Der Text steht in `index.html`, `hilfe.js` zeichnet nur die Figuren aus `vendor/strichlauf/`. Änderungen an der Bedienung auch dort und in [anleitung.md](anleitung.md) nachtragen (A01) |
| `language.js` | Sprache, Einheiten und Zahlen. Texte im Code mit ``say`…` `` schreiben, Deutsch ist der Schlüssel |
| `texts-en.js`, `texts-fr.js`, `texts-it.js` | Englische, französische und italienische Texte. `check.cjs` meldet fehlende und überflüssige |
| `basemap/` | Kartenstil und Dateizugriff aus OpenFireMapV2, [Herkunft](../prototype/basemap/README.md) |
| `vendor/`, `fonts/` | Leaflet, Strichlauf und Kartenschriften |
| `basemap/qr.js` | QR-Code zeichnen mit `qrcode-generator` (MIT). In den Tests liest `jsqr` (Apache 2.0) ihn zurück |
| `build.cjs` | Bündelt Karte und QR-Code nach `prototype/dist` (nicht im Repo) |
| `site.cjs` | Stellt die Dateien der Webseite in `site/` zusammen (nicht im Repo) |

Eine Strecke ist eine Liste von Teilen. Jeder Teil ist aufgezeichnet, gezeichnet oder eine offene Lücke. So bleiben Messpunkte beim Bearbeiten erhalten, und die Karte kann Gemessenes und Ergänztes unterschiedlich zeigen.

## Extensions: Zusatzdaten zur Grundkarte

Die Grundkarte von OpenFireMap kennt bei kleinen Wegen nur „Feldweg“ und „Pfad“. Was OpenStreetMap darüber hinaus weiß, steht in einer zweiten Kartendatei, den **Extensions**. Die Pipeline von OpenFireMap baut sie, MissingMile und OpenFireMap nutzen sie gemeinsam. So sehen Wege in beiden Karten gleich aus.

| Ebene | Inhalt | In MissingMile |
| --- | --- | --- |
| `ways` | Feldwege, Fuß- und Radwege, Pfade und Treppen mit Belag, Grad und Sichtbarkeit | gezeichnet (A23) |
| `crossings` | Bahnübergänge mit Schranken und Lichtzeichen | noch nicht genutzt |
| `limits` | Durchfahrtshöhen und Gewichtsgrenzen | noch nicht genutzt |

- **Adresse:** `basemap/ways.json` auf dem Kartenserver nennt die aktuelle Datei `basemap/ways-….pmtiles`, ihren Datenstand und das abgedeckte Gebiet. Das `ways` im Namen stammt aus der Zeit, als nur Wege darin standen. Es bleibt, weil beide Projekte die Datei darunter laden.
- **Gebiet:** Deutschland, Österreich, Schweiz, Liechtenstein und Luxemburg. Außerhalb davon oder bei einem Ausfall erscheinen die Wege der Grundkarte.
- **Unbekannt ist nicht „nein“:** Fehlt eine Angabe in OpenStreetMap, fehlt sie auch hier. Die Karte darf daraus nichts ableiten.
- **Einrasten:** Es nutzt weiterhin die Wege der Grundkarte. Die Extensions ändern nur das Aussehen.
- **Code:** `basemap/ways.mjs` (Aussehen) und `basemap/index.js` (Laden).

## Fremde Dienste

Alle werden zur Laufzeit im Browser geladen. Kein Schlüssel und kein Konto nötig.

| Dienst | Wofür | Bei Ausfall |
| --- | --- | --- |
| OpenFireMap | Karte und Wege | OSM-Standardkarte, nur freies Zeichnen |
| Extensions von OpenFireMap | Aussehen der Wege nach Zustand | Wege wie in der Grundkarte |
| tile.openstreetmap.org | Ersatzkarte | Kein Hintergrund |
| nominatim.openstreetmap.org | Ortssuche, erst nach „Suchen“ | Hinweis, Karte von Hand verschieben |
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

`npm test` baut die Karte und startet danach vier Prüfungen: `check.cjs` für Berechnungen und 40 Vergleichsrouten, `tests/garmin/pruefen.cjs` für die Garmin-Testdateien, `tests/import/pruefen.cjs` für die Dateien des Import-Tests und `test.cjs` für die Bedienung in Chromium. `npm run test:browsers` wiederholt die Bedienung in Firefox und WebKit, je einmal schmal und breit. Die Tests laufen ohne echte Netzzugriffe. In GitHub laufen dieselben Prüfungen in sieben parallelen Teilen. `build` fasst sie zusammen und ist nur grün, wenn alle grün sind.

Auf GitHub laufen dieselben Prüfungen in einem fertigen Abbild von Microsoft, das alle drei Browser enthält (`.github/workflows/checks.yml`). Wird `playwright` in `package.json` erneuert, muss dort die Version samt Prüfsumme mitgeändert werden.

## Etwas ändern

1. Anforderung in [anforderungen.md](anforderungen.md) ergänzen oder anpassen, mit Abnahme.
2. Test schreiben, dann den Code.
3. Arbeitsbranch und Pull Request gegen `main`. Direkt auf `main` geht nichts.
4. Check `build` und Codex-Review abwarten. Den Merge entscheidet Frank März.

Nur erfundene Testtracks einchecken, keine echten Läufe. Alle Regeln stehen in [AGENTS.md](../AGENTS.md).

## Neuer Dienst oder neue Adresse

Die Seite darf nur die Adressen erreichen, die in `prototype/index.html` in der Sicherheitsregel (`Content-Security-Policy`) stehen. Kommt ein Dienst dazu, dort ergänzen und in `prototype/datenschutz/index.html` in allen vier Sprachen beschreiben, mit neuem Stand. Ein Test vergleicht beides.

## Webseite veröffentlichen

Nur nach ausdrücklicher Freigabe des Nutzers, immer von einem sauberen, geprüften Stand von `main`. Es gibt keine automatische Veröffentlichung.

1. `npm ci && npm run site` stellt die Dateien in `site/` zusammen und meldet, wenn eine fehlt. Aufgenommen wird nur, was git kennt.
2. `npx wrangler@4.177.0 deploy --dry-run` zeigt, was hochgeladen würde.
3. `npx wrangler@4.177.0 deploy` veröffentlicht. Die Anmeldung bei Cloudflare macht der Nutzer selbst, Schlüssel gehören nicht ins Repo.
4. Danach Karte, Datei öffnen und Speichern auf der Seite mit Testdaten ausprobieren. Zurück geht es mit `npx wrangler@4.177.0 rollback`.

Einstellungen stehen in `wrangler.jsonc`, die Kopfzeilen in `prototype/site.cjs`. Nach Nutzerentscheidung vom 29.12.2026 ist `missingmile.de` indexierbar; nur `test.missingmile.de` erhält `noindex`. HSTS startet mit einer kurzen Gültigkeit (300 Sekunden); vor einer längeren Laufzeit Cloudflare und alle Subdomains auf HTTPS prüfen. Eine `Cross-Origin-Resource-Policy: same-origin` würde die Kartenbilder anderer Hosts sperren und wird deshalb nicht gesetzt. Der Kartenserver gibt `missingmile.de`, `test.missingmile.de` und die alte Adresse `missingmile.openfiremap.org` frei (CORS, geprüft am 28.12.2026). Ohne Freigabe zeigt eine Webseite nur die OSM-Ersatzkarte, und **Wegen folgen** geht dort nicht.

## Testversion

Dieselben Dateien unter `test.missingmile.de`, erkennbar am Wort „Test“, am Strich unter der Kopfzeile und am dunklen Icon ([Plan](plan-domain.md)).

1. `npm ci && npm run site:test` stellt die Dateien in `site-test/` zusammen. `site.cjs` setzt nur die Kennzeichnung ein, sonst sind es die Dateien der Webseite.
2. `npx wrangler@4.177.0 deploy --env test --dry-run`, danach ohne `--dry-run`.

Der Nutzer hat am 28.12.2026 festgelegt: Die Testversion zeigt immer, was gerade nach `main` gemergt wurde, dafür ist keine weitere Freigabe nötig. Die Hauptdomain wird nur neu veröffentlicht, wenn er ein Release ansagt. Ein Merge allein ist keine Release-Freigabe.

**Achtung:** Ohne `--env test` geht der Befehl an die echte Webseite.

## Noch offen vor einer angekündigten Webseite

- [Garmin-Import testen](garmin-test.md)
- [Import in Garmin, Komoot und My Maps testen](import-test.md)
- Echte Handys und Screenreader prüfen

## Neue Fassung der Geschichte übernehmen

Neue Szenen und Figuren entstehen nur in [Strichlauf](https://github.com/FrnkMrz/strichlauf), dort werden auch ihre Regeln geprüft. MissingMile bindet einen festen Stand ein.

**Von selbst:** Viermal am Tag sieht [strichlauf.yml](../.github/workflows/strichlauf.yml) nach, ob in Strichlauf etwas Neues auf `main` liegt und dort alle Prüfungen grün sind. Dann öffnet es hier einen Pull Request „A01: Neue Motive aus Strichlauf“ mit der Liste der Änderungen und stößt die Prüfungen an. Sind alle Prüfungen grün, trägt der Ablauf das Ergebnis als Status `build` ein, weil GitHub selbst angestoßene Prüfungen sonst nicht zählt, und mergt den Pull Request. Das ist die einzige Ausnahme vom Mergen von Hand ([AGENTS.md](../AGENTS.md)).

- **Er wartet auf einen Menschen**, wenn eine Prüfung rot ist, wenn sich mehr ändert als Skript, Stil, Prüfsummen und Stand der Geschichte (auch bei den Lizenztexten) oder wenn die Datei gepackt um mehr als 50 KB wächst. Der Grund steht als Kommentar im Pull Request. Kommt vorher noch mehr dazu, wächst derselbe Pull Request mit.
- **Aufhalten:** Als Entwurf markiert bleibt er liegen. Wer ihn ohne Mergen schließt, lehnt diesen Stand ab. Der nächste neue Stand kommt wieder.
- Auf Testversion und Webseite kommt der neue Stand erst mit der nächsten [Veröffentlichung](#webseite-veröffentlichen).
- Sofort nachsehen: in GitHub unter **Actions → Neue Motive aus Strichlauf → Run workflow**.
- Nötig ist die Einstellung **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**. Ein eigener Zugangsschlüssel ist nicht nötig.
- GitHub schaltet Zeitpläne in öffentlichen Repos ab, wenn dort 60 Tage nichts passiert. Unter **Actions** lässt sich der Ablauf dann wieder einschalten.

**Von Hand:** in Strichlauf auf dem gewünschten Stand `npm run build`, dann hier `node prototype/strichlauf.cjs <Ordner dist> <volle Nummer des Commits>` und `npm test`. `check.cjs` meldet, wenn Prüfsummen oder Version nicht passen und wenn der Hilfeseite eine Figur fehlt.
