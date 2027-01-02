// node tools/check-push.js              checks every commit here that is not on a remote yet; exits 1 on a finding
// node tools/check-push.js --pushed <remote>   the same for what one push sends; git gives its lines on stdin (.githooks/pre-push)
// node tools/check-push.js --self-test
// This repository is public, so what a push sends stays public. A file that one commit adds and the next one deletes
// is sent too. So this reads each new version of each file in those commits, and not only the files of today: it looks
// for secrets (tools/check-secrets.js) and personal files (tools/check-private.js). It also reads the author, the
// committer and the message of each commit, and each annotated tag, because GitHub shows them too. .githooks/pre-push runs it before a push, in any
// session, and tools/hook-push-check.js does it in a session that has the hooks of Claude Code.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { root, tryGit } = require("./lib");
const { findSecrets } = require("./check-secrets.js");
const { findings } = require("./check-private.js");

const MOST = 1 << 25;   // 32 MB: the largest text that the scan reads. A file above it is a finding, because nobody looked.
// What a person wrote in a commit or a tag. An address of a Claude session in it is no finding: only its owner can open that.
const inWords = (text) => [...findSecrets(text).map((s) => `may hold a secret, ${s.name}`), ...findings("x", text).filter((f) => /email/.test(f)).map(() => "has a personal email address")];

// With no push: every commit here that is on no remote. With a push, { remote, shas }: what these refs bring to that remote.
function outgoing(folder = root, push = null) {
  const git = (args, input) => execFileSync("git", args, { cwd: folder, input, maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "ignore"] });
  const list = (args) => git(args).toString().split("\n").filter(Boolean);
  const found = [], seen = new Map();
  const tags = push ? push.shas.filter((s) => git(["cat-file", "-t", s]).toString().trim() === "tag") : list(["for-each-ref", "--format=%(objecttype) %(objectname)", "refs/tags"]).filter((l) => l.startsWith("tag ")).map((l) => l.slice(4));
  // A remote can be given by its address. Its name says which commits it has.
  const name = push && (list(["remote"]).includes(push.remote) ? push.remote : list(["remote"]).find((n) => tryGit(["remote", "get-url", "--push", n], folder) === push.remote));
  const commits = push ? (push.shas.length ? list(["rev-list", ...push.shas, ...(name ? ["--not", `--remotes=${name}`] : [])]) : []) : list(["rev-list", "--all", "HEAD", "--not", "--remotes"]);
  for (const sha of tags) for (const what of new Set(inWords(git(["cat-file", "tag", sha]).toString()))) found.push(`tag ${sha.slice(0, 7)} ${what}`);
  for (const sha of commits) {
    const [author, committer] = git(["show", "-s", "--format=%ae%n%ce", sha]).toString().trim().split("\n");
    if ([author, committer].some((mail) => findings("commit", mail || "").length)) found.push(`commit ${sha.slice(0, 7)} was made with a personal email address`);
    for (const what of new Set(inWords(git(["show", "-s", "--format=%B", sha]).toString()))) found.push(`commit ${sha.slice(0, 7)} ${what} in its message`);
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
    if (text && buf.length >= MOST) found.push(`${file} is too large to read for secrets` + at);
    found.push(...findings(file, text).map((f) => f + at));
    if (path.basename(file) !== "package-lock.json" && buf.length < MOST) found.push(...findSecrets(text).map((s) => `${file}:${s.line} may hold a secret, ${s.name}` + at));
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
    cases.push(["the setting with no file behind it", !hookIsOn(dir)]);
    write(".githooks/pre-push", "#!/bin/sh\n");
    fs.chmodSync(path.join(dir, ".githooks/pre-push"), 0o644);
    cases.push(["the setting with a file that cannot run", !hookIsOn(dir)]);
    fs.chmodSync(path.join(dir, ".githooks/pre-push"), 0o755);
    cases.push(["a copy where git checks each push", hookIsOn(dir)]);
    // 270102: a reader with a fresh context got each of these past the check.
    const id = (ref) => execFileSync("git", ["rev-parse", ref], { cwd: dir, encoding: "utf8" }).trim();
    const one = (sha, remote = "origin") => outgoing(dir, pushed(remote, `(delete) ${"0".repeat(40)} refs/heads/old 1\nrefs/heads/x ${sha} refs/heads/x ${"0".repeat(40)}\n`));
    const key = "ghp_" + "b2".repeat(20), start = id("HEAD");
    git(safe, "remote", "add", "origin", "https://example.invalid/a.git"); git(safe, "remote", "add", "other", "https://example.invalid/b.git");
    git(safe, "update-ref", "refs/remotes/origin/main", "HEAD");
    write("d.md", "x\n"); git(safe, "add", "d.md"); git(safe, "commit", "-qm", "the key is " + key);
    cases.push(["a key in the message of a commit", one(id("HEAD")).found.some((f) => /secret.*message/.test(f))]);
    cases.push(["a push of another commit does not stop for it", one(start).found.length === 0 && one(start).commits === 0]);
    git(safe, "update-ref", "refs/remotes/other/main", "HEAD");
    cases.push(["a second remote that has the commit already", one(id("HEAD")).found.length === 1 && one(id("HEAD"), "other").found.length === 0 && one(id("HEAD"), "https://example.invalid/b.git").found.length === 0]);
    const loose = id("HEAD");
    git(safe, "reset", "-q", "--hard", start);
    cases.push(["a commit that no branch holds", one(loose).found.length === 1]);
    git("someone@" + "gmail.com", "tag", "-a", "v1", "-m", "the key is " + key);
    cases.push(["an annotated tag with a key and a personal address", one(id("v1")).found.length === 2]);
    git(safe, "tag", "-d", "v1");
    write("big.txt", "x\n".repeat(600000) + key + "\n"); git(safe, "add", "big.txt"); git(safe, "commit", "-qm", "x");
    cases.push(["a key in a file above 1 MB", one(id("HEAD")).found.length === 1]);
    cases.push(["a push that only deletes", outgoing(dir, pushed("origin", `(delete) ${"0".repeat(40)} refs/heads/old ${start}\n`)).found.length === 0]);
    git(safe, "update-ref", "refs/remotes/origin/main", "HEAD"); git(safe, "update-ref", "-d", "refs/remotes/other/main");
    write("c.md", "x\n"); commit("someone@" + "gmail.com");
    cases.push(["a commit with a personal address fails", outgoing(dir).found.length === 1 && !outgoing(dir).found[0].includes("someone")]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("SELF-TEST " + name));
  console.log(bad.length ? `push self-test: ${bad.length} failed` : `push self-test: ${cases.length} cases ok`);
  return bad.length;
}

// True when git runs .githooks/pre-push in this copy. Git keeps that setting out of the repository, so each new copy needs it once.
// A branch from before the hook has no file, and git then runs nothing and says nothing.
const hookIsOn = (folder = root) => {
  const at = tryGit(["config", "core.hooksPath"], folder), file = path.join(folder, ".githooks", "pre-push");
  if (!at || path.resolve(folder, at) !== path.join(folder, ".githooks")) return false;
  try { fs.accessSync(file, fs.constants.X_OK); return true; } catch { return false; }
};
const NONE = /^0+$/;   // git writes a deleted ref with zeros
const pushed = (remote, text) => ({ remote, shas: [...new Set(text.split("\n").map((l) => l.trim().split(/\s+/)[1]).filter((s) => s && !NONE.test(s)))] });

if (require.main === module) {
  if (process.argv[2] === "--self-test") process.exitCode = selfTest() ? 1 : 0;
  else {
    const push = process.argv[2] === "--pushed" ? pushed(process.argv[3] || "", fs.readFileSync(0, "utf8")) : null;
    const { found, commits, files } = outgoing(root, push);
    if (!push && !process.env.CI && !hookIsOn()) console.log("WARN git does not check a push in this copy. Run: git config core.hooksPath .githooks. An older branch needs main first.");
    found.forEach((f) => console.log("PUSH " + f));
    console.log(found.length ? `push check: ${found.length} finding(s); do not push` : `push check: ok, ${commits} new commits and ${files} versions of files`);
    process.exitCode = found.length ? 1 : 0;
  }
}

module.exports = { outgoing };
