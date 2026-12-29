// node apps/survival-kit/check-english.js   Reads the English guide as its scripts write it, and fails on a Spanish list word.
// The check of the languages reads each text of the source. It does not see a text that is also a key of what a person saves,
// or a word in small letters. So here the scripts of the English page run in the stand-in of tools/cases.js, and the check
// reads what they put on the screen: the lists, the meter, the months, the web of people, the news and the names of the chapters.
// The body of a chapter is not read, because some chapters are in Spanish and say so. The name of a source is not read either.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { load } = require("../../tools/cases.js");
const languages = require("../languages/build.js");
const { build } = require("./build.js");

// Words of the lists and months of the guide that are no English word and no part of a name that the English page keeps.
const WORDS = /(?<![\p{L}\d])(agua|comida|luz|energía|papeles|botiquín|mochila|salud|casa|comunicación|intercambios?|huertas?|compras|vecindad|despensa|fichas?|capítulo|castellano|recorridos?|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|abr|ago|dic|lunes|martes|miércoles|jueves|viernes|sábado|domingo|hoy|ayer|mañana|para|con|una|más|días?|personas?|mascotas?)(?![\p{L}\d])/giu;
// "feb" is the same word in both languages with a capital, and a street or a town can have the name of a month or of a day.
const isEnglish = (word) => word === "Feb";
const text = (html) => html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, " ").replace(/<(\w+)\b[^>]*\blang="es[^"]*"[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const spanish = (html) => (text(html).match(WORDS) || []).filter((w) => !isEnglish(w));

// The parts that the scripts write, by their name on the page. A part that is empty means that its script did not run.
const PARTS = ["#tabs", "#lst", "#bars", "#calT", "#zona", "#cTab", "#cRes", "#wk", "#wkTot", "#sem", "#semTot", "#novL", "#novC", "#libG"];

function read(folder) {
  const { before } = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));
  const english = "{const was=document,root=new Proxy({lang:'en'},{get:(t,k)=>k in t?t[k]:was[k]});document=new Proxy({},{get:(t,k)=>k==='getElementById'?(id)=>el('#'+id):k==='documentElement'?root:was[k]});}";
  const page = load([path.join(folder, "en", "index.html")], before + english);
  const seen = Object.fromEntries(PARTS.map((p) => [p, page.get(`(()=>{const e=el('${p}');return e.innerHTML||e.textContent})()`)]));
  // Of the news, only the dates: a place or a title can have a Spanish name.
  seen["#novL"] = [...text(seen["#novL"]).matchAll(/· (?:\d+ )?(\S+) \d{4}/g)].map((m) => m[1]).join(" ");
  // Each of the ten lists, and the list that a person copies.
  seen["the ten lists"] = page.get("(()=>{const r=[];for(const [,a] of el('#tabs').innerHTML.matchAll(/data-a=\"([^\"]*)\"/g)){el('#tabs').heard.click({target:{closest:()=>({dataset:{a}})}});r.push(el('#lst').innerHTML)}return r.join(' ')})()");
  seen["the copied list"] = page.get("(()=>{let t='';navigator.clipboard={writeText:(x)=>{t=x;return new Promise(()=>{})}};el('#btnCopyList').heard.click();return t})()").toLowerCase();
  return seen;
}

function selfTest() {
  const cases = [
    ["<button>Luz y energía · 0/8</button>", 2], ["<p>To strengthen: intercambios, community purchases, huertas.</p>", 2], ["<span>21 dic 2026</span>", 1],
    ["<button>Light and energy · 0/8</button><span>3 Feb 2026</span>", 0], ['<p>See <a href="#">Diario de la Salud</a></p>', 0], ['<b lang="es-AR">Agua para una casa</b>', 0], ["<p>Water for 1 person, 14 days</p>", 0],
  ];
  const wrong = cases.filter(([html, n]) => spanish(html).length !== n);
  console.log(wrong.length ? `english self-test: ${wrong.length} failed, such as ${wrong[0][0]}` : "english self-test: ok");
  return wrong.length;
}

function main() {
  if (selfTest()) return 1;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "guide-")), folder = path.join(dir, "guide");
  let bad = 0;
  try {
    build(folder);
    languages.build(folder, "survival-kit");
    for (const [part, html] of Object.entries(read(folder))) {
      const words = [...new Set(spanish(html))];
      if (!text(html)) { bad += 1; console.log(`${part}: nothing to read, so its script did not run`); }
      if (words.length) { bad += 1; console.log(`${part}: Spanish in the English guide: ${words.join(", ")}`); }
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(bad ? `english check: ${bad} problems` : "english check: ok");
  return bad ? 1 : 0;
}

process.exitCode = main();
