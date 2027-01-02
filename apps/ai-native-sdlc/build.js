// node apps/ai-native-sdlc/build.js <new folder>   joins the game and the story of how it was built into one page, index.html
// source/game.html is the live page of the game, without the first and last lines that claude.ai adds to a page.
const fs = require("fs");
const path = require("path");

const read = (name) => fs.readFileSync(path.join(__dirname, "source", name), "utf8").trim();
// The game goes on after a reload, such as a change of language in the portfolio. It forgets when the page closes.
const KEEP = `try {
  Object.assign(state, reopened(JSON.parse(sessionStorage.getItem('game') || '{}')));
  if (state.scenario) state.scenario = SCENARIOS.find((s) => s.id === state.scenario.id);
} catch (e) { /* the browser keeps nothing here */ }
addEventListener('pagehide', () => { try { sessionStorage.setItem('game', JSON.stringify(state)); } catch (e) { /* the same */ } });
`;
const once = (text, from, to) => { if (text.split(from).length !== 2) throw new Error("game.html needs this text once: " + from); return text.replace(from, () => to); };
const page = () => once(once(read("game.html"), "</main>", `</main>\n\n${read("story.html")}`), "\nrender();\nif (new", `\n${KEEP}render();\nif (new`);
// The story links records of this repository on GitHub. A link to a file that is not here would open an error page.
const REPO = "https://github.com/pablomzz/portfolio/blob/main/";
const lost = (text) => [...text.matchAll(/(?:href|data-es)="([^"]+)"/g)].map((m) => m[1]).filter((to) => to.startsWith(REPO) && !fs.existsSync(path.join(__dirname, "../..", to.slice(REPO.length))));
{
  const gone = lost(read("story.html"));
  if (gone.length) throw new Error("the story links a record that does not exist: " + gone.join(", "));
}
const html = () => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{color-scheme:light}</style></head><body>
${page()}
</body></html>
`;

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), html());
}

if (require.main === module) {
  const dest = process.argv[2];
  if (!dest) {
    console.error("usage: node apps/ai-native-sdlc/build.js <new folder>");
    process.exit(2);
  }
  build(dest);
  console.log(`built ${dest}`);
}

module.exports = { build, html };
