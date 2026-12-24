# The part for every project

It asks each project in `apps/projects.json` three questions, and changes nothing:

1. Do its links open?
2. Does the live page have what this repository has? That is the project's part of the Live portfolio, and its own page against its `live.json`.
3. Do its own checks pass with the date of today?

It says only what is new since the week before. A difference that the owner knows is said once.

## Steps

1. Make a work folder with a folder `live/` in it. Get the links: `node refresh/links.js --latest <work>/links.json`. Without them, go on: the report says that nobody checked them.
2. `node refresh/weekly.js list` prints the projects and their own pages. Call list_files for each one, and for the Live portfolio. Save each answer as `<work>/live/<id>.txt`, and the last one as `live/portfolio.txt`. The first line is `version <version>`. Then one line for each file: the first 8 letters of its sha256, a space, and its path. Files in `lib/` and `fonts/` can stay out.
   - For a project's own page, the version alone is enough while it is the one in its `live.json`.
   - The Job Funnel gets new job files each week, so it needs its whole list.
   - A page that gave no answer gets no file. Never write one from an older list.
3. `node refresh/weekly.js report <work> <state of the last report>`. It builds the portfolio in the work folder, runs the checks of each project, and compares.
4. Look at each line that says NEW before you tell the owner:
   - **A link:** open it once more in another way, such as a fetch of the page. When it opens, leave it out. When it is gone, look for its new address on the same site.
   - **A page:** read one of the named files, and compare it with the built one. The kit's page lists the plans in `docs/`, so a new plan alone changes it. That is not worth a word.
   - **A check:** run it again with `node tools/project.js <id>`, and say in plain words what it found.
5. Keep `<work>/state.json` as the state for the next report.

A repair is not part of this run. A gone link or a red check becomes a pull request when the owner asks for it.
