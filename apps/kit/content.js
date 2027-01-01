// node apps/kit/content.js            checks the files in content/
// node apps/kit/content.js --self-test
// The news of the AI Coach Kit, the items that were added to its Library, and the day when each Library item was checked. They are
// files of this repository, one document in each line, so a change is a diff that the owner reads before it is public. Both addresses
// of the kit show them: build.js puts them in the page. The weekly refresh changes them (refresh/kit/files.js).
// A document has its texts in English, and "es" has the Spanish of each one with a mark of the English text: a changed text loses
// its old Spanish, and then this check stops. The example job postings are not here, because job data does not enter this repository.
const fs = require("fs");
const path = require("path");
const { mark } = require("../../refresh/kit/portfolio.js");

const DIR = path.join(__dirname, "content"), NAME = "window.KIT_CONTENT=";
// The fields of each list with their form, and the ones that a person reads in their own language. A text shows whole up to MOST.
const MOST = 700, DAY = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const say1 = (most) => (v) => typeof v === "string" && v.trim() === v && v.length > 0 && v.length <= most, one = (...all) => (v) => all.includes(v), maybe = (f) => (v) => v === "" || f(v), day = (v) => typeof v === "string" && DAY.test(v);
const address = (v) => { try { const u = new URL(v); return say1(500)(v) && u.protocol === "https:" && !u.username && !u.port && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname); } catch { return false; } };
const TRACK = /^[A-Z]{3}$/;
const LISTS = {
  news: { must: { title: say1(200), url: address, source: say1(100), category: one("story", "trend", "tool", "career", "event"), why: say1(MOST) }, may: { date: day }, texts: ["why"], id: /^N-[a-z0-9-]{3,80}$/ },
  resources: { must: { t: say1(160), u: address, by: say1(160), track: (v) => TRACK.test(v), f: (v) => /^[a-z]{2,12}$/.test(v), m: (v) => Number.isInteger(v) && v >= 0 && v <= 6000, c: (v) => /^[a-z]{2,12}$/.test(v), code: one(0, 1, 2), k: one(1, 2, 3), why: say1(MOST), a: say1(MOST) },
    may: { id: say1(20), l: one("", "es"), s: () => true, w: maybe(say1(MOST)), ck: day }, texts: ["why", "a", "w"], id: /^[a-z]{3}\d{8}[a-z]$/ },
  checks: { must: { ck: day, ok: one(true, false) }, may: { note: maybe(say1(MOST)) }, texts: ["note"], id: /^[A-Z]{2,4}-\d{2,3}$/ },
};
// What is about a job search or a posting, and what belongs to one person, stays out. News can say that a company hired, so a text
// stops only at the words of a posting. An address stops at a job board, and at a folder or a host for jobs.
const TITLE = /\b(jobs?|hiring|vacanc(y|ies)|job openings?|postings?|recruit(er|ers|ing)?|apply now)\b/i;
const POSTING = /\b(job (posting|opening|offer|search|board)s?|postings?|we are hiring|now hiring|vacanc(y|ies)|apply (to|for) (this|the) (role|job|position|posting)|salary|salaries|your cv|my cv|cover letter|recruiter|b\u00fasqueda laboral|oferta de empleo|sueldo|postulate|tu cv)\b/i;
const BOARD = /(^|\.)(greenhouse\.io|lever\.co|ashbyhq\.com|breezy\.hr|workable\.com|smartrecruiters\.com|zapply\.jobs|jobgether\.com|(?<!hiringlab\.)indeed\.[a-z.]+|glassdoor\.[a-z.]+|myworkdayjobs\.com|bamboohr\.com)$|^(jobs?|careers?|empleos?|apply)\.|\.jobs$/i, FOLDER = /\/(jobs?|careers?|job-openings?|vacanc(y|ies)|viewjob|empleos?)([/?#]|$)|[?&](gh_jid|jk|jobid)=/i;
const MAIL = /[\w.+-]+@[\w-]+\.\w/, PHONE = /\+\d[\d ()-]{8,}\d|\b\d{3}[ -]\d{3}[ -]\d{4}\b/;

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
      const known = { ...must, ...may }, no = Object.keys(must).filter((k) => d[k] === undefined), more = Object.keys(d).filter((k) => !known[k] && k !== "es");
      if (no.length || more.length) say(`fields missing: ${no.join(", ") || "none"}; fields not known: ${more.join(", ") || "none"}`);
      for (const k of Object.keys(d).filter((x) => known[x] && !known[x](d[x]))) say(`"${k}" has not the form that the page takes`);
      const es = d.es === undefined ? {} : d.es, pair = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "string");
      if (Object.prototype.toString.call(es) !== "[object Object]" || Object.keys(es).some((k) => !texts.includes(k) || !d[k] || !pair(es[k]))) say('"es" has only the Spanish of the texts of this item, each with its mark');
      else for (const k of texts.filter((t) => d[t])) if (!es[k] || es[k][0] !== mark(d[k]) || !say1(MOST)(es[k][1])) say(`"${k}" has no Spanish of its text of today, or it is too long`);
      const words = [d.title, d.t, d.by, d.source, ...texts.flatMap((k) => [d[k], es?.[k]?.[1]])].filter((x) => typeof x === "string").join("\n"), url = String(d.url || d.u || "");
      if (MAIL.test(JSON.stringify(d)) || PHONE.test(words)) say("an email address or a phone number is in it");
      if (TITLE.test(d.title || d.t || "") || POSTING.test(words)) say("it is about jobs, and that stays out");
      let u = null; try { u = new URL(url); } catch { /* the form says so */ }
      if (u && (BOARD.test(u.hostname) || FOLDER.test(u.pathname + u.search))) say("its address is a job posting, or a board of them");
    }
  }
  return [...out, ...Object.keys(all).filter((k) => !LISTS[k]).map((k) => `${k} is no list of this page`)];
}

// What the page gets, in one language: { news: [{ id, title, why }] }.
const inOne = (doc, list, lang) => { const { es, ...d } = doc.data; if (lang === "es") for (const k of LISTS[list].texts) if (d[k]) d[k] = es[k][1]; return { ...d, id: doc.id }; };
const line = (lang, all = read()) => JSON.stringify(Object.fromEntries(Object.entries(all).map(([list, docs]) => [list, docs.map((d) => inOne(d, list, lang))]))).replace(/</g, "\\u003c") + ";";   // no text can close the script that it stands in
function script() {
  const all = read(), wrong = problems(all);
  if (wrong.length) throw new Error("apps/kit/content/ has a mistake: " + wrong.slice(0, 5).join("; "));
  return `// The news, the Library additions and the check dates of the kit (apps/kit/content/).\n${NAME}${line("en", all)}\n`;
}

function selfTest() {
  const one = (data, id = "N-one") => ({ news: [{ id, data }], resources: [], checks: [] });
  const good = { title: "A guide", url: "https://example.com/guide", source: "Example", category: "tool", why: "A free guide.", es: { why: [mark("A free guide."), "Una guía gratuita."] } };
  const withWhy = (why) => ({ ...good, why, es: { why: [mark(why), "Un texto."] } });
  const cases = [
    ["a good document passes", problems(one(good)), null],
    ["a field that nobody knows stops", problems(one({ ...good, addedBy: "x" })), /not known: addedBy/],
    ["a field that nobody knows stops inside the Spanish too", problems(one({ ...good, es: { ...good.es, note: ["x", "y"] } })), /only the Spanish/],
    ["a third text beside the Spanish stops", problems(one({ ...good, es: { why: [...good.es.why, "x"] } })), /only the Spanish/],
    ["a day that is no day stops", problems(one({ ...good, date: "2027-13-01" })), /"date" has not the form/],
    ["an empty title stops", problems(one({ ...good, title: "" })), /"title" has not the form/],
    ["a text that the page would cut stops", problems(one(withWhy("word ".repeat(150).trim()))), /"why" has not the form/],
    ["a text that changed without its Spanish stops", problems(one({ ...good, why: "A guide that costs 20 USD." })), /no Spanish/],
    ["a job posting stops", problems(one({ ...good, url: "https://jobs.lever.co/example/1" })), /a job posting/],
    ...["https://careers.example.com/1", "https://example.com/careers?gh_jid=1", "https://example.com/job-openings/2", "https://ar.indeed.com/viewjob?jk=1"].map((url) => [`${url} stops`, problems(one({ ...good, url })), /a job posting/]),
    ["the studies of Indeed pass, its job board does not", problems(one({ ...good, url: "https://hiringlab.indeed.com/2026/12/22/a-study/" })), null],
    ["a title about hiring stops", problems(one({ ...good, title: "We are hiring: a coach" })), /about jobs/],
    ["a note to one person about a posting stops", problems(one(withWhy("Apply to this posting before Friday, it fits your CV."))), /about jobs/],
    ["a phone number stops", problems(one(withWhy("Call +54 9 351 000 0000 to ask."))), /phone/],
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
