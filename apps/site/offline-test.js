// node apps/site/offline-test.js   the guide without a connection: the worker of the site, against a made-up network and a made-up browser.
// At the end, the two maps when the file of their streets does not arrive.
// The files are the real ones of a build. The worker is the real sw.js. What only a browser can say is in smoke.js.
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { build, offline } = require("./build.js");
const cases = require("../../tools/cases.js");
const real = { ...require("./site.json"), offline: true };   // also when the site has it off: the recipe of ops/runbooks.md must not turn this red

const BASE = "https://example.github.io/portfolio/", ES = "projects/survival-kit/index.html", EN = "projects/survival-kit/en/index.html";
let bad = 0, good = 0;
const ok = (name, yes, more = "") => { if (yes) good += 1; else { bad += 1; console.log(`FAIL ${name} ${JSON.stringify(more).slice(0, 400)}`); } };

// The caches of a browser: names in their order, and in each one an answer for an address. "room" is how many answers still fit.
function storage() {
  const boxes = new Map(), me = { boxes, room: Infinity };
  me.api = {
    keys: async () => [...boxes.keys()],
    has: async (k) => boxes.has(k),
    delete: async (k) => boxes.delete(k),
    open: async (k) => { if (!boxes.has(k)) boxes.set(k, new Map()); const b = boxes.get(k); return { put: async (url, r) => { if (me.room-- <= 0) throw new Error("QuotaExceededError"); b.set(String(url), r.clone()); } }; },
    match: async (url, { cacheName } = {}) => { for (const [k, b] of boxes) if (!cacheName || k === cacheName) { const r = b.get(String(url)); if (r) return r.clone(); } return undefined; },
  };
  return me;
}

// One worker, as a browser starts it. net.state: "up", "down", "slow" (never answers), "ill" (a server that fails) or "busy" (429).
// net.late has the files that answer after some time, in ms.
function worker(net, store) {
  const on = {}, clock = { now: Date.UTC(2026, 11, 29, 15), waits: [], due: [] }, reg = { scope: BASE, gone: false, unregister: async () => { reg.gone = true; return true; } };
  const fetchIt = async (r, init = {}) => {
    const url = String(r.url || r); net.asked.push([url, init.cache]);
    if (net.state === "down") throw new TypeError("Failed to fetch");
    if (net.state === "slow") return new Promise(() => {});
    if (net.state === "ill" || net.state === "busy") return new Response("no", { status: net.state === "ill" ? 503 : 429 });
    const file = new URL(url).pathname.slice(new URL(BASE).pathname.length).replace(/(^|\/)$/, "$1index.html"), body = net.files[file];
    if (net.late?.[file]) await new Promise((done) => { later(done, net.late[file]); });
    return body === undefined ? new Response("none", { status: 404 }) : new Response(body);
  };
  const self = { addEventListener: (k, f) => { on[k] = f; }, skipWaiting: async () => {}, registration: reg, clients: { claim: async () => {} } };
  const FakeDate = class extends Date { static now() { return clock.now; } };
  // The waits end in the order of their time, and the clock goes along.
  const later = (f, ms) => { clock.due.push([clock.now + ms, f]); setTimeout(() => { const [at, next] = clock.due.sort((a, b) => a[0] - b[0]).shift(); clock.now = Math.max(clock.now, at); next(); }, 5); };
  const wait = (f, ms, ...more) => { clock.waits.push(ms); later(() => f(...more), ms); };
  vm.runInNewContext(net.files["sw.js"], { self, caches: store.api, fetch: fetchIt, crypto: crypto.webcrypto, URL, Response, Uint8Array, Promise, Date: FakeDate, setTimeout: wait });
  const event = async (k, more = {}) => { const waits = []; on[k]?.({ ...more, waitUntil: (p) => waits.push(p) }); await Promise.all(waits); };
  return {
    clock, reg, on,
    // Returns false when the install fails. Then the browser keeps the old worker.
    start: async () => { try { await event("install"); } catch (e) { return false; } await event("activate"); return true; },
    // "shows" is the mark of the text on the screen: the one of the site, when a test says no other.
    keep: async (lang, shows = markOf(net.files[lang === "en" ? EN : ES])) => { let said = "nothing"; await event("message", { data: { keep: lang, shows }, ports: [{ postMessage: (v) => { said = v; } }] }); return said; },
    // The text that a page gets, "the browser" when the worker leaves the request alone, or "nothing" when there is no answer.
    get: async (at, { method = "GET", base = BASE } = {}) => { let came = null; on.fetch({ request: { url: base + at, method }, respondWith: (p) => { came = p; } }); return came ? came.then((r) => (r.status === 302 ? `to ${r.headers.get("location").slice(BASE.length)}` : r.text()), () => "nothing") : "the browser"; },
  };
}

const TAG = /<script defer src="([^"]*offline\.js[^"]*)"(?: data-guide="(\w+)")?>/, markOf = (page) => TAG.exec(page)?.[2];
// A text as the build made it: the worker adds only the day of the copy, in the address of offline.js.
const bare = (page) => page.replace(/(offline\.js)\?copy=[^"]*"/, '$1"');

// The page of the guide on the screen: what the worker gives, and then its own offline.js in a stand-in for the page.
// Returns the text, the lines that say it is a copy with the place of each one, and if "saved" shows in "About this guide".
async function screen(w, at) {
  const page = await w.get(at), [, src, guide] = TAG.exec(page) || [], lines = {}, about = new Set(), heard = {};
  if (!src) return { page, lines, saved: false };
  const code = await w.get(new URL(src, BASE + at).href.slice(BASE.length)), spot = (s) => ({ after: (x) => { lines[`${s} after`] = x; }, append: (x) => { if (s.startsWith("#sobre")) { about.add(x); x.remove = () => about.delete(x); } else lines[`${s} at its end`] = x; } });
  let last = null;
  const active = { postMessage: (data, [port]) => { last = w.keep(data.keep, data.shows).then((yes) => port.onmessage({ data: yes })); } };
  class MessageChannel { constructor() { this.port1 = this.port2 = {}; } }
  const make = () => ({ style: {}, dataset: {}, parts: [], cloneNode() { return this; }, remove() {}, append(...x) { this.parts.push(...x); }, get words() { return this.textContent || this.parts.map((x) => (typeof x === "string" ? x : x.words)).join(""); } });
  vm.runInNewContext(code, { document: { documentElement: { lang: /<html[^>]* lang="([^"]*)"/.exec(page)[1] }, currentScript: { src: new URL(src, BASE + at).href, dataset: { guide } }, createElement: make, querySelector: spot, readyState: "complete" }, location: new URL(BASE + at), navigator: { serviceWorker: { ready: Promise.resolve({ active }), register: async () => {}, addEventListener: (k, f) => { heard[k] = f; } } }, MessageChannel, URL, Date, addEventListener() {} });
  for (let i = 0; i < 20 && !last; i++) await new Promise((done) => { setTimeout(done, 1); });
  await last;
  return { page, lines: Object.fromEntries(Object.entries(lines).map(([k, x]) => [k, x.words])), saved: about.size === 1 };
}

function publish(change = () => {}, more = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "offline-")), root = path.join(dir, "site");
  build(root, { config: { ...real, address: BASE, reviews: { ...real.reviews }, ...more } });
  change(root);
  const files = Object.fromEntries(fs.readdirSync(root, { recursive: true }).map(String).filter((f) => /\.(html|js|css)$/.test(f)).map((f) => [f.split(path.sep).join("/"), fs.readFileSync(path.join(root, f), "utf8")]));
  fs.rmSync(dir, { recursive: true, force: true });
  return files;
}
// The same site with one text of the Spanish guide changed, as a correction does.
const corrected = (text) => publish((root) => { const f = path.join(root, ES); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("</body>", `<p>${text}</p></body>`)); offline(root); });

// A person with an old copy, and a corrected text on the site.
async function oldCopies(one, two) {
  const net = { files: one, state: "up", asked: [] }, store = storage(), w = worker(net, store); await w.start();
  const at = async (state, page = ES) => { net.state = state; try { return await screen(w, page); } finally { net.state = "up"; } };
  const first = await at("up");
  ok("a guide from the network has no line of a copy, and says that it is saved", !Object.keys(first.lines).length && first.saved, first.lines);
  net.files = two; w.clock.now = Date.UTC(2027, 0, 9, 15);   // days after the visit
  for (const state of ["down", "slow", "ill", "busy"]) {
    w.clock.now += 60000;
    const { page, lines } = await at(state), said = Object.values(lines);
    ok(`the old copy says the day that it is from (${state})`, bare(page) === one[ES] && said.length === 4 && said.every((t) => /copia/.test(t) && t.includes("29 de diciembre de 2026")), lines);
    ok(`its line comes after the emergency button, and at the foot of the panel (${state})`, Object.keys(lines).join() === "#home .hrow after,#vhead .wrap at its end,#libM .libMbar after,#sos .wrap at its end", Object.keys(lines));
  }
  // The front page took too long, and then the guide answers in 600 ms.
  w.clock.now += 60000; net.state = "slow"; await w.get(""); net.state = "up"; net.late = { [ES]: 600 };
  const soon = await screen(w, ES); net.late = {};
  ok("a corrected guide that answers in 600 ms shows, also after a slow front page", soon.page.includes("THE CORRECTION") && !Object.keys(soon.lines).length);
  ok("a copy with another text than the screen is not called saved", soon.saved === false);
  // No space for the new copy: the old one stays, and nobody says "saved".
  store.room = 1;
  ok("with no space for the new copy the page does not say saved", await worker(net, store).start() === false && !(await screen(w, ES)).saved);
  store.room = Infinity;
  const w2 = worker(net, store); w2.clock.now = w.clock.now; await w2.start();
  net.state = "down"; const now = await screen(w2, ES), other = await screen(w2, `${ES}?instead=en`); net.state = "up";
  ok("the new copy has its own day", now.page.includes("THE CORRECTION") && Object.values(now.lines).length === 4 && Object.values(now.lines).every((t) => t.includes("9 de enero de 2027")), now.lines);
  ok("a person who asked for English reads that it is not saved, in both languages", Object.values(other.lines).length === 4 && Object.values(other.lines).every((t) => /versión en inglés/.test(t) && /English version/.test(t) && /9 de enero/.test(t)), other.lines);
  await w2.keep("en"); net.state = "down"; const en = await screen(w2, EN); net.state = "up";
  ok("the line of the English page is in English", Object.values(en.lines).length === 4 && Object.values(en.lines).every((t) => /copy/.test(t) && t.includes("9 January 2027") && !/copia/.test(t)), en.lines);
  // The front page asks again for a frame that has another language. Here the worker chose it, so it must stay.
  const source = fs.readFileSync(path.join(__dirname, "..", "portfolio", "page.html"), "utf8"), body = /^function start\(item\)\{[\s\S]*?^\}/m.exec(source)[0];
  const turns = (search) => {
    const heard = {}, asked = [], frame = { dataset: {}, classList: { remove() {} }, addEventListener: (k, f) => { heard[k] = f; }, contentDocument: { querySelector: () => true, readyState: "complete" }, contentWindow: { location: { pathname: `/portfolio/${ES}`, search, href: BASE + ES + search } } };
    const item = { id: "survival-kit", dataset: { language: "es" } };
    vm.runInNewContext(`${body};start(item)`, { item, open: item, lang: "en", part: "", document: { createElement: () => frame }, nameOf: () => "", own() {}, pageOf: () => EN, running: new Map(), frames: { append() {} }, turn: (i) => asked.push(i.id), sorry() {}, $: () => ({ replaceChildren() {} }), setTimeout() {} });
    heard.load(); return asked.length;
  };
  ok("the front page keeps the language that the worker had, and still turns a page from before", turns("?instead=en") === 0 && turns("") === 1, [turns("?instead=en"), turns("")]);
}

// "offline": false in site.json, in a browser that has the worker and a copy.
async function wayOut(one) {
  const off = publish(undefined, { offline: false }), net = { files: one, state: "up", asked: [] }, store = storage(), w = worker(net, store); await w.start(); await w.keep("es");
  (await store.api.open("of another page")).put("x", new Response("x"));
  net.files = off; const last = worker(net, store); await last.start();
  ok("the worker that takes itself away deletes the copies, and only those", [...store.boxes.keys()].join() === "of another page", [...store.boxes.keys()]);
  ok("it removes itself, and answers for no file", last.reg.gone && !last.on.fetch);
  ok("with the switch off no page asks for a worker", !off["offline.js"] && !Object.values(off).some((t) => /offline\.js|worker-src/.test(t)), Object.keys(off).filter((f) => /offline\.js|worker-src/.test(off[f])));
}

// The two projects of a map: the file with the streets does not come, and Leaflet does.
async function maps() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "maps-")), root = path.join(dir, "site");
  try {
    build(root, { config: { ...real, address: BASE, reviews: { ...real.reviews } } });
    for (const id of ["noche-de-los-museos", "cordoba-cultural"]) for (const lang of ["", "en/"]) {
      const page = path.join(root, "projects", id, lang, "index.html"), streets = path.join(root, "projects", "streets.js");
      const before = "document=new Proxy(document,{get:(t,k)=>k==='documentElement'?{lang:'es'}:t[k]});L.map=()=>{globalThis.drawn=true;return L}";
      const open = (list) => { const p = cases.load(list, before); return { errors: p.errors, noMap: p.errors.length ? null : p.get("noMap"), ways: p.errors.length ? 0 : p.get("B.w.length") }; };
      const without = open([page]), whole = open([streets, page]);
      ok(`${id} in ${lang || "its own language"}: without its streets the page works, and says that there is no map`, !without.errors.length && without.noMap === true, without);
      ok(`${id} in ${lang || "its own language"}: with its streets there is a map`, !whole.errors.length && whole.noMap === false && whole.ways > 1000, whole);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const one = publish(), two = corrected("THE CORRECTION"), net = { files: one, state: "up", asked: [] }, store = storage();
  const down = async (f) => { net.state = "down"; try { return await f(); } finally { net.state = "up"; } };

  const w = worker(net, store); await w.start();
  ok("a visit that opens no guide keeps nothing", !store.boxes.size);
  ok("the page hears that the guide is saved", await w.keep("es") === true);
  const list = await down(async () => Object.fromEntries(await Promise.all([ES, "", "inside.js", "survival-kit/", "survival-kit/es/", "reviews/reviews.css"].map(async (f) => [f, await w.get(f)]))));
  ok("without a connection the guide, the page around it and its short addresses open", Object.entries(list).every(([f, text]) => bare(text) === one[f.replace(/(^|\/)$/, "$1index.html")]) && list[ES].length > 3e6, Object.fromEntries(Object.entries(list).map(([f, t]) => [f, t.length])));
  ok("an address with ? opens too", await down(() => w.get("?fbclid=1")) === one["index.html"]);
  // Each file that the guide waits for: what its page names, with no address of another site. The ratings need the database, so they stay out.
  const names = [...one[ES].matchAll(/<(?:script|link|img)[^>]*? (?:src|href)="(?!https:|data:|#)([^"]+)"/g)].map((m) => new URL(m[1], BASE + ES).href.slice(BASE.length));
  const lost = await down(async () => { const out = []; for (const n of names) if (await w.get(n) === "the browser") out.push(n); return out; });
  ok("each file that the guide names is kept, but the two of the ratings", names.length >= 4 && lost.join() === "reviews/reviews.js,reviews/projects/survival-kit.js", { names, lost });
  ok("without a connection, a language with no copy leads to the one that has it", await down(() => w.get(EN)) === `to ${ES}?instead=en`, await down(() => w.get(EN)));
  ok("the other language is kept when a person opens it", await w.keep("en") === true && bare(await down(() => w.get(EN))) === one[EN]);
  ok("the worker leaves the other projects, the pictures and other servers alone", (await Promise.all(["projects/mas-cerca/index.html", "pictures/survival-kit.es.720.webp", "visits.js"].map((f) => w.get(f)))).every((x) => x === "the browser") && await w.get("rest/v1/rpc/leave_review", { base: "https://abcdefghijklmnopqrst.supabase.co/" }) === "the browser" && await w.get(ES, { method: "POST" }) === "the browser");

  // A correction. The old worker still runs, because a new one starts later.
  net.files = two;
  ok("a corrected text shows at once, with a connection", (await w.get(ES)).includes("THE CORRECTION"));
  ok("the browser may not answer from its own older copy", net.asked.every(([, how]) => how === "no-cache"), net.asked.filter(([, how]) => how !== "no-cache"));
  net.asked = [];
  const w2 = worker(net, store);
  ok("each publish that changes the guide is a new worker", one["sw.js"] !== two["sw.js"] && await w2.start());
  const travelled = net.asked.map(([u]) => u.slice(BASE.length));
  ok("without a connection the corrected text shows, and the old copy is gone", (await down(() => w2.get(ES))).includes("THE CORRECTION") && store.boxes.size === 2, [...store.boxes.keys()]);
  ok("only the file that changed travels again", travelled.join() === ES, travelled);
  ok("both languages that a person opened are in the new copy", bare(await down(() => w2.get(EN))) === two[EN]);

  // A publish that arrives in part: the new sw.js is there, and the guide is still the old one.
  const three = corrected("THE SECOND CORRECTION"); net.files = { ...three, [ES]: two[ES] };
  const w3 = worker(net, store);
  ok("a publish that arrived in part does not start", await w3.start() === false);
  ok("then the old copy stays whole", bare(await down(() => w2.get(ES))) === two[ES] && await w2.keep("es") === true);
  net.files = three;
  ok("and the next visit takes the new one", await w3.start() && (await down(() => w3.get(ES))).includes("THE SECOND CORRECTION"));

  // Saved is said only when it is true.
  for (const [name, spoil] of [["is missing", (b) => b.delete(BASE + "inside.js")], ["has other bytes", (b) => b.set(BASE + ES, new Response("half"))]]) {
    for (const b of store.boxes.values()) spoil(b);   // in both languages, because one repairs the other
    ok(`when a file of the copy ${name} and there is no connection, the page does not hear "saved"`, await down(() => w3.keep("es")) === false);
    ok(`when a file of the copy ${name}, a visit repairs it`, await w3.keep("es") === true && bare(await down(() => w3.get(ES))) === three[ES]);
  }
  const full = storage(), w4 = worker(net, full); await w4.start(); full.room = 3;
  ok("with no space the page does not hear \"saved\", and no half copy stays", await w4.keep("es") === false && !full.boxes.size, [...full.boxes.keys()]);
  ok("a language that does not exist gets no answer", await w3.keep("fr") === "nothing");

  // A network that is there and does not work.
  net.state = "slow"; w3.clock.waits = [];
  ok("with no answer in four seconds the copy shows", bare(await w3.get(ES)) === three[ES] && w3.clock.waits.join() === "4000", w3.clock.waits);
  await w3.get("inside.js");
  ok("a file around the guide then waits half a second", w3.clock.waits.join() === "4000,500", w3.clock.waits);
  await w3.get(ES);
  ok("the guide itself always gets its four seconds", w3.clock.waits.join() === "4000,500,4000", w3.clock.waits);
  w3.clock.now += 60000; await w3.get("");
  ok("a minute later it gives the network its four seconds again", w3.clock.waits.at(-1) === 4000, w3.clock.waits);
  net.state = "ill";
  ok("when the server fails the copy shows", bare(await w3.get(ES)) === three[ES]);
  net.state = "busy";
  ok("when the server says that there are too many requests, the copy shows", bare(await w3.get(ES)) === three[ES]);
  net.state = "up"; const gone = { ...three }; delete gone[ES]; net.files = gone;
  ok("a page that was taken away on purpose does not come back from the copy", await w3.get(ES) === "none");

  await oldCopies(one, two);
  await wayOut(one);
  await maps();

  // What the pages ask for.
  const has = Object.keys(one).filter((f) => /<script[^>]* src="[./]*offline\.js"/.test(one[f]));
  ok("only the two pages of the guide ask for the worker, and may start it", has.sort().join() === [EN, ES].sort().join() && has.every((f) => /worker-src 'self'/.test(one[f])), has);
  console.log(bad ? `offline: ${bad} failed, ${good} ok` : `offline: all ${good} ok`);
  process.exitCode = bad ? 1 : 0;
}
main();
