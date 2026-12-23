// node apps/portfolio/build.js <new folder> [folder with job files]
// Builds the live portfolio from apps/projects.json: index.html, the picture of each project in pictures/, and each
// project in projects/<id>/. Without a folder of job files the job board has the made-up jobs of apps/job-funnel/sample.
// Beside the folder it writes <new folder>.needs.json: what the page asks claude.ai for, for the declaration at a publish.
// It stops when a project has no text, no picture or no source, so a new entry in the list cannot leave a hole in the page.
const fs = require("fs");
const path = require("path");
const publicData = require("../one-page/public-data.js");
const languages = require("../languages/build.js");
const studio = require("./studio/build.js");
const drawings = require("./studio/drawings.js");

const repo = path.join(__dirname, "..", "..");
const TEXTS = ["id", "name", "url", "folder", "line", "about", "for", "start", "note", "colour"];
const BOTH = ["name", "line", "about", "for", "start", "note"];
const NEEDS = ["db", "user", "sample", "downloads", "dictation", "tts"];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const picture = (id, lang = "en") => `pictures/${id}.${lang}.jpg`;
const readList = () => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "projects.json"), "utf8"));

// The two languages of the Job Funnel read the same three files, so the page has them once, in projects/jobs-data/.
const JOB_FILES = ["jobs-core.json", "jobs-detail.json", "companies.json"];
const JOB_READERS = [["job-funnel", "index.html", "../jobs-data/"]];

function problems(projects) {
  const found = projects.flatMap((p) => [
    ...TEXTS.filter((k) => typeof p[k] !== "string" || !p[k].trim()).map((k) => `${p.name || "a project"} has no "${k}"`),
    ...BOTH.filter((k) => !String(p.es?.[k] || "").trim()).map((k) => `${p.name || "a project"} has no "${k}" in Spanish`),
    ...(/^[a-z][a-z0-9-]*$/.test(p.id) && !["projects", "jobs-data"].includes(p.id) ? [] : [`${p.name} needs an id of small letters, digits and hyphens`]),
    ...(/^https:\/\/[\w.-]+\/[\w/.-]*$/.test(p.url) ? [] : [`${p.name} needs a plain https address`]),
    ...(/^#[0-9a-f]{6}$/i.test(p.colour) ? [] : [`${p.name} needs a colour such as #1868db`]),
    ...(drawings.D[p.drawing] ? [] : [`${p.name} needs a drawing from studio/drawings.js`]),
    ...(languages.PROJECTS[p.id] ? [] : [`${p.name} is not in apps/languages/build.js, so it has one language`]),
    ...(p.folder && (source(p, "build.js") || source(p, "site")) ? [] : [`${p.name} needs a folder with a build.js or a site/`]),
    ...Object.keys(p.needs || {}).filter((k) => !NEEDS.includes(k)).map((k) => `${p.name} needs "${k}", and inside.js does not know it`),
    ...["en", "es"].map((lang) => picture(p.id, lang)).filter((f) => !fs.existsSync(path.join(__dirname, f))).map((f) => `${p.name} has no picture ${f}; run apps/portfolio/pictures.js`),
  ]);
  const ids = projects.map((p) => p.id);
  return found.concat(ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `two projects have the id ${id}`));
}

const source = (p, name) => [path.join(repo, p.folder, name)].find((f) => fs.existsSync(f));

// The page starts with the English text. page.html puts the Spanish one in its place for a person who reads Spanish.
const es = (p, k) => `data-es="${esc(p.es[k])}"`;

function item(p, i) {
  return `  <article class="item" id="${p.id}" style="--own:${p.colour}" data-colour="${p.colour}" data-url="${esc(p.url)}" data-language="${languages.PROJECTS[p.id]?.own || "en"}"${p.keeps ? ` data-keeps="${esc(JSON.stringify(p.keeps))}"` : ""}>
   <h2><button type="button" aria-expanded="false" aria-controls="${p.id}-more"><i class="n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</i><b ${es(p, "name")}>${esc(p.name)}</b><span ${es(p, "line")}>${esc(p.line)}</span><i class="d" aria-hidden="true" style='--d:${drawings.url(p.drawing).replace(/'/g, "%27")}'></i></button></h2>
   <div class="more" id="${p.id}-more" hidden>
    <div class="act"><a href="#${p.id}" data-es="Abrir ${esc(p.es.name)}">Open ${esc(p.name)}</a></div>
    <p ${es(p, "about")}>${esc(p.about)}</p>
    <dl><dt data-es="Para">For</dt><dd ${es(p, "for")}>${esc(p.for)}</dd><dt data-es="Primer paso">First step</dt><dd ${es(p, "start")}>${esc(p.start)}</dd><dt data-es="Dato">Good to know</dt><dd ${es(p, "note")}>${esc(p.note)}</dd></dl>
   </div>
  </article>`;
}

function page(projects) {
  const bad = problems(projects);
  if (bad.length) throw new Error(bad.join("; "));
  const parts = {
    shapes: studio.shapes(),
    items: projects.map(item).join("\n"),
    first: projects[0].id,
    picture: picture(projects[0].id),
    colour: projects[0].colour,
    links: projects.map((p) => `  <a class="to" href="#${p.id}" ${es(p, "name")}>${esc(p.name)}</a>`).join("\n"),
    options: projects.map((p) => `   <option value="${p.id}" ${es(p, "name")}>${esc(p.name)}</option>`).join("\n"),
  };
  return fs.readFileSync(path.join(__dirname, "page.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, name) => parts[name]);
}

// What the whole page needs: every part that one project needs. A rule for a shared collection gets the project's id, as inside.js does.
function needs(projects) {
  const all = {};
  for (const p of projects) {
    for (const [name, asks] of Object.entries(p.needs || {})) {
      const { rules = [], ...rest } = asks;
      all[name] = { ...all[name], ...rest };
      if (rules.length) all[name].rules = [...(all[name].rules || []), ...rules.map((r) => ({ ...r, path: `${p.id}-${r.path}` }))];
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
  if (own) require(own).build(dest);
  else fs.cpSync(source(p, "site"), dest, { recursive: true });
}

// inside.js goes first in each page of a project, in both languages.
function addInside(p, dest) {
  const own = languages.PROJECTS[p.id]?.own, other = own && !p.keeps && (own === "en" ? "es" : "en");   // keeps: the project asks Claude in its own choice
  const look = studio.layer(p.id, p.colour);
  for (const f of files(dest).filter((x) => x.endsWith(".html"))) {
    const text = fs.readFileSync(f, "utf8");
    if (!/<head>/i.test(text)) throw new Error(`${f} has no <head>`);
    const up = "../".repeat(path.relative(dest, f).split(path.sep).length + 1);
    fs.writeFileSync(f, text.replace(/<head>/i, (head) => `${head}<script src="${up}inside.js" data-project="${p.id}"${other && path.relative(dest, f).startsWith(other + path.sep) ? ` data-other="${other}"` : ""}></script>`).replace(/<\/head>/i, (end) => look + end));
  }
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

function build(dest, jobFiles, { oneLanguage = false } = {}) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  const projects = readList();
  const html = page(projects);
  fs.mkdirSync(path.join(dest, "pictures"), { recursive: true });
  for (const p of projects) {
    for (const lang of ["en", "es"]) fs.copyFileSync(path.join(__dirname, picture(p.id, lang)), path.join(dest, picture(p.id, lang)));
    addProject(p, path.join(dest, "projects", p.id));
  }
  shareJobs(path.join(dest, "projects"), jobFiles);
  for (const p of projects) {
    const own = path.join(dest, "projects", p.id);
    if (!oneLanguage && languages.PROJECTS[p.id]) languages.build(own, p.id);
    addInside(p, own);
  }
  fs.copyFileSync(path.join(__dirname, "inside.js"), path.join(dest, "inside.js"));
  fs.writeFileSync(path.join(dest, "index.html"), html);
  fs.writeFileSync(path.resolve(dest) + ".needs.json", JSON.stringify(needs(projects), null, 1) + "\n");
  return projects.length;
}

if (require.main === module) {
  const [dest, jobFiles] = process.argv.slice(2);
  if (!dest) {
    console.error("usage: node apps/portfolio/build.js <new folder> [folder with job files]");
    process.exit(2);
  }
  console.log(`built ${dest} with ${build(dest, jobFiles)} projects`);
}

module.exports = { build, page, readList, needs };
