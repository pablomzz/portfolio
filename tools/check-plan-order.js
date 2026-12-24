// node tools/check-plan-order.js   (PLAN_BASE=<ref> overrides the base, default origin/main)
// Checks that a plan file was committed before the first source change on this branch. It walks the
// commits from the base to HEAD in order, including those a merge brought in (merge commits themselves
// are skipped). A commit that changes apps/kit/src/, tests/ or build.js fails the
// check if no earlier commit added a plan under docs/plan/ (TEMPLATE.md does not count). A branch
// with no commits ahead of the base passes, and so does a missing base, which the check says it skipped.
// A release commit (subject "release:") that changes only the release files is exempt: a release is not a change to what a coach does,
// and its plan is the one that already merged (the same rule as the intent gate).
const { git, lines, baseRef } = require("./lib");

const RELEASE_FILES = /^(package\.json|apps\/kit\/src\/data\/00-meta\.js|apps\/kit\/src\/data\/87-releases\.js|apps\/kit\/src\/shell\.html|docs\/project\/.+)$/;

function run() {
  const { ref: base, present } = baseRef();
  if (!present) return { ok: true, note: `plan order: skipped, base ${base} is not present (fetch it, or set PLAN_BASE)` };
  // Every commit in base..HEAD, parents before children, so commits brought in by a merge are seen.
  // Each line is "<sha> <parent>...": a merge commit (two parents or more) adds no change of its own here.
  const commits = lines(git(["rev-list", "--reverse", "--topo-order", "--parents", `${base}..HEAD`])).map((l) => l.split(" "));
  if (commits.length === 0) return { ok: true, note: `plan order: ok, no commits ahead of ${base}` };

  let planSeen = false;
  for (const [sha, ...parents] of commits) {
    if (parents.length > 1) continue;
    const files = lines(git(["diff-tree", "--no-commit-id", "--name-only", "-r", "--root", sha]));
    const touchesSource = files.some((f) => /^(apps\/kit\/src|tests)\//.test(f) || f === "build.js");
    const subject = git(["log", "-1", "--format=%s", sha]);
    const releaseOnly = /^release:/.test(subject) && files.every((f) => RELEASE_FILES.test(f));
    if (touchesSource && !planSeen && !releaseOnly) {
      return { ok: false, note: `PLAN commit ${sha.slice(0, 7)} changes source before any plan commit under docs/plan/` };
    }
    if (files.some((f) => /^docs\/plan\/.+\.md$/.test(f) && f !== "docs/plan/TEMPLATE.md")) planSeen = true;
  }
  return { ok: true, note: `plan order: ok, ${commits.length} commit(s) ahead of ${base}` };
}

const result = run();
console.log(result.note);
process.exitCode = result.ok ? 0 : 1;
