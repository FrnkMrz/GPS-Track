# GPS Track ausprobieren

Öffne **index.html** aus diesem Ordner in einem Browser. Kein Build oder Konto nötig. Für die Kartenbilder ist Internet erforderlich. Die Kartenanbieter sehen die angefragten Ausschnitte. Koordinaten für die Wegberechnung bleiben im Browser.

1. Die Beispielstrecke führt mit zwei Ankern über 1,72 km am Rothenberg bei Schnaittach. Mit Rückgängig das Ende entfernen und auf einen anderen Weg tippen.
   Ein Klick auf einen vorhandenen Punkt ändert nichts. Ziehe ihn an eine andere Stelle und lasse los. Rückgängig stellt die vorherige Strecke wieder her.
2. Zwischen **Satellit** und **Laufkarte** wechseln. Je größer die Straße, desto breiter und dunkler die Linie: Hauptstraße, Nebenstraße, Weg oder Pfad. **OSM-Wege** blendet nur die Linien aus. Der Magnet bleibt aktiv.
3. **Frei** wählen und mehrere Punkte quer über eine Wiese setzen. **Wegen folgen** wählen und auf den Wiedereinstieg tippen. Der nächste Klick berechnet wieder eine Route. Orange gestrichelt kennzeichnet die freie Verbindung.
4. **GPX speichern** lädt nur die Geometrie herunter. **Neu** leert die Karte. **GPX öffnen** lädt einen einzelnen Trackabschnitt zum Verlängern. Endet er höchstens 30 m neben einem Weg, folgt der nächste Klick dem Wegenetz. Sonst zuerst **Frei** wählen. Gemessene Punkte lassen sich nur nach Bestätigung verschieben. Aus dem Beispiel lässt sich eine Testdatei erzeugen.
5. **Runde schließen** verbindet das Ende mit dem Start, je nach Modus über Wege oder direkt. Rückgängig nimmt die Verbindung zurück.

## Grenzen

Nur zum Ausprobieren. Kein Navigationsdienst. Der Graph enthält Wege und Straßen in einem Ausschnitt um Schnaittach, auch Hauptstraßen. Autobahnen und Kraftfahrstraßen fehlen absichtlich. Berechnet wird der kürzeste Weg, ohne Hauptstraßen zu meiden. Ein Zwischenpunkt erzwingt eine andere Strecke. Die Demo berücksichtigt keine vollständigen Zugangsregeln, Sperren, Einbahnrichtungen oder tatsächliche Begehbarkeit. Gezeigt werden OSM-Wege, keine fremden GPS-Aufzeichnungen. Die Ansicht „Satellit“ verwendet Orthofotos aus Flugzeugen. Die Laufkarte kombiniert die bayerische Webkarte mit farbigen OSM-Wegen.

Der Export verwirft Zeiten, Höhe und Sensorwerte. Keine Garmin-Aktivitätsdatei. Keine automatische Speicherung beim Schließen. Keine Bearbeitung in der Mitte eines Tracks. Nur ein GPX-Segment bis 5 MB und 20.000 Punkte. Bitte synthetische Dateien nutzen.

## Herkunft und Tests

- Leaflet 1.9.4 aus OpenFireMapV2, Stand 5b2937b, src/static/assets/vendor/leaflet. In CSS und Lizenz weicht nur der Leerraum ab. [BSD-Lizenz](vendor/LICENSE). Kartenwechsel nach dem Vorbild von map.js neu implementiert.
- [Bayerische Vermessungsverwaltung](https://geodatenonline.bayern.de/geodatenonline/seiten/wmts_BA) · WMTS by_dop und by_webkarte, smerc. Abruf zur Laufzeit.
- network.js enthält bearbeitete Daten © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Stand 26.12.2026. Über Overpass mit `[out:json];way[highway](49.54,11.33,49.57,11.38);out geom;` abrufen und mit `python3 prototype/prepare.py datei.json` umwandeln.
- `npm ci`, einmalig `npx playwright install chromium`, dann `npm test`. Der Test ersetzt die Kartenkacheln durch ein Testbild und bricht bei jedem anderen Netzzugriff ab. Optional CHROMIUM auf eine vorhandene Browserdatei setzen. Geprüft in Chromium bei 320, 375 und 1200 Pixeln Breite mit simulierten Mausklicks. Echte Touchgeräte und Garmin sind offen.
