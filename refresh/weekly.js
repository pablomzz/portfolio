// node refresh/weekly.js list                              every project, its own page, its refresh and its checks
// node refresh/weekly.js report <work folder> <state.json>  what is new since the last report
// node refresh/weekly.js --self-test
// The work folder has links.json (refresh/links.js) and live/<id>.txt for each project and for the page of all ten, live/portfolio.txt.
// A file in live/ is what list_files gave: its JSON, or the line "version <version>" and then one line for each file, with the
// first 8 letters of its sha256 and its path. An old page has no sha256; then the version alone is enough. Files in lib/ and
// fonts/ may be left out: they are other people's work, and they never change alone.
// The report builds the portfolio from this folder, runs the checks of each project and compares. It writes the new state to
// <work folder>/state.json and changes nothing else. state.json is the one of the last report; it may be missing.
// A question that got no answer is NOT CHECKED, and what was known about it stays known.
const { spawnSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const json = (f, none) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : none);
const hash = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
// The job files change with each job refresh, which compares them itself.
const JOBS = /(^|\/)(jobs-core|jobs-detail|companies)\.json$/;
const MAY_MISS = /(^|\/)(lib|fonts)\//;
const SHOW = 6;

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

// Each finding has a key that stays the same from week to week, so the next report can leave it out.
// areas says which questions got an answer. A key starts with its area.
function find({ list, built, pages, records, links, checks }) {
  const findings = {}, areas = new Set(), silent = [];
  const add = (area, name, text) => { findings[`${area}:${name}`] = text; };
  if (!built) silent.push("the Live portfolio against this repository: the build did not run");
  else if (!pages.portfolio?.files) silent.push("the Live portfolio against this repository: nobody read the page");
  else {
    areas.add("portfolio");
    const groups = Object.groupBy(differ(built, pages.portfolio.files), (f) => partOf(f, list.map((p) => p.id)));
    for (const [id, files] of Object.entries(groups)) add("portfolio", id, `${id}: the Live portfolio does not have what this repository has (${some(files)})`);
  }
  for (const { id } of list) {
    if (!records[id] || !pages[id]) { silent.push(`the own page of ${id}: ${records[id] ? "nobody read it" : "no live.json says what was published"}`); continue; }
    areas.add(`page-${id}`);
    if (records[id].version === pages[id].version) continue;
    const files = pages[id].files ? differ(records[id].files, pages[id].files) : ["index.html"];
    if (files.length) add(`page-${id}`, "changed", `${id}: its own page changed after ${records[id].read}, and its live.json does not know it (${some(files)})`);
  }
  for (const { id } of list) {
    if (!links || !links.projects[id]) { silent.push(`the links of ${id}`); continue; }
    areas.add(`links-${id}`);
    for (const b of links.bad.filter((x) => x.project === id)) add(`links-${id}`, b.url, `${id}: this link is gone: ${b.url} (${b.code}; ${b.list} ${b.id})`);
  }
  for (const { id } of list) {
    if (!(id in checks)) { silent.push(`the checks of ${id}`); continue; }
    areas.add(`checks-${id}`);
    if (checks[id]) add(`checks-${id}`, "red", `${id}: its own checks fail today (${checks[id]})`);
  }
  return { findings, areas, silent };
}

function compare({ findings, areas }, before, day) {
  const area = (key) => key.slice(0, key.indexOf(":"));
  const old = before.findings || {}, next = {};
  for (const [key, text] of Object.entries(findings)) next[key] = { since: old[key]?.since || day, text };
  const kept = Object.entries(old).filter(([key]) => !areas.has(area(key)));
  for (const [key, was] of kept) next[key] = was;
  return {
    fresh: Object.keys(findings).filter((key) => !old[key]).map((key) => findings[key]),
    gone: Object.keys(old).filter((key) => areas.has(area(key)) && !findings[key]).map((key) => old[key].text),
    known: Object.keys(findings).filter((key) => old[key]).length + kept.length,
    state: { day, findings: next },
  };
}

function build(dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  const run = spawnSync(process.execPath, [path.join(root, "apps", "portfolio", "build.js"), dest], { encoding: "utf8" });
  if (run.status === 0) return filesOf(dest);
  console.log("the portfolio did not build: " + (run.stderr.match(/^\w*Error: .*$/m) || [run.stderr.slice(-200)])[0]);
}

// The published version of a project's own page, as its live.json has it.
function record(p) {
  const at = json(path.join(root, p.folder, "live.json"));
  return at && { version: at.version, read: at.read, files: at.files || { "index.html": at.sha256 } };
}

function report(work, stateFile) {
  const list = projects(), day = new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" });
  const pages = {}, wrong = [];
  for (const id of [...list.map((p) => p.id), "portfolio"]) {
    const f = path.join(work, "live", id + ".txt");
    try { pages[id] = fs.existsSync(f) ? live(fs.readFileSync(f, "utf8")) : undefined; } catch (err) { wrong.push(`${id}: ${err.message}`); }
  }
  let links = json(path.join(work, "links.json"));
  if (links && (links.few || Date.parse(day) - Date.parse(links.day) > 8 * 864e5)) { wrong.push(`links.json is of ${links.day}, or has only a part of the links`); links = undefined; }
  const checks = Object.fromEntries(list.map((p) => {
    const run = spawnSync(process.execPath, [path.join(root, "tools", "project.js"), p.id], { encoding: "utf8", cwd: root });
    return [p.id, run.status === 0 ? "" : (run.stdout.match(/^(FAIL|PROJECT) .*$/m) || [`exit ${run.status}`])[0].slice(0, 200)];
  }));
  const found = find({ list, built: build(path.join(work, "portfolio")), pages, records: Object.fromEntries(list.map((p) => [p.id, record(p)])), links, checks });
  const { fresh, gone, known, state } = compare(found, json(stateFile, {}), day);
  wrong.forEach((w) => console.log("WRONG INPUT " + w));
  fresh.forEach((t) => console.log("NEW " + t));
  gone.forEach((t) => console.log("SOLVED " + t));
  found.silent.forEach((t) => console.log("NOT CHECKED " + t));
  fs.writeFileSync(path.join(work, "state.json"), JSON.stringify(state, null, 1) + "\n");
  console.log(`weekly: ${list.length} projects, ${fresh.length} new, ${gone.length} solved, ${known} known, ${found.silent.length} not checked`);
}

function selfTest() {
  const list = [{ id: "a" }, { id: "b" }], sum = (c) => c.repeat(64);
  const built = { "index.html": sum("1"), "projects/a/index.html": sum("2"), "projects/b/index.html": sum("3"), "projects/jobs-data/jobs-core.json": sum("4"), "pictures/a.en.jpg": sum("5") };
  const page = (files, version = "v2") => ({ version, files }), own = { a: page({ "index.html": sum("6") }), b: page({ "index.html": sum("7") }, "v1") };
  const good = { list, built, pages: { ...own, portfolio: page({ ...built, "projects/jobs-data/jobs-core.json": sum("9") }) }, records: { a: page({ "index.html": sum("6") }, "v1"), b: page({ "index.html": sum("7") }, "v1") }, links: { projects: { a: {}, b: {} }, bad: [] }, checks: { a: "", b: "" } };
  const keys = (x) => Object.keys(find({ ...good, ...x }).findings).join();
  const deadLink = { projects: { a: {}, b: {} }, bad: [{ project: "a", list: "page", id: "index.html", url: "https://x.org/a", code: 404 }] };
  const first = compare(find({ ...good, links: deadLink }), {}, "2027-01-04"), second = compare(find({ ...good, links: deadLink }), first.state, "2027-01-11");
  const noAnswer = compare(find({ ...good, links: undefined }), first.state, "2027-01-11"), solved = compare(find(good), first.state, "2027-01-11");
  const throws = (t) => { try { live(t); return false; } catch { return true; } };
  const real = projects();
  const tests = [
    ["nothing to say when all is the same, and the job files do not count", keys({}) === "" && find(good).silent.length === 0],
    ["a changed file of one project names that project", keys({ pages: { ...good.pages, portfolio: page({ ...built, "projects/b/index.html": sum("8") }) } }) === "portfolio:b"],
    ["a picture belongs to its project, and a file that is only on the page counts", keys({ pages: { ...good.pages, portfolio: page({ ...built, "pictures/a.en.jpg": sum("8"), "x.html": sum("8") }) } }) === "portfolio:a,portfolio:front page"],
    ["a font that the saved list leaves out is no finding, and a changed one is", find({ ...good, built: { ...built, "projects/a/fonts/x.ttf": sum("5") } }).areas.size === find(good).areas.size && keys({ built: { ...built, "projects/a/fonts/x.ttf": sum("5") } }) === "" && keys({ built: { ...built, "projects/a/fonts/x.ttf": sum("5") }, pages: { ...good.pages, portfolio: page({ ...built, "projects/a/fonts/x.ttf": sum("6") }) } }) === "portfolio:a"],
    ["an own page that somebody changed", keys({ pages: { ...good.pages, a: page({ "index.html": sum("8") }) } }) === "page-a:changed"],
    ["an old page with no sha256 is compared by its version", keys({ pages: { ...good.pages, a: page(undefined) } }) === "page-a:changed" && keys({ pages: { ...good.pages, a: page(undefined, "v1") } }) === ""],
    ["a check that fails", keys({ checks: { a: "FAIL x", b: "" } }) === "checks-a:red"],
    ["a page that nobody read is said, and is no finding", find({ ...good, pages: {} }).silent.length === 3 && keys({ pages: {} }) === ""],
    ["a build that failed is said, and is no finding", find({ ...good, built: undefined }).silent.length === 1 && keys({ built: undefined }) === ""],
    ["a project with no links in the result, or with no checks, is said", find({ ...good, links: { projects: { a: {} }, bad: [] }, checks: { a: "" } }).silent.length === 2],
    ["a new finding is said once", first.fresh.length === 1 && second.fresh.length === 0 && second.known === 1 && Object.values(second.state.findings)[0].since === "2027-01-04"],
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
    for (const p of projects()) console.log(`${p.id} | ${p.name} | ${p.url} | ${p.refresh.map((f) => "publishes: " + f).concat(p.proposes.map((f) => "proposes: " + f)).join(", ") || "no content refresh"}`);
    return 0;
  }
  if (what !== "report" || !work || !state) { console.error("usage: node refresh/weekly.js list | report <work folder> <state.json>"); return 2; }
  report(work, state);
  return 0;
}

module.exports = { compare, find, live };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
