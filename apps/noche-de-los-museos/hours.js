// node apps/noche-de-los-museos/hours.js           copies the usual hours of the museums that Córdoba Cultural has too, into site/index.html
// node apps/noche-de-los-museos/hours.js --check   says whether the copy is the same. The data test of Córdoba Cultural asks it.
// The page has no build, so it keeps a copy. Each pair was matched by hand, by name and street: the number of the place here, and its id there.
const fs = require("fs");
const path = require("path");

const SAME = { 32: "mujeres", 48: "cripta", 52: "tejeda", 54: "caraffa", 57: "muci", 61: "industria", 69: "cuarteto", 79: "mmau", 80: "genaro-perez", 82: "dionisi", 84: "ciencias-naturales", 86: "ferreyra", 88: "biodiversidad" };
const PAGE = path.join(__dirname, "site", "index.html"), LINE = /^const HOURS=(.*);$/m;
const places = () => JSON.parse(fs.readFileSync(path.join(__dirname, "..", "cordoba-cultural", "source", "places.json"), "utf8"));
const min = (h) => +h.slice(0, 2) * 60 + +h.slice(3);
// A place that is gone, or that has no hours any more, has none here either.
function table(list) {
  const out = {};
  for (const [i, id] of Object.entries(SAME)) {
    const p = list.find((x) => x.id === id);
    if (p && p.hours) out[i] = { id, read: p.source.read, h: p.hours.map((h) => [h.days, min(h.at), min(h.until)]) };
  }
  return out;
}
// The day of the reading may be older here: it is still true.
const hoursOnly = (t) => JSON.stringify(Object.entries(t).map(([i, x]) => [i, x.id, x.h]));
const inPage = () => JSON.parse(LINE.exec(fs.readFileSync(PAGE, "utf8"))[1]);
const same = (list = places()) => hoursOnly(inPage()) === hoursOnly(table(list));
// Each pair is one door: the two points are less than 80 metres from each other. Gives the ones that are not.
function apart(list = places()) {
  const D = JSON.parse(/^const D=(.*);$/m.exec(fs.readFileSync(PAGE, "utf8"))[1]);
  return Object.entries(SAME).filter(([i, id]) => {
    const v = D.venues[i], p = list.find((x) => x.id === id);
    return p && !(111320 * Math.hypot(v.lat - p.lat, (v.lng - p.lng) * 0.853) < 80);
  }).map(([, id]) => id);
}

if (require.main === module) {
  if (process.argv[2] === "--check") {
    const ok = same();
    console.log(ok ? "the hours of the museum map are the ones of Córdoba Cultural" : "the hours of a museum changed: run node apps/noche-de-los-museos/hours.js");
    process.exitCode = ok ? 0 : 1;
  } else {
    const all = table(places());
    fs.writeFileSync(PAGE, fs.readFileSync(PAGE, "utf8").replace(LINE, () => `const HOURS=${JSON.stringify(all)};`));
    console.log(`copied the hours of ${Object.keys(all).length} museums`);
  }
}

module.exports = { table, same, apart };
