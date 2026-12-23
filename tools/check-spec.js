// node tools/check-spec.js [--self-test]   (PLAN_BASE=<ref> overrides the base, default origin/main)
// Checks the spec stage (S-02.1 to S-02.5, the playbook's Stage 2). Four parts, and any problem exits 1:
// - Format: each docs/spec/*.md (not TEMPLATE.md or README.md) has the required headings, a Skills:
//   and a Prompt: line under ## Policies applied, and a first Status line in one of the fixed forms.
// - Intent: the ## Intent section names docs/intent/<file>.md, that file exists and it is Accepted.
// - Skills: each name@sha on the Skills: line names a folder in .claude/skills/, and a commit that
//   exists and changed that SKILL.md. `none` is allowed. On a shallow clone the sha part is skipped.
// - Plan link: a plan added on the branch whose ## Spec section names docs/spec/<file>.md must point
//   to a spec that exists and whose ## Intent names an intent the plan's ## Intent names too.
//   A missing base is skipped.
// --self-test runs the in-script cases instead of reading the repo.
const fs = require("fs");
const path = require("path");
const { root, tryGit, lines, baseRef, readText } = require("./lib");
const { intentStatus, linkedIntents } = require("./check-intent");

const HEADINGS = ["Intent", "Requirements", "Design", "Policies applied", "Flagged concerns", "Out of scope", "Status"];
const STATUS = /^(Proposed|Accepted (\d{6}) by owner|Rejected (\d{6}) by owner: \S.*)$/;
const SKILL = /^([\w-]+)@([0-9a-f]{7,40})$/;

const validDay = (d) => { const t = new Date(`20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 6)}T00:00:00Z`); return !isNaN(t) && t.toISOString().slice(2, 10).replace(/-/g, "") === d; };
const section = (text, name) => (text.match(new RegExp(`^## ${name}[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m")) || [])[1];

// The first non-empty line under ## Status that is not an HTML comment, or undefined.
function statusLine(text) {
  const body = section(text, "Status");
  if (body === undefined) return undefined;
  return body.replace(/<!--[\s\S]*?-->/g, "").split("\n").map((l) => l.trim()).find(Boolean);
}

// The docs/spec/*.md paths named in a plan's ## Spec section.
const linkedSpecs = (planText) => [...new Set(((section(planText, "Spec") || "").match(/docs\/spec\/[\w.-]+\.md/g) || []))];

// The text after "Skills:" under ## Policies applied, or undefined.
const skillsLine = (text) => ((section(text, "Policies applied") || "").match(/^Skills:[ \t]*(.*)$/m) || [])[1];

// The problems in one spec file's text: format and the intent link. intents: { "docs/intent/x.md": text }.
function checkFormat(text, intents) {
  const out = [];
  for (const h of HEADINGS) if (section(text, h) === undefined) out.push(`no "## ${h}" heading`);
  const policies = section(text, "Policies applied");
  if (policies !== undefined) {
    const skills = skillsLine(text);
    if (skills === undefined || !skills.trim()) out.push('no "Skills:" line under "## Policies applied"');
    if (!/^Prompt:[ \t]*\S/m.test(policies)) out.push('no "Prompt:" line under "## Policies applied"');
  }
  if (section(text, "Status") !== undefined) {
    const line = statusLine(text);
    const m = (line || "").match(STATUS);
    if (!m) out.push(`Status line "${line || ""}" is not Proposed, "Accepted <yymmdd> by owner" or "Rejected <yymmdd> by owner: <reason>"`);
    else if ((m[2] || m[3]) && !validDay(m[2] || m[3])) out.push(`Status day ${m[2] || m[3]} is not a real day`);
  }
  if (section(text, "Intent") !== undefined) {
    const links = linkedIntents(text);
    if (links.length === 0) out.push("the ## Intent section names no docs/intent/<file>.md");
    for (const link of links) {
      if (!(link in intents)) { out.push(`it links ${link}, which does not exist`); continue; }
      const s = intentStatus(intents[link]);
      if (s.word !== "Accepted") out.push(`it links ${link}, whose Status is ${s.word}, not Accepted`);
    }
  }
  return out;
}

// The problems in a spec's Skills: line. skills: { name: [full shas of the commits that changed its
// SKILL.md] } for each folder in .claude/skills/. commitExists(sha) says whether git knows the commit.
// shallow: skip the sha part. Returns { problems, notes }.
function checkSkills(text, skills, commitExists, shallow) {
  const problems = [];
  const notes = [];
  const value = (skillsLine(text) || "").trim();
  if (!value || /^none\b/.test(value)) return { problems, notes };
  for (const item of value.split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = item.match(SKILL);
    if (!m) { problems.push(`skill "${item}" is not <name>@<short sha>`); continue; }
    const [, name, sha] = m;
    if (!(name in skills)) { problems.push(`skill "${name}" has no folder in .claude/skills/`); continue; }
    if (shallow) { notes.push(`${name}@${sha}: sha not checked, shallow clone`); continue; }
    if (!commitExists(sha)) problems.push(`skill ${name}@${sha}: ${sha} is not a commit`);
    else if (!skills[name].some((full) => full.startsWith(sha))) problems.push(`skill ${name}@${sha}: commit ${sha} did not change .claude/skills/${name}/SKILL.md`);
  }
  return { problems, notes };
}

// The plan link. plans: [{ file, text }] added on the branch. specs: { "docs/spec/x.md": text }.
function checkPlans(plans, specs) {
  const out = [];
  for (const plan of plans) {
    const planIntents = linkedIntents(plan.text);
    for (const link of linkedSpecs(plan.text)) {
      if (!(link in specs)) { out.push(`${plan.file} links ${link}, which does not exist`); continue; }
      const specIntents = linkedIntents(specs[link]);
      if (!specIntents.some((i) => planIntents.includes(i))) {
        out.push(`${plan.file} links ${link}, whose intent (${specIntents.join(", ") || "none"}) is not the plan's (${planIntents.join(", ") || "none"})`);
      }
    }
  }
  return out;
}

function selfTest() {
  const spec = (status = "Proposed", intent = "`docs/intent/261020-ok.md`", skills = "plain-english@abc1234") =>
    `# Spec: x\n\n## Intent\n${intent}\n\n## Requirements\n1. r\n\n## Design\nd\n\n## Policies applied\nSkills: ${skills}\nPrompt: "write it"\n\n## Flagged concerns\nnone\n\n## Out of scope\nnothing\n\n## Status\n${status}\n`;
  const intent = (status) => `# Intent: x\n\n## Status\n${status}\n`;
  const intents = { "docs/intent/261020-ok.md": intent("Accepted 261021 by owner"), "docs/intent/261020-new.md": intent("Proposed"), "docs/intent/261020-two.md": intent("Accepted 261022 by owner") };
  const skills = { "plain-english": ["abc1234def5678"], security: ["fff0000aaa1111"] };
  const commits = ["abc1234def5678", "fff0000aaa1111", "1234567890abcd"];
  const commitExists = (sha) => commits.some((c) => c.startsWith(sha));
  const specs = { "docs/spec/261020-x.md": spec() };
  const plan = (intentText, specText) => [{ file: "docs/plan/261025-x.md", text: `# Plan: x\n\n## Intent\n${intentText}\n\n## Spec\n${specText}\n\nSkills: none\n` }];
  const formatCases = [
    ["good spec", spec(), 0],
    ["good: Accepted with a note", spec("Accepted 261022 by owner\nSigned off in chat."), 0],
    ["good: Rejected with a reason", spec("Rejected 261022 by owner: too big"), 0],
    ["bad: missing heading", spec().replace("## Out of scope\nnothing\n\n", ""), 1],
    ["bad: no Prompt line", spec().replace('Prompt: "write it"\n', ""), 1],
    ["bad: no Skills line", spec().replace("Skills: plain-english@abc1234\n", ""), 1],
    ["bad status: free text", spec("Proposed, waiting for the owner"), 1],
    ["bad status: Accepted on an impossible day", spec("Accepted 261340 by owner"), 1],
    ["bad status: Rejected with no reason", spec("Rejected 261022 by owner"), 1],
    ["intent not Accepted", spec("Proposed", "`docs/intent/261020-new.md`"), 1],
    ["intent missing", spec("Proposed", "`docs/intent/261020-gone.md`"), 1],
    ["no intent named", spec("Proposed", "none"), 1],
  ];
  const skillCases = [
    ["good skills", spec(), false, 0],
    ["skills: none", spec("Proposed", undefined, "none"), false, 0],
    ["two good skills", spec("Proposed", undefined, "plain-english@abc1234, security@fff0000"), false, 0],
    ["unknown skill", spec("Proposed", undefined, "brand@abc1234"), false, 1],
    ["sha that is not a commit", spec("Proposed", undefined, "plain-english@9999999"), false, 1],
    ["commit that did not change the SKILL.md", spec("Proposed", undefined, "plain-english@1234567"), false, 1],
    ["skill with no sha", spec("Proposed", undefined, "plain-english"), false, 1],
    ["shallow: sha not checked", spec("Proposed", undefined, "plain-english@9999999"), true, 0],
    ["shallow: unknown skill still fails", spec("Proposed", undefined, "brand@abc1234"), true, 1],
  ];
  const planCases = [
    ["plan linking a spec with the same intent", plan("`docs/intent/261020-ok.md`", "`docs/spec/261020-x.md`"), 0],
    ["plan linking a spec with a different intent", plan("`docs/intent/261020-two.md`", "`docs/spec/261020-x.md`"), 1],
    ["plan linking a missing spec", plan("`docs/intent/261020-ok.md`", "`docs/spec/261020-gone.md`"), 1],
    ["plan with an inline spec", plan("`docs/intent/261020-ok.md`", "The change must do x."), 0],
    ["plan with Spec: none", plan("none: small fix", "none: small fix"), 0],
  ];
  let bad = 0;
  const expect = (name, want, got) => { if (want !== got) { bad += 1; console.log(`SPEC self-test ${name}: expected ${want}, got ${got}`); } };
  for (const [name, text, want] of formatCases) expect(name, want, checkFormat(text, intents).length);
  for (const [name, text, shallow, want] of skillCases) expect(name, want, checkSkills(text, skills, commitExists, shallow).problems.length);
  for (const [name, plans, want] of planCases) expect(name, want, checkPlans(plans, specs).length);
  const total = formatCases.length + skillCases.length + planCases.length;
  console.log(bad ? `spec self-test: ${bad} of ${total} cases differ` : `spec self-test: ${total} cases ok`);
  return bad === 0;
}

const docFiles = (dir) => (fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)) : [])
  .filter((f) => /\.md$/.test(f) && !["TEMPLATE.md", "README.md"].includes(f)).map((f) => `${dir}/${f}`);

function run() {
  const problems = [];
  const notes = [];
  const shallow = tryGit(["rev-parse", "--is-shallow-repository"]) === "true";
  const intents = Object.fromEntries(docFiles("docs/intent").map((f) => [f, readText(f)]));
  const specFiles = docFiles("docs/spec");
  const specs = Object.fromEntries(specFiles.map((f) => [f, readText(f)]));
  const skillDir = path.join(root, ".claude/skills");
  const skills = Object.fromEntries((fs.existsSync(skillDir) ? fs.readdirSync(skillDir) : [])
    .filter((n) => fs.statSync(path.join(skillDir, n)).isDirectory())
    .map((n) => [n, shallow ? [] : lines(tryGit(["log", "--format=%H", "--", `.claude/skills/${n}/SKILL.md`]))]));
  const commitExists = (sha) => tryGit(["cat-file", "-t", `${sha}^{commit}`]) === "commit";
  for (const file of specFiles) {
    for (const p of checkFormat(specs[file], intents)) problems.push(`${file}: ${p}`);
    const s = checkSkills(specs[file], skills, commitExists, shallow);
    problems.push(...s.problems.map((p) => `${file}: ${p}`));
    if (s.notes.length) notes.push(`${file}: ${s.notes.length} skill sha(s) not checked, shallow clone`);
  }

  const base = baseRef();
  if (!base.present) notes.push(`plan link skipped, base ${base.ref} is not present (fetch it, or set PLAN_BASE)`);
  else {
    // Only a plan added on the branch is checked, as in check-intent.js.
    const added = lines(tryGit(["diff", "--name-only", "--diff-filter=A", `${base.ref}...HEAD`, "--", "docs/plan"]))
      .filter((f) => /^docs\/plan\/.+\.md$/.test(f) && f !== "docs/plan/TEMPLATE.md" && fs.existsSync(path.join(root, f)));
    const plans = added.map((file) => ({ file, text: readText(file) }));
    problems.push(...checkPlans(plans, specs));
    const linking = plans.filter((p) => linkedSpecs(p.text).length).length;
    notes.push(`${linking} added plan(s) link a spec (base ${base.ref})`);
  }
  if (problems.length) {
    problems.forEach((p) => console.log(`SPEC ${p}`));
    console.log(`spec check: ${problems.length} problem(s)`);
    return false;
  }
  console.log(`spec check: ok, ${specFiles.length} spec file(s)${notes.length ? `; ${notes.join("; ")}` : ""}`);
  return true;
}

module.exports = { checkFormat, checkSkills, checkPlans, linkedSpecs };

if (require.main === module) {
  const ok = process.argv.includes("--self-test") ? selfTest() : run();
  process.exitCode = ok ? 0 : 1;
}
