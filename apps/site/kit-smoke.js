// The AI Coach Kit on the site, in Chromium: apps/site/smoke.js runs this, in both languages.
// The plan, the news and the Library work here. Each part that needs Claude says so and leads to the kit on claude.ai. No button does
// nothing, and none moves a plan to the other address. What a person saved here stays as it was.
const fs = require("fs");

const main = (note) => ({ v: 2, startPicked: true, startDate: "2026-10-05", tracks: { ai: { checks2: { 1: { t0: true } }, notes: { 3: note }, hours: {} } }, track: "one" });
// Two plans, as the kit saved them on 1 January 2027, and a copy of before that the view of that day kept.
const SAVED = {
  "reinvention-kit/rs2.goal": "aen", "reinvention-kit/rs2.main": JSON.stringify(main('Ana said "go": año, 50 %, <b>')), "reinvention-kit/rs2.aen-main": JSON.stringify(main("The second plan ✓")),
  "reinvention-kit/rs2.first90": JSON.stringify({ start: "2026-12-01", done: { "0-1": true }, note: "Ask for the map" }), "portfolio/before/reinvention-kit": '{"at":"2027-01-01T22:00:00.000Z","rs2.goal":"ai"}',
};

const WORDS = {
  en: { copy: "Copy the question", week: "Copy a prompt to plan this week", copied: "Question copied", account: /with a Claude account/, along: /What you wrote here stays in this browser/, keeps: /Your plan stays in this browser/, one: /^One quick step/, moves: /Bring (?:a|your) plan|copy of my plan|go along/ },
  es: { copy: "Copiar la pregunta", week: "Copiar un prompt para planificar esta semana", copied: "Pregunta copiada", account: /con una cuenta de Claude/, along: /Lo que escribiste acá queda en este navegador/, keeps: /Tu plan queda en este navegador/, one: /^Un paso rápido/, moves: /Tra(?:er un|é tu) plan|copia de mi plan|no pasa solo/ },
};
const ASKS = "[data-ask-res],[data-ask-week],[data-ask],[data-rc-tutor],[data-ask-news]";
// Each view that can have a button for the advisors, or a list that comes from the files of the repository.
const VIEWS = ["overview", "today", "path", "skills", "library", "news", "proof", "field", "recall", "change", "report", "first90", "side", "how"];

module.exports = async function kitParts({ start, ok, to }) {
  const { context, page, errors, frame, out } = await start("ai-coach-kit"), w = WORDS[to], say = `the AI Coach Kit in ${to}: `;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const body = frame.locator("body"), go = async (view) => { await body.evaluate((b, v) => b.querySelector(`[data-tab="${v}"]`).click(), view); await page.waitForTimeout(150); };
  await frame.locator("html.is-away #guide.away").waitFor({ state: "attached" });

  // Today is the first view for a browser that a script drives. It has one step, and the sentence above it says one.
  const lede = await frame.locator(".wl-lede").innerText(), steps = await frame.locator(".wl-steps li").filter({ visible: true }).count();
  ok(say + "the welcome asks for the first Monday only, and says so", steps === 1 && w.one.test(lede), [steps, lede]);
  await go("overview");
  ok(say + "the Overview says in one line that the plan stays in this browser", await frame.locator("#sec-overview .kept").count() === 1 && w.keeps.test(await frame.locator("#sec-overview .kept").innerText()));
  // Every button for the advisors, in every view: its name says that it copies, and a press says that it did, with the way to claude.ai.
  const wrong = [], kinds = new Set();
  for (const view of VIEWS) {
    await go(view);
    await body.evaluate((b) => b.querySelectorAll("main section:not([hidden]) details").forEach((d) => { d.open = true; }));
    await page.waitForTimeout(60);
    const names = await body.evaluate((b, s) => [...b.querySelectorAll(`main section:not([hidden]) :is(${s})`)].filter((e) => e.checkVisibility()).map((e) => e.textContent.trim()), ASKS);
    wrong.push(...names.filter((n) => n !== w.copy && n !== w.week).map((n) => `${view}: ${n}`));
    if (!names.length) continue;
    kinds.add(view);
    const button = frame.locator(`main section:not([hidden]) :is(${ASKS})`).filter({ visible: true }).first();
    await button.click();
    const beside = button.locator("xpath=following-sibling::*[1][contains(@class,'ask-go')]");
    await beside.waitFor({ timeout: 3000 }).catch(() => wrong.push(`${view}: nothing happened`));
    const text = await page.evaluate(() => navigator.clipboard.readText()), href = await beside.getAttribute("href").catch(() => "");
    if (!text.includes("AI Coach Kit") || (await button.innerText()).trim() !== w.copied || !/^https:\/\/claude\.ai\/.*#site--ai-coach-kit$/.test(href)) wrong.push(`${view}: ${text.slice(0, 60)} ${href}`);
  }
  ok(say + "each button for the advisors copies its question, says so, and shows the way to claude.ai", !wrong.length && kinds.size >= 6, [wrong, [...kinds]]);
  // A filter draws the cards again, and the names of the buttons stay right.
  await go("library");
  await frame.locator("#sec-library input[type=search], #sec-library input").first().fill("agents"); await page.waitForTimeout(500);
  const again = await frame.locator("#cards [data-ask-res]").allInnerTexts();
  ok(say + "after a search the buttons keep their names", again.length > 0 && again.every((t) => t.trim() === w.copy), again.slice(0, 3));

  await go("guide");
  const board = frame.locator("#g-away"), words = await board.innerText();
  ok(say + "the page of the advisors says where they are, and that the words here stay here", w.account.test(words) && w.along.test(words) && await frame.locator("#g-in").isHidden() && await frame.locator("#g-send").isHidden(), words);
  const first = await board.locator("a").getAttribute("href");
  await go("careers");
  ok(say + "the advisors and the example roles open on claude.ai", /#site--ai-coach-kit$/.test(first) && await out(frame.locator("#sec-careers .g-go a")), first);

  await go("news");
  const news = await frame.locator("#sec-news article").count();
  ok(say + "the news are here, and no list of the database is offered", news >= 10 && !(await frame.locator("[data-sources]").count()) && !(await body.evaluate((b) => [...b.querySelectorAll("#sec-news a")].some((a) => !/^https:/.test(a.href)))), news);

  const cut = await body.evaluate((b) => { const shown = b.querySelector("#sec-news").textContent, all = b.ownerDocument.defaultView.KIT_CONTENT.news; return all.filter((n) => n.category !== "event" && !shown.includes(n.why)).map((n) => n.id); });
  ok(say + "each note of the news is whole", !cut.length, cut);
  await go("how");
  const how = await frame.locator("#sec-how").innerText();
  ok(say + "How it works names the button as it is here", how.includes(w.copy) && !/Ask the advisory board button|botón Preguntarle/.test(how));

  // With a note the plan is there, and then the file has it.
  await go("first90"); await frame.locator("#f90-note").fill("Ask Ana");
  await go("today");
  ok(say + "the page says where the plan is kept", w.keeps.test(await frame.locator("#sec-today .offline-note").innerText()));
  const words90 = await page.evaluate(() => JSON.parse(localStorage.getItem("reinvention-kit/rs2.first90")).note);
  ok(say + "a note stays in this browser", words90 === "Ask Ana", words90);
  // The backup is the one that the kit had before, and its message does not promise a way back.
  const save = frame.locator('#sec-today [data-file="backup"]');
  const [file] = await Promise.all([page.waitForEvent("download"), save.click()]), saved = JSON.parse(fs.readFileSync(await file.path(), "utf8"));
  ok(say + "the backup of the kit is a file to read", /cannot load this file|no puede cargar este archivo/.test(await frame.locator(".set-msg").innerText()) && saved.kit === "ai-coach-kit-backup" && saved.stores.first90.note === "Ask Ana", [file.suggestedFilename(), Object.keys(saved)]);
  const moves = await body.evaluate((b) => [b.textContent, b.querySelectorAll("[data-bring]").length]);
  ok(say + "nothing offers to move a plan to the other address", !w.moves.test(moves[0].replace(/\s+/g, " ")) && !moves[1], [moves[0].match(w.moves), moves[1]]);
  ok(say + "no error", !errors.length, errors);
  await context.close();

  // The plans of a person who used the kit here before: each part is the same after the kit opens and shows them.
  const back = await start("ai-coach-kit", SAVED);
  await back.frame.locator("html.is-away #guide.away").waitFor({ state: "attached" });
  for (const view of ["overview", "today", "path", "first90"]) { await back.frame.locator("body").evaluate((b, v) => b.querySelector(`[data-tab="${v}"]`).click(), view); await back.page.waitForTimeout(100); }
  const note = await back.frame.locator("#f90-note").inputValue(), now = await back.page.evaluate(() => ({ ...localStorage })), lost = Object.keys(SAVED).filter((k) => now[k] !== SAVED[k]);
  ok(say + "plans that were saved here before open as they were", note === "Ask for the map" && !lost.length && !back.errors.length, [note, lost, back.errors]);
  await back.context.close();
};
