# Projektplan und Entscheidungsprotokoll

**Status** · Entwurf zur Prüfung. Keine Umsetzung, Dienstbuchung oder Veröffentlichung freigegeben. Die [GitHub-Issues](https://github.com/FrnkMrz/GPS-Track/issues) führen den aktuellen Arbeitsstand. Die Spezifikation im Repository ist die fachliche Referenz.

## Entscheidungen für den Start

| ID | Vorschlag | Warum und wann neu entscheiden? |
| --- | --- | --- |
| D1 | Lauf und Fußwege zuerst, Deutsch, mobil und Desktop | Deckt den beschriebenen Fall ab. Radprofile brauchen eigene Wege- und Zugangstests. |
| D2 | GPX öffnen, GPX und TCX speichern | Kleiner Pilot. Falls wichtige Uhrendaten bereits beim GPX-Export fehlen, FIT-Eingabe vorziehen. |
| D3 | Aktivität mit bestätigten Schätzungen und Strecke ohne Zeiten getrennt anbieten | Garmin-Rückimport entscheidet über Nutzen. Bei Duplikatproblemen vor dem Bau neu entscheiden. |
| D4 | Voyager und Positron bevorzugen, Routing über externen Dienst mit manueller Alternative | Anbieter erst nach Vergleich freigeben. Falls keine Koordinaten an Dritte gehen dürfen, Architektur und Aufwand neu planen. |
| D5 | Privates Repo, GitHub Issues, später Cloudflare Workers mit Static Assets | Keine laufenden Kosten voraussetzen. Öffentliche Adresse, Lizenz, Budget und endgültiger Name bleiben offen. |

Nach Entscheidung pro Zeile Datum, Ergebnis und gegebenenfalls abweichende Begründung ergänzen. Neue Anforderungen bekommen neue IDs. Bestehende IDs nicht umnummerieren.

## Etappen und Abhängigkeiten

Grobe Aufwandsspannen in Personentagen für eine Person, einschließlich Tests, ohne Wartezeiten für Freigaben, Konten oder Anbieter. Nach den Versuchen neu schätzen.

| Etappe | Aufgaben | Ergebnis | Aufwand |
| --- | --- | --- | --- |
| 0 · Entscheidung | [#1 Umfang](https://github.com/FrnkMrz/GPS-Track/issues/1) | Anforderungen und D1–D5 geprüft | offen |
| 1 · Machbarkeit | [#2 Garmin](https://github.com/FrnkMrz/GPS-Track/issues/2), [#3 Magnetmodus](https://github.com/FrnkMrz/GPS-Track/issues/3), [#4 Bedienentwurf](https://github.com/FrnkMrz/GPS-Track/issues/4) | Importprotokoll, Anbieterentscheidung und bedienbarer Entwurf | 3–5 |
| 2 · Zeichnen | [#5 Modell und Import](https://github.com/FrnkMrz/GPS-Track/issues/5), [#6 Wegbindung](https://github.com/FrnkMrz/GPS-Track/issues/6) | Karte, GPX öffnen, neuer Weg, Korrektur und Undo | 4–7 |
| 3 · Reparatur | [#7 Editor und Zeiten](https://github.com/FrnkMrz/GPS-Track/issues/7), [#8 Export](https://github.com/FrnkMrz/GPS-Track/issues/8) | Alle vier Fälle bis zum unabhängigen Wiederöffnen einer Datei | 5–9 |
| 4 · Pilot | [#9 Qualität und Betrieb](https://github.com/FrnkMrz/GPS-Track/issues/9) | Abnahmeprotokoll und freigabefähiger Build | 3–5 |
| Später | [#10 Erweiterungen](https://github.com/FrnkMrz/GPS-Track/issues/10) | Priorisierung anhand des Piloten | separat |

**Gesamt 15–26 Personentage** unter der Annahme eines geeigneten gehosteten Routings und eines praktikablen Garmin-Ablaufs. Kein Festtermin. Nach Etappe 1 nur fortfahren, wenn Importweg, Wegqualität und Bedienung überzeugen. Andernfalls Ergebnis und Alternativen vorlegen.

## Prüfplan für die Machbarkeit

Vorab fünf öffentliche Wegabschnitte ohne private Startadressen auswählen. Erwartete Durchgangspunkte und ausgeschlossene Wege anhand der Karte festhalten. Je Kandidat dieselben Punkte und denselben Kartenstand soweit feststellbar protokollieren.

| Test | Erwartung |
| --- | --- |
| Gewundener Waldweg | Mit zwei Klicks alle fünf markierten Kurven in Reihenfolge, keine Abkürzung quer durch den Wald |
| Zwei parallele Wege | Ein Zwischenpunkt genügt, um den anderen Weg zu wählen |
| Fluss und Brücke | Verbindung über begehbare Brücke, keine Linie über Wasser |
| Gesperrter Weg | Ausweichweg oder klare Meldung, keine Führung über einen als gesperrt erfassten Abschnitt |
| Getrennte Wegenetze | Kein stilles Überbrücken. Manuelle Verbindung erst nach bewusster Wahl |

Jeder Fall muss bestehen. Als Ziel bei 30 zulässigen Testanfragen über eine dokumentierte Verbindung sollen 95 % in höchstens zwei Sekunden beantwortet werden. Kontingent vorher prüfen. Wenn nicht messbar, Ergebnis offen lassen. Zusätzliche Fehlerfälle mit simulierten Antworten testen.

## Abnahme und Betrieb

- **Bedienung** · Fünf Personen versuchen ohne Anleitung einen neuen Weg und eine Reparatur. Ziel sind mindestens vier erfolgreiche Personen je Aufgabe, ein einfacher neuer Weg in unter einer Minute und eine Lückenreparatur in unter zwei Minuten. Zeit ab geöffneter Karte bis Download, ohne Garmin. Fehlklicks und Verständnis der Schätzungen protokollieren.
- **Automatisierung** · Bei jedem Pull Request saubere Installation aus Lockdatei, Format, Lint, Typen, Unit-Tests, Build und Browserabläufe mit simulierten Karten- und Routingantworten. Keine echten Nutzerdateien oder produktiven Dienste in CI. Tests für Segmentgrenzen, Mitternacht, Zeitzonen, Duplikate, Nullstrecken, Rückgängig, 429, Timeout und vertauschte Antworten.
- **Qualität** · Kleine und große synthetische Dateien bis zum Eingabelimit, Fremdleser und Schematests. Unveränderte Messpunkte feldweise vergleichen. Distanz nach erneutem Einlesen mit unabhängiger Berechnung auf höchstens 1 % Abweichung prüfen. 10.000 Punkte auf dokumentiertem Referenzgerät innerhalb von zwei Sekunden darstellen. Safari auf iPhone, Chrome auf Android, Firefox und Chromium am Desktop testen. Tastatur und Screenreader manuell prüfen.
- **Freigabe** · Für A01–A12 jeweils Test, Ergebnis, Version und Einschränkungen im zugehörigen Issue festhalten. Datenverlust, unklare Weitergabe, unbrauchbarer Garmin-Import oder falsche Zeitberechnung blockieren den Pilot. Kosten, Anbieter und rechtliche Hinweise vor öffentlichem Betrieb prüfen.
- **Cloudflare** · Erst lokal, dann getrennte Testumgebung mit eigenen Secrets und reduzierten Limits. Nach Freigabe geprüften Commit ausrollen. Öffnen, Routing und Download mit Testdaten prüfen. Bei Fehlern vorherigen Build wiederherstellen oder Routing deaktivieren. Nur aggregierte Fehler und Verbrauch ohne Trackdaten beobachten. Keine Domain oder kostenpflichtigen Dienste ohne Entscheidung.

## Nach dem Pilot

1. FIT zunächst auf Erhalt von Sensoren und Runden prüfen. Komoot über Dateiimport testen, danach weitere Formate nach Bedarf.
2. Laufkarte mit besser sichtbaren Pfaden, Satellitenbilder und Hydranten als einzeln zuschaltbares Overlay prüfen. Quellen, Rechte und mobile Lesbarkeit je Ebene bewerten.
3. Schnittstellen erst nach Prüfung von Partnerzugang, Einwilligung, Tokenverwaltung und Widerruf planen. Der kontofreie Dateiaustausch bleibt unabhängig nutzbar.
