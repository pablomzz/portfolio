// node tools/project.js <project>   runs the checks of one project, for example: node tools/project.js lo-justo
// node tools/project.js --all       runs the checks of every project, as CI and the weekly scan do
// node tools/project.js --list      says what each project has
// node tools/project.js --self-test
// ops/projects.json names the checks. Each one is a node script of this repository, so a project needs no package to be
// checked. A check that several projects share runs once.
// The run also fails when a project has no entry, when its CLAUDE.md is too long, or when a rule in it names a check
// that is not one of the project's.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { root } = require("./lib");

const MAX_LINES = 40;
const LEVELS = ["exploration", "routine", "critical"];
const read = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : "");

// The rules under "Must hold", one line each. A rule ends with: Check: `name of a case or a command`
const rules = (text) => ((text.split(/^## Must hold.*$/m)[1] || "").split(/^## /m)[0].match(/^- .+$/gm) || []);

function shape(project, entry, notes, cases) {
  const bad = [];
  if (!entry) return [`${project.id} has no entry in ops/projects.json`];
  if (!LEVELS.includes(entry.risk) || !entry.why) bad.push(`${project.id} needs a risk (${LEVELS.join(", ")}) and a reason`);
  if (!entry.checks?.length || entry.checks.some((c) => !/^node (apps|tools|tests|build)[\w./-]*( [\w./-]+)*$/.test(c))) bad.push(`${project.id} needs checks that start with "node" and a script of this repository`);
  if (!notes) return [...bad, `${project.id} has no CLAUDE.md`];
  const lines = notes.trimEnd().split("\n").length;
  if (!rules(notes).length) bad.push(`${project.folder}/CLAUDE.md has no rule under "## Must hold"`);
  if (lines > MAX_LINES) bad.push(`${project.folder}/CLAUDE.md has ${lines} lines, and the limit is ${MAX_LINES}`);
  for (const rule of rules(notes)) {
    const named = [...(rule.split("Check:")[1] || "").matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    if (!named.length && !/Check: none/.test(rule)) bad.push(`${project.id}: a rule names no check, and does not say "Check: none": ${rule.slice(0, 80)}`);
    for (const n of named) if (!cases.some((c) => c.name === n) && !entry.checks.includes(n) && !(entry.browser || []).includes(n)) bad.push(`${project.id}: the rule names a check that does not exist: ${n}`);
  }
  return bad;
}

function selfTest() {
  const project = { id: "x", folder: "apps/x" }, entry = { risk: "routine", why: "w", checks: ["node tools/cases.js apps/x"], browser: ["npm run test:x"] };
  const notes = (rule) => `# X\n\n## Must hold\n${rule}\n\n## Commands\n- none`;
  const bad = (rule, e = entry) => shape(project, e, notes(rule), [{ name: "one" }]).length;
  const tests = [
    ["a rule with a case passes", bad("- A. Check: `one`") === 0],
    ["a rule with a command passes", bad("- A. Check: `node tools/cases.js apps/x`") === 0],
    ["a rule with a browser test passes", bad("- A. Check: `npm run test:x`") === 0],
    ["a rule that says none passes", bad("- A. Check: none, a person reads it") === 0],
    ["a rule with no check fails", bad("- A.") === 1],
    ["a rule with a check that does not exist fails", bad("- A. Check: `two`") === 1],
    ["a project with no entry fails", shape(project, undefined, notes("- A. Check: `one`"), []).length === 1],
    ["a command that is not a script of ours fails", bad("- A. Check: `one`", { ...entry, checks: ["curl x"] }) === 1 && bad("- A. Check: `one`", { ...entry, checks: ["node tools/a.js && rm b"] }) === 1],
    ["notes that are too long fail", shape(project, entry, notes("- A. Check: `one`") + "\na".repeat(MAX_LINES), [{ name: "one" }]).length === 1],
    ["notes with no rule fail", shape(project, entry, "# X\n\n## Must always hold\n- A. Check: `one`", [{ name: "one" }]).length === 1],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("PROJECT self-test failed: " + n));
  console.log(`project self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return !failed.length;
}

function main([arg]) {
  if (arg === "--self-test") return selfTest();
  const projects = JSON.parse(read("apps/projects.json")), all = JSON.parse(read("ops/projects.json"));
  const casesOf = (p) => JSON.parse(read(p.folder + "/cases.json") || '{"cases": []}').cases;
  const chosen = arg === "--all" || arg === "--list" ? projects : projects.filter((p) => p.id === arg);
  if (!chosen.length) { console.error(`usage: node tools/project.js <${projects.map((p) => p.id).join(" | ")}> | --all | --list`); return false; }
  if (arg === "--list") {
    for (const p of chosen) console.log(`${p.id}: ${all[p.id]?.risk}, ${rules(read(p.folder + "/CLAUDE.md")).length} rules, ${casesOf(p).length} cases, ${casesOf(p).filter((c) => c.from).length} from a real mistake`);
    return true;
  }
  const problems = chosen.flatMap((p) => shape(p, all[p.id], read(p.folder + "/CLAUDE.md"), casesOf(p)));
  problems.forEach((p) => console.log("PROJECT " + p));
  let bad = problems.length;
  for (const command of [...new Set(chosen.flatMap((p) => all[p.id]?.checks || []))]) {
    const at = Date.now(), run = spawnSync(process.execPath, command.split(" ").slice(1), { cwd: root, encoding: "utf8" });
    const out = (run.stdout + run.stderr).trim().split("\n");
    console.log(`${run.status === 0 ? "ok  " : "FAIL"} ${command}  (${((Date.now() - at) / 1000).toFixed(1)} s)  ${run.status === 0 ? out.at(-1) : ""}`);
    if (run.status === 0) out.filter((l) => l.startsWith("FIXED")).forEach((l) => console.log("     " + l));
    if (run.status !== 0) { bad += 1; console.log(out.slice(-30).map((l) => "     " + l).join("\n")); }
  }
  console.log(bad ? `${bad} problems` : `${chosen.length === 1 ? chosen[0].id : chosen.length + " projects"}: all checks pass`);
  return !bad;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { rules, shape };
