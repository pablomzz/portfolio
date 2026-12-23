// node apps/survival-kit/check-library.js   Compares each chapter of source/library/en/ with its Spanish source:
// the same tags with the same attributes in the same order, and the same numbers in each section. A dose, an amount or a
// time that changed in the translation stops the check. It also lists the chapters that have no English file yet.
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "source", "library");
// Texts inside a tag that a person hears or sees, so the translation changes them.
const tags = (html) => (html.match(/<[^>]+>/g) || []).map((t) => t.replace(/\s(aria-label|title|alt)="[^"]*"/g, ' $1=""'));
// 1,5 and 1.5 are one number, and so are 1.000 and 1,000. The clock keeps 24 hours in both languages.
const numbers = (text) => (text.replace(/<[^>]+>/g, " ").match(/\d+(?:[.,]\d+)*/g) || []).map((n) => n.replace(/,/g, ".")).sort();
const sections = (html) => html.split(/(?=<section )/).filter((s) => s.trim());

function compare(es, en) {
  const found = [], a = tags(es), b = tags(en), at = a.findIndex((t, i) => t !== b[i]);
  if (at >= 0 || a.length !== b.length) found.push(`tag ${at < 0 ? a.length : at}: ${a[at] || "none"} in Spanish, ${b[at < 0 ? a.length : at] || "none"} in English`);
  const [x, y] = [sections(es), sections(en)];
  x.forEach((s, i) => {
    const [m, n] = [numbers(s), numbers(y[i] || "")], left = [...n];
    const gone = m.filter((v) => { const k = left.indexOf(v); if (k >= 0) left.splice(k, 1); return k < 0; });
    if (gone.length || left.length) found.push(`${(/id="([^"]+)"/.exec(s) || [])[1]}: only in Spanish ${gone.join(" ") || "none"}; only in English ${left.join(" ") || "none"}`);
  });
  return found;
}

function selfTest() {
  const es = '<section id="S1"><p>Hervir <b>3 minutos</b> y 1,5 litros</p></section>';
  const cases = [
    ['<section id="S1"><p>Boil for <b>3 minutes</b> and 1.5 litres</p></section>', 0],
    ['<section id="S1"><p>Boil for <b>5 minutes</b> and 1.5 litres</p></section>', 1],
    ['<section id="S1"><p>Boil for 3 minutes and 1.5 litres</p></section>', 1],
  ];
  const wrong = cases.filter(([en, n]) => compare(es, en).length !== n);
  console.log(wrong.length ? `library self-test: ${wrong.length} failed` : "library self-test: ok");
  return wrong.length;
}

function main() {
  if (selfTest()) return 1;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")), en = path.join(dir, "en");
  const waiting = files.filter((f) => !fs.existsSync(path.join(en, f)));
  let bad = 0;
  for (const f of files.filter((x) => !waiting.includes(x))) {
    for (const line of compare(fs.readFileSync(path.join(dir, f), "utf8"), fs.readFileSync(path.join(en, f), "utf8"))) { bad += 1; console.log(`${f} ${line}`); }
  }
  if (waiting.length) console.log(`${waiting.length} of ${files.length} chapters have no English file yet, and the page says so`);
  console.log(bad ? `library check: ${bad} differences` : "library check: ok");
  return bad ? 1 : 0;
}

process.exitCode = main();
