// node apps/kit/build.js <new folder>
// Builds the AI Coach Kit as a project of its own: index.html is the kit from apps/kit/src/ with a short menu, the one
// thing of this week on the Overview, and a plan for the first 90 days. The job search is in the Job Funnel (apps/job-funnel), and the kit only
// links to it. apps/one-page/ is the older page that holds both. The kit's public page has this one since 23 December 2026.
// It does not change the source: each edit names the text it needs, and the build stops when that text is not there once.
const fs = require("fs");
const path = require("path");
const { page: kitPage } = require("../../tools/assemble.js");
const content = require("./content.js");

const own = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
// A link on the Overview, a tab in Learn, a button on Today or the footer opens these views, so the menu leaves them out.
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

function kit(full) {
  const { out, problems } = kitPage();
  if (problems.length) throw new Error(problems.join("; "));
  const row = out.match(/<div class="tabs" role="tablist" aria-label="Sections">\n\s*([\s\S]*?)\n\s*<\/div>/)[1];
  const page = edit(out, [
    [out.match(/const NAV=\[[\s\S]*?\]\];/)[0], NAV],
    [out.match(/const NAV_ALIAS=\{.*?\};/)[0], ALIAS],
    ["const RELEASES = [", "const RELEASES = [" + RELEASE],
    ["const NAV_ICON={\n", `const NAV_ICON={\n "first90":'<path d="M4 14V2.2h7.6L9.8 4.9l1.8 2.7H4"/>',\n`],
    ["careers:renderCareers,", 'careers:()=>AWAY?rolesAway():renderCareers(),"first90":renderFirst90,'],
    [row, tabRow(row)],
    ['<section id="sec-careers"', '<section id="sec-first90" aria-labelledby="tab-first90" hidden></section>\n      <section id="sec-careers"'],
    [`'<div class="pick-grid ov-grid">'`, `leaveHTML()+aheadHTML()+carryHTML()+'<div class="pick-grid ov-grid">'`],
    // A person whose last view was a job view starts on the Overview, because the note about the move is there.
    ['setTab(RENDER[savedTab]?savedTab:"today",true);', 'setTab(RENDER[savedTab]?savedTab:/^jf-/.test(savedTab||"")?"overview":"today",true);'],
    ...require("./texts.js"),
    // On the site of the portfolio, Claude does not answer: each part that needs it leads to claude.ai (AWAY in page.js). And a backup holds all the plans, when the portfolio can make it.
    ['if(ok)inp.placeholder=$t("Ask ")+persona().n+"…";', 'if(ok)inp.placeholder=$t("Ask ")+persona().n+"…";askAway();'],
    ['()=>{status($t("Could not copy here."));});}', '()=>{status($t("Could not copy here."));if(AWAY&&a&&a.tagName==="BUTTON"){askedAway(a);a.textContent=$t("Could not copy here");}});}'],
    ['guideOff($t("The advisory board answers when this page is open inside Claude. Everything else works without it."))', 'guideOff(AWAY?"":$t("The advisory board answers when this page is open inside Claude. Everything else works without it."))'],
    ['a.textContent=$t("Prompt copied");', 'askedAway(a);'],
    ['function offlineHTML(){if(!dbOff)return"";', 'function offlineHTML(){if(!dbOff)return"";if(AWAY&&!keepBad)return keptHTML();'],
    [`<button class="link-btn" type="button" data-sources="open">'+$t("Event sources")+'</button>`, `'+(AWAY?"":'<button class="link-btn" type="button" data-sources="open">'+$t("Event sources")+'</button>')+'`],
    ['catch(e){dlApi=null;}\n  return dlApi;}', 'catch(e){dlApi=null;}\n  if(!dlApi&&AWAY)dlApi={save:saveHere};return dlApi;}'],
    ['name=K[0](),text=K[1](),dl=await dlGet();', 'name=K[0]();let text;if(window.PORTFOLIO_COPY&&kind==="backup"){fileMsg={kind:kind,text:"",note:$t("Making the file. It can take some seconds.")};renderSettings();}try{text=await K[1]();}catch(e){text=null;fileMsg={kind:kind,text:"",note:$t("Your account did not answer, so no file was saved. Try again.")};return"text";}if(!text){fileMsg={kind:kind,text:"",note:$t("There is no plan to save yet. Tick or write something first.")};return"text";}const dl=await dlGet();'],
    ['()=>"ai-coach-kit-backup-"+GOAL+"-"+isoToday()+".json",()=>backupText()', '()=>"ai-coach-kit-backup-"+(window.PORTFOLIO_COPY?"":GOAL+"-")+isoToday()+".json",()=>window.PORTFOLIO_COPY?window.PORTFOLIO_COPY(unkept()):backupText()'],
    ['$t("Saved. Keep it somewhere safe. The kit cannot load this file. You can open it and copy your words from it.")', '(window.PORTFOLIO_COPY?$t("Saved. It has all your plans and notes, so keep it private. To load it, press Bring a plan at the end of the page, here or at the other address of the kit."):$t("Saved. Keep it somewhere safe. The kit cannot load this file. You can open it and copy your words from it."))'],
    // The Overview opens on the one thing of this week (page.js), not on a choice. The line about the plan of this weekday goes too: Today has it.
    ["'<div class=\"sec-h\"><p class=\"eyebrow\">'+$t(\"AI Coach Kit\")+'</p><h2>'+$t(\"Overview\")+'</h2><p>'+$t(\"Pick the change you want to work on. Each weekday is one card's one-hour session, so the week covers all five. You can come back here at any time.\")+'</p></div>'\n   +'<p class=\"small muted\">'+(di<0?$t(\"No session on weekends.\"):$f($t(\"Today is {d}: {c}.\"),{d:$t(OV_DAYS[di]),c:$t(OV_CARD[OV_SESSION[di]])}))+'</p>'",
      "nextHTML()"],
    ['$t("Choose your own plan")', '$t("See all five plans")'],
    ["/* ================= boot ================= */", own("page.js") + "\n/* ================= boot ================= */"],
    ['</style>\n<script id="theme-early">', `</style>\n<style>${own("page.css")}</style>\n${full ? `<script>\n${content.script()}</script>\n` : ""}<script id="theme-early">`],
    // A date that is no date shows nothing. It came from a damaged store, and it stopped the whole view.
    ['MF=new Intl.DateTimeFormat(KIT_LOCALE,{month:"short",day:"numeric"});', 'MF=(f=>({format:d=>isNaN(d)?"":f.format(d)}))(new Intl.DateTimeFormat(KIT_LOCALE,{month:"short",day:"numeric"}));'],
    // The notes about an item show whole. content.js holds their length.
    ['cat:NEWSCAT[x.category]?x.category:"trend",why:String(x.why||"").slice(0,300)', 'cat:NEWSCAT[x.category]?x.category:"trend",why:String(x.why||"").slice(0,700)'],
    ['why:String(x.why||"").slice(0,300),a:String(x.a||"").slice(0,300)', 'why:String(x.why||"").slice(0,700),a:String(x.a||"").slice(0,700)'],
    // The news, the Library additions and the check dates come with the page. A database can add to them (page.js).
    ['listen(resCol,qs=>{const seen={};custom=qs.docs.map(toCustom).filter(r=>{if(!r||seen[r.id])return false;seen[r.id]=1;return true;});', 'listen(resCol,qs=>{setLibrary(qs.docs);'],
    ['newsItems=qs.docs.map(toNewsItem).filter(Boolean).sort((a,b)=>(b.date||"").localeCompare(a.date||""));', 'setNews(qs.docs);'],
    ['const m={};qs.docs.forEach(d=>{const x=po(d.data()),id=String(d.id);if(!/^[A-Z]{2,4}-\\d{2,3}$/.test(id)||!/^\\d{4}-\\d\\d-\\d\\d$/.test(x.ck||""))return;m[id]={ck:x.ck,ok:x.ok!==false,note:str(x.note,200)};});\n    const sig=', 'const m=checksWith(qs.docs);\n    const sig='],
  ]);
  return page.replace(/(<style>)([\s\S]*?)(<\/style>)/g, (_, a, css, z) => a + typeScale(css) + z);
}

// "full" puts the news, the Library additions and the check dates of content/ in the page, as in both public pages. The suites in tests/
// count the Library and the news of the source, so without it the page is the kit alone.
function build(dest, { full = false } = {}) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), kit(full));
}

if (require.main === module) {
  const [dest] = process.argv.slice(2);
  if (!dest) {
    console.error("usage: node apps/kit/build.js <new folder>");
    process.exit(2);
  }
  build(dest, { full: true });
  console.log(`built ${dest}`);
}

module.exports = { build };
