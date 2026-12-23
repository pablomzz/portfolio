// node tools/check-private.js [folder] | --self-test
// Keeps what is personal out of this public repository. It fails when a file belongs to one person: a CV, a scoring
// profile, collected job data, a search behind a sign-in, a personal email address, or anything in a folder private/.
// With a folder it checks those files instead of the ones that git tracks. The report names the file and the kind of
// finding, and never prints what it found, because a log here is public too.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
// Each sign is split, so that this file does not match itself.
const SIGNS = [
  ["a scoring profile", new RegExp('"family_' + 'weights"\\s*:')],
  ["a search behind a sign-in", new RegExp("jobs-" + "guest/jobs")],
  ["a personal email address", new RegExp("[\\w.+-]+@(?:gmail|hotmail|outlook|yahoo|icloud|proton|live)\\." + "(?:com|me)\\b", "i")],
  ["the id of a private session", new RegExp("claude\\.ai/code/" + "session_|\\bsession[ _]01" + "[0-9A-Za-z]{20}|\\bcse_" + "[0-9A-Za-z]{12}|\\bccr-" + "[0-9a-f]{8}-")],
];
const NAMES = [
  ["a private folder", /(^|\/)private\//],
  ["a document that may be a CV", /\.(?:docx?|pdf|odt|rtf)$/i],
  ["collected job data", /(^|\/)(?:harvest|jobs-core|jobs-detail)[^/]*\.json$/],
  ["a file with secrets", /(^|\/)\.env(?:\.|$)|\.(?:pem|key|p12)$/],
];
const MADE_UP = /^apps\/job-funnel\/sample\//;        // ten made-up jobs
const OTHER_CODE = /^apps\/job-funnel\/site\/lib\//;  // third-party libraries, with their authors' addresses

const findings = (file, text = "") => [
  ...NAMES.filter(([, sign]) => sign.test(file) && !MADE_UP.test(file)),
  ...SIGNS.filter(([, sign]) => !OTHER_CODE.test(file) && sign.test(text)),
].map(([what]) => `${file} is or has ${what}`);

function filesOf(folder) {
  if (!folder) return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
  return fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(folder, path.join(e.parentPath || e.path, e.name)).split(path.sep).join("/")).filter((f) => !f.startsWith(".git/"));
}

function check(folder) {
  const at = folder || root;
  return filesOf(folder).flatMap((file) => {
    const full = path.join(at, file);
    if (!fs.existsSync(full)) return [];
    const buf = fs.readFileSync(full);
    return findings(file, buf.subarray(0, 8000).includes(0) ? "" : buf.toString("utf8"));
  });
}

function selfTest() {
  const profile = '{"family_' + 'weights": {}}';
  const cases = [
    ["a scoring profile fails", findings("refresh/jobs/profile.json", profile).length === 1],
    ["a file in private/ fails", findings("private/notes.md", "x").length === 1],
    ["a personal address fails", findings("docs/a.md", "someone@" + "gmail.com").length === 1],
    ["a CV as a document fails", findings("docs/CV.pdf").length === 1],
    ["collected jobs fail", findings("refresh/harvest.json").length === 1 && findings("apps/x/jobs-core.json").length === 1],
    ["a key file fails", findings(".env").length === 1 && findings("ops/a.pem").length === 1],
    ["the bare id of a session fails", findings("docs/a.md", "Builder: session 01" + "aB3".repeat(8) + ".").length === 1],
    ["a session address fails", findings("docs/a.md", "claude.ai/code/" + "session_1").length === 1],
    ["the made-up jobs pass", !findings("apps/job-funnel/sample/jobs-core.json", "[]").length],
    ["an example address passes", !findings("docs/a.md", "someone@example.com").length],
    ["plain text passes", !findings("README.md", "The job refresh works without a profile.").length],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("SELF-TEST " + name));
  console.log(bad.length ? `private self-test: ${bad.length} failed` : `private self-test: ${cases.length} cases ok`);
  return bad.length;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg === "--self-test") process.exitCode = selfTest() ? 1 : 0;
  else {
    const found = check(arg);
    found.forEach((f) => console.log("PRIVATE " + f));
    console.log(found.length ? `private check: ${found.length} finding(s)` : "private check: ok");
    process.exitCode = found.length ? 1 : 0;
  }
}

module.exports = { check, findings };
