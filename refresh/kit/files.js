// node refresh/kit/files.js --out <folder>               saves the lists of apps/kit/content/ as db_list would, for the other scripts here
// node refresh/kit/files.js --in <writes.json> <rest.json>  puts the writes for those lists in the files, and the others in rest.json
// node refresh/kit/files.js --from <folder>              brings in what the saved collections of the database have and the files do not
// node refresh/kit/files.js --self-test
// The news, the Library additions and the check dates of the kit are files. The example postings and the event sources are in the
// database of the Live portfolio, so one run of the refresh writes in two places: a pull request, and db_write.
const fs = require("fs");
const os = require("os");
const path = require("path");
const content = require("../../apps/kit/content.js");

const OURS = Object.keys(content.LISTS), PLACE = "reinvention-kit-";
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const saved = (folder, list) => fs.readFileSync(path.join(folder, `${list}.txt`), "utf8").split("\n").filter((l) => l.trim().startsWith("{")).map((l) => JSON.parse(l)).filter((r) => r.id && r.data).map(({ id, data }) => ({ id, data }));

function put(all, writes) {
  const next = Object.fromEntries(OURS.map((l) => [l, new Map(all[l].map((d) => [d.id, d.data]))])), rest = [];
  for (const w of writes) {
    const [list, id] = w.path.replace(PLACE, "").split("/");
    if (!OURS.includes(list)) { rest.push(w); continue; }
    if (w.op !== "set") throw new Error(`the files take whole documents, and this is another write: ${w.op} ${w.path}`);
    // The files can have a newer check than the list that the run started from.
    if (list === "checks" && next[list].get(id)?.ck > w.data.ck) continue;
    next[list].set(id, w.data);
  }
  return { all: Object.fromEntries(OURS.map((l) => [l, [...next[l]].map(([id, data]) => ({ id, data }))])), rest };
}

// A document that only one side has comes in. For one that both have, the file stays, and a check has the newer day.
function join(all, db) {
  const added = [], out = [], other = [], same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  const next = Object.fromEntries(OURS.map((list) => {
    const docs = new Map(all[list].map((d) => [d.id, d.data]));
    for (const { id, data } of db[list]) {
      const mine = docs.get(id);
      if (mine && !(list === "checks" && data.ck > mine.ck)) { if (list !== "checks" && !same(mine, data)) other.push(`${list}/${id}`); continue; }
      if (content.problems({ [list]: [{ id, data }] }).length) { out.push(`${list}/${id}`); continue; }
      docs.set(id, data); added.push(`${list}/${id}`);
    }
    return [list, [...docs].map(([id, data]) => ({ id, data }))];
  }));
  return { all: next, added, out, other };
}

// The commands themselves, on a copy of the files.
function commands() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-files-")), at = (n) => path.join(dir, n), log = console.log, lines = [];
  const run = (...argv) => { lines.length = 0; console.log = (l) => lines.push(l); try { return main(argv, dir); } finally { console.log = log; } };
  const post = { op: "set", path: PLACE + "roles/a", data: { a: 1 } }, write = (ck, more) => ({ op: "set", path: PLACE + "checks/FND-01", data: { ck, ok: true, ...more } });
  content.write({ news: [], resources: [], checks: [{ id: "FND-01", data: { ck: "2026-12-28", ok: true } }] }, dir);
  const before = fs.readFileSync(at("checks.json"), "utf8");
  fs.writeFileSync(at("bad"), JSON.stringify([write("2027-01-04", { addedBy: "x" }), post]));
  const stops = run("--in", at("bad"), at("rest")) === 1 && /addedBy/.test(lines.join()) && fs.readFileSync(at("checks.json"), "utf8") === before && !fs.existsSync(at("rest"));
  fs.writeFileSync(at("good"), JSON.stringify([write("2027-01-04"), post]));
  const goes = run("--in", at("good"), at("rest")) === 0 && content.read(dir).checks[0].data.ck === "2027-01-04" && JSON.stringify(json(at("rest"))) === JSON.stringify([post]);
  const out = run("--out", at("db")) === 0 && content.read(dir).checks.length === saved(at("db"), "checks").length;
  fs.appendFileSync(at("db/news.txt"), JSON.stringify({ id: "N-jobs", data: { title: "Job postings grew" } }) + "\n");
  fs.writeFileSync(at("db/checks.txt"), JSON.stringify({ id: "FND-01", data: { ck: "2026-12-01", ok: true } }) + "\n");
  const from = run("--from", at("db")) === 0 && /not public, so it stays in the database: news\/N-jobs/.test(lines.join()) && content.read(dir).news.length === 0 && content.read(dir).checks[0].data.ck === "2027-01-04";
  fs.rmSync(dir, { recursive: true });
  return [["--in stops at a mistake, and changes no file", stops], ["--in writes the files, and the rest for the database", goes], ["--out saves what the other scripts read", out], ["--from names what stays in the database", from]];
}

function selfTest() {
  const none = { news: [], resources: [], checks: [] }, check = (ck) => ({ id: "FND-01", data: { ck, ok: true } });
  const split = put(none, [{ op: "set", path: PLACE + "checks/FND-01", data: check("2027-01-04").data }, { op: "set", path: PLACE + "roles/a", data: {} }]);
  const day = (a, b) => join({ ...none, checks: [check(a)] }, { ...none, checks: [check(b)] }).all.checks[0].data.ck;
  const throws = (() => { try { put(none, [{ op: "delete", path: PLACE + "news/a" }]); return false; } catch { return true; } })();
  const tests = [
    ["a check goes in the files, and a posting stays for the database", split.all.checks.length === 1 && split.rest.length === 1 && split.rest[0].path.endsWith("roles/a")],
    ["the newer check wins, on either side", day("2027-01-04", "2026-12-28") === "2027-01-04" && day("2026-12-28", "2027-01-04") === "2027-01-04"],
    ["a document that may not be public stays out, and is named", join(none, { ...none, news: [{ id: "N-jobs", data: { title: "Job postings grew" } }] }).out.join() === "news/N-jobs"],
    ["a document with other words on each side keeps the file, and is named", ((j) => j.other.join() === "news/N-a" && j.all.news[0].data.why === "x")(join({ ...none, news: [{ id: "N-a", data: { why: "x" } }] }, { ...none, news: [{ id: "N-a", data: { why: "y" } }] }))],
    ["another kind of write stops", throws],
    ["an older check does not take the place of a newer one", put({ ...none, checks: [check("2027-01-04")] }, [{ op: "set", path: PLACE + "checks/FND-01", data: check("2026-12-28").data }]).all.checks[0].data.ck === "2027-01-04"],
    ...commands(),
  ];
  const bad = tests.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log(`FAIL ${name}`));
  console.log(bad.length ? `kit files self-test: ${bad.length} failed` : `kit files self-test: ${tests.length} cases ok`);
  return bad.length ? 1 : 0;
}

function main([what, from, to], dir) {
  if (what === "--self-test") return selfTest();
  if (what === "--out" && from) {
    fs.mkdirSync(from, { recursive: true });
    for (const [list, docs] of Object.entries(content.read(dir))) fs.writeFileSync(path.join(from, `${list}.txt`), docs.map((d) => JSON.stringify({ ...d, version: 1 })).join("\n") + "\n");
    console.log(`saved ${OURS.join(", ")} in ${from}`);
    return 0;
  }
  if (what === "--in" && to) {
    const { all, rest } = put(content.read(dir), json(from)), wrong = content.problems(all);
    wrong.forEach((w) => console.log("CONTENT " + w));
    if (wrong.length) return 1;
    content.write(all, dir);
    fs.writeFileSync(to, JSON.stringify(rest, null, 1) + "\n");
    console.log(`the files have the writes for ${OURS.join(", ")}; ${rest.length} for the database are in ${to}`);
    return 0;
  }
  if (what === "--from" && from) {
    const { all, added, out, other } = join(content.read(dir), Object.fromEntries(OURS.map((l) => [l, saved(from, l)])));
    content.write(all, dir);
    console.log(`${added.length} documents came in${added.length && added.length < 20 ? ": " + added.join(", ") : ""}`);
    other.forEach((o) => console.log(`the database has other words, and the file keeps its own. Read both: ${o}`));
    out.forEach((o) => console.log(`not public, so it stays in the database: ${o}`));
    return 0;
  }
  console.error("usage: node refresh/kit/files.js --out <folder> | --in <writes.json> <rest.json> | --from <folder>");
  return 2;
}

module.exports = { put, join };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
