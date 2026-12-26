# Technischer Entwurf · Vorschlag für das Pflichtenheft

## Wiederverwendung vor Neubau

Geprüfte Vorlage [OpenFireMapV2, Stand 5b2937b](https://github.com/FrnkMrz/OpenFireMapV2/tree/5b2937b/src/js). Dieser Stand ist veraltet: Seither nutzt OpenFireMapV2 MapLibre GL JS und eine eigene PMTiles-Vektorkarte. Deren Stil und Dateizugriff sind aus Stand 5f2a3ec [übernommen](../prototype/basemap/README.md). Vor weiterer Übernahme aktuellen Stand vergleichen. MIT-Hinweise einschließlich Copyright von Frank März beibehalten, Drittanbieter separat prüfen. Keine Änderungen am Quellprojekt.

| Vorlage | Übernahme und Anpassung |
| --- | --- |
| `config.js`, `state.js` | Layerdefinitionen mit URL, Quellen und Zoomgrenzen sowie Voyager als zusätzlichen Stil übernehmen, sofern die Nutzung zulässig ist. Positron als ruhige Alternative, Dark optional. Keine pauschale Übernahme von Dienstzugängen. |
| `map.js` | Leaflet lokal bündeln. Aus `setBaseLayer` nur die Grundkarte austauschen. Die bisherige Schleife entfernt alle Kachelebenen, was spätere Overlays stören würde. Track, Anker und Vorschau in getrennten Gruppen halten. |
| `mobile-ui.js`, `ui.js`, `i18n.js` | Bedienmuster, Meldungen und Sprachfallback prüfen und isoliert übertragen. Deutsch zuerst. Feuerwehrfilter, POI-Auswahl und globale DOM-Abhängigkeiten entfernen. |
| `export.js` | Download und Dateibenennung prüfen. Der vorhandene GPX-Writer schreibt wpt. Für zusammenhängende Wege eigenen Writer für trk, trkseg und trkpt testen. Kein Kartenbildexport. |
| `api.js`, `net.js`, `cache.js` | Abbruch und Fehlerbehandlung prüfen. Keine Overpass-Abfragen beim Verschieben, kein persistenter Standortcache. Overpass ist für spätere POIs denkbar. |
| [AEDjaeger](https://github.com/FrnkMrz/AEDjaeger) | Vite, TypeScript, Playwright, Build und Trennung von statischen Dateien und Worker als Vorlage prüfen. Bindings, Secrets und projektspezifische Endpunkte weglassen. |

Vorschlag für die Struktur: kleine TypeScript-Module ohne UI-Framework. `domain` enthält reine Trackoperationen, `map` die Leaflet-Darstellung, `ui` die Bedienung, `formats` Parser und Writer, `routing` die Anbieteradapter. Ein Cloudflare Worker liefert statische Assets und schützt bei Bedarf einen einzigen Endpunkt für Routing. Keine Nutzerdatenbank. Vor der ersten Übernahme Originaldatei, Revision, Lizenz, Anpassung und Test im PR festhalten.

## Klickprototyp

[Lokale Demo](../prototype/README.md) mit einem eingefrorenen OSM-Ausschnitt und der Vektorkarte OpenFireMap als Leaflet-Ebene, ersatzweise der OSM-Standardkarte. Bayerische Luftbilder lassen sich unter die Karte legen. Der Dienst erhält dann die angefragten Kartenausschnitte. Das Häkchen „Höhen ergänzen“ im Speichermenü lädt Geländekacheln von Amazon S3. Der Dienst erhält dabei die Nummern der Kacheln mit rund 6 km Kantenlänge. Die Wegberechnung bleibt vollständig lokal. Der folgende Anbieterentwurf betrifft erst die Erweiterung über die Demo hinaus.

## Magnetmodus

Die Karte zeigt den Hintergrund. Ein separater Routingdienst berechnet auf einem OSM-Wegenetz die begehbare Verbindung. Das nachträgliche Ausrichten einer gesamten Messreihe auf Straßen wäre Map Matching und würde echte GPS-Punkte ändern. Es bleibt außerhalb des Piloten.

1. Pro Klick den gewählten Anker speichern. Nur den betroffenen Abschnitt mit Profil „zu Fuß“ und geordneten Zwischenpunkten anfragen. Beim Ziehen erst nach Loslassen rechnen. Intern benannte Felder für Breite und Länge verwenden, Reihenfolge beim Anbieterwechsel testen.
2. Angeforderte und tatsächlich gefundene Position getrennt speichern. Als Versuchswert maximal 25 m Versatz zulassen. Bei größerer Abweichung zur Korrektur auffordern. Anschluss an feste Messpunkte in der Vorschau zeigen und jede verbindende Gerade bestätigen lassen.
3. Geometrie, Enden und Reihenfolge prüfen. Bei auffälligem Umweg warnen, zum Beispiel ab dreifacher Luftlinie über mindestens 100 m Luftdistanz. Keine automatische Ablehnung sinnvoller Serpentinen. Bei gleicher Start- und Zielposition für eine Runde einen Zwischenpunkt erfragen.
4. Nur die Antwort zur aktuellen Bearbeitungsversion übernehmen. Frühere Anfragen abbrechen, nach spätestens acht Sekunden erneut versuchen lassen. Bei fehlendem Weg, Kontingent oder Netzausfall den Entwurf erhalten. Kein automatischer Wechsel zu einem weiteren Datenempfänger.
5. Bestätigte Geometrie vollständig für Export und Rückgängig sichern. Für die Anzeige darf eine vereinfachte Kopie verwendet werden. Keine Neuberechnung beim Speichern.

Erster Kandidat [openrouteservice](https://openrouteservice.org/dev/#/api-docs), Alternative [GraphHopper](https://docs.graphhopper.com/). Vor Auswahl dieselben öffentlichen Testpunkte verwenden. Fußwege, Zugangsregeln, Qualität, Antwortzeit, erlaubte Speicherung und Weitergabe als Datei, Attribution, Datenverarbeitung und Kosten je 1.000 Bearbeitungen vergleichen. Selbstbetrieb erst bei belegtem Bedarf. Kein bestimmter Tarif eingeplant.

## Track und Zeit

Ein Dokument enthält die schreibgeschützte Quelle und eine bearbeitete Folge von Segmenten. Messpunkte haben stabile IDs, Koordinaten, optional UTC-Zeit, Höhe und unterstützte Sensorfelder. Pro geändertem Teilstück Anker, Geometrie und Herkunft (gemessen, berechnet, direkt) führen. Die Herkunft der Zeit ist unabhängig davon. Änderungen als reversible Operationen speichern. Grenzen über IDs wählen, damit sich kreuzende Strecken eindeutig bleiben.

- Distanzen geodätisch entlang der exportierten Punkte summieren. Keine Luftlinie über offene Segmentgrenzen addieren. Änderungen nur einmal an gemeinsamen Endpunkten zählen.
- Feste Randzeiten erhalten. Bei gleichmäßigem Tempo erhält ein Punkt den Anteil der Bewegungsdauer, der seinem Anteil an der Weglänge entspricht. Bestätigte Pausen vor oder nach der Bewegung separat berücksichtigen. Bei 2 km von 08:20 bis 08:32 mit zwei Minuten anfänglicher Pause liegt km 1 bei 08:27. Unbekannte Pausen nie selbst ergänzen.
- Am Anfang rückwärts, am Ende vorwärts aus bestätigtem Tempo oder Dauer rechnen. Bei neuem Track Datum, Ortszeit und Zeitzone erfragen. Tageswechsel und doppelte Ortszeiten beim Wechsel der Sommerzeit testen.
- Nullstrecke, fehlende Zeiten, negative Dauer, widersprüchliche Reihenfolge und Rundung auf Formatpräzision prüfen. Keine Messzeit verschieben. Nicht darstellbare Aktivität mit Begründung blockieren. Eine Strecke ohne Zeiten bleibt verfügbar.
- Keine Höhen, Herzfrequenz oder Kadenz erfinden. Gelöschte Messpunkte verlieren ihre Sensorwerte. Unveränderte bekannte Werte soweit möglich übernehmen. Unbekannte Erweiterungen zählen und drohenden Verlust vor Export melden. Die interne Kennzeichnung geschätzter Zeiten ist in Fremdprogrammen möglicherweise nicht sichtbar.

## Austausch und Garmin

| Ziel | Pilot | Prüfung |
| --- | --- | --- |
| Eingabe | GPX 1.1 mit Trackpunkten, Zeit optional | Trackauswahl, Segmente, Höhe, bekannte Erweiterungen, kaputte Dateien. Bei FIT oder TCX auf GPX-Export aus der Quelle hinweisen. |
| Strecke | GPX-Track ohne Zeit- und Sensordaten | Verlauf und Unterbrechungen in zweitem Leser und als Garmin-Strecke vergleichen. |
| Aktivität | GPX mit Zeit oder TCX Activity für Laufen | Nur bei vollständigen plausiblen Zeiten und geklärten Lücken. TCX-Distanz, Dauer und Pflichtfelder prüfen. Bei fehlenden Pflichtdaten keine Messwerte vortäuschen. |
| Später | FIT, TCX-Eingabe, GeoJSON, KML und weitere Zielprofile | Jedes Format einzeln mit Beispieldatei, Verlustliste und Importtest freigeben. |

Garmin beschreibt den [manuellen Aktivitätsimport](https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99) und den [Streckenimport](https://support.garmin.com/en-US/?faq=wKuZXCaZRP4mWPX5aRz5h5) getrennt. Für den Aktivitätsimport nennt Garmin weniger als 99.999 Datenpunkte und höchstens 25 MB bei GPX oder TCX. Vor Freigabe erneut prüfen. Bei Überschreitung warnen, keine stille Reduktion. Referenzen für Dateitests sind das [GPX-Schema](https://www.topografix.com/GPX/1/1/) und das [TCX-Schema](https://www8.garmin.com/xmlschemas/TrainingCenterDatabasev2.xsd).

**Rückimport ist das erste Projektrisiko.** Synthetischen Lauf mit eindeutigem Namen in einem freigegebenen Testkonto importieren. Dann korrigierte Kopie mit gleicher Startzeit, mit vorangestelltem Start und mit geändertem Ende prüfen. Pro Format Annahme, Ablehnung, Doppelung, Zeit, Karte, Sensoren und sichtbare Summen protokollieren. Kein Original löschen oder Zeitstempel zur Umgehung einer Duplikatprüfung verändern. Bei Blockade den tatsächlichen Ablauf mit dem Nutzer bewerten, bevor der Editor gebaut wird.

## Datenfluss und Betrieb

- Datei über lokale Dateiauswahl im Browser lesen. Keine Upload-API. Als anfängliche Schutzgrenzen 25 MB und 100.000 Punkte testen. DTDs und externe Entitäten ablehnen, XML-Struktur, Wertebereiche und endliche Zahlen prüfen. Fremdtexte als Text darstellen, XML beim Schreiben maskieren. Große Dateien im Web Worker verarbeiten.
- Kartenanbieter sehen angefragte Ausschnitte und Verbindungsdaten. Vor erstem Routing erklären, wer ausgewählte Koordinaten erhält. „Frei“ ohne Routing anbieten. Standort nur nach bewusster Aktion. Auch bei lokaler Datei erfordert die Onlinekarte Netz.
- Nur benötigte Anker und Profil per POST an eigenen Worker. Festes Anbieterziel, serverseitiges Secret, Eingabe- und Antwortlimits, Ratenbegrenzung und Kostenobergrenze. Keine Trackdaten in URLs der eigenen App, Logs, Analytics oder persistenten Caches. Anbieterprotokollierung separat prüfen. Kein automatischer Entwurfsspeicher im Pilot.
- Nutzungsrechte jedes Kartenstils einschließlich Quellenhinweisen prüfen. Für OSM-Standardkacheln gilt die [Kachelrichtlinie](https://operations.osmfoundation.org/policies/tiles/), für CARTO und Satelliten gelten eigene Bedingungen. Keine Massendownloads. Bei unklarer Lizenz freigegebenen OSM-Stil wählen. Vor Veröffentlichung Datenschutzinformationen und Anbieterkennzeichnung klären.
