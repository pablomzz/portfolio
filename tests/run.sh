#!/bin/bash
# tests/run.sh: runs every suite one after another from tests/ (the suites read reinvention-kit.html here).
# Writes one line per suite: "  name fail=0" when it passes, "FAILED name exit N" when not, then "DONE bad=N".
# It ends with 1 when a suite failed.
# A suite that ends with a script error (exit 2) is run once more, and its line says so.
# Rebuilt in v150: the source bundle had lost this file (tools/pack-source.sh excluded tests/run*).
cd "$(dirname "$0")"
# Cloud containers: point Playwright at the preinstalled Chromium (tools/setup-browser.sh prints nothing elsewhere).
# 261025: a container can set PLAYWRIGHT_BROWSERS_PATH to a folder without the pinned build, so check for it too.
if [ -z "$PLAYWRIGHT_BROWSERS_PATH" ] || [ ! -e "$PLAYWRIGHT_BROWSERS_PATH/chromium_headless_shell-1194" ]; then PW_BROWSERS="$(../tools/setup-browser.sh)"; [ -z "$PW_BROWSERS" ] || export PLAYWRIGHT_BROWSERS_PATH="$PW_BROWSERS"; fi
bad=0
SEEN=""
# v186 (quick runs): ONLY="name1 name2" runs just those suites; NOGUARD=1 skips the guard. Timing is kept in timing.txt.
run() {
  local name="$1"; shift
  if [ -n "$ONLY" ] && [[ " $ONLY " != *" $name "* ]]; then return; fi
  # v186: the file glob and the explicit list both named some suites, so they ran twice (about 7 minutes a full run).
  if [[ " $SEEN " == *" $name "* ]]; then return; fi
  SEEN="$SEEN $name"
  if [ "$name" = guard ] && [ "$NOGUARD" = 1 ]; then echo "  guard skipped (NOGUARD=1)"; return; fi
  local code=0 t0=$(date +%s)
  timeout 900 "$@" > "logs-$name.txt" 2>&1; code=$?
  # A page that gave no answer is a stall: a rerun would take as long again, so it is not rerun.
  if [ $code -eq 2 ] && ! grep -q "gave no answer" "logs-$name.txt"; then
    echo "  $name: script error, rerun once"
    timeout 900 "$@" > "logs-$name.txt" 2>&1; code=$?
  fi
  local secs=$(( $(date +%s) - t0 ))
  echo "$name $secs $code" >> timing.txt
  if [ $code -eq 0 ]; then echo "  $name fail=0 (${secs}s)"; else echo "FAILED $name exit $code (${secs}s)"; bad=$((bad+1)); fi
}
run data-check node unit/data-check.js
run scope-map bash -c 'cd .. && node tools/scope-map.js'
# Every *-verify.js suite, then the other suites, then the guard. (The cohort suites were deleted in the
# 2026-10-23 cleanup; Git history has them.)
for f in *-verify.js plr-smoke.js escape-audit.js verify_topics2.js commitverify.js; do
  run "${f%.js}" node "$f"
done
run guard node guard/snap.js reinvention-kit.html check
echo "DONE bad=$bad"
# 261226: a failed suite is a failed run, so npm test and a script see it without reading the last line.
[ "$bad" -eq 0 ]
