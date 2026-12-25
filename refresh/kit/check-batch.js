// node refresh/kit/check-batch.js <folder with the saved collections> <batch.json> <writes.json>
// node refresh/kit/check-batch.js --self-test
// Checks what a kit refresh wants to save, before anything reaches the page. The batch is
//   { "news": {id: fields}, "resources": {id: fields}, "roles": {id: fields}, "checks": {id: fields}, "sources": {id: {"checked": day}} }
// It writes the list for db_write to writes.json only when every item passes. It saves nothing on the page.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { kit, rows, sameUrl, sameText, GOALS } = require("./data.js");

const LIMITS = { news: 5, resources: 3, roles: 3, checks: 30, sources: 6 };
// The page takes all the writes of one run in one call, so that a run is written whole or not at all. One call takes 50.
const ONE_CALL = 50;
const NEWS_DAYS = 14;
// The kit's rules for words (CONTRIBUTING.md): no job-search framing, and no sponsor or pilot team, because a coach has neither.
const WORDS = /\b(offer(s|ed|ing)?|sponsor\w*|pilot\w*|job search\w*|we)\b|\b\w+(n't|'re|'ll|'ve)\b/i;
const DAY = /^\d{4}-\d\d-\d\d$/;
const FIELDS = {
  news: { must: ["title", "url", "source", "category", "why"], may: ["date"] },
  resources: { must: ["id", "track", "t", "by", "u", "f", "m", "c", "code", "k", "l", "why", "a", "w", "ck"], may: ["s"] },
  roles: { must: ["id", "goal", "t", "co", "where", "url", "read", "posted", "open", "asks", "skills"], may: [] },
};

function problems(batch, now, today, { tracks, formats, skills, library }) {
  const out = [];
  const say = (list, id, what) => out.push(`${list}/${id}: ${what}`);
  // Two companies can post the same title, so a role's title counts together with its company.
  const name = (r) => sameText((r.title || r.t) + (r.co ? " " + r.co : ""));
  const taken = { urls: new Map(), titles: new Map() };
  for (const [list, all] of Object.entries({ news: now.news, resources: [...now.resources, ...library.map((r) => ({ id_: r.id, u: r.url, t: r.title }))], roles: now.roles })) {
    for (const r of all) { taken.urls.set(list + sameUrl(r.url || r.u), r.id_); taken.titles.set(list + name(r), r.id_); }
  }
  const total = Object.values(batch).reduce((n, items) => n + Object.keys(items || {}).length, 0);
  if (total > ONE_CALL) say("*", "*", `${total} writes, and one call takes ${ONE_CALL}: check fewer Library items`);
  const ahead = (d, n) => (Date.parse(d) - Date.parse(today)) / 864e5 > n;
  for (const [list, items] of Object.entries(batch)) {
    if (!(list in LIMITS)) { say(list, "*", "this refresh does not write there"); continue; }
    const have = Object.fromEntries(now[list].map((r) => [r.id_, r]));
    const added = Object.keys(items).filter((id) => !have[id]);
    if ((list === "roles" ? added : Object.keys(items)).length > LIMITS[list]) say(list, "*", `more than ${LIMITS[list]} in one run`);
    for (const [id, x] of Object.entries(items)) {
      const texts = (keys) => keys.flatMap((k) => x[k] || []).join(" ");
      const own = (keys) => { const m = texts(keys).match(WORDS); if (m) say(list, id, `the word "${m[0]}" is not used in the kit`); };
      if (list === "sources") {
        if (!have[id]) say(list, id, "there is no such source");
        if (Object.keys(x).join() !== "checked" || x.checked !== today) say(list, id, "only its checked field, with today's date");
        continue;
      }
      if (list === "checks") {
        if (!library.some((r) => r.id === id)) say(list, id, "there is no such Library item");
        if (x.ck !== today || typeof x.ok !== "boolean" || Object.keys(x).some((k) => !["ck", "ok", "note"].includes(k))) say(list, id, "needs ck with today's date and ok, and a note at most");
        if (x.ok === false && !(x.note && x.note.length <= 200)) say(list, id, "a change needs a note of at most 200 characters");
        own(["note"]);
        continue;
      }
      if (list === "roles" && have[id]) {   // a posting that is on the page: only its status changes
        if (Object.keys(x).some((k) => !["open", "read", "posted"].includes(k)) || !["open", "unconfirmed", "closed"].includes(x.open)) say(list, id, "only open, read and posted may change");
        if (x.open !== "closed" && x.read !== today) say(list, id, "read needs today's date");
        continue;
      }
      if (have[id]) { say(list, id, "this id is already on the page"); continue; }
      const { must, may } = FIELDS[list];
      const missing = must.filter((k) => x[k] === undefined), extra = Object.keys(x).filter((k) => !must.includes(k) && !may.includes(k));
      if (missing.length || extra.length) { say(list, id, `fields missing: ${missing.join(", ") || "none"}; fields not known: ${extra.join(", ") || "none"}`); continue; }
      const url = x.url || x.u;
      if (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(url)) say(list, id, "needs an https address");
      const copy = taken.urls.get(list + sameUrl(url)) || taken.titles.get(list + name(x));
      if (copy) say(list, id, `the page already has it as ${copy}`);
      taken.urls.set(list + sameUrl(url), id); taken.titles.set(list + name(x), id);
      if (list === "news") {
        if (!/^N-[a-z0-9-]{3,60}$/.test(id)) say(list, id, "the id is N- and a short name in lower case");
        if (!["story", "trend", "tool", "career", "event"].includes(x.category)) say(list, id, "the category is not known");
        if (x.why.length > 300) say(list, id, "why is longer than 300 characters");
        if (x.date !== undefined && !DAY.test(x.date)) say(list, id, "the date is not a day");
        else if (x.category === "event") { if (!x.date || x.date < today) say(list, id, "an event needs its day, and the day is still ahead"); }
        else if (x.date && ahead(x.date, 0)) say(list, id, "the date is in the future");
        else if (x.date && (Date.parse(today) - Date.parse(x.date)) / 864e5 > NEWS_DAYS) say(list, id, `older than ${NEWS_DAYS} days`);
        own(["why"]);
      }
      if (list === "resources") {
        if (x.id !== id || !new RegExp(`^${String(x.track).toLowerCase()}${today.replace(/-/g, "")}[a-z]$`).test(id)) say(list, id, "the id is the track, today's date and a letter");
        if (!tracks.includes(x.track)) say(list, id, "the track is not known");
        if (!formats.includes(x.f)) say(list, id, "the format is not known");
        if (!["free", "paid", "mixed"].includes(x.c) || ![0, 1, 2].includes(x.code) || ![2, 3].includes(x.k) || !["", "es"].includes(x.l) || !Number.isInteger(x.m) || x.m < 0 || x.ck !== today) say(list, id, "c, code, k, l, m or ck has a value that is not allowed");
        if (x.why.length > 300 || x.a.length > 300 || x.w.length > 160) say(list, id, "why, a or w is too long");
        own(["why", "a", "w"]);
      }
      if (list === "roles") {
        if (x.id !== id || !/^[a-z0-9-]{5,80}$/.test(id)) say(list, id, "the id is the company and the role in lower case");
        if (!GOALS.includes(x.goal)) say(list, id, "the card is not known");
        if (!["open", "unconfirmed"].includes(x.open) || x.read !== today || (x.posted && !DAY.test(x.posted))) say(list, id, "open, read or posted has a value that is not allowed");
        if (!Array.isArray(x.asks) || x.asks.length < 2 || x.asks.length > 4 || x.asks.some((a) => a.length > 220)) say(list, id, "asks has two to four lines of at most 220 characters");
        if (!Array.isArray(x.skills) || x.skills.length < 2 || x.skills.length > 4 || x.skills.some((s) => !(skills[x.goal] || []).includes(s))) say(list, id, "skills has two to four skills of its card");
        if (/\bapply\b/i.test((x.asks || []).join(" "))) say(list, id, 'the word "apply" is not used here');
        own(["asks"]);
      }
    }
  }
  return out;
}

function writes(batch, now) {
  return Object.entries(batch).flatMap(([list, items]) => Object.entries(items).map(([id, data]) => {
    const old = now[list].find((r) => r.id_ === id);
    return { op: old && list !== "checks" ? "update" : "set", path: `${list}/${id}`, data, ...(old ? { ifVersion: old.version } : {}) };
  }));
}

const load = (folder) => Object.fromEntries(Object.keys(LIMITS).map((list) => [list, rows(folder, list)]));

function selfTest() {
  const today = "2026-12-22", known = kit();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-batch-"));
  fs.writeFileSync(path.join(dir, "news.jsonl"), JSON.stringify({ id: "N-old", version: 1, data: { title: "An old item", url: "https://example.com/old", category: "trend" } }) + "\n");
  fs.writeFileSync(path.join(dir, "roles.jsonl"), JSON.stringify({ id: "northwind-coach", version: 3, data: { goal: "ai", t: "Coach", co: "Northwind", url: "https://example.com/role", open: "open" } }) + "\n");
  const now = load(dir);
  fs.rmSync(dir, { recursive: true });
  const news = (more) => ({ news: { "N-new-item": { title: "A new item", url: "https://example.com/new", source: "Example", category: "trend", why: "It shows how one team measures its agents.", date: "2026-12-20", ...more } } });
  const item = (more) => ({ resources: { ctx20261222a: { id: "ctx20261222a", track: "CTX", t: "A guide", by: "Example", u: "https://example.com/guide", f: "guide", m: 20, c: "free", code: 0, k: 3, l: "", why: "A short guide.", a: "Write one line.", w: "you start.", ck: today, ...more } } });
  const role = (co) => ({ id: co === "Other" ? "other-coach" : "northwind-coach-2", goal: "ai", t: "Coach", co, where: "Anywhere", url: "https://example.com/" + co, read: today, posted: "", open: "open", asks: ["Coach two teams.", "Teach one skill."], skills: ["C1", "C2"] });
  const cases = [
    ["a good news item passes", news(), null], ["a good Library item passes", item(), null],
    ["the same address fails", news({ url: "https://www.example.com/old/" }), /already has it as N-old/],
    ["old news fails", news({ date: "2026-11-01" }), /older than/], ["a past event fails", news({ category: "event" }), /still ahead/],
    ["a word that the kit does not use fails", news({ why: "The vendor offers a pilot." }), /not used in the kit/],
    ["an unknown track fails", item({ track: "XYZ" }), /track/], ["an extra field fails", item({ addedBy: "x" }), /not known: addedBy/],
    ["another collection fails", { cohort: { a: {} } }, /does not write there/],
    ["a posting's status may change", { roles: { "northwind-coach": { open: "closed" } } }, null],
    ["a posting's title may not", { roles: { "northwind-coach": { open: "open", read: today, t: "x" } } }, /only open/],
    ["the same title at another company passes", { roles: { "other-coach": role("Other") } }, null], ["the same role again fails", { roles: { "northwind-coach-2": role("Northwind") } }, /already has it as northwind-coach/],
    ["a check needs a real item", { checks: { "ZZZ-99": { ck: today, ok: true } } }, /no such Library item/],
    ["a check of a real item passes", { checks: { "FND-01": { ck: today, ok: false, note: "The page moved." } } }, null],
    ["thirty checks pass", { checks: Object.fromEntries(known.library.slice(0, 30).map((r) => [r.id, { ck: today, ok: true }])) }, null],
    ["thirty-one checks fail", { checks: Object.fromEntries(known.library.slice(0, 31).map((r) => [r.id, { ck: today, ok: true }])) }, /more than 30 in one run/],
    ["more than 50 writes in one run fail", { checks: Object.fromEntries(known.library.slice(0, 30).map((r) => [r.id, { ck: today, ok: true }])), sources: Object.fromEntries(Array.from({ length: 21 }, (_, i) => ["s" + i, { checked: today }])) }, /one call takes 50/],
  ];
  const bad = cases.filter(([name, batch, want]) => {
    const found = problems(batch, now, today, known);
    const ok = want ? found.some((p) => want.test(p)) : !found.length;
    if (!ok) console.log(`SELF-TEST ${name}: got ${JSON.stringify(found)}`);
    return !ok;
  });
  const [w] = writes({ roles: { "northwind-coach": { open: "closed" } } }, now);
  if (w.op !== "update" || w.ifVersion !== 3) bad.push(["the write names the version it changes"]);
  console.log(bad.length ? `kit batch self-test: ${bad.length} failed` : `kit batch self-test: ${cases.length + 1} cases ok`);
  return bad.length ? 1 : 0;
}

if (require.main === module) {
  const [folder, file, out] = process.argv.slice(2);
  if (folder === "--self-test") process.exitCode = selfTest();
  else {
    if (!out) {
      console.error("usage: node refresh/kit/check-batch.js <folder with the saved collections> <batch.json> <writes.json>");
      process.exit(2);
    }
    const batch = JSON.parse(fs.readFileSync(file, "utf8")), now = load(folder);
    const found = problems(batch, now, new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" }), kit());
    found.forEach((p) => console.log("ITEM " + p));
    if (!found.length) fs.writeFileSync(out, JSON.stringify(writes(batch, now), null, 1));
    console.log(found.length ? `kit batch: ${found.length} problem(s), nothing was written` : `kit batch: ok, ${writes(batch, now).length} writes in ${out}`);
    process.exitCode = found.length ? 1 : 0;
  }
}
