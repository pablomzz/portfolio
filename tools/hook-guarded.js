// const { isSuite, isGuardrail, samples, save, load, snapshot, differences } = require("./hook-guarded");
// The guarded files, for tools/hook-gate.js (before a call) and tools/hook-after.js (after it).
//   isSuite(rel), isGuardrail(rel)   from a path that starts at the root of the repository;
//   samples        one file of each kind, to see if a folder or a pattern reaches them;
//   snapshot()     { head, files: { path: hash } } (and an x when the file can run) of the guarded files as they are now, without the ones git ignores;
//   save(id)       writes a snapshot for one tool call, and load(id) reads it and removes it;
//   differences(before, after)   the files that a command added, changed or removed.
// The snapshots are in .claude/logs/, which git ignores. HOOK_STATE=<folder> puts them elsewhere, for the tests.
// HOOK_ROOT=<folder> looks at another repository, also for the tests.
// With HOOK_LOG=off and no HOOK_STATE nothing is saved.
const { execFileSync } = require("child_process");
const { createHash } = require("crypto");
const fs = require("fs");
const path = require("path");

const root = process.env.HOOK_ROOT || path.join(__dirname, "..");
const isSuite = (rel) => /^tests(\/|$)/.test(rel);
const isGuardrail = (rel) => /^(\.claude\/settings(\.local)?\.json|tools\/hook-[\w*-]+(\.js)?|tools\/check-(hook-gate|settings|secrets|config|evals|push|private)\.js|ops\/(risk|impact)\.json|evals\/cases(\/.*)?|\.githooks(\/.*)?)$/.test(rel);
const samples = ["tests/x.js", "tests/unit/x.js", ".claude/settings.json", "tools/hook-gate.js", "tools/check-secrets.js", "ops/risk.json", "evals/cases/x.json", ".githooks/pre-push"];

const git = (...args) => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }); } catch { return ""; } };

function snapshot() {
  const names = git("ls-files", "-z", "-co", "--exclude-standard", "--", "tests", ".claude", "tools", "ops", "evals/cases", ".githooks").split("\0").concat(".claude/settings.local.json");
  const files = {};
  for (const f of new Set(names.filter((n) => isSuite(n) || isGuardrail(n)))) {
    try { files[f] = createHash("sha1").update(fs.readFileSync(path.join(root, f))).digest("hex") + (fs.statSync(path.join(root, f)).mode & 0o111 ? "x" : ""); } catch { /* it is not there */ }
  }
  return { head: git("rev-parse", "HEAD").trim(), files };
}

function differences(before, after) {
  if (before.head !== after.head && /^(checkout|merge|pull|rebase|cherry-pick|reset)\b/.test(git("reflog", "-1", "--format=%gs"))) return [];
  return [...new Set([...Object.keys(before.files), ...Object.keys(after.files)])].filter((f) => before.files[f] !== after.files[f]).sort();
}

function placeOf(id) {
  const dir = process.env.HOOK_STATE || (process.env.HOOK_LOG === "off" ? "" : path.join(root, ".claude", "logs"));
  return dir && path.join(dir, `guarded-${String(id || "last").replace(/[^\w-]/g, "").slice(0, 80)}.json`);
}
function save(id) {
  const file = placeOf(id);
  if (!file) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(snapshot()));
}
function load(id) {
  const file = placeOf(id);
  try {
    const saved = JSON.parse(fs.readFileSync(file, "utf8"));
    fs.rmSync(file);
    return saved;
  } catch { return null; }
}

module.exports = { isSuite, isGuardrail, samples, snapshot, differences, save, load };
