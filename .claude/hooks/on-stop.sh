#!/bin/bash
# Stop hook: before Claude finishes, run scripts/check.sh.
# Exit 2 sends the failure back to Claude so it keeps working; after 3 failed tries it lets Claude stop
# (and says so) so a check that can't pass doesn't loop forever.
cd "$CLAUDE_PROJECT_DIR" || exit 0
tries_file="$(git rev-parse --git-dir 2>/dev/null)/claude-stop-tries"

# Only check when something changed: uncommitted edits, or commits not yet on origin/main.
if [ -z "$(git status --porcelain 2>/dev/null)" ] && [ -z "$(git log origin/main..HEAD --oneline 2>/dev/null)" ]; then
  rm -f "$tries_file"; exit 0
fi

if out=$(bash scripts/check.sh 2>&1); then
  rm -f "$tries_file"; exit 0
fi

n=$(( $(cat "$tries_file" 2>/dev/null || echo 0) + 1 ))
echo $n > "$tries_file"
if [ $n -ge 3 ]; then
  rm -f "$tries_file"
  echo "Checks still failing after 3 tries. Tell Melik plainly what fails:" >&2
  echo "$out" >&2
  exit 0
fi
echo "Checks failed (try $n of 3). Fix this before finishing:" >&2
echo "$out" >&2
exit 2
