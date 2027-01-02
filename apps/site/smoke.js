// node apps/site/smoke.js [folder for screenshots]   the site and its ratings box in Chromium, in both languages, on a phone
// The database here is the stand-in of apps/reviews behind the real address, so the page sends real requests and the test reads them.
// apps/reviews/test.js holds the stand-in to the real rules. CHROMIUM=<path> uses that browser.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build, offline, problems } = require("./build.js");
const { readList } = require("../portfolio/build.js");
const real = require("./site.json");
const { problems: publicJobs } = require("./public-jobs.js");
const LESS = "less/";   // a second copy of the site, where one project stays on claude.ai
const tools = require("../reviews/tools.json");
const languages = require("../languages/build.js");
const { database } = require("../reviews/stand-in.js");
const kitParts = require("./kit-smoke.js");
const funnelParts = require("./funnel-smoke.js");
const around = require("./frame-smoke.js");

const DB = "https://abcdefghijklmnopqrst.supabase.co", KEY = "sb_" + "publishable_test";
const config = { address: "https://example.github.io/portfolio/", projects: real.projects, claude: real.claude, offline: true, reviews: { url: DB, key: KEY } };
const TYPES = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp" };
const W = { es: { ask: /¿Qué tal/, wait: /Pablo lo apruebe/, contact: /Sin links/, net: /No sabemos si llegó/, none: "Dejar la primera reseña" },
  en: { ask: /How was/, wait: /when Pablo approves/, contact: /No links/, net: /do not know if it arrived/, none: "Leave the first review" } };
let bad = 0, good = 0;
const ok = (name, yes, more = "") => { if (yes) good += 1; else { bad += 1; console.log(`FAIL ${name} ${JSON.stringify(more).slice(0, 500)}`); } };

async function visit(browser, origin, at, { db, seed, broken, width = 390, noStorage, wait = "#stage h1" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 760 }, isMobile: true, hasTouch: true, reducedMotion: "reduce", serviceWorkers: "block" });
  const seen = { asks: [], hosts: new Set(), errors: [], down: false };
  await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), async (route) => {
    const r = route.request(), u = new URL(r.url());
    seen.hosts.add(u.host);
    if (u.origin !== DB || broken || seen.down) return route.abort();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (r.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors });
    seen.asks.push({ path: u.pathname, method: r.method(), headers: r.headers(), body: r.postDataJSON() });
    return route.fulfill({ headers: cors, json: await db.call(u.pathname.split("/").at(-1), r.postDataJSON()) });
  });
  if (seed) await context.addInitScript((s) => { if (!sessionStorage.seeded) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); sessionStorage.seeded = 1; } }, seed);
  if (noStorage) await context.addInitScript(() => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new Error("no"); } }); });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => seen.errors.push(e.message));
  page.on("console", (m) => { if (/Content Security Policy/.test(m.text())) seen.errors.push(m.text()); });
  await page.goto(`${origin}/${at}`);
  await page.waitForSelector(wait, { state: "attached" });
  await page.waitForTimeout(150);
  return { context, page, seen, open: async (id) => { await page.locator("#home").click(); await page.waitForTimeout(450); if (!(await page.locator(`[data-open=${id}]`).count())) { await page.click("[data-open=mas]"); await page.waitForTimeout(450); } await page.click(`[data-open=${id}]`); await page.waitForTimeout(450); } };
}
const memory = () => { const s = {}; return database({ getItem: (k) => s[k] ?? null, setItem: (k, v) => { s[k] = v; } }); };
const small = () => [...document.querySelectorAll(".reviews button,.reviews summary")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent);
const wide = () => document.documentElement.scrollWidth > innerWidth || document.querySelector("#main").scrollWidth > document.querySelector("#main").clientWidth;

async function language(browser, origin, lang, shots) {
  const at = lang === "es" ? "projects/mas-cerca/" : "projects/mas-cerca/en/", w = W[lang], db = memory();
  const { context, page, seen, open } = await visit(browser, origin, at, { db, width: 320 });
  const shot = (n) => shots && page.screenshot({ path: path.join(shots, `${lang}-${n}.png`) });
  ok(`${lang}: the first screen has five tools and no box`, await page.locator(".tools button").count() === 5 && !(await page.locator(".reviews").count()));
  await shot("home");

  for (const id of ["ocho", "hace"]) {
    await open(id);
    ok(`${lang}: ${id} has its closed line`, await page.locator("details.reviews > summary").innerText() === w.none);
    if (id === "hace") await page.evaluate(() => { document.querySelector("#wa").removeAttribute("href"); document.querySelector("#wa").click(); });
    await page.click("#next");
    if (id === "ocho") { await page.waitForTimeout(450); ok(`${lang}: no box while the clock runs`, !(await page.locator(".reviews").count())); await page.click("#next"); }
    await page.waitForSelector(".tools"); await page.waitForTimeout(450);
    ok(`${lang}: ${id} never asks for stars`, !(await page.locator(".reviews").count()));
  }

  await open("buendia"); await page.click("#next"); await page.waitForSelector(".rv-ask"); await page.waitForTimeout(450);
  ok(`${lang}: a tool that ended asks once`, w.ask.test(await page.locator(".rv-ask .rv-q").innerText()));
  ok(`${lang}: it asked the database for nothing but the numbers`, seen.asks.every((a) => a.path.endsWith("/read_reviews")) && seen.asks.length === 1, seen.asks.length);
  ok(`${lang}: nothing sticks out, and each target is high enough`, !(await page.evaluate(wide)) && !(await page.evaluate(small)).length, await page.evaluate(small));
  await shot("ask");
  await page.click('.rv-ask [data-star="4"]'); await page.waitForSelector(".rv-stars .on");
  const sent = seen.asks.find((a) => a.path.endsWith("/leave_review"));
  ok(`${lang}: one tap sends the stars, with no comment`, sent.body.p_stars === 4 && sent.body.p_comment === null && sent.body.p_tool === "buendia" && sent.body.p_lang === lang, sent.body);
  ok(`${lang}: the public key goes in its own header, and no cookie or sign-in`, sent.headers.apikey === KEY && !sent.headers.authorization && !sent.headers.cookie);
  ok(`${lang}: the focus stays on the star`, await page.evaluate(() => document.activeElement.dataset.star) === "4");
  await shot("rated");

  await page.click(".rv-ask .rv-send");
  ok(`${lang}: the comment is behind one more tap, and has the focus`, await page.evaluate(() => document.activeElement.tagName) === "TEXTAREA");
  ok(`${lang}: the help line is beside it`, (await page.locator(".rv-ask").innerText()).includes("0800 999 0091"));
  await page.fill(".rv-ask textarea", "www.compra.test"); await page.click(".rv-ask .rv-send"); await page.waitForFunction(() => document.querySelector(".rv-told").textContent && !document.querySelector("[aria-busy]"));
  ok(`${lang}: a link is refused, and the text stays`, w.contact.test(await page.locator(".rv-told").innerText()) && await page.inputValue(".rv-ask textarea") === "www.compra.test");
  seen.down = true;
  await page.fill(".rv-ask textarea", "<img src=x onerror=alert(1)> Muy lindo"); await page.click(".rv-ask .rv-send"); await page.waitForFunction((t) => new RegExp(t).test(document.querySelector(".rv-told").textContent), w.net.source);
  ok(`${lang}: with no connection the page says so, and the text stays`, (await page.inputValue(".rv-ask textarea")).includes("Muy lindo"));
  seen.down = false;
  await page.focus(".rv-ask .rv-send"); await page.keyboard.press("Enter"); await page.waitForFunction((t) => new RegExp(t).test(document.querySelector(".rv-told").textContent), w.wait.source);
  ok(`${lang}: the focus stays on the button that sent it`, await page.evaluate(() => document.activeElement.className) === "rv-send");
  ok(`${lang}: the comment waits`, db.read()[0].shown === null && db.read()[0].comment.includes("Muy lindo"));
  await shot("comment");
  ok(`${lang}: the long form fits too`, !(await page.evaluate(wide)) && !(await page.evaluate(small)).length, await page.evaluate(small));

  await open("buendia"); await page.click("#next"); await page.waitForSelector(".tools"); await page.waitForTimeout(450);
  ok(`${lang}: it does not ask again`, !(await page.locator(".reviews").count()));
  await open("mano"); await page.click("#home"); await page.waitForSelector(".tools"); await page.waitForTimeout(450);
  ok(`${lang}: a person who leaves a tool is not asked`, !(await page.locator(".reviews").count()));

  db.write(db.read().map((r) => ({ ...r, shown: true })));
  for (const s of [5, 5, 4, 3]) await db.call("leave_review", { p_project: "mas-cerca", p_tool: "buendia", p_stars: s, p_comment: null, p_lang: "es", p_key: crypto.randomUUID() });
  await page.reload(); await page.waitForTimeout(300); await open("buendia");
  ok(`${lang}: five ratings show an average`, (await page.locator("details.reviews > summary").first().innerText()).includes(lang === "es" ? "4,2 de 5 (5)" : "4.2 of 5 (5)"));
  await page.click("details.reviews > summary"); await page.waitForSelector(".rv-list li");
  ok(`${lang}: an approved comment shows as text, never as code`, (await page.locator(".rv-list li").innerText()).includes("<img src=x") && !(await page.locator(".rv-list img").count()));
  await shot("open");
  await page.locator(".rv-row .rv-quiet").click(); await page.waitForFunction(() => !document.querySelector(".rv-stars .on") && !document.querySelector(".rv-list li"));
  ok(`${lang}: a visitor deletes their own review`, db.read().length === 4 && !(await page.locator(".rv-list li").count()));

  await page.click("#home"); await page.waitForTimeout(450); await page.click("[data-open=mas]"); await page.waitForTimeout(450); await page.locator("details.reviews > summary").first().click();
  ok(`${lang}: "more tools" lists the reviews of all twelve`, await page.locator("details.reviews > details.reviews").count() === 12, await page.locator("details.reviews > details.reviews").count());
  await shot("list");
  ok(`${lang}: the browser lets the page talk to no other address`, await page.evaluate(() => fetch("https://example.com").then(() => false, () => true)) && !seen.hosts.has("example.com"));
  ok(`${lang}: only the fonts and the database get a request`, [...seen.hosts].every((h) => /^fonts\.g|supabase\.co$/.test(h)), [...seen.hosts]);
  ok(`${lang}: no error`, !seen.errors.filter((e) => !/example\.com/.test(e)).length, seen.errors);
  await context.close();
}

// A like and a comment on a story of the news page: what a tap sends, what stays when a call fails, and what a person takes back.
async function news(browser, origin) {
  const db = memory(), { context, page, seen } = await visit(browser, origin, "projects/ai-signals/", { db, width: 320, wait: ".rv-story" });
  const box = page.locator(".story .rv-story").first(), like = box.locator(".rv-like"), say = box.locator(".rv-row > button").nth(1), text = box.locator("textarea");
  const says = (words) => page.waitForFunction((w) => new RegExp(w).test(document.querySelector(".story .rv-told").textContent), words.source);
  const after = (pressed) => page.waitForFunction((v) => document.querySelector(".rv-like").getAttribute("aria-pressed") === v && !document.querySelector("[aria-busy]"), pressed);
  ok("news: what a like and a comment save is said once, and no stars show", await page.locator(".rv-rate").count() === 0 && await page.getByText("What is saved").count() === 1);
  await like.click(); await after("true");
  ok("news: a like sends no words, and counts", db.read().length === 1 && db.read()[0].comment === null && /1/.test(await like.innerText()), db.read());
  await say.click(); await text.fill("www.compra.test"); await box.locator(".rv-in .rv-send").click(); await says(W.en.contact);
  ok("news: a link is refused, and the text stays", await text.inputValue() === "www.compra.test" && db.read().length === 1, db.read());
  seen.down = true;
  await text.fill("Very useful"); await box.locator(".rv-in .rv-send").click(); await says(W.en.net);
  ok("news: with no connection the page says so, and the text stays", await text.inputValue() === "Very useful" && db.read().length === 1);
  seen.down = false;
  await box.locator(".rv-in .rv-send").click(); await says(W.en.wait);
  ok("news: a comment waits, apart from the like", db.read().length === 2 && db.read().some((r) => r.comment === "Very useful" && r.shown === null), db.read());
  ok("news: nothing sticks out, and each target is high enough", !(await page.evaluate(wide)) && !(await page.evaluate(small)).length, await page.evaluate(small));
  await like.click(); await after("false");
  ok("news: taking the like back leaves the comment", db.read().length === 1 && db.read()[0].comment === "Very useful", db.read());
  await box.locator(".rv-quiet").click(); await says(/Your comment is deleted/);
  ok("news: a person deletes their comment", db.read().length === 0 && await text.inputValue() === "" && !seen.errors.length, seen.errors);
  await context.close();
}

async function others(browser, origin) {
  const all = [];
  // A pair that closes the 36 questions comes back to the first screen, and one that only goes back does not get asked.
  for (const [name, state, wants] of [["at the end", { p: 40, t: 0, a: "", b: "" }, 1], ["in the middle", { p: 5, a: "", b: "" }, 0]]) { all.push((async () => {
    const { context, page } = await visit(browser, origin, "projects/mas-cerca/", { db: memory(), seed: { "mas-cerca-36": JSON.stringify(state) } });
    await page.click("[data-open=preguntas]");
    const frame = await (await page.waitForSelector("#frame")).contentFrame();
    await frame.waitForSelector("#kit"); await page.waitForTimeout(700);
    await frame.click(wants ? "#next" : "#kit"); await page.waitForSelector(".tools", { state: "visible" }); await page.waitForTimeout(450);
    ok(`the 36 questions ${name}: ${wants ? "ask" : "do not ask"}`, await page.locator(".rv-ask").count() === wants);
    await context.close();
  })()); }
  all.push((async () => {
    const { context, page, seen, open } = await visit(browser, origin, "projects/mas-cerca/", { db: memory(), broken: true });
    await open("cuatro"); ok("without the database there is no box, and the tool works", !(await page.locator(".reviews").count()) && await page.locator("#next").isVisible() && !seen.errors.length, seen.errors);
    await context.close();
  })());
  all.push((async () => {
    const db = memory(), { context, page, seen, open } = await visit(browser, origin, "projects/mas-cerca/", { db, noStorage: true });
    await open("cuatro"); await page.click("details.reviews > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    ok("in a browser that keeps nothing a review still goes", db.read().length === 1 && !seen.errors.length, seen.errors);
    await context.close();
  })());
  all.push((async () => {
    // Two tabs: the second one was open before the first one rated, and must not lose the key of that review.
    const db = memory(), { context, page, open } = await visit(browser, origin, "projects/mas-cerca/", { db }), second = await context.newPage(); second.setDefaultTimeout(6000);
    await second.goto(`${origin}/projects/mas-cerca/`); await second.waitForTimeout(500);
    await open("cuatro"); await page.click("details.reviews > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    await second.click("[data-open=mas]"); await second.waitForTimeout(450); await second.click("[data-open=buendia]"); await second.waitForTimeout(450); await second.click("#next"); await second.waitForSelector(".rv-ask"); await second.waitForTimeout(450);
    await second.click('.rv-ask [data-star="3"]'); await second.waitForSelector(".rv-stars .on");
    const kept = await second.evaluate(() => JSON.parse(localStorage.getItem("portfolio-reviews")));
    ok("a second tab keeps the key and the review of the first", Object.keys(kept.own).length === 2 && new Set(db.read().map((r) => r.owner)).size === 1, kept);
    await context.close();
  })());
  for (const damaged of ["5", '"x"', "[]", "{", '{"key":""}', '{"key":"short","own":[1],"asked":5}', '{"own":{"mas-cerca/cuatro":7}}']) { all.push((async () => {
    const db = memory(), { context, page, seen, open } = await visit(browser, origin, "projects/mas-cerca/", { db, seed: { "portfolio-reviews": damaged } });
    await open("cuatro"); await page.click("details.reviews > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    ok(`with ${damaged} saved, a review still goes`, db.read().length === 1 && !seen.errors.length, seen.errors);
    await context.close();
  })()); }
  all.push((async () => {
    // On a slow connection the page says that it is sending, and the last tap counts. The answer waits for both taps, however slow this machine is.
    let answer; const tapped = new Promise((d) => { answer = d; });
    const db = memory(), slow = { ...db, call: async (...a) => { if (a[0] === "leave_review") await tapped; return db.call(...a); } };
    const { context, page, open } = await visit(browser, origin, "projects/mas-cerca/", { db: slow });
    await open("cuatro"); await page.click("details.reviews > summary"); await page.click('[data-star="2"]'); await page.waitForTimeout(100);
    const said = await page.locator(".rv-told").innerText();
    await page.click('[data-star="5"]'); answer(); await page.waitForSelector(".rv-stars .on");
    ok("on a slow connection the page says that it sends, and the last tap counts", /Mandando/.test(said) && db.read().length === 1 && db.read()[0].stars === 5, [said, db.read()]);
    await context.close();
  })());
  await Promise.all(all);
}

// Córdoba Cultural: a shared address, the calendar and the three filters, on Saturday 9 January 2027 at 18:00. The cases of the project have the rules, and this has the buttons.
async function city(browser, origin) {
  for (const [lang, words] of Object.entries({ es: { gone: "ya no está", free: "Gratis hoy", copied: "Copiado" }, en: { gone: "not here any more", free: "Free today", copied: "Copied" } })) {
    const say = `the map of the city in ${lang}`, { context, page, seen } = await visit(browser, origin, `projects/cordoba-cultural/${lang === "es" ? "" : "en/"}#act-gone-one`, { wait: "#view h2" });
    const view = () => page.textContent("#view");
    ok(`${say}: an address of something that is gone says so`, (await view()).includes(words.gone), (await view()).slice(0, 200));
    // The data changes each week, so the test brings an activity of its own.
    await page.evaluate(() => {
      window.__ts = Date.UTC(2027, 0, 9, 21);
      const text = (t) => ({ es: t, en: t });
      /* global A, state, render */
      A.push({ id: "t-fair", kind: "paseo", place: "paseo-artes", title: text("Zzyzx"), price: 0, when: [{ from: "2027-01-01", to: "2027-01-31", days: [6, 0], at: "17:00", until: "23:00" }], source: { name: "x", url: "https://example.com/", read: "2027-01-02" } });
      state.day = null; state.gone = false; render();
    });
    await page.click('[data-see="now"]');
    const fair = page.locator('#found [data-open="place:paseo-artes"]');
    ok(`${say}: the agenda leads to the places that are open now, with the reason`, /Zzyzx/.test(await fair.textContent()) && await page.getAttribute('[data-filter="now"]', "aria-pressed") === "true");
    await page.selectOption("#pday", "2027-01-11");
    ok(`${say}: another day turns «open now» off`, await page.getAttribute('[data-filter="now"]', "aria-pressed") === "false");
    await page.selectOption("#pday", "2027-01-09"); await page.click('[data-filter="nofee"]');
    ok(`${say}: free today has the fair`, await page.textContent('[data-filter="nofee"]') === words.free && await fair.count() === 1);
    await page.click('[data-filter="nofee"]'); await page.click('[data-filter="kids"]');
    ok(`${say}: with children has fewer places, and no fair`, !(await fair.count()) && await page.locator("#found .row").count() > 0);
    await page.evaluate(() => { location.hash = "#act-t-fair"; }); await page.waitForSelector(".cal summary"); await page.click(".cal summary");
    await page.selectOption("#cday", "1");
    ok(`${say}: another day changes the link of Google Calendar`, new URL(await page.getAttribute("#gcal", "href")).searchParams.get("dates") === "20270110T200000Z/20270111T020000Z");
    const [file] = await Promise.all([page.waitForEvent("download"), page.click("[data-ics]")]), event = fs.readFileSync(await file.path(), "utf8");
    ok(`${say}: the file of the calendar has the chosen day`, file.suggestedFilename() === "t-fair-2027-01-10.ics" && /DTSTART:20270110T200000Z\r\nDTEND:20270111T020000Z/.test(event), event);
    await page.evaluate(() => { navigator.clipboard.writeText = async (t) => { window.copied = t; }; }); await page.click("[data-share]");
    await page.waitForFunction((w) => document.querySelector("#copied").textContent.startsWith(w), words.copied);
    const sent = await page.evaluate(() => window.copied);
    ok(`${say}: a shared activity has its name and its address`, sent.startsWith("Zzyzx\n") && sent.endsWith("\nhttps://pablomzz.github.io/portfolio/cordoba/#act-t-fair"), sent);
    ok(`${say}: no error`, !seen.errors.length, seen.errors); await context.close();
  }
}

// The box in each of the other projects: where it is, what it sends, and what it never does. The news page has its own test, news().
async function boxes(browser, origin) {
  const at = {
    "lo-justo": { tool: "cuenta", asks: true }, "ai-native-sdlc": { tool: "tanteo" }, "survival-kit": { tool: "guia", hash: "#sobre", only: true },
    "noche-de-los-museos": { tool: "mapa", first: "#tab-google-maps" }, "augenloop-toolkit": { tool: "dot-vote", page: "tools/dot-vote.html" },
  };
  ok("each project with a box has its test", Object.keys(tools).every((p) => at[p] || p === "mas-cerca" || p === "ai-signals"), Object.keys(tools));
  // The contrast of a text with what is behind it, in the picture itself: the darkest and the lightest point of its place.
  const contrast = (rgb) => { const l = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
  const all = [];
  for (const [project, { tool, asks, only, page: sub = "", hash = "", first }] of Object.entries(at)) { for (const lang of ["es", "en"]) { all.push((async () => {
    const own = languages.PROJECTS[project].own, db = memory(), say = `${project} in ${lang}`;
    const { context, page, seen } = await visit(browser, origin, `projects/${project}/${lang === own ? "" : lang + "/"}${sub}${hash}`, { db, wait: "body" });
    if (first) await page.click(first);
    const line = page.locator("details.reviews > summary").first(); await line.waitFor({ state: "visible" }); await line.click();
    await page.waitForTimeout(500);
    ok(`${say}: no question on its own at the start`, !(await page.locator(".rv-ask").count()));
    const seenAs = await line.evaluate((e) => { let b = e, back; do { back = getComputedStyle(b).backgroundColor; b = b.parentElement; } while (b && /, 0\)$|^transparent$/.test(back)); const n = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number); let o = 1; for (let x = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return { ink: n(getComputedStyle(e).color), back: n(back), o }; });
    const [a, b] = [contrast(seenAs.ink), contrast(seenAs.back)].sort((x, y) => y - x);
    ok(`${say}: the line can be read`, seenAs.o === 1 && (a + 0.05) / (b + 0.05) >= 4.5, seenAs);
    await page.locator('details.reviews [data-star="4"]').first().click(); await page.waitForSelector(".rv-stars .on");
    const sent = seen.asks.filter((x) => x.path.endsWith("/leave_review")).at(-1)?.body;
    ok(`${say}: a tap sends its own name to the database, which takes it`, sent?.p_project === project && sent.p_tool === tool && sent.p_lang === lang && db.read().length === 1, sent);
    ok(`${say}: ${only ? "stars only, and no comment" : "a comment is one tap away"}`, await page.locator(".rv-send").count() === (only ? 0 : 1) && !(await page.locator(".reviews textarea").count()));
    if (asks) {
      // Two places for one tool: the closed line that a person opened, and the question after the summary.
      await page.locator(".rv-quiet").first().click(); await page.waitForFunction(() => !document.querySelector(".rv-stars .on"));
      const copy = (many) => page.evaluate((m) => { const b = [...document.querySelectorAll('[data-act="copy"]')].find((x) => x.dataset.text.includes("\n") === m); b?.click(); return Boolean(b); }, many);   // the summary has many lines
      const alias = await copy(false); await page.waitForTimeout(800);
      ok(`${say}: copying an alias asks nothing`, alias && !(await page.locator(".rv-ask").count()));
      await copy(true); await page.waitForSelector(".rv-ask");
      await page.click('.rv-ask [data-star="4"]'); await page.waitForSelector(".rv-ask .rv-send"); await page.click(".rv-ask .rv-send"); await page.fill(".rv-ask textarea", "Muy clara"); await page.click(".rv-ask .rv-send");
      await page.waitForFunction(() => document.querySelectorAll("details.reviews .rv-stars .on").length === 4);
      ok(`${say}: the other place shows the new review`, await page.inputValue("details.reviews textarea") === "Muy clara");
      await page.locator('details.reviews [data-star="5"]').click(); await page.waitForFunction(() => document.querySelectorAll(".rv-ask .rv-stars .on").length === 5);
      const ids = await page.evaluate(() => [...document.querySelectorAll(".reviews [id]")].map((e) => e.id));
      ok(`${say}: more stars in one place keep the comment of the other`, db.read().length === 1 && db.read()[0].stars === 5 && db.read()[0].comment === "Muy clara" && new Set(ids).size === ids.length, [db.read(), ids]);
    }
    ok(`${say}: no error`, !seen.errors.length, seen.errors);
    await context.close();
  })().catch((e) => ok(`${project} in ${lang} ran to its end`, false, e.message))); } }
  await Promise.all(all);
}

// The page of all projects, and what a shared link shows.
async function whole(browser, origin, root, shots) {
  const list = readList(), here = Object.keys(real.projects), all = [];
  const see = async (at, { locale = "en-US", width = 390, script = true, saved } = {}) => {
    const context = await browser.newContext({ viewport: { width, height: 800 }, locale, reducedMotion: "reduce", javaScriptEnabled: script, serviceWorkers: "block" }), errors = [];
    await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (r) => r.abort());
    if (saved) await context.addInitScript((all) => { if (window === window.top) for (const [k, v] of Object.entries(all)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, saved);
    const page = await context.newPage(); page.setDefaultTimeout(6000);
    page.setDefaultNavigationTimeout(15000);   // the pages load side by side, and the guide is heavy
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
    page.on("response", (r) => { if (r.url().startsWith(origin) && r.status() >= 400) errors.push(r.url()); });
    await page.goto(`${origin}/${at}`); if (script) await page.waitForSelector("body[data-ready], #slides, main", { state: "attached" }); await page.waitForTimeout(500);
    return { context, page, errors };
  };
  const over = () => document.documentElement.scrollWidth > innerWidth;
  const lang = (page) => page.evaluate(() => document.documentElement.lang.slice(0, 2));
  for (const locale of ["es-AR", "en-US"]) { for (const width of [320, 1280]) { all.push((async () => {
    const { context, page, errors } = await see("", { locale, width }), to = locale.slice(0, 2);
    ok(`front page ${to} ${width}: its language, all projects, nothing sticks out, no error`, await lang(page) === to && await page.evaluate((ids) => ids.every((id) => document.getElementById(id)), list.map((p) => p.id)) && !(await page.evaluate(over)) && !errors.length, errors);
    for (const p of list.filter((x) => !here.includes(x.id))) {
      const slide = page.locator(`#${p.id}`), words = await slide.evaluate((e) => e.textContent), a = slide.locator("a[href^='https://claude.ai/artifact/']").first(), text = to === "es" ? p.es : p;
      ok(`front page ${to} ${width}: ${p.id} says what needs an account, before its link to claude.ai`, words.includes(text.account) && (await a.textContent()).includes("claude.ai") && (await a.getAttribute("href")).endsWith(`#site--${p.id}`), words.slice(0, 300));
    }
    if (shots) await page.screenshot({ path: path.join(shots, `front-${to}-${width}.png`) });
    await context.close();
  })()); } }
  for (const id of here) { for (const to of ["es", "en"]) { all.push((async () => {
    const { context, page, errors } = await see(`${real.projects[id]}/${to}/`, { locale: to === "es" ? "en-US" : "es-AR", width: 320 });
    await page.waitForURL(`${origin}/#${id}`); await page.waitForTimeout(900);
    const frame = page.frames().find((f) => f.url().includes(`/projects/${id}/`));
    ok(`${real.projects[id]}/${to}/ opens the project in its language, and nothing sticks out`, frame && await lang(page) === to && (await frame.evaluate(() => document.documentElement.lang)).startsWith(to) && !(await page.evaluate(over)) && !(await frame.evaluate(over)) && !errors.length, [page.url(), errors]);
    if (shots) await page.screenshot({ path: path.join(shots, `${id}-${to}.png`) });
    await context.close();
  })()); } }
  // A link in one language and then a link in the other, in the same browser. The second one is the whole page in its own language, and
  // the list for the language of Claude is not on the site, because nothing is played there.
  for (const [first, then, title, word, play] of [["es", "en", "Pick a game", "Play", "English"], ["en", "es", "Elegí un juego", "Jugar", "Spanish"]]) { all.push((async () => {
    const { context, page, errors } = await see(`roleplay-academy/${first}/`), got = [];
    const read = async () => { const f = page.frameLocator('#frames iframe[src^="projects/roleplay-academy/"]'); await f.locator("#continue").filter({ hasText: /claude\.ai/ }).waitFor(); return [await f.locator("main").innerText(), await f.locator("#lang").inputValue()]; };
    await read(); await page.goto("about:blank"); await page.goto(`${origin}/roleplay-academy/${then}/`); got.push(await read());
    await page.goto("about:blank"); await page.goto(`${origin}/${first}/`); await page.goto("about:blank"); await page.goto(`${origin}/${then}/`); await page.goto("about:blank"); await page.goto(`${origin}/#roleplay-academy`); got.push(await read());
    ok(`the Roleplay Academy in ${first} and then in ${then}: the second link is all in its own language`, got.every(([words, chosen]) => words.includes(title) && words.includes(`${word} `) && chosen === play) && !errors.length, [got.map(([w, c]) => [w.slice(0, 120), c]), errors]);
    const f = page.frameLocator('#frames iframe[src^="projects/roleplay-academy/"]'); await f.locator("#t-settings").click();
    ok(`the Roleplay Academy in ${then}: the language is the one of the page, and the list for Claude is not here`, await f.locator("#table").isVisible() && !(await f.locator("#lang").isVisible()));
    await context.close();
  })()); }
  all.push((async () => {
    const { context, page } = await see("vaiven/en/#cuatro", { locale: "es-AR" }); await page.waitForURL(/#mas-cerca--cuatro/); await page.waitForTimeout(900);
    ok("a link to one tool still opens that tool", page.frames().some((f) => f.url().includes("/projects/mas-cerca/") && f.url().endsWith("#cuatro")), page.frames().map((f) => f.url()));
    await context.close();
  })());
  all.push((async () => {
    const { context, page } = await see(`${LESS}job-funnel/es/`); await page.waitForTimeout(400);
    ok("the short address of a project that needs Claude stops at its slide", page.url() === `${origin}/${LESS}#job-funnel` && page.frames().length === 1 && await lang(page) === "es", page.url());
    await context.close();
  })());
  // Coreuta, the Roleplay Academy and the AI Coach Kit open here without their Claude parts. Each button that needs Claude leads to the same project on
  // claude.ai, and says so in the language of the page. The word of a button never promises what does not happen here.
  const later = [];   // these open many tabs, so they run one at a time when the others are done: together they made a slow computer miss its time
  for (const [to, locale] of [["en", "en-US"], ["es", "es-AR"]]) {
    const start = async (id, saved) => {
      const { context, page, errors } = await see(`${real.projects[id]}/${to}/`, { locale, saved }); await page.waitForURL(new RegExp(`#${id}`));
      await context.route("https://claude.ai/**", (r) => r.fulfill({ contentType: "text/html", body: "claude.ai" }));
      const frame = page.frameLocator(`#frames iframe[src^="projects/${id}/"]`);
      const out = async (link) => { await link.waitFor(); const words = await link.innerText(), high = (await link.boundingBox()).height, [tab] = await Promise.all([context.waitForEvent("page"), link.click()]); await tab.waitForURL(/claude\.ai/); const at = new URL(tab.url()); await tab.close(); return at.hostname === "claude.ai" && at.hash === `#site--${id}` && /claude\.ai/.test(words) && high >= 43.5; };
      return { context, page, errors, frame, out };
    };
    later.push(() => (async () => {
      const { context, errors, frame, out } = await start("roleplay-academy"), said = {}, box = frame.locator("#noAI"), beside = box.locator("a");
      await frame.locator("#noAI").filter({ hasText: /claude\.ai/ }).waitFor();
      said.first = await box.innerText(); said.play = await out(frame.locator("#continue"));
      said.calm = await box.evaluate((e) => e.classList.contains("calm"));   // a quiet line, until a person presses a level
      for (let i = 0; i < 5; i++) { await frame.locator(".stone").nth(i).click(); await frame.locator("#noAI:not(.calm)").waitFor(); said[`level ${i + 1}`] = !(await beside.count()) && await frame.locator("#continue").evaluate((e) => new Promise((done) => { const look = new IntersectionObserver(([x]) => { if (x.intersectionRatio > 0.9) { look.disconnect(); done(true); } }, { threshold: [0, 0.5, 0.95] }); look.observe(e); setTimeout(() => done(false), 3000); })); }
      await frame.locator("#demoBtn").click(); said.scene = await frame.locator("#demoTitle").isVisible(); said.after = await out(frame.locator("#demoPlay")); await frame.locator("#demoBack").click();
      await frame.locator("#t-practice").click(); await frame.locator("#due button").first().click(); await beside.waitFor(); said.drill = await out(beside); said.free = await out(frame.locator("#free"));
      await frame.locator("#t-real").click(); said.plan = await out(frame.locator("#rPlan"));
      await frame.locator("#kTarget").fill("x"); for (let i = 0; i < 5; i++) await frame.locator(`#rq${i}`).fill("4"); await frame.locator("#rLog").click(); said.log = /60 XP/.test(await frame.locator("#rMsg").innerText());
      await frame.locator("#t-settings").click(); said.fields = !(await frame.locator("#lang").isVisible()); await frame.locator("#t-play").click(); await frame.locator("#tryBtn").click(); said.dice = (await frame.locator("#tryRes").innerText()).length > 3;
      const words = to === "en" ? [/your own Claude account/, /does not go along/] : [/tu propia cuenta de Claude/, /no pasa a la otra página/];
      ok(`the Roleplay Academy in ${to}: each part that needs Claude leads to claude.ai, and the rest works here`, words.every((w) => w.test(said.first)) && Object.entries(said).every(([k, v]) => k === "first" || v === true) && !errors.length, [said, errors]);
      await context.close();
    })().catch((e) => ok(`the Roleplay Academy in ${to} ran to its end`, false, e.message)));
    later.push(() => funnelParts({ start, ok, to }).catch((e) => ok(`the Job Funnel in ${to} ran to its end`, false, e.message)));
    later.push(() => kitParts({ start, ok, to }).catch((e) => ok(`the AI Coach Kit in ${to} ran to its end`, false, e.message)));
    later.push(() => (async () => {
      const { context, page, errors, frame, out } = await start("coreuta"), said = {};
      await frame.locator('#nav a[href="#coach"]').click(); const coach = frame.locator("#coachState"); await coach.locator("a").waitFor();
      said.words = (to === "en" ? /your own Claude account.*does not go along/s : /tu propia cuenta de Claude.*no pasa a la otra página/s).test(await coach.innerText()); said.coach = await out(coach.locator("a"));
      said.quiet = !(await frame.locator("#chatForm").isVisible()) && !(await frame.locator("#qs").isVisible());
      await frame.locator('#nav a[href="#grabacion"]').click(); said.feedback = await out(frame.locator("#aWhy a")); said.ask = !(await frame.locator("#aAsk").isVisible());
      await frame.locator('#nav a[href="#repertorio"]').click(); await frame.locator("#v-repertorio.on").waitFor(); said.songs = !(await frame.locator("[data-coach]").first().isVisible());
      await frame.locator('#nav a[href="#progreso"]').click(); await frame.locator("#rPreset").selectOption("2"); said.saved = await page.evaluate(() => JSON.parse(localStorage.getItem("coreuta/coreuta.state")).range?.low === 48);
      ok(`Coreuta in ${to}: the coach is one press away on claude.ai, no button of it stays here, and the rest works`, Object.values(said).every(Boolean) && !errors.length, [said, errors]);
      await context.close();
    })().catch((e) => ok(`Coreuta in ${to} ran to its end`, false, e.message)));
  }
  // The list is the same as on claude.ai. In a site that leaves a project there, it says which names live there, and from inside a project they open there.
  const away = ["job-funnel"];
  for (const width of [390, 1280]) { all.push((async () => {
    const { context, page } = await see(LESS, { width }), say = `the list at ${width}`;
    await context.route("https://claude.ai/**", (r) => r.fulfill({ contentType: "text/html", body: "claude.ai" }));
    const unfolded = () => page.evaluate(() => document.querySelectorAll(".names details").forEach((d) => (d.open = true)));
    if (width < 900) await page.click("#where");
    await unfolded();
    const names = await page.locator(".names a").evaluateAll((all) => all.map((a) => ({ id: a.getAttribute("aria-controls"), hash: a.hash, blank: a.target === "_blank", says: getComputedStyle(a.querySelector("small"), "::after").content.includes("claude.ai"), arrow: getComputedStyle(a, "::after").content.includes("↗") })));
    ok(`${say}: it names each project that opens on claude.ai, and says so`, names.map((n) => n.id).join() === away.join() && names.every((n) => n.hash === `#site--${n.id}` && n.blank && n.says && !n.arrow), names);
    await page.click(".names a[aria-controls=job-funnel]"); await page.waitForTimeout(500);
    ok(`${say}: on the front page such a name goes to its slide, which says what needs an account`, context.pages().length === 1 && page.url().endsWith("#job-funnel") && !(await page.evaluate(() => document.querySelector("#index").matches(":popover-open"))), [context.pages().length, page.url()]);
    await page.goto(`${origin}/${LESS}#ai-native-sdlc`); await page.waitForSelector("#bar #where");
    await page.click("#bar #where"); await unfolded();
    ok(`${say}: inside a project, the name also says that it leaves`, await page.evaluate(() => getComputedStyle(document.querySelector(".names a[aria-controls=job-funnel]"), "::after").content.includes("↗")));
    const [tab] = await Promise.all([context.waitForEvent("page"), page.click(".names a[aria-controls=job-funnel]")]);
    await tab.waitForURL(/claude\.ai/);
    ok(`${say}: and opens there in a new tab, while the open project stays`, tab.url().endsWith("#site--job-funnel") && page.url().endsWith("#ai-native-sdlc") && !(await page.evaluate(() => document.querySelector("#index").matches(":popover-open"))), [tab.url(), page.url()]);
    await context.close();
  })().catch((e) => ok(`the list at ${width} ran to its end`, false, e.message))); }
  all.push((async () => {
    // Each project opens on this site, so no text of the front page may send a person to claude.ai for a whole project.
    for (const [to, old] of [["en-US", /projects that (?:need Claude )?open on claude\.ai|own part of claude\.ai/], ["es-AR", /proyectos que (?:necesitan a Claude )?se abren en claude\.ai|tu parte privada de claude\.ai/]]) {
      const { context, page } = await see("", { locale: to }), text = await page.evaluate(() => [...document.querySelectorAll("main, nav, article, header, footer")].map((x) => x.textContent).join(" "));
      ok(`front page ${to}: no text says that a project opens only on claude.ai`, !old.test(text), text.match(old));
      await context.close();
    }
    const { context, page } = await see(`${LESS}#about`), links = await page.locator("a[href^='https://claude.ai/artifact/']").evaluateAll((all) => all.map((a) => a.hash));
    ok("each link to claude.ai says that the person comes from the site, so there is a way back", links.length >= 1 && links.every((h) => h.startsWith("#site--")), links);
    await context.close();
  })());
  // What a person saves stays where it was saved, so the view that takes work in is only on claude.ai. Its old address opens the front page.
  all.push((async () => {
    const { context, page, errors } = await see("#progress"), has = await page.evaluate(() => [document.querySelectorAll("[id^=bring]").length, typeof takesProgress, document.querySelector("main").checkVisibility() || document.querySelector("#slides").checkVisibility(), Object.keys(window.PORTFOLIO).filter((k) => /copy|bring$/.test(k))]);
    ok("the site has no view that takes saved work in, and its address opens the front page", has[0] === 0 && has[1] === "undefined" && has[2] && !has[3].length && !errors.length, [has, errors]);
    await context.close();
  })());
  // The count of visits: what it sends, when, and that the page does not need it.
  const counted = async (at, { robot = false, answer = { total: null }, broken = false } = {}, todo = async () => {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, locale: "en-US", reducedMotion: "reduce", serviceWorkers: "block" }), sent = [], errors = [];
    if (!robot) await context.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
    await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (r) => {
      const u = new URL(r.request().url()); if (u.origin !== DB || broken) return r.abort();
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (r.request().method() === "OPTIONS") return r.fulfill({ status: 200, headers });
      if (!u.pathname.endsWith("/count_visit")) return r.abort();
      sent.push(r.request().postDataJSON().p_project); return r.fulfill({ headers, json: answer });
    });
    const page = await context.newPage(); page.setDefaultTimeout(6000); page.setDefaultNavigationTimeout(15000);
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
    await page.goto(`${origin}/${at}`); await page.waitForTimeout(700); await todo(page);
    const has = { sent, errors, visits: await page.locator("footer .visits").allTextContents(), cookies: (await context.cookies()).length, kept: await page.evaluate(() => Object.keys(localStorage).filter((k) => /visit/.test(k))) };
    await context.close(); return has;
  };
  all.push((async () => {
    const r = await counted(`${LESS}vaiven/`, {}, async (page) => {
      for (const id of ["lo-justo", "job-funnel", "mas-cerca", "projects"]) { await page.evaluate((h) => { location.hash = h; }, id); await page.waitForTimeout(500); }
    });
    ok("visits: the site and each project that opens here count once, and a slide alone does not", r.sent.join() === "site,mas-cerca,lo-justo" && !r.errors.length, r);
    ok("visits: under 100 nothing shows, and the browser keeps nothing", !r.visits.length && !r.cookies && !r.kept.length, r);
  })());
  all.push((async () => {
    const r = await counted(`${LESS}#job-funnel`, {}, async (page) => { await page.context().route("https://claude.ai/**", (x) => x.fulfill({ body: "" })); await page.locator("#job-funnel a[href^='https://claude.ai/']").first().click(); await page.waitForTimeout(400); });
    ok("visits: a project on claude.ai counts when its button is pressed", r.sent.join() === "site,job-funnel" && !r.errors.length, r);
  })());
  all.push((async () => {
    const words = []; const r = await counted("", { answer: { total: 1240 } }, async (page) => { words.push(await page.locator("footer .visits").innerText()); await page.locator(".by .tongue, .tongue").first().click(); words.push(await page.locator("footer .visits").innerText()); });
    ok("visits: from 100 on the foot shows the total, in both languages", words.join() === "1,240 visits,1.240 visitas" && !r.errors.length, [words, r]);
  })());
  all.push((async () => { const r = await counted("vaiven/", { broken: true }, (page) => page.frameLocator("iframe").locator(".tools").first().waitFor()); ok("visits: with no answer the page works the same", !r.visits.length && !r.errors.length, r); })());
  all.push((async () => { const r = await counted("vaiven/", { robot: true }); ok("visits: an automated browser does not count", !r.sent.length, r); })());
  await Promise.all(all);
  for (const test of later) await test();
  // LinkedIn runs no script: it reads the tags of the address itself.
  const at = ["", "es/", "en/", ...list.flatMap((p) => { const to = real.projects[p.id] || p.id; return [`${to}/`, `${to}/es/`, `${to}/en/`]; })];
  for (const a of at) {
    const html = fs.readFileSync(path.join(root, a, "index.html"), "utf8"), tag = (n) => (html.match(new RegExp(`<meta property="og:${n}" content="([^"]*)">`, "g")) || []).map((m) => m.match(/content="([^"]*)"/)[1]);
    const image = tag("image")[0] || "", file = path.join(root, image.replace(config.address, "")), size = fs.existsSync(file) && fs.statSync(file).size;
    ok(`/${a} has one title, line, address and picture for a shared link, whole addresses, and says nothing of a job search`, ["title", "description", "url", "image", "image:width", "image:height", "image:alt"].every((n) => tag(n).length === 1 && tag(n)[0]) && tag("url")[0] === config.address + a && image.startsWith(config.address) && size > 5000 && size < 5e6 && Number(tag("image:width")[0]) >= 1200 && Number(tag("image:height")[0]) >= 627 && !/open to (new )?(work|roles)|busco trabajo|job search|búsqueda laboral/i.test(html.slice(0, html.indexOf("<style") + 1 || undefined)), { a, image, size });
  }
}

// The survival guide with no connection, after one visit. The other tests block the worker, because it would hide requests from them.
// offline-test.js asks the worker the rest: a wrong file, a slow network, no space.
async function without(browser, origin, root, net) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, locale: "en-US", reducedMotion: "reduce" }), errors = [];
  const visitGuide = async (at) => {
    const page = await context.newPage(); page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
    await page.goto(`${origin}/${at}`); await page.waitForURL(/#survival-kit$/);
    const frame = await (await page.waitForSelector('#frames iframe[src^="projects/survival-kit/"]')).contentFrame();
    await frame.waitForSelector("#libG button", { state: "attached" });
    return { page, frame };
  };
  const first = await visitGuide("survival-kit/es/"), said = await (await first.frame.waitForSelector("#sobre #kept", { state: "attached" })).textContent();
  ok("without a connection: the guide says that it is saved, in its language", /aunque no haya conexión/.test(said), said);
  // Where the emergency button stands, and what is in the panel, with no line of a copy and with it.
  const places = async ({ frame }) => {
    const box = (s) => frame.locator(s).first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); });
    await frame.evaluate(() => document.fonts.ready.then(() => true));
    const button = await box("#sosBtn"), free = await frame.evaluate(() => { const r = document.querySelector("#sosBtn").getBoundingClientRect(); return Boolean(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("#sosBtn")); });
    await frame.click("#sosBtn");
    return [button, free, await box('#sos a[href="tel:911"]'), await box('#sos a[href="tel:107"]'), await box("#sosTabs"), await box("#sosL")].join(" ");
  };
  const clean = await first.frame.locator(".copied").count(), before = await places(first);
  await first.page.close();
  net.down = true;
  const second = await visitGuide("survival-kit/"), day = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
  const cover = await second.frame.locator("#home .copied").isVisible(), after = await places(second), lines = await second.frame.locator(".copied").allTextContents();
  ok("without a connection: the guide says that it is a copy, and from which day", clean === 0 && cover && lines.length === 4 && lines.every((t) => t.includes(day)), { clean, cover, lines, day });
  ok("without a connection: the line covers and moves neither the emergency button nor the panel", before === after && before.includes("true"), { before, after });
  ok("without a connection: the line stays inside the screen, and can be read", await second.frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".copied")].every((e) => parseFloat(getComputedStyle(e).fontSize) >= 14)));
  ok("without a connection: the short address opens the guide, with its library and its emergency numbers", await second.frame.locator("#libG button").count() > 20 && await second.frame.locator('#sos a[href="tel:107"]').first().isVisible(), second.page.url());
  // A press on "English", which this browser does not have: the Spanish guide stays.
  await second.frame.click("#sosX");
  await second.page.click("#bar .tongue"); await second.page.waitForTimeout(2500);
  const stays = second.page.frames().find((f) => f.url().includes("/projects/survival-kit/"));
  ok("without a connection: a press on English leaves the guide in the language that the browser has, and says so", Boolean(stays) && /[?&]instead=en/.test(stays.url()) && /English version/.test(await stays.locator("#home .copied").textContent()) && !(await second.page.locator("#note").textContent()), stays?.url());
  await second.page.evaluate(() => { localStorage.setItem("portfolio/lang", "es"); });
  await second.page.close();
  net.down = false;
  // A correction: it shows at the next visit, and then without a connection too.
  // The mark of the correction is the last thing in a large page, so the check waits for the browser to read that far.
  const corrected = (v) => v.frame.waitForSelector("#corrected", { state: "attached", timeout: 10000 }).then(() => true, () => false);
    const file = path.join(root, "projects", "survival-kit", "index.html"); fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("</body>", '<p id="corrected">x</p></body>')); offline(root);
  const version = /"version": "(\w+)"/.exec(fs.readFileSync(path.join(root, "sw.js"), "utf8"))[1], third = await visitGuide("#survival-kit");
  ok("a corrected guide shows at the next visit", await corrected(third));
  // The new worker takes its whole copy, and then removes the old one. waitForFunction does not wait for a promise to be true, so this asks again.
  let boxes = [];
  for (const until = Date.now() + 15000; Date.now() < until; await third.page.waitForTimeout(200)) {
    boxes = (await third.page.evaluate(() => caches.keys())).filter((k) => k.startsWith("portfolio-guide "));
    if (boxes.length && boxes.every((k) => k.includes(version))) break;
  }
  ok("a corrected guide replaces the saved copy", boxes.length > 0 && boxes.every((k) => k.includes(version)), { boxes, version });
  await third.page.close();
  net.down = true;
  const last = await visitGuide("#survival-kit");
  const kept = await corrected(last);
  ok("a corrected guide shows without a connection too", kept && !errors.length, { errors, url: last.frame.url(), boxes: await last.page.evaluate(() => caches.keys()), copy: await last.frame.locator(".copied").allTextContents() });
  net.down = false; await context.close();
}

async function main(shots) {
  const secret = "sb_" + "secret_x", needs = { ...config, projects: { "job-funnel": "funnel" }, claude: [] };
  ok("a site.json that does not say if the guide is kept stops the build", problems({ ...config, offline: undefined }).some((p) => /offline needs/.test(p)));
  ok("a secret key stops the build", problems({ ...config, reviews: { url: DB, key: secret } }).some((p) => /secret/.test(p)));
  ok("a project that needs claude.ai stops the build", problems(needs).some((p) => /needs claude\.ai/.test(p)));
  ok("only a project of the site that uses Claude can say that its Claude parts are on claude.ai", problems({ ...config, claude: ["lo-justo", "no-such-project"] }).filter((p) => /is in "claude"/.test(p)).length === 2 && !problems(config).length, problems(config));
  ok("a project that could open here, and has no place, stops the build", problems({ ...config, projects: { "mas-cerca": "vaiven" } }).some((p) => /site\.json can give it a place/.test(p)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-smoke-")), root = path.join(dir, "site");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  build(root, { config });
  // The same site with one project that stays on claude.ai, for what the page does with such a project.
  const { "job-funnel": _gone, ...rest } = config.projects;
  build(path.join(root, LESS), { config: { ...config, projects: rest, claude: config.claude.filter((id) => id !== "job-funnel") } });
  ok("the old short address of the kit still leads to it, and to its new name", ["", "es/", "en/"].every((l) => /AI Coach Kit/.test(fs.readFileSync(path.join(root, "reinvention-kit", l, "index.html"), "utf8")) && /location\.replace\("[./]+#ai-coach-kit"/.test(fs.readFileSync(path.join(root, "reinvention-kit", l, "index.html"), "utf8"))));
  const files = fs.readdirSync(root, { recursive: true }).map(String);
const text = files.filter((f) => /\.(html|js|json|css)$/.test(f)).map((f) => fs.readFileSync(path.join(root, f), "utf8"));
  ok("no list of needs and no stand-in is here, and the job files are the made-up ones", !files.some((f) => /needs\.json|stand-in/.test(f)) && !publicJobs(root).length, files);
  ok("no page has a key of its own kind only for the owner", !text.some((t) => t.includes("sb_" + "secret_") || /service_role/.test(t)));
  const net = { down: false }, server = http.createServer((req, res) => {
    if (net.down) return req.socket.destroy();
    let f = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))); if (f.endsWith(path.sep)) f += "index.html";
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); return fs.createReadStream(f).pipe(res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  const run = (name, p) => p.catch((e) => ok(`${name} ran to its end`, false, e.message));
  try { await Promise.all([run("es", language(browser, origin, "es", shots)), run("en", language(browser, origin, "en", shots)), run("the others", others(browser, origin)), run("the news", news(browser, origin)), run("the city", city(browser, origin))]); await run("the other boxes", boxes(browser, origin)); await run("around an open project", around(browser, origin, root, ok, readList().filter((p) => real.projects[p.id]))); await run("the whole site", whole(browser, origin, root, shots)); await run("the guide without a connection", without(browser, origin, root, net)); } finally { await browser.close(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(bad ? `site smoke: ${bad} failed, ${good} ok` : `site smoke: all ${good} ok`);
  process.exitCode = bad ? 1 : 0;
}
main(process.argv[2]);
