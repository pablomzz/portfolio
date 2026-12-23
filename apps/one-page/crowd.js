// node apps/one-page/crowd.js [number of users, 100 by default] [first user, 0 by default]
// Uses the page for everyone as many different people, in Chromium. Each user has a goal, a screen, a theme, a city, an
// account that works, is missing or does not answer, and a way of clicking around. After each step the page is checked
// for broken text, sideways scrolling, controls without a name, tiny targets and script errors. The same number always
// gives the same user, so a finding can be repeated: node apps/one-page/crowd.js 1 37
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build } = require("./build.js");
const { account, serve } = require("./test-page.js");

const SCREENS = [[1280, 800], [390, 844], [1440, 900], [360, 740], [1024, 768], [320, 640], [1920, 1080], [768, 1024], [1366, 768], [844, 390]];
const CITIES = ["Rosario", "Córdoba", "Buenos Aires", "San Miguel de Tucumán", "Montevideo", "O'Higgins", "São Paulo", "Neuquén, Argentina", "<b>Quito</b>", "Mar del Plata"];
const STATES = ["in", "out", "in", "down", "in"];
const GOALS = ["newcomer", "seeker", "writer", "learner", "planner", "tester", "speaker", "starter", "keyboard", "mover"];
const VIEWS = ["overview", "today", "path", "skills", "library", "jf-board", "jf-cv", "jf-coach", "jf-compass", "jf-grow", "proof", "field", "first90", "change", "side", "careers", "how", "notes", "recall"];
const PANELS = 8;

function random(seed) {
  let a = (seed + 1) * 2654435761;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function person(n) {
  const [width, height] = SCREENS[(n * 3 + Math.floor(n / 10)) % SCREENS.length];
  return { n, goal: GOALS[n % GOALS.length], width, height, theme: Math.floor(n / 5) % 2 ? "dark" : "light", city: CITIES[Math.floor(n / 10) % CITIES.length], state: STATES[(n + Math.floor(n / 10)) % STATES.length], returning: n % 4 !== 0, calm: n % 7 === 0 };
}

// Runs in a page or a frame. It returns what a person would see as broken, in words.
function look() {
  const out = [], seen = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const text = document.body ? document.body.innerText : "";
  const odd = text.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object \w+\]|\$\{|Invalid Date).{0,40}/);
  if (odd) out.push("broken text: " + odd[0]);
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 1) {
    const worst = [...document.querySelectorAll("body *")].filter((el) => seen(el) && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1).pop();
    out.push(`scrolls sideways: ${worst ? worst.outerHTML.slice(0, 110) : "?"}`);
  }
  for (const el of document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, [role=button]")) {
    if (!seen(el) || el.closest("[inert]")) continue;
    const box = el.getBoundingClientRect(), tag = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "." + String(el.className).split(" ")[0]);
    const name = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.innerText || el.title || (el.labels && el.labels.length) || el.placeholder || el.getAttribute("alt");
    if (!name || !String(name).trim()) out.push("no name: " + tag);
    const inText = el.tagName === "A" || getComputedStyle(el).display === "inline" || /checkbox|radio|range|file/.test(el.type) || el.classList.contains("link-btn") || el.classList.contains("lnk");
    // The shelf on Today and Path draws one narrow spine for each week. The list under it opens the same weeks.
    if (!inText && !el.classList.contains("spine") && box.width > 2 && (box.height < 23.5 || box.width < 23.5)) out.push(`tiny target: ${tag} ${Math.round(box.width)}x${Math.round(box.height)}`);
  }
  const ids = [...document.querySelectorAll("[id]")].map((el) => el.id), twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) out.push("the same id twice: " + twice);
  return [...new Set(out)].slice(0, 12);
}

async function live(browser, origin, user, report) {
  const rnd = random(user.n), pick = (list) => list[Math.floor(rnd() * list.length)];
  const saved = { "rs2.theme": user.theme };
  if (user.returning) saved["jf-profile"] = JSON.stringify({ v: 1, kind: "own", city: user.city, accept: pick(["remote", "hybrid", "onsite"]), ba: rnd() > 0.5, areas: ["AI Champion", "Enablement"] });
  const phone = user.width < 800;
  const context = await browser.newContext({ viewport: { width: user.width, height: user.height }, hasTouch: phone, isMobile: phone, colorScheme: user.theme, reducedMotion: user.calm ? "reduce" : "no-preference", acceptDownloads: true });
  await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
  await context.addInitScript(account, { browser: saved, docs: {}, state: user.state, owner: false });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  let step = "opens the page";
  const found = (what) => report(user, step, what);
  page.on("pageerror", (err) => found("script error: " + err.message.split("\n")[0]));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) found("console error: " + m.text().slice(0, 160)); });
  page.on("dialog", (d) => d.accept().catch(() => null));

  const board = async () => { const el = await page.waitForSelector("#jobs-host iframe", { state: "visible" }); const f = await el.contentFrame(); await f.waitForFunction(() => window.JFSHELL && (document.querySelector(".card") || document.querySelector("#profd[open]") || document.querySelector(".empty, .none, .cvv iframe"))); return f; };
  const inner = async (view) => { const f = await (await (await board()).waitForSelector(`iframe[src^="${view}.html"]`, { state: "visible" })).contentFrame(); await f.waitForFunction(() => document.body && document.body.innerText.trim().length > 60); return f; };
  const check = async () => {
    await page.waitForTimeout(120);
    for (const frame of page.frames()) {
      const shown = frame === page.mainFrame() || (await frame.frameElement().then((el) => el.isVisible()).catch(() => false));
      if (!shown) continue;
      for (const what of await frame.evaluate(look).catch(() => [])) found(what);
    }
  };
  const go = async (view) => {
    step = "opens " + view;
    await page.evaluate((t) => document.querySelector(`[data-tab="${t}"]`).click(), view);
    if (view.startsWith("jf-")) { const f = await board(); if (view === "jf-board" && (await f.locator("#profd[open]").count())) return; if (view !== "jf-board" && !(await f.locator("#profd[open]").count())) await inner(view.slice(3)); }
    if ((await page.getAttribute("#shell", "data-tab")) !== view) found("another view opened");
    await check();
  };
  const setUp = async () => {
    const f = await board();
    if (!user.returning) {
      step = "fills the first form";
      await f.waitForSelector("#profd[open]", { timeout: 25000 });
      await check();
      await f.click('[data-pf="later"]');
      if (!(await f.textContent("#pfcerr"))) found("the form accepts an empty city");
      await f.fill("#pfcity", user.city);
      await f.click('[data-pf="later"]');
      // The board reloads after a save. For a moment the new document has no form yet, so the check waits for it.
      await f.waitForFunction(() => document.querySelector("#profd:not([open])") && document.querySelector(".card, .empty"), null, { timeout: 25000 }).catch(() => found("the form does not close"));
    }
    return board();
  };
  const expect = (ok, what) => { if (!ok) found(what); };

  const GOAL = {
    async newcomer() {
      await go("overview");
      for (const i of [0, 3, 7, 6]) {
        step = `picks step ${i + 1}`;
        await page.click(`[data-jn="${i}"]`);
        await check();
      }
      step = "goes from step 7 to the jobs";
      await page.click(".jn-b [data-one-roles]");
      const f = await setUp();
      await check();
      expect((await f.locator(".card").count()) > 0, "no role on the board");
    },
    async seeker() {
      await go("jf-board");
      let f = await setUp();
      step = "shows every role";
      if ((await f.getAttribute("#focB", "aria-pressed")) === "true") await f.click("#focB");
      await f.waitForFunction(() => document.querySelectorAll(".card").length > 3);
      step = "searches";
      await f.fill("#q", "agile");
      await f.waitForFunction(() => { const n = document.querySelectorAll(".card").length; return n > 0 && n < 8; });
      await check();
      await f.fill("#q", "zzzz");
      await f.waitForFunction(() => !document.querySelector(".card"));
      await check();
      await f.fill("#q", "");
      await f.waitForFunction(() => document.querySelectorAll(".card").length > 3);
      step = "stars, opens and applies";
      await f.click('[data-star="sample-1"]');
      const role = await f.locator(".card").last().getAttribute("data-id");
      await f.click(`.card[data-id="${role}"] .ttl`);
      await f.waitForSelector("#dlg.on");
      await check();
      await f.fill("#nt", "Asked <i>Ana</i> & sent the CV");
      await f.click('#dlg [data-to="applied"]');
      await check();
      await page.keyboard.press("Escape");
      await f.waitForSelector("#dlg:not(.on)", { state: "attached" });
      step = "comes back later";
      await page.waitForTimeout(1300);
      await page.reload();
      await go("jf-board");
      f = await board();
      await f.waitForSelector(`.col.applied .card[data-id="${role}"]`).catch(() => found("the applied role is not there after a reload"));
      expect((await f.textContent("#starN")).trim() === "1", "the star is not there after a reload");
    },
    async writer() {
      await go("jf-board");
      await setUp();
      await go("jf-cv");
      let cv = await inner("cv");
      step = "writes a CV";
      await cv.click('[data-act="blank"]');
      await cv.waitForSelector("#f_name");
      await cv.fill("#f_name", "Ana María Núñez");
      await cv.press("#f_name", "Tab");
      await check();
      for (const tab of ["tailor", "review", "gaps", "import", "applications", "experience"]) {
        step = "opens the CV tab " + tab;
        await cv.click(`[data-tab="${tab}"]`);
        await check();
      }
      step = "comes back to the CV";
      await page.waitForTimeout(1500);
      await page.reload();
      await go("jf-cv");
      cv = await inner("cv");
      await cv.waitForFunction(() => /Ana María/.test(document.body.innerText) || [...document.querySelectorAll("input")].some((i) => /Ana María/.test(i.value))).catch(() => found("the CV is not there after a reload"));
    },
    async learner() {
      await go("library");
      step = "searches the library";
      await page.fill("#q", "agent");
      await page.waitForTimeout(300);
      await check();
      await page.fill("#q", "zzzzqq");
      await page.waitForTimeout(300);
      await check();
      expect(/no |nothing|clear/i.test(await page.innerText("#sec-library")), "an empty search says nothing");
      await page.fill("#q", "");
      await go("side");
      await go("skills");
      step = "sets a level";
      await page.locator("[data-lvl]").nth(1 + Math.floor(rnd() * 3)).click();
      await check();
      await page.reload();
      await go("skills");
      expect((await page.locator('[data-lvl][aria-pressed="true"]').count()) > 0, "the level is not there after a reload");
    },
    async planner() {
      const goal = pick(["aen", "ai", "safety", "atl", "fdpm"]);
      await go("overview");
      step = "opens the plan " + goal;
      if (!["aen", "ai"].includes(goal)) await page.click(".ov-more summary");
      await page.click(`#sec-overview .pick-go[data-goal="${goal}"]`);
      await page.waitForFunction(() => ["path", "today"].some((id) => { const el = document.querySelector("#sec-" + id); return el && !el.hidden && el.innerText.length > 200; }));
      await check();
      await go("today");
      step = "ticks this week's target";
      const box = page.locator("#sec-today input[type=checkbox]").first();
      await box.check();
      await check();
      await page.reload();
      await go("today");
      expect(await page.locator("#sec-today input[type=checkbox]").first().isChecked(), "the tick is not there after a reload");
      await go("overview");
    },
    async tester() {
      await go("proof");
      step = "logs an experiment";
      await page.click("#exp-add");
      expect(/first/i.test(await page.textContent("#exp-msg")), "an empty experiment gives no message");
      await page.fill("#exp-tried", "A shorter <b>stand-up</b>");
      await page.fill("#exp-expected", "More talk");
      await page.click("#exp-add");
      await check();
      await page.locator("[data-exp-del]").first().click();
      await page.click("#one-undo button");
      expect((await page.locator("[data-exp-del]").count()) === 1, "Undo does not bring the experiment back");
      await go("field");
      step = "adds a field entry";
      await page.locator("[data-le-add]").first().click();
      await check();
    },
    async speaker() {
      await go("jf-board");
      await setUp();
      await go("jf-coach");
      const coach = await inner("coach");
      step = "writes a story";
      await coach.click('[data-tab="stories"]');
      await coach.click('[data-act="addstory"]');
      await coach.fill("#sT", "The week we cut the backlog");
      await check();
      await coach.click('[data-tab="history"]');
      await check();
      await page.waitForTimeout(1200);
      await page.reload();
      await go("jf-coach");
      const again = await inner("coach");
      await again.click('[data-tab="stories"]');
      await again.waitForFunction(() => /cut the backlog/.test(document.body.innerText) || [...document.querySelectorAll("input")].some((i) => /cut the backlog/.test(i.value))).catch(() => found("the story is not there after a reload"));
    },
    async starter() {
      await go("overview");
      step = "opens the first 90 days";
      await page.click('[data-jn="7"]');
      await page.click('.jn-b [data-one-go="first90"]');
      await page.fill("#f90-start", pick(["2027-01-11", "2026-12-01", "2026-06-01", "2027-02-28"]));
      await page.check('[data-f90="0-0"]');
      await page.fill("#f90-note", "Listen first");
      await page.press("#f90-note", "Tab");
      await check();
      await page.reload();
      await go("first90");
      expect((await page.isChecked('[data-f90="0-0"]')) && (await page.inputValue("#f90-note")) === "Listen first", "the 90-day plan is not there after a reload");
      await go("change");
      await go("how");
    },
    async keyboard() {
      step = "uses only the keyboard";
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement !== document.body), "Tab does not move the focus");
      await go("jf-board");
      const f = await setUp();
      await f.focus(".card .ttl");
      await page.keyboard.press("Enter");
      await f.waitForSelector("#dlg.on");
      expect(await f.evaluate(() => document.querySelector("#dlg").contains(document.activeElement)), "the focus does not go into the role's details");
      await page.keyboard.press("Escape");
      await f.waitForSelector("#dlg:not(.on)", { state: "attached" });
      expect(await f.evaluate(() => document.activeElement !== document.body), "the focus is lost after the details close");
      await f.press("body", "/");
      expect(await f.evaluate(() => document.activeElement.id === "q"), "the / key does not go to the search");
      await f.click("#fltB");
      await f.waitForSelector("#fltP", { state: "visible" });
      await check();
      await page.keyboard.press("Escape");
      expect(await f.locator("#fltP").isHidden(), "Escape does not close the filters");
    },
    async mover() {
      await go("jf-board");
      const f = await setUp();
      step = "saves and loads the job data";
      await f.click('[data-star="sample-1"]');
      await f.click("#moreB");
      await check();
      await f.click("#mvB");
      await check();
      if (user.state === "in") {
        await f.click("#mvSave");
        const file = await page.waitForFunction(() => window.saved).then((h) => h.jsonValue());
        expect(JSON.parse(file.text).store["jf-star"].includes("sample-1"), "the star is not in the saved file");
      }
      await f.setInputFiles("#mvFile", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
      await f.waitForFunction(() => /not a Job Funnel data file/.test(document.querySelector("#mvS").textContent)).catch(() => found("a wrong file gives no message"));
      await check();
    },
  };

  try {
    await page.goto(origin + "/index.html");
    await page.waitForSelector("main section:not([hidden]) h2");
    await check();
    await GOAL[user.goal]();
    for (let i = 0; i < 5; i += 1) await go(pick(VIEWS));
    step = "clicks around";
    for (let i = 0; i < 6; i += 1) {
      const box = await page.evaluate((r) => {
        const all = [...document.querySelectorAll("main button, main summary")].filter((b) => b.checkVisibility() && !b.disabled && !b.closest("#jobs-host") && !b.matches(".pick-go"));
        const b = all[Math.floor(r * all.length)];
        if (!b) return "";
        b.click();
        return (b.getAttribute("aria-label") || b.innerText).trim().slice(0, 50);
      }, rnd());
      step = `clicks "${box}"`;
      await check();
    }
  } catch (err) {
    const why = err.message.split("\n").map((l) => l.trim()).filter((l) => /intercepts|not visible|not stable|outside|waiting for/.test(l)).slice(-2).join(" ");
    found("stuck: " + (err.message.split("\n")[0] + " " + why).slice(0, 420));
  } finally {
    await context.close();
  }
}

async function main(total, first) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "crowd-"));
  build(path.join(base, "sample"));
  build(path.join(base, "page"), path.join(base, "sample", "jobs"));
  const server = await serve(path.join(base, "page"));
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  const findings = new Map(), queue = Array.from({ length: total }, (_, i) => person(first + i));
  let done = 0;
  const unhappy = new Set();
  const report = (user, step, what) => {
    unhappy.add(user.n);
    if (!findings.has(what)) findings.set(what, []);
    findings.get(what).push(`${user.n} (${user.goal}, ${user.width}, ${user.theme}, account ${user.state}) ${step}`);
  };
  await Promise.all(Array.from({ length: PANELS }, async () => {
    while (queue.length) {
      await live(browser, origin, queue.shift(), report);
      done += 1;
    }
  }));
  await browser.close();
  server.close();
  fs.rmSync(base, { recursive: true, force: true });
  for (const [what, who] of [...findings].sort((a, b) => b[1].length - a[1].length)) console.log(`FAIL ${what}\n       ${who.length} times, first: user ${who[0]}`);
  console.log(`crowd: ${done} users, ${done - unhappy.size} with no problem, ${findings.size} different problems`);
  process.exitCode = findings.size ? 1 : 0;
}

main(Number(process.argv[2]) || 100, Number(process.argv[3]) || 0);
