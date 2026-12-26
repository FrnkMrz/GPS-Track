# Garmin-Rückimport testen

Gehört zu [#2](https://github.com/FrnkMrz/MissingMile/issues/2), Anforderungen A07–A10. **Frage** · Nimmt Garmin Connect eine korrigierte Datei an, wenn das Original schon im Konto liegt?

**Nur in einem Testkonto importieren.** Die Läufe sind erfunden und würden im eigenen Konto Statistik und Trainingswerte verfälschen. Nichts löschen und keine Zeiten ändern, um eine Ablehnung zu umgehen.

## Dateien

Alle Dateien liegen in [tests/fixtures](../tests/fixtures). Der Verlauf ist eine berechnete Kurve am Tempelhofer Feld in Berlin und folgt keinem echten Weg. Tempo 6:00 min/km. Jedes Paar liegt an einem eigenen Tag und kann nur mit seinem eigenen Original kollidieren.

| Paar | Tag GPX / TCX | Original (MEZ) | Korrigiert (MEZ) | Startzeit |
| --- | --- | --- | --- | --- |
| `luecke` | 1.12. / 4.12.2026 | 08:05–08:25, Lücke 08:12–08:18, 2,33 km | Lücke gefüllt, 3,33 km | gleich |
| `start` | 2.12. / 5.12.2026 | 08:05–08:25, 3,33 km | 08:00–08:25, 4,17 km | früher |
| `ende` | 3.12. / 6.12.2026 | 08:05–08:25, 3,33 km | 08:05–08:30, 4,17 km | gleich |

Dateiname: `garmin-<Format>-<Paar>-original` oder `-korrigiert`. Dazu kommt `garmin-strecke.gpx`, 5,00 km ohne Zeiten.

Gemessene Punkte haben Höhe und Puls, ergänzte nicht. TCX verlangt einen Kalorienwert, dort steht 0. Falls Garmin beim gelückten GPX eine Luftlinie mitzählt, erscheinen dort mehr als 2,33 km. Bitte notieren.

## Ablauf

Der Import liegt in Garmin Connect im Browser üblicherweise hinter dem Wolkensymbol unter „Daten importieren“. Die Bezeichnungen konnten wir nicht nachprüfen, sie können abweichen. Mit GPX beginnen.

1. `garmin-gpx-luecke-original.gpx` importieren. Name, Uhrzeit, Distanz, Dauer, Puls und Karte notieren.
2. **Dieselbe Datei noch einmal** importieren. So sieht eine Ablehnung als Duplikat aus. Wortlaut notieren.
3. `garmin-gpx-luecke-korrigiert.gpx` importieren. Angenommen, abgelehnt oder doppelt vorhanden?
4. Für `start` und `ende` jeweils erst Original, dann Korrektur importieren.
5. Schritte 1, 3 und 4 mit den TCX-Dateien wiederholen.
6. `garmin-strecke.gpx` als Strecke importieren, nicht als Aktivität. Distanz und Verlauf prüfen.

## Protokoll

Datum · Browser · 

| Datei | Angenommen? Meldung | Doppelt? | Start und Dauer | Distanz | Puls und Höhe | Karte |
| --- | --- | --- | --- | --- | --- | --- |
| gpx-luecke-original | | | | | | |
| dieselbe Datei erneut | | | | | | |
| gpx-luecke-korrigiert | | | | | | |
| gpx-start-original | | | | | | |
| gpx-start-korrigiert | | | | | | |
| gpx-ende-original | | | | | | |
| gpx-ende-korrigiert | | | | | | |
| tcx-luecke-original | | | | | | |
| tcx-luecke-korrigiert | | | | | | |
| tcx-start-original | | | | | | |
| tcx-start-korrigiert | | | | | | |
| tcx-ende-original | | | | | | |
| tcx-ende-korrigiert | | | | | | |
| garmin-strecke | | | | | | |

## Was folgt daraus?

- **Korrekturen werden angenommen** · Der Weg über Dateien trägt. Klären, wie mit dem doppelten Lauf umzugehen ist.
- **Nur `start` wird angenommen** · Die Startzeit entscheidet vermutlich. Lücke und Ende brauchen einen anderen Ablauf.
- **Alle Korrekturen werden abgelehnt** · Vor dem Bau gemeinsam entscheiden, ob das Original vorher aus Garmin entfernt werden darf oder ob das Projekt nur Strecken und andere Ziele bedient.
- **Schon ein Original wird abgelehnt** · Zuerst die Datei prüfen. Sagt nichts über Duplikate aus.

## Dateien neu erzeugen

`node tests/garmin/erzeugen.cjs`, danach `node tests/garmin/pruefen.cjs`. Die Prüfung liest alle Dateien neu ein und vergleicht Distanz, Zeitfolge, Lücken und unveränderte Messpunkte. Aufbau nach den Schemata von GPX 1.1 und TCX 2, keine automatische Schemaprüfung.
