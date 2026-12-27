// node tools/measures.js [--since <yyyy-mm-dd>] [--json]
// Prints the stage measures (S-00.5) as a markdown report, read from git history and the files in git:
// intent, spec and plan files, CLAUDE.md, merge and release commits, fix commits and the loop entries.
// It reads no network and no GitHub API, so a measure that needs PR or CI data says "not measured".
// On a shallow clone it skips what needs full history and says so. It is a report: it always exits 0.
// docs/project/measures.md names each stage's indicators and where they come from.
const fs = require("fs");
const path = require("path");
const { root, tryGit, lines, readText: read } = require("./lib");
const { intentStatus, linkedIntents } = require("./check-intent");
const { linkedSpecs } = require("./check-spec");

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const since = args.includes("--since") ? args[args.indexOf("--since") + 1] : "";
// A date-only --since in git means that date at the current time of day, so name midnight.
const sinceArg = since ? [`--since=${since}T00:00:00`] : [];
const shallow = tryGit(["rev-parse", "--is-shallow-repository"]) === "true";
const SHALLOW = "not measured: shallow clone, the history is cut off (run git fetch --unshallow)";
const hours = (a, b) => Math.round(((new Date(b) - new Date(a)) / 36e5) * 10) / 10;
const minutes = (a, b) => Math.round((new Date(b) - new Date(a)) / 6e4);
const day = (iso) => (iso || "").slice(0, 10);
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };

// The first commit that added a file: { sha, date, author }, or null when the file is not committed.
function firstCommit(file) {
  const out = lines(tryGit(["log", "--diff-filter=A", "--format=%H%x09%cI%x09%an", "--", file])).pop();
  if (!out) return null;
  const [sha, date, author] = out.split("\t");
  return { sha, date, author };
}

// The first word after a "## Status" heading, or after an inline "Status:" (the form before 261025).
function legacyStatus(text) {
  const m = text.match(/^## Status\s*\n+([^\n]+)/m) || text.match(/^Status:\s*([^\n]+)/m);
  return m ? m[1].trim().split(/[\s.,;:]/)[0] : "none";
}

// { word, day }: the fixed Status line that tools/check-intent.js checks, or the older free text
// (word only, no day) when the line is not in the fixed form.
function status(text) {
  const s = intentStatus(text);
  return s.word !== "none" ? s : { word: legacyStatus(text) };
}

// Commits to an intent file after the commit that first marked it Accepted, and before `end` (the
// first commit of a plan that links it; HEAD when no plan does). null when it was never Accepted.
function editsAfterAcceptance(file, end) {
  const history = lines(tryGit(["log", "--reverse", "--format=%H%x09%cI", "--", file])).map((l) => l.split("\t"));
  const at = history.findIndex(([sha]) => status(tryGit(["show", `${sha}:${file}`])).word === "Accepted");
  if (at < 0) return null;
  return history.slice(at + 1).filter(([, date]) => !end || new Date(date) < new Date(end)).length;
}

// The backticked paths in a plan's "Files to change" section (same rule as tools/check-plan-diff.js).
function listedPaths(plan) {
  const section = (plan.match(/^## Files to change[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m) || [])[1] || "";
  return (section.match(/`[^`\s]+`/g) || []).map((t) => t.slice(1, -1)).filter((n) => n.includes("/") || /\.[a-z0-9]+$/i.test(n));
}

function docFiles(dir) {
  return fs.readdirSync(path.join(root, dir)).filter((f) => /\.md$/.test(f) && !["TEMPLATE.md", "README.md"].includes(f)).map((f) => `${dir}/${f}`);
}

const inRange = (c) => c && (!since || day(c.date) >= since);

// The merged pull requests, oldest first: { sha, date, pr, commits }. GitHub leaves a "Merge pull request #N" commit,
// or, after a squash, one ordinary commit that ends in "(#N)". `commits` is what each one brought in, oldest first.
function prMerges() {
  return lines(tryGit(["log", "--first-parent", "--reverse", "--format=%H%x09%cI%x09%P%x09%s", ...sinceArg])).flatMap((l) => {
    const [sha, date, parents, subject] = l.split("\t"), two = parents.includes(" ");
    const pr = subject.match(two ? /^Merge pull request #(\d+)/ : /\(#(\d+)\)$/);
    if (!pr) return [];
    return [{ sha, date, pr: Number(pr[1]), squash: !two, commits: two ? lines(tryGit(["rev-list", "--reverse", `${sha}^1..${sha}^2`])) : [sha] }];
  });
}

// The first commit of this repository brought in files whose own history is older. Their times and merges are not known.
const START = shallow ? [] : lines(tryGit(["rev-list", "--max-parents=0", "HEAD"]));
const OLDER = "older than this history";
const older = (first) => Boolean(first) && START.includes(first.sha);

// planRows gives, for each intent a plan links, the earliest first commit of such a plan.
function planMeasure(rows) {
  const firstLink = {};
  for (const r of rows) for (const i of r.intents || []) if (r.first && (!firstLink[i] || new Date(r.first.date) < new Date(firstLink[i]))) firstLink[i] = r.first.date;
  const intents = docFiles("docs/intent").map((file) => {
    const s = status(read(file));
    const edits = shallow ? null : editsAfterAcceptance(file, firstLink[file]);
    return { file, first: firstCommit(file), status: s.word, day: s.day, edits, linked: Boolean(firstLink[file]) };
  }).filter((r) => !since || inRange(r.first));
  const accepted = intents.filter((r) => r.status === "Accepted");
  const rejected = intents.filter((r) => r.status === "Rejected").length;
  const values = { "intent files": intents.length, "accepted": `${accepted.length} of ${intents.length}`, "rejected": rejected };
  const notMeasured = ["time from first idea to intent: the idea is in chat, not in git"];
  if (shallow) notMeasured.push(`edits after acceptance: ${SHALLOW}`);
  else values["edits after acceptance, before the first linked plan"] = accepted.reduce((n, r) => n + (r.edits || 0), 0);
  return {
    stage: "Plan", spec: "S-01.4",
    values,
    rows: intents.map((r) => ({ file: r.file, "first commit": shallow ? "shallow clone" : r.first ? day(r.first.date) : "not committed",
      author: r.first && !shallow ? r.first.author : "", status: r.status, "status day": r.day || "",
      "edits after acceptance": r.edits == null ? "" : `${r.edits}${r.linked ? "" : " (no plan links it yet)"}` })),
    notMeasured,
  };
}

// One row per plan file, shared by the Design and Build measures.
function planRows(merges) {
  return docFiles("docs/plan").map((file) => {
    const text = read(file);
    const first = firstCommit(file);
    const row = { file, first, intents: linkedIntents(text), specs: linkedSpecs(text), older: older(first) };
    if (!first || shallow) return row;
    row.rework = Number(tryGit(["rev-list", "--count", `${first.sha}..HEAD`, "--", file]) || 0);
    if (row.older) return row;
    // Hours from the first intent the ## Intent section names (anywhere in the section).
    const intentFirst = row.intents.length ? firstCommit(row.intents[0]) : null;
    if (intentFirst && !older(intentFirst)) row.intentHours = hours(intentFirst.date, first.date);
    const others = listedPaths(text).filter((p) => !p.startsWith("docs/plan/"));
    const follow = others.length ? lines(tryGit(["log", "--reverse", "--format=%cI", `${first.sha}..HEAD`, "--", ...others]))[0] : "";
    row.followMinutes = follow ? minutes(first.date, follow) : null;
    // After a squash, the plan and the merge are one commit, so the time between them is lost.
    const merge = merges.find((m) => m.commits.includes(first.sha));
    if (merge) row.merge = { pr: merge.pr, minutes: merge.squash ? null : minutes(first.date, merge.date) };
    return row;
  }).filter((r) => !since || inRange(r.first));
}

// One row per spec file: the hours from its linked intent's first commit to its own, and the commits
// to the spec dated after the first commit of a plan whose ## Spec names it.
function specRows(rows) {
  const firstPlan = {};
  for (const r of rows) for (const s of r.specs || []) if (r.first && (!firstPlan[s] || new Date(r.first.date) < new Date(firstPlan[s]))) firstPlan[s] = r.first.date;
  return docFiles("docs/spec").map((file) => {
    const first = firstCommit(file);
    const row = { file, first, older: older(first) };
    if (!first || shallow || row.older) return row;
    const intent = linkedIntents(read(file))[0];
    const intentFirst = intent ? firstCommit(intent) : null;
    if (intentFirst && !older(intentFirst)) row.intentHours = hours(intentFirst.date, first.date);
    if (firstPlan[file]) row.afterPlan = lines(tryGit(["log", "--format=%cI", "--", file])).filter((d) => new Date(d) > new Date(firstPlan[file])).length;
    return row;
  }).filter((r) => !since || inRange(r.first));
}

function designMeasure(rows) {
  const specs = specRows(rows);
  if (shallow) return { stage: "Design", spec: "S-02.5", values: { "plan files": rows.length, "spec files": specs.length }, notMeasured: [SHALLOW] };
  const linked = rows.filter((r) => r.intentHours !== undefined);
  const specLinked = specs.filter((r) => r.intentHours !== undefined);
  return {
    stage: "Design", spec: "S-02.5",
    values: { "plan files": rows.length, "plans that link an intent": rows.filter((r) => r.intents.length).length, "median hours, intent to plan": median(linked.map((r) => r.intentHours)) ?? "none",
      "spec files": specs.length, "median hours, intent to spec": median(specLinked.map((r) => r.intentHours)) ?? "none" },
    rows: rows.map((r) => ({ file: r.file, "first commit": r.first ? day(r.first.date) : "not committed", "hours from intent": r.intentHours ?? (r.older || r.intents.length ? OLDER : "no intent"), "plan rework commits": r.rework ?? "" })),
    specRows: specs.map((r) => ({ file: r.file, "first commit": r.first ? day(r.first.date) : "not committed", "hours from intent": r.intentHours ?? OLDER,
      "spec commits after the first plan commit": r.afterPlan ?? (r.older ? OLDER : "no plan links it yet") })),
    notMeasured: [],
  };
}

function buildMeasure(rows) {
  const claude = lines(tryGit(["log", "--format=%cI", ...sinceArg, "--", "CLAUDE.md"]));
  const length = read("CLAUDE.md").replace(/\n$/, "").split("\n").length;
  const values = shallow ? { "CLAUDE.md lines": length } : { "CLAUDE.md commits": claude.length, "CLAUDE.md last changed": day(claude[0]) || "none", "CLAUDE.md lines": length };
  if (length > 60) values["one-page rule"] = `WARN: ${length} lines, above 60`;
  const out = { stage: "Build", spec: "S-03.10, S-03.3", values, notMeasured: ["share merged from the first pass: review rounds live on GitHub, not in git"] };
  if (shallow) { out.notMeasured.push(SHALLOW); return out; }
  values["median minutes, plan to first listed file"] = median(rows.filter((r) => r.followMinutes != null).map((r) => r.followMinutes)) ?? "none";
  values["median minutes, plan to merged PR"] = median(rows.filter((r) => r.merge && r.merge.minutes != null).map((r) => r.merge.minutes)) ?? "none";
  out.rows = rows.map((r) => ({ file: r.file, "minutes to first listed file": r.followMinutes ?? (r.older ? "" : "no follow-up commit"),
    "merged PR": r.merge ? `#${r.merge.pr}` : r.older ? OLDER : "not merged by a PR", "minutes to merge": r.merge ? r.merge.minutes ?? "lost in the squash" : "" }));
  return out;
}

// Best effort: a fix commit that changed apps/kit/src/ (src/ until 23 December 2026), and whether tests/ changed in it or earlier in its PR.
function testMeasure(merges) {
  const out = { stage: "Test", spec: "S-04.7", values: {}, notMeasured: ["pass rate and first-pass CI success: CI results live on GitHub, not in git"] };
  if (shallow) { out.notMeasured.push(SHALLOW); return out; }
  const files = (sha) => lines(tryGit(["show", "--format=", "--name-only", sha]));
  const prOf = new Map();
  for (const m of merges) m.commits.forEach((c, i, all) => prOf.set(c, all.slice(0, i + 1)));
  const fixes = lines(tryGit(["log", "--no-merges", "--format=%H%x09%s", ...sinceArg])).map((l) => l.split("\t"))
    .filter(([, s]) => /^fix(\([^)]*\))?!?:/.test(s)).filter(([sha]) => files(sha).some((f) => /^(apps\/kit\/)?src\//.test(f)));
  const first = fixes.filter(([sha]) => (prOf.get(sha) || [sha]).some((c) => files(c).some((f) => f.startsWith("tests/"))));
  out.values["fix commits that changed apps/kit/src/"] = fixes.length;
  out.values["of those, tests/ changed in the same commit or earlier in the PR"] = first.length;
  out.values.note = "best effort: it reads commit order, not whether the test failed first";
  return out;
}

function isoWeek(iso) {
  const d = new Date(iso);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const week = Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

// Releases by version: a "release: v<n>" commit wins over a "(v<n>)" mention; otherwise the oldest.
function releases() {
  const byVersion = new Map();
  for (const l of lines(tryGit(["log", "--reverse", "--format=%H%x09%cI%x09%s", ...sinceArg]))) {
    const [sha, date, subject] = l.split("\t");
    const m = subject.match(/^release: v(\d+)/) || subject.match(/\(v(\d+)\)/);
    if (!m) continue;
    const known = byVersion.get(m[1]);
    if (!known || (/^release:/.test(subject) && !/^release:/.test(known.subject))) byVersion.set(m[1], { version: Number(m[1]), sha: sha.slice(0, 7), date, subject });
  }
  return [...byVersion.values()].sort((a, b) => a.version - b.version);
}

function deployMeasure(merges) {
  const values = {};
  const notMeasured = ["gate wait time and DORA lead time: PR review times live on GitHub; the hook log is read by hand"];
  const rel = shallow ? [] : releases();
  if (shallow) notMeasured.push(SHALLOW);
  else {
    const perWeek = {};
    merges.forEach((m) => { perWeek[isoWeek(m.date)] = (perWeek[isoWeek(m.date)] || 0) + 1; });
    const gaps = rel.slice(1).map((r, i) => (new Date(r.date) - new Date(rel[i].date)) / 864e5);
    Object.assign(values, { "merged PRs": merges.length, "merged PRs per ISO week": perWeek, "releases": rel.length,
      "median days between releases": gaps.length ? Math.round(median(gaps) * 10) / 10 : "none" });
  }
  // Version-log entries start "## v<n> (yyyy-mm-dd"; a rollback is counted as a line that mentions it.
  const entries = read("docs/project/version-log.md").split(/^## v\d+/m).slice(1)
    .filter((e) => !since || !/^ \((\d{4}-\d{2}-\d{2})/.test(e) || e.match(/^ \((\d{4}-\d{2}-\d{2})/)[1] >= since);
  if (entries.length) values["version-log lines that mention rollback"] = entries.join("").split("\n").filter((l) => /rollback/i.test(l)).length;
  else notMeasured.push("rollbacks: docs/project/version-log.md has no \"## v<n>\" entries to read");
  return { stage: "Deploy", spec: "S-05.7", values, rows: rel.map((r) => ({ version: `v${r.version}`, date: day(r.date), commit: r.sha })), notMeasured };
}

// Loop entries ("## " headings) and the end state named by each "Open:" line.
function maintainMeasure() {
  const parts = read("docs/project/loop-learnings.md").split(/^## /m).slice(1).filter((p) => {
    const m = p.match(/^(\d{2})(\d{2})(\d{2})|^(\d{4}-\d{2}-\d{2})/);
    return !since || !m || (m[4] || `20${m[1]}-${m[2]}-${m[3]}`) >= since;
  });
  const open = parts.join("\n").split("\n").filter((l) => /\bOpen:/.test(l));
  const count = (re) => open.filter((l) => re.test(l)).length;
  return {
    stage: "Maintain", spec: "S-06.6",
    values: { "loop entries": parts.length, "Open lines": open.length, "lines that name becomes an intent": count(/becomes an intent:/),
      "lines that name closed": count(/closed:/), "lines that say none": count(/Open:\*{0,2}\s*none\b/) },
    notMeasured: ["breach-to-intent and finding-to-patch time: there is no monitor or scan history in git yet"],
  };
}

function render(report) {
  const out = [`# Stage measures${since ? ` since ${since}` : ""}`, "", `Read from git at ${tryGit(["rev-parse", "--short", "HEAD"]) || "unknown"}.${shallow ? " Shallow clone: history measures are skipped." : ""}`];
  for (const m of report) {
    out.push("", `## ${m.stage} (${m.spec})`);
    for (const [k, v] of Object.entries(m.values)) out.push(`- ${k}: ${typeof v === "object" ? Object.entries(v).map(([w, n]) => `${w} ${n}`).join(", ") || "none" : v}`);
    m.notMeasured.forEach((n) => out.push(`- not measured: ${n.replace(/^not measured: /, "")}`));
    for (const table of [m.rows, m.specRows]) {
      if (!table || !table.length) continue;
      const keys = Object.keys(table[0]);
      out.push("", `| ${keys.join(" | ")} |`, `|${keys.map(() => "---").join("|")}|`, ...table.map((r) => `| ${keys.map((k) => r[k]).join(" | ")} |`));
    }
  }
  return out.join("\n");
}

function main() {
  if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) return console.log("measures: --since needs a date as yyyy-mm-dd");
  if (!tryGit(["rev-parse", "HEAD"])) return console.log("measures: not a git checkout, nothing to read");
  const merges = shallow ? [] : prMerges();
  const rows = planRows(merges);
  const report = [planMeasure(rows), designMeasure(rows), buildMeasure(rows), testMeasure(merges), deployMeasure(merges), maintainMeasure()];
  console.log(asJson ? JSON.stringify({ since: since || null, shallow, stages: report }, null, 2) : render(report));
}

try { main(); } catch (e) { console.log(`measures: stopped early: ${e.message}`); }
process.exitCode = 0;
