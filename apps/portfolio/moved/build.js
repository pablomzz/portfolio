// The page that stands at a project's old address after the project moved into the portfolio. It says so, it lets a person take along
// what they saved there, and its button opens the same project, and the same part of it. It never moves a person by itself, and it
// deletes nothing. A change here is published to each old address by hand, after the owner's yes.
// node apps/portfolio/moved/build.js <new folder>   writes <folder>/<id>/index.html for each project
// node apps/portfolio/moved/build.js --self-test
const fs = require("fs");
const path = require("path");
const { HUB, needs, readList, script } = require("../build.js");
const { PROJECTS } = require("../../languages/build.js");
const { both, plain } = require("../about.js");
const studio = require("../studio/build.js");
const SAVED = require("../saved.js");

// The name on the old page, where it was another one. Without it, a person may think that they are in the wrong place.
const WAS = { "ai-coach-kit": "Reinvention Kit", "survival-kit": "Guía Comunitaria de Preparación", "ai-native-sdlc": "Masomenos", "mas-cerca": "Más cerca: 36 preguntas", "lo-justo": "Lo Justo" };
// The page of the guide is what somebody may open in an emergency. The numbers stay at the top, in the order of the guide.
const HELP = [["911", "Police", "Policía"], ["107", "Medical emergency", "Emergencia médica"], ["100", "Fire brigade", "Bomberos"], ["103", "Civil defence", "Defensa Civil"]];

// Only a project that had an older address on claude.ai has such a page. A newer one began in the portfolio.
const older = (list) => list.filter((p) => p.url.startsWith("https://claude.ai/"));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const help = () => ` <section class="help" aria-labelledby="help-h"><h2 id="help-h" data-es="Si es una emergencia en Córdoba, llamá">If this is an emergency in Córdoba, call</h2>
  <p class="act">${HELP.map(([n, en, es]) => `<a href="tel:${n}"><b>${n}</b>${both("span", { en, es })}</a>`).join("")}</p></section>\n`;

function page(p) {
  const own = PROJECTS[p.id]?.own || "en", es = own === "es";
  const parts = {
    id: p.id, hub: HUB, own, lang: es ? "es-AR" : "en", colour: p.colour, name: esc(p.name), nameEs: esc(p.es.name),
    title: esc(es ? `${p.es.name} (se mudó al portfolio)` : `${p.name} (moved to the portfolio)`),
    search: esc(`${p.name}${WAS[p.id] ? `, also called ${WAS[p.id]},` : ""} moved into the portfolio of Pablo Mazzeo. This page leads there.`),
    was: WAS[p.id] ? both("p", { en: `Here it was called ${WAS[p.id]}.`, es: `Acá se llamaba ${WAS[p.id]}.` }, ' class="was"').replace(/^/, " ") + "\n" : "",
    help: p.id === "survival-kit" ? help() : "",
    shapes: studio.shapes(), light: studio.ground(), saved: script("saved.js"),
  };
  return fs.readFileSync(path.join(__dirname, "page.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (all, k) => { if (!(k in parts)) throw new Error(`moved/page.html asks for ${all}, and nothing gives it`); return parts[k]; });
}

// What is wrong with a page, in words.
function problems(html) {
  const found = [], texts = [...html.matchAll(/<(\w+)[^>]*? data-es="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[3], m[2]]);
  if (texts.length < 9) found.push("the page has lost some of its texts");
  for (const [en, es] of texts) found.push(...plain("the page of a move", en || es, en, "en"), ...plain("the page of a move", en || es, es, "es"));
  if (/\{\{/.test(html)) found.push("a part is not filled in");
  if (/location\.(replace|assign|href\s*=)|http-equiv/i.test(html)) found.push("the page may not move a person by itself");
  if (/(removeItem|\.clear)\(/.test(html)) found.push("the page may not delete what a person saved");
  return found;
}

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  const list = older(readList());
  for (const p of list) {
    const html = page(p), bad = problems(html);
    if (bad.length) throw new Error(`${p.id}: ${bad.join("; ")}`);
    fs.mkdirSync(path.join(dest, p.id), { recursive: true });
    fs.writeFileSync(path.join(dest, p.id, "index.html"), html);
  }
  return list.length;
}

function selfTest() {
  const list = older(readList()), kit = { "rs2.main": '{"goal":"aen"}', "rs2.main.dirty": "1", "rs2.demo": "1", "jf-star": '{"a":{}}', "jf-offer": "no", "someone-else": "x" };
  const both = SAVED.collect("ai-coach-kit", kit), back = SAVED.unpack(SAVED.pack(both, "2026-12-26")), text = (saved, more) => JSON.stringify({ app: "portfolio-progress", v: 1, day: "", saved, ...more });
  const good = page(list[0]), refused = (t) => SAVED.unpack(t) === null;
  const tests = [
    ["every project has a page with no problem", list.every((p) => problems(page(p)).length === 0)],
    ["every project says what it saves", list.every((p) => p.id in SAVED.LIST)],
    ["a project that began in the portfolio has no such page, and says what it saves too", older([{ id: "a", url: "https://claude.ai/artifact/x" }, { id: "b", url: "https://pablomzz.github.io/portfolio/b/" }]).map((p) => p.id).join() === "a" && readList().every((p) => p.id in SAVED.LIST)],
    ["the button leads to the project", list.every((p) => page(p).includes(`id="open" href="${HUB}#${p.id}"`))],
    ["the guide has the four numbers, and no other page has them", list.every((p) => (page(p).match(/href="tel:/g) || []).length === (p.id === "survival-kit" ? 4 : 0))],
    ["a page that jumps, or that deletes, is a problem", problems(good.replace("part();", "location.replace(HUB);")).length === 1 && problems(good.replace("part();", "localStorage.clear();")).length === 1],
    ["an empty text is a problem", problems(good.replace(/data-es="Copialo\."/, 'data-es=""')).length === 1],
    ["only the names of the project go along, without what belongs to one visit", Object.keys(both["ai-coach-kit"]).join() === "rs2.main" && Object.keys(both["job-funnel"]).join() === "jf-star"],
    ["what goes along comes back the same", back["ai-coach-kit"].store["rs2.main"] === kit["rs2.main"] && JSON.parse(back["job-funnel"].file).store["jf-star"] === kit["jf-star"]],
    ["a part that a person brings wins over an older copy in the account", SAVED.fresh("ai-coach-kit", back["ai-coach-kit"].store)["rs2.main.dirty"] === "1" && JSON.parse(SAVED.fresh("coreuta", { "coreuta.state": '{"at":5}' })["coreuta.state"]).at > 5],
    ["a copy that an old page made under the old id of the kit is read, and its data keeps its place", SAVED.unpack(text({ "reinvention-kit": { "rs2.main": "{}" } }))["ai-coach-kit"].store["rs2.main"] === "{}" && SAVED.storeOf("ai-coach-kit") === "reinvention-kit" && SAVED.storeOf("coreuta") === "coreuta"],
    ["the database rules of the kit name the collections that hold its data", needs(readList()).db.rules.filter((r) => /^reinvention-kit-(checks|sources|backlog)$/.test(r.path)).length === 3 && !needs(readList()).db.rules.some((r) => r.path.startsWith("ai-coach-kit-"))],
    ["settings alone, or the example, are no work", !Object.keys(SAVED.collect("noche-de-los-museos", { "ndlm2026-intro": "false" })).length && !Object.keys(SAVED.collect("lo-justo", { "lojusto.v1": '{"sample":true}' })).length && !Object.keys(SAVED.collect("ai-native-sdlc", { x: "1" })).length],
    ["the Job Funnel's own file counts too", Boolean(SAVED.unpack('{"app":"job-funnel","v":1,"store":{},"docs":{}}')["job-funnel"].file)],
    ["any other text is refused whole", ["", "hello", "null", "[]", "{}", text({}), text({ nobody: { a: "1" } }), text({ constructor: { a: "1" } }), text({ "ai-native-sdlc": { a: "1" } }), text({ coreuta: { other: "1" } }), text({ coreuta: { "coreuta.state": 5 } }), text({ coreuta: {} }), text({ coreuta: { "coreuta.state": "{}" } }, { v: 2 }), text({ "augenloop-toolkit": { "jf-star": "1" } })].every(refused)],
    ["a cut text is refused", refused(SAVED.pack(both, "").slice(0, -1))],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("MOVED self-test failed: " + n));
  console.log(`moved self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

if (require.main === module) {
  const [dest] = process.argv.slice(2);
  if (dest === "--self-test") process.exitCode = selfTest();
  else if (!dest) { console.error("usage: node apps/portfolio/moved/build.js <new folder> | --self-test"); process.exitCode = 2; }
  else console.log(`built ${build(dest)} pages in ${dest}`);
}

module.exports = { build, older, page, problems };
