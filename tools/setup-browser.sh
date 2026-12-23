#!/bin/bash
# tools/setup-browser.sh: prints the Playwright browsers folder to use, or nothing.
# The pinned Playwright (1.56.1) looks for Chromium build 1194. A cloud container has build 1243 in
# /opt/pw-browsers. This makes a folder outside the repo with the old name pointing at 1243, once, so
# the suites run with no manual step. Where /opt/pw-browsers is absent, it prints nothing and does nothing.
# Used by tests/run.sh: PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-$(tools/setup-browser.sh)}".
SRC=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
DIR="${KIT_PW_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/reinvention-kit/pw}"
[ -x "$SRC" ] || exit 0
OLD="$DIR/chromium_headless_shell-1194"
if [ ! -e "$OLD/INSTALLATION_COMPLETE" ] || [ ! -e "$OLD/chrome-linux/headless_shell" ]; then
  mkdir -p "$OLD/chrome-linux" && ln -sf "$SRC" "$OLD/chrome-linux/headless_shell" && touch "$OLD/INSTALLATION_COMPLETE" || exit 0
fi
echo "$DIR"
