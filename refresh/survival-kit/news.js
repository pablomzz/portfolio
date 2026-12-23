// node refresh/survival-kit/news.js                          checks apps/survival-kit/source/news.json
// node refresh/survival-kit/news.js --add new.json           adds items, newest first, and updates the count and the month on the page
// node refresh/survival-kit/news.js --drop "<title>"         takes one item out, for a link that is gone
// node refresh/survival-kit/news.js --self-test
// An item is [region, theme, place, day, title, text, [[source, link], ...]]. The page's script reads that order.
// The page and its list are in Spanish and use inclusive language. A script cannot judge that, so it only points at common masculine plurals.
const fs = require("fs");
const path = require("path");

const source = path.join(__dirname, "..", "..", "apps", "survival-kit", "source");
const LIST = path.join(source, "news.json"), PAGE = path.join(source, "page.html");
const REGIONS = ["cba", "arg", "lat", "mun"], THEMES = ["energia", "monte", "agua", "comida", "comunidad", "salud", "movilidad"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// The owner chose community, cooperative, public and independent media.
const LEFT_OUT = /derechadiario/i;
const MASCULINE = /\b(los|todos los|muchos|algunos) (vecinos|trabajadores|científicos|investigadores|productores|alumnos|niños|ciudadanos|voluntarios|médicos|bomberos|agricultores|socios|chicos)\b(?! y | o )/i;
const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, " ").trim();

function problems(list, today) {
  const out = [], titles = new Map();
  list.forEach((n, i) => {
    const name = `item ${i + 1} (${Array.isArray(n) && n[4] ? n[4] : "no title"})`;
    const say = (what) => out.push(`${name}: ${what}`);
    if (!Array.isArray(n) || n.length !== 7 || n.slice(0, 6).some((x) => typeof x !== "string" || !x.trim()) || !Array.isArray(n[6]) || !n[6].length) return say("an item has seven parts, and each one has a value");
    const [region, theme, , day, title, text, sources] = n;
    if (!REGIONS.includes(region)) say("the region is not known");
    if (!THEMES.includes(theme)) say("the theme is not known");
    if (!/^\d{4}-\d\d(-\d\d)?$/.test(day) || day > today) say("the day is not a past day");
    if (title.length > 90 || text.length > 320) say("the title or the text is too long");
    if (titles.has(plain(title))) say(`the same title as ${titles.get(plain(title))}`);
    titles.set(plain(title), name);
    for (const [who, url] of sources) {
      if (!who || !/^https:\/\/[^\s/]+\.[^\s]+$/.test(url || "")) say("a source has a name and an https link");
      if (LEFT_OUT.test(who + url)) say(`the owner leaves out ${who}`);
    }
    if (i && list[i - 1][3] < day) say("newer than the item before it; the list goes from new to old");
  });
  return out;
}

const words = (list) => list.filter((n) => MASCULINE.test(n[4] + " " + n[5])).map((n) => `${n[4]}: "${(n[4] + " " + n[5]).match(MASCULINE)[0]}"`);

function onPage(page, count, today) {
  const month = `${MONTHS[Number(today.slice(5, 7)) - 1]} de ${today.slice(0, 4)}`;
  const swap = (text, find, put) => {
    if ((text.match(new RegExp(find.source, "g")) || []).length !== 1) throw new Error(`the page has no single place for ${find}`);
    return text.replace(find, put);
  };
  return swap(swap(page, /Acá hay \d+ noticias reales/, `Acá hay ${count} noticias reales`), /Noticias revisadas en [a-z]+ de \d{4}/, `Noticias revisadas en ${month}`);
}

const save = (list) => fs.writeFileSync(LIST, "[\n" + list.map((n) => " " + JSON.stringify(n)).join(",\n") + "\n]\n");

function selfTest() {
  const one = (more = {}) => { const n = ["cba", "agua", "Córdoba", "2026-12-01", "Un título", "Un texto.", [["Medio", "https://example.com/a"]]]; Object.entries(more).forEach(([k, v]) => { n[k] = v; }); return n; };
  const cases = [
    ["a good item passes", [one()], null], ["an unknown theme fails", [one({ 1: "deportes" })], /theme/], ["a future day fails", [one({ 3: "2027-01-01" })], /past day/],
    ["the same title fails", [one(), one({ 6: [["Medio", "https://example.com/b"]] })], /same title/], ["an old item first fails", [one({ 3: "2026-11-01" }), one({ 4: "Otro", 6: [["Medio", "https://example.com/b"]] })], /new to old/],
    ["the outlet that the owner leaves out fails", [one({ 6: [["X", "https://" + "derechadiario.example/a"]] })], /leaves out/], ["an http link fails", [one({ 6: [["Medio", "http://example.com/a"]] })], /https link/],
  ];
  const bad = cases.filter(([name, list, want]) => {
    const found = problems(list, "2026-12-22");
    const ok = want ? found.some((p) => want.test(p)) : !found.length;
    if (!ok) console.log(`SELF-TEST ${name}: got ${JSON.stringify(found)}`);
    return !ok;
  });
  const page = onPage("Acá hay 1 noticias reales. Noticias revisadas en mayo de 2026.", 7, "2026-12-22");
  if (page !== "Acá hay 7 noticias reales. Noticias revisadas en diciembre de 2026.") bad.push(["the page's count"]);
  if (!words([one({ 5: "Los vecinos plantan." })]).length || words([one({ 5: "Vecinas y vecinos plantan." })]).length) bad.push(["the word hint"]);
  console.log(bad.length ? `good news self-test: ${bad.length} failed` : `good news self-test: ${cases.length + 2} cases ok`);
  return bad.length ? 1 : 0;
}

function main([what, value]) {
  if (what === "--self-test") return selfTest();
  const today = new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" });
  let list = JSON.parse(fs.readFileSync(LIST, "utf8")), page = fs.readFileSync(PAGE, "utf8");
  if (what === "--add") {
    const added = JSON.parse(fs.readFileSync(value, "utf8")), have = new Set(list.flatMap((n) => n[6].map(([, url]) => url)));
    // One article can hold several stories, so a link that is on the page already is something to look at and not an error.
    added.filter((n) => n[6].some(([, url]) => have.has(url))).forEach((n) => console.log(`LOOK the page already links the source of "${n[4]}"`));
    list = [...added, ...list].sort((a, b) => b[3].localeCompare(a[3]));
  }
  if (what === "--drop") {
    const left = list.filter((n) => n[4] !== value);
    if (left.length !== list.length - 1) { console.log(`good news: ${list.length - left.length} items have that title`); return 1; }
    list = left;
  }
  const found = problems(list, today);
  if (!what && !page.includes(`Acá hay ${list.length} noticias reales`)) found.push("the page gives another count of news");
  found.forEach((p) => console.log("NEWS " + p));
  words(list).forEach((w) => console.log("LOOK at the inclusive wording: " + w));
  if (!found.length && what) { save(list); fs.writeFileSync(PAGE, onPage(page, list.length, today)); }
  console.log(found.length ? `good news: ${found.length} problem(s)${what ? ", nothing was changed" : ""}` : `good news: ok, ${list.length} items, the newest from ${list[0][3]}`);
  return found.length ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
