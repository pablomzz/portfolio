// node apps/cordoba-cultural/data-test.js   the rules of data.js, each with a wrong entry that must stop the build, and then the real data
const fs = require("fs");
const path = require("path");
const { load, problems, LAYERS } = require("./data.js");
const museums = require("../noche-de-los-museos/hours.js");

const source = { name: "A page", url: "https://example.com/a", read: "2026-12-28" }, text = { es: "Hola", en: "Hello" };
const good = () => ({
  places: [{ id: "one", name: "One", kind: "cafe", addr: "Street 1", lat: -31.42, lng: -64.18, source: { ...source } }, { id: "two", name: "Two", kind: "cine", addr: "Street 2", lat: -31.41, lng: -64.19, source: { ...source } }],
  activities: [{ id: "film", kind: "cine", place: "two", title: text, when: [{ on: "2027-01-14", at: "19:00" }], source: { ...source } }],
  routes: [{ id: "walk", color: "#0b6b78", title: text, why: text, when: { days: [4] }, start: "18:00", stops: [{ place: "one", stay: 30 }, { place: "two", stay: 90, activity: "film", at: "19:00" }] }],
  sources: { sites: [{ name: "A page", url: "https://example.com/" }], accounts: [{ group: text, names: ["a.name_1"] }] },
});
const with_ = (change) => { const d = good(); change(d); return problems(d).length; };
const cases = [
  ["good data passes", with_(() => {}) === 0],
  ["a place in Villa Carlos Paz stops the build", with_((d) => { d.places[0].lat = -31.424; d.places[0].lng = -64.497; }) > 0],
  ["a place in Córdoba, Spain, stops the build", with_((d) => { d.places[0].lat = 37.88; d.places[0].lng = -4.78; }) > 0],
  ["a source of Spain stops the build", ["https://cordoba.es/agenda", "https://www.artencordoba.com/x", "https://conciertos.club/cordoba"].every((url) => with_((d) => { d.activities[0].source.url = url; }) > 0)],
  ["a page in Spanish of Argentina is no source of Spain", with_((d) => { d.activities[0].source.url = "https://docta.ar/es/eventos"; }) === 0],
  ["no source, no name or no day of reading stops the build", with_((d) => { delete d.activities[0].source; }) > 0 && with_((d) => { d.activities[0].source.name = ""; }) > 0 && with_((d) => { delete d.activities[0].source.read; }) > 0],
  ["a text in one language stops the build", with_((d) => { d.activities[0].title = { es: "Hola" }; }) > 0],
  ["a day that does not exist stops the build", with_((d) => { d.activities[0].when = [{ on: "2027-02-30" }]; }) > 0],
  ["an hour that does not exist stops the build", with_((d) => { d.activities[0].when[0].at = "24:30"; }) > 0],
  ["a season that ends before it starts stops the build", with_((d) => { d.activities[0].when = [{ from: "2027-02-01", to: "2027-01-01" }]; }) > 0],
  ["an activity or a route at a place that is not on the map stops the build", with_((d) => { d.activities[0].place = "three"; }) > 0 && with_((d) => { d.routes[0].stops[0].place = "three"; }) > 0],
  ["a route with an activity that is gone stops the build", with_((d) => { d.activities = []; }) > 0],
  ["two entries with one id stop the build", with_((d) => { d.places[1].id = "one"; }) > 0],
  ["an address that is a script, or that closes its attribute, stops the build", ["javascript:alert(1)", 'https://a.b/"onclick="x', "", "a.b"].every((url) => with_((d) => { d.places[0].url = url; }) > 0 && with_((d) => { d.activities[0].source.url = url; }) > 0 && with_((d) => { d.sources.sites[0].url = url; }) > 0)],
  ["a colour, a fee or the name of an account that is something else stops the build", with_((d) => { d.routes[0].color = '#fff"><img src=x>'; }) > 0 && with_((d) => { d.places[0].fee = "maybe"; }) > 0 && with_((d) => { d.sources.accounts[0].names = ["a/b"]; }) > 0],
  ["an age that is no number, or holidays with no days, stops the build", with_((d) => { d.activities[0].age = "18"; }) > 0 && with_((d) => { d.activities[0].when[0].holidays = true; }) > 0 && with_((d) => { d.activities[0].age = 18; d.activities[0].when = [{ days: [6], at: "17:00", holidays: true }]; }) === 0],
  ["a stop with no minutes stops the build", with_((d) => { delete d.routes[0].stops[0].stay; }) > 0],
  ["an hour that ends before it starts stops the build", with_((d) => { d.places[0].hours = [{ days: [1], at: "20:00", until: "09:00" }]; }) > 0],
  ["a place to eat that only a database of places knows stops the build", with_((d) => { d.places[0].kind = "lomito"; d.places[0].source.url = "https://overturemaps.org/"; }) > 0 && with_((d) => { d.places[0].kind = "lomito"; }) === 0],
  ["a second source follows the same rules as the first", with_((d) => { d.places[0].also = { ...source, read: "" }; }) > 0 && with_((d) => { d.places[0].also = { ...source }; }) === 0],
  ["a place that is always open and has hours stops the build", with_((d) => { d.places[0].always = true; d.places[0].hours = [{ days: [1], at: "08:00", until: "20:00" }]; }) > 0],
  ["the page has the same kinds in the same layers", (() => { const m = /^const LAYER=(\{.*\});$/m.exec(fs.readFileSync(path.join(__dirname, "source", "index.html"), "utf8")); return Boolean(m) && JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(m[1])).map(([k, l]) => [k, l.kinds]))) === JSON.stringify(LAYERS); })()],
  ["the map of the museums copies the days and the hours of a museum, and a museum with no hours has none there", (() => { const t = museums.table([{ id: "mmau", source, hours: [{ days: [6, 0], at: "14:00", until: "20:00" }] }, { id: "muci", source }]); return JSON.stringify(t) === '{"79":{"id":"mmau","read":"2026-12-28","h":[[[6,0],840,1200]]}}'; })()],
  ["the map of the museums has the hours of source/places.json: after a change, run node apps/noche-de-los-museos/hours.js", museums.same()],
  ["each museum that is on both maps is in the same place on both", museums.apart().length === 0],
];
const failed = cases.filter(([, ok]) => !ok);
failed.forEach(([name]) => console.log("CÓRDOBA data test failed: " + name));
const all = load();
console.log(`Córdoba Cultural data: ${cases.length - failed.length}/${cases.length} ok; ${all.places.length} places, ${all.activities.length} activities and ${all.routes.length} routes are sound`);
process.exitCode = failed.length ? 1 : 0;
