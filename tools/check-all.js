// node tools/check-all.js [--self-test]   runs every check that needs no browser, four at a time (npm run check)
// node tools/check-all.js --days 400      the same with a clock that is 400 days ahead: what turns red by itself?
// Each check is a script of package.json. This file only says which ones, and the slowest come first. A green check
// gives one line and its warnings, and a red one its whole output at the end, so a person reads only what matters.
// The run also fails when a script that starts with "check:" is in neither list. So a new check cannot be forgotten.
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root } = require("./lib");

const AT_ONCE = 4;
const RUN = ["check:hooks", "test:tools", "check:cases", "check:evals", "test:release", "check:push", "check:text", "check:playbook", "check:languages", "check:refresh", "test:bands", "check:signals", "check:spec",
  "check:secrets", "check:data", "check:kit-content", "check:public-jobs", "check:scope", "check:copy", "check:loop", "check:plan", "check:plan-diff", "check:dates", "check:config", "check:intent", "check:fix-order", "check:review-evals", "check:risk",
  "check:ready", "check:flow", "check:impact", "check:scores", "check:settings", "check:hours", "test:pack-edit", "check:funnel", "check:job-files", "check:projects", "check:pages", "check:pictures", "check:offline", "check:public", "check:private", "check:moved", "check:address", "check:reviews", "check:live"];
// A reason for each one that this run leaves out.
const NOT_HERE = { "check:bands": "it writes a weekly report, and bands.yml runs it" };

function missing(scripts, run = RUN, out = NOT_HERE) {
  return [...Object.keys(scripts).filter((n) => n.startsWith("check:") && !run.includes(n) && !(n in out)).map((n) => `${n} is in no list of tools/check-all.js`),
    ...run.filter((n) => !scripts[n]).map((n) => `${n} is no script of package.json`)];
}

function start(name, command) {
  return new Promise((done) => {
    const at = Date.now(), child = spawn("bash", ["-c", command], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let text = "";
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { text += d; });
    child.on("error", (e) => done({ name, ok: false, text: e.message, secs: 0 }));
    child.on("close", (code) => done({ name, ok: code === 0, text: text.trim(), secs: (Date.now() - at) / 1000 }));
  });
}

async function runAll(list, scripts, say = console.log) {
  const waiting = [...list], red = [];
  const worker = async () => {
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      const r = await start(name, scripts[name]);
      say(`${r.ok ? "ok  " : "FAIL"} ${name}  (${r.secs.toFixed(1)} s)  ${r.ok ? r.text.split("\n").at(-1) : ""}`);
      if (r.ok) r.text.split("\n").slice(0, -1).filter((l) => /^WARN/.test(l)).slice(0, 10).forEach((l) => say("       " + l));
      if (!r.ok) red.push(r);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  red.forEach((r) => say(`\n===== ${r.name} =====\n${r.text}`));
  return red.map((r) => r.name);
}

async function selfTest() {
  const said = [], say = (l) => said.push(l);
  const red = await runAll(["a", "b", "c"], { a: "echo WARN look; echo no; echo fine", b: "echo the reason; false | cat; exit 3", c: "node -e 'process.exit(0)' && echo last" }, say);
  const tests = [
    ["a red check is red, and the others still run", red.join() === "b" && said.filter((l) => /^ok/.test(l)).length === 2],
    ["a green check shows its warnings, and nothing else", said.includes("       WARN look") && !said.some((l) => /^\s*no$/.test(l))],
    ["a red check gives its whole output", said.some((l) => l.includes("===== b =====\nthe reason"))],
    ["a new check that no list names is an error", missing({ "check:x": "true" }, [], {}).length === 1],
    ["a check with a reason to stay out is no error", missing({ "check:x": "true" }, [], { "check:x": "why" }).length === 0],
    ["a name with no script is an error", missing({}, ["check:x"], {}).length === 1],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("CHECK-ALL self-test failed: " + n));
  console.log(`check-all self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

async function main(argv) {
  if (await selfTest()) return 1;
  if (argv.includes("--self-test")) return 0;
  if (argv[0] === "--days") {
    // Each node process of the checks gets a Date that is ahead. Python and git keep the real clock.
    if (!/^\d+$/.test(argv[1] || "")) { console.log("usage: node tools/check-all.js --days <number>"); return 1; }
    const clock = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "clock-")), "clock.js");
    fs.writeFileSync(clock, `const D = Date, ahead = ${argv[1]} * 864e5; globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [D.now() + ahead])); } static now() { return D.now() + ahead; } };\n`);
    process.env.NODE_OPTIONS = `--require ${clock}`;
  }
  const { scripts } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")), lost = missing(scripts);
  if (lost.length) { lost.forEach((l) => console.log("FAIL " + l)); return 1; }
  const at = Date.now(), red = await runAll(RUN, scripts);
  console.log(red.length ? `\n${red.length} of ${RUN.length} checks failed: ${red.join(", ")}` : `all ${RUN.length} checks pass (${Math.round((Date.now() - at) / 1000)} s)`);
  return red.length ? 1 : 0;
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
