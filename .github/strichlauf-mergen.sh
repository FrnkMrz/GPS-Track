#!/bin/bash
# Mergt den Pull Request aus strichlauf.sh, wenn alle Prüfungen grün sind und er wirklich nur neue Motive enthält.
# Das ist die einzige Ausnahme von "Der Nutzer führt den Merge selbst aus" (AGENTS.md). Erwartet ZWEIG und GH_TOKEN.
set -euo pipefail
sage() { echo "$1" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"; }
pause=${PAUSE:-20} versuche=${VERSUCHE:-75} hoechstens=$((50 * 1024))

pr=$(gh pr list --head "$ZWEIG" --base main --state open --json number,headRefOid,isDraft,isCrossRepository,author --jq '[.[] | select(.isCrossRepository | not)][0] // empty')
if [ -z "$pr" ]; then sage 'Kein Pull Request offen.'; exit; fi
nummer=$(jq -r .number <<< "$pr") kopf=$(jq -r .headRefOid <<< "$pr")

# Bleibt offen für einen Menschen. Der Grund steht als Kommentar da, je Stand nur einmal.
warte() {
  sage "Pull Request $nummer wartet: $1"
  local marke="strichlauf-wartet:$kopf"
  if ! gh pr view "$nummer" --json comments --jq '.comments[].body' | grep -qF "$marke"; then
    gh pr comment "$nummer" --body "Wird nicht von selbst gemergt: $1

<!-- $marke -->"
  fi
  exit
}

if [ "$(jq -r .isDraft <<< "$pr")" = true ]; then sage "Pull Request $nummer ist ein Entwurf."; exit; fi
if [ "$(jq -r .author.login <<< "$pr")" != app/github-actions ]; then warte 'Er stammt nicht vom Ablauf selbst.'; fi

git fetch --quiet origin main "$kopf"
basis=$(git merge-base origin/main "$kopf")
fremd=$(git diff --no-renames --name-status "$basis" "$kopf" | grep -vxE $'M\t(prototype/README\\.md|prototype/vendor/strichlauf/(strichlauf\\.js|strichlauf\\.css|SHA256SUMS))' || true)
if [ -n "$fremd" ]; then warte 'Er ändert mehr als die Geschichte selbst.'; fi
# In README.md darf sich nur die Angabe des Standes ändern.
ohne_stand() { git show "$1:prototype/README.md" | sed -E 's/Strichlauf [0-9.]+ (aus .*), Stand [0-9a-f]{7,40},/Strichlauf \1/'; }
if [ "$(ohne_stand "$basis")" != "$(ohne_stand "$kopf")" ]; then warte 'In prototype/README.md ändert sich mehr als der Stand.'; fi
groesse() { git show "$1:prototype/vendor/strichlauf/strichlauf.js" | gzip -9 | wc -c; }
mehr=$(($(groesse "$kopf") - $(groesse origin/main)))
if [ "$mehr" -gt "$hoechstens" ]; then warte "Die Geschichte wächst gepackt um $((mehr / 1024)) KB, erlaubt sind 50."; fi

# Was ein Ablauf selbst hochlädt, startet keine Prüfungen. Fehlen sie für diesen Stand, werden sie hier angestoßen, auch nach einem gescheiterten Start.
lauf() { gh run list --workflow checks.yml --commit "$kopf" --event workflow_dispatch --limit 1 --json status,conclusion --jq '.[0] | if . == null then "fehlt" elif .status != "completed" then "offen" else .conclusion end'; }
stand=$(lauf)
case $stand in
  fehlt | cancelled | startup_failure | timed_out)
    gh workflow run checks.yml --ref "$ZWEIG"
    alt=$stand
    for _ in 1 2 3 4 5 6; do sleep "$pause"; stand=$(lauf); if [ "$stand" != "$alt" ]; then break; fi; done ;;
esac
while [ "$stand" = offen ] && [ "$versuche" -gt 0 ]; do sleep "$pause"; versuche=$((versuche - 1)); stand=$(lauf); done
case $stand in
  success) ;;
  offen | fehlt) sage "Prüfungen für Pull Request $nummer sind noch nicht fertig. Der nächste Ablauf sieht wieder nach."; exit ;;
  *) warte "Die Prüfungen sind nicht grün ($stand)." ;;
esac
# Selbst angestoßene Prüfungen zählen in GitHub nicht für den Schutz von main. Ihr Ergebnis wird deshalb als Status build eingetragen, mit Verweis auf den Lauf.
# So steht es in GitHubs Doku (Troubleshooting required status checks). Nur grün wird eingetragen, und ein roter Check build sperrt trotzdem.
beleg=$(gh run list --workflow checks.yml --commit "$kopf" --event workflow_dispatch --limit 1 --json url --jq '.[0].url')
gh api --silent "repos/{owner}/{repo}/statuses/$kopf" -f state=success -f context=build -f description='Alle Prüfungen grün' -f target_url="$beleg"
# Nur genau der geprüfte Stand. GitHub braucht manchmal einen Moment, bis der Status zählt.
for _ in 1 2 3; do
  if gh pr merge "$nummer" --merge --match-head-commit "$kopf"; then sage "Pull Request $nummer gemergt."; exit; fi
  sleep "$pause"
done
warte 'Die Prüfungen sind grün, aber GitHub lässt das Mergen nicht zu.'
