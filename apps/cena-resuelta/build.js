// node apps/cena-resuelta/build.js <new folder>   makes the page, index.html, from source/index.html with the drawings in it
const fs = require("fs");
const path = require("path");

const read = (name) => fs.readFileSync(path.join(__dirname, "source", name), "utf8");
const html = () => {
  const parts = read("index.html").split("{{drawings.js}}");
  if (parts.length !== 2) throw new Error("source/index.html needs {{drawings.js}} once");
  return parts.join(read("drawings.js").trim());
};

function build(dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error(dest + " is not empty; give a new folder");
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "index.html"), html());
}

if (require.main === module) {
  const dest = process.argv[2];
  if (!dest) {
    console.error("usage: node apps/cena-resuelta/build.js <new folder>");
    process.exit(2);
  }
  build(dest);
  console.log(`built ${dest}`);
}

module.exports = { build, html };
