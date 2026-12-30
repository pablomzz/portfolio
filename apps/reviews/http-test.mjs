// node apps/reviews/http-test.mjs
// The same questions as test.sql, but to the real database, over the internet, as the browser of a visitor asks them. It reads the address and the
// public key from apps/site/site.json, and takes its own rating back at the end. The workflow reviews-live.yml runs it.
// It also writes one rating again and again with a made-up address each time. The limit for one connection must stop it all the same.
/* global URL, console, crypto, fetch, process */
import fs from "node:fs";
const { url: base, key } = JSON.parse(fs.readFileSync(new URL("../site/site.json", import.meta.url), "utf8")).reviews;
if (!base || !/^sb_publishable_/.test(key || "")) { console.error("site.json has no database, or its key is not the publishable one."); process.exit(2); }
const mine = crypto.randomUUID();
let bad = 0;
const ok = (name, good, more = "") => { if (!good) bad++; console.log(good ? "ok  " : "FAIL", name, good ? "" : JSON.stringify(more).slice(0, 300)); };
async function call(method, at, body, headers = {}) {
  const r = await fetch(`${base}/rest/v1/${at}`, { method, headers: { apikey: key, "content-type": "application/json", ...headers }, body: body && JSON.stringify(body) });
  const text = await r.text();
  let data = text; try { data = JSON.parse(text); } catch { /* plain text */ }
  return { status: r.status, data };
}
const rpc = (name, args, headers) => call("POST", `rpc/${name}`, args, headers);
const review = (more = {}) => ({ p_project: "mas-cerca", p_tool: "cuatro", p_stars: 4, p_comment: "Prueba automática, se borra sola", p_lang: "es", p_key: mine, ...more });
const numbers = async () => (await rpc("read_reviews", { p_project: "mas-cerca" })).data;
const count = async (tool = "cuatro") => (await numbers())[tool]?.n || 0;
const takeBack = (tool, key = mine) => rpc("take_back_review", { p_project: "mas-cerca", p_tool: tool, p_key: key });

const before = await count();
try {
  const sent = await rpc("leave_review", review());
  ok("a visitor sends a rating, and the comment waits", sent.data.ok === true && sent.data.state === "waits", sent);
  const seen = await numbers();
  ok("it counts", seen.cuatro?.n === before + 1, seen);
  ok("the comment that waits does not show", !JSON.stringify(seen).includes("Prueba"), seen);
  for (const [name, method, at, body] of [["read the table", "GET", "reviews?select=*"], ["approve", "PATCH", "reviews?tool=eq.cuatro", { shown: true }], ["delete", "DELETE", "reviews?tool=eq.cuatro"],
    ["write around the function", "POST", "reviews", { project: "mas-cerca", tool: "cuatro", stars: 5, lang: "es", shown: true, owner: "\\x00" }]]) {
    const r = await call(method, at, body);
    ok(`a visitor cannot ${name}`, r.status >= 400 && r.status < 500, r);
  }
  ok("nothing changed after those", await count() === before + 1);
  ok("the inner schema is closed", (await call("GET", "review_visits?select=*", undefined, { "accept-profile": "private" })).status >= 400);
  ok("a link is refused", (await rpc("leave_review", review({ p_comment: "mirá https://x.test" }))).data.why === "contact");
  await takeBack("cuatro", crypto.randomUUID());
  ok("another browser cannot delete it", await count() === before + 1);

  // One thing of each other project: the database knows them all, and gives the numbers of each one alone.
  const tools = JSON.parse(fs.readFileSync(new URL("./tools.json", import.meta.url), "utf8"));
  for (const [project, list] of Object.entries(tools).filter(([p]) => p !== "mas-cerca")) {
    // The stories of the news page have no list: any id of their shape is one.
    const tool = project === "ai-signals" ? "n261207-9" : Array.isArray(list) ? list[0] : Object.keys(list)[0], n = async () => (await rpc("read_reviews", { p_project: project })).data[tool]?.n || 0, was = await n();
    const r = await rpc("leave_review", review({ p_project: project, p_tool: tool, p_comment: null })), now = await n();
    await rpc("take_back_review", { p_project: project, p_tool: tool, p_key: mine });
    ok(`${project} takes a rating, and gives it back`, r.data.ok === true && now === was + 1 && await n() === was, r);
  }

  // The count of visits. "test" is not in the numbers of the owner, and this program says what it is, so nothing counts here.
  const visit = await rpc("count_visit", { p_project: "test" });
  ok("a visit is counted, and tells the total only from 100 on", visit.status === 200 && "total" in visit.data && (visit.data.total === null || visit.data.total >= 100), visit);
  for (const at of ["visits_total?select=*", "visits_by_day?select=*"]) ok(`a visitor cannot read ${at.split("?")[0]}`, (await call("GET", at)).status >= 400);

  // Each call says that it comes from another address. The limit is 20 for one connection and one tool.
  let stopped = 0;
  for (let i = 1; i <= 25 && !stopped; i++) {
    const r = await rpc("leave_review", review({ p_tool: "martes", p_comment: null }), { "x-forwarded-for": `198.51.100.${i}`, "x-real-ip": `198.51.100.${i}` });
    if (r.data.why === "later") stopped = i;
    else if (!r.data.ok) { ok("the calls with a made-up address arrive", false, r); break; }
  }
  ok("a made-up address does not get round the limit", stopped > 0 && stopped <= 21, { stopped });
  console.log(`     it stopped at call ${stopped}`);
  // Cloudflare may refuse a call that brings its own header. If it lets the call in, the limit must hold.
  const cf = await rpc("leave_review", review({ p_tool: "martes", p_comment: null }), { "cf-connecting-ip": "198.51.100.200" });
  ok("a made-up header of Cloudflare does not get round it either", cf.status === 403 || cf.data.why === "later", cf);
  const zone = await rpc("leave_review", review({ p_tool: "martes", p_comment: null }), { prefer: "timezone=Etc/GMT-14" });
  ok("the limit is the same one in every time zone", zone.data.why === "later", zone);
} finally {
  await takeBack("cuatro"); await takeBack("martes");
}
ok("the visitor takes it back", await count() === before);

// What a shared link shows, on the site itself: LinkedIn reads these tags, and gets the picture.
const { address } = JSON.parse(fs.readFileSync(new URL("../site/site.json", import.meta.url), "utf8"));
for (const at of ["", "es/", "en/", "vaiven/", "clarita/en/", "coreuta/es/", "ai-native-sdlc/"]) {
  const html = await (await fetch(address + at)).text(), tag = (n) => new RegExp(`<meta property="og:${n}" content="([^"]+)"`).exec(html)?.[1];
  const picture = tag("image") && await fetch(tag("image"));
  const bytes = picture ? (await picture.arrayBuffer()).byteLength : 0;   // read it whole: an open answer keeps this program from ending
  ok(`the site has the tags of a shared link: /${at}`, tag("title") && tag("description") && tag("url") === address + at && picture.status === 200 && picture.headers.get("content-type") === "image/jpeg" && bytes > 5000 && bytes < 5e6, [tag("title"), tag("url"), tag("image"), picture?.status]);
  console.log(`     ${tag("title")} | ${tag("image")}`);
}
console.log(bad ? `${bad} failed` : "all ok");
process.exitCode = bad ? 1 : 0;
