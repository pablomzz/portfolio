// node apps/ai-signals/build.js <new folder>   makes the page, index.html
const fs = require("fs");
const path = require("path");
const { load, sourceIn } = require("./data.js");

// The site of the portfolio, and the folder of this page on it. They stay apart: the build of the portfolio replaces the whole
// address of a project with its address on claude.ai, and a shared link must lead to the site.
const site = () => require("../site/site.json");

const html = () => {
  const { checked, stories: all } = load(), config = site();
  const stories = all.map((s) => ({ ...s, en: { ...s.en, source: sourceIn(s, "en") }, es: { ...s.es, source: sourceIn(s, "es") } }));
  // A "<" inside a script could end it, so the data has none.
  const D = JSON.stringify({ checked, stories, site: config.address, folder: config.projects["ai-signals"] + "/" }).replace(/</g, "\\u003c");
  return fs.readFileSync(path.join(__dirname, "source", "index.html"), "utf8").replace("const D=0;", () => `const D=${D};`);
};

// What the site needs for the short address of each story, so a shared link shows its title.
const shares = () => load().stories.map((s) => ({ id: s.id, ...Object.fromEntries(["en", "es"].map((l) => [l, { title: s[l].title, line: `${s[l].says} ${l === "es" ? "Fuente" : "Source"}: ${sourceIn(s, l)}.` }])) }));

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), html());
}

if (require.main === module) {
  if (!process.argv[2]) {
    console.error("usage: node apps/ai-signals/build.js <new folder>");
    process.exit(2);
  }
  build(process.argv[2]);
  console.log(`built ${process.argv[2]}`);
}

module.exports = { build, html, shares };
