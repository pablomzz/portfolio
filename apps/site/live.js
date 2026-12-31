// node apps/site/live.js <address> <commit>   opens the published site and says if it is the one of this commit
// node apps/site/live.js <address> <commit> <folder>   also compares each file of a build of this commit with the published one, byte for byte
// node apps/site/live.js --self-test          builds the site, serves it on this computer, breaks it, and looks at it. It also asks site.yml when it opens an issue
// The last step of site.yml. It opens a few addresses, as a visitor does, and compares them with site.json of the same commit.
// That job gives it the folder that the run published, so each file of it is read at the address that a visitor opens. A file that only
// the old site has cannot stay, because a deploy replaces the whole site.
// An older copy can stay in a cache for ten minutes. So it asks again for up to twelve, and only for what was wrong.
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

// What to open: the looks, and each file of the folder. An index.html is asked as its folder, because a cache keeps "x/" and
// "x/index.html" apart, and people open "x/". A file that a look opens too is one address with both wants.
function addresses(config, commit, built) {
  const all = new Map(looks(config, commit).map(([at, wants]) => [at, [at, wants, { line: true, file: false }]]));
  for (const file of built ? filesIn(built) : []) {
    const at = file.replace(/(^|\/)index\.html$/, "$1");
    if (!all.has(at)) all.set(at, [at, [], { line: false }]);
    const one = all.get(at);
    one[1] = [...one[1], [(text, bytes) => bytes.equals(fs.readFileSync(path.join(built, file))), "the bytes of the build"]];
    one[2].file = true;
  }
  return [...all.values()];
}

async function inTurns(list, work) {
  const done = new Array(list.length);
  let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < list.length) { const i = next++; done[i] = await work(list[i]); } }));
  return done;
}

// The addresses that are still wrong at the end, with the reason of each one. No request starts `over` minutes after the waiting time,
// so the script ends before the job does, also when nothing answers.
async function look(address, commit, { config = siteJson(), built = "", minutes = 12, over = 1, pause = 15000, say = console.log } = {}) {
  const base = address.replace(/\/*$/, "/"), start = Date.now(), after = () => Math.round((Date.now() - start) / 1000);
  const until = start + (minutes + over) * 60000, all = addresses(config, commit, built), files = all.filter(([, , is]) => is.file).length;
  let left = all.map((l) => [l, ""]), told = !built;
  for (;;) {
    left = (await inTurns(left, async ([l, last]) => [l, Date.now() < until ? await wrongWith(base, l) : last || "not asked, the time was up"]))
      .filter(([l, bad]) => { if (!bad && l[2].line) say(`ok   /${l[0]}  (${after()} s)`); return bad; });
    if (!told && !left.some(([l]) => l[2].file)) { told = true; say(`ok   ${files} files have the bytes of the build  (${after()} s)`); }
    const rest = minutes * 60000 - (Date.now() - start);
    if (!left.length || rest < pause) return left.map(([[at], bad]) => `/${at}: ${bad}`);
    // Many wrong addresses mean that the new site is not there yet, so it waits longer and asks less often.
    await new Promise((done) => { setTimeout(done, Math.min(left.length > SHOWN ? 4 * pause : pause, rest)); });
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
      res.writeHead(typeof other === "number" ? other : there ? 200 : 404).end(typeof other === "string" || Buffer.isBuffer(other) ? other : there ? fs.readFileSync(file) : "");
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
    // With the folder of a build of the same commit, each file of it is compared. A second build stands for the published folder.
    const again = path.join(dir, "again");
    build(again, { commit: now });
    const all = filesIn(again), far = all.find((f) => f.endsWith(".webp")), said = [], keep = (line) => said.push(line);
    bad = await see(on, none, { built: again });
    tests.push(["each file of a second build is the same as the published one", !bad.length && all.length > 100, bad]);
    // The command of site.yml, as the script runs it: its end and its lines.
    const run = (change, folder) => serve(on, change, async (address, asked) => { said.length = 0; return [await main([address, now, folder], { ...quick, say: keep }), Object.keys(asked).length]; });
    let [end] = await run(none, again);
    tests.push(["the command compares each file of the folder that it gets", end === 0 && said.some((l) => l.includes(`${all.length} files have the bytes of the build`)), [end, said.slice(-3)]]);
    const oneByte = Buffer.from(fs.readFileSync(path.join(on, far)));
    oneByte[oneByte.length - 1] ^= 1;
    [end] = await run((at) => (at === far ? oneByte : undefined), again);
    tests.push(["the command is red when one byte of one picture is another", end === 1 && said.some((l) => l.startsWith(`FAIL /${far}: expected the bytes of the build`)), [end, said.slice(-3)]]);
    let count;
    [end, count] = await run(none, hand);
    tests.push(["the command refuses a folder of another commit, and asks nothing", end === 2 && count === 0 && otherBuild(path.join(dir, "none"), now), [end, count]]);
    bad = await see(on, (at) => (at === far ? 404 : undefined), { built: again });
    tests.push(["one file that is gone", only(bad, `/${far}: it answers 404`), bad]);
    const opened = looks(siteJson(), now).map(([at]) => at);
    const folder = all.filter((f) => f.endsWith("/index.html")).map((f) => f.slice(0, -"index.html".length)).find((f) => !opened.includes(f));
    bad = await see(on, (at, n, text) => (at === folder ? `${text} ` : undefined), { built: again });
    tests.push(["an old page at the folder address, which people open", only(bad, `/${folder}: expected the bytes of the build`), [folder, bad]]);
    bad = await serve(on, (at, n) => (at === far && n < 3 ? "the old picture" : undefined), (address) => look(address, now, { ...patient, built: again }));
    tests.push(["an old file in a cache that turns into the new one is right", !bad.length, bad]);
    const slow = http.createServer((req, res) => { setTimeout(() => res.writeHead(503).end(), 40); });
    await new Promise((done) => { slow.listen(0, "127.0.0.1", done); });
    bad = await look(`http://127.0.0.1:${slow.address().port}/`, now, { ...quick, built: again, over: 0.005 });
    slow.closeAllConnections(); slow.close();
    tests.push(["a slow site: no request starts after the time, and each address still has a reason", bad.length >= all.length && bad.some((b) => /it answers 503/.test(b)) && bad.some((b) => /not asked, the time was up/.test(b)), [bad.length, bad.slice(0, 2)]]);
    const job = /\n {2}live:\n([\s\S]*?)\n\n/.exec(fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "site.yml"), "utf8"))?.[1] || "";
    tests.push(["site.yml gives this script the published folder, and no line lets the job be skipped or pass when it fails",
      /actions\/download-artifact@[0-9a-f]{40}[\s\S]*?name: github-pages\n {6}- run: mkdir out-site && tar -xf artifact\.tar -C out-site\n[\s\S]*?node apps\/site\/live\.js "\$ADDRESS" "\$GITHUB_SHA" out-site$/.test(job) && !/continue-on-error|^ *(- )?if:/m.test(job), job]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([name, , more]) => console.log(`LIVE self-test failed: ${name} ${JSON.stringify(more)}`));
  console.log(`live self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length ? 1 : 0;
}

async function main([address, commit, built], more = {}) {
  if (address === "--self-test") return selfTest();
  const say = more.say || console.log, refuse = more.say || console.error;
  if (!/^https?:\/\//.test(address || "") || !COMMIT.test(commit || "")) { refuse("usage: node apps/site/live.js <address> <commit, all 40 characters> [<folder of a build>] | --self-test"); return 2; }
  if (built && otherBuild(built, commit)) { refuse(`${built} is not a build of ${commit.slice(0, 7)}. Make it with GITHUB_SHA=<commit> node apps/site/build.js <new folder>`); return 2; }
  const bad = await look(address, commit, { ...more, built });
  bad.slice(0, SHOWN).forEach((b) => say(`FAIL ${b}`));
  if (bad.length > SHOWN) say(`FAIL and ${bad.length - SHOWN} more`);
  say(bad.length ? `${bad.length} wrong at ${address}. ops/runbooks.md says how to put the last good site back.` : `the site is the one of ${commit.slice(0, 7)}`);
  return bad.length ? 1 : 0;
}
main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
