// node apps/kit/content.js            checks the files in content/
// node apps/kit/content.js --self-test
// The news of the AI Coach Kit, the items that were added to its Library, and the day when each Library item was checked. They are
// files of this repository, one document in each line, so a change is a diff that the owner reads before it is public. Both addresses
// of the kit show them: build.js writes them in content.js, beside the page. The weekly refresh changes them (refresh/kit/files.js).
// A document has its texts in English, and "es" has the Spanish of each one with a mark of the English text: a changed text loses
// its old Spanish, and then this check stops. The example job postings are not here, because job data does not enter this repository.
const fs = require("fs");
const path = require("path");
const { mark } = require("../../refresh/kit/portfolio.js");

const DIR = path.join(__dirname, "content"), NAME = "window.KIT_CONTENT=";
// The fields of each list, and the ones that a person reads in their own language.
const LISTS = {
  news: { must: ["title", "url", "source", "category", "why"], may: ["date"], texts: ["why"], id: /^N-[a-z0-9-]{3,80}$/ },
  resources: { must: ["t", "u", "by", "track", "f", "m", "c", "code", "k", "why", "a"], may: ["id", "l", "s", "w", "ck"], texts: ["why", "a", "w"], id: /^[a-z]{3}\d{8}[a-z]$/ },
  checks: { must: ["ck", "ok"], may: ["note"], texts: ["note"], id: /^[A-Z]{2,4}-\d{2,3}$/ },
};
// News about job postings, and a link to one, stay out.
const JOBS = /\bjobs?\b/i, BOARD = /(greenhouse|lever|ashbyhq|breezy|workable|smartrecruiters|zapply|jobgether)\.|\/(jobs?|careers)\//i, MAIL = /[\w.+-]+@[\w-]+\.\w/;

const read = (dir = DIR) => Object.fromEntries(Object.keys(LISTS).map((list) => [list, JSON.parse(fs.readFileSync(path.join(dir, `${list}.json`), "utf8"))]));
const text = (docs) => `[\n${[...docs].sort((a, b) => (a.id < b.id ? -1 : 1)).map((d) => JSON.stringify(d)).join(",\n")}\n]\n`;
const write = (all, dir = DIR) => Object.keys(LISTS).forEach((list) => fs.writeFileSync(path.join(dir, `${list}.json`), text(all[list])));

function problems(all) {
  const out = [];
  for (const [list, { must, may, texts, id }] of Object.entries(LISTS)) {
    const seen = new Set();
    for (const doc of all[list] || []) {
      const say = (what) => out.push(`${list}/${doc.id}: ${what}`), d = doc.data || {};
      if (seen.has(doc.id)) say("this id is there twice");
      seen.add(doc.id);
      if (!id.test(doc.id) || Object.keys(doc).join() !== "id,data") say("the line needs an id of its list, and its data");
      const no = must.filter((k) => d[k] === undefined), more = Object.keys(d).filter((k) => ![...must, ...may, "es"].includes(k));
      if (no.length || more.length) say(`fields missing: ${no.join(", ") || "none"}; fields not known: ${more.join(", ") || "none"}`);
      for (const k of texts.filter((t) => d[t])) if (!Array.isArray(d.es?.[k]) || d.es[k][0] !== mark(d[k]) || !String(d.es[k][1] || "").trim()) say(`"${k}" has no Spanish of its text of today`);
      if (MAIL.test(JSON.stringify(d))) say("an email address is in it");
      const url = d.url || d.u;
      if (list !== "checks" && (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(url || "") || BOARD.test(url))) say("needs an https address that is no job posting");
      if (list === "news" && JOBS.test(d.title)) say("it is about jobs, and such news stay out");
    }
  }
  return [...out, ...Object.keys(all).filter((k) => !LISTS[k]).map((k) => `${k} is no list of this page`)];
}

// What the page gets, in one language: { news: [{ id, title, why }] }.
const inOne = (doc, list, lang) => { const { es, ...d } = doc.data; if (lang === "es") for (const k of LISTS[list].texts) if (d[k]) d[k] = es[k][1]; return { ...d, id: doc.id }; };
const line = (lang, all = read()) => JSON.stringify(Object.fromEntries(Object.entries(all).map(([list, docs]) => [list, docs.map((d) => inOne(d, list, lang))]))) + ";";
function script() {
  const all = read(), wrong = problems(all);
  if (wrong.length) throw new Error("apps/kit/content/ has a mistake: " + wrong.slice(0, 5).join("; "));
  return `// The news, the Library additions and the check dates of the kit (apps/kit/content/).\n${NAME}${line("en", all)}\n`;
}

function selfTest() {
  const one = (data, id = "N-one") => ({ news: [{ id, data }], resources: [], checks: [] });
  const good = { title: "A guide", url: "https://example.com/guide", source: "Example", category: "tool", why: "A free guide.", es: { why: [mark("A free guide."), "Una guía gratuita."] } };
  const cases = [
    ["a good document passes", problems(one(good)), null],
    ["a field that nobody knows stops", problems(one({ ...good, addedBy: "x" })), /not known: addedBy/],
    ["a text that changed without its Spanish stops", problems(one({ ...good, why: "A guide that costs 20 USD." })), /no Spanish/],
    ["a job posting stops", problems(one({ ...good, url: "https://jobs.lever.co/example/1" })), /no job posting/],
    ["news about job postings stop", problems(one({ ...good, title: "Job postings grew" })), /about jobs/],
    ["an email address stops", problems(one({ ...good, why: "Write to ana" + "@" + "example.com.", es: { why: [mark("Write to ana" + "@" + "example.com."), "x"] } })), /email/],
    ["a private list stops", problems({ ...one(good), backlog: [] }), /backlog is no list/],
    ["the same id twice stops", problems({ ...one(good), news: [{ id: "N-one", data: good }, { id: "N-one", data: good }] }), /twice/],
  ];
  const bad = cases.filter(([, found, want]) => (want ? !found.some((f) => want.test(f)) : found.length));
  const es = JSON.parse(line("es", one(good)).slice(0, -1)).news[0], en = JSON.parse(line("en", one(good)).slice(0, -1)).news[0];
  if (es.why !== "Una guía gratuita." || en.why !== "A free guide." || es.es || en.es) bad.push(["each page has one language", [es, en]]);
  bad.forEach(([name, found]) => console.log(`FAIL ${name}: ${JSON.stringify(found)}`));
  console.log(bad.length ? `kit content self-test: ${bad.length} failed` : `kit content self-test: ${cases.length + 1} cases ok`);
  return bad.length ? 1 : 0;
}

function main(arg) {
  if (arg === "--self-test") return selfTest();
  const all = read(), found = [...problems(all), ...fs.readdirSync(DIR).filter((f) => !Object.keys(LISTS).some((l) => f === `${l}.json`)).map((f) => `content/${f} is no list of this page`), ...Object.keys(LISTS).filter((l) => fs.readFileSync(path.join(DIR, `${l}.json`), "utf8") !== text(all[l])).map((l) => `content/${l}.json needs one document in each line, in the order of the ids`)];
  found.forEach((f) => console.log("CONTENT " + f));
  console.log(found.length ? `kit content: ${found.length} finding(s)` : `kit content: ok, ${Object.entries(all).map(([l, d]) => `${d.length} ${l}`).join(", ")}`);
  return found.length ? 1 : 0;
}

module.exports = { LISTS, NAME, read, write, problems, line, script };
if (require.main === module) process.exitCode = main(process.argv[2]);
