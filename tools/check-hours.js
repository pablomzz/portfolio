// node tools/check-hours.js [--self-test]
// The coach panel's guardrail (docs/project/coach-panel-261025-findings.md): each card gets one hour a week,
// one hour each weekday. This fails when coach-facing text still promises a session longer than that. It reads
// each number with its unit, in digits or in words ("two hours", "2-hour", "75 minutes", "seventy-five minutes"),
// and a few lengths with no number ("two sessions", "an hour and a half", "half a day").
// It reads every string in apps/kit/src/packs/*.json, and the code (comments removed) of every app and data file. It skips what has a real length of its own: the Library, the recall cards (facts from
// a source), the demo coach, the profile template, a reading note that starts with "optional", and the
// description of a reading slice (crs.sec), which names its source's own length.
// --self-test runs fixed samples through the same rules. Exits 1 on any finding.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const HOUR = 60;
const ONES = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
// A number as people write it, in digits or in words up to ninety-nine, and then its unit: "2-hour", "75 minutes", "seventy-five min".
// A length that somebody saved is a result, and not a session.
const LENGTH = new RegExp(`(?<![\\w.])(\\d+(?:\\.\\d+)?|(?:${TENS.join("|")})(?:-(?:${ONES.slice(0, 9).join("|")}))?|${[...ONES].sort((a, b) => b.length - a.length).join("|")})[ -](hour|hr|minute|min)s?\\b(?! saved)`, "gi");
const IN_WORDS = /\b(an hour and a (half|quarter)|half a day|a (full|whole) day|two sessions)\b/i;
const numberOf = (w) => (/^\d/.test(w) ? Number(w) : w.toLowerCase().split("-").reduce((n, x) => n + (ONES.indexOf(x) + 1 || (TENS.indexOf(x) + 2) * 10), 0));
// Top-level pack keys that hold real lengths or templates, not the plan's time.
const SKIP_KEYS = new Set(["library", "cards", "demo", "profile"]);
// Every app and data file, except the ones that hold real lengths or history: the Library, the goal Library,
// the demo coach (its data and its loader) and the Version history.
const SKIP_CODE = new Set(["apps/kit/src/data/10-library.js", "apps/kit/src/data/11-goal-library.js", "apps/kit/src/data/80-demo.js", "apps/kit/src/data/87-releases.js", "apps/kit/src/app/20d-demo.js"]);
const CODE_FILES = ["apps/kit/src/app", "apps/kit/src/data"].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".js")).sort().map((f) => d + "/" + f)).filter((f) => !SKIP_CODE.has(f));

// The words that promise more than one hour, or "".
function hit(text) {
  for (const m of text.matchAll(LENGTH)) if (numberOf(m[1]) * (/^h/i.test(m[2]) ? HOUR : 1) > HOUR) return m[0];
  return (text.match(IN_WORDS) || [""])[0];
}

function packFindings(name, pack) {
  const out = [];
  const walk = (v, where) => {
    if (typeof v === "string") {
      if (/\.learn\[\d+\]\[1\]$/.test(where) && /^optional/i.test(v)) return;
      if (/\.crs\.sec$/.test(where)) return;
      const p = hit(v);
      if (p) out.push(`${name}${where}: "${p}"`);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], `${where}.${k}`);
  };
  for (const k of Object.keys(pack)) if (!SKIP_KEYS.has(k)) walk(pack[k], "." + k);
  return out;
}

// Comments are removed first, so a note about an old version does not count. A "//" inside a url is kept.
function codeFindings(name, code) {
  const out = [];
  const stripped = code.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'\\])\/\/[^\n]*/g, "$1");
  stripped.split("\n").forEach((line, i) => {
    const p = hit(line);
    if (p) out.push(`${name}:${i + 1}: "${p}"`);
  });
  return out;
}

function run() {
  const found = [];
  const packDir = path.join(root, "apps", "kit", "src", "packs");
  for (const f of fs.readdirSync(packDir).filter((n) => n.endsWith(".json")).sort()) {
    found.push(...packFindings(f, JSON.parse(fs.readFileSync(path.join(packDir, f), "utf8"))));
  }
  for (const f of CODE_FILES) found.push(...codeFindings(f, fs.readFileSync(path.join(root, f), "utf8")));
  return found;
}

function selfTest() {
  const flagged = [
    "Before week 1: about three hours, in two sessions, not counted in week 1.",
    "Optional: two sessions of about 90 minutes.",
    "Reading for 45 to 90 minutes a week.",
    "Each weekday is one card's two-hour session.",
    "Checkpoint 1, 90 minutes.",
    "The checkpoint adds about 1.5 hours.",
    "one 90-minute build slice",
    "about 180 minutes in all",
    "one 2-hour session",
    "Checkpoint 1, 75 minutes.",
    "a 75-minute build",
    "seventy-five minutes of reading",
    "about 90 min",
    "1.5-hour blocks",
    "a 12-hour week",
    "an hour and a half",
    "half a day for the build",
  ];
  const clean = ["Optional: one session of about one hour.", "Checkpoint 1, 40 minutes.", "about 15 minutes a week",
    "a 60-minute kickoff", "one 1-hour session", "sixty minutes", "0.5 hours", "week 12, hours later", "the first 90 days", "Next 18 minutes: read it", "twenty-four cards in five minutes", "four to six hours saved a week"];
  const bad = [];
  let n = 0;
  const ok = (c, msg) => { n++; if (!c) bad.push(msg); };
  flagged.forEach((t) => ok(packFindings("x", { weeks: [{ connect: t }] }).length, "missed: " + t));
  clean.forEach((t) => ok(!packFindings("x", { weeks: [{ connect: t }] }).length, "flagged: " + t));
  ok(!packFindings("x", { library: [{ why: "two hours" }], cards: [["S1", "C1", "q", "About two hours."]] }).length, "flagged a skipped key");
  ok(!packFindings("x", { weeks: [{ learn: [["SAF-02", "optional: a two-hour orientation"]] }] }).length, "flagged an optional reading note");
  ok(packFindings("x", { weeks: [{ learn: [["SAF-02", "a two-hour orientation"]] }] }).length, "missed a required reading note");
  ok(!packFindings("x", { weeks: [{ crs: { sec: "lesson 3 (the course is 4 hours)", m: 25 } }] }).length, "flagged a slice description");
  ok(!codeFindings("x.js", "/* each weekday is a two-hour session */\nconst a=1; // 90 minutes\n").length, "flagged a comment");
  ok(codeFindings("x.js", "h+=$t(\"Two sessions of about 90 minutes\");").length, "missed a string in code");
  ok(!codeFindings("x.js", "const u=\"https://x.test/a\"; // two hours\n").length, "a url broke comment removal");
  bad.forEach((b) => console.log("HOURS self-test " + b));
  console.log(bad.length ? `hours self-test: ${bad.length} failure(s)` : `hours self-test: ${n} cases ok`);
  return bad.length === 0;
}

if (process.argv.includes("--self-test")) {
  process.exitCode = selfTest() ? 0 : 1;
} else {
  const found = run();
  found.forEach((f) => console.log("HOURS " + f));
  console.log(found.length ? `hours check: ${found.length} line(s) promise more than one hour` : "hours check: ok, every session fits one hour");
  process.exitCode = found.length ? 1 : 0;
}
