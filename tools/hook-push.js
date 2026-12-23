// const { pushes } = require("./hook-push");   pushes(command, folder) -> [{ main, force, folder }]
// Reads the git pushes in a shell command, for tools/hook-gate.js. Each push gives one entry:
//   main    true when the push reaches main: main is the whole target of a refspec (main, HEAD:main, :main,
//           refs/heads/main), the push sends every branch (--all, --mirror), or it names no branch and the
//           current branch, or the branch it pushes to, is main. A name such as feature/main-menu is not main.
//   folder  the folder of the push, after a cd in front and git -C
//   force   true for --force, --force-with-lease, --force-if-includes, a short flag with f, or a + refspec.
// A push that names no branch needs the current branch, so this asks git in the push's folder: the folder of the
// call, after a cd in front and git -C. It errs toward main: a folder git cannot read, a branch in a shell
// variable, or a switch to main earlier in the command counts as main.
// It is a pattern match on the command text, not a shell. A push hidden in a script file is not seen.
const { spawnSync } = require("child_process");
const path = require("path");

const pushRe = /\bgit((?:\s+-[Cc]\s+\S+|\s+--?[\w-]+(?:=\S+)?)*)\s+push\b(.*)/;
// The push flags that take their value as the next word.
const valueFlags = new Set(["-o", "--push-option", "--repo", "--receive-pack", "--exec"]);
const unquote = (word) => word.replace(/["'()]/g, "");
const isMain = (ref) => /^(refs\/heads\/)?main$/.test(ref);

function gitText(folder, args) {
  const r = spawnSync("git", args, { cwd: folder, encoding: "utf8", timeout: 3000 });
  return r.status === 0 ? r.stdout.trim() : null;
}

// True when a push of the current branch reaches main, or when git cannot say.
function onMain(folder) {
  const branch = gitText(folder, ["symbolic-ref", "--short", "HEAD"]);
  if (branch === null) return true;
  const target = gitText(folder, ["rev-parse", "--abbrev-ref", "@{push}"]);
  return isMain(branch) || /^[^/]+\/main$/.test(target || "");
}

function readPush(options, rest, folder, before) {
  const words = rest.trim().split(/\s+/).map(unquote).filter(Boolean);
  const flags = [];
  const names = [];
  for (let i = 0; i < words.length; i += 1) {
    if (words[i].startsWith("-")) {
      flags.push(words[i]);
      if (valueFlags.has(words[i])) i += 1;
    } else names.push(words[i]);
  }
  const refs = names.slice(1);
  const force = flags.some((f) => /^--force/.test(f) || /^-[a-z]*f/.test(f)) || refs.some((r) => r.startsWith("+"));
  const targets = refs.map((r) => r.replace(/^\+/, "").replace(/^.*:/, ""));
  const current = !refs.length || targets.some((t) => t === "HEAD" || t === "@" || /[$`]/.test(t));
  const everyBranch = flags.some((f) => f === "--all" || f === "--branches" || f === "--mirror");
  const dashC = [...options.matchAll(/\s-C\s+(\S+)/g)].map((m) => unquote(m[1]));
  const at = path.resolve(folder, ...dashC);
  if (names.some(isMain) || targets.some(isMain) || everyBranch) return { main: true, force, folder: at };
  if (!current) return { main: false, force, folder: at };
  const switched = /\bgit\s+(?:checkout|switch)\s+(?:-\S+\s+)*main\b(?![-/.\w])/.test(before);
  return { main: switched || onMain(at), force, folder: at };
}

function pushes(command, start) {
  const found = [];
  let folder = start;
  let before = "";
  // A redirect such as 2>&1 holds an &, so it goes before the command is cut into its parts.
  for (const part of command.replace(/\d*>&\d+|&?\d*>>?\s*[^\s;&|]+/g, " ").split(/[;&|\n]+/)) {
    const cd = part.match(/^\s*\(?\s*(?:cd|pushd)\s+(.+?)\s*$/);
    if (cd) folder = path.resolve(folder, unquote(cd[1]).replace(/^~(?=\/|$)/, process.env.HOME || "~"));
    const m = part.match(pushRe);
    if (m) found.push(readPush(m[1], m[2], folder, before));
    before += part + "\n";
  }
  return found;
}

module.exports = { pushes };
