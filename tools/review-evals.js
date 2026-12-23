// node tools/review-evals.js                  prints what the readers caught of the mistakes that we know
// node tools/review-evals.js --write          writes evals/reviews/README.md from evals/reviews/results.json
// node tools/review-evals.js --prepare <dir> [pr...]   makes one blind folder for each pull request: the change, the
//                                             files after it with no history, and the REVIEW.md of today
// node tools/review-evals.js --check
// A person or a session starts the readers, one fresh context for each folder. This script does not run a model.
// The numbers of the pull requests go to <dir>-key.json, beside the folder, so that the reader cannot look it up.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { root } = require("./lib");

const RESULTS = path.join(root, "evals", "reviews", "results.json");
const PAGE = path.join(root, "evals", "reviews", "README.md");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });

// The best that we know today: for each mistake, the last run that read its pull request.
function tally({ known, healthy, runs }) {
  const last = (pr) => runs.filter((r) => r.read.includes(pr)).at(-1);
  const upTo = (n) => ({ known, healthy, runs: runs.filter((r) => r.n <= n) });
  const caught = known.filter((k) => last(k.pr)?.caught.includes(k.id));
  const noise = healthy.reduce((sum, pr) => sum + (last(pr)?.healthy[pr] || 0), 0);
  return { caught: caught.length, known: known.length, noise, healthy: healthy.length, ids: caught.map((k) => k.id), upTo };
}

function problems(data) {
  const found = [];
  const ids = new Set(data.known.map((k) => k.id));
  for (const r of data.runs) {
    r.caught.filter((id) => !ids.has(id)).forEach((id) => found.push(`run ${r.n} names ${id}, which is not on the list`));
    r.caught.filter((id) => ids.has(id) && !r.read.includes(data.known.find((k) => k.id === id).pr)).forEach((id) => found.push(`run ${r.n} caught ${id} and did not read its pull request`));
    Object.keys(r.healthy).filter((pr) => !r.read.includes(Number(pr))).forEach((pr) => found.push(`run ${r.n} counts #${pr} and did not read it`));
  }
  return found;
}

function page(data) {
  const all = tally(data);
  const code = (list) => list.filter((k) => k.pr !== 63);
  const mark = (r, k) => (!r.read.includes(k.pr) ? "not read" : r.caught.includes(k.id) ? "caught" : "missed");
  const at = (n) => tally(all.upTo(n));
  return [
    "# Can our reviewer catch our own past mistakes?",
    "",
    "`tools/review-evals.js` makes this page from `results.json`. " + `${data.known.length} mistakes went into merged pull requests and were found later. A reader with a fresh context gets the same change, and does not know if it is sound.`,
    "",
    "| | Known mistakes caught | In code and process | In the survival guide | Important comments on healthy changes |",
    "|---|---|---|---|---|",
    ...data.runs.map((r) => {
      const t = at(r.n), n = (set) => set.filter((k) => t.ids.includes(k.id)).length + " of " + set.length;
      return `| After run ${r.n}, ${r.rules} | **${t.caught} of ${t.known}** | ${n(code(data.known))} | ${n(data.known.filter((k) => k.pr === 63))} | ${t.noise} on ${t.healthy} |`;
    }),
    "",
    "## Read these numbers with care",
    "",
    "- One run each. A reader can catch a mistake once and miss it the next time. Three runs each would show that, and we have not paid for them.",
    "- Seventeen mistakes in seven changes is a small set, below the twenty changes that the public guides suggest. It is all that this repository has.",
    "- Run 2 read the same changes that taught us the five questions, so its number is too kind. In the survival guide, it was also told which chapters to read first.",
    "- The first test on changes that the rules had never seen is in [`docs/reviews/`](../../docs/reviews/261223-rounds-1-to-3.md): three readers found 31 problems in the first three rounds of this work.",
    "- A comment on a healthy change is not always noise. The one on #38 was right: the kit still speaks of a button that #38 took away.",
    "",
    "## Mistake by mistake",
    "",
    "| Change | The mistake | Repaired in | " + data.runs.map((r) => `Run ${r.n}`).join(" | ") + " |",
    "|---|---|---|" + data.runs.map(() => "---|").join(""),
    ...data.known.map((k) => `| #${k.pr} | ${k.what} | #${k.fixed} | ${data.runs.map((r) => mark(r, k)).join(" | ")} |`),
    "",
    "## What the readers found that nobody knew",
    "",
    ...data.newly_found.map((n) => `- ${n.what[0].toUpperCase() + n.what.slice(1)}: ${n.now}.`),
    "",
    "## Run it again",
    "",
    "Run it when `REVIEW.md` changes, and add each new mistake to `results.json` on the day that its repair is merged.",
    "",
    "1. `node tools/review-evals.js --prepare /tmp/review` makes the blind folders.",
    "2. Give each folder to a session with a fresh context. Ask for the important findings, each with a failing case.",
    "3. Compare the answers with the list, and add a run to `results.json`. A mistake counts only when the reader called it important.",
    "4. `node tools/review-evals.js --write`.",
    "",
  ].join("\n");
}

function prepare(dir, prs, data) {
  const wanted = prs.length ? prs.map(Number) : [...new Set(data.known.map((k) => k.pr).concat(data.healthy))];
  const key = {};
  // The order comes from the number, mixed up, so a reader cannot guess which ones are the healthy ones.
  wanted.sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101)).forEach((pr, i) => {
    const merge = git("log", "--all", "--merges", "--format=%H", `--grep=^Merge pull request #${pr} `).trim().split("\n")[0];
    if (!merge) throw new Error(`no merge commit for #${pr}`);
    const to = path.join(dir, `change-${i + 1}`);
    fs.mkdirSync(path.join(to, "repo"), { recursive: true });
    fs.writeFileSync(path.join(to, "change.diff"), git("diff", `${merge}^1...${merge}^2`));
    fs.writeFileSync(path.join(to, "commits.txt"), git("log", "--format=- %s", "--no-merges", `${merge}^1..${merge}^2`));
    fs.writeFileSync(path.join(to, "all.tar"), execFileSync("git", ["archive", `${merge}^2`], { cwd: root, maxBuffer: 1 << 29 }));
    execFileSync("tar", ["-xf", path.join(to, "all.tar"), "-C", path.join(to, "repo")]);
    fs.rmSync(path.join(to, "all.tar"));
    for (const place of [to, path.join(to, "repo")]) fs.copyFileSync(path.join(root, "REVIEW.md"), path.join(place, "REVIEW.md"));
    key[`change-${i + 1}`] = pr;
  });
  fs.writeFileSync(path.join(dir, "..", path.basename(dir) + "-key.json"), JSON.stringify(key, null, 1) + "\n");
  console.log(`${wanted.length} blind folders in ${dir}`);
}

function main(argv) {
  const data = JSON.parse(fs.readFileSync(RESULTS, "utf8"));
  if (argv[0] === "--prepare" && argv[1]) { prepare(path.resolve(argv[1]), argv.slice(2), data); return true; }
  if (argv[0] === "--write") fs.writeFileSync(PAGE, page(data));
  const found = problems(data);
  if (!fs.existsSync(PAGE) || fs.readFileSync(PAGE, "utf8") !== page(data)) found.push("evals/reviews/README.md differs from its results; run node tools/review-evals.js --write");
  found.forEach((p) => console.log("REVIEW EVALS " + p));
  const t = tally(data);
  console.log(`review evals: ${t.caught} of ${t.known} known mistakes caught, ${t.noise} important comments on ${t.healthy} healthy changes${found.length ? `; ${found.length} problem(s)` : ""}`);
  return !found.length;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { tally, problems };
