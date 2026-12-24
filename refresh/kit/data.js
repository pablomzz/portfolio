// The kit's built-in content for the refresh: the Library with its last checked dates, the five plans, and the saved rows of the page.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = path.join(__dirname, "..", "..", "apps", "kit", "src");
const GOALS = ["ai", "atl", "fdpm", "safety", "aen"];

function kit() {
  const packs = GOALS.map((g) => JSON.parse(fs.readFileSync(path.join(src, "packs", g + ".json"), "utf8")));
  const parts = Object.fromEntries(packs.map(({ _var, ...body }, i) => [`05-pack-${GOALS[i]}.js`, `const ${_var}=${JSON.stringify(body)};`]));
  for (const f of fs.readdirSync(path.join(src, "data")).filter((n) => n.endsWith(".js"))) parts[f] = fs.readFileSync(path.join(src, "data", f), "utf8");
  const code = Object.keys(parts).sort().map((f) => parts[f]).join("\n") + "\n;({RESOURCES,CHECKED_BASE,CHECKED_ON,TRACKS,FORMATS})";
  const page = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, location: { hash: "", search: "" }, navigator: { language: "en" }, document: { documentElement: { lang: "en" } }, console };
  page.window = page;
  const d = vm.runInNewContext(code, page, { timeout: 5000 });
  const on = Object.fromEntries(Object.entries(d.CHECKED_ON).flatMap(([day, ids]) => ids.map((id) => [id, day])));
  return {
    library: d.RESOURCES.map((r) => ({ id: r.id, title: r.t, by: r.by, url: r.u, minutes: r.m, cost: r.c, why: r.why, checked: on[r.id] || d.CHECKED_BASE })),
    // The page shows a card's own track, such as SAF, only on that card, so TRACKS does not list it.
    tracks: [...new Set([...d.TRACKS.map((t) => t[0]), ...d.RESOURCES.map((r) => r.id.split("-")[0])])], formats: Object.keys(d.FORMATS),
    skills: Object.fromEntries(packs.map((p, i) => [GOALS[i], (p.comps || []).map((c) => c.id)])),
    first: new Set(packs.flatMap((p) => p.weeks.filter((w) => w.n <= 4).flatMap((w) => w.learn.map((l) => l[0])))),
  };
}

// One collection of the page's database, as db_list saves it: one JSON object in each line, with id, data and version.
function rows(folder, name) {
  const file = ["jsonl", "txt", "json"].map((x) => path.join(folder, `${name}.${x}`)).find((f) => fs.existsSync(f));
  if (!file) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim().startsWith("{")).map((l) => JSON.parse(l)).filter((r) => r.id && r.data).map((r) => ({ id: r.id, version: r.version, ...r.data, id_: r.id }));
}

const sameUrl = (u) => String(u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/$/, "");
const sameText = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, " ").trim();

module.exports = { kit, rows, sameUrl, sameText, GOALS };
