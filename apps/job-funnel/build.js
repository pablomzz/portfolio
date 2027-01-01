// node apps/job-funnel/build.js <folder>   copies the Job Funnel to a new folder, with the made-up jobs in sample/
// Open it through a local web server, because the page reads its data with fetch:
//   node apps/job-funnel/build.js /tmp/funnel && npx http-server /tmp/funnel
// The live page has the same files from site/ and its own data files. Those data files are not in this repository
// (README.md says why). encode() writes the two files the page reads first, in the format of decodeCore() in index.html.
const fs = require("fs");
const path = require("path");

const here = __dirname;
const readJson = (...p) => JSON.parse(fs.readFileSync(path.join(here, ...p), "utf8"));

// The jobs as the two split files: jobs-core.json has the fields of a card, jobs-detail.json the rest, in the same order.
// "made" says that the jobs are made up, and the page says it to the person. A real list never has it.
function encode(jobs) {
  const keys = { loc: [], fam: [], why: [], gaps: [], elig: [], src: [], st: [] };
  const index = (name, value) => {
    const at = keys[name].indexOf(value);
    return at >= 0 ? at : keys[name].push(value) - 1;
  };
  const many = (name, values) => values.map((v) => index(name, v));
  const gen = "sample", today = "2026-12-21";   // the page counts the age of these jobs from the day of the visit, so each build has the same files
  const rows = jobs.map((j) => [j.id, j.t, j.c, many("loc", j.ls), j.url, j.daysAgo, j.s, many("fam", j.fam), many("why", j.why),
    many("gaps", j.gaps), index("elig", j.elig), many("src", j.src), index("st", j.st), j.desc, j.pay, [], 0]);
  return {
    core: { v: 2, made: 1, gen, base: today, li: "", k: keys, r: rows },
    detail: { gen, r: jobs.map((j) => [j.mode, "", "", j.snip]) },
  };
}

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.cpSync(path.join(here, "site"), dest, { recursive: true });
  const { core, detail } = encode(readJson("sample", "jobs.json"));
  fs.writeFileSync(path.join(dest, "jobs-core.json"), JSON.stringify(core));
  fs.writeFileSync(path.join(dest, "jobs-detail.json"), JSON.stringify(detail));
  fs.copyFileSync(path.join(here, "sample", "companies.json"), path.join(dest, "companies.json"));
  return core.r.length;
}

if (require.main === module) {
  const dest = process.argv[2];
  if (!dest) {
    console.error("usage: node apps/job-funnel/build.js <new folder>");
    process.exit(2);
  }
  console.log(`built ${dest} with ${build(dest)} made-up jobs`);
}

module.exports = { build, encode };
