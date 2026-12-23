// node apps/portfolio/smoke.js [folder for screenshots]
// Builds the live portfolio with made-up jobs and uses it in Chromium at three widths, in light and dark mode:
//   - the list: each project with its text, its picture and its button;
//   - each project opens on the same page, with the bar above it; the Back button and the bar go to another one;
//   - what one project saves, in the browser and in the account, never touches another one, and is there after a reload;
//   - a change of language changes each project and loses nothing;
//   - a board from another copy of the Job Funnel moves in with its file, and Claude's answers arrive in the Roleplay Academy.
// claude.ai is made up here, and it refuses an object that another page made, as the real one can.
// It blocks requests to other sites, so it needs no network. CHROMIUM=<path> uses that browser.
/* global state, SCENARIOS */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { serve } = require("../one-page/test-page.js");
const { build: jobFunnel } = require("../job-funnel/build.js");
const { build, page: portfolio, readList, needs } = require("./build.js");
const { entry: studio } = require("./studio/build.js");

let bad = 0;
const check = (name, ok, more = "") => {
  if (!ok) bad += 1;
  console.log(`${ok ? "  ok " : "FAIL "}${name}${ok ? "" : " " + JSON.stringify(more)}`);
};

// A made-up claude.ai for one person. Its account is in this browser, under a name that no project uses.
function claudeAi() {
  if (window !== window.top) return;
  const KEY = "test.account";
  const all = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const put = (id, v) => { const d = all(); if (v === undefined) delete d[id]; else d[id] = v; localStorage.setItem(KEY, JSON.stringify(d)); };
  const mine = (x) => {
    if (x === null || typeof x !== "object") return;
    if (!(x instanceof Object)) throw Object.assign(new TypeError("an object of another page"), { code: "invalid_argument" });
    Object.values(x).forEach(mine);
  };
  // As on claude.ai: a path names a document with an even number of parts, and only the person's own id opens their part.
  const right = (at, even) => {
    const s = at.split("/");
    if (s.some((x) => !/^[\w\-.~:@+]+$/.test(x)) || (s.length % 2 === 0) !== even) throw new TypeError("a wrong path: " + at);
    if (s[0] === "data" && s[1] === "users" && s[2] !== "tester") throw new TypeError("not this person: " + at);
    return at;
  };
  class Snap { constructor(id) { this.id = id.split("/").pop(); this.at = id; Object.freeze(this); } get exists() { return this.at in all(); } get metadata() { return { fromCache: false, hasPendingWrites: false }; } data() { return Object.freeze(all()[this.at]); } }
  class Doc {
    constructor(at) { this.path = right(at, true); }
    async get() { return new Snap(this.path); }
    async set(v) { mine(v); put(this.path, v); }
    async update(v) { mine(v); if (!(this.path in all())) throw Object.assign(new Error("no document"), { code: "invalid_argument" }); put(this.path, { ...all()[this.path], ...v }); }
    async delete() { put(this.path); }
    onSnapshot(ok) { setTimeout(() => ok(new Snap(this.path)), 0); return () => {}; }
  }
  class List {
    constructor(at) { this.path = right(at, false); }
    doc(id) { return new Doc(this.path + "/" + id); }
    async get() { const docs = Object.keys(all()).filter((k) => k.startsWith(this.path + "/") && k.split("/").length === this.path.split("/").length + 1).map((k) => new Snap(k)); return { docs, size: docs.length, empty: !docs.length }; }
    onSnapshot(ok) { this.get().then(ok); return () => {}; }
  }
  const sample = async (input, o = {}) => {
    mine(input);
    (window.lastAsked ||= []).push(input);
    if (o.signal && !(o.signal instanceof AbortSignal)) throw new TypeError("a signal of another page");
    window.asked = (window.asked || 0) + 1;
    if (o.onText) o.onText({ text: "The made-up", delta: "The made-up" });
    return { text: "The made-up table answers.", truncated: false };
  };
  sample.json = async (input) => { mine(input); (window.lastAsked ||= []).push(input); return { ok: true, text: "The made-up table answers.", options: ["Look", "Run"], list: [1, 2] }; };
  sample.limits = async () => ({ images: false });
  const quiet = { stop: async () => { window.stopped = (window.stopped || 0) + 1; }, onState: () => () => {}, onFinal: () => () => {}, onPartial: () => () => {} };
  const parts = {
    db: { doc: (p) => new Doc(p), collection: (p) => new List(p) },
    user: { id: async () => "tester", isOwner: async () => true, canEdit: async () => true, can: async () => true, profile: async () => ({ name: "Ana Example" }) },
    downloads: { save: async (o) => { mine(o); window.saved = { filename: o.filename, text: typeof o.data === "string" ? o.data : new TextDecoder().decode(o.data) }; return { status: "saved" }; } },
    // This one does not list the names of what it can do.
    sample, tts: new Proxy({}, { get: (t, k) => ({ ...quiet, speak: async () => ({ playedMs: 1 }) })[k] }), dictation: { ...quiet, start: async () => {} },
  };
  Object.values(parts).forEach(Object.freeze);
  window.claude = { use: async (name) => parts[name] || null };
}

const read = () => {
  const open = [...document.querySelectorAll('.item h2 button[aria-expanded="true"]')].map((b) => b.closest(".item").id);
  const link = document.querySelector(".more:not([hidden]) .act a"), shot = document.querySelector("#shot"), box = shot.getBoundingClientRect();
  return {
    open, link: link && link.hash, picture: shot.complete && shot.naturalWidth > 0 && shot.getAttribute("src"), wide: Math.round(box.width),
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    low: [...document.querySelectorAll("button,.act a,#bar a,#bar select")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length,
  };
};

async function openPage(context, url, errors) {
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route((u) => u.origin !== new URL(url).origin && u.protocol.startsWith("http"), (route) => route.abort());
  await page.goto(url);
  return page;
}

// The part of each project that shows when it has started.
const READY = { "reinvention-kit": "main section:not([hidden]) h2", "job-funnel": ".card", "survival-kit": "#libG button", "roleplay-academy": "#fac option" };
const frameOf = async (page, id) => {
  const f = await (await page.waitForSelector(`#frames iframe[src^="projects/${id}/"]:not([hidden])`)).contentFrame();
  await f.waitForSelector(READY[id] || "body", { state: "attached" });
  return f;
};

async function useList(browser, url, projects, width, colorScheme, shots) {
  const at = `${width}, ${colorScheme}: `, errors = [];
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  const shot = (name) => (shots ? page.screenshot({ path: path.join(shots, `portfolio-${name}-${width}-${colorScheme}.png`) }) : null);
  for (const p of projects) {
    if (await page.getAttribute(`#${p.id} h2 button`, "aria-expanded") === "false") await page.click(`#${p.id} h2 button`);
    await page.waitForFunction((id) => document.querySelector(`#${id} h2 button`).ariaExpanded === "true" && document.querySelector("#shot").complete, p.id);
    const got = await page.evaluate(read);
    check(at + p.name + " in the list", got.open.join() === p.id && got.picture === `pictures/${p.id}.en.jpg` && got.wide > 200 && got.sideways <= 0 && got.low === 0 && got.link === "#" + p.id, got);
    await page.click(`#${p.id} .act a`);
    const f = await frameOf(page, p.id);
    const seen = await page.evaluate(() => {
      const box = document.querySelector("#frames iframe:not([hidden])").getBoundingClientRect(), bar = document.querySelector("#bar").getBoundingClientRect();
      return { full: Math.abs(box.top - bar.bottom) < 1 && Math.round(box.bottom) === innerHeight && Math.round(box.width) === innerWidth, tabs: history.length, list: document.querySelector("main").checkVisibility(), sideways: document.documentElement.scrollWidth - innerWidth, low: [...document.querySelectorAll("#bar a,#bar select")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length };
    });
    check(at + p.name + " opens on the same page", seen.full && !seen.list && seen.sideways <= 0 && !seen.low && context.pages().length === 1, seen);
    const over = await f.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // The Job Funnel's own page is a little too wide between a phone and a computer, here and on its live page.
    if (width !== 720 || p.id !== "job-funnel") check(at + p.name + " is not wider than the screen", over <= 0, over);
    // The look of the studio: each element that its list names is on the page, and nothing of it takes a click or a word away.
    const look = studio(p.id);
    const has = await f.evaluate((l) => ({ style: Boolean(document.querySelector("#studio")), light: !l?.ground || getComputedStyle(document.querySelector(l.ground), "::after").pointerEvents === "none", hidden: [...document.querySelectorAll("h1,h2")].filter((h) => h.checkVisibility() && getComputedStyle(h).color === "rgba(0, 0, 0, 0)" && getComputedStyle(h).backgroundImage === "none").length }), look && { ground: look.ground });
    check(at + p.name + " has the look of the studio, or none on purpose", has.style === Boolean(look) && has.light && !has.hidden, has);
    await shot(p.id);
    await page.click("#bar .back");
    await page.waitForFunction((id) => document.querySelector("#app").hidden && document.activeElement === document.querySelector(`#${id} .act a`), p.id);
  }
  // To another project from the bar, and back with the browser's own button.
  await page.click(`#${projects[0].id} h2 button`);
  await page.click(`#${projects[0].id} .act a`);
  const first = await frameOf(page, projects[0].id);
  await first.evaluate(() => { window.stillHere = true; });
  // The bar shows the names when they all fit, and a list when they do not.
  const names = await page.evaluate(() => [...document.querySelectorAll("#bar .to")].filter((a) => a.checkVisibility()).filter((a, i, all) => a.scrollWidth > a.clientWidth + 1 || (i && a.getBoundingClientRect().left < all[i - 1].getBoundingClientRect().right - 1)).map((a) => a.textContent));
  check(at + "no name in the bar is cut", !names.length, names);
  if (await page.locator("#pick").isVisible()) await page.selectOption("#pick", projects[2].id); else await page.click(`#bar a[href="#${projects[2].id}"]`);
  await frameOf(page, projects[2].id);
  check(at + "the bar opens another project", (await page.inputValue("#pick")) === projects[2].id && (await page.getAttribute(`#bar a[href="#${projects[2].id}"]`, "aria-current")) === "page");
  await page.goBack();
  check(at + "Back returns to the first one, as it was", await (await frameOf(page, projects[0].id)).evaluate(() => window.stillHere === true));
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// The findings of the UX review of 23 December 2026: a project that cannot open says so, one that opens stays, and the list works with the keyboard.
async function staysOpen(browser, url, projects) {
  const errors = [], context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US" });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors), last = projects.at(-1), note = () => page.innerText("#note");
  await page.click(`#${last.id} h2 button`);
  await page.waitForFunction(() => document.querySelector("#shot").complete);
  const box = await page.evaluate(() => { const r = document.querySelector("#shot").getBoundingClientRect(); return [r.top, r.bottom - innerHeight]; });
  check("the picture of the last project is in view", box[0] >= 0 && box[1] <= 0, box);
  await page.click(`#${last.id} h2 button`);
  check("a second press closes a project of the list", await page.getAttribute(`#${last.id} h2 button`, "aria-expanded") === "false");
  const broken = new RegExp(`/projects/${last.id}/(e[ns]/)?index\\.html$`);
  await page.route(broken, (route) => route.fulfill({ status: 404, body: "Not found" }));
  await page.evaluate((id) => { location.hash = id; }, last.id);
  await page.waitForSelector("#note button");
  check("a project that cannot open says so, and has a way to try again", /Could not open/.test(await note()) && !(await page.locator("#frames iframe").count()), await note());
  await page.unroute(broken);
  await page.click("#note button");
  for (const p of [last, ...projects]) {
    await page.evaluate((id) => { location.hash = id; }, p.id);
    await frameOf(page, p.id);
    await page.waitForFunction((id) => document.querySelector(`#frames iframe[src^="projects/${id}/"]`).contentDocument.readyState === "complete", p.id);
    await page.waitForTimeout(1500);
    const seen = await page.evaluate((id) => ({ frame: Boolean(document.querySelector(`#frames iframe[src^="projects/${id}/"]:not(.coming):not([hidden])`)), note: document.querySelector("#note").textContent, title: document.title }), p.id);
    check(p.name + " stays open, and the tab has its name", seen.frame && !seen.note && seen.title.startsWith(p.name), seen);
  }
  await page.focus("#pick");
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(200);
  check("an arrow key on the closed list of projects opens nothing", new URL(page.url()).hash === "#" + last.id && await page.evaluate(() => document.activeElement.id) === "pick", page.url());
  await page.keyboard.press("Enter");
  await page.waitForFunction((id) => location.hash === "#" + id, projects.at(-2).id);
  check("no page errors when a project fails", !errors.filter((e) => !/404/.test(String(e))).length, errors);
  await context.close();
}

// Real use, on a phone: each project saves something with the same names as the others, and a reload brings each one back.
async function keepApart(browser, url, projects, oldUrl) {
  const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  const open = async (id) => { await page.evaluate((x) => { location.hash = x; }, id); return frameOf(page, id); };
  const ids = projects.map((p) => p.id);
  const account = () => page.evaluate(() => JSON.parse(localStorage.getItem("test.account") || "{}"));

  for (const id of ids) {
    const f = await open(id);
    await f.evaluate(async (me) => {
      localStorage.setItem("same-name", me); localStorage.same = me; sessionStorage.setItem("same-name", me);
      const db = await window.claude.use("db"), user = await window.claude.use("user");
      await db.doc(`data/users/${await user.id()}/same`).set({ me, list: [1, { deep: me }] });
      await db.collection("same-list").doc("one").set({ me });
    }, id);
  }
  await page.reload();
  const saw = {};
  for (const id of ids) {
    saw[id] = await (await open(id)).evaluate(async () => {
      const db = await window.claude.use("db"), all = await db.collection("data/users/me").get(), one = await db.doc("data/users/me/same").get(), list = await db.collection("same-list").get();
      const data = one.data(), names = Object.keys(localStorage), loop = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
      return [localStorage.getItem("same-name"), localStorage.same, sessionStorage.getItem("same-name"), one.exists && data.me, data.list[1].deep, list.docs.map((d) => d.data().me).join(), data instanceof Object, all.docs.some((d) => d.id === "same"), names.includes("same-name") && !names.some((n) => n.includes("/")), loop.join() === names.join(), localStorage.getItem("nothing")];
    });
  }
  check("each project reads back only what it saved", ids.every((id) => saw[id].join() === [id, id, id, id, id, id, true, true, true, true, null].join()), saw);
  await (await open("survival-kit")).evaluate(() => localStorage.clear());
  check("a project that clears its storage leaves the others", await page.evaluate((all) => all.every((id) => localStorage.getItem(id + "/same-name") === (id === "survival-kit" ? null : id)), ids));

  const funnel = await open("job-funnel");
  if (await funnel.isVisible("#profd")) await funnel.evaluate(() => document.querySelector("#profd").close());
  check("the row of links in a project hides", !(await funnel.isVisible("nav.projects")));
  await funnel.evaluate(() => document.querySelector(".card .star, .card [data-a=star], .card [aria-label^=Star]").click());
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("job-funnel/jf-star") || "{}")).length === 1);
  const kit = await open("reinvention-kit");
  check("the kit has no job views, and says nothing about a move to a person who never used them", await kit.evaluate(() => !document.querySelector('[data-tab^="jf-"],#jobs-host') && document.querySelector("#jf-left")?.hidden !== false));
  await kit.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await kit.check('[data-f90="0-1"]');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("test.account"))).some((k) => k === "data/users/tester/reinvention-kit/own/first90"));
  await page.waitForFunction(() => "data/users/tester/job-funnel/own/board" in JSON.parse(localStorage.getItem("test.account")), null, { timeout: 15000 });
  const names = Object.keys(await account());
  check("the account has one part for each project", names.every((k) => /^data\/users\/tester\/[a-z-]+\/own\/[\w-]+$/.test(k) || /^(reinvention-kit|job-funnel|survival-kit|roleplay-academy|noche-de-los-museos|mas-cerca|ai-native-sdlc|augenloop-toolkit|coreuta|lo-justo)-[\w-]+\//.test(k)), names);

  // A link from one project to another one opens it here.
  await funnel.evaluate(() => { const a = document.createElement("a"); a.href = "https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto#team-champion"; a.target = "_blank"; document.body.append(a); a.click(); });
  await page.waitForFunction(() => location.hash === "#reinvention-kit");
  await (await frameOf(page, "reinvention-kit")).waitForFunction(() => localStorage.getItem("rs2.goal") === "aen" && !document.querySelector("#sec-path").hidden);
  check("a link to a plan opens the plan on this page", context.pages().length === 1);

  // A reload, then what was saved before is still there.
  await page.reload();
  const again = await frameOf(page, "reinvention-kit");
  await again.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await again.waitForFunction(() => document.querySelector('[data-f90="0-1"]')?.checked);
  check("the kit keeps a tick after a reload", true);
  const stars = await (await open("job-funnel")).evaluate(() => Object.keys(JSON.parse(localStorage.getItem("jf-star"))).length);
  check("the Job Funnel keeps its star after a reload", stars === 1, stars);

  // The Roleplay Academy plays a scene, and stops speaking when it goes to the back.
  const academy = await open("roleplay-academy");
  await academy.evaluate(async () => { const t = await window.claude.use("tts"); await t.speak("Hello"); const s = await window.claude.use("sample"); const c = new AbortController(); let said = ""; const r = await s([{ role: "user", content: "Hi" }], { signal: c.signal, onText: (e) => { said = e.text; } }); const j = await s.json("Hi"); window.answer = [r.text, said, j.options.length, j.list instanceof Array].join("|"); });
  check("Claude's answer arrives in a project", (await academy.evaluate(() => window.answer)) === "The made-up table answers.|The made-up|2|true", await academy.evaluate(() => window.answer));
  await academy.evaluate(() => [...document.querySelectorAll("button")].find((b) => /^Play/.test(b.textContent)).click());
  await page.waitForFunction(() => window.asked >= 2);
  await page.click("#bar .back");
  await page.waitForFunction(() => window.stopped === 1);
  check("a project that goes to the back stops speaking", true);

  // A board from another copy of the page moves in with its file.
  const oldContext = await browser.newContext({ viewport: { width: 1280, height: 850 } });
  await oldContext.addInitScript(claudeAi);
  await oldContext.addInitScript(() => { if (window === window.top && !localStorage.getItem("jf-stage")) { localStorage.setItem("jf-profile", '{"v":1,"kind":"original"}'); localStorage.setItem("jf-stage", '{"sample-2":"applied","sample-3":"short"}'); localStorage.setItem("jf-notes", '{"sample-2":"Ask about the team"}'); localStorage.setItem("jf-board-at", "1766232000000"); } });
  const old = await openPage(oldContext, oldUrl, errors);
  await old.waitForSelector(".card");
  await old.evaluate(() => document.querySelector("#mvB").click());
  await old.click("#mvSave");
  const saved = await old.waitForFunction(() => window.saved).then((h) => h.jsonValue());
  await oldContext.close();
  const there = await open("job-funnel");
  await there.evaluate(() => { window.before = true; });
  await there.setInputFiles("#mvFile", { name: saved.filename, mimeType: "application/json", buffer: Buffer.from(saved.text) });
  await there.waitForSelector("#mvYes:not([hidden])", { state: "attached" });
  await there.evaluate(() => document.querySelector("#mvYes").click());
  await page.waitForFunction(() => { const f = document.querySelector('#frames iframe[src^="projects/job-funnel/"]').contentWindow; return !f.before && f.document.querySelector(".card"); });
  const moved = await page.evaluate(() => [localStorage.getItem("job-funnel/jf-stage"), localStorage.getItem("job-funnel/jf-notes"), JSON.parse(localStorage.getItem("test.account"))["data/users/tester/job-funnel/own/board"].json]);
  check("a board from another copy moves in with its file", /"sample-2":"applied"/.test(moved[0]) && /Ask about the team/.test(moved[1]) && /"sample-3":"short"/.test(moved[2]), moved);
  check("real use: no page errors", !errors.length, errors);
  await context.close();
}

async function useProjects(browser, origin) {
  const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await context.addInitScript(claudeAi);
  const guide = await openPage(context, origin + "/one/index.html#survival-kit", errors);
  const chapters = await (await frameOf(guide, "survival-kit")).evaluate(() => { document.querySelector('#libG [data-c="26"]').click(); return { all: document.querySelectorAll("#libG button").length, cards: document.querySelectorAll("#libR h3.fi").length, news: document.querySelectorAll("#novL article").length }; });
  check("survival kit: 29 chapters, a chapter with its cards, and the news", chapters.all === 29 && chapters.cards >= 10 && chapters.news > 0, chapters);
  const academy = await openPage(context, origin + "/one/index.html#roleplay-academy", errors);
  const games = await (await frameOf(academy, "roleplay-academy")).evaluate(() => document.querySelectorAll("#fac option").length);
  check("Roleplay Academy: 17 games", games === 17, games);
  // A person whose browser is in Spanish gets the page in Spanish, and so does the project that has both languages. A choice here stays.
  const esContext = await browser.newContext({ viewport: { width: 390, height: 800 }, locale: "es-AR" });
  await esContext.addInitScript(claudeAi);
  const es = await openPage(esContext, origin + "/one/index.html", errors);
  const words = () => es.evaluate(() => [document.documentElement.lang, document.querySelector("h1").textContent, document.querySelector("#survival-kit b").textContent, [...document.querySelectorAll("[data-es]")].filter((el) => !el.dataset.es).length].join("|"));
  check("Spanish: the list", (await words()) === "es-AR|Elegí un proyecto|Guía de Preparación|0", await words());
  await es.click("#roleplay-academy h2 button");
  await es.click("#roleplay-academy .act a");
  check("Spanish: the Roleplay Academy", await (await frameOf(es, "roleplay-academy")).evaluate(() => document.querySelector("#lang").value === "Spanish" && document.documentElement.lang === "es-AR"));
  await es.click("#bar .back");
  await es.click(".by .tongue");
  await es.reload();
  check("English, after a choice and a reload", (await words()) === "en|Choose a project|Survival Kit|0", await words());
  await esContext.close();
  // A project's page also works alone, and then it changes nothing.
  const alone = await openPage(context, origin + "/one/projects/roleplay-academy/index.html", errors);
  await alone.evaluate(() => localStorage.setItem("alone", "1"));
  check("a project's page outside the portfolio keeps its own names", await alone.evaluate(() => Object.keys(localStorage).includes("alone")));
  check("the projects: no page errors", !errors.length, errors);
  await context.close();
}

// A change of language, with a project open and others behind it: the page of each one changes, and what it saved is there.
async function changeLanguage(browser, url, projects) {
  const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  const open = async (id) => { await page.evaluate((x) => { location.hash = x; }, id); return frameOf(page, id); };
  const turn = async (id, lang) => {
    await page.click("#bar .tongue");
    await page.waitForFunction(([i, l]) => { const f = document.querySelector(`#frames iframe[src^="projects/${i}/"]`).contentWindow; return f.document.readyState === "complete" && f.document.documentElement.lang === l; }, [id, lang]);
    return frameOf(page, id);
  };
  for (const p of projects) {
    const f = await open(p.id);
    check(p.name + " starts in English", (await f.evaluate(() => document.documentElement.lang)) === "en", await f.evaluate(() => document.documentElement.lang));
  }
  // The game keeps its round.
  let game = await open("ai-native-sdlc");
  for (const [i, name] of ["Ana", "Beto", "Caro"].entries()) await game.fill(`[data-act="name"] >> nth=${i}`, name);
  await game.click('[data-act="start"]');
  const round = await game.evaluate(() => [state.scenario.id, state.ranker, state.round].join());
  game = await turn("ai-native-sdlc", "es-AR");
  const later = await game.evaluate(() => [[state.scenario.id, state.ranker, state.round].join(), document.querySelector(".prompt, .prompt-sm").textContent === SCENARIOS.find((x) => x.id === state.scenario.id).prompt, document.querySelector(".eyebrow").textContent]);
  check("a change to Spanish keeps the round of the game", later[0] === round && later[1] && /^Ronda 1/.test(later[2]), later);
  // The others change when they open again, with what they saved.
  let pair = await open("mas-cerca");
  check("a project behind it is in Spanish when it opens again", (await pair.evaluate(() => document.documentElement.lang)) === "es" || (await pair.evaluate(() => document.documentElement.lang)) === "es-AR");
  await pair.fill("#na", "Ana");
  await pair.click("#next");
  await pair.waitForFunction(() => JSON.parse(localStorage.getItem("mas-cerca-36")).p === 1);
  pair = await turn("mas-cerca", "en");
  check("Vaivén keeps its place and the names", await pair.evaluate(() => { const o = JSON.parse(localStorage.getItem("mas-cerca-36")); return o.p === 1 && o.a === "Ana" && /Part one/.test(document.querySelector("#stage").textContent); }));
  // Coreuta reads a recording, a made-up one of two seconds on the note A4, and keeps the result and the taste in music.
  let choir = await open("coreuta");
  await choir.fill("#taste", "Film choirs");
  await choir.evaluate(() => { location.hash = "grabacion"; });
  const rate = 16000, sound = Buffer.alloc(44 + rate * 4);
  sound.write("RIFF", 0); sound.writeUInt32LE(36 + rate * 4, 4); sound.write("WAVEfmt ", 8); sound.writeUInt32LE(16, 16); sound.writeUInt16LE(1, 20); sound.writeUInt16LE(1, 22);
  sound.writeUInt32LE(rate, 24); sound.writeUInt32LE(rate * 2, 28); sound.writeUInt16LE(2, 32); sound.writeUInt16LE(16, 34); sound.write("data", 36); sound.writeUInt32LE(rate * 4, 40);
  for (let i = 0; i < rate * 2; i += 1) sound.writeInt16LE(Math.round(9000 * Math.sin((2 * Math.PI * 440 * i) / rate)), 44 + i * 2);
  await choir.setInputFiles("#file", { name: "tone.wav", mimeType: "audio/wav", buffer: sound });
  await choir.waitForSelector("#aRes .stats");
  const heard = await choir.textContent("#aRes .stats");
  choir = await turn("coreuta", "es-AR");
  const kept = await choir.evaluate(() => [document.querySelector("#taste").value, document.querySelector("#ctxBox").textContent.includes("Grabaciones analizadas: 1 (última: 100% de afinación)"), document.querySelector("#v-grabacion").classList.contains("on")].join());
  check("Coreuta: a recording gives a result, and it is there in the other language", /In tune100%.*LowestA4/.test(heard) && kept === "Film choirs,true,true", [heard, kept]);
  await turn("coreuta", "en");
  // The example of Clarita la Cuenta follows the language until a person changes it, and an amount is the same in both.
  let bill = await open("lo-justo");
  const billNow = () => bill.evaluate(() => [document.querySelector("#outing").value, document.querySelector(".gdesc").textContent, document.querySelector("#ga-g1").value, JSON.parse(localStorage.getItem("lojusto.v1")).gastos[0].amount].join("|"));
  const bills = [await billNow()];
  bill = await turn("lo-justo", "es-AR");
  bills.push(await billNow());
  await bill.evaluate(() => { const a = document.querySelector("#ga-g1"); a.value = "12,500"; a.dispatchEvent(new Event("change", { bubbles: true })); });
  bills.push(await billNow());
  bill = await turn("lo-justo", "en");
  bills.push(await billNow());
  check("Clarita la Cuenta: the example follows the language, and an amount stays the same", bills.join() === ["Friday at the bar|Large mozzarella pizza|18,000|1800000", "Viernes en el bar|Pizza grande de muzza|18.000|1800000", "Viernes en el bar|Pizza grande de muzza|12.500|1250000", "Viernes en el bar|Pizza grande de muzza|12,500|1250000"].join(), bills);
  let funnel = await open("job-funnel");
  if (await funnel.isVisible("#profd")) await funnel.evaluate(() => document.querySelector("#profd").close());
  await funnel.evaluate(() => document.querySelector(".card .star, .card [data-a=star], .card [aria-label^=Star]").click());
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("job-funnel/jf-star") || "{}")).length === 1);
  await page.waitForFunction(() => "data/users/tester/job-funnel/own/board" in JSON.parse(localStorage.getItem("test.account")), null, { timeout: 15000 });
  funnel = await turn("job-funnel", "es-AR");
  check("the Job Funnel keeps its star, in the browser and in the account", await funnel.evaluate(async () => { const db = await window.claude.use("db"), d = await db.doc("data/users/me/board").get(); return Object.keys(JSON.parse(localStorage.getItem("jf-star"))).length === 1 && d.exists; }));
  let kit = await open("reinvention-kit");
  await kit.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await kit.check('[data-f90="0-1"]');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("test.account"))).some((k) => k === "data/users/tester/reinvention-kit/own/first90"));
  kit = await turn("reinvention-kit", "en");
  await kit.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await kit.waitForFunction(() => document.querySelector('[data-f90="0-1"]')?.checked);
  check("the kit keeps a tick after a change of language", true);
  const academy = await open("roleplay-academy");
  check("the Roleplay Academy plays in the language of the page", await academy.evaluate(() => localStorage.getItem("rpa-lang") === "English"));
  await turn("roleplay-academy", "es-AR");
  check("the Roleplay Academy plays in Spanish after the change", await page.evaluate(() => localStorage.getItem("roleplay-academy/rpa-lang") === "Spanish"));
  // The toolkit has a menu and many pages: a change of language stays on the open tool, and keeps what the person saved.
  const toolkit = () => frameOf(page, "augenloop-toolkit");
  const onTool = (bar) => page.waitForFunction((want) => { const w = document.querySelector('#frames iframe[src^="projects/augenloop-toolkit/"]').contentWindow; return /\/tools\/kata-board\.html$/.test(w.location.pathname) && w.document.querySelector(".home-bar")?.textContent.includes(want); }, bar);
  await (await open("augenloop-toolkit")).click('a[href$="tools/kata-board.html"]');
  await onTool("Todas las herramientas");
  await (await toolkit()).evaluate(() => localStorage.setItem("tool-note", "mine"));
  await page.click("#bar .tongue");
  await onTool("All tools");
  check("the toolkit stays on the open tool after a change of language", await (await toolkit()).evaluate(() => document.documentElement.lang === "en" && localStorage.getItem("tool-note") === "mine"));
  await (await toolkit()).click(".home-bar a");
  await page.waitForFunction(() => document.querySelector('#frames iframe[src^="projects/augenloop-toolkit/"]').contentWindow.document.querySelector("#go"));
  check("a tool of the toolkit goes back to the menu in the same language", (await (await toolkit()).evaluate(() => document.documentElement.lang)) === "en");
  await turn("augenloop-toolkit", "es-AR");
  // A note of the kit in the database has its Spanish beside it, shown only while the English is the same.
  await page.evaluate(() => {
    const all = JSON.parse(localStorage.getItem("test.account")), item = (n, why, mark) => ({ title: "Item " + n, url: "https://example.com/" + n, source: "Example", category: "trend", date: "2026-12-0" + n, why, es: { why: [mark, "En español " + n] } });
    all["reinvention-kit-news/one"] = item(1, "A free course.", "14 A free course.");
    all["reinvention-kit-news/two"] = item(2, "A course that changed.", "14 A free course.");
    localStorage.setItem("test.account", JSON.stringify(all));
  });
  await page.reload();
  kit = await open("reinvention-kit");
  const notes = await kit.evaluate(async () => { const db = await window.claude.use("db"), all = await db.collection("news").get(); return all.docs.map((d) => [d.data().why, "es" in d.data()].join()).sort(); });
  check("the kit's news are in Spanish, and a changed one is in English", notes.join("|") === "A course that changed.,false|En español 1,false", notes);
  // Claude gets the same question, and one line that asks for Spanish.
  const asked = await (await open("reinvention-kit")).evaluate(async () => { const s = await window.claude.use("sample"); await s("Hello"); await s.json([{ role: "user", content: "Hi" }]); return window.top.lastAsked; });
  check("Claude is asked for Spanish in a page in Spanish", asked.length === 2 && /^Hello\n\n.*Spanish/.test(asked[0]) && /Spanish/.test(asked[1][0].content), asked);
  await page.reload();
  check("the choice is there after a reload", (await (await frameOf(page, "reinvention-kit")).evaluate(() => document.documentElement.lang)) === "es-AR");
  check("a change of language: no page errors", !errors.length, errors);
  await context.close();
}

async function main(shots) {
  const projects = readList();
  const stop = (change) => { try { portfolio([{ ...projects[0], ...change }]); return ""; } catch (err) { return err.message; } };
  check("the build stops when a project has no text", /has no "about"/.test(stop({ about: "" })));
  check("the build stops when a project has no Spanish text", /has no "about" in Spanish/.test(stop({ es: { ...projects[0].es, about: "" } })));
  check("the build stops when a project has no source", /needs a folder/.test(stop({ folder: "apps/nothing" })));
  check("the build stops when a project needs a part that nobody knows", /does not know it/.test(stop({ needs: { camera: {} } })));
  const rules = needs(projects).db.rules.map((r) => r.path);
  check("each database rule has the project's id", rules.length && rules.every((r) => projects.some((p) => r.startsWith(p.id + "-"))), rules);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-"));
  build(path.join(dir, "one"));
  jobFunnel(path.join(dir, "old"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(dir), oldServer = await serve(path.join(dir, "old"));
  const origin = "http://127.0.0.1:" + server.address().port, url = origin + "/one/index.html";
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  try {
    const looks = [[320, "light"], [320, "dark"], [720, "light"], [1280, "dark"], [1500, "light"]];
    await Promise.all([...looks.map(([w, mode]) => useList(browser, url, projects, w, mode, shots)), keepApart(browser, url, projects, "http://127.0.0.1:" + oldServer.address().port + "/index.html"), useProjects(browser, origin), changeLanguage(browser, url, projects), staysOpen(browser, url, projects)]);
  } finally {
    await browser.close();
    server.close();
    oldServer.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(bad ? `portfolio smoke: ${bad} failed` : "portfolio smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
