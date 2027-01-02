// node apps/portfolio/build.js <new folder> [folder with job files]
// Builds the live portfolio from apps/projects.json: index.html, the pictures of each project in pictures/ (small.js), and each
// project in projects/<id>/. Without a folder of job files the job board has the made-up jobs of apps/job-funnel/sample.
// Beside the folder it writes <new folder>.needs.json: what the page asks claude.ai for, for the declaration at a publish.
// apps/site/ builds the same page for a site of its own. There "site" says which projects open on it. The others have a slide that leads to claude.ai.
// It stops when a project has no text, no picture, no story or no source, so a new entry in the list cannot leave a hole in the page.
const fs = require("fs");
const path = require("path");
const publicData = require("../one-page/public-data.js");
const languages = require("../languages/build.js");
const studio = require("./studio/build.js");
const { text: inInter } = require("./studio/text.js");
const drawings = require("./studio/drawings.js");
const stories = require("./stories.js");
const about = require("./about.js");
const start = require("./start.js");
const small = require("./small.js");
const mistakes = require("./mistakes.js");
const progress = require("./progress.js");
const yourData = require("./your-data.js");
const SAVED = require("./saved.js");

const repo = path.join(__dirname, "..", "..");
// The one address of all the projects. A project is this address with # and its id, and a part of it comes after two hyphens.
const HUB = "https://claude.ai/artifact/4sqpUW1q4ae99u3Fv3ytgz";
// The site of apps/site/, and the projects that open on it. Its links to claude.ai carry MARK, as in #site--coreuta, so the page there has a way back.
const HOME = require("../site/site.json"), MARK = "site--";
// A project that opens on the site without its Claude parts is whole only on claude.ai, so a person who came from the site keeps it there.
const WHOLE = Object.keys(HOME.projects).filter((id) => !HOME.claude.includes(id));
const TEXTS = ["id", "name", "url", "folder", "label", "line", "idea", "about", "for", "start", "note", "colour"];
const BOTH = ["name", "label", "line", "idea", "about", "for", "start", "note"];
// The two groups of names, in their order. A name says first what its project shows, and then how it is called.
const GROUPS = [["work", "AI at work", "IA en el trabajo"], ["life", "More, in everyday apps", "Más, en apps cotidianas"]];
// How each project stands. The word that a person reads for "decommissioned" is Archived: the owner changed the word, and the value in the data stayed. An archived one still opens: it comes last, in a group of its own, and without its colour.
const STATUS = { published: ["Published", "Publicado"], prototype: ["Prototype", "Prototipo"], decommissioned: ["Archived", "Archivado"] };
const isPast = (p) => p.status === "decommissioned";
const QUIET = "#5e6c84";
const WIDE = 1440, HIGH = 900;   // the pixels of a picture
const NEEDS = ["db", "user", "sample", "downloads", "dictation", "tts"];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const picture = (id, lang = "en") => `pictures/${id}.${lang}.jpg`;
// How wide a picture is on the screen, so the browser takes the file that fits. It follows .shot and .pic in page.html: --z is how much a phone enlarges it, and a computer enlarges a card in the same way.
const zoom = ({ width }) => +(WIDE / width).toFixed(3);
const SIZES = { slide: (p) => `(min-width:900px) calc(76vw - 130px),(min-width:600px) calc(100vw - 100px),calc(${zoom(p.phone)} * (100vw - 90px))`, card: (p) => `(min-width:900px) calc(${zoom(p.phone)} * (25vw - 70px)),300px` };
const readList = () => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "projects.json"), "utf8"));

// The two languages of the Job Funnel read the same three files, so the page has them once, in projects/jobs-data/.
const JOB_FILES = ["jobs-core.json", "jobs-detail.json", "companies.json"];
const JOB_READERS = [["job-funnel", "index.html", "../jobs-data/"]];

// The part is about 0.6 as high as it is wide, the shape of the window on a phone.
const phoneFits = ({ left, top, width }) => [left, top, width].every(Number.isInteger) && left >= 0 && top >= 0 && width >= 400 && left + width <= WIDE && top + width * 0.6 <= HIGH;

const words = (t) => String(t || "").split(/\s+/).filter(Boolean).length;

function problems(projects) {
  const found = projects.flatMap((p) => [
    ...TEXTS.filter((k) => typeof p[k] !== "string" || !p[k].trim()).map((k) => `${p.name || "a project"} has no "${k}"`),
    ...BOTH.filter((k) => !String(p.es?.[k] || "").trim()).map((k) => `${p.name || "a project"} has no "${k}" in Spanish`),
    ...(/^[a-z][a-z0-9-]*$/.test(p.id) && !["projects", "jobs-data", "start", "about", "mistakes", "your-data", "progress", "site"].includes(p.id) && !p.id.endsWith("-built") && !p.id.includes("--") ? [] : [`${p.name} needs an id of small letters, digits and hyphens`]),
    ...(/^https:\/\/[\w.-]+\/[\w/.-]*$/.test(p.url) ? [] : [`${p.name} needs a plain https address`]),
    ...["en", "es"].filter((l) => words((l === "en" ? p : p.es)?.idea) > 30).map((l) => `${p.name} has an idea of more than 30 words in ${l}, and a slide has room for one or two short sentences`),
    ...(/^#[0-9a-f]{6}$/i.test(p.colour) ? [] : [`${p.name} needs a colour such as #1868db`]),
    ...(p.needs?.sample && !(p.account && p.es?.account) ? [`${p.name} uses Claude, so it needs "account", in both languages: what a person cannot do without a Claude account`] : []),
    ...(GROUPS.some(([g]) => g === p.group) ? [] : [`${p.name} needs a "group": ${GROUPS.map(([g]) => g).join(" or ")}`]),
    ...(Object.hasOwn(STATUS, p.status || "") ? [] : [`${p.name} needs a "status": ${Object.keys(STATUS).join(" or ")}`]),
    ...(["light", "dark", undefined].includes(p.ground) ? [] : [`${p.name} has a "ground" that is not light or dark. It is for a project that never changes, and the bar over it follows`]),
    ...(phoneFits(p.phone || {}) ? [] : [`${p.name} needs "phone": the left, top and width of the part of its picture that a phone shows, inside 1440 by 900`]),
    ...(drawings.D[p.drawing] ? [] : [`${p.name} needs a drawing from studio/drawings.js`]),
    ...(languages.PROJECTS[p.id] ? [] : [`${p.name} is not in apps/languages/build.js, so it has one language`]),
    ...(p.folder && (source(p, "build.js") || source(p, "site")) ? [] : [`${p.name} needs a folder with a build.js or a site/`]),
    ...Object.keys(p.needs || {}).filter((k) => !NEEDS.includes(k)).map((k) => `${p.name} needs "${k}", and inside.js does not know it`),
    ...(p.id in SAVED.LIST ? [] : [`${p.name} is not in apps/portfolio/saved.js: say what it saves, or null for nothing`]),
    ...stories.problems(p),
    ...["en", "es"].map((lang) => picture(p.id, lang)).filter((f) => !fs.existsSync(path.join(__dirname, f))).map((f) => `${p.name} has no picture ${f}; run apps/portfolio/pictures.js`),
  ]);
  const ids = projects.map((p) => p.id), at = projects.map((p) => (isPast(p) ? GROUPS.length : GROUPS.findIndex(([g]) => g === p.group)));
  if (at.some((g, i) => i && g < at[i - 1])) found.push("apps/projects.json has a project outside its group; the names follow the order of the slides, and the archived ones come last");
  return found.concat(small.problems(ids, start.start.cards), about.problems(projects), start.problems(projects), mistakes.problems(), progress.problems(), ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `two projects have the id ${id}`));
}

const source = (p, name) => [path.join(repo, p.folder, name)].find((f) => fs.existsSync(f));

// The page starts with the English text. page.html puts the Spanish one in its place for a person who reads Spanish.
const es = (p, k) => `data-es="${esc(p.es[k])}"`;

const status = (p, tag = "span") => `<${tag} class="status" data-es="${STATUS[p.status][1]}">${STATUS[p.status][0]}</${tag}>`;
const mark = (p) => `--own:${isPast(p) ? QUIET : p.colour};--d:${drawings.url(p.drawing).replace(/'/g, "%27")}`;
const name = (p) => `  <li><button type="button" aria-controls="${p.id}" data-status="${p.status}" style='${mark(p)}'><i class="d" aria-hidden="true"></i><span><span ${es(p, "label")}>${esc(p.label)}</span><small ${es(p, "name")}>${esc(p.name)}</small><span class="vh">, ${status(p)}</span></span></button></li>`;
// The first slide and the last one are no projects: where to start, and who is behind the page.
const alone = (id, drawing, en, spanish) => ` <ul>
  <li><button type="button" aria-controls="${id}" style='--own:${about.COLOUR};--d:${drawings.url(drawing).replace(/'/g, "%27")}'><i class="d" aria-hidden="true"></i><span data-es="${spanish}">${en}</span></button></li>
 </ul>`;
// The archived ones open and close. page.html folds them away where the list is long for the window.
const folding = (group, title, list) => (group === "past" ? ` <details open>\n <summary>${title.trim()}</summary>\n${list}\n </details>` : `${title}\n${list}`);
const names = (projects) => alone("start", "compass", start.start.name.en, start.start.name.es) + "\n" + [...GROUPS.map((g) => [...g, projects.filter((p) => p.group === g[0] && !isPast(p))]), ["past", "Archived", "Archivados", projects.filter(isPast)]].filter(([, , , list]) => list.length).map(([g, en, spanish, list]) => folding(g, ` <h2 id="group-${g}" data-es="${spanish}">${en}</h2>`, ` <ul aria-labelledby="group-${g}">
${list.map(name).join("\n")}
 </ul>`)).join("\n") + "\n" + alone("about", "people", "About me", "Sobre mí");

// The corner and the size of the part of the picture that a phone shows, in per cent of the picture. --k makes the picture higher when the window is high, so no hole shows below it.
const part = ({ left, top, width }) => `--z:${zoom({ width })};--k:${+(HIGH / (HIGH - top)).toFixed(4)};--l:${+(-100 * left / WIDE).toFixed(2)}%;--t:${+(-100 * top / HIGH).toFixed(2)}%`;

// A site of its own cannot give a project what it needs from claude.ai, so there that project opens on claude.ai.
const isAway = (p, site) => Boolean(site) && !site.here.includes(p.id);
const wayTo = (p, site, part) => { const to = p.id + (part ? "--" + part : ""); return isAway(p, site) ? `href="${HUB}#${MARK}${to}" target="_blank" rel="noopener"` : `href="#${to}"`; };
const door = (p, site, en = "Open", spanish = "Abrir", part = "") => `${wayTo(p, site, part)}>${isAway(p, site) ? '<span data-es="Abrir en claude.ai">Open on claude.ai' : `<span data-es="${spanish}">${en}`}`;

function slide(p, site) {
  return `  <div class="slide light${isPast(p) ? " past" : ""}" id="${p.id}" data-status="${p.status}" role="group" aria-roledescription="slide" data-es-role="diapositiva" aria-labelledby="${p.id}-name" style='${mark(p)};${part(p.phone)}' data-colour="${p.colour}" data-url="${esc(p.url)}" data-language="${languages.PROJECTS[p.id]?.own || "en"}"${p.keeps ? ` data-keeps="${esc(JSON.stringify(p.keeps))}"` : ""}${p.ground ? ` data-ground="${p.ground}"` : ""}${isAway(p, site) ? " data-away" : ""}>
   <i class="d" aria-hidden="true"></i>
   <p class="label"><span ${es(p, "label")}>${esc(p.label)}</span> ${status(p)}</p>
   <h2 id="${p.id}-name" ${es(p, "name")}>${esc(p.name)}</h2>
   <p class="say" ${es(p, "line")}>${esc(p.line)}</p>
   <p class="idea" ${es(p, "idea")}>${esc(p.idea)}</p>
   <div class="act"><a ${door(p, site)}</span><span class="${isAway(p, site) ? "vh" : "who"}">&nbsp;<span ${es(p, "name")}>${esc(p.name)}</span></span></a><button type="button" aria-expanded="false" aria-controls="${p.id}-more" aria-label="Details: ${esc(p.name)}" data-es-label="Detalles: ${esc(p.es.name)}" data-es="Detalles">Details</button><a class="how" href="#${p.id}-built" aria-label="How it was built: ${esc(p.name)}" data-es-label="Cómo se hizo: ${esc(p.es.name)}" data-es="Cómo se hizo">How it was built</a>${site && p.needs?.sample ? `<span class="uses" ${es(p, "account")}>${esc(p.account)}</span>` : p.needs?.sample ? '<span class="uses" data-es="Usa Claude">Uses Claude</span>' : ""}</div>
   <a class="shot" ${wayTo(p, site)} tabindex="-1" aria-hidden="true"><img alt="" sizes="${SIZES.slide(p)}" width="${WIDE}" height="${HIGH}"></a>
   <div class="more" id="${p.id}-more" hidden><p ${es(p, "about")}>${esc(p.about)}</p>
    <dl><dt data-es="Para">For</dt><dd ${es(p, "for")}>${esc(p.for)}</dd><dt data-es="Primer paso">First step</dt><dd ${es(p, "start")}>${esc(p.start)}</dd><dt data-es="Dato">Good to know</dt><dd ${es(p, "note")}>${esc(p.note)}</dd>${isPast(p) ? '<dt data-es="Estado">Status</dt><dd data-es="Está archivado: todavía se puede abrir, y no recibe trabajo nuevo.">It is archived: it still opens, and it gets no new work.</dd>' : ""}</dl></div>
  </div>`;
}

// A script that goes into a page: without the comment at its head, which is for the person who reads the code.
const script = (name) => fs.readFileSync(path.join(__dirname, name), "utf8").replace(/^\/\*[\s\S]*?\*\/\n/, "").replace(/^\/\* global .*\*\/\n/m, "").replace(/^if \(typeof module.*\n/m, "").trimEnd();

function page(projects, site) {
  const bad = problems(projects);
  if (bad.length) throw new Error(bad.join("; "));
  const parts = {
    shapes: studio.shapes(),
    names: names(projects),
    slides: [start.slide(projects, { site, colour: about.COLOUR, door: (p, ...words) => door(p, site, ...words), status, mark, part, sizes: SIZES.card }), ...projects.map((p) => slide(p, site)), about.slide()].join("\n"),
    hub: site ? site.address : HUB,
    site: Boolean(site),
    short: JSON.stringify(Object.fromEntries(Object.entries(site?.short || {}).map(([id, name]) => [name, id]))),
    home: JSON.stringify(site ? null : { address: HOME.address, here: WHOLE }),
    claude: JSON.stringify(Object.fromEntries((site?.claude || []).map((id) => [id, `${HUB}#${MARK}${id}`]))),
    saved: script("saved.js"),
    address: script("address.js"),
    bring: site ? "" : script("bring.js"),   // the older pages lead to claude.ai, so only that page takes their work in
    stories: about.view(projects) + "\n" + yourData.view(site) + "\n" + mistakes.view() + "\n" + (site ? "" : progress.view() + "\n") + stories.views(projects, (p) => door(p, site), (p) => status(p, "p"), projects.filter((p) => !isPast(p))),
    total: projects.length,
    widths: JSON.stringify(small.WIDTHS),
  };
  return fs.readFileSync(path.join(__dirname, "page.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, name) => parts[name]);
}

// What the whole page needs: every part that one project needs. A rule for a shared collection gets the project's place, as inside.js does.
function needs(projects) {
  const all = {};
  for (const p of projects) {
    for (const [name, asks] of Object.entries(p.needs || {})) {
      const { rules = [], ...rest } = asks;
      all[name] = { ...all[name], ...rest };
      if (rules.length) all[name].rules = [...(all[name].rules || []), ...rules.map((r) => ({ ...r, path: `${SAVED.storeOf(p.id)}-${r.path}` }))];
    }
  }
  return all;
}

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));

function edit(file, pairs) {
  let text = fs.readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file} has this text ${text.split(from).length - 1} times; the build needs it once: ${from}`);
    text = text.replace(from, () => to);
  }
  fs.writeFileSync(file, text);
}

// One project in its own folder.
function addProject(p, dest) {
  const own = source(p, "build.js");
  if (own) require(own).build(dest, { full: true });   // the kit puts its news and its Library additions in
  else fs.cpSync(source(p, "site"), dest, { recursive: true });
}

// A project that shares its own address shares its place on this page. A link to another project stays as it is: inside.js knows it.
function shareHere(p, dest, place) {
  for (const f of files(dest).filter((x) => /\.(html|js)$/.test(x) && !/[\\/]lib[\\/]/.test(x))) {
    const text = fs.readFileSync(f, "utf8");
    if (text.includes(p.url)) fs.writeFileSync(f, text.replaceAll(p.url, place));
  }
}

// inside.js goes first in each page of a project, in both languages.
function addInside(p, dest) {
  const own = languages.PROJECTS[p.id]?.own, other = own && !p.keeps && (own === "en" ? "es" : "en");   // keeps: the project asks Claude in its own choice
  const look = studio.layer(p.id, p.colour);
  for (const f of files(dest).filter((x) => x.endsWith(".html"))) {
    const text = fs.readFileSync(f, "utf8");
    if (!/<head>/i.test(text)) throw new Error(`${f} has no <head>`);
    const up = "../".repeat(path.relative(dest, f).split(path.sep).length + 1);
    fs.writeFileSync(f, text.replace(/<head>/i, (head) => `${head}<script src="${up}inside.js" data-project="${p.id}"${SAVED.storeOf(p.id) === p.id ? "" : ` data-store="${SAVED.storeOf(p.id)}"`}${other && path.relative(dest, f).startsWith(other + path.sep) ? ` data-other="${other}"` : ""}></script>`).replace(/<\/head>/i, (end) => look + end));
  }
}

// Inter for every text of a project, in each of its files. It comes last, because it reads the look of the studio too.
function setText(p, dest) {
  for (const f of files(dest).filter((x) => /\.(html|css|js)$/.test(x))) {
    const from = fs.readFileSync(f, "utf8"), to = inInter(p.id, path.relative(dest, f), from);
    if (to !== from) fs.writeFileSync(f, to);
  }
}

// The profile of the first reader of the Job Funnel shows scores that are in the job files. The files here have none, or made-up ones,
// so the owner of this page sets up a search like any other person.
function forEveryone(all) {
  const file = path.join(all, "job-funnel", "index.html");
  if (fs.existsSync(file)) edit(file, [["const ORIGINAL=true;", "const ORIGINAL=false;"]]);
}

function shareJobs(all, jobFiles) {
  const readers = JOB_READERS.filter(([id]) => fs.existsSync(path.join(all, id)));
  if (!readers.length) return;
  const data = path.join(all, "jobs-data");
  fs.mkdirSync(data);
  for (const [id, name, way] of readers) {
    const file = path.join(all, id, name);
    for (const f of JOB_FILES) fs.renameSync(path.join(path.dirname(file), f), path.join(data, f));
    edit(file, [['href="jobs-core.json"', `href="${way}jobs-core.json"`], ["const getJSON=u=>fetch(u)", `const getJSON=u=>fetch('${way}'+u)`]]);
  }
  if (!jobFiles) return;
  // Real jobs: only what everyone may see.
  publicData.write(data, publicData.clean(publicData.read(jobFiles)));
}

function build(dest, jobFiles, { oneLanguage = false, site } = {}) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  const projects = readList();
  const html = page(projects, site), open = projects.filter((p) => !site || site.here.includes(p.id));
  fs.mkdirSync(path.join(dest, "pictures"), { recursive: true });
  for (const p of projects) {
    for (const lang of ["en", "es"]) for (const width of small.WIDTHS) fs.copyFileSync(path.join(small.dir, small.file(p.id, lang, width)), path.join(dest, "pictures", small.file(p.id, lang, width)));
  }
  for (const p of open) addProject(p, path.join(dest, "projects", p.id));
  forEveryone(path.join(dest, "projects"));
  shareJobs(path.join(dest, "projects"), jobFiles);
  for (const p of open) {
    const own = path.join(dest, "projects", p.id);
    if (!oneLanguage && languages.PROJECTS[p.id]) languages.build(own, p.id);
    shareHere(p, own, site ? `${site.address}${site.short[p.id]}/` : `${HUB}#${p.id}`);
    addInside(p, own);
    if (!oneLanguage) setText(p, own);   // the check of the languages reads the texts as the source has them
  }
  fs.copyFileSync(path.join(__dirname, "inside.js"), path.join(dest, "inside.js"));
  fs.writeFileSync(path.join(dest, "index.html"), html);
  if (!site) fs.writeFileSync(path.resolve(dest) + ".needs.json", JSON.stringify(needs(projects), null, 1) + "\n");
  return open.length;
}

if (require.main === module) {
  const [dest, jobFiles] = process.argv.slice(2);
  if (!dest) {
    console.error("usage: node apps/portfolio/build.js <new folder> [folder with job files]");
    process.exit(2);
  }
  console.log(`built ${dest} with ${build(dest, jobFiles)} projects`);
}

module.exports = { build, page, readList, needs, script, HUB };
