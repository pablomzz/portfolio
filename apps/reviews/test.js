// node apps/reviews/test.js   the rules of the ratings, on a real Postgres that lives for this run only, with the three roles of a Supabase project
// 1. setup.sql runs twice, and test.sql asks what a visitor can and cannot do.
// 2. The stand-in of the previews and the real rules get the same questions, and must give the same answers.
// 3. tools.json, setup.sql, the stand-in and the projects name the same tools.
// It needs the programs of Postgres (GitHub's machines have them). PGBIN says where they are.
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const TOOLS = require("./tools.json");
const standIn = require("./stand-in.js");

const here = (f) => path.join(__dirname, f), read = (f) => fs.readFileSync(here(f), "utf8");
const RULES = 39, VISITS = 21;   // the lines of test.sql: a test that stops early must not look green
let bad = 0;
const ok = (name, good, more = "") => { if (!good) bad += 1; console.log(`${good ? "ok  " : "FAIL"} ${name}${good ? "" : " " + JSON.stringify(more).slice(0, 400)}`); };

function bin() {
  const all = fs.existsSync("/usr/lib/postgresql") ? fs.readdirSync("/usr/lib/postgresql").sort((a, b) => b - a).map((v) => `/usr/lib/postgresql/${v}/bin`) : [];
  const found = [process.env.PGBIN, ...all].find((d) => d && fs.existsSync(path.join(d, "initdb")));
  if (!found) throw new Error("no Postgres here, so the rules of the ratings were NOT tested. Install postgresql, or set PGBIN.");
  return found;
}

// Every question goes to one psql, as a visitor from one address. Each answer is a line of JSON.
const QUESTIONS = (() => {
  const a = "a".repeat(36), b = "b".repeat(36), leave = (more) => ["leave_review", { p_project: "mas-cerca", p_tool: "cuatro", p_stars: 4, p_comment: null, p_lang: "es", p_key: a, ...more }], look = ["read_reviews", { p_project: "mas-cerca" }];
  return [look, leave({}), look, leave({ p_comment: "  Muy   bueno\n" }), look, "show", look, leave({ p_stars: 2, p_comment: "Muy bueno" }), look, leave({ p_comment: "Otro" }), look, leave({ p_key: b, p_lang: "en", p_comment: "It's 'fine' \\ ok" }), "show", look,
    leave({ p_stars: 0 }), leave({ p_stars: 6 }), leave({ p_tool: "x" }), leave({ p_project: "x" }), leave({ p_lang: "fr" }), leave({ p_key: "short" }), leave({ p_comment: "ñ".repeat(500) }), leave({ p_comment: "ñ".repeat(501) }), leave({ p_comment: "   " }),
    ...["https://x.test", "www.algo", "mirá barato.shop!", "ana@mail", "351 555 01 99", "+54 9 351 555-0199", "2020-2024", "a las 21:30, 3 de 10", "casa.arbol", "genial.me encantó", "ñandu.com", "1.2.3", "Sofía.ar dijo", "a.comer ya"].map((t) => leave({ p_comment: t })),
    "hide", look, leave({ p_comment: "Vuelvo" }), look, ["take_back_review", { p_project: "mas-cerca", p_tool: "cuatro", p_key: "c".repeat(36) }], ["take_back_review", { p_project: "mas-cerca", p_tool: "cuatro", p_key: a }], look,
    ...["n261228-1", "n261228-1c", "n261101-9", "n261031-1", "n991231-1", "n261228-0", "n261228-10", "n261328-1", "n261228-1cc", "261228-1", "n261228-1; drop", "n261131-1"].map((t) => leave({ p_project: "ai-signals", p_tool: t })),
    leave({ p_project: "ai-signals", p_tool: "n261228-2", p_comment: "Muy claro" }), leave({ p_project: "ai-signals", p_tool: "n261228-2c", p_comment: "Muy claro" }), leave({ p_project: "ai-signals", p_tool: "n261228-2c", p_comment: "  " }),
    leave({ p_tool: "n261228-1" }), ["read_reviews", { p_project: "ai-signals" }],
    ...[1, 2, 3, 4, 5, 6].flatMap((n) => [leave({ p_tool: "mesa", p_stars: (n * 2) % 5 + 1, p_key: String(n).repeat(36) }), look])];
})();
const q = (v) => (v === null ? "null" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);
const SHOWN = { show: true, hide: false };

async function main() {
  const listed = [...read("setup.sql").matchAll(/\('([a-z]+-[a-z-]+)', '([a-z][a-z0-9-]*)'\)/g)].map((m) => m[1] + "/" + m[2]), want = Object.entries(TOOLS).flatMap(([p, all]) => all.map((t) => `${p}/${t}`));
  ok("setup.sql has the tools of tools.json", listed.join() === want.join(), listed);
  const places = [...read("visits.sql").matchAll(/^ {2}(?:\('.*)$/gm)].flatMap((l) => [...l[0].matchAll(/\('([a-z-]+)', '/g)].map((m) => m[1]));
  ok("visits.sql counts the site and each project of the portfolio", places.sort().join() === ["site", "test", ...JSON.parse(fs.readFileSync(here("../projects.json"), "utf8")).map((p) => p.id)].sort().join(), places);
  ok("the stand-in has them too", JSON.stringify(standIn.TOOLS) === JSON.stringify(TOOLS));
  const page = fs.readFileSync(here("../mas-cerca/site/index.html"), "utf8"), block = /const TOOLS=\{([\s\S]*?)\}\};/.exec(page)[1];
  ok("Vaivén has them too", [...block.matchAll(/^ (\w+):\{/gm)].map((m) => m[1]).join() === TOOLS["mas-cerca"].join());
  ok("the AugenLoop Toolkit has them too", fs.readdirSync(here("../augenloop-toolkit/source/tools")).map((f) => f.replace(".html", "")).filter((t) => t !== "method").sort().join() === [...TOOLS["augenloop-toolkit"]].sort().join());
  for (const p of Object.keys(TOOLS)) ok(`${p} says where its box goes`, fs.existsSync(here(`projects/${p}.js`)));

  const B = bin(), dir = fs.mkdtempSync(path.join(os.tmpdir(), "pg-")), root = process.getuid() === 0;
  if (root) execFileSync("chown", ["postgres", dir]);
  const as = (args) => (root ? execFileSync("runuser", ["-u", "postgres", "--", ...args], { stdio: ["ignore", "ignore", "inherit"], cwd: dir }) : execFileSync(args[0], args.slice(1), { stdio: ["ignore", "ignore", "inherit"] }));
  const sql = (input) => execFileSync(path.join(B, "psql"), ["-h", dir, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt"], { input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  as([path.join(B, "initdb"), "-D", `${dir}/data`, "-U", "postgres", "-A", "trust", "-E", "UTF8", "--locale=C.UTF-8"]);
  as([path.join(B, "pg_ctl"), "-D", `${dir}/data`, "-o", `-c listen_addresses='' -k ${dir}`, "-l", `${dir}/log`, "-w", "start"]);
  try {
    // As a Supabase project starts: three roles, and a new thing in public is open to them.
    sql(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; grant usage on schema public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
    sql(read("setup.sql")); sql(read("setup.sql")); sql(read("visits.sql")); sql(read("visits.sql"));
    const lines = sql(read("test.sql")).trim().split("\n").map((l) => l.split("|"));
    lines.forEach(([, result, ...name]) => ok(`rules: ${name.join("|")}`, result === "ok"));
    ok("rules: all of them ran", lines.length === RULES, lines.length);
    const counted = sql(read("visits-test.sql")).trim().split("\n").map((l) => l.split("|"));
    counted.forEach(([, result, ...name]) => ok(`visits: ${name.join("|")}`, result === "ok"));
    ok("visits: all of them ran", counted.length === VISITS, counted.length);
    ok("rules: nothing stays after the tests", sql("select (select count(*) from public.reviews) + (select count(*) from private.visit_counts) + (select count(*) from private.visit_marks)").trim() === "0");
    ok("rules: only four functions are open to a visitor, and no table or view", sql(`select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute');
      select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname in ('public', 'private') and c.relkind in ('r', 'v') and (has_table_privilege('anon', c.oid, 'select, insert, update, delete') or c.relkind = 'r' and not c.relrowsecurity);`).trim() === "count_visit,leave_review,read_reviews,take_back_review\n0");

    // The same questions to both.
    const store = {}, fake = standIn.database({ getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } });
    const real = sql("set standard_conforming_strings = on;\n" + QUESTIONS.map((x) => (typeof x === "string" ? `update public.reviews set shown = ${SHOWN[x]} where comment is not null;`
      : `begin; set local role anon; select set_config('request.headers', '{"x-forwarded-for":"203.0.113.9"}', true) \\g /dev/null\nselect public.${x[0]}(${Object.entries(x[1]).map(([k, v]) => `${k} => ${q(v)}`).join(", ")}); commit;`)).join("\n")).trim().split("\n").map((l) => JSON.parse(l));
    // The month is the one of the clock of each side.
    const sorted = (v) => (v && v.month ? sorted({ ...v, month: undefined }) : (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : Array.isArray(v) ? v.map(sorted) : v));
    const other = []; let n = 0;
    for (const x of QUESTIONS) {
      if (typeof x === "string") { fake.write(fake.read().map((r) => (r.comment ? { ...r, shown: SHOWN[x] } : r))); continue; }
      const mine = JSON.stringify(sorted(await fake.call(...x))), theirs = JSON.stringify(sorted(real[n++]));
      if (mine !== theirs) other.push([x[1], mine, theirs]);
    }
    ok(`the stand-in answers like the real rules, ${n} times`, n === real.length && !other.length, other);
  } finally {
    as([path.join(B, "pg_ctl"), "-D", `${dir}/data`, "-m", "immediate", "stop"]);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(bad ? `reviews: ${bad} failed` : "reviews: all ok");
  process.exitCode = bad ? 1 : 0;
}
main().catch((e) => { console.error("reviews: " + (e.stderr || e.message)); process.exitCode = 1; });
