// node tools/flow.js                 prints the stage map: where a change waits, from docs/sdlc/flow.json and docs/incidents/
// node tools/flow.js --write         writes it to docs/sdlc/stage-map.md
// node tools/flow.js --check         fails when that file, or an incident record, no longer agrees with the numbers
// node tools/flow.js --collect       reads the pull requests again with `gh api` and writes docs/sdlc/flow.json
// node tools/flow.js --since 2026-12-24   the target numbers for what is new since that day, to compare with the ones before
// node tools/flow.js --self-test
// The stages and their start and end points are those of the article "The path to an AI-native SDLC".
// Only --collect calls GitHub. It keeps numbers, times and paths, never the text of a comment or a log.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { root, tryGit, lines } = require("./lib");

const DATA = path.join(root, "docs", "sdlc", "flow.json");
const MAP = path.join(root, "docs", "sdlc", "stage-map.md");
const INCIDENTS = path.join(root, "docs", "incidents");
const REPO = "pablomzz/portfolio";
const HERE = 1000; // Numbers start again in this repository: its #1 is 1001 in flow.json, and #1 to #83 are from the private one.

const ms = (iso) => Date.parse(iso);
const hours = (from, to) => (ms(to) - ms(from)) / 3600000;
const sorted = (list) => [...list].sort((a, b) => a - b);
function median(list) {
  const v = sorted(list), mid = Math.floor(v.length / 2);
  return v.length === 0 ? null : v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}
const share = (part, all) => (all ? Math.round((100 * part) / all) + "%" : "none");
// 0.05 h -> "3 min", 5.25 -> "5.3 h", 672 -> "28 days"
function span(h) {
  if (h === null) return "no data";
  const abs = Math.abs(h), sign = h < 0 ? "minus " : "";
  if (abs < 1) return `${sign}${Math.round(abs * 60)} min`;
  if (abs < 48) return `${sign}${(Math.round(abs * 10) / 10).toFixed(1)} h`;
  return `${sign}${Math.round(abs / 24)} days`;
}

// ---- Incident records ----
const TIMES = ["Detected", "Fix live", "Signal went to"];
function incidentOf(file, text) {
  const line = (key) => (text.match(new RegExp(`^- ${key}: (.+)$`, "m")) || [])[1]?.trim();
  const [detected, fixed, signal] = TIMES.map(line);
  const status = (text.split(/^## Status$/m)[1] || "").trim().split("\n")[0];
  return { file, title: (text.match(/^# Incident: (.+)$/m) || [])[1], detected, fixed, signal, status };
}
const readIncidents = (dir = INCIDENTS) => fs.readdirSync(dir).filter((f) => /^\d{6}-.*\.md$/.test(f)).sort()
  .map((f) => incidentOf(f, fs.readFileSync(path.join(dir, f), "utf8")));
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/;
function incidentProblems(list) {
  return list.flatMap((i) => {
    const bad = [];
    if (!ISO.test(i.detected || "")) bad.push(`${i.file}: "- Detected:" needs a UTC time such as 2026-12-23T03:00Z`);
    if (!ISO.test(i.fixed || "") && i.fixed !== "open") bad.push(`${i.file}: "- Fix live:" needs a UTC time, or the word open`);
    if (!i.signal) bad.push(`${i.file}: "- Signal went to:" is empty`);
    if ((i.fixed === "open") !== /^Open\b/.test(i.status)) bad.push(`${i.file}: "Fix live" and the Status do not agree`);
    if (ISO.test(i.detected || "") && ISO.test(i.fixed || "") && hours(i.detected, i.fixed) < 0) bad.push(`${i.file}: the fix is earlier than the detection`);
    return bad;
  });
}

// ---- The map ----
// A release can go live before its pull request is merged. It counts once the merge has a time.
const shipped = (data) => data.releases.map((r) => ({ ...r, pull: data.prs.find((p) => p.n === r.pr) })).filter((r) => r.pull?.merged);

// An open incident has waited until the day the numbers were read, so it counts with its age so far.
function stages(data, incidents) {
  const merged = data.prs.filter((p) => p.merged);
  const green = merged.filter((p) => p.green);
  const asks = data.asks.map((a) => ({ ...a, ...data.prs.find((p) => p.n === a.pr) }));
  const row = (stage, from, list, source) => ({ stage, from, n: list.length, median: median(list), slowest: list.length ? Math.max(...list) : null, source });
  return [
    row("Plan and design", "request in chat → plan committed", asks.filter((a) => a.planned).map((a) => hours(a.request, a.planned)), "chat times, git"),
    row("Plan to pull request", "request in chat → pull request opened", asks.map((a) => hours(a.request, a.opened)), "chat times, GitHub"),
    row("Deploy: checks", "checks start → last check ends, on the last commit", green.map((p) => hours(p.started, p.green)), "GitHub Actions"),
    row("Deploy: review", "checks end → merged by the owner", green.map((p) => Math.max(0, hours(p.green, p.merged))), "GitHub"),
    row("Deploy: release", "merged → live", shipped(data).map((r) => hours(r.pull.merged, r.live)), "GitHub, version of the page"),
    row("Maintain", "problem detected → fix live", incidents.map((i) => hours(i.detected, i.fixed === "open" ? data.read : i.fixed)), "`docs/incidents/`"),
  ];
}

function report(data, incidents) {
  const merged = data.prs.filter((p) => p.merged);
  const whole = merged.map((p) => hours(p.opened, p.merged));
  const rows = stages(data, incidents);
  const worst = rows.reduce((a, b) => (b.median > a.median ? b : a));
  const repaired = new Set(data.repairs.map((r) => r.pr));
  const live = shipped(data), early = live.filter((r) => r.pull.green && hours(r.pull.green, r.live) < 0), later = data.releases.length - live.length;
  const open = incidents.filter((i) => i.fixed === "open").length;
  return [
    "# Where a change waits",
    "",
    "`node tools/flow.js --write` makes this page from `docs/sdlc/flow.json` and the incident records. Do not edit it by hand: `npm run check:flow` compares them.",
    "",
    `Read on ${data.read.slice(0, 10)}. ${merged.length} merged pull requests, from ${merged[0].opened.slice(0, 10)} to ${merged.at(-1).merged.slice(0, 10)}.`,
    "",
    "| Stage | From → to | Sample | Median wait | Longest | Source |",
    "|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.stage}${r === worst ? " **(slowest)**" : ""} | ${r.from} | ${r.n} | ${span(r.median)} | ${span(r.slowest)} | ${r.source} |`),
    "",
    "## The two numbers of the target",
    "",
    `- **Speed:** a pull request takes ${span(median(whole))} from opened to merged (median of ${whole.length}). The checks are about ${share(rows[2].median, median(whole))} of that.`,
    `- **Quality:** ${repaired.size} of ${merged.length} merged pull requests (${share(repaired.size, merged.length)}) needed a repair in a later one. None was reverted after its merge.`,
    "",
    "## What else the numbers show",
    "",
    `- **From commit to pull request:** ${span(median(merged.map((p) => hours(p.first, p.opened))))} from the first commit to the opened pull request (median of ${merged.length}). This is not the time to write the code. An agent commits after it writes, so the writing before the first commit is not in it.`,
    `- **Reviews:** ${merged.filter((p) => p.asked).length} of ${merged.length} pull requests asked for a review on GitHub. ${merged.filter((p) => p.reviews).length} got one.`,
    `- **Releases:** ${early.length} of ${live.length} changes were live before the checks of their pull request had finished.${later ? ` ${later} more went live and ${later === 1 ? "its pull request is" : "their pull requests are"} not merged yet.` : ""}`,
    `- **Incidents:** ${incidents.length} have a record, and ${open} ${open === 1 ? "is" : "are"} open. An open one counts with its age on the day of reading.`,
    "",
    "## The incidents",
    "",
    "| Incident | Detected | Wait until the fix was live | The signal went to |",
    "|---|---|---|---|",
    ...incidents.map((i) => `| [${i.title}](../incidents/${i.file}) | ${i.detected.slice(0, 10)} | ${i.fixed === "open" ? `open, ${span(hours(i.detected, data.read))} so far` : span(hours(i.detected, i.fixed))} | ${i.signal} |`),
    "",
    "## The repairs",
    "",
    "Each line is a judgement, made by reading both changes. `docs/sdlc/flow.json` holds the list.",
    "",
    "| Pull request | Repaired in | What was wrong |",
    "|---|---|---|",
    ...data.repairs.map((r) => `| #${r.pr} | #${r.in} | ${r.what} |`),
    "",
    "## Limits of these numbers",
    "",
    "- One person decides and Claude builds, so a queue between teams does not exist here.",
    "- The start of the writing is not recorded, only the request in chat. Those times were noted for few pull requests.",
    "- The incidents are few, and each new record moves their median. A record of the same day as its problem makes it look faster. So read the table of incidents, not only the median.",
    "- The wait of an idea before its request in chat is not recorded.",
    "- A night counts as a wait. The longest reviews are nights.",
    "- The times of the requests and of the pages were copied by hand into `docs/sdlc/flow.json`.",
    "",
  ].join("\n");
}

// The target numbers for what is new since a day. A pull request counts by the day of its merge, so one that waited open
// is not left out. Each one gets the same days to show a defect, and the numbers before get the same rule.
const ENOUGH = { prs: 10, incidents: 5 }, DAYS = 7;
function since(data, incidents, day) {
  const from = ms(day + "T00:00Z");
  const all = data.prs.filter((p) => p.merged), merged = all.filter((p) => ms(p.merged) >= from);
  const fresh = incidents.filter((i) => ms(i.detected) >= from);
  const opened = (n) => data.prs.find((p) => p.n === n).opened;
  const soon = (p) => data.repairs.some((r) => r.pr === p.n && hours(p.merged, opened(r.in)) <= DAYS * 24);
  const judged = (list) => list.filter((p) => hours(p.merged, data.read) >= DAYS * 24);
  const part = (list) => `${list.filter(soon).length} of ${list.length} pull requests (${share(list.filter(soon).length, list.length)})`;
  const old = all.filter((p) => ms(p.merged) < from), fair = judged(merged);
  // GitHub does not say what a pull request repaired. With no reading by a person or a session, 0 repairs would mean nothing.
  const unread = all.filter((p) => !data.repairsRead || ms(p.merged) > ms(data.repairsRead)).length;
  const say = (n, least, text) => (n < least ? `too few to say (${n}, and it needs ${least})` : text);
  return [
    `New since ${day}, read on ${data.read.slice(0, 10)}:`,
    `- Speed: ${say(merged.length, ENOUGH.prs, `${span(median(merged.map((p) => hours(p.opened, p.merged))))} from opened to merged, median of ${merged.length} pull requests`)}${old.length ? `. Before: ${span(median(old.map((p) => hours(p.opened, p.merged))))}, of ${old.length}` : ""}`,
    `- Quality: ${unread ? `not known yet. Read the ${unread} pull requests merged after ${data.repairsRead || "the start"}, add what they repaired to flow.json, and set repairsRead` : say(fair.length, ENOUGH.prs, `${part(fair)} needed a repair within ${DAYS} days`)}${judged(old).length ? `. Before: ${part(judged(old))}` : ""}`,
    `- Maintain: ${say(fresh.length, ENOUGH.incidents, `${span(median(fresh.map((i) => hours(i.detected, i.fixed === "open" ? data.read : i.fixed))))} from detected to fixed, median of ${fresh.length} incidents`)}`,
  ].join("\n");
}

// ---- Reading GitHub ----
const gh = (url) => JSON.parse(execFileSync("gh", ["api", url], { encoding: "utf8", maxBuffer: 1 << 28 }));
function ghAll(url, pick = (x) => x) {
  const out = [];
  for (let page = 1; ; page++) {
    const part = pick(gh(`${url}${url.includes("?") ? "&" : "?"}per_page=100&page=${page}`));
    out.push(...part);
    if (part.length < 100) return out;
  }
}
const minute = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) + "Z" : null);
// The parts of the repository that a list of files touches, as short names.
const areasOf = (files) => [...new Set(files.map((f) => (/^apps\/[^/]+\//.test(f) ? f.split("/").slice(0, 2).join("/") : f.includes("/") ? f.split("/")[0] : "(root)")))].sort();

function collect(old) {
  const runs = ghAll(`repos/${REPO}/actions/runs?event=pull_request`, (r) => r.workflow_runs)
    .filter((r) => r.status === "completed" && r.conclusion !== "cancelled");
  const comments = ghAll(`repos/${REPO}/issues/comments`);
  const prs = ghAll(`repos/${REPO}/pulls?state=all&sort=created&direction=asc`).map((pr) => {
    const known = old.prs.find((p) => p.n === HERE + pr.number && p.merged);
    if (known) return known; // a merged pull request does not change
    const commits = ghAll(`repos/${REPO}/pulls/${pr.number}/commits`);
    const files = ghAll(`repos/${REPO}/pulls/${pr.number}/files`);
    const reviews = ghAll(`repos/${REPO}/pulls/${pr.number}/reviews`);
    const mine = runs.filter((r) => r.head_sha === pr.head.sha);
    const inPr = new Set(commits.map((c) => c.sha));
    return {
      n: HERE + pr.number,
      first: minute(commits.map((c) => c.commit.author.date).sort()[0]),
      opened: minute(pr.created_at),
      started: minute(mine.map((r) => r.run_started_at).sort()[0]),
      green: minute(mine.map((r) => r.updated_at).sort().at(-1)),
      merged: minute(pr.merged_at),
      files: files.length,
      added: files.reduce((sum, f) => sum + f.additions, 0),
      red: runs.filter((r) => inPr.has(r.head_sha) && r.conclusion === "failure").length,
      asked: comments.some((c) => c.issue_url.endsWith(`/${pr.number}`) && /^@claude review/.test(c.body)),
      reviews: reviews.length + comments.filter((c) => c.issue_url.endsWith(`/${pr.number}`) && /^Findings: important=/m.test(c.body)).length,
      areas: areasOf(files.map((f) => f.filename)),
    };
  });
  return { ...old, read: minute(new Date()), prs: [...old.prs.filter((p) => p.n < HERE), ...prs] };
}

// One line for each record, so a diff shows what changed.
const pack = (data) => "{\n" + Object.entries(data).map(([key, value]) => `${JSON.stringify(key)}: ${Array.isArray(value) ? "[\n" + value.map((v) => " " + JSON.stringify(v)).join(",\n") + "\n]" : JSON.stringify(value)}`).join(",\n") + "\n}\n";

function dataProblems(data) {
  const known = new Set(data.prs.map((p) => p.n)), bad = [];
  for (const [key, list] of [["asks", data.asks.map((a) => a.pr)], ["releases", data.releases.map((r) => r.pr)], ["repairs", data.repairs.flatMap((r) => [r.pr, r.in])]]) {
    for (const n of list) if (!known.has(n)) bad.push(`flow.json: ${key} names #${n}, which is not in prs`);
  }
  for (const r of data.repairs) if (r.in <= r.pr) bad.push(`flow.json: #${r.in} cannot repair the later #${r.pr}`);
  // Merge commits in git must all be in the data, up to the day of reading. A shallow clone has none to compare.
  for (const l of lines(tryGit(["log", "--first-parent", `--until=${data.read}`, "--format=%s"]))) {
    const n = HERE + Number((l.match(/^Merge pull request #(\d+) /) || [])[1]);
    if (n && !data.prs.some((p) => p.n === n && p.merged)) bad.push(`flow.json: #${n} is merged in git and not here; run --collect`);
  }
  return bad;
}

function selfTest() {
  const pr = (n, opened, green, merged) => ({ n, first: opened, opened, started: opened, green, merged, asked: false, reviews: 0 });
  const data = {
    read: "2026-01-10T00:00Z", repairsRead: "2026-12-31T00:00Z",
    prs: [pr(1, "2026-01-01T00:00Z", "2026-01-01T00:20Z", "2026-01-01T00:30Z"), pr(2, "2026-01-02T00:00Z", "2026-01-02T00:20Z", "2026-01-02T00:50Z")],
    asks: [], releases: [{ pr: 1, live: "2026-01-01T00:10Z" }], repairs: [{ pr: 1, in: 2, what: "x" }],
  };
  const text = (fixed, status) => `# Incident: a\n- Detected: 2026-01-01T00:00Z\n- Fix live: ${fixed}\n- Signal went to: an issue\n\n## Status\n${status}\n`;
  const open = incidentOf("260101-a.md", text("open", "Open. Later.")), closed = incidentOf("260101-b.md", text("2026-01-03T00:00Z", "Closed"));
  const map = report(data, [open]), ten = [5, 6, 7, 8, 9].flatMap((n) => [n, n + 10]).map((n) => pr(n, `2026-01-0${n % 10}T00:00Z`, `2026-01-0${n % 10}T00:20Z`, `2026-01-0${n % 10}T00:30Z`));
  const cases = [
    ["the slowest stage is marked", /Maintain \*\*\(slowest\)\*\*/.test(map)],
    ["an open incident counts with its age", stages(data, [open])[5].median === 216 && /open, 9 days so far/.test(map)],
    ["a closed incident counts to its fix", stages(data, [closed])[5].median === 48],
    ["the median of two is between them", stages(data, [open])[3].median === 20 / 60],
    ["a release before the end of the checks is counted", /1 of 1 changes were live before/.test(map)],
    ["the repaired share is counted", /1 of 2 merged pull requests \(50%\)/.test(map)],
    ["a good record passes", incidentProblems([open, closed]).length === 0],
    ["a record with no time fails", incidentProblems([incidentOf("x.md", "# Incident: a\n## Status\nOpen")]).length >= 3],
    ["open and Closed do not agree", incidentProblems([incidentOf("x.md", text("open", "Closed"))]).length === 1],
    ["a fix before its detection fails", incidentProblems([incidentOf("x.md", text("2025-12-01T00:00Z", "Closed"))]).length === 1],
    ["a repair by an earlier pull request fails", dataProblems({ ...data, read: "2000-01-01T00:00Z", repairs: [{ pr: 2, in: 1 }] }).length === 1],
    ["an unknown pull request fails", dataProblems({ ...data, read: "2000-01-01T00:00Z", asks: [{ pr: 9 }] }).length === 1],
    ["a release of an open pull request does not break the median", !/NaN/.test(report({ ...data, prs: [...data.prs, { ...pr(3, "2026-01-03T00:00Z", null, null) }], releases: [...data.releases, { pr: 3, live: "2026-01-03T01:00Z" }] }, [open]))],
    ["old cases stay out of the comparison", /Speed: too few to say \(1,/.test(since(data, [open], "2026-01-02"))],
    ["enough new cases give a median", /Speed: 30 min .* median of 10 /.test(since({ ...data, prs: ten }, [], "2026-01-02"))],
    ["a pull request that waited open counts by its merge", /Speed: too few to say \(1,/.test(since({ ...data, repairs: [], prs: [pr(1, "2026-01-01T00:00Z", "2026-01-01T00:20Z", "2026-01-03T00:00Z")] }, [], "2026-01-02"))],
    ["a quality with no reading of the repairs is not known", /Quality: not known yet\. Read the 1 /.test(since({ ...data, repairsRead: "2026-01-02T00:00Z" }, [], "2026-01-02"))],
    ["only pull requests with the same days to show a defect are judged", /Quality: too few to say \(1,/.test(since({ ...data, repairs: [], prs: [pr(5, "2026-01-02T00:00Z", "2026-01-02T00:20Z", "2026-01-03T00:00Z"), pr(6, "2026-01-08T00:00Z", "2026-01-08T00:20Z", "2026-01-09T00:00Z")] }, [], "2026-01-02"))],
    ["a repair after the days does not count, for old and new", /Before: 0 of 1 /.test(since({ ...data, read: "2026-02-10T00:00Z", repairs: [{ pr: 1, in: 9 }], prs: [data.prs[0], pr(9, "2026-02-01T00:00Z", "2026-02-01T00:20Z", "2026-02-01T00:30Z")] }, [], "2026-01-20"))],
    ["new incidents count alone", /Maintain: 48\.0 h|Maintain: 2 days/.test(since(data, Array(5).fill(closed), "2026-01-01")) && /Maintain: too few/.test(since(data, Array(5).fill(closed), "2026-01-02"))],
    ["areas are short names", areasOf(["apps/kit/a.js", "apps/projects.json", "README.md", "src/app/x.js", "src/y"]).join() === "(root),apps,apps/kit,src"],
    ["spans read well", [span(0.05), span(5.25), span(672), span(-0.5)].join() === "3 min,5.3 h,28 days,minus 30 min"],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("FLOW self-test failed: " + name));
  console.log(`flow self-test: ${cases.length - bad.length}/${cases.length} ok`);
  return bad.length === 0;
}

function main(arg, day) {
  if (arg === "--self-test") return selfTest();
  let data = JSON.parse(fs.readFileSync(DATA, "utf8"));
  if (arg === "--collect") {
    data = collect(data);
    fs.writeFileSync(DATA, pack(data));
    console.log(`flow: ${data.prs.length} pull requests read`);
    return true;
  }
  const incidents = readIncidents();
  if (arg === "--since") {
    const real = /^\d{4}-\d\d-\d\d$/.test(day || "") && !Number.isNaN(ms(day));
    console.log(real ? since(data, incidents, day) : "flow: --since needs a day, such as 2026-12-24");
    return real;
  }
  const problems = [...incidentProblems(incidents), ...dataProblems(data)];
  if (problems.length === 0) {
    const text = report(data, incidents);
    if (arg === "--write") fs.writeFileSync(MAP, text);
    else if (arg !== "--check") console.log(text);
    else if (text !== fs.readFileSync(MAP, "utf8")) problems.push("docs/sdlc/stage-map.md differs from its numbers; run node tools/flow.js --write");
  }
  problems.forEach((p) => console.log("FLOW " + p));
  if (arg === "--check") console.log(problems.length ? `flow check: ${problems.length} problem(s)` : "flow check: ok");
  return problems.length === 0;
}

if (require.main === module) process.exitCode = main(process.argv[2], process.argv[3]) ? 0 : 1;
module.exports = { readIncidents, hours, span, median, gh, ghAll, REPO, DATA };
