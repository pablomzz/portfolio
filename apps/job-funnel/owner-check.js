// node apps/job-funnel/owner-check.js
// Who gets the owner's part of the board, and what the board says when it does not arrive. It runs the page's own start with a
// made-up claude.ai, in the stand-in of tools/cases.js, so it needs no browser. Each visit has a page of its own.
const fs = require("fs");
const path = require("path");
const { load } = require("../../tools/cases.js");

const PAGE = path.join(__dirname, "site", "index.html");
const { before } = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));

// The made-up claude.ai. owner: who claude.ai says is there. fails: how many reads of a document of the owner's part fail.
// lose: a document that is not there. db: false gives no database. The rule is here as in projects.json.
const claudeAi = ({ owner = true, fails = 0, lose = "", db = true, account = true }) => `{
  const row = { v: 2, base: "2026-12-01", li: "", k: { loc: ["Example City"], fam: ["AI Enablement"], why: [], gaps: [], elig: ["Argentina"], src: ["Example board"], st: ["sourced"] }, r: [["own-1", "Owner role", "Tres", [0], "https://example.com/1", 2, 0, [0], [], [], 0, [0], 0, 0, 0, [], 0]], d: [["", "", "", ""]] };
  const docs = { "owner/head": { v: 1, gen: "g", parts: 2, gd: { u: [3.6, 10, ""] } }, "owner/g-1": row, "owner/g-2": { ...row, r: [], d: [] } };
  let fails = ${fails};
  globalThis.reads = [];
  globalThis.heal = () => { fails = 0; };
  const doc = (at) => ({ onSnapshot: () => () => {}, set: async () => {}, get: async () => {
    if (at.startsWith("owner")) { reads.push(at); if (fails > 0) { fails -= 1; throw Object.assign(new Error("no"), { code: "unavailable" }); } }
    const there = ${owner} && at !== "${lose}" && at in docs;
    return { exists: there, data: () => (there ? docs[at] : undefined) };
  } });
  const parts = { db: ${db} ? { doc, collection: () => { throw new Error("a list"); } } : null, user: { id: async () => "p", isOwner: async () => ${owner} } };
  if (${account}) globalThis.claude = { use: async (name) => parts[name] || null };
  else globalThis.claude = { use: async () => null };
}`;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
async function visit(who, stored = "") {
  const page = load([PAGE], before + claudeAi(who) + (stored ? `globalThis.sessionStorage = { getItem: (k) => (k === "jf-visitor" ? ${JSON.stringify(stored)} : null), setItem() {}, removeItem() {} };` : ""));
  // The stand-in has no clock. The page's short pauses pass at once here, and its time limit of 20 seconds never comes.
  page.get("(f)=>{globalThis.setTimeout=f}")((f, ms) => (ms < 5000 ? setTimeout(f, 0) : 0));
  page.get("(()=>{day('2026-12-10');fresh([{id:'p1',t:'Coach',c:'Uno'}],{state:{'own-1':'applied'},roles:{'own-1':{t:'Owner role',c:'Tres'}}})})()");
  await wait(60);
  return page;
}
const now = (page) => page.get("({ reads: reads.length, line: onScreen('#mine'), mine: JOBS.filter((j) => j.mine).length, list: [shows('sourced'), shows('applied')].join('|') })");
const LOST = /did not load\. Try again/;

async function main() {
  const [ok, other, out, once, lost, part, none] = await Promise.all([visit({}), visit({ owner: false }), visit({ account: false }), visit({ fails: 1 }), visit({ fails: 9 }), visit({ lose: "owner/g-2" }), visit({ db: false })]);
  const empty = await visit({ lose: "owner/head" }), hidden = await visit({ fails: 9 }, '["own-1"]');
  const cases = [
    ["the owner gets the part: one head and its two documents", now(ok).reads === 3 && now(ok).mine === 1 && /1 more role/.test(now(ok).line)],
    ["for a person who does not own the page nothing is asked for and nothing is shown", now(other).reads === 0 && now(other).mine === 0 && !now(other).line],
    ["for a person with no account neither", now(out).reads === 0 && now(out).mine === 0 && !now(out).line],
    ["one read that fails is tried again", now(once).mine === 1 && now(once).reads === 4],
    ["when the reads fail the owner reads it", now(lost).mine === 0 && LOST.test(now(lost).line)],
    ["half a set is not shown", now(part).mine === 0 && LOST.test(now(part).line)],
    ["an owner with no database in reach reads it too", LOST.test(now(none).line)],
    ["an owner with nothing stored sees the public board and no line", now(empty).reads === 1 && now(empty).mine === 0 && !now(empty).line],
    ["a visitor's view that was chosen before the load has no trace of a saved role, also when the part does not load", now(hidden).list === "p1|"],
  ];
  // The button after a failure: it says that it works on it, and then the part is there.
  lost.get("heal()");
  lost.get("pressMine()");
  const during = now(lost).line;
  await wait(60);
  cases.push(["the button tries again, says so, and brings the part", /^Loading the part that only you see/.test(during) && now(lost).mine === 1 && /View as a visitor/.test(now(lost).line)]);
  const calls = fs.readFileSync(PAGE, "utf8").match(/(?<!function )loadMine\(\)/g).length;
  cases.push(["the page has two places that ask: after claude.ai says that the owner is there, and the button in the owner's own line", calls === 2]);
  const bad = cases.filter(([, good]) => !good);
  bad.forEach(([name]) => console.log("FAIL " + name));
  console.log(`owner check: ${bad.length ? bad.length + " failed" : cases.length + " cases ok"}`);
  if (bad.length) console.log(JSON.stringify({ ok: now(ok), other: now(other), out: now(out), once: now(once), lost: now(lost), part: now(part), none: now(none), empty: now(empty), hidden: now(hidden), during }));
  process.exitCode = bad.length ? 1 : 0;
}

main();
