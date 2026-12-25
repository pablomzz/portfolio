// Temporary: pictures of the front page for a person to look at. They go to the log as text.
const fs = require("fs"), os = require("os"), path = require("path");
const { chromium } = require("playwright");
const { serve } = require("../one-page/test-page.js");
const { build } = require("./build.js");
const phone = { width: 390, height: 760 }, desk = { width: 1366, height: 768 };
const go = (id) => ({ press: `.names [aria-controls="${id}"]` });
const SHOTS = [
  ["phone-en-1", phone, "en", "light", ""], ["phone-es-1", phone, "es", "light", ""], ["desk-en-1", desk, "en", "light", ""], ["desk-es-1", desk, "es", "light", ""], ["desk-en-dark", desk, "en", "dark", ""], ["phone-es-dark", phone, "es", "dark", ""],
  ["phone-en-full", phone, "en", "light", "", { full: true }], ["phone-320-es", { width: 320, height: 640 }, "es", "light", "", { full: true }], ["desk-1024-es", { width: 1024, height: 768 }, "es", "light", ""], ["desk-1920-en", { width: 1920, height: 1080 }, "en", "light", ""], ["desk-1280x600-es", { width: 1280, height: 600 }, "es", "light", ""], ["tablet-768-en", { width: 768, height: 1024 }, "en", "light", ""],
  ["phone-en-2", phone, "en", "light", "", go("augenloop-toolkit")], ["phone-es-kit", phone, "es", "light", "", go("reinvention-kit")], ["desk-en-augen", desk, "en", "light", "", go("augenloop-toolkit")], ["desk-es-kit", desk, "es", "light", "", go("reinvention-kit")], ["desk-en-sdlc", desk, "en", "light", "", go("ai-native-sdlc")], ["desk-en-funnel", desk, "en", "light", "", go("job-funnel")],
  ["desk-en-details", desk, "en", "light", "", { press: ['.names [aria-controls="augenloop-toolkit"]', "#augenloop-toolkit .act button"] }],
  ["phone-en-about", phone, "en", "light", "#about", { full: true }], ["desk-en-about", desk, "en", "light", "#about", { full: true }], ["desk-es-about", desk, "es", "dark", "#about", { full: true }],
  ["phone-en-story", phone, "en", "light", "#reinvention-kit-built", { full: true }], ["desk-en-story", desk, "en", "light", "#augenloop-toolkit-built", { full: true }], ["desk-es-story", desk, "es", "light", "#ai-native-sdlc-built"],
  ["desk-en-open-augen", desk, "en", "light", "#augenloop-toolkit", { wait: 2500 }], ["desk-en-open-kit", desk, "en", "light", "#reinvention-kit", { wait: 3500 }], ["phone-en-open-augen", phone, "en", "light", "#augenloop-toolkit", { wait: 2500 }],
];
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "look-"));
  build(path.join(dir, "one"));
  const server = await serve(path.join(dir, "one")), url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const left = [...SHOTS];
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (left.length) {
      const [name, viewport, lang, colorScheme, hash, { press, full = false, wait = 500 } = {}] = left.shift();
      const context = await browser.newContext({ viewport, colorScheme, locale: lang === "es" ? "es-AR" : "en-US", deviceScaleFactor: viewport.width < 600 ? 1.5 : 1, reducedMotion: "reduce" });
      const page = await context.newPage();
      try {
        await page.goto(url + hash, { waitUntil: "networkidle" });
        for (const one of [press || []].flat()) await page.click(one);
        await page.mouse.move(2, 2);
        await page.waitForTimeout(wait);
        const shot = await page.screenshot({ type: "jpeg", quality: 68, fullPage: full });
        console.log(`PIC ${name} ${shot.toString("base64")}`);
      } catch (e) { console.log(`FAIL ${name} ${e.message.split("\n")[0]}`); }
      await context.close();
    }
  }));
  await browser.close(); server.close();
})();
