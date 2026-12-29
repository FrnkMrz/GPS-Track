# Plan: missingmile.de und eine Testversion

Stand 28.12.2026. Gehört zu [#9](https://github.com/FrnkMrz/MissingMile/issues/9). Der Nutzer hat den Plan am 28.12.2026 übernommen. Die Schritte 1 bis 5 sind erledigt. Schritt 6 ist in `wrangler.jsonc` vorbereitet und kommt mit Version 26.12.4, sobald der Nutzer das Release ansagt.

## Ziel

| Adresse | Zeigt | Wann neu |
| --- | --- | --- |
| `missingmile.de` | die veröffentlichte Version | wie bisher nur, wenn der Nutzer ein Release ansagt |
| `www.missingmile.de` | leitet auf `missingmile.de` weiter | |
| `test.missingmile.de` | den aktuellen Stand von `main`, auf Wunsch einen offenen Pull Request | nach jedem Merge, ohne Rückfrage |
| `missingmile.openfiremap.org` | leitet auf `missingmile.de` weiter, erst wenn dort alles läuft | |

## Ausgangslage am Morgen des 28.12.2026

- Der Nutzer hat die Domain bei United Domains bestellt. Im DNS gibt es sie noch nicht (`NXDOMAIN`).
- Die Webseite liegt als statische Dateien bei Cloudflare (`wrangler.jsonc`). Eine eigene Adresse dort setzt voraus, dass die Domain bei Cloudflare als aktive Zone verwaltet wird ([Quelle](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)). Eine einfache Weiterleitung bei United Domains reicht deshalb nicht. Die Domain selbst bleibt bei United Domains.
- Der Kartenserver `pipeline.openfiremap.org` erlaubt `missingmile.de` und `test.missingmile.de` noch nicht (CORS). Ohne diese Freigabe erscheint nur die Ersatzkarte, und **Wegen folgen** geht nicht. Sie muss also **vor** dem Umzug stehen.

## Ablauf

| Schritt | Wer | Was |
| --- | --- | --- |
| 1 | Nutzer | Bei Cloudflare `missingmile.de` als Domain im kostenlosen Tarif hinzufügen. Cloudflare nennt zwei Nameserver. |
| 2 | Nutzer | Bei United Domains prüfen, dass DNSSEC aus ist, dann die zwei Nameserver eintragen. Mit aktivem DNSSEC wäre die Domain nach dem Wechsel [nicht erreichbar](https://developers.cloudflare.com/dns/dnssec/). Die Umstellung kann bis zu zwei Tage dauern. |
| 3 | Nutzer | Bei Cloudflare in den CORS-Regeln des Kartenspeichers `https://missingmile.de` und `https://test.missingmile.de` **ergänzen**. Die bestehenden Adressen bleiben. |
| 4 | Claude | Pull Request: zweite Umgebung in `wrangler.jsonc`, Kennzeichnung der Testversion, Anleitung und README anpassen |
| 5 | Claude | Testversion veröffentlichen und prüfen: Karte, Wegen folgen, Ort suchen, Standort, Öffnen, Speichern, Hinweis auf neue Version |
| 6 | Claude, nach Freigabe | `missingmile.de` veröffentlichen, dieselbe Prüfung. Die alte Adresse läuft weiter. Erledigt am 28.12.2026 mit Version 26.12.4 |
| 7 | Claude, im Auftrag des Nutzers | Weiterleitungen für `www` und die alte Adresse bei Cloudflare. Erledigt am 28.12.2026, vorerst mit 302. Umstellung auf 301 ab dem 04.01.2027, nach Zustimmung |
| 8 | entfällt | DNSSEC kostet bei United Domains extra. Der Nutzer verzichtet darauf (28.12.2026) |

Schritt 4 ist unabhängig und kann schon laufen, während die Domain umzieht. Zurück geht es bis Schritt 6 jederzeit, weil die alte Adresse unverändert weiterläuft.

### Werte für Schritt 7

Erst eintragen, wenn `missingmile.de` läuft und geprüft ist. Beide Regeln stehen bei Cloudflare unter **Rules → Redirect Rules**, jeweils in der genannten Domain. Zuerst mit 302 (vorübergehend) anlegen. Passt alles, auf 301 (dauerhaft) stellen, denn Browser merken sich 301.

| | Alte Adresse | www |
| --- | --- | --- |
| Domain bei Cloudflare | `openfiremap.org` | `missingmile.de` |
| Bedingung | Hostname gleich `missingmile.openfiremap.org` | Hostname gleich `www.missingmile.de` |
| Ziel, dynamisch | `concat("https://missingmile.de", http.request.uri.path)` | `concat("https://missingmile.de", http.request.uri.path)` |
| Query-String behalten | ja | ja |
| DNS | bleibt, wie es ist | neuer Eintrag `AAAA`, Name `www`, Wert `100::`, Proxy an |

Die Bedingung muss den vollen Hostnamen enthalten. Sonst leitet die Regel auch OpenFireMap um.

## Testversion erkennbar machen

- Wort „Test“ unter dem Namen anstelle des Slogans und ein pinker Strich unter der Kopfzeile. Auf dem Homescreen heißt die App „MM Test“.
- Eigenes Icon mit dunklem Grund. So liegen beide Apps unverwechselbar nebeneinander auf dem Homescreen, die echte ist weiß.
- Gleiche Dateien wie die echte Seite, nur die Kennzeichnung kommt beim Zusammenstellen dazu (`site.cjs`). Die Testversion wird nicht getrennt weiterentwickelt.
- Immer `noindex`. Datenschutz und Impressum sind dieselben.
- Sie ist öffentlich erreichbar, sobald jemand die Adresse kennt. Das Repo ist ohnehin öffentlich.

## Folgen

- **App auf dem Homescreen:** Sie gehört fest zur alten Adresse. Nach dem Umzug einmal löschen und von `missingmile.de` neu hinzufügen, dann stimmt auch das weiße Icon.
- **Gemerkte Einstellungen** (Sprache, Einheit) gelten je Adresse und starten neu. Strecken liegen nur in den gespeicherten Dateien und sind nicht betroffen.
- **Fest im Code:** Die Kennung `https://missingmile.openfiremap.org/gpx/ohne-namensraum` in `gpx.js` bleibt. Sie ist ein Name, keine aufgerufene Adresse.
- **E-Mail:** Kontakt wird `info@missingmile.de` (Nutzer, 28.12.2026). Cloudflare leitet alle Adressen der Domain weiter wie bei OpenFireMap, ein Postfach gibt es nicht. Vor der Veröffentlichung mit einer Testmail prüfen. Die Weiterleitung bringt MX- und SPF-Eintrag mit, ein DMARC-Eintrag kommt dazu, damit andere nicht leicht in ihrem Namen schreiben.
- **QR-Codes** (Plan-Export, Schritt 5) sollten erst mit `missingmile.de` starten, damit gedruckte Blätter die endgültige Adresse tragen.

## Kosten

Nur die Jahresgebühr der Domain. Auslieferung, Zone und Weiterleitungen (bis zu [10 Regeln](https://developers.cloudflare.com/rules/url-forwarding/)) bleiben im kostenlosen Tarif von Cloudflare.

## Entscheidungen für den Nutzer

1. **Wann wird veröffentlicht?** Entschieden am 28.12.2026: `test.missingmile.de` nach jedem Merge nach `main`, ohne weitere Rückfrage. `missingmile.de` nur, wenn der Nutzer ein Release ansagt.
2. **Suchmaschinen:** Nutzerentscheidung vom 29.12.2026: `missingmile.de` ist indexierbar; `test.missingmile.de` bleibt immer auf `noindex`.

## Abnahme

- Auf beiden neuen Adressen erscheint die OpenFireMap-Karte, und eine geplante Strecke folgt den Wegen.
- Testversion und echte Version sind auf dem Homescreen und in der Kopfzeile zu unterscheiden.
- Die alte Adresse führt auf `missingmile.de`.
- Eine Veröffentlichung der Testversion ändert `missingmile.de` nicht.
