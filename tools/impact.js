// node tools/impact.js --base <folder>   chooses the suites that a change can affect, and splits them in groups
// node tools/impact.js --all             all suites in groups, for the schedule
// node tools/impact.js --result <folder>   the last job of the workflow: is the run red, and did the choice miss a suite?
// node tools/impact.js --shadow <file.json>   counts the evidence of the shadow mode, from the notes of --result
// node tools/impact.js --times <log> ...   puts the times of these logs (run.out, or a job log) in tools/impact-times.json
// node tools/impact.js --replay <empty folder>   asks the same question about every merged pull request in git
// node tools/impact.js --self-test
//
// The rule. Nearly all suites read the public page of the kit (apps/kit/build.js). A few also read the page of build.js,
// apps/kit/src/, or run a tool. So:
//   1. A changed file outside the short list HARMLESS: all suites. That includes apps/kit/src/, also when the page is the same.
//      A file in tools/ is harmless when nothing in the test run names it. toolsNeeded() finds that out.
//   2. Only harmless files changed, and both pages are the same, byte for byte: no suite can give another result.
//   3. Only harmless files changed, and only the list of document names in the page differs: only the Ideas board reads it.
//   4. Anything else: all suites.
// No suite reads docs/, apps/ or another folder of HARMLESS today. One that starts to needs its folder off that list.
//
// ops/impact.json says if the choice counts. In shadow mode all suites run, and --result writes one note on the run.
// To count the notes, take each pull request that ran in shadow mode, the oldest first, and one text for each:
//   gh api "repos/<repo>/actions/runs/<run>/jobs?per_page=100"   gives the id of the job full-tests
//   gh api repos/<repo>/check-runs/<id>/annotations              take the `message` with the title "impact shadow"
// Take the last attempt of each run. Of the runs of one pull request, take one with a miss first, or else the last run.
// Save the texts as one JSON list, for example ["mode=shadow chosen=1 of 52 failed=[] missed=[] unread=[]"].
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root, git, tryGit, lines, readText, baseRef } = require("./lib");

const TIMES = path.join(__dirname, "impact-times.json");
const WORKFLOW = ".github/workflows/full-tests.yml";
const HARMLESS = /^((docs|apps(?!\/kit\/src\/)|evals|refresh|ops|tools|\.claude|\.github)\/|[^/]+\.md$|LICENSE[^/]*$)/;
const DOC_NAMES = /^const REPO_DOCS=.*;$/gm;
const READS_DOC_NAMES = ["backlog-board-verify"];
const IN_A_ROW = 10;

// ---- What the rule reads ----
// Every changed path. A rename gives both names, and -z gives a name with an accent as it is.
const changed = (base, head, cwd = root) => git(["diff", "--name-only", "--no-renames", "-z", base, head], cwd).split("\0").filter(Boolean);

function filesIn(dir, folder) {
  const at = path.join(dir, folder);
  if (!fs.existsSync(at)) return [];
  return fs.readdirSync(at, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort();
}

// The files of `tools` that the files of `seeds` require or name, and the ones that those name, and so on.
// A line that is only a comment does not count. Any other mention does: one suite run too many costs less than a miss.
function follow(seeds, tools, read) {
  const seen = new Set(seeds);
  for (const f of seen) { // the loop also visits what is added here
    const text = read(f).replace(f.endsWith(".js") ? /^\s*\/\/.*$/gm : /^\s*#.*$/gm, "");
    const words = new Set((text.match(/[\w.-]+/g) || []).map((w) => w.replace(/\.+$/, "")));
    const asked = [...text.matchAll(/require\(\s*["'`](\.[^"'`]*)["'`]/g)].map((m) => path.posix.join(path.posix.dirname(f), m[1]));
    for (const t of tools) if (words.has(path.posix.basename(t)) || asked.some((a) => [a, a + ".js", a + ".json", a + "/index.js"].includes(t))) seen.add(t);
  }
  return new Set(tools.filter((t) => seen.has(t)));
}
const toolsNeeded = (dir) => follow(["build.js", "tools/impact.js", WORKFLOW, ...filesIn(dir, "tests").filter((f) => /\.(js|sh)$/.test(f))], filesIn(dir, "tools"), (f) => readText(f, dir));

// The names that tests/run.sh gives to its suites, without the guard, which has its own job.
// A call of run that is written in another way stops the tool, because its suite would never run on GitHub.
function suitesOf(dir) {
  const files = fs.readdirSync(path.join(dir, "tests")), names = [];
  const stop = (what) => { throw new Error(`tools/impact.js cannot read this in tests/run.sh: ${what.trim()}`); };
  const expand = (word) => {
    if (!/^[\w.*-]+\.js$/.test(word)) stop(word);
    const re = new RegExp("^" + word.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
    const found = word.includes("*") ? files.filter((f) => re.test(f) && !f.startsWith(".")) : [word];
    return found.length ? found.map((f) => f.slice(0, -3)) : stop(word + " (no such file)");
  };
  let loop = null;
  for (const line of fs.readFileSync(path.join(dir, "tests", "run.sh"), "utf8").split("\n")) {
    if (/^\s*#/.test(line)) continue;
    const list = line.match(/^for f in (.+); do$/), one = line.match(/^run ([\w-]+) \S/);
    if (list) loop = list[1].trim().split(/\s+/);
    else if (one) names.push(one[1]);
    else if (loop && /^\s+run "\$\{f%\.js\}" node "\$f"$/.test(line)) names.push(...loop.flatMap(expand));
    else if (/(^|[\s;&|({!])run(\s|$)/.test(line)) stop(line);
    else if (/^done\b/.test(line)) loop = null;
  }
  const odd = names.find((n) => !/^[\w-]+$/.test(n));
  if (odd !== undefined) stop(odd);
  return [...new Set(names)].filter((n) => n !== "guard").sort();
}

// The page of build.js and the public page of the kit, one after the other.
function pageOf(dir) {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "impact-")), "page.html");
  try {
    const run = (...args) => execFileSync("node", args, { cwd: dir, stdio: ["ignore", "ignore", "inherit"] });
    run("build.js", out);
    const full = fs.readFileSync(out, "utf8"), script = path.join("apps", "kit", "build.js"), folder = path.join(path.dirname(out), "public");
    if (!fs.existsSync(path.join(dir, script))) return full; // a commit from before the kit had a page of its own
    run(script, folder);
    return full + "\n" + fs.readFileSync(path.join(folder, "index.html"), "utf8");
  } finally { fs.rmSync(path.dirname(out), { recursive: true }); }
}

// ---- The choice ----
// A file name goes into the outputs and the summary of the run, so only plain characters of it are shown.
const shown = (file) => file.replace(/[^\p{L}\p{M}\p{N} ._/-]/gu, "?");
const canChange = (file, needed) => file === "ops/impact.json" || file === WORKFLOW || (file.startsWith("tools/") && needed.has(file)) || !HARMLESS.test(file);

function choose({ files, before, after, all, needed }) {
  const file = files.find((f) => canChange(f, needed));
  if (file !== undefined) return { suites: all, guard: true, why: `a file that can change a result is in it (${shown(file)})` };
  if (before === after) return { suites: [], guard: false, why: "the page is the same, byte for byte" };
  if (before.replace(DOC_NAMES, "") === after.replace(DOC_NAMES, "")) return { suites: READS_DOC_NAMES.filter((s) => all.includes(s)), guard: false, why: "only the list of document names in the page changed" };
  return { suites: all, guard: true, why: "the page changed" };
}

// The longest suites first, each into the group with the least work, so the groups end at about the same time.
function split(suites, times, count) {
  const groups = Array.from({ length: Math.min(count, suites.length) }, () => ({ secs: 0, names: [] }));
  const secs = (s) => times[s] ?? 15;
  for (const s of [...suites].sort((a, b) => secs(b) - secs(a) || (a < b ? -1 : 1))) {
    const g = groups.reduce((a, b) => (b.secs < a.secs ? b : a));
    g.names.push(s);
    g.secs += secs(s);
  }
  return groups;
}

function output(choice, all, conf) {
  const used = conf.mode === "on" ? choice : { ...choice, suites: all, guard: true };
  const groups = split(used.suites, JSON.parse(fs.readFileSync(TIMES, "utf8")), conf.shards);
  const text = `${conf.mode === "on" ? "Runs" : "Shadow: would run"} ${choice.suites.length} of ${all.length} suites, because ${choice.why}.`;
  console.log(text);
  groups.forEach((g, i) => console.log(`  group ${i + 1}: ${g.names.length} suites, about ${g.secs} s`));
  const matrix = groups.map((g, i) => ({ id: i + 1, names: g.names.join(" ") }));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `groups=${JSON.stringify(matrix)}\nguard=${used.guard}\nchosen=${choice.suites.join(" ")}\nall=${all.length}\nmode=${conf.mode}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
}

// The new times over the old ones. A suite that no log names keeps its time, and one that is gone from tests/run.sh goes.
const timesIn = (log) => [...log.matchAll(/ {2}([\w-]+) fail=0 \((\d+)s\)/g)].map((m) => [m[1], Number(m[2])]);
const mergeTimes = (old, logs, all) => Object.fromEntries(Object.entries({ ...old, ...Object.fromEntries(logs.flatMap(timesIn)) })
  .filter(([n]) => all.includes(n)).sort((a, b) => b[1] - a[1]));

// ---- The result of a run ----
// What makes the run red. A job may be skipped only when the choice said so. `cancelled` is also what a time limit gives.
function redReasons({ choose: chose, suites, guard, groups, needsGuard }) {
  const ok = (result, mayskip) => result === "success" || (result === "skipped" && chose === "success" && mayskip);
  return [["choose", chose, false], ["suites", suites, groups.length === 0], ["guard", guard, !needsGuard]]
    .filter(([, result, mayskip]) => !ok(result, mayskip)).map(([job, result]) => `${job}: ${result || "no result"}`);
}

// The suites that failed in the logs, the ones of them that were not chosen, and the ones that no log speaks of.
function compare({ mode, chosen, all, groups, log }) {
  const ended = new Map([...log.matchAll(/^(?: {2}([\w-]+) fail=0|FAILED ([\w-]+) exit) /gm)].map((m) => [m[1] || m[2], Boolean(m[2])]));
  const names = groups.flatMap((g) => g.names.split(" ")).sort();
  const failed = names.filter((n) => ended.get(n)), missed = failed.filter((n) => !chosen.includes(n)), unread = names.filter((n) => !ended.has(n));
  return { missed, note: `mode=${mode} chosen=${chosen.length} of ${all} failed=[${failed}] missed=[${missed}] unread=[${unread}]` };
}

function result(folder, env) {
  const groups = JSON.parse(env.SUITE_GROUPS || "[]");
  const red = redReasons({ choose: env.CHOOSE, suites: env.SUITES, guard: env.GUARD, groups, needsGuard: env.NEEDS_GUARD === "true" });
  const log = filesIn(folder, ".").filter((f) => path.basename(f) === "run.out").map((f) => readText(f, folder)).join("\n");
  const say = (text) => { console.log(text); if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, text + "\n"); };
  if (env.CHOOSE === "success") {
    const { missed, note } = compare({ mode: env.MODE, chosen: lines((env.CHOSEN || "").replace(/ /g, "\n")), all: env.ALL, groups, log });
    console.log(`::notice title=impact shadow::${note}`);
    say(note);
    if (missed.length) say(`MISS: the rule did not choose ${missed.join(", ")}, and it failed.`);
  }
  say(red.length ? `Red, because of ${red.join(", ")}.` : "Green.");
  return red.length === 0;
}

// The evidence of the shadow mode: only a pull request with a choice smaller than all suites can show a miss.
// One where a suite left no line in a log shows nothing, unless it has a miss.
function shadow(notes) {
  const sum = { read: notes.length, counted: 0, missed: 0, row: 0, reached: false };
  notes.forEach((note, i) => {
    const m = String(note).trim().match(/^mode=(\w+) chosen=(\d+) of (\d+) failed=\[([\w,-]*)\] missed=\[([\w,-]*)\] unread=\[([\w,-]*)\]$/);
    if (!m) throw new Error(`text ${i + 1} is not a note of --result: ${note}`);
    const miss = m[5] !== "";
    if (m[1] !== "shadow" || Number(m[2]) >= Number(m[3]) || (m[6] !== "" && !miss)) return;
    sum.counted++;
    sum.missed += miss ? 1 : 0;
    sum.row = miss ? 0 : sum.row + 1;
  });
  return { ...sum, reached: sum.row >= IN_A_ROW };
}

// ---- The history ----
// Every merge of a pull request on main: what would the rule have chosen? It checks the commits out in the given folder.
// `red` is the number of red jobs that docs/sdlc/flow.json has for a pull request with a smaller choice.
function replay(dir) {
  const red = new Map(JSON.parse(readText("docs/sdlc/flow.json")).prs.map((p) => [p.n, p.red]));
  const today = toolsNeeded(root), rows = [];
  const at = (sha) => { git(["checkout", "-q", "--detach", sha], dir); try { return { page: pageOf(dir), all: suitesOf(dir), needed: toolsNeeded(dir) }; } catch { return null; } };
  execFileSync("git", ["worktree", "add", "--detach", "--force", dir, "HEAD"], { cwd: root, stdio: "ignore" });
  try {
    for (const line of lines(git(["log", "--first-parent", "--reverse", "--merges", "--format=%H %P %s", baseRef().present ? baseRef().ref : "HEAD"]))) {
      const [sha, base] = line.split(" "), n = Number((line.match(/Merge pull request #(\d+) /) || [])[1]);
      if (!n) continue;
      const before = at(base), after = at(sha);
      if (!before || !after) { rows.push({ n, run: null, why: "an old commit does not build here, or its tests/run.sh cannot be read" }); continue; }
      const c = choose({ files: changed(base, sha), before: before.page, after: after.page, all: after.all, needed: new Set([...today, ...before.needed, ...after.needed]) });
      const smaller = c.suites.length < after.all.length;
      rows.push({ n, run: c.suites.length, of: after.all.length, why: c.why, ...(smaller && red.get(n) ? { red: red.get(n) } : {}) });
    }
  } finally { tryGit(["worktree", "remove", "--force", dir]); }
  return rows;
}

// ---- Self-test ----
const throws = (f) => { try { f(); return false; } catch { return true; } };

// A temp folder with these files, as a git repository with one commit for each entry of `commits`.
function inTemp(commits, use) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "impact-test-"));
  const g = (...args) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd: dir, stdio: "ignore" });
  try {
    g("init", "-q");
    for (const files of commits) {
      for (const [file, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        if (text === null) fs.rmSync(path.join(dir, file)); else fs.writeFileSync(path.join(dir, file), text);
      }
      g("add", "-A");
      g("commit", "-qm", "test");
    }
    return use(dir);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function selfTest() {
  const all = ["a", "backlog-board-verify", "c"];
  const page = (docs, body) => `x\nconst REPO_DOCS=${docs};\n${body}`;
  const pick = (files, before, after) => choose({ files, before, after, all, needed: new Set(["tools/used.js"]) });
  const runsAll = (file) => pick([file], "a", "a").suites.length === 3, runsNone = (file) => pick([file], "a", "a").suites.length === 0;
  const g = split(["a", "b", "c", "d"], { a: 100, b: 60, c: 50, d: 5 }, 2);
  // A run.sh like the real one, with a suite that the old hand-typed list did not have.
  const loop = "for f in *-verify.js new-suite.js; do\n  run \"${f%.js}\" node \"$f\"\ndone\n";
  const names = (text) => inTemp([{ "tests/run.sh": text, "tests/a-verify.js": "", "tests/new-suite.js": "", "tests/stub.js": "" }], (dir) => suitesOf(dir).join());
  const start = "# run not-this one\nrun() {\n  echo rerun\n}\nrun data-check node unit/data-check.js\n", end = "run guard node guard/snap.js\n";
  const long = "a long text that git would follow to its new name\n".repeat(9);
  const moved = inTemp([{ "tests/old.js": long }, { "tests/old.js": null, "docs/new.js": long, "docs/guía.md": "x" }], (dir) => changed("HEAD^", "HEAD", dir).join());
  const tree = { "tests/a.js": "require('../tools/one'); // x\n  // see tools/four.js", "tools/one.js": "read(\"two.json\")", "tools/two.json": "", "tools/three.js": "", "tools/four.js": "" };
  const followed = [...follow(["tests/a.js"], Object.keys(tree).filter((f) => f.startsWith("tools/")), (f) => tree[f])].join();
  const real = suitesOf(root), needed = toolsNeeded(root);
  const jobs = (more) => redReasons({ choose: "success", suites: "success", guard: "success", groups: [{ id: 1, names: "a" }], needsGuard: true, ...more }).length > 0;
  const seen = compare({ mode: "shadow", chosen: ["b"], all: 52, groups: [{ id: 1, names: "a b" }, { id: 2, names: "c d" }], log: "  a: script error, rerun once\nFAILED a exit 2 (9s)\nFAILED b exit 1 (3s)\n  c fail=0 (4s)\n" });
  const note = (chosen, missed = "", unread = "", mode = "shadow") => `mode=${mode} chosen=${chosen} of 52 failed=[${missed}] missed=[${missed}] unread=[${unread}]`;
  const ten = Array(10).fill(note(1));
  const times = mergeTimes({ a: 5, b: 7, gone: 9 }, ["  a fail=0 (6s)\n", "2026-12-23T03:00:00Z   c fail=0 (8s)\n"], ["a", "b", "c"]);
  const cases = [
    ["the same page runs nothing", pick(["docs/a.md"], page("1", "b"), page("1", "b")).suites.length === 0],
    ["a new plan runs the Ideas board only", pick(["docs/plan/a.md"], page("1", "b"), page("2", "b")).suites.join() === "backlog-board-verify"],
    ["a new page runs everything and the guard", pick(["apps/kit/src/a.js"], page("1", "b"), page("1", "c")).suites.length === 3 && pick(["apps/kit/src/a.js"], "a", "b").guard],
    ["a change of the document names in both pages runs the Ideas board only", pick(["docs/plan/a.md"], page("1", "b") + "\n" + page("1", "c"), page("2", "b") + "\n" + page("2", "c")).suites.join() === "backlog-board-verify"],
    ["a change of the public page only runs everything", pick(["apps/kit/texts.js"], page("1", "b") + "\n" + page("1", "c"), page("1", "b") + "\n" + page("1", "d")).suites.length === 3],
    ["a page that a harmless file changed runs everything", pick(["docs/a.md"], page("1", "b"), page("1", "c")).suites.length === 3],
    ["a source change that leaves the page as it was runs everything", runsAll("apps/kit/src/a.js")],
    ["the other files of apps/ stay harmless", !runsAll("apps/kit/README.md") && !runsAll("apps/coreuta/site/index.html")],
    ["a changed suite runs everything, with the same page", runsAll("tests/a-verify.js")],
    ["a new version of the browser or of node runs everything", runsAll("package-lock.json") && runsAll("package.json") && runsAll(".nvmrc")],
    ["the rule, its mode and its workflow run everything", runsAll("ops/impact.json") && runsAll(WORKFLOW)],
    ["a tool that the test run uses runs everything, another tool nothing", runsAll("tools/used.js") && runsNone("tools/other.js")],
    ["a path that the rule does not know runs everything", runsAll("new/a.txt") && runsAll("new.sh") && runsAll("new/README.md")],
    ["the harmless paths run nothing", ["docs/a.js", "apps/a/b.js", "evals/a", "refresh/a", "ops/a.json", ".claude/a", ".github/workflows/a.yml", "README.md", "LICENSE", "LICENSE-A"].every(runsNone)],
    ["a file name cannot write a line of its own", !/[\n\r]/.test(pick(["x\nmode=on"], "a", "a").why)],
    ["a rename gives both names, and an accent stays as it is", moved === "docs/guía.md,docs/new.js,tests/old.js"],
    ["the tools are followed through require and file names, not comments", followed === "tools/one.js,tools/two.json"],
    ["the real test run needs these tools, and not all of them", ["lib.js", "impact.js", "impact-times.json", "assemble.js", "pack-check.js", "scope-map.js", "app-scope.js", "setup-browser.sh"].every((f) => needed.has("tools/" + f)) && needed.size < filesIn(root, "tools").length / 2],
    ["the names come from run.sh, with a new suite in its loop", names(start + loop + end) === "a-verify,data-check,new-suite"],
    ["a line of run.sh that cannot be read stops the tool", ["if x; then run b node b.js; fi\n", "run \"$x\" node b.js\n", loop.replace("*-verify", "$LIST"), loop.replace("*-verify", "*-nothing"), loop.replace("for f", "for g")].every((bad) => throws(() => names(start + bad)))],
    ["the real run.sh gives its suites and not the guard", real.includes("expfix-verify") && real.includes("data-check") && !real.includes("guard")],
    ["each real suite has a time", real.every((s) => s in JSON.parse(fs.readFileSync(TIMES, "utf8")))],
    ["the groups are even", g[0].secs === 105 && g[1].secs === 110],
    ["each suite is in one group", g.flatMap((x) => x.names).sort().join() === "a,b,c,d"],
    ["no suite, no group", split([], {}, 4).length === 0],
    ["new times go over the old ones, and only a suite that is gone goes", JSON.stringify(times) === "{\"c\":8,\"b\":7,\"a\":6}"],
    ["the run is green when all jobs passed, or the choice skipped them", !jobs({}) && !jobs({ suites: "skipped", guard: "skipped", groups: [], needsGuard: false })],
    ["the run is red when a job failed, hit its limit or did not start", ["failure", "cancelled", "skipped", ""].every((r) => jobs({ guard: r }) && jobs({ suites: r }) && jobs({ choose: r }))],
    ["the note names what failed, what was missed and what left no line", seen.note === "mode=shadow chosen=1 of 52 failed=[a,b] missed=[a] unread=[d]"],
    ["ten in a row with a smaller choice are enough", shadow(ten).reached && !shadow(ten.slice(1)).reached],
    ["a run of all suites, an open log or another mode does not count", shadow([...ten.slice(1), note(52), note(1, "", "a"), note(1, "", "", "on")]).counted === 9],
    ["a miss starts the row again, also with an open log", shadow([...ten, note(1, "a", "b"), note(0)]).row === 1 && shadow([...ten, note(1, "a")]).missed === 1],
    ["a text that is not a note stops the count", throws(() => shadow(["mode=shadow"]))],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([n]) => console.log("IMPACT self-test failed: " + n));
  console.log(`impact self-test: ${cases.length - bad.length}/${cases.length} ok`);
  return bad.length === 0;
}

function main([arg, value, ...more]) {
  if (arg === "--self-test") return selfTest();
  if (arg === "--result" && value) return result(value, process.env);
  if (arg === "--shadow" && value) {
    const s = shadow(JSON.parse(fs.readFileSync(value, "utf8")));
    console.log(`shadow: ${s.read} pull requests, ${s.counted} counted, ${s.missed} with a miss, ${s.row} in a row without one: ${s.reached ? "enough" : "not enough"} (${IN_A_ROW} are needed)`);
    return true;
  }
  if (arg === "--times" && value) {
    const logs = [value, ...more].map((f) => fs.readFileSync(f, "utf8"));
    const empty = logs.findIndex((l) => timesIn(l).length === 0);
    if (empty >= 0) { console.error(`no suite time in ${[value, ...more][empty]}`); return false; }
    fs.writeFileSync(TIMES, JSON.stringify(mergeTimes(JSON.parse(fs.readFileSync(TIMES, "utf8")), logs, suitesOf(root)), null, 1) + "\n");
    return true;
  }
  if (arg === "--replay" && value) { replay(value).forEach((r) => console.log(JSON.stringify(r))); return true; }
  const conf = JSON.parse(fs.readFileSync(path.join(root, "ops/impact.json"), "utf8"));
  if (arg === "--all") {
    const all = suitesOf(root);
    output({ suites: all, guard: true, why: "this is a scheduled or hand-started run" }, all, { ...conf, mode: "on" });
    return true;
  }
  if (arg !== "--base" || !value) { console.error("usage: see the top of tools/impact.js"); return false; }
  const all = suitesOf(root), needed = new Set([...toolsNeeded(value), ...toolsNeeded(root)]);
  output(choose({ files: changed(git(["rev-parse", "HEAD"], value), "HEAD"), before: pageOf(value), after: pageOf(root), all, needed }), all, conf);
  return true;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { choose, split };
