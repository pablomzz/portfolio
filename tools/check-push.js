// node tools/check-push.js              checks every commit here that is not on a remote yet; exits 1 on a finding
// node tools/check-push.js --self-test
// This repository is public, so what a push sends stays public. A file that one commit adds and the next one deletes
// is sent too. So this reads each new version of each file in those commits, and not only the files of today: it looks
// for secrets (tools/check-secrets.js) and personal files (tools/check-private.js). It also reads the author and the
// committer of each commit, because GitHub shows their email addresses. .githooks/pre-push runs it before a push, in any
// session, and tools/hook-push-check.js does it in a session that has the hooks of Claude Code.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root, tryGit } = require("./lib");
const { findSecrets } = require("./check-secrets.js");
const { findings } = require("./check-private.js");

function outgoing(folder = root) {
  const git = (args, input) => execFileSync("git", args, { cwd: folder, input, maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "ignore"] });
  const commits = git(["rev-list", "--all", "HEAD", "--not", "--remotes"]).toString().split("\n").filter(Boolean);
  const found = [], seen = new Map();
  for (const sha of commits) {
    const [author, committer] = git(["show", "-s", "--format=%ae%n%ce", sha]).toString().trim().split("\n");
    if ([author, committer].some((mail) => findings("commit", mail || "").length)) found.push(`commit ${sha.slice(0, 7)} was made with a personal email address`);
    for (const row of git(["diff-tree", "--root", "-r", "-m", "-z", "--no-commit-id", "--diff-filter=d", sha]).toString().matchAll(/:\d+ (\d+) [0-9a-f]+ ([0-9a-f]+) [A-Z]\d*\0([^\0]+)/g)) {
      if (row[1] !== "160000") seen.set(row[2] + " " + row[3], [row[2], row[3], sha]);
    }
  }
  // One git process reads every blob: a header line "<id> blob <size>", then that many bytes and a line end.
  const rows = [...seen.values()], all = rows.length ? git(["cat-file", "--batch"], rows.map(([blob]) => blob).join("\n") + "\n") : Buffer.alloc(0);
  let at0 = 0;
  for (const [, file, sha] of rows) {
    const eol = all.indexOf(10, at0), size = Number(all.subarray(at0, eol).toString().split(" ")[2]);
    const buf = all.subarray(eol + 1, eol + 1 + size);
    at0 = eol + size + 2;
    const text = buf.subarray(0, 8000).includes(0) ? "" : buf.toString("utf8");
    const at = ` (commit ${sha.slice(0, 7)})`;
    found.push(...findings(file, text).map((f) => f + at));
    if (path.basename(file) !== "package-lock.json" && buf.length < 1 << 20) found.push(...findSecrets(text).map((s) => `${file}:${s.line} may hold a secret, ${s.name}` + at));
  }
  return { found: [...new Set(found)], commits: commits.length, files: seen.size };
}

function selfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-push-"));
  const git = (mail, ...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=" + mail, ...args], { cwd: dir, stdio: "ignore" });
  const safe = "1+t@users.noreply.github.com", write = (f, text) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); };
  const commit = (mail) => { git(safe, "add", "-A"); git(mail, "commit", "-qm", "x"); };
  const cases = [];
  try {
    git(safe, "init", "-q", "-b", "main");
    write("a.md", "plain text\n"); commit(safe);
    cases.push(["plain text passes", outgoing(dir).found.length === 0]);
    write("private/x.md", "x\n"); commit(safe);
    fs.rmSync(path.join(dir, "private"), { recursive: true }); commit(safe);
    cases.push(["a personal file that is gone again still counts", outgoing(dir).found.length === 1]);
    git(safe, "update-ref", "refs/remotes/origin/main", "HEAD");
    cases.push(["what the remote has does not count again", outgoing(dir).commits === 0]);
    write("b.js", "const k = '" + "ghp_" + "a1".repeat(20) + "';\n"); commit(safe);
    cases.push(["a key fails, and its value is not printed", outgoing(dir).found.some((f) => /secret/.test(f)) && !outgoing(dir).found.join().includes("a1a1")]);
    cases.push(["a copy where git does not check a push yet", !hookIsOn(dir)]);
    git(safe, "config", "core.hooksPath", ".githooks");
    cases.push(["a copy where git checks each push", hookIsOn(dir)]);
    git(safe, "update-ref", "refs/remotes/origin/main", "HEAD");
    write("c.md", "x\n"); commit("someone@" + "gmail.com");
    cases.push(["a commit with a personal address fails", outgoing(dir).found.length === 1 && !outgoing(dir).found[0].includes("someone")]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("SELF-TEST " + name));
  console.log(bad.length ? `push self-test: ${bad.length} failed` : `push self-test: ${cases.length} cases ok`);
  return bad.length;
}

// True when git runs .githooks/pre-push in this copy. Git keeps that setting out of the repository, so each new copy needs it once.
const hookIsOn = (folder = root) => { const at = tryGit(["config", "core.hooksPath"], folder); return at !== "" && path.resolve(folder, at) === path.join(folder, ".githooks"); };

if (require.main === module) {
  if (process.argv[2] === "--self-test") process.exitCode = selfTest() ? 1 : 0;
  else {
    const { found, commits, files } = outgoing();
    if (!process.env.CI && !hookIsOn()) console.log("WARN git does not check a push in this copy. Run: git config core.hooksPath .githooks");
    found.forEach((f) => console.log("PUSH " + f));
    console.log(found.length ? `push check: ${found.length} finding(s); do not push` : `push check: ok, ${commits} new commits and ${files} versions of files`);
    process.exitCode = found.length ? 1 : 0;
  }
}

module.exports = { outgoing };
