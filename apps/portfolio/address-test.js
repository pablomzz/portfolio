// node apps/portfolio/address-test.js   the address of each screen: address.js of the page, and what inside.js tells it, with a stand-in for the browser
// The expected addresses are worked out by hand from the form #<project>--<part>.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

// One window with an address. A press on the button to go back, or an address that somebody types, is go(): it tells the page.
function place(at = "", file = "index.html") {
  const heard = {}, steps = [], location = { hash: at, pathname: `/projects/x/${file}`, origin: "https://example.invalid" };
  const put = (s, to) => { history.state = s; if (to) location.hash = to; };
  const history = { state: null, pushState(s, _, to) { steps.push(to || ""); put(s, to); }, replaceState(s, _, to) { put(s, to); } };
  return { heard, steps, location, history, tell: (kind) => (heard[kind] || []).forEach((f) => f({})), go(to, state = null) { location.hash = to; history.state = state; this.tell("hashchange"); } };
}

const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
function address(w) { return vm.runInNewContext(`${read("address.js")};ADDRESS`, { location: w.location, history: w.history }); }

// inside.js in a page of a project, one level down or two. told has each name that the portfolio hears.
function inside(at, { file, deep = false, alone = false } = {}) {
  const w = place(at, file), told = [], nothing = () => {}, el = { getAttribute: () => null, setAttribute: nothing, removeAttribute: nothing, append: nothing };
  const box = { ...w, document: { currentScript: { dataset: { project: "x" } }, documentElement: el, createElement: () => ({}), addEventListener: nothing }, MutationObserver: class { observe() {} }, WeakMap, Proxy, Object, localStorage: {}, sessionStorage: {}, console,
    addEventListener: (kind, f) => { (w.heard[kind] ||= []).push(f); } };
  const host = { PORTFOLIO: { at: (from, name) => { told.push(from === own ? name : "another window"); } }, document: { documentElement: el } };
  host.parent = host; box.window = box;
  box.parent = alone ? box : deep ? { parent: host, document: host.document } : host;
  vm.createContext(box);
  const own = vm.runInContext("window", box);
  vm.runInContext(read("inside.js"), box);
  return { ...w, box, told };
}

const tests = [];
const same = (name, got, want) => tests.push([name, JSON.stringify(got) === JSON.stringify(want), got]);

{
  const w = place("#coreuta"), a = address(w);
  a.write("#coreuta--oido");
  same("the address changes in place, with no new step", [w.location.hash, w.steps.length], ["#coreuta--oido", 0]);
  w.history.replaceState = () => { throw new Error("not here"); };
  a.write("#coreuta--coach");
  same("a place that does not allow a new address keeps the old one, with no error", w.location.hash, "#coreuta--oido");
}
{
  const a = address(place());
  same("only a short name of a screen is a part of an address", ["r-letras", "m-5", "cap-02", "kata_board", "Ana y Beto", "from=index", "ana@example.org", "", undefined, "a".repeat(61)].map((x) => a.part(x)), ["r-letras", "m-5", "cap-02", "kata_board", "", "", "", "", "", ""]);
}
{
  const w = place("#survival-kit--plan"), a = address(w);
  same("an address that somebody sent opens its part, also in a project that runs", [a.asks("plan", false), a.asks("plan", true)], ["plan", "plan"]);
  a.write("#survival-kit--agua");
  same("an address that the page wrote opens its part after a reload, and leaves a project that runs as it is", [a.asks("agua", false), a.asks("agua", true)], ["agua", ""]);
}
{
  const p = inside("#r-letras");
  same("a project says nothing before its page is ready", p.told, []);
  p.tell("DOMContentLoaded");
  p.box.history.pushState({}, "", "#m-5");
  p.box.history.replaceState({}, "", "#museos");
  p.go("#agenda");
  same("each new screen of a project arrives, from a step, a change in place and the button to go back", p.told, ["r-letras", "m-5", "museos", "agenda"]);
}
{
  const p = inside("");
  p.box.history.replaceState({}, "", "#agenda");
  p.tell("DOMContentLoaded");
  same("the first screen of a project adds nothing to the address", p.told, [""]);
  p.go("#lugares");
  same("and the next one does", p.told.at(-1), "lugares");
}
{
  const p = inside("#team-champion");
  p.location.hash = "";
  p.tell("DOMContentLoaded");
  same("a part that a project took in and cleared goes out of the address", p.told, [""]);
}
{
  const p = inside("#biblioteca");
  p.tell("DOMContentLoaded");
  p.box.PORTFOLIO_AT("cap-02");
  p.tell("popstate");
  p.go("#plan");
  p.box.PORTFOLIO_AT("cap-05");
  p.box.PORTFOLIO_AT("");
  same("a screen that a project names by hand counts until its address changes or it closes", p.told, ["biblioteca", "cap-02", "cap-02", "plan", "cap-05", "plan"]);
}
{
  const p = inside("", { file: "tools/kata-board.html" });
  p.tell("DOMContentLoaded");
  p.go("#main");
  same("a page of its own has the name of its file", p.told, ["kata-board", "kata-board"]);
}
{
  const deep = inside("#cv", { deep: true }), alone = inside("#cv", { alone: true });
  for (const p of [deep, alone]) { p.tell("DOMContentLoaded"); p.box.history.replaceState({}, "", "#other"); }
  same("a page inside a project says nothing, and a project alone works as before", [deep.told, alone.told, alone.location.hash, typeof alone.box.PORTFOLIO_AT], [[], [], "#other", "undefined"]);
}

const failed = tests.filter(([, ok]) => !ok);
failed.forEach(([n, , got]) => console.log(`ADDRESS: ${n}: ${JSON.stringify(got)}`));
console.log(`address test: ${tests.length - failed.length}/${tests.length} ok`);
process.exitCode = failed.length ? 1 : 0;
