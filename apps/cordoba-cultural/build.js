// node apps/cordoba-cultural/build.js <new folder>   makes the page, index.html, and its map library in lib/
// The streets and the library of the map are the ones of apps/noche-de-los-museos, so the repository has them once.
const fs = require("fs");
const path = require("path");
const { load, stamp } = require("./data.js");

const MUSEUMS = path.join(__dirname, "..", "noche-de-los-museos", "site");
function streets() {
  const line = fs.readFileSync(path.join(MUSEUMS, "index.html"), "utf8").split("\n").find((l) => l.startsWith("const B="));
  if (!line) throw new Error("the map of the Noche de los Museos has no streets any more");
  return line.trim();
}

function data() {
  const all = load(), walks = JSON.parse(fs.readFileSync(path.join(__dirname, "source", "walks.json"), "utf8"));
  if (walks.of !== stamp(all)) throw new Error("a place or a route changed: run node apps/cordoba-cultural/walks.js");
  const routes = all.routes.map((r) => ({ ...r, line: r.stops.slice(1).map((s, k) => walks.legs[`${r.stops[k].place}>${s.place}`]) }));
  return { places: all.places, activities: all.activities, routes, sources: all.sources, metres: walks.metres };
}

const html = () => {
  // A "<" inside a script could end it, so the data has none.
  const D = JSON.stringify(data()).replace(/</g, "\\u003c");
  return fs.readFileSync(path.join(__dirname, "source", "index.html"), "utf8").replace("const D=0;", () => `const D=${D};`).replace("const B=0;", streets);
};

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(path.join(dest, "lib"), { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), html());
  fs.copyFileSync(path.join(MUSEUMS, "lib", "leaflet.js"), path.join(dest, "lib", "leaflet.js"));
}

if (require.main === module) {
  if (!process.argv[2]) {
    console.error("usage: node apps/cordoba-cultural/build.js <new folder>");
    process.exit(2);
  }
  build(process.argv[2]);
  console.log(`built ${process.argv[2]}`);
}

module.exports = { build, html, streets };
