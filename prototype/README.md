# MissingMile ausprobieren

Im Projektordner einmalig `npm ci`, danach `npm start` ausführen und http://localhost:8000 öffnen. Der Start bündelt die Karte nach prototype/dist. Kein Konto nötig. Beim direkten Öffnen von index.html fehlt der Kartenhintergrund. Für die Kartenbilder ist Internet erforderlich. Die Kartenanbieter sehen die angefragten Ausschnitte. Koordinaten für die Wegberechnung bleiben im Browser.

1. Die Beispielstrecke führt mit zwei Ankern über 1,91 km auf Feldwegen westlich von Schnaittach an der A 9 entlang. Mit Rückgängig das Ende entfernen und auf einen anderen Weg tippen.
   Ziehe den kleinen Griff in der Mitte eines Abschnitts, um einen Zwischenpunkt einzufügen. Ein Klick auf einen Punkt wählt ihn aus und bietet **Punkt entfernen** an. Ziehe ihn an eine andere Stelle und lasse los, um ihn zu verschieben. Rückgängig stellt die vorherige Strecke wieder her.
   Der dunkle Punkt zeigt, an welchem Ende es weitergeht. Ein Klick auf das andere Ende wechselt dorthin.
2. Straßen und Wege zeigt die Karte selbst. **Wählbare Wege** hebt das Wegenetz der Demo grau hervor, größere Straßen breiter und dunkler. Der Magnet ist immer aktiv. Die feine gestrichelte Linie zeigt, wo das Wegenetz endet.
3. **Frei** wählen und mehrere Punkte quer über eine Wiese setzen. **Wegen folgen** wählen und auf den Wiedereinstieg tippen. Der nächste Klick berechnet wieder eine Route. Magenta gestrichelt kennzeichnet die freie Verbindung.
4. **GPX speichern** lädt nur die Geometrie herunter. **Neu** leert die Karte. **GPX öffnen** lädt einen einzelnen Trackabschnitt zum Verlängern. Endet er höchstens 30 m neben einem Weg, folgt der nächste Klick dem Wegenetz. Sonst zuerst **Frei** wählen. Gemessene Punkte lassen sich nur nach Bestätigung verschieben. Aus dem Beispiel lässt sich eine Testdatei erzeugen.
5. **Runde schließen** verbindet das Ende mit dem Start, je nach Modus über Wege oder direkt. Rückgängig nimmt die Verbindung zurück.

## Grenzen

Nur zum Ausprobieren. Kein Navigationsdienst. Der Graph enthält Wege und Straßen in einem Ausschnitt um Schnaittach, auch Hauptstraßen. Autobahnen und Kraftfahrstraßen fehlen absichtlich. Berechnet wird der kürzeste Weg, ohne Hauptstraßen zu meiden. Ein Zwischenpunkt erzwingt eine andere Strecke. Die Demo berücksichtigt keine vollständigen Zugangsregeln, Sperren, Einbahnrichtungen oder tatsächliche Begehbarkeit. Gezeigt werden OSM-Wege, keine fremden GPS-Aufzeichnungen. Die Umschaltung auf bayerische Laufkarte und Luftbild ist ausgeblendet, bis die Nutzungsbedingungen geklärt sind.

Der Export verwirft Zeiten, Höhe und Sensorwerte. Keine Garmin-Aktivitätsdatei. Keine automatische Speicherung beim Schließen. Keine Bearbeitung in der Mitte einer geöffneten Aufzeichnung. Nur ein GPX-Segment bis 5 MB und 20.000 Punkte. Bitte synthetische Dateien nutzen.

## Herkunft und Tests

- Leaflet 1.9.4 aus OpenFireMapV2, Stand 5b2937b, src/static/assets/vendor/leaflet. In CSS und Lizenz weicht nur der Leerraum ab. [BSD-Lizenz](vendor/LICENSE). Kartenwechsel nach dem Vorbild von map.js neu implementiert.
- Hintergrund OpenFireMap: [Herkunft und Anpassungen](basemap/README.md). Der Kartenserver muss die Adresse der Seite freigeben (CORS), für die Demo `http://localhost:8000`. MapLibre GL JS, PMTiles und maplibre-gl-leaflet kommen über npm, ihre Lizenzen stehen nach dem Build in dist/LICENSES.txt.
- Ersatzhintergrund © OpenStreetMap-Mitwirkende, Abruf zur Laufzeit von tile.openstreetmap.org nach der [Kachelrichtlinie](https://operations.osmfoundation.org/policies/tiles/). Nur für geringe Nutzung.
- Ausgeblendet: [Bayerische Vermessungsverwaltung](https://geodatenonline.bayern.de/geodatenonline/seiten/wmts_BA), WMTS by_dop und by_webkarte. Einschalten über `showBavarianMaps` in app.js, erst nach Klärung der Bedingungen.
- network.js enthält bearbeitete Daten © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Stand 26.12.2026. Über Overpass mit `[out:json];way[highway](49.54,11.30,49.57,11.38);out geom;` abrufen und mit `python3 prototype/prepare.py datei.json` umwandeln.
- `npm ci`, einmalig `npx playwright install chromium`, dann `npm test`. Der Test ersetzt OpenFireMap durch eine leere Karte und Kacheln durch ein Testbild und bricht bei jedem anderen Netzzugriff ab. Optional CHROMIUM auf eine vorhandene Browserdatei setzen. Geprüft in Chromium bei 320, 375 und 1200 Pixeln Breite mit simulierten Mausklicks. Echte Touchgeräte und Garmin sind offen.
