// node apps/job-funnel/smoke.js   (set PLAYWRIGHT_BROWSERS_PATH as CLAUDE.md says in a cloud session)
// Builds the Job Funnel with the made-up jobs, serves it on this computer and opens it in Chromium. It checks that
// the board shows the jobs, that a card opens and moves to the next list, and that each other view loads.
// It fails on a script error in any view. It blocks requests to other sites, so it needs no network.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build } = require("./build.js");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const VIEWS = ["compass", "cv", "coach", "grow"];

function serve(dir) {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html");
    const file = path.join(dir, path.normalize(name));
    if (!file.startsWith(dir) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

async function main() {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "funnel-")), "page");
  const count = build(dir);
  const server = await serve(dir);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  const failures = [];
  const check = (name, ok) => {
    console.log((ok ? "  ok " : "FAIL ") + name);
    if (!ok) failures.push(name);
  };
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    page.on("pageerror", (err) => failures.push("script error: " + err.message));
    await page.route((url) => url.origin !== origin && url.protocol.startsWith("http"), (route) => route.abort());
    await page.goto(origin + "/");
    await page.waitForSelector("#profd[open] #arrh");
    check("the first visit offers a look around", await page.isVisible("[data-pf=look]"));
    await page.keyboard.press("Escape");
    check("Escape closes it, and the focus goes to the board", await page.waitForFunction(() => !document.querySelector("#profd").open && document.activeElement.id === "board", null, { timeout: 5000 }).then(() => true, () => false));
    if (failures.length) console.log("  the dialog and the focus:", await page.evaluate(() => [document.querySelector("#profd").open, document.activeElement.outerHTML.slice(0, 120)]));
    await page.waitForSelector(".card");
    check(`the header counts ${count} roles`, (await page.textContent("#ttl")).startsWith(count + " roles"));
    const cards = (list) => page.locator(`.col.${list} .card`).count();
    check("the suggested role is in the Apply list", (await cards("apply")) === 1);
    await page.click(".col.short .card .ttl");
    check("a card opens its details", await page.locator("#dlg.on #dlgt").isVisible());
    await page.click('#dlg [data-to="apply"]');
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.querySelectorAll(".col.apply .card").length === 2);
    check("a role moves to the Apply list", (await cards("apply")) === 2);
    for (const width of [640, 720, 820, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      check(`at ${width} pixels the page is not wider than the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    }
    await page.setViewportSize({ width: 1400, height: 900 });
    for (const view of VIEWS) {
      await page.click(`.vsw [data-v="${view}"]`);
      const frame = await page.waitForSelector(`iframe[src^="${view}.html"]`, { state: "visible" }).then((el) => el.contentFrame());
      await frame.waitForFunction(() => document.body && document.body.innerText.trim().length > 80);
      check(`the ${view} view loads`, true);
    }
  } catch (err) {
    failures.push(err.message.split("\n")[0]);
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  }
  failures.forEach((f) => console.log("FAILED " + f));
  console.log(failures.length ? `job funnel smoke: ${failures.length} failed` : "job funnel smoke: ok");
  process.exitCode = failures.length ? 1 : 0;
}

main();
