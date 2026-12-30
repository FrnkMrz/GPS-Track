#!/bin/bash
# Letzter Schritt von workflows/strichlauf.yml: aus einem gebauten Stand wird ein Pull Request. Erwartet STAND, ZWEIG und GH_TOKEN.
set -euo pipefail
dist=$1
sage() { echo "$1" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"; }
titel='A01: Neue Motive aus Strichlauf'
marke="strichlauf-stand:$STAND"

# Ohne Mergen geschlossen heißt abgelehnt. Dieser Stand kommt nicht noch einmal.
abgelehnt=$(gh pr list --head "$ZWEIG" --state closed --limit 50 --json body,mergedAt | jq --arg m "$marke" '[.[] | select(.mergedAt == null and (.body | contains($m)))] | length')
if [ "$abgelehnt" != 0 ]; then sage "Stand $STAND wurde schon abgelehnt."; exit; fi

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
offen=$(gh pr list --head "$ZWEIG" --state open --json number --jq '.[0].number // empty')
alt=$(grep -oE 'strichlauf\), Stand [0-9a-f]{7,40}' prototype/README.md | grep -oE '[0-9a-f]{7,40}$')
if [ -n "$offen" ]; then
  # Der offene Pull Request wächst mit.
  git switch -c "$ZWEIG" "origin/$ZWEIG"
  git merge --no-edit origin/main
else
  git switch -c "$ZWEIG"
fi
if [ "$(node prototype/strichlauf.cjs "$dist" "$STAND")" = gleich ]; then sage 'Nichts Neues.'; exit; fi
git add prototype/vendor/strichlauf prototype/README.md
git commit -m "A01: Strichlauf, Stand ${STAND:0:7}"
if [ -z "$offen" ] && git ls-remote --exit-code --heads origin "$ZWEIG" >/dev/null; then
  # Übrig geblieben vom letzten, erledigten Pull Request.
  git push origin --delete "$ZWEIG"
fi
git push origin "$ZWEIG"

# Was dazugekommen ist: die Titel der dort gemergten Pull Requests, ohne Verweise, die hier etwas anderes bedeuten.
text=$(mktemp)
{
  echo 'Von selbst erstellt, weil in [Strichlauf](https://github.com/FrnkMrz/strichlauf) etwas Neues gemergt ist.'
  echo
  echo '## Neu'
  echo
  gh api "repos/FrnkMrz/strichlauf/compare/$alt...$STAND" --jq '.commits[].commit.message | select(startswith("Merge pull request #")) | split("\n") | "- \(.[2:] | join(" ") | gsub("[@`<>\\[\\]]"; "")) (FrnkMrz/strichlauf\(.[0] | capture("(?<n>#[0-9]+)").n))"'
  echo
  echo "Alle Änderungen: https://github.com/FrnkMrz/strichlauf/compare/$alt...${STAND:0:7}"
  echo
  echo '## Größe'
  echo
  echo "\`strichlauf.js\` gepackt: $(git show origin/main:prototype/vendor/strichlauf/strichlauf.js | gzip -9 | wc -c | awk '{print int($1/1024+.5)}') KB vorher, $(gzip -9 < prototype/vendor/strichlauf/strichlauf.js | wc -c | awk '{print int($1/1024+.5)}') KB jetzt."
  echo
  echo '## Prüfung'
  echo
  echo 'In Strichlauf sind alle Prüfungen für diesen Stand grün. Die Prüfungen von MissingMile laufen für diesen Zweig, zum Mergen muss `build` grün sein.'
  echo
  echo "<!-- $marke -->"
} > "$text"
if [ -n "$offen" ]; then
  gh pr edit "$offen" --body-file "$text"
  sage "Pull Request $offen erweitert."
else
  sage "Neu: $(gh pr create --base main --head "$ZWEIG" --title "$titel" --body-file "$text")"
fi
# Was ein Ablauf selbst hochlädt, startet keine Prüfungen. Deshalb werden sie hier angestoßen.
gh workflow run checks.yml --ref "$ZWEIG"
