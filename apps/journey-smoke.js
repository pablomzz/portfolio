// node apps/journey-smoke.js [folder for screenshots]
// Builds both pages, serves them on this computer and follows one reader from the kit to the Job Funnel and back in
// Chromium: a card's roles, a card's plan, one name for each card, and the Job Funnel for a reader who is new to it.
// It blocks requests to other sites, so it needs no network. CI keeps the screenshots of each run.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build: buildKit } = require("./kit/build.js"); // the public page of the kit
const { build } = require("./job-funnel/build.js");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const KIT = "https://claude.ai/artifact/HxSSYTY4iVv8kg5gsUqmto";
const FUNNEL = "https://claude.ai/artifact/SVMVBfwgqjdJdidkzrJXEm";
const CARDS = { ai: "engineering-enabler", atl: "atlassian-specialist", fdpm: "field-consultant", safety: "safety-assessor", aen: "team-champion" };
const NEWCOMER = JSON.stringify({ v: 1, kind: "own", name: "Ana", city: "Rosario", accept: "remote", ba: false, areas: [] });
const OWNER = JSON.stringify({ v: 1, kind: "original" });

function serve(dir) {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

async function kit(open, check, shot) {
  const page = await open("/kit/index.html", {});
  await page.waitForSelector("main section:not([hidden]) h2");
  const text = (selector) => page.$$eval(selector, (all) => all.map((e) => e.textContent.trim()));
  await page.evaluate(() => document.querySelector('[data-tab="overview"]').click());
  const overview = await text("#sec-overview .pick-card strong");
  const lengths = await page.$$eval("#sec-overview .pick-card", (all) => all.filter((c) => /36 weeks/.test(c.textContent) && /8 skills/.test(c.textContent)).length);
  check("the five cards all say 36 weeks and 8 skills", lengths === 5, lengths);
  await shot(page, "kit-overview");
  await page.evaluate(() => document.querySelector('[data-tab="careers"]').click());
  const filter = (await text("#sec-careers [data-cr-card]")).slice(1);
  check("Careers and the Overview name each card the same", JSON.stringify([...filter].sort()) === JSON.stringify([...overview].sort()), { filter, overview });
  const link = () => page.getAttribute("#sec-careers .cr-more a", "href", { timeout: 2000 }).catch(() => "no link");
  check("Careers links to the Job Funnel", (await link()) === FUNNEL, await link());
  for (const [goal, slug] of Object.entries(CARDS)) {
    await page.click(`#sec-careers [data-cr-card="${goal}"]`);
    check(`Careers links ${goal} to its roles`, (await link()) === `${FUNNEL}#${slug}`, await link());
    if (goal === "aen") await shot(page, "kit-careers-team-champion");
    await page.click(`#sec-careers [data-cr-card="${goal}"]`);
  }
  await page.close();
  // A reader who already works on card 1 opens the plan of card 5 from the Job Funnel.
  const other = await open("/kit/index.html#team-champion", { "rs2.goal": "ai", "rs2.main": '{"v":2,"startDate":"2026-10-05","startPicked":true}' });
  const opened = await other.waitForFunction(() => localStorage.getItem("rs2.goal") === "aen" && document.title.includes("Team Champion") && !document.querySelector("#sec-path").hidden, null, { timeout: 5000 }).catch(() => null);
  check("a link to Team Champion opens its Path", Boolean(opened));
  check("the first card keeps its start date", await other.evaluate(() => (localStorage.getItem("rs2.main") || "").includes("2026-10-05")));
  await other.close();
}

async function funnel(open, check, shot) {
  const owner = await open("/funnel/index.html", { "jf-profile": OWNER });
  await owner.waitForSelector(".card");
  const scores = await owner.$$eval(".card .fit", (all) => all.map((e) => e.textContent.replace(/\D/g, "")));
  check("the owner's board still shows its scores", scores.length === 8 && scores.every(Boolean) && new Set(scores).size > 1, scores);
  await owner.close();

  const roles = await open("/funnel/index.html#atlassian-specialist", { "jf-profile": OWNER });
  await roles.waitForSelector(".card");
  const titles = await roles.$$eval(".card .ttl", (all) => all.map((e) => e.textContent.trim()));
  check("a link to Atlassian Specialist shows only its roles", JSON.stringify(titles) === '["Jira Administrator"]', titles);
  check("the filter can be cleared", await roles.locator("#pills [data-rm]").first().isVisible().catch(() => false));
  await roles.close();

  const first = await open("/funnel/index.html", {}, 390);
  // Outside claude.ai the page waits about 12 seconds for the account before it asks.
  await first.waitForSelector("#profd[open]", { timeout: 25000 });
  const form = await first.innerText("#profd");
  check("the first form says that roles are checked for work from Argentina", /can work from Argentina/.test(form), form.slice(0, 200));
  check("the first form says what the page does", /tracks each application/.test(form));
  await shot(first, "funnel-first-visit");
  await first.close();

  const ana = await open("/funnel/index.html", { "jf-profile": NEWCOMER }, 390);
  await ana.waitForSelector(".card");
  const labels = await ana.$$eval(".card .fit", (all) => all.map((e) => e.textContent.trim()));
  check("a reader with no CV sees no score", labels.length > 0 && labels.every((t) => /Not ranked yet/.test(t) && !/\d/.test(t)), labels);
  await shot(ana, "funnel-no-cv");
  await ana.click(".card .ttl");
  check("a role's details show no score either", /Not ranked yet/.test(await ana.innerText("#dlgb")));
  await ana.close();

  const grow = await open("/funnel/grow.html", {});
  const links = await grow.$$eval(".kitp a", (all) => all.map((a) => a.getAttribute("href")));
  check("Grow links to the five plans", JSON.stringify([...links].sort()) === JSON.stringify(Object.values(CARDS).map((s) => `${KIT}#${s}`).sort()), links);
  await shot(grow, "funnel-grow");
  await grow.close();
}

async function main(shots) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "journey-"));
  build(path.join(dir, "funnel"));
  buildKit(path.join(dir, "kit"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(dir);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  let bad = 0;
  const check = (name, ok, seen) => {
    console.log((ok ? "  ok " : "FAIL ") + name + (ok || seen === undefined ? "" : " " + JSON.stringify(seen)));
    if (!ok) bad += 1;
  };
  // Opens a page with its own storage. The storage is written once, so a reload keeps what the page saved.
  const open = async (url, storage, width = 1280) => {
    const context = await browser.newContext({ viewport: { width, height: 850 } });
    await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await context.addInitScript((data) => {
      if (sessionStorage.getItem("journey")) return;
      sessionStorage.setItem("journey", "1");
      for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value);
    }, storage);
    const page = await context.newPage();
    page.on("pageerror", (err) => check("script error: " + err.message, false));
    await page.goto(origin + url);
    return page;
  };
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, name + ".png") }) : null);
  try {
    for (const [name, run] of [["kit", kit], ["funnel", funnel]]) {
      await run(open, check, shot).catch((err) => check(`${name}: ${err.message.split("\n")[0]}`, false));
    }
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(bad ? `journey smoke: ${bad} failed` : "journey smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
