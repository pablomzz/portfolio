// Shared helpers for the builder tools: git calls, the base ref of a branch check, and frontmatter.
// require("./lib") from a script in tools/. Nothing here prints or exits; each tool keeps its own output.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

// Git gives a hook these variables, and they win over the folder in which a command runs. A self-test that makes a repository
// of its own would then write to the real one. The tools find their repository by their own place, so the variables go.
for (const name of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_PREFIX", "GIT_OBJECT_DIRECTORY", "GIT_COMMON_DIR"]) delete process.env[name];

// git with the given arguments, run in `cwd` (the repo root by default). Throws when git fails.
const git = (args, cwd = root) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
// The same, but an empty string when git fails.
const tryGit = (args, cwd = root) => { try { return git(args, cwd); } catch { return ""; } };
const lines = (text) => text.split("\n").filter(Boolean);

// The base a branch check compares against: PLAN_BASE, or origin/main. `present` says whether git knows it.
function baseRef(cwd = root) {
  const ref = process.env.PLAN_BASE || "origin/main";
  return { ref, present: tryGit(["rev-parse", "--verify", "--quiet", ref], cwd) !== "" };
}

// A file under the repo root as text, or "" when it does not exist.
const readText = (file, base = root) => { try { return fs.readFileSync(path.join(base, file), "utf8"); } catch { return ""; } };

// The YAML frontmatter block of a markdown file (the text between the first two --- lines), or undefined.
const frontMatter = (text) => (text.match(/^---\n([\s\S]*?)\n---/) || [])[1];
// One `key: value` line of a frontmatter block, trimmed, or undefined.
const field = (front, key) => ((front || "").match(new RegExp(`^${key}:[ \\t]*(.*)$`, "m")) || [])[1]?.trim();

module.exports = { root, git, tryGit, lines, baseRef, readText, frontMatter, field };
