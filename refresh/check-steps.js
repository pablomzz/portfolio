// node refresh/check-steps.js --self-test && node refresh/check-steps.js
// The steps of the refresh are texts, so nothing notices when they name a file that has moved. This reads every text in refresh/:
// - a command or a path in it must be a file of this repository;
// - it must not say where a file is kept outside this repository. The steps take any harvest file and any profile, so that
//   each person can run them with their own.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const TOPS = "refresh|apps|tools|ops|docs|tests";
const PATHS = new RegExp(`(?<![\\w/.<-])((?:${TOPS})/[\\w./-]*\\w)`, "g");
// The table of refresh/README.md names its files from refresh/.
const SHORT = /`((?:jobs|kit|survival-kit)\/[\w-]+\.(?:js|py|json)|[\w-]+\.md)`|`(?:node|python3) ((?:(?:jobs|kit|survival-kit)\/)?[\w-]+\.(?:js|py))[ `]/g;
const ELSEWHERE = /\borigin\/(?!main\b)|\b(?:fetch|FETCH_HEAD)\b.*\bharvest|\b(?:private|other|second) (?:repository|repo|one)\b/i;

function problems(name, text, exists) {
  const paths = [...[...text.matchAll(PATHS)].map((m) => m[1]), ...[...text.matchAll(SHORT)].map((m) => "refresh/" + (m[1] || m[2]))];
  const lines = text.split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => ELSEWHERE.test(l));
  return [...[...new Set(paths)].filter((p) => !exists(p)).map((p) => `${name} names ${p}, and there is no such file`), ...lines.map(([n]) => `${name}:${n} says where a file is kept outside this repository`)];
}

function selfTest() {
  const there = (p) => ["refresh/jobs/merge.py", "refresh/jobs.md", "apps/projects.json"].includes(p);
  const cases = [
    ["files that are here pass", problems("a", "`python3 refresh/jobs/merge.py page harvest.json merged`, `jobs.md`, see `apps/projects.json`.", there), 0],
    ["a file that moved is found", problems("a", "`node refresh/jobs/old.js`", there), 1],
    ["a short name in the table counts too", problems("a", "| `jobs/old.py` | `jobs/merge.py` | `python3 jobs/merge.py <page>` | `node old.js --latest <links>` |", there), 2],
    ["a folder of the run is no file of this repository", problems("a", "`<work>/live/portfolio.txt`, `set/public/`", there), 0],
    ["a place outside this repository is found", problems("a", "git show origin/some-branch:harvest.json\nIt is in the private repository.\nIt stays in the private one.", there), 3],
    ["main is no such place", problems("a", "compare it with origin/main", there), 0],
  ];
  const bad = cases.filter(([, found, want]) => found.length !== want);
  bad.forEach(([name, found]) => console.log(`SELF-TEST ${name}: ${JSON.stringify(found)}`));
  console.log(bad.length ? `steps self-test: ${bad.length} failed` : `steps self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

function main(arg) {
  if (arg === "--self-test") return selfTest();
  const texts = fs.readdirSync(__dirname).filter((f) => f.endsWith(".md"));
  const found = texts.flatMap((f) => problems("refresh/" + f, fs.readFileSync(path.join(__dirname, f), "utf8"), (p) => fs.existsSync(path.join(root, p))));
  found.forEach((p) => console.log("STEPS " + p));
  console.log(found.length ? `steps check: ${found.length} finding(s)` : `steps check: ok, ${texts.length} texts`);
  return found.length ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv[2]);
