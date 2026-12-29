# Barrierefreiheit · Prüfbericht vom 26.12.2026, ergänzt am 29.12.2026

Maßstab ist WCAG 2.2, Stufe AA. Geprüft in Chromium mit axe-core 4.14.1, Tastatur, Vergrößerung und nachgerechneten Kontrasten. Das ist eine eigene Prüfung, keine Zertifizierung.

## Gefunden und behoben

| Befund | Lösung |
| --- | --- |
| Punkte ließen sich nur durch Ziehen verschieben. | Punkt auswählen, **Punkt versetzen**, neue Stelle antippen. Mit der Tastatur: Karte mit den Pfeiltasten verschieben, Eingabe setzt den Punkt, Escape bricht ab. |
| Punkte und Griffe reagierten nicht auf Eingabe und Leertaste (#7). | Beide Tasten wirken wie ein Klick. |
| Nach jeder Änderung ging der Tastaturfokus verloren. | Er geht zur Karte oder zum Knopf des gewählten Punkts. |
| Mit Tab erreichte Punkte außerhalb des Ausschnitts blieben unsichtbar. | Die Karte rückt sie ins Bild. |
| Bei 400 % Vergrößerung lagen die Zoomknöpfe über „Speichern“. | Eigene Anordnung für niedrige Bildschirme. Ist es auch noch schmal, lässt sich die Seite rollen. |
| Den gewählten Modus zeigte nur ein blasser Farbton. | Zusätzlich dunkler Rand. |
| Der Fokusrahmen war auf der Karte kaum zu erkennen. | Blauer Rahmen mit weißem Rand. |
| Es gab keine Überschrift und keine benannten Knopfgruppen, die Karte hatte keine Rolle. | Ergänzt. Eine neue Streckenlänge wird angesagt. |
| Falsche Dauern waren nur im Hinweistext erkennbar. | Das Feld selbst ist als fehlerhaft markiert und mit dem Hinweis verbunden. |
| Die Karte bewegte sich trotz Systemeinstellung „Bewegung reduzieren“. | Zoomen und Nachlaufen dann ohne Animation. |
| Punkte, Griffe und Lücken waren für Screenreader keine Knöpfe, Auswahl und aktives Ende nicht erkennbar. | Rolle, Name und Zustand ergänzt. |
| Bei hohem Kontrast des Systems war nicht zu sehen, welcher Modus und welche Speicherart gewählt sind. | Eigene Darstellung mit der Markierungsfarbe des Systems. |
| Rückfragen nutzten Fenster des Browsers, die sich dauerhaft abschalten lassen. | Eigene Rückfragen in der Seite, die sichere Antwort hat den Fokus. |
| Zeitfelder galten schon vor der ersten Eingabe als falsch, Fehler bei Datum und Uhrzeit waren nicht am Feld erkennbar. | Einheitlich markiert, erst nach einer Eingabe. |
| Der Hinweis im Speichermenü wurde bei jedem Buchstaben des Namens neu angesagt. | Nur noch bei geändertem Text. |
| Fehlermeldungen im Hinweisfeld verschwanden nach wenigen Sekunden. | Fehler zu Datei, Wegen, Luftbild und Längenlimit bleiben sichtbar, bis eine neue Meldung sie ersetzt. Normale Hinweise blenden weiter aus. |
| Die Rechtsseiten hatten getrennte H1-Überschriften für Deutsch und Englisch. | Der englische Abschnitt ist unter einer H2 gegliedert; die Unterabschnitte sind H3. |
| Dynamische Pausenfelder waren nicht ausdrücklich mit ihren Labels verknüpft. | Jedes Feld hat eine eindeutige ID, die sein Label über `for` referenziert. |
| Links und Sprach-/Einheitenknöpfe der Quellenzeile waren auf Geräten mit grobem Zeiger nur 24 px hoch. | Bei `pointer: coarse` sind sie 32 px hoch; die responsive Anordnung folgt der gemessenen Quellenzeile. |

Die Karte behält die Rolle „application“. Sonst fangen Screenreader die Pfeiltasten ab, mit denen sich die Karte verschieben lässt.

## Gemessene Kontraste

Verlangt sind 4,5:1 für Text und 3:1 für Bedienelemente.

| Element | Wert |
| --- | --- |
| Nebentext auf Weiß, im Faktenfeld, in der Marke | 6,2 · 5,6 · 5,4 |
| Magenta und Fehlerrot als Text auf Weiß | 5,1 · 6,5 |
| Text auf der gewählten Fläche, klein und normal | 7,5 · 11,6 |
| Rand der Eingabefelder, Fokusrahmen auf Weiß | 3,2 · 7,0 |
| Kartenquellen `#005a82` auf der deckenden Quellenfläche (`rgba(255,255,255,.94)`), auch über schwarzem Luftbild | mindestens 6,6 |
| Rahmen der Sekundär-Buttons `#8a909c` auf Weiß | 3,2 |

Aufgezeichnet, ergänzt, frei und Lücke unterscheiden sich auch durch die Linienart, Start und Ende durch das Symbol.

## Automatisch geprüft

`npm test` lässt axe-core einschließlich der Mindestgröße für Touchziele über Startauswahl, Rückfrage, Karte, Punktauswahl und Speichermenü laufen, bedient die App nur mit der Tastatur und prüft bei sechs weiteren Bildschirmgrößen von 320 × 256 bis 812 × 375, dass sich nichts überdeckt.

## Offen

- Kein Test mit VoiceOver, TalkBack oder NVDA und nicht mit Menschen, die sie nutzen.
- Firefox und WebKit laufen seit dem 27.12.2026 automatisch mit. Safari auf dem Mac hat der Nutzer von Hand ausprobiert. Nicht geprüft sind echte Handys. Auf dem Mac überspringt Safari Knöpfe mit der Tabulatortaste, wenn das so eingestellt ist. Mit gedrückter Wahltaste geht es. Hoher Kontrast ist nur in Chromium nachgestellt, nicht unter Windows geprüft. Ebenso offen: die Darstellung bei Farbsehschwäche.
- Der Karteninhalt selbst ist für Screenreader nicht erfassbar. Eine Punktliste neben der Karte fehlt. Bei vielen Punkten braucht es viele Tabulatorschritte.
- Der Griff zum Einfügen misst 40 statt 44 Pixel. Größer fängt er Tipps auf den Weg daneben ab. WCAG verlangt 24. Die zusätzlichen Griffe auf langen Abschnitten messen weit herausgezoomt 24 mit der Maus und 32 mit dem Finger, nah herangezoomt ebenfalls 40 (#113). Mit der Tastatur ist je Abschnitt der mittlere erreichbar.
- Wege setzen nur über die Kartenmitte ist mit der Tastatur möglich, aber langsam. Die Ortssuche (A18) bringt die Karte schneller in die Nähe.
