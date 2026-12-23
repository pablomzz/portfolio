// node refresh/kit/portfolio.js <folder of the kit> <folder of the portfolio> <writes.json> [spanish.json]
// node refresh/kit/portfolio.js --self-test
// Compares the five collections of the kit's page with their copies in the Live portfolio, and writes the list for db_write.
// Each folder holds what db_list saved: news.txt, resources.txt, roles.txt, checks.txt and sources.txt.
// The portfolio shows the kit in two languages, so a document there also has "es": the Spanish of its notes. Each Spanish
// text has a mark of the English one: { "why": ["88 A free course ", "Un curso..."] }. When the English changes, the mark no
// longer fits. The page then shows the English, and this script asks for new Spanish in writes.json.missing.json.
// Fill that file in, and give it as spanish.json: { "news/<id>": { "why": "the Spanish text" } }.
const fs = require("fs");
const path = require("path");

const TEXTS = { news: ["why"], resources: ["why", "a", "w"], roles: ["where", "asks"], checks: ["note"], sources: ["note"] };
const LONGEST = { checks: 200, sources: 300 };   // the page cuts a longer note
// apps/portfolio/inside.js makes the same mark.
const mark = (x) => { const s = [].concat(x).join("\n"); return `${s.length} ${s.slice(0, 14)}`; };

const sorted = (x) => (Array.isArray(x) ? x.map(sorted) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x);
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const isText = (t) => typeof t === "string" && t.trim() !== "";
const fits = (from, to, list) => (Array.isArray(from) ? Array.isArray(to) && to.length === from.length && to.every(isText) : isText(to) && to.length <= (LONGEST[list] || Infinity));

function compare(kit, copy, spanish = {}) {
  const ops = [], missing = {}, wrong = [];
  for (const [list, fields] of Object.entries(TEXTS)) {
    const have = new Map(copy[list].map((r) => [r.id, r]));
    for (const { id, data } of kit[list]) {
      const at = `${list}/${id}`, was = have.get(id), old = (was && was.data.es) || {}, es = {};
      for (const f of fields.filter((k) => data[k] && data[k].length)) {
        const given = spanish[at] && spanish[at][f];
        if (given !== undefined && fits(data[f], given, list)) { es[f] = [mark(data[f]), given]; continue; }
        if (given !== undefined) wrong.push(`${at} ${f}: empty, too long, or not the same number of lines`);
        if (old[f] && old[f][0] === mark(data[f])) es[f] = old[f];
        else (missing[at] = missing[at] || {})[f] = data[f];
      }
      const next = Object.keys(es).length ? { ...data, es } : data;
      if (!was || !same(next, was.data)) ops.push({ op: "set", path: `reinvention-kit-${at}`, data: next, ...(was ? { ifVersion: was.version } : {}) });
    }
  }
  return { ops, missing, wrong };
}

function read(folder) {
  return Object.fromEntries(Object.keys(TEXTS).map((list) => {
    const lines = fs.readFileSync(path.join(folder, `${list}.txt`), "utf8").split("\n").filter((l) => l.trim().startsWith("{")).map((l) => JSON.parse(l));
    return [list, lines.filter((r) => r.id && r.data).map(({ id, data, version }) => ({ id, data, version }))];
  }));
}

function selfTest() {
  const none = { news: [], resources: [], roles: [], checks: [], sources: [] };
  const kit = { ...none, news: [{ id: "a", version: 3, data: { title: "T", why: "A free course." } }], roles: [{ id: "r", version: 1, data: { where: "London", asks: ["One.", "Two."] } }] };
  const es = { "news/a": { why: "Un curso gratuito." }, "roles/r": { where: "Londres", asks: ["Uno.", "Dos."] } };
  const first = compare(kit, none), second = compare(kit, none, es);
  const copy = { ...none, news: [{ id: "a", version: 7, data: second.ops[0].data }], roles: [{ id: "r", version: 7, data: second.ops[1].data }] };
  const changed = { ...kit, news: [{ id: "a", version: 4, data: { title: "T", why: "A course that costs 20 USD." } }] };
  const later = compare(changed, copy);
  const tests = [
    ["a new document goes in, and its Spanish is asked for", first.ops.length === 2 && !first.ops[0].data.es && first.missing["news/a"].why === "A free course."],
    ["the Spanish goes in with its mark", second.ops[0].data.es.why[0] === mark("A free course.") && second.ops[1].data.es.asks[1][1] === "Dos." && !Object.keys(second.missing).length],
    ["nothing to write when both are the same", compare(kit, copy).ops.length === 0],
    ["a changed text loses its old Spanish, and the version goes along", later.ops.length === 1 && !later.ops[0].data.es && later.ops[0].ifVersion === 7 && !!later.missing["news/a"]],
    ["a list with a line too few is refused", compare(kit, none, { "roles/r": { asks: ["Uno."] } }).wrong.length === 1],
  ];
  for (const [name, ok] of tests) if (!ok) console.log(`FAIL ${name}`);
  const bad = tests.filter(([, ok]) => !ok).length;
  console.log(bad ? `kit portfolio self-test: ${bad} failed` : "kit portfolio self-test: ok");
  return bad ? 1 : 0;
}

function main([kit, copy, out, spanish]) {
  if (kit === "--self-test") return selfTest();
  if (!out) { console.error("usage: node refresh/kit/portfolio.js <folder of the kit> <folder of the portfolio> <writes.json> [spanish.json]"); return 2; }
  const { ops, missing, wrong } = compare(read(kit), read(copy), spanish ? JSON.parse(fs.readFileSync(spanish, "utf8")) : {});
  fs.writeFileSync(out, JSON.stringify(ops, null, 1) + "\n");
  fs.writeFileSync(out + ".missing.json", JSON.stringify(missing, null, 1) + "\n");
  wrong.forEach((w) => console.log("not used: " + w));
  console.log(`${ops.length} documents to write, ${Object.keys(missing).length} without Spanish`);
  return wrong.length ? 1 : 0;
}

module.exports = { compare, mark };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
