/* The service worker of the site: it keeps the survival guide for a time without a connection. build.js puts the list of the files before
   this code, as PUBLISH, and the whole is sw.js. "version" is a mark of the bytes of those files, so each publish that changes one is a new worker.
   - Nothing is kept until a person opens the guide: offline.js then asks for the language that shows.
   - The network goes first, always, so a corrected text shows at once. The copy shows when there is no answer, when the server fails, or when no
     answer starts in four seconds.
   - A copy is one whole publish. Each file counts only when its bytes are the ones of that publish. A new worker takes its whole copy before it
     starts, and then removes the old one. When it cannot, the old copy stays, and the browser tries again at a later visit.
   - Any other file of the site, and each request to another server, goes on as if this were not here.
   To take the worker away, publish an sw.js that calls registration.unregister() and deletes these caches. A site with no sw.js leaves the old one in place. */
/* global PUBLISH */
const BASE = self.registration.scope, OURS = "portfolio-guide ", PATIENCE = 4000, LATE = 30000;
const boxOf = (lang) => `${OURS}${PUBLISH.version} ${lang}`;
const filesOf = (lang) => ({ ...PUBLISH.all, ...PUBLISH.pages[lang] });
const LANGS = Object.keys(PUBLISH.pages);
let late = -Infinity;   // when the network last kept somebody waiting

const markOf = async (r) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", await r.clone().arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("");
const right = async (r, mark) => Boolean(r?.ok) && await markOf(r) === mark;

// A file that did not change since the last copy does not travel again.
async function take(url, mark) {
  const had = await caches.match(url);
  if (await right(had, mark)) return had;
  const came = await fetch(url, { cache: "no-cache" });
  if (!(await right(came, mark))) throw new Error(`${url} is not the file of this publish`);
  return came;
}

async function whole(lang) {
  for (const [file, mark] of Object.entries(filesOf(lang))) if (!(await right(await caches.match(BASE + file, { cacheName: boxOf(lang) }), mark))) return false;
  return true;
}

// Two pages that ask at the same time wait for one copy.
const running = {};
const save = (lang) => (running[lang] ||= copy(lang).finally(() => { delete running[lang]; }));
async function copy(lang) {
  if (await whole(lang)) return;
  const all = await Promise.all(Object.entries(filesOf(lang)).map(async ([file, mark]) => [BASE + file, await take(BASE + file, mark)]));
  const box = await caches.open(boxOf(lang));
  try { for (const [url, r] of all) await box.put(url, r); } catch (e) { await caches.delete(boxOf(lang)); throw e; }   // no space: half a guide is no copy
}

const ourBoxes = async () => (await caches.keys()).filter((k) => k.startsWith(OURS));

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const before = new Set((await ourBoxes()).map((k) => k.split(" ").pop()));
  for (const lang of LANGS) if (before.has(lang)) await save(lang);
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await ourBoxes()) if (!LANGS.some((lang) => k === boxOf(lang))) await caches.delete(k);
  await self.clients.claim();
})()));

// offline.js asks to keep the guide in one language, and hears true only when each file is there.
self.addEventListener("message", (e) => {
  const lang = e.data?.keep, port = e.ports[0];
  if (!port || !LANGS.includes(lang)) return;
  e.waitUntil(save(lang).then(() => whole(lang)).then((yes) => port.postMessage(yes), () => port.postMessage(false)));
});

async function copyOf(url) {
  for (const lang of LANGS) { const r = await caches.match(url, { cacheName: boxOf(lang) }); if (r) return r; }
  return null;
}

async function answer(request, url) {
  const net = fetch(request, { cache: "no-cache" }), kept = await copyOf(url).catch(() => null);
  if (!kept) return net;
  net.catch(() => {});
  // A page asks for its files one after another, so after a first long wait the next ones do not wait that long.
  const wait = Date.now() - late < LATE ? PATIENCE / 8 : PATIENCE;
  try {
    const r = await Promise.race([net, new Promise((done) => setTimeout(done, wait))]);
    if (r && r.status < 500) return r;
    if (!r) late = Date.now();
  } catch (err) { /* no connection */ }
  return kept;
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), at = url.origin + url.pathname;   // what comes after ? is of no use here
  if (e.request.method !== "GET" || !at.startsWith(BASE)) return;
  const file = at.slice(BASE.length).replace(/(^|\/)$/, "$1index.html");
  if (LANGS.some((lang) => Object.hasOwn(filesOf(lang), file))) e.respondWith(answer(e.request, BASE + file));
});
