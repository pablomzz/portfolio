// node refresh/links.js <out.json> [--few N]
// Opens each link of the kit's Library and of the survival kit's good news, and lists the ones that are gone.
// It reads one page at a time from a site, with a pause. A site that refuses a script is listed as "not read", not as gone.
const fs = require("fs");
const path = require("path");
const { kit } = require("./kit/data.js");

const PAUSE = 1500, AT_ONCE = 12, AGENT = "link-check/1.0 (weekly, low volume)";
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function status(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, { method, redirect: "follow", headers: { "user-agent": AGENT }, signal: AbortSignal.timeout(20000) });
      if (r.body) await r.body.cancel();
      if (r.ok) return { code: r.status, home: new URL(r.url).pathname === "/" && new URL(url).pathname.length > 1 };
      if (method === "GET") return { code: r.status };
    } catch (err) {
      if (method === "GET") return { code: 0, error: err.cause && err.cause.code ? err.cause.code : err.name };
    }
  }
}

async function main(argv) {
  const out = argv.find((a) => a.endsWith(".json"));
  if (!out) {
    console.error("usage: node refresh/links.js <out.json> [--few N]");
    process.exit(2);
  }
  const few = argv.includes("--few") ? Number(argv[argv.indexOf("--few") + 1]) : Infinity;
  const news = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "apps", "survival-kit", "source", "news.json"), "utf8"));
  const links = [...kit().library.map((r) => ({ list: "library", id: r.id, url: r.url })).slice(0, few), ...news.flatMap((n) => n[6].map(([, url]) => ({ list: "survival-kit", id: n[4], url }))).slice(0, few)];
  const sites = Object.values(Object.groupBy(links, (l) => new URL(l.url).host));
  const bad = [], unread = [];
  let ok = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let site = sites.pop(); site; site = sites.pop()) {
      for (const link of site) {
        const r = await status(link.url);
        if ([404, 410].includes(r.code) || r.error === "ENOTFOUND") bad.push({ ...link, code: r.code || r.error });
        else if (r.home) bad.push({ ...link, code: "goes to the home page" });
        else if (r.code >= 200 && r.code < 300) ok += 1;
        else unread.push({ ...link, code: r.code || r.error });
        await wait(PAUSE);
      }
    }
  }));
  fs.writeFileSync(out, JSON.stringify({ day: new Date().toISOString().slice(0, 10), few: Number.isFinite(few) ? few : 0, ok, bad, unread }, null, 1));
  console.log(`links: ${ok} open, ${bad.length} gone, ${unread.length} not read`);
  bad.forEach((b) => console.log(`GONE ${b.list} ${b.id}: ${b.url} (${b.code})`));
}

main(process.argv.slice(2));
