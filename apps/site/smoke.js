// node apps/site/smoke.js [folder for screenshots]   the site and its ratings box in Chromium, in both languages, on a phone
// The database here is the stand-in of apps/reviews behind the real address, so the page sends real requests and the test reads them.
// apps/reviews/test.js holds the stand-in to the real rules. CHROMIUM=<path> uses that browser.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build, problems } = require("./build.js");
const { database } = require("../reviews/stand-in.js");

const DB = "https://abcdefghijklmnopqrst.supabase.co", KEY = "sb_" + "publishable_test";
const config = { address: "https://example.github.io/portfolio/", projects: { "mas-cerca": "vaiven" }, reviews: { url: DB, key: KEY } };
const TYPES = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".css": "text/css" };
const W = { es: { ask: /¿Qué tal/, wait: /Pablo lo apruebe/, contact: /Sin links/, net: /No sabemos si llegó/, none: "Dejar la primera reseña", lang: "English" },
  en: { ask: /How was/, wait: /when Pablo approves/, contact: /No links/, net: /do not know if it arrived/, none: "Leave the first review", lang: "Español" } };
let bad = 0, good = 0;
const ok = (name, yes, more = "") => { if (yes) good += 1; else { bad += 1; console.log(`FAIL ${name} ${JSON.stringify(more).slice(0, 500)}`); } };

async function visit(browser, origin, at, { db, seed, broken, width = 390, noStorage } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 760 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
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
  await page.waitForSelector("#stage h1", { state: "attached" });
  await page.waitForTimeout(150);
  return { context, page, seen, open: async (id) => { await page.locator("#home").click(); await page.waitForTimeout(450); if (!(await page.locator(`[data-open=${id}]`).count())) { await page.click("[data-open=mas]"); await page.waitForTimeout(450); } await page.click(`[data-open=${id}]`); await page.waitForTimeout(450); } };
}
const memory = () => { const s = {}; return database({ getItem: (k) => s[k] ?? null, setItem: (k, v) => { s[k] = v; } }); };
const small = () => [...document.querySelectorAll(".rv button,.rv summary")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent);
const wide = () => document.documentElement.scrollWidth > innerWidth || document.querySelector("#main").scrollWidth > document.querySelector("#main").clientWidth;

async function language(browser, origin, lang, shots) {
  const at = lang === "es" ? "vaiven/" : "vaiven/en/", w = W[lang], db = memory();
  const { context, page, seen, open } = await visit(browser, origin, at, { db, width: 320 });
  const shot = (n) => shots && page.screenshot({ path: path.join(shots, `${lang}-${n}.png`) });
  ok(`${lang}: the first screen has five tools and no box`, await page.locator(".tools button").count() === 5 && !(await page.locator(".rv").count()));
  await shot("home");

  for (const id of ["ocho", "hace"]) {
    await open(id);
    ok(`${lang}: ${id} has its closed line`, await page.locator("details.rv > summary").innerText() === w.none);
    if (id === "hace") await page.evaluate(() => { document.querySelector("#wa").removeAttribute("href"); document.querySelector("#wa").click(); });
    await page.click("#next");
    if (id === "ocho") { await page.waitForTimeout(450); ok(`${lang}: no box while the clock runs`, !(await page.locator(".rv").count())); await page.click("#next"); }
    await page.waitForSelector(".tools"); await page.waitForTimeout(450);
    ok(`${lang}: ${id} never asks for stars`, !(await page.locator(".rv").count()));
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
  ok(`${lang}: it does not ask again`, !(await page.locator(".rv").count()));
  await open("mano"); await page.click("#home"); await page.waitForSelector(".tools"); await page.waitForTimeout(450);
  ok(`${lang}: a person who leaves a tool is not asked`, !(await page.locator(".rv").count()));

  db.write(db.read().map((r) => ({ ...r, shown: true })));
  for (const s of [5, 5, 4, 3]) await db.call("leave_review", { p_project: "mas-cerca", p_tool: "buendia", p_stars: s, p_comment: null, p_lang: "es", p_key: crypto.randomUUID() });
  await page.reload(); await page.waitForTimeout(300); await open("buendia");
  ok(`${lang}: five ratings show an average`, (await page.locator("details.rv > summary").first().innerText()).includes(lang === "es" ? "4,2 de 5 (5)" : "4.2 of 5 (5)"));
  await page.click("details.rv > summary"); await page.waitForSelector(".rv-list li");
  ok(`${lang}: an approved comment shows as text, never as code`, (await page.locator(".rv-list li").innerText()).includes("<img src=x") && !(await page.locator(".rv-list img").count()));
  await shot("open");
  await page.locator(".rv-row .rv-quiet").click(); await page.waitForFunction(() => !document.querySelector(".rv-stars .on"));
  ok(`${lang}: a visitor deletes their own review`, db.read().length === 4 && !(await page.locator(".rv-list li").count()));

  await page.click("#home"); await page.waitForTimeout(450); await page.click("[data-open=mas]"); await page.waitForTimeout(450); await page.locator("details.rv > summary").first().click();
  ok(`${lang}: "more tools" lists the reviews of all twelve`, await page.locator("details.rv > details.rv").count() === 12, await page.locator("details.rv > details.rv").count());
  await shot("list");
  ok(`${lang}: the browser lets the page talk to no other address`, await page.evaluate(() => fetch("https://example.com").then(() => false, () => true)) && !seen.hosts.has("example.com"));
  ok(`${lang}: only the fonts and the database get a request`, [...seen.hosts].every((h) => /^fonts\.g|supabase\.co$/.test(h)), [...seen.hosts]);
  ok(`${lang}: no error`, !seen.errors.filter((e) => !/example\.com/.test(e)).length, seen.errors);
  await page.click("#home"); await page.waitForTimeout(450);
  await page.click(".tongue"); await page.waitForTimeout(500);
  ok(`${lang}: the link goes to the other language and says how to come back`, (await page.evaluate(() => document.documentElement.lang)).startsWith(lang === "es" ? "en" : "es") && await page.locator(".tongue").innerText() !== w.lang);
  await context.close();
}

async function others(browser, origin) {
  const all = [];
  // A pair that closes the 36 questions comes back to the first screen, and one that only goes back does not get asked.
  for (const [name, state, wants] of [["at the end", { p: 40, t: 0, a: "", b: "" }, 1], ["in the middle", { p: 5, a: "", b: "" }, 0]]) { all.push((async () => {
    const { context, page } = await visit(browser, origin, "vaiven/", { db: memory(), seed: { "mas-cerca-36": JSON.stringify(state) } });
    await page.click("[data-open=preguntas]");
    const frame = await (await page.waitForSelector("#frame")).contentFrame();
    await frame.waitForSelector("#kit"); await page.waitForTimeout(700);
    await frame.click(wants ? "#next" : "#kit"); await page.waitForSelector(".tools", { state: "visible" }); await page.waitForTimeout(450);
    ok(`the 36 questions ${name}: ${wants ? "ask" : "do not ask"}`, await page.locator(".rv-ask").count() === wants);
    await context.close();
  })()); }
  all.push((async () => {
    const { context, page, seen, open } = await visit(browser, origin, "vaiven/", { db: memory(), broken: true });
    await open("cuatro"); ok("without the database there is no box, and the tool works", !(await page.locator(".rv").count()) && await page.locator("#next").isVisible() && !seen.errors.length, seen.errors);
    await context.close();
  })());
  all.push((async () => {
    const db = memory(), { context, page, seen, open } = await visit(browser, origin, "vaiven/", { db, noStorage: true });
    await open("cuatro"); await page.click("details.rv > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    ok("in a browser that keeps nothing a review still goes", db.read().length === 1 && !seen.errors.length, seen.errors);
    await context.close();
  })());
  all.push((async () => {
    // Two tabs: the second one was open before the first one rated, and must not lose the key of that review.
    const db = memory(), { context, page, open } = await visit(browser, origin, "vaiven/", { db }), second = await context.newPage(); second.setDefaultTimeout(6000);
    await second.goto(`${origin}/vaiven/`); await second.waitForTimeout(500);
    await open("cuatro"); await page.click("details.rv > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    await second.click("[data-open=mas]"); await second.waitForTimeout(450); await second.click("[data-open=buendia]"); await second.waitForTimeout(450); await second.click("#next"); await second.waitForSelector(".rv-ask"); await second.waitForTimeout(450);
    await second.click('.rv-ask [data-star="3"]'); await second.waitForSelector(".rv-stars .on");
    const kept = await second.evaluate(() => JSON.parse(localStorage.getItem("portfolio-reviews")));
    ok("a second tab keeps the key and the review of the first", Object.keys(kept.own).length === 2 && new Set(db.read().map((r) => r.owner)).size === 1, kept);
    await context.close();
  })());
  for (const damaged of ["5", '"x"', "[]", "{", '{"key":""}', '{"key":"short","own":[1],"asked":5}', '{"own":{"mas-cerca/cuatro":7}}']) { all.push((async () => {
    const db = memory(), { context, page, seen, open } = await visit(browser, origin, "vaiven/", { db, seed: { "portfolio-reviews": damaged } });
    await open("cuatro"); await page.click("details.rv > summary"); await page.click('[data-star="5"]'); await page.waitForSelector(".rv-stars .on");
    ok(`with ${damaged} saved, a review still goes`, db.read().length === 1 && !seen.errors.length, seen.errors);
    await context.close();
  })()); }
  all.push((async () => {
    // On a slow connection the page says that it is sending, and the last tap counts. The answer waits for both taps, however slow this machine is.
    let answer; const tapped = new Promise((d) => { answer = d; });
    const db = memory(), slow = { ...db, call: async (...a) => { if (a[0] === "leave_review") await tapped; return db.call(...a); } };
    const { context, page, open } = await visit(browser, origin, "vaiven/", { db: slow });
    await open("cuatro"); await page.click("details.rv > summary"); await page.click('[data-star="2"]'); await page.waitForTimeout(100);
    const said = await page.locator(".rv-told").innerText();
    await page.click('[data-star="5"]'); answer(); await page.waitForSelector(".rv-stars .on");
    ok("on a slow connection the page says that it sends, and the last tap counts", /Mandando/.test(said) && db.read().length === 1 && db.read()[0].stars === 5, [said, db.read()]);
    await context.close();
  })());
  for (const [locale, to] of [["es-AR", "/vaiven/"], ["fr-FR", "/vaiven/en/"]]) { all.push((async () => {
    const page = await browser.newPage({ locale });
    await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (r) => r.abort());
    await page.goto(origin + "/"); await page.waitForURL(origin + to, { timeout: 5000 }).catch(() => {});
    ok(`a browser in ${locale} starts at ${to}`, page.url() === origin + to, page.url());
    await page.close();
  })()); }
  await Promise.all(all);
}

async function main(shots) {
  const secret = "sb_" + "secret_x", needs = { ...config, projects: { coreuta: "coreuta" } };
  ok("a secret key stops the build", problems({ ...config, reviews: { url: DB, key: secret } }).some((p) => /secret/.test(p)));
  ok("a project that needs claude.ai stops the build", problems(needs).some((p) => /needs claude\.ai/.test(p)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-smoke-")), root = path.join(dir, "site");
  if (shots) fs.mkdirSync(shots, { recursive: true });
  build(root, { config });
  const files = fs.readdirSync(root, { recursive: true }).map(String);
  ok("the site holds only its own projects, and no stand-in", !files.some((f) => /jobs|funnel|kit|stand-in|pictures/.test(f)), files);
  const server = http.createServer((req, res) => {
    let f = path.join(root, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))); if (f.endsWith(path.sep)) f += "index.html";
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); return fs.createReadStream(f).pipe(res);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  const run = (name, p) => p.catch((e) => ok(`${name} ran to its end`, false, e.message));
  try { await Promise.all([run("es", language(browser, origin, "es", shots)), run("en", language(browser, origin, "en", shots)), run("the others", others(browser, origin))]); } finally { await browser.close(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(bad ? `site smoke: ${bad} failed, ${good} ok` : `site smoke: all ${good} ok`);
  process.exitCode = bad ? 1 : 0;
}
main(process.argv[2]);
