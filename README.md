# MissingMile

*Fix your track. Plan the next one.*

**Uhr zu spät gestartet oder vergessen zu stoppen? MissingMile repariert die Aufzeichnung. Und die nächste Runde planst du mit wenigen Klicks.** Fehlende Stücke zeichnest du auf der Karte nach, die Linie folgt dabei den Wegen. Was zu viel ist, schneidest du ab. Ohne Konto, ohne Werbung, und deine Datei bleibt auf deinem Gerät.

![Geöffnete Aufzeichnung mit einer Lücke auf der Karte](docs/bilder/luecke.png)

## Was die Basisversion kann

| Problem | Lösung |
| --- | --- |
| Zu spät gestartet | Den fehlenden Anfang vor die Aufzeichnung zeichnen |
| Zu früh gestoppt | Den fehlenden Rest anhängen |
| Zu spät gestoppt, etwa erst nach der Heimfahrt | Das Ende kürzen, am Anfang geht es genauso |
| Nach einer Pause nicht weiter aufgezeichnet | Die Lücke mit einem Klick schließen |
| Gar nicht aufgezeichnet | Den ganzen Weg neu zeichnen |

Gespeichert wird immer eine neue Datei, das Original bleibt unverändert. Wie es Schritt für Schritt geht, steht in der [Anleitung](docs/anleitung.md).

## Starten

Eine Vorschau läuft unter https://missingmile.de. Sie kann älter sein als der Stand hier. Auf dem eigenen Rechner brauchst du Node.js mit npm und Python 3:

```bash
npm ci
npm start
```

Danach http://localhost:8000 im Browser öffnen. Für Karte und Wege ist Internet nötig.

## Gut zu wissen

- **Garmin ist noch nicht geprüft.** Ob Garmin Connect die korrigierte Datei annimmt, vor allem neben der alten Aktivität, ist offen. Das Original in Garmin Connect deshalb behalten.
- Gedacht für Laufen und Wandern. Öffnen lassen sich GPX, FIT, TCX, KML, KMZ und GeoJSON, auch das ZIP-Archiv von Garmin Connect. Gespeichert wird als GPX, FIT, TCX, KML, KMZ oder GeoJSON, zum Drucken und Zeigen auch als A4-Blatt (PDF oder Bild). Ob Garmin, Komoot und Google die neuen Formate annehmen, ist noch nicht geprüft. FIT, TCX und das ZIP-Archiv sind mit echten Garmin-Dateien geprüft, KML, KMZ und GeoJSON bisher nur mit selbst erzeugten.
- Wegen folgen geht in Deutschland, Österreich, der Schweiz, Liechtenstein und Luxemburg. Frei zeichnen geht überall.
- Ergänzte Wege und Zeiten sind Schätzungen. Puls wird nicht erfunden.
- Getestet wird automatisch in Chromium, Firefox und WebKit, der Technik hinter Safari. Safari auf dem Mac ist von Hand ausprobiert. Auf einem echten Handy ist noch nichts geprüft.

Weitere Einzelheiten stehen unter [Grenzen](prototype/README.md#grenzen).

## Datenschutz

Die Datei wird nur im Browser gelesen und nicht hochgeladen. Die Wege berechnet der Browser selbst. Die Kartenanbieter sehen, welche Kartenausschnitte geladen werden. Wer **Höhen ergänzen** ankreuzt, lädt zusätzlich grobe Geländekacheln von Amazon, nur für das Gebiet ohne Höhen. Ausführlich: [Datenschutzerklärung](prototype/datenschutz/index.html) und [Impressum](prototype/impressum/index.html), auf der Seite am unteren Rand verlinkt.

## Unterlagen

- [Anleitung](docs/anleitung.md) · Bedienung und Hilfe bei Problemen
- [Doku für die Weiterarbeit](docs/entwicklung.md) · Aufbau, Tests und Ablauf bei Änderungen
- [Styleguide](docs/styleguide.md) · Marke, Logo, Farben, Layout und verbindliche UI-Regeln für Agents
- [Ideen für die erweiterte Version](docs/plan.md#erweiterte-version)
- [Lastenheft](docs/anforderungen.md), [Bedienkonzept](docs/design.md), [technischer Entwurf](docs/technik.md) und [Projektplan](docs/plan.md)
- [Barrierefreiheit](docs/barrierefreiheit.md), [Garmin-Test](docs/garmin-test.md) und [Import-Test](docs/import-test.md) · Was ist geprüft, was ist offen?
- [Aufgaben in GitHub](https://github.com/FrnkMrz/MissingMile/issues)

## Lizenz und Markenschutz

Der Quellcode von MissingMile steht unter der [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE). Wer den Code verändert und als Webdienst betreibt, muss seine Änderungen unter derselben Lizenz offenlegen und Urheberhinweise erhalten.

Name (**MissingMile**) und **Wegpunkt-Logo** (Signet, Wortmarke, Favicons und App-Icons) sind ausdrücklich von der Open-Source-Lizenz ausgenommen (**Alle Rechte vorbehalten**, © Frank März) – siehe [TRADEMARKS.md](TRADEMARKS.md).

Die **Strichmännchen** und alles, was ihnen unterwegs begegnet, stammen aus [Strichlauf](https://github.com/FrnkMrz/strichlauf). Diese Zeichnungen stehen unter [CC BY-NC 4.0](prototype/vendor/strichlauf/LICENSE-ZEICHNUNGEN.txt), auch auf Impressum, Datenschutz und Hilfe: weitergeben und verändern mit Namensnennung, aber nicht kommerziell. Frühere Fassungen von MissingMile bis 26.12.6 enthielten sie unter der AGPL-3.0, dabei bleibt es für diese Fassungen.

Übernommene Teile (u. a. Grundkarte aus OpenFireMapV2 unter MIT) und Kartendaten haben [eigene Angaben](prototype/README.md#herkunft-und-tests). Karte und Wege: © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL.
