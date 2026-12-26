// Temporary: pictures of the kit and its slide for a person to look at. They go to the log as text.
const fs = require("fs"), os = require("os"), path = require("path");
const { chromium } = require("playwright");
const { serve } = require("../one-page/test-page.js");
const { build } = require("./build.js");
const phone = { width: 390, height: 760 }, desk = { width: 1366, height: 768 };
const SHOTS = [];
for (const [n, v] of [["phone", phone], ["desk", desk]]) for (const l of ["en", "es"]) {
  SHOTS.push([`${n}-${l}-slide`, v, l, "", { press: '.names [aria-controls="reinvention-kit"]' }]);
  SHOTS.push([`${n}-${l}-kit`, v, l, "#reinvention-kit", {}]);
  SHOTS.push([`${n}-${l}-over`, v, l, "#reinvention-kit", { tab: "overview", full: true }]);
}
SHOTS.push(["desk-en-kitfull", { width: 1366, height: 2600 }, "en", "#reinvention-kit", {}], ["phone-en-top",{width:390,height:1500},"en","",{}],["phone-en-all",phone,"en","",{press:"#all",wait:1200}],["phone-en-details",phone,"en","",{press:['.names [aria-controls="reinvention-kit"]',"#reinvention-kit .act button"],wait:900}],["desk-en-path", { width: 1366, height: 1800 }, "en", "#reinvention-kit", { tab: "path" }], ["desk-en-how", { width: 1366, height: 1600 }, "en", "#reinvention-kit", { tab: "how" }], ["desk-en-1", desk, "en", "", {}], ["desk-es-1", desk, "es", "", {}], ["phone-en-1", phone, "en", "", {}], ["phone-es-1", phone, "es", "", {}],
["phone-en-augen",phone,"en","",{press:'.names [aria-controls="augenloop-toolkit"]'}],["phone-es-guide",phone,"es","",{press:'.names [aria-controls="survival-kit"]'}],["phone-en-museums",phone,"en","",{press:'.names [aria-controls="noche-de-los-museos"]'}],["tablet-en-slide",{width:768,height:1024},"en","",{press:'.names [aria-controls="reinvention-kit"]'}],["phone-en-dark",phone,"en","#reinvention-kit",{dark:true}],["desk-en-picked",desk,"en","#reinvention-kit",{click:'#sec-overview .pick-card[data-goal="ai"]'}],["phone-es-picked",phone,"es","#reinvention-kit",{click:'#sec-overview .pick-card[data-goal="ai"]',wait:3500}]);
/* IDEAS */ SHOTS.length = 0;
for (const l of ["en","es"]) { SHOTS.push([`phone-${l}-top`,{width:390,height:1500},l,"",{}],[`desk-${l}-1`,desk,l,"",{}]); for (const p of require("../projects.json")) SHOTS.push([`phone-${l}-${p.id}`,phone,l,"",{press:`.names [aria-controls="${p.id}"]`}],[`desk-${l}-${p.id}`,desk,l,"",{press:`.names [aria-controls="${p.id}"]`}]); }
SHOTS.push(["short-en-lo-justo",{width:1100,height:600},"en","",{press:'.names [aria-controls="lo-justo"]'}],["small-en-survival-kit",{width:320,height:640},"es","",{press:'.names [aria-controls="survival-kit"]'}],["tablet-en-coreuta",{width:768,height:1024},"en","",{press:'.names [aria-controls="coreuta"]'}]);
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "look-"));
  build(path.join(dir, "one"));
  const server = await serve(path.join(dir, "one")), url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const left = [...SHOTS];
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (left.length) {
      const [name, viewport, lang, hash, { press, tab, click, demo, dark, wait = 700, full = false } = {}] = left.shift();
      const vp = full ? { width: viewport.width, height: viewport.width < 600 ? 2600 : 1500 } : viewport;
      const context = await browser.newContext({ viewport: vp, locale: lang === "es" ? "es-AR" : "en-US", colorScheme: dark ? 'dark' : 'light', deviceScaleFactor: viewport.width < 600 ? 1.5 : 1, reducedMotion: "reduce" });
      await context.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));const page = await context.newPage(); page.setDefaultTimeout(15000);
      try {
        await page.goto(url + hash, { waitUntil: "networkidle" });
        for (const one of [press || []].flat()) { await page.waitForTimeout(400); await page.click(one); }
        if (hash) {
          await page.waitForTimeout(4500);
          const f = page.frames().find((x) => x.url().includes("projects/reinvention-kit"));
          if (tab) await f.evaluate((t) => document.querySelector(`[data-tab="${t}"]`).click(), tab);
          if (click) await f.evaluate((t) => document.querySelector(t).click(), click);
          if (demo) await f.evaluate(() => { const b = document.querySelector("[data-demo-week1]"); if (b) b.click(); console.log(!!b); });
          if (full || tab || click) console.log("TEXT " + name + " " + JSON.stringify(await f.evaluate(() => [...document.querySelectorAll("main section")].filter((s) => s.checkVisibility()).map((s) => s.innerText).join("\n").slice(0, 6000))).slice(0, 6500));
        }
        await page.mouse.move(2, 2);
        await page.waitForTimeout(wait);
        const shot = await page.screenshot({ type: "jpeg", quality: 68 });
        console.log(`PIC ${name} ${shot.toString("base64")}`);
      } catch (e) { console.log(`FAIL ${name} ${e.message.split("\n")[0]}`); }
      await context.close();
    }
  }));
  await browser.close(); server.close();
})();
