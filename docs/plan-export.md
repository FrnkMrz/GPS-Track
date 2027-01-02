# Plan: Speichern in allen Formaten, als PDF und als Bild

Stand 28.12.2026. Gehört zu [#8](https://github.com/FrnkMrz/MissingMile/issues/8), Entscheidung D2 und Anforderung A10. **Schritte 1, 2, 4 und 5 sind gebaut, der QR-Code ist noch nicht vom Papier gescannt. Für Schritt 3 liegen Dateien und [Ablauf](import-test.md) bereit, die Kontotests stehen aus.**

## Ziel

1. Was sich öffnen lässt, lässt sich auch speichern: GPX, TCX, FIT, KML, KMZ, GeoJSON.
2. Ein A4-Blatt als PDF oder Bild mit Karte, Höhenprofil und Eckdaten.
3. Ein QR-Code auf dem Blatt, der die Strecke wieder öffnet.
4. Jede Datei wird in echten Konten geprüft, bevor wir „passt für Garmin“ oder „passt für Komoot“ schreiben.

Die Regeln bleiben: kein Server, keine laufenden Kosten, nichts verlässt das Gerät ungefragt, und vor dem Speichern steht, was verloren geht.

## 1. Speichermenü

Der Knopf heißt künftig **Speichern** statt „GPX speichern“. Oben bleibt die Wahl **Strecke** oder **Aktivität**. Darunter kommt eine Auswahl, sortiert nach dem Zweck:

| Auswahl | Beschriftung |
| --- | --- |
| GPX | Passt fast überall (Vorgabe, wie heute) |
| FIT | Garmin und andere Sportuhren |
| TCX | Älteres Garmin-Format |
| KML, KMZ | Google My Maps, Google Earth |
| GeoJSON | Kartenprogramme |
| PDF, Bild | Blatt zum Drucken und Zeigen |

Wer nichts ändert, speichert wie bisher mit denselben Klicks. Passt ein Format nicht zur Wahl, steht der Grund im Hinweis darunter. ZIP wird nur geöffnet, nicht gespeichert: Es ist eine Verpackung und kein Streckenformat.

## 2. Was in welches Format passt

| | GPX | FIT | TCX | KML/KMZ | GeoJSON |
| --- | --- | --- | --- | --- | --- |
| Weg | ja | ja | ja | ja | ja |
| Offene Lücken | ja | ja, als Stopp | ja | ja | ja |
| Höhen | ja | ja | ja | ja | ja |
| Zeiten | ja | ja | ja | nein | ja |
| Puls | ja | ja | ja | nein | nein |
| Schrittfrequenz, Leistung | ja | ja | ja | nein | nein |
| Temperatur | ja | ja | nein | nein | nein |
| Runden der Uhr | nein | nein | nein | nein | nein |

Runden gehen schon heute beim Öffnen verloren und werden dabei genannt. Sie sind ein eigenes, späteres Thema.

**Besonderheiten**

- **FIT:** Garmin verlangt für eine Strecke die Teile File Id, Course, Lap, Event und Record in fester Reihenfolge ([Garmin-Anleitung](https://developer.garmin.com/fit/cookbook/encoding-course-files/)). Eine Aktivität braucht File Id, Record, Lap, Session und Activity. Geschrieben wird mit eigenem Code, so wie wir FIT heute lesen.
- **FIT und TCX brauchen auch für geplante Strecken Zeiten.** Wir tragen ein gleichmäßiges Tempo ein und sagen das im Menü. Beim Öffnen verwirft MissingMile diese Zeiten schon heute, eine Strecke wird also nicht zum Lauf.
- **TCX** verlangt einen Kalorienwert, dort steht 0. Als Sportart gibt es nur Laufen, Radfahren und „Andere“, Gehen und Wandern werden zu „Andere“. Das Speichermenü weist darauf hin.
- **KML** bekommt eine einfache Linie, weil das Ziel Google My Maps ist. Die Zeiten fallen dabei weg.
- **Zeichen und Rundung:** Umlaute im Namen, Datumsgrenze, Sommerzeit und sehr kurze Strecken werden eigens geprüft.

## 3. Was die Ziele annehmen

| Ziel | Strecke | Aktivität | Quelle, Stand |
| --- | --- | --- | --- |
| Garmin Connect | GPX, TCX, FIT | GPX, TCX, FIT | Nur Nutzerberichte. Im Juli 2026 wurden [per FIT importierte Strecken auf einem Edge als ungültig gemeldet](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/439629/bug-report-garmin-connect-fit-course-import-creates-corrupt-courses-invalid-course-on-device), TCX ging. Auf einem Forerunner 265S soll die Uhr beim Öffnen abstürzen. Betroffen ist auch Garmins eigene Exportdatei. **FIT-Strecken deshalb nicht auf die Uhr übertragen**, bis das geklärt ist. |
| Komoot | GPX, TCX, FIT | GPX, TCX, FIT | [Komoot-Hilfe](https://support.komoot.com/hc/articles/10115477099674). KML wird nicht angenommen. |
| Strava | GPX, nur auf der Webseite | GPX, TCX, FIT bis 25 MB | [Strecken](https://support.strava.com/en-us/articles/15402061-how-do-i-create-a-route-from-a-gpx-file), [Aktivitäten](https://developers.strava.com/docs/uploads/) |
| Google My Maps | KML, KMZ | nicht vorgesehen | [Google-Hilfe](https://support.google.com/mymaps/answer/3024836?hl=en) nennt KML. Größenlimit und GPX sind dort nicht bestätigt. |
| Google Maps (App) | kein Dateiimport bekannt | nein | Umweg über My Maps, im Test klären. |

## 4. Das A4-Blatt

![Entwurf für eine geplante Strecke](bilder/export-entwurf-geplant.png)

Beispiel mit erfundener Runde. Karte, Länge, Höhenmeter und Profil sind echt berechnet, Datum und Laufzeiten ausgedacht.

**Von oben nach unten**

1. Logo, MissingMile und Webadresse
2. Streckenname aus dem Speichermenü, lange Namen auf höchstens zwei Zeilen
3. Art der Strecke:
   - mit Zeiten: „Aufgezeichneter Lauf“ mit Datum, Start und Ende. Ergänzte Teile werden genannt, zum Beispiel „1,2 km ergänzt“
   - ohne Zeiten: „Geplante Strecke“ mit dem Erstelldatum
4. Eckdaten: Länge, Höhenmeter, höchster Punkt. Beim Lauf dazu Dauer und Tempo
5. Karte mit Start, Ziel und Kilometersteinen, ohne Bearbeitungspunkte
6. Höhenprofil mit Metern und Kilometern
7. QR-Code und Quellenangaben

[Entwurf für einen aufgezeichneten Lauf](bilder/export-entwurf-lauf.png)

**Festlegungen**

- Sprache und Einheit folgen der Seite, also auch Englisch und Meilen.
- Die Karte passt sich der Strecke an. Zusätzlich kommen Maßstab und Nordpfeil dazu, die im Entwurf noch fehlen.
- Fehlen die Höhen und lassen sie sich nicht laden, entfällt das Profil und die Karte wird größer.
- Lücken bleiben sichtbar gestrichelt. Das Blatt darf nichts als gelaufen zeigen, was fehlt.
- Ist das Luftbild eingeschaltet, kommt es mit seiner Quellenangabe aufs Blatt. Vorher prüfen wir, ob seine Lizenz das erlaubt.

**Technik**

- Ein Blatt, zwei Ausgaben: Das Gerät zeichnet die Seite einmal in Druckqualität. Daraus wird ein PNG oder ein PDF.
- Für das PDF reicht eigener, kurzer Code, der das Bild einbettet. Eine große PDF-Bibliothek ist nicht nötig. **Nachteil:** Der Text im PDF lässt sich nicht markieren und nicht vorlesen. Die Eckdaten kommen deshalb zusätzlich in die Beschreibung des PDF, und der QR-Code wird im PDF anklickbar.
- Auf dem Handy bietet „Teilen“ das Bild direkt für Fotos oder Messenger an, sofern der Browser das kann. Sonst wird es heruntergeladen.
- Größtes Risiko war die Karte in Druckgröße auf älteren iPhones, weil der Speicher begrenzt ist. Die Seite hat 1985 × 2808 Pixel, also 5,6 Millionen. Ein iPhone erlaubt rund 16,7 Millionen je Zeichenfläche.

**So gebaut (28.12.2026, A20)**

[Beispielblatt](bilder/blatt-beispiel.png), [Speichermenü breit](bilder/blatt-menue-1200.png), [Vorschau auf dem Handy](bilder/blatt-375.png)

- Das Speichermenü bietet **PDF** und **Bild** an. Der QR-Code kam mit Schritt 5 dazu (Abschnitt 5).
- Die Karte zeichnet eine eigene, unsichtbare OpenFireMap in Druckqualität. Sie wird für jedes weitere Blatt wiederverwendet, weil Browser nur 16 solcher Karten je Besuch erlauben und danach die älteste wegnehmen, also die auf dem Bildschirm. Außerhalb ihres Gebiets oder bei einem Ausfall kommen OSM-Kacheln aufs Blatt, mit passender Quellenangabe.
- Das Luftbild steht unter CC BY 4.0 und darf mit Quellenangabe und dem Hinweis „Farben verändert“ aufs Blatt.
- „Aufgezeichneter Lauf“ steht nur bei gemessenen Zeiten. Von Hand eingetragene Zeiten sind als solche benannt. Eine geöffnete Datei ohne Zeiten heißt „Strecke“, weil offen ist, ob sie geplant war.
- Dauer und Tempo rechnen ohne Pausen und Lücken. Ab einer Minute steht die Unterbrechung dabei.
- Eckdaten und Quellen stehen auch in den Eigenschaften des PDF und als Bildbeschreibung für Vorleseprogramme.

## 5. Der QR-Code

**Die Strecke passt in den Code selbst. Wir müssen nichts speichern.** Der Code enthält einen Link auf MissingMile, und der Weg steht hinter dem Zeichen `#`. Diesen Teil schickt ein Browser nicht an den Webserver. Der Code funktioniert, solange es die Webseite gibt.

Gemessen mit erfundenen Strecken auf echten Wegen, auf 5 m genau vereinfacht:

| Strecke | Link | Felder im Code |
| --- | --- | --- |
| 5,3 km | 320 Zeichen | bis 77 × 77 |
| 6,9 km (Entwurf) | 434 Zeichen | 81 × 81 |
| 16,5 km | 826 Zeichen | bis 117 × 117 |
| 27,1 km | 1249 Zeichen | bis 137 × 137 |

Der Code aus beiden Entwürfen ließ sich am Rechner vollständig zurücklesen. Mit einer Handykamera vom Papier ist das noch nicht geprüft.

- **Größe:** 4 bis 5 cm auf dem Blatt. Bis etwa 117 × 117 Felder sollte das gut lesbar sein.
- **Längere Strecken** werden schrittweise gröber gespeichert, höchstens auf 10 m genau (überholt, siehe „So gebaut“). Als reine Ziffern geschrieben passt rechnerisch etwa ein Viertel mehr hinein. Reicht auch das nicht, entfällt der Code, und das Blatt sagt es.
- **Inhalt:** Weg, offene Lücken und Name. Keine Zeiten, kein Puls. Höhen lädt MissingMile bei Bedarf neu.
- **Ehrlich bleiben:** Der Code ist eine vereinfachte Strecke, die Länge kann um etwa ein Prozent abweichen. Für das genaue Original ist die Datei da.
- **Beim Öffnen:** Eine ungespeicherte Strecke wird nie ohne Rückfrage ersetzt. Beschädigte oder fremde Links werden wie kaputte Dateien abgelehnt. Das Format bekommt eine Versionsnummer, damit gedruckte Blätter auch nach Jahren aufgehen.
- **Am iPhone** öffnet die Kamera den Link im Browser, voraussichtlich nicht in der App auf dem Home-Bildschirm.
- **Datenschutz:** Wer das Blatt oder den Link hat, kennt den Weg, also oft auch den Wohnort. Das steht im Speichermenü, und der Code lässt sich abwählen. Die Datenschutzhinweise werden ergänzt.

Nebenbei entsteht daraus **„Link kopieren“**: dieselbe Strecke per Messenger verschicken, ohne Datei.

**So gebaut (28.12.2026, A21)**

[Blatt mit Code](bilder/blatt-qr.png), [ohne Höhen](bilder/blatt-qr-ohne-hoehen.png), [Marathon](bilder/blatt-qr-marathon.png), [Speichermenü breit](bilder/qr-menue-1200.png), [auf dem Handy](bilder/qr-menue-375.png), [Link kopieren](bilder/link-menue-375.png)

- **Platz (Nutzer, 28.12.2026):** Das Höhenprofil ist schmaler, der Code steht rechts daneben. Die Karte bleibt genauso groß wie ohne Code. Ohne Höhen steht der Code oben rechts neben dem Namen, weil er unten Karte kosten würde. Ist er abgewählt, nutzt das Profil die volle Breite.
- **Größe, Kompromiss:** Neben dem Profil passen höchstens 4,0 cm. Weil jedes Feld aus ganzen Bildpunkten besteht, sind es meist 3,1 bis 4,0 cm statt der geplanten 4 bis 5, bei winzigen Strecken 2,5 cm.
- **Lesbar vor genau:** Felder von mindestens 0,42 mm haben Vorrang, dafür wird der Weg bis auf 20 m gröber. Erst danach werden die Felder kleiner, nie unter 0,32 mm, und der Weg höchstens 40 m grob.
- **Marathon (Nutzer, 28.12.2026):** Bis mindestens 43 km darf der Code nicht entfallen, die frühere Grenze von 10 m gilt dafür nicht. Gemessen aus dem fertigen Bild, erfundene Strecken von 43 km:

  | Strecke | größte Abweichung | Länge nach dem Öffnen | Feld gedruckt |
  | --- | --- | --- | --- |
  | leicht kurvig | 12 m | 0,8 % kürzer | 0,42 mm |
  | sehr kurvig | 12 m | 2,6 % kürzer | 0,32 mm |
  | Aufzeichnung, 3 m verrauscht | 17 m | 5,7 % kürzer | 0,42 mm |
  | Aufzeichnung, 6 m verrauscht | 17 m | 17 % kürzer | 0,42 mm |

  Das Rauschen macht eine Aufzeichnung länger als den Weg, bei 6 m hier 53 statt 43 km. Der vereinfachte Weg liegt mit 44 km wieder nah am echten. Auch Serpentinen und 107 Stadionrunden passen. Apples Erkennung auf dem Mac liest alle geprüften Marathonblätter, auch gedreht, verkleinert und stark komprimiert.
- **Format:** `#t1.` und Ziffern im Code, `#t1-` und Ziffern mit Kleinbuchstaben im kopierten Link. Beides enthält dieselben Daten mit Prüfsumme. Die Genauigkeit in Metern steht mit darin. Version 1 darf sich nach der Veröffentlichung nie ändern, ein fester Link in `check.cjs` wacht darüber.
- **Voreinstellung:** an bei hier geplanten Strecken und solchen aus einem Link. Aus bei Aktivitäten und geöffneten Dateien, auch ohne Zeiten, weil sie ein Lauf sein können.
- **„Link kopieren“** ist die letzte Auswahl unter **Dateiformat**. Der Link führt auf die Adresse, auf der er kopiert wurde. Der gedruckte Code trägt immer `https://missingmile.de`.
- **Adresszeile:** Nach dem Öffnen verschwindet der Weg aus der Adresse. Neu laden holt ihn also nicht zurück.

Die Alternative wäre ein kurzer Code mit gespeicherter Strecke auf einem Server. Dafür bräuchten wir Speicher, Löschfristen, Schutz vor Missbrauch und mehr Datenschutz. Das passt nicht zu den Projektregeln und ist nicht nötig.

## 6. Reihenfolge

Jeder Schritt ist ein eigener Pull Request mit Anforderung, Test, Codex-Prüfung und Freigabe durch den Nutzer.

| Schritt | Inhalt | Fertig, wenn |
| --- | --- | --- |
| **1** | Neues Speichermenü, dazu TCX, KML, KMZ, GeoJSON | jede Datei sich in MissingMile wieder öffnen lässt und Weg, Zeiten und Werte laut Tabelle übereinstimmen |
| **2** | FIT für Strecken und Aktivitäten | zusätzlich ein unabhängiges Leseprogramm die Datei fehlerfrei liest |
| **3** | Testpaket und Kontotests | das Protokoll für Garmin, Komoot und My Maps ausgefüllt ist |
| **4** | A4-Blatt als Bild und PDF | es auf iPhone und Computer entsteht, gedruckt gut lesbar ist und alle Quellen nennt |
| **5** | QR-Code und „Link kopieren“, gebaut am 28.12.2026, Scan vom Papier offen | ein ausgedrucktes Blatt mit dem Handy die Strecke öffnet |

Schritt 4 und 5 hängen nicht von den Kontotests ab und können währenddessen weiterlaufen.

## 7. Tests

**Automatisch, bei jeder Änderung**

- Hin und zurück: speichern, wieder öffnen, vergleichen. Mit Strecke, Lauf, Lücke, Pause, Datumswechsel, Umlauten und ohne Höhen.
- Zweites, unabhängiges Leseprogramm je Format, damit nicht derselbe Denkfehler zweimal steckt. Nur in den Tests, nicht auf der Webseite.
- TCX, GPX und KML gegen das amtliche Schema, soweit eines vorliegt.
- Blatt: QR-Code aus dem fertigen Bild zurücklesen, Überlappungen prüfen, kurze und lange Namen, sehr lange Strecken.

**Von Hand, mit neuen Testkonten**

Dateien, Ablauf und Protokoll stehen im [Import-Test](import-test.md). Der Nutzer legt die Konten selbst an und importiert selbst. Nur erfundene Läufe verwenden. Vorher prüfen, was kostenlos ist.

| Ziel | Dateien | Worauf achten |
| --- | --- | --- |
| Garmin Connect | je eine Strecke und ein Lauf als GPX, TCX, FIT | angenommen? Länge, Höhenmeter, Uhrzeit, Puls, Lücke. Strecke auf die Uhr übertragen und dort öffnen, **aber nicht die aus FIT** (Absturz gemeldet) |
| Komoot | dieselben sechs | geplant und gemacht, Abweichung durch „An bekannte Wege anpassen“ |
| Google My Maps | KML, KMZ | Linie vollständig, Name, Sichtbarkeit in der Google-Maps-App |
| Strava, falls gewünscht | GPX, TCX, FIT | wie Garmin |

Der [Garmin-Test für reparierte Läufe](garmin-test.md) bleibt unverändert gültig und braucht nur GPX und TCX, die schon bereitliegen. Er kann also sofort beginnen.

## 8. Entscheidungen

| Frage | Vorschlag |
| --- | --- |
| Beginnen mit Formaten oder mit dem Blatt? | Formate zuerst, dann haben die neuen Konten gleich alle Dateien |
| QR-Code mit oder ohne Server? | ohne, die Strecke steckt im Code |
| QR-Code voreingestellt? | bei geplanten Strecken ja, bei Läufen nein, weil dort oft die eigene Haustür Start ist |
| Uhrzeiten auf dem Blatt eines Laufs? | ja, sie stehen sichtbar in der Vorschau, bevor gespeichert wird |
| Hochformat, Querformat? | erst nur Hochformat, Querformat bei Bedarf |

Neue Anforderungen nach der Freigabe: A10 erweitert (Formate), A20 (Blatt), A21 (Link und QR-Code).
