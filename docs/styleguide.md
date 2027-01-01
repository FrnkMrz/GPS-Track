# Styleguide · Gestaltung, Marke und Barrierefreiheit

Verbindliche Referenz für alle Oberflächenänderungen in MissingMile – geschrieben für Entwickler und Coding-Agents. Fachliche Abläufe stehen im [Bedienkonzept](design.md), Prüfergebnisse in [Barrierefreiheit](barrierefreiheit.md), verbindliche Regeln im [Lastenheft](anforderungen.md) (`A01`–`A14`) und im [Projektplan](plan.md) (`D1`–`D5`).

## 1. Grundsätze

1. **Die Karte steht im Mittelpunkt.** Werkzeuge schweben als kompakte weiße Karten über der Karte. Keine dauerhaften Seitenleisten, keine verschachtelten Menüs für seltene Optionen.
2. **Farbe trägt nie allein Information.** Jede Farbrolle auf Karte und Oberfläche besitzt ein zweites Merkmal: Linienart (durchgezogen, heller Kern, gestrichelt, gepunktet), Form (Dreieck, Quadrat, Außenring) oder Rahmen/Text.
3. **Barrierefrei ab dem ersten Entwurf (WCAG 2.2 AA).** Text erreicht mindestens `4,5:1` Kontrast, Bedienelemente, Ränder und Kartenlinien mindestens `3:1`. Jede Aktion funktioniert mit Maus, Touch und allein per Tastatur – auch ohne Ziehen (`Drag`) und bei `400 %` Vergrößerung (`320 × 256 CSS-px`).
4. **Keine externen UI-Abhängigkeiten.** Systemschriften, schlankes Vanilla-CSS und Inline-SVGs ohne externe Font- oder Icon-CDNs.

---

## 2. Marke und Logo (`D5`)

- **Name:** `MissingMile` (ein Wort, Binnenmajuskel `M`).
- **Unterzeile:** `Fix your track. Plan the next one.` im Header (die Frage auf der Einstiegskarte ist übersetzt: „Vergessen, Start oder Stopp zu drücken?“, englisch `Forgot to hit Start/Stop?`) – im HTML immer mit `lang="en"` auszeichnen, damit deutsche Screenreader die englische Zeile richtig aussprechen.
- **Bildmarke („Wegpunkt“):** Ein abgerundetes `M` / `Mi` (`viewBox="0 0 100 100"`, `stroke-width="14.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`), dessen fehlender rechter Scheitelpunkt durch einen freistehenden kreisrunden Punkt ersetzt ist – Sinnbild für die fehlende Strecke und den gesetzten Wegpunkt.

### Varianten und Dateien

| Einsatz | Variante | Farben | Datei / Einbindung |
| --- | --- | --- | --- |
| App-Header & helle Flächen | Positiv Farbe | Linie `#20242f`, Punkt `#d6006e` | Inline-SVG in `prototype/index.html` |
| Dunkle Flächen (`#20242f`) | Negativ Farbe | Linie `#ffffff`, Punkt `#ff7fb8` | `Wegpunkt-Negativ.svg` / `MissingMile-negativ.svg` |
| Browser-Tab (SVG, primär) | Mikro-Signet adaptiv | Hell `#20242f` / `#d6006e`, Dark Mode `#ffffff` / `#ff7fb8`, Strich `16`, Punkt `r=13` | `prototype/favicon.svg` (`prefers-color-scheme: dark`) |
| Browser-Tab (PNG-Fallback) | Dunkle Kachel (`rx=24`) | Kachel `#20242f`, Linie `#ffffff`, Punkt `#ff7fb8` (kontrastreich auf hellen *und* dunklen Tableisten) | `prototype/favicon-32.png` (`32 × 32 px`) |
| iOS Homescreen | Randloses Quadrat (`rx=0`) | Fläche `#ffffff`, Signet `scale(0.8)` in `#20242f` / `#d6006e` (Nutzerwunsch vom 28.12.2026) | `prototype/apple-touch-icon.png` (`180 × 180 px`) |
| App-Icon | Randlos wie iOS | Fläche `#ffffff`, Signet in Dunkel und Pink wie iOS | `prototype/icons/app-192.png` und `app-512.png` |
| Android Maskable | Sicherheitskreis `r ≤ 40` | Fläche `#ffffff`, Signet `translate(17 18.4) scale(0.66)` | `prototype/icons/maskable-512.png` in `prototype/manifest.webmanifest` |

### Regeln für den Logo-Einsatz

- **Rechtlicher Schutz:** Name, Unterzeilen und alle Logo-/Icon-Dateien sind von der AGPL-3.0-Code-Lizenz ausgenommen (**Alle Rechte vorbehalten**, siehe [TRADEMARKS.md](../TRADEMARKS.md)).
- **Proportionen und Lücke wahren:** Das Signet niemals verzerren, drehen, mit Schlagschatten versehen oder die Lücke zwischen Linie und Punkt schließen.
- **Echte Überschrift im DOM behalten:** Im App-Header steht das Signet als dekoratives `<svg aria-hidden="true">` neben echtem HTML-Text (`<h1>MissingMile</h1>` + `<span class="slogan" lang="en">`). Niemals die `<h1>`-Überschrift durch eine reine Pfad-Wortmarke ohne zugänglichen Text ersetzen.
### Strichmännchen

Stilmittel für MissingMile, im Infodialog und später in Hilfe und Doku (Nutzerwunsch vom 29.12.2026). Sie stammen aus [Strichlauf](https://github.com/FrnkMrz/strichlauf) (`prototype/vendor/strichlauf/`), stehen unter CC BY-NC 4.0 und werden mit `stickFigure(name, x, y, {left, size})` gezeichnet, Fußpunkt bei `x, y`. Ohne weiteren Aufruf stehen sie still, `figure.move(t)` zeigt den Zeitpunkt `t` der Bewegung. Die ganze Sammlung entsteht in #127.

- Körper als runde Linie `3,6` in `#20242f`, Kopf als Punkt `r=5` in `#d6006e` wie im Logo, etwa 42 Einheiten hoch. Kein Gesicht, sonst nur Grau `#8b90a0` für Fahrtwind, Blau `#3a45d6` für Signale, Rot `#d6006e` für Strecke und Ausrufe und wenig Grün `#1d6b4f` für Gras und Start.
- Sie erzählen etwas zur Sache und verdecken nie Text oder Bedienung. Im Zeichenbereich der Karte kommen sie nicht vor.
- Reiner Schmuck: `aria-hidden="true"`, nichts Wichtiges steht nur im Bild.
- Was jemand hält oder trägt, bewegt sich mit Hand oder Kopf. Bei „Bewegung reduzieren“ steht alles still.
- Vorhanden: `forgot`, `desk`, `watch`, `cheer`, `sprint`, `think`, `draw`, `heights`, `load`, `read`, `sleep`, `flat`, `won`, `jog`, `run`, `lunge`.

Im Kopf der Startseite erzählen sie eine Geschichte. Neue Szenen und Figuren entstehen nur in Strichlauf, nach der [Anleitung dort](https://github.com/FrnkMrz/strichlauf/blob/main/docs/szenen-bauen.md), und kommen mit einer [neuen Fassung](entwicklung.md#neue-fassung-der-geschichte-übernehmen) hierher.

### Außenwirkung

- **Einstiegs- und Außenwirkung:** Auf Startkarten, Dokumentationsköpfen und Vorschaugrafiken das Signet zusammen mit dem Namen **MissingMile** zeigen, damit das Monogramm eindeutig als `M` / `Mi` gelesen wird.

---

## 3. Farbsystem und Kontraste

Wege unterscheiden sich nach Zustand durch Breite und Strichmuster (`prototype/basemap/ways.mjs`, A23), Feldwege gestrichelt in `#70511c`, weil eine geschlossene Linie nach Straße aussieht. Nur mit geschlossener Decke (`sealed`) gleichen sie den Zufahrtsstraßen der Grundkarte, Pfade in `#5b4f66`, befestigte Fuß- und Radwege durchgezogen und schmal in `#7a6f86`, damit sie Städte nicht zudecken. Die Grundkarte OpenFireMap verwendet bewusst gedeckte, fast neutrale Naturtöne (Wald `#e0e3d5`, Wiese `#e9ebe0`, Acker `#f1eee4`, Pfade `#6b5a40`, Feldwege `#70511c`) und **kein Rot**, damit Track und Symbole jederzeit deutlich hervortreten.

| Rolle | Hex / Token | Einsatz | Kontrast | Zweites Merkmal |
| --- | --- | --- | --- | --- |
| Primärfarbe / Text | `#20242f` (`--ink`) | Fließtext, Überschriften, `.primary`-Buttons, Signet-Linie, Auswahlringe | `15,5 : 1` auf Weiß | — |
| Aktive Auswahlfläche | `#ffd3e6` (`--active`) | Aktiver Zeichenmodus im Dock, gewählte `.pick`-Option, Icon im `.primary`-Button | `11,6 : 1` mit `--ink` | `2 px` bzw. `1,5 px` dunkler Rand `#20242f` |
| Nebentext | `#5a6170` | Unterzeile, Kicker (`small`), Hilfetexte, offene Lücke | `6,2 : 1` auf Weiß (`5,6 : 1` auf `#f3f3f1`) | Gepunktet (`2 9`) bei Lücke |
| Alte Linie | `#00c4b8`, `60 %` Deckkraft | Was beim Kürzen, Ersetzen und „Auf Wege legen“ wegfällt (Nutzerwunsch vom 01.01.2027) | nur Vorschau, der Hinweis nennt sie | Breit (`9 px`), durchscheinend, ohne Striche und ohne weißen Rand, damit sie nicht wie ein Weg aussieht |
| Formular-Label | `#3d4250` | Feldbezeichnungen (`.field`), Beschreibung in gewählter `.pick`-Karte | `10,1 : 1` auf Weiß (`7,5 : 1` auf `--active`) | Fettschnitt `600` |
| Aufgezeichnet | `#3a45d6` | Gemessene GPS-Strecke, Messpunkt-Anker, `:focus-visible`-Rahmen, Links | `7,0 : 1` auf Weiß | Durchgezogene Linie (`7 px` auf `11 px` Weiß) |
| Ergänzt (Weg / Frei) | `#d6006e` | Berechnete Wege, freie Querung, Signet-Punkt, Griff, `#added`, Regler | `5,1 : 1` auf Weiß | Am Weg: `1,5 px` weißer Innenkern · Frei: gestrichelt (`10 8`) |
| Akzent auf Dunkel | `#ff7fb8` | Signet-Punkt auf `#20242f` (Dark-Mode-Favicon, PNG-Fallback) | `6,6 : 1` auf `#20242f` | Freistehender Kreis |
| Start / Erledigt | `#1d6b4f` | Start-Anker (`22 px`), positive Statushinweise | `6,4 : 1` auf Weiß | Weißes Dreieck (Startrichtung) |
| Stopp / Fehler | `#b3261e` | Stopp-Anker (`22 px`), Fehlermeldungen (`p.error`) | `6,5 : 1` auf Weiß | Weißes Quadrat (Stopp) bzw. Fehlertext am Feld |
| Achtung / Warnung | `#8a5200` | Plausibilitätswarnungen | `5,8 : 1` auf Weiß | Immer mit erklärendem Text |
| Eingaberand | `#8a909c` | Rahmen von `input`, `select`, `.pick`, Sekundär-Abbrechen | `3,2 : 1` auf Weiß | `1,5 px` Linienbreite |
| Karten- & Boxflächen | `#ffffff` / `#f3f3f1` / `#f0efec` / `#f3f0ea` | Karten/Dialoge (`#fff`), Fakten (`#f3f3f1`), Badge (`#f0efec`), leerer Kartengrund (`#f3f0ea`) | — | Schatten `.card` bzw. Rahmen `#e0dfdc` / `#dddcd9` |

---

## 4. Typografie, Zahlen und Sprache

- **Schriftfamilie:** `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` auf `:root` (`15 px` Grundgröße).
- **Skala & Gewichte:**
  - Markenname im Header: `23 px` (`14 px` bis `720 px` Breite), Gewicht `750`, `letter-spacing: -1px` (`-0.5px` mobil).
  - Große Streckenanzeige (`#km` in `.summary strong`): `32 px` (`23 px` mobil), `letter-spacing: -1px`, **`font-variant-numeric: tabular-nums`**.
  - Abschnitts-Kicker (`small`, z. B. `STRECKE`): `10 px`, Versalien, Gewicht `700`, `letter-spacing: 1.4px`, `#5a6170`.
  - Dialog-Titel (`dialog h2`): `20 px`, `letter-spacing: -0.4px`.
  - Buttons: `14 px` (`12 px` mobil), Gewicht `600`, `white-space: nowrap`.
  - **Formulareingaben (`.field input`, `.field select`):** Zwingend **`16 px`** Schriftgröße (`height: 46px`), damit mobile Browser (insb. iOS Safari) beim Fokussieren keinen automatischen Viewport-Zoom auslösen.
  - Faktenwerte (`#facts dd`): Gewicht `700`, rechtsbündig, **`font-variant-numeric: tabular-nums`**.
- **Zahlenformat & Tonalität:**
  - Auf Deutsch Dezimalkomma (`1,91 km`, `0,14 km`), ebenso Französisch und Italienisch, auf Englisch Dezimalpunkt (`1.19 mi`), je nach Auswahl Kilometer oder Meilen (A15). Texte und Zahlen laufen über `language.js`, Dauern als `min:s` bzw. `h:mm:ss` (`5:09`, `1:05:09`).
  - Direkte, ruhige „Du“-Ansprache ohne technischen Jargon. Fehlermeldungen nennen zuerst, was passiert ist, und direkt danach den nächsten möglichen Schritt (z. B. *„Kein Weg in 30 m. Tippe näher am Weg oder wähle ‚Frei‘.“*). Auf beruhigende Datensicherheit hinweisen, wenn die Originaldatei unberührt bleibt (*„Deine geöffnete Datei bleibt unverändert.“*).

---

## 5. Layout, Abstände und Responsive Breakpoints (`A11`)

```text
┌ [Signet] MissingMile                    + Neu   Datei öffnen     Speichern ┐ 72 px (58 px mobil)
├────────────────────────────────────────────────────────────────────────────┤
│ ┌ STRECKE ──────┐                                           ┌ Luftbild ──┐ │
│ │ 1,91 km · 2 P │                                           └────────────┘ │
│ └───────────────┘                  [ Karte ]                               │
│                                                                      ┌ + ┐ │
│                                                                      │ − │ │
│                   ┌──── Hinweis (#hint, role="status") ────┐         └ ⊡ ┘ │
│                   │ [ Wegen folgen ✓ | Frei  │  ↶   ↷ ]    │               │
│                   └────────────────────────────────────────┘  Kartenquellen│
└────────────────────────────────────────────────────────────────────────────┘
```

- **Seitenrahmen:** `body { height: 100dvh; display: flex; flex-direction: column }`, `main { flex: 1; position: relative; isolation: isolate }`.
- **Quellenabstand (`--credit`):** Ein `ResizeObserver` misst die tatsächliche Höhe von `.leaflet-control-attribution` und schreibt `--credit`. Untere Bedienelemente (`.dock`, `.zoom`) positionieren sich mit `bottom: calc(var(--credit, 14px) + 24px)` immer kollisionsfrei oberhalb der Quellenangabe – auch wenn diese durch das Luftbild mehrzeilig wird. Bis `720 px` Breite oder `520 px` Höhe steht der lange Luftbild-Nachweis hinter „Mehr“.
- **Installierte App:** `viewport-fit=cover` mit `env(safe-area-inset-*)`. Nur die Karte läuft unter den Home-Strich. Die Kopfzeile bleibt `sticky` mit weißem Grund, sonst zeichnet iOS ihren oberen Rand unscharf. Quellenangabe, Höhenprofil und Bottom-Sheets halten unten Abstand.
- **Verbindliche Breakpoints:**
  1. **Breit (`> 720 px`):** Header `72 px` (`padding: 0 24px; gap: 12px`), Signet `36 × 36 px` + Wortmarke + Unterzeile. Dialog schwebt als Karte am rechten Rand (`width: 420px; margin: auto 40px auto auto; border-radius: 22px`), damit die Strecke links sichtbar bleibt.
  2. **Mobil (`≤ 720 px`):** Header `58 px` (`padding: 0 9px; gap: 4px`), Signet `27 × 27 px`, Header-Button-Icons und `#points` ausgeblendet, `.zoom` rückt über das Dock (`+ 205px`), Dialog wird zum Bottom-Sheet (`width: 100%; margin: auto 0 0; border-radius: 22px 22px 0 0`).
  3. **Sehr schmal (`≤ 365 px`):** Im Header bleibt links nur das freistehende Signet sichtbar; `.brand div` (`<h1>` + Slogan) wird visuell versteckt (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap`), bleibt aber für Screenreader vollständig lesbar.
  4. **Niedrige Höhe / Querformat / 400 %-Zoom (`max-height: 520px`):** `.dock` rückt nach links, `.zoom` wird horizontal (`display: flex`) rechts daneben gelegt. Ist der Viewport gleichzeitig schmal (`max-height: 520px` und `max-width: 499px`), schaltet `body` auf `height: auto` mit `main { height: 500px }`, damit die Seite rollbar bleibt, statt Bedienelemente übereinanderzustapeln.

---

## 6. Komponenten und Kartenobjekte

- **Schwebende Flächen (`.card`, `#hint`):** `background: #ffffff`, `border-radius: 16px`, `box-shadow: 0 3px 14px #20242f20, 0 1px 3px #20242f15`. Gruppencontainer (`.group`, `.layers`, `.zoom`) nutzen `4–5 px` Innenabstand um `11 px` gerundete Buttons.
- **Buttons & Touchziele:**
  - Mindestzielgröße **`44 × 44 CSS-px`** (`min-height: 44px; min-width: 44px`).
  - Primäraktion (`.primary`): Hintergrund `--ink` (`#20242f`), Text `#ffffff`, SVG-Icon `--active` (`#ffd3e6`).
  - Sekundär mit Rahmen (`#openFile`, `#cancelSave`, `#cutCancel`): weißer Grund mit feinem Rand (`#e0dfdc` im Header, `#8a909c` / `#d4d5d9` in Leisten und Dialogen).
  - Umschalter im Dock (`.dock button[aria-pressed="true"]`): Hintergrund `--active` (`#ffd3e6`), Text `--ink`, `2 px` dunkler Innenrahmen (`box-shadow: inset 0 0 0 2px var(--ink)`).
  - Deaktiviert (`:disabled`): `opacity: .33; cursor: default`.
- **UI-Icons:** Einheitliches `24 × 24`-Raster (`19 × 19 px` Darstellung), `fill: none`, `stroke: currentColor`, `stroke-width: 1.9`, runde Enden und Ecken, immer mit `aria-hidden="true"`. Reine Icon-Buttons benötigen ein sprechendes `aria-label`.
- **Streckenlinien & Anker auf der Karte:**
  - Jede Linie liegt auf einer weißen Kontur (`11 px` bei Strecken, `7 px` bei offenen Lücken, `6 px` bei Abschneide-Vorschau), damit sie sich auch über dunklem Wald oder Luftbild mit mindestens `3 : 1` abhebt.
  - Anker-Marker (`.anchor`): `44 × 44 px` Klick-/Touchfläche; sichtbarer Punkt innen `12 × 12 px` (`3 px` weißer Rand + Schatten), bei `.start` (`#1d6b4f` + weißes Dreieck) und `.stop` (`#b3261e` + weißes Quadrat) `22 × 22 px`. Das aktive Ende (`.last`) und ein gewählter Punkt (`.selected`) tragen einen `4 px` starken Ring in `#20242f`.
  - Einfügegriff (`.handle`): `40 × 40 px` Klickfläche (bewusst `4 px` knapper, damit Tipps auf Nachbarwege nicht abgefangen werden; erfüllt WCAG 2.5.8 `≥ 24 px`), innen weißer Kreis mit `3 px` Rand in `#d6006e` und weißem Außenhalo. Auf Abschnitten ab 1 km liegt spätestens alle 500 m einer (#113). Die zusätzlichen haben weit herausgezoomt `24 px` Klickfläche, bei Touch `32 px`, halten Abstand zu Kilometersteinen, Ankern und anderen Griffen und entfallen, wo kein Platz ist.
  - Hinweis (`#hint`): möglichst eine Zeile, höchstens etwa 70 Zeichen. Blendet sich nach dem Lesen aus und behält seinen Platz.
  - Neue Version (`#update`): Zeile unter der Kopfzeile auf `--active`, schiebt die Karte nach unten.
  - Kilometerstein (`.milestone`): weißer Kreis `24 × 24 px` mit `2 px` Rahmen `#20242f`, `11 px` fett, nimmt keinen Tipp an und liegt unter den Ankern. Mindestens `28 px` Abstand entlang der Strecke, sonst entfallen Zwischensteine.
  - Auswahl aufheben (`#unpick`): Kreuz, `44 × 44 px`, steht als erster Knopf neben den Aktionen zum gewählten Punkt. Ohne Auswahl ist an einer Aufzeichnung kein Ende markiert.
  - Lücken-Schaltfläche (`.gap`): Weiße Pille mit `2 px` Rahmen `#20242f`, Fettschrift `13 px`, mindestens `44 px` hoch; bei kurzen Lücken (`< 170 px` Abstand) seitlich/versetzt verankert, damit die Nachbarpunkte erreichbar bleiben.
- **Dialoge (`<dialog>`) und Einstiegskarte (`#start`):**
  - Einstiegskarte (`#start`): schwebt zentriert über der leeren Karte (`width: min(340px, 100% - 32px)`), zwei klare Aktionen (`50 px` hoch, `15 px` Schrift) und Datenschutz-Link; im Querformat (`max-height: 520px` ab `500 px` Breite) zweispaltig (`max 520 px`).
  - Bestätigungen (`#ask`, `role="alertdialog"`) und Speicherdialog (`#saveDialog`): ausschließlich als natives `<dialog>` mit `.showModal()` öffnen (kein `window.confirm()`, kein eigener Fokus-Trap-Code, `overscroll-behavior: contain` auf `dialog` und `::backdrop`). Sichere Aktion („Abbrechen“) erhält `autofocus`; `Escape` bricht verlustfrei ab und gibt den Fokus an den Auslöser zurück.
  - Formularfelder: `46 px` hoch, `1,5 px solid #8a909c`, `border-radius: 11px`, explizite `for`/`id`-Zuordnung und `<fieldset><legend class="unseen">` für Radiogruppen.
- **Rechtsseiten (`prototype/datenschutz/`, `prototype/impressum/`, `prototype/legal.css`):**
  - Unterstützen automatisch hellen und dunklen Systemmodus (`color-scheme: light dark`, Akzent `#c00063` hell / `#ff7fb8` dunkel), strenge CSP ohne Inline-Stile (`style-src 'self'`) und mindestens `48 × 48 px` große Links im Kopf (`.logo`, `.flags a`, `.board`).
  - Der Kopf ist ein Wegweiser zwischen Strichmännchen. Flaggen stehen nie ohne Kürzel, weil eine Flagge ein Land meint und keine Sprache. Zu sehen ist immer nur eine Sprachfassung, ohne Skript über `:target`. Der Läufer und das winkende Männchen bestehen aus acht Zeichnungen, die nacheinander erscheinen, bei „Bewegung reduzieren“ steht die erste still.
- **Sicherheit im Markup (`Content-Security-Policy`):**
  - Die Seiten erzwingen `style-src 'self'` und `script-src 'self'` ohne `'unsafe-inline'`. Keine `style="..."`-Attribute, keine Inline-Skripte und keine Roh-HTML-Injektion (`innerHTML` / `insertAdjacentHTML`); SVG-Präsentationsattribute (`fill`, `stroke`, `stroke-width`) bleiben erlaubt.

---

## 7. Fokus, Bewegung, High Contrast & Prüf-Checkliste für Agents

- **Tastaturfokus (`:focus-visible`):** `outline: 3px solid #3a45d6; outline-offset: 2px`. Innerhalb von `main` (über der Karte) zusätzlich `outline-offset: 0; box-shadow: 0 0 0 6px white`, damit der Fokusring auf jedem Karten- und Luftbildhintergrund klar lesbar bleibt. Ist `#map` selbst fokussiert, erscheint in der Kartenmitte das Zielkreuz (`#map:focus-visible::after`) für das Setzen/Versetzen per `Enter`.
- **Reduzierte Bewegung:** `matchMedia('(prefers-reduced-motion: reduce)')` vor dem Kartenstart auswerten und `zoomAnimation`, `fadeAnimation`, `inertia` sowie programmatische Schwenk-Animationen abschalten.
- **Erzwungene Farben (`@media (forced-colors: active)`):** Bedeutungstragende Kartenmarker (`.anchor::before`, `.anchor::after`, `.handle::before`, `#facts dt::before`) behalten per `forced-color-adjust: none` ihre Farb- und Formkodierung; aktive Umschalter und Auswahlen dürfen sich nicht allein auf `box-shadow` verlassen.
- **Pflicht-Checks bei jeder UI-Änderung:**
  1. `npm test` besteht fehlerfrei (inklusive `axe-core`-Prüfung auf Karte, Punktauswahl, Kürzen-Leiste und geöffnetem Speicherdialog).
  2. Kollisionsprüfung in allen sechs Sonderauflösungen (`320 × 256`, `320 × 568`, `375 × 667`, `568 × 320`, `640 × 400`, `812 × 375`): keine Überdeckung zwischen Header, `.summary`, `.layers`, `.zoom`, `.dock`, `#hint` und `.leaflet-control-attribution`, kein ungewollter horizontaler Überlauf (`scrollWidth <= innerWidth`).
  3. Vollständige Bedienbarkeit ohne Maus-Ziehen (Auswählen → Aktionstaste / Regler / Pfeiltasten + `Enter`, Abbruch mit `Escape`).
  4. Sichtprüfung und Dokumentation für Pull Requests in **mobiler** (z. B. `375 × 780` / `320 × 665`) und **breiter** Ansicht (`1200 × 780`).
