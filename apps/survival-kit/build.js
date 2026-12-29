// node apps/survival-kit/build.js <new folder>   joins the files in source/ into one page, index.html
// source/page.html names each part as {{file}}. The parts are the styles, the scripts, the news and the library.
// library/en/ has the chapters in English, one file for each, with the same tags in the same order. A chapter without an
// English file stays in Spanish there, with a line that says so (apps/languages/build.js puts the English page together).
// Each file ends with one line break that is not a part of the page. The Spanish page is the live one with small changes: saved cards show in the language of the page.
const fs = require("fs");
const path = require("path");

const source = path.join(__dirname, "source");
const read = (name) => fs.readFileSync(path.join(source, name), "utf8").replace(/\n$/, "");
const list = (name) => JSON.parse(read(name));

// The library as the page holds it: Python's JSON format, with "</" written so that it cannot end the script.
// The library is the main part of the guide, so a page with a missing chapter must never be built.
const CHAPTERS = 29;
// The list of chapters marks each one that has "l", and the page keeps this line above the titles of the chapter.
const NOTE = '<p class="note" lang="en"><b>This chapter is in Spanish only for now.</b></p>\n';
function library(lang) {
  const text = (v) => JSON.stringify(v).replace(/<\//g, "<\\/");
  const names = lang ? list(`library/${lang}/names.json`) : {};
  const body = (file) => { const own = lang && file.replace("library/", `library/${lang}/`); return !lang ? read(file) : fs.existsSync(path.join(source, own)) ? read(own) : `${NOTE}<div lang="es-AR">\n${read(file)}\n</div>`; };
  const all = list("library.json");
  if (all.length !== CHAPTERS || all.some((c, i) => Number(c.n) !== i)) throw new Error(`the library must have chapters 00 to ${CHAPTERS - 1}, and library.json has ${all.length}`);
  const chapters = all.map(({ n, t, d, es, file }) => ({ n, t: names[t] || t, d: names[d] || d, h: body(file), es, ...(lang && !fs.existsSync(path.join(source, file.replace("library/", `library/${lang}/`))) ? { l: "es-AR" } : {}) }));
  return "[" + chapters.map((c) => "{" + Object.entries(c).map(([k, v]) => `"${k}": ${text(v)}`).join(", ") + "}").join(", ") + "]";
}

const special = { library: () => library(), news: () => JSON.stringify(list("news.json")) };
const join = (text) => text.replace(/\{\{([\w.-]+)\}\}/g, (_, name) => (special[name] ? special[name]() : join(read(name))));
const page = () => join(read("page.html"));

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), page());
}

if (require.main === module) {
  const dest = process.argv[2];
  if (!dest) {
    console.error("usage: node apps/survival-kit/build.js <new folder>");
    process.exit(2);
  }
  build(dest);
  console.log(`built ${dest}`);
}

module.exports = { build, page, library };
