#!/bin/bash
# Fast checks for tcc-site. Exit 0 = pass, 1 = fail. Runs from any folder.
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")/.." || exit 1
fail=0

command -v node >/dev/null || { echo "node not found (brew install node)"; exit 1; }

for f in src/js/*.js dist/tcc.js; do
  node --check "$f" 2>/dev/null || { echo "JS syntax error in $f"; node --check "$f"; fail=1; }
done

# CSS: braces must balance in every file.
for f in src/css/*.css; do
  node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8").replace(/\/\*[\s\S]*?\*\//g,"");let d=0;for(const c of s){if(c=="{")d++;if(c=="}")d--;if(d<0)break}process.exit(d===0?0:1)' "$f" \
    || { echo "Unbalanced { } in $f"; fail=1; }
done

# Webflow registered scripts: valid JS and within Webflow's 2,000-character limit.
for f in webflow/registered-scripts/*.js; do
  [ -e "$f" ] || continue
  node --check "$f" 2>/dev/null || { echo "JS syntax error in $f"; node --check "$f"; fail=1; }
  n=$(wc -c < "$f" | tr -d ' '); [ "$n" -le 2000 ] || { echo "$f is $n characters; Webflow allows 2000"; fail=1; }
done
python3 -c "import json;json.load(open('webflow/registered-scripts.json'))" 2>/dev/null || { echo "webflow/registered-scripts.json is not valid JSON"; fail=1; }

# dist/ must be the build of the current src/ (banner line ignored).
tmp=$(mktemp -d)
cp -R src build.py "$tmp"/ && mkdir "$tmp/dist"
python3 "$tmp/build.py" check >/dev/null
for k in js css; do
  if ! diff -q <(tail -n +2 "$tmp/dist/tcc.$k") <(tail -n +2 "dist/tcc.$k") >/dev/null; then
    echo "dist/tcc.$k is out of date: run python3 build.py X.Y.Z"; fail=1
  fi
done
rm -rf "$tmp"

[ $fail -eq 0 ] && echo "All checks passed"
exit $fail
