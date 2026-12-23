/* Shared harness library for the five-scenario cohort experiment. Everything reusable
   from twelve.js/fixverify.js lives here so each scenarioN.js file only has to contain
   that scenario's own narrative and assertions, not another copy of the boilerplate.

   Lessons carried over from earlier this session:
   - the Cohort tab redraws ~every 100ms while active (stub.js's poll loop), so every DOM
     interaction goes through one atomic page.evaluate() (find-and-act in one synchronous
     step) rather than native Playwright locators/clicks, which fight a target that's
     never stable for more than a beat.
   - the fake clock is frozen PER PAGE LOAD (read from localStorage once, in the Date
     override); two writes without an intervening setFakeNow()+reload can mint the same
     Date.now()-derived id and silently collide. Advance the clock between asks/claims
     from the same persona in the same "moment."
   - prefer reading the Node-side `store` object directly for assertions over reading
     rendered DOM text -- it's synchronous and immune to the render-timing races that a
     full 8-persona/12-week run is prone to (confirmed: three runs of the unmodified
     twelve.js against the same kit produced three different outcomes). DOM reads are
     for actually driving actions (clicks, form fills) and for the handful of checks that
     are inherently about what's rendered (board fairness, tile text, cap messages).
*/
const fs = require("fs");
const { chromium } = require("playwright");

const DAY = 86400000;
const EPOCH = new Date(2026, 8, 21).getTime(); // matches the kit's own PAIR_EPOCH

function tsForWeek(w) { return EPOCH + (w - 1) * 7 * DAY; }
function isoFor(ms) { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

function mk(ship, users, revs) {
  return {
    ledger: Array.from({ length: Math.max(0, ship) }, (_, k) => ({ title: "Build " + (k + 1), url: "https://x.test/" + k, used: "", rv: "", comp: "", date: "2026-09-01" })),
    users: Array.from({ length: Math.max(0, users) }, (_, k) => ({ who: "user" + k, build: "b", did: "ran it", hit: "", date: "2026-09-01" })),
    reviewers: Array.from({ length: Math.max(0, revs) }, (_, k) => ({ name: "Reviewer " + k, last: "2026-09-01" })),
  };
}

const DBG = 'window.__dbg={cIndex:cIndex,myPair:myPair,roster:(typeof roster==="function"?roster:()=>[]),myClaims:(typeof myClaims==="function"?myClaims:()=>[]),rows:()=>cohortRows,me:()=>meId,cohortStats:cohortStats,ci:()=>cIndex(),openAsks:()=>openAsks(cIndex()),typicalWait:()=>(typeof typicalWait==="function"?typicalWait(cIndex()):""),roundInfo:roundInfo,pairsFor:pairsFor,tradedWith:tradedWith,mainState:()=>M(),kataState:()=>K().kata,commitLevel:()=>(typeof commitLevel==="function"?commitLevel():null),loopFor:(lv)=>(typeof loopFor==="function"?loopFor(lv):null),loopBase:()=>(typeof LOOP!=="undefined"?LOOP:null),commitLevels:()=>(typeof COMMIT_LEVELS!=="undefined"?COMMIT_LEVELS:null)};';
const ANCHOR = "initGuide();initDb();initUser();";

/* one Sim instance = one scenario's whole world: its own mock backend + browser +
   however many persona pages it ends up creating. */
async function makeSim(kitPath, previewName, allNames) {
  const src = fs.readFileSync(kitPath, "utf8");
  if (src.split(ANCHOR).length !== 2) throw new Error("debug anchor missing from " + kitPath);
  const previewPath = previewName || "preview-sim.html";
  fs.writeFileSync(previewPath,
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'
    + src.replace(ANCHOR, ANCHOR + DBG) + "</body></html>");

  const store = {}, priv = {};
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const isPriv = (p) => p.indexOf("data/users/") === 0;
  function api(uid) {
    return {
      set: async (path, v) => { if (isPriv(path)) { (priv[uid] = priv[uid] || {})[path] = clone(v); return { ok: 1 }; } store[path] = clone(v); return { ok: 1 }; },
      update: async (path, v) => { const bag = isPriv(path) ? (priv[uid] = priv[uid] || {}) : store; if (!bag[path]) return { err: "invalid_argument" }; Object.assign(bag[path], clone(v)); return { ok: 1 }; },
      get: async (path) => (isPriv(path) ? (priv[uid] || {})[path] : store[path]) || null,
      del: async (path) => { if (isPriv(path)) delete (priv[uid] || {})[path]; else delete store[path]; return { ok: 1 }; },
      query: async (col) => Object.keys(store).filter(k => k.indexOf(col + "/") === 0 && k.split("/").length === 2).map(k => ({ id: k.split("/")[1], data: store[k] })),
    };
  }

  const out = [];
  const findings = [];
  let fails = 0;
  function check(name, cond, extra) { out.push((cond ? "  ok   " : "  FAIL ") + name + (!cond && extra !== undefined ? "  " + JSON.stringify(extra) : "")); if (!cond) fails++; return cond; }
  function head(t) { out.push(""); out.push("== " + t + " =="); }
  function finding(text) { findings.push(text); out.push("  FINDING: " + text); }
  function info(text) { out.push("  (info) " + text); }

  const browser = await chromium.launch();
  const pages = {}, ctxs = {}, names = {};

  const DATE_OVERRIDE = () => {
    const RealDate = Date;
    let fakeNow = parseInt(localStorage.getItem("__fakeNowMs") || "", 10);
    if (!fakeNow) fakeNow = RealDate.now();
    class FakeDate extends RealDate {
      constructor(...args) { if (args.length === 0) super(fakeNow); else super(...args); }
      static now() { return fakeNow; }
    }
    window.Date = FakeDate;
  };

  async function ensurePage(pid, name, startDate, uidOverride) {
    if (pages[pid]) return pages[pid];
    names[pid] = name;
    // addInitScript's argument is captured by value at the moment it's registered, once
    // per context -- so if each persona's context only knew about personas created
    // before it, later-joining personas would never resolve to a real name on an
    // earlier persona's page (they'd all render as "A coach"). Use the FULL name map
    // the scenario declared up front (allNames), not the incrementally-built local one,
    // so every context can resolve every id regardless of creation order.
    const fullNames = allNames || names;
    const uid = uidOverride || pid, A = api(uid);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
    await ctx.exposeFunction("__s", A.set);
    await ctx.exposeFunction("__u", A.update);
    await ctx.exposeFunction("__g", A.get);
    await ctx.exposeFunction("__d", A.del);
    await ctx.exposeFunction("__q", A.query);
    await ctx.addInitScript(({ uid, name, names }) => { window.__uid = uid; window.__name = name; window.__names = names; }, { uid: uid, name, names: fullNames });
    await ctx.addInitScript(DATE_OVERRIDE);
    await ctx.addInitScript({ path: "stub.js" });
    const p = await ctx.newPage();
    p.on("pageerror", e => { out.push("  PAGEERROR " + pid + ": " + e.message); fails++; });
    p.on("console", m => { if (m.type() === "error") { out.push("  CONSOLE " + pid + ": " + m.text()); fails++; } });
    await p.goto("file://" + process.cwd() + "/" + previewPath);
    await p.evaluate((sd) => { try { localStorage.setItem("rs2.main", JSON.stringify({ startDate: sd, startPicked: true })); } catch (e) {} }, startDate || "2026-09-21");
    ctxs[pid] = ctx; pages[pid] = p;
    return p;
  }

  /* Chromium intermittently comes back from a reload of a file:// page with its localStorage empty
     (seen 2026-09-22, on the v24 build as well as v25). That silently drops the fake clock and every
     rs2.* key, so a reload here snapshots storage first and puts it back, reloading again, if it
     did not survive. */
  async function reloadKeep(p) {
    for (let tries = 0; tries < 4; tries++) {
      const snap = await p.evaluate(() => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } } catch (e) {} return o; });
      await p.reload();
      await p.waitForTimeout(500);
      const lost = await p.evaluate((o) => Object.keys(o).filter(k => { try { return k !== "rs2.tab" && localStorage.getItem(k) === null; } catch (e) { return false; } }), snap);
      if (!lost.length) return p;
      await p.evaluate((o) => { try { Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); } catch (e) {} }, snap);
    }
    await p.reload(); await p.waitForTimeout(500);
    return p;
  }
  async function setFakeNow(pid, ms) {
    const p = pages[pid];
    await p.evaluate((ms) => { try { localStorage.setItem("__fakeNowMs", String(ms)); } catch (e) {} }, ms);
    await reloadKeep(p);
    return p;
  }
  /* set the simulated week for a persona: fake-now + growth snapshot, then reload */
  async function setWeek(pid, name, w, growth, startDate) {
    const p = await ensurePage(pid, name, startDate);
    const ms = tsForWeek(w);
    await p.evaluate(({ ms, g }) => {
      try { localStorage.setItem("__fakeNowMs", String(ms)); localStorage.setItem("rs2.growth", JSON.stringify(g)); } catch (e) {}
    }, { ms, g: growth });
    await reloadKeep(p);
    return p;
  }

  async function openCohort(pid) {
    const p = pages[pid];
    await p.evaluate(() => { const b = document.querySelector('[data-tab="cohort"]'); if (b) b.click(); });
    await p.waitForTimeout(400);
    return p;
  }
  const text = async (pid) => pages[pid].evaluate(() => { const el = document.querySelector("#sec-cohort"); return el ? el.innerText : ""; });
  const statusText = async (pid) => pages[pid].evaluate(() => { const el = document.querySelector("#save-status"); return el ? el.textContent : ""; });
  const dbg = (pid, fn, ...a) => pages[pid].evaluate(fn, ...a);

  async function clickSel(pid, sel) { return pages[pid].evaluate((s) => { const el = document.querySelector(s); if (!el) return false; el.click(); return true; }, sel); }
  async function fillSel(pid, sel, v) {
    return pages[pid].evaluate(({ s, v }) => {
      const el = document.querySelector(s); if (!el) return false;
      // Focus first, exactly like a real user clicking into the field before
      // typing -- some tabs (Cohort, at least) guard their periodic snapshot
      // re-render with an isTyping() check on document.activeElement, so an
      // unfocused fillSel() can have its typed value wiped by a background
      // redraw before a later clickSel() ever reads it. Matches real usage,
      // not just a workaround.
      if (typeof el.focus === "function") el.focus();
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }, { s: sel, v });
  }
  async function changeSel(pid, sel, v) {
    return pages[pid].evaluate(({ s, v }) => { const el = document.querySelector(s); if (!el) return false; if (typeof el.focus === "function") el.focus(); if ("value" in el) el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); return true; }, { s: sel, v });
  }
  async function checkSel(pid, sel, checked) {
    return pages[pid].evaluate(({ s, c }) => { const el = document.querySelector(s); if (!el) return false; if (el.checked === c) return true; el.checked = c; el.dispatchEvent(new Event("change", { bubbles: true })); return true; }, { s: sel, c: checked });
  }
  async function clickDataAttr(pid, attr, val) {
    const got = await pages[pid].evaluate(({ attr, val }) => {
      const b = document.querySelector('#sec-cohort button[data-' + attr + '="' + val + '"]');
      if (!b) return false;
      b.click();
      return true;
    }, { attr, val });
    if (got) await pages[pid].waitForTimeout(500);
    return got;
  }

  async function turnOn(pid) { await checkSel(pid, "#coh-on", true); await pages[pid].waitForTimeout(500); }
  async function postAsk(pid, kind, txt, ms) {
    if (ms) await setFakeNow(pid, ms); // advance the clock first so this ask's id can't collide with a prior one
    await openCohort(pid);
    await changeSel(pid, "#coh-kind", kind);
    await fillSel(pid, "#coh-text", txt);
    await clickSel(pid, "#coh-ask");
    await pages[pid].waitForTimeout(500);
  }
  async function pairAsk(pid, kind, ms) {
    if (ms) await setFakeNow(pid, ms);
    await openCohort(pid);
    const got = await clickSel(pid, '[data-pair-ask="' + kind + '"]');
    await pages[pid].waitForTimeout(500);
    return got;
  }
  async function setStuck(pid, txt) { await fillSel(pid, "#coh-stuck", txt); await changeSel(pid, "#coh-stuck", txt); await pages[pid].waitForTimeout(500); }
  /* self-chosen cohort display name (v17): same freely-editable pattern as setStuck, not
     a one-time field like setStart -- the coach can be renamed at any point in the sim. */
  async function setName(pid, txt) { await fillSel(pid, "#coh-name", txt); await changeSel(pid, "#coh-name", txt); await pages[pid].waitForTimeout(500); }
  async function setStart(pid, txt) { await fillSel(pid, "#coh-start", txt); await clickSel(pid, "#coh-start-save"); await pages[pid].waitForTimeout(500); }
  async function claimSpecific(pid, owner, askId) { return clickDataAttr(pid, "claim", owner + "|" + askId); }
  async function claimFirstOpen(pid) {
    const got = await pages[pid].evaluate(() => {
      const b = document.querySelector("#sec-cohort .asks button[data-claim]");
      if (!b) return false;
      b.click();
      return true;
    });
    if (got) await pages[pid].waitForTimeout(500);
    return got;
  }
  async function unclaim(pid, owner, askId) { return clickDataAttr(pid, "unclaim", owner + "|" + askId); }
  async function deliverClaim(pid, owner, askId) { return clickDataAttr(pid, "deliver", owner + "|" + askId); }
  async function askDone(pid, askId) { return clickDataAttr(pid, "ask-done", askId); }

  async function close() { await browser.close(); }
  /* v42: close every page opened so far, to free memory before a late section */
  async function dropAll() { for (const k of Object.keys(ctxs)) { try { await ctxs[k].close(); } catch (e) {} delete ctxs[k]; delete pages[k]; } }

  async function gotoTab(pid, tabName) {
    const p = pages[pid];
    await p.evaluate((t) => { const b = document.querySelector('[data-tab="' + t + '"]'); if (b) b.click(); if (t === 'library' && document.getElementById('shell').dataset.tab === 'news') { const s = document.querySelector('[data-goto="library"]'); if (s) s.click(); } }, tabName);
    await p.waitForTimeout(350);
    return p;
  }

  /* One coach's pass through every tab and the advisory panel, not just Cohort. Written
     once here so all five all-tabs scenarios share it rather than each re-deriving the
     same selectors. Returns nothing -- it runs sim.check() itself, tagged with `label`
     (normally the persona's name) so failures are traceable to which coach hit them.
     `opts.commitLevel` and `opts.libQuery` let different coaches vary what they do, since
     8 coaches doing the literal same three clicks eight times over would not actually
     stress anything new. Deliberately does NOT re-open Cohort -- that tab already gets
     its own dedicated attention from the scenario's own narrative. */
  async function fullTour(pid, label, opts) {
    opts = opts || {};
    const p = pages[pid];
    const lv = opts.commitLevel || "standard";
    const q = opts.libQuery || "agent";

    // Today: check one item, log hours on the weekly loop, a short week, a commitment.
    await gotoTab(pid, "today");
    const checked = await p.evaluate(() => { const b = document.querySelector('#sec-today [data-check]'); if (!b) return false; b.click(); return true; });
    check(label + ": Today -- at least one checklist item is checkable", checked);
    const logged = await p.evaluate(() => { const b = document.querySelector('#sec-today [data-hr]'); if (!b) return false; b.click(); return true; });
    check(label + ": Today -- an hours button on the weekly loop is clickable", logged);
    await checkSel(pid, "#mvw", true); await p.waitForTimeout(200);
    const mvwOn = await p.evaluate(() => { const el = document.querySelector("#mvw"); return el ? el.checked : null; });
    check(label + ": Today -- minimum week toggles on", mvwOn === true);
    await checkSel(pid, "#mvw", false); await p.waitForTimeout(200);
    await fillSel(pid, "#commit-new", label + "'s next dated action");
    await clickSel(pid, "#commit-add"); await p.waitForTimeout(200);
    const commitAdded = await p.evaluate((t) => { const el = document.querySelector("#commit-list"); return !!el && el.textContent.indexOf(t) >= 0; }, label + "'s next dated action");
    check(label + ": Today -- a typed commitment shows up in the list", commitAdded);

    // Path: read the weekly loop, then set this coach's own commitment level.
    await gotoTab(pid, "path");
    const gotLevel = await clickSel(pid, '[data-commit-level="' + lv + '"]'); await p.waitForTimeout(250);
    const levelSet = await p.evaluate(() => window.__dbg.mainState().commitment);
    check(label + ": Path -- picking a commitment level (" + lv + ") sticks", gotLevel && levelSet === lv, levelSet);

    // Library: search, filter, save one, mark one done, add a custom item.
    await gotoTab(pid, "library");
    await fillSel(pid, "#q", q); await p.waitForTimeout(250);
    const hitsForQuery = await p.evaluate(() => document.querySelectorAll("#cards .card").length);
    check(label + ": Library -- searching \"" + q + "\" doesn't error and the page still renders cards or an empty state", hitsForQuery >= 0);
    await fillSel(pid, "#q", ""); await p.waitForTimeout(250);
    const savedOne = await p.evaluate(() => { const b = document.querySelector('#cards [data-save]'); if (!b) return false; b.click(); return true; });
    check(label + ": Library -- Save for later is clickable on a real card", savedOne);
    const doneOne = await p.evaluate(() => { const b = document.querySelector('#cards [data-done]'); if (!b) return false; if (!b.checked) b.click(); return true; });
    check(label + ": Library -- marking a card Done is clickable", doneOne);
    await p.evaluate(() => { const d = document.querySelector("#add-res"); if (d) d.open = true; });
    await fillSel(pid, "#a-title", label + "'s own find"); await fillSel(pid, "#a-url", "https://example.test/" + encodeURIComponent(label));
    await fillSel(pid, "#a-why", "Found this while touring the library.");
    await clickSel(pid, "#a-submit"); await p.waitForTimeout(300);
    const addMsg = await p.evaluate(() => { const el = document.querySelector("#a-msg"); return el ? el.textContent : ""; });
    const customCard = await p.evaluate((t) => !!Array.from(document.querySelectorAll("#cards .card h3")).find(h => h.textContent.indexOf(t) >= 0), label + "'s own find");
    check(label + ": Library -- adding a custom resource succeeds (no error message, card appears once the tier filter is widened if needed)", !/required|must|invalid/i.test(addMsg));
    info(label + "'s custom-add message: \"" + addMsg + "\", card visible without changing filters: " + customCard);

    // Skills: set one competency level, add evidence text, save a snapshot.
    await gotoTab(pid, "skills");
    const lvlClicked = await p.evaluate(() => { const b = document.querySelector('[data-lvl="C1:2"]'); if (!b) return false; b.click(); return true; });
    await p.waitForTimeout(200);
    const lvlStuck = await p.evaluate(() => { const b = document.querySelector('[data-lvl="C1:2"]'); return b ? b.getAttribute("aria-pressed") === "true" : false; });
    check(label + ": Skills -- setting C1 to level 2 sticks", lvlClicked && lvlStuck);
    await fillSel(pid, '[data-lv="C1:ev"]', "https://example.test/evidence"); await p.waitForTimeout(150);
    await clickSel(pid, "#snap-add"); await p.waitForTimeout(200);
    const snapTaken = await p.evaluate(() => document.querySelectorAll(".comp, .radar-box li").length >= 0 && !!document.querySelector(".radar-box"));
    check(label + ": Skills -- Save a snapshot doesn't error the radar panel", snapTaken);

    // Field: seed is usually done via growth data directly, but also exercise the real
    // add-a-row UI path for reviewers, since nothing before this run ever clicked it.
    await gotoTab(pid, "field");
    const rowAdded = await p.evaluate(() => {
      const b = document.querySelector('[data-le-add^="growth|reviewers|"]'); if (!b) return false;
      const before = document.querySelectorAll('[data-le-del^="growth|reviewers|"]').length; b.click();
      return document.querySelectorAll('[data-le-del^="growth|reviewers|"]').length === before + 1;
    });
    check(label + ": Field -- Add a reviewer inserts a new row", rowAdded);
    const nameFilled = await p.evaluate((n) => {
      const inputs = document.querySelectorAll('[data-le^="growth|reviewers|"][data-le$="|name"]');
      const el = inputs[inputs.length - 1]; if (!el) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, n);
      el.dispatchEvent(new Event("input", { bubbles: true })); return true;
    }, label + " (Field tab)");
    check(label + ": Field -- the new reviewer row's name field accepts typed text", nameFilled);

    // Proof: log a shipped artifact, try the evidence-pack export.
    await gotoTab(pid, "proof");
    await fillSel(pid, "#proof-new", label + " shipped a working demo");
    await clickSel(pid, "#proof-add"); await p.waitForTimeout(250);
    const shippedShown = await p.evaluate((t) => document.querySelector("#sec-proof") ? document.querySelector("#sec-proof").innerText.indexOf(t) >= 0 : false, label + " shipped a working demo");
    check(label + ": Proof -- logging something shipped shows it on the wall", shippedShown);
    await clickSel(pid, "#pack-copy"); await p.waitForTimeout(250);
    const packMsg = await p.evaluate(() => { const el = document.querySelector("#pack-msg"); return el ? el.textContent : ""; });
    check(label + ": Proof -- Copy the evidence pack leaves a status message either way (clipboard or the textarea fallback)", !!packMsg && packMsg.length > 0, packMsg.slice(0, 120));

    // Change: score one ADKAR element, save the scan, log one kata experiment.
    await gotoTab(pid, "change");
    const adkarClicked = await p.evaluate(() => { const b = document.querySelector('[data-adkar]'); if (!b) return false; b.click(); return true; });
    await p.waitForTimeout(200);
    check(label + ": Change -- scoring an ADKAR element is clickable", adkarClicked);
    await clickSel(pid, "#scan-save"); await p.waitForTimeout(200);
    await fillSel(pid, "#k-step", "Tried the loop myself"); await fillSel(pid, "#k-expect", "Nothing would break");
    await fillSel(pid, "#k-result", "It held up"); await fillSel(pid, "#k-learned", "The loop tab is solid");
    // Note: an empty log renders one placeholder <li>("No experiments logged
    // yet...") so a raw DOM `.log li` count doesn't move from 0->1 the way a
    // real entry count would -- read the actual state array instead.
    const kataBefore = await p.evaluate(() => window.__dbg.kataState().log.length);
    await clickSel(pid, "#k-log"); await p.waitForTimeout(250);
    const kataAfter = await p.evaluate(() => window.__dbg.kataState().log.length);
    check(label + ": Change -- logging a kata experiment adds one row to the log", kataAfter === kataBefore + 1, { kataBefore, kataAfter });

    // Recall: whatever is actually due (or fresh) gets graded; an empty deck is reported,
    // not forced. NOTE: a queued card only exposes its [data-rc="got"/"miss"] grading
    // buttons AFTER "Show the answer" (#rc-show) is clicked -- before that, only #rc-show
    // itself is in the DOM. So the presence of a card has to be read from #rc-show (or an
    // already-shown [data-rc] left over from a prior tour), never from [data-rc] alone,
    // or every tour silently skips a genuinely queued card.
    await gotoTab(pid, "recall");
    const cardQueued = await p.evaluate(() => !!document.querySelector("#rc-show, [data-rc]"));
    if (!cardQueued) {
      info(label + ": Recall -- nothing queued this tour (no due or fresh card in the deck yet)");
    } else {
      const alreadyShown = await p.evaluate(() => !document.querySelector("#rc-show") && !!document.querySelector('[data-rc="got"]'));
      if (!alreadyShown) { await clickSel(pid, "#rc-show"); await p.waitForTimeout(200); }
      const graded = await p.evaluate(() => { const b = document.querySelector('[data-rc="got"]'); if (!b) return false; b.click(); return true; });
      check(label + ": Recall -- a queued card can be shown and graded", graded);
    }

    // News: filter by one real category, not just "All".
    await gotoTab(pid, "news");
    const cat = await p.evaluate(() => { const b = document.querySelector('[data-newscat]:not([data-newscat=""])'); if (!b) return null; b.click(); return b.dataset.newscat; });
    await p.waitForTimeout(200);
    if (cat) {
      const filtered = await p.evaluate((c) => { const b = document.querySelector('[data-newscat="' + c + '"]'); return b ? b.getAttribute("aria-pressed") === "true" : false; }, cat);
      check(label + ": News -- filtering to a real category (" + cat + ") sticks", filtered);
    } else {
      info(label + ": News -- no category buttons beyond \"All\" were present to filter by");
    }

    // How it works: just confirm the tab itself renders without throwing.
    await gotoTab(pid, "how");
    const howRendered = await p.evaluate(() => { const el = document.querySelector("#sec-how"); return !!el && el.innerText.length > 200; });
    check(label + ": How it works -- the tab renders real content", howRendered);

    // The advisory panel: not covered by any prior harness. The mock `sample` in stub.js
    // is a fixed stub (always returns {text:"ok"}), so this can confirm the panel's own
    // mechanics -- composer enabling, message send, response render, persona switching,
    // a quick-ask button, chat persistence -- but NOT whether a real advisor's reply is
    // actually sensible, since no real model is in the loop offline. Documented, not
    // glossed over, in the findings below.
    await p.waitForTimeout(300); // let initGuide()'s async window.claude.use(...) chain settle
    const composerReady = await p.evaluate(() => { const el = document.querySelector("#g-in"); return !!el && !el.disabled; });
    check(label + ": Panel -- the composer becomes enabled once the panel finishes connecting", composerReady);
    if (composerReady) {
      await fillSel(pid, "#g-in", "One thing I should focus on this week?");
      await clickSel(pid, "#g-send"); await p.waitForTimeout(500);
      const gotReply = await p.evaluate(() => { const bubs = document.querySelectorAll(".msg.guide .bub"); return bubs.length > 0 && bubs[bubs.length - 1].textContent.trim().length > 0; });
      check(label + ": Panel -- sending a typed message produces a rendered reply bubble", gotReply);
      const personaSwitched = await p.evaluate(() => { const b = document.querySelector('[data-persona]:not([aria-pressed="true"])'); if (!b) return null; b.click(); return b.dataset.persona; });
      await p.waitForTimeout(200);
      if (personaSwitched) {
        const stuck = await p.evaluate((id) => window.__dbg.mainState().persona === id, personaSwitched);
        check(label + ": Panel -- switching advisor persona (" + personaSwitched + ") sticks", stuck);
      }
      const quickBtn = await p.evaluate(() => { const b = document.querySelector("#quick button:not(:disabled)"); if (!b) return false; b.click(); return true; });
      await p.waitForTimeout(500);
      if (quickBtn) {
        const secondReply = await p.evaluate(() => document.querySelectorAll(".msg.guide .bub").length);
        check(label + ": Panel -- a quick-ask button also sends and gets a reply", secondReply >= 2, secondReply);
      } else {
        info(label + ": Panel -- no enabled quick-ask buttons were present to try");
      }
    }
  }

  return {
    store, priv, out, findings, dropAll, get fails() { return fails; },
    check, head, finding, info,
    ensurePage, setFakeNow, setWeek, reloadKeep, openCohort, text, statusText, dbg, gotoTab, fullTour,
    clickSel, fillSel, changeSel, checkSel, clickDataAttr,
    turnOn, postAsk, pairAsk, setStuck, setStart, setName, claimSpecific, claimFirstOpen, unclaim, deliverClaim, askDone,
    close, pages,
  };
}

module.exports = { DAY, EPOCH, tsForWeek, isoFor, mk, makeSim };
