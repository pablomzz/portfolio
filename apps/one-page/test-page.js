// The parts that the browser tests of the one page share: a small server, and a made-up account for the page.
const fs = require("fs");
const http = require("http");
const path = require("path");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".ttf": "font/ttf" };

// Runs in the page before its own scripts: a small window.claude with an account that lasts for the test.
function account({ browser, docs, state = "in", owner = true }) {
  const KEY = "test.account";
  if (window === window.top && !localStorage.getItem(KEY)) {
    localStorage.setItem(KEY, JSON.stringify(docs));
    for (const [k, v] of Object.entries(browser)) localStorage.setItem(k, v);
  }
  // state: "in" is a signed-in person, "out" has no account, and "down" has an account that does not answer.
  if (state === "out") return;
  const all = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const put = (id, value) => { const d = all(); if (value === undefined) delete d[id]; else d[id] = value; localStorage.setItem(KEY, JSON.stringify(d)); };
  const up = () => { if (state === "down") throw new Error("unavailable"); };
  const snap = (id) => { const v = all()[id]; return { id: id.split("/").pop(), exists: v !== undefined, data: () => v }; };
  const ref = (id) => ({ get: async () => { up(); return snap(id); }, set: async (v) => { up(); put(id, JSON.parse(JSON.stringify(v))); }, update: async (v) => { up(); put(id, { ...all()[id], ...v }); }, delete: async () => { up(); put(id); }, onSnapshot: (ok, no) => { setTimeout(() => (state === "down" ? no && no(new Error("unavailable")) : ok(snap(id))), 0); return () => {}; } });
  const none = { docs: [], forEach() {}, empty: true, size: 0 };
  const list = (name) => ({ doc: (id) => ref(name + "/" + id), get: async () => none, onSnapshot: (ok) => { setTimeout(() => ok(none), 0); return () => {}; }, orderBy() { return this; }, limit() { return this; }, where() { return this; } });
  const parts = {
    db: { doc: (id) => ref(id.replace("data/users/me/", "data/users/tester/")), collection: list },
    user: { id: async () => "tester", isOwner: async () => owner, profile: async () => ({}), can: async () => true },
    downloads: { save: async ({ filename, data }) => { if (!(data instanceof ArrayBuffer)) throw new Error("not this page's own data"); window.top.saved = { filename, text: new TextDecoder().decode(data) }; } },
  };
  window.claude = { use: async (name) => parts[name] || null };
}

function serve(dir) {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

module.exports = { account, serve };
