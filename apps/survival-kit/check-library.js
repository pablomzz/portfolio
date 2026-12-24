// node apps/survival-kit/check-library.js   Compares each chapter of source/library/en/ with its Spanish source:
// the same tags with the same attributes in the same order, and the same numbers in each section. A dose, an amount or a
// time that changed in the translation stops the check. It also lists the chapters that have no English file yet.
// Then it reads two things of every file that sit inside a tag, where a case does not look: a phone link calls the number
// that a person reads, and no style sheet of another server holds the page back.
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

// 0800 333 0160 is one number with spaces. The words after the number do not count.
function links(html) {
  const found = [], digits = (s) => ((/\d[\d ]*/.exec(s.replace(/<[^>]+>/g, " ")) || [""])[0]).replace(/ /g, "");
  for (const [, to, text] of html.matchAll(/<a\b[^>]*href="tel:([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) if (to !== digits(text)) found.push(`a phone link shows ${digits(text) || "no number"} and calls ${to}`);
  for (const [tag] of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)) if (/href="(https?:)?\/\//.test(tag) && !/media="print"/.test(tag)) found.push("the page waits for a style sheet of another server, and stays white until it answers");
  return found;
}

function selfTest() {
  const es = '<section id="S1"><p>Hervir <b>3 minutos</b> y 1,5 litros</p></section>';
  const cases = [
    ['<section id="S1"><p>Boil for <b>3 minutes</b> and 1.5 litres</p></section>', 0],
    ['<section id="S1"><p>Boil for <b>5 minutes</b> and 1.5 litres</p></section>', 1],
    ['<section id="S1"><p>Boil for 3 minutes and 1.5 litres</p></section>', 1],
  ];
  const pages = [
    ['<a href="tel:107"><b>107</b> Emergencia</a> <a href="tel:08003330160">0800 333 0160</a><link rel="stylesheet" href="own.css"><link rel="stylesheet" href="https://x.y/a.css" media="print" onload="z">', 0],
    ['<a href="tel:108"><b>107</b> Emergencia</a>', 1],
    ['<link rel="stylesheet" href="https://x.y/a.css">', 1],
  ];
  const wrong = [...cases.filter(([en, n]) => compare(es, en).length !== n), ...pages.filter(([html, n]) => links(html).length !== n)];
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
  const source = path.join(__dirname, "source");
  for (const f of fs.readdirSync(source, { recursive: true }).filter((x) => /\.(html|js)$/.test(x))) for (const line of links(fs.readFileSync(path.join(source, f), "utf8"))) { bad += 1; console.log(`${f}: ${line}`); }
  if (waiting.length) console.log(`${waiting.length} of ${files.length} chapters have no English file yet, and the page says so`);
  console.log(bad ? `library check: ${bad} problems` : "library check: ok");
  return bad ? 1 : 0;
}

process.exitCode = main();
