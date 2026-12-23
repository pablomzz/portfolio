#!/bin/bash
# v60: wait for a background test run in one call (up to 9.5 minutes), then print only the summary.
# Usage: tests/wait.sh run.out   (call again if it prints STILL RUNNING)
f="$(dirname "$0")/$1"; end=$((SECONDS+570))
while [ $SECONDS -lt $end ]; do grep -q "^DONE" "$f" 2>/dev/null && break; sleep 15; done
grep -q "^DONE" "$f" && { grep -E "FAILED|^DONE" "$f"; grep -c " fail=0" "$f" | sed 's/^/suites passed: /'; } || { echo "STILL RUNNING: $(wc -l < "$f") suites done"; }
