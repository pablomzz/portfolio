// node tools/check-loop.js   (LOOP_ROOT=<dir> checks a copy of the repo instead)
// Checks the loop entries in docs/project/loop-learnings.md dated 261025 or later. Each must have a
// "Rule or check changed" line, and every file path named in that line must exist in the repo, so a
// learning cannot name a check that is not there. Older entries are not checked.
const fs = require("fs");
const path = require("path");

const root = process.env.LOOP_ROOT || path.join(__dirname, "..");
const file = path.join(root, "docs", "project", "loop-learnings.md");
const FIRST_CHECKED = "261025";
const FILE_EXT = /\.(js|sh|md|json|yml|yaml|html|py)$/;

function problems() {
  const found = [];
  const entries = fs.readFileSync(file, "utf8").split(/^(?=## )/m).filter((e) => e.startsWith("## "));
  for (const entry of entries) {
    const heading = entry.split("\n")[0];
    const date = (heading.match(/^## (\d{6})/) || [])[1];
    if (!date || date < FIRST_CHECKED) continue;
    const rule = entry.split("\n").find((line) => line.startsWith("- **Rule or check changed:**"));
    if (!rule) {
      found.push(`${heading}: no "Rule or check changed" line`);
      continue;
    }
    for (const token of rule.match(/`[^`\s]+`/g) || []) {
      const name = token.slice(1, -1);
      if (!name.includes("/") && !FILE_EXT.test(name)) continue;
      if (!fs.existsSync(path.join(root, name))) found.push(`${heading}: named path does not exist: ${name}`);
    }
  }
  return found;
}

const found = problems();
found.forEach((p) => console.log("LOOP " + p));
console.log(found.length ? `loop check: ${found.length} problem(s)` : "loop check: ok");
process.exitCode = found.length ? 1 : 0;
