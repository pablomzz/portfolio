#!/bin/bash
# v107: one command for "Making a version" steps 2 to 4.
#   ./release.sh <n> <yymmdd> "<Version history line>"   start a release: history line, bump, build, fast checks, all suites (detached)
#   ./release.sh --dry-run <n> <yymmdd> "<line>"         the same first steps in a throwaway git worktree of HEAD: history line,
#                                                         bump, build and the two fast checks. It prints the generator tag and
#                                                         removes the worktree. It changes nothing here and starts no suites.
#                                                         Uncommitted changes are not in HEAD, so commit them first.
#   ./release.sh --wait <n>                              wait for that run (call again if it says STILL RUNNING)
#   ./release.sh --after <n>                             after publishing: re-record the guard baseline on the published build
# Publishing itself stays a Claude step: back up the live page, then Artifact publish with url + file_path out<n>.html.
# pipefail (2026-10-25): a fast check piped to tail now stops the script, before the page is copied or the suites start.
set -euo pipefail; cd "$(dirname "$0")"
if [ "${1:-}" = "--wait" ]; then exec tests/wait.sh "run${2:-}.out"; fi
if [ "${1:-}" = "--after" ]; then cd tests && node guard/snap.js "../out${2:-}.html" base && echo "Baseline recorded here. It is not kept in the project (claude/BUILDING.md)."; exit; fi
DRY=""; if [ "${1:-}" = "--dry-run" ]; then DRY=1; shift; fi
N="${1:-}"; D="${2:-}"; LINE="${3:-}"
[[ "$N" =~ ^[0-9]+$ && "$D" =~ ^[0-9]{6}$ ]] || { echo "usage: ./release.sh [--dry-run] <n> <yymmdd> \"<history line>\""; exit 2; }

# Steps 2 to 4 up to the fast checks, in the current folder: history line, bump, build, data check, scope map.
# Call it only as a statement of its own: on the left of && or || bash turns set -e off inside it.
prepare() {
  grep -q "{v:\"$N\"" apps/kit/src/data/87-releases.js && echo "history line for $N already there" || {
    [ -n "$LINE" ] || { echo "a code release needs its Version history line (practice 2)"; exit 2; }
    ISO="20${D:0:2}-${D:2:2}-${D:4:2}"
    node -e 'const fs=require("fs"),p="apps/kit/src/data/87-releases.js",[n,d,x]=process.argv.slice(1);let s=fs.readFileSync(p,"utf8");
      const k="const RELEASES = [\n";if(!s.includes(k))throw new Error("RELEASES anchor not found");
      fs.writeFileSync(p,s.replace(k,k+" {v:"+JSON.stringify(n)+",d:"+JSON.stringify(d)+",x:"+JSON.stringify(x)+"},\n"));' "$N" "$ISO" "$LINE"; }
  node bump.js "$N" "$D"
  node build.js "out$N.html" | tee build.log
  grep -q "(5 packs checked)" build.log || { echo "the build did not print (5 packs checked)"; exit 1; }
  rm -f build.log
  node tests/unit/data-check.js | tail -1
  node tools/scope-map.js | tail -1
}

if [ -n "$DRY" ]; then
  root=$(pwd); before=$(git status --porcelain)
  [ -z "$before" ] || echo "note: the working tree has uncommitted changes; the dry run builds HEAD without them"
  dir=$(mktemp -d)
  trap 'git -C "$root" worktree remove --force "$dir" >/dev/null 2>&1 || true; rm -rf "$dir"' EXIT
  git worktree add --detach "$dir" HEAD >/dev/null
  ln -s "$root/node_modules" "$dir/node_modules"
  # Each step is its own statement, so set -e stops the subshell on a failed one (2026-10-25). On the left of
  # && bash turns set -e off inside prepare, and a failed fast check still printed "dry run ok".
  ( cd "$dir"; prepare; grep -o 'name="generator" content="[^"]*"' "out$N.html" )
  [ "$(git status --porcelain)" = "$before" ] || { echo "dry run changed the working tree"; exit 1; }
  echo "dry run ok: nothing changed here, and no suites were started"
  exit 0
fi

prepare
cp "out$N.html" tests/reinvention-kit.html; cp "out$N.html" ../reinvention-kit.html
(cd tests && setsid nohup ./run.sh > "run$N.out" 2>&1 < /dev/null & ) > /dev/null 2>&1
echo "suites started: ./release.sh --wait $N   (about 20 minutes; one run at a time, and no other browser work meanwhile)"
