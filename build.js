// node build.js [out.html] : assembles apps/kit/src/ into the single published page (English only since v60).
// Goal packs are data: each apps/kit/src/packs/<id>.json is checked (tools/pack-check.js) and joined into the
// data script as "05-pack-<id>.js". A bad pack stops the build. The joining lives in tools/assemble.js.
const fs = require("fs");
const { page } = require("./tools/assemble.js");

const res = page();
if (res.problems.length) {
  console.error("pack check failed:\n  " + res.problems.join("\n  "));
  process.exit(1);
}
const dest = process.argv[2] || "../reinvention-kit.html";
fs.writeFileSync(dest, res.out);
console.log("built", dest, res.out.length, "bytes", res.packs ? "(" + res.packs + " packs checked)" : "");
