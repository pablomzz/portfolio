// node tools/risk.js                  the risk level of this branch, why, and what it needs before a merge
// node tools/risk.js --check          the same for a pull request; ops/risk.json says if a missing review fails
// node tools/risk.js --files <path>...   the level of these paths
// node tools/risk.js --replay         the level of each merged pull request in docs/sdlc/flow.json, against its later repairs
// node tools/risk.js --self-test
const fs = require("fs");
const path = require("path");
const { root, git, tryGit, baseRef } = require("./lib");

const conf = JSON.parse(fs.readFileSync(path.join(root, "ops", "risk.json"), "utf8"));
const ORDER = ["exploration", "routine", "critical"];

// ** is any path, * is any name in one folder, {a,b} is one of the words.
const toRegex = (glob) => new RegExp("^" + glob.replace(/[.+^$()|[\]\\]/g, "\\$&").replace(/\{([^}]*)\}/g, (_, w) => `(${w.split(",").join("|")})`)
  .replace(/\*+/g, (stars) => (stars.length > 1 ? ".*" : "[^/]*")) + "$");
const rules = Object.entries(conf.levels).flatMap(([level, l]) => l.paths.map(([glob, what, when]) => ({ level, what, when, re: toRegex(glob) })))
  .sort((a, b) => ORDER.indexOf(b.level) - ORDER.indexOf(a.level));

// A file is its path, or [path, the number of lines that the change takes out].
function levelOf(entry) {
  const [file, removed] = [].concat(entry);
  const rule = rules.find((r) => r.re.test(file) && (r.when !== "removes" || removed > 0));
  return rule ? { level: rule.level, what: rule.what, file } : { level: "routine", what: "code and pages", file };
}

function assess(files) {
  const each = files.map(levelOf);
  const level = ORDER.findLast((l) => each.some((e) => e.level === l)) || "exploration";
  const first = new Map();
  each.filter((e) => e.level === level).forEach((e) => { if (!first.has(e.what)) first.set(e.what, e.file); });
  return { level, why: [...first].map(([what, file]) => `${what} (${file})`) };
}

const mergeOf = (n) => tryGit(["log", "--all", "--merges", "--format=%H", `--grep=^Merge pull request #${n} `]).split("\n")[0];
const changed = (range) => git(["diff", "--no-renames", "--numstat", "-z", range]).split("\0").filter(Boolean).map((l) => l.split("\t")).map(([, removed, file]) => [file, Number(removed) || 0]);

function replay() {
  const flow = JSON.parse(fs.readFileSync(path.join(root, "docs", "sdlc", "flow.json"), "utf8"));
  const repaired = new Set(flow.repairs.map((r) => r.pr));
  const seen = flow.prs.filter((p) => p.merged).map((p) => ({ n: p.n, merge: mergeOf(p.n) })).filter((p) => p.merge);
  const rows = seen.map((p) => ({ n: p.n, level: assess(changed(`${p.merge}^1...${p.merge}^2`)).level, repaired: repaired.has(p.n) }));
  for (const level of [...ORDER].reverse()) {
    const of = rows.filter((r) => r.level === level);
    const bad = of.filter((r) => r.repaired);
    console.log(`${level.padEnd(12)} ${String(of.length).padStart(2)} of ${rows.length}, later repaired: ${bad.length}${bad.length ? ` (${bad.map((r) => "#" + r.n).join(", ")})` : ""}`);
  }
  return true;
}

function selfTest() {
  const is = (level, ...files) => assess(files).level === level;
  const cases = [
    ["a safety text is critical", is("critical", "apps/survival-kit/source/library/24-salud-sin-medico-cerca.html")],
    ["the style of the same project is routine", is("routine", "apps/survival-kit/build.js")],
    ["one critical path decides for all", is("critical", "docs/a.md", "apps/kit/src/app/05-today.js", ".github/workflows/ci.yml")],
    ["a plan alone is exploration", is("exploration", "docs/plan/x.md", "README.md")],
    ["a name with an accent is read as it is", is("critical", "apps/survival-kit/source/library/30-niños.html")],
    ["a new test is routine", is("routine", ["tests/x-verify.js", 0])],
    ["a test that loses a line is critical", is("critical", ["tests/x-verify.js", 1])],
    ["a path that no line names is routine", is("routine", "new-folder/x.js")],
    ["* stays in its folder", !toRegex("ops/*.json").test("ops/out/x.json") && toRegex("ops/*.json").test("ops/risk.json")],
    ["{a,b} is one of the words", toRegex("tools/check-{a,b}.js").test("tools/check-b.js") && !toRegex("tools/check-{a,b}.js").test("tools/check-c.js")],
    ["a dot is a dot", !toRegex("build.js").test("buildxjs")],
    ["each level says why and what it needs", ORDER.every((l) => conf.levels[l]?.why && conf.levels[l]?.needs)],
    ["the mode is one of two", ["warn", "on"].includes(conf.mode)],
    ["this file guards itself", is("critical", "ops/risk.json") && is("critical", "tools/risk.js")],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([n]) => console.log("RISK self-test failed: " + n));
  console.log(`risk self-test: ${cases.length - bad.length}/${cases.length} ok`);
  return !bad.length;
}

function main(argv) {
  if (argv[0] === "--self-test") return selfTest();
  if (argv[0] === "--replay") return replay();
  const base = baseRef();
  if (argv[0] !== "--files" && !base.present) { console.log(`risk: skipped, git does not know ${base.ref}`); return true; }
  const files = argv[0] === "--files" ? argv.slice(1).map((f) => [f, 1]) : changed(`${base.ref}...HEAD`);
  if (!files.length) { console.log("risk: no change"); return true; }
  const { level, why } = assess(files);
  const out = [`risk: ${level}. It touches ${why.slice(0, 6).join("; ")}.`, `It needs ${conf.levels[level].needs}.`];
  const reviewed = files.some(([f]) => /^docs\/reviews\/\d{6}-.+\.md$/.test(f));
  const missing = argv[0] === "--check" && level === "critical" && !reviewed;
  if (missing) out.push(`${conf.mode === "on" ? "MISSING" : "WARN"}: no review record in docs/reviews/ comes with this change.`);
  console.log(out.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join("\n\n") + "\n");
  return !(missing && conf.mode === "on");
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { assess };
