# Import in Garmin Connect, Komoot und Google My Maps testen

Gehört zu [#8](https://github.com/FrnkMrz/MissingMile/issues/8), Anforderung A10, Schritt 3 im [Export-Plan](plan-export.md). **Frage** · Nehmen die drei Dienste die Dateien an, die MissingMile speichert, und stimmen die Werte danach?

**Nur in Testkonten importieren.** Die Läufe sind erfunden und würden im eigenen Konto Statistik und Trainingswerte verfälschen. Verlangt ein Dienst Geld, dort abbrechen und das notieren.

## Dateien

Alle liegen in [tests/import/dateien](../tests/import/dateien). Sie wurden mit dem Speichermenü der Seite erzeugt, sind also genau das, was ein Nutzer bekommt. Der Weg ist eine berechnete Kurve am Tempelhofer Feld in Berlin, die Höhen sind ausgedacht.

| Datei | Garmin | Komoot | My Maps |
| --- | --- | --- | --- |
| `strecke-gpx.gpx`, `strecke-tcx.tcx`, `strecke-fit.fit` | ja | ja | |
| `lauf-gpx.gpx`, `lauf-tcx.tcx`, `lauf-fit.fit` | ja | ja | |
| `strecke-kml.kml`, `strecke-kmz.kmz` | | | ja |

**Das sollte im Konto stehen**

| | Strecke | Lauf |
| --- | --- | --- |
| Name | „MM Strecke GPX Prüfrunde“, je Format anders | „MM Lauf GPX Prüfrunde“. FIT enthält keinen Namen |
| Länge | 5,00 km | 3,17 km. Bei 4,17 km zählt der Dienst die Lücke mit |
| Höhenmeter | etwa 40 m bergauf | etwa 18 m bergauf |
| Datum | keins | GPX 8.12.2026, FIT 9.12.2026, TCX 10.12.2026 |
| Uhrzeit | keine | 08:05 bis 08:30 (MEZ) |
| Dauer | keine echte. FIT und TCX enthalten ein Tempo von 6:00 min/km | 19 min in Bewegung, 25 min insgesamt |
| Puls | keiner | im Schnitt 139, höchstens 148 |
| Verlauf | fast eine Runde. Zwischen Ziel und Start fehlen rund 340 m, das ist Absicht | Lücke von 08:12 bis 08:18 |

Weichen die Höhenmeter stark ab, rechnet der Dienst vermutlich mit eigenen Geländedaten. Das ist kein Fehler, bitte nur notieren.

## Ablauf

Am besten am Computer im Browser. Die Menüs konnten wir nicht in einem Konto nachprüfen, die Namen können abweichen.

**Garmin Connect**

1. Läufe: Aktivitäten → Importieren. Die drei Dateien `lauf-…` einzeln hochladen.
2. Strecken: Training → Strecken → Importieren. Die drei Dateien `strecke-…` einzeln hochladen.
3. Falls eine Uhr verbunden ist: nur die Strecken aus **GPX und TCX** übertragen und dort öffnen. **Die Strecke aus FIT nicht auf die Uhr übertragen**, dabei wurden [ungültige Strecken](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/439629/bug-report-garmin-connect-fit-course-import-creates-corrupt-courses-invalid-course-on-device) und Abstürze gemeldet.

Ob Garmin einen reparierten Lauf neben dem Original annimmt, prüft der [eigene Garmin-Test](garmin-test.md).

**Komoot**

1. Profil → Gespeicherte Routen → Importieren. Die drei Dateien `strecke-…` hochladen.
2. Fragt Komoot, ob die Strecke an bekannte Wege angepasst werden soll: einmal ohne und bei GPX zusätzlich einmal mit Anpassung. Länge notieren.
3. Profil → Absolvierte Aktivitäten → Importieren. Die drei Dateien `lauf-…` hochladen.

Annahme laut [Komoot-Hilfe](https://support.komoot.com/hc/articles/10115477099674): GPX, TCX und FIT, kein KML.

**Google My Maps**

1. Unter `mymaps.google.com` eine neue Karte anlegen, dann Importieren. `strecke-kml.kml` hochladen.
2. Für `strecke-kmz.kmz` eine zweite Karte anlegen.
3. Prüfen, ob die Linie vollständig ist (offen auf rund 340 m, siehe oben), den Namen trägt und magentafarben ist.
4. In der Google-Maps-App mit demselben Konto nachsehen, ob die Karte auftaucht.

Welche Teile einer KML übernommen werden, beschreibt die [Google-Hilfe](https://support.google.com/mymaps/answer/3024836?hl=en).

## Protokoll

Ein Bildschirmfoto je Import reicht, die Tabelle lässt sich daraus ausfüllen. Darauf keine echten Namen oder eigenen Läufe zeigen.

Datum · Browser · Uhr

| Dienst | Datei | Angenommen? Meldung | Länge | Höhenmeter | Zeit und Puls | Verlauf, Lücke | Auf Uhr oder in App |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Garmin | lauf-gpx | | | | | | – |
| Garmin | lauf-fit | | | | | | – |
| Garmin | lauf-tcx | | | | | | – |
| Garmin | strecke-gpx | | | | – | | |
| Garmin | strecke-tcx | | | | – | | |
| Garmin | strecke-fit | | | | – | | nicht übertragen |
| Komoot | strecke-gpx | | | | – | | |
| Komoot | strecke-gpx, angepasst | | | | – | | |
| Komoot | strecke-tcx | | | | – | | |
| Komoot | strecke-fit | | | | – | | |
| Komoot | lauf-gpx | | | | | | – |
| Komoot | lauf-tcx | | | | | | – |
| Komoot | lauf-fit | | | | | | – |
| My Maps | strecke-kml | | | – | – | | |
| My Maps | strecke-kmz | | | – | – | | |

## Was folgt daraus?

- **Angenommen, Werte stimmen** · Erst dann darf im Speichermenü und in der Anleitung stehen, dass ein Format zu dem Dienst passt.
- **Angenommen, Werte weichen ab** · Klären, ob die Datei oder der Dienst rechnet. Das unabhängige Leseprogramm liest die Werte aus der Tabelle oben.
- **Abgelehnt** · Wortlaut notieren. Der Dienst wird für dieses Format nicht empfohlen, bis die Ursache klar ist.

## Dateien neu erzeugen

Nach Änderungen am Speichern: `npm run build`, dann `node tests/import/erzeugen.cjs` und `node tests/import/pruefen.cjs`. Das Erzeugen braucht den Chromium von Playwright, lädt aber nichts aus dem Netz. Die Prüfung nutzt keinen Code der Seite. Sie vergleicht in allen acht Dateien Punkte, Höhen, Zeiten, Puls, Schrittfrequenz und Lücke und läuft bei jeder Änderung in GitHub. Eine Prüfung gegen die amtlichen Schemata gibt es noch nicht.
