// node tools/cases.js <project folder> [name]   runs apps/<id>/cases.json, for example: node tools/cases.js apps/lo-justo
// node tools/cases.js --self-test
// A case is one fact that must hold for the person who uses the page. It has a name, and one of these:
//   run + want      code that runs in the page's own scripts, and the value that it must give;
//   file + find     a pattern that must be in a text of the project (or + never: one that must not be there);
//   file + order    patterns that must come in this order in the text, for example 107 before anything else.
// A case can have find, never and order together. "after" starts the reading at a text, and "within" ends it. "file" can be a folder.
// A page that is made from parts names its build: "built": {"script": "build.js", "page": "index.html"}. With no page, the build makes one file.
// "page" in a case names another page of the project, with a context of its own. "before" is a script that runs first, for
// example to fix the dice. "known" holds defects that are still open, in the form of a case with "since" and "harm". They
// do not turn the run red. The run says when one of them holds, and then it moves to "cases". A known defect in a text
// needs "find" or "order" with the right text, because the wrong words can also go away in a wrong repair. "decided" holds
// the owner's word on it, and the list of what waits leaves it out. "gone" says why
// a text can only go away.
// "stops" lists the errors that the stand-in causes when a page loads. Any other error turns the run red.
// `from` names the real mistake that made the case, and `source` says where an expected value comes from.
// The expected values are worked out by hand, or come from a source. They are never copied from the page.
// No browser is needed: the scripts run in a node context with a stand-in for the page. That context is no jail. It runs
// only pages of this repository, and a person reviews those. So this tests the rules
// and the numbers. The smoke test of the project tests the screen.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const vm = require("vm");

// Something that accepts any use and gives itself back, in place of the parts of a browser.
function standIn() {
  const any = new Proxy(function () {}, {
    get: (_, key) => (key === Symbol.toPrimitive ? () => "" : key === Symbol.iterator ? function* () {} : key === "length" ? 0 : key === "toString" ? () => "" : any),
    apply: () => any, construct: () => any, set: () => true, has: () => true, deleteProperty: () => true,
  });
  return any;
}

// The inline scripts of a page, or a script file, in one context. An error in the drawing part of a script does not
// matter, because its functions exist by then. A case that needs a missing one fails by itself.
// Some pages keep every function in one closure or block. A door is put in there, so that a case runs inside it.
const CLOSURE = /\(function\s*\(\)\s*\{\s*["']use strict["'];|^\s*(?:\(function\s*\(\)\s*)?\{/;
function load(files, before = "") {
  const any = standIn(), saved = new Map();
  const box = { document: any, navigator: { language: "en" }, location: { hash: "", search: "", href: "https://example.invalid/" }, history: any, claude: any,
    localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: (k) => saved.delete(k) },
    console: { log() {}, warn() {}, error() {}, assert() {} }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, clearInterval() {}, requestAnimationFrame: () => 0,
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 800, fetch: () => new Promise(() => {}),
    URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, MutationObserver: any, ResizeObserver: any, IntersectionObserver: any, Event: any, CustomEvent: any, HTMLElement: any, Audio: any, AudioContext: any, scrollTo() {}, L: any, FormData: any, Notification: any, indexedDB: any, scrollY: 0, performance, devicePixelRatio: 1, getComputedStyle: () => any, crypto: globalThis.crypto, atob, btoa };
  box.window = box; box.self = box; box.globalThis = box; box.top = box; box.parent = box;
  const context = vm.createContext(box), errors = [];
  vm.runInContext(before, context);
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const scripts = file.endsWith(".js") ? [text] : [...text.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)].filter((m) => !/type="?(application|text\/(plain|x-))/i.test(m[1])).map((m) => m[2]);
    for (const s of scripts) { try { vm.runInContext(s.replace(CLOSURE, "$& window.inClosure = (code) => eval(code);"), context, { timeout: 10000, filename: path.basename(file) }); } catch (err) { errors.push(String(err && err.message).split("\n")[0]); } }
  }
  const run = (code) => vm.runInContext(code, context, { timeout: 5000 });
  return { get: (code) => run(box.inClosure ? `inClosure(${JSON.stringify(`(${code})`)})` : `(${code})`), errors };
}

function build(folder, { script, page }, before) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "built-")), out = path.join(dir, page ? "out" : "out.html");
  try {
    execFileSync(process.execPath, [path.join(folder, script), out], { stdio: "pipe" });
    return load([page ? path.join(out, page) : out], before);
  } finally { fs.rmSync(dir, { recursive: true }); }
}

// NaN and a missing value are no result, so they do not count as null.
const plain = (v) => { try { return v === undefined ? "undefined" : JSON.parse(JSON.stringify(v, (_, x) => (typeof x === "number" && !Number.isFinite(x) ? String(x) : x))); } catch { return String(v); } };
const near = (a, b) => (typeof a === "number" && typeof b === "number" ? (Number.isInteger(b) ? a === b : Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b))) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => near(x, b[i]))
  : a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b) ? Object.keys(b).length === Object.keys(a).length && Object.keys(b).every((k) => near(a[k], b[k])) : a === b);

// A folder counts as one text, with all its pages and scripts.
const textOf = (file) => (fs.statSync(file).isDirectory() ? fs.readdirSync(file, { recursive: true }).filter((f) => /\.(html|js|json|md)$/.test(f)).sort().map((f) => fs.readFileSync(path.join(file, f), "utf8")).join(" . ") : fs.readFileSync(file, "utf8")).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

function check(c, folder, page) {
  if ("run" in c) {
    let got;
    try { got = plain(page().get(c.run)); } catch (err) { return `error: ${err.message}`; }
    return near(got, c.want) ? "" : `got ${JSON.stringify(got)}, and it must be ${JSON.stringify(c.want)}`;
  }
  let text = textOf(path.join(folder, c.file));
  if (c.after) { const at = text.indexOf(c.after); if (at < 0) return `the text "${c.after}" is not there any more, so read the case again`; text = text.slice(at, at + (c.within || 2000)); }
  const found = c.never && text.match(new RegExp(c.never, "i"));
  if (found) return `it says "${found[0]}"`;
  if (c.find && !new RegExp(c.find, "i").test(text)) return `nothing matches ${c.find}`;
  let at = -1;
  for (const p of c.order || []) {
    const next = text.search(new RegExp(p, "i"));
    if (next < 0) return `nothing matches ${p}`;
    if (next <= at) return `${p} comes too early`;
    at = next;
  }
  return "";
}

function runAll(folder, only) {
  const data = JSON.parse(fs.readFileSync(path.join(folder, "cases.json"), "utf8")), loaded = new Map();
  const pageOf = (c) => () => {
    const key = c.page || "";
    if (!loaded.has(key)) loaded.set(key, !c.page && data.built ? build(folder, data.built, data.before) : load((c.page ? [c.page] : data.pages).map((p) => path.join(folder, p)), data.before));
    return loaded.get(key);
  };
  const whole = (c) => "run" in c === "want" in c && ("run" in c || (c.file && (c.find || c.never || c.order)));
  const chosen = (list) => (list || []).filter((c) => !only || c.name.includes(only));
  const bad = [], fixed = [], list = chosen(data.cases), known = chosen(data.known);
  for (const c of list) {
    const problem = whole(c) ? check(c, folder, pageOf(c)) : "the case is not complete";
    if (problem) bad.push(`${c.name}: ${problem}`);
  }
  for (const c of known) {
    const problem = whole(c) && c.since && c.harm ? check(c, folder, pageOf(c)) : "";
    if (/is not there any more/.test(problem)) bad.push(`${c.name}: ${problem}`);
    else if (c.file && !c.find && !c.order && !c.gone) bad.push(`${c.name}: a known defect in a text needs "find" or "order" with the right text`);
    else if (!whole(c) || !c.since || !c.harm) bad.push(`${c.name}: a known defect needs a case, "since" and "harm"`);
    else if (/^error: /.test(problem)) bad.push(`${c.name}: a known defect must fail with a wrong value, and this one stops: ${problem}`);
    else if (!problem) fixed.push(c.name);
  }
  const errors = [...new Set([...loaded.values()].flatMap((l) => l.errors))].filter((e) => !(data.stops || []).includes(e));
  errors.forEach((e) => bad.push(`a script of the page stopped when it loaded: ${e}`));
  return { bad, fixed, known: known.length, count: list.length };
}

function selfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cases-"));
  const put = (cases, more) => fs.writeFileSync(path.join(dir, "cases.json"), JSON.stringify({ pages: ["p.html"], cases, ...more }));
  fs.writeFileSync(path.join(dir, "q.html"), "<script>{const DICE = [1, 6]; const roll = () => DICE[Math.floor(Math.random() * 2)]; document.querySelector('x').textContent = roll();}</script>");
  fs.writeFileSync(path.join(dir, "r.html"), "<script>const third = (n) => n / 3; nothing.here();</script>");
  const open = { name: "k", run: "half(6)", since: "261223", harm: "h" };
  fs.writeFileSync(path.join(dir, "p.html"), "<h1>Call 107 <b>first</b>, then wait</h1><script>const half = (n) => n / 2; document.querySelector('x').innerHTML = half(4);</script><script type=\"application/json\">{</script>");
  const bad = (c) => { put([c]); return runAll(dir).bad.length; };
  const tests = [
    ["a right value passes", bad({ name: "a", run: "half(6)", want: 3 }) === 0],
    ["a wrong value fails", bad({ name: "a", run: "half(6)", want: 4 }) === 1],
    ["a missing function fails", bad({ name: "a", run: "third(6)", want: 2 }) === 1],
    ["a list is compared by value", bad({ name: "a", run: "[half(1), {a: 1}]", want: [0.5, { a: 1 }] }) === 0 && bad({ name: "a", run: "[1, 2]", want: [1] }) === 1],
    ["a text is read without its tags", bad({ name: "a", file: "p.html", find: "107 first" }) === 0],
    ["a text that must not be there fails", bad({ name: "a", file: "p.html", never: "wait" }) === 1],
    ["the order counts", bad({ name: "a", file: "p.html", order: ["107", "wait"] }) === 0 && bad({ name: "a", file: "p.html", order: ["wait", "107"] }) === 1],
    ["a case with no expected value fails", bad({ name: "a", run: "half(6)" }) === 1 && bad({ name: "a", file: "p.html" }) === 1],
    ["a page that stops when it loads fails, unless its error is on the list", bad({ name: "a", page: "r.html", run: "third(6)", want: 2 }) === 1 && (put([{ name: "a", page: "r.html", run: "third(6)", want: 2 }], { stops: ["nothing is not defined"] }), runAll(dir).bad.length) === 0],
    ["a whole number must be exact", bad({ name: "a", run: "half(12800012)", want: 6400000 }) === 1 && bad({ name: "a", run: "half(1) / 3", want: 0.1666666667 }) === 0],
    ["no number is not null", bad({ name: "a", run: "half('x')", want: null }) === 1 && bad({ name: "a", run: "undefined", want: null }) === 1 && bad({ name: "a", run: "null", want: null }) === 0],
    ["a case can ask for one text and refuse another", bad({ name: "a", file: "p.html", find: "107", never: "108" }) === 0 && bad({ name: "a", file: "p.html", find: "107", never: "wait" }) === 1],
    ["a folder is one text", bad({ name: "a", file: ".", find: "Call 107" }) === 0],
    ["a case can use another page, and the inside of its block", bad({ name: "a", page: "q.html", run: "DICE.length", want: 2 }) === 0],
    ["a script that runs first can fix the dice", (put([{ name: "a", page: "q.html", run: "roll()", want: 6 }], { before: "Math.random = () => 0.9;" }), runAll(dir).bad.length) === 0],
    ["a known defect does not turn the run red", (put([], { known: [{ ...open, want: 4 }] }), runAll(dir).bad.length + runAll(dir).fixed.length) === 0],
    ["the run says when a known defect holds", (put([], { known: [{ ...open, want: 3 }] }), runAll(dir).fixed.length) === 1],
    ["a known defect in a text needs the right text", (put([], { known: [{ name: "k", file: "p.html", never: "wait", since: "261223", harm: "h" }] }), runAll(dir).bad.length) === 1],
    ["a known defect that stops with an error, or has no reason, fails", (put([], { known: [{ ...open, run: "third(6)", want: 2 }, { name: "k", run: "half(6)", want: 4 }] }), runAll(dir).bad.length) === 2],
  ];
  fs.rmSync(dir, { recursive: true });
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("CASES self-test failed: " + n));
  console.log(`cases self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return !failed.length;
}

function main([folder, only]) {
  if (folder === "--self-test") return selfTest();
  if (!folder) { console.error("usage: node tools/cases.js apps/<project>"); return false; }
  const { bad, fixed, known, count } = runAll(folder, only);
  bad.forEach((b) => console.log(`CASE ${path.basename(folder)}: ${b}`));
  fixed.forEach((n) => console.log(`FIXED ${path.basename(folder)}: "${n}" holds now. Move it from "known" to "cases" in ${folder}/cases.json.`));
  console.log(`${path.basename(folder)}: ${bad.length ? `${bad.length} problems in ` : ""}${count} cases${bad.length ? "" : " hold"}${known - fixed.length ? `, and ${known - fixed.length} known defect${known - fixed.length === 1 ? " waits" : "s wait"}` : ""}`);
  return !bad.length && count > 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
module.exports = { load, runAll, plain, near };
