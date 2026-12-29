// node tools/test-tools.js
// Fixture tests for the builder checks that had none: check-plan-order, check-fix-order, check-plan-diff,
// check-loop, check-config and lib, and for what runs the suites of the kit. Each test builds a small temp repo or folder, runs the check there, and
// compares the exit code and output. The git checks run from a copy of the script and tools/lib.js
// inside the temp repo, because they read the repo that holds them. Prints PASS or FAIL per test, then
// "tool tests: N/M ok", and exits 1 on any failure. It lives in tools/, not tests/ (the owner gate).
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root } = require("./lib");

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
delete env.PLAN_BASE;
const temps = [];

function tempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tool-test-"));
  temps.push(dir);
  return dir;
}

function write(dir, file, text) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
}

// A temp git repo holding copies of the named tools, with one base commit tagged "base".
// `commits` is a list of [message, { file: text }], committed in order after the base.
function repo(tools, commits) {
  const dir = tempDir();
  fs.mkdirSync(path.join(dir, "tools"));
  for (const t of ["lib.js", ...tools]) fs.copyFileSync(path.join(root, "tools", t), path.join(dir, "tools", t));
  const g = (...args) => execFileSync("git", args, { cwd: dir, env, stdio: "ignore" });
  g("init", "-q");
  write(dir, "README.md", "fixture\n");
  g("add", "-A");
  g("commit", "-qm", "chore: base");
  g("tag", "base");
  for (const [message, files] of commits) {
    for (const [file, text] of Object.entries(files)) write(dir, file, text);
    g("add", "-A");
    g("commit", "-qm", message);
  }
  return dir;
}

// A temp repo like repo(), with a side branch merged in: after the base, the `side` commits go on a
// branch "side", the main branch merges it with --no-ff, then the `after` commits go on the main branch.
function mergedRepo(tools, side, after) {
  const dir = repo(tools, []);
  const g = (...args) => execFileSync("git", args, { cwd: dir, env, stdio: "ignore" });
  const commit = (list) => list.forEach(([message, files]) => {
    for (const [file, text] of Object.entries(files)) write(dir, file, text);
    g("add", "-A");
    g("commit", "-qm", message);
  });
  const main = execFileSync("git", ["symbolic-ref", "--short", "HEAD"], { cwd: dir, env, encoding: "utf8" }).trim();
  g("checkout", "-qb", "side");
  commit(side);
  g("checkout", "-q", main);
  g("merge", "-q", "--no-ff", "-m", "merge side", "side");
  commit(after);
  return dir;
}

function run(dir, script, extraEnv = {}, args = []) {
  const res = spawnSync("node", [path.join(dir, "tools", script), ...args], { cwd: dir, env: { ...env, ...extraEnv }, encoding: "utf8" });
  return { status: res.status, out: res.stdout || "" };
}

const plan = (body) => `# Plan: x\n\n## Files to change, in order\n1. \`apps/kit/src/a.js\`\n\n${body}## How we will know\n- Leading measure (read during the change): x\n- Lagging measure (read after the change lands): y\n`;
const risk = "## Risk and the test that covers it\n- Risk: x. Test: y.\n\n";
const base = { PLAN_BASE: "base" };
// The config runs read this as today (CONFIG_TODAY), so the age rule does not follow the real clock.
const today = "261221";

const tests = [
  ["tests/run.sh: it ends with 1 when a suite fails, and with 0 when none does", () => {
    const end = (code) => {
      const dir = tempDir();
      for (const f of ["tests/run.sh", "tools/setup-browser.sh"]) { fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(dir, f)); }
      write(dir, "tests/unit/data-check.js", `process.exit(${code});\n`);
      const r = spawnSync("bash", [path.join(dir, "tests", "run.sh")], { env: { ...env, ONLY: "data-check", NOGUARD: "1", PLAYWRIGHT_BROWSERS_PATH: dir }, encoding: "utf8" });
      return `${r.status} ${r.stdout.trim().split("\n").at(-1)}`;
    };
    return end(1) === "1 DONE bad=1" && end(0) === "0 DONE bad=0";
  }],
  ["each suite gives an exit code, and each part of one that opens a plan or a check of a fixed day also fixes its clock", () => {
    // Read on 26 December 2026: what these look at is the same in each week of the plan and after it.
    const read = ["changemgmt-verify.js", "commitverify.js", "nav-more-verify.js", "reports-card-flags-verify.js", "part-start-words-verify.js"];
    const suites = fs.readdirSync(path.join(root, "tests")).filter((f) => /\.js$/.test(f) && !["pages.js", "serve.js", "simlib.js", "stub.js"].includes(f));
    const wrong = suites.filter((f) => {
      const text = fs.readFileSync(path.join(root, "tests", f), "utf8");
      const starts = /(startDate|ck): ?"20\d\d-|ensurePage\([^)]*"20\d\d-/, clock = /clock\.(install|setFixedTime)|setFakeNow/;
      // Each makeSim starts new pages with the real clock, so each part needs its own.
      return !/process\.exit(Code|\()/.test(text) || (!read.includes(f) && text.split("makeSim(").some((part) => starts.test(part) && !clock.test(part)));
    });
    if (wrong.length) console.log(`  look at tests/${wrong.join(", tests/")}`);
    return suites.length > 40 && !wrong.length;
  }],
  ["data-check: it joins the data scripts as the page does, with the list of documents", () => {
    const dir = tempDir();
    for (const f of ["apps/kit/src", "tools", "tests/unit"]) fs.cpSync(path.join(root, f), path.join(dir, f), { recursive: true });
    write(dir, "docs/plan/a.md", "x\n");
    write(dir, "apps/kit/src/data/99-uses-the-list.js", 'const FIRST_PLAN = REPO_DOCS.plan[0];\nif (FIRST_PLAN !== "a") throw new Error("no plan");\n');
    return spawnSync("node", [path.join(dir, "tests", "unit", "data-check.js")], { env, encoding: "utf8" }).status === 0;
  }],
  ["check-plan-order: plan then src passes", () => {
    const r = run(repo(["check-plan-order.js"], [["docs(plan): a", { "docs/plan/a.md": plan(risk) }], ["feat: a", { "apps/kit/src/a.js": "a\n" }]]), "check-plan-order.js", base);
    return r.status === 0 && /^plan order: ok, 2 commit\(s\) ahead of base$/m.test(r.out);
  }],
  ["check-plan-order: src then plan fails", () => {
    const r = run(repo(["check-plan-order.js"], [["feat: a", { "apps/kit/src/a.js": "a\n" }], ["docs(plan): a", { "docs/plan/a.md": plan(risk) }]]), "check-plan-order.js", base);
    return r.status === 1 && /^PLAN commit [0-9a-f]{7} changes source before any plan commit/m.test(r.out);
  }],
  ["check-plan-order: a release commit that changes only release files passes (261026)", () => {
    const r = run(repo(["check-plan-order.js"], [["release: v9 (261026.9)", { "package.json": "{}\n", "apps/kit/src/data/00-meta.js": "x\n", "apps/kit/src/data/87-releases.js": "y\n", "apps/kit/src/shell.html": "z\n", "docs/project/version-log.md": "v\n" }]]), "check-plan-order.js", base);
    return r.status === 0 && /^plan order: ok, 1 commit\(s\) ahead of base$/m.test(r.out);
  }],
  ["check-plan-order: a release commit that also changes other source fails (261026)", () => {
    const r = run(repo(["check-plan-order.js"], [["release: v9 (261026.9)", { "apps/kit/src/data/00-meta.js": "x\n", "apps/kit/src/app/05-today.js": "a\n" }]]), "check-plan-order.js", base);
    return r.status === 1 && /^PLAN commit [0-9a-f]{7} changes source before any plan commit/m.test(r.out);
  }],
  ["check-plan-order: missing base skips", () => {
    const r = run(repo(["check-plan-order.js"], [["feat: a", { "apps/kit/src/a.js": "a\n" }]]), "check-plan-order.js", { PLAN_BASE: "nonexistent" });
    return r.status === 0 && /^plan order: skipped, base nonexistent is not present/m.test(r.out);
  }],
  ["check-plan-order: a merged side branch with src and no plan fails", () => {
    const dir = mergedRepo(["check-plan-order.js"], [["feat: a", { "apps/kit/src/a.js": "a\n" }]], [["docs(plan): a", { "docs/plan/a.md": plan(risk) }]]);
    const r = run(dir, "check-plan-order.js", base);
    return r.status === 1 && /^PLAN commit [0-9a-f]{7} changes source before any plan commit under docs\/plan\/$/m.test(r.out);
  }],
  ["check-fix-order: a merged fix to src with no test warns", () => {
    const dir = mergedRepo(["check-fix-order.js"], [["fix(app): a", { "apps/kit/src/a.js": "a\n" }]], [["test: a", { "tests/a.js": "a\n" }]]);
    const r = run(dir, "check-fix-order.js", base);
    return r.status === 0 && /^WARN [0-9a-f]{7} fix to apps\/kit\/src\/ with no earlier test commit$/m.test(r.out) && /^fix order check: 1 warning\(s\), not a failure$/m.test(r.out);
  }],
  ["check-fix-order: a merged test then fix does not warn", () => {
    const dir = mergedRepo(["check-fix-order.js"], [["test: a", { "tests/a.js": "a\n" }], ["fix: a", { "apps/kit/src/a.js": "a\n" }]], []);
    const r = run(dir, "check-fix-order.js", base);
    return r.status === 0 && !/^WARN/m.test(r.out) && /^fix order check: no warnings$/m.test(r.out);
  }],
  ["check-fix-order: fix then test warns", () => {
    const r = run(repo(["check-fix-order.js"], [["fix(app): a", { "apps/kit/src/a.js": "a\n" }], ["test: a", { "tests/a.js": "a\n" }]]), "check-fix-order.js", base);
    return r.status === 0 && /^WARN [0-9a-f]{7} fix to apps\/kit\/src\/ with no earlier test commit$/m.test(r.out) && /^fix order check: 1 warning\(s\), not a failure$/m.test(r.out);
  }],
  ["check-fix-order: test then fix does not warn", () => {
    const r = run(repo(["check-fix-order.js"], [["test: a", { "tests/a.js": "a\n" }], ["fix: a", { "apps/kit/src/a.js": "a\n" }]]), "check-fix-order.js", base);
    return r.status === 0 && !/^WARN/m.test(r.out) && /^fix order check: no warnings$/m.test(r.out);
  }],
  ["check-fix-order: a case of the kit then fix does not warn", () => {
    const r = run(repo(["check-fix-order.js"], [["test: a", { "apps/kit/cases.json": "{}\n" }], ["fix: a", { "apps/kit/src/a.js": "a\n" }]]), "check-fix-order.js", base);
    return r.status === 0 && /^fix order check: no warnings$/m.test(r.out);
  }],
  ["check-fix-order: a feat commit does not warn", () => {
    const r = run(repo(["check-fix-order.js"], [["feat: a", { "apps/kit/src/a.js": "a\n" }]]), "check-fix-order.js", base);
    return r.status === 0 && /^fix order check: no warnings$/m.test(r.out);
  }],
  ["check-plan-diff: unlisted file warns", () => {
    const r = run(repo(["check-plan-diff.js"], [["docs(plan): a", { "docs/plan/a.md": plan(risk) }], ["feat: a", { "apps/kit/src/a.js": "a\n", "apps/kit/src/b.js": "b\n" }]]), "check-plan-diff.js", base);
    return r.status === 0 && /^WARN apps\/kit\/src\/b\.js: changed, but no plan file lists it$/m.test(r.out) && !/apps\/kit\/src\/a\.js/.test(r.out)
      && /^plan diff check: 1 warning\(s\), not a failure$/m.test(r.out);
  }],
  ["check-plan-diff: missing Risk section warns", () => {
    const r = run(repo(["check-plan-diff.js"], [["docs(plan): a", { "docs/plan/a.md": plan("") }], ["feat: a", { "apps/kit/src/a.js": "a\n" }]]), "check-plan-diff.js", base);
    return r.status === 0 && /^WARN docs\/plan\/a\.md: no "Risk and the test" section$/m.test(r.out) && /^plan diff check: 1 warning\(s\)/m.test(r.out);
  }],
  ["check-plan-diff: a listed glob covers its files, not a deeper folder", () => {
    const globPlan = plan(risk).replace("`apps/kit/src/a.js`", "`apps/kit/src/*.js`");
    const r = run(repo(["check-plan-diff.js"], [["docs(plan): a", { "docs/plan/a.md": globPlan }], ["feat: a", { "apps/kit/src/a.js": "a\n", "apps/kit/src/b.js": "b\n", "apps/kit/src/x/c.js": "c\n" }]]), "check-plan-diff.js", base);
    return r.status === 0 && /^WARN apps\/kit\/src\/x\/c\.js: changed, but no plan file lists it$/m.test(r.out) && !/apps\/kit\/src\/[ab]\.js/.test(r.out)
      && /^plan diff check: 1 warning\(s\), not a failure$/m.test(r.out);
  }],
  ["check-plan-diff: a listed folder covers what is in it, and one at the top covers nothing", () => {
    const files = { "apps/kit/src/x/c.js": "c\n", "apps/other/d.js": "d\n" };
    const warned = (listed) => (run(repo(["check-plan-diff.js"], [["docs(plan): a", { "docs/plan/a.md": plan(risk).replace("`apps/kit/src/a.js`", listed) }], ["feat: a", files]]), "check-plan-diff.js", base).out.match(/^WARN apps\S+/gm) || []).length;
    return warned("`apps/kit/`") === 1 && warned("`apps/`") === 2 && warned("`apps/**`") === 2 && warned("`apps/*/**`") === 0;
  }],
  ["check-plan-diff: a complete plan has no warnings", () => {
    const r = run(repo(["check-plan-diff.js"], [["docs(plan): a", { "docs/plan/a.md": plan(risk) }], ["feat: a", { "apps/kit/src/a.js": "a\n" }]]), "check-plan-diff.js", base);
    return r.status === 0 && /^plan diff check: no warnings$/m.test(r.out);
  }],
  ["check-loop: an entry naming a real file passes", () => {
    const dir = tempDir();
    write(dir, "tools/x.js", "");
    write(dir, "docs/project/loop-learnings.md", "# Loop\n\n## 261025 x\n- **Rule or check changed:** `tools/x.js`\n");
    const r = run(root, "check-loop.js", { LOOP_ROOT: dir });
    return r.status === 0 && /^loop check: ok$/m.test(r.out);
  }],
  ["check-loop: an entry naming a missing file fails", () => {
    const dir = tempDir();
    write(dir, "docs/project/loop-learnings.md", "# Loop\n\n## 261025 x\n- **Rule or check changed:** `tools/missing.js`\n\n## 261026 y\n- **What was learned:** z\n");
    const r = run(root, "check-loop.js", { LOOP_ROOT: dir });
    return r.status === 1 && /^LOOP ## 261025 x: named path does not exist: tools\/missing\.js$/m.test(r.out)
      && /^LOOP ## 261026 y: no "Rule or check changed" line$/m.test(r.out) && /^loop check: 2 problem\(s\)$/m.test(r.out);
  }],
  ["check-config: a sound configuration passes", () => {
    const r = run(root, "check-config.js", { CONFIG_ROOT: configCopy(), CONFIG_TODAY: today });
    return r.status === 0 && /^config check: ok$/m.test(r.out);
  }],
  ["check-config: a last reading in the future fails", () => {
    const r = run(root, "check-config.js", { CONFIG_ROOT: tunedCopy("261106"), CONFIG_TODAY: "261105" });
    return r.status === 1 && /^CONFIG REVIEW\.md: Last tuned is in the future$/m.test(r.out) && /^config check: 1 problem\(s\)$/m.test(r.out);
  }],
  ["check-config: a last reading of years ago does not turn the check red", () => {
    const r = run(root, "check-config.js", { CONFIG_ROOT: tunedCopy("261001"), CONFIG_TODAY: "291105" });
    return r.status === 0 && /^config check: ok$/m.test(r.out);
  }],
  ["check-config: a broken configuration fails", () => {
    const dir = configCopy();
    write(dir, ".claude/settings.json", "{ not json");
    write(dir, ".claude/agents/bad.md", "no frontmatter\n");
    const r = run(root, "check-config.js", { CONFIG_ROOT: dir, CONFIG_TODAY: today });
    return r.status === 1 && /^CONFIG \.claude\/settings\.json does not parse/m.test(r.out)
      && /^CONFIG \.claude\/agents\/bad\.md has no frontmatter$/m.test(r.out) && /^config check: 2 problem\(s\)$/m.test(r.out);
  }],
  ["check-config: CLAUDE.md without its Verifying section fails", () => {
    const dir = configCopy();
    const file = path.join(dir, "CLAUDE.md");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/^## Verifying your work\n[\s\S]*?(?=^## )/m, ""));
    const r = run(root, "check-config.js", { CONFIG_ROOT: dir, CONFIG_TODAY: today });
    return r.status === 1 && /^CONFIG CLAUDE\.md has no "## Verifying your work" section$/m.test(r.out) && /^config check: 1 problem\(s\)$/m.test(r.out);
  }],
  ["check-config: CLAUDE.md without its sections, and over 60 lines, fails", () => {
    const dir = configCopy();
    write(dir, "CLAUDE.md", "# x\n\n## Verifying your work\n- `npm run lint`, `npm run check`, `(5 packs checked)`\n" + "- y\n".repeat(57));
    const r = run(root, "check-config.js", { CONFIG_ROOT: dir, CONFIG_TODAY: today });
    return r.status === 1 && /^CONFIG CLAUDE\.md has no "## Commands" section$/m.test(r.out) && /^CONFIG CLAUDE\.md has no "## Mistakes Claude made twice" section$/m.test(r.out)
      && /^CONFIG CLAUDE\.md has 61 lines; keep it to one page \(at most 60\)$/m.test(r.out) && /^config check: 5 problem\(s\)$/m.test(r.out);
  }],
  ["check-config: REVIEW.md without Passes or the tally fails", () => {
    const dir = configCopy();
    const file = path.join(dir, "REVIEW.md");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/^## Passes$/m, "## Review passes").split("Findings: important=").join("Tally:"));
    const r = run(root, "check-config.js", { CONFIG_ROOT: dir, CONFIG_TODAY: today });
    return r.status === 1 && /^CONFIG REVIEW\.md has no "## Passes" section$/m.test(r.out) && /^CONFIG REVIEW\.md has no tally rule/m.test(r.out) && /^config check: 2 problem\(s\)$/m.test(r.out);
  }],
  ["measures: a plan counts as merged in a merge commit and in a squash commit, and a plan older than the history counts as neither", () => {
    const dir = tempDir(), g = (...args) => execFileSync("git", args, { cwd: dir, env, stdio: "ignore" });
    const save = (message, files) => { for (const [file, text] of Object.entries(files)) write(dir, file, text); g("add", "-A"); g("commit", "-qm", message); };
    fs.mkdirSync(path.join(dir, "tools"));
    for (const t of ["lib.js", "measures.js", "check-intent.js", "check-spec.js"]) fs.copyFileSync(path.join(root, "tools", t), path.join(dir, "tools", t));
    g("init", "-q", "-b", "main");
    save("chore: the history starts here", { "docs/plan/old.md": plan(risk), "docs/intent/i.md": "# I\n", "docs/spec/README.md": "x\n", "docs/project/version-log.md": "x\n", "docs/project/loop-learnings.md": "x\n", "CLAUDE.md": "x\n" });
    g("checkout", "-qb", "side");
    save("docs(plan): by a merge", { "docs/plan/merged.md": plan(risk) });
    g("checkout", "-q", "main");
    g("merge", "-q", "--no-ff", "-m", "Merge pull request #7 from me/side", "side");
    save("feat: by a squash (#8)", { "docs/plan/squashed.md": plan(risk) });
    save("docs(plan): with no pull request, but see (#8) for the reason", { "docs/plan/direct.md": plan(risk) });
    const stages = JSON.parse(run(dir, "measures.js", {}, ["--json"]).out).stages, of = (n) => stages.find((x) => x.stage === n);
    const by = Object.fromEntries(of("Build").rows.map((r) => [path.basename(r.file, ".md"), r["merged PR"]]));
    return by.merged === "#7" && by.squashed === "#8" && by.direct === "not merged by a PR" && by.old === "older than this history" && of("Deploy").values["merged PRs"] === 2;
  }],
  ["a self-test inside a git hook leaves the repository of the hook alone", () => {
    const real = repo([], []), head = () => execFileSync("git", ["log", "--all", "--format=%H"], { cwd: real, env, encoding: "utf8" });
    const before = head();
    // The names of this file's own commits would win over the ones that the self-test chooses.
    const names = Object.fromEntries(["GIT_AUTHOR_NAME", "GIT_AUTHOR_EMAIL", "GIT_COMMITTER_NAME", "GIT_COMMITTER_EMAIL"].map((k) => [k, undefined]));
    const r = run(root, "check-push.js", { ...names, GIT_DIR: path.join(real, ".git"), GIT_INDEX_FILE: path.join(real, ".git", "index") }, ["--self-test"]);
    return r.status === 0 && head() === before;
  }],
];

// A temp copy of the files that tools/check-config.js reads.
function configCopy() {
  const dir = tempDir();
  for (const item of ["CLAUDE.md", "REVIEW.md", ".claude/settings.json", ".claude/agents", ".claude/skills", "tools"]) {
    const src = path.join(root, item);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(dir, item), { recursive: true });
  }
  return dir;
}

// A config copy whose REVIEW.md says "Last tuned: <yymmdd>".
function tunedCopy(yymmdd) {
  const dir = configCopy();
  const file = path.join(dir, "REVIEW.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/^Last tuned: .*$/m, `Last tuned: ${yymmdd}`));
  return dir;
}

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
console.log(`tool tests: ${ok}/${tests.length} ok`);
process.exitCode = ok === tests.length ? 0 : 1;
