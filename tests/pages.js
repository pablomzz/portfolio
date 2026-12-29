/* node tests/pages.js [folder] : builds the two pages that the suites read, into tests/ or into the folder.
   reinvention-kit.html       the public page, from apps/kit/build.js. Nearly every suite reads it.
   reinvention-kit-full.html  the page of the root build.js, for a check of something that the public page does not have.
   A suite chooses its page by its file name. */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { page } = require("../tools/assemble.js");
const { build } = require("../apps/kit/build.js");

const to = path.resolve(process.argv[2] || __dirname);
const { out, problems } = page();
if (problems.length) throw new Error(problems.join("; "));
fs.writeFileSync(path.join(to, "reinvention-kit-full.html"), out);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
build(temp);
fs.copyFileSync(path.join(temp, "index.html"), path.join(to, "reinvention-kit.html"));
fs.rmSync(temp, { recursive: true });
console.log(`built the public page and the full page in ${to}`);
