// node tools/release-ready.js [commit]   "ready" when each check of the commit on GitHub has finished and is green
// node tools/release-ready.js --self-test
// Run it before a page goes live. Seven of the eight releases before 23 December 2026 went live while the checks of
// their pull request still ran (docs/sdlc/stage-map.md). It exits 1 when a check is red, still runs or is missing,
// and also when GitHub gives no answer. It needs the gh tool, and it changes nothing.
const { execFileSync } = require("child_process");
const { git, tryGit } = require("./lib");

// The checks that a commit must have. A check that is not on the list still has to be green when it is there.
const NEEDED = ["check", "browser-tests", "full-tests"];
const GREEN = ["success", "skipped", "neutral"];

function verdict(runs) {
  const problems = [];
  // GitHub keeps each run of a check. Only the newest one of a name counts.
  const last = new Map();
  // One that waits in the queue has no start yet, so it is the newest.
  const at = (r) => r.started_at || "9999";
  [...runs].sort((a, b) => (at(a) < at(b) ? -1 : at(a) > at(b) ? 1 : 0)).forEach((r) => last.set(r.name, r));
  NEEDED.filter((n) => !last.has(n)).forEach((n) => problems.push(`${n} has not run`));
  for (const r of last.values()) {
    if (r.status !== "completed") problems.push(`${r.name} still runs`);
    else if (!GREEN.includes(r.conclusion)) problems.push(`${r.name} is ${r.conclusion}`);
    else if (NEEDED.includes(r.name) && r.conclusion !== "success") problems.push(`${r.name} was ${r.conclusion}`);
  }
  return { problems, count: last.size };
}

// The checks of a merge, and those that only its branch has.
const withBranch = (own, branch) => own.concat(branch.filter((b) => !own.some((o) => o.name === b.name)));

function selfTest() {
  const run = (name, conclusion = "success", started_at = "1", status = "completed") => ({ name, conclusion, status, started_at });
  const all = NEEDED.map((n) => run(n));
  const cases = [
    ["all green is ready", verdict(all).problems.length === 0],
    ["a check that still runs is not ready", verdict([...all, run("suites", null, "1", "in_progress")]).problems.length === 1],
    ["a red check is not ready", verdict([...all, run("crowd", "failure")]).problems.length === 1],
    ["no checks at all is not ready", verdict([]).problems.length === NEEDED.length],
    ["a skipped side job is fine", verdict([...all, run("save", "skipped")]).problems.length === 0],
    ["a needed check that was skipped is not", verdict([run("check", "skipped"), run("browser-tests"), run("full-tests")]).problems.length === 1],
    ["a new green run replaces an old red one", verdict([run("check", "failure", "0"), ...all]).problems.length === 0],
    ["a run in the queue counts as the newest", verdict([run("check", null, null, "queued"), ...all]).problems.length === 1],
    ["a merge counts the long tests of its branch", verdict(withBranch(all.slice(0, 2), all)).problems.length === 0],
    ["a red check on main is not hidden by its branch", verdict(withBranch([run("check", "failure")], all)).problems.length === 1],
    ["an old green run does not hide a new red one", verdict([...all, run("check", "failure", "2")]).problems.length === 1],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([n]) => console.log("RELEASE READY self-test failed: " + n));
  console.log(`release-ready self-test: ${cases.length - bad.length}/${cases.length} ok`);
  return !bad.length;
}

function main(argv) {
  if (argv[0] === "--self-test") return selfTest();
  const sha = tryGit(["rev-parse", "--verify", "--quiet", argv[0] || "HEAD"]);
  const repo = (tryGit(["remote", "get-url", "origin"]).match(/([^/:]+\/[^/]+?)(?:\.git)?$/) || [])[1];
  if (!sha || !repo) { console.log(`not ready: git knows no ${sha ? "remote named origin" : "commit " + (argv[0] || "HEAD")}`); return false; }
  // The checks saw the commit, and not what changed on this disk after it.
  const dirty = tryGit(["status", "--porcelain", "--untracked-files=no"]);
  if (dirty) { console.log("not ready: these files changed after the commit, so no check has seen them\n" + dirty); return false; }
  if (sha !== git(["rev-parse", "HEAD"])) console.log(`note: ${sha.slice(0, 7)} is not the commit on this disk, so build the page from it`);
  const runsOf = (commit) => {
    const runs = [];
    for (let page = 1; ; page += 1) {
      const got = JSON.parse(execFileSync("gh", ["api", `repos/${repo}/commits/${commit}/check-runs?per_page=100&page=${page}`], { encoding: "utf8" })).check_runs;
      runs.push(...got);
      if (got.length < 100) return runs;
    }
  };
  let runs;
  try {
    runs = runsOf(sha);
    // The long tests run on the pull request, and not again on main. So a merge also counts the checks of its branch,
    // when the files are the same: a merge that changed something needs its own run.
    const branch = tryGit(["rev-parse", "--verify", "--quiet", `${sha}^2`]);
    if (branch && tryGit(["diff", "--stat", branch, sha]) === "") runs = withBranch(runs, runsOf(branch));
  } catch (err) {
    console.log(`not ready: GitHub gave no answer (${String(err.message).split("\n")[0]})`);
    return false;
  }
  const { problems, count } = verdict(runs);
  console.log(problems.length ? `not ready: ${sha.slice(0, 7)}\n` + problems.map((p) => "  " + p).join("\n") : `ready: ${sha.slice(0, 7)}, ${count} checks are green`);
  return !problems.length;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { verdict };
