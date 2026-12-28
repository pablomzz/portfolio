# The site

`node apps/site/build.js <new folder>` builds the pages for GitHub Pages. `site.json` names the projects that go there, their folders and the reviews database. Only those projects go in: a project that needs claude.ai stops the build, and the job files are never part of it.

`--stand-in` makes a preview whose reviews stay in the browser. `npm run test:site` opens the site in Chromium, in both languages.

The workflow `site.yml` publishes it, and only when a person starts it. The key in `site.json` is the publishable one, and it is public on purpose. The build refuses any other kind.
