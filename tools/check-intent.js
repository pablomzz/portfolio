// node tools/check-intent.js [--self-test]   (PLAN_BASE=<ref> overrides the base, default origin/main)
// Checks the intent chain (S-01.1, S-01.3, S-02.1). Three parts, and any problem exits 1:
// - Format: each docs/intent/*.md (not TEMPLATE.md or README.md) has Author and Date lines, the
//   required headings, a Users line, and a first Status line in one of the fixed forms.
// - Form: each field id in .github/ISSUE_TEMPLATE/intent.yml names a heading or a bullet label in
//   docs/intent/TEMPLATE.md, so the issue form and the template do not drift. Read by regex, no YAML parser.
// - Link: when base...HEAD changes a coach-facing file in apps/kit/src/, a plan added on the branch (not an old
//   plan changed) must name docs/intent/<file>.md in its ## Intent section, and that intent must be
//   Accepted. Only the lines release.sh and bump.js write are exempt: an added ` {v:` line in
//   87-releases.js, the KIT_VERSION/KIT_DATE assignment in 00-meta.js and the version label in
//   shell.html. Any other change in those files is coach-facing. A missing base is skipped.
// --self-test runs the in-script cases for decide() and checkFormat() instead of reading the repo.
const fs = require("fs");
const path = require("path");
const { root, tryGit, lines, baseRef, readText } = require("./lib");

const HEADINGS = ["Problem", "Outcome", "Who and what it touches", "Constraints", "Open questions", "Done when", "Status"];
const STATUS = /^(Proposed|Accepted (\d{6}) by owner(, PR #\d+)?|Rejected (\d{6}) by owner: \S.*)$/;
// Coach-facing paths: what a coach reads or sees on the built page.
const COACH = [/^apps\/kit\/src\/packs\//, /^apps\/kit\/src\/app\//, /^apps\/kit\/src\/data\//, /^apps\/kit\/src\/shell\.html$/, /^apps\/kit\/src\/i18n\.js$/, /^apps\/kit\/src\/style[^/]*\.css$/];
// release.sh adds the Version history line to 87-releases.js; bump.js sets the version in 00-meta.js
// and in two places in shell.html (and package.json, which is not coach-facing). The rest of those
// files is coach-facing (00-meta.js holds the track labels), so only these lines are exempt.
const SHELL_VERSION = /Reinvention Kit [\d.]+"|Reinvention Kit · Version [\d.]+/;
const META_VERSION = /const KIT_VERSION=\d+,KIT_DATE="\d{6}"/;
const HISTORY_LINE = /^\+ \{v:/;

const validDay = (d) => { const t = new Date(`20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 6)}T00:00:00Z`); return !isNaN(t) && t.toISOString().slice(2, 10).replace(/-/g, "") === d; };
const section = (text, name) => (text.match(new RegExp(`^## ${name}[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m")) || [])[1];

// The first non-empty line under ## Status that is not an HTML comment, or undefined.
function statusLine(text) {
  const body = section(text, "Status");
  if (body === undefined) return undefined;
  return body.replace(/<!--[\s\S]*?-->/g, "").split("\n").map((l) => l.trim()).find(Boolean);
}

// { word: "Proposed" | "Accepted" | "Rejected" | "none", day } from an intent's Status line.
function intentStatus(text) {
  const m = (statusLine(text) || "").match(STATUS);
  if (!m) return { word: "none" };
  return { word: m[1].split(" ")[0], day: m[2] || m[4] };
}

// The problems in one intent file's text, as a list of strings (empty when the file is good).
function checkFormat(text) {
  const out = [];
  const author = (text.match(/^Author:[ \t]*(.*)$/m) || [])[1];
  if (!author || !author.trim() || /^</.test(author.trim())) out.push("no Author: line with a name");
  const date = (text.match(/^Date:[ \t]*(.*)$/m) || [])[1];
  if (!date) out.push("no Date: line");
  else if (!/^\d{6}$/.test(date.trim()) || !validDay(date.trim())) out.push(`Date "${date.trim()}" is not a day as yymmdd`);
  for (const h of HEADINGS) if (section(text, h) === undefined) out.push(`no "## ${h}" heading`);
  const who = section(text, "Who and what it touches");
  if (who !== undefined && !/^- Users:/m.test(who)) out.push('no "- Users:" line under "## Who and what it touches"');
  const line = statusLine(text);
  if (section(text, "Status") !== undefined) {
    const m = (line || "").match(STATUS);
    if (!m) out.push(`Status line "${line || ""}" is not Proposed, "Accepted <yymmdd> by owner[, PR #<n>]" or "Rejected <yymmdd> by owner: <reason>"`);
    else if ((m[2] || m[4]) && !validDay(m[2] || m[4])) out.push(`Status day ${m[2] || m[4]} is not a real day`);
    else if ((m[2] || m[4]) && date && /^\d{6}$/.test(date.trim()) && (m[2] || m[4]) < date.trim()) out.push(`Status day ${m[2] || m[4]} is before the Date ${date.trim()}`);
  }
  return out;
}

// The docs/intent/*.md paths named in a plan's ## Intent section.
const linkedIntents = (planText) => [...new Set(((section(planText, "Intent") || "").match(/docs\/intent\/[\w.-]+\.md/g) || []))];

// The added and removed lines of a `git diff -U0` output, with their + or - sign, file headers left out.
const changedLines = (diffText) => (diffText || "").split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l));

// Is a diff only a version label that bump.js writes? Each changed line must hold the label, and must
// match its pair once the labels are blanked: the removed and the added lines are then the same list.
// Line 1 of shell.html holds the whole head, and line 4 of 00-meta.js holds the author and print too.
function labelOnly(diffText, label) {
  const changed = changedLines(diffText);
  if (changed.length === 0 || !changed.every((l) => label.test(l))) return false;
  const blank = (sign) => changed.filter((l) => l[0] === sign).map((l) => l.slice(1).replace(new RegExp(label.source, "g"), "<version>")).sort().join("\n");
  return blank("-") === blank("+");
}
const shellDiffIsRelease = (diffText) => labelOnly(diffText, SHELL_VERSION);
const metaDiffIsRelease = (diffText) => labelOnly(diffText, META_VERSION);
// Is an 87-releases.js diff only added Version history lines, in the form release.sh inserts?
const historyDiffIsRelease = (diffText) => { const c = changedLines(diffText); return c.length > 0 && c.every((l) => HISTORY_LINE.test(l)); };
const RELEASE_CHECKS = { "apps/kit/src/shell.html": shellDiffIsRelease, "apps/kit/src/data/00-meta.js": metaDiffIsRelease, "apps/kit/src/data/87-releases.js": historyDiffIsRelease };

// The link check. changedFiles: paths changed on the branch. plans: [{ file, text, added }] changed on
// the branch; only a plan added on the branch (added: true) can link an intent. intents:
// { "docs/intent/x.md": text } of every intent file. diffs: { path: `git diff -U0` text } of the release
// files (shell.html, 00-meta.js, 87-releases.js) that changed; one with no diff counts as coach-facing.
// Returns { ok, note, problems }.
function decide(changedFiles, plans, intents, diffs = {}) {
  const coach = changedFiles.filter((f) => COACH.some((re) => re.test(f)));
  if (coach.length === 0) return { ok: true, problems: [], note: "no coach-facing file changed" };
  const content = coach.filter((f) => !(f in RELEASE_CHECKS && RELEASE_CHECKS[f](diffs[f])));
  if (content.length === 0) return { ok: true, problems: [], note: "release-only change (version and Version history), no intent needed" };
  const shown = content.slice(0, 3).join(", ") + (content.length > 3 ? ` and ${content.length - 3} more` : "");
  const problems = [];
  const added = plans.filter((p) => p.added);
  if (added.length === 0) {
    const old = plans.map((p) => p.file).join(", ");
    problems.push(`the branch changes ${shown}, but adds no plan under docs/plan/` + (old ? ` (it changes ${old}, which was there before; only a plan added on the branch counts)` : ""));
  }
  let good = 0;
  for (const plan of added) {
    for (const link of linkedIntents(plan.text)) {
      if (!(link in intents)) { problems.push(`${plan.file} links ${link}, which does not exist`); continue; }
      const s = intentStatus(intents[link]);
      if (s.word !== "Accepted") problems.push(`${plan.file} links ${link}, whose Status is ${s.word}, not Accepted`);
      else good += 1;
    }
  }
  if (added.length && good === 0 && problems.length === 0) {
    problems.push(`the branch changes ${shown}, but no plan added on the branch (${added.map((p) => p.file).join(", ")}) links an intent in its ## Intent section`);
  }
  return { ok: problems.length === 0, problems, note: problems.length ? "" : `coach-facing change, linked to ${good} accepted intent(s)` };
}

// Field ids in the issue form that do not name a heading or a bullet label in the template.
function formDrift(formText, templateText) {
  const ids = [...formText.matchAll(/^\s+id:\s*([\w-]+)\s*$/gm)].map((m) => m[1]);
  const names = [...templateText.matchAll(/^## (.+)$/gm), ...templateText.matchAll(/^- ([^:\n]+):/gm)].map((m) => m[1].trim().toLowerCase());
  return { ids, missing: ids.filter((id) => !names.includes(id.replace(/-/g, " ").toLowerCase())) };
}

function selfTest() {
  const good = (status) => `# Intent: x\n\nAuthor: Pablo\nDate: 261020\n\n## Problem\np\n\n## Outcome\no\n\n## Who and what it touches\n- Users: coaches\n- Cards and screens: none\n\n## Constraints\nnone\n\n## Open questions\n- none\n\n## Done when\n- [ ] d\n\n## Status\n${status}\n`;
  const intents = { "docs/intent/261020-ok.md": good("Accepted 261021 by owner, PR #30"), "docs/intent/261020-new.md": good("Proposed"), "docs/intent/261020-no.md": good("Rejected 261021 by owner: out of scope") };
  const plan = (intent, added = true) => [{ file: "docs/plan/261025-x.md", added, text: `# Plan: x\n\n## Intent\n${intent}\n\n## Spec\ns\n` }];
  // -U0 diffs of the two release files, as git prints them.
  const meta = (from, to) => `--- a/apps/kit/src/data/00-meta.js\n+++ b/apps/kit/src/data/00-meta.js\n@@ -4 +4 @@\n-${from}\n+${to}\n`;
  const metaLine = (v, d) => `const KIT_VERSION=${v},KIT_DATE="${d}",KIT_LABEL=KIT_DATE+"."+KIT_VERSION,KIT_AUTHOR="Pablo";`;
  const versionDiff = meta(metaLine(230, "261024"), metaLine(231, "261025"));
  const trackDiff = '--- a/apps/kit/src/data/00-meta.js\n+++ b/apps/kit/src/data/00-meta.js\n@@ -6 +6 @@\n-  ["BLD","Build","Shipping software by directing coding agents"],\n+  ["BLD","Build","Shipping software with coding agents"],\n';
  const authorDiff = meta(metaLine(230, "261024"), metaLine(231, "261025").replace("Pablo", "Someone"));
  const historyDiff = '--- a/apps/kit/src/data/87-releases.js\n+++ b/apps/kit/src/data/87-releases.js\n@@ -11,0 +12 @@ const RELEASES = [\n+ {v:"231",d:"2026-10-25",x:"Card wording."},\n';
  const historyEdit = '--- a/apps/kit/src/data/87-releases.js\n+++ b/apps/kit/src/data/87-releases.js\n@@ -13 +13 @@\n- {v:"229",d:"2026-10-24",x:"Card text."},\n+ {v:"229",d:"2026-10-24",x:"Card text, changed."},\n';
  const otherEdit = '--- a/apps/kit/src/data/87-releases.js\n+++ b/apps/kit/src/data/87-releases.js\n@@ -5 +5 @@\n-const USD_PER_MTOK = 0.30;\n+const USD_PER_MTOK = 0.40;\n';
  const release = { "apps/kit/src/data/87-releases.js": historyDiff, "apps/kit/src/data/00-meta.js": versionDiff };
  const pack = ["apps/kit/src/packs/ai.json", "docs/plan/261025-x.md"];
  const decideCases = [
    ["passes: no apps/kit/src/ change", ["tools/x.js", "docs/plan/261025-x.md"], plan("none: process only"), true],
    ["passes: a apps/kit/src/ change that is not coach-facing", ["apps/kit/src/theme-early.js"], [], true],
    ["fails: a pack change with a none: plan", pack, plan("none: small fix"), false],
    ["fails: a pack change with no plan on the branch", ["apps/kit/src/packs/ai.json"], [], false],
    ["fails: a link to a missing intent", pack, plan("`docs/intent/261020-gone.md`"), false],
    ["fails: a link to a Proposed intent", pack, plan("Link: `docs/intent/261020-new.md`"), false],
    ["fails: a link to a Rejected intent", pack, plan("`docs/intent/261020-no.md`"), false],
    ["passes: a link to an Accepted intent", pack, plan("`docs/intent/261020-ok.md`"), true],
    ["passes: an Accepted link on a later line of ## Intent", ["apps/kit/src/app/05-today.js"], plan("The intent is\n`docs/intent/261020-ok.md`."), true],
    ["fails: an intent named outside ## Intent only", pack, [{ file: "docs/plan/261025-x.md", text: "## Intent\nnone: x\n\n## Spec\nsee docs/intent/261020-ok.md\n" }], false],
    ["passes: a release-only change", ["apps/kit/src/data/87-releases.js", "apps/kit/src/data/00-meta.js", "package.json"], [], true, release],
    ["fails: a release plus a style change", ["apps/kit/src/data/87-releases.js", "apps/kit/src/style1.css"], [], false, release],
    ["fails: a track label edit in 00-meta.js", ["apps/kit/src/data/00-meta.js"], [], false, { "apps/kit/src/data/00-meta.js": trackDiff }],
    ["fails: a version change plus a track label edit in 00-meta.js", ["apps/kit/src/data/00-meta.js"], [], false, { "apps/kit/src/data/00-meta.js": versionDiff + trackDiff }],
    ["fails: a version change that also edits the rest of its line", ["apps/kit/src/data/00-meta.js"], [], false, { "apps/kit/src/data/00-meta.js": authorDiff }],
    ["passes: a version-only change in 00-meta.js", ["apps/kit/src/data/00-meta.js"], [], true, { "apps/kit/src/data/00-meta.js": versionDiff }],
    ["fails: 00-meta.js changed with no diff given", ["apps/kit/src/data/00-meta.js"], [], false, {}],
    ["fails: an edit to an old history line in 87-releases.js", ["apps/kit/src/data/87-releases.js"], [], false, { "apps/kit/src/data/87-releases.js": historyEdit }],
    ["fails: a non-history edit in 87-releases.js", ["apps/kit/src/data/87-releases.js"], [], false, { "apps/kit/src/data/87-releases.js": otherEdit }],
    ["passes: an added {v: line in 87-releases.js", ["apps/kit/src/data/87-releases.js"], [], true, { "apps/kit/src/data/87-releases.js": historyDiff }],
    ["fails: an old plan changed, not added, links an Accepted intent", pack, plan("`docs/intent/261020-ok.md`", false), false],
    ["passes: an added plan links an Accepted intent beside a changed old one", pack, [...plan("`docs/intent/261020-ok.md`", false), { ...plan("`docs/intent/261020-ok.md`")[0], file: "docs/plan/261026-y.md" }], true],
  ];
  const formatCases = [
    ["good: Proposed", good("Proposed"), 0],
    ["good: Accepted with a PR", good("Accepted 261021 by owner, PR #30"), 0],
    ["good: Accepted without a PR, and a note after", good("Accepted 261021 by owner\n\nNote: approved in chat."), 0],
    ["good: Rejected with a reason", good("Rejected 261021 by owner: out of scope"), 0],
    ["bad: old free-text Status", good("Proposed. Change to Accepted when the owner approves it."), 1],
    ["bad: Accepted with no day", good("Accepted by owner"), 1],
    ["bad: Rejected with no reason", good("Rejected 261021 by owner"), 1],
    ["bad: Accepted on an impossible day", good("Accepted 261340 by owner"), 1],
    ["bad: Accepted before the Date", good("Accepted 261019 by owner"), 1],
    ["bad: no Author", good("Proposed").replace("Author: Pablo\n", ""), 1],
    ["bad: Author left as the placeholder", good("Proposed").replace("Author: Pablo", "Author: <name>"), 1],
    ["bad: Date not yymmdd", good("Proposed").replace("Date: 261020", "Date: 2026-10-20"), 1],
    ["bad: no Constraints heading", good("Proposed").replace("## Constraints\nnone\n\n", ""), 1],
    ["bad: no Users line", good("Proposed").replace("- Users: coaches\n", ""), 1],
  ];
  const shellCases = [
    ["release: shell.html version label only", '-<meta content="Reinvention Kit 261024.230">\n+<meta content="Reinvention Kit 261025.231">\n-<p>Reinvention Kit · Version 261024.230</p>\n+<p>Reinvention Kit · Version 261025.231</p>', true],
    ["content: shell.html job line change", "-<p>Use this kit when</p>\n+<p>Use this card when</p>", false],
    ["content: a head change beside the version label", '-<meta content="Reinvention Kit 261024.230"><title>A</title>\n+<meta content="Reinvention Kit 261025.231"><title>B</title>', false],
  ];
  let bad = 0;
  const expect = (name, want, got) => { if (want !== got) { bad += 1; console.log(`INTENT self-test ${name}: expected ${want}, got ${got}`); } };
  for (const [name, files, plans, want, diffs] of decideCases) expect(name, want, decide(files, plans, intents, diffs || {}).ok);
  for (const [name, text, want] of formatCases) expect(name, want, checkFormat(text).length);
  for (const [name, diff, want] of shellCases) expect(name, want, shellDiffIsRelease(diff));
  const drift = formDrift("  - type: textarea\n    id: problem\n  - type: textarea\n    id: cards-and-screens\n", "## Problem\n- Cards and screens: x\n");
  expect("form: ids that match a heading and a bullet", 0, drift.missing.length);
  expect("form: an id with no heading", 1, formDrift("    id: budget\n", "## Problem\n").missing.length);
  const total = decideCases.length + formatCases.length + shellCases.length + 2;
  console.log(bad ? `intent self-test: ${bad} of ${total} cases differ` : `intent self-test: ${total} cases ok`);
  return bad === 0;
}

function intentFiles() {
  return fs.readdirSync(path.join(root, "docs/intent")).filter((f) => /\.md$/.test(f) && !["TEMPLATE.md", "README.md"].includes(f)).map((f) => `docs/intent/${f}`);
}

function run() {
  const problems = [];
  const notes = [];
  const files = intentFiles();
  for (const file of files) for (const p of checkFormat(readText(file))) problems.push(`${file}: ${p}`);
  notes.push(`${files.length} intent file(s)`);

  const form = readText(".github/ISSUE_TEMPLATE/intent.yml");
  if (!form) problems.push(".github/ISSUE_TEMPLATE/intent.yml is missing");
  else {
    const drift = formDrift(form, readText("docs/intent/TEMPLATE.md"));
    if (drift.ids.length === 0) problems.push(".github/ISSUE_TEMPLATE/intent.yml has no field ids");
    for (const id of drift.missing) problems.push(`issue form field "${id}" has no matching heading or bullet in docs/intent/TEMPLATE.md`);
  }

  const base = baseRef();
  if (!base.present) notes.push(`link skipped, base ${base.ref} is not present (fetch it, or set PLAN_BASE)`);
  else {
    const changed = lines(tryGit(["diff", "--name-only", `${base.ref}...HEAD`]));
    const diffs = Object.fromEntries(Object.keys(RELEASE_CHECKS).filter((f) => changed.includes(f))
      .map((f) => [f, tryGit(["diff", "-U0", `${base.ref}...HEAD`, "--", f])]));
    // Only a plan added on the branch can link an intent, as in check-plan-diff.js.
    const addedPlans = lines(tryGit(["diff", "--name-only", "--diff-filter=A", `${base.ref}...HEAD`, "--", "docs/plan"]));
    const plans = changed.filter((f) => /^docs\/plan\/.+\.md$/.test(f) && f !== "docs/plan/TEMPLATE.md" && fs.existsSync(path.join(root, f)))
      .map((file) => ({ file, text: readText(file), added: addedPlans.includes(file) }));
    const intents = Object.fromEntries(intentFiles().map((f) => [f, readText(f)]));
    const r = decide(changed, plans, intents, diffs);
    problems.push(...r.problems);
    if (r.ok) notes.push(`link: ${r.note} (base ${base.ref})`);
  }
  if (problems.length) {
    problems.forEach((p) => console.log(`INTENT ${p}`));
    console.log(`intent check: ${problems.length} problem(s)`);
    return false;
  }
  console.log(`intent check: ok, ${notes.join("; ")}`);
  return true;
}

module.exports = { decide, checkFormat, intentStatus, linkedIntents, shellDiffIsRelease, metaDiffIsRelease, historyDiffIsRelease, formDrift };

if (require.main === module) {
  const ok = process.argv.includes("--self-test") ? selfTest() : run();
  process.exitCode = ok ? 0 : 1;
}
