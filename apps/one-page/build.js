// node apps/one-page/build.js <new folder> [folder with job files]
// Builds one page from the kit and the Job Funnel: index.html is the kit with a menu that follows eight steps, and
// jobs/ holds the job pages in the kit's look. Without a folder of job files it uses the made-up jobs in apps/job-funnel/sample.
// It changes neither source: each edit below names the text it needs, and the build stops when that text is not there once.
const fs = require("fs");
const path = require("path");
const { page: kitPage } = require("../../tools/assemble.js");
const { build: buildFunnel } = require("../job-funnel/build.js");
const publicData = require("./public-data.js");

const own = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const JOB_PAGES = ["index.html", "compass.html", "cv.html", "coach.html", "grow.html"];
const TABS = [["jf-compass", "Compass"], ["jf-grow", "Grow"], ["jf-board", "Jobs"], ["jf-cv", "CV"], ["jf-coach", "Interviews"], ["first90", "First 90 days"]];
// These views have no place in the menu. A step on the Overview, a tab in Learn, a button on Today or the footer opens them.
const QUIET = ["recall", "first90", "change", "side", "careers", "how", "notes"];
const ICONS = {
  "jf-compass": '<circle cx="6" cy="6.2" r="3.9"/><circle cx="10" cy="6.2" r="3.9"/><circle cx="8" cy="9.8" r="3.9"/>',
  "jf-grow": '<path d="M2.5 12.5l4-4 2.5 2.5 4.5-5.5"/><path d="M10 5h3.5v3.5"/>',
  "jf-board": '<rect x="2.4" y="2.6" width="3" height="10.8" rx="1"/><rect x="6.5" y="2.6" width="3" height="7.4" rx="1"/><rect x="10.6" y="2.6" width="3" height="4.6" rx="1"/>',
  "jf-cv": '<path d="M3.5 1.9h9v12.2h-9z"/><circle cx="8" cy="5.6" r="1.5"/><path d="M5.6 9.6h4.8M5.6 11.8h4.8"/>',
  "jf-coach": '<path d="M2.4 3h11.2v7.4H7.6L4.6 13v-2.6H2.4z"/><path d="M5.2 6.7h5.6"/>',
  first90: '<path d="M4 14V2.2h7.6L9.8 4.9l1.8 2.7H4"/>',
};
// The phone's row of tabs follows the menu, so the job views are not at its end.
const TAB_ORDER = ["overview", "today", "path", "skills", "library", "jf-board", "jf-cv", "jf-coach", "jf-compass", "jf-grow", "proof", "field", "guide", "recall", "report", "news", "first90", "change", "side", "careers", "how", "notes"];
const NAV = `const NAV=[
 [$t("Daily"),["overview","today"]],
 [$t("Prepare"),["path","skills","library"]],
 [$t("Make the move"),["jf-board","jf-cv","jf-coach"]],
 [$t("More"),["jf-compass","jf-grow","proof","field"],1]];`;

function edit(text, pairs, name) {
  return pairs.reduce((out, [from, to]) => {
    const parts = out.split(from);
    if (parts.length !== 2) throw new Error(`${name} has this text ${parts.length - 1} times; the build needs it once: ${from.slice(0, 80)}`);
    return parts.join(to);
  }, text);
}

// The kit's own shorter texts are in apps/kit/texts.js. These are for the page that also has the job views.
const TEXTS = [
  ...require("../kit/texts.js"),
  ["$t(\"Pick the change you want to work on. Each weekday is one card's one-hour session, so the week covers all five. You can come back here at any time.\")",
    "$t(\"Choose the step you are on. Then open one plan. It takes about one hour a week.\")"],
  // One plan is enough for most readers, so the timetable of five shows only to a person who has started more than one.
  ["(di<0?$t(\"No session on weekends.\"):$f($t(\"Today is {d}: {c}.\")",
    "(manyPlans()?di<0?$t(\"No session on weekends.\"):$f($t(\"Today is {d}: {c}.\")"],
  ["c:$t(OV_CARD[OV_SESSION[di]])}))+'</p>'",
    "c:$t(OV_CARD[OV_SESSION[di]])}):\"\")+'</p>'"],
  ["const NAV_ALIAS={report:\"proof\",news:\"library\",cohort:\"change\"};",
    "const NAV_ALIAS={report:\"proof\",news:\"library\",cohort:\"overview\",recall:\"today\",side:\"library\",careers:\"jf-board\",change:\"overview\",first90:\"overview\"};"],
  ["if(wl)h+=welcomeHTML();",
    "if(wl){h+=welcomeHTML();h+=moveLine();}"],
  ["It cannot be undone. Dark mode stays as it is.",
    "It cannot be undone. Dark mode stays as it is. Your job data also stays: the board, stars, notes, CV, stories, Compass and Grow."],
  ["if(t.id===\"skip-link\"){",
    "if(t.id===\"skip-link\"){if(JOB_VIEWS[tab]){if(jobFrame)jobFrame.focus();return;}"],
];

function tabRow(row) {
  const own = TABS.map(([id, name]) => `<button class="tab" role="tab" data-tab="${id}" id="tab-${id}" aria-selected="false">${name}</button>`);
  const all = [...row.matchAll(/<button class="tab"[\s\S]*?<\/button>/g)].map((m) => m[0]).concat(own);
  const byId = Object.fromEntries(all.map((b) => [b.match(/data-tab="([^"]+)"/)[1], b]));
  if (Object.keys(byId).sort().join() !== [...TAB_ORDER].sort().join()) throw new Error("TAB_ORDER does not list the kit's tabs: " + Object.keys(byId).join(", "));
  return TAB_ORDER.map((id) => (QUIET.includes(id) ? byId[id].replace(/ aria-selected="false">/, ' aria-selected="false" hidden>') : byId[id])).join("\n      ");
}

function kit() {
  const { out, problems } = kitPage();
  if (problems.length) throw new Error(problems.join("; "));
  const nav = out.match(/const NAV=\[[\s\S]*?\]\];/)[0];
  const selector = out.match(/<nav class="projects[\s\S]*?<\/nav>\n/)[0];
  const row = out.match(/<div class="tabs" role="tablist" aria-label="Sections">\n\s*([\s\S]*?)\n\s*<\/div>/)[1];
  const sections = TABS.map(([id]) => `<section id="sec-${id}" aria-labelledby="tab-${id}" hidden></section>\n      `).join("");
  const more = '<p class="cr-more">${g?$f($t("More postings for {c} are in"),{c:SIDE_CARD_NAME(g)}):$t("More postings like these are in")} <button class="link-btn" type="button" data-one-roles="${g?CARD_SLUG[g]:""}">${$t("Jobs")}</button>. ${$t("They are checked for people who can work from Argentina.")}</p>';
  return edit(out, [
    [nav, NAV],
    [selector, ""],
    ["const NAV_ICON={\n", `const NAV_ICON={\n${Object.entries(ICONS).map(([id, svg]) => ` "${id}":'${svg}',\n`).join("")}`],
    ["careers:renderCareers,", `careers:renderCareers,${TABS.map(([id]) => `"${id}":${id === "first90" ? "renderFirst90" : "renderJobs"}`).join(",")},`],
    ["  if(RENDER[t])RENDER[t]();\n", "  if(RENDER[t])RENDER[t]();showJobs(t);\n"],
    [row, tabRow(row)],
    ['<section id="sec-careers"', `${sections}<div id="jobs-host" hidden><p class="small muted" role="status">Opening the job board…</p></div>\n      <section id="sec-careers"`],
    [`'<div class="pick-grid ov-grid">'`, `journeyHTML()+'<div class="pick-grid ov-grid">'`],
    [out.match(/<p class="cr-more">[\s\S]*?<\/p>/)[0], more],
    ...TEXTS,
    ["/* ================= boot ================= */", own("page.js") + "\n/* ================= boot ================= */"],
    ['</style>\n<script id="theme-early">', `</style>\n<style>${own("page.css")}</style>\n<script id="theme-early">`],
  ], "the kit");
}

const HEAD = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" media="print" onload="this.media=\'all\'">\n<link rel="stylesheet" href="jobs-look.css">\n<script src="jobs-look.js"></script>\n</head>';
const SHELL = `window.JFSHELL={view:v=>setView(v),roles(slug){setView('board');if(!Object.hasOwn(KIT_ROUTES,slug))return;Object.assign(filt,{q:'',star:false,rec:false,src:'',where:'',min:0,age:0,paid:false,coT:'',noLay:false,cats:new Set(KIT_ROUTES[slug])});if(JOBS.length)applyF();else syncFilters();toast('Roles for the plan '+slug.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '))},quiet(){try{$('#coachframe').contentWindow.JFCOACH.quiet()}catch(e){}}};\n`;

// With real job files the page is safe for anyone by default: public-data.js takes out what was made for one person.
// The option "personal" keeps it, for a page that only the owner of the CV can open.
function build(dest, jobFiles, { personal = false } = {}) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  const jobs = path.join(dest, "jobs");
  fs.mkdirSync(dest, { recursive: true });
  buildFunnel(jobs);
  const forAll = Boolean(jobFiles) && !personal;
  if (jobFiles) publicData.write(jobs, forAll ? publicData.clean(publicData.read(jobFiles)) : publicData.read(jobFiles));
  for (const f of JOB_PAGES) {
    const file = path.join(jobs, f);
    const page = fs.readFileSync(file, "utf8"), [start, body] = /<\/head>\s*(<body[^>]*>)/.exec(page);
    let text = edit(page, [[start, HEAD + "\n" + body]], f);
    if (f === "index.html") {
      const hash = "if(/^#(cv|coach|compass|grow)$/.test(location.hash))";
      text = edit(text, [[hash, SHELL + hash], ["if(v!==VIEW){VIEW=v;", "try{if(parent.KIT_ONE)parent.KIT_ONE.view(v)}catch(e){}if(v!==VIEW){VIEW=v;"],
        // beside the kit's menu the frame is narrower than the window, so the one-screen board starts at a smaller width
        ["@media(min-width:1200px) and (min-height:640px){", "@media(min-width:920px) and (min-height:560px){"], ["@media(max-width:1199px),(max-height:639px){", "@media(max-width:919px),(max-height:559px){"]], f);
    }
    if (f === "index.html" && forAll) text = edit(text, [["const ORIGINAL=true;", "const ORIGINAL=false;"]], f);
    if (f === "grow.html") text = edit(text, [["<b>Want a longer plan?</b> The AI Coach Kit has a 36-week plan, about one hour a week, for each of these roles:", "<b>Plans of 36 weeks:</b>"]], f).replaceAll(" (opens in a new tab)", "");
    fs.writeFileSync(file, text);
  }
  for (const f of ["jobs-look.css", "jobs-look.js"]) fs.copyFileSync(path.join(__dirname, f), path.join(jobs, f));
  fs.writeFileSync(path.join(dest, "index.html"), kit());
}

if (require.main === module) {
  const [dest, jobFiles] = process.argv.slice(2).filter((a) => a !== "--personal");
  if (!dest) {
    console.error("usage: node apps/one-page/build.js <new folder> [folder with job files] [--personal]");
    process.exit(2);
  }
  const personal = process.argv.includes("--personal");
  build(dest, jobFiles, { personal });
  console.log(`built ${dest}${personal ? ", with one person's own scores: keep it private" : ""}`);
}

module.exports = { build };
