/* Verification for v23: the dark mode toggle. The public page follows the light or dark setting of the device until the toggle is used
   (apps/kit/texts.js). The page of the root build.js opens light. */
const fs = require("fs");
const { makeSim } = require("./simlib");
const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),save:()=>{S.main.save();renderAll();},themeNow:()=>themeNow()};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v23v.html", src.replace(ANCHOR, HOOKS + ANCHOR));
const D = (y, m, d) => new Date(y, m - 1, d, 10, 0, 0).getTime();

(async () => {
  const sim = await makeSim("reinvention-kit.v23v.html", "preview-v23.html", { u1: "Priya" });
  const { check, head, out, close, gotoTab, pages, ensurePage, setFakeNow, dbg } = sim;
  const P = (fn, arg) => dbg("u1", fn, arg);
  const wait = (ms) => pages.u1.waitForTimeout(ms || 300);
  await ensurePage("u1", "Priya", "2026-09-07"); await setFakeNow("u1", D(2026, 9, 23));
  const p = pages.u1;
  const state = () => P(() => { const b = document.querySelector("#theme-tg"); return { kit: document.documentElement.getAttribute("data-kit-theme"), host: document.documentElement.getAttribute("data-theme"), pressed: b.getAttribute("aria-pressed"), title: b.title, bg: getComputedStyle(document.body).backgroundColor, ls: localStorage.getItem("rs2.theme"), now: window.__p.themeNow() }; });
  const LIGHT = "rgb(247, 248, 249)", DARK = "rgb(22, 22, 24)";
  const clickT = async () => { await P(() => document.querySelector("#theme-tg").click()); await wait(200); };

  head("A. The button");
  const a1 = await P(() => { const b = document.querySelector("#theme-tg"), r = b.getBoundingClientRect(), top = document.querySelector(".top").getBoundingClientRect(), when = document.querySelector("#when").getBoundingClientRect();
    return { inTop: !!b.closest(".top-in"), vis: r.width >= 32 && r.height >= 32 && r.right <= innerWidth && r.bottom <= top.bottom, rightOfWhen: r.left >= when.right, label: b.getAttribute("aria-label"), focusable: b.tabIndex >= 0, type: b.type, icons: b.querySelectorAll("svg").length }; });
  check("a 32 px button sits at the right end of the top bar, labelled 'Dark mode', keyboard-reachable", a1.inTop && a1.vis && a1.rightOfWhen && a1.label === "Dark mode" && a1.focusable && a1.type === "button" && a1.icons === 2, a1);

  head("B. With no choice made, the page follows the device, whatever the host says");
  await p.emulateMedia({ colorScheme: "light" }); await wait();
  let s = await state();
  check("light device: light page, button not pressed, offers dark", s.kit === "light" && s.bg === LIGHT && s.pressed === "false" && s.title === "Switch to dark mode", s);
  await p.emulateMedia({ colorScheme: "dark" }); await wait();
  s = await state();
  check("dark device: a dark page, button pressed, offers light, and no choice is saved", s.kit === "dark" && s.bg === DARK && s.pressed === "true" && s.title === "Switch to light mode" && s.ls === null, s);
  await p.emulateMedia({ colorScheme: "light" }); await P(() => document.documentElement.setAttribute("data-theme", "dark")); await wait();
  s = await state();
  check("a host stamp of dark does not turn the page dark either", s.bg === LIGHT && s.pressed === "false" && s.now === "light", s);
  await P(() => document.documentElement.removeAttribute("data-theme")); await wait();

  head("C. The toggle turns dark mode on, and is remembered");
  await clickT(); s = await state(); // the device is light here
  check("one click gives a dark page and saves 'dark'", s.kit === "dark" && s.bg === DARK && s.pressed === "true" && s.ls === "dark", s);
  await p.reload(); await wait(600); s = await state();
  check("after a reload the page is still dark", s.kit === "dark" && s.bg === DARK && s.pressed === "true", s);
  const early = await P(() => !!document.querySelector("script#theme-early") && document.querySelector("script#theme-early").compareDocumentPosition(document.querySelector("script#app")) === Node.DOCUMENT_POSITION_FOLLOWING);
  check("the saved choice is applied by a tiny script before the page's content, so there is no flash", early);
  await p.emulateMedia({ colorScheme: "dark" }); await wait();
  await clickT(); s = await state();
  check("a second click goes back to light and saves 'light', also on a dark device", s.kit === "light" && s.bg === LIGHT && s.pressed === "false" && s.ls === "light", s);
  await clickT();
  await p.emulateMedia({ colorScheme: "light" }); await P(() => document.documentElement.setAttribute("data-theme", "light")); await wait();
  s = await state();
  check("a dark choice outranks a light device and a light host stamp", s.bg === DARK && s.pressed === "true", s);
  await P(() => document.documentElement.removeAttribute("data-theme"));
  const bothBlocks = /html:root\[data-kit-theme="dark"\]\{[^}]*color-scheme:dark;/.test(src) && /html:root\[data-kit-theme="light"\]\{[^}]*color-scheme:light;/.test(src);
  check("form controls and scrollbars follow the choice (color-scheme set in both blocks)", bothBlocks && (await P(() => getComputedStyle(document.documentElement).colorScheme)) === "dark");

  head("D. Every tab reads well in the forced theme");
  const CONTRAST = (sel) => {
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
    const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    const bgOf = (el) => { const L = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { L.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = L.length - 1; i >= 0; i--) base = over(L[i], base); return base; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const low = [];
    document.querySelectorAll(sel).forEach(el => { if (!el.offsetParent || !el.textContent.trim()) return; const fg = over(parse(getComputedStyle(el).color), bgOf(el)), bg = bgOf(el), a = lum(fg), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) low.push(el.className + ":" + el.textContent.trim().slice(0, 20) + ":" + r.toFixed(2)); });
    return low;
  };
  const SEL = ".btn, .stamp, .crumbs span, .sec-h h2, .block h3, .t-lab, .link-btn, .tab, .brand h1, .brand .tagline, .when strong, .card h3 a, .wk-t, .asks .kind, .flags li span";
  for (const t of ["today", "path", "proof", "library", "cohort"]) {
    await gotoTab("u1", t); await wait(300);
    const low = await P(CONTRAST, SEL);
    check("dark by choice, " + t + ": headings, labels, links, buttons and lozenges reach 4.5:1", low.length === 0, low.slice(0, 6));
  }
  await gotoTab("u1", "today");
  await clickT(); await wait(200);
  const lowL = await P(CONTRAST, SEL);
  check("light by choice on a light device, Today reaches 4.5:1 as well", lowL.length === 0, lowL.slice(0, 6));

  head("E. Phone");
  await p.setViewportSize({ width: 390, height: 844 }); await wait(400);
  const e1 = await P(() => { const b = document.querySelector("#theme-tg").getBoundingClientRect(), w = document.querySelector(".brand").getBoundingClientRect(), sh = document.querySelector("#shelf").getBoundingClientRect();
    return { right: Math.round(b.right), vw: innerWidth, sameRow: b.left >= w.left && b.top < w.bottom && b.bottom > w.top, counter: getComputedStyle(document.querySelector("#when")).display, aboveShelf: b.bottom <= sh.top + 1, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: Math.round(b.height) }; });
  check("on a phone the button sits beside the name, above the spines, with no sideways scroll (the public page has no week counter there)", e1.right <= e1.vw && e1.sameRow && e1.counter === "none" && e1.aboveShelf && e1.sw <= e1.cw + 1, e1);
  await p.setViewportSize({ width: 1280, height: 1000 });

  head("F. How it works says where the choice lives");
  await gotoTab("u1", "how");
  check("How it works says the page opens light and the switch is remembered in this browser", (await P(() => document.querySelector("#sec-how").innerText)).indexOf("The page opens in light mode. The switch at the top right turns dark mode on, and the page remembers that choice in this browser only.") >= 0);

  console.log(out.join("\n"));
  console.log("  (info) fails:", sim.fails);
  await close();
  process.exit(sim.fails ? 1 : 0);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
