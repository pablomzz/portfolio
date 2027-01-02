// The places, the activities and the routes, read from source/ and checked. A wrong entry stops the build, so it never reaches the page.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const read = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, "source", name), "utf8"));
// The kinds of places, by the layer of the map that shows them. source/index.html has the same list, and data-test.js compares the two.
const LAYERS = {
  cultura: ["museo", "cine", "teatro", "centro", "musica"],
  comida: ["cafe", "lomito", "hamburguesa", "pizza", "empanada", "helado", "cerveza"],
  verde: ["parque", "plaza", "reserva"],
};
const PLACE_KINDS = Object.values(LAYERS).flat();
const KINDS = ["musica", "cine", "teatro", "muestra", "paseo", "taller", "infancias", "encuentro"];
// The city, and not the towns around it.
const CITY = { south: -31.5, north: -31.3, west: -64.32, east: -64.08 };
// These sites, and any address of Spain, write about the other Córdoba.
const SPAIN = /\.es(?:[/:]|$)|artencordoba\.com|conciertos\.club|viralagenda\.com/i;
const DAY = /^\d{4}-\d\d-\d\d$/, HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;
const real = (d) => DAY.test(d || "") && !Number.isNaN(Date.parse(d)) && new Date(d + "T00:00:00Z").toISOString().slice(0, 10) === d;
const both = (t) => t && typeof t.es === "string" && t.es.trim() && typeof t.en === "string" && t.en.trim();

const web = (u) => { try { return /^https?:$/.test(new URL(u).protocol) && !/["'<>\s]/.test(u); } catch { return false; } };

function rule(w, name, bad) {
  if (w.on !== undefined ? !real(w.on) || w.from || w.to || w.days : !real(w.from) && w.from !== undefined) bad.push(`${name}: a date is not right: ${JSON.stringify(w)}`);
  if (w.to !== undefined && (!real(w.to) || (w.from && w.to < w.from))) bad.push(`${name}: its last day is not right: ${w.to}`);
  if (w.days && (!w.days.length || w.days.some((d) => !Number.isInteger(d) || d < 0 || d > 6))) bad.push(`${name}: a day of the week goes from 0, Sunday, to 6`);
  if (w.holidays !== undefined && (w.holidays !== true || !w.days)) bad.push(`${name}: holidays is true, and it goes with days of the week`);
  for (const h of [w.at, w.until]) if (h !== undefined && !HOUR.test(h)) bad.push(`${name}: ${h} is not a time`);
  if (w.until !== undefined && !(w.at < w.until)) bad.push(`${name}: it ends before it starts: ${w.at}, ${w.until}`);
}

function source(s, name, bad) {
  if (!s || !s.name || !web(s.url)) return bad.push(`${name} has no source with a name and an address`);
  if (!real(s.read)) bad.push(`${name} does not say on which day its source was read`);
  if (SPAIN.test(s.url)) bad.push(`${name}: its source is about Córdoba in Spain: ${s.url}`);
  return bad;
}

// The names of accounts and the pages to read each week.
function lists({ sites, accounts }, bad) {
  for (const s of sites) if (!s.name || !web(s.url)) bad.push(`a page of sources.json needs a name and an address: ${JSON.stringify(s)}`);
  for (const g of accounts) {
    if (!both(g.group)) bad.push("a group of accounts needs its name in both languages");
    for (const n of g.names) if (!/^[a-z0-9._]+$/i.test(n)) bad.push(`${n} is not the name of an account`);
  }
}

function problems({ places, activities, routes, sources }) {
  const bad = [], ids = new Set(places.map((p) => p.id)), acts = new Map(activities.map((a) => [a.id, a]));
  for (const list of [places, activities, routes]) list.forEach((x, i) => { if (!/^[a-z0-9-]+$/.test(x.id || "") || list.findIndex((y) => y.id === x.id) !== i) bad.push(`${x.id} is not a good id, or it is there twice`); });
  for (const p of places) {
    if (!p.name || !p.addr || !PLACE_KINDS.includes(p.kind)) bad.push(`${p.id} needs a name, an address and a kind (${PLACE_KINDS.join(", ")})`);
    if (!(p.lat > CITY.south && p.lat < CITY.north && p.lng > CITY.west && p.lng < CITY.east)) bad.push(`${p.id} is not in the city of Córdoba, Argentina`);
    if (p.url !== undefined && !web(p.url)) bad.push(`${p.id}: its page is not an address of the web: ${p.url}`);
    if (p.fee !== undefined && !["free", "paid"].includes(p.fee)) bad.push(`${p.id}: a fee is free or paid`);
    if (p.freeDays !== undefined && (p.fee !== "paid" || !Array.isArray(p.freeDays) || !p.freeDays.length || p.freeDays.some((d) => !Number.isInteger(d) || d < 0 || d > 6))) bad.push(`${p.id}: freeDays are days of the week, from 0, Sunday, to 6, at a place that charges`);
    if (p.note && !both(p.note)) bad.push(`${p.id}: its note needs both languages`);
    for (const h of p.hours || []) if (!h.at || !h.until || !h.days) bad.push(`${p.id}: its hours need the days, and when it opens and closes`); else rule(h, p.id, bad);
    for (const k of ["always", "play"]) if (p[k] !== undefined && p[k] !== true) bad.push(`${p.id}: ${k} is true, or it is not there`);
    if (p.always && p.hours) bad.push(`${p.id} is always open, so it has no hours`);
    source(p.source, p.id, bad);
    if (p.also !== undefined) source(p.also, p.id, bad);
    // A database of places says that a door exists, and not that the food is worth the walk. The coffee shops were the first choice of the owner.
    if (LAYERS.comida.includes(p.kind) && p.kind !== "cafe" && /overturemaps\.org/.test((p.source || {}).url)) bad.push(`${p.id}: a place to eat needs a guide, a news note, a contest or the city as its source`);
  }
  for (const a of activities) {
    if (!both(a.title) || (a.about && !both(a.about))) bad.push(`${a.id} needs its texts in both languages`);
    if (!KINDS.includes(a.kind)) bad.push(`${a.id} needs a kind (${KINDS.join(", ")})`);
    if (!ids.has(a.place)) bad.push(`${a.id} is at a place that is not on the map: ${a.place}`);
    if (!a.when || !a.when.length) bad.push(`${a.id} does not say when`);
    if (a.price !== undefined && !(Number.isInteger(a.price) && a.price >= 0)) bad.push(`${a.id}: a price is a whole number of pesos, and 0 is free`);
    if (a.age !== undefined && !(Number.isInteger(a.age) && a.age > 0 && a.age < 100)) bad.push(`${a.id}: an age is a whole number of years`);
    (a.when || []).forEach((w) => rule(w, a.id, bad));
    source(a.source, a.id, bad);
  }
  for (const r of routes) {
    if (!both(r.title) || !both(r.why)) bad.push(`${r.id} needs its texts in both languages`);
    if (!HOUR.test(r.start || "") || !r.stops || r.stops.length < 2) bad.push(`${r.id} needs a time to start and two stops or more`);
    if (!/^#[0-9a-f]{6}$/i.test(r.color || "")) bad.push(`${r.id} needs a colour like #0b6b78`);
    rule(r.when, r.id, bad);
    for (const s of r.stops || []) {
      if (!ids.has(s.place)) bad.push(`${r.id} stops at a place that is not on the map: ${s.place}`);
      if (s.activity && (!acts.has(s.activity) || acts.get(s.activity).place !== s.place)) bad.push(`${r.id}: the activity ${s.activity} is not at ${s.place}`);
      if (!Number.isInteger(s.stay) || s.stay < 1) bad.push(`${r.id}: a stay is a whole number of minutes`);
      if (s.at && !HOUR.test(s.at)) bad.push(`${r.id}: ${s.at} is not a time`);
    }
  }
  if (sources) lists(sources, bad);
  return bad;
}

// What the walks depend on. When it changes, walks.js runs again.
const stamp = ({ places, routes }) => crypto.createHash("sha1").update(JSON.stringify([places.map((p) => [p.id, p.lat, p.lng]), routes.map((r) => r.stops.map((s) => s.place))])).digest("hex").slice(0, 12);

function load() {
  const all = { places: read("places.json"), activities: read("activities.json"), routes: read("routes.json"), sources: read("sources.json") };
  const bad = problems(all);
  if (bad.length) throw new Error("Córdoba Cultural: " + bad.join("\n  "));
  return all;
}

module.exports = { load, problems, stamp, LAYERS };
