// Makes a project's page in its other language. The source of a project stays in one language: the kit, the Job Funnel and
// the Roleplay Academy in English, the survival kit in Spanish. texts/<id>.<language>.json has the other one, text by text:
//   { "a text in the source": "the same text in the other language", "a text that stays as it is": null }
// A long text has a short name there: its start and a mark (nameOf). The two pages save under the same names.
// "cv.js: a text" is for that file alone. "screen: a word" is a word from a data file or a name in the script, changed on the
// screen only; "screen: Limited to *" is every text that starts so. Dates and numbers follow the language of the page by themselves.
//   node apps/languages/build.js --check [id]     says which texts have no translation yet; it fails when there is one
//   node apps/languages/build.js --missing <id> <language> <file.json>    writes them to a file, to fill in
//   node apps/languages/build.js --add <id> <language> <file.json>        puts the filled file into texts/
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const words = require("./words.js");

// own: the language of the source. also: words in small letters that a person reads. json: the fields to change in a data file.
// saved: the lists whose texts a person picks and the page saves, so they are changed on the screen only.
// data: the lines of a page that start so are the same in both languages, such as a map. put: such a line has its own files for the other one.
// The tools of the AugenLoop Toolkit show units and kinds in small letters, and write headings and formulas in their files.
const TOOLKIT = new Set(["days", "hours", "minutes", "weeks", "months", "items", "deploys", "defects", "files", "incidents", "regressions", "per month", "blocks", "tickets", "experiments", "auto-detected", "semicolon", "comma", "tab", "below", "above",
  "leading", "lagging", "lagging-only", "activity", "team", "individual", "speed", "quality", "adoption", "impact", "experience", "vanity", "yes", "no", "measured", "assumed", "assumption", "people", "comms", "metrics", "skilling", "$/seat/month", "$/hour", "healthy", "watch", "⚠ RISK", "✦ ASK / DECISION", "low", "medium", "high", "h/wk", "W${0}", "e.g. 9", "everyone (${0})", "(sample)", "(SAMPLE)", "/wk", "higher", "lower"]);

const PROJECTS = {
  "roleplay-academy": { own: "en", also: ["negotiation", "tactics", "investigation", "improvisation", "survival", "intrigue", "leadership", "horror", "drama", "collaboration", "exploration", "comedy"] },
  "job-funnel": { own: "en", also: [], saved: ["ELIGS", "ASKED", "CATS.0", "UMB.0", "UMB.2", "FOCUS", "TAX.0"], json: { "resources.json": ["name", "intro", "why", "t", "c", "gap"] } },
  "ai-coach-kit": { own: "en", also: [], saved: ["CERT_STATUS", "CONVO_KINDS", "SEE_OPTS", "WO_KINDS", "convo_roles", "reviewer_roles", "opts"], data: ["window.KIT_CONTENT="], put: { "window.KIT_CONTENT=": (lang) => require("../kit/content.js").line(lang) } },
  "survival-kit": { own: "es", also: ["esencial", "esenciales", "útil", "útiles", "ficha", "fichas", "intercambios", "huertas", "bajo", "medio", "alto"], data: ["const CH=["], put: { "const CH=[": (lang) => require("../survival-kit/build.js").library(lang).slice(1) + ";" } },
  "noche-de-los-museos": { own: "es", also: ["lugar", "lugares"], data: ["const B=", "const KML="] },
  "cordoba-cultural": { own: "es", also: [], data: ["const B=", "const D="] },
  "ai-signals": { own: "en", also: [], data: ["const D="] },
  "mas-cerca": { own: "es", also: [] },
  "ai-native-sdlc": { own: "en", also: ["exact"] },
  "augenloop-toolkit": { own: "en", also: { includes: (t) => TOOLKIT.has(t) || /^(#+ |\| [#A-Z]|(- )?\*{1,2}[A-Z]|Median\(|\$\{\d+\}% [a-z])/.test(t) } },
  "movie-picks": { own: "en", also: [] },
  "coreuta": { own: "es", also: [] },
  "lo-justo": { own: "es", also: ["*Transferencias*"] },
  "cena-resuelta": { own: "es", also: ["agua", "sal", "aceite", "arroz", "papas", "manteca", "huevo", "huevos", "leche", "tomate", "tomates", "yogur", "yogures", "granola", "banana", "bananas", "mediana", "medianas", "feta", "fetas", "taza", "tazas", "cucharada", "cucharadas"] },
};
const TAGS = { en: "en", es: "es-AR" };

const nameOf = (text) => (text.length <= 100 ? text : text.slice(0, 60) + "…#" + crypto.createHash("sha1").update(text).digest("hex").slice(0, 8));
const fileOf = (id, lang) => path.join(__dirname, "texts", `${id}.${lang}.json`);
const textsOf = (id, lang) => (fs.existsSync(fileOf(id, lang)) ? JSON.parse(fs.readFileSync(fileOf(id, lang), "utf8")) : {});
const filesIn = (dir) => fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => f.isFile()).map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join("/"));
// The pages and scripts of a project. Its libraries, fonts and job files are the same in both languages.
const isPage = (f) => /\.(html|js)$/.test(f) && !/(^|\/)lib\//.test(f);

// Every page of a project in one language. It calls missing(text) for each text without a translation.
function change(dir, id, lang, missing = () => {}) {
  // A project in English writes such words in its prompts and files too, so only the ones in Spanish are read for them.
  const own = PROJECTS[id], small = own.own === "es", out = {}, dict = textsOf(id, lang), files = filesIn(dir), pages = files.filter(isPage);
  const read = Object.fromEntries(files.filter((f) => isPage(f) || (own.json && own.json[f])).map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
  const kept = [], keep = (text) => (own.data ? text.split("\n").map((l) => { const s = own.data.find((d) => l.startsWith(d)); return s ? `${s}${kept.push(l.slice(s.length)) - 1}${s.endsWith("[") ? "]" : ""}` : l; }).join("\n") : text);
  const back = (text) => (own.data ? text.split("\n").map((l) => { const s = own.data.find((d) => l.startsWith(d)); return s ? s + (own.put && own.put[s] ? own.put[s](lang) : kept[parseInt(l.slice(s.length), 10)]) : l; }).join("\n") : text);
  const go = (f, fix, seen) => back(f.endsWith(".html") ? words.inPage(keep(read[f]), fix, seen, own.also, own.saved, small) : words.inScript(keep(read[f]), fix, seen, own.also, own.saved, small));
  const names = new Set();
  for (const f of pages) go(f, (t) => t, (kind, t) => kind === "name" && names.add(t));
  const late = Object.fromEntries(Object.entries(dict).filter(([t]) => t.startsWith("screen: ")).map(([t, to]) => [t.slice(8), to]));
  const fixIn = (f) => (t, part = false) => {
    const here = dict[`${f}: ${t}`];
    if (here) return here;
    const name = nameOf(t);
    if (!Object.hasOwn(dict, name)) { missing(t); return t; }
    if (dict[name] === null) return t;
    if (names.has(t) && !part) { late[t] = dict[name]; return t; }
    return dict[name];
  };
  for (const f of pages) out[f] = dates(go(f, fixIn(f)), own.own, lang);
  for (const [f, keys] of Object.entries(own.json || {})) if (read[f]) out[f] = words.inJson(read[f], fixIn(f), keys);
  for (const f of pages.filter((x) => x.endsWith(".html"))) out[f] = page(out[f], lang, late);
  return out;
}

const dates = (text, from, to) => text.replace(/(\btoLocale\w*\(|DateTimeFormat\(|NumberFormat\()(["'])([a-z]{2})(-[A-Z]{2})?\2/g, (all, call, q, lang) => (lang === from ? call + q + TAGS[to] + q : all))
  .replace(/(\bconst KIT_LOCALE=)"en-US"/, (all, start) => (to === "es" ? `${start}"${TAGS.es}"` : all));

const page = (html, lang, late) => html
  .replace(/<html\b[^>]*>/i, (tag) => tag.replace(/\slang=("[^"]*"|\S+?(?=[\s>]))/i, "").replace(/^<html/i, `<html lang="${TAGS[lang]}"`))
  .replace(/<head>/i, (head) => `${head}<script>${fs.readFileSync(path.join(__dirname, "late.js"), "utf8").trim().replace("{/*texts*/}", () => JSON.stringify(late).replace(/<\//g, "<\\/"))}</script>`);

// Puts the pages in the other language in <dir>/<language>/. What both share stays where it is.
function build(dir, id) {
  const { own } = PROJECTS[id], lang = own === "en" ? "es" : "en", all = change(dir, id, lang), first = textsOf(id, own);
  // The few texts of a source that are not in its own language.
  if (Object.keys(first).length) for (const f of filesIn(dir).filter(isPage)) { const fix = (t) => first[nameOf(t)] ?? t, text = fs.readFileSync(path.join(dir, f), "utf8"); fs.writeFileSync(path.join(dir, f), f.endsWith(".html") ? words.inPage(text, fix) : words.inScript(text, fix)); }
  for (const [f, text] of Object.entries(all)) {
    const to = path.join(dir, lang, f);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, shared(text));
  }
  for (const f of filesIn(dir).filter((x) => /\.css$/.test(x) && !x.startsWith(lang + "/"))) fs.writeFileSync(path.join(dir, lang, f), shared(fs.readFileSync(path.join(dir, f), "utf8")));
  return lang;
}
// The fonts, the libraries and the job files are one folder higher from here.
const shared = (text) => text.replace(/(["'(`])((?:\.\/)?(?:fonts|lib)\/|(?:\.\.\/)+jobs-data\/)/g, "$1../$2");

module.exports = { PROJECTS, TAGS, build, change, nameOf, textsOf };

/* ---- by hand ---- */
// The projects as the portfolio holds them, without the other language.
function projects() {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "languages-")), "page");
  require("../portfolio/build.js").build(dir, null, { oneLanguage: true });
  return { dir, done: () => fs.rmSync(path.dirname(dir), { recursive: true, force: true }) };
}

function missingTexts(id, lang, dir) {
  const found = new Set();
  change(path.join(dir, "projects", id), id, lang, (t) => found.add(t));
  return [...found];
}

// The texts in the file of a source's own language that the source does not have. A text that changed without its translation leaves one.
function oldTexts(id, dir) {
  const { own } = PROJECTS[id], here = path.join(dir, "projects", id), used = new Set(), see = (t) => { used.add(nameOf(t)); return t; };
  for (const f of filesIn(here).filter(isPage)) { const text = fs.readFileSync(path.join(here, f), "utf8"); if (f.endsWith(".html")) words.inPage(text, see); else words.inScript(text, see); }
  return Object.keys(textsOf(id, own)).filter((t) => !used.has(t));
}

function main([what, id, lang, file]) {
  if (what === "--add") {
    const filled = JSON.parse(fs.readFileSync(file, "utf8")), all = textsOf(id, lang), wrong = [];
    for (const [text, to] of Object.entries(filled)) {
      if (to !== null && (typeof to !== "string" || !to.trim() || !words.fits(text, to))) wrong.push(text);
      else all[nameOf(text)] = to;
    }
    if (wrong.length) { console.log(`Nothing added. These texts are empty, or do not have the same tags and values:\n  ${wrong.map((t) => t.slice(0, 120)).join("\n  ")}`); return 1; }
    fs.mkdirSync(path.dirname(fileOf(id, lang)), { recursive: true });
    fs.writeFileSync(fileOf(id, lang), JSON.stringify(all, null, 1) + "\n");
    console.log(`${id}: ${Object.keys(filled).length} texts added in ${lang}`);
    return 0;
  }
  const { dir, done } = projects();
  try {
    if (what === "--missing") {
      const list = missingTexts(id, lang, dir);
      fs.writeFileSync(file, JSON.stringify(Object.fromEntries(list.map((t) => [t, ""])), null, 1) + "\n");
      console.log(`${id}: ${list.length} texts have no ${lang} yet, in ${file}`);
      return 0;
    }
    if (what === "--check") {
      const bad = Object.entries(PROJECTS).filter(([p]) => !id || p === id).map(([p, { own }]) => { const other = own === "en" ? "es" : "en"; return [p, other, missingTexts(p, other, dir)]; }).filter(([, , list]) => list.length);
      bad.forEach(([p, other, list]) => console.log(`${p}: ${list.length} texts have no ${other} yet, such as "${list[0].slice(0, 80)}"`));
      const old = Object.keys(PROJECTS).filter((p) => !id || p === id).map((p) => [p, oldTexts(p, dir)]).filter(([, list]) => list.length);
      old.forEach(([p, list]) => console.log(`${p}: ${list.length} texts in texts/${p}.${PROJECTS[p].own}.json are not in its source, such as "${list[0].slice(0, 80)}". Did a text change without its translation?`));
      console.log(bad.length ? "languages check: failed. Run --missing, write the texts, then --add." : old.length ? "languages check: failed. Write the new text in that file, and take the old one out." : "languages check: ok");
      return bad.length || old.length ? 1 : 0;
    }
  } finally { done(); }
  console.error("usage: node apps/languages/build.js --check | --missing <id> <language> <file.json> | --add <id> <language> <file.json>");
  return 2;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
