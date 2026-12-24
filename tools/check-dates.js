// node tools/check-dates.js   (TODAY=yymmdd overrides today's Córdoba date, for tests)
// Every date in the repo is Córdoba time (GMT-3). This fails when a dated name in docs/intent, docs/spec,
// docs/plan or docs/incidents is later than today there, or when the newest Version history entry is.
// The date comes from the Córdoba zone only, never from UTC or the session clock.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const cordobaToday = () => execFileSync("date", ["+%y%m%d"], { env: { ...process.env, TZ: "America/Argentina/Cordoba" } }).toString().trim();
const today = process.env.TODAY || cordobaToday();
const problems = [];

for (const dir of ["docs/intent", "docs/spec", "docs/plan", "docs/incidents"]) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) continue;
  for (const f of fs.readdirSync(full)) {
    const m = f.match(/^(\d{6})-/);
    if (m && m[1] > today) problems.push(dir + "/" + f + " is dated " + m[1] + ", later than today (" + today + ", Córdoba)");
  }
}

// The newest Version history entry is the first "{v:" line in apps/kit/src/data/87-releases.js; its date is d:"yyyy-mm-dd".
const releases = path.join(root, "apps/kit/src/data/87-releases.js");
if (fs.existsSync(releases)) {
  const m = fs.readFileSync(releases, "utf8").match(/\{v:"\d+",d:"(\d{4})-(\d{2})-(\d{2})"/);
  if (m) {
    const yymmdd = m[1].slice(2) + m[2] + m[3];
    if (yymmdd > today) problems.push("apps/kit/src/data/87-releases.js newest entry is dated " + yymmdd + ", later than today (" + today + ", Córdoba)");
  }
}

for (const p of problems) console.log("DATE " + p);
console.log(problems.length ? "date check: " + problems.length + " problem(s)" : "date check: ok, nothing dated after " + today + " (Córdoba)");
process.exit(problems.length ? 1 : 0);
