# MissingMile

*Fix your run. Plan the next one.*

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

Gespeichert wird immer eine neue GPX-Datei, das Original bleibt unverändert. Wie es Schritt für Schritt geht, steht in der [Anleitung](docs/anleitung.md).

## Starten

Es gibt noch keine öffentliche Webseite. Auf dem eigenen Rechner brauchst du Node.js mit npm und Python 3:

```bash
npm ci
npm start
```

Danach http://localhost:8000 im Browser öffnen. Für Karte und Wege ist Internet nötig.

## Gut zu wissen

- **Garmin ist noch nicht geprüft.** Ob Garmin Connect die korrigierte Datei annimmt, vor allem neben der alten Aktivität, ist offen. Das Original in Garmin Connect deshalb behalten.
- Gedacht für Laufen und Wandern. Geöffnet und gespeichert wird nur GPX.
- Wegen folgen geht in Deutschland, Österreich, der Schweiz, Liechtenstein und Luxemburg. Frei zeichnen geht überall.
- Ergänzte Wege und Zeiten sind Schätzungen. Puls wird nicht erfunden.
- Getestet wird automatisch in Chromium, Firefox und WebKit, der Technik hinter Safari. Safari auf dem Mac ist von Hand ausprobiert. Auf einem echten Handy ist noch nichts geprüft.

Weitere Einzelheiten stehen unter [Grenzen](prototype/README.md#grenzen).

## Datenschutz

Die GPX-Datei wird nur im Browser gelesen und nicht hochgeladen. Die Wege berechnet der Browser selbst. Die Kartenanbieter sehen, welche Kartenausschnitte geladen werden. Wer **Höhen ergänzen** ankreuzt, lädt zusätzlich grobe Geländekacheln von Amazon, nur für das Gebiet ohne Höhen. Ausführlich: [Datenschutzerklärung](prototype/datenschutz/index.html) und [Impressum](prototype/impressum/index.html), auf der Seite am unteren Rand verlinkt.

## Unterlagen

- [Anleitung](docs/anleitung.md) · Bedienung und Hilfe bei Problemen
- [Doku für die Weiterarbeit](docs/entwicklung.md) · Aufbau, Tests und Ablauf bei Änderungen
- [Styleguide](docs/styleguide.md) · Marke, Logo, Farben, Layout und verbindliche UI-Regeln für Agents
- [Ideen für die erweiterte Version](docs/plan.md#erweiterte-version)
- [Lastenheft](docs/anforderungen.md), [Bedienkonzept](docs/design.md), [technischer Entwurf](docs/technik.md) und [Projektplan](docs/plan.md)
- [Barrierefreiheit](docs/barrierefreiheit.md) und [Garmin-Test](docs/garmin-test.md) · Was ist geprüft, was ist offen?
- [Aufgaben in GitHub](https://github.com/FrnkMrz/MissingMile/issues)

## Lizenz und Logo

Der eigene Quellcode und die eigene Dokumentation stehen unter der [Apache License 2.0](LICENSE). Du darfst den Code auch kommerziell verwenden, ändern und weitergeben. Bei Weitergabe gib die Lizenz mit, kennzeichne geänderte Dateien und erhalte die einschlägigen Hinweise einschließlich der Namensnennung aus [NOTICE](NOTICE) gemäß Abschnitt 4. Ein sichtbarer Vermerk im Seitenkopf ist dafür nicht vorgeschrieben.

**Das Logo und die Icons sind ausgenommen.** Für eigene Produkte beachte die [Hinweise zur Marke](MARKE.md). Frühere [MIT-Fassungen](https://github.com/FrnkMrz/MissingMile/blob/c85adab/LICENSE) bleiben unter ihren bisherigen Bedingungen nutzbar.

Für [übernommene Teile und Daten](prototype/README.md#herkunft-und-tests) gelten die jeweiligen Lizenzen. OpenFireMapV2 steht unter [MIT](prototype/basemap/LICENSE). Karte und Wege stammen von [© OpenStreetMap-Mitwirkenden](https://www.openstreetmap.org/copyright) unter ODbL.
