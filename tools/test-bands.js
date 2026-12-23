// node tools/test-bands.js
// Fixture tests for the bands monitor (tools/check-bands.js). Each case writes a --series file to a
// temp folder, runs the monitor with --out in that folder, and checks the tier, the rules hit and
// the files written. It also checks the parser of ops/bands.yaml. Exits 1 when a case fails.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root } = require("./lib");
const { parseBands } = require("./check-bands");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bands-test-"));
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail });

// A stable baseline: 20 points that alternate 10 and 12 (mean 11, standard deviation about 1).
const base = Array.from({ length: 20 }, (_, i) => (i % 2 ? 12 : 10));

// Runs the monitor on a series in its own out folder: { out, files, log, summary }.
function runCase(name, series, extra = []) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  const file = path.join(dir, "series.json");
  fs.writeFileSync(file, JSON.stringify(series));
  const out = path.join(dir, "out");
  let stdout, status = 0;
  try {
    stdout = execFileSync(process.execPath, [path.join(__dirname, "check-bands.js"), "--series", file, "--out", out, ...extra], { encoding: "utf8" });
  } catch (e) {
    stdout = e.stdout || "";
    status = e.status;
  }
  const files = fs.existsSync(out) ? fs.readdirSync(out).sort() : [];
  const logLines = files.includes("bands-log.jsonl") ? fs.readFileSync(path.join(out, "bands-log.jsonl"), "utf8").trim().split("\n") : [];
  const summary = (stdout.match(/^bands: \S+ (tier \d|skipped).*$/m) || [""])[0];
  return { out, files, logLines, log: logLines.length ? JSON.parse(logLines[logLines.length - 1]) : {}, summary, status };
}
const others = (files) => files.filter((f) => f !== "bands-log.jsonl");
// The bands file with its side line set to `side`, placed after the rules line.
const withSide = (text, side) => text.replace(/^side:.*\n/m, "").replace(/^rules:.*$/m, (m) => `${m}\nside: ${side}`);

// 1. A stable series: tier 0, one log line, no other file.
{
  const r = runCase("flat", [...base, 11]);
  check("stable series: tier 0", r.log.tier === 0 && /tier 0 \(inside the band\)/.test(r.summary), r.summary);
  check("stable series: one log line and no other file", r.logLines.length === 1 && others(r.files).length === 0, r.files.join(", "));
}

// 2. One point beyond 3σ: tier 3, a diagnosis and an intent draft in the template's format.
{
  const r = runCase("spike", [...base, 20]);
  check("3σ point: tier 3 by rule 1", r.log.tier === 3 && r.log.rules[0] === "rule 1" && /tier 3 \(rule 1\)/.test(r.summary), r.summary);
  const draft = others(r.files).find((f) => /^intent-\d{6}-band-pr_cycle_hours\.md$/.test(f));
  check("3σ point: diagnosis and intent draft written", draft && r.files.includes("diagnosis-pr_cycle_hours.md"), r.files.join(", "));
  const text = draft ? fs.readFileSync(path.join(r.out, draft), "utf8") : "";
  const template = fs.readFileSync(path.join(root, "docs/intent/TEMPLATE.md"), "utf8");
  const headings = template.match(/^## .+$/gm);
  const missing = headings.filter((h) => !text.includes(`\n${h}\n`));
  check("intent draft: has every heading of docs/intent/TEMPLATE.md", headings.length >= 6 && missing.length === 0, missing.join(", "));
  check("intent draft: Status is Proposed", /^## Status\nProposed$/m.test(text));
  check("intent draft: Author is the monitor", /^Author: bands monitor \(tools\/check-bands\.js\)$/m.test(text));
  check("intent draft: Problem holds the evidence", /\| 20 \| /.test(text) && /Rules hit: rule 1/.test(text));
}

// 3. Two of three points beyond 2σ, the latest inside: tier 2 by rule 2, a diagnosis only.
{
  const r = runCase("run2", [...base, 13.6, 13.6, 11]);
  check("2 of 3 beyond 2σ: tier 2 by rule 2", r.log.tier === 2 && r.log.rules.join() === "rule 2", `${r.summary} ${JSON.stringify(r.log.rules)}`);
  check("2 of 3 beyond 2σ: diagnosis file only", others(r.files).join() === "diagnosis-pr_cycle_hours.md", r.files.join(", "));
}

// 4. Four of five points beyond 1σ, the latest inside: tier 1 by rule 3, a log line only.
{
  const r = runCase("run3", [...base, 12.6, 12.6, 12.6, 12.6, 11]);
  check("4 of 5 beyond 1σ: tier 1 by rule 3", r.log.tier === 1 && r.log.rules.join() === "rule 3", `${r.summary} ${JSON.stringify(r.log.rules)}`);
  check("4 of 5 beyond 1σ: no file but the log", others(r.files).length === 0, r.files.join(", "));
}

// 5. Too few points: skipped.
{
  const r = runCase("short", [3, 5, 4, 6, 9]);
  check("too few points: skipped", /skipped \(4 points before the latest, needs 8\)/.test(r.summary) && r.log.tier === null, r.summary);
  check("too few points: no file but the log", others(r.files).length === 0 && r.logLines.length === 1, r.files.join(", "));
}

// 6. Standard deviation 0: skipped.
{
  const r = runCase("constant", Array(12).fill(5));
  check("standard deviation 0: skipped", /skipped \(standard deviation is 0\)/.test(r.summary), r.summary);
}

// 7. Labelled points, and --fail-on.
{
  const r = runCase("labels", [...base, 20].map((value, i) => ({ label: `#${i + 1}`, value })), ["--fail-on", "3"]);
  check("--fail-on 3 at tier 3: exit 1", r.status === 1, `exit ${r.status}`);
  const draft = others(r.files).find((f) => f.startsWith("intent-"));
  check("labelled points: labels in the evidence", draft && /\| #21 \| 20 \|/.test(fs.readFileSync(path.join(r.out, draft), "utf8")));
  const ok = runCase("labels-ok", [...base, 11], ["--fail-on", "1"]);
  check("--fail-on 1 at tier 0: exit 0", ok.status === 0, `exit ${ok.status}`);
}

// 8. The parser: it reads ops/bands.yaml and rejects what is not in the restricted shape.
{
  const text = fs.readFileSync(path.join(root, "ops/bands.yaml"), "utf8");
  let conf = null;
  try { conf = parseBands(text); } catch (e) { check("parser: reads ops/bands.yaml", false, e.message); }
  if (conf) {
    check("parser: reads ops/bands.yaml", conf.metric === "pr_cycle_hours" && conf.source === "git" && conf.window === 20 && conf.min_points === 8 && conf.rules === "western_electric");
    check("parser: reads the tiers", conf.tiers["1sigma"].action === "log" && conf.tiers["2sigma"].action === "diagnose"
      && conf.tiers["3sigma"].action === "propose" && conf.tiers["3sigma"].routes.join() === "intent");
  }
  const rejects = (name, bad, pattern) => {
    try { parseBands(bad); check(`parser: rejects ${name}`, false, "no error"); } catch (e) { check(`parser: rejects ${name}`, pattern.test(e.message), e.message); }
  };
  rejects("an unknown key", `${text}\nwindow: 30\n`, /unknown key "window"/);
  rejects("an unknown tier key", text.replace("{ action: log }", "{ action: log, tools: Read }"), /unknown key "tools"/);
  rejects("an unknown tier", text.replace("1sigma:", "4sigma:"), /unknown tier "4sigma"/);
  rejects("a wrong action", text.replace("{ action: diagnose }", "{ action: propose }"), /2sigma action must be diagnose/);
  rejects("a key that appears twice", `${text}\nmetric: other\n`, /appears twice/);
  rejects("a missing key", text.replace(/^min_points:.*$/m, ""), /missing key "min_points"/);
  rejects("a tier that appears twice", text.replace(/^([ \t]+3sigma:.*)$/m, "$1\n  3sigma: { action: propose, routes: [intent] }"), /3sigma" appears twice/);
  rejects("a propose tier with no routes", text.replace(/\{ action: propose, routes: \[intent\] \}/, "{ action: propose }"), /3sigma routes must include intent/);
  rejects("a propose tier with no intent route", text.replace("routes: [intent]", "routes: [issue]"), /3sigma routes must include intent/);
  rejects("a missing side", text.replace(/^side:.*\n/m, ""), /missing key "side"/);
  rejects("an unknown side", withSide(text, "up"), /side must be high, low or both, not "up"/);
  if (conf) check("parser: reads side: high for pr_cycle_hours", conf.side === "high", `side ${conf.side}`);
}

// 9. The band has a side. Only points beyond the band on that side count. A point beyond it on the
// other side is an improvement: tier 0, noted in the log line, and no diagnosis or intent.
{
  const text = fs.readFileSync(path.join(root, "ops/bands.yaml"), "utf8");
  const configFor = (side) => {
    const file = path.join(tmp, `bands-${side}.yaml`);
    fs.writeFileSync(file, withSide(text, side));
    return ["--config", file];
  };
  const improvement = (r, rule) => r.log.tier === 0 && Array.isArray(r.log.improvement) && r.log.improvement[0] === rule
    && /tier 0 \(improvement: /.test(r.summary) && others(r.files).length === 0;
  const high = runCase("side-high-low-spike", [...base, 2], configFor("high"));
  check("side high, a point below 3σ: improvement, tier 0, no file", improvement(high, "rule 1"), `${high.summary} ${JSON.stringify(high.log)}`);
  const highUp = runCase("side-high-high-spike", [...base, 20], configFor("high"));
  check("side high, a point above 3σ: tier 3", highUp.log.tier === 3 && !highUp.log.improvement?.length, highUp.summary);
  const highRun = runCase("side-high-low-run", [...base, 8.4, 8.4, 11], configFor("high"));
  check("side high, 2 of 3 below 2σ: improvement by rule 2", improvement(highRun, "rule 2"), `${highRun.summary} ${JSON.stringify(highRun.log)}`);
  const low = runCase("side-low-high-spike", [...base, 20], configFor("low"));
  check("side low, a point above 3σ: improvement, tier 0, no file", improvement(low, "rule 1"), `${low.summary} ${JSON.stringify(low.log)}`);
  const lowDown = runCase("side-low-low-spike", [...base, 2], configFor("low"));
  check("side low, a point below 3σ: tier 3", lowDown.log.tier === 3, lowDown.summary);
  const both = runCase("side-both-low-spike", [...base, 2], configFor("both"));
  check("side both, a point below 3σ: tier 3", both.log.tier === 3 && !both.log.improvement?.length, both.summary);
}

// 10. The git series: first-parent merges named "Merge pull request #N", each measured from the oldest
// author date in ^1..^2 to the merge's committer date. A shallow clone is skipped.
{
  let gitSeries;
  try { ({ gitSeries } = require("./check-bands")); } catch { /* checked below */ }
  if (typeof gitSeries !== "function") {
    check("git series: gitSeries(cwd) is exported", false, "not exported");
  } else {
    const repo = path.join(tmp, "repo");
    fs.mkdirSync(repo);
    // Neutral git: no user or system config, a fixed identity, and fixed dates per commit.
    const neutral = { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "test@example.invalid",
      GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "test@example.invalid", TZ: "UTC" };
    const g = (args, author, committer = author, cwd = repo) => execFileSync("git", args, {
      cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, ...neutral, ...(author ? { GIT_AUTHOR_DATE: author, GIT_COMMITTER_DATE: committer } : {}) },
    });
    let n = 0;
    const commit = (author, committer) => { fs.writeFileSync(path.join(repo, `f${++n}.txt`), `${n}\n`); g(["add", "."]); g(["commit", "-q", "-m", `change ${n}`], author, committer); };
    const merge = (branch, subject, date) => g(["merge", "-q", "--no-ff", "-m", subject, branch], date);
    g(["init", "-q", "-b", "main"]);
    commit("2026-01-01T00:00:00Z");
    // PR 1: the oldest commit's author date (Jan 2 00:00) is 12 hours before its committer date. 24 hours.
    g(["checkout", "-q", "-b", "pr1"]);
    commit("2026-01-02T00:00:00Z", "2026-01-02T12:00:00Z");
    commit("2026-01-02T06:00:00Z");
    // PR 2 branches from the first commit, before PR 1 merged: that commit is in ^1, so it does not count. 18 hours.
    g(["checkout", "-q", "-b", "pr2", "main"]);
    commit("2026-01-02T12:00:00Z");
    g(["checkout", "-q", "main"]);
    merge("pr1", "Merge pull request #1 from someone/pr1", "2026-01-03T00:00:00Z");
    merge("pr2", "Merge pull request #2 from someone/pr2", "2026-01-03T06:00:00Z");
    // A merge with another name, and a direct commit: neither is a point.
    g(["checkout", "-q", "-b", "feature"]);
    commit("2026-01-04T00:00:00Z");
    g(["checkout", "-q", "main"]);
    merge("feature", "Merge branch 'feature'", "2026-01-05T00:00:00Z");
    commit("2026-01-05T12:00:00Z");
    // PR 3: 1.5 hours.
    g(["checkout", "-q", "-b", "pr3"]);
    commit("2026-01-06T00:00:00Z");
    g(["checkout", "-q", "main"]);
    merge("pr3", "Merge pull request #3 from someone/pr3", "2026-01-06T01:30:00Z");

    const saved = {};
    for (const k of Object.keys(neutral)) { saved[k] = process.env[k]; process.env[k] = neutral[k]; }
    let s, shallow;
    try {
      s = gitSeries(repo);
      const clone = path.join(tmp, "shallow");
      g(["clone", "-q", "--depth", "2", `file://${repo}`, clone], null, null, tmp);
      shallow = gitSeries(clone);
    } finally {
      for (const k of Object.keys(neutral)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
    }
    const values = (s.points || []).map((p) => p.value);
    check("git series: the three pull request merges, in order", values.join() === "24,18,1.5", `${JSON.stringify(s)}`);
    check("git series: labels name the pull request and the merge date",
      (s.points || []).map((p) => p.label).join() === "#1 2026-01-03,#2 2026-01-03,#3 2026-01-06", JSON.stringify(s.points));
    check("git series: a shallow clone is skipped", shallow && /shallow/.test(shallow.skip || "") && !shallow.points, JSON.stringify(shallow));
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.name}${r.ok || !r.detail ? "" : `: ${r.detail}`}`);
const passed = results.filter((r) => r.ok).length;
console.log(`bands tests: ${passed}/${results.length} ok`);
process.exitCode = passed === results.length ? 0 : 1;
