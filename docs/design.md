# Bedienkonzept · Die Karte bleibt im Mittelpunkt

## Einstieg

Der Klickprototyp startet mit einer leeren Übersicht der Vektorkarte OpenFireMap und einer Auswahl in der Mitte: **Datei öffnen** oder **Strecke planen**. Als Ersatz dient die gedämpfte OSM-Standardkarte. Der Schalter **Luftbild** legt ein Bild unter die Karte, ein Regler bestimmt die Stärke. Blau zeigt die Aufzeichnung, Magenta mit hellem Kern den berechneten Weg, Magenta gestrichelt die freie Querung.

Für den späteren Pilot gilt folgender Einstieg.

Eine ruhige, bereits sichtbare Karte mit einer kleinen weißen Fläche in der Mitte. Titel „MissingMile“ mit der Zeile „Forgot to hit Start/Stop?“, darunter genau zwei gleich verständliche Aktionen **Neuer Track** und **Track öffnen**. Eine Datei kann auch direkt ins Fenster gezogen werden. Der Hinweis „Deine Datei bleibt auf diesem Gerät“ führt zu den Datenflüssen. Kein Tutorial vor dem ersten Klick.

## Im Editor

```text
┌ MissingMile   ↶  ↷                          Speichern ┐
│                                                       │
│  Karten                                    +   −      │
│                                                       │
│                   ●━━━━━━━╮                           │
│                           ╰┄┄┄┄◎                      │
│                                                       │
│       [ Wegen folgen ✓ | Frei ]     4,8 km           │
│       Nächsten Punkt auf der Karte setzen              │
└                                   Kartenquellen       ┘
```

- **Neu** öffnet die Karte sofort. Ein Startpunkt, ein Ziel, eine sichtbare Linie. Beim Rechnen bleibt die letzte gültige Fassung sichtbar. Ein kurzer Hinweis erklärt den nächsten Schritt. Weiße Griffe, einer in der Mitte und auf langen Abschnitten spätestens alle 500 m, fügen beim Antippen oder Ziehen einen Anker ein. Ein Klick auf die Linie selbst verlängert die Strecke, damit auch derselbe Rückweg möglich bleibt. Der dunkle Ring zeigt das Ende, an dem es weitergeht. Ein Tipp auf das andere Ende wechselt dorthin.
- **Öffnen** passt die Karte an den Track an. Anfang und Ende tragen eindeutige Symbole. Antippen bietet „Ergänzen“ oder „Hier kürzen“. Ein Klick in die Mitte setzt die erste Trennstelle, der zweite begrenzt das Stück, „Herausnehmen“ macht daraus eine Lücke. Eine Segmentgrenze bietet direkt „Lücke schließen“. Bei Schleifen helfen Uhrzeit und Laufrichtung, die richtige Passage zu wählen.
- **Prüfen** zeigt die alte Linie breit und durchscheinend türkis und den Vorschlag gestrichelt mit weißer Kontur. „Übernehmen“ ersetzt nur die Auswahl. „Abbrechen“ lässt alles unverändert. Zwischenpunkte bleiben vor dem Übernehmen verschiebbar.
- **Speichern** öffnet auf dem Handy ein Blatt von unten, am Desktop eine Karte rechts. Zur Wahl stehen „Strecke“ (nur der Weg) und „Aktivität“ (mit Datum und Zeiten). Bei vorhandenen Zeiten ist Aktivität vorgewählt, sonst Strecke. Nur fehlende Angaben abfragen. Ergänzte Enden getrennt von der Aufzeichnung zeigen, geschätzte Dauer als Vorschlag nennen. Das Häkchen „Höhen ergänzen“ nennt vor dem Laden den Datenempfänger und danach Höhenmeter und Quelle. Vorerst nur GPX, weitere Formate später unter „Format“. Abschluss „Datei herunterladen“. Danach bleibt der Editor offen.
- **Infodialog:** Hinter Logo und Schriftzug. Zwei Pfade nebeneinander, blau zum Reparieren, rot zum Planen, vom gemeinsamen Start bis zum gemeinsamen Ziel. Die Lücke links schließt sich einmal je Öffnen. Bewegte Strichmännchen erzählen dazu ([Styleguide](styleguide.md)).
- **Sprache und Einheiten** stehen als zwei kleine Umschalter, DE/EN/FR/IT und km/mi, ganz links in der unteren Zeile, vor Impressum, Datenschutz und Lizenz. Beide Werte sind sichtbar, der gewählte ist fett und rot unterstrichen. Kästchen und Rahmen gibt es nicht, damit die Zeile leicht bleibt. Ein Tipp wirkt sofort. Es gibt keinen Schalter in der Kopfzeile. Auf dem Handy klappen Umschalter, Impressum und Datenschutz nach etwa acht Sekunden ein und machen der Karte Platz. Drei Punkte holen sie zurück. Impressum und Datenschutz stehen außerdem immer im Infodialog.

## Visuelle und zugängliche Gestaltung

Verbindliche Einzelwerte für Marke, Logo, Farben, Abstände, Breakpoints und Fokusregeln stehen im [Styleguide](styleguide.md).

Systemschrift, klare Zahlen, dunkle Schrift auf hellen Flächen, feste Farbrollen laut Tabelle. Weißer Linienrand auf detailreichen Karten. Durchgezogen, gestrichelt und Symbole ergänzen Farben. Keine dauerhaft offene Werkzeugleiste für seltene Optionen. Animationen auf kurze Zustandswechsel beschränken und reduzierte Bewegung respektieren.

| Rolle | Farbe | Weiteres Merkmal |
| --- | --- | --- |
| Aufgezeichnet | Blau `#3a45d6` | durchgezogen |
| Ergänzt am Weg | Magenta `#d6006e` | heller Kern |
| Ergänzt frei | Magenta `#d6006e` | gestrichelt |
| Start | Grün `#1d6b4f` | weißes Dreieck |
| Stopp | Rot `#b3261e` | weißes Quadrat |
| Text und Hauptknopf | `#20242f`, Nebentext `#5a6170` | |
| Aktive Auswahl | `#ffd3e6` mit dunkler Schrift | |
| Erledigt, Achtung, Fehler | `#1d6b4f`, `#8a5200`, `#b3261e` | immer mit Text oder Symbol, noch nicht eingebaut |

Linien erreichen mindestens 3:1 gegen den Wald der Karte, Texte mindestens 4,5:1. Nutzerentscheidung vom 26.12.2026.

Auf dem Handy liegt die aktuelle Aktion unten in Daumenreichweite, am Desktop schwebt sie über der Karte. Dialoge dürfen den bearbeiteten Abschnitt nicht verdecken. Zwei Finger zoomen, Wischen verschiebt die Karte, erst ein abgeschlossener Tipp setzt einen Punkt. Touchziele mindestens 44 × 44 CSS-Pixel, nur der Griff zum Einfügen hat 40. Tastatursteuerung über Kartenmitte, Pfeiltasten, Eingabe, Escape und eine geordnete Punktliste. Fokus nach Dialogschluss zurück zum Auslöser. Statusänderungen für Screenreader ankündigen.

## Fehlertexte

- „Kein Fußweg gefunden. Verschiebe den Punkt oder verbinde direkt.“
- „Das Ende liegt vor dem Start. Prüfe Datum und Uhrzeit.“
- „Eine Lücke ist erst zum Teil gezeichnet. Schließe sie oder speichere als Strecke.“
- „FIT-Dateien kann die App noch nicht öffnen. Exportiere die Aufzeichnung als GPX.“
- „Diese Datei enthält nur Wegpunkte. Öffne eine GPX-Datei mit einer Trackaufzeichnung.“
- „Die Berechnung dauert länger. Dein bisheriger Track ist erhalten.“

Beim Wechsel zu einem neuen Track vor ungespeicherten Änderungen warnen. Nach einem Neuladen ist im Pilot keine Wiederherstellung garantiert.
