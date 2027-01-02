// node apps/site/build.js <new folder> [--stand-in]
// Builds the portfolio for GitHub Pages: the same front page as on claude.ai, with all the projects, from the same apps/projects.json.
// The projects in site.json open on it. A project that needs claude.ai cannot work here: its slide leads there, and nothing of it is copied,
// so no private part ever comes to the site. The Job Funnel opens here with the made-up jobs of its sample/, and public-jobs.js stops the build when a finished file holds anything else. "claude" in site.json names the ones that work here in part: they open here,
// and each button that needs Claude leads to the same project on claude.ai. Such a page uses PORTFOLIO_CLAUDE, the link that inside.js gives it.
// Each project also has a short address of its own, such as vaiven/, for a shared link: LinkedIn and others read its title, its line and its picture
// there, and a person goes on to the project in the page. es/ and en/ do the same for the front page, in one language.
// The build adds what a site of its own needs: texts for shared links, the ratings box, and a rule for the browser (Content-Security-Policy)
// that lets a page talk to the reviews database and to nothing else.
// The survival guide also opens here without a connection, after one visit: offline-worker.js. "offline": false in site.json takes that away.
// With no database in site.json there is no ratings box. --stand-in puts one in that saves only in the browser: for a preview, never for the site.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const portfolio = require("../portfolio/build.js");
const languages = require("../languages/build.js");
const { about } = require("../portfolio/about.js");
const { storeOf } = require("../portfolio/saved.js");
const TOOLS = require("../reviews/tools.json");
const start = require("../portfolio/start.json");
const share = require("./share.js");
const publicJobs = require("./public-jobs.js");

const reviews = path.join(__dirname, "..", "reviews");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Some projects say that nothing leaves the browser. With a ratings box that is not the whole truth, so the sentence gets longer, in both
// languages: [what it says, what it says here, in how many pages at least]. A text that changed stops the build.
const SAYS = {
  "mas-cerca": {
    es: [["y un mensaje sale solo si lo mandás.", "y un mensaje o una reseña salen solo si los mandás.", 1]],
    en: [["and a message goes out only if you send it.", "and a message or a review go out only if you send them.", 1]],
  },
  "lo-justo": {
    es: [["Los datos quedan guardados solo en este dispositivo.", "La cuenta queda guardada solo en este dispositivo, y una reseña sale solo si la mandás.", 1]],
    en: [["The data stays only on this device.", "The bill stays only on this device, and a review goes out only if you send it.", 1]],
  },
  "survival-kit": {
    es: [["no recolecta datos (todo se guarda en tu dispositivo)", "lo que escribís queda en tu dispositivo (las estrellas salen solo si las mandás)", 1]],
    en: [["it collects no data (everything is saved on your device)", "what you write stays on your device (stars go out only if you send them)", 1]],
  },
  "augenloop-toolkit": {
    es: [[/(?:ningún dato|nada(?: de lo que escrib[ií]s)?) sale de tu navegador/gi, "lo que escribís queda en tu navegador, salvo que mandes una reseña", 15], ["No se envía nada a ningún servidor", "Tus respuestas no se envían a ningún servidor", 1]],
    en: [[/(?:no data|nothing(?: you type)?) leaves your browser/gi, "what you type stays in your browser, unless you send a review", 15], ["Nothing is sent to a server", "Your answers are not sent to a server", 1], ["nothing is sent anywhere", "this code is not sent anywhere", 1]],
  },
};
// After that, no page with a ratings box may still say it.
const TOO_MUCH = /(?:no data|nothing(?: you type)?) (?:leaves|(?:is )?sent)|collects no data|(?:ningún dato|nada(?: de lo que escrib[ií]s)?) sale de|no se (?:envía|manda|sube) nada|nada se (?:envía|manda)|sin (?:enviar|mandar) nada|no (?:recolecta|junta) datos/i;
// Only stars: a wrong tip in an emergency can hurt someone.
const ONLY = { "survival-kit": "stars" };
// The pages of a project that have a box, besides its first one.
const ALSO = { "augenloop-toolkit": /^tools\/(?!method\.)[\w-]+\.html$/ };

// The project that a browser keeps for a time without a connection.
const GUIDE = "survival-kit";
// The projects with the same map of the streets, which is 1 MB of each page.
const MAPS = ["noche-de-los-museos", "cordoba-cultural"];
// A project that brings its own font files. Its pages may load them, and nothing else of the site changes.
// A project with stories gives each one a short address of its own, so a shared link shows the title of the story.
const STORIES = { "ai-signals": () => require("../ai-signals/build.js").shares() };

// What the picture of a shared link was made from, beside what the first slide says.
function shareIsNew() {
  const file = path.join(__dirname, "share.json");
  return fs.existsSync(file) && JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8"))) === JSON.stringify(share.madeFrom());
}

function problems(config) {
  const { url, key } = config.reviews, list = portfolio.readList(), known = list.map((p) => p.id);
  return [
    ...(/^https:\/\/[\w.-]+\/([\w-]+\/)*$/.test(config.address) ? [] : ["address needs https and a / at its end"]),
    ...Object.entries(config.projects).flatMap(([id, to]) => [
      ...(known.includes(id) ? [] : [`${id} is not in apps/projects.json`]),
      ...(/^[a-z][a-z0-9-]*$/.test(to) && !["reviews", "projects", "pictures", "es", "en"].includes(to) ? [] : [`${id} needs a folder name of small letters`]),
      ...(known.includes(id) && !config.claude?.includes(id) && ["db", "sample", "user"].some((n) => list.find((p) => p.id === id).needs?.[n]) ? [`${id} needs claude.ai, so it cannot work on another site`] : []),
    ]),
    ...(config.claude || []).filter((id) => !config.projects[id] || !list.find((p) => p.id === id)?.needs?.sample).map((id) => `${id} is in "claude", and that is for a project of this site that uses Claude`),
    // A new project that could work here is not forgotten.
    ...list.filter((p) => !config.projects[p.id] && !["db", "sample", "user"].some((n) => p.needs?.[n])).map((p) => `${p.name} does not need claude.ai, so site.json can give it a place`),
    ...(shareIsNew() ? [] : ["the picture of a shared link shows an older first slide; run node apps/site/share.js"]),
    ...(typeof config.offline === "boolean" ? [] : ["offline needs true or false: with false the worker of the guide takes itself away (ops/runbooks.md)"]),
    ...(Boolean(url) === Boolean(key) ? [] : ["reviews needs both a url and a key, or none"]),
    ...(!url || /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ? [] : ["reviews.url is not the address of a Supabase project"]),
    ...(!key || /^sb_publishable_[\w-]+$/.test(key) ? [] : ["reviews.key is not a publishable key. A secret key never goes in a page or in this repository"]),
  ];
}

// The Job Funnel reads its job list, its fonts and its libraries from files of this site, so its pages may ask for those.
const OWN_FILES = ["job-funnel"];
const policy = (connect, more = "", own = false) => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src ${own ? "'self' " : ""}https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; frame-src 'self'; connect-src ${[own && "'self'", connect].filter(Boolean).join(" ") || "'none'"}; base-uri 'none'; form-action 'none'${more}">`;
const shared = ({ title, line, here, picture, lang }) => `<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(line)}"><meta property="og:url" content="${here}"><meta property="og:type" content="website"><meta property="og:image" content="${picture.url}"><meta property="og:image:width" content="${picture.wide}"><meta property="og:image:height" content="${picture.high}"><meta property="og:image:alt" content="${esc(picture.alt)}"><meta property="og:site_name" content="${esc(about.name)}"><meta property="og:locale" content="${lang === "es" ? "es_AR" : "en_US"}"><meta name="twitter:card" content="summary_large_image">`;

// Some tools write a whole page of their own, for a report, so the page itself has the first <head> and the last </body>.
function add(file, { first, look, last }) {
  const text = fs.readFileSync(file, "utf8"), head = text.indexOf("<head>") + 6, end = text.indexOf("</head>"), body = text.lastIndexOf("</body>");
  if (head < 6 || end < head || body < end) throw new Error(`${file} is not a page with a head and a body`);
  fs.writeFileSync(file, text.slice(0, head) + first + text.slice(head, end) + look + text.slice(end, body) + last + text.slice(body));
}

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));

// "Nothing" at the start of a sentence keeps its capital letter.
const like = (was, now) => (/^\p{Lu}/u.test(was) ? now[0].toUpperCase() + now.slice(1) : now);

// The rule for the browser in every page of a project, and the ratings box where it has a place.
function addProject(p, dir, config, standIn) {
  const own = languages.PROJECTS[p.id].own, { url, key } = config.reviews, box = Boolean((url || standIn) && TOOLS[p.id]), told = {}, says = SAYS[p.id] || { es: [], en: [] };
  for (const file of files(dir).filter((f) => f.endsWith(".html"))) {
    const rel = path.relative(dir, file).split(path.sep), lang = /^(es|en)$/.test(rel[0]) ? rel.shift() : own, name = rel.join("/");
    const has = box && (name === "index.html" || Boolean(ALSO[p.id]?.test(name))), up = "../".repeat(path.relative(dir, file).split(path.sep).length + 1);
    if (box) {
      let text = fs.readFileSync(file, "utf8");
      for (const l of ["es", "en"]) says[l].forEach(([from, to], i) => { text = text.replaceAll(from, (was) => { if (l === lang) (told[`${l} ${i}`] ||= new Set()).add(name); return like(was, to); }); });   // some pages have both languages
      if (TOO_MUCH.test(text)) throw new Error(`${file} still says that nothing leaves the browser, and a review does: ${TOO_MUCH.exec(text)[0]}`);
      fs.writeFileSync(file, text);
    }
    const one = (src, more = "") => `<script defer src="${up}reviews/${src}"${more}></script>\n`, kept = config.offline && p.id === GUIDE && name === "index.html";
    add(file, {
      first: policy(has ? url : "", kept ? "; worker-src 'self'" : "", OWN_FILES.includes(p.id)),
      look: has ? `<link rel="stylesheet" href="${up}reviews/reviews.css">` : "",
      last: (kept ? `<script defer src="${up}offline.js"></script>\n` : "") + (has ? (standIn ? one("stand-in.js") : "") + one("reviews.js", ` data-project="${p.id}" data-url="${esc(url)}" data-key="${esc(key)}"${ONLY[p.id] ? ` data-only="${ONLY[p.id]}"` : ""}`) + one(`projects/${p.id}.js`) : ""),
    });
  }
  if (box) for (const lang of ["es", "en"]) says[lang].forEach(([from, , least], i) => { if ((told[`${lang} ${i}`]?.size || 0) < least) throw new Error(`${p.id} says this in ${told[`${lang} ${i}`]?.size || 0} pages and not in ${least}: ${from}`); });
  return box;
}

// The two projects of a map read the streets from one file, so a person who opens both, or changes the language, loads them once.
// When that file does not arrive, the page has a map with no street, and shows its lists as it does with no Leaflet.
function shareStreets(dest) {
  const pages = MAPS.map((id) => path.join(dest, "projects", id)).filter((d) => fs.existsSync(d)).flatMap(files).filter((f) => f.endsWith(".html")).map((file) => ({ file, text: fs.readFileSync(file, "utf8") }));
  const line = /^const B=\{"o":.*\n/m, map = /<script src="(?:\.\.\/)*lib\/leaflet\.js"><\/script>\n/, [streets] = line.exec(pages[0]?.text) || [];
  if (!streets || pages.length < 2 || pages.some(({ text }) => line.exec(text)?.[0] !== streets || !map.test(text))) return pages.length && console.warn("WARN the maps do not have the same streets, so each page keeps its own");
  fs.writeFileSync(path.join(dest, "projects", "streets.js"), streets.replace("const B=", "window.STREETS="));
  for (const { file, text } of pages) fs.writeFileSync(file, text.replace(line, 'const B=window.STREETS||{"o":[0,0],"n":[],"w":[]};\n').replace(map, (tag) => `${tag}<script src="${"../".repeat(path.relative(path.join(dest, "projects"), file).split(path.sep).length - 1)}streets.js"></script>\n`));
}

// The worker that keeps the guide, with the mark of each file that the guide needs. It comes last, because it reads the finished files.
// The fonts of Google and the ratings are not in the list: the guide shows without them.
// Each page of the guide has a mark of its own text, so the worker can say if its copy is the text on the screen.
function offline(dest, short = JSON.parse(fs.readFileSync(path.join(__dirname, "site.json"), "utf8")).projects[GUIDE]) {
  const own = languages.PROJECTS[GUIDE].own, marks = (list) => Object.fromEntries(list.filter((f) => fs.existsSync(path.join(dest, f))).map((f) => [f, crypto.createHash("sha256").update(fs.readFileSync(path.join(dest, f))).digest("hex")]));
  const pages = Object.fromEntries(["es", "en"].map((l) => [l, `projects/${GUIDE}/${l === own ? "" : l + "/"}index.html`])), texts = {};
  fs.copyFileSync(path.join(__dirname, "offline.js"), path.join(dest, "offline.js"));
  for (const [l, page] of Object.entries(pages)) {
    const file = path.join(dest, page), plain = fs.readFileSync(file, "utf8").replace(/(offline\.js") data-guide="\w+"/, "$1");
    texts[l] = crypto.createHash("sha256").update(plain).digest("hex").slice(0, 12);
    fs.writeFileSync(file, plain.replace(/offline\.js"/, `$& data-guide="${texts[l]}"`));
  }
  const list = { all: marks(["index.html", "inside.js", "offline.js", "reviews/reviews.css", ...["", "es/", "en/"].map((l) => `${short}/${l}index.html`)]), pages: Object.fromEntries(Object.entries(pages).map(([l, page]) => [l, marks([page])])), marks: texts };
  const version = crypto.createHash("sha256").update(JSON.stringify(list)).digest("hex").slice(0, 12);
  fs.writeFileSync(path.join(dest, "sw.js"), `const PUBLISH = ${JSON.stringify({ version, ...list }, null, 1)};\n${fs.readFileSync(path.join(__dirname, "offline-worker.js"), "utf8")}`);
}

// A short address: what a shared link shows, and then the page. An address with a language in it asks for that language.
const door = ({ name, line, picture, lang, chosen, at, to, spot, config }) => {
  const home = "../".repeat(at.split("/").length - 1), here = config.address + at;
  return `<!DOCTYPE html>
<html lang="${lang === "es" ? "es-AR" : "en"}">
<head>
<meta charset="utf-8">
${policy("")}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<meta name="description" content="${esc(line)}">
<link rel="canonical" href="${here}">
<link rel="alternate" hreflang="es" href="${config.address}${to}es/"><link rel="alternate" hreflang="en" href="${config.address}${to}en/">
${shared({ title: name, line, here, picture, lang })}
<script>${chosen ? `try{localStorage.setItem("portfolio/lang","${lang}")}catch(e){}` : ""}location.replace("${home}${spot}"${spot ? '+(/^#[\\w-]+$/.test(location.hash)?"--"+location.hash.slice(1):"")' : "+location.hash"})</script>
</head>
<body><p><a href="${home}${spot}">${esc(name)}</a></p><p>${esc(line)}</p></body>
</html>
`;
};

// The JPEG of a project is only for its shared link: LinkedIn and others may not read a WebP. The slides have pictures of their own.
function linkPicture(dest, id, lang) {
  const own = ownPicture(id, lang), file = own ? `share-${id}.${lang}.jpg` : `${id}.${lang}.jpg`;
  fs.copyFileSync(own ? path.join(__dirname, "pictures", `${id}.${lang}.jpg`) : path.join(__dirname, "..", "portfolio", "pictures", file), path.join(dest, "pictures", file));
  return { file: `pictures/${file}`, wide: 1440, high: own ? 754 : 900 };
}

function addDoors(dest, config) {
  const url = (file) => config.address + file, write = (at, d) => { fs.mkdirSync(path.join(dest, at), { recursive: true }); fs.writeFileSync(path.join(dest, at, "index.html"), door({ ...d, at, config })); };
  for (const p of portfolio.readList()) {
    const now = `${config.projects[p.id] || p.id}/`, was = `${storeOf(p.id)}/`;
    // A project that got a new id keeps its old short address too, for a link that somebody shared.
    for (const to of storeOf(p.id) === p.id ? [now] : [now, was]) for (const [lang, chosen] of [[languages.PROJECTS[p.id].own, false], ["es", true], ["en", true]]) {
      const t = lang === "es" ? p.es : p, { file, ...size } = linkPicture(dest, p.id, lang);
      write(to + (chosen ? `${lang}/` : ""), { name: `${t.name} · ${about.name}`, line: t.line, lang, chosen, to, spot: `#${p.id}`, picture: { url: url(file), ...size, alt: t.name } });
    }
    for (const story of config.projects[p.id] ? STORIES[p.id]?.() || [] : []) {
      const to = `${now}${story.id}/`;
      for (const [lang, chosen] of [[languages.PROJECTS[p.id].own, false], ["es", true], ["en", true]]) {
        const { file, ...size } = linkPicture(dest, p.id, lang);
        write(to + (chosen ? `${lang}/` : ""), { name: story[lang].title, line: story[lang].line, lang, chosen, to, spot: `#${p.id}--${story.id}`, picture: { url: url(file), ...size, alt: (lang === "es" ? p.es : p).name } });
      }
    }
  }
  for (const lang of ["es", "en"]) write(`${lang}/`, { ...front(lang, config), lang, chosen: true, to: "", spot: "" });
}
// GitHub shows 404.html for each address that does not exist, at any depth, so its links are whole.
function lost(dest, config, list) {
  const names = (lang) => list.filter((p) => p.status !== "decommissioned").map((p) => `<li><a href="${config.address}#${p.id}">${esc((lang === "es" ? p.es : p).name)}</a></li>`).join("");
  const rest = (lang) => list.filter((p) => p.status === "decommissioned").map((p) => `<a href="${config.address}#${p.id}">${esc((lang === "es" ? p.es : p).name)}</a>`).join(", ");
  const part = (lang, h, p, all, old) => `<section lang="${lang === "es" ? "es-AR" : "en"}" id="${lang}"><h1>${h}</h1><p>${p}</p><ul>${names(lang)}</ul><p class="old">${old}: ${rest(lang)}</p><p><a class="main" href="${config.address}${lang}/">${all}</a></p></section>`;
  fs.writeFileSync(path.join(dest, "404.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${policy("")}
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>This page is not here · Pablo Mazzeo</title>
<style>:root{color-scheme:light dark;--ink:#172b4d;--soft:#44546f;--ground:#fff;--blue:#0c5bc7;--line:#dcdfe4}@media(prefers-color-scheme:dark){:root{--ink:#dfe3ea;--soft:#a9b4c4;--ground:#14171c;--blue:#85b8ff;--line:#333a45}}
body{margin:0;background:var(--ground);color:var(--ink);font:17px/1.55 Inter,system-ui,sans-serif}section{box-sizing:border-box;max-width:640px;margin:0 auto;padding:48px 24px}h1{font:400 clamp(32px,7vw,48px)/1.1 Fraunces,Georgia,serif;margin:0 0 12px}p{color:var(--soft)}ul{list-style:none;margin:20px 0;padding:0}li{border-top:1px solid var(--line)}a{color:var(--blue)}li a{display:flex;align-items:center;min-height:48px;text-decoration:none}a:hover{text-decoration:underline}a:focus-visible{outline:2px solid;outline-offset:3px}.old{font-size:15px}.old a{display:inline-block;padding:4px 0}</style>
</head>
<body>
${part("en", "This page is not here", "The address may be old or cut. These are the projects.", "Go to the first page", "Archived")}
${part("es", "Esta página no está", "La dirección puede ser vieja o estar cortada. Estos son los proyectos.", "Ir a la primera página", "Archivados")}
<script>{let l=null;try{l=localStorage.getItem("portfolio/lang")}catch(e){}l=l==="es"||l==="en"?l:/^es(-|$)/i.test(navigator.language)?"es":"en";document.getElementById(l==="es"?"en":"es").remove();document.documentElement.lang=l==="es"?"es-AR":"en";document.title=document.querySelector("h1").textContent+" · Pablo Mazzeo"}</script>
</body>
</html>
`);
}
// pictures/ holds another picture for the shared link of a project: Tanteo's has no dates.
const ownPicture = (id, lang) => fs.existsSync(path.join(__dirname, "pictures", `${id}.${lang}.jpg`));
const front = (lang, config) => ({ name: `${about.name}: ${lang === "es" ? about.label.es.toLowerCase().replace("ia", "IA") : about.label.en}`, line: about.line[lang], picture: { url: `${config.address}share.${lang}.jpg`, wide: 1200, high: 627, alt: `${start.title[lang]}. ${about.name}` } });

function build(dest, { standIn = false, config = JSON.parse(fs.readFileSync(path.join(__dirname, "site.json"), "utf8")), commit = process.env.GITHUB_SHA } = {}) {
  const bad = problems(config);
  if (bad.length) throw new Error(bad.join("; "));
  if (standIn) config.reviews = { url: "", key: "" };   // a preview never talks to the real database
  const list = portfolio.readList().filter((p) => config.projects[p.id]), here = list.map((p) => p.id);
  portfolio.build(dest, undefined, { site: { address: config.address, here, short: config.projects, claude: config.claude } });
  for (const id of config.claude || []) if (!fs.readFileSync(path.join(dest, "projects", id, "index.html"), "utf8").includes("PORTFOLIO_CLAUDE")) throw new Error(`${id} uses Claude and does not know the way to claude.ai, so its buttons would do nothing here`);
  const boxes = list.filter((p) => addProject(p, path.join(dest, "projects", p.id), config, standIn));
  if (boxes.length) {
    fs.mkdirSync(path.join(dest, "reviews", "projects"), { recursive: true });
    for (const f of ["reviews.js", "reviews.css", ...(standIn ? ["stand-in.js"] : []), ...boxes.map((p) => `projects/${p.id}.js`)]) fs.copyFileSync(path.join(reviews, f), path.join(dest, "reviews", f));
  }
  const jobs = publicJobs.problems(dest);
  if (jobs.length) throw new Error("the Job Funnel of the site has something that is not public: " + jobs.slice(0, 5).join("; "));
  shareStreets(dest);
  addDoors(dest, config);
  lost(dest, config, list);
  for (const lang of ["es", "en"]) fs.copyFileSync(path.join(__dirname, `share.${lang}.jpg`), path.join(dest, `share.${lang}.jpg`));
  const wrong = TOO_MUCH.exec(fs.readFileSync(path.join(dest, "index.html"), "utf8"));
  if (wrong) throw new Error(`the front page still says that nothing leaves the browser, and a review does: ${wrong[0]}`);
  const page = path.join(dest, "index.html"), { name, line, picture } = front("en", config), { url, key } = config.reviews;
  const made = /^[0-9a-f]{40}$/.test(commit || "") ? `\n<meta name="site-commit" content="${commit}">` : "";   // live.js reads it in the published page
  if (url) fs.copyFileSync(path.join(__dirname, "visits.js"), path.join(dest, "visits.js"));
  fs.writeFileSync(page, fs.readFileSync(page, "utf8").replace(/<meta name="claude:search"[^>]*>\n/, "").replace('<meta charset="utf-8">', (first) => `${first}
${policy(url)}
<link rel="canonical" href="${config.address}">${made}${url ? `\n<script defer src="visits.js" data-url="${esc(url)}" data-key="${esc(key)}" data-here="${here.join(" ")}"></script>` : ""}
<link rel="alternate" hreflang="es" href="${config.address}es/"><link rel="alternate" hreflang="en" href="${config.address}en/">
${shared({ title: name, line, here: config.address, picture, lang: "en" })}`));
  if (config.offline && here.includes(GUIDE)) offline(dest, config.projects[GUIDE]);
  else fs.copyFileSync(path.join(__dirname, "offline-remove.js"), path.join(dest, "sw.js"));   // never no sw.js: the old one would stay
  return list.length;
}

if (require.main === module) {
  const [dest, flag] = process.argv.slice(2);
  if (!dest) { console.error("usage: node apps/site/build.js <new folder> [--stand-in]"); process.exit(2); }
  console.log(`built ${dest}: ${build(dest, { standIn: flag === "--stand-in" })} projects open on the site`);
}
module.exports = { build, problems, offline, SAYS };
