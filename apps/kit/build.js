// node apps/kit/build.js <new folder>
// Builds the Reinvention Kit as a project of its own: index.html is the kit from apps/kit/src/ with a short menu, eight steps on
// the Overview and a plan for the first 90 days. The job search is in the Job Funnel (apps/job-funnel), and the kit only
// links to it. apps/one-page/ is the older page that holds both. The kit's public page has this one since 23 December 2026.
// It does not change the source: each edit names the text it needs, and the build stops when that text is not there once.
const fs = require("fs");
const path = require("path");
const { page: kitPage } = require("../../tools/assemble.js");

const own = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
// A step on the Overview, a tab in Learn, a button on Today or the footer opens these views, so the menu leaves them out.
const QUIET = ["recall", "change", "side", "careers", "how", "notes"];
const TAB_ORDER = ["overview", "today", "path", "skills", "library", "proof", "field", "first90", "guide", "recall", "report", "news", "change", "side", "careers", "how", "notes"];
const NAV = `const NAV=[
 [$t("Daily"),["overview","today"]],
 [$t("Prepare"),["path","skills","library"]],
 [$t("Make the move"),["proof","field","first90"]]];`;
const ALIAS = 'const NAV_ALIAS={report:"proof",news:"library",cohort:"overview",recall:"today",side:"library",careers:"overview",change:"overview"};';
const RELEASE = '\n {v:"243",d:"2026-12-23",x:"The kit is about learning and planning again. The job search has its own page, the Job Funnel, and a board, stars or a CV saved here can move there with one file."},';

function edit(text, pairs) {
  return pairs.reduce((out, [from, to]) => {
    const parts = out.split(from);
    if (parts.length !== 2) throw new Error(`the kit has this text ${parts.length - 1} times; the build needs it once: ${from.slice(0, 80)}`);
    return parts.join(to);
  }, text);
}

function tabRow(row) {
  const all = [...row.matchAll(/<button class="tab"[\s\S]*?<\/button>/g)].map((m) => m[0]);
  all.push('<button class="tab" role="tab" data-tab="first90" id="tab-first90" aria-selected="false">First 90 days</button>');
  const byId = Object.fromEntries(all.map((b) => [b.match(/data-tab="([^"]+)"/)[1], b]));
  if (Object.keys(byId).sort().join() !== [...TAB_ORDER].sort().join()) throw new Error("TAB_ORDER does not list the kit's tabs: " + Object.keys(byId).join(", "));
  return TAB_ORDER.map((id) => (QUIET.includes(id) ? byId[id].replace(/ aria-selected="false">/, ' aria-selected="false" hidden>') : byId[id])).join("\n      ");
}

// Five sizes of text in place of seventeen, in rem, so the page follows the text size that a person sets in the browser.
const STEPS = [[12.5, 12], [15, 14], [17, 16], [22, 20], [28, 24]];
const step = (px) => (STEPS.find(([max]) => px <= max) || [0, px])[1];
const rem = (px) => `${+(px / 16).toFixed(4)}rem`;
function typeScale(css) {
  return css.replace(/\{[^{}]*\}/g, (rule) => {
    const was = +(rule.match(/font-size:([\d.]+)px/) || [])[1], now = step(was);
    return rule
      .replace(/line-height:([\d.]+)px/g, (_, lh) => `line-height:${rem(now > was ? Math.max(+lh, Math.ceil((now * 1.3) / 4) * 4) : +lh)}`)
      .replace(/font-size:([\d.]+)px/g, (_, px) => `font-size:${rem(step(+px))}`)
      .replace(/(font:[^;}]*?)([\d.]+)px(?:\/([\d.]+)px)?/g, (_, head, px, lh) => `${head}${rem(step(+px))}${lh ? "/" + rem(+lh) : ""}`);
  });
}

function kit() {
  const { out, problems } = kitPage();
  if (problems.length) throw new Error(problems.join("; "));
  const row = out.match(/<div class="tabs" role="tablist" aria-label="Sections">\n\s*([\s\S]*?)\n\s*<\/div>/)[1];
  const page = edit(out, [
    [out.match(/const NAV=\[[\s\S]*?\]\];/)[0], NAV],
    [out.match(/const NAV_ALIAS=\{.*?\};/)[0], ALIAS],
    ["const RELEASES = [", "const RELEASES = [" + RELEASE],
    ["const NAV_ICON={\n", `const NAV_ICON={\n "first90":'<path d="M4 14V2.2h7.6L9.8 4.9l1.8 2.7H4"/>',\n`],
    ["careers:renderCareers,", 'careers:renderCareers,"first90":renderFirst90,'],
    [row, tabRow(row)],
    ['<section id="sec-careers"', '<section id="sec-first90" aria-labelledby="tab-first90" hidden></section>\n      <section id="sec-careers"'],
    // A new person finds the plans first, and the eight steps after them.
    [`'<div class="pick-grid ov-grid">'+(src?src.innerHTML:"")+'</div>';`, `leaveHTML()+(fresh()?"":journeyHTML())+plansTitle()+'<div class="pick-grid ov-grid">'+(src?src.innerHTML:"")+'</div>'+(fresh()?journeyHTML():"");`],
    [`'</p><h2>'+$t("Overview")+'</h2>`, `'</p><h2>'+(fresh()?$t("Choose your plan"):$t("Overview"))+'</h2>`],
    // Each plan says what its first twelve weeks aim for, in place of the names of its parts.
    [`const d=c.querySelector(".pick-desc");if(d)d.insertAdjacentHTML("afterend",'<span class="ov-parts">'+esc(pk.parts.map(x=>OV_PART_SHORT[x.name]||x.name).join(" · "))+'</span>`, `const d=c.querySelector(".pick-fit");if(d)d.insertAdjacentHTML("afterend",'<span class="ov-get"><b>'+$t("Aim of the first 12 weeks")+'</b> '+esc($t(FIRST12[g]))+'</span>`],
    // The first plan opens on Today, where the two quick steps are. The top of the page then has its weeks.
    [`tb=di>=0&&OV_SESSION[di]===g?"today":"path";`, `tb=fresh()||di>=0&&OV_SESSION[di]===g?"today":"path";`],
    ["  setTab(tb);focusTitle();\n});", "  renderTop();setTab(tb);focusTitle();\n});"],
    // A person whose last view was a job view starts on the Overview, because the note about the move is there.
    ['setTab(RENDER[savedTab]?savedTab:"today",true);', 'setTab(RENDER[savedTab]?savedTab:/^jf-/.test(savedTab||"")?"overview":"today",true);'],
    ...require("./texts.js"),
    // The same sentence as on the slide of the portfolio, so a person who comes from there is in the right place.
    [`$t("Choose the step you are on. Then open one plan. It takes about one hour a week.")`, `(fresh()?$t("36 weeks for agile coaches to learn to work with AI, one hour a week, with proof of each skill."):$t("Choose the step you are on. Then open one plan. It takes about one hour a week."))`],
    ["/* ================= boot ================= */", own("page.js") + "\n/* ================= boot ================= */"],
    ['</style>\n<script id="theme-early">', `</style>\n<style>${own("page.css")}</style>\n<script id="theme-early">`],
  ]);
  return page.replace(/(<style>)([\s\S]*?)(<\/style>)/g, (_, a, css, z) => a + typeScale(css) + z);
}

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), kit());
}

if (require.main === module) {
  const [dest] = process.argv.slice(2);
  if (!dest) {
    console.error("usage: node apps/kit/build.js <new folder>");
    process.exit(2);
  }
  build(dest);
  console.log(`built ${dest}`);
}

module.exports = { build };
