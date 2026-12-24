// node tools/pack-edit.js <edits.json> [--dry-run]
// Rewrites pack text by JSON path (CLAUDE.md: many pack strings repeat, so never by string match).
// <edits.json> is a list of {"pack": "aen", "path": "weeks[5].build", "value": "..."}. A path is keys and
// [indexes]: "prep.2.connect", "parts[0].tracks[2][1]", "weeks[11].target[0]". The path must already exist,
// unless the edit says "add": true, which may add one new key to an object that exists. A value may be a string,
// a number, an array or an object. Each pack is written back in its own format (two spaces, a final newline).
// --dry-run prints the changes and writes nothing. Exits 1, and writes nothing, if any edit is refused.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const packFile = (id) => path.join(root, "apps", "kit", "src", "packs", id + ".json");

function parsePath(p) {
  const keys = [];
  for (const m of p.matchAll(/([^.[\]]+)|\[(\d+)\]/g)) keys.push(m[2] !== undefined ? +m[2] : m[1]);
  return keys;
}

// The edits applied to the packs they name, or the reasons they were refused.
function apply(edits, read) {
  const packs = {};
  const refused = [];
  const changes = [];
  edits.forEach((e, i) => {
    if (!e || typeof e.pack !== "string" || typeof e.path !== "string" || !("value" in e)) {
      refused.push(`edit ${i}: needs pack, path and value`);
      return;
    }
    if (!/^[a-z]+$/.test(e.pack)) { refused.push(`edit ${i}: ${e.pack} is not a pack name`); return; }
    if (!packs[e.pack]) {
      try { packs[e.pack] = read(e.pack); } catch (err) { refused.push(`edit ${i}: no pack ${e.pack}`); return; }
    }
    const keys = parsePath(e.path);
    let node = packs[e.pack];
    for (const k of keys.slice(0, -1)) {
      node = node == null ? undefined : node[k];
    }
    const last = keys[keys.length - 1];
    if (node == null || typeof node !== "object") { refused.push(`edit ${i}: ${e.pack} ${e.path}: the parent does not exist`); return; }
    const own = Array.isArray(node) ? Number.isInteger(last) && last < node.length : Object.prototype.hasOwnProperty.call(node, last);
    if (!own && !(e.add && !Array.isArray(node))) { refused.push(`edit ${i}: ${e.pack} ${e.path}: no such path (use "add": true for a new key)`); return; }
    changes.push(`${e.pack} ${e.path}: ${JSON.stringify(node[last] === undefined ? null : node[last]).slice(0, 70)} -> ${JSON.stringify(e.value).slice(0, 70)}`);
    node[last] = e.value;
  });
  return { packs, refused, changes };
}

function selfTest() {
  const base = () => ({ weeks: [{ build: "a", target: ["x", "y"] }], prep: { 2: { connect: "c" } } });
  const bad = [];
  let n = 0;
  const ok = (c, msg) => { n++; if (!c) bad.push(msg); };
  let r = apply([{ pack: "p", path: "weeks[0].target[1]", value: "z" }, { pack: "p", path: "prep.2.connect", value: "d" }], base);
  ok(!r.refused.length && r.packs.p.weeks[0].target[1] === "z" && r.packs.p.prep[2].connect === "d", "a path edit failed");
  r = apply([{ pack: "p", path: "weeks[0].crs", value: { m: 10 } }], base);
  ok(r.refused.length === 1, "a new key passed without add");
  r = apply([{ pack: "p", path: "weeks[0].crs", value: { m: 10 }, add: true }], base);
  ok(!r.refused.length && r.packs.p.weeks[0].crs.m === 10, "add failed");
  r = apply([{ pack: "p", path: "weeks[3].build", value: "q" }], base);
  ok(r.refused.length === 1, "a missing week passed");
  r = apply([{ pack: "p", path: "weeks[0].target[5]", value: "q", add: true }], base);
  ok(r.refused.length === 1, "add grew an array");
  r = apply([{ pack: "p", path: "weeks.length", value: 0 }], base);
  ok(r.refused.length === 1, "an inherited key (length) passed");
  r = apply([{ pack: "../../package", path: "weeks[0].build", value: "x" }], base);
  ok(r.refused.length === 1, "a pack name outside apps/kit/src/packs passed");
  bad.forEach((b) => console.log("PACK-EDIT self-test " + b));
  console.log(bad.length ? `pack-edit self-test: ${bad.length} failure(s)` : `pack-edit self-test: ${n} cases ok`);
  return bad.length === 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    process.exitCode = selfTest() ? 0 : 1;
  } else {
    const file = args.find((a) => !a.startsWith("--"));
    if (!file) { console.log("usage: node tools/pack-edit.js <edits.json> [--dry-run]"); process.exit(1); }
    const edits = JSON.parse(fs.readFileSync(file, "utf8"));
    const { packs, refused, changes } = apply(edits, (id) => JSON.parse(fs.readFileSync(packFile(id), "utf8")));
    changes.forEach((c) => console.log("  " + c));
    refused.forEach((r) => console.log("REFUSED " + r));
    if (refused.length) {
      console.log(`pack edit: ${refused.length} refused, nothing written`);
      process.exitCode = 1;
    } else if (args.includes("--dry-run")) {
      console.log(`pack edit: ${changes.length} change(s), dry run, nothing written`);
    } else {
      for (const id of Object.keys(packs)) fs.writeFileSync(packFile(id), JSON.stringify(packs[id], null, 2) + "\n");
      console.log(`pack edit: ${changes.length} change(s) in ${Object.keys(packs).length} pack(s)`);
    }
  }
}

module.exports = { apply, parsePath };
