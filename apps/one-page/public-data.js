// node apps/one-page/public-data.js --self-test
// node apps/one-page/public-data.js <folder of a built page>   fails when the page's job files hold something that a public page leaves out
//
// Job files can be made for one reader: then the fit scores, the reasons, the gaps and the suggested stages come from
// that reader's CV, and a row can name a contact. clean() makes the files that anyone may read. It keeps each
// posting's own facts, when the role was seen in more places than LinkedIn. About a company it keeps the kind, the size,
// the place and the news with a source: no rating and no guess. A visitor's scores then come only from the visitor's own CV, in the visitor's browser.
const fs = require("fs");
const path = require("path");
const { isPerson } = require("./person-name.js");

const FILES = ["jobs-core.json", "jobs-detail.json", "companies.json"];
// The place of each field in a row of jobs-core.json (decodeCore() in the board's index.html reads the same order).
const [ID, , COMPANY, LOC, URL_AT, DAYS, SCORE, , WHY, GAPS, ELIG, SRC, STAGE, , , WORDS] = Array(17).keys();
const TEXT = 3;

const PERSON_PAGE = /linkedin\.com\/(in|pub|posts|feed|mwlite)\/|lnkd\.in\/|instagram\.com|facebook\.com|\bt\.me\/|wa\.me\//i;
const PERSON_POST = /hiring post by|1st[- ]degree/i;
const VIA = /\s*\((?:[^()]*\bv[ií]a\b[^()]*|[^()]*1st[- ]degree[^()]*|founder [^()]*)\)/gi;
const PROFILE = /(?:https?:\/\/)?(?:[\w-]+\.)*(?:linkedin\.com\/(?:in|pub|posts|feed|mwlite)\/|lnkd\.in\/)[^\s"'<>()[\],;]+/gi;
// The owner of the board works or worked here, so the board adds no news about it, and says so ("own" in the board).
const OWNERS = /\b(accenture|sovos)\b/i;
// A role that was seen only on LinkedIn: by its sources, or by its link when it names none. A link of 0 is a number of LinkedIn.
const onlyLinkedIn = (r, has) => (r[SRC].length ? r[SRC].every(has) : r[URL_AT] === 0 || /linkedin\.com/i.test(String(r[URL_AT])));
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
const OWN_PLACE = /from Córdoba/i;
const noPerson = (name) => name.replace(VIA, "").trim();

function company(key, all) {
  const co = { ...all };
  delete co.ai;
  delete co.gd;
  if (OWNERS.test(key)) { delete co.news; co.b = "own"; }
  return co;
}

// The files that anyone may read. "people" has the names of persons whose own roles stayed out, for the one who runs this and
// for no file. With "owner" it gives the roles that the public files leave out, for owner-data.js: the same
// cleaning, and no row about a private person either.
function clean({ core, detail, companies }, reader = "everyone") {
  const src = core.k.src || [], elig = core.k.elig || [];
  const postSources = new Set(["LinkedIn post", "Instagram"].map((s) => src.indexOf(s)).filter((i) => i >= 0));
  const linkedIn = new Set([...postSources, src.indexOf("LinkedIn")].filter((i) => i >= 0));
  const home = elig.indexOf("Córdoba"), country = elig.indexOf("Argentina");
  const rows = [], people = [];
  core.r.forEach((row, i) => {
    const more = detail.r[i] || ["", "", "", ""], text = String(more[TEXT] || "");
    // A post by a private person: the link opens that person's profile, so the whole row stays out.
    if (PERSON_PAGE.test(String(row[URL_AT])) || PERSON_POST.test(text) || PERSON_POST.test(row[COMPANY]) || (row[SRC].length && row[SRC].every((s) => postSources.has(s)))) return;
    if (onlyLinkedIn(row, (s) => linkedIn.has(s)) !== (reader === "owner")) return;
    // On some sites a person posts under an own name. The link often has the name in it, so the whole row stays out as well.
    if (reader === "everyone" && isPerson(noPerson(row[COMPANY]), row[SRC].map((s) => src[s]))) { people.push(row[COMPANY]); return; }
    const r = row.slice();
    r[COMPANY] = noPerson(r[COMPANY]) || "Company not named";
    r[SCORE] = 0;
    r[WHY] = r[WORDS];
    r[GAPS] = [];
    r[STAGE] = 0;
    if (r[ELIG] === home && country >= 0) r[ELIG] = country;
    const m = more.slice();
    m[TEXT] = OWN_PLACE.test(text) ? "" : text.replace(EMAIL, "[address removed]").replace(PROFILE, "[profile removed]");
    rows.push([r, m]);
  });
  // The harvest is in the order of the scores. The newest posting comes first here, and then the id, so the order says nothing.
  const day = (r) => (Number.isFinite(r[DAYS]) ? r[DAYS] : 1e9);
  rows.sort(([a], [b]) => day(a) - day(b) || (String(a[ID]) < String(b[ID]) ? -1 : 1));
  const k = { ...core.k, gaps: [], st: ["sourced"], src: src.map((s, i) => (postSources.has(i) ? "Other" : s)), elig: elig.map((e, i) => (i === home && country >= 0 ? "Argentina" : e)) };
  // A company, a place or a limit that only a role outside these files has stays out as well.
  const inFile = new Set(rows.map(([r]) => r[COMPANY])), away = new Set(core.r.map((r) => noPerson(r[COMPANY])).filter((n) => !inFile.has(n)));
  // A name that no role in the file has, and that looks like a person's, goes as well: nothing says where it came from.
  const lone = (name) => reader === "everyone" && !inFile.has(name) && isPerson(name);
  const names = Object.entries(companies.a || {}).map(([name, key]) => [noPerson(name), key]).filter(([name]) => name && !lone(name) && (reader === "owner" || !away.has(name)));
  const named = new Set(names.map(([, key]) => key)), left = new Set(Object.entries(companies.a || {}).filter(([, key]) => !named.has(key)).map(([, key]) => key));
  const c = Object.fromEntries(Object.entries(companies.c || {}).map(([key, co]) => [key, left.has(key) || (co.n && (!noPerson(co.n) || (!named.has(key) && lone(noPerson(co.n))))) ? null : company(key, { ...co, ...(co.n ? { n: noPerson(co.n) } : {}) })]).filter(([, co]) => co && !PERSON_POST.test(JSON.stringify(co))));
  const places = new Set(rows.flatMap(([r]) => r[LOC])), limits = new Set(rows.map(([r]) => r[ELIG]));
  k.loc = core.k.loc.map((x, i) => (places.has(i) ? x : ""));
  k.elig = k.elig.map((x, i) => (limits.has(i) ? x : ""));
  const made = {
    core: { ...core, k, r: rows.map(([r]) => r) },
    detail: { ...detail, r: rows.map(([, m]) => m) },
    companies: { ...companies, c, a: Object.fromEntries(names.filter(([, key]) => c[key])) },
    left: core.r.length - rows.length,
  };
  return Object.defineProperty(made, "people", { value: people });   // not listed, so no file and no copy of this object gets it
}

// What a public page leaves out and a set of job files still has. An empty list means that anyone may read them.
function problems({ core, detail, companies }) {
  const out = [], count = (name, n) => n && out.push(`${n} ${name}`);
  count("rows with a fit score", core.r.filter((r) => r[SCORE] !== 0).length);
  count("rows with a suggested stage", core.r.filter((r) => core.k.st[r[STAGE]] !== "sourced").length);
  count("rows with gaps from a CV", core.r.filter((r) => r[GAPS].length).length + core.k.gaps.length);
  count("rows with reasons from a CV", core.r.filter((r) => JSON.stringify(r[WHY]) !== JSON.stringify(r[WORDS])).length);
  count("links to a private person's page", core.r.filter((r) => PERSON_PAGE.test(String(r[URL_AT]))).length);
  count("company names with a private contact", core.r.filter((r) => noPerson(r[COMPANY]) !== r[COMPANY].trim()).length + Object.keys(companies.a || {}).filter((n) => noPerson(n) !== n.trim()).length + Object.values(companies.c || {}).filter((co) => co.n && noPerson(co.n) !== co.n.trim()).length);
  count("texts with a private contact or an email address", detail.r.filter((m) => PERSON_POST.test(m[TEXT]) || new RegExp(EMAIL.source).test(m[TEXT]) || OWN_PLACE.test(m[TEXT])).length);
  const inFile = new Set(core.r.map((r) => r[COMPANY])), lone = (n) => n && !inFile.has(n) && isPerson(n), aliases = companies.a || {}, named = new Set(Object.values(aliases));
  count("companies that are a person's own name", core.r.filter((r) => isPerson(r[COMPANY], r[SRC].map((s) => core.k.src[s]))).length + Object.keys(aliases).filter(lone).length + Object.entries(companies.c || {}).filter(([key, co]) => !named.has(key) && lone(co.n)).length);
  const only = core.k.src.indexOf("LinkedIn");
  count("roles that were seen only on LinkedIn", core.r.filter((r) => onlyLinkedIn(r, (s) => s === only)).length);
  count("links to a person's profile in a text", detail.r.filter((m) => new RegExp(PROFILE.source, "i").test(m[TEXT])).length);
  count("companies with a rating or a guess about their AI", Object.values(companies.c || {}).filter((co) => co.gd || co.ai).length);
  count("companies of the owner with news", Object.entries(companies.c || {}).filter(([key, co]) => OWNERS.test(key) && (co.news || co.b !== "own")).length);
  count("rows out of order, which shows the old ranking", core.r.filter((r, i, all) => i && Number.isFinite(all[i - 1][DAYS]) && Number.isFinite(r[DAYS]) && all[i - 1][DAYS] > r[DAYS]).length);
  if (core.r.length !== detail.r.length) out.push("the two job files have different lengths");
  return out;
}

const read = (dir) => Object.fromEntries(["core", "detail", "companies"].map((name, i) => [name, JSON.parse(fs.readFileSync(path.join(dir, FILES[i]), "utf8"))]));
function write(dir, files) {
  ["core", "detail", "companies"].forEach((name, i) => fs.writeFileSync(path.join(dir, FILES[i]), JSON.stringify(files[name])));
}

function selfTest() {
  const row = (id, company, url, days, score, extra = {}) => [id, "Coach", company, [extra.loc || 0], url, days, score, [0], extra.why || [0, 1], extra.gaps || [0], extra.elig || 0, extra.src || [0], 1, 1, 0, [1], 0];
  const files = {
    core: { v: 2, base: "2026-12-21", k: { loc: ["Argentina", "Other City"], fam: ["AI Enablement"], why: ["Coaching", "Agile"], gaps: ["25+ yrs asked"], elig: ["Argentina", "Córdoba"], src: ["Company site", "LinkedIn post", "LinkedIn", "freehire.me"], st: ["sourced", "apply"] },
      r: [row("a", "Northwind Example (via Ana Example, Recruiter)", "https://example.com/1", 9, 80), row("b", "Contoso Example", "https://www.linkedin.com/in/ana-example/", 2, 70),
        row("c", "Fabrikam Example (an Adatum company)", "https://example.com/3", 2, 60, { elig: 1 }), row("d", "Wingtip Example", "https://example.com/4", 5, 50), row("e", "Tailspin Example", "https://example.com/5", 1, 40, { src: [1] }),
        row("f", "Litware Example", 0, 3, 30, { src: [2], loc: 1 }), row("g", "Proseware Example", 0, 12, 20, { src: [2, 0] }),
        row("h", "Trey Example", "https://www.linkedin.com/jobs/view/1/", 13, 10, { src: [] }),
        row("i", "Julia Muestra", "https://example.com/coach-julia-muestra", 14, 10, { src: [3] }), row("j", "Julia Muestra", "https://example.com/10", 15, 10, { src: [3, 0] }), row("k", "Carla Muestra", "https://example.com/coach-carla-muestra", 16, 10, { src: [3] })] },
    detail: { r: [["", "", "", "Write to ana@example.com"], ["", "", "", "x"], ["", "", "", "Hybrid, so it means moving from Córdoba."], ["", "", "", "Note: Hiring post by Ana Example"], ["", "", "", "y"], ["", "", "", "z"], ["", "", "", "Ask https://ar.linkedin.com/in/ana-example-1b2/?x=1, https://www.linkedin.com/feed/update/urn:li:activity:1/ or https://lnkd.in/abc, or see linkedin.com/company/proseware."], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]] },
    companies: { c: { "carla muestra": { t: "U", n: "Carla Muestra" }, "paula muestra": { t: "U", n: "Paula Muestra" }, juliamuestra: { t: "U", n: "@juliamuestra" }, litware: { t: "P", n: "Litware Example" }, northwind: { t: "P", n: "Northwind Example (via Ana Example, Recruiter)" }, fabrikam: { t: "P", b: "checked", n: "Fabrikam Example", ai: ["H", "Made-up"], gd: [4.1, 10, "https://example.com/6"], news: [["2026-10-01", "neg", "A made-up round of job cuts", "https://example.com/7"]] }, "accenture example": { t: "C", b: "checked", n: "Accenture Example", ai: ["H", "Made-up"], news: [["2026-10-01", "mix", "Made-up", "https://example.com/8"]] } }, a: { "Litware Example": "litware", "Accenture Example": "accenture example", "Northwind Example (via Ana Example, Recruiter)": "northwind", "Fabrikam Example": "fabrikam", "Carla Muestra": "carla muestra", "CARLA MUESTRA": "carla muestra", "@juliamuestra": "juliamuestra" } },
  };
  const before = problems(files), out = clean(files), after = problems(out), text = JSON.stringify(out);
  const cases = [
    ["the made-up files start with each kind of problem", before.length === 13],
    ["the clean files have none", !after.length],
    ["a post by a private person stays out", !/"[bde]"/.test(JSON.stringify(out.core.r))],
    ["the newest posting comes first", out.core.r.map((r) => r[ID]).join() === "c,a,g,j"],
    ["the texts stay with their rows", out.detail.r[1][TEXT] === "Write to [address removed]"],
    ["no private name is left", !/Ana Example|ana@/.test(text)],
    ["a role that a person posted under an own name stays out, with its link and its company", !/carla|paula|@julia|juliamuestra/i.test(text) && !out.core.r.some((r) => r[ID] === "i" || r[ID] === "k") && out.people.length === 2],
    ["the same name on a company's own board stays", out.core.r.some((r) => r[ID] === "j")],
    ["a company's own name in brackets stays", text.includes("Fabrikam Example (an Adatum company)")],
    ["a role seen only on LinkedIn stays out, and one that was also seen on the company's site stays", out.left === 7 && !/"[fh]"/.test(JSON.stringify(out.core.r)) && out.core.r.some((r) => r[ID] === "g")],
    ["the link to a person's profile is gone, and the one to a company stays", out.detail.r[2][TEXT] === "Ask [profile removed], [profile removed] or [profile removed], or see linkedin.com/company/proseware."],
    ["a company has no rating and no guess about its AI, and keeps its news", !("gd" in out.companies.c.fabrikam) && !("ai" in out.companies.c.fabrikam) && out.companies.c.fabrikam.news.length === 1],
    ["a company of the owner has no news, and the board says why", !("news" in out.companies.c["accenture example"]) && out.companies.c["accenture example"].b === "own"],
    ["a company, a place or a limit that only a role outside the files has is not in them", !/Litware|Wingtip|"litware"/.test(text) && !out.core.k.loc.includes("Other City") && out.core.k.loc[0] === "Argentina" && "fabrikam" in out.companies.c],
    ["the first files did not change", problems(files).length === 13],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("FAIL " + name));
  console.log(`public data self-test: ${bad.length ? bad.length + " failed " + JSON.stringify({ before, after }) : cases.length + " cases ok"}`);
  return !bad.length;
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg === "--self-test") process.exitCode = selfTest() ? 0 : 1;
  else {
    const dir = fs.existsSync(path.join(arg, "jobs")) ? path.join(arg, "jobs") : arg;
    const found = problems(read(dir));
    const board = path.join(dir, "index.html");
    if (fs.existsSync(board) && !fs.readFileSync(board, "utf8").includes("const ORIGINAL=false;")) found.push("the page still offers one person's own scores");
    found.forEach((p) => console.log("PERSONAL " + p));
    console.log(found.length ? "public data check: do not publish this page" : "public data check: ok");
    process.exitCode = found.length ? 1 : 0;
  }
}

module.exports = { clean, problems, read, write };
