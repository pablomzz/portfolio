// node apps/portfolio/studio/text-check.js [--self-test]   every text of the built portfolio is in Inter (npm run check:text)
// It builds the portfolio in a new folder and reads the files, so it needs no browser. apps/portfolio/smoke.js looks at the screens.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { build, readList } = require("../build.js");
const { FACES, INTER, named } = require("./text.js");

// What is wrong with one file of a project.
function faults(id, file, text) {
  const found = named(id, text).map((face) => `${file} still names ${face}`);
  if (!file.endsWith(".html")) return found;
  const links = text.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"')\s]*/g) || [];
  if (links.filter((l) => /[?&;]family=Inter[:&]/.test(l)).length !== 1 || !text.includes(INTER)) found.push(`${file} does not load Inter once`);
  return found;
}

function selfTest() {
  const good = `<head>${INTER}</head>`, id = "augenloop-toolkit", tests = [
    ["a page with Inter alone is right", !faults(id, "a.html", good).length],
    ["an old text font in a style is a fault", faults(id, "a.css", "p{font:16px 'DM Sans'}").length === 1],
    ["an old text font in a link is a fault", faults(id, "a.html", good + '<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400">').length === 1],
    ["a page without Inter is a fault", faults(id, "a.html", "<head></head>").length === 1],
    ["a page that loads Inter twice is a fault", faults(id, "a.html", good + INTER).length === 1],
    ["a font file that no style uses is right", !faults("job-funnel", "cv.css", "@font-face{font-family:'IBM Plex Sans';src:url(a)}").length],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([name]) => console.log("FAIL " + name));
  console.log(`text self-test: ${failed.length ? failed.length + " failed" : `ok, ${tests.length} cases`}`);
  return failed.length ? 1 : 0;
}

function main() {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "text-")), "page");
  try {
    build(dir);
    const bad = readList().filter((p) => !(p.id in FACES)).map((p) => `${p.id} is not in the list of studio/text.js`);
    let count = 0;
    for (const { id } of readList()) {
      const root = path.join(dir, "projects", id);
      for (const f of fs.readdirSync(root, { recursive: true }).map(String).filter((f) => /\.(html|css|js)$/.test(f) && !/(^|\/)lib\//.test(f))) {
        count += 1;
        bad.push(...faults(id, `${id}/${f}`, fs.readFileSync(path.join(root, f), "utf8")));
      }
    }
    bad.forEach((b) => console.log("FAIL " + b));
    console.log(bad.length ? `text: ${bad.length} faults` : `text: ok, ${count} files of ${readList().length} projects have Inter for their texts`);
    return bad.length ? 1 : 0;
  } finally {
    fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  }
}

process.exit(process.argv.includes("--self-test") ? selfTest() : main());
