// node apps/one-page/owner-data.js --self-test
// node apps/one-page/owner-data.js <folder with the job files from before the cleaning> <new folder outside this repository>
//
// Makes the documents of the part of the job board that only the owner of the page sees: the roles and the ratings that
// clean() leaves out of the public files. They go into the page's database, and never into a file of a page.
//   head.json        the ratings by company, the name of the set, and how many parts it has
//   <set>-<n>.json   the roles, as in jobs-core.json, with the details of each role in "d", and in "a" and "c" the companies
//                    that the public files do not have
//   writes.json      the list for db_write_files. The head comes last, so the board never sees half a set
// The board reads them in loadMine() (apps/job-funnel/site/index.html). refresh/jobs.md has the steps, and the first one is
// to read the live rule. This script prints counts only, and it writes nothing into the repository.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const publicData = require("./public-data.js");

const COLLECTION = "job-funnel-owner";   // "owner" in the Job Funnel, with the project's id that the portfolio adds
const LIMIT = 200 * 1024;                // a document of the database holds 256 KiB
const LISTS = { 3: "loc", 7: "fam", 8: "why", 9: "gaps", 11: "src", 15: "why" }, ONE = { 10: "elig", 12: "st" };   // the fields of a row that hold numbers of a word list
const RATED = 0, REVIEWS = 1, SOURCE = 2;

const bytes = (x) => Buffer.byteLength(JSON.stringify(x));
const own = (o, k) => (Object.hasOwn(o, k) ? o[k] : undefined);

// Some rows, with only the words that they use.
function part({ core, detail, companies }, known, from, to) {
  const k = Object.fromEntries(["loc", "fam", "why", "gaps", "src", "elig", "st"].map((n) => [n, []])), at = {};
  const put = (list, i) => { const seen = (at[list] ||= new Map()); if (!seen.has(i)) { seen.set(i, k[list].length); k[list].push(core.k[list][i]); } return seen.get(i); };
  const r = core.r.slice(from, to).map((row) => row.map((v, n) => (LISTS[n] ? v.map((i) => put(LISTS[n], i)) : ONE[n] ? put(ONE[n], v) : v)));
  const a = {}, c = {};
  for (const [, , name] of core.r.slice(from, to)) {
    const key = own(companies.a, name);
    if (key === undefined || own(known.a, name) !== undefined) continue;
    a[name] = key;
    if (!own(known.c, key)) c[key] = companies.c[key];
  }
  return { v: 2, base: core.base, ...(core.li ? { li: core.li } : {}), k, r, d: detail.r.slice(from, to), a, c };
}

// What a private person could be found by. It counts, and never says what it found.
const SIGNS = [["an email address", /[\w.+-]+@[\w-]+(\.[\w-]+)+/], ["a profile, a post or a chat", /linkedin\.com\/(in|pub|posts|feed|mwlite)\/|lnkd\.in\/|instagram\.com|facebook\.com|\bt\.me\/|wa\.me\//i], ["a contact", /hiring post by|1st[- ]degree|\((?:[^()]*\b)?v[ií]a\b/i]];
const personal = (parts) => SIGNS.map(([name, sign]) => [name, parts.reduce((n, p) => n + p.r.filter((r, i) => sign.test(JSON.stringify([r, p.d[i], r[3].map((x) => p.k.loc[x])]))).length, 0)]).filter(([, n]) => n).map(([name, n]) => `${n} with ${name}`);

function make(files, limit = LIMIT) {
  const mine = publicData.clean(files, "owner"), known = publicData.clean(files).companies;
  const gd = {};
  for (const [key, co] of Object.entries(files.companies.c || {})) {
    const g = co.gd;
    if (own(mine.companies.c, key) && Array.isArray(g) && Number(g[RATED]) > 0) gd[key] = [Number(g[RATED]), Number(g[REVIEWS]) || 0, /^https:\/\/([\w-]+\.)*glassdoor\.[\w.]+\//.test(g[SOURCE]) ? g[SOURCE] : ""];
  }
  const parts = [], cut = (from, to) => {
    if (from >= to) return;
    const p = part(mine, known, from, to);
    if (bytes(p) <= limit) { parts.push(p); return; }
    if (to - from === 1) throw new Error("one role is larger than a document");
    const half = (from + to) >> 1;
    cut(from, half); cut(half, to);
  };
  cut(0, mine.core.r.length);
  const found = personal(parts);
  if (found.length) throw new Error("a private person may be in it: " + found.join(", "));
  const gen = crypto.createHash("sha1").update(JSON.stringify([gd, parts])).digest("hex").slice(0, 12);
  const head = { v: 1, gen, parts: parts.length, asof: files.companies.asof || "", gd };
  if (bytes(head) > limit) throw new Error("the ratings are larger than a document");
  return { head, parts };
}

// The rule that keeps everyone else out must be in the list that the declaration of the page comes from.
function rule(projects) {
  const { needs } = require("../portfolio/build.js");
  return (needs(projects).db?.rules || []).filter((r) => COLLECTION === r.path || r.path === "" || r.path.startsWith(COLLECTION + "/"));
}
const kept = (rules) => rules.length === 1 && rules[0].path === COLLECTION && rules[0].read === "owner" && rules[0].write === "owner";

function write(from, to) {
  const repo = path.join(__dirname, "..", ".."), real = (p) => { const up = path.dirname(p); return fs.existsSync(p) ? fs.realpathSync(p) : path.join(up === p ? p : real(up), path.basename(p)); };
  const out = real(path.resolve(to));
  if (!path.relative(fs.realpathSync(repo), out).startsWith("..")) throw new Error("this folder is in the repository, and the repository is public; give one outside it");
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error("the folder is not empty; give a new one");
  const { head, parts } = make(publicData.read(from));
  fs.mkdirSync(out, { recursive: true });
  const docs = [...parts.map((p, i) => [`${head.gen}-${i + 1}`, p]), ["head", head]];
  for (const [name, data] of docs) fs.writeFileSync(path.join(out, name + ".json"), JSON.stringify(data));
  fs.writeFileSync(path.join(out, "writes.json"), JSON.stringify(docs.map(([name]) => ({ op: "set", path: `${COLLECTION}/${name}`, file_path: path.join(out, name + ".json") })), null, 1));
  return `owner data: ${parts.reduce((n, p) => n + p.r.length, 0)} roles in ${parts.length} documents, ${Object.keys(head.gd).length} ratings, the largest document has ${Math.ceil(Math.max(...docs.map(([, d]) => bytes(d))) / 1024)} KiB`;
}

function selfTest() {
  const row = (id, company, url, src, loc = 0) => [id, "Coach", company, [loc], url, 3, 70, [0], [1], [0], 0, src, 1, 1, 0, [0], 0];
  const files = {
    core: { v: 2, base: "2026-12-21", li: "https://example.com/{}", k: { loc: ["Example City", "Other City"], fam: ["AI Enablement"], why: ["Coaching", "Agile"], gaps: ["PMP asked"], elig: ["Argentina"], src: ["Company site", "LinkedIn", "LinkedIn post"], st: ["sourced", "apply"] },
      r: [row("open", "Fabrikam Example", "https://example.com/1", [0, 1]), row("mine-1", "Litware Example (via Ana Example, Recruiter)", 0, [1], 1), row("mine-2", "Trey Example", "https://www.linkedin.com/jobs/view/1/", []),
        row("post", "Tailspin Example", 0, [2]), row("person", "Contoso Example", "https://www.linkedin.com/in/ana-example/", [1])] },
    detail: { r: [["", "", "", "public"], ["Remote", "", "", "Write to ana@example.com or https://www.linkedin.com/in/ana-example/"], ["", "", "", "Hybrid, so it means moving from Córdoba."], ["", "", "", "x"], ["", "", "", "y"]] },
    companies: { asof: "2026-12-20", c: { fabrikam: { t: "P", n: "Fabrikam Example", ai: ["H", "Made-up"], gd: [4.1, 10, "https://www.glassdoor.com/Reviews/1.htm"] }, litware: { t: "P", n: "Litware Example", gd: [3.2, 5, "javascript:x"] }, trey: { t: "P", n: "Trey Example" } }, a: { "Fabrikam Example": "fabrikam", "Litware Example (via Ana Example, Recruiter)": "litware" } },
  };
  const { head, parts } = make(files), text = JSON.stringify([head, parts]), ids = parts.flatMap((p) => p.r.map((r) => r[0])).sort().join();
  const open = JSON.stringify(publicData.clean(files)), small = make(files, bytes(part(publicData.clean(files, "owner"), publicData.clean(files).companies, 0, 1)) + 60);
  const word = (p, id, n, list) => p.r.filter((r) => r[0] === id).map((r) => r[n].map((i) => p.k[list][i]).join()).join();
  const right = { path: COLLECTION, read: "owner", write: "owner" }, projects = require("../portfolio/build.js").readList();
  const inside = (() => { try { write("nothing", path.join(__dirname, "owner-files")); return ""; } catch (err) { return err.message; } })();
  const cases = [
    ["the owner's part has the roles that the public files leave out, and only those", ids === "mine-1,mine-2" && !/"mine-/.test(open)],
    ["no role by a private person, no name, no address and no profile is in it", !/Ana Example|ana@|linkedin\.com\/in|"post"|"person"/.test(text)],
    ["no score, gap or stage of one reader is in it", parts.every((p) => p.r.every((r) => r[6] === 0 && !r[9].length && p.k.st[r[12]] === "sourced"))],
    ["each rating is in it once, and a source that is not on the site of the rating is empty", JSON.stringify(head.gd) === '{"fabrikam":[4.1,10,"https://www.glassdoor.com/Reviews/1.htm"],"litware":[3.2,5,""]}'],
    ["the guess about a company's AI is not in it", !/Made-up/.test(text)],
    ["a role keeps its words in a set of its own", word(parts[0], "mine-1", 3, "loc") === "Other City" && word(parts[0], "mine-1", 15, "why") === "Coaching"],
    ["the details stay with their role", parts[0].d[parts[0].r.findIndex((r) => r[0] === "mine-1")][0] === "Remote"],
    ["a large set gets more documents, and no role is lost", small.parts.length === 2 && small.head.parts === 2 && small.parts.flatMap((p) => p.r).length === 2],
    ["a company that the public files do not have comes with its role, and the others do not", JSON.stringify(parts[0].a) === '{"Litware Example":"litware"}' && JSON.stringify(parts[0].c) === '{"litware":{"t":"P","n":"Litware Example"}}'],
    ["it stops when a private person may be in it", personal([{ ...parts[0], d: parts[0].d.map(() => ["", "", "", "Write to ana@example.com"]) }]).length === 1 && personal([{ ...parts[0], k: { ...parts[0].k, loc: ["https://wa.me/1"] } }]).length === 1 && !personal(parts).length],
    ["the page declares a rule that only its owner passes", kept(rule(projects))],
    ["a looser rule, no rule, or a second one below it fails", !kept([]) && !kept([{ ...right, read: "view" }]) && !kept([{ ...right, write: "admin" }]) && !kept([right, { path: COLLECTION + "/head", read: "view" }])],
    ["it refuses a folder in the repository", /repository is public/.test(inside)],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("FAIL " + name));
  console.log(`owner data self-test: ${bad.length ? bad.length + " failed" : cases.length + " cases ok"}`);
  return !bad.length;
}

if (require.main === module) {
  const [from, to] = process.argv.slice(2);
  if (from === "--self-test") process.exitCode = selfTest() ? 0 : 1;
  else if (!from || !to) { console.error("usage: node apps/one-page/owner-data.js <folder with the job files> <new folder outside this repository>"); process.exitCode = 2; }
  else console.log(write(from, to));
}

module.exports = { make, COLLECTION };
