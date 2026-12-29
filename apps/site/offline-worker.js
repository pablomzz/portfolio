/* The service worker of the site: it keeps the survival guide for a time without a connection. build.js puts the list of the files before
   this code, as PUBLISH, and the whole is sw.js. "version" is a mark of the bytes of those files, so each publish that changes one is a new worker.
   - Nothing is kept until a person opens the guide: offline.js then asks for the language that shows.
   - The network goes first, always, so a corrected text shows at once. The copy shows when there is no answer, when the server fails or says that
     there are too many requests, or when no answer starts in four seconds. Then the page says that it is a copy, and from which day: offline.js.
   - A copy is one whole publish. Each file counts only when its bytes are the ones of that publish. A new worker takes its whole copy before it
     starts, and then removes the old one. When it cannot, the old copy stays, and the browser tries again at a later visit.
   - Any other file of the site, and each request to another server, goes on as if this were not here.
   - With no answer, a language of the guide that has no copy leads to the one that has it.
   To take the worker away: "offline": false in site.json. Then offline-remove.js is sw.js. A site with no sw.js leaves the old one in place. */
/* global PUBLISH */
const BASE = self.registration.scope, OURS = "portfolio-guide ", PATIENCE = 4000, LATE = 30000, DAY = `${BASE}day-of-the-copy`;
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
  return Boolean(await caches.match(DAY, { cacheName: boxOf(lang) }));
}

// Two pages that ask at the same time wait for one copy.
const running = {};
const save = (lang) => (running[lang] ||= copy(lang).finally(() => { delete running[lang]; }));
async function copy(lang) {
  if (await whole(lang)) return;
  const all = await Promise.all(Object.entries(filesOf(lang)).map(async ([file, mark]) => [BASE + file, await take(BASE + file, mark)]));
  const box = await caches.open(boxOf(lang));
  // The day comes first, so a copy that a visit repairs keeps its first day and never looks newer than it is.
  const day = await caches.match(DAY, { cacheName: boxOf(lang) }) || new Response(new Date(Date.now()).toISOString());
  try { for (const [url, r] of [[DAY, day], ...all]) await box.put(url, r); } catch (e) { await caches.delete(boxOf(lang)); throw e; }   // no space: half a guide is no copy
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

// offline.js asks to keep the guide in one language. It hears true only when each file is there, and the copy has the same text as its page.
self.addEventListener("message", (e) => {
  const lang = e.data?.keep, port = e.ports[0];
  if (!port || !LANGS.includes(lang)) return;
  e.waitUntil(save(lang).then(() => whole(lang)).then((yes) => yes && e.data.shows === PUBLISH.marks[lang]).then((yes) => port.postMessage(yes), () => port.postMessage(false)));
});

async function copyOf(url) {
  for (const lang of LANGS) { const r = await caches.match(url, { cacheName: boxOf(lang) }); if (r) return r; }
  return null;
}

const ill = (r) => r.status === 429 || r.status >= 500;
const pageOf = (lang) => Object.keys(PUBLISH.pages[lang])[0];

// The page of a copy says so: the day goes to offline.js, in its address.
async function dated(kept, lang) {
  const day = await caches.match(DAY, { cacheName: boxOf(lang) }), text = await kept.text();
  return new Response(text.replace(/(<script defer src="[^"]*offline\.js)"/, `$1?copy=${day ? await day.text() : ""}"`), { headers: { "content-type": "text/html; charset=utf-8" } });
}

async function answer(request, url, lang) {
  const net = fetch(request, { cache: "no-cache" }), good = net.then((r) => (ill(r) ? null : r), () => null), kept = await copyOf(url).catch(() => null);
  if (!kept) {
    const r = await good;
    if (r || !lang) return r || net;
    for (const other of LANGS) if (await copyOf(BASE + pageOf(other)).catch(() => null)) return Response.redirect(`${BASE}${pageOf(other)}?instead=${lang}`);
    return net;
  }
  // The page asks for its files one after another, so after a first long wait the next ones do not wait that long. The guide itself always does.
  const wait = !lang && Date.now() - late < LATE ? PATIENCE / 8 : PATIENCE;
  const r = await Promise.race([good, new Promise((done) => { setTimeout(done, wait, "late"); })]);
  if (r === "late") late = Date.now();
  else if (r) return r;
  return lang ? dated(kept, lang) : kept;
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), at = url.origin + url.pathname;   // what comes after ? is of no use here, but for the day of a copy
  if (e.request.method !== "GET" || !at.startsWith(BASE)) return;
  const file = at.slice(BASE.length).replace(/(^|\/)$/, "$1index.html"), lang = LANGS.find((l) => Object.hasOwn(PUBLISH.pages[l], file));
  // The page of a copy gets the script of its copy at once, because that one writes the line.
  if (file === "offline.js" && url.searchParams.has("copy")) e.respondWith(copyOf(BASE + file).then((r) => r || fetch(e.request)));
  else if (lang || Object.hasOwn(PUBLISH.all, file)) e.respondWith(answer(e.request, BASE + file, lang));
});
