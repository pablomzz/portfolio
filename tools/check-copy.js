// node tools/check-copy.js [--write-baseline]
// Checks the plain-English rules in the pack text (apps/kit/src/packs/*.json): no sentence over 25 words, no contractions.
// Existing violations are listed in tools/copy-baseline.json, so only new ones fail. Fixing a baselined
// sentence removes it from the list; the list should only get shorter. --write-baseline rewrites the list
// from the current text, so review its diff before committing.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const packDir = path.join(root, "apps", "kit", "src", "packs");
const baselineFile = path.join(__dirname, "copy-baseline.json");
const MAX_WORDS = 25;
const CONTRACTION = /\b\w+'(ve|re|ll|d)\b|n't\b/;

function strings(value, where, out) {
  if (typeof value === "string") out.push({ where, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, where + "[" + i + "]", out));
  else if (value && typeof value === "object") for (const k of Object.keys(value)) strings(value[k], where + "." + k, out);
  return out;
}

// Each problem is keyed by file, JSON path and the sentence itself, so a moved or edited sentence shows as new.
function problems() {
  const found = [];
  for (const f of fs.readdirSync(packDir).filter((n) => n.endsWith(".json")).sort()) {
    const texts = strings(JSON.parse(fs.readFileSync(path.join(packDir, f), "utf8")), f, []);
    for (const { where, text } of texts) {
      const plain = text.replace(/<[^>]+>/g, " ");
      for (const s of plain.split(/(?<=[.!?:;]["')\]]?)\s+/)) {
        const words = s.split(/\s+/).filter(Boolean).length;
        if (words > MAX_WORDS) found.push({ rule: "long", where, text: s.trim() });
        if (CONTRACTION.test(s)) found.push({ rule: "contraction", where, text: s.trim() });
      }
    }
  }
  return found;
}

const key = (p) => p.rule + "|" + p.where + "|" + p.text;
const current = problems();

if (process.argv.includes("--write-baseline")) {
  fs.writeFileSync(baselineFile, JSON.stringify(current, null, 2) + "\n");
  console.log("wrote", current.length, "entries to tools/copy-baseline.json");
  process.exit(0);
}

const baseline = new Set(JSON.parse(fs.readFileSync(baselineFile, "utf8")).map(key));
const fresh = current.filter((p) => !baseline.has(key(p)));
const cleared = [...baseline].filter((k) => !current.some((p) => key(p) === k));

if (cleared.length) console.log("baseline entries fixed (remove them with --write-baseline):", cleared.length);
if (fresh.length) {
  console.error("New plain-English problems (" + fresh.length + "):");
  for (const p of fresh) console.error("  " + p.rule + " " + p.where + ": " + p.text.slice(0, 140));
  process.exit(1);
}
console.log("copy check: " + current.length + " known (baselined), 0 new");
