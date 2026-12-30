# Arbeitsregeln für MissingMile

- Freigegeben ist nur der lokale Klickprototyp. Vor der Pilotumsetzung die Freigabe und Entscheidungen in docs/plan.md prüfen. Nutzerentscheidungen gehen dem Entwurf vor.
- Zuerst Anforderung und Abnahmetest, dann Code. Änderungen mit Issue und Anforderungs-ID verbinden. Dokumentation und Prüfberichte auf Deutsch.
- Vor neuem Kartencode OpenFireMapV2 vergleichen. Übernommene Stellen, Herkunft und Lizenz dokumentieren. Keine Änderungen an Nachbarprojekten.
- Originaldaten erhalten. Nur synthetische Testtracks einchecken. Keine persönlichen Bewegungsdaten, Secrets oder echten API-Aufrufe in CI.
- Nach dem initialen Planungsstand auf Arbeitsbranches arbeiten. Pull Requests enthalten Zweck, betroffene Anforderungen, Tests und offene Risiken. Bei UI-Änderungen mobile und breite Ansicht zeigen.
- Ohne Freigabe keine Veröffentlichung, kostenpflichtigen Dienste oder Änderungen an Garmin-Konten. Keine ungeprüfte Kompatibilität versprechen.

## GitHub und Freigabe

- Für jede Änderung einen Arbeitsbranch verwenden. Nie direkt auf main pushen. Pull Requests ausschließlich gegen main öffnen und dem Nutzer immer den direkten PR-Link zur manuellen Entscheidung geben.
- Der Nutzer führt den Merge selbst aus. Kein Auto-Merge, kein eigenständiges Mergen, keine Freigabe im Namen des Nutzers und kein Umgehen von Prüfungen.
- Einzige Ausnahme (Nutzerentscheidung vom 30.12.2026): Pull Requests vom Zweig `strichlauf/neue-motive`, die der Ablauf `strichlauf.yml` selbst geöffnet hat, mergt derselbe Ablauf, wenn alle Prüfungen grün sind und sich nur die Geschichte geändert hat (`.github/strichlauf-mergen.sh`). Ein Codex-Review ist dafür nicht nötig, der Code wurde in Strichlauf geprüft. Agenten mergen auch diese Pull Requests nicht selbst.
- Den Check build und den Stand des Codex-Reviews prüfen. Wenn kein automatisches Review startet, einmal per PR-Kommentar `@codex review` anfordern. Fehlende Prüfungen und offene Befunde nennen.
- Das Repo ist seit dem 26.12.2026 öffentlich. `main` ist wie in OpenFireMapV2 geschützt: Änderungen nur per Pull Request mit grünem Check `build`, kein Force-Push, kein Löschen. Administratoren können den Schutz technisch umgehen. Das ist nicht erlaubt.

## Review guidelines

- Datenverlust in GPX, ungewollte Änderungen freier Teilstücke und Weitergabe von Standortdaten besonders prüfen.
- Bei UI-Änderungen auch Kontrast, Touchziele, kleine Bildschirme, Tastaturbedienung und verständliche Fehlermeldungen prüfen. Befunde auf Deutsch formulieren.
