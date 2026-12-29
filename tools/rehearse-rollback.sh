#!/usr/bin/env bash
# tools/rehearse-rollback.sh <commit> <tag>
# Rebuilds an earlier release from its commit in a throwaway worktree and checks that the page's
# generator tag is <tag>. It publishes nothing and changes nothing in the repo. Run it at each
# release for the previous release commit, so the rollback source is known to build.
set -euo pipefail

commit=${1:?usage: tools/rehearse-rollback.sh <commit> <tag>}
tag=${2:?usage: tools/rehearse-rollback.sh <commit> <tag>}
root=$(cd "$(dirname "$0")/.." && pwd)
dir=$(mktemp -d)
trap 'git -C "$root" worktree remove --force "$dir" >/dev/null 2>&1 || true; rm -rf "$dir"' EXIT

git -C "$root" worktree add --detach "$dir" "$commit" >/dev/null
cd "$dir"
node build.js rehearse.html | tee build.log
grep -q "(5 packs checked)" build.log
grep -qE "name=\"generator\" content=\"(AI Coach|Reinvention) Kit $tag\"" rehearse.html
echo "rehearsal ok: $commit builds generator tag $tag"
