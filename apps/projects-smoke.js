// node apps/projects-smoke.js [folder for screenshots]
// Builds both pages and opens each in Chromium at three widths, in light and dark mode. It checks that the project
// selector is visible at the top, that its targets are high enough, and that the page does not scroll sideways.
// It blocks requests to other sites, so it needs no network. CI keeps the screenshots of each run.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build: buildKit } = require("./kit/build.js"); // the public page of the kit
const { build } = require("./job-funnel/build.js");

const WIDTHS = [320, 390, 1280];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

function serve(dir) {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

// Read in the page: where the selector is, how high its targets are, and whether the page is wider than the window.
const measure = () => {
  const nav = document.querySelector("nav.projects");
  const boxes = [...nav.querySelectorAll("a,b")].map((e) => e.getBoundingClientRect());
  return {
    top: Math.round(nav.getBoundingClientRect().top),
    inside: boxes.every((b) => b.left >= 0 && b.right <= innerWidth),
    oneRow: new Set(boxes.map((b) => Math.round(b.top))).size === 1,
    lowest: Math.min(...boxes.map((b) => b.height)),
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

async function main(shots) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "projects-"));
  build(path.join(dir, "funnel"));
  buildKit(path.join(dir, "kit"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(dir);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  let bad = 0;
  try {
    for (const [name, url, ready] of [["kit", "/kit/index.html", "main section:not([hidden]) h2"], ["funnel", "/funnel/index.html", ".card"]]) {
      for (const width of WIDTHS) {
        for (const colorScheme of ["light", "dark"]) {
          const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme });
          await page.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
          await page.goto(origin + url);
          await page.waitForSelector(ready);
          const m = await page.evaluate(measure);
          const ok = m.top === 0 && m.inside && m.oneRow && m.lowest >= 24 && m.sideways <= 1;
          console.log(`${ok ? "  ok " : "FAIL "}${name} at ${width}, ${colorScheme}${ok ? "" : " " + JSON.stringify(m)}`);
          if (!ok) bad += 1;
          if (shots) await page.screenshot({ path: path.join(shots, `${name}-${width}-${colorScheme}.png`) });
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(bad ? `projects smoke: ${bad} failed` : "projects smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
