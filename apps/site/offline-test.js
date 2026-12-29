// node apps/site/offline-test.js   the guide without a connection: the worker of the site, against a made-up network and a made-up browser.
// The files are the real ones of a build. The worker is the real sw.js. What only a browser can say is in smoke.js.
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { build, offline } = require("./build.js");
const real = require("./site.json");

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

// One worker, as a browser starts it. net.state: "up", "down", "slow" (never answers) or "ill" (a server that fails).
function worker(net, store) {
  const on = {}, clock = { now: 1e6, waits: [] };
  const fetchIt = async (r, init = {}) => {
    const url = String(r.url || r); net.asked.push([url, init.cache]);
    if (net.state === "down") throw new TypeError("Failed to fetch");
    if (net.state === "slow") return new Promise(() => {});
    if (net.state === "ill") return new Response("no", { status: 503 });
    const file = new URL(url).pathname.slice(new URL(BASE).pathname.length).replace(/(^|\/)$/, "$1index.html"), body = net.files[file];
    return body === undefined ? new Response("none", { status: 404 }) : new Response(body);
  };
  const self = { addEventListener: (k, f) => { on[k] = f; }, skipWaiting: async () => {}, registration: { scope: BASE }, clients: { claim: async () => {} } };
  const FakeDate = class extends Date { static now() { return clock.now; } };
  const wait = (f, ms) => { clock.waits.push(ms); setImmediate(() => { clock.now += ms; f(); }); };
  vm.runInNewContext(net.files["sw.js"], { self, caches: store.api, fetch: fetchIt, crypto: crypto.webcrypto, URL, Uint8Array, Promise, Date: FakeDate, setTimeout: wait });
  const event = async (k, more = {}) => { const waits = []; on[k]({ ...more, waitUntil: (p) => waits.push(p) }); await Promise.all(waits); };
  return {
    clock,
    // Returns false when the install fails. Then the browser keeps the old worker.
    start: async () => { try { await event("install"); } catch (e) { return false; } await event("activate"); return true; },
    keep: async (lang) => { let said = "nothing"; await event("message", { data: { keep: lang }, ports: [{ postMessage: (v) => { said = v; } }] }); return said; },
    // The text that a page gets, "the browser" when the worker leaves the request alone, or "nothing" when there is no answer.
    get: async (at, { method = "GET", base = BASE } = {}) => { let came = null; on.fetch({ request: { url: base + at, method }, respondWith: (p) => { came = p; } }); return came ? came.then((r) => r.text(), () => "nothing") : "the browser"; },
  };
}

function publish(change = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "offline-")), root = path.join(dir, "site");
  build(root, { config: { ...real, address: BASE, reviews: { ...real.reviews } } });
  change(root);
  const files = Object.fromEntries(fs.readdirSync(root, { recursive: true }).map(String).filter((f) => /\.(html|js|css)$/.test(f)).map((f) => [f.split(path.sep).join("/"), fs.readFileSync(path.join(root, f), "utf8")]));
  fs.rmSync(dir, { recursive: true, force: true });
  return files;
}
// The same site with one text of the Spanish guide changed, as a correction does.
const corrected = (text) => publish((root) => { const f = path.join(root, ES); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("</body>", `<p>${text}</p></body>`)); offline(root); });

async function main() {
  const one = publish(), two = corrected("THE CORRECTION"), net = { files: one, state: "up", asked: [] }, store = storage();
  const down = async (f) => { net.state = "down"; try { return await f(); } finally { net.state = "up"; } };

  const w = worker(net, store); await w.start();
  ok("a visit that opens no guide keeps nothing", !store.boxes.size);
  ok("the page hears that the guide is saved", await w.keep("es") === true);
  const list = await down(async () => Object.fromEntries(await Promise.all([ES, "", "inside.js", "survival-kit/", "survival-kit/es/", "reviews/reviews.css"].map(async (f) => [f, await w.get(f)]))));
  ok("without a connection the guide, the page around it and its short addresses open", Object.entries(list).every(([f, text]) => text === one[f.replace(/(^|\/)$/, "$1index.html")]) && list[ES].length > 3e6, Object.fromEntries(Object.entries(list).map(([f, t]) => [f, t.length])));
  ok("an address with ? opens too", await down(() => w.get("?fbclid=1")) === one["index.html"]);
  // Each file that the guide waits for: what its page names, with no address of another site. The ratings need the database, so they stay out.
  const names = [...one[ES].matchAll(/<(?:script|link|img)[^>]*? (?:src|href)="(?!https:|data:|#)([^"]+)"/g)].map((m) => new URL(m[1], BASE + ES).href.slice(BASE.length));
  const lost = await down(async () => { const out = []; for (const n of names) if (await w.get(n) === "the browser") out.push(n); return out; });
  ok("each file that the guide names is kept, but the two of the ratings", names.length >= 4 && lost.join() === "reviews/reviews.js,reviews/projects/survival-kit.js", { names, lost });
  ok("the other language is not there until a person opens it", await down(() => w.get(EN)) === "nothing" && await w.keep("en") === true && await down(() => w.get(EN)) === one[EN]);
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
  ok("both languages that a person opened are in the new copy", await down(() => w2.get(EN)) === two[EN]);

  // A publish that arrives in part: the new sw.js is there, and the guide is still the old one.
  const three = corrected("THE SECOND CORRECTION"); net.files = { ...three, [ES]: two[ES] };
  const w3 = worker(net, store);
  ok("a publish that arrived in part does not start", await w3.start() === false);
  ok("then the old copy stays whole", (await down(() => w2.get(ES))) === two[ES] && await w2.keep("es") === true);
  net.files = three;
  ok("and the next visit takes the new one", await w3.start() && (await down(() => w3.get(ES))).includes("THE SECOND CORRECTION"));

  // Saved is said only when it is true.
  for (const [name, spoil] of [["is missing", (b) => b.delete(BASE + "inside.js")], ["has other bytes", (b) => b.set(BASE + ES, new Response("half"))]]) {
    for (const b of store.boxes.values()) spoil(b);   // in both languages, because one repairs the other
    ok(`when a file of the copy ${name} and there is no connection, the page does not hear "saved"`, await down(() => w3.keep("es")) === false);
    ok(`when a file of the copy ${name}, a visit repairs it`, await w3.keep("es") === true && await down(() => w3.get(ES)) === three[ES]);
  }
  const full = storage(), w4 = worker(net, full); await w4.start(); full.room = 3;
  ok("with no space the page does not hear \"saved\", and no half copy stays", await w4.keep("es") === false && !full.boxes.size, [...full.boxes.keys()]);
  ok("a language that does not exist gets no answer", await w3.keep("fr") === "nothing");

  // A network that is there and does not work.
  net.state = "slow"; w3.clock.waits = [];
  ok("with no answer in four seconds the copy shows", await w3.get(ES) === three[ES] && w3.clock.waits.join() === "4000", w3.clock.waits);
  await w3.get("inside.js");
  ok("the next file waits half a second", w3.clock.waits.join() === "4000,500", w3.clock.waits);
  w3.clock.now += 60000; await w3.get("");
  ok("a minute later it gives the network its four seconds again", w3.clock.waits.at(-1) === 4000, w3.clock.waits);
  net.state = "ill";
  ok("when the server fails the copy shows", await w3.get(ES) === three[ES]);
  net.state = "up"; const gone = { ...three }; delete gone[ES]; net.files = gone;
  ok("a page that was taken away on purpose does not come back from the copy", await w3.get(ES) === "none");

  // What the pages ask for.
  const has = Object.keys(one).filter((f) => /<script[^>]* src="[./]*offline\.js"/.test(one[f]));
  ok("only the two pages of the guide ask for the worker, and may start it", has.sort().join() === [EN, ES].sort().join() && has.every((f) => /worker-src 'self'/.test(one[f])), has);
  console.log(bad ? `offline: ${bad} failed, ${good} ok` : `offline: all ${good} ok`);
  process.exitCode = bad ? 1 : 0;
}
main();
