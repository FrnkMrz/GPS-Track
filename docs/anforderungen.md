# Lastenheft · Version 0.4

Zielgruppe sind Menschen, die ihren tatsächlich zurückgelegten Weg kennen und eine unvollständige Aufzeichnung reparieren möchten. Eine errechnete Route bleibt ein Vorschlag. Nur die Person selbst kann entscheiden, an welcher Abzweigung sie war.

Alle folgenden Regeln sind für den vorgeschlagenen Pilot verbindlich, sobald er freigegeben ist. Die Beispiele dienen als Abnahmetests.

| ID | Regel | Abnahme |
| --- | --- | --- |
| A01 | Zwei Einstiege, keine Registrierung, Werbung, Tracking oder Pflicht zur Standortfreigabe. | In einem leeren Browser mit abgelehntem Standort sind beide Abläufe bis zum Download möglich. |
| A02 | Laufkarte und Satellitenansicht mit unabhängig schaltbarem OSM-Wegenetz ab dem ersten Prototyp. Die Wegbindung funktioniert auch bei ausgeblendeten Wegen. Das Luftbild tritt zurück, Wege und Track heben sich auf beiden Karten klar ab. Hauptstraßen, Nebenstraßen und Wege unterscheiden sich durch Breite und Abstufungen einer Farbe. Bis zur Klärung der Nutzungsbedingungen sind die bayerische Laufkarte und das Luftbild ausgeblendet (Nutzerentscheidung vom 26.12.2026). Solange dient die OSM-Standardkarte als einziger Hintergrund. | Layerwechsel erhält Ausschnitt, Zoom, Track, Modus und Bearbeitung. Quellen bleiben auch mobil lesbar. |
| A03 | „Wegen folgen“ ist beim Zeichnen vorausgewählt. Zwischen zwei Ankern wird eine für Fußgänger geeignete OSM-Route berechnet. Auch Hauptstraßen sind wählbar. Autobahnen, Kraftfahrstraßen und für Fußgänger gesperrte Wege sind ausgeschlossen. | Auf dem eindeutigen Referenzweg mit fünf Kurven reichen zwei Klicks. Alle fünf Kurven erscheinen in richtiger Reihenfolge auch in der exportierten Datei. Im Demo-Ausschnitt rastet ein Punkt auf der Staatsstraße ein, auf der Autobahn nicht. |
| A04 | Ein Zwischenpunkt erzwingt die gewünschte Variante. „Frei“ verbindet beliebige Punkte ohne Einrasten. Bei Rückkehr zu „Wegen folgen“ markiert der nächste Klick auf einen Weg das Ende der freien Querung. Vorherige Punkte bleiben fest. Endet eine geöffnete Aufzeichnung höchstens 30 m neben einem Weg, schließt „Wegen folgen“ dort an und berechnet die Route. Der Versatz wird genannt. | Auf beiden Karten Weg → Wiese → Weg zeichnen, exportieren und identische freie Punkte prüfen. Beim Parallelweg wechselt nur der betroffene Abschnitt. Ohne Verbindung erscheint eine Wahl zwischen erneut versuchen, Punkt versetzen und direkt verbinden. Keine heimliche Gerade. Ein Track, der 6 m neben dem Weg endet, wird mit einem Klick entlang des Weges verlängert. Liegt das Ende weiter als 30 m entfernt, bleibt der Track unverändert und der Hinweis nennt „Frei“. |
| A05 | Anker einfügen, verschieben und entfernen. Ein Klick oder Tipp auf einen vorhandenen Anker verändert nichts. Ziehen verschiebt ihn erst beim Loslassen. Ein gemessener Punkt bewegt sich nur nach Bestätigung. „Runde schließen“ verbindet das Ende mit dem Start. Änderungen rückgängig machen und wiederholen. | Nach Verschieben ändern sich nur benachbarte Verbindungen. Rückgängig stellt Geometrie, Zeiten und Messwerte ohne Netz wieder her. Eine verspätete Antwort ändert nichts. Nach Ablehnung liegt ein gemessener Punkt wieder an der alten Stelle. Eine geschlossene Runde endet exakt am Startpunkt. Rückgängig zerlegt eine geöffnete Datei nicht. |
| A06 | GPX lokal öffnen, einpassen und als unabhängige Kopie bearbeiten. | Mehrere Segmente bleiben getrennt. Bei mehreren Tracks Auswahl anbieten und Exportumfang nennen. Defekte oder leere Datei erklärt den Fehler, ein offener Entwurf bleibt erhalten. Beim Schließen oder Neuladen mit ungespeicherten Änderungen warnt der Browser. |
| A07 | Voranstellen, anhängen, Bereich ersetzen, an beiden Enden kürzen. | Die vier Fälle unten funktionieren ohne Neuzeichnen der übrigen Strecke. Außerhalb der Auswahl bleiben Koordinaten, Reihenfolge, Messzeiten und unterstützte Messwerte erhalten. |
| A08 | Gemessene und geschätzte Zeiten getrennt behandeln. | Zwei feste Zeiten bleiben fest. Schätzungen werden angezeigt und bestätigt. Widersprüche blockieren nur den Aktivitätsexport. Keine erfundenen Sensorwerte. |
| A09 | Änderungen vor dem Speichern zusammenfassen. | Distanz vorher und nachher, Zeitbereich, offene Lücken, Schätzungen und verlorene Daten sind erkennbar. Verwerfen stellt den Vorzustand wieder her. |
| A10 | GPX für Strecken, GPX und TCX für Aktivitäten als lokale Downloads. | Dateien lassen sich unabhängig einlesen. Geometrie, Zeitfolge, Segmentgrenzen und Summen bestehen die Formatprüfung. Nur praktisch geprüfte Kombinationen als Garmin-kompatibel ausweisen. |
| A11 | Mobil und am Desktop mit Touch, Maus und Tastatur bedienbar. | Bei 360 × 740 und 1440 × 900 bleiben Kernaktionen erreichbar. Ohne Ziehen lässt sich ein Punkt korrigieren. Fokus, Status und Fehler sind zugänglich. |
| A12 | Originaldatei lokal halten und externe Datenflüsse erklären. | Netzwerktest zeigt keine Datei, Sensordaten oder Zeiten beim Routing. Bei Verzicht auf Routing bleibt manuelles Zeichnen möglich. Neustart nach bestätigtem Verwerfen zeigt keinen alten Track. |

## Vier Reparaturen als Testfälle

1. **Start vergessen.** Der erste Messpunkt liegt um 08:10 Uhr am Waldrand. „Anfang ergänzen“ wählen, tatsächlichen Start um 08:00 Uhr markieren. Der Weg läuft chronologisch zum Waldrand. Die Uhrzeit dort bleibt 08:10 Uhr.
2. **Nach Pause nicht gestartet.** Zwei Messpunkte um 08:20 Uhr und 08:32 Uhr begrenzen die Lücke. 2 km ergänzen. Ohne Pause ergibt sich 6:00 min/km. Bei zwei Minuten Pause am Anfang bleiben zehn Minuten Bewegung. Eine echte Pause am selben Ort darf nicht automatisch als fehlender Weg gelten.
3. **Aufzeichnung endet zu früh.** Ab letztem Punkt bis nach Hause weiterzeichnen. Für eine Aktivität Ankunft oder Tempo bestätigen. Ohne Zeitangabe ist eine Strecke möglich.
4. **Stopp vergessen.** Letzten richtigen Punkt markieren, anschließende Autofahrt in der Vorschau ausblenden, bestätigen. Die abgeschnittenen Daten verschwinden aus Datei und Summen. Einmal Rückgängig bringt sie zurück.

Bei vollständig fehlender Aufzeichnung gilt derselbe Ablauf wie für einen neuen Track. Startzeit inklusive Datum und Zeitzone plus Dauer oder Tempo genügen für einen geschätzten Lauf.

## Grenzen

Keine Live-Aufzeichnung, Navigation, Trainingsanalyse, Nutzerprofile, Cloud-Bibliothek, sozialen Funktionen oder Schreibzugriffe auf OSM. Kein automatischer Austausch einer Garmin-Aktivität. Kein Anspruch auf originalgetreue Rekonstruktion von Puls, Trainingsbelastung, Runden oder Gerätefunktionen. Spätere Optionen stehen im [Plan](plan.md).
