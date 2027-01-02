// The studio layer: what the projects share, as one <style> for each page of a project. STUDIO.md has the rules and the reasons.
// light.css, voice.css and parts.css say how each part looks. projects/<id>.js says where it goes: the classes .st-band, .st-card
// and so on become the project's own selectors, so no project changes its source. Outside the portfolio a project looks as before.
const fs = require("fs");
const path = require("path");
const drawings = require("./drawings.js");

const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,400&display=swap" media="print" onload="this.media=\'all\'">';
const PARTS = ["band", "ground", "title", "line", "settle", "label", "quiet", "name", "nav", "tab", "now", "main", "second", "card", "press", "rows", "row", "close", "field", "note"];
// What "field: true" means: each box to write in and each list to choose from.
const FIELD = ["text", "search", "number", "date", "time", "email", "tel", "url"].map((t) => `input[type=${t}]`).concat("input:not([type])", "select", "textarea").join(",");
const SERIF = ["title", "quiet", "name", "close"];
const KNOWN = [...PARTS, "paper", "ink", "deep", "own", "marks"];

// What a project takes, or null when it takes nothing on purpose. A project without a file stops the build.
function entry(id) {
  const file = path.join(__dirname, "projects", id + ".js");
  if (!fs.existsSync(file)) throw new Error(`${id} has no look yet: add apps/portfolio/studio/projects/${id}.js, with null and the reason when it takes nothing (STUDIO.md)`);
  const p = require(file), odd = Object.keys(p || {}).filter((k) => !KNOWN.includes(k));
  if (odd.length) throw new Error(`${id}: the studio has no part called ${odd.join(", ")}`);
  return p;
}

const plain = (css) => css.replace(/\/\*[\s\S]*?\*\/\n?/g, "");
const shapes = () => plain(read("shapes.css"));
// The landscape alone, for a page of the portfolio that is one card (moved/). Its body has the class st-ground.
const ground = () => plain(read("light.css")).split("\n").filter((l) => /st-ground/.test(l) && !/^@media/.test(l)).join("\n") + "\n";

// A mark is a small drawing before the text of an element, in the colour of the project. --st-mark is its size.
function marks(list = {}) {
  const all = Object.keys(list);
  if (!all.length) return "";
  return `:is(${all.join(",")})::before{content:"";display:inline-block;flex:none;width:var(--st-mark,24px);height:var(--st-mark,24px);background:var(--st-deep);-webkit-mask:var(--st-d) center/contain no-repeat;mask:var(--st-d) center/contain no-repeat}\n` +
    all.map((q) => `:is(${q})::before{--st-d:${drawings.url(list[q])}}`).join("\n") +
    `\n@media(forced-colors:active){:root:root :is(${all.join(",")})::before{forced-color-adjust:none;background:CanvasText!important}}`;   // high contrast takes a ground away, and a mark is one
}

function layer(id, colour) {
  const p = entry(id);
  if (!p) return "";
  const put = (css) => css.replace(new RegExp(`\\.st-(${PARTS.join("|")})(?![\\w-])`, "g"), (_, part) => (p[part] ? `:is(${p[part] === true ? FIELD : p[part]})` : ".st-none"));
  const css = `:root{--st-own:${colour};--st-paper:${p.paper};--st-ink:${p.ink || "var(--ink)"};--st-deep:${p.deep || colour}}\n` +
    put([read("shapes.css"), read("light.css"), read("voice.css"), read("parts.css"), p.own || ""].join("\n")) + marks(p.marks);
  // A rule for a part that this project does not use has nothing to match, so it is left out.
  const used = plain(css).split("\n").filter((l) => !/^\.st-none[^,{]*(,\.st-none[^,{]*)*\{/.test(l)).join("\n");
  return (SERIF.some((k) => p[k]) ? FONT : "") + `<style id="studio">${used}</style>`;
}

module.exports = { entry, shapes, ground, layer };
