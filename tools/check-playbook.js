// node tools/check-playbook.js [--self-test]   (PLAYBOOK_ROOT=<dir> checks a copy of the repo instead)
// Checks the playbook guide in docs/playbook/ (spec R3, docs/spec/261025-playbook-example.md), so the
// guide cannot name a file that is gone or skip a part of a play. Any problem exits 1:
// - Plays: each of the article's 17 plays has one "## Play: <name>" heading, in the stage file
//   docs/playbook/0N-*.md of its stage, in the article's order. An unknown play name is a problem.
// - Parts: each play has a "Status here:" line with Adopted, Partly or Not applicable, an
//   'Article: "<quote>" (page <n>)' line with a quote of 20 words or fewer, and the six ### parts in
//   order, each with text. Under "How to measure it", a "- Leading:" and a "- Lagging:" line each name a Source:.
// - Paths: every backticked token in docs/playbook/*.md that looks like a repo path is tracked by git (a
//   file from `git ls-files`, or a parent folder of one), so a gitignored file on disk fails as in CI. A
//   path has a slash or ends in a file extension, and has no "<", no space, and does not start with http
//   or "/". A "*" matches any name inside one folder; a ".." segment always fails. Fenced code blocks,
//   indented ones in list items too, are skipped. A base that is not a git repo is a problem.
// - Index: each play name is a cell in a table row of docs/playbook/README.md (the status table), and
//   that row has the play's status word from its stage file as a cell too.
// --self-test runs the in-script cases on temp copies instead of reading the repo.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root: repoRoot, readText } = require("./lib");

const STAGES = ["Plan", "Design", "Build", "Test", "Deploy", "Maintain"];
// [stage number, play name], in the article's order.
const PLAYS = [
  [1, "Capture as intent.md"],
  [2, "Requirements and design"],
  [3, "Plan mode as the default starting point"],
  [3, "Auto mode"],
  [3, "Legacy systems and the source of truth"],
  [3, "The CLAUDE.md"],
  [3, "Skills as institutional knowledge"],
  [3, "Hooks as build guardrails"],
  [3, "Parallel sessions and subagents"],
  [4, "Give Claude a feedback loop"],
  [4, "Continuous evals in CI"],
  [5, "AI in the PR review loop"],
  [5, "Hooks as approval gates"],
  [5, "CI/CD integration and deployment"],
  [6, "Closing the loop"],
  [6, "Recurring codebase scans"],
  [6, "Claude on call with Claude Tag"],
];
const PARTS = ["What changes", "Getting started", "How to execute it here", "What it looks like here", "Governance", "How to measure it"];
const STATUS = /^Status here: (Adopted|Partly|Not applicable)\.\s+\S/m;
const ARTICLE = /^Article: "([^"\n]+)" \(page \d+\)\s*$/m;
const GUIDE = "docs/playbook";

const listDir = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };
const globRe = (p) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*") + "$");

// The paths git tracks under `base` (as `git ls-files` lists them), plus every parent folder of each, so a
// folder token matches. null when `base` is not a git repo or git cannot run. Read from git, not the disk,
// so a gitignored file that exists locally (dummy.html, node_modules/...) fails here as it does in CI.
function trackedPaths(base) {
  let out;
  try { out = execFileSync("git", ["ls-files", "-z"], { cwd: base, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }); } catch { return null; }
  const known = new Set();
  for (const f of out.split("\0").filter(Boolean)) {
    const segs = f.split("/");
    for (let i = 1; i <= segs.length; i++) known.add(segs.slice(0, i).join("/"));
  }
  return known;
}

// Is a repo path in `known` (from trackedPaths)? A "*" matches any name inside one folder. A token with a
// ".." segment leaves the repo and never matches.
function pathExists(known, token) {
  const segs = token.replace(/\/+$/, "").split("/").filter((s) => s !== "" && s !== ".");
  if (segs.length === 0 || segs.includes("..")) return false;
  const want = segs.join("/");
  if (!want.includes("*")) return known.has(want);
  const re = globRe(want);
  for (const p of known) if (re.test(p)) return true;
  return false;
}

// A markdown text with each fenced code block replaced by one line, so a "## " or a backtick inside an
// excerpt is not read as a heading or a path. The opening fence may be indented (a block inside a list
// item); the block closes on a fence with the same indent.
const FENCE = /^([ \t]*)(```|~~~)[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm;
const unfenced = (text) => text.replace(FENCE, "(code block)");

// The backticked tokens of a markdown text that look like repo paths, fenced code blocks left out.
function pathTokens(text) {
  const prose = unfenced(text);
  const out = [];
  for (const m of prose.matchAll(/`([^`\n]+)`/g)) {
    const t = m[1];
    if (/[<\s]/.test(t) || /^https?:/.test(t) || t.startsWith("/")) continue;
    if (t.includes("/") || /\.[a-z][a-z0-9]{0,4}$/i.test(t)) out.push(t);
  }
  return out;
}

// The "## Play:" sections of a stage file: [{ name, body }], in file order.
function playSections(text) {
  const parts = text.split(/^(?=## )/m).filter((s) => s.startsWith("## Play: "));
  return parts.map((s) => ({ name: s.split("\n")[0].slice("## Play: ".length).trim(), body: s.slice(s.indexOf("\n") + 1) }));
}

// The problems in one play's body, as strings.
function checkPlay(name, body) {
  const out = [];
  if (!STATUS.test(body)) out.push(`${name}: no "Status here: <Adopted|Partly|Not applicable>. <why>" line`);
  const art = body.match(ARTICLE);
  if (!art) out.push(`${name}: no 'Article: "<quote>" (page <n>)' line`);
  else if (art[1].trim().split(/\s+/).length > 20) out.push(`${name}: the Article quote has more than 20 words`);
  const heads = [...body.matchAll(/^### (.+?)\s*$/gm)].map((m) => m[1]);
  if (heads.join("|") !== PARTS.join("|")) out.push(`${name}: parts are [${heads.join(", ")}], expected [${PARTS.join(", ")}]`);
  const chunks = body.split(/^### /m).slice(1);
  for (const c of chunks) {
    const head = c.split("\n")[0].trim();
    if (!PARTS.includes(head)) continue;
    const text = c.slice(c.indexOf("\n") + 1).trim();
    if (!text) out.push(`${name}: part "${head}" is empty`);
    if (head === "How to measure it") {
      for (const kind of ["Leading", "Lagging"]) {
        const line = (text.match(new RegExp(`^- ${kind}:.*$`, "m")) || [])[0];
        if (!line) out.push(`${name}: no "- ${kind}:" line under "How to measure it"`);
        else if (!/Source:\s*\S/.test(line)) out.push(`${name}: the "- ${kind}:" line names no Source:`);
      }
    }
  }
  return out;
}

// Every problem in the guide under `base`, as strings (empty when the guide is good).
function check(base) {
  const problems = [];
  const files = listDir(path.join(base, GUIDE));
  const seen = new Map(PLAYS.map(([, n]) => [n, []]));
  const status = new Map();
  STAGES.forEach((stage, i) => {
    const n = i + 1;
    const file = files.find((f) => new RegExp(`^0${n}-[\\w-]+\\.md$`).test(f));
    if (!file) { problems.push(`stage ${n} file ${GUIDE}/0${n}-*.md is missing`); return; }
    const rel = `${GUIDE}/${file}`;
    const text = unfenced(readText(rel, base));
    const h1 = (text.match(/^# .*$/m) || [""])[0];
    if (h1 !== `# Stage ${n}: ${stage}`) problems.push(`${rel}: first heading is "${h1}", expected "# Stage ${n}: ${stage}"`);
    const sections = playSections(text);
    const expected = PLAYS.filter(([s]) => s === n).map(([, p]) => p);
    for (const { name, body } of sections) {
      if (!seen.has(name)) { problems.push(`${rel}: unknown play "${name}"`); continue; }
      seen.get(name).push(rel);
      const word = (body.match(STATUS) || [])[1];
      if (word) status.set(name, word);
      const stageOf = PLAYS.find(([, p]) => p === name)[0];
      if (stageOf !== n) problems.push(`${rel}: play "${name}" belongs in stage ${stageOf}`);
      problems.push(...checkPlay(name, body).map((p) => `${rel}: ${p}`));
    }
    const order = sections.map((s) => s.name).filter((p) => expected.includes(p));
    const want = expected.filter((p) => order.includes(p));
    if (order.join("|") !== want.join("|")) problems.push(`${rel}: plays are out of order: [${order.join(", ")}], expected [${want.join(", ")}]`);
    for (const p of expected) if (seen.get(p).length === 0) problems.push(`${rel}: play "${p}" is missing`);
  });
  for (const [name, where] of seen) if (where.length > 1) problems.push(`play "${name}" appears ${where.length} times (${where.join(", ")})`);

  const readme = unfenced(readText(`${GUIDE}/README.md`, base));
  if (!readme) problems.push(`${GUIDE}/README.md is missing`);
  else {
    const rows = readme.split("\n").filter((l) => l.trim().startsWith("|")).map((l) => l.split("|").map((c) => c.trim()));
    for (const [, name] of PLAYS) {
      const row = rows.find((cells) => cells.includes(name));
      if (!row) problems.push(`${GUIDE}/README.md: the status table does not name "${name}"`);
      else if (status.has(name) && !row.includes(status.get(name))) problems.push(`${GUIDE}/README.md: the status table row for "${name}" does not say "${status.get(name)}", as its stage file does`);
    }
  }

  const known = trackedPaths(base);
  if (!known) problems.push(`${base} is not a git repo (or git cannot run), so the named paths cannot be checked`);
  else for (const f of files.filter((x) => x.endsWith(".md")).sort()) {
    const rel = `${GUIDE}/${f}`;
    for (const t of new Set(pathTokens(readText(rel, base)))) if (!pathExists(known, t)) problems.push(`${rel}: named path does not exist: ${t}`);
  }
  return problems;
}

function report(problems) {
  if (problems.length) {
    problems.forEach((p) => console.log(`PLAYBOOK ${p}`));
    console.log(`playbook check: ${problems.length} problem(s)`);
    return false;
  }
  console.log(`playbook check: ok, ${PLAYS.length} plays`);
  return true;
}

// A good play section, for the self-test.
const goodPlay = (name, extra = "") => `## Play: ${name}\n\nStatus here: Adopted. It is in place.\nArticle: "A short quote." (page 9)\n\n` +
  PARTS.map((p) => `### ${p}\n${p === "How to measure it" ? "- Leading: a count. Source: `npm run measures`.\n- Lagging: a rate. Source: not measured yet: no data." : `Text for ${p}. See \`tools/real.js\`.`}\n`).join("\n") + extra + "\n";

// git in a self-test repo, with a neutral config so the owner's settings do not change the result.
// GIT_CEILING_DIRECTORIES stops git from finding a repo above the temp dir.
const gitEnv = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_CEILING_DIRECTORIES: os.tmpdir() };
const gitIn = (dir, args) => execFileSync("git", args, { cwd: dir, env: gitEnv, stdio: "ignore" });

function selfTest() {
  const goodPages = () => {
    const pages = {};
    STAGES.forEach((stage, i) => {
      const plays = PLAYS.filter(([s]) => s === i + 1).map(([, p]) => goodPlay(p)).join("\n");
      pages[`${GUIDE}/0${i + 1}-${stage.toLowerCase()}.md`] = `# Stage ${i + 1}: ${stage}\n\nWhat the stage is.\n\n${plays}`;
    });
    pages[`${GUIDE}/README.md`] = "# Guide\n\n| Play | Stage | Status |\n|---|---|---|\n" + PLAYS.map(([s, p]) => `| ${p} | ${s} | Adopted |`).join("\n") +
      "\n\nSee `tools/real.js`, `.claude/agents/*.md` and `docs/intent/<yymmdd>-<name>.md`.\n\n```\nnot/a/path.js `in/a/fence.js`\n```\n";
    pages["tools/real.js"] = "";
    pages[".claude/agents/one.md"] = "";
    return pages;
  };
  const edit = (file, from, to) => (p) => { p[file] = p[file].replace(from, to); };
  const plan = `${GUIDE}/01-plan.md`, build = `${GUIDE}/03-build.md`, readme = `${GUIDE}/README.md`;
  const cases = [
    ["passes: a good guide", () => {}, null],
    ["passes: a fenced excerpt with ## and ### lines inside a part", edit(plan, "Text for What it looks like here.", "Text:\n\n```\n## Status\n### Governance\n`tools/nope.js`\n```\n"), null],
    ["fails: a missing play", edit(build, /## Play: Auto mode[\s\S]*?(?=## Play: )/, ""), /play "Auto mode" is missing/],
    ["fails: a missing part", edit(plan, "### Governance\n", ""), /parts are \[/],
    ["fails: an empty part", edit(plan, "Text for Governance. See `tools/real.js`.", ""), /part "Governance" is empty/],
    ["fails: a bad path", edit(plan, "Text for Governance.", "Text for Governance, in `tools/nope.js`."), /named path does not exist: tools\/nope\.js/],
    ["fails: a glob that matches nothing", edit(readme, "`.claude/agents/*.md`", "`.claude/skills/*/SKILL.md`"), /named path does not exist: \.claude\/skills/],
    ["fails: a bad status word", edit(plan, "Status here: Adopted.", "Status here: Done."), /no "Status here:/],
    ["fails: a long quote", edit(plan, '"A short quote."', `"${"word ".repeat(21).trim()}"`), /more than 20 words/],
    ["fails: no Source on a measure", edit(plan, "Source: `npm run measures`.", "from git."), /names no Source:/],
    ["fails: plays out of order", (p) => { p[build] = p[build].replace("## Play: Auto mode", "## Play: TMP").replace("## Play: The CLAUDE.md", "## Play: Auto mode").replace("## Play: TMP", "## Play: The CLAUDE.md"); }, /out of order/],
    ["fails: a play in the wrong stage", (p) => { p[plan] += "\n" + goodPlay("Auto mode"); }, /belongs in stage 3/],
    ["fails: an unknown play", (p) => { p[plan] += "\n" + goodPlay("Write more code"); }, /unknown play "Write more code"/],
    ["fails: a stage file missing", (p) => { delete p[`${GUIDE}/06-maintain.md`]; }, /stage 6 file .* is missing/],
    ["fails: the status table misses a play", edit(readme, "| Auto mode | 3 | Adopted |", ""), /status table does not name "Auto mode"/],
    ["fails: the status table differs from the stage file", edit(readme, "| Auto mode | 3 | Adopted |", "| Auto mode | 3 | Partly |"), /row for "Auto mode" does not say "Adopted"/],
    // Paths come from git, so a file that is on disk but not tracked (gitignored, like dummy.html) fails as in CI.
    ["fails: a file on disk that git does not track", (p) => { p["!dummy.html"] = ""; edit(plan, "Text for Governance.", "Text for Governance, in `dummy.html`.")(p); }, /named path does not exist: dummy\.html/],
    ["passes: a tracked file and a folder token", edit(plan, "Text for Governance.", "Text for Governance, in `tools/real.js`, `tools/` and `.claude/agents/`."), null],
    ["fails: a path that leaves the repo", edit(plan, "Text for Governance.", "Text for Governance, in `../x.md`."), /named path does not exist: \.\.\/x\.md/],
    ["passes: an indented fence in a list item is skipped", edit(plan, "Text for What it looks like here.", "Text:\n\n- A step:\n\n  ```bash\n  ## Not a heading\n  ### Governance\n  `tools/nope.js`\n  ```\n"), null],
    ["fails: the folder is not a git repo", (p) => { p.__nogit = true; }, /not a git repo/],
  ];
  let failed = 0;
  for (const [name, change, expect] of cases) {
    // The repo is a folder inside the temp dir, so `../x.md` exists on disk but outside the repo.
    const outer = fs.mkdtempSync(path.join(os.tmpdir(), "playbook-"));
    const dir = path.join(outer, "repo");
    try {
      const pages = goodPages();
      change(pages);
      const nogit = pages.__nogit;
      delete pages.__nogit;
      fs.writeFileSync(path.join(outer, "x.md"), "");
      fs.mkdirSync(dir);
      if (!nogit) gitIn(dir, ["init", "-q"]);
      for (const [key, t] of Object.entries(pages)) {
        const f = key.replace(/^!/, ""); // a "!" key is written but not added to git
        fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
        fs.writeFileSync(path.join(dir, f), t);
        if (!nogit && !key.startsWith("!")) gitIn(dir, ["add", "--", f]);
      }
      const problems = check(dir);
      const ok = expect ? problems.some((p) => expect.test(p)) : problems.length === 0;
      if (!ok) { failed++; console.log(`FAIL ${name}\n  ${problems.join("\n  ") || "(no problems)"}`); }
    } finally { fs.rmSync(outer, { recursive: true, force: true }); }
  }
  console.log(failed ? `playbook self-test: ${failed} of ${cases.length} failed` : `playbook self-test: ok, ${cases.length} cases`);
  return failed === 0;
}

module.exports = { check, checkPlay, pathTokens, pathExists, PLAYS, PARTS };

if (require.main === module) {
  const ok = process.argv.includes("--self-test") ? selfTest() : report(check(process.env.PLAYBOOK_ROOT || repoRoot));
  process.exitCode = ok ? 0 : 1;
}
