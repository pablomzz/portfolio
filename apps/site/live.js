// node apps/site/live.js <address> <commit>   opens the published site and says if it is the one of this commit
// node apps/site/live.js <address> <commit> <folder>   also compares each file of a build of this commit with the published one, byte for byte
// node apps/site/live.js --self-test          builds the site, serves it on this computer, breaks it, and looks at it. It also asks site.yml when it opens an issue
// The last step of site.yml. It opens a few addresses, as a visitor does, and compares them with site.json of the same commit.
// That job also builds the site of the commit, so each file of the build is read at the public address. A file that only the old site
// has cannot stay, because a deploy replaces the whole site.
// An older copy can stay in a cache for a few minutes. So it asks again for up to ten minutes, and only for what was wrong.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const LIST = require("../projects.json");
const TOOLS = require("../reviews/tools.json");

const COMMIT = /^[0-9a-f]{40}$/;
const siteJson = () => JSON.parse(fs.readFileSync(path.join(__dirname, "site.json"), "utf8"));
const AT_ONCE = 8, SHOWN = 30;   // how many files are asked at the same time, and how many wrong ones are written out
const filesIn = (dir) => fs.readdirSync(dir, { withFileTypes: true, recursive: true }).filter((f) => f.isFile()).map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join("/")).sort();
// Whether the folder is a build of this commit: its front page says which one it is.
function otherBuild(dir, commit) {
  const page = path.join(dir, "index.html");
  return !fs.existsSync(page) || !fs.readFileSync(page, "utf8").includes(`<meta name="site-commit" content="${commit}">`);
}

// What to open: [address, what must be true of its text, in words]
function looks(config, commit) {
  const here = Object.entries(config.projects), box = Boolean(config.reviews.url), away = LIST.find((p) => !config.projects[p.id]);
  const [id] = here.find(([p]) => TOOLS[p]), last = here.at(-1);
  const has = (part) => (text) => text.includes(part);
  const door = (at, spot) => [at, [[has(`<link rel="canonical" href="${config.address}${at}">`), "its own address"], [has(`${spot}"`), `the way to ${spot || "the front page"}`]]];
  return [
    ["", [[has(`<meta name="site-commit" content="${commit}">`), `the commit ${commit.slice(0, 7)}`], [(t) => LIST.every((p) => t.includes(`id="${p.id}"`)), "a slide for each project"], [(t) => t.includes('src="visits.js"') === box, box ? "the count of visits" : "no count of visits"]]],
    door("es/", ""),
    door(`${here[0][1]}/`, `#${here[0][0]}`),
    door(`${last[1]}/en/`, `#${last[0]}`),
    ...(away ? [door(`${away.id}/es/`, `#${away.id}`)] : []),
    [`projects/${id}/`, [[has("</html>"), "a whole page"], [(t) => t.includes(`reviews/reviews.js" data-project="${id}"`) === box, box ? "its ratings box" : "no ratings box"]]],
    ...(box ? [["visits.js", [[(t) => t === fs.readFileSync(path.join(__dirname, "visits.js"), "utf8"), "the same text as in the repository"]]]] : []),
  ];
}

async function wrongWith(base, [at, wants]) {
  try {
    const r = await fetch(new URL(at.split("/").map(encodeURIComponent).join("/"), base), { signal: AbortSignal.timeout(15000) }), bytes = Buffer.from(await r.arrayBuffer()), text = bytes.toString("utf8");
    if (r.status !== 200) return `it answers ${r.status}`;
    const lacks = wants.filter(([good]) => !good(text, bytes)).map(([, name]) => name);
    return lacks.length ? `expected ${lacks.join(" and ")}` : "";
  } catch (e) { return `no answer (${e.cause?.code || e.name})`; }
}

async function inTurns(list, work) {
  const done = new Array(list.length);
  let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < list.length) { const i = next++; done[i] = await work(list[i]); } }));
  return done;
}

// The addresses that are still wrong at the end, with the reason of each one.
async function look(address, commit, { config = siteJson(), built = "", minutes = 10, pause = 15000, say = console.log } = {}) {
  const base = address.replace(/\/*$/, "/"), start = Date.now(), after = () => Math.round((Date.now() - start) / 1000);
  // A file of the build has a third part, so it gets no line of its own when it is right: there are hundreds of them.
  const files = built ? filesIn(built).map((file) => [file, [[(text, bytes) => bytes.equals(fs.readFileSync(path.join(built, file))), "the bytes of the build"]], true]) : [];
  let left = [...looks(config, commit), ...files].map((l) => [l, ""]), told = !built;
  for (;;) {
    left = (await inTurns(left, async ([l]) => [l, await wrongWith(base, l)])).filter(([l, bad]) => { if (!bad && !l[2]) say(`ok   /${l[0]}  (${after()} s)`); return bad; });
    if (!told && !left.some(([l]) => l[2])) { told = true; say(`ok   ${files.length} files have the bytes of the build  (${after()} s)`); }
    if (!left.length || Date.now() - start + pause > minutes * 60000) return left.map(([[at], bad]) => `/${at}: ${bad}`);
    await new Promise((done) => { setTimeout(done, pause); });
  }
}

// The last job of site.yml, read from the file: when does it run, and what does it write?
// In GitHub's words: a job at its time limit is "cancelled", as one that a person stops. Only a stopped run makes cancelled() true.
const JOBS = ["build", "deploy", "live"];
function issueJob() {
  const text = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "site.yml"), "utf8"), job = text.slice(text.indexOf("\n  intent-on-failure:"));
  const when = /\n {4}if: (?:\$\{\{ )?(.*?)(?: \}\})?\n/.exec(job)[1], script = /script: \|\n([\s\S]*)/.exec(job)[1].replace(/^ {12}/gm, "");
  const runs = (results, { stopped = false, ref = "refs/heads/main" } = {}) => {
    const needs = Object.fromEntries(JOBS.map((n, i) => [n, { result: results[i] }])), any = (x) => results.includes(x);
    return Boolean(new Function("needs", "github", "failure", "cancelled", "success", "always", "contains", `return ${when.replaceAll("needs.*.result", "Object.values(needs).map((n) => n.result)")}`)(needs, { ref }, () => any("failure") && !stopped, () => stopped, () => results.every((x) => x === "success"), () => true, (list, x) => list.includes(x)));
  };
  const writes = async (jobs) => {
    const made = [], rest = { actions: { listJobsForWorkflowRun: "jobs" }, issues: { listForRepo: "open", createLabel: async () => {}, create: async (x) => { made.push(x); return { data: { number: 1 } }; } } };
    const github = { rest, paginate: async (what) => (what === "jobs" ? jobs : []) }, context = { repo: { owner: "o", repo: "r" }, serverUrl: "https://example.invalid", runId: 1, sha: "a".repeat(40), workflow: "Site" };
    await new (async () => {}).constructor("github", "context", "core", script)(github, context, { notice() {} });
    return made[0]?.body || "";
  };
  return { runs, writes, waits: JOBS.every((n) => new RegExp(`needs: \\[[^\\]]*\\b${n}\\b`).test(job)) };
}

async function selfTest() {
  const { build } = require("./build.js");   // only here: it needs the packages of npm ci, and the look needs none
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-live-")), now = "a".repeat(40), before = "b".repeat(40);
  const off = { ...siteJson(), reviews: { url: "", key: "" } }, tests = [];
  // A small server, under a folder as on GitHub Pages. `change` can give another answer: a text, a status, or nothing for the real one.
  const serve = async (root, change, run) => {
    const asked = {};
    const server = http.createServer((req, res) => {
      const at = new URL(req.url, "http://x").pathname.replace(/^\/portfolio\//, ""), file = path.join(root, at, /(^|\/)$/.test(at) ? "index.html" : "");
      asked[at] = (asked[at] || 0) + 1;
      const there = req.url.startsWith("/portfolio/") && fs.existsSync(file), other = change(at, asked[at], there ? fs.readFileSync(file, "utf8") : "");
      res.writeHead(typeof other === "number" ? other : there ? 200 : 404).end(typeof other === "string" ? other : there ? fs.readFileSync(file) : "");
    });
    await new Promise((done) => { server.listen(0, "127.0.0.1", done); });
    try { return await run(`http://127.0.0.1:${server.address().port}/portfolio`, asked); } finally { server.closeAllConnections(); server.close(); }
  };
  const quick = { minutes: 0, pause: 5, say: () => {} }, patient = { ...quick, minutes: 1 }, none = () => undefined;
  const issue = issueJob(), yes = [["failure", "skipped", "skipped"], ["cancelled", "skipped", "skipped"], ["success", "failure", "skipped"], ["success", "cancelled", "skipped"], ["success", "success", "failure"], ["success", "success", "cancelled"]].filter((r) => !issue.runs(r));
  tests.push(["an issue opens when a job fails, and also when one hits its time limit", issue.waits && !yes.length, yes]);
  tests.push(["no issue opens for a good run, one that a person cancels, or one of another branch", !issue.runs(["success", "success", "success"]) && !issue.runs(["cancelled", "skipped", "skipped"], { stopped: true }) && !issue.runs(["failure", "skipped", "skipped"], { ref: "refs/heads/x" }), ""]);
  const body = await issue.writes([{ name: "build", conclusion: "cancelled", steps: [{ name: "one", conclusion: "success" }, { name: "Open the site", conclusion: "cancelled" }] }, { name: "deploy", conclusion: "skipped", steps: [] }]);
  tests.push(["the issue names the step that the time limit stopped", /- build \/ Open the site \(stopped, probably at the time limit\)/.test(body) && !/build \/ one|deploy/.test(body.split("## Outcome")[0]), body.slice(0, 400)]);
  tests.push(["the issue names the job when no step says anything", /- deploy \(stopped, probably at the time limit\)/.test(await issue.writes([{ name: "deploy", conclusion: "cancelled", steps: [] }])), ""]);
  try {
    const on = path.join(dir, "on"), without = path.join(dir, "off"), hand = path.join(dir, "hand");
    build(on, { commit: now }); build(without, { commit: now, config: off }); build(hand, { commit: "" });
    const see = (root, change, more) => serve(root, change, (address) => look(address, now, { ...quick, ...more }));
    const only = (bad, start) => bad.length === 1 && bad[0].startsWith(start);
    let bad = await see(on, none);
    tests.push(["the new site is right", !bad.length, bad]);
    bad = await see(on, (at, n, text) => (at === "" ? text.replace(now, before) : undefined));
    tests.push(["the site of the commit before is not the new one", only(bad, "/: expected the commit aaaaaaa"), bad]);
    bad = await serve(on, (at, n, text) => (at === "" && n < 4 ? text.replace(now, before) : undefined), async (address, asked) => [...await look(address, now, { ...patient }), ...(asked[""] === 4 && asked["visits.js"] === 1 ? [] : [JSON.stringify(asked)])]);
    tests.push(["an old copy that turns into the new one is right, and what was right is not asked again", !bad.length, bad]);
    bad = await see(on, (at) => (at === "vaiven/" || at === "augenloop/" ? 404 : undefined));
    tests.push(["a short address that is gone", only(bad, "/augenloop/: it answers 404"), bad]);
    bad = await see(on, (at) => (at.startsWith("projects/") ? "<p>empty</p>" : undefined));
    tests.push(["a project that is empty", only(bad, "/projects/") && /a whole page and its ratings box/.test(bad[0]), bad]);
    bad = await see(on, (at) => (at === "visits.js" ? 404 : undefined));
    tests.push(["the count of visits is gone", only(bad, "/visits.js: it answers 404"), bad]);
    bad = await see(on, (at) => (at === "visits.js" ? "/* older */" : undefined));
    tests.push(["an older count of visits", only(bad, "/visits.js: expected the same text"), bad]);
    bad = await look("http://127.0.0.1:1/", now, quick);
    tests.push(["no server", bad.length === looks(siteJson(), now).length && bad.every((b) => /no answer/.test(b)), bad]);
    // The recipe "Turn the ratings off" of ops/runbooks.md: both values empty.
    bad = await see(without, none, { config: off });
    const pages = fs.readdirSync(without, { recursive: true }).map(String).filter((f) => /\.(html|js)$/.test(f)).filter((f) => /supabase\.co|reviews\/reviews\.js/.test(fs.readFileSync(path.join(without, f), "utf8")));
    tests.push(["with no database the site is right, and no page knows one", !bad.length && !pages.length && !["visits.js", "reviews"].some((f) => fs.existsSync(path.join(without, f))), [bad, pages]]);
    bad = await see(on, none, { config: off });
    tests.push(["a site that still has the ratings, when they are off", bad.length === 2 && /no count of visits/.test(bad[0]) && /no ratings box/.test(bad[1]), bad]);
    tests.push(["a build by hand says no commit", !fs.readFileSync(path.join(hand, "index.html"), "utf8").includes("site-commit"), ""]);
    // With the folder of a build of the same commit, each file of it is compared. A second build makes that folder, as the job of site.yml does.
    const again = path.join(dir, "again");
    build(again, { commit: now });
    const all = filesIn(again), far = all.find((f) => f.endsWith(".webp")), said = [];
    bad = await see(on, none, { built: again, say: (line) => said.push(line) });
    tests.push(["each file of a second build is the same as the published one", !bad.length && all.length > 100 && said.some((l) => l.includes(`${all.length} files have the bytes of the build`)), [bad, said.slice(-2)]]);
    bad = await see(on, (at, n, text) => (at === far ? "another picture" : undefined), { built: again });
    tests.push(["one changed file that no other look opens", only(bad, `/${far}: expected the bytes of the build`), bad]);
    bad = await see(on, (at) => (at === far ? 404 : undefined), { built: again });
    tests.push(["one file that is gone", only(bad, `/${far}: it answers 404`), bad]);
    bad = await serve(on, (at, n) => (at === far && n < 3 ? "the old picture" : undefined), (address) => look(address, now, { ...patient, built: again }));
    tests.push(["an old file in a cache that turns into the new one is right", !bad.length, bad]);
    tests.push(["a folder of another commit is refused", otherBuild(hand, now) && otherBuild(path.join(dir, "none"), now) && !otherBuild(again, now), ""]);
    tests.push(["site.yml builds the site again and gives the folder to this script", /\n {2}live:\n[\s\S]*?\n {6}- run: npm ci\n {6}- run: node apps\/site\/build\.js out-site\n[\s\S]*?node apps\/site\/live\.js "\$ADDRESS" "\$GITHUB_SHA" out-site\n/.test(fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "site.yml"), "utf8")), ""]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([name, , more]) => console.log(`LIVE self-test failed: ${name} ${JSON.stringify(more)}`));
  console.log(`live self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

async function main([address, commit, built]) {
  if (address === "--self-test") return selfTest();
  if (!/^https?:\/\//.test(address || "") || !COMMIT.test(commit || "")) { console.error("usage: node apps/site/live.js <address> <commit, all 40 characters> [<folder of a build>] | --self-test"); return 2; }
  if (built && otherBuild(built, commit)) { console.error(`${built} is not a build of ${commit.slice(0, 7)}. Make it with GITHUB_SHA=<commit> node apps/site/build.js <new folder>`); return 2; }
  const bad = await look(address, commit, { built });
  bad.slice(0, SHOWN).forEach((b) => console.log(`FAIL ${b}`));
  if (bad.length > SHOWN) console.log(`FAIL and ${bad.length - SHOWN} more`);
  console.log(bad.length ? `${bad.length} wrong at ${address}. ops/runbooks.md says how to put the last good site back.` : `the site is the one of ${commit.slice(0, 7)}`);
  return bad.length ? 1 : 0;
}
main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
