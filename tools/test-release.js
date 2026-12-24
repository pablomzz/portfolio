// node tools/test-release.js
// Tests for the dry run of release.sh. Each test copies the tracked files to a temp dir, makes it a git
// repo with one commit (neutral git config), links node_modules, and runs
// `bash release.sh --dry-run 999 261025 x` there. A clean copy must exit 0 and print "dry run ok". A copy
// with a planted data error (an atl week's core read set to a Library id that does not exist, which
// tests/unit/data-check.js catches) must exit non-zero and must not print "dry run ok". The real apps/kit/src/ is
// never touched. Prints PASS or FAIL per test, then "release tests: N/M ok", and exits 1 on any failure.
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root, git } = require("./lib");

const env = {
  ...process.env,
  HOOK_LOG: "off",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
};
const tracked = git(["ls-files", "-z"]).split("\0").filter(Boolean);
const temps = [];

// A temp git repo holding the tracked files, with one commit. `change(dir)` edits it before the commit.
function copy(change) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "release-test-"));
  temps.push(dir);
  for (const f of tracked) {
    const src = path.join(root, f);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(src, path.join(dir, f));
  }
  if (change) change(dir);
  const g = (...args) => execFileSync("git", args, { cwd: dir, env, stdio: "ignore" });
  g("init", "-q");
  g("add", "-A");
  g("commit", "-qm", "chore: copy");
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  return dir;
}

// Sets one value in a pack, by JSON path.
function jsonSet(dir, file, keys, value) {
  const p = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(p, "utf8"));
  let node = data;
  keys.slice(0, -1).forEach((k) => { node = node[k]; });
  node[keys[keys.length - 1]] = value;
  fs.writeFileSync(p, JSON.stringify(data, null, 1));
}

function dryRun(dir) {
  const res = spawnSync("bash", ["release.sh", "--dry-run", "999", "261025", "x"], { cwd: dir, env, encoding: "utf8", timeout: 300000 });
  return { status: res.status, out: (res.stdout || "") + (res.stderr || "") };
}

const tests = [
  ["dry run: a clean copy passes", () => {
    const r = dryRun(copy());
    if (r.status !== 0 || !/^dry run ok/m.test(r.out)) console.log(r.out.split("\n").slice(-8).join("\n"));
    return r.status === 0 && /\(5 packs checked\)/.test(r.out) && /Reinvention Kit 261025\.999/.test(r.out) && /^dry run ok/m.test(r.out);
  }],
  ["dry run: a failed data check stops it", () => {
    const r = dryRun(copy((dir) => jsonSet(dir, "apps/kit/src/packs/atl.json", ["weeks", 0, "cr"], "ATL-NO-SUCH-ID")));
    if (r.status === 0 || /dry run ok/.test(r.out)) console.log(r.out.split("\n").slice(-8).map((l) => "  " + l).join("\n"));
    return r.status !== 0 && !/dry run ok/.test(r.out);
  }],
];

const start = Date.now();
let ok = 0;
for (const [name, test] of tests) {
  let pass = false;
  try {
    pass = test();
  } catch (err) {
    console.log(`  ${name}: ${err.message}`);
  }
  console.log(`${pass ? "PASS" : "FAIL"} ${name}`);
  if (pass) ok += 1;
}
temps.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true }));
console.log(`release tests: ${ok}/${tests.length} ok (${Math.round((Date.now() - start) / 1000)}s)`);
process.exitCode = ok === tests.length ? 0 : 1;
