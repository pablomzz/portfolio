// ESLint flat config (https://eslint.org/docs/latest/use/configure/).
// Scope: the build, release and test tooling. The page source in apps/kit/src/ is not linted here:
// apps/kit/src/app/*.js are fragments of one IIFE that build.js joins, so a file alone does not parse.
// apps/*/site/ and apps/*/source/ are the published code of other apps, with their own checks
// (apps/job-funnel/check.js and apps/check-pages.js).
// apps/kit/src/ is checked by build.js (pack-check), tools/scope-map.js and the test suites instead.
const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["node_modules/**", "apps/kit/src/**", "apps/*/site/**", "apps/*/source/**", "apps/one-page/page.js", "apps/kit/page.js", "tests/guard/out*/**", "scratch/**", "out*.html"] },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      "no-constant-condition": ["error", { checkLoops: false }],
      // A name starting with _ is kept on purpose (a call kept for its side effect, a positional slot).
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none", varsIgnorePattern: "^_", destructuredArrayIgnorePattern: "^_" }],
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
  {
    // The suites read the page's own data globals inside page.evaluate callbacks.
    files: ["tests/**/*.js"],
    languageOptions: {
      globals: Object.fromEntries(["PACK", "FEAT", "GOAL", "AIPACK", "ATL", "FDPM", "SAFETY", "COMPETENCIES", "PERSONAS", "CARDS",
        "SIDE_QUESTS", "SIDE_KINDS", "RELEASES", "RESOURCES", "REVIEWER_ROLES", "CAREER_ROLES", "TOUR", "DEMO_COHORT", "LOOP"].map(n => [n, "readonly"])),
    },
  },
];
