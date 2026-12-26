# Bedienkonzept · Die Karte bleibt im Mittelpunkt

## Einstieg

Der Klickprototyp startet zum Ausprobieren mit einer Beispielstrecke auf der Vektorkarte OpenFireMap. Als Ersatz dient die gedämpfte OSM-Standardkarte. Laufkarte und Luftbild aus Bayern sind vorerst ausgeblendet, die Umschaltung fehlt so lange. Blau zeigt den berechneten Weg, orange gestrichelt die freie Querung.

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

- **Neu** öffnet die Karte sofort. Ein Startpunkt, ein Ziel, eine sichtbare Linie. Beim Rechnen bleibt die letzte gültige Fassung sichtbar. Ein kurzer Hinweis erklärt den nächsten Schritt. Ein Klick auf die Linie fügt einen Anker ein.
- **Öffnen** passt die Karte an den Track an. Anfang und Ende tragen eindeutige Symbole. Antippen bietet „Ergänzen“ oder „Hier kürzen“. Ein Klick in die Mitte bietet „Ab hier ersetzen“, der zweite begrenzt die Auswahl. Eine Segmentgrenze bietet direkt „Lücke schließen“. Bei Schleifen helfen Uhrzeit und Laufrichtung, die richtige Passage zu wählen.
- **Prüfen** zeigt die alte Linie dünn grau und den Vorschlag gestrichelt mit weißer Kontur. „Übernehmen“ ersetzt nur die Auswahl. „Abbrechen“ lässt alles unverändert. Zwischenpunkte bleiben vor dem Übernehmen verschiebbar.
- **Speichern** öffnet ein schmales Blatt mit „Strecke für die Navigation“ und „Aktivität mit Zeit“. Bei vorhandenen Zeiten Aktivität vorschlagen, sonst Strecke. Standard GPX, weitere Formate unter „Format“. Nur fehlende Angaben abfragen. Beispiel „2,0 km ergänzt · 12 min geschätzt · kein Puls im ergänzten Abschnitt“. Abschluss „Datei herunterladen“. Danach bleibt der Editor offen.

## Visuelle und zugängliche Gestaltung

Systemschrift, klare Zahlen, dunkle Schrift auf hellen Flächen, ein kräftiges Blau für Track und Hauptaktion. Weißer Linienrand auf detailreichen Karten. Durchgezogen, gestrichelt und Symbole ergänzen Farben. Keine dauerhaft offene Werkzeugleiste für seltene Optionen. Animationen auf kurze Zustandswechsel beschränken und reduzierte Bewegung respektieren.

Auf dem Handy liegt die aktuelle Aktion unten in Daumenreichweite, am Desktop schwebt sie über der Karte. Dialoge dürfen den bearbeiteten Abschnitt nicht verdecken. Zwei Finger zoomen, Wischen verschiebt die Karte, erst ein abgeschlossener Tipp setzt einen Punkt. Touchziele mindestens 44 × 44 CSS-Pixel. Tastatursteuerung über Kartenmitte, Pfeiltasten, Eingabe, Escape und eine geordnete Punktliste. Fokus nach Dialogschluss zurück zum Auslöser. Statusänderungen für Screenreader ankündigen.

## Fehlertexte

- „Kein Fußweg gefunden. Verschiebe den Punkt oder verbinde direkt.“
- „Die Endzeit liegt vor dem Start. Prüfe Datum und Uhrzeit.“
- „Diese Datei enthält nur Wegpunkte. Öffne eine GPX-Datei mit einer Trackaufzeichnung.“
- „Die Berechnung dauert länger. Dein bisheriger Track ist erhalten.“

Beim Wechsel zu einem neuen Track vor ungespeicherten Änderungen warnen. Nach einem Neuladen ist im Pilot keine Wiederherstellung garantiert.
