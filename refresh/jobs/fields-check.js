// node refresh/jobs/fields-check.js
// A role in jobs-core.json is a list of 17 values with no names, and five files know which place means what: merge.py,
// apps/job-funnel/build.js, apps/one-page/public-data.js, apps/one-page/owner-data.js and decodeCore() in the board's
// index.html. When one of them moves a field alone, the cleaning empties the wrong one, and a score of one reader becomes
// public. So this sends a made-up role, with another value in each field, from each writer through the cleaning to the board, and
// compares the fields by their names.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { load } = require("../../tools/cases.js");
const publicData = require("../../apps/one-page/public-data.js");
const ownerData = require("../../apps/one-page/owner-data.js");
const funnel = path.join(__dirname, "..", "..", "apps", "job-funnel");

const TODAY = "2026-12-10";
const ROLE = { id: "rw1", t: "Title", c: "Company Example", ls: ["Place A", "Place B"], url: "https://example.com/1", d: "2026-12-07", s: 77, fam: ["Family"], why: ["Reason"], gaps: ["Gap"], elig: "Argentina", src: ["Company site"], st: "apply",
  desc: 1, pay: [4000, 5500, 0], kw: ["Word"], yrs: 5, mode: "Remote", sal: "12 USD", ap: "34 applicants", snip: "A short text" };
// What the cleaning changes, and nothing else: the score, the reasons, the gaps and the stage of one reader.
const cleaned = (j) => ({ ...j, s: 0, why: j.kw, gaps: [], st: "sourced" });

// merge.py packs the role as it does in each refresh, and reads its own files back.
const PACK = `
import datetime, json, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, sys.argv[1])
import merge
rows = json.loads(sys.argv[3])
core, detail = merge.pack(rows, datetime.date.fromisoformat(sys.argv[4]), {'mep': 1000, 'date': sys.argv[4]})
for name, data in zip(merge.FILES, (core, detail, {'c': {}, 'a': {}})):
    with open(os.path.join(sys.argv[2], name), 'w', encoding='utf-8') as fh: json.dump(data, fh)
print(json.dumps(merge.read(sys.argv[2])[0]))
`;

// The board's own functions, with the stand-in of tools/cases.js. decodeCore() gives a role its names, and the details come beside it.
function board() {
  const { before } = JSON.parse(fs.readFileSync(path.join(funnel, "cases.json"), "utf8"));
  const page = load([path.join(funnel, "site", "index.html")], before);
  return (core, details) => {
    const roles = JSON.parse(page.get(`JSON.stringify(decodeCore(${JSON.stringify(core)}))`));
    return roles.map((j, i) => ({ ...j, mode: details[i][0], sal: details[i][1], ap: details[i][2], snip: details[i][3] }));
  };
}

const plain = (v) => JSON.stringify(typeof v === "boolean" ? Number(v) : v ?? null);
const differ = (want, have) => (have ? Object.keys(want).filter((k) => plain(want[k]) !== plain(have[k])) : ["the whole role"]);

function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fields-")), found = [], decode = board();
  const compare = (what, want, have) => { const bad = differ(want, have); if (bad.length) found.push(`${what}: ${bad.join(", ")}`); };
  try {
    const only = { ...ROLE, id: "li2", c: "Other Example", url: "https://www.linkedin.com/jobs/view/2/", src: ["LinkedIn"] };
    const back = JSON.parse(execFileSync("python3", ["-c", PACK, __dirname, dir, JSON.stringify([ROLE, only]), TODAY], { encoding: "utf8" }));
    compare("merge.py does not read what it writes", ROLE, back.find((j) => j.id === "rw1"));
    const files = publicData.read(dir), open = publicData.clean(files);
    compare("merge.py and the board differ", ROLE, decode(files.core, files.detail.r).find((j) => j.id === "rw1"));
    compare("the cleaning for everyone and the board differ", cleaned(ROLE), decode(open.core, open.detail.r).find((j) => j.id === "rw1"));
    const { parts } = ownerData.make(files);
    compare("the owner's part and the board differ", cleaned(only), decode(parts[0], parts[0].d).find((j) => j.id === "li2"));
    const sample = path.join(dir, "sample"), first = JSON.parse(fs.readFileSync(path.join(funnel, "sample", "jobs.json"), "utf8"))[0];
    require(path.join(funnel, "build.js")).build(sample);
    const made = publicData.read(sample), { daysAgo, ...want } = first;
    want.d = new Date(Date.parse(made.core.base) - daysAgo * 864e5).toISOString().slice(0, 10);
    compare("build.js of the Job Funnel and the board differ", want, decode(made.core, made.detail.r).find((j) => j.id === first.id));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  found.forEach((f) => console.log("FIELDS " + f));
  console.log(found.length ? `fields check: ${found.length} finding(s)` : "fields check: ok, 5 files agree on 21 fields");
  return found.length ? 1 : 0;
}

process.exitCode = main();
