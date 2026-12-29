// node apps/portfolio/small.js [--self-test]
// The two WebP files of each picture, for the slides and the cards: <id>.<en or es>.720.webp and .1440.webp. The JPEG beside them is their
// source, and the picture of a shared link. pictures.js makes the two in the browser that takes the pictures, because the build has only Node,
// and nothing there writes WebP. This file knows their names and what they may weigh. It says what is wrong, and the build stops on it:
//   - a file is missing, or has another width than its name says;
//   - it was made from an older JPEG (small.json has the mark of the JPEG that each one comes from);
//   - it is heavier than its limit, or the cards of the first slide are too heavy together. A phone loads those before anything else.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "pictures"), RECORD = path.join(dir, "small.json");
const LIMIT = { 720: 64000, 1440: 170000 };   // bytes. The heaviest one is a map with many streets
const FIRST = 120000;                         // the small pictures of all the cards of the first slide, in one language
const WIDTHS = Object.keys(LIMIT).map(Number), QUALITY = 0.8;
const file = (id, lang, width) => `${id}.${lang}.${width}.webp`;
const markOf = (jpeg) => crypto.createHash("sha256").update(jpeg).digest("hex").slice(0, 16);

// The width in the head of a WebP file: the plain kind, or the one with a part for extras.
function widthOf(b) {
  if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return 0;
  const kind = b.toString("latin1", 12, 16);
  return kind === "VP8 " ? b.readUInt16LE(26) & 0x3fff : kind === "VP8X" ? b.readUIntLE(24, 3) + 1 : 0;
}

const read = (name) => { const at = path.join(dir, name); return fs.existsSync(at) ? fs.readFileSync(at) : null; };
const record = () => (fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, "utf8")) : {});

// ids: the projects. cards: the ones on the first slide.
function problems(ids, cards, { get = read, made = record() } = {}) {
  const found = [], kb = (n) => Math.round(n / 1000) + " KB", again = "; run apps/portfolio/pictures.js --small";
  for (const lang of ["en", "es"]) {
    for (const id of ids) {
      const jpeg = get(`${id}.${lang}.jpg`);
      if (jpeg && made[`${id}.${lang}`] !== markOf(jpeg)) found.push(`the small pictures of ${id} in ${lang} come from another JPEG${again}`);
      for (const width of WIDTHS) {
        const name = file(id, lang, width), b = get(name);
        if (!b) found.push(`there is no pictures/${name}${again}`);
        else if (widthOf(b) !== width) found.push(`pictures/${name} is ${widthOf(b)} pixels wide${again}`);
        else if (b.length > LIMIT[width]) found.push(`pictures/${name} weighs ${kb(b.length)}, and ${kb(LIMIT[width])} is the limit: choose a calmer screen in pictures.js`);
      }
    }
    const first = cards.reduce((sum, id) => sum + (get(file(id, lang, WIDTHS[0]))?.length || 0), 0);
    if (first > FIRST) found.push(`the cards of the first slide load ${kb(first)} in ${lang}, and ${kb(FIRST)} is the limit`);
  }
  return found;
}

function selfTest() {
  const webp = (width, size = 100) => { const b = Buffer.alloc(size); b.write("RIFF", 0); b.write("WEBPVP8 ", 8); b.writeUInt16LE(width, 26); return b; };
  const all = (more = {}) => { const f = { ...Object.fromEntries(["en", "es"].flatMap((l) => ["a", "b"].flatMap((id) => [[`${id}.${l}.jpg`, Buffer.from(id + l)], [file(id, l, 720), webp(720)], [file(id, l, 1440), webp(1440)]]))), ...more }; return (name) => f[name] || null; };
  const made = Object.fromEntries(["en", "es"].flatMap((l) => ["a", "b"].map((id) => [`${id}.${l}`, markOf(Buffer.from(id + l))])));
  const ask = (more, record = made) => problems(["a", "b"], ["a", "b"], { get: all(more), made: record });
  const tests = [
    ["two pictures that are right give no problem", !ask().length],
    ["a missing one stops the build", ask({ "a.en.720.webp": null }).join() === "there is no pictures/a.en.720.webp; run apps/portfolio/pictures.js --small"],
    ["a new JPEG with the old small ones stops the build", /b in es come from another JPEG/.test(ask({ "b.es.jpg": Buffer.from("new") }).join())],
    ["one that nobody noted stops the build", ask({}, {}).length === 4],
    ["another width than its name stops the build", /720\.webp is 1440 pixels wide/.test(ask({ "a.en.720.webp": webp(1440) }).join())],
    ["a file that is no WebP stops the build", /720\.webp is 0 pixels wide/.test(ask({ "a.en.720.webp": Buffer.alloc(100) }).join())],
    ["64,001 bytes are too many for 720 pixels, and 64,000 are not", /weighs 64 KB/.test(ask({ "a.en.720.webp": webp(720, 64001) }).join()) && !ask({ "a.en.720.webp": webp(720, 64000) }).length],
    ["two cards of 61,000 bytes are too heavy together", /load 122 KB in en/.test(ask({ "a.en.720.webp": webp(720, 61000), "b.en.720.webp": webp(720, 61000) }).join())],
  ];
  const failed = tests.filter(([, ok]) => !ok);
  failed.forEach(([n]) => console.log("small pictures self-test failed: " + n));
  console.log(`small pictures self-test: ${tests.length - failed.length}/${tests.length} ok`);
  return failed.length;
}

module.exports = { dir, RECORD, WIDTHS, QUALITY, file, markOf, record, problems };

if (require.main === module) {
  if (process.argv[2] === "--self-test") process.exitCode = selfTest() ? 1 : 0;
  else {
    const ids = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "projects.json"), "utf8")).map((p) => p.id), { cards } = require("./start.json"), bad = problems(ids, cards);
    bad.forEach((b) => console.log("FAIL " + b));
    const kb = (lang) => Math.round(cards.reduce((n, id) => n + (read(file(id, lang, WIDTHS[0]))?.length || 0), 0) / 1000);
    console.log(bad.length ? `small pictures: ${bad.length} problems` : `small pictures: ${ids.length * 2 * WIDTHS.length} files are right. The cards of the first slide load ${kb("en")} KB in English and ${kb("es")} KB in Spanish`);
    process.exitCode = bad.length ? 1 : 0;
  }
}
