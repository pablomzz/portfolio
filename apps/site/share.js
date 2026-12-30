// node apps/site/share.js
// Makes the picture that a shared link of the front page shows: share.en.jpg and share.es.jpg, 1200 by 627.
// It says the title of the first slide and shows its first three projects ("cards" of apps/portfolio/start.json), from the pictures of the portfolio.
// share.json keeps what it was made from, and the build of the site stops when that changed. It needs the network for the fonts.
// CHROMIUM=<path> uses that browser in place of the one that Playwright finds.
const fs = require("fs");
const path = require("path");
const start = require("../portfolio/start.json");
const { about } = require("../portfolio/about.js");
const { url: drawing } = require("../portfolio/studio/drawings.js");
const { readList } = require("../portfolio/build.js");

const SIZE = { width: 1200, height: 627 };
const LINE = { en: "Projects to open and try, each one made for a need.", es: "Proyectos para abrir y probar, cada uno hecho para una necesidad." };
// The picture has room for the first three cards. Their order does not count: the picture shows the same projects.
const SHOWN = start.cards.slice(0, 3);
const madeFrom = () => ({ title: start.title, line: LINE, cards: [...SHOWN].sort() });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const photo = (id, lang) => "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "..", "portfolio", "pictures", `${id}.${lang}.jpg`)).toString("base64");

function page(lang) {
  const list = readList(), open = list.filter((p) => p.status !== "decommissioned");
  // Each picture shows the part that a phone shows, because it has the title of the project in it.
  const cards = SHOWN.map((id, i) => {
    const p = list.find((x) => x.id === id), { left, top, width } = p.phone, wide = 410, k = wide / width;
    return `<i class="card" style="--n:${i};--own:${p.colour};background-image:url(${photo(id, lang)});background-size:${1440 * k}px;background-position:${-left * k}px ${-top * k}px"></i>`;
  });
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400&family=Inter:wght@400;500;600&display=block">
<style>
*{box-sizing:border-box;margin:0}
body{position:relative;width:1200px;height:627px;overflow:hidden;color:#172b4d;font:400 26px/1.4 Inter,sans-serif;background:radial-gradient(60% 80% at 72% 10%,#fdf8e6,transparent 70%),linear-gradient(#e9f1fc,#c3d8f8)}
.hill{position:absolute;inset:auto -5% -190px;height:330px;border-radius:50%/60% 50% 0 0;background:#8db4f0;opacity:.75;filter:blur(3px);transform:rotate(-2deg)}
main{position:absolute;left:60px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}
main>p{text-wrap:balance}
.name{font:600 21px/1.3 Inter,sans-serif}.label{font-size:21px;line-height:1.3;color:#44546f}
h1{margin:26px 0 20px;font:300 ${lang === "es" ? 72 : 84}px/1.02 Fraunces,serif;letter-spacing:-.03em;text-wrap:balance}
.marks{display:flex;gap:9px;margin-top:34px;-webkit-mask:linear-gradient(90deg,#000 55%,transparent)}
.marks b{width:42px;height:42px;border-radius:50%;background:#fff;display:grid;place-items:center}
.marks b::after{content:"";width:24px;height:24px;background:var(--own);-webkit-mask:var(--d) center/contain no-repeat}
.card{position:absolute;right:calc(48px + (2 - var(--n))*52px);top:calc(42px + var(--n)*150px);width:410px;height:240px;border-radius:16px;border:3px solid #fff;border-bottom:6px solid var(--own);box-shadow:0 14px 34px #172b4d38;background-repeat:no-repeat}
</style></head><body><div class="hill"></div>
<main><p class="name">${esc(about.name)}</p><p class="label">${esc(about.label[lang])}</p><h1>${esc(start.title[lang])}</h1><p>${esc(LINE[lang])}</p>
<div class="marks">${open.map((p) => `<b style='--own:${p.colour};--d:${drawing(p.drawing).replace(/'/g, "%27")}'></b>`).join("")}</div></main>
${cards.join("")}</body></html>`;
}

async function main() {
  const { chromium } = require("playwright");
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  try {
    for (const lang of ["en", "es"]) {
      const tab = await browser.newPage({ viewport: SIZE });
      await tab.setContent(page(lang), { waitUntil: "networkidle" });
      await tab.evaluate(() => document.fonts.ready);
      if (!(await tab.evaluate(() => ["Fraunces", "Inter"].every((f) => [...document.fonts].some((x) => x.family.includes(f) && x.status === "loaded"))))) throw new Error("a font did not load, so the picture would have another one");
      await tab.screenshot({ path: path.join(__dirname, `share.${lang}.jpg`), type: "jpeg", quality: 88 });
      await tab.close();
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(__dirname, "share.json"), JSON.stringify(madeFrom(), null, 1) + "\n");
  console.log("made share.en.jpg and share.es.jpg");
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { madeFrom };
