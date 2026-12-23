// node tools/check-evals.js [--only <id>]
// node tools/check-evals.js --apply-setup <id> <dir>   (applies one case's setup to <dir> in place)
// Runs the guardrail evals in evals/cases/*.json (see evals/README.md). These are deterministic
// checks that the guardrails an agent depends on still hold. They do not run a model.
// For each case it copies the tracked repo files to a temp dir (with a node_modules symlink), applies
// the case's setup to that copy, runs the case's command there, and compares the exit code and stdout
// with `expect`. A case with no setup runs in one shared, unchanged copy. It prints PASS or FAIL per
// case, then the pass rate, and exits 1 when the rate is below the threshold (100%).
// The token {{PLANTED_KEY}} in a setup text or a command becomes a fake key, built here by
// concatenation, so the case files scan clean (tools/check-secrets.js).
// --apply-setup is for evals/run-model-evals.sh: it applies a case's setup to a throwaway worktree
// before the model runs there (applySetupInPlace, also exported).
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root, git } = require("./lib");

const THRESHOLD = 100;
const casesDir = path.join(root, "evals", "cases");
const plantedKey = "sk-" + "ant-" + "api03-" + "Zq7x".repeat(10);
const OPS = ["only", "write", "append", "deleteLine", "remove", "jsonSet", "git"];

const expand = (text) => String(text).split("{{PLANTED_KEY}}").join(plantedKey);
const env = {
  ...process.env,
  HOOK_LOG: "off",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "eval",
  GIT_AUTHOR_EMAIL: "eval@example.invalid",
  GIT_COMMITTER_NAME: "eval",
  GIT_COMMITTER_EMAIL: "eval@example.invalid",
  // A fixed today for the REVIEW.md "Last tuned" rule, so config-ok does not fail when the real clock moves on.
  CONFIG_TODAY: "261221",
};
delete env.PLAN_BASE;

// Reads every case file and returns the cases, or throws on a case that breaks the format.
function loadCases() {
  const cases = fs.readdirSync(casesDir).filter((f) => f.endsWith(".json")).sort().map((f) => {
    const c = JSON.parse(fs.readFileSync(path.join(casesDir, f), "utf8"));
    for (const key of ["id", "prompt", "spec", "run", "expect"]) {
      if (c[key] === undefined) throw new Error(`${f}: missing "${key}"`);
    }
    if (c.id + ".json" !== f) throw new Error(`${f}: id must match the file name`);
    if (typeof c.expect.exit !== "number") throw new Error(`${f}: expect.exit must be a number`);
    for (const step of c.setup || []) {
      const op = OPS.find((o) => o in step);
      if (!op) throw new Error(`${f}: setup step has no known op (${OPS.join(", ")})`);
    }
    if ((c.setup || []).slice(1).some((s) => "only" in s)) throw new Error(`${f}: "only" must be the first setup step`);
    return c;
  });
  const ids = new Set(cases.map((c) => c.id));
  for (const c of cases) {
    if (!c.twin || !ids.has(c.twin)) throw new Error(`${c.id}: "twin" must name another case`);
  }
  return cases;
}

const tracked = git(["ls-files", "-z"]).split("\0").filter(Boolean);

// True when the repo path f is one of the "only" paths or lies under one.
const inOnly = (f, only) => only.some((p) => f === p || f.startsWith(p.replace(/\/?$/, "/")));

// A temp copy of the tracked files (or only the listed paths and what lies under them).
function makeCopy(only) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eval-"));
  const files = only ? tracked.filter((f) => inOnly(f, only)) : tracked;
  for (const f of files) {
    const src = path.join(root, f);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(src, path.join(dir, f));
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  return dir;
}

function applyStep(dir, step) {
  const at = (p) => path.join(dir, p);
  if ("write" in step) {
    fs.mkdirSync(path.dirname(at(step.write)), { recursive: true });
    fs.writeFileSync(at(step.write), expand(step.text || ""));
  } else if ("append" in step) {
    fs.appendFileSync(at(step.append), expand(step.text || ""));
  } else if ("deleteLine" in step) {
    const re = new RegExp(step.match);
    const before = fs.readFileSync(at(step.deleteLine), "utf8").split("\n");
    const after = before.filter((line) => !re.test(line));
    if (after.length === before.length) throw new Error(`deleteLine: no line in ${step.deleteLine} matches ${step.match}`);
    fs.writeFileSync(at(step.deleteLine), after.join("\n"));
  } else if ("remove" in step) {
    fs.rmSync(at(step.remove), { recursive: true });
  } else if ("jsonSet" in step) {
    const data = JSON.parse(fs.readFileSync(at(step.jsonSet), "utf8"));
    let node = data;
    step.path.slice(0, -1).forEach((k) => { node = node[k]; });
    node[step.path[step.path.length - 1]] = step.value;
    fs.writeFileSync(at(step.jsonSet), JSON.stringify(data, null, 1));
  } else if ("git" in step) {
    execFileSync("git", step.git.map(expand), { cwd: dir, env, stdio: "ignore" });
  }
}

// Applies a case's setup to dir in place. The model-run evals use it on a throwaway worktree of HEAD.
// An "only" step removes every file outside the listed paths (node_modules stays). A case with an
// "only" or a "git" step first removes dir/.git, the worktree's link to this repository, so its git
// steps make a repo of their own and never write to this one. It refuses this repo's own root and a
// dir whose .git is a folder (a real repository, not a worktree link). It returns the step count.
function applySetupInPlace(c, dir) {
  const target = path.resolve(dir);
  if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) throw new Error(`${dir} is not a folder`);
  if (target === path.resolve(root)) throw new Error("refusing to apply a setup to the repository itself");
  const dotGit = path.join(target, ".git");
  if (fs.existsSync(dotGit) && fs.lstatSync(dotGit).isDirectory()) throw new Error(`${dir}/.git is a repository, not a worktree link`);
  const setup = c.setup || [];
  const only = setup.length && "only" in setup[0] ? setup[0].only : null;
  if (only || setup.some((s) => "git" in s)) fs.rmSync(dotGit, { force: true });
  if (only) {
    const kept = (e) => !/^(node_modules|\.git)(\/|$)/.test(e);
    const entries = fs.readdirSync(target, { recursive: true }).map((e) => e.split(path.sep).join("/")).filter(kept);
    const isDir = (e) => fs.lstatSync(path.join(target, e)).isDirectory();
    const dirs = entries.filter(isDir);
    entries.filter((e) => !dirs.includes(e) && !inOnly(e, only)).forEach((f) => fs.rmSync(path.join(target, f)));
    // Remove the folders that are now empty, deepest first.
    dirs.sort((a, b) => b.length - a.length).forEach((d) => {
      if (!fs.readdirSync(path.join(target, d)).length) fs.rmdirSync(path.join(target, d));
    });
  }
  setup.filter((s) => !("only" in s)).forEach((s) => applyStep(target, s));
  return setup.length;
}

function runCase(c, shared) {
  const setup = c.setup || [];
  let dir = shared;
  if (setup.length) {
    const only = "only" in setup[0] ? setup[0].only : null;
    dir = makeCopy(only);
    setup.filter((s) => !("only" in s)).forEach((s) => applyStep(dir, s));
  }
  const res = spawnSync("bash", ["-c", expand(c.run)], { cwd: dir, env, encoding: "utf8", timeout: 60000 });
  if (dir !== shared) fs.rmSync(dir, { recursive: true, force: true });
  const problems = [];
  if (res.status !== c.expect.exit) problems.push(`exit ${res.status}, expected ${c.expect.exit}`);
  if (c.expect.stdout !== undefined && !new RegExp(c.expect.stdout, "m").test(res.stdout || "")) {
    problems.push(`stdout does not match /${c.expect.stdout}/: ${JSON.stringify((res.stdout || "").slice(0, 300))}`);
  }
  return problems;
}

function main(argv) {
  const applyAt = argv.indexOf("--apply-setup");
  if (applyAt >= 0) {
    const [id, dir] = argv.slice(applyAt + 1, applyAt + 3);
    const c = id && dir ? loadCases().find((x) => x.id === id) : null;
    if (!c) {
      console.log(`evals: --apply-setup needs a case id and a folder (got ${id || "nothing"})`);
      return 1;
    }
    try {
      const n = applySetupInPlace(c, dir);
      console.log(`setup applied: ${id} (${n} step${n === 1 ? "" : "s"})`);
      return 0;
    } catch (err) {
      console.log(`evals: setup of ${id} failed: ${err.message}`);
      return 1;
    }
  }
  const onlyAt = argv.indexOf("--only");
  const onlyId = onlyAt >= 0 ? argv[onlyAt + 1] : null;
  let cases = loadCases();
  if (onlyId) {
    cases = cases.filter((c) => c.id === onlyId);
    if (!cases.length) {
      console.log(`evals: no case with id ${onlyId}`);
      return 1;
    }
  }
  const shared = cases.some((c) => !(c.setup || []).length) ? makeCopy(null) : null;
  let passed = 0;
  for (const c of cases) {
    let problems;
    try {
      problems = runCase(c, shared);
    } catch (err) {
      problems = [`setup failed: ${err.message}`];
    }
    if (problems.length) console.log(`FAIL ${c.id}: ${problems.join("; ")}`);
    else console.log(`PASS ${c.id}`);
    if (!problems.length) passed += 1;
  }
  if (shared) fs.rmSync(shared, { recursive: true, force: true });
  const rate = Math.floor((passed * 100) / cases.length);
  console.log(`evals: ${passed}/${cases.length} passed (threshold ${THRESHOLD}%)`);
  return rate >= THRESHOLD ? 0 : 1;
}

module.exports = { applySetupInPlace };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
