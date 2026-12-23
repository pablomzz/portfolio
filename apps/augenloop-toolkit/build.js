// node apps/augenloop-toolkit/build.js <new folder>   copies the menu and its tools to a new folder, as one project
// Each page gets shared.js, shared.css and a dark theme (dark.js). Each tool gets the pill of the five stages, its label and the last line. The links are relative, so a page
// in the other language (apps/languages/build.js) opens the other pages in that language too.
const fs = require("fs");
const path = require("path");
const { dark } = require("./dark.js");

const source = path.join(__dirname, "source");
// The start of each page. The first line is what claude.ai puts around a page; the pages count on it.
const STYLE = `:root{color-scheme:light dark}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}body{margin:0;overflow-wrap:break-word}img{max-width:100%}[hidden]{display:none!important}`;
const STAGES = ["See", "Measure", "Target", "Experiment", "Learn"];
const LABELS = { See: "Stage 1 of 5 · See", Measure: "Stage 2 of 5 · Measure", Target: "Stage 3 of 5 · Target", Experiment: "Stage 4 of 5 · Experiment", Learn: "Stage 5 of 5 · Learn" };

// The menu knows the stage of each tool: "tools/kata-board.html","Experiment".
const stageOf = (name) => (fs.readFileSync(path.join(source, "index.html"), "utf8").match(new RegExp(`"${name}","(\\w+)"`)) || [])[1];
const stages = (up, now) => `<span class="stages">${STAGES.map((s) => `<a href="${up}#${s.toLowerCase()}" class="to-${s.toLowerCase()}"${s === now ? ' aria-current="true"' : ""}>${s}</a>`).join("")}</span>`;
const bar = (now) => `<nav class="home-bar" aria-label="Toolkit"><a href="../index.html">← All tools</a>${stages("../index.html", now)}</nav>`;
const CLOSE = '<p class="stage-close">See, measure, aim, try, learn. Then go around again.</p>';

const once = (text, from, to, name) => {
  if (text.split(from).length !== 2) throw new Error(`${name} needs this text once: ${from}`);
  return text.replace(from, () => to);
};

function page(name) {
  const tool = name.startsWith("tools/"), up = tool ? "../" : "", now = stageOf(name);
  const text = dark(fs.readFileSync(path.join(source, name), "utf8")), end = text.lastIndexOf("</style>", text.indexOf("<body")) + 8;
  let html = `${text.slice(0, end)}<link rel="stylesheet" href="${up}shared.css">${text.slice(end)}`;
  html = once(html, "<head>", `<head><style>${STYLE}</style><script src="${up}shared.js"></script>`, name);
  if (!tool) return once(html, "{{stages}}", stages("", ""), name);
  // The link that skips to the work stays the first one.
  const skip = (html.match(/<a (?=[^>]*(?:class="skip"|href="#main"))[^>]*>[^<]*<\/a>/) || [""])[0];
  html = once(html.replace(skip, ""), "<body>", `<body>\n${skip}${bar(now)}`, name);
  if (now) html = once(html, '<header class="open">', `<header class="open">\n <p class="stage-label">${LABELS[now]}</p>`, name);
  return html.replace(/<footer\b[^>]*>/, (tag) => tag + CLOSE);
}

const pages = () => ["index.html", ...fs.readdirSync(path.join(source, "tools")).sort().map((f) => `tools/${f}`)];

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(path.join(dest, "tools"), { recursive: true });
  for (const name of pages()) fs.writeFileSync(path.join(dest, name), page(name));
  for (const f of ["shared.js", "shared.css"]) fs.copyFileSync(path.join(source, f), path.join(dest, f));
}

if (require.main === module) {
  const dest = process.argv[2];
  if (!dest) {
    console.error("usage: node apps/augenloop-toolkit/build.js <new folder>");
    process.exit(2);
  }
  build(dest);
  console.log(`built ${dest} with ${pages().length} pages`);
}

module.exports = { build, page, pages };
