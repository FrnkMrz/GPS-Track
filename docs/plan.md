# Projektplan und Entscheidungsprotokoll

**Status** · Entwurf zur Prüfung. Freigegeben ist der lokale Klickprototyp. Pilot, Dienstbuchungen und Veröffentlichung bleiben offen. Die [GitHub-Issues](https://github.com/FrnkMrz/MissingMile/issues) führen den aktuellen Arbeitsstand. Die Spezifikation im Repository ist die fachliche Referenz.

## Entscheidungen für den Start

Entschieden am 26.12.2026.

| ID | Ergebnis | Begründung und Folgen |
| --- | --- | --- |
| D1 | Laufen und Wandern, Deutsch, mobil und Desktop. Kein Radfahren | Deckt den beschriebenen Fall ab. Radprofile brauchen eigene Wege- und Zugangstests. |
| D2 | Import und Export unterstützen dieselben Formate: GPX, KML/KMZ für Google My Maps, TCX, zuletzt FIT | Weicht vom Vorschlag ab (nur GPX öffnen, GPX und TCX speichern). Jedes Format einzeln prüfen und freigeben. Vor dem Speichern verlorene Daten nennen. |
| D3 | Aktivität mit bestätigten Schätzungen und Strecke ohne Zeiten getrennt anbieten | Garmin-Rückimport entscheidet über Nutzen. Bei Duplikatproblemen vor dem Bau neu entscheiden. |
| D4 | Eigene Karte OpenFireMap als Standard, freie Querungen jederzeit, Routing im Browser. Luftbild für Bayern zuschaltbar | Keine Koordinaten für die Wegberechnung an Dritte. Das Wegenetz kommt aus den Kacheln von OpenFireMap. Eine eigene Wegekarte für weitere Länder ist eine Idee für später. |
| D5 | Öffentliches Repo unter AGPL-3.0, Name und Logo geschützt (Alle Rechte vorbehalten), ohne Gewinnabsicht, GitHub Issues, später Cloudflare | Weicht vom ursprünglichen Vorschlag (privates Repo) und vom Startstand vom 26.12.2026 (MIT) ab. Nutzerentscheidung vom 27.12.2026: Wechsel von MIT auf GNU AGPL v3.0, damit Dritte den Code nicht ohne Namensnennung und Offenlegung eigener Änderungen als Webdienst weiterbetreiben können; Name „MissingMile“ und Wegpunkt-Logo sind per `TRADEMARKS.md` (AGPL-3.0 § 7e) von der Open-Source-Lizenz ausgenommen (frühere öffentliche Commits bleiben für ihren jeweiligen Stand unter MIT). Keine laufenden Kosten voraussetzen. Name: MissingMile, Unterzeile „Fix your run. Plan the next one.“, „Forgot to hit Start/Stop?“ steht im Startfeld (Nutzerwunsch vom 27.12.2026). Geplante Adresse: missingmile.openfiremap.org, eine eigene Domain vielleicht später. Der Betrieb soll so gut wie nichts kosten. Ob und wie sich das Projekt finanziert, wird nach der Fertigstellung entschieden (Nutzerentscheidung vom 26.12.2026). Eine Markenprüfung bzw. DPMA-Anmeldung steht aus. Eine veröffentlichte Webseite braucht eine eigene Freigabe. |

Spätere Änderungen mit Datum, Ergebnis und Begründung ergänzen. Neue Anforderungen bekommen neue IDs. Bestehende IDs nicht umnummerieren.

## Etappen und Abhängigkeiten

**Klickprototyp in wenigen Stunden** · Zielrahmen 2–4 Stunden für den ersten Bedienversuch inklusive Rauchtests. Kein gemessener Zeitaufwand. Die frühere Schätzung von 15–26 Personentagen umfasste auch Pilotbetrieb und Freigabe. Für die weiteren Schritte erst nach den Versuchen neu schätzen.

1. **Jetzt** · [#4 Bedienentwurf](https://github.com/FrnkMrz/MissingMile/issues/4) lokal ausprobieren. In beiden Ansichten Weg, freie Wiese und Rückkehr testen. [Anleitung und Teststand](../prototype/README.md).
2. **Nach Feedback** · [#1 Umfang](https://github.com/FrnkMrz/MissingMile/issues/1) entscheiden. [#2 Garmin](https://github.com/FrnkMrz/MissingMile/issues/2) und [#3 Routing](https://github.com/FrnkMrz/MissingMile/issues/3) mit den unten genannten Abbruchkriterien prüfen. [Testdateien und Ablauf für Garmin](garmin-test.md).
3. **Pilot nur nach Freigabe** · [#5 Modell und Import](https://github.com/FrnkMrz/MissingMile/issues/5) vor [#6 Wegbindung](https://github.com/FrnkMrz/MissingMile/issues/6), dann [#7 Reparatur und Zeiten](https://github.com/FrnkMrz/MissingMile/issues/7) und [#8 Export](https://github.com/FrnkMrz/MissingMile/issues/8). Pro Änderung automatisierte Prüfungen und Bedienprobe.
4. **Vor Veröffentlichung** · [#9 Qualität und Betrieb](https://github.com/FrnkMrz/MissingMile/issues/9) abschließen. Dazu gehört eine Prüfung der Barrierefreiheit: Tastatur, Screenreader, Kontraste, Vergrößerung und Farbsehschwäche. [Stand der Prüfung](barrierefreiheit.md). Erst danach [#10 Erweiterungen](https://github.com/FrnkMrz/MissingMile/issues/10) priorisieren.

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

1. FIT zunächst auf Erhalt von Sensoren und Runden prüfen. Komoot über Dateiimport testen, weitere Formate über D2 hinaus nach Bedarf.
2. Hydranten als einzeln zuschaltbares Overlay prüfen. Quellen, Rechte und mobile Lesbarkeit je Ebene bewerten.
3. Schnittstellen erst nach Prüfung von Partnerzugang, Einwilligung, Tokenverwaltung und Widerruf planen. Der kontofreie Dateiaustausch bleibt unabhängig nutzbar.
4. Luftbild auch in Luxemburg, sobald der Dienst erreichbar und seine Nutzung geklärt ist. Die übrigen Nachbargebiete gibt es seit dem 28.12.2026 (A02).
5. Gelände in 3D anzeigen. Bis dahin bleibt die Karte flach, nach Norden ausgerichtet und nicht drehbar (Nutzerentscheidung vom 26.12.2026). Fehlende Höhen lassen sich schon beim Speichern ergänzen (A13).

## Erweiterte Version

Nutzerentscheidung vom 27.12.2026: Die Basisversion bleibt bei dem einen Zweck, eine Aufzeichnung zu reparieren, wenn Start oder Stopp vergessen wurde. Weitere Funktionen kommen später in eine erweiterte Version. Noch nichts davon ist beauftragt oder geschätzt.

- Eigene Domain missingmile.de und Testversion: [Plan vom 28.12.2026](plan-domain.md), die Testversion läuft, die Hauptadresse kommt mit Version 26.12.4.
- Speichern in allen Formaten, als PDF und Bild, mit QR-Code: [Plan vom 28.12.2026](plan-export.md). Formate, A4-Blatt, QR-Code und „Link kopieren“ sind gebaut. Offen sind die Kontotests und der Scan vom Papier.
- Weitere Formate nach D2: KML/KMZ, TCX und FIT speichern. Öffnen lassen sie sich seit dem 27.12.2026. Dateien mit mehreren Tracks (A06).
- Die Punkte unter [Nach dem Pilot](#nach-dem-pilot).
- Eine eigene Wegekarte für weitere Länder.
- [ ] **Kartenstile von MissingMile und OpenFireMap separat im Detail abgleichen** ([#4](https://github.com/FrnkMrz/MissingMile/issues/4), A02/A23). Wirtschaftswege (`highway=track`) sollen in beiden Projekten gleich aussehen. Breite, Darstellung nach Belag und Nutzung der Zusatzdaten sind noch zu klären. Gemeinsame Regeln festhalten und Ausnahmen für Bahnübergänge, Höhenangaben und weitere Unterschiede je Projekt einzeln aufführen. Die Karte von MissingMile bleibt ohne Höhenangaben. Für jedes Projekt getrennt festlegen, wie die gemeinsamen Regeln und die jeweiligen Ausnahmen künftig geprüft werden.

Neue Ideen hier sammeln. Vor dem Bau bekommt jede eine eigene Anforderung mit Abnahme.
