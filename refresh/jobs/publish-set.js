// node refresh/jobs/publish-set.js <merged folder> <new folder>
// Makes the two sets of job files that a refresh may publish, from the files that merge.py wrote:
//   own/     the files as they are, with one person's scores: for a page that only its reader can open
//   public/  the same roles without scores, private contacts, addresses, ratings, and roles seen only on LinkedIn: for the pages that anyone can open
// It fails when the public set still holds one of these. It publishes nothing.
const fs = require("fs");
const path = require("path");
const publicData = require("../../apps/one-page/public-data.js");

const [from, to] = process.argv.slice(2);
if (!from || !to) {
  console.error("usage: node refresh/jobs/publish-set.js <merged folder> <new folder>");
  process.exit(2);
}
if (fs.existsSync(to) && fs.readdirSync(to).length) throw new Error(to + " is not empty; give a new folder");
const own = publicData.read(from);
const clean = publicData.clean(own);
const found = publicData.problems(clean);
if (found.length) {
  found.forEach((p) => console.log("NOT PUBLIC " + p));
  console.log("publish set: stopped, nothing was written");
  process.exit(1);
}
for (const [name, files] of Object.entries({ own, public: clean })) {
  fs.mkdirSync(path.join(to, name), { recursive: true });
  publicData.write(path.join(to, name), files);
}
console.log(`publish set: ${own.core.r.length} roles in own/, ${clean.core.r.length} in public/, public/ is ready for anyone`);
