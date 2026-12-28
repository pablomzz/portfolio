// node refresh/weekly.js list                              every project, its older address, its refresh and its checks
// node refresh/weekly.js report <work folder> <state.json>  what is new since the last report
// node refresh/weekly.js --self-test
// The work folder has links.json (refresh/links.js) and live/<id>.txt for each project and for the page of all ten, live/portfolio.txt.
// A file in live/ is what list_files gave: its JSON, or the line "version <version>" and then one line for each file, with the
// first 8 letters of its sha256 and its path. Files in lib/ and fonts/ may be left out: they are other people's work, and they
// never change alone. At the older address of a project only index.html counts: it is the page that leads to the portfolio.
// The report builds the portfolio from this folder, runs the checks of each project and compares. It writes the new state to
// <work folder>/state.json and changes nothing else. state.json is the one of the last report; it may be missing.
// A question that got no answer is NOT CHECKED, and what was known about it stays known.
// A finding that is known is said again only when it changes: another file, another version of it, or another check.
// <work folder>/open.txt may list gone links that open in another way, one address in each line. They are not said, and the report
// asks for a new look at them after four weeks.
const { spawnSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { readList } = require("../apps/portfolio/build.js");
const moved = require("../apps/portfolio/moved/build.js");

const root = path.join(__dirname, "..");
const json = (f, none) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : none);
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const hash = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
// The job files change with each job refresh, which compares them itself.
const JOBS = /(^|\/)(jobs-core|jobs-detail|companies)\.json$/;
const MAY_MISS = /(^|\/)(lib|fonts)\//;
const SHOW = 6, LINKS_DAYS = 3, OPEN_DAYS = 27;

const projects = () => {
  const ops = json(path.join(root, "ops", "projects.json"), {});
  return json(path.join(root, "apps", "projects.json")).map((p) => ({ id: p.id, name: p.name, url: p.url, folder: p.folder, refresh: [], proposes: [], checks: [], ...ops[p.id] }));
};

// { version, files: { path: sha256 } }, or undefined when nobody read the page. Half an answer is an error, because it would
// look like missing files.
function live(text) {
  if (!text || !text.trim()) return undefined;
  const got = text.trim().startsWith("{") ? JSON.parse(text) : undefined, lines = got ? [] : text.trim().split("\n").map((l) => l.trim().split(/\s+/));
  const version = got ? got.version : (lines.find(([word]) => word === "version") || [])[1];
  const rows = got ? got.files.filter((f) => f.sha256).map((f) => [f.path, f.sha256]) : lines.filter(([word]) => word !== "version").map(([sum, ...name]) => [name.join(" "), sum]);
  const wrong = rows.find(([name, sum]) => !name || !/^[0-9a-f]{8,64}$/.test(sum || ""));
  if (wrong) throw new Error("a saved list of files is not whole: " + wrong.join(" "));
  if (!version || (rows.length && !rows.some(([name]) => name === "index.html"))) throw new Error(`a saved list of files has no ${version ? "index.html" : "version"}`);
  return { version, files: rows.length ? Object.fromEntries(rows) : undefined };
}

function filesOf(dir) {
  return Object.fromEntries(fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).map((f) => [path.relative(dir, f).split(path.sep).join("/"), hash(f)]));
}

const same = (a, b) => !!a && !!b && a.slice(0, Math.min(a.length, b.length)) === b.slice(0, Math.min(a.length, b.length));
// The files that are not the same on both sides, without the job files.
const differ = (want, have) => [...new Set([...Object.keys(want), ...Object.keys(have)])].filter((f) => !JOBS.test(f) && !same(want[f], have[f]) && !(MAY_MISS.test(f) && want[f] && !have[f])).sort();
const some = (list) => list.slice(0, SHOW).join(", ") + (list.length > SHOW ? ` and ${list.length - SHOW} more` : "");
const partOf = (file, ids) => ids.find((id) => file.startsWith(`projects/${id}/`) || file.startsWith(`pictures/${id}.`)) || "front page";

// The same mark while the same files differ in the same way.
const mark = (text) => crypto.createHash("sha256").update(text).digest("hex").slice(0, 8);
const markOf = (files, want = {}, have = {}) => mark(files.map((f) => [f, (want[f] || "").slice(0, 8), (have[f] || "").slice(0, 8)].join(" ")).join("\n"));

// Each finding has a key: what it is about, the sign #, and a mark that changes when the finding changes.
// answered(key) says whether this report got an answer to the question behind a key.
function find({ list, built, pages, moved, links, checks }) {
  const findings = {}, areas = new Set(), silent = [], notes = [];
  const add = (area, name, sign, text) => { findings[`${area}:${name}#${sign}`] = text; };
  if (!built) silent.push("the Live portfolio against this repository: the build did not run");
  else if (!pages.portfolio?.files) silent.push("the Live portfolio against this repository: nobody read the page");
  else {
    areas.add("portfolio");
    const have = pages.portfolio.files, groups = {};
    for (const f of differ(built, have)) (groups[partOf(f, list.map((p) => p.id))] ||= []).push(f);
    for (const [id, files] of Object.entries(groups)) add("portfolio", id, markOf(files, built, have), `${id}: the Live portfolio does not have what this repository has (${some(files)})`);
  }
  for (const { id } of list) {
    if (moved && !(id in moved)) continue;   // it began in the portfolio, and has no older address
    const want = moved?.[id], have = pages[id]?.files?.["index.html"];
    if (!want || !have) { silent.push(`the older address of ${id}: ${want ? "nobody read it" : "its page did not build"}`); continue; }
    areas.add(`page-${id}`);
    if (!same(want, have)) add(`page-${id}`, "changed", have.slice(0, 8), `${id}: its older address does not have the page that leads to the portfolio`);
  }
  const unread = new Set((links?.unread || []).map((u) => u.url));
  for (const { id } of list) {
    const count = links?.projects?.[id], all = count && count.open + count.gone + count.unread;
    if (!count || all && count.unread * 2 > all) silent.push(`the links of ${id}${count ? `: ${count.unread} of ${all} gave no answer` : ""}`);
    else if (count.unread) notes.push(`${id}: ${count.unread} of ${all} links do not open for a script`);
    if (!count) continue;
    areas.add(`links-${id}`);
    for (const b of links.bad.filter((x) => x.project === id)) add(`links-${id}`, b.url, "", `${id}: this link is gone: ${b.url} (${b.code}; ${b.list} ${b.id})`);
  }
  for (const { id } of list) {
    if (!(id in checks)) { silent.push(`the checks of ${id}`); continue; }
    areas.add(`checks-${id}`);
    if (checks[id]) add(`checks-${id}`, "red", mark(checks[id].replace(/\([\d.]+ s\)/g, "")), `${id}: its own checks fail today (${checks[id]})`);
  }
  const answered = (key) => areas.has(key.slice(0, key.indexOf(":"))) && !(key.startsWith("links-") && unread.has(about(key).slice(key.indexOf(":") + 1)));
  return { findings, answered, silent, notes };
}

const about = (key) => key.slice(0, key.lastIndexOf("#"));

function compare({ findings, answered }, before, day, open = new Set()) {
  const old = before.findings || {}, was = new Map(Object.entries(old).map(([key, f]) => [about(key), f])), current = new Set(Object.keys(findings).map(about));
  const next = {}, fresh = [], gone = [], again = [];
  let known = 0;
  for (const [key, text] of Object.entries(findings)) {
    const isOpen = key.startsWith("links-") && open.has(about(key).slice(key.indexOf(":") + 1)), seen = isOpen ? day : old[key]?.open;
    next[key] = { since: was.get(about(key))?.since || day, text, ...(seen ? { open: seen } : {}) };
    if (isOpen) continue;
    if (!old[key]) fresh.push(text);
    else if (seen && days(seen, day) > OPEN_DAYS) again.push(text);
    else known += 1;
  }
  for (const [key, f] of Object.entries(old)) {
    if (current.has(about(key))) continue;
    if (answered(key)) gone.push(f.text);
    else { next[key] = f; known += 1; }
  }
  return { fresh, gone, again, known, state: { day, findings: next } };
}

function build(dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  const run = spawnSync(process.execPath, [path.join(root, "apps", "portfolio", "build.js"), dest], { encoding: "utf8" });
  if (run.status === 0) return filesOf(dest);
  console.log("the portfolio did not build: " + (run.stderr.match(/^\w*Error: .*$/m) || [run.stderr.slice(-200)])[0]);
}

// What the older address of each project has: the page that leads to the portfolio.
function movedPages(list) {
  try { return Object.fromEntries(moved.older(list).map((p) => [p.id, crypto.createHash("sha256").update(moved.page(p)).digest("hex")])); } catch (err) { console.log("the pages of the older addresses did not build: " + err.message); return undefined; }
}

function report(work, stateFile) {
  const list = projects(), day = new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" });
  const pages = {}, wrong = [];
  for (const id of [...list.map((p) => p.id), "portfolio"]) {
    const f = path.join(work, "live", id + ".txt");
    try { pages[id] = fs.existsSync(f) ? live(fs.readFileSync(f, "utf8")) : undefined; } catch (err) { wrong.push(`${id}: ${err.message}`); }
  }
  const load = (f, good) => {
    try { const got = json(f); if (got === undefined || good(got)) return got; wrong.push(`${path.basename(f)} is too old, or has only a part`); } catch (err) { wrong.push(`${path.basename(f)} cannot be read: ${err.message}`); }
    return undefined;
  };
  const links = load(path.join(work, "links.json"), (l) => l.few === 0 && days(l.day, day) <= LINKS_DAYS && days(l.day, day) >= -1 && Array.isArray(l.bad) && Array.isArray(l.unread) && !!l.projects);
  const before = load(stateFile, (st) => !!st.findings && typeof st.findings === "object");
  if (!before) console.log("NO STATE: every finding counts as new");
  const openFile = path.join(work, "open.txt"), open = new Set(fs.existsSync(openFile) ? fs.readFileSync(openFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean) : []);
  const checks = Object.fromEntries(list.map((p) => {
    const run = spawnSync(process.execPath, [path.join(root, "tools", "project.js"), p.id], { encoding: "utf8", cwd: root });
    return [p.id, run.status === 0 ? "" : (run.stdout.match(/^(FAIL|PROJECT) .*$/m) || [`exit ${run.status}`])[0].slice(0, 200)];
  }));
  const found = find({ list, built: build(path.join(work, "portfolio")), pages, moved: movedPages(readList()), links, checks });
  const { fresh, gone, again, known, state } = compare(found, before || {}, day, open);
  wrong.forEach((w) => console.log("WRONG INPUT " + w));
  fresh.forEach((t) => console.log("NEW " + t));
  again.forEach((t) => console.log("LOOK AGAIN " + t));
  gone.forEach((t) => console.log("SOLVED " + t));
  found.silent.forEach((t) => console.log("NOT CHECKED " + t));
  found.notes.forEach((t) => console.log("note: " + t));
  fs.writeFileSync(path.join(work, "state.json"), JSON.stringify(state, null, 1) + "\n");
  console.log(`weekly: ${list.length} projects, ${fresh.length} new, ${gone.length} solved, ${known} known, ${found.silent.length} not checked`);
}

function selfTest() {
  const list = [{ id: "a" }, { id: "b" }], sum = (c) => c.repeat(64);
  const built = { "index.html": sum("1"), "projects/a/index.html": sum("2"), "projects/b/index.html": sum("3"), "projects/jobs-data/jobs-core.json": sum("4"), "pictures/a.en.jpg": sum("5") };
  const ok = { open: 5, gone: 0, unread: 0 }, none = { open: 0, gone: 0, unread: 0 };
  const page = (files, version = "v2") => ({ version, files }), own = { a: page({ "index.html": sum("6") }), b: page({ "index.html": sum("7") }, "v1") };
  const good = { list, built, pages: { ...own, portfolio: page({ ...built, "projects/jobs-data/jobs-core.json": sum("9") }) }, moved: { a: sum("6"), b: sum("7") }, links: { projects: { a: ok, b: none }, bad: [], unread: [] }, checks: { a: "", b: "" } };
  const keys = (x) => Object.keys(find({ ...good, ...x }).findings).map(about).join();
  const url = "https://x.org/a#b", deadLink = { projects: { a: { ...ok, gone: 1 }, b: none }, bad: [{ project: "a", list: "page", id: "index.html", url, code: 404 }], unread: [] };
  const first = compare(find({ ...good, links: deadLink }), {}, "2027-01-04"), second = compare(find({ ...good, links: deadLink }), first.state, "2027-01-11");
  const silentLink = compare(find({ ...good, links: { projects: { a: { ...ok, unread: 1 }, b: none }, bad: [], unread: [{ project: "a", url }] } }), first.state, "2027-01-11"), noAnswer = compare(find({ ...good, links: undefined }), first.state, "2027-01-11"), solved = compare(find(good), first.state, "2027-01-11");
  const throws = (t) => { try { live(t); return false; } catch { return true; } };
  const twice = (x, y) => compare(find({ ...good, ...y }), compare(find({ ...good, ...x }), {}, "2027-01-04").state, "2027-01-11");
  const shown = (c) => ({ pages: { ...good.pages, portfolio: page({ ...built, "projects/a/index.html": sum(c) }) } }), own2 = (c) => ({ pages: { ...good.pages, a: page({ "index.html": sum(c) }) } });
  const saidOpen = compare(find({ ...good, links: deadLink }), {}, "2027-01-04", new Set([url]));
  const real = projects();
  const tests = [
    ["nothing to say when all is the same, and the job files do not count", keys({}) === "" && find(good).silent.length === 0],
    ["a changed file of one project names that project", keys({ pages: { ...good.pages, portfolio: page({ ...built, "projects/b/index.html": sum("8") }) } }) === "portfolio:b"],
    ["a picture belongs to its project, and a file that is only on the page counts", keys({ pages: { ...good.pages, portfolio: page({ ...built, "pictures/a.en.jpg": sum("8"), "x.html": sum("8") }) } }) === "portfolio:a,portfolio:front page"],
    ["a font that the saved list leaves out is no finding, and a changed one is", find({ ...good, built: { ...built, "projects/a/fonts/x.ttf": sum("5") } }).silent.length === 0 && keys({ built: { ...built, "projects/a/fonts/x.ttf": sum("5") } }) === "" && keys({ built: { ...built, "projects/a/fonts/x.ttf": sum("5") }, pages: { ...good.pages, portfolio: page({ ...built, "projects/a/fonts/x.ttf": sum("6") }) } }) === "portfolio:a"],
    ["an older address with another page", keys({ pages: { ...good.pages, a: page({ "index.html": sum("8") }) } }) === "page-a:changed"],
    ["other files at an older address do not count, and a list with no sha256 is no answer", keys({ pages: { ...good.pages, a: page({ "index.html": sum("6"), "old.js": sum("8") }) } }) === "" && keys({ pages: { ...good.pages, a: page(undefined) } }) === "" && find({ ...good, pages: { ...good.pages, a: page(undefined) } }).silent.length === 1],
    ["pages that did not build are said, and are no finding", find({ ...good, moved: undefined }).silent.length === 2 && keys({ moved: undefined }) === ""],
    ["each project of the repository that had an older address has a page for it", Object.keys(movedPages(readList()) || {}).join() === moved.older(readList()).map((p) => p.id).join() && real.length >= moved.older(readList()).length],
    ["a project with no older address is no finding, and nobody has to read one", find({ ...good, moved: { a: sum("6") }, pages: { ...good.pages, b: undefined } }).silent.length === 0],
    ["a check that fails", keys({ checks: { a: "FAIL x", b: "" } }) === "checks-a:red"],
    ["a page that nobody read is said, and is no finding", find({ ...good, pages: {} }).silent.length === 3 && keys({ pages: {} }) === ""],
    ["a build that failed is said, and is no finding", find({ ...good, built: undefined }).silent.length === 1 && keys({ built: undefined }) === ""],
    ["a project with no links in the result, or with no checks, is said", find({ ...good, links: { projects: { a: ok }, bad: [], unread: [] }, checks: { a: "" } }).silent.length === 2],
    ["a project whose links mostly gave no answer is said, and a few are a note", find({ ...good, links: { projects: { a: { open: 1, gone: 0, unread: 4 }, b: none }, bad: [], unread: [] } }).silent.length === 1 && find({ ...good, links: { projects: { a: { ...ok, unread: 1 }, b: none }, bad: [], unread: [] } }).notes.length === 1],
    ["a new finding is said once", first.fresh.length === 1 && second.fresh.length === 0 && second.known === 1 && Object.values(second.state.findings)[0].since === "2027-01-04"],
    ["a known finding that changes is new again, and not solved", [twice(shown("8"), shown("9")), twice(own2("8"), own2("9")), twice({ checks: { a: "FAIL x  (1.2 s)", b: "" } }, { checks: { a: "FAIL y  (1.2 s)", b: "" } })].every((c) => c.fresh.length === 1 && c.gone.length === 0 && c.known === 0)],
    ["the time that a check took does not make it new", twice({ checks: { a: "FAIL x  (1.2 s)", b: "" } }, { checks: { a: "FAIL x  (3.4 s)", b: "" } }).known === 1],
    ["a gone link that gives no answer this week stays known", silentLink.gone.length === 0 && silentLink.known === 1],
    ["a link that opens in another way is not said, and gets a new look after four weeks", saidOpen.fresh.length === 0 && compare(find({ ...good, links: deadLink }), saidOpen.state, "2027-01-18").again.length === 0 && compare(find({ ...good, links: deadLink }), saidOpen.state, "2027-02-08").again.length === 1],
    ["a question with no answer keeps what was known", noAnswer.gone.length === 0 && noAnswer.known === 1 && Object.keys(noAnswer.state.findings).length === 1],
    ["a finding that is gone is said, and comes back as new", solved.gone.length === 1 && Object.keys(solved.state.findings).length === 0],
    ["a list of files as JSON and as lines", live(JSON.stringify({ version: "v1", files: [{ path: "index.html", sha256: sum("a") }] })).files["index.html"] === sum("a") && same(live(`version v1\n${"a".repeat(12)}  index.html\n`).files["index.html"], sum("a"))],
    ["a list that is cut, or has no index.html or version, is an error", throws("version v1\naaaaaaaaaaaa  index.html\nbbb") && throws("version v1\naaaaaaaaaaaa  a.js") && throws("aaaaaaaaaaaa  index.html") && live("") === undefined],
    ["every project of the repository is in the list, with checks", real.length >= 10 && real.every((p) => p.checks.length > 0 && p.url)],
    ["each step that a project names is here", real.every((p) => [...p.refresh, ...p.proposes].every((f) => fs.existsSync(path.join(root, f)))) && real.some((p) => p.refresh.length) && real.some((p) => p.proposes.length)],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([name]) => console.log("WEEKLY self-test failed: " + name));
  console.log(`weekly self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

function main([what, work, state]) {
  if (what === "--self-test") return selfTest();
  if (what === "list") {
    for (const p of projects()) console.log(`${p.id} | ${p.name} | ${moved.older([p]).length ? p.url : "no older address"} | ${p.refresh.map((f) => "publishes: " + f).concat(p.proposes.map((f) => "proposes: " + f)).join(", ") || "no content refresh"}`);
    return 0;
  }
  if (what !== "report" || !work || !state) { console.error("usage: node refresh/weekly.js list | report <work folder> <state.json>"); return 2; }
  report(work, state);
  return 0;
}

module.exports = { compare, find, live };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
