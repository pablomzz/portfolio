// node apps/portfolio/smoke.js [folder for screenshots]
// Builds the live portfolio with made-up jobs and uses it in Chromium at three widths, in light and dark mode:
//   - the first slide leads with four projects and the questions that they answer, the last one says who Pablo is, and #about has the page about Pablo, in two languages;
//   - #mistakes says what the AI got wrong here, #your-data says what happens with a visitor's data, and the foot leads to both;
//   - the carousel: each project has its slide, with its text, its picture and its button, and its name goes straight to it;
//   - a finger, the arrow keys, the two arrows and the edge of the next slide each move one step;
//   - each project opens on the same page, with the bar above it; the Back button and the bar go to another one;
//   - what one project saves, in the browser and in the account, never touches another one, and is there after a reload;
//   - a change of language changes each project and loses nothing;
//   - each slide leads to how its project was built, and from there to the project and back;
//   - the part of the job board that only the owner sees is there for the owner, and leaves no trace for anyone else;
//   - a board from another copy of the Job Funnel moves in with its file, and Claude's answers arrive in the Roleplay Academy.
//   - an old address leads here, with what a person saved there (moved/smoke.js).
// claude.ai is made up here, and it refuses an object that another page made, as the real one can.
// It blocks requests to other sites, so it needs no network. CHROMIUM=<path> uses that browser.
/* global axe, state, SCENARIOS */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { serve } = require("../one-page/test-page.js");
const { build: jobFunnel } = require("../job-funnel/build.js");
const { build, page: portfolio, readList, needs } = require("./build.js");
const stories = require("./stories.js");
const { about, problems: aboutProblems, LINKEDIN } = require("./about.js");
const { start, problems: startProblems } = require("./start.js");
const { mistakes, problems: mistakeProblems } = require("./mistakes.js");
const { entry: studio } = require("./studio/build.js");
const moved = require("./moved/smoke.js");
const SAVED = require("./saved.js");

const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

let bad = 0;
const check = (name, ok, more = "") => {
  if (!ok) bad += 1;
  console.log(`${ok ? "  ok " : "FAIL "}${name}${ok ? "" : " " + JSON.stringify(more)}`);
};

// A made-up claude.ai for one person. Its account is in this browser, under a name that no project uses. The person owns the
// page, unless "who" says { owner: false }, or { out: true } for a person with no account.
function claudeAi(who) {
  const owns = !who || who.owner !== false;
  // As on claude.ai: each frame inside the page has a window.claude of its own. It gives nothing, and nobody can define it again.
  if (window !== window.top) { Object.defineProperty(window, "claude", { value: Object.defineProperty({}, "use", { value: async () => null, writable: true, configurable: true }) }); return; }
  const KEY = "test.account";
  if (who && who.docs && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(who.docs));
  if (who && who.out) { window.claude = { use: async () => null }; return; }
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
  class Snap { constructor(id) { this.id = id.split("/").pop(); this.at = id; Object.freeze(this); } get exists() { return this.at in all() && (owns || !this.at.startsWith("job-funnel-owner/")); } get metadata() { return { fromCache: false, hasPendingWrites: false }; } data() { return this.exists ? Object.freeze(all()[this.at]) : undefined; } }
  class Doc {
    constructor(at) { this.path = right(at, true); }
    async get() { (window.reads ||= []).push(this.path); if (who && who.down && !sessionStorage.up && this.path.startsWith("job-funnel-owner/")) throw Object.assign(new Error("no answer"), { code: "unavailable" }); return new Snap(this.path); }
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
    user: { id: async () => "tester", isOwner: async () => owns, canEdit: async () => owns, can: async () => true, profile: async () => ({ name: "Ana Example" }) },
    downloads: { save: async (o) => { mine(o); window.saved = { filename: o.filename, text: typeof o.data === "string" ? o.data : new TextDecoder().decode(o.data) }; return { status: "saved" }; } },
    // This one does not list the names of what it can do.
    sample, tts: new Proxy({}, { get: (t, k) => ({ ...quiet, speak: async () => ({ playedMs: 1 }) })[k] }), dictation: { ...quiet, start: async () => {} },
  };
  Object.values(parts).forEach(Object.freeze);
  window.claude = { use: async (name) => parts[name] || null };
}

// What the front page shows once it stands still. The other slides are inert, so nobody reaches them by mistake.
const read = () => {
  const slides = [...document.querySelectorAll(".slide")], names = [...document.querySelectorAll(".names button")], here = slides.filter((s) => !s.inert), [slide] = here;
  const at = slides.indexOf(slide), beside = (slides[at + 1] || slides[at - 1]).getBoundingClientRect(), shot = slide.querySelector(".shot"), img = shot.querySelector("img"), box = shot.getBoundingClientRect(), pic = img.getBoundingClientRect(), frame = slide.getBoundingClientRect(), view = slide.parentElement.getBoundingClientRect();
  return {
    open: here.map((s) => s.id), named: names.filter((b) => b.ariaCurrent === "true").map((b) => b.getAttribute("aria-controls")), link: slide.querySelector(".act a").hash,
    picture: img.complete && img.naturalWidth > 0 && img.getAttribute("src"), wide: Math.round(box.width), high: Math.round(box.height),
    filled: pic.left <= box.left + 1 && pic.top <= box.top + 1 && pic.right >= box.right - 1 && pic.bottom >= box.bottom - 1,
    top: view.top >= 0, whole: frame.left >= view.left && frame.right <= view.right + 1, edge: Math.round(Math.min(view.right, beside.right) - Math.max(view.left, beside.left)),
    cut: [...slide.querySelectorAll("h2,.say,.act a,.act button"), ...names.map((b) => b.lastElementChild), document.querySelector("h1")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.textContent),
    // 1 is the size that "phone" in projects.json asks for. More is a picture that a high slide has enlarged. Then its title is cut.
    zoom: innerWidth < 900 && img.naturalWidth ? +(Math.max(pic.width / img.naturalWidth, pic.height / img.naturalHeight) / (pic.width / img.naturalWidth)).toFixed(2) : 1, empty: innerWidth < 900 ? Math.round(view.bottom - frame.bottom) : 0,
    away: innerWidth < 900 ? [] : names.filter((b) => !b.closest("[aria-labelledby=group-past]") && b.getAttribute("aria-controls") !== "about" && b.getBoundingClientRect().bottom > innerHeight).map((b) => b.textContent),   // the end of the list can need a scroll in a low window
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    low: [...document.querySelectorAll("button,.act a,#bar a,#bar select")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length,
  };
};
// On a phone the list is closed, and the bar opens it. A browser without the bar, or a computer, has the list on the page.
const openList = async (page) => { if (await page.isVisible("#where") && !(await page.isVisible("#index"))) await page.click("#where"); };
// The archived names are folded away on a phone and on a low window.
const unfold = (page) => page.evaluate(() => { const d = document.querySelector(".names details"); if (d) d.open = true; });
const choose = async (page, id) => { await openList(page); await unfold(page); await page.click(`.names [aria-controls="${id}"]`); };
// The project that the list marks as the one that shows.
const current = (page) => page.evaluate(() => document.querySelector(".names [aria-current=true]")?.getAttribute("aria-controls"));
const listed = (page) => page.evaluate(() => Boolean(document.querySelector("#index:popover-open")));
const stands = (page, id) => page.waitForFunction((x) => { const s = document.getElementById(x), i = s.querySelector("img"), box = s.parentElement; return !s.inert && document.querySelectorAll(".slide:not([inert])").length === 1 && (!i || (i.complete && i.naturalWidth > 0)) && Math.abs(box.scrollLeft - Math.min(s.offsetLeft - box.firstElementChild.offsetLeft, box.scrollWidth - box.clientWidth)) < 2; }, id);

async function openPage(context, url, errors) {
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route((u) => u.origin !== new URL(url).origin && u.protocol.startsWith("http"), (route) => route.abort());
  await page.goto(url);
  return page;
}

// The part of each project that shows when it has started.
const READY = { "ai-coach-kit": "main section:not([hidden]) h2", "job-funnel": ".card", "survival-kit": "#libG button", "roleplay-academy": "#fac option" };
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
  // The owner asked on 29 December 2026 for the archived ones in one column, as the others. A computer 900 pixels high still shows every name.
  if (width >= 900) {
    await page.setViewportSize({ width, height: 900 });
    check(at + "a computer 900 pixels high shows all the names", await page.waitForFunction(() => [...document.querySelectorAll(".names button")].every((b) => b.getBoundingClientRect().bottom <= innerHeight), null, { timeout: 3000 }).then(() => true, () => false));
    check(at + "the archived names are in one column", await page.evaluate(() => new Set([...document.querySelectorAll(".names [aria-labelledby=group-past] button")].map((b) => b.getBoundingClientRect().left)).size === 1));
    await page.setViewportSize({ width, height: 800 });
  }
  for (const p of projects) {
    await choose(page, p.id);
    await stands(page, p.id);
    // Below 900 pixels the row takes a moment to get the height of the slide.
    await page.waitForFunction((id) => innerWidth >= 900 || Math.abs(document.querySelector("#slides").getBoundingClientRect().bottom - document.getElementById(id).getBoundingClientRect().bottom) <= 1, p.id, { timeout: 3000 }).catch(() => {});
    const got = await page.evaluate(read);
    check(at + p.name + " has its slide", got.open.join() === p.id && got.named.join() === p.id && got.picture === `pictures/${p.id}.en.1440.webp` && got.wide > 200 && got.high >= 130 && got.filled && got.sideways <= 0 && got.low === 0 && got.link === "#" + p.id, got);
    check(at + p.name + ": the slide is whole, the edge of the next one shows, no word is cut, and a computer shows the names of the projects that are not archived", got.top && got.whole && got.edge >= 24 && !got.cut.length && !got.away.length, got);
    check(at + p.name + ": the picture has its own size, and nothing is empty below the slide", got.zoom <= 1.05 && Math.abs(got.empty) <= 1, got);
    if (shots) await page.screenshot({ path: path.join(shots, `front-${p.id}-${width}-${colorScheme}.png`) });
    await page.click(`#${p.id} .act a`);
    const f = await frameOf(page, p.id);
    const seen = await page.evaluate(() => {
      const box = document.querySelector("#frames iframe:not([hidden])").getBoundingClientRect(), bar = document.querySelector("#bar").getBoundingClientRect();
      return { full: Math.abs(box.top - bar.bottom) < 1 && Math.round(box.bottom) === innerHeight && Math.round(box.width) === innerWidth, tabs: history.length, list: document.querySelector("main").checkVisibility(), sideways: document.documentElement.scrollWidth - innerWidth, low: [...document.querySelectorAll("#bar a,#bar select")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length };
    });
    check(at + p.name + " opens on the same page", seen.full && !seen.list && seen.sideways <= 0 && !seen.low && context.pages().length === 1, seen);
    const over = await f.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(at + p.name + " is not wider than the screen", over <= 0, over);
    // The look of the studio: each element that its list names is on the page, and nothing of it takes a click or a word away.
    const look = studio(p.id);
    const has = await f.evaluate((l) => ({ style: Boolean(document.querySelector("#studio")), light: !l?.ground || getComputedStyle(document.querySelector(l.ground), "::after").pointerEvents === "none", hidden: [...document.querySelectorAll("h1,h2")].filter((h) => h.checkVisibility() && getComputedStyle(h).color === "rgba(0, 0, 0, 0)" && getComputedStyle(h).backgroundImage === "none").length }), look && { ground: look.ground });
    check(at + p.name + " has the look of the studio, or none on purpose", has.style === Boolean(look) && has.light && !has.hidden, has);
    // A paragraph, a row, a button and a field are texts to read, so they are in Inter. Amounts and codes keep a face with equal widths.
    const faces = ["Inter"];
    const odd = await f.evaluate((faces) => [...document.querySelectorAll("p,li,button,label,input,select,textarea")].filter((e) => e.checkVisibility() && (e.matches("input:not([type=checkbox],[type=radio],[type=file],[type=range]),select,textarea") || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())))
      .map((e) => [getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, ""), e]).filter(([face, e]) => !faces.includes(face) && !/mono/i.test(face) && !e.closest("h1,h2,h3,.names,.mark,.leaflet-container")).map(([face, e]) => `${face}: ${e.tagName} ${(e.textContent || e.id).trim().slice(0, 30)}`).slice(0, 5), faces);
    check(at + p.name + " has its texts in " + faces.join(" or "), !odd.length, odd);
    await shot(p.id);
    await page.click("#bar .back");
    await page.waitForFunction((id) => document.querySelector("#app").hidden && document.activeElement === document.querySelector(`#${id} .act a`), p.id);
  }
  // To another project from the bar, and back with the browser's own button.
  await choose(page, projects[0].id);
  await page.click(`#${projects[0].id} .act a`);
  const first = await frameOf(page, projects[0].id);
  await first.evaluate(() => { window.stillHere = true; });
  // The bar has the button of the phone, with the name of the open project. It opens the list of a computer.
  const named = await page.evaluate(() => { const w = document.querySelector("#bar #where"); return { seen: !!w?.checkVisibility(), text: w?.textContent || "", cut: w ? w.scrollWidth - w.clientWidth : 0 }; });
  check(at + "the bar names the open project", named.seen && named.text.includes(projects[0].name) && named.cut <= 1, named);
  await choose(page, projects[2].id);
  await frameOf(page, projects[2].id);
  check(at + "the list opens another project from the bar", (await current(page)) === projects[2].id && !(await listed(page)));
  await page.goBack();
  check(at + "Back returns to the first one, as it was", await (await frameOf(page, projects[0].id)).evaluate(() => window.stillHere === true));
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// A bar in the light of its project, a way over the names for the Tab key, and a project that takes long.
async function onTheWay(browser, url) {
  const errors = [], context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US", colorScheme: "light" });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  await page.waitForTimeout(300);
  await page.keyboard.press("Tab");
  check("on a computer the Tab key first offers a way over the names", await page.evaluate(() => { const b = document.activeElement, r = b.getBoundingClientRect(); return b.id === "skip" && r.height >= 44 && r.top >= 0 && b.innerText === "Go to the project that shows"; }));
  await page.keyboard.press("Enter");
  check("and it leads to the main button of the slide that shows", await page.evaluate(() => document.activeElement === document.querySelector("#start .act a")));
  // Each slide is in the light of the page, also the one of a project that is always light or always dark.
  const pale = () => page.evaluate(() => {
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), light = (c) => { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
    return [...document.querySelectorAll(".slide")].flatMap((s) => {
      const sky = document.createElement("i"); sky.style.background = "var(--sky)"; s.append(sky);
      const ground = light(getComputedStyle(sky).backgroundColor); sky.remove();
      return [...s.querySelectorAll("h2,.say,.idea")].map((e) => { const text = light(getComputedStyle(e).color), [a, b] = [text, ground].sort((x, y) => x - y); return [s.id, e.className || "h2", +((b + 0.05) / (a + 0.05)).toFixed(1)]; }).filter(([, , ratio]) => ratio < 4.5);
    });
  });
  const faint = [await pale()]; await page.emulateMedia({ colorScheme: "dark" }); faint.push(await pale()); await page.emulateMedia({ colorScheme: "light" });
  check("the words of each slide can be read on its sky, in light and in dark", !faint.flat().length, faint);
  const bright = async (id) => { await page.evaluate((x) => { location.hash = x; }, id); await frameOf(page, id); return page.evaluate(() => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = getComputedStyle(document.querySelector("#app")).backgroundColor; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data[0]; }); };
  const light = [await bright("noche-de-los-museos"), await bright("cordoba-cultural"), await bright("coreuta")];
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = [await bright("noche-de-los-museos"), await bright("cordoba-cultural"), await bright("coreuta")];
  check("the bar over a project that never changes its light has the same light", light[0] < 60 && light[1] > 200 && light[2] > 200 && dark[0] < 60 && dark[1] > 200 && dark[2] < 60, { light, dark });
  let stalled = true;
  await page.route((u) => u.pathname.includes("/projects/movie-picks/"), (route) => { if (!stalled) route.continue(); });   // no answer, and no failure
  await page.evaluate(() => { location.hash = "movie-picks"; });
  check("a project that takes long says so, and offers to try again", await page.waitForFunction(() => /longer than usual/.test(document.querySelector("#note").innerText) && document.querySelector("#note button")?.innerText === "Try again", null, { timeout: 15000 }).then(() => true, () => false));
  // A person leaves it for another project, and comes back: the note and its button are there again.
  await page.evaluate(() => { location.hash = "coreuta"; });
  await frameOf(page, "coreuta");
  await page.evaluate(() => { location.hash = "movie-picks"; });
  check("and it says so again to a person who left and came back", await page.waitForFunction(() => /longer than usual/.test(document.querySelector("#note").innerText), null, { timeout: 3000 }).then(() => true, () => false));
  const late = '#frames iframe[src^="projects/movie-picks/"]';
  await page.evaluate((q) => { document.querySelector(q).dataset.old = "yes"; }, late);
  stalled = false;
  const pressed = await page.click("#note button", { timeout: 3000 }).then(() => true, () => false);
  check("the button to try again can be pressed, and a new start opens it", pressed && await page.waitForFunction((q) => { const f = document.querySelector(q); return f && !f.dataset.old && !f.classList.contains("coming") && !document.querySelector("#note").innerText; }, late, { timeout: 8000 }).then(() => true, () => false));
  check("on the way: no page errors", !errors.length, errors);
  await context.close();
}

// Each way to move, on a phone with a real touch: one step at a time, and never past an end.
async function moves(browser, url, projects) {
  const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-US" });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors), ids = projects.map((p) => p.id), touch = await context.newCDPSession(page);
  const swipe = async (x) => {
    const box = await page.locator("#slides").boundingBox(), from = x < 0 ? 340 : 50, y = Math.round(box.y + 60), at = (type, to) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: to, y }] });
    await at("touchStart", from);
    for (let i = 1; i <= 10; i += 1) { await at("touchMove", from + (x * i) / 10); await page.waitForTimeout(12); }
    await at("touchEnd");
    await page.waitForTimeout(400);   // the browser brings the slide into its place by itself
  };
  const goes = async (name, id, act) => { await act(); const ok = await stands(page, id).then(() => true, () => false); check(`${name}: ${id}`, ok, ok || await page.evaluate(read)); };
  const first = () => page.waitForFunction(() => !document.querySelector("#start").inert && document.querySelectorAll(".slide:not([inert])").length === 1 && document.querySelector("#slides").scrollLeft < 2).then(() => true, () => false);
  const pill = () => page.evaluate(() => { const r = document.querySelector("#where").getBoundingClientRect(); return [document.querySelector("#here-now").innerText, Math.round(r.height)]; });
  const begin = await pill();
  check("on the first slide the button of the list says what it opens", begin.join() === "All projects,44", begin);
  const tall = []; for (const p of projects.slice(0, 9)) { await choose(page, p.id); await stands(page, p.id); const [text, high] = await pill(), name = text.split("\n")[0]; if (name !== p.name || high !== 44) tall.push([name, high]); }
  check("on each slide that button is one line, with the name of the project, so nothing below it jumps", !tall.length, tall);
  await choose(page, "start");
  check("the page starts with where to start", await first() && (await page.textContent("#count")) === "" && (await page.getAttribute("#prev", "aria-disabled")) === "true");
  await goes("a swipe from the first slide", ids[0], () => swipe(-230));
  await swipe(230);
  check("a swipe back to the first slide", await first(), await page.evaluate(() => [...document.querySelectorAll(".slide:not([inert])")].map((x) => x.id)));
  // From far down the long first slide, a swipe goes to the start of the next one, and not to what stands below it.
  await page.evaluate(() => scrollTo(0, 700));
  const low = await page.evaluate(() => scrollY);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 340, y: 300 }] });
  for (let i = 1; i <= 10; i += 1) { await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 340 - 23 * i, y: 300 }] }); await page.waitForTimeout(12); }
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await goes("a swipe from far down the first slide", ids[0], async () => {});
  await page.waitForTimeout(700);
  const title = await page.evaluate((id) => { const r = document.querySelector(`#${id} h2`).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, ids[0]);
  check("the title of the new slide is in view after it", low > 300 && title, { low, title });
  await page.click("#prev");
  await first();
  await page.click("#all");
  await page.waitForTimeout(700);
  check("All the projects opens the list", await listed(page));
  check("All the projects goes to the names, and the focus goes along", await page.evaluate(() => { const b = document.querySelector(".names [aria-controls]:not([aria-controls=start])"), r = b.getBoundingClientRect(); return document.activeElement === b && r.top >= 0 && r.bottom <= innerHeight; }));
  await page.addStyleTag({ content: "*{overflow-anchor:none}" });   // Safari does not hold the place of what a person looks at
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(1300);
  check("the arrow keys along the names keep the name in view", await page.evaluate(() => { const b = document.activeElement, r = b.getBoundingClientRect(); return b.matches(".names button") && r.top >= 0 && r.bottom <= innerHeight; }));
  await choose(page, "start");
  await first();
  await page.evaluate(() => scrollTo(0, 0));
  await goes("the arrow from the first slide", ids[0], () => page.click("#next"));
  check("a phone shows the place in the slides, between the arrows", await page.evaluate((all) => { const [a, c, b] = ["#prev", "#count", "#next"].map((x) => document.querySelector(x)), r = [a, c, b].map((x) => x.getBoundingClientRect()); return c.checkVisibility() && c.textContent === `1 / ${all}` && r[0].left < r[1].left && r[1].right < r[2].right && r[2].right <= innerWidth && r[0].width >= 44 && r[2].width >= 44 && document.documentElement.scrollWidth <= innerWidth; }, projects.length));
  await goes("a swipe shows the next one", ids[1], () => swipe(-230));
  await goes("a strong swipe moves one step only", ids[2], () => swipe(-300));
  await goes("a swipe back", ids[1], () => swipe(230));
  await goes("the arrow on the page", ids[2], () => page.click("#next"));
  await goes("the other arrow", ids[1], () => page.click("#prev"));
  await goes("a press on the edge of the next one", ids[2], async () => { const box = await page.locator("#slides").boundingBox(); await page.mouse.click(380, box.y + 200); });
  await page.focus(`#${ids[2]} .act a`);
  await goes("the arrow key", ids[3], () => page.keyboard.press("ArrowRight"));
  check("the focus goes along to the new slide", await page.evaluate((id) => document.activeElement === document.querySelector(`#${id} .act a`), ids[3]));
  check("a change is told to a person who does not see it", (await page.textContent("#told")) === `${projects[3].name}, 4 of ${projects.length}`, await page.textContent("#told"));
  await openList(page);
  await page.focus(`.names [aria-controls="${ids[3]}"]`);
  // The focus can be on another name than the slide that shows, because the Tab key goes through all of them.
  await page.focus(`.names [aria-controls="${ids[7]}"]`);
  await goes("the arrow key, from the name that has the focus", ids[8], () => page.keyboard.press("ArrowDown"));
  check("the focus goes to the name after it", await page.evaluate((id) => document.activeElement.getAttribute("aria-controls") === id, ids[8]));
  await goes("End, in the names, is the slide about Pablo", "about", () => page.keyboard.press("End"));
  check("the slide about Pablo has no number", (await page.textContent("#count")) === "" && (await page.textContent("#told")) === about.name, await page.textContent("#told"));
  await goes("no way past the last one", "about", () => page.keyboard.press("ArrowRight"));
  check("the arrow says that it is the end", (await page.getAttribute("#next", "aria-disabled")) === "true" && (await page.getAttribute("#prev", "aria-disabled")) === "false");
  // The owner asked on 30 December 2026 for better navigation on a phone: the list of a computer, one press away from anywhere.
  await page.keyboard.press("Escape");
  check("Escape closes the list, and the slide stays", !(await listed(page)) && await stands(page, "about").then(() => true, () => false));
  await goes("the last project", ids.at(-1), () => page.click("#prev"));
  check("the place lies on neither arrow, with two numbers on each side", await page.evaluate(() => { const [a, c, b] = ["#prev", "#count", "#next"].map((x) => document.querySelector(x).getBoundingClientRect()); return a.right <= c.left && c.right <= b.left; }));
  await page.evaluate(() => scrollTo(0, 500));
  const bar = await page.evaluate(() => { const w = document.querySelector("#where"), r = w?.getBoundingClientRect(); return { far: scrollY, top: r?.top, bottom: r?.bottom, text: w?.textContent }; });
  check("from far down a slide, the bar stays and names the slide that shows", bar.far > 100 && bar.top >= 0 && bar.bottom <= 80 && bar.text.includes(projects.at(-1).name), bar);
  await page.click("#where", { timeout: 2000 }).catch(() => {});
  await page.waitForFunction(() => Math.abs(document.querySelector("#index").getBoundingClientRect().left) < 1, null, { timeout: 4000 }).catch(() => {});   // it slides in, and a busy machine needs longer
  const list = await page.evaluate(() => { const i = document.querySelector("#index")?.getBoundingClientRect(), f = document.activeElement, r = f.getBoundingClientRect(); return { left: i?.left, width: i?.width, focus: f.getAttribute("aria-controls"), seen: r.top >= 0 && r.bottom <= innerHeight, open: document.querySelector("#where")?.getAttribute("aria-expanded") }; });
  check("a press on the name opens the list at the left, on the name of that slide", await listed(page) && Math.abs(list.left) < 1 && list.width < 390 && list.focus === ids.at(-1) && list.seen && list.open === "true", list);
  await goes("a name in the list goes to its project", ids[2], () => choose(page, ids[2]));
  check("and the list closes, at the top of the new slide", !(await listed(page)) && await page.evaluate((id) => document.querySelector(`#${id} h2`).getBoundingClientRect().top >= document.querySelector("#where").getBoundingClientRect().bottom, ids[2]));
  await openList(page);
  await page.mouse.click(380, 400);
  check("a press outside closes the list, and the slide stays", !(await listed(page)) && await stands(page, ids[2]).then(() => true, () => false));
  await openList(page);
  await page.click("#index .shut", { timeout: 2000 }).catch(() => {});
  check("the close button closes the list", !(await listed(page)));
  await openList(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  check("a window that gets wide has the list on the page again, and no bar", await page.waitForFunction(() => !document.querySelector("#index:popover-open") && document.querySelector(".names").checkVisibility() && !document.querySelector("#where").checkVisibility(), null, { timeout: 4000 }).then(() => true, () => false));
  await page.setViewportSize({ width: 390, height: 760 });
  await page.waitForTimeout(400);
  await goes("a name far away, again", "about", () => choose(page, "about"));
  await goes("a name far away", ids[4], () => choose(page, ids[4]));
  // What a project does stands in the place of its picture, and closes when its slide goes.
  const details = `#${ids[4]} .act button`, more = `#${ids[4]}-more`;
  await page.click(details);
  const text = await page.innerText(more);
  check("the details show in the place of the picture", text.includes(projects[4].about) && text.includes(projects[4].note) && await page.locator(`#${ids[4]} .shot`).isHidden() && (await page.getAttribute(details, "aria-expanded")) === "true", text.slice(0, 80));
  check("the slide stays when its details open", await stands(page, ids[4]).then(() => true, () => false), await page.evaluate(read));
  await page.click(details);
  check("a second press brings the picture back", await page.locator(more).isHidden() && await page.locator(`#${ids[4]} .shot`).isVisible());
  await page.click(details);
  await goes("the next one, with the details open", ids[5], () => page.click("#next"));
  check("the details close when their slide goes", await page.evaluate((x) => document.querySelector(x).hidden, more));
  // A turn of the phone keeps the slide, and so does a window that only gets higher.
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.waitForTimeout(400);
  await goes("a higher window keeps the slide", ids[5], async () => {});
  await page.setViewportSize({ width: 760, height: 390 });
  await stands(page, ids[5]);
  await page.setViewportSize({ width: 390, height: 760 });
  await goes("a turn of the phone keeps the slide", ids[5], async () => {});
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setViewportSize({ width: 390, height: 760 });
  await page.waitForTimeout(400);
  await goes("a window that is wide for a moment keeps the slide", ids[5], async () => {});
  await page.setViewportSize({ width: 1, height: 1 });
  await page.waitForTimeout(700);
  await page.setViewportSize({ width: 390, height: 760 });
  await page.waitForTimeout(400);
  await goes("a window that is almost nothing for a while keeps the slide", ids[5], async () => {});
  await page.screenshot({ fullPage: true });
  await page.waitForTimeout(400);
  await goes("a picture of the whole page keeps the slide", ids[5], async () => {});
  check("the carousel: no page errors", !errors.length, errors);
  await context.close();
}

// The findings of the UX review of 23 December 2026: a project that cannot open says so, one that opens stays, and the list works with the keyboard.
async function staysOpen(browser, url, projects) {
  const errors = [], context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US" });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors), last = projects.at(-1), note = () => page.innerText("#note");
  await choose(page, last.id);
  await stands(page, last.id);
  const box = await page.evaluate((id) => { const r = document.querySelector(`#${id} .shot`).getBoundingClientRect(); return [r.top, r.bottom - innerHeight]; }, last.id);
  check("the picture of the last project is in view", box[0] >= 0 && box[1] <= 0, box);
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
  // An address that a person types or that an app changes on the way. Found on 25 December 2026.
  const [one, two] = projects, typed = [];
  for (const [address, p] of [[one.id[0].toUpperCase() + one.id.slice(1), one], [two.id + "/", two], [one.id + "?x=1", one], [two.id + "/cv", two]]) {
    await page.evaluate((x) => { location.hash = x; }, address);
    await page.waitForTimeout(300);
    if ((await current(page)) !== p.id || !await page.evaluate(() => document.documentElement.classList.contains("open"))) typed.push(address);
  }
  check("an address with a capital letter, a last slash or more words opens its project", !typed.length, typed);
  await page.evaluate((id) => { location.hash = id; }, last.id);
  await page.waitForTimeout(300);
  await openList(page);
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(200);
  check("an arrow key in the list of an open project opens nothing", new URL(page.url()).hash === "#" + last.id && await page.evaluate(() => document.activeElement.getAttribute("aria-controls")) === projects.at(-2).id, page.url());
  await page.keyboard.press("Enter");
  await page.waitForFunction((id) => location.hash === "#" + id, projects.at(-2).id);
  check("no page errors when a project fails", !errors.filter((e) => !/404/.test(String(e))).length, errors);
  await context.close();
}

// A person who came from the site of apps/site/ has the same list as every other person. What lives on the site is a plain link there, because claude.ai blocks window.open.
async function fromTheSite(browser, url, projects, width, locale, shots) {
  const { address, projects: on, claude } = require("../site/site.json"), here = Object.keys(on).filter((id) => !claude.includes(id)), es = locale.startsWith("es"), errors = [], say = `from the site, ${locale} ${width}`;
  const context = await browser.newContext({ viewport: { width, height: 760 }, locale, reducedMotion: "reduce" });
  await context.addInitScript(claudeAi);
  await context.addInitScript(() => { window.open = () => null; });
  await context.route(address + "**", (route) => route.fulfill({ contentType: "text/html", body: "the site" }));
  const page = await openPage(context, url + "#site--coreuta", errors), hash = () => new URL(page.url()).hash;
  const goes = async (press) => { const [tab] = await Promise.all([context.waitForEvent("page"), press()]); await tab.waitForURL(address + "**"); const at = tab.url(); await tab.close(); return at; };
  await frameOf(page, "coreuta");
  const bar = () => page.evaluate(() => ({ back: document.querySelector("#bar .back").innerText, list: !!document.querySelector("#where")?.checkVisibility(), now: document.querySelector("#here-now small")?.textContent, over: document.documentElement.scrollWidth > innerWidth || document.querySelector("#bar").scrollWidth > document.querySelector("#bar").clientWidth, low: [...document.querySelectorAll("#bar a,#bar button")].filter((x) => x.checkVisibility() && x.getBoundingClientRect().height < 44).length }));
  const shown = () => page.evaluate(() => document.querySelector("#index").matches(":popover-open"));
  const list = async () => { await page.click("#bar #where"); await unfold(page); };
  const first = await bar();
  check(`${say}: the bar names the portfolio and the open project, opens the list, and fits`, first.back === "Portfolio" && first.now === "Coreuta" && first.list && !first.over && !first.low, first);
  const back = await goes(() => page.click("#bar .back"));
  check(`${say}: the way back goes to the project on the site`, back === address + "#coreuta", back);
  await list();
  if (shots) await page.screenshot({ path: path.join(shots, `from-site-${es ? "es" : "en"}-${width}.png`) });
  const names = await page.evaluate(() => [...document.querySelectorAll(".names [aria-controls]")].map((a) => ({ id: a.getAttribute("aria-controls"), link: a.tagName === "A", href: a.href || "", blank: a.target === "_blank", arrow: getComputedStyle(a, "::after").content.includes("↗"), seen: a.checkVisibility(), high: a.getBoundingClientRect().height, right: a.getBoundingClientRect().right <= innerWidth })));
  const there = { start: address, about: address + "#about", ...Object.fromEntries(here.map((id) => [id, `${address}#${id}`])) };
  const wrong = names.filter((n) => { const to = there[n.id]; return !n.seen || !n.right || n.high < 44 || n.link !== Boolean(to) || n.arrow !== Boolean(to) || (to ? n.href !== to || !n.blank : false); });
  check(`${say}: it is the list of every screen, and what lives on the site is a link there`, names.length === projects.length + 2 && !wrong.length, wrong);
  await page.addScriptTag({ content: AXE });
  const found = await page.evaluate(async () => (await axe.run("#index")).violations.map((v) => v.id));
  check(`${say}: axe finds nothing in the list`, !found.length, found);
  const site = await goes(() => page.click('.names a[aria-controls="lo-justo"]'));
  check(`${say}: a project of the site opens there, and the open one stays`, site === address + "#lo-justo" && hash() === "#site--coreuta" && !(await shown()), [site, hash()]);
  await page.click("#bar #where");
  await page.keyboard.press("Escape");
  check(`${say}: Escape closes the list, and the focus goes back to its button`, !(await shown()) && await page.evaluate(() => document.activeElement.id === "where"));
  await list();
  await page.click('.names button[aria-controls="job-funnel"]');
  const funnel = await frameOf(page, "job-funnel");
  check(`${say}: a project that needs claude.ai opens here, and the way back follows it`, hash() === "#site--job-funnel" && await page.getAttribute("#bar .back", "href") === address + "#job-funnel" && (await bar()).now === "Job Funnel" && !(await shown()) && context.pages().length === 1, hash());
  // A link inside a project follows the same rule.
  await funnel.evaluate(() => { (document.querySelector("dialog[open]") || document.body).insertAdjacentHTML("afterbegin", '<a id="out" href="https://claude.ai/artifact/PQwCrtzJ5JDzMan9ad3jnB#cuatro" style="position:fixed;z-index:9999;top:0;left:0">x</a><a id="in" href="https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto#team-champion" style="position:fixed;z-index:9999;top:0;left:40px">y</a>'); });
  const inside = await goes(() => funnel.click("#out"));
  check(`${say}: a link inside a project opens the same part of a project of the site`, inside === address + "#mas-cerca--cuatro" && hash() === "#site--job-funnel", inside);
  await funnel.click("#in");
  await (await frameOf(page, "ai-coach-kit")).waitForFunction(() => localStorage.getItem("rs2.goal") === "aen");
  check(`${say}: and one to a project that needs claude.ai opens here`, hash() === "#site--ai-coach-kit" && context.pages().length === 1, hash());
  await page.click("#bar .tongue");
  const turned = await page.evaluate(() => [document.querySelector("#bar .back").innerText, document.querySelector("#here-now small").textContent, document.querySelector('.names [aria-controls="cena-resuelta"] small').textContent]);
  check(`${say}: a change of language changes the list`, turned.join() === `Portfolio,AI Coach Kit,${es ? "Dinner, Decided" : "Cena Resuelta"}`, turned);
  await page.reload();
  await frameOf(page, "ai-coach-kit");
  check(`${say}: a reload keeps the way back`, await page.getAttribute("#bar .back", "href") === address + "#ai-coach-kit");
  await page.goto("about:blank");
  await page.goto(url + "#coreuta");
  await frameOf(page, "coreuta");
  check(`${say}: a person who starts on claude.ai stays there`, await page.getAttribute("#bar .back", "href") === "#projects--coreuta" && await page.isVisible("#where") && !(await page.evaluate(() => document.querySelectorAll(".names a").length)));
  check(`${say}: no page errors`, !errors.length, errors);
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
  check("a project that clears its storage leaves the others", await page.evaluate((all) => all.every(([id, at]) => localStorage.getItem(at + "/same-name") === (id === "survival-kit" ? null : id)), ids.map((id) => [id, SAVED.storeOf(id)])));

  const funnel = await open("job-funnel");
  // The made-up person owns the page. The job files here have no scores for anybody, so the owner sets up a search too.
  await funnel.waitForSelector("#profd[open]", { timeout: 6000 }).catch(() => {});
  const mine = await funnel.evaluate(() => ({ asked: Boolean(document.querySelector("#profd[open]")), score: document.querySelector(".card").innerText, kept: localStorage.getItem("jf-profile") }));
  check("the owner of the page sets up a search in the Job Funnel, and no role has a score that nobody gave", mine.asked && /Not ranked yet/.test(mine.score) && !/original/.test(String(mine.kept)), mine);
  if (await funnel.isVisible("#profd")) await funnel.evaluate(() => document.querySelector("#profd").close());
  check("the row of links in a project hides", !(await funnel.isVisible("nav.projects")));
  await funnel.evaluate(() => document.querySelector(".card .star, .card [data-a=star], .card [aria-label^=Star]").click());
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("job-funnel/jf-star") || "{}")).length === 1);
  const kit = await open("ai-coach-kit");
  check("the kit has no job views, and says nothing about a move to a person who never used them", await kit.evaluate(() => !document.querySelector('[data-tab^="jf-"],#jobs-host') && document.querySelector("#jf-left")?.hidden !== false));
  await kit.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await kit.check('[data-f90="0-1"]');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("test.account") || "{}")).some((k) => k === "data/users/tester/reinvention-kit/own/first90"));
  await page.waitForFunction(() => "data/users/tester/job-funnel/own/board" in JSON.parse(localStorage.getItem("test.account") || "{}"), null, { timeout: 15000 });
  const names = Object.keys(await account());
  check("the account has one part for each project", names.every((k) => /^data\/users\/tester\/[a-z-]+\/own\/[\w-]+$/.test(k) || /^(reinvention-kit|job-funnel|survival-kit|roleplay-academy|noche-de-los-museos|cordoba-cultural|cena-resuelta|movie-picks|mas-cerca|ai-native-sdlc|augenloop-toolkit|coreuta|lo-justo|ai-signals)-[\w-]+\//.test(k)), names);

  // A link from one project to another one opens it here.
  await funnel.evaluate(() => { const a = document.createElement("a"); a.href = "https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto#team-champion"; a.target = "_blank"; document.body.append(a); a.click(); });
  await page.waitForFunction(() => location.hash === "#ai-coach-kit");
  await (await frameOf(page, "ai-coach-kit")).waitForFunction(() => localStorage.getItem("rs2.goal") === "aen" && !document.querySelector("#sec-path").hidden);
  check("a link to a plan opens the plan on this page", context.pages().length === 1);

  // A reload, then what was saved before is still there.
  await page.reload();
  const again = await frameOf(page, "ai-coach-kit");
  await again.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await again.waitForFunction(() => document.querySelector('[data-f90="0-1"]')?.checked);
  check("the kit keeps a tick after a reload", true);
  // A person who used the kit under its old name: the data is where it was, and the old address leads to it.
  await page.evaluate(() => { location.hash = "about"; });
  await page.evaluate(() => { location.hash = "reinvention-kit--team-champion"; });
  await page.waitForFunction(() => document.querySelector(".names [aria-current=true]")?.getAttribute("aria-controls") === "ai-coach-kit" && document.documentElement.classList.contains("open"));
  check("the old address of the kit opens it, with what a person saved under its old name", await (await frameOf(page, "ai-coach-kit")).evaluate(() => JSON.parse(localStorage.getItem("rs2.first90") || localStorage.getItem("rs2.aen-first90")).done["0-1"] !== undefined) && await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("reinvention-kit/rs2.")) && !Object.keys(localStorage).some((k) => k.startsWith("ai-coach-kit/"))));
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
  const moved = await page.evaluate(() => [localStorage.getItem("job-funnel/jf-stage"), localStorage.getItem("job-funnel/jf-notes"), JSON.parse(localStorage.getItem("test.account") || "{}")["data/users/tester/job-funnel/own/board"].json]);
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
  const words = () => es.evaluate(() => [document.documentElement.lang, document.querySelector("h1").textContent, document.querySelector("#survival-kit h2").textContent, [...document.querySelectorAll("[data-es]")].filter((el) => !el.dataset.es).length].join("|"));
  const uses = await es.evaluate(() => [...document.querySelectorAll(".slide")].filter((x) => [...x.querySelectorAll(".act *")].some((e) => e.textContent === "Usa Claude")).map((x) => x.id).join());
  check("a slide says before it opens that its project uses Claude", uses === "ai-coach-kit,job-funnel,roleplay-academy,coreuta", uses);
  const who = await es.evaluate(() => [document.querySelector(".here").textContent, [...document.querySelectorAll("footer a")].map((a) => a.href).join(" ")].join(" "));
  check("the front page says what Pablo works on, and links the code", /adopción de IA/i.test(who) && /linkedin\.com\/in\/pablomzz/.test(who) && /github\.com\/pablomzz\/portfolio/.test(who), who);
  check("Spanish: the front page", (await words()) === "es-AR|Pablo Mazzeo|Guía de Preparación|0", await words());
  await choose(es, "roleplay-academy");
  check("Spanish: the names for a reader", (await es.evaluate(() => [document.querySelector("#next").ariaLabel, document.querySelector("#slides").ariaRoleDescription, document.querySelector("#bar").ariaLabel].join("|"))) === "Proyecto siguiente|carrusel|Proyectos");
  await es.click("#roleplay-academy .act a");
  check("Spanish: the Roleplay Academy", await (await frameOf(es, "roleplay-academy")).evaluate(() => document.querySelector("#lang").value === "Spanish" && document.documentElement.lang === "es-AR"));
  await es.click("#bar .back");
  await es.click(".by .tongue");
  await es.reload();
  check("English, after a choice and a reload", (await words()) === "en|Pablo Mazzeo|Survival Kit|0", await words());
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
  check("a project behind it is in Spanish when it opens again", await pair.waitForFunction(() => /^es(-AR)?$/.test(document.documentElement.lang)).then(() => true, () => false));   // the English page can still be there for a moment
  // The 36 questions are a page inside the kit. The kit opens again on the tool that was open.
  const inside = async (kit) => (await kit.waitForSelector("#frame")).contentFrame();
  await pair.click('.tools [data-open="preguntas"]');
  let ask = await inside(pair);
  await ask.click("#who");   // a new pair starts at question 1, and the names are on the start screen
  await ask.fill("#na", "Ana");
  await ask.click("#next");
  await ask.waitForFunction(() => JSON.parse(localStorage.getItem("mas-cerca-36")).p === 2);
  pair = await turn("mas-cerca", "en");
  ask = await inside(pair);
  await ask.waitForSelector("#stage h1, #stage h2");
  check("Vaivén keeps its place and the names", await ask.evaluate(() => { const o = JSON.parse(localStorage.getItem("mas-cerca-36")); return o.p === 2 && o.a === "Ana" && /Ana\b/.test(document.querySelector("#stage .turn").textContent) && /^1 of 36$/.test(document.querySelector("#count").textContent); }));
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
  await page.waitForFunction(() => "data/users/tester/job-funnel/own/board" in JSON.parse(localStorage.getItem("test.account") || "{}"), null, { timeout: 15000 });
  funnel = await turn("job-funnel", "es-AR");
  check("the Job Funnel keeps its star, in the browser and in the account", await funnel.evaluate(async () => { const db = await window.claude.use("db"), d = await db.doc("data/users/me/board").get(); return Object.keys(JSON.parse(localStorage.getItem("jf-star"))).length === 1 && d.exists; }));
  let kit = await open("ai-coach-kit");
  await kit.evaluate(() => document.querySelector('[data-tab="first90"]').click());
  await kit.check('[data-f90="0-1"]');
  await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("test.account") || "{}")).some((k) => k === "data/users/tester/reinvention-kit/own/first90"));
  kit = await turn("ai-coach-kit", "en");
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
    const all = JSON.parse(localStorage.getItem("test.account") || "{}"), item = (n, why, mark) => ({ title: "Item " + n, url: "https://example.com/" + n, source: "Example", category: "trend", date: "2026-12-0" + n, why, es: { why: [mark, "En español " + n] } });
    all["reinvention-kit-news/one"] = item(1, "A free course.", "14 A free course.");
    all["reinvention-kit-news/two"] = item(2, "A course that changed.", "14 A free course.");
    localStorage.setItem("test.account", JSON.stringify(all));
  });
  await page.reload();
  kit = await open("ai-coach-kit");
  const notes = await kit.evaluate(async () => { const db = await window.claude.use("db"), all = await db.collection("news").get(); return all.docs.map((d) => [d.data().why, "es" in d.data()].join()).sort(); });
  check("the kit's news are in Spanish, and a changed one is in English", notes.join("|") === "A course that changed.,false|En español 1,false", notes);
  // Claude gets the same question, and one line that asks for Spanish.
  const asked = await (await open("ai-coach-kit")).evaluate(async () => { const s = await window.claude.use("sample"); await s("Hello"); await s.json([{ role: "user", content: "Hi" }]); return window.top.lastAsked; });
  check("Claude is asked for Spanish in a page in Spanish", asked.length === 2 && /^Hello\n\n.*Spanish/.test(asked[0]) && /Spanish/.test(asked[1][0].content), asked);
  await page.reload();
  check("the choice is there after a reload", (await (await frameOf(page, "ai-coach-kit")).evaluate(() => document.documentElement.lang)) === "es-AR");
  check("a change of language: no page errors", !errors.length, errors);
  await context.close();
}

// How each project was built: from its slide, before it opens. In English in the light on a phone, and in Spanish in the dark on a computer.
async function howBuilt(browser, url, projects, { width, colorScheme, locale }, shots) {
  const es = locale.startsWith("es"), at = `how it was built, ${width}, ${es ? "Spanish" : "English"}: `, errors = [];
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme, locale });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  await page.addScriptTag({ content: AXE });
  const hash = () => new URL(page.url()).hash, onSlide = (id) => page.waitForFunction((x) => document.querySelector("#stories").hidden && document.querySelector("#app").hidden && !document.getElementById(x).inert && document.activeElement === document.querySelector(`#${x} .how`), id);
  for (const p of projects.map((x) => ({ ...x, need: stories.read(x.id).need }))) {
    const name = es ? p.es.name : p.name;
    await choose(page, p.id);
    await stands(page, p.id);
    await page.click(`#${p.id} .how`);
    await page.waitForSelector(`#stories [data-of="${p.id}"]`);
    const seen = await page.evaluate(async () => {
      const here = [...document.querySelectorAll("#stories article")].filter((a) => a.checkVisibility()), [a] = here;
      const bad = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] });
      return {
        one: here.length, list: document.querySelector("main").checkVisibility(), top: scrollY, title: document.title, focus: document.activeElement === a.querySelector("h1"),
        text: a.innerText, stages: a.querySelectorAll(".stages li").length, proofs: [...a.querySelectorAll(".stages a")].every((x) => x.href.startsWith("https://github.com/pablomzz/portfolio/") && x.target === "_blank"),
        sideways: document.documentElement.scrollWidth - innerWidth, low: [...a.querySelectorAll("button,.act a,.stages a,.back")].filter((b) => b.getBoundingClientRect().height < 44).length,
        write: [...a.querySelectorAll("footer .act a")].filter((x) => x.checkVisibility()).map((x) => ({ to: x.href, text: x.innerText })).at(-1),
        who: [...a.querySelectorAll("p")].filter((x) => /Claude writes most|Claude escribe la mayor/.test(x.textContent)).map((x) => x.getBoundingClientRect().bottom <= innerHeight),
        hidden: [...a.querySelectorAll("p,li,h1,h2,h3")].filter((x) => x.innerText.trim() && x.getBoundingClientRect().width < 60).length, axe: bad.violations.map((v) => v.id + " " + v.nodes[0].target),
      };
    });
    check(at + p.name, seen.one === 1 && !seen.list && seen.top === 0 && seen.focus && seen.title.includes(name) && seen.stages === 6 && seen.proofs && seen.sideways <= 0 && !seen.low && !seen.hidden, seen);
    check(at + p.name + " has no empty number, and its text is in one language", !/[{}]|undefined/.test(seen.text) && seen.text.includes(es ? "Yo decido qué" : "I decide what") && !seen.text.includes(es ? "Why it exists" : "Para qué existe"), seen.text);
    // The owner asked for this on 30 December 2026: a person who ends a story can write from there.
    check(at + p.name + " ends with a way to write to Pablo", seen.write?.to === LINKEDIN && seen.write.text === (es ? "Escribime en LinkedIn" : "Write to me on LinkedIn"), seen.write);
    check(at + p.name + " says who does what once, on the first screen", seen.who.join() === "true", seen.who);
    check(at + p.name + " says what it shows about the work of Pablo, and has no date", seen.text.includes(es ? "Qué muestra de mi trabajo" : "What it shows about my work") && !/\b(19|20)\d\d\b|\b(September|October|November|December|septiembre|octubre|noviembre|diciembre)\b/i.test(seen.text), seen.text);
    check(at + p.name + " says the need it is for, and whose words they are", [es ? "Para qué necesidad es" : "The need it is for", es ? "la necesidad para la que diseño" : "the need that I design for", ...(p.need ? Object.values(p.need).map((t) => t[es ? "es" : "en"]) : ["no need in the story"])].every((t) => seen.text.includes(t)), seen.text);
    check(at + p.name + ": axe finds nothing", !seen.axe.length, seen.axe);
    if (shots) await page.screenshot({ path: path.join(shots, `built-${p.id}-${width}-${colorScheme}.png`), fullPage: true });
    await page.click(`#stories [data-of="${p.id}"] .back`);
    check(at + p.name + " goes back to its slide", await onSlide(p.id).then(() => true, () => false));
  }
  // To the project and back with the button of the browser, then to the next story, and an address that somebody sent.
  const [one, two] = projects;
  await page.evaluate((id) => { location.hash = id + "-built"; }, one.id);
  await page.click(`#stories [data-of="${one.id}"] header .act a`);
  await frameOf(page, one.id);
  check(at + "the project opens from its story", hash() === "#" + one.id && await page.evaluate(() => document.querySelector("#stories").hidden && !document.querySelector("#app").hidden));
  await page.goBack();
  check(at + "Back returns to the story", await page.waitForFunction((id) => document.querySelector("#app").hidden && document.querySelector(`#stories [data-of="${id}"]`).checkVisibility(), one.id).then(() => true, () => false));
  await page.click(`#stories [data-of="${one.id}"] footer .how`);
  check(at + "the next story comes after it", await page.waitForFunction((id) => scrollY === 0 && document.querySelector(`#stories [data-of="${id}"]`).checkVisibility(), two.id).then(() => true, () => false));
  await page.click(`#stories [data-of="${two.id}"] .tongue`);
  check(at + "the language changes in place", await page.evaluate(([id, title]) => document.querySelector(`#stories [data-of="${id}"] .why h2`).innerText === title, [two.id, es ? "Why it exists" : "Para qué existe"]));
  await page.setViewportSize({ width: width + 40, height: 700 });
  await page.waitForTimeout(700);
  await page.click(`#stories [data-of="${two.id}"] .back`);
  check(at + "a new size of the window in a story keeps the slide", await onSlide(two.id).then(() => true, () => false));
  await page.goto("about:blank");
  await page.goto(url + "#" + two.id[0].toUpperCase() + two.id.slice(1) + "-built/");
  check(at + "an address that somebody sent opens the story", await page.locator(`#stories [data-of="${two.id}"]`).isVisible());
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// The first screen, with no press: what Pablo works on, his role, and four projects, each led by the question that it answers.
// Then the ways from there: a card opens its project, or how it was built, and a question goes to the slide of its project.
async function whereToStart(browser, url, projects, { width, height, colorScheme, locale }, shots) {
  const es = locale.startsWith("es"), at = `where to start, ${width}, ${es ? "Spanish" : "English"}: `, errors = [], t = (x) => x[es ? "es" : "en"], ids = projects.map((p) => p.id);
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors), cards = ["noche-de-los-museos", "survival-kit", "ai-coach-kit", "ai-signals"], others = ["augenloop-toolkit", "ai-native-sdlc", ...projects.filter((p) => p.group === "life" && ![...cards, "mas-cerca", "lo-justo", "cena-resuelta", "movie-picks", "coreuta"].includes(p.id)).map((p) => p.id)];   // The owner chose the first three, and their order, on 28 December 2026, and the fourth on 30 December.
  await page.waitForFunction(() => [...document.querySelectorAll("#start img")].every((i) => i.complete && i.naturalWidth > 0));
  await page.waitForTimeout(400);
  const seen = await page.evaluate(() => {
    const slide = document.querySelector("#start"), inView = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
    return {
      order: [...document.querySelectorAll(".slide")].map((s) => s.id), names: [...document.querySelectorAll(".names button")].map((b) => b.getAttribute("aria-controls")), inert: slide.inert,
      ai: [...document.querySelectorAll(".here,#start .what")].filter(inView).map((e) => e.textContent), below: [...slide.querySelectorAll(innerWidth < 900 ? "h2,.say,.cards li:nth-child(-n+3) h3" : "h2,.say,.cards h3")].filter((e) => !inView(e)).map((e) => e.textContent),
      cards: [...slide.querySelectorAll(".cards li")].map((c) => [c.querySelector("h3").textContent, ...[...c.querySelectorAll("a")].map((a) => a.hash)]), asks: [...slide.querySelectorAll("[data-go]")].map((b) => [b.dataset.go, b.querySelector("span:not(.vh)").textContent]),
      pictures: [...slide.querySelectorAll(".pic")].filter((p) => { const a = p.getBoundingClientRect(), b = p.firstElementChild.getBoundingClientRect(); return b.right < a.right - 1 || b.bottom < a.top + p.clientTop + p.clientHeight - 1 || b.left > a.left + 5 || b.top > a.top + 1; }).length,
      cut: [...slide.querySelectorAll("h2,h3,p,a,button")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.textContent), low: [...slide.querySelectorAll("a,button")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length, sideways: document.documentElement.scrollWidth - innerWidth, text: slide.innerText,
    };
  });
  check(at + "the projects come first, and the slide and the name about Pablo are the last ones", seen.order.join() === ["start", ...ids, "about"].join() && seen.names.join() === seen.order.join(), seen);
  check(at + "the first screen says who, and shows the questions of the chosen projects, three of them on a phone", !seen.inert && !seen.below.length && seen.ai.join() === t(about.label) && seen.text.includes(about.name) && !seen.text.includes("Accenture"), seen);
  check(at + "each card has its question, opens its project and leads to how it was built", seen.cards.map((c) => c.join()).join("|") === cards.map((id) => [t(start.asks[id]), "#" + id + (id === "survival-kit" ? "--plan" : ""), `#${id}-built`].join()).join("|"), seen.cards);
  check(at + "each other project has its question, the ones for work first, and an archived one has none", seen.asks.map((a) => a.join()).join("|") === others.map((id) => [id, t(start.asks[id])].join()).join("|"), seen.asks);
  check(at + "the fourth card is marked as new, in the language of the page", (await page.evaluate(() => [...document.querySelectorAll("#start .cards li")].map((c) => c.querySelector(".stamp")?.textContent || ""))).join() === ["", "", "", es ? "Nuevo" : "New"].join());
  check(at + "the slide says what a person can do here", seen.text.includes(t(start.here)), seen.text);
  check(at + "nothing is cut, no picture has a hole, and each button has its size", !seen.cut.length && !seen.pictures && !seen.low && seen.sideways <= 0, seen);
  if (shots) await page.screenshot({ path: path.join(shots, `start-${width}-${colorScheme}.png`) });
  await page.addScriptTag({ content: AXE });
  const axeSays = await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => v.id + " " + v.nodes[0].target));
  check(at + "axe finds nothing", !axeSays.length, axeSays);
  await page.click(`#start [data-go="${others.at(-1)}"]`);
  check(at + "a question goes to the slide of its project, and the focus goes along", await stands(page, others.at(-1)).then(() => page.waitForFunction((id) => document.activeElement === document.querySelector(`#${id} .act a`) && document.querySelector(`#${id} h2`).getBoundingClientRect().top >= 0, others.at(-1))).then(() => true, () => false));
  await choose(page, "start");
  await stands(page, "start");
  await page.click("#start .cards .how");
  check(at + "how it was built opens from a card", await page.waitForFunction((id) => document.querySelector(`#stories [data-of="${id}"]`).checkVisibility(), cards[0]).then(() => true, () => false));
  // A person compares the cards: the button Back of the browser returns to them, and to the card that the person pressed.
  const backOn = (sel) => page.waitForFunction((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return document.querySelector("#stories").hidden && document.querySelector("#app").hidden && !document.querySelector("#start").inert && document.activeElement === e && r.top >= 0 && r.bottom <= innerHeight; }, sel).then(() => true, () => false);
  await page.goBack();
  check(at + "Back from a story returns to the first slide, on the card that was pressed", await backOn("#start .cards li:nth-child(1) .how"), await page.evaluate(() => [location.hash, document.activeElement.outerHTML.slice(0, 120)]));
  await stands(page, "start");
  await page.click("#start .cards li:nth-child(4) .act a");
  await frameOf(page, cards[3]);
  await page.goBack();
  check(at + "Back from a project does the same", await backOn("#start .cards li:nth-child(4) .act a"), await page.evaluate(() => [location.hash, document.activeElement.outerHTML.slice(0, 120)]));
  await stands(page, "start");
  await page.click("#start .cards li:nth-child(4) .act a");
  await frameOf(page, cards[3]);
  await page.click("#bar .back");
  check(at + "Projects in the bar leads to the slide of the project", await stands(page, cards[3]).then(() => true, () => false));
  await choose(page, "start");
  await stands(page, "start");
  await page.click(`#start .cards li:nth-child(2) ${await page.isVisible("#start .cards .pic") ? ".pic" : "h3"}`, { force: true });   // between 900 and 1199 pixels a card has no picture
  await frameOf(page, cards[1]);
  check(at + "a press on the picture of a card opens its project, at the part that the card asks about", new URL(page.url()).hash === "#" + cards[1] + "--plan" && await (await frameOf(page, cards[1])).waitForFunction(() => location.hash === "#plan" && document.querySelector("#plan").checkVisibility()).then(() => true, () => false), page.url());
  await page.evaluate(() => { location.hash = "start"; });
  check(at + "the address #start closes a project", await page.waitForFunction(() => document.querySelector("#app").hidden).then(() => true, () => false));
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// Who is behind the projects: the last slide, and the page about Pablo.
async function whoIsBehind(browser, url, { width, height, colorScheme, locale }, shots) {
  const es = locale.startsWith("es"), at = `about Pablo, ${width}, ${es ? "Spanish" : "English"}: `, errors = [], t = (x) => x[es ? "es" : "en"];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  await choose(page, "about");
  await stands(page, "about");
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(400);
  const seen = await page.evaluate(() => {
    const slide = document.querySelector("#about"), inView = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
    return {
      inert: slide.inert, below: [...slide.querySelectorAll(".label,h2,.say,.act a,.facts li")].filter((e) => !inView(e)).map((e) => e.textContent), ai: [...document.querySelectorAll(".here,#about .what")].filter(inView).map((e) => e.textContent), cut: [...slide.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && !["inline", "contents"].includes(getComputedStyle(e).display)).map((e) => e.className || e.tagName),
      low: [...slide.querySelectorAll("a")].filter((a) => a.getBoundingClientRect().height < 44).length, sideways: document.documentElement.scrollWidth - innerWidth, write: slide.querySelector(".how").href, text: slide.innerText,
      groups: [...document.querySelectorAll(".names h2")].map((h) => h.textContent + " " + (h.closest("details") || h.parentElement).querySelector(`ul[aria-labelledby="${h.id}"]`).querySelectorAll("button").length).join(), names: [...document.querySelectorAll(".slide[data-url] .act :is(button,.how)")].map((x) => x.getAttribute("aria-label")).filter(Boolean),
    };
  });
  check(at + "the first screen of its slide says who, what and where, and how to write", !seen.inert && !seen.below.length && seen.ai.join() === t(about.label) && !seen.cut.length && !seen.low && seen.sideways <= 0 && seen.write === LINKEDIN && [about.name, t(about.role), t(about.line), ...about.intro.slice(0, 2).map(t), ...about.facts.map((f) => t(f)[0])].every((x) => seen.text.toLowerCase().includes(x.toLowerCase())), seen);
  const ideas = await page.evaluate((lang) => [...document.querySelectorAll(".slide[data-url]")].map((el) => { const i = el.querySelector(".idea"), r = i?.getBoundingClientRect(), say = el.querySelector(".say").getBoundingClientRect(), act = el.querySelector(".act").getBoundingClientRect(); return { id: el.id, text: i?.textContent || "", between: !!r && r.height > 0 && r.top >= say.bottom && r.bottom <= act.top, lang }; }), es ? "es" : "en");
  check(at + "each slide says the idea behind its project", readList().every((p, i) => ideas[i].id === p.id && ideas[i].between && ideas[i].text === (es ? p.es.idea : p.idea)), ideas);
  check(at + "the names are in their groups, the archived ones last", seen.groups === (es ? "IA en el trabajo 4,Más, en apps cotidianas 5,Archivados 5" : "AI at work 4,More, in everyday apps 5,Archived 5"), seen.groups);
  check(at + "each button says its project to a person who hears the page", seen.names.length === 2 * readList().length && new Set(seen.names).size === seen.names.length, seen.names);
  // The owner named these on 28 December 2026.
  const said = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".slide[data-url]")].map((s) => [s.id, { slide: s.querySelector(".status")?.textContent, built: document.querySelector(`[data-of="${s.id}"] .status`)?.textContent, own: getComputedStyle(s).getPropertyValue("--own"), button: getComputedStyle(s.querySelector(".act a")).backgroundColor }])));
  check(at + "each slide and each story says the status of its project", Object.values(said).every((x) => (es ? ["Publicado", "Prototipo", "Archivado"] : ["Published", "Prototype", "Archived"]).includes(x.slide) && x.built === x.slide) && ["mas-cerca", "lo-justo", "cena-resuelta", "movie-picks", "coreuta"].every((id) => said[id].slide === (es ? "Archivado" : "Archived")) && ["job-funnel", "noche-de-los-museos"].every((id) => said[id].slide === (es ? "Publicado" : "Published")) && ["augenloop-toolkit", "roleplay-academy", "cordoba-cultural"].every((id) => said[id].slide === (es ? "Prototipo" : "Prototype")), said);
  // The ring of an icon says the status by its shape, so a person who does not see its colour reads it too.
  await openList(page);
  await unfold(page);
  const rings = await page.evaluate(() => {
    const shape = (i) => { const s = getComputedStyle(i), line = getComputedStyle(i, "::after"); return parseFloat(s.borderTopWidth) < 1.5 ? "none" : line.content !== "none" && line.content !== "normal" ? "crossed" : s.borderTopStyle; };
    return { key: [...document.querySelectorAll(".names .key")].map((k) => k.textContent.trim()), names: Object.fromEntries([...document.querySelectorAll(".names button")].map((b) => { const i = b.querySelector(".d"); return [b.getAttribute("aria-controls"), { shape: shape(i), seen: i.checkVisibility(), heard: b.textContent }]; })) };
  });
  const SHAPES = { published: "solid", prototype: "dashed", decommissioned: "crossed" }, WORDS = es ? { published: "Publicado", prototype: "Prototipo", decommissioned: "Archivado" } : { published: "Published", prototype: "Prototype", decommissioned: "Archived" };
  check(at + "the ring of each icon in the names shows the status, and the button says it in words", readList().every((p) => rings.names[p.id].shape === SHAPES[p.status] && rings.names[p.id].seen === width >= 360 && rings.names[p.id].heard.includes(WORDS[p.status])) && rings.names.about.shape === "none", rings.names);
  if (await listed(page)) await page.keyboard.press("Escape");
  // The owner asked to take the key away on 29 December 2026. The ring stays, and each button and slide says the status in words.
  check(at + "the menu has no key to the rings", !rings.key.length, rings.key);
  // The owner asked for this on 29 December 2026: About me is not one more project.
  check(at + "About me stands apart from the projects, with a line above it", await page.evaluate(() => { const own = document.querySelector(".names>ul:last-child"), over = own.previousElementSibling; return own.querySelector("button").getAttribute("aria-controls") === "about" && parseFloat(getComputedStyle(own).borderTopWidth) >= 1 && (!own.checkVisibility() || own.getBoundingClientRect().top - over.getBoundingClientRect().bottom >= 8); }));
  check(at + "an archived project is last and quieter: no colour of its own, and no filled button", Object.keys(said).slice(-5).join() === "mas-cerca,lo-justo,cena-resuelta,movie-picks,coreuta" && Object.keys(said).slice(-5).every((id) => said[id].own !== readList().find((p) => p.id === id).colour && said[id].button !== said["job-funnel"].button && /^(rgba\(0, 0, 0, 0\)|color\(.*\/|oklab\(.*\/)/.test(said[id].button)), said);
  const old = await page.evaluate(() => (document.documentElement.outerHTML.match(/\b(ten|10|diez)( small)? (projects|proyectos)\b[^.<]{0,20}/gi) || []));
  check(at + "no text has a number of projects that the next one makes false", !old.length, old);
  const tab = await page.title();
  check(at + "the title says who and what, for a tab and for a link that somebody shares", tab === (es ? "Pablo Mazzeo: transformación y adopción de IA" : "Pablo Mazzeo: AI transformation and enablement"), tab);
  if (shots) await page.screenshot({ path: path.join(shots, `first-${width}-${colorScheme}.png`) });
  await page.click("#about .act a");
  await page.waitForSelector('#stories [data-of="about"]');
  await page.addScriptTag({ content: AXE });
  const read = await page.evaluate(async () => {
    const a = document.querySelector('#stories [data-of="about"]'), bad = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] });
    return { text: a.innerText, top: scrollY, title: document.title, focus: document.activeElement === a.querySelector("h1"), sideways: document.documentElement.scrollWidth - innerWidth, low: [...a.querySelectorAll("button,.act a,.proof a,.back")].filter((b) => b.getBoundingClientRect().height < 44).length, thin: [...a.querySelectorAll("p,h1,h2,h3,dd")].filter((x) => x.getBoundingClientRect().width < 60).length, axe: bad.violations.map((v) => v.id + " " + v.nodes[0].target) };
  });
  check(at + "the page about Pablo", read.top === 0 && read.focus && read.title === (es ? "Sobre Pablo Mazzeo" : "About Pablo Mazzeo") && read.sideways <= 0 && !read.low && !read.thin && [t(about.label), ...about.intro.map(t), t(about.limits), ...[...about.work, ...about.steps, ...about.path].map((p) => t(p)[1]), ...about.checked.map(t)].every((x) => read.text.includes(x)) && !/undefined|[{}]/.test(read.text), read);
  check(at + "axe finds nothing", !read.axe.length, read.axe);
  if (shots) await page.screenshot({ path: path.join(shots, `about-${width}-${colorScheme}.png`), fullPage: true });
  await page.click(`#stories [data-of="about"] .proof a`);
  check(at + "a proof leads to how its project was built", await page.waitForFunction((id) => scrollY === 0 && document.querySelector(`#stories [data-of="${id}"]`).checkVisibility(), about.proof[0].id).then(() => true, () => false));
  await page.click(`#stories [data-of="${about.proof[0].id}"] footer a[href="#about"]`);
  await page.waitForSelector('#stories [data-of="about"]');
  await page.click('#stories [data-of="about"] .back');
  check(at + "Home leads to the first slide, as it does on each page that says Home", await page.waitForFunction(() => document.querySelector("#stories").hidden && !document.querySelector("#start").inert && document.activeElement === document.querySelector("#start .cards a") && scrollY === 0).then(() => true, () => false));
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// What went wrong here, what happens with a visitor's data, and whose work is in the page: each is one press from the foot of the front page.
async function whatItSays(browser, url, { width, height, colorScheme, locale }, shots) {
  const es = locale.startsWith("es"), at = `what the page says, ${width}, ${es ? "Spanish" : "English"}: `, errors = [], t = (x) => x[es ? "es" : "en"];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors);
  const foot = await page.evaluate(() => [...document.querySelectorAll("main footer .fine a")].map((a) => ({ to: a.getAttribute("href"), text: a.innerText, high: a.getBoundingClientRect().height })));
  check(at + "the foot leads to the mistakes, to the data and to the licences", foot.map((a) => a.to).join() === "#mistakes,#your-data,https://github.com/pablomzz/portfolio/blob/main/THIRD-PARTY.md" && foot[2].text === (es ? "Licencias y créditos" : "Licences and credits") && foot.every((a) => a.high >= 24), foot);
  if (shots) await page.screenshot({ path: path.join(shots, `foot-${width}-${colorScheme}.png`), fullPage: true });
  await page.click('main footer a[href="#mistakes"]');
  await page.waitForSelector('#stories [data-of="mistakes"]');
  await page.addScriptTag({ content: AXE });
  const read = await page.evaluate(async () => {
    const a = document.querySelector('#stories [data-of="mistakes"]'), bad = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] });
    return { text: a.innerText, top: scrollY, title: document.title, focus: document.activeElement === a.querySelector("h1"), others: [...document.querySelectorAll("#stories > article")].filter((x) => x !== a && x.checkVisibility()).length, sideways: document.documentElement.scrollWidth - innerWidth, links: [...a.querySelectorAll("li a")].map((x) => x.href), axe: bad.violations.map((v) => v.id + " " + v.nodes[0].target) };
  });
  check(at + "the view of the mistakes is whole", read.top === 0 && read.focus && !read.others && read.sideways <= 0 && read.title === `${t(mistakes.title)} · Pablo Mazzeo` && [mistakes.line, mistakes.helped, mistakes.missing, ...mistakes.list.flatMap((m) => [m.name, m.what, m.then])].every((x) => read.text.includes(t(x))) && !/undefined|[{}]/.test(read.text), read);
  check(at + "each mistake leads to its record", read.links.join() === mistakes.list.map((m) => "https://github.com/pablomzz/portfolio/blob/main/" + m.see).join(), read.links);
  check(at + "axe finds nothing in it", !read.axe.length, read.axe);
  if (shots) await page.screenshot({ path: path.join(shots, `mistakes-${width}-${colorScheme}.png`), fullPage: true });
  await page.click('#stories [data-of="mistakes"] .tongue');
  check(at + "the language changes in place", (await page.innerText('#stories [data-of="mistakes"] h1 b')) === mistakes.title[es ? "en" : "es"] && (await page.title()).startsWith(mistakes.title[es ? "en" : "es"]));
  await page.click('#stories [data-of="mistakes"] .tongue');
  await page.click('#stories [data-of="mistakes"] .back');
  check(at + "Home goes back to the first slide", await page.waitForFunction(() => document.querySelector("#stories").hidden && !document.querySelector("#start").inert).then(() => true, () => false));
  await page.click('main footer a[href="#your-data"]');
  const data = await page.waitForFunction(() => { const a = document.querySelector('#stories [data-of="your-data"]'); return a?.checkVisibility() && document.activeElement === a.querySelector("h1") && scrollY === 0 && a.innerText; }, null, { timeout: 5000 }).then((x) => x.jsonValue(), () => "");
  check(at + "the foot opens a page on the data, with nothing about Pablo above it", about.data.every((x) => data.includes(t(x))) && !data.includes(t(about.intro[0])) && (await page.title()).startsWith(es ? "Qué pasa con tus datos" : "What happens with your data"), data);
  const dataAxe = await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => v.id + " " + v.nodes[0].target));
  check(at + "axe finds nothing on that page", !dataAxe.length, dataAxe);
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

// The part of the job board that only the owner of the page sees: for the owner, for a signed-in person who does not own
// the page, and for a person with no account. The roles, the companies and the ratings are made up.
async function ownerPart(browser, url, locale, shots) {
  const day = new Date().toISOString().slice(0, 10), said = locale === "es-AR" ? "Solo vos ves esto" : "Only you see this";
  const docs = {
    "job-funnel-owner/head": { v: 1, gen: "madeup", parts: 1, gd: { contoso: [3.6, 1200, "https://example.com/reviews"] } },
    "job-funnel-owner/madeup-1": { v: 2, base: day, li: "https://example.com/{}", k: { loc: ["Example City"], fam: ["AI Enablement"], why: [], gaps: [], elig: ["Argentina"], src: ["Example board"], st: ["sourced"] }, r: [["own-1", "A made-up role for the owner", "Fabrikam Example", [0], "https://example.com/own-1", 1, 0, [0], [], [], 0, [0], 0, 0, 0, [], 0]], d: [["Remote", "", "", "A made-up text"]] },
  };
  const seen = {};
  for (const [name, who] of Object.entries({ owner: {}, late: { down: true }, visitor: { owner: false }, out: { out: true } })) {
    const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale });
    await context.addInitScript(claudeAi, { ...who, docs });
    const page = await openPage(context, url + "#job-funnel", errors), board = await frameOf(page, "job-funnel");
    const look = () => board.evaluate(() => ({ count: document.querySelector("#ttl").textContent, line: document.querySelector("#mine")?.textContent || "", card: document.querySelector('.card[data-id="own-1"]')?.textContent || "", rated: [...document.querySelectorAll(".cosig")].filter((x) => /Glassdoor/.test(x.textContent)).map((x) => x.textContent), high: document.querySelector("#mine button")?.getBoundingClientRect().height, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    await board.waitForFunction(() => document.querySelector(".cosig"), null, { timeout: 8000 });
    if (name === "owner") {
      await board.waitForSelector('.card[data-id="own-1"]', { state: "attached", timeout: 8000 }).catch(() => {});
      const mine = await look();
      check(`${locale}: the owner sees a role and a rating of their own, and each one says so`, mine.card.includes(said) && mine.rated.length > 0 && mine.rated.every((t) => /3[.,]6/.test(t) && t.toLowerCase().includes(said.toLowerCase())) && mine.line.includes(said) && mine.high >= 24 && mine.wide <= 0, mine);
      if (await board.isVisible("#profd")) await board.evaluate(() => document.querySelector("#profd").close());
      if (shots) await page.screenshot({ path: path.join(shots, `owner-part-${locale}.png`) });
      await board.evaluate(() => document.querySelector("#mine button")?.click());
      const other = await look();
      check(`${locale}: the button shows the board of a visitor`, !other.card && !other.rated.length && other.count !== mine.count, other);
      await page.reload();
      const later = await frameOf(page, "job-funnel");
      await later.waitForSelector("#mine", { state: "attached", timeout: 8000 }).catch(() => {});
      check(`${locale}: the choice stays after a reload, and the button brings the role back`, await later.evaluate(() => { const was = document.querySelector('.card[data-id="own-1"]'); document.querySelector("#profd").close(); document.querySelector("#mine button")?.click(); return !was && Boolean(document.querySelector('.card[data-id="own-1"]')); }));
      seen.count = other.count;
    } else if (name === "late") {
      // The database does not answer at first. The line says so, its button keeps the focus, and the second try brings the role.
      await board.waitForSelector("#mine button", { state: "attached", timeout: 8000 });
      const first = await look();
      await page.evaluate(() => { sessionStorage.up = "1"; });
      const focus = await board.evaluate(() => { document.querySelector("#profd").close(); const b = document.querySelector("#mine button"); b.focus(); b.click(); return document.activeElement === document.querySelector("#mine button"); });
      await board.waitForSelector('.card[data-id="own-1"]', { state: "attached", timeout: 8000 }).catch(() => {});
      const second = await look();
      check(`${locale}: a part that did not load says so, and the button brings it`, !first.card && first.line && focus && second.card.includes(said) && second.line !== first.line && (await board.evaluate(() => document.activeElement === document.querySelector("#mine button"))), { first, focus, second });
    } else {
      await page.waitForTimeout(1500);
      const theirs = await look(), reads = await page.evaluate(() => (window.reads || []).filter((x) => /owner/.test(x)));
      const trace = await board.evaluate((x) => [...document.querySelectorAll("body *:not(script)")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.includes(x))).length, said);
      check(`${locale}: ${name === "out" ? "a person with no account" : "a signed-in visitor"} sees the public board and no trace of the owner's part, and nothing is asked for it`, theirs.count === seen.count && !theirs.line && !theirs.card && !theirs.rated.length && !trace && !reads.length, { theirs, reads, trace, public: seen.count });
    }
    check(`${locale}: the owner's part, ${name}: no page errors`, !errors.length, errors);
    await context.close();
  }
}

// The owner asked on 30 December 2026 for better navigation on a computer and on a phone: one list everywhere.
async function oneList(browser, url, projects, width, height) {
  const at = `one list, ${width} by ${height}: `, errors = [], phone = width < 900;
  const context = await browser.newContext({ viewport: { width, height }, locale: "en-US", reducedMotion: "reduce", hasTouch: phone, isMobile: phone });
  await context.addInitScript(claudeAi);
  const page = await openPage(context, url, errors), ids = projects.map((p) => p.id), past = projects.filter((p) => p.status === "decommissioned"), live = projects.filter((p) => p.status !== "decommissioned");
  const inView = () => page.evaluate(() => { const r = document.querySelector('.names [aria-controls="about"]').getBoundingClientRect(); return r.height > 0 && r.bottom <= innerHeight; });
  const folded = () => page.evaluate(() => !document.querySelector(".names details")?.open);
  await openList(page);
  check(at + "the archived names start folded, and About me is in view", await folded() && (height < 700 || await inView()));   // the smallest phone scrolls to it
  await page.click(".names summary", { timeout: 2000 }).catch(() => {});
  check(at + "a press shows them", !(await folded()) && await page.locator(`.names [aria-controls="${past[0].id}"]`).isVisible());
  if (phone) await page.keyboard.press("Escape");
  await page.evaluate((id) => { location.hash = id; }, live[0].id);
  await frameOf(page, live[0].id);
  await page.click("#bar #where", { timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(300);
  const list = await page.evaluate(() => { const [r, w, t] = ["#index", "#where", "#bar .tongue"].map((x) => document.querySelector(x).getBoundingClientRect()); return { left: r.left, width: r.width, under: r.top >= w.bottom && r.bottom <= innerHeight, seen: r.left >= 8 && r.right <= innerWidth - 8, beside: t.left - w.right >= 0 && t.left - w.right <= 8 && t.right >= innerWidth - 16, focus: document.activeElement.getAttribute("aria-controls") }; });
  check(at + "in an open project, its name is at the top right, beside the language", list.beside, list);
  check(at + "a press on it drops the list down under it, and the left of the project stays in view", await listed(page) && list.under && list.seen && list.width <= 300 && (phone || list.left >= width / 2) && list.focus === live[0].id, list);
  const way = await page.evaluate(() => { const a = document.querySelector("#beside"), r = a?.getBoundingClientRect(); return { text: a?.innerText, to: a?.getAttribute("href"), high: r?.height, over: r?.bottom <= document.querySelector("#index .names").getBoundingClientRect().top + 1 }; });
  check(at + "the list of an open project starts with the page on how it was built", way.text === "How it was built" && way.to === `#${live[0].id}-built` && way.high >= 44 && way.over, way);
  await page.mouse.click(4, height / 2);
  check(at + "a press outside closes it, and the project stays", !(await listed(page)) && new URL(page.url()).hash.startsWith("#" + live[0].id));
  await choose(page, "about");
  await page.waitForFunction(() => !document.documentElement.classList.contains("open") && !document.querySelector("#about").inert, null, { timeout: 3000 }).catch(() => {});
  check(at + "About me in the list leaves the project for its slide", await stands(page, "about").then(() => true, () => false));
  await page.evaluate((id) => { location.hash = id + "-built"; }, live[1].id);
  await page.waitForSelector(`#stories [data-of="${live[1].id}"]:not([hidden])`);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  const top = await page.evaluate((id) => [`[data-of="${id}"] .back`, "#where"].map((x) => { const e = document.querySelector(x), r = e?.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= 80; }), live[1].id);
  check(at + "at the end of a story, the way back and the list are still at the top", top.every(Boolean), top);
  check(at + "there too the name is at the top right, beside the language", await page.evaluate((id) => { const gap = document.querySelector(`[data-of="${id}"] .tongue`).getBoundingClientRect().left - document.querySelector("#where").getBoundingClientRect().right; return gap >= 0 && gap <= 8; }, live[1].id));
  await openList(page);
  const open = await page.evaluate(() => { const a = document.querySelector("#beside"); return [a?.innerText, a?.getAttribute("href"), a?.target]; });
  check(at + "the list of a story starts with its project", open.join() === `Open ${live[1].name},#${live[1].id},`, open);
  await page.keyboard.press("Escape");
  const look = await page.evaluate((id) => { const i = document.querySelector(`[data-of="${id}"] .look img`), r = i?.getBoundingClientRect(); return { wide: r?.width || 0, src: i?.currentSrc || "", alt: i?.alt }; }, live[1].id);
  check(at + (phone ? "a phone does not load the picture of a story" : "the opening of a story has the picture of its project"), phone ? !look.wide && !look.src : look.wide > 300 && look.src.includes(`/${live[1].id}.en.`) && look.alt === "", look);
  await choose(page, start.cards[1]);
  check(at + "a name in the list goes from a story to the slide of that project", await stands(page, start.cards[1]).then(() => true, () => false) && await page.evaluate(() => document.querySelector("#stories").hidden));
  await choose(page, "start");
  await stands(page, "start").catch(() => {});
  await page.evaluate((id) => { location.hash = id; }, ids[0]);
  await frameOf(page, ids[0]);
  await choose(page, "start");
  check(at + "Start here in the list leaves a project for the first slide", await stands(page, "start").then(() => true, () => false));
  check(at + "no page errors", !errors.length, errors);
  await context.close();
}

async function main(shots) {
  const projects = readList();
  const stop = (change) => { try { portfolio([{ ...projects[0], ...change }]); return ""; } catch (err) { return err.message; } };
  check("the build stops when a project has no text", /has no "about"/.test(stop({ about: "" })));
  check("the build stops when a project has no idea, or a long one", /has no "idea"/.test(stop({ idea: "" })) && /has no "idea" in Spanish/.test(stop({ es: { ...projects[0].es, idea: "" } })) && /idea of more than 30/.test(stop({ idea: "Ten words are in this one, and it is short. ".repeat(4) })));
  check("the build stops when a project has no Spanish text", /has no "about" in Spanish/.test(stop({ es: { ...projects[0].es, about: "" } })));
  check("the build stops when a project does not say what a phone shows of its picture", /needs "phone"/.test(stop({ phone: { left: 900, top: 0, width: 800 } })) && /needs "phone"/.test(stop({ phone: undefined })));
  check("the build stops when a project has no source", /needs a folder/.test(stop({ folder: "apps/nothing" })));
  check("the build stops when a project has the name of the mark of the site", /needs an id/.test(stop({ id: "site" })));
  check("the build stops when a project needs a part that nobody knows", /does not know it/.test(stop({ needs: { camera: {} } })));
  check("the build stops when a project has no status, or one that nobody knows", /needs a "status"/.test(stop({ status: undefined })) && /needs a "status"/.test(stop({ status: "deccomisioned" })));
  check("the build stops when an archived project stands before another one", (() => { try { portfolio(projects.map((p, i) => (i ? p : { ...p, status: "decommissioned" }))); return false; } catch (err) { return /outside its group/.test(err.message); } })());
  check("the build stops when a project has no group, or stands outside its group", /needs a "group"/.test(stop({ group: "other" })) && (() => { try { portfolio([projects.at(-1), ...projects.slice(0, -1)]); return false; } catch (err) { return /outside its group/.test(err.message); } })());
  check("the build stops when the page about Pablo misses a text or a project", !aboutProblems(projects).length && /has no text in es/.test(aboutProblems(projects, { ...about, line: { en: "One." } }).join()) && /that is no project/.test(aboutProblems(projects, { ...about, proof: [{ id: "nobody", en: "One", es: "Uno" }] }).join()) && /more than 25/.test(aboutProblems(projects, { ...about, line: { en: "word ".repeat(26), es: "x" } }).join()));
  check("the build stops when a project has no question on the first slide", !startProblems(projects).length && /the question of Job Funnel" has no text in en/.test(startProblems(projects, { ...start, asks: { ...start.asks, "job-funnel": undefined } }).join()) && /that is no project/.test(startProblems(projects, { ...start, asks: { ...start.asks, nobody: { en: "One?", es: "¿Uno?" } } }).join()));
  check("the build stops when a mistake misses a text or its record", !mistakeProblems().length && /has no text in es/.test(mistakeProblems({ ...mistakes, line: { en: "One." } }).join()) && /not here/.test(mistakeProblems({ ...mistakes, list: [{ ...mistakes.list[0], see: "docs/nothing.md" }] }).join()) && /more than 25/.test(mistakeProblems({ ...mistakes, helped: { en: "word ".repeat(26), es: "x" } }).join()));
  check("the page asks for no name and no address of a visitor", !needs(projects).user.scopes, needs(projects).user);
  const story = stories.read(projects[0].id), wrong = (change) => stories.problems(projects[0], { ...story, ...change }).join("; ");
  check("the build stops when a project has no story", /has no story/.test(stop({ id: "nobody" })));
  check("the build stops when a story misses a stage, a language or a proof, or has a date or a sentence that is too long", !wrong({}) && /needs 6 stages/.test(wrong({ stages: story.stages.slice(1) })) && /no text in es/.test(wrong({ why: { en: "One." } })) && /not here/.test(wrong({ stages: story.stages.map((s) => ({ ...s, see: "docs/nothing.md" })) })) && /need: doubt" has no text in en/.test(wrong({ need: { ...story.need, doubt: {} } })) && /has a date/.test(wrong({ why: { en: "It began in December 2026.", es: "Empezó." } })) && /more than 25/.test(wrong({ open: { en: "word ".repeat(26), es: "x" } })), wrong({}));
  const rules = needs(projects).db.rules.map((r) => r.path);
  check("each database rule names the place of its project, and none is for a collection that nothing reads", rules.length && !rules.some((r) => /cohort/.test(r)) && rules.every((r) => projects.some((p) => r.startsWith(SAVED.storeOf(p.id) + "-"))), rules);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-"));
  build(path.join(dir, "one"));
  jobFunnel(path.join(dir, "old"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(dir), oldServer = await serve(path.join(dir, "old"));
  const origin = "http://127.0.0.1:" + server.address().port, url = origin + "/one/index.html";
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  try {
    const looks = [[320, "light"], [320, "dark"], [720, "light"], [1280, "dark"], [1800, "light"]];
    await Promise.all([...looks.map(([w, mode]) => useList(browser, url, projects, w, mode, shots)), keepApart(browser, url, projects, "http://127.0.0.1:" + oldServer.address().port + "/index.html"), useProjects(browser, origin), changeLanguage(browser, url, projects), staysOpen(browser, url, projects), moves(browser, url, projects), onTheWay(browser, url), oneList(browser, url, projects, 1280, 720), oneList(browser, url, projects, 390, 780), oneList(browser, url, projects, 320, 640)]);
    await Promise.all([[320, "es-AR"], [390, "en-US"], [1280, "en-US"], [1800, "es-AR"]].map(([width, locale]) => fromTheSite(browser, url, projects, width, locale, shots)));
    await Promise.all([ownerPart(browser, url, "en-US", shots), ownerPart(browser, url, "es-AR", shots)]);
    // After the others: a swipe is a matter of milliseconds, and axe keeps the computer busy.
    await Promise.all([[390, 844, "light", "en-US"], [360, 800, "dark", "es-AR"], [1366, 768, "dark", "es-AR"], [1024, 768, "light", "en-US"]].map(([width, height, colorScheme, locale]) => whereToStart(browser, url, projects, { width, height, colorScheme, locale }, shots)));
    await Promise.all([whoIsBehind(browser, url, { width: 390, height: 760, colorScheme: "light", locale: "en-US" }, shots), whoIsBehind(browser, url, { width: 390, height: 760, colorScheme: "dark", locale: "es-AR" }, shots), whoIsBehind(browser, url, { width: 1366, height: 768, colorScheme: "dark", locale: "en-US" }, shots), whoIsBehind(browser, url, { width: 1366, height: 768, colorScheme: "light", locale: "es-AR" }, shots), whoIsBehind(browser, url, { width: 320, height: 1200, colorScheme: "light", locale: "es-AR" }, shots)]);
    await Promise.all([whatItSays(browser, url, { width: 390, height: 760, colorScheme: "light", locale: "es-AR" }, shots), whatItSays(browser, url, { width: 1366, height: 768, colorScheme: "dark", locale: "en-US" }, shots), whatItSays(browser, url, { width: 320, height: 700, colorScheme: "dark", locale: "en-US" }, shots)]);
    await Promise.all([howBuilt(browser, url, projects, { width: 320, colorScheme: "light", locale: "en-US" }, shots), howBuilt(browser, url, projects, { width: 1280, colorScheme: "dark", locale: "es-AR" }, shots)]);
    await moved({ browser, url, projects, dir, check, openPage, frameOf, claudeAi, AXE, shots });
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
