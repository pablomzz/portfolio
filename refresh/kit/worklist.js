// node refresh/kit/worklist.js <folder with the saved collections> [links.json] [harvest.json]
// Prints what one kit refresh has to look at: the postings and Library items to check again, and the event sources to open.
// The folder holds news, resources, roles, checks and sources, each saved with db_list. links.json comes from refresh/links.js.
// With the job harvest it also says whether a posting is still on its company's board (onBoard), because a web page that Claude
// reads can be a copy from weeks ago.
const crypto = require("crypto");
const fs = require("fs");
const { kit, rows } = require("./data.js");

// 30 checks a week read the whole Library again in about ten weeks. A run writes them with its other writes in one call of 50.
const CHECKS = 30, SOURCES = 6, OLD_DAYS = 90;

// Greenhouse shows one board at several addresses, so its host does not count. The mark is link_id in refresh/jobs/rules.py.
const board = (url) => url.replace(/\/\/(job-)?boards(\.eu)?\.greenhouse\.io\//, "//greenhouse/");
function onBoard(url, live) {
  const plain = board(url.split("?")[0].replace(/\/$/, "")), at = plain.slice(0, plain.lastIndexOf("/"));
  const jobs = Object.keys(live).filter((k) => board(k) === at).flatMap((k) => live[k]);
  const number = (url.match(/\d{7,}/g) || [url]).pop();
  return jobs.length ? jobs.includes(crypto.createHash("md5").update(number).digest("hex").slice(0, 8)) : undefined;
}

// Open postings from the companies' own boards, the newest first, for a card that needs a new example.
const CARD = { ai: /agile.*\bai\b|\bai\b.*(agile|coach|transformation)|engineering enablement/i, atl: /atlassian|\bjira\b|\brovo\b/i, fdpm: /forward deployed (product|consultant|strateg)|deployment strategist/i, safety: /ai safety|evaluations?\b.*(ai|cyber|model)|safeguards|red team/i, aen: /\bai\b.*(enablement|adoption|literacy)|change management.*\bai\b/i };
const fromBoards = (jobs, have) => Object.fromEntries(Object.entries(CARD).map(([goal, title]) => [goal, jobs.filter((j) => j.src === "Company site" && title.test(j.t) && !have.has(j.url)).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5).map(({ t, c, l, d, url }) => ({ t, co: c, where: l, posted: d, url }))]));

function worklist(folder, links = { bad: [] }, { live, rows: jobs } = { live: {}, rows: [] }, today = new Date().toLocaleDateString("sv", { timeZone: "America/Argentina/Cordoba" })) {
  const { library, first, tracks } = kit();
  const checks = Object.fromEntries(rows(folder, "checks").map((r) => [r.id_, r]));
  const broken = new Set(links.bad.filter((b) => b.list === "library").map((b) => b.url));
  const dayOf = (r) => [r.checked, (checks[r.id] || {}).ck || ""].sort().pop();
  const days = (d) => Math.round((Date.parse(today) - Date.parse(d)) / 864e5);
  const items = library.map((r) => ({ ...r, checked: dayOf(r), broken: broken.has(r.url), first: first.has(r.id) }))
    .filter((r) => (r.broken && r.checked < today) || days(r.checked) > OLD_DAYS)
    .sort((a, b) => b.broken - a.broken || b.first - a.first || a.checked.localeCompare(b.checked) || a.id.localeCompare(b.id));
  const roles = rows(folder, "roles").filter((r) => r.open !== "closed");
  const sources = rows(folder, "sources").filter((s) => !s.skip && s.url);
  const often = sources.filter((s) => s.every_run);
  const turn = sources.filter((s) => !s.every_run && s.status !== "past").sort((a, b) => ["opened", "invite"].includes(b.status) - ["opened", "invite"].includes(a.status) || String(a.checked).localeCompare(String(b.checked)));
  const count = Object.fromEntries(tracks.map((t) => [t, library.filter((r) => r.id.startsWith(t)).length]));
  for (const r of rows(folder, "resources")) if (r.track in count) count[r.track] += 1;
  return {
    today,
    postings: roles.map(({ id_, version, t, co, url, open, read }) => ({ id: id_, version, t, co, url, open, read, onBoard: onBoard(url, live) })),
    library: items.slice(0, CHECKS).map(({ id, title, by, url, minutes, cost, why, checked, broken: b }) => ({ id, title, by, url, minutes, cost, why, checked, broken: b, version: (checks[id] || {}).version })),
    openPostings: fromBoards(jobs, new Set(rows(folder, "roles").map((r) => r.url))),
    libraryWaiting: Math.max(0, items.length - CHECKS),
    sources: [...often, ...turn].slice(0, SOURCES).map(({ id_, version, name, url, note, checked }) => ({ id: id_, version, name, url, note, checked })),
    tracksWithFewItems: Object.entries(count).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([t]) => t),
  };
}

if (require.main === module) {
  const [folder, links, harvest] = process.argv.slice(2);
  const file = (name) => (name ? JSON.parse(fs.readFileSync(name, "utf8")) : undefined);
  if (!folder) {
    console.error("usage: node refresh/kit/worklist.js <folder with the saved collections> [links.json] [harvest.json]");
    process.exit(2);
  }
  console.log(JSON.stringify(worklist(folder, file(links), file(harvest)), null, 1));
}

module.exports = { worklist };
