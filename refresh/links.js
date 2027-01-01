// node refresh/links.js <out.json> [--few N]     opens the links of every project in apps/projects.json; --few takes N of each
// node refresh/links.js --latest <out.json>      gets the result of the last weekly run on GitHub, from its log
//                                                 and refuses it when it is too old, or when main changed the links since
// node refresh/links.js --fresh <out.json>       starts that run on main now, waits for it, and gets its result as --latest does
// node refresh/links.js --self-test
// It lists the links that are gone, in three lists: "library" (the kit's Library and its news, with the id of the item), "survival-kit" (the
// good news, with the title of the item) and "page" (every other link, with the file that has it).
// It reads one page at a time from a site, with a pause. A site that refuses a script is listed as "not read", not as gone. When a
// site says "too many requests", or gives no answer three times in a row, its other links are not read either.
// It reads the links of this repository. The example postings of the kit are only in its database: refresh/kit.md opens those.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { kit } = require("./kit/data.js");
const content = require("../apps/kit/content.js");

const root = path.join(__dirname, "..");
const PAUSE = 1500, AT_ONCE = 12, SILENT = 3, AGENT = "link-check/1.0 (weekly, low volume)";
const REPO = "pablomzz/portfolio", WORKFLOW = "weekly-links.yml", MARK = "LINKS-JSON ";
// A run of the check takes about six minutes, and the workflow stops it after 30.
const WAIT = 35 * 60e3, LOOK = 60e3;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const projects = () => JSON.parse(fs.readFileSync(path.join(root, "apps", "projects.json"), "utf8"));

// Addresses that are no link to read: names inside code, made-up sites, fonts and code of a library, and claude.ai, which refuses every script.
const NO_LINK = /^(www\.w3\.org|schema\.org|fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|claude\.ai|([\w-]+\.)*example(\.\w+)?|localhost)$/;
// Other people's code, and the collected jobs. Each posting there is checked by the job refresh.
const NOT_OURS = /(^|\/)lib\/|(^|\/)(jobs-core|jobs-detail|companies)\.json$/;

// The addresses in a text that stand whole inside quotes or brackets. An address that the page completes later is not whole.
function linksIn(text) {
  const found = new Set();
  for (const [, url, plus] of text.matchAll(/["'`(>]\s*(https?:\/\/[^\s"'`<>\\)]+)\\?["'`)<\s]\s*(\+?)/g)) {
    if (plus || /[{$]|[?&][\w.-]+=$/.test(url)) continue;
    const plain = url.replace(/&amp;/g, "&").replace(/#.*$/, "").replace(/[.,;]+$/, "");
    try { if (!NO_LINK.test(new URL(plain).hostname)) found.add(plain); } catch { /* not an address */ }
  }
  return [...found];
}

// The project as a visitor gets it, so that a link in a part that the build leaves out does not count.
function linksOf(project, dir) {
  const own = path.join(root, project.folder, "build.js"), dest = path.join(dir, project.id);
  if (fs.existsSync(own)) require(own).build(dest);
  else fs.cpSync(path.join(root, project.folder, "site"), dest, { recursive: true });
  const files = fs.readdirSync(dest, { recursive: true }).map((f) => f.split(path.sep).join("/")).filter((f) => /\.(html|js|json)$/.test(f) && !NOT_OURS.test(f)).sort();
  return files.flatMap((f) => linksIn(fs.readFileSync(path.join(dest, f), "utf8")).map((url) => ({ list: "page", project: project.id, id: f, url })));
}

function everyLink(few) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "links-"));
  const news = JSON.parse(fs.readFileSync(path.join(root, "apps", "survival-kit", "source", "news.json"), "utf8"));
  const added = content.read();
  const named = [...kit().library.map((r) => ({ list: "library", project: "ai-coach-kit", id: r.id, url: r.url })), ...[...added.resources, ...added.news].map(({ id, data }) => ({ list: "library", project: "ai-coach-kit", id, url: data.u || data.url })), ...news.flatMap((n) => n[6].map(([, url]) => ({ list: "survival-kit", project: "survival-kit", id: n[4], url })))];
  try {
    return projects().flatMap((p) => {
      const own = named.filter((l) => l.project === p.id), have = new Set(own.map((l) => l.url));
      const rest = linksOf(p, dir).filter((l) => !have.has(l.url) && have.add(l.url));
      return [...own.slice(0, few), ...rest.slice(0, few)];
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function status(url) {
  for (const method of ["HEAD", "GET"]) {
    if (method === "GET") await wait(PAUSE);
    try {
      const r = await fetch(url, { method, redirect: "follow", headers: { "user-agent": AGENT }, signal: AbortSignal.timeout(20000) });
      if (r.body) await r.body.cancel();
      if (r.ok) return { code: r.status, home: new URL(r.url).pathname === "/" && new URL(url).pathname.length > 1 };
      if (method === "GET" || r.status === 429) return { code: r.status };
    } catch (err) {
      if (method === "GET") return { code: 0, error: err.cause && err.cause.code ? err.cause.code : err.name };
    }
  }
}

// Reads the links of one site, one after the other. read(url) gives what status() gives.
async function readSite(urls, read, pause = PAUSE) {
  const got = new Map();
  let silent = 0, stop = "";
  for (const url of urls) {
    if (stop) { got.set(url, { code: 0, error: stop }); continue; }
    const r = await read(url);
    got.set(url, r);
    silent = r.code ? 0 : silent + 1;
    if (r.code === 429) stop = "the site asked for fewer requests";
    else if (silent === SILENT && r.error !== "ENOTFOUND") stop = "the site does not answer";
    await wait(pause);
  }
  return got;
}

const verdict = (r) => ([404, 410].includes(r.code) || r.error === "ENOTFOUND" || r.home ? "gone" : r.code >= 200 && r.code < 300 ? "open" : "unread");

async function collect(out, few) {
  const links = everyLink(few), read = new Map(), bad = [], unread = [], hosts = {};
  const count = Object.fromEntries(projects().map((p) => [p.id, { open: 0, gone: 0, unread: 0 }]));   // a project with no link has its zeros
  for (const url of new Set(links.map((l) => l.url))) (hosts[new URL(url).host] ||= []).push(url);
  const sites = Object.values(hosts).sort((a, b) => a.length - b.length);
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let site = sites.pop(); site; site = sites.pop()) {
      for (const [url, r] of await readSite(site, status)) read.set(url, r);
    }
  }));
  for (const link of links) {
    const r = read.get(link.url), what = verdict(r), row = { ...link, code: r.home ? "goes to the home page" : r.code || r.error };
    count[link.project][what] += 1;
    if (what === "gone") bad.push(row);
    if (what === "unread") unread.push(row);
  }
  const day = new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" });
  fs.writeFileSync(out, JSON.stringify({ day, few: Number.isFinite(few) ? few : 0, ok: links.length - bad.length - unread.length, projects: count, bad, unread }, null, 1) + "\n");
  for (const [id, c] of Object.entries(count)) console.log(`${id}: ${c.open} open, ${c.gone} gone, ${c.unread} not read`);
}

// A log of GitHub has the time in front of each line, and the lines of every step.
function fromLog(log) {
  // A long log is joined from parts, and each part starts with an invisible mark (U+FEFF).
  const lines = log.replaceAll("\uFEFF", "").split("\n").map((l) => l.replace(/^\S+Z /, "").replace(/\r$/, "")).filter((l) => l.startsWith(MARK)).map((l) => l.slice(MARK.length));
  if (!lines.length) throw new Error("the log has no result");
  const got = JSON.parse(lines.join("\n"));
  if (!/^\d{4}-\d\d-\d\d$/.test(got.day) || !Array.isArray(got.bad) || !Array.isArray(got.unread) || !got.projects) throw new Error("the result in the log is not whole");
  return got;
}

// The newest run that is ours. A pull request from a copy of this repository can also have a branch with the name main, so its run
// must not count. When the newest run failed, there is no result: an older one would look like this week.
function newest(runs) {
  const own = runs.filter((r) => ["schedule", "workflow_dispatch"].includes(r.event) && r.head_repository?.full_name === REPO && r.status === "completed");
  if (!own.length) throw new Error("no run on GitHub has finished");
  if (own[0].conclusion !== "success") throw new Error(`the run of ${own[0].created_at} ended with "${own[0].conclusion}"`);
  return own[0];
}

// A result is this week's only when nothing that the links come from changed after its run. Otherwise a repaired link comes back
// as gone, and a new link is not read. A commit on main that changes only docs or tests changes no link, so it keeps the result.
const SOURCES = /^(apps\/|refresh\/links\.js$|refresh\/kit\/data\.js$)/, OLD_DAYS = 8, MAX_FILES = 300;
function fresh(run, compare, now = Date.now()) {
  const when = Date.parse(run.created_at);
  if (!run.head_sha || !(when <= now)) throw new Error(`the run of ${run.created_at} names no commit or no day`);
  if ((now - when) / 864e5 > OLD_DAYS) throw new Error(`the run of ${run.created_at} is older than ${OLD_DAYS} days`);
  if (!["identical", "ahead"].includes(compare.status)) throw new Error(`main does not start from the commit of the run of ${run.created_at}`);
  const files = compare.files || [], changed = files.flatMap((f) => [f.filename, f.previous_filename]).filter((f) => f && SOURCES.test(f));
  // GitHub lists at most 300 files, so a longer list may hide a change.
  if (changed.length || files.length >= MAX_FILES) throw new Error(`main changed what the links come from after the run of ${run.created_at} (${changed.slice(0, 3).join(", ") || "too many files to tell"}): a new run is needed`);
  return run;
}

const gh = (where, ...more) => execFileSync("gh", ["api", ...more, `repos/${REPO}/${where}`], { encoding: "utf8", maxBuffer: 1 << 28 });

// The run that a start of the check made: a run by hand on main that began after the start. An older run never counts.
function startedSince(runs, since) {
  return runs.filter((r) => r.event === "workflow_dispatch" && r.head_branch === "main" && r.head_repository?.full_name === REPO && Date.parse(r.created_at) >= Date.parse(since)).sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
}

// Starts the check on main once, waits for that run, and reads its result. It never starts a second run.
async function startFresh(out) {
  const since = new Date(Date.now() - 5e3).toISOString();
  gh(`actions/workflows/${WORKFLOW}/dispatches`, "-X", "POST", "-f", "ref=main");
  for (const end = Date.now() + WAIT; Date.now() < end;) {
    await wait(LOOK);
    const run = startedSince(JSON.parse(gh(`actions/workflows/${WORKFLOW}/runs?branch=main&event=workflow_dispatch&per_page=20`)).workflow_runs, since);
    if (!run || run.status !== "completed") continue;
    if (run.conclusion !== "success") throw new Error(`the new run ended with "${run.conclusion}"`);
    return latest(out);
  }
  throw new Error(`the new run did not end within ${WAIT / 60e3} minutes`);
}

function latest(out) {
  const run = newest(JSON.parse(gh(`actions/workflows/${WORKFLOW}/runs?branch=main&per_page=50`)).workflow_runs);
  fresh(run, JSON.parse(gh(`compare/${run.head_sha}...main`)));
  const job = JSON.parse(gh(`actions/runs/${run.id}/jobs`)).jobs.find((j) => j.name === "links");
  const got = fromLog(gh(`actions/jobs/${job.id}/logs`));
  fs.writeFileSync(out, JSON.stringify(got, null, 1) + "\n");
  console.log(`links of ${got.day}: ${got.ok} open, ${got.bad.length} gone, ${got.unread.length} not read`);
}

async function selfTest() {
  const run = (more) => ({ event: "schedule", status: "completed", conclusion: "success", head_repository: { full_name: REPO }, created_at: "2026-12-27", ...more });
  const site = async (codes) => { let calls = 0; const got = await readSite(codes.map((_, i) => "u" + i), async () => { calls += 1; return codes[calls - 1]; }, 0); return calls + " " + [...got.values()].map((r) => r.code).join(); };
  const dead = { code: 0, error: "TimeoutError" };
  const result = { day: "2026-12-27", few: 0, ok: 1, projects: { a: { open: 1, gone: 1, unread: 0 } }, bad: [{ url: "https://a.org/x" }], unread: [] };
  const log = ["2026-12-27T23:50:00.1Z a: 1 open", ...JSON.stringify(result, null, 1).split("\n").map((l) => `2026-12-27T23:50:00.1Z ${MARK}${l}`), "2026-12-27T23:50:01.1Z the end"].join("\n");
  const throws = (f) => { try { f(); return false; } catch { return true; } };
  const NOW = Date.parse("2026-12-28T12:37:00Z");   // a Monday, the morning after the run of the Sunday
  const ids = new Set(everyLink(1).map((l) => l.project));
  const tests = [
    ["a link in an attribute, in a script and in JSON", linksIn(`<a href="https://a.org/x">, u:'https://b.org/y', {\\"u\\":\\"https://c.org/z\\"}`).join() === "https://a.org/x,https://b.org/y,https://c.org/z"],
    ["an address that the page completes is left out", linksIn("'https://a.org/?q='+x `https://b.org/${id}` 'https://c.org/p/' + id").length === 0],
    ["a sign = at the end of a value, and a space after the quote", linksIn('"https://a.org/?k=ab==" " https://b.org/x"').join() === "https://a.org/?k=ab==,https://b.org/x"],
    ["a name inside code and a made-up site are left out", linksIn('"http://www.w3.org/2000/svg" "https://example.com/a" "https://jobs.example/a" "https://claude.ai/x" "https://cdnjs.cloudflare.com/ajax/"').length === 0],
    ["the part after # and a sign after the address do not count", linksIn('"https://a.org/x#part" (https://a.org/x.)').join() === "https://a.org/x"],
    ["a closed door is not a missing page", verdict({ code: 403 }) === "unread" && verdict({ code: 0, error: "TimeoutError" }) === "unread" && verdict({ code: 404 }) === "gone" && verdict({ code: 200, home: true }) === "gone" && verdict({ code: 200 }) === "open"],
    ["a site that asks for fewer requests gets no more", await site([{ code: 200 }, { code: 429 }, { code: 200 }]) === "2 200,429,0"],
    ["a site that does not answer three times in a row gets no more", await site([dead, dead, { code: 404 }, dead, dead, dead, dead]) === "6 0,0,404,0,0,0,0"],
    ["a run of a pull request never counts, and a failed one stops", newest([run({ event: "pull_request" }), run({ head_repository: { full_name: "x/portfolio" } }), run({ id: 7 })]).id === 7 && throws(() => newest([run({ conclusion: "failure" }), run()])) && throws(() => newest([run({ event: "pull_request" })]))],
    ["a run with nothing newer on main counts, and so does one after a change to docs only", fresh(run({ head_sha: "a1" }), { status: "identical", files: [] }, NOW) && fresh(run({ head_sha: "a1" }), { status: "ahead", files: [{ filename: "docs/plan/x.md" }, { filename: "refresh/weekly.md" }] }, NOW)],
    ["a run before a change to a project, to the link check or to the kit's Library does not count", ["apps/noche-de-los-museos/site/index.html", "refresh/links.js", "refresh/kit/data.js"].every((f) => throws(() => fresh(run({ head_sha: "a1" }), { status: "ahead", files: [{ filename: f }] }, NOW))) && throws(() => fresh(run({ head_sha: "a1" }), { status: "ahead", files: [{ filename: "docs/x.md", previous_filename: "apps/x.md" }] }, NOW))],
    ["a run of more than eight days, one with no commit, one that main does not follow, and a list too long to read do not count", throws(() => fresh(run({ head_sha: "a1", created_at: "2026-12-18T22:47:00Z" }), { status: "identical", files: [] }, NOW)) && throws(() => fresh(run(), { status: "identical", files: [] }, NOW)) && throws(() => fresh(run({ head_sha: "a1" }), { status: "diverged", files: [] }, NOW)) && throws(() => fresh(run({ head_sha: "a1" }), { status: "ahead", files: Array.from({ length: 300 }, (_, i) => ({ filename: `docs/${i}.md` })) }, NOW))],
    ["a start counts only the run by hand on main that began after it", startedSince([run({ id: 1, event: "workflow_dispatch", head_branch: "main", created_at: "2026-12-28T12:00:00Z" }), run({ id: 2, event: "schedule", head_branch: "main", created_at: "2026-12-28T12:41:00Z" }), run({ id: 3, event: "workflow_dispatch", head_branch: "x", created_at: "2026-12-28T12:41:00Z" }), run({ id: 4, event: "workflow_dispatch", head_branch: "main", created_at: "2026-12-28T12:42:00Z" }), run({ id: 5, event: "workflow_dispatch", head_branch: "main", created_at: "2026-12-28T12:41:30Z" })], "2026-12-28T12:40:00Z").id === 5 && startedSince([run({ event: "workflow_dispatch", head_branch: "main", created_at: "2026-12-28T12:00:00Z" })], "2026-12-28T12:40:00Z") === undefined],
    ["the result comes back from a log", JSON.stringify(fromLog(log)) === JSON.stringify(result)],
    ["an invisible mark inside a long log does no harm", JSON.stringify(fromLog(log.replace(/\n(.*"ok")/, "\n\uFEFF$1"))) === JSON.stringify(result) && /\n\uFEFF/.test(log.replace(/\n(.*"ok")/, "\n\uFEFF$1"))],
    ["a log with no result, or with half of one, is an error", throws(() => fromLog("2026-12-27T23:50:00.1Z x")) && throws(() => fromLog(log.split("\n").slice(0, 5).join("\n")))],
    ["the kit, the survival kit and a project with its own site give links", ["ai-coach-kit", "survival-kit", "noche-de-los-museos"].every((id) => ids.has(id))],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([name]) => console.log("LINKS self-test failed: " + name));
  console.log(`links self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

async function main(argv) {
  if (argv[0] === "--self-test") return await selfTest();
  const out = argv.find((a) => a.endsWith(".json")), few = argv.includes("--few") ? Number(argv[argv.indexOf("--few") + 1]) : Infinity;
  if (!out || Number.isNaN(few)) { console.error("usage: node refresh/links.js [--latest | --fresh] <out.json> [--few N]"); return 2; }
  if (argv.includes("--latest")) latest(out);
  else if (argv.includes("--fresh")) await startFresh(out);
  else await collect(out, few);
  return 0;
}

module.exports = { fromLog, fresh, linksIn, startedSince };
if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (err) => { console.error("links: " + err.message); process.exitCode = 1; });
