// node refresh/jobs/collect-now.js <harvest.json>    starts one collection on GitHub, waits for it, and writes the harvest
// node refresh/jobs/collect-now.js --close <harvest.json>    GitHub's part: prints the harvest closed with the key in HARVEST_KEY
// node refresh/jobs/collect-now.js --key    checks HARVEST_KEY, before GitHub collects for ten minutes
// node refresh/jobs/collect-now.js --self-test
// For a refresh whose postings did not arrive. The computer that runs the refresh cannot reach the job sites, and GitHub's can.
// The log of a run is public, so the harvest is closed there: each start makes a new pair of keys in memory, GitHub gets the
// public one, and only the program that started the run can open the result. Nothing is saved on GitHub.
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");

const REPO = "pablomzz/portfolio", WORKFLOW = "collect-now.yml", MARK = "HARVEST-CLOSED ", LINE = 4000;
// A collection takes about eight minutes, and the workflow stops it after 60.
const WAIT = 65 * 60e3, LOOK = 60e3;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const secret = (mine, theirs, salt) => Buffer.from(crypto.hkdfSync("sha256", crypto.diffieHellman({ privateKey: mine, publicKey: theirs }), salt, "harvest", 32));
const out = (key) => key.export({ type: "spki", format: "der" }).toString("base64");

function readKey(text) {
  const key = /^[A-Za-z0-9+/]{40,80}={0,2}$/.test(text || "") && crypto.createPublicKey({ key: Buffer.from(text, "base64"), type: "spki", format: "der" });
  if (!key || key.asymmetricKeyType !== "x25519") throw new Error("this is no key for a harvest");
  return key;
}

// The lines for the log: the key of this one harvest, the salt, the check value, and the closed text.
function close(text, key) {
  const one = crypto.generateKeyPairSync("x25519"), salt = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", secret(one.privateKey, readKey(key), salt), salt, { authTagLength: 16 });
  const body = Buffer.concat([c.update(zlib.gzipSync(text, { level: 9 })), c.final()]).toString("base64");
  const head = [out(one.publicKey), salt.toString("base64"), c.getAuthTag().toString("base64"), body.length].join(" ");
  return [head, ...body.match(new RegExp(`.{1,${LINE}}`, "g"))].map((l) => MARK + l);
}

// A log of GitHub has the time in front of each line, and the lines of every step. A long log is joined from parts, and each
// part starts with an invisible mark (U+FEFF), so that mark can stand in the middle.
function open(log, privateKey) {
  const lines = log.replaceAll("\uFEFF", "").split("\n").map((l) => l.replace(/^\S+Z /, "").replace(/\r$/, "")).filter((l) => l.startsWith(MARK)).map((l) => l.slice(MARK.length));
  if (!lines.length) throw new Error("the log has no harvest");
  const [key, salt, tag, length] = lines[0].split(" "), body = lines.slice(1).join("");
  if (body.length !== Number(length)) throw new Error("the harvest in the log is not whole");
  const iv = Buffer.from(salt, "base64"), d = crypto.createDecipheriv("aes-256-gcm", secret(privateKey, readKey(key), iv), iv, { authTagLength: 16 });
  d.setAuthTag(Buffer.from(tag, "base64"));
  let text;
  try { text = zlib.gunzipSync(Buffer.concat([d.update(Buffer.from(body, "base64")), d.final()])).toString("utf8"); } catch { throw new Error("the harvest in the log does not open with this key"); }
  const h = JSON.parse(text);
  if (!/^\d{4}-\d\d-\d\d$/.test(h.day || "") || h.few !== 0 || !Array.isArray(h.rows) || !h.rows.length || !h.live) throw new Error("this is no whole harvest");
  return text;
}

const gh = (where, ...more) => execFileSync("gh", ["api", ...more, `repos/${REPO}/${where}`], { encoding: "utf8", maxBuffer: 1 << 28 });

// The name of a run holds its key, so nobody has to guess by the time which run is this one.
const mineOf = (runs, key) => runs.find((r) => r.event === "workflow_dispatch" && r.head_branch === "main" && String(r.display_title).split(" ").includes(key));

// Starts one collection on main and waits for it. It never starts a second one. The key is only in this program, so one
// failed look at GitHub must not end it: it looks again until the time is over.
async function start(file, { api = gh, pause = wait, now = Date.now } = {}) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("x25519"), key = out(publicKey);
  api(`actions/workflows/${WORKFLOW}/dispatches`, "-X", "POST", "-f", "ref=main", "-f", `inputs[key]=${key}`);
  let last = "", unread = 0;
  for (const end = now() + WAIT; now() < end;) {
    await pause(LOOK);
    let run, log;
    try {
      run = mineOf(JSON.parse(api(`actions/workflows/${WORKFLOW}/runs?branch=main&event=workflow_dispatch&per_page=20`)).workflow_runs, key);
      if (run && run.conclusion === "success") log = api(`actions/jobs/${JSON.parse(api(`actions/runs/${run.id}/jobs`)).jobs.find((j) => j.name === "collect").id}/logs`);
    } catch (err) { last = "; the last look at GitHub failed: " + String(err.stderr || err.message).trim().split("\n")[0]; continue; }
    if (run && run.status === "completed" && run.conclusion !== "success") throw new Error(`the collection ended with "${run.conclusion}"`);
    if (!log) continue;
    let text;
    // A log can still be on its way when its run has ended.
    try { text = open(log, privateKey); } catch (err) { unread += 1; if (unread < 5) continue; throw err; }
    const h = JSON.parse(text);
    fs.writeFileSync(file, text);
    console.log(`harvest: ${h.rows.length} postings of ${h.day}, saved as run-${run.id}`);
    return;
  }
  throw new Error(`the collection did not end within ${WAIT / 60e3} minutes${last}`);
}

async function selfTest() {
  const mine = crypto.generateKeyPairSync("x25519"), other = crypto.generateKeyPairSync("x25519");
  const make = (more) => JSON.stringify({ v: 1, day: "2026-12-28", few: 0, live: {}, rows: Array.from({ length: 400 }, (_, i) => ({ t: "Coach Example ñ " + crypto.randomBytes(12).toString("hex"), i })), ...more });
  const asLog = (lines) => ["2026-12-28T10:00:00.1Z lever: 2/2 boards", ...lines.map((l, i) => `${i === 2 ? "\uFEFF" : ""}2026-12-28T10:00:00.1Z ${l}\r`), "2026-12-28T10:00:01.1Z the end"].join("\n");
  const says = (f, what) => { try { f(); return false; } catch (err) { return what.test(err.message); } };
  const text = make(), lines = close(text, out(mine.publicKey)), log = asLog(lines);
  const change = (l) => l.replace(/.$/, (x) => (x === "A" ? "B" : "A"));
  // A made-up GitHub: the second look fails, another run is newer, and then this run ends in the way that the case wants.
  const github = (conclusion) => {
    let key = "", looks = 0, starts = 0, clock = 0, logs = 0;
    const api = (where, ...more) => {
      if (where.endsWith("/dispatches")) { starts += 1; key = more.at(-1).slice("inputs[key]=".length); return ""; }
      if (where.endsWith("/logs")) { logs += 1; return asLog(logs < 3 ? [] : close(text, key)); }
      if (where.endsWith("/jobs")) return JSON.stringify({ jobs: [{ id: 5, name: "collect" }] });
      looks += 1;
      if (looks === 2) throw new Error("HTTP 502");
      const run = (id, of, end) => ({ id, event: "workflow_dispatch", head_branch: "main", display_title: `Collect postings now ${of}`, status: end ? "completed" : "in_progress", conclusion: end || null });
      return JSON.stringify({ workflow_runs: [run(9, out(other.publicKey), "failure"), run(7, key, looks > 3 ? conclusion : "")] });
    };
    return { api, pause: async () => { clock += LOOK; }, now: () => clock, starts: () => starts };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "collect-now-")), file = path.join(dir, "harvest.json"), good = github("success"), never = github("");
  const say = console.log;
  console.log = () => {};
  await start(file, good).finally(() => { console.log = say; });
  const came = fs.readFileSync(file, "utf8") === text;
  fs.rmSync(dir, { recursive: true });
  const ends = async (g) => { try { await start(file, g); return ""; } catch (err) { return err.message; } };
  const failed = await ends(github("failure")), late = await ends(never);
  const cases = [
    ["one failed look at GitHub, or a log that comes late, does not lose the harvest, and the run of another start is not taken", came && good.starts() === 1],
    ["a run that fails is an error, and so is one that does not end", /"failure"/.test(failed) && /65 minutes; .*502/.test(late) && never.starts() === 1 && !fs.existsSync(file)],
    ["the harvest comes back from a log as it was", open(log, mine.privateKey) === text],
    // Long words only: closed text is letters by chance, and the three letters of "day" came by chance in about one run of ten.
    ["it takes more than one line, and no word of it can be read", lines.length > 2 && !/Coach|Example/.test(lines.join("").replaceAll(MARK, ""))],
    ["another key does not open it", says(() => open(log, other.privateKey), /does not open/)],
    ["one changed letter is an error", says(() => open(asLog([...lines.slice(0, 1), change(lines[1]), ...lines.slice(2)]), mine.privateKey), /does not open/)],
    ["a log with a line less, or with no harvest, is an error", says(() => open(asLog(lines.slice(0, -1)), mine.privateKey), /not whole/) && says(() => open("2026-12-28T10:00:00.1Z x", mine.privateKey), /no harvest/)],
    ["two harvests are never closed in the same way", close(text, out(mine.publicKey))[1] !== lines[1]],
    ["a dry run, an empty one and half a one are no harvest", [{ few: 2 }, { rows: [] }, { live: undefined }].every((m) => says(() => open(asLog(close(make(m), out(mine.publicKey))), mine.privateKey), /no whole harvest/))],
    ["what is no key is refused", ["", "$(id)", "abc", out(crypto.generateKeyPairSync("ed25519").publicKey)].every((k) => says(() => close(text, k), /no key/))],
    ["the workflow starts only by hand, reads only, and gives the key as a value", ((w) => /^on:\n {2}workflow_dispatch:/m.test(w) && !/schedule:|pull_request|push:|: write|secrets\./.test(w) && /HARVEST_KEY: \$\{\{ inputs\.key \}\}/.test(w) && /^run-name: .* \$\{\{ inputs\.key \}\}$/m.test(w) && !/run:.*\$\{\{/.test(w))(fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", WORKFLOW), "utf8"))],
  ];
  const bad = cases.filter(([, ok]) => !ok);
  bad.forEach(([name]) => console.log("SELF-TEST " + name));
  console.log(bad.length ? `collect now self-test: ${bad.length} failed` : `collect now self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

async function main([first, file]) {
  if (first === "--self-test") return await selfTest();
  if (first === "--key") { readKey(process.env.HARVEST_KEY); return 0; }
  if (first === "--close" && file) { console.log(close(fs.readFileSync(file, "utf8"), process.env.HARVEST_KEY).join("\n")); return 0; }
  if (!first || first.startsWith("-")) { console.error("usage: node refresh/jobs/collect-now.js <harvest.json>"); return 2; }
  await start(first);
  return 0;
}

if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (err) => { console.error("collect now: " + err.message); process.exitCode = 1; });
