// node refresh/jobs/publish-set.js <merged folder> <new folder>
// node refresh/jobs/publish-set.js --self-test
// Makes the two sets of job files that a refresh may publish, from the files that merge.py wrote:
//   own/     the files as they are, with one person's scores: for a page that only its reader can open
//   public/  the same roles without scores, private contacts, addresses, ratings, and roles seen only on LinkedIn: for the pages that anyone can open
// It fails when the public set still holds one of these. It publishes nothing.
const fs = require("fs");
const os = require("os");
const path = require("path");
const publicData = require("../../apps/one-page/public-data.js");

// What it writes, and what the pages have to leave out. "found" is empty when the set is fit for everyone.
function make(from, to) {
  if (fs.existsSync(to) && fs.readdirSync(to).length) throw new Error(to + " is not empty; give a new folder");
  const own = publicData.read(from), clean = publicData.clean(own), found = publicData.problems(clean);
  if (!found.length) {
    for (const [name, files] of Object.entries({ own, public: clean })) {
      fs.mkdirSync(path.join(to, name), { recursive: true });
      publicData.write(path.join(to, name), files);
    }
  }
  return { found, before: own.core.r.length, after: clean.core.r.length };
}

function selfTest() {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), "publish-set-")), at = (...p) => path.join(top, ...p);
  const row = (id, url, src) => [id, "Coach", "Fabrikam Example", [0], url, 3, 77, [0], [0], [0], 0, [src], 1, 1, 0, [1], 0];
  const files = {
    core: { v: 2, base: "2026-12-26", k: { loc: ["Argentina"], fam: ["AI Enablement"], why: ["Coaching", "Agile"], gaps: ["A gap from a CV"], elig: ["Argentina"], src: ["Company site", "LinkedIn"], st: ["sourced", "apply"] }, r: [row("a", "https://example.com/1", 0), row("b", 0, 1)] },
    detail: { v: 2, r: [["", "", "", "Write to ana@example.com"], ["", "", "", "x"]] },
    companies: { c: { fabrikam: { t: "P", n: "Fabrikam Example", gd: [4.1, 10, ""] } }, a: { "Fabrikam Example": "fabrikam" } },
  };
  const throws = (f) => { try { f(); return false; } catch { return true; } };
  try {
    fs.mkdirSync(at("merged"));
    publicData.write(at("merged"), files);
    const got = make(at("merged"), at("set")), written = fs.readdirSync(at("set"), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
    const text = written.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const cases = [
      ["it writes the three public files, and nothing beside them", written.map((f) => path.relative(at("set"), f)).sort().join() === ["companies.json", "jobs-core.json", "jobs-detail.json"].map((f) => path.join("public", f)).join()],
      ["no score, gap, rating or address of one reader is in what it wrote", !/77|from a CV|4\.1|ana@/.test(text)],
      ["it says how many roles went in and came out", got.before === 2 && got.after === 1 && !got.found.length],
      ["it does not write over an older set", throws(() => make(at("merged"), at("set")))],
    ];
    const bad = cases.filter(([, ok]) => !ok);
    bad.forEach(([name]) => console.log("SELF-TEST " + name));
    console.log(bad.length ? `publish set self-test: ${bad.length} failed` : `publish set self-test: ${cases.length} cases ok`);
    return bad.length ? 1 : 0;
  } finally { fs.rmSync(top, { recursive: true, force: true }); }
}

function main([from, to]) {
  if (from === "--self-test") return selfTest();
  if (!from || !to) { console.error("usage: node refresh/jobs/publish-set.js <merged folder> <new folder>"); return 2; }
  const { found, before, after } = make(from, to);
  found.forEach((p) => console.log("PERSONAL " + p));
  console.log(found.length ? "publish set: stopped, nothing was written" : `publish set: ${before} roles in own/, ${after} in public/, nothing personal in public/`);
  return found.length ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
