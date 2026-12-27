// node refresh/kit/portfolio.js <folder with the saved collections> <checked.json> <writes.json> [spanish.json]
// node refresh/kit/portfolio.js --self-test
// Takes the list that check-batch.js made, and writes the list for db_write in the Live portfolio, where the name of each collection
// starts with "reinvention-kit-". The folder holds what db_list saved: news.txt, resources.txt, roles.txt, checks.txt and sources.txt.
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

// The documents as they will be after the list, in English only.
function after(now, list) {
  const next = Object.fromEntries(Object.keys(TEXTS).map((name) => [name, new Map(now[name].map(({ id, data }) => [id, Object.fromEntries(Object.entries(data).filter(([k]) => k !== "es"))]))]));
  for (const { op, path: at, data } of list) {
    const [name, id] = at.split("/");
    if (!next[name] || !["set", "update"].includes(op) || (op === "update" && !next[name].has(id))) throw new Error(`this list has a write that a refresh does not make: ${op} ${at}`);
    next[name].set(id, op === "update" ? { ...next[name].get(id), ...data } : data);
  }
  return Object.fromEntries(Object.entries(next).map(([name, docs]) => [name, [...docs].map(([id, data]) => ({ id, data }))]));
}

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
  const run = (list, more) => compare(after(copy, list), copy, more), closed = run([{ op: "update", path: "roles/r", data: { open: "closed" }, ifVersion: 7 }]), throws = (list) => { try { run(list); return false; } catch { return true; } };
  const added = run([{ op: "set", path: "checks/FND-01", data: { ok: false, note: "The page moved." } }], { "checks/FND-01": { note: "La página se mudó." } });
  const tests = [
    ["a new document goes in, and its Spanish is asked for", first.ops.length === 2 && !first.ops[0].data.es && first.missing["news/a"].why === "A free course."],
    ["the Spanish goes in with its mark", second.ops[0].data.es.why[0] === mark("A free course.") && second.ops[1].data.es.asks[1][1] === "Dos." && !Object.keys(second.missing).length],
    ["nothing to write when both are the same", compare(kit, copy).ops.length === 0],
    ["a changed text loses its old Spanish, and the version goes along", later.ops.length === 1 && !later.ops[0].data.es && later.ops[0].ifVersion === 7 && !!later.missing["news/a"]],
    ["an empty list changes nothing", run([]).ops.length === 0 && !Object.keys(run([]).missing).length],
    ["a change of one field keeps the others and their Spanish, and names the version", closed.ops.length === 1 && closed.ops[0].path === "reinvention-kit-roles/r" && closed.ops[0].ifVersion === 7 && closed.ops[0].data.open === "closed" && closed.ops[0].data.where === "London" && closed.ops[0].data.es.where[1] === "Londres"],
    ["a new document goes in with its Spanish", added.ops.length === 1 && added.ops[0].data.es.note[1] === "La página se mudó." && !added.ops[0].ifVersion && !Object.keys(added.missing).length],
    ["a delete, another collection, or a change of what is not there stops", throws([{ op: "delete", path: "news/a" }]) && throws([{ op: "set", path: "backlog/a", data: {} }]) && throws([{ op: "update", path: "news/z", data: {} }])],
    ["a list with a line too few is refused", compare(kit, none, { "roles/r": { asks: ["Uno."] } }).wrong.length === 1],
  ];
  for (const [name, ok] of tests) if (!ok) console.log(`FAIL ${name}`);
  const bad = tests.filter(([, ok]) => !ok).length;
  console.log(bad ? `kit portfolio self-test: ${bad} failed` : "kit portfolio self-test: ok");
  return bad ? 1 : 0;
}

function main([folder, list, out, spanish]) {
  if (folder === "--self-test") return selfTest();
  if (!out) { console.error("usage: node refresh/kit/portfolio.js <folder with the saved collections> <checked.json> <writes.json> [spanish.json]"); return 2; }
  const now = read(folder), file = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
  const { ops, missing, wrong } = compare(after(now, file(list)), now, spanish ? file(spanish) : {});
  fs.writeFileSync(out, JSON.stringify(ops, null, 1) + "\n");
  fs.writeFileSync(out + ".missing.json", JSON.stringify(missing, null, 1) + "\n");
  wrong.forEach((w) => console.log("not used: " + w));
  console.log(`${ops.length} documents to write, ${Object.keys(missing).length} without Spanish`);
  return wrong.length ? 1 : 0;
}

module.exports = { after, compare, mark };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
