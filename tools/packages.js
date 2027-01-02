// const { use } = require("./packages");   use("acorn") gives the package, from npm ci or from the container
// A cloud container of Claude has some packages in a folder of its own. With them the checks run in a fresh copy of this
// repository, with no install. node_modules always wins, so GitHub uses the versions of package-lock.json.
const path = require("path");

const CONTAINER = "/opt/node-tools/node_modules";

function use(name) {
  for (const from of [name, path.join(CONTAINER, name)]) {
    try { return require(from); } catch (err) {
      // Only a package that is not there moves on. One that is there and breaks says so.
      if (err.code !== "MODULE_NOT_FOUND" || !err.message.startsWith(`Cannot find module '${from}'`)) throw err;
    }
  }
  throw new Error(`The package ${name} is not here. Run: npm ci`);
}

module.exports = { use };
