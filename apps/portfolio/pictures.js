// node apps/portfolio/pictures.js [id ...]
// Takes the picture of each project for the portfolio, from this repository: no live page and no real job data.
// It writes apps/portfolio/pictures/<id>.en.jpg and <id>.es.jpg. Run it after a project changes its look. It needs the network for the fonts.
// CHROMIUM=<path> uses that browser in place of the one that Playwright finds.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { serve } = require("../one-page/test-page.js");
const languages = require("../languages/build.js");
const studio = require("./studio/build.js");
const { text: inInter } = require("./studio/text.js");
const { build: kit } = require("../kit/build.js");
const { build: jobFunnel } = require("../job-funnel/build.js");
const { build: survivalKit } = require("../survival-kit/build.js");
const { build: sdlc } = require("../ai-native-sdlc/build.js");
const { build: augenloop } = require("../augenloop-toolkit/build.js");
const { build: cordoba } = require("../cordoba-cultural/build.js");
const { build: cena } = require("../cena-resuelta/build.js");
const { build: moviePicks } = require("../movie-picks/build.js");
const { build: loJusto } = require("../lo-justo/build.js");

// How to build each project in a folder, and what to press before the picture. Each picture is 1440 by 900 pixels.
// The width is for a page that needs a wider screen to show its cards well.
const site = (id) => (dest) => fs.cpSync(path.join(__dirname, "..", id, "site"), dest, { recursive: true });
const PROJECTS = {
  // Without claude.ai a line says that the advisors are off. A browser that a script drives opens "Today", with two steps to set up. A person sees the Overview first, so the picture shows that.
  "ai-coach-kit": { build: kit, claude: () => { window.claude = { use: () => new Promise(() => {}) }; }, ready: async (page) => { await page.click("#tab-overview"); await page.waitForSelector("#sec-overview:not([hidden]) .pick-go"); await page.mouse.move(0, 0); } },
  "job-funnel": { build: jobFunnel, width: 1920, shared: ["jobs-core.json", "jobs-detail.json", "companies.json"], ready: async (page) => { await page.waitForSelector(".card", { state: "attached" }); await page.click('[data-pf="look"]'); } },
  "survival-kit": { build: survivalKit },
  "roleplay-academy": { build: site("roleplay-academy"),
    // The page needs window.claude to start. Here it gets one that never answers.
    claude: () => { window.claude = { use: async () => () => new Promise(() => {}) }; } },
  // The picture shows a walk that is open, with its line on the map, because the walks work on any day.
  "noche-de-los-museos": { build: site("noche-de-los-museos"), ready: async (page) => { await page.click('.cards [data-route="imprescindibles"]'); await page.waitForSelector("#view ol.stops li"); await page.mouse.move(0, 0); } },
   // The routes change each week: the picture shows the first one that goes out.
  "cordoba-cultural": { build: cordoba, ready: async (page) => { await page.click("#tab-recorridos"); await page.click('[data-open^="route:"]'); } },
  // The dinner changes each night: the picture shows the one with the polenta.
  "cena-resuelta": { build: cena, claude: () => { window.__ts = new Date("2026-03-09T20:00").getTime(); } },
  "mas-cerca": { build: site("mas-cerca") },
  "ai-native-sdlc": { build: sdlc },
  "augenloop-toolkit": { build: augenloop },
  "movie-picks": { build: moviePicks },
  "coreuta": { build: site("coreuta") },
  "lo-justo": { build: loJusto },
};

const colours = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "projects.json"), "utf8")).map((p) => [p.id, p.colour]));

async function main(only) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pictures-"));
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  const server = await serve(dir);
  try {
    await Promise.all(Object.entries(PROJECTS).filter(([id]) => !only.length || only.includes(id)).map(async ([id, { build, ready, claude, width = 1440, shared = [] }]) => {
      build(path.join(dir, id));
      languages.build(path.join(dir, id), id);
      const look = studio.layer(id, colours[id]);   // as in the portfolio
      for (const f of ["index.html", "en/index.html", "es/index.html"].map((x) => path.join(dir, id, x)).filter((x) => fs.existsSync(x))) fs.writeFileSync(f, inInter(id, f, fs.readFileSync(f, "utf8").replace(/<\/head>/i, (end) => look + end)));
      const { own } = languages.PROJECTS[id];
      for (const f of shared) fs.copyFileSync(path.join(dir, id, f), path.join(dir, id, "es", f));
      await Promise.all(["en", "es"].map(async (lang) => {
        const page = await browser.newPage({ viewport: { width, height: width * 0.625 }, deviceScaleFactor: 1440 / width, colorScheme: "light", reducedMotion: "reduce", locale: lang === "es" ? "es-AR" : "en-US" });
        if (claude) await page.addInitScript(claude, lang);
        await page.goto(`http://127.0.0.1:${server.address().port}/${id}/${lang === own ? "" : lang + "/"}index.html`, { waitUntil: "networkidle" });
        await page.addStyleTag({ content: "nav.projects{display:none!important}" });   // the portfolio hides this row of links: see inside.js
        if (ready) await ready(page);
        await page.waitForTimeout(1500);
        await page.screenshot({ path: path.join(__dirname, "pictures", `${id}.${lang}.jpg`), type: "jpeg", quality: 82 });
        await page.close();
      }));
      console.log("pictures of " + id);
    }));
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

main(process.argv.slice(2));
