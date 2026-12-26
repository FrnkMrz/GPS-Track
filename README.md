# MissingMile

*Forgot to hit Start/Stop?*

**Zwei Klicks für einen Weg mit fünf Kurven.** MissingMile soll vergessene Abschnitte einer Garmin-Aufzeichnung ergänzen oder einen ganzen Lauf nachzeichnen. Ohne Konto, Werbung oder Installation.

**Stand · Lokaler Klickprototyp.** [Demo-Anleitung](prototype/README.md) · `npm ci` und `npm start` ausführen und http://localhost:8000 öffnen. Es gibt keinen öffentlichen Dienst. Bis zum 26.12.2026 hieß das Projekt GPS Track.

| Einstieg | Ergebnis |
| --- | --- |
| Neuer Track | Start und Ziel anklicken, Weg prüfen, bei Bedarf einen Zwischenpunkt setzen und Datei speichern |
| Track öffnen | Lokale GPX-Datei wählen, Anfang, Lücke oder Ende korrigieren, Änderungen prüfen und eine Kopie speichern |

## Projektunterlagen

1. [Lastenheft und Abnahmekriterien](docs/anforderungen.md) · Was soll funktionieren?
2. [Bedienkonzept](docs/design.md) · Wie fühlt sich das auf Handy und Desktop an?
3. [Technischer Entwurf](docs/technik.md) · Welche Teile aus OpenFireMapV2 helfen? Wie funktionieren Routing und Export?
4. [Projektplan und Entscheidungen](docs/plan.md) · Was muss vor dem Bau geklärt sein?
5. [Barrierefreiheit](docs/barrierefreiheit.md) · Was ist geprüft, was ist offen?
5. [Aufgabendatenbank in GitHub Issues](https://github.com/FrnkMrz/MissingMile/issues) · Fortschritt, Abhängigkeiten und Prüfergebnisse

Wir arbeiten nach **Specification-Driven Development**. Das Lastenheft beschreibt Ziele und prüfbare Regeln. Der technische Entwurf ist der Vorschlag für das Pflichtenheft. Der lokale Bedienversuch ist freigegeben. Die Pilotumsetzung bleibt offen. Bei Änderungen zuerst die betroffene Regel und ihre Abnahme aktualisieren.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE), übernommene Teile und Kartendaten haben [eigene Angaben](prototype/README.md#herkunft-und-tests).
