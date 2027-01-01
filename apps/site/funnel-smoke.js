// The Job Funnel on the site, in Chromium: apps/site/smoke.js runs this, in both languages.
// The board has ten made-up jobs and says so, in the list and in each job. All of it works with no account. Each button that needs Claude
// says that it leaves, and leads to the same project on claude.ai. What a person saves stays in the browser.
const fs = require("fs");

// A board of before, as the page saved it on 1 January 2027.
const SAVED = { "job-funnel/jf-stage": '{"sample-3":"interview"}', "job-funnel/jf-notes": '{"sample-3":"Ask Leo"}', "job-funnel/jf-star": '{"sample-2":{"t":"A","c":"B"}}' };
const WORDS = {
  en: { made: /These jobs are made up/, job: /A made-up job\./, real: /real list/, away: /need Claude/, stays: /what you save here stays in this browser/, moves: /Take my board along|made-up jobs stay here/ },
  es: { made: /Estos empleos son inventados/, job: /Un empleo inventado\./, real: /lista real/, away: /necesitan a Claude/, stays: /lo que guardás acá queda en este navegador/, moves: /Llevar mi tablero|inventados se quedan acá/ },
};
const NEEDS = '[data-act="start"],[data-act="draft"],[data-act="redo"],[data-act="rescore"],[data-act="pracs"],[data-act="pracn"],#askB,#mapB,#tailB,#pracB,[data-act="mgr"],[data-act="dm"],[data-act="ref"],[data-act="cover"],[data-act="prep"],[data-act="tr"],[data-act="sugprof"],[data-act="ai"]:not(.chip)';

// A PDF of one page, made by hand: twelve lines of a CV.
function onePage() {
  const line = "Agile coach since 2015. Kanban, Scrum, Jira and AI adoption with teams.", words = `BT /F1 10 Tf 40 780 Td ${`(${line}) Tj 0 -14 Td `.repeat(12)}ET`;
  const parts = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${words.length} >>\nstream\n${words}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"], at = [];
  let text = "%PDF-1.4\n";
  parts.forEach((p, i) => { at.push(text.length); text += `${i + 1} 0 obj\n${p}\nendobj\n`; });
  return Buffer.from(`${text}xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${text.length}\n%%EOF`, "latin1");
}

module.exports = async function funnelParts({ start, ok, to }) {
  const { context, page, errors, frame, out } = await start("job-funnel"), w = WORDS[to], say = `the Job Funnel in ${to}: `;
  const body = frame.locator("body"), go = async (view) => { await frame.locator(`.vsw [data-v="${view}"]`).click(); await page.waitForTimeout(300); };
  await frame.locator("#madeD").waitFor();
  await frame.locator("[data-pf=look]").click();
  await frame.locator(".card").first().waitFor();
  ok(say + "the board says that its jobs are made up, and the real list is one press away", w.made.test(await frame.locator("#made").innerText()) && w.real.test(await frame.locator("#madeL a").innerText()) && await out(frame.locator("#madeL a")));
  const jobs = await body.evaluate(async (b) => {
    const open = [], ids = [...b.querySelectorAll(".card")].map((c) => c.dataset.id);
    for (const id of ids) {
      b.querySelector(`.card[data-id="${id}"] .ttl`).click(); await new Promise((done) => setTimeout(done, 60));
      open.push({ id, text: b.querySelector("#dlgb").textContent, links: [...b.querySelectorAll("#dlgb a[href]")].map((a) => a.href) });
      b.querySelector("#xcls").click(); await new Promise((done) => setTimeout(done, 30));
    }
    return open;
  });
  ok(say + "each job says that it is made up, and has no link to a posting or to a company", jobs.length === 8 && jobs.every((j) => w.job.test(j.text) && !j.links.length && /^sample-\d+$/.test(j.id) && / Example/.test(j.text)), jobs.map((j) => [j.id, w.job.test(j.text), j.links]));

  // A person uses the board: a star, a stage, a note, and the example CV with a version for one job.
  await frame.locator('.card[data-id="sample-3"] .ttl').click();
  await frame.locator("#nt").fill("Ask Ana"); await frame.locator("#starB").click(); await frame.locator('#dlg [data-to="applied"]').click(); await frame.locator("#xcls").click();
  await go("cv");
  const cv = frame.frameLocator('iframe[src^="cv.html"]');
  await cv.locator('[data-act="demo"]').first().click();
  await go("board");
  await frame.locator('.card[data-id="sample-3"] .ttl').click(); await frame.locator("#tailorB").click();
  await cv.locator('[data-act="ai"]').waitFor();

  // Each button that needs Claude, in each view and each of its parts.
  const wrong = [], seen = new Set();
  const press = async (view, part) => {
    const inside = frame.frameLocator(`iframe[src^="${view}.html"]`), all = inside.locator(NEEDS).filter({ visible: true }), n = await all.count();
    if (n && !w.away.test(await inside.locator("#away").innerText().catch(() => ""))) wrong.push(`${part}: nothing says where they lead`);
    for (let i = 0; i < n; i++) {
      const b = all.nth(i), name = await b.innerText(), sign = await b.evaluate((e) => e.id || e.dataset.act);
      if (!name.trim().endsWith("↗") || await b.isDisabled()) { wrong.push(`${part}: ${name}`); continue; }
      if (seen.has(sign)) continue;
      seen.add(sign);
      const [tab] = await Promise.all([context.waitForEvent("page", { timeout: 4000 }), b.click()]).catch(() => [null]);
      if (!tab) { wrong.push(`${part}: ${name} does nothing`); continue; }
      await tab.waitForURL(/claude\.ai/); if (new URL(tab.url()).hash !== "#site--job-funnel") wrong.push(`${part}: ${tab.url()}`);
      await tab.close();
    }
  };
  for (const [view, parts] of [["cv", ["import", "experience", "tailor", "review"]], ["coach", ["studio", "stories", "history"]], ["compass", [""]], ["grow", [""]]]) {
    await go(view);
    const inside = frame.frameLocator(`iframe[src^="${view}.html"]`);
    await inside.locator("main").waitFor();
    for (const part of parts) {
      if (part) { await inside.locator("body").evaluate((b, p) => { b.ownerDocument.defaultView.location.hash = p; }, part); await page.waitForTimeout(250); }
      await page.waitForTimeout(250);
      await press(view, `${view} ${part}`);
    }
  }
  ok(say + "each button that needs Claude says that it leaves, and leads to claude.ai", !wrong.length && seen.size >= 7, [wrong, [...seen]]);

  // A choice of the Compass has the name of a button of the CV view. It is a choice, so it stays here.
  await go("compass");
  const chip = frame.frameLocator('iframe[src^="compass.html"]').locator('.chip[data-act="ai"]'), before = await chip.getAttribute("aria-label");
  await chip.click();
  ok(say + "a choice of the Compass changes here", await chip.getAttribute("aria-label") !== before && !(await chip.innerText()).includes("↗") && context.pages().length === 1, before);

  await go("board");
  const kept = await page.evaluate(() => ["stage", "star", "notes"].map((k) => JSON.parse(localStorage.getItem(`job-funnel/jf-${k}`) || "{}")["sample-3"]));
  ok(say + "a stage, a star and a note stay in this browser", kept[0] === "applied" && Boolean(kept[1]) && kept[2] === "Ask Ana", kept);
  await frame.locator("#moreB").click(); await frame.locator("#mvB").click();
  const [file] = await Promise.all([page.waitForEvent("download"), frame.locator("#mvSave").click()]), text = fs.readFileSync(await file.path(), "utf8"), data = JSON.parse(text);
  ok(say + "the backup has the whole board", data.app === "job-funnel" && JSON.parse(data.store["jf-stage"])["sample-3"] === "applied" && JSON.parse(data.store["jf-notes"])["sample-3"] === "Ask Ana" && /Jordan/.test(data.store["jf-cvrec"] || ""), Object.keys(data.store));
  const line = await frame.locator("#made").innerText(), offers = await body.evaluate((b) => [b.textContent.replace(/\s+/g, " "), b.querySelectorAll("#made button").length, b.querySelector("#mvD").hidden]);
  ok(say + "one line says that the board stays in this browser, and nothing offers to take it along", w.stays.test(line) && !w.moves.test(offers[0]) && !offers[1] && offers[2], [line, offers.slice(1), offers[0].match(w.moves)]);
  await frame.locator("#moreB").click(); await frame.locator("#cvB").click();
  await frame.locator("#cvf").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: onePage() });
  await frame.locator("#cvst", { hasText: /\d{3}/ }).waitFor().catch(() => {});
  ok(say + "the board reads a CV in a PDF", /\b8\d\d\b/.test(await frame.locator("#cvst").innerText()), await frame.locator("#cvst").innerText());
  ok(say + "no error", !errors.length, errors);
  await context.close();

  const back = await start("job-funnel", SAVED);
  await back.frame.locator(".card").first().waitFor({ state: "attached" });
  const now = await back.page.evaluate(() => ({ ...localStorage })), lost = Object.keys(SAVED).filter((k) => now[k] !== SAVED[k]), card = await back.frame.locator('.card[data-id="sample-3"]').count();
  ok(say + "a board that was saved here before opens as it was", card === 1 && !lost.length && !back.errors.length, [card, lost, back.errors]);
  await back.context.close();
};
