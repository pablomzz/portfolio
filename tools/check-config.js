// node tools/check-config.js   (CONFIG_ROOT=<dir> checks a copy of the repo instead;
//                               CONFIG_TODAY=<yymmdd> sets today for the "Last tuned" rule, else the real date)
// Fails when a configuration file breaks a rule the gates depend on:
//   - .claude/settings.json parses, every `tools/<name>.js` it runs exists, and it does not set
//     permissions.defaultMode to bypassPermissions (S-03.8: no unguarded auto mode in the shared settings);
//   - CLAUDE.md has the article's shape (R5): a "## Verifying your work" section that names lint, check and
//     the dummy build's "(5 packs checked)"; the sections "## Commands", "## Conventions", "## Architecture"
//     and "## Mistakes Claude made twice"; and at most 60 lines, one page (the same count as tools/measures.js);
//   - REVIEW.md keeps its "## Blocking" section, has a "## Passes" section and the tally rule
//     (`Findings: important=<n> nit=<n> ...`), and a line `Last tuned: <yymmdd>` that is not in the
//     future and not more than 35 days before today (S-05.2: REVIEW.md is tuned each month);
//   - each skill under .claude/skills/ has a name that matches its folder, and a description;
//   - each subagent under .claude/agents/ has frontmatter, a name that matches its file name,
//     a description, and a tools list; the release agent has no Edit or Write tool (S-05.6);
//   - each incident file in docs/incidents/ (not TEMPLATE.md or README.md) has a non-empty
//     "## Loop entry" and a non-empty "## Test or eval added" section (S-06.5).
// It checks the phrases the gates depend on, not the wording around them.
const fs = require("fs");
const path = require("path");
const { frontMatter, field, readText } = require("./lib");

const root = process.env.CONFIG_ROOT || path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const maxTuningDays = 35;
const maxClaudeLines = 60;
const problems = [];

function checkSettings() {
  let settings;
  try {
    settings = JSON.parse(read(".claude/settings.json"));
  } catch (err) {
    problems.push(`.claude/settings.json does not parse: ${err.message}`);
    return;
  }
  const commands = [...new Set(JSON.stringify(settings).match(/\btools\/[\w-]+\.js\b/g) || [])];
  for (const script of commands) {
    if (!fs.existsSync(path.join(root, script))) problems.push(`.claude/settings.json runs ${script}, which does not exist`);
  }
  if (!settings.hooks) problems.push(".claude/settings.json has no hooks");
  if (settings.permissions?.defaultMode === "bypassPermissions") problems.push(".claude/settings.json sets permissions.defaultMode to bypassPermissions");
}

function checkClaude() {
  let text;
  try {
    text = read("CLAUDE.md");
  } catch {
    problems.push("CLAUDE.md does not exist");
    return;
  }
  const verify = section(text, "Verifying your work");
  if (verify === undefined) problems.push('CLAUDE.md has no "## Verifying your work" section');
  for (const phrase of verify === undefined ? [] : ["npm run lint", "npm run check", "(5 packs checked)"]) {
    if (!verify.includes(phrase)) problems.push(`CLAUDE.md "## Verifying your work" no longer names: ${phrase}`);
  }
  for (const heading of ["Commands", "Conventions", "Architecture", "Mistakes Claude made twice"]) {
    if (section(text, heading) === undefined) problems.push(`CLAUDE.md has no "## ${heading}" section`);
  }
  const length = text.replace(/\n$/, "").split("\n").length;
  if (length > maxClaudeLines) problems.push(`CLAUDE.md has ${length} lines; keep it to one page (at most ${maxClaudeLines})`);
}

// Today at 00:00 UTC, in ms: from CONFIG_TODAY=<yymmdd> when set (the fixtures pin it), else the real date.
// undefined when CONFIG_TODAY is set but is not a real yymmdd date.
function todayUTC() {
  const set = process.env.CONFIG_TODAY;
  if (!set) {
    const now = new Date();
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  }
  const m = set.match(/^(\d{2})(\d{2})(\d{2})$/);
  if (!m) return undefined;
  const t = Date.UTC(2000 + Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(t).getUTCMonth() === Number(m[2]) - 1 && new Date(t).getUTCDate() === Number(m[3]) ? t : undefined;
}

function checkReview() {
  let text;
  try {
    text = read("REVIEW.md");
  } catch {
    problems.push("REVIEW.md does not exist");
    return;
  }
  if (!/^## Blocking$/m.test(text)) problems.push('REVIEW.md has no "## Blocking" section');
  if (!/^## Passes$/m.test(text)) problems.push('REVIEW.md has no "## Passes" section');
  if (!text.includes("Findings: important=")) problems.push('REVIEW.md has no tally rule ("Findings: important=<n> nit=<n> (nits shown: <n>)")');
  const tuned = (text.match(/^Last tuned: (\d{2})(\d{2})(\d{2})\s*$/m) || []).slice(1).map(Number);
  if (!tuned.length) {
    problems.push('REVIEW.md has no "Last tuned: <yymmdd>" line');
    return;
  }
  const date = Date.UTC(2000 + tuned[0], tuned[1] - 1, tuned[2]);
  const today = todayUTC();
  if (today === undefined) {
    problems.push("CONFIG_TODAY must be a date as <yymmdd>");
    return;
  }
  const days = Math.round((today - date) / 86400000);
  if (new Date(date).getUTCMonth() !== tuned[1] - 1) problems.push("REVIEW.md: Last tuned is not a real date");
  else if (days < 0) problems.push("REVIEW.md: Last tuned is in the future");
  else if (days > maxTuningDays) problems.push(`REVIEW.md was last tuned ${days} days ago; tune it and update "Last tuned" (at most ${maxTuningDays} days)`);
}

function checkSkills() {
  const dir = path.join(root, ".claude", "skills");
  if (!fs.existsSync(dir)) return;
  for (const folder of fs.readdirSync(dir)) {
    const file = path.join(dir, folder, "SKILL.md");
    if (!fs.existsSync(file)) {
      problems.push(`.claude/skills/${folder} has no SKILL.md`);
      continue;
    }
    const front = frontMatter(fs.readFileSync(file, "utf8")) || "";
    if (field(front, "name") !== folder) problems.push(`.claude/skills/${folder}/SKILL.md: name must be "${folder}"`);
    if (!field(front, "description")) problems.push(`.claude/skills/${folder}/SKILL.md has no description`);
  }
}

function checkAgents() {
  const dir = path.join(root, ".claude", "agents");
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const base = file.replace(/\.md$/, "");
    const front = frontMatter(fs.readFileSync(path.join(dir, file), "utf8"));
    if (front === undefined) {
      problems.push(`.claude/agents/${file} has no frontmatter`);
      continue;
    }
    if (field(front, "name") !== base) problems.push(`.claude/agents/${file}: name must be "${base}"`);
    if (!field(front, "description")) problems.push(`.claude/agents/${file} has no description`);
    const tools = field(front, "tools");
    if (!tools) problems.push(`.claude/agents/${file} has no tools list`);
    // The release agent reaches the gate but cannot pass it: it may run commands, not change files.
    else if (base === "release" && /\b(Edit|Write|MultiEdit|NotebookEdit)\b/.test(tools)) problems.push(".claude/agents/release.md must not list Edit or Write in its tools");
  }
}

// The text under a "## <heading>" line, up to the next "## " line, trimmed; undefined when there is no such heading.
function section(text, heading) {
  const parts = text.split(/^## /m);
  const part = parts.find((p) => p.split("\n")[0].trim() === heading);
  return part === undefined ? undefined : part.split("\n").slice(1).join("\n").trim();
}

function checkIncidents() {
  const dir = path.join(root, "docs", "incidents");
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "TEMPLATE.md" && f !== "README.md")) {
    const text = readText(path.join("docs", "incidents", file), root);
    for (const heading of ["Loop entry", "Test or eval added"]) {
      if (!section(text, heading)) problems.push(`docs/incidents/${file} needs a non-empty "## ${heading}" section`);
    }
  }
}

checkSettings();
checkClaude();
checkReview();
checkSkills();
checkAgents();
checkIncidents();
problems.forEach((p) => console.log("CONFIG " + p));
console.log(problems.length ? `config check: ${problems.length} problem(s)` : "config check: ok");
process.exitCode = problems.length ? 1 : 0;
