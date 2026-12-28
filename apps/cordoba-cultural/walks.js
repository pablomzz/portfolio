// node apps/cordoba-cultural/walks.js   measures the walk between every two places, and writes source/walks.json
// Run it after a change to the places or to the stops of a route. The build stops when this file is older than they are.
const fs = require("fs");
const path = require("path");
const { load, stamp } = require("./data.js");
const { streets } = require("./build.js");

const all = load(), map = JSON.parse(streets().slice("const B=".length).replace(/;\s*$/, ""));
const graph = require("./streets.js")(map), at = all.places.map((p) => graph.at(p.lat, p.lng));
const index = new Map(all.places.map((p, i) => [p.id, i])), legs = {}, wanted = new Set();
for (const r of all.routes) r.stops.slice(1).forEach((s, k) => wanted.add(`${index.get(r.stops[k].place)}>${index.get(s.place)}`));
const metres = all.places.map((_, i) => {
  const to = graph.from(at[i]);
  return all.places.map((_, j) => {
    if (i === j) return 0;
    const walk = to(at[j]);
    if (wanted.has(`${i}>${j}`)) legs[`${all.places[i].id}>${all.places[j].id}`] = walk.line.flat();
    // A place can stand away from its street, so no walk is shorter than the straight line.
    const [a, b] = [all.places[i], all.places[j]];
    return Math.max(walk.d, Math.round(111320 * Math.hypot(a.lat - b.lat, (a.lng - b.lng) * 0.8533)));
  });
});
// The way back is as long as the way there. A walk of nothing would hide a mistake, so two places at one door are 1 metre apart.
const half = metres.map((row, i) => row.slice(0, i).map((d, j) => Math.max(1, Math.min(d, metres[j][i]))));
const text = `{\n"of": "${stamp(all)}",\n"metres": [\n${half.map((r) => JSON.stringify(r)).join(",\n")}\n],\n"legs": {\n${Object.entries(legs).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n}\n`;
fs.writeFileSync(path.join(__dirname, "source", "walks.json"), text);
console.log(`measured ${all.places.length} places and ${Object.keys(legs).length} legs of routes`);
