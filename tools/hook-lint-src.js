// Claude Code PostToolUse hook for Edit and Write, run by .claude/settings.json.
// Reads the tool call as JSON on stdin. After an edit of a file in apps/kit/src/, it lints apps/kit/src/ as the build
// joins it (node tools/lint-src.js --max-warnings 0). A failed lint exits 2 with the lint output on
// stderr, so Claude sees the finding and fixes it. An edit outside apps/kit/src/ passes without a lint.
// Input it cannot read (not a JSON object) has nothing to lint: it exits 0 quietly and is logged.
// LINT_ROOT=<dir> lints the copy of apps/kit/src/ and tools/ in that folder instead of the repo (the self-test
// uses it to plant a lint error without touching apps/kit/src/).
// Each lint result goes to the hook log (tools/hook-log.js); an edit outside apps/kit/src/ is not logged.
const { spawnSync } = require("child_process");
const path = require("path");
const { readCall, allow, unreadable } = require("./hook-io");
const { log } = require("./hook-log");

const hook = "hook-lint-src";
const lintRoot = process.env.LINT_ROOT || path.join(__dirname, "..");
const { ok, input, detail } = readCall();
if (!ok) {
  allow(hook, detail, unreadable + "; nothing to lint");
  process.exit(0);
}

const file = typeof input.file_path === "string" ? input.file_path : "";
if (!/(^|\/)apps\/kit\/src\//.test(file)) process.exit(0);

const r = spawnSync("node", [path.join(lintRoot, "tools", "lint-src.js"), "--max-warnings", "0"], { cwd: lintRoot, encoding: "utf8" });
if (r.status !== 0) {
  // The log keeps a short reason; stderr carries the whole lint output for Claude to fix.
  log(hook, "block", { ...detail, reason: "apps/kit/src/ lint failed" });
  console.error((r.stdout || "") + (r.stderr || ""));
  process.exit(2);
}
allow(hook, detail, "apps/kit/src/ lint passed");
