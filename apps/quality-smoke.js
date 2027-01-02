// node apps/quality-smoke.js [project] ["part of a name"]   asks the same hard questions of each page of the projects, in Chromium
// Each project has its own rules and cases. This asks what every page must do, whoever made it, in both languages:
//   - it opens with no error, has a language, a title and one main part, and no other site can hold it back;
//   - it fits a phone of 320 pixels with no sideways scroll (WCAG 2.2, 1.4.10);
//   - axe finds nothing against WCAG 2.2, levels A and AA, in light and in dark;
//   - it opens when the browser keeps nothing, and when what it kept is damaged;
//   - the Tab key shows where it is (WCAG 2.2, 2.4.7), and nothing moves for ever for a person who asked for less motion.
// Then it does a few things that only a browser can show, each from a real mistake: see STORIES below. The numbers of the projects come last.
// The pages stand alone here, as in a clone of the repository: there is no claude.ai around them. CHROMIUM=<path> uses that browser.
/* global S, T, draw, state */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { serve } = require("./one-page/test-page.js");
const { build, readList } = require("./portfolio/build.js");

const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const AT_ONCE = 4;
const DAMAGED = ["null", "{", '{"a":1}', '"x"'];
const [only, story] = process.argv.slice(2);   // with a part of a name, only the stories that have it

const results = new Map();
function check(id, name, ok, more = "") {
  const r = results.get(id) || { ok: 0, bad: 0 };
  r[ok ? "ok" : "bad"] += 1;
  results.set(id, r);
  if (!ok) console.log(`FAIL ${name} ${JSON.stringify(more).slice(0, 700)}`);
}

// The pages of the built portfolio: projects/<id>/, its pages, and the same in the other language.
function pagesOf(folder) {
  const list = [];
  for (const id of fs.readdirSync(path.join(folder, "projects"))) {
    if (id === "jobs-data" || (only && id !== only)) continue;
    for (const part of ["", "es", "en", "tools", "es/tools"]) {
      const dir = path.join(folder, "projects", id, part);
      if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith(".html")) list.push({ id, at: path.posix.join("projects", id, part, f) });
    }
  }
  if (!only || only === "portfolio") list.push({ id: "portfolio", at: "index.html" });
  return list;
}

async function open(browser, origin, at, options = {}, before = null, arg = null) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options }), errors = [];
  if (before) await context.addInitScript(before, arg);
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
  await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
  await page.goto(`${origin}/${at}`, { waitUntil: "load" });
  await page.waitForTimeout(300);
  return { context, page, errors };
}

const words = () => document.body.innerText.trim().length;
const sideways = () => {
  const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (over <= 0) return null;
  const wide = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && e.checkVisibility()).slice(0, 4);
  return { over, wide: wide.map((e) => e.tagName + (e.id ? "#" + e.id : "") + "." + String(e.className?.baseVal ?? e.className).split(" ").join(".")) };
};

// A text that is still fading in has another contrast for a moment, so axe waits until nothing moves.
async function axe(page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity), null, { timeout: 5000 }).catch(() => {});
  await page.evaluate(AXE);
  return page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"], resultTypes: ["violations"] })).violations
    .map((v) => `${v.id} x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ") + (n.any[0]?.data?.contrastRatio ? ` ${n.any[0].data.contrastRatio}` : "")).join(" | ")}`));
}

async function ask(browser, origin, { id, at }) {
  const name = at.replace(/^projects\//, "");
  // A page that waits for another site stays white while that site is slow. Here every other site never answers.
  {
    const context = await browser.newContext(), page = await context.newPage();
    await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), () => {});
    await page.goto(`${origin}/${at}`, { waitUntil: "commit" });
    const seen = await page.waitForFunction(() => document.readyState !== "loading" && performance.getEntriesByType("paint").length && document.body.innerText.trim().length > 40, null, { timeout: 4000 }).then(() => true, () => false);
    check(id, `${name}: it shows while another site does not answer`, seen);
    await context.close();
  }
  const light = await open(browser, origin, at, { reducedMotion: "reduce" });
  const facts = await light.page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title.trim(), main: document.querySelectorAll("main,[role=main]").length,
    moving: document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).map((a) => a.animationName || "animation").slice(0, 3) }));
  const size = await light.page.evaluate(words);
  check(id, `${name}: it opens with no error`, !light.errors.length && size > 40, light.errors);
  check(id, `${name}: it has a language, a title and one main part`, Boolean(facts.lang && facts.title && facts.main === 1), facts);
  check(id, `${name}: nothing moves for ever with less motion`, !facts.moving.length, facts.moving);
  const found = await axe(light.page);
  check(id, `${name}: axe, light`, !found.length, found);
  // The Tab key: each place that takes the focus can be seen, and looks different from the rest.
  const lost = [];
  for (let i = 0; i < 12; i++) {
    await light.page.keyboard.press("Tab");
    const bad = await light.page.evaluate(async () => {
      const e = document.activeElement;
      if (!e || e === document.body || e.tagName === "IFRAME") return null;
      const settled = () => new Promise((done) => setTimeout(done, 250));
      const near = [e, e.parentElement, e.closest("label"), e.labels?.[0], e.nextElementSibling].filter(Boolean);
      const look = () => near.map((x) => { const s = getComputedStyle(x); return [s.outlineStyle === "none" ? "" : s.outline, s.boxShadow, s.borderTop, s.borderBottom, s.backgroundColor, s.textDecorationLine].join(); }).join("|");
      await settled();
      const box = e.getBoundingClientRect(), now = look();
      e.blur();
      await settled();
      const changed = look() !== now;
      e.focus({ preventScroll: true });
      return changed && box.width > 0 ? null : e.outerHTML.slice(0, 90);
    });
    if (bad) lost.push(bad);
  }
  check(id, `${name}: the Tab key shows where it is`, !lost.length, lost.slice(0, 3));
  await light.context.close();

  const phone = await open(browser, origin, at, { viewport: { width: 320, height: 640 }, colorScheme: "dark" });
  const wide = await phone.page.evaluate(sideways);
  check(id, `${name}: it fits a phone of 320 pixels`, !wide, wide);
  const dark = await axe(phone.page);
  check(id, `${name}: axe, dark, on a phone`, !dark.length, dark);
  await phone.context.close();

  const shut = await open(browser, origin, at, {}, () => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new DOMException("denied", "SecurityError"); } }); });
  const left = await shut.page.evaluate(words);
  check(id, `${name}: it opens when the browser keeps nothing`, !shut.errors.length && left > size * 0.5, { errors: shut.errors, size, left });
  await shut.context.close();
  for (const value of DAMAGED) {
    const hurt = await open(browser, origin, at, {}, (v) => { Storage.prototype.getItem = () => v; }, value);
    const still = await hurt.page.evaluate(words);
    check(id, `${name}: it opens when what it saved is damaged (${value})`, !hurt.errors.length && still > size * 0.5, { errors: hurt.errors, size, still });
    await hurt.context.close();
  }
}

// Things that only a browser can show. Each one is a real mistake that a reviewer found on 24 December 2026.
// The lowest contrast of the texts that a selector finds, by the formula of WCAG 2.2. The ground is the nearest one that is not see-through.
const contrast = (selector) => {
  const parts = (c) => c.match(/[\d.]+/g).map(Number);
  const light = (c) => parts(c).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ground = (e) => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor, p = parts(c); if (p.length < 4 || p[3] === 1) return c; } return "rgb(255, 255, 255)"; };
  const all = [...document.querySelectorAll(selector)].filter((e) => e.checkVisibility() && e.textContent.trim()).map((e) => [light(getComputedStyle(e).color), light(ground(e))].sort((a, b) => b - a)).map(([a, b]) => (a + 0.05) / (b + 0.05));
  return all.length ? Math.round(Math.min(...all) * 100) / 100 : 0;
};
// The ground above can be a light or a drawing, and then only the pixels know its colour. This finds the texts that a person sees on the screen.
// It leaves out the map, where the marks lie over each other, and a letter that is painted by its ground.
const textsInSight = () => {
  const found = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  // A mixed colour comes back as oklab(), so a canvas turns each one into red, green, blue and how solid it is.
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const solid = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const d = [...pen.getImageData(0, 0, 1, 1).data]; return [d[0], d[1], d[2], d[3] / 255]; };
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const e = node.parentElement, s = getComputedStyle(e);
    if (!node.data.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest("script,style,svg,select,.leaflet-container,[inert],:disabled,[aria-disabled=true]")) continue;
    const parts = solid(s.webkitTextFillColor);
    let whole = parts[3];
    if (!whole) continue;
    for (let x = e; x; x = x.parentElement) whole *= Number(getComputedStyle(x).opacity);
    const size = parseFloat(s.fontSize), range = document.createRange();
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) {
      if (box.width < 4 || box.height < 6 || box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) continue;
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      if (top && (e.contains(top) || top.contains(e))) found.push({ text: node.data.trim().slice(0, 40), color: parts.slice(0, 3), whole, need: size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5, box: [box.left, box.top + 2, box.width, box.height - 4].map(Math.round) });
    }
  }
  return found;
};
// Each text against the pixels behind it (a line of letters is lower than its box, so two pixels at the top and at the bottom stay out), from a picture of the screen with its letters taken away. One pixel in ten may be worse: a line or an edge that crosses the text.
const hardToRead = async ([picture, texts]) => {
  const image = new Image();
  image.src = "data:image/png;base64," + picture;
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }), pen = canvas.getContext("2d");
  pen.drawImage(image, 0, 0);
  const light = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  return texts.map((t) => {
    const data = pen.getImageData(...t.box).data, all = [];
    for (let i = 0; i < data.length; i += 4 * 7) {
      const under = [data[i], data[i + 1], data[i + 2]], pair = [light(under), light(t.color.map((v, k) => v * t.whole + under[k] * (1 - t.whole)))].sort((a, b) => b - a);
      all.push((pair[0] + 0.05) / (pair[1] + 0.05));
    }
    return { text: t.text, box: t.box, need: t.need, got: Math.round(all.sort((a, b) => a - b)[Math.floor(all.length / 10)] * 100) / 100 };
  }).filter((t) => !(t.got >= t.need));
};
async function weakOnItsGround(page, paper) {
  const texts = await page.evaluate(textsInSight);
  const veil = await page.addStyleTag({ content: "*:not(#a#b#c),*:not(#a#b#c)::placeholder{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important;transition:none!important}" });
  const picture = (await page.screenshot()).toString("base64");
  await veil.evaluate((e) => e.remove());
  return { count: texts.length, weak: await paper.evaluate(hardToRead, [picture, texts]) };
}
const PHONE = { viewport: { width: 320, height: 640 } };
const locks = () => { window.asked = 0; window.freed = 0; Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: async () => { window.asked += 1; return { release: async () => { window.freed += 1; }, addEventListener() {} }; } } }); };

// The screens with a light in the sky, and what a person does to reach the second one.
const UNDER_THE_LIGHT = {
  "roleplay-academy": () => { for (const id of ["home", "play"]) document.getElementById(id).classList.toggle("hide", id === "home"); document.getElementById("lvSys").textContent = "Level 1 of 5 · Toon · You play a character"; document.getElementById("lvTitle").textContent = "First scene: the moon is lunch"; document.getElementById("lvGoal").textContent = "Say what your character does, in your own words. Roll two dice."; scrollTo(0, 0); },
  "job-funnel": () => document.querySelector('[data-pf="look"]').click(),
};

const STORIES = [
  // The owner saw it on a phone: a golden light behind a white title. axe reads one colour for each ground, so it cannot see a light.
  ...["ai-coach-kit", "job-funnel", "survival-kit", "roleplay-academy", "noche-de-los-museos", "cordoba-cultural", "cena-resuelta", "movie-picks", "mas-cerca", "ai-native-sdlc", "augenloop-toolkit", "coreuta", "lo-justo", "ai-signals"].map((id) => [id, "each text can be read on the light behind it, in the dark", async (browser, origin, is) => {
    const weak = [];
    for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      const { context, page } = await open(browser, origin, `projects/${id}/index.html`, { viewport, colorScheme: "dark", reducedMotion: "reduce" });
      const paper = await context.newPage();
      for (const step of [null, UNDER_THE_LIGHT[id]]) {
        if (step) await page.evaluate(step);
        else if (step === undefined) continue;
        await page.waitForTimeout(1200);
        const seen = await weakOnItsGround(page, paper);
        if (seen.count < 4 || seen.weak.length) weak.push({ width: viewport.width, second: Boolean(step), ...seen });
      }
      await context.close();
    }
    is(!weak.length, weak);
  }]),
  ["ai-signals", "on a small phone a shared link opens its story, and a story of a seller says so", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/ai-signals/index.html", { ...PHONE, reducedMotion: "reduce" });
    // The oldest story is not on the first screen, so its link must bring it there.
    const last = await page.evaluate(() => [...document.querySelectorAll(".story")].pop().id);
    await page.evaluate((id) => { location.hash = id; }, last);
    await page.waitForTimeout(300);
    const seen = await page.evaluate((id) => { const li = document.getElementById(id); return { shown: li.checkVisibility(), focus: document.activeElement === li.querySelector("h3"), top: Math.round(li.getBoundingClientRect().top) }; }, last);
    const marked = await page.evaluate(() => [[...document.querySelectorAll(".story .facts")].filter((f) => /\bsells\b/.test(f.textContent)).length, [...document.querySelectorAll("#kind option")].map((o) => o.value).includes("vendor")]);
    is(seen.shown && seen.focus && Math.abs(seen.top) < 200 && marked[0] > 0 && !marked[1] && !errors.length, { seen, marked, errors });
    await context.close();
  }],
  ["ai-signals", "on a small phone the hashtags stand in one row, and a hashtag on a story picks its button", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/ai-signals/index.html", { ...PHONE, reducedMotion: "reduce" });
    const row = await page.evaluate(() => { const box = document.querySelector("#jobs"), tops = new Set([...box.children].map((b) => b.offsetTop)); return { rows: tops.size, moves: box.scrollWidth > box.clientWidth, page: document.documentElement.scrollWidth <= innerWidth }; });
    await page.locator(".story .tag").first().click();
    const picked = await page.evaluate(() => { const b = document.activeElement, box = document.querySelector("#jobs").getBoundingClientRect(), at = b.getBoundingClientRect(); return { pressed: b.getAttribute("aria-pressed"), name: b.getAttribute("aria-label"), seen: at.left >= box.left && at.right <= box.right + 1 }; });
    is(row.rows === 1 && row.moves && row.page && picked.pressed === "true" && /, \d+ stor/.test(picked.name) && picked.seen && !errors.length, { row, picked, errors });
    await context.close();
  }],
  ["survival-kit", "the first aid steps fit a small phone, and 107 can be called from them", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/survival-kit/index.html", PHONE);
    await page.locator("[data-sos]:visible").first().click();
    const seen = await page.evaluate(() => { const p = document.querySelector("#sosP"), b = p.getBoundingClientRect(); return { text: p.innerText.slice(0, 200), left: b.left, right: b.right, call: Boolean(document.querySelector('#sos a[href="tel:107"]')) }; });
    is(/107/.test(seen.text) && seen.left >= 0 && seen.right <= 320 && seen.call && !errors.length, { seen, errors });
    await context.close();
  }],
  // axe skips a text that is below the fold of a panel that scrolls, so this reads the two colours by itself.
  ["survival-kit", "the steps of each type of emergency can be read, in light and in dark", async (browser, origin, is) => {
    const weak = [];
    for (const at of ["projects/survival-kit/index.html", "projects/survival-kit/en/index.html"]) for (const colorScheme of ["light", "dark"]) {
      const { context, page } = await open(browser, origin, at, { ...PHONE, colorScheme, reducedMotion: "reduce" });
      await page.locator("[data-sos]:visible").first().click();
      const types = await page.locator("#sosTabs button").count();
      if (types !== 7) weak.push({ types });
      for (let i = 0; i < types; i += 1) {
        await page.locator("#sosTabs button").nth(i).click();
        const low = await page.evaluate(contrast, "#sosL li, #sosL li *");
        if (!(low >= 4.5)) weak.push({ at, colorScheme, type: i, low });
      }
      await context.close();
    }
    is(!weak.length, weak);
  }],
  ["survival-kit", "a printed chapter has all of its text, and the first screen prints the phone numbers", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/survival-kit/index.html");
    await page.emulateMedia({ media: "print" });
    const first = await page.evaluate(() => document.body.innerText);
    await page.emulateMedia({ media: "screen" });
    await page.goto(`${origin}/projects/survival-kit/index.html#biblioteca`);
    await page.evaluate(() => document.querySelector('#libG [data-c="26"]').click());
    await page.waitForTimeout(300);
    await page.emulateMedia({ media: "print" });
    const all = await page.evaluate(() => { const r = document.querySelector("#libR"); let cut = 0; for (let e = r; e; e = e.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 4) cut += 1; return { words: r.innerText.length, cut, tall: document.documentElement.scrollHeight }; });
    is(/107/.test(first) && all.words > 5000 && !all.cut && all.tall > 3000, { first: first.slice(0, 120), all });
    await context.close();
  }],
  ["survival-kit", "a second tab does not delete the family plan", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/survival-kit/index.html#plan");
    const two = await context.newPage();
    await two.goto(`${origin}/projects/survival-kit/index.html#plan`);
    await two.fill("#pf_contacto", "Ana");
    await page.waitForTimeout(300);
    await page.fill("#pf_lejos", "plaza");
    const kept = await page.evaluate(() => JSON.parse(localStorage.prepCba_plan));
    is(kept.contacto === "Ana" && kept.lejos === "plaza", kept);
    await context.close();
  }],
  ["survival-kit", "closing a chapter in the portfolio stays in the project", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "index.html#survival-kit", { locale: "es-AR" });
    const f = page.frameLocator('#frames iframe[src^="projects/survival-kit/"]');
    await f.locator("#homeB").waitFor({ state: "attached" });
    await page.frames().find((x) => x !== page.mainFrame() && x.url().includes("projects/survival-kit/")).evaluate(() => { location.hash = "cap-02"; });
    await f.locator("#libMx").waitFor();
    for (const h of ["coreuta", "survival-kit"]) { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(800); }
    await f.locator("#libMx").click();
    await page.waitForTimeout(500);
    is(new URL(page.url()).hash === "#survival-kit--biblioteca" && await f.locator("#libM").isHidden(), page.url());
    await context.close();
  }],
  ["survival-kit", "in the winter of 2029 the plan marks one month and shows its detail", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/survival-kit/index.html#semanas", {}, () => { const D = Date; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [2029, 6, 10])); } }; });
    is(await page.locator("#wk label.now small:visible").count() === 1, await page.locator("#wk label.now").count());
    await context.close();
  }],
  ["noche-de-los-museos", "in the portfolio, the button to go back stays in the project, and Back keeps the new language", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "index.html#noche-de-los-museos", { locale: "es-AR" });
    const f = page.frameLocator('#frames iframe[src^="projects/noche-de-los-museos/"]'), lang = () => f.locator("html").getAttribute("lang");
    await f.locator(".cards [data-route]").first().click();
    await page.click("#bar .back");
    await page.evaluate(() => { location.hash = "noche-de-los-museos"; });
    await f.locator('[data-act="routes"]').click();
    await page.waitForTimeout(400);
    const stays = page.url().endsWith("#noche-de-los-museos--recorridos") && await f.locator(".cards").count() > 0;
    await f.locator(".cards [data-route]").first().click();
    await page.click("#bar .tongue");
    await page.waitForTimeout(1500);
    const before = await lang();
    await page.evaluate(() => history.back());
    await page.waitForTimeout(2000);
    const after = await lang(), list = await f.locator(".cards").count();
    is(stays && /^en/.test(before) && /^en/.test(after) && list > 0 && !errors.length, { stays, before, after, list, errors });
    await context.close();
  }],
  ["cena-resuelta", "a night from the offer to the end: two changes, a step after a reload, two tabs, and what is said is kept", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/cena-resuelta/index.html", PHONE);
    const title = () => page.locator("#h").innerText(), press = (act) => page.click(`[data-act="${act}"]`);
    const first = await title();
    await press("swap"); await press("swap");
    const changes = await page.locator('[data-act="swap"]').count();
    await press("back"); await press("back");
    const again = await title();
    await press("start"); await press("next");
    const focus = await page.evaluate(() => document.activeElement.id);
    await page.reload();
    const step = await title(), other = await context.newPage();
    await other.goto(page.url());
    while (await other.locator('[data-act="next"]').count()) await other.click('[data-act="next"]');
    await other.click('[data-act="ok"]');
    await page.waitForFunction(() => document.querySelector('[data-act="ok"][aria-pressed="true"]'));
    const ends = await title(), kept = await page.evaluate(() => S.ok.length);
    is(changes === 0 && first === again && focus === "h" && /^Paso 1 de/.test(step) && ends === "La cena de hoy ya está" && kept === 1 && !errors.length, { changes, first, again, focus, step, ends, kept, errors });
    await context.close();
  }],
  ["cena-resuelta", "each view of a night passes axe, in light and in dark, at 320 pixels", async (browser, origin, is) => {
    const bad = [];
    for (const colorScheme of ["light", "dark"]) {
      const { context, page, errors } = await open(browser, origin, "projects/cena-resuelta/index.html", { viewport: { width: 320, height: 640 }, colorScheme, reducedMotion: "reduce" });
      await page.click("#set summary");
      for (const act of ["start", "next", "back to the end", "never", "out"]) {
        if (act === "back to the end") while (await page.locator('[data-act="next"]').count()) await page.click('[data-act="next"]');
        else if (act === "out") await page.evaluate(() => { T.end = "out"; draw(); });
        else await page.click(`[data-act="${act}"]`);
        bad.push(...(await axe(page)), ...[await page.evaluate(sideways)].filter(Boolean).map((x) => JSON.stringify(x)));
      }
      bad.push(...errors);
      await context.close();
    }
    is(!bad.length, bad);
  }],
  ["cordoba-cultural", "without the map a route opens, goes into the own route, and is there after a reload", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/cordoba-cultural/index.html", PHONE);
    await context.route("**/leaflet*.js", (r) => r.abort());
    // The routes change each week, so it takes the first one that goes out, on the day when the sources were read.
    const { ts, title, stops, id } = await page.evaluate("window.__ts = Date.parse(A.map((a) => a.source.read).sort().pop()) + 15 * 36e5; (() => { const r = R.find((x) => outings(x).length); return { ts: window.__ts, id: r.id, title: r.title.es, stops: r.stops.map((x) => x.place) }; })()");
    await page.addInitScript((t) => { window.__ts = t; }, ts);
    await page.goto(`${origin}/projects/cordoba-cultural/index.html#route-${id}`);
    await page.reload();
    const said = await page.locator("#view").innerText();
    await page.getByRole("button", { name: "Usarlo como base" }).click();
    await page.reload();
    await page.click("#tab-mio");
    const mine = await page.locator("#view").innerText(), saved = await page.evaluate(() => localStorage.getItem(Object.keys(localStorage).find((k) => k.endsWith("cordoba-cultural.plan"))));
    is(said.includes(title) && JSON.parse(saved).join() === stops.join() && mine.includes("Vaciar") && !errors.length, { said: said.slice(0, 200), saved, mine: mine.slice(0, 200), errors });
    await context.close();
  }],
  ["cordoba-cultural", "a layer goes off and on from the map and from the list, and the English page says its hours in English", async (browser, origin, is) => {
    // An ordinary day, Wednesday at 23:00 in Córdoba: on a holiday the list of places says to check the hours, not "closed".
    const { context, page, errors } = await open(browser, origin, "projects/cordoba-cultural/en/index.html#lugares", PHONE, (t) => { window.__ts = t; }, Date.UTC(2026, 11, 31, 2, 0));
    const points = () => page.locator("#map .pin").count(), pressed = () => page.locator('[data-layer="comida"]').evaluateAll((l) => l.map((b) => b.getAttribute("aria-pressed")).join());
    const all = await points();
    await page.click('#legend [data-layer="comida"]');
    const kept = await page.evaluate(() => document.activeElement.dataset.layer), off = await points(), offPressed = await pressed(), said = await page.locator("#count").innerText();
    await page.click('#view [data-layer="comida"]');
    const back = await points(), onPressed = await pressed(), list = await page.locator("#found").innerText();
    is(all > 100 && off < all - 30 && back === all && kept === "comida" && offPressed === "false,false" && onPressed === "true,true" && said.includes("Not shown: Food") && list.includes("closed") && !/cerrado|\d (AM|PM) a \d/.test(list) && !errors.length, { all, off, back, kept, offPressed, onPressed, said, errors });
    await context.close();
  }],
  ["movie-picks", "a pick is posted, marked, deleted and brought back, and a second tab keeps it", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/movie-picks/index.html", PHONE);
    const two = await context.newPage();
    await two.goto(`${origin}/projects/movie-picks/index.html`);
    await page.click("#add");
    await page.fill("#f-title", "<b>Metropolis</b>");
    await page.fill("#f-year", "27");
    await page.click("#save");
    const refused = await page.locator("#formWarn").isVisible();
    await page.fill("#f-year", "1927");
    await page.locator("#rate input").nth(3).click();
    await page.click("#save");
    const mine = page.locator("#grid .card").filter({ hasText: "<b>Metropolis</b>" });
    await mine.locator('[data-mark="want"]').click();
    const focus = await page.evaluate(() => document.activeElement.dataset.mark);
    await two.locator('#grid [data-mark="seen"]').last().click();   // the second tab saves its own change on top
    await page.reload();
    const after = { cards: await page.locator("#grid .card").count(), stars: await mine.locator(".stars").getAttribute("aria-label"), marked: await page.locator('#grid [aria-pressed="true"]').count() };
    await mine.locator("[data-open]").click();
    await page.click("[data-del]");
    const gone = await mine.count();
    await page.click("#toastUndo");
    const back = await mine.locator('[data-mark="want"]').getAttribute("aria-pressed");
    await page.locator("#grid [data-open]").last().click();
    const example = await page.locator("#det [data-del], #det [data-edit]").count();
    await page.keyboard.press("Escape");
    const home = await page.evaluate(() => Boolean(document.activeElement.dataset.open));
    is(refused && focus === "want" && after.cards === 9 && after.stars === "4 of 5 stars" && after.marked === 2 && gone === 0 && back === "true" && example === 0 && home && !errors.length, { refused, focus, after, gone, back, example, home, errors });
    await context.close();
  }],
  ["noche-de-los-museos", "the walks work when the map does not load, and Back closes a walk", async (browser, origin, is) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 } }), page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/leaflet|^https:/, (route) => route.abort());
    await page.goto(`${origin}/projects/noche-de-los-museos/index.html`);
    const walks = await page.locator("[data-route]").count(), said = await page.locator(".nomap").count();
    const id = await page.locator(".cards [data-route]").nth(2).getAttribute("data-route");
    await page.locator(".cards [data-route]").nth(2).click();
    const inside = await page.evaluate(() => location.hash);
    await page.goBack();
    await page.waitForTimeout(300);
    const back = await page.locator(`.cards [data-route="${id}"]`).count();
    is(walks >= 24 && said === 1 && inside === "#r-" + id && back === 1 && !errors.length, { walks, said, inside, back, errors });
    await context.close();
  }],
  ["job-funnel", "a person with no CV reads what a role asks for, and never that it fits or has no gaps", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/job-funnel/index.html");
    await page.click('[data-pf="look"]');
    const card = await page.locator(".card").first().innerText();
    await page.locator(".card .ttl").first().click();
    const text = await page.innerText("#dlgb");
    const marks = await page.locator(".tag.sug").count();
    is(!marks && /Keywords in this posting/.test(text) && !/fits you|Gaps to check|suggested by/.test(text) && !/Fits:|Gap:/.test(card) && !errors.length, { text: text.slice(0, 400), card, errors });
    await context.close();
  }],
  ["job-funnel", "a search that finds nothing says so, and does not count every role as hidden", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/job-funnel/index.html");
    await page.click('[data-pf="look"]');
    await page.fill("#q", "zzzz");
    await page.waitForTimeout(500);
    const said = await page.locator(".col .empty").first().innerText();
    is(/No role/.test(said) && /zzzz/.test(said) && !/All \d/.test(said), said);
    await context.close();
  }],
  ["job-funnel", "on a slow network the board says that it loads, and what a person did before the details arrive is put right", async (browser, origin, is) => {
    const context = await browser.newContext(PHONE), page = await context.newPage(), release = {};
    const held = (name) => new Promise((ok) => { release[name] = ok; }), core = held("core"), detail = held("detail");
    await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await page.route(/jobs-core\.json$/, async (route) => { await core; await route.continue(); });
    await page.route(/jobs-detail\.json$/, async (route) => { await detail; const r = await route.fetch(), d = await r.json(); d.r.forEach((x) => { x[0] = "Unusualmode"; x[2] = "Over 200 applicants"; }); await route.fulfill({ response: r, json: d }); });
    await page.goto(`${origin}/projects/job-funnel/index.html`, { waitUntil: "commit" });
    await page.click('[data-pf="look"]');
    const box = await page.locator(".loading p").boundingBox(), seen = Boolean(box && box.width > 60 && box.height > 10 && box.y < 640 && box.x >= 0);
    release.core();
    await page.waitForSelector(".card");
    await page.fill("#q", "unusualmode");
    await page.waitForTimeout(900);
    const none = await page.locator(".card").count();
    release.detail();
    await page.waitForSelector(".card");
    await page.waitForTimeout(900);
    const told = await page.textContent("#live");
    // The advice of an open role, on a page of its own because the details are here now.
    const two = await context.newPage(), late = held("late");
    await two.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await two.route(/jobs-detail\.json$/, async (route) => { await late; const r = await route.fetch(), d = await r.json(); d.r.forEach((x) => { x[2] = "Over 200 applicants"; }); await route.fulfill({ response: r, json: d }); });
    await two.goto(`${origin}/projects/job-funnel/index.html`);
    await two.click('[data-pf="look"]');
    await two.locator(".card .ttl").first().click();
    const before = await two.innerText("#dlg .coach");
    release.late();
    await two.waitForFunction(() => /Over 200/.test(document.querySelector("#dmeta").textContent), null, { timeout: 5000 }).catch(() => {});
    const after = await two.innerText("#dlg .coach");
    is(seen && none === 0 && /^[1-9]/.test(told) && !/Referral first/.test(before) && /Referral first/.test(after), { seen, box, none, told, before: before.slice(0, 80), after: after.slice(0, 80) });
    await context.close();
  }],
  ["ai-coach-kit", "a new person gets the two quick steps in both languages, and keeps them after a change of language", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/ai-coach-kit/index.html"), steps = () => page.locator(".welcome .wl-steps > li:not(.done)").count();
    const en = await steps();
    await page.goto(`${origin}/projects/ai-coach-kit/es/index.html`);
    await page.waitForTimeout(500);
    const es = await steps();
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForTimeout(500);
    const fresh = await steps();
    is(en === 2 && es === 2 && fresh === 2 && !errors.length, { en, es, fresh, errors });
    await context.close();
  }],
  ["ai-coach-kit", "a narrow menu keeps its names for a reader, and the settings can be read in the dark", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/ai-coach-kit/index.html", { colorScheme: "dark", reducedMotion: "reduce" });
    await page.click("#nav-col");
    await page.evaluate(AXE);
    const names = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["button-name", "aria-required-children"], resultTypes: ["violations"] })).violations.flatMap((v) => v.nodes.map((n) => n.target.join(" "))));
    const label = await page.locator('#sidenav [data-tab="first90"]').ariaSnapshot();
    await page.click("#set-tg");
    const weak = await page.evaluate(async () => (await window.axe.run(".set-pop", { runOnly: ["color-contrast"], resultTypes: ["violations"] })).violations.flatMap((v) => v.nodes.map((n) => n.target.join(" ") + " " + n.any[0]?.data?.contrastRatio)));
    is(!names.length && /First 90 days/.test(label) && !weak.length, { names, label, weak });
    await context.close();
  }],
  ["roleplay-academy", "the message about a Claude account never lands between the names of the views", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "index.html#roleplay-academy", { reducedMotion: "reduce" });
    const f = await (await page.waitForSelector('#frames iframe[src^="projects/roleplay-academy/"]')).contentFrame();
    await f.click("#t-practice");
    await f.waitForFunction(() => document.querySelector("#noAI").textContent, null, { timeout: 8000 }).catch(() => {});
    const where = await f.evaluate(() => ({ row: [...document.querySelector(".views").children].map((e) => e.id).join(), said: document.querySelector("#noAI").textContent }));
    is(where.row === "t-play,t-practice,t-progress,t-real,t-settings" && /Claude account/.test(where.said), where);
    await context.close();
  }],
  ["job-funnel", "the board fits each width between a phone and a computer", async (browser, origin, is) => {
    const wide = [];
    for (const at of ["projects/job-funnel/index.html", "projects/job-funnel/es/index.html"]) for (const width of [360, 480, 640, 720, 820, 1000]) {
      const { context, page } = await open(browser, origin, at, { viewport: { width, height: 800 } });
      const over = await page.evaluate(sideways);
      if (over) wide.push({ at, width, over });
      await context.close();
    }
    is(!wide.length, wide);
  }],
  ["job-funnel", "a role that left the list stays on the board, with its notes", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/job-funnel/index.html", { viewport: { width: 360, height: 800 } }, () => {
      for (const [k, v] of Object.entries({ profile: { kind: "own", city: "Rosario", accept: "remote", areas: ["Delivery"] }, stage: { gone1: "interview" }, notes: { gone1: "Call Ana" }, role: { gone1: { t: "Coach", c: "Uno" } } })) localStorage.setItem("jf-" + k, JSON.stringify(v));
    });
    await page.locator('.col.interview .card[data-id="gone1"] .ttl').click();
    const note = await page.locator("#nt").inputValue(), over = await page.evaluate(sideways);
    is(note === "Call Ana" && !over && !errors.length, { note, over, errors });
    await context.close();
  }],
  ["ai-coach-kit", "a typed start date waits until the person leaves the box", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/ai-coach-kit/index.html", { locale: "en-US" });
    await page.evaluate(() => document.querySelector('[data-tab="path"]').click());
    const box = page.locator("#start-date"), was = await box.inputValue();
    await box.focus();
    await page.keyboard.type("02022027", { delay: 60 });
    const same = await page.evaluate(() => document.activeElement.id === "start-date");
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("rs2.main") || "{}").startDate);
    // The Tab key first goes to the calendar button inside the box, so it can take two.
    for (let i = 0; i < 3 && await page.evaluate(() => document.activeElement.id === "start-date"); i++) { await page.keyboard.press("Tab"); await page.waitForTimeout(200); }
    const now = await box.inputValue();
    is(same && (!kept || kept === was) && now === "2027-02-08" && !errors.length, { same, kept, was, now, errors });
    await context.close();
  }],
  ["ai-coach-kit", "a start date that a person types stays the one that they typed", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/ai-coach-kit/index.html", { locale: "en-US" });
    await page.evaluate(() => document.querySelector('[data-tab="first90"]').click());
    const box = page.locator("#f90-start");
    await box.focus();
    await page.keyboard.type("12282026", { delay: 60 });
    await page.keyboard.press("Tab");
    await page.waitForTimeout(200);
    is(await page.locator("#f90-start").inputValue() === "2026-12-28", await page.locator("#f90-start").inputValue());
    await context.close();
  }],
  ["ai-native-sdlc", "a reload never shows the secret number, and a double click does not jump over the reveal", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/ai-native-sdlc/index.html");
    for (const [i, n] of ["Ana", "Beto", "Caro"].entries()) await page.locator('[data-act="name"]').nth(i).fill(n);
    await page.locator('[data-act="start"]').click();
    if (await page.locator('[data-act="toPrivate"]').count()) await page.locator('[data-act="toPrivate"]').click();
    const number = page.locator('button[data-val="7"]');
    await number.click();
    const before = await number.getAttribute("aria-pressed");
    await page.reload();
    const after = await page.locator('button[data-val][aria-pressed="true"]').count();
    if (!(await page.locator('button[data-val="7"]').count())) await page.locator('[data-act="resume"]').click();
    await page.locator('button[data-val="7"]').click();
    await page.locator('[data-act="toGuessing"]').click();
    for (const [i, v] of ["6", "8"].entries()) await page.locator('[data-act="setGuess"]').nth(i).fill(v);
    await page.locator('[data-act="reveal"]').dblclick();
    await page.waitForTimeout(200);
    const seen = await page.evaluate(() => state.screen);
    is(before === "true" && after === 0 && seen === "reveal" && !errors.length, { before, after, seen, errors });
    await context.close();
  }],
  ["mas-cerca", "a reload keeps the time that is left, and the phone stays awake only while the clock runs", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/mas-cerca/preguntas.html", {}, locks);
    for (let i = 0; i < 60 && !(await page.locator("#tt").count()); i++) { await page.locator("#next").click(); await page.waitForTimeout(420); }
    await page.locator("#next").click();
    await page.waitForTimeout(2300);
    const run = await page.evaluate(() => window.asked);
    await page.reload();
    await page.waitForSelector("#tt");
    const left = await page.innerText("#tt");
    is(run === 1 && /^3:5\d/.test(left.trim()), { run, left });
    await context.close();
  }],
  ["mas-cerca", "a double tap does one thing, and the number of the crisis line shows at once on a small phone", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/mas-cerca/index.html", { viewport: { width: 360, height: 590 } });
    const twice = async (selector) => { const b = await page.locator(selector).boundingBox(); await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2, { delay: 20 }); await page.waitForTimeout(500); };
    await twice('[data-open="hace"]');
    const pages = context.pages().length;
    await page.click("#home");
    await page.waitForTimeout(500);
    await twice('[data-open="cuatro"]');
    await twice("#next");
    const at = await page.innerText(".eyebrow");
    await page.click("#home");
    await page.waitForTimeout(500);
    await page.click('[data-open="ocho"]');
    await page.waitForTimeout(500);
    const number = await page.locator('.care a[href^="tel:"]').boundingBox(), foot = await page.locator("#foot").boundingBox();
    is(pages === 1 && /^2 /i.test(at) && number.y + number.height <= foot.y, { pages, at, number, foot });
    await context.close();
  }],
  ["mas-cerca", "each tool behind the second button opens with one tap, fits a small phone and leads back", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/mas-cerca/index.html", { viewport: { width: 320, height: 518 } });
    const bad = [], more = async () => { await page.waitForTimeout(450); await page.click('[data-open="mas"]'); await page.waitForTimeout(450); };
    await more();
    const ids = await page.$$eval(".tools [data-open]", (all) => all.map((b) => b.dataset.open));
    for (const id of ids) {
      await page.click(`[data-open="${id}"]`);
      await page.waitForTimeout(450);
      const wide = await page.evaluate(() => document.querySelector("#main").scrollWidth - document.querySelector("#main").clientWidth), at = new URL(page.url()).hash;
      if (at !== "#" + id || wide > 0) bad.push([id, at, wide]);
      await page.click("#home");
      await more();
    }
    is(ids.length === 7 && !bad.length, { ids, bad });
    await context.close();
  }],
  ["lo-justo", "a bill that is open in two tabs keeps what each one adds", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/lo-justo/index.html");
    const other = await context.newPage();
    await other.goto(`${origin}/projects/lo-justo/index.html`);
    for (const [tab, name] of [[page, "Zoe"], [other, "Yago"]]) { await tab.fill("#newName", name); await tab.click("#addPerson button[type=submit]"); await tab.waitForTimeout(200); }
    const both = await Promise.all([page, other].map((t) => t.evaluate(() => [...document.querySelectorAll("#people input")].map((i) => i.value).join() + document.querySelector("#people").innerText)));
    is(both.every((t) => /Zoe/.test(t) && /Yago/.test(t)), both.map((t) => t.slice(0, 160)));
    await context.close();
  }],
  ["coreuta", "a warm-up keeps the phone awake, and lets it go at the end", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "projects/coreuta/index.html#calentamiento", { viewport: { width: 390, height: 780 } }, locks);
    await page.locator("#warmList button").first().click();
    await page.waitForTimeout(400);
    const run = await page.evaluate(() => [window.asked, window.freed]);
    await page.click("#wStop");
    await page.waitForTimeout(200);
    const end = await page.evaluate(() => [window.asked, window.freed]);
    is(run[0] === 1 && run[1] === 0 && end[1] === 1 && !errors.length, { run, end, errors });
    await context.close();
  }],
  ["roleplay-academy", "a browser that keeps nothing says so on the first screen", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/roleplay-academy/index.html", {}, () => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
    const text = await page.evaluate(() => document.body.innerText);
    is(/saves? nothing|does not save|cannot save|not save|keeps? nothing|not keep/i.test(text), text.slice(0, 400));
    await context.close();
  }],
  ["augenloop-toolkit", "a tool with damaged data offers a way out, and it removes only its own data", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/augenloop-toolkit/tools/kata-board.html", {}, () => { if (!sessionStorage.once) { sessionStorage.once = "1"; localStorage.setItem("not-of-this-tool", "stays"); const real = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return this === localStorage && k !== "not-of-this-tool" ? '{"boards":5,"rounds":{"a":1}}' : real.call(this, k); }; } });
    const note = page.locator("#al-damaged");
    const told = await note.count();
    if (told) { await note.locator("button").last().click(); await page.waitForTimeout(500); }
    const kept = await page.evaluate(() => localStorage.getItem("not-of-this-tool")), size = await page.evaluate(words);
    is(kept === "stays" && size > 300, { told, kept, size });
    await context.close();
  }],
  ["augenloop-toolkit", "on a phone the names of the five stages can be read, and the storyboard stays inside the screen", async (browser, origin, is) => {
    const bad = [];
    for (const width of [320, 390]) for (const lang of ["", "es/"]) {
      const { context, page, errors } = await open(browser, origin, `projects/augenloop-toolkit/${lang}tools/kata-copilot.html`, { viewport: { width, height: 780 } });
      const names = await page.$$eval(".stages a", (all) => all.map((a) => { const r = document.createRange(); r.selectNodeContents(a); const t = r.getBoundingClientRect(), b = a.getBoundingClientRect(); return { size: parseFloat(getComputedStyle(a).fontSize), height: b.height, inside: t.width > 0 && t.left >= b.left - 0.5 && t.right <= b.right + 0.5 && b.left >= 0 && b.right <= innerWidth }; }));
      await page.click("#loadSample");
      const sure = page.locator(".ask-main");
      if (await sure.count()) await sure.click();
      await page.click('[data-tab="board"]');
      const cut = await page.$$eval("#board .card, #board .ob *, #board p", (all) => all.filter((e) => e.checkVisibility() && e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => e.outerHTML.slice(0, 90)));
      if (names.length !== 5 || names.some((n) => n.size < 12 || n.height < 44 || !n.inside) || cut.length || errors.length) bad.push({ width, lang, names, cut: cut.slice(0, 3), errors });
      await context.close();
    }
    is(!bad.length, bad);
  }],
  ["augenloop-toolkit", "no word breaks inside a table of the budget case", async (browser, origin, is) => {
    const bad = [];
    for (const width of [320, 390, 1440]) for (const lang of ["", "es/"]) {
      const { context, page } = await open(browser, origin, `projects/augenloop-toolkit/${lang}tools/budget-case.html`, { viewport: { width, height: 900 } });
      const seen = await page.evaluate(() => {
        const cells = [...document.querySelectorAll(".slide td, .slide th")].filter((e) => e.checkVisibility()), broken = [];
        for (const cell of cells) {
          const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          for (let node = walk.nextNode(); node; node = walk.nextNode()) for (const m of node.data.matchAll(/[\p{L}\p{N}$%.,]+/gu)) {
            const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
            if (new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size > 1) broken.push(m[0]);
          }
        }
        return { cells: cells.length, broken };
      });
      const wide = await page.evaluate(sideways);
      if (seen.cells < 20 || seen.broken.length || wide) bad.push({ width, lang, ...seen, wide });
      await context.close();
    }
    is(!bad.length, bad);
  }],
  ["portfolio", "a phone loads the four pictures of its first slide in their small size, the one of the next slide after them, and no other one, none under an open project, and a link of a project opens a new tab", async (browser, origin, is) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, locale: "es-AR" }), page = await context.newPage(), pictures = [];
    page.on("request", (r) => { if (/\/pictures\//.test(r.url())) pictures.push(r.url().split("/").pop()); });
    await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await page.goto(`${origin}/index.html`);
    await page.waitForTimeout(500);
    const early = [...pictures], late = await page.evaluate(() => { const [nav] = performance.getEntriesByType("navigation"); return performance.getEntriesByType("resource").filter((r) => /\/pictures\//.test(r.name) && r.startTime >= nav.loadEventStart).map((r) => r.name.split("/").pop()); });
    pictures.length = 0;
    await page.goto("about:blank");
    await page.goto(`${origin}/index.html#survival-kit`);
    const frame = await (await page.waitForSelector('#frames iframe[src^="projects/survival-kit/"]')).contentFrame();
    await frame.waitForSelector("#libG button", { state: "attached" });
    const under = [...pictures];
    const [tab] = await Promise.all([context.waitForEvent("page", { timeout: 5000 }).catch(() => null), frame.evaluate(() => { const a = document.createElement("a"); a.href = "https://example.org/"; document.body.append(a); a.click(); })]);
    is(early.sort().join() === "ai-coach-kit.es.720.webp,ai-signals.es.720.webp,augenloop-toolkit.es.720.webp,noche-de-los-museos.es.720.webp,survival-kit.es.720.webp" && late.join() === "augenloop-toolkit.es.720.webp" && !under.length && Boolean(tab) && page.url().endsWith("#survival-kit"), { early, late, under, tab: Boolean(tab), url: page.url() });
    await context.close();
  }],
  // Found by the review of 29 December 2026: the page read an address of a screen, and nothing wrote it.
  ["portfolio", "each screen of a project has its address, and a reload opens it", async (browser, origin, is) => {
    const seen = [], museum = async (f) => { await f.locator(".cards [data-route]").first().click(); await f.locator("#view [data-venue]").first().click(); };
    for (const [id, go, part, there] of [
      ["noche-de-los-museos", (f) => f.locator(".cards [data-route]").first().click(), /^r-[\w-]+$/, '#view [data-act="routes"]'],
      ["noche-de-los-museos", museum, /^m-\d+$/, '#view [data-act="closevenue"]'],
      ["noche-de-los-museos", (f) => f.locator("#tab-agenda").click(), /^agenda$/, '#tab-agenda[aria-selected="true"]'],
      ["cordoba-cultural", async (f) => { await f.locator("#tab-lugares").click(); await f.locator('#view [data-open^="place:"]').first().click(); }, /^place-[\w-]+$/, "#view dl.facts"],
      ["mas-cerca", (f) => f.locator('.tools [data-open="cuatro"]').click(), /^cuatro$/, "#home"],
      ["survival-kit", async (f) => { await f.locator("body").evaluate(() => { location.hash = "biblioteca"; }); await f.locator('#libG button[data-c="02"]').click(); }, /^cap-02$/, "#libM:not([hidden])"],
      ["augenloop-toolkit", (f) => f.locator('#map a[href="tools/kata-board.html"]').click(), /^kata-board$/, 'nav.home-bar a[href="../index.html"]'],
      ["coreuta", (f) => f.locator('#nav a[href="#oido"]').click(), /^oido$/, "#v-oido.on"],
    ]) {
      const { context, page, errors } = await open(browser, origin, "index.html#" + id, { locale: "es-AR" }), f = page.frameLocator(`#frames iframe[src^="projects/${id}/"]`);
      const hash = () => new URL(page.url()).hash, at = () => (hash().split("--")[0] === "#" + id ? hash().split("--")[1] || "" : "another project"), arrives = () => page.waitForFunction((x) => new RegExp(x).test(location.hash.split("--")[1] || ""), part.source, { timeout: 5000 }).then(() => true, () => false);
      await f.locator("body").waitFor();
      const first = hash();
      await go(f);
      const wrote = await arrives(), was = at();
      await page.reload();
      const opens = await f.locator(there).first().waitFor({ timeout: 8000 }).then(() => true, () => false);
      await page.waitForTimeout(400);
      seen.push({ id, first, wrote, was, opens, now: at(), errors, ok: first === "#" + id && wrote && opens && at() === was && !errors.length });
      await context.close();
    }
    is(seen.every((x) => x.ok), seen.filter((x) => !x.ok));
  }],
  ["portfolio", "an address opens the part of a project that is open on another page of its own, and what a person types is never in it", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "index.html#augenloop-toolkit--kata-board", { locale: "en-US" }), tool = (name) => page.waitForFunction((x) => document.querySelector('#frames iframe[src^="projects/augenloop-toolkit/"]').contentWindow.location.pathname.endsWith(x), `/tools/${name}.html`).then(() => true, () => false);
    const one = await tool("kata-board");
    await page.evaluate(() => { location.hash = "augenloop-toolkit--roi-readout"; });
    const two = await tool("roi-readout");
    await page.click("#bar .tongue");
    const turned = await page.waitForFunction(() => /\/es\/tools\/roi-readout\.html$/.test(document.querySelector('#frames iframe[src^="projects/augenloop-toolkit/"]').contentWindow.location.pathname)).then(() => true, () => false);
    // The open project says its screen in the moment between the choice of another project and its start. The choice wins.
    await page.evaluate(() => { location.hash = "lo-justo"; window.PORTFOLIO.at(document.querySelector('#frames iframe[src^="projects/augenloop-toolkit/"]').contentWindow, "roi-readout"); });
    const bill = page.frameLocator('#frames iframe[src^="projects/lo-justo/"]');
    await bill.locator("#outing").fill("Cena de Ana");
    await bill.locator("#outing").blur();
    is(one && two && turned && new URL(page.url()).hash === "#lo-justo" && !errors.length, { one, two, turned, url: page.url(), errors });
    await context.close();
  }],
  ["portfolio", "Back to a project that waits behind another one finds it as it was, on its screen", async (browser, origin, is) => {
    const { context, page, errors } = await open(browser, origin, "index.html#coreuta", { viewport: { width: 1900, height: 900 }, locale: "es-AR" });   // wide enough for the names in the bar
    const frame = () => page.frames().find((x) => x.url().includes("projects/coreuta/")), hash = () => new URL(page.url()).hash;
    await frame().evaluate(() => { window.stillHere = true; });
    await page.frameLocator('#frames iframe[src^="projects/coreuta/"]').locator('#nav a[href="#oido"]').click();
    await page.waitForFunction(() => location.hash === "#coreuta--oido");
    const steps = await page.evaluate(() => history.length);
    await page.click("#bar #where");
    await page.click('.names [aria-current="true"]');
    const same = steps === await page.evaluate(() => history.length);
    await page.evaluate(() => { location.hash = "lo-justo"; });
    await page.waitForTimeout(800);
    await page.goBack();
    await page.waitForTimeout(800);
    const back = [hash(), await frame().evaluate(() => window.stillHere === true && location.hash)];
    await page.evaluate(() => { location.hash = "lo-justo"; });
    await page.waitForTimeout(300);
    await page.evaluate(() => { location.hash = "coreuta"; });
    await page.waitForTimeout(500);
    const again = [hash(), await frame().evaluate(() => window.stillHere === true && location.hash)];
    is(same && back.join() === "#coreuta--oido,#oido" && again.join() === "#coreuta--oido,#oido" && !errors.length, { same, back, again, errors });
    await context.close();
  }],
  ["portfolio", "a reload keeps the slide of the front page, and the slides add no step to the button to go back", async (browser, origin, is) => {
    const bad = [];
    for (const width of [390, 1280]) {
      const { context, page, errors } = await open(browser, origin, "index.html", { viewport: { width, height: 800 }, locale: "en-US" }), hash = () => new URL(page.url()).hash, stands = (id) => page.waitForFunction((x) => !document.getElementById(x).inert && document.querySelectorAll(".slide:not([inert])").length === 1, id).then(() => true, () => false);
      const start = [hash(), await page.evaluate(() => history.length)];
      // The page marks the new slide only when the row stands still, which takes longer on a busy machine. So each press waits for that, not for a fixed time.
      const shows = () => page.evaluate(() => document.querySelector(".slide:not([inert])").id);
      for (const _press of [1, 2]) { const was = await shows(); await page.click("#next"); await page.waitForFunction((x) => document.querySelector(".slide:not([inert])").id !== x, was); }
      const id = await page.evaluate(() => document.querySelector(".slide:not([inert])").id), wrote = hash();
      await page.reload();
      const kept = await stands(id), steps = await page.evaluate(() => history.length);
      await page.click(`#${id} .act a`);
      await page.waitForFunction(() => document.documentElement.classList.contains("open"));
      const opened = hash().split("--")[0];
      await page.goBack();
      // Right after the open, the browser can return from "back" before the address has changed. The slide never stopped standing, so wait for the address.
      await page.waitForFunction((x) => location.hash === x, wrote, { timeout: 3000 }).catch(() => {});
      const back = await stands(id), now = hash();
      if (width < 900) await page.click("#where");   // on a phone the list is closed, and the bar opens it
      await page.click('.names [aria-controls="about"]');
      await stands("about");
      await page.waitForFunction(() => location.hash === "#projects--about", null, { timeout: 3000 }).catch(() => {});
      const last = hash();
      await page.reload();
      const about = await stands("about") && await page.evaluate(() => document.querySelector("#stories").hidden);
      if (start[0] || wrote !== "#projects--" + id || !kept || steps !== start[1] || opened !== "#" + id || !back || now !== wrote || last !== "#projects--about" || !about || errors.length) bad.push({ width, start, id, wrote, kept, steps, opened, back, now, last, about, errors });
      await context.close();
    }
    is(!bad.length, bad);
  }],
  // Found by the test with thirty new perspectives, on 24 December 2026.
  ["job-funnel", "a person in Córdoba gets the same roles in both languages, and none that is out of reach", async (browser, origin, is) => {
    const seen = [];
    for (const at of ["projects/job-funnel/index.html", "projects/job-funnel/es/index.html"]) {
      const { context, page, errors } = await open(browser, origin, at, {}, () => localStorage.setItem("jf-profile", JSON.stringify({ v: 1, kind: "own", name: "Ana", city: "Córdoba", accept: "hybrid", ba: false, areas: [] })));
      await page.waitForSelector(".card");
      // The work mode of a role comes with its details, and the board is right after they arrive.
      await page.waitForFunction(() => document.querySelectorAll(".card").length === 6, null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(600);
      const cards = await page.locator(".card .ttl").allTextContents();
      await page.click("#fltB");
      await page.click("#elig");
      await page.waitForTimeout(600);
      const tags = await page.locator(".card .tag.no").allTextContents();
      seen.push({ cards: cards.sort().join(" | "), many: cards.length, tags, errors });
      await context.close();
    }
    const [en, es] = seen;
    // Of the ten made-up roles, two are hybrid in Buenos Aires, one is in Madrid and one is for the United States only.
    is(en.many === 6 && es.cards === en.cards && en.tags.includes("Out of reach: hybrid elsewhere") && es.tags.includes("Fuera de alcance: híbrido en otro lugar") && !en.errors.length && !es.errors.length, seen);
  }],
  // The names of the areas and the skills are in the job files, in English. A translation of them in the code matched nothing.
  ["job-funnel", "each area, skill and score is the same in both languages, and a score does not fall by itself", async (browser, origin, is) => {
    const seen = [], text = "Ana Muestra\nExperience\nScrum Master, Uno, 2022 - Present\nScrum, Kanban, Jira, coaching, facilitation, continuous improvement, stakeholders, change management, generative AI";
    for (const [at, names] of [["", { skills: ["Change mgmt", "Coaching", "Continuous improvement", "Facilitation", "GenAI", "Jira", "Kanban", "Scrum", "Scrum Master", "Stakeholders"], fams: ["Agile Delivery", "Process & BA"] }], ["es/", { skills: ["Scrum", "Mejora continua"], fams: ["Entrega ágil"] }]]) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } }), page = await context.newPage(), errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      // The Spanish names are the ones that an older page saved. The page finds the right ones in the text of the CV.
      await context.addInitScript(([cv, own]) => { localStorage.setItem("jf-profile", JSON.stringify({ v: 1, kind: "own", name: "Ana", city: "Córdoba", accept: "hybrid", ba: false, areas: [] })); if (!localStorage.getItem("jf-cv")) localStorage.setItem("jf-cv", JSON.stringify({ skills: own.skills, custom: [], yrs: 4, fams: own.fams, text: cv, label: "CV", date: "2026-12-24", prefs: { fams: own.fams, floor: 0, mode: "" }, drop: [] })); }, [text, names]);
      await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
      await page.route(/jobs-core\.json$/, async (route) => { const r = await route.fetch(), d = await r.json(); d.r.forEach((x) => { x[16] = 12; }); await route.fulfill({ response: r, json: d }); });
      await page.goto(`${origin}/projects/job-funnel/${at}index.html`);
      await page.waitForSelector(".card .ms, .card [class*=ring], .card");
      // The first count is after the details arrive: on a busy machine that takes more than 900 ms, and eight roles are still there.
      await page.waitForFunction(() => document.querySelectorAll(".card").length === 6, null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(900);
      const scores = () => page.evaluate(() => [...document.querySelectorAll(".card")].map((c) => c.querySelector(".ttl").textContent.trim() + " " + (c.innerText.match(/\d+/) || [])[0]).sort());
      const first = await scores();
      await page.click("#fltB");
      for (let i = 0; i < 4; i += 1) { await page.click("#elig"); await page.waitForTimeout(250); }
      const later = await scores(), areas = [];
      for (const q of ["#umb [data-umb]", "#cats [data-cat]", "#umb [data-cat]"]) for (let i = 0, n = await page.locator(q).count(); i < n; i += 1) {
        await page.locator(q).nth(i).click();
        await page.waitForTimeout(60);
        areas.push(await page.locator(".card").count());
        await page.locator(q).nth(i).click();
      }
      const kept = await page.evaluate(() => { const c = JSON.parse(localStorage.getItem("jf-cv")); return [c.skills.sort(), c.fams, c.prefs.fams]; });
      seen.push({ first, later, areas, kept, errors });
      await context.close();
    }
    const [en, es] = seen.map((x) => ({ ...x, areas: x.areas.join() })), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    is(en.first.length > 3 && same(en.first, en.later) && same(es.first, es.later) && same(en.first, es.first) && en.areas === es.areas && /[1-9]/.test(en.areas) && es.kept[0].includes("Continuous improvement") && es.kept[1].length > 0 && !en.errors.length && !es.errors.length, [en, es]);
  }],
  ["job-funnel", "the list of the interview coach has no number for a role that is not ranked", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/job-funnel/index.html#coach", {}, () => localStorage.setItem("jf-profile", JSON.stringify({ v: 1, kind: "own", name: "Ana", city: "Córdoba", accept: "hybrid", ba: false, areas: [] })));
    const f = page.frameLocator('iframe[src*="coach.html"]');
    await f.locator('#tgtSel option[value^="j:"]').first().waitFor({ state: "attached" });
    const names = await f.locator('#tgtSel option[value^="j:"]').allTextContents();
    is(names.length > 3 && !names.some((n) => /\(\d+\)$/.test(n)), names.slice(0, 4));
    await context.close();
  }],
  ["ai-coach-kit", "the name of the kit never lies under its date", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/ai-coach-kit/index.html"), wrong = [];
    for (const at of ["projects/ai-coach-kit/index.html", "projects/ai-coach-kit/es/index.html"]) {
      await page.goto(`${origin}/${at}`);
      for (let width = 320; width <= 1280; width += 40) {
        await page.setViewportSize({ width, height: 700 });
        const over = await page.evaluate(() => {
          const box = (q) => { const e = document.querySelector(q), r = document.createRange(); if (!e || !e.checkVisibility()) return null; r.selectNodeContents(e); return r.getBoundingClientRect(); };
          const a = box(".brand h1"), b = box(".top .when");
          return Boolean(a && b && a.right > b.left + 1 && a.left < b.right && a.bottom > b.top + 1 && a.top < b.bottom);
        });
        if (over) wrong.push(`${at.includes("/es/") ? "es" : "en"} ${width}`);
      }
    }
    is(!wrong.length, wrong);
    await context.close();
  }],
  ["survival-kit", "in English, the search says which cards are in Spanish, and the amounts have a decimal point", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/survival-kit/en/index.html");
    await page.click("#srchB");
    await page.fill("#srchQ", "insulin");
    await page.waitForSelector("#srchR button");
    const told = await page.locator("#srchR button small").allTextContents();
    await page.fill("#srchQ", "fever");
    await page.waitForTimeout(400);
    const own = await page.locator('#srchR button:not(:has([lang])) small').allTextContents();
    await page.keyboard.press("Escape");
    await page.evaluate(() => { location.hash = "calculadora"; });
    await page.waitForSelector("#cTab td.n", { state: "attached" });
    const amounts = (await page.locator("#cTab tbody td.n:nth-child(2)").allTextContents()).filter((t) => t.trim());
    is(told.length > 1 && told.every((t) => /in Spanish/.test(t)) && !own.some((t) => /in Spanish/.test(t)) && amounts.length === 9 && amounts.some((t) => /^\d\.\d /.test(t)) && !amounts.some((t) => /,\d /.test(t)), { told: told.slice(0, 3), own: own.slice(0, 3), amounts });
    await page.goto(`${origin}/projects/survival-kit/index.html#calculadora`);
    const es = (await page.locator("#cTab tbody td.n:nth-child(2)").allTextContents()).filter((t) => t.trim());
    is(es.some((t) => /^\d,\d /.test(t)) && !es.some((t) => /\.\d /.test(t)), es);
    await context.close();
  }],
  ["survival-kit", "on a tablet the three parts of the guide have their names in the menu, in one row", async (browser, origin, is) => {
    const wrong = [];
    for (const at of ["projects/survival-kit/index.html", "projects/survival-kit/en/index.html"]) {
      const { context, page } = await open(browser, origin, at);
      for (const width of [768, 820, 960, 1024, 1060, 1280]) {
        await page.setViewportSize({ width, height: 700 });
        await page.waitForTimeout(500);   // a script of the page puts the row in its place after a new size
        const seen = await page.evaluate(() => {
          const row = [...document.querySelectorAll(".abar .gnav,.abar .brand,.abar #libA,.abar #srchB")].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left);
          return { names: [...document.querySelectorAll(".abar .gnav a")].map((a) => a.innerText.trim()), over: row.some((r, i) => i && r.left < row[i - 1].right - 1), wide: document.documentElement.scrollWidth - innerWidth };
        });
        if (seen.names.length !== 3 || seen.names.some((n) => !n) || seen.over || seen.wide > 0) wrong.push({ at, width, ...seen });
      }
      await context.close();
    }
    is(!wrong.length, wrong);
  }],
  // The menu showed three drawings with no word on a phone. Found on 29 December 2026.
  ["survival-kit", "on a phone each part of the guide has its word under the drawing, whole and in one row", async (browser, origin, is) => {
    const wrong = [];
    for (const at of ["projects/survival-kit/index.html", "projects/survival-kit/en/index.html"]) {
      const { context, page } = await open(browser, origin, at);
      for (const part of ["", "#plan"]) for (const width of [320, 360, 390, 480, 700]) {
        await page.setViewportSize({ width, height: 700 });
        await page.evaluate((x) => { location.hash = x || "inicio"; }, part);
        await page.waitForTimeout(500);
        const seen = await page.evaluate(() => {
          const row = [...document.querySelectorAll(".abar .gnav,.abar #homeG,.abar #libB")].map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left);
          return { names: [...document.querySelectorAll(".abar .gnav a")].map((a) => a.innerText.trim()), cut: [...document.querySelectorAll(".abar .gnav a,.abar #homeB")].filter((a) => a.scrollWidth > a.clientWidth + 1).length, low: [...document.querySelectorAll(".abar .gnav a")].filter((a) => a.getBoundingClientRect().height < 44).length, over: row.some((r, i) => i && r.left < row[i - 1].right - 1), wide: document.documentElement.scrollWidth - innerWidth };
        });
        if (seen.names.length !== 3 || seen.names.some((n) => !n) || seen.cut || seen.low || seen.over || seen.wide > 0) wrong.push({ at, part, width, ...seen });
      }
      await context.close();
    }
    is(!wrong.length, wrong);
  }],
  // Found on 2 January 2027 by four readers of the interface, each with one point of view.
  ...[["cordoba-cultural", "projects/cordoba-cultural/index.html"], ["ai-coach-kit", "projects/ai-coach-kit/index.html"], ["portfolio", "index.html#about"]].map(([id, at]) => [id, "the focus never hides under a bar that stays, also on the way back, at 200 per cent", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, at, { viewport: { width: 640, height: 450 }, reducedMotion: "reduce" });
    const hidden = new Set(); let seen = 0;
    for (const key of ["Tab", "Shift+Tab"]) for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press(key);
      await page.waitForTimeout(25);
      const said = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const r = e.getBoundingClientRect();
        if (r.width < 3) return null;
        for (const x of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const y of [0.15, 0.5, 0.85]) { const left = Math.max(0, r.left), t = document.elementFromPoint(left + (Math.min(innerWidth, r.right) - left) * x, r.top + r.height * y); if (t && (e.contains(t) || t.contains(e) || [...(e.labels || [])].some((l) => l.contains(t)))) return ""; }
        return e.outerHTML.slice(0, 90);
      });
      if (said !== null) seen += 1;
      if (said) hidden.add(said);
    }
    is(seen > 40 && !hidden.size, { seen, hidden: [...hidden].slice(0, 4) });
    await context.close();
  }]),
  ...["cordoba-cultural", "noche-de-los-museos"].map((id) => [id, "the focus ring can be seen on the view that is open", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, `projects/${id}/index.html`);
    for (let i = 0; i < 20 && !(await page.evaluate(() => document.activeElement.matches('[role=tab][aria-selected="true"]'))); i += 1) await page.keyboard.press("Tab");
    const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return { on: document.activeElement.matches('[role=tab][aria-selected="true"]'), ring: s.outlineColor, ground: s.backgroundColor, wide: parseFloat(s.outlineWidth) }; });
    const light = (c) => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, [low, high] = [light(ring.ring), light(ring.ground)].sort((a, b) => a - b);
    is(ring.on && ring.wide >= 2 && (high + 0.05) / (low + 0.05) >= 3, { ...ring, is: (high + 0.05) / (low + 0.05) });
    await context.close();
  }]),
  ["job-funnel", "on a phone the place of a job is whole, and nothing lies over it", async (browser, origin, is) => {
    const wrong = [];
    for (const width of [320, 360, 390]) {
      const { context, page } = await open(browser, origin, "projects/job-funnel/index.html", { viewport: { width, height: 740 }, isMobile: true, hasTouch: true });
      await page.getByText("Look around first").click();
      await page.waitForSelector(".board .card .tags.st", { state: "attached" });
      wrong.push(...await page.evaluate((w) => [...document.querySelectorAll(".board .card")].flatMap((c) => {
        const box = c.querySelector(".cf .tags.st"), buttons = [...c.querySelectorAll(".cf button")].filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect());
        return [...(box?.children || [])].filter((t) => t.checkVisibility()).map((t) => [t, t.getBoundingClientRect()]).filter(([t, r]) => t.scrollWidth > t.clientWidth + 1 || r.right > c.getBoundingClientRect().right || buttons.some((b) => r.left < b.right - 1 && r.right > b.left + 1 && r.top < b.bottom - 1 && r.bottom > b.top + 1)).map(([t]) => [w, t.textContent]);
      }), width));
      const inner = await page.evaluate(() => [...document.querySelectorAll(".col")].filter((c) => { const l = c.querySelector(".list") || c; return l.scrollHeight > l.clientHeight + 2; }).length);
      if (inner) wrong.push([width, `${inner} columns with a scroll of their own`]);
      await context.close();
    }
    is(!wrong.length, wrong.slice(0, 5));
  }],
  ["ai-coach-kit", "on a phone held sideways and on a tablet, one bar stays", async (browser, origin, is) => {
    const stays = [];
    for (const viewport of [{ width: 740, height: 360 }, { width: 768, height: 1024 }]) {
      const { context, page } = await open(browser, origin, "projects/ai-coach-kit/index.html", { viewport, isMobile: true, hasTouch: true });
      await page.evaluate(() => scrollTo(0, 900));
      await page.waitForTimeout(400);
      stays.push(await page.evaluate(() => [".top", ".tabbar"].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return Math.max(0, Math.round(r.bottom)); })));
      await context.close();
    }
    is(stays.every(([name, views]) => name === 0 && views >= 44 && views <= 70), stays);
  }],
  ["ai-signals", "on a phone a story starts on the first screen, and the text on how to read one is a press away", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/ai-signals/index.html", { viewport: { width: 360, height: 691 }, isMobile: true, hasTouch: true });
    const top = await page.evaluate(() => document.querySelector(".story h3").getBoundingClientRect().top);
    const folded = !(await page.getByText("Using AI is not the same as working better").isVisible());
    await page.getByText("How to read a story").click();
    is(top < 640 && folded && await page.getByText("Using AI is not the same as working better").isVisible(), { top, folded });
    await context.close();
  }],
  ["survival-kit", "the words of the menu are large enough to read on a phone", async (browser, origin, is) => {
    const small = [];
    for (const at of ["projects/survival-kit/index.html", "projects/survival-kit/en/index.html"]) for (const [width, least] of [[320, 11], [360, 12], [390, 12]]) {
      const { context, page } = await open(browser, origin, at, { viewport: { width, height: 740 } });
      small.push(...await page.evaluate(([w, l]) => [...document.querySelectorAll(".abar .gnav small")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < l).map((e) => [w, e.textContent]), [width, least]));
      await context.close();
    }
    is(!small.length, small);
  }],
  // WCAG 1.4.11: the edge of a field has 3 to 1 on its ground. Every project that takes the part "field" has the same one.
  ...["ai-signals", "movie-picks", "lo-justo", "ai-native-sdlc", "roleplay-academy"].map((id) => [id, "the edge of each field can be seen, in light and in dark, and its text has 16 pixels", async (browser, origin, is) => {
    const weak = [];
    for (const colorScheme of ["light", "dark"]) {
      const { context, page } = await open(browser, origin, `projects/${id}/index.html`, { colorScheme });
      weak.push(...await page.evaluate((mode) => {
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const over = (colours) => { pen.clearRect(0, 0, 1, 1); for (const c of colours) { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); } return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
        return [...document.querySelectorAll("input:not([type=checkbox],[type=radio],[type=file],[type=range]),select,textarea")].filter((e) => e.checkVisibility()).map((e) => {
          const grounds = []; for (let p = e.parentElement; p; p = p.parentElement) grounds.unshift(getComputedStyle(p).backgroundColor);
          const [a, b] = [over(["white", ...grounds]), over(["white", ...grounds, getComputedStyle(e).borderTopColor])].sort((x, y) => x - y);
          return { mode, field: e.id || e.name || e.type, edge: +((b + 0.05) / (a + 0.05)).toFixed(2), text: parseFloat(getComputedStyle(e).fontSize) };
        }).filter((x) => x.edge < 3 || x.text < 16);
      }, colorScheme));
      await context.close();
    }
    is(!weak.length, weak.slice(0, 4));
  }]),
  // The shared edge is for a field at rest. A field with the focus, or with a mistake, says so in the colour of its project.
  ["job-funnel", "the search of the board changes its edge with the focus", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/job-funnel/index.html");
    await page.getByText("Look around first").click();
    const edge = () => page.evaluate(() => getComputedStyle(document.querySelector("#q")).borderTopColor), rest = await edge();
    await page.focus("#q"); await page.waitForTimeout(400);
    is(await edge() !== rest, rest);
    await context.close();
  }],
  ["augenloop-toolkit", "a field with a mistake has another edge than the others", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/augenloop-toolkit/tools/target-condition.html");
    const edges = await page.evaluate(async () => { const f = [...document.querySelectorAll("input[type=text],input:not([type]),textarea")].filter((e) => e.checkVisibility())[0], was = getComputedStyle(f).borderTopColor; f.setAttribute("aria-invalid", "true"); await new Promise((r) => setTimeout(r, 400)); return [was, getComputedStyle(f).borderTopColor]; });
    is(edges[0] !== edges[1], edges);
    await context.close();
  }],
  ["survival-kit", "the cover leads with the first step, and the line on a chapter in Spanish comes before its titles", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/survival-kit/en/index.html");
    const links = await page.locator("#home .hstart a").evaluateAll((all) => all.map((a) => [a.getAttribute("href"), parseFloat(getComputedStyle(a).fontSize)]));
    is(links.length === 2 && links[0][0] === "#empezar" && links[1][0] === "#colapso" && links[0][1] > links[1][1], links);
    const marks = await page.evaluate(() => { document.querySelector('#libG [data-c="05"]').click(); const note = document.querySelector("#libR .note[lang]"), toc = document.querySelector("#libR .toc"); return { marked: [...document.querySelectorAll("#libG button .nn")].filter((x) => /in Spanish/.test(x.textContent)).length, first: !!(note.compareDocumentPosition(toc) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    is(marks.marked === 23 && marks.first, marks);
    await context.close();
  }],
  // Forced colours take each ground away: a drawing is a ground with a mask, and the colours of the map are grounds too.
  ...["roleplay-academy", "coreuta", "noche-de-los-museos", "cordoba-cultural", "movie-picks", "ai-native-sdlc", "mas-cerca", "lo-justo"].map((id) => [id, "in high contrast the drawings and the view that is open can be seen", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, `projects/${id}/index.html`, { forcedColors: "active", colorScheme: "dark" });
    const seen = await page.evaluate(() => {
      const all = [...document.querySelectorAll("body *")].filter((e) => e.checkVisibility());
      const drawn = all.map((e) => getComputedStyle(e, "::before")).filter((s) => s.content !== "none" && /svg/.test(s.maskImage) && /contain/.test(s.maskSize));
      const open = all.filter((e) => e.matches('[role=tab][aria-selected="true"],nav [aria-current]'));
      return { drawn: drawn.length, lost: drawn.filter((s) => s.forcedColorAdjust !== "none").length, open: open.length, same: open.filter((e) => { const s = getComputedStyle(e); return s.outlineStyle === "none" || !parseFloat(s.outlineWidth); }).length, dots: [...document.querySelectorAll(".legend i,.leaflet-marker-icon .pin")].filter((e) => getComputedStyle(e).forcedColorAdjust !== "none").length };
    });
    is(seen.drawn + seen.open > 0 && !seen.lost && !seen.same && !seen.dots, seen);
    await context.close();
  }]),
  ["noche-de-los-museos", "a printed walk has dark letters on white paper", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "projects/noche-de-los-museos/index.html");
    await page.locator(".cards [data-route]").first().click();
    await page.emulateMedia({ media: "print" });
    const low = await page.evaluate(() => {
      const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      const light = (c) => { pen.fillStyle = "#fff"; pen.fillRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
      const texts = [...document.querySelectorAll("body *")].filter((e) => e.checkVisibility() && !e.closest("#map,script,style") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
      return { texts: texts.length, weak: texts.filter((e) => 1.05 / (light(getComputedStyle(e).color) + 0.05) < 4.5).map((e) => e.textContent.trim().slice(0, 30)).slice(0, 5) };
    });
    is(low.texts > 10 && !low.weak.length, low);
    await context.close();
  }],
  ["portfolio", "on paper the front page has all the projects, with what each one does", async (browser, origin, is) => {
    const { context, page } = await open(browser, origin, "index.html");
    await page.emulateMedia({ media: "print" });
    const seen = await page.evaluate(() => [...document.querySelectorAll(".slide")].filter((s) => s.checkVisibility() && s.querySelector(".more")?.checkVisibility()).map((s) => { const r = s.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) }; }));
    is(seen.length === readList().length && seen.every((r, i) => r.left >= 0 && r.right <= 1281 && (!i || r.top > seen[i - 1].top)), seen);
    await context.close();
  }],
];

(async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "quality-"));
  build(path.join(folder, "one"));
  const server = await serve(path.join(folder, "one")), origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  try {
    const jobs = (story ? [] : pagesOf(path.join(folder, "one"))).map((p) => [p.id, p.at, () => ask(browser, origin, p)]);
    for (const [id, name, tell] of STORIES) if ((!only || only === "all" || id === only) && (!story || name.includes(story))) jobs.push([id, name, () => tell(browser, origin, (ok, more) => check(id, name, ok, more))]);
    const worker = async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job[2]().catch((e) => check(job[0], `${job[1]}: the test stopped`, false, e.message.split("\n").slice(0, 3))); };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(folder, { recursive: true });
  }
  let bad = 0, all = 0;
  for (const [id, r] of [...results].sort()) { console.log(`${id}: ${r.ok} of ${r.ok + r.bad} hold`); bad += r.bad; all += r.ok + r.bad; }
  console.log(`quality: ${all - bad} of ${all} hold`);
  process.exitCode = bad || !all ? 1 : 0;   // nothing asked is no pass: the name of the project was wrong
})();
