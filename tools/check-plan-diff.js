// node tools/check-plan-diff.js   (PLAN_BASE=<ref> overrides the base, default origin/main)
// Warns about a plan file added on this branch: a changed file that its "Files to change" list does
// not name, a measure line left empty, no "How we will know" section, or no "Risk and the test"
// section (S-04.2: each task has a measurable done condition). Only warnings: the check always
// exits 0, so a reviewer reads the warnings and decides. A missing base is a skip note.
const fs = require("fs");
const path = require("path");
const { root, git, lines, baseRef } = require("./lib");

// The backticked paths in the "Files to change" section: a path has a slash or a file extension.
function listedPaths(plan) {
  const section = (plan.match(/^## Files to change[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m) || [])[1] || "";
  const paths = [];
  for (const token of section.match(/`[^`\s]+`/g) || []) {
    const name = token.slice(1, -1);
    if (name.includes("/") || /\.[a-z0-9]+$/i.test(name)) paths.push(name);
  }
  return paths;
}

// A listed path matches itself. A `*` in it matches any name inside one folder (not a deeper one), `**` matches at any
// depth, and a folder such as `apps/kit/` covers what is in it. `apps/` and `apps/**` say too little to count.
const globRe = (p) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, (stars) => (stars.length > 1 ? ".*" : "[^/]*")) + "$");
const isListed = (file, listed) => listed.has(file) || [...listed].some((p) => (p.includes("*") && !/^[^/]+\/\*\*$/.test(p) && globRe(p).test(file)) || (/^[^/]+\/.+\/$/.test(p) && file.startsWith(p)));

function run() {
  const warnings = [];
  const { ref: base, present } = baseRef();
  if (!present) return { warnings, note: `plan diff: skipped, base ${base} is not present (fetch it, or set PLAN_BASE)` };
  const plans = lines(git(["diff", "--name-only", "--diff-filter=A", `${base}...HEAD`, "--", "docs/plan"]))
    .filter((f) => /\.md$/.test(f) && f !== "docs/plan/TEMPLATE.md");
  if (plans.length === 0) return { warnings, note: `plan diff: no plan file added on this branch` };

  const listed = new Set();
  for (const file of plans) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    listedPaths(text).forEach((p) => listed.add(p));
    const measures = text.match(/^- (Leading|Lagging) measure[^\n:]*:[^\n]*$/gm) || [];
    if (!/^## How we will know/m.test(text)) warnings.push(`${file}: no "How we will know" section`);
    for (const line of measures) {
      if (/:\s*$/.test(line)) warnings.push(`${file}: empty measure line: ${line.trim()}`);
    }
    if (measures.length === 0 && /^## How we will know/m.test(text)) warnings.push(`${file}: no measure lines under "How we will know"`);
    if (!/^## Risk and the test/m.test(text)) warnings.push(`${file}: no "Risk and the test" section`);
  }

  const changed = lines(git(["diff", "--name-only", `${base}...HEAD`])).filter((f) => !f.startsWith("docs/plan/"));
  for (const file of changed) {
    if (!isListed(file, listed)) warnings.push(`${file}: changed, but no plan file lists it`);
  }
  return { warnings, note: `plan diff: ${plans.length} plan file(s) checked against ${base}` };
}

const result = run();
result.warnings.forEach((w) => console.log("WARN " + w));
console.log(result.note);
console.log(result.warnings.length ? `plan diff check: ${result.warnings.length} warning(s), not a failure` : "plan diff check: no warnings");
process.exitCode = 0;
