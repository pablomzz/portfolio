// node apps/cena-resuelta/build.js <new folder>   copies the page, index.html, from source/index.html
const fs = require("fs");
const path = require("path");

const html = () => fs.readFileSync(path.join(__dirname, "source", "index.html"), "utf8");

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
