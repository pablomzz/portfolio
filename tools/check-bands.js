// node tools/check-bands.js [--config ops/bands.yaml] [--series <file.json>] [--out ops/out] [--fail-on <1-3>]
// The bands monitor (spec R6, "Closing the loop"). It reads one control band from ops/bands.yaml,
// builds the metric's series (from git, or from a JSON file for tests), and checks the latest points
// with the Western Electric rules against a rolling baseline. Detection is fixed arithmetic, with no model.
// The tier sets the action: 1 logs, 2 writes a diagnosis file, 3 also drafts an intent file.
// Only points beyond the band on its `side` set a tier. A point beyond it on the other side is
// logged as an improvement, at tier 0, and never diagnoses or proposes.
// It writes only under the out folder (ops/out/, ignored by git) and never changes the repo.
// It always appends one JSON line to <out>/bands-log.jsonl. It is a report: it exits 0, unless
// --fail-on <n> is given and the tier is n or higher.
const fs = require("fs");
const path = require("path");
const { root, tryGit, lines } = require("./lib");

// ---- The restricted YAML of ops/bands.yaml ----
// Top-level `key: value` lines, `#` comments, and a `tiers:` block whose lines are
// `<n>sigma: { key: value, key: [a, b] }`. Anything else is an error, so a typo cannot pass silently.
const TOP_KEYS = ["metric", "source", "baseline", "min_points", "rules", "side", "tiers"];
const SIDES = ["high", "low", "both"];
const TIER_KEYS = ["1sigma", "2sigma", "3sigma"];
const TIER_FIELDS = ["action", "routes"];
const ACTIONS = { "1sigma": "log", "2sigma": "diagnose", "3sigma": "propose" };

const stripComment = (line) => line.replace(/\s+#.*$/, "").replace(/^\s*#.*$/, "");
const scalar = (v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v.replace(/^(["'])(.*)\1$/, "$2"));

// "{ action: propose, routes: [intent] }" -> { action: "propose", routes: ["intent"] }
function inlineMap(text, where) {
  const m = text.match(/^\{(.*)\}$/);
  if (!m) throw new Error(`${where}: expected a { key: value } map`);
  const out = {};
  // Split on commas that are not inside [ ].
  const parts = m[1].split(/,(?![^[]*\])/).map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const kv = part.match(/^([A-Za-z_][\w-]*)\s*:\s*(.+)$/);
    if (!kv) throw new Error(`${where}: cannot read "${part}"`);
    const [, key, raw] = kv;
    if (!TIER_FIELDS.includes(key)) throw new Error(`${where}: unknown key "${key}"`);
    const list = raw.match(/^\[(.*)\]$/);
    out[key] = list ? list[1].split(",").map((s) => scalar(s.trim())).filter((s) => s !== "") : scalar(raw.trim());
  }
  return out;
}

function parseBands(text) {
  const conf = {};
  let inTiers = false;
  text.split("\n").forEach((rawLine, i) => {
    const where = `line ${i + 1}`;
    const line = stripComment(rawLine).replace(/\s+$/, "");
    if (!line.trim()) return;
    const indented = /^\s/.test(line);
    const kv = line.trim().match(/^([\w-]+)\s*:\s*(.*)$/);
    if (!kv) throw new Error(`${where}: expected "key: value"`);
    const [, key, value] = kv;
    if (indented) {
      if (!inTiers) throw new Error(`${where}: an indented line belongs only under tiers:`);
      if (!TIER_KEYS.includes(key)) throw new Error(`${where}: unknown tier "${key}"`);
      if (key in conf.tiers) throw new Error(`${where}: tier "${key}" appears twice`);
      conf.tiers[key] = inlineMap(value, where);
      return;
    }
    if (!TOP_KEYS.includes(key)) throw new Error(`${where}: unknown key "${key}"`);
    if (key in conf) throw new Error(`${where}: "${key}" appears twice`);
    inTiers = key === "tiers";
    if (inTiers) {
      if (value) throw new Error(`${where}: tiers: takes an indented block`);
      conf.tiers = {};
    } else {
      if (!value) throw new Error(`${where}: "${key}" has no value`);
      conf[key] = scalar(value);
    }
  });
  return validate(conf);
}

function validate(conf) {
  for (const k of TOP_KEYS) if (!(k in conf)) throw new Error(`missing key "${k}"`);
  if (!/^[a-z][a-z0-9_]*$/.test(conf.metric)) throw new Error(`metric must be a lower-case name, not "${conf.metric}"`);
  if (conf.source !== "git") throw new Error(`source must be git, not "${conf.source}"`);
  const b = String(conf.baseline).match(/^rolling_(\d+)$/);
  if (!b || Number(b[1]) < 2) throw new Error(`baseline must be rolling_<n> with n of 2 or more, not "${conf.baseline}"`);
  conf.window = Number(b[1]);
  if (!Number.isInteger(conf.min_points) || conf.min_points < 2) throw new Error("min_points must be a whole number of 2 or more");
  if (conf.rules !== "western_electric") throw new Error(`rules must be western_electric, not "${conf.rules}"`);
  if (!SIDES.includes(conf.side)) throw new Error(`side must be high, low or both, not "${conf.side}"`);
  for (const t of TIER_KEYS) {
    const tier = conf.tiers[t];
    if (!tier) throw new Error(`tiers: missing ${t}`);
    if (tier.action !== ACTIONS[t]) throw new Error(`tiers: ${t} action must be ${ACTIONS[t]}, not "${tier.action}"`);
  }
  // Tier 3 drafts the intent that the workflow's propose job opens. Without the route it would write nothing.
  const routes = conf.tiers["3sigma"].routes;
  if (!Array.isArray(routes) || !routes.includes("intent")) throw new Error("tiers: 3sigma routes must include intent, as in routes: [intent]");
  return conf;
}

// ---- The series ----

// One point per first-parent "Merge pull request #N" commit, oldest first. The value is the hours from
// the oldest commit the merge brought in (its author date, which a rebase keeps) to the merge commit
// (its committer date). A squash commit has no such start, so it is left out. `cwd` is the repo, the kit by default.
function gitSeries(cwd = root) {
  if (!tryGit(["rev-parse", "HEAD"], cwd)) return { skip: "not a git checkout" };
  if (tryGit(["rev-parse", "--is-shallow-repository"], cwd) === "true") return { skip: "shallow clone, the history is cut off" };
  const merges = lines(tryGit(["log", "--first-parent", "--merges", "--reverse", "--format=%H%x09%cI%x09%s"], cwd))
    .map((l) => l.split("\t")).filter(([, , s]) => /^Merge pull request #\d+/.test(s));
  const points = [];
  for (const [sha, mergedAt, subject] of merges) {
    const dates = lines(tryGit(["log", "--format=%aI", `${sha}^1..${sha}^2`], cwd)).map((d) => new Date(d).getTime());
    if (!dates.length) continue;
    const hours = (new Date(mergedAt).getTime() - Math.min(...dates)) / 36e5;
    points.push({ label: `#${subject.match(/#(\d+)/)[1]} ${mergedAt.slice(0, 10)}`, value: Math.round(hours * 100) / 100 });
  }
  return { points };
}

// A JSON file: an array of numbers, or of { label, value }.
function fileSeries(file) {
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(data)) throw new Error(`${file}: expected a JSON array`);
  return {
    points: data.map((p, i) => {
      const point = typeof p === "number" ? { label: `point ${i + 1}`, value: p } : { label: String(p.label ?? `point ${i + 1}`), value: p.value };
      if (typeof point.value !== "number" || !Number.isFinite(point.value)) throw new Error(`${file}: point ${i + 1} has no number value`);
      return point;
    }),
  };
}

// ---- Detection ----

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sampleSd = (xs) => { const m = mean(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1)); };
const round = (x, d = 2) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

// Each point is set against the mean and sample standard deviation of up to `window` points before it.
// A point with fewer than `minPoints` points before it, or a standard deviation of 0, has no z.
function zScores(values, window, minPoints) {
  return values.map((x, i) => {
    const before = values.slice(Math.max(0, i - window), i);
    if (before.length < minPoints) return { n: before.length, z: null };
    const m = mean(before), sd = sampleSd(before);
    return { n: before.length, mean: m, sd, z: sd > 0 ? (x - m) / sd : null };
  });
}

// A rule looks at one side of the band: sign 1 is above the mean, -1 is below it.
// k of the last n z values beyond `limit` on that side.
function run(zs, n, k, limit, sign) {
  const last = zs.slice(-n).map((p) => p.z);
  if (last.length < n) return false;
  return last.filter((z) => z != null && sign * z > limit).length >= k;
}

// Highest tier first, so the first rule hit names the tier.
const RULES = [
  { id: "rule 1", tier: 3, text: "one point beyond 3σ", hit: (zs, z, sign) => sign * z > 3 },
  { id: "rule 2", tier: 2, text: "2 of 3 points beyond 2σ on the same side", hit: (zs, z, sign) => run(zs, 3, 2, 2, sign) },
  { id: "beyond 2σ", tier: 2, text: "the latest point beyond 2σ", hit: (zs, z, sign) => sign * z > 2 },
  { id: "rule 3", tier: 1, text: "4 of 5 points beyond 1σ on the same side", hit: (zs, z, sign) => run(zs, 5, 4, 1, sign) },
  { id: "beyond 1σ", tier: 1, text: "the latest point beyond 1σ", hit: (zs, z, sign) => sign * z > 1 },
];

// The rules hit on the given sides, highest tier first, each rule once.
const hitsOn = (zs, z, signs) => RULES.filter((r) => signs.some((sign) => r.hit(zs, z, sign)));
// The side the band watches: the signs where a breach counts, and the signs of an improvement.
const SIGNS = { high: { bad: [1], good: [-1] }, low: { bad: [-1], good: [1] }, both: { bad: [1, -1], good: [] } };

function evaluate(points, conf) {
  const values = points.map((p) => p.value);
  if (!values.length) return { skipped: "no points" };
  const zs = zScores(values, conf.window, conf.min_points);
  const latest = zs[zs.length - 1];
  const base = { latest: values[values.length - 1], points: values.length, zs };
  if (latest.n < conf.min_points) return { ...base, skipped: `${latest.n} points before the latest, needs ${conf.min_points}` };
  if (latest.z == null) return { ...base, mean: latest.mean, sd: 0, skipped: "standard deviation is 0" };
  // Only the watched side sets the tier. A hit on the other side is an improvement: logged, and never a tier.
  const { bad, good } = SIGNS[conf.side];
  const hits = hitsOn(zs, latest.z, bad);
  const improvement = hitsOn(zs, latest.z, good);
  return { ...base, mean: latest.mean, sd: latest.sd, z: latest.z, n: latest.n, hits, improvement, tier: hits.length ? hits[0].tier : 0 };
}

// ---- Actions ----

const yymmdd = (d) => d.toISOString().slice(2, 10).replace(/-/g, "");

function evidence(conf, points, r) {
  const rows = points.slice(-8).map((p, j, arr) => {
    const zp = r.zs[r.zs.length - arr.length + j];
    return `| ${p.label} | ${round(p.value)} | ${zp.z == null ? "" : round(zp.z)} |`;
  });
  return [
    `- Metric: \`${conf.metric}\` (source: ${conf.source}; baseline: ${conf.baseline}; rules: ${conf.rules}; side: ${conf.side}).`,
    `- Latest value: ${round(r.latest)}. Baseline of the ${r.n} points before it: mean ${round(r.mean)}, standard deviation ${round(r.sd)}.`,
    `- z of the latest value: ${round(r.z)}. Tier: ${r.tier}.`,
    `- Rules hit: ${r.hits.map((h) => `${h.id} (${h.text})`).join("; ")}.`,
    "",
    "The last points, each set against its own rolling baseline:",
    "",
    "| Point | Value | z |",
    "|---|---|---|",
    ...rows,
  ].join("\n");
}

function diagnosis(conf, points, r, now) {
  return [
    `# Diagnosis: ${conf.metric} is outside its control band`,
    "",
    `Written by the bands monitor (tools/check-bands.js) on ${now.toISOString()}.`,
    "It holds the evidence only. A later read-only step may read this file. It has no secrets and no log text.",
    "",
    "## Evidence",
    "",
    evidence(conf, points, r),
    "",
  ].join("\n");
}

// The intent template's headings (docs/intent/TEMPLATE.md), filled from the evidence.
function intentDraft(conf, points, r, now) {
  return [
    `# Intent: ${conf.metric} breached its control band`,
    "",
    "Author: bands monitor (tools/check-bands.js)",
    `Date: ${yymmdd(now)}`,
    "",
    "## Problem",
    `The bands run found the latest \`${conf.metric}\` point beyond 3σ of its rolling baseline, on the ${conf.side === "both" ? "high or low" : conf.side} side.`,
    "",
    evidence(conf, points, r),
    "",
    "## Outcome",
    `\`${conf.metric}\` is back inside its band, or the owner records why the new level is the normal one.`,
    "",
    "## Who and what it touches",
    "- Users: the owner and the builder, in the review and merge steps.",
    "- Cards and screens: none found by the monitor.",
    "- Data or packs: none found by the monitor.",
    "- Build, scripts or release steps: the pull request flow, and `ops/bands.yaml` if the band changes.",
    "",
    "## Constraints",
    "- The monitor changes nothing in the repo. A fix goes through a plan and the pull request review.",
    "- A fix that changes what a coach does needs an accepted intent file in docs/intent/ first.",
    "",
    "## Open questions",
    "- Is the point a one-off, such as a paused branch, or a change in how work flows?",
    "- Should the metric, the baseline or the tiers in `ops/bands.yaml` change?",
    "",
    "## Done when",
    "- [ ] The cause is named, and a fix pull request or a dismissal is linked to this intent.",
    "- [ ] The next weekly bands run is at tier 1 or lower.",
    "",
    "## Status",
    "Proposed",
    "",
  ].join("\n");
}

function argValue(args, name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

function main(args) {
  const configFile = path.resolve(root, argValue(args, "--config") || "ops/bands.yaml");
  const outDir = path.resolve(root, argValue(args, "--out") || "ops/out");
  const seriesFile = argValue(args, "--series");
  const failOn = argValue(args, "--fail-on");
  if (failOn !== undefined && !/^[1-3]$/.test(failOn)) throw new Error("--fail-on takes 1, 2 or 3");
  const conf = parseBands(fs.readFileSync(configFile, "utf8"));
  const series = seriesFile ? fileSeries(path.resolve(seriesFile)) : gitSeries();
  const r = series.skip ? { skipped: series.skip } : evaluate(series.points, conf);
  const points = series.points || [];
  const now = new Date();

  fs.mkdirSync(outDir, { recursive: true });
  const written = [];
  if (!r.skipped) {
    if (r.improvement.length) {
      console.log(`bands: improvement: ${conf.metric} latest ${round(r.latest)}, mean ${round(r.mean)}, sd ${round(r.sd)}, z ${round(r.z)} (${r.improvement[0].id}, on the good side)`);
    }
    for (let t = 1; t <= r.tier; t++) {
      const action = conf.tiers[`${t}sigma`].action;
      if (action === "log") console.log(`bands: log: ${conf.metric} latest ${round(r.latest)}, mean ${round(r.mean)}, sd ${round(r.sd)}, z ${round(r.z)}`);
      if (action === "diagnose") {
        const file = path.join(outDir, `diagnosis-${conf.metric}.md`);
        fs.writeFileSync(file, diagnosis(conf, points, r, now));
        written.push(file);
      }
      if (action === "propose") {
        const file = path.join(outDir, `intent-${yymmdd(now)}-band-${conf.metric}.md`);
        fs.writeFileSync(file, intentDraft(conf, points, r, now));
        written.push(file);
      }
    }
  }
  const entry = {
    time: now.toISOString(), metric: conf.metric, points: points.length,
    latest: round(r.latest ?? null), mean: round(r.mean ?? null), sd: round(r.sd ?? null), z: round(r.z ?? null),
    rules: (r.hits || []).map((h) => h.id), improvement: (r.improvement || []).map((h) => h.id), tier: r.skipped ? null : r.tier, ...(r.skipped ? { skipped: r.skipped } : {}),
  };
  fs.appendFileSync(path.join(outDir, "bands-log.jsonl"), `${JSON.stringify(entry)}\n`);
  written.forEach((f) => console.log(`bands: wrote ${path.relative(root, f)}`));

  const summary = r.skipped ? `bands: ${conf.metric} skipped (${r.skipped})` : `bands: ${conf.metric} tier ${r.tier} (${r.hits.length ? r.hits[0].id : r.improvement.length ? `improvement: ${r.improvement[0].id}` : "inside the band"})`;
  console.log(`bands: ${points.length} points from ${seriesFile ? path.basename(seriesFile) : conf.source}`);
  console.log(summary);
  if (process.env.GITHUB_OUTPUT) {
    const intent = written.find((f) => /intent-/.test(path.basename(f)));
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `metric=${conf.metric}\ntier=${r.skipped ? 0 : r.tier}\nintent=${intent ? path.relative(root, intent) : ""}\n`);
  }
  return failOn !== undefined && !r.skipped && r.tier >= Number(failOn) ? 1 : 0;
}

module.exports = { parseBands, evaluate, zScores, gitSeries };

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.log(`bands: stopped: ${e.message}`);
    process.exitCode = 2;
  }
}
