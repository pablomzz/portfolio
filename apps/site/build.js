// node apps/site/build.js <new folder> [--stand-in]
// Builds the site for GitHub Pages: the projects that site.json names, each in its own folder, with the look and the two languages that the
// portfolio gives them. Only those projects go in. The job files, and every project that needs claude.ai, stay out.
// It adds what a site of its own needs: a title for shared links, a link to the other language, the ratings box, and a rule for the browser
// (Content-Security-Policy) that lets a page talk to the reviews database and to nothing else.
// With no database in site.json there is no ratings box. --stand-in puts one in that saves only in the browser: for a preview, never for the site.
const fs = require("fs");
const os = require("os");
const path = require("path");
const portfolio = require("../portfolio/build.js");
const languages = require("../languages/build.js");
const TOOLS = require("../reviews/tools.json");

const reviews = path.join(__dirname, "..", "reviews");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// The page of a project says what leaves it. With a ratings box that sentence is longer, in both languages. A text that changed stops the build.
const SAYS = {
  "mas-cerca": {
    es: ["y un mensaje sale solo si lo mandás.", "y un mensaje o una reseña salen solo si los mandás."],
    en: ["and a message goes out only if you send it.", "and a message or a review go out only if you send them."],
  },
};
// The header of a project, and what comes after the place for the link to the other language.
const TONGUE = { "mas-cerca": '<span class="where" id="where"></span>' };
const TONGUE_LOOK = ".tongue{color:inherit;font-size:.875rem;min-height:48px;display:inline-flex;align-items:center;text-underline-offset:4px}.where:not(:empty)+.tongue{display:none}";

function problems(config) {
  const { url, key } = config.reviews, known = portfolio.readList().map((p) => p.id);
  return [
    ...(/^https:\/\/[\w.-]+\/([\w-]+\/)*$/.test(config.address) ? [] : ["address needs https and a / at its end"]),
    ...Object.entries(config.projects).flatMap(([id, to]) => [
      ...(known.includes(id) ? [] : [`${id} is not in apps/projects.json`]),
      ...(/^[a-z][a-z0-9-]*$/.test(to) && to !== "reviews" ? [] : [`${id} needs a folder name of small letters`]),
      ...(known.includes(id) && ["db", "sample", "user"].some((n) => portfolio.readList().find((p) => p.id === id).needs?.[n]) ? [`${id} needs claude.ai, so it cannot work on another site`] : []),
    ]),
    ...(Boolean(url) === Boolean(key) ? [] : ["reviews needs both a url and a key, or none"]),
    ...(!url || /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ? [] : ["reviews.url is not the address of a Supabase project"]),
    ...(!key || /^sb_publishable_[\w-]+$/.test(key) ? [] : ["reviews.key is not a publishable key. A secret key never goes in a page or in this repository"]),
  ];
}

const policy = (connect) => `default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; media-src 'self' data:; frame-src 'self'; connect-src ${connect || "'none'"}; base-uri 'none'; form-action 'none'`;

function change(file, pairs) {
  let text = fs.readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file} has this text ${text.split(from).length - 1} times; the site needs it once: ${from}`);
    text = text.replace(from, () => to);
  }
  fs.writeFileSync(file, text);
}

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => f.isFile() && f.name.endsWith(".html")).map((f) => path.join(f.parentPath, f.name));

function addProject(p, from, dest, config, standIn) {
  const to = config.projects[p.id], dir = path.join(dest, to), own = languages.PROJECTS[p.id].own, other = own === "en" ? "es" : "en";
  fs.cpSync(from, dir, { recursive: true });
  const { url, key } = config.reviews, box = Boolean((url || standIn) && TOOLS[p.id]);
  for (const file of pages(dir)) {
    const rel = path.relative(dir, file).split(path.sep), lang = rel.length > 1 ? rel[0] : own, start = rel.at(-1) === "index.html", up = "../".repeat(rel.length);
    let text = fs.readFileSync(file, "utf8").replace(/<script src="[./]*inside\.js"[^>]*><\/script>/, "");
    // A link to another project opens the one on this site, or the one in the portfolio.
    for (const q of portfolio.readList()) text = text.replaceAll(q.url, config.projects[q.id] ? `${config.address}${config.projects[q.id]}/` : `${portfolio.HUB}#${q.id}`);
    fs.writeFileSync(file, text);
    const line = lang === "es" ? p.es.line : p.line, name = lang === "es" ? p.es.name : p.name, here = `${config.address}${to}/${lang === own ? "" : lang + "/"}`;
    const head = `<meta http-equiv="Content-Security-Policy" content="${policy(start && box ? url : "")}">` + (start ? `<meta name="description" content="${esc(line)}"><link rel="canonical" href="${here}">
<link rel="alternate" hreflang="${own}" href="${config.address}${to}/"><link rel="alternate" hreflang="${other}" href="${config.address}${to}/${other}/">
<meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(line)}"><meta property="og:url" content="${here}"><meta property="og:type" content="website">` : "");
    const pairs = [["<head>", `<head>${head}`]];
    if (start) {
      const tongue = lang === own ? [`${other}/`, other] : ["../", own];
      pairs.push([TONGUE[p.id], `${TONGUE[p.id]}<a class="tongue" lang="${tongue[1]}" hreflang="${tongue[1]}" href="${tongue[0]}">${tongue[1] === "es" ? "Español" : "English"}</a>`]);
      pairs.push(["</head>", `<style>${TONGUE_LOOK}</style>${box ? `<link rel="stylesheet" href="${up}reviews/reviews.css">` : ""}</head>`]);
      if (box) pairs.push(SAYS[p.id][lang], ["</body>", `${standIn ? `<script defer src="${up}reviews/stand-in.js"></script>\n` : ""}<script defer src="${up}reviews/reviews.js" data-project="${p.id}" data-url="${esc(url)}" data-key="${esc(key)}"></script>
<script defer src="${up}reviews/projects/${p.id}.js"></script>
</body>`]);
    }
    change(file, pairs);
  }
  return box;
}

// The first address of the site goes to the first project, in the language of the browser. A person without scripts sees two links.
const door = (to, name) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<script>location.replace(/^es/i.test(navigator.language)?"${to[0]}":"${to[1]}")</script>
</head>
<body><p><a lang="es" href="${to[0]}">${esc(name)} en español</a></p><p><a href="${to[1]}">${esc(name)} in English</a></p></body>
</html>
`;

function build(dest, { standIn = false, config = JSON.parse(fs.readFileSync(path.join(__dirname, "site.json"), "utf8")) } = {}) {
  const bad = problems(config);
  if (bad.length) throw new Error(bad.join("; "));
  if (standIn) config.reviews = { url: "", key: "" };   // a preview never talks to the real database
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "site-")), all = path.join(temp, "all"), list = portfolio.readList().filter((p) => config.projects[p.id]);
  try {
    portfolio.build(all);
    fs.mkdirSync(dest, { recursive: true });
    const boxes = list.filter((p) => addProject(p, path.join(all, "projects", p.id), dest, config, standIn));
    if (boxes.length) {
      fs.mkdirSync(path.join(dest, "reviews", "projects"), { recursive: true });
      for (const f of ["reviews.js", "reviews.css", ...(standIn ? ["stand-in.js"] : []), ...boxes.map((p) => `projects/${p.id}.js`)]) fs.copyFileSync(path.join(reviews, f), path.join(dest, "reviews", f));
    }
    const first = list[0], to = config.projects[first.id], own = languages.PROJECTS[first.id].own;
    fs.writeFileSync(path.join(dest, "index.html"), door([own === "es" ? `${to}/` : `${to}/es/`, own === "en" ? `${to}/` : `${to}/en/`], first.name));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  return list.length;
}

if (require.main === module) {
  const [dest, flag] = process.argv.slice(2);
  if (!dest) { console.error("usage: node apps/site/build.js <new folder> [--stand-in]"); process.exit(2); }
  console.log(`built ${dest} with ${build(dest, { standIn: flag === "--stand-in" })} project(s)`);
}
module.exports = { build, problems, SAYS };
