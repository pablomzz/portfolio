// node tools/check-fix-order.js   (PLAN_BASE=<ref> overrides the base, default origin/main)
// S-04.3: a bug fix starts from a failing test. It walks the commits from the base to HEAD in order,
// including those a merge brought in (merge commits themselves are skipped).
// A fix commit (subject "fix: ..." or "fix(scope): ...") that changes apps/kit/src/ warns when no earlier
// commit on the branch changed tests/ or the kit's cases (apps/kit/cases.json). Only warnings: the check always exits 0, because a fix with
// no test can be right (a text fix the suites do not read). A missing base is a skip note.
const { git, lines, baseRef } = require("./lib");

const FIX = /^fix(\([^)]*\))?!?:/;

function run() {
  const warnings = [];
  const { ref: base, present } = baseRef();
  if (!present) return { warnings, note: `fix order: skipped, base ${base} is not present (fetch it, or set PLAN_BASE)` };
  // Every commit in base..HEAD, parents before children, so commits brought in by a merge are seen.
  // Each line is "<sha> <parent>...": a merge commit (two parents or more) adds no change of its own here.
  const commits = lines(git(["rev-list", "--reverse", "--topo-order", "--parents", `${base}..HEAD`])).map((l) => l.split(" "));
  if (commits.length === 0) return { warnings, note: `fix order: no commits ahead of ${base}` };

  let testSeen = false;
  for (const [sha, ...parents] of commits) {
    if (parents.length > 1) continue;
    const files = lines(git(["diff-tree", "--no-commit-id", "--name-only", "-r", "--root", sha]));
    const subject = git(["log", "-1", "--format=%s", sha]);
    if (FIX.test(subject) && files.some((f) => f.startsWith("apps/kit/src/")) && !testSeen) {
      warnings.push(`${sha.slice(0, 7)} fix to apps/kit/src/ with no earlier test commit`);
    }
    if (files.some((f) => f.startsWith("tests/") || f === "apps/kit/cases.json")) testSeen = true;
  }
  return { warnings, note: `fix order: ${commits.length} commit(s) ahead of ${base} checked` };
}

const result = run();
result.warnings.forEach((w) => console.log("WARN " + w));
console.log(result.note);
console.log(result.warnings.length ? `fix order check: ${result.warnings.length} warning(s), not a failure` : "fix order check: no warnings");
process.exitCode = 0;
