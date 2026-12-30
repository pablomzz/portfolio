// node apps/check-pages.js [--self-test]
// Checks the projects that are one page each, and the menu and the tools of the AugenLoop Toolkit. It fails when:
//   - the page has an email address, a mobile or landline number (free help lines are fine), or a link to a private chat.
//     The map of the museums has the public numbers of the museums;
//   - the page waits for a style or a script of another site;
//   - a script does not parse, or a {{part}} of the survival kit is left in the page.
// It also says whether each page is the same as the last one at its older address (live.json). A difference is not an error: the
// project went on in the portfolio.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const cordoba = require("./cordoba-cultural/build.js");
const cena = require("./cena-resuelta/build.js");
const aiSignals = require("./ai-signals/build.js");
const loJusto = require("./lo-justo/build.js");
const moviePicks = require("./movie-picks/build.js");
const sdlc = require("./ai-native-sdlc/build.js");
const survivalKit = require("./survival-kit/build.js");
const toolkit = require("./augenloop-toolkit/build.js");

const site = (id) => () => fs.readFileSync(path.join(__dirname, id, "site", "index.html"), "utf8");
const PAGES = {
  "survival-kit": survivalKit.page,
  "roleplay-academy": site("roleplay-academy"),
  "noche-de-los-museos": site("noche-de-los-museos"),
  "cordoba-cultural": cordoba.html,
  "ai-signals": aiSignals.html,
  "cena-resuelta": cena.html,
  "mas-cerca": () => ["index.html", "preguntas.html"].map((f) => fs.readFileSync(path.join(__dirname, "mas-cerca", "site", f), "utf8")).join("\n"),
  "ai-native-sdlc": sdlc.html,
  "augenloop-toolkit": () => toolkit.pages().map(toolkit.page).join("\n"),
  "movie-picks": moviePicks.html,
  "coreuta": site("coreuta"),
  "lo-justo": loJusto.html,
};
const PUBLIC_NUMBERS = ["noche-de-los-museos"];
const RULES = [
  [/[\w.+-]+@(?!example\.(?:com|org)\b)[\w-]+\.[a-z]{2,}/i, "an email address"],
  // Argentina: +54 or an area code with its 0, then the number. The free help lines start with 0800.
  [/(?:\+54[\s-]?(?:9[\s-]?)?|\b0(?!800\b))\d{2,4}[\s-]\d{3,4}[\s-]?\d{4}\b/, "a phone number"],
  [/wa\.me\/\d|t\.me\/\w|chat\.whatsapp\.com/, "a link to a private chat"],
  [/\{\{[\w.-]+\}\}/, "a part that the build did not fill in"],
  // The browser draws nothing before a style or a script of another site has come. With media="print" it does not wait.
  [/<link\b(?=[^>]*stylesheet)(?=[^>]*https?:)(?![^>]*media=.print)[^>]*>|@import\s+(?:url\()?["']?https?:|<script\b(?=[^>]*\bsrc=["']?https?:)(?![^>]*\b(?:async|defer)\b)[^>]*>/i, "a file of another site that holds the page back"],
];

function check(name, html) {
  const problems = RULES.flatMap(([rule, what]) => {
    if (what === "a phone number" && PUBLIC_NUMBERS.includes(name)) return [];
    const found = html.match(rule);
    return found ? [`${name} has ${what}: ${found[0]}`] : [];
  });
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    try {
      new vm.Script(code, { filename: name });
    } catch (err) {
      problems.push(`${name} has a script that does not parse: ${err.message}`);
    }
  }
  return problems;
}

function selfTest() {
  const cases = [
    ["a clean page passes", "<script>const a = 1;</script>", null],
    ["an email address fails", "someone@" + "mail.test", /email address/],
    ["a phone number fails", "0351 " + "555 1234", /phone number/],
    ["a mobile number fails", "+54 9 351 " + "555-1234", /phone number/],
    ["a free help line passes", "0800 555 1234", null],
    ["a private chat fails", "https://wa.me/" + "5490000", /private chat/],
    ["a share link with no number passes", "https://wa.me/?text=", null],
    ["a broken script fails", "<script>const = 1</script>", /does not parse/],
    ["an empty part fails", "{{news}}", /did not fill in/],
    ["a font that the page waits for fails", '<link href="https://fonts.example/a" rel="stylesheet">', /holds the page back/],
    ["an import of a style from another site fails", "<style>@import url(https://fonts.example/a);</style>", /holds the page back/],
    ["a script of another site fails", '<script src="https://cdn.example/a.js"></script>', /holds the page back/],
    ["a font that comes later passes", '<link href="https://fonts.example/a" rel="stylesheet" media="print" onload="this.media=\'all\'">', null],
  ];
  const bad = cases.filter(([name, html, want]) => {
    const problems = check("page", html);
    const ok = want ? problems.some((p) => want.test(p)) : !problems.length;
    if (!ok) console.log(`SELF-TEST ${name}: got ${JSON.stringify(problems)}`);
    return !ok;
  });
  console.log(bad.length ? `pages self-test: ${bad.length} of ${cases.length} cases differ` : `pages self-test: ${cases.length} cases ok`);
  return bad.length ? 1 : 0;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  let bad = 0;
  for (const [name, page] of Object.entries(PAGES)) {
    const html = page();
    const record = path.join(__dirname, name, "live.json"), live = fs.existsSync(record) && JSON.parse(fs.readFileSync(record, "utf8"));
    const same = live && crypto.createHash("sha256").update(html).digest("hex") === live.sha256;
    const problems = check(name, html);
    problems.forEach((p) => console.log("PAGE " + p));
    console.log(!live ? `${name}: it never had an older address` : `${name}: ${same ? "same as" : "differs from"} the last page at its older address, ${live.version}`);
    bad += problems.length;
  }
  console.log(bad ? `pages check: ${bad} problem(s)` : "pages check: ok");
  return bad ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
