#!/bin/bash
# Packs the kit source (src, build and test tools, suites) into one text file that a new chat can restore.
#   tools/pack-source.sh <out-file>      e.g. tools/pack-source.sh /tmp/x/kit-source-bundle.txt
# Excludes guard snapshots, baselines, run logs, built pages and node_modules (practice 35).
set -e; cd "$(dirname "$0")/.."
OUT="$1"; [ -n "$OUT" ] || { echo "usage: tools/pack-source.sh <out-file>"; exit 2; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
VER=$(grep -o 'KIT_VERSION=[0-9]*' apps/kit/src/data/00-meta.js | cut -d= -f2)
{ find apps/kit/src tools tests $( [ -d gen ] && echo gen ) -type f \( -name '*.js' -o -name '*.sh' -o -name '*.py' -o -name '*.json' -o -name '*.css' -o -name '*.html' -o -name '*.md' \) ! -path 'tests/preview*' ! -path 'tests/reinvention-kit*' ! -path 'tests/out*' \
    ! -path 'tests/guard/base-png/*' ! -path 'tests/guard/out*' ! -path 'tests/guard/baseline*' ! -path 'tests/run*.out' ! -path '*/node_modules/*' ! -path 'tests/fixtures/*.html.bak*' ! -path 'tests/live*.html' ! -path 'gen/retired/*'
  for f in README.md docs/building.md apps/kit/README.md CONTRIBUTING.md CLAUDE.md .github/workflows/ci.yml .github/workflows/full-tests.yml build.js bump.js package.json package-lock.json release.sh eslint.config.js .editorconfig .gitignore .nvmrc; do [ -e "$f" ] && echo "$f"; done; } | sort -u > "$TMP/list"
tar -czf "$TMP/src.tgz" -T "$TMP/list"
SHA=$(sha256sum "$TMP/src.tgz" | cut -c1-64)
{ echo "KIT-SOURCE-BUNDLE v$VER sha256=$SHA"; echo "# Restore: python3 tools/restore-source.py <this file> <empty folder>  (see claude/BUILDING.md)"; base64 -w 76 "$TMP/src.tgz"; } > "$OUT"
echo "packed v$VER: $(wc -l < "$TMP/list") files, $(wc -c < "$OUT") bytes, sha256 $SHA"
