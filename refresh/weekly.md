# The part for every project

It asks each project in `apps/projects.json` three questions, and changes nothing:

1. Do its links open? These are the links in this repository. `kit.md` opens the example postings of the kit, which are only in its database.
2. Does the live page have what this repository has? That is the Live portfolio. The older address of each project has only a page that leads there (`apps/portfolio/moved/`).
3. Do its own checks pass with the date of today?

It says only what is new since the week before. A difference that the owner knows is said once, and again when it changes.

## Steps

1. Make a work folder with a folder `live/` in it. Get the links: `node refresh/links.js --latest <work>/links.json`. It stops when the last run failed, never ran, is older than eight days, or ran before main changed a project or the link check. Then start a new run once: `node refresh/links.js --fresh <work>/links.json`. It waits for that run for at most 35 minutes, so run it in the background. When it stops too, go on without the file: the report says that nobody checked the links. Never use an older result.
2. `node refresh/weekly.js list` prints the projects and their older addresses. Call list_files for each address, and for the Live portfolio. Save each answer as `<work>/live/<id>.txt`, and the last one as `live/portfolio.txt`. The first line is `version <version>`. Then one line for each file: the first 8 letters of its sha256, a space, and its path. Files in `lib/` and `fonts/` can stay out.
   - For an older address, two lines are enough: the version, and the line of `index.html`. Its other files are from before the move, and nobody reaches them.
   - A page that gave no answer gets no file. Never write one from an older list.
3. `node refresh/weekly.js report <work> <state of the last report>`. It builds the portfolio in the work folder, runs the checks of each project, and compares.
4. Look at each line that says NEW before you tell the owner:
   - **A link:** open it once more in another way, such as a fetch of the page. A fetch can give a stored copy from weeks ago, and it says so. Such a copy proves nothing, so the link counts as gone. When the page itself opens, or only asks if you are a person, write its address in `<work>/open.txt`, one in each line. A line that says LOOK AGAIN is such a link from four weeks ago. When it is gone, look for its new address on the same site.
   - **A page:** read one of the named files, and compare it with the built one. The kit's page lists the plans in `docs/`, so a new plan alone changes it. That is not worth a word.
   - **A check:** run it again with `node tools/project.js <id>`, and say in plain words what it found.
5. With an `open.txt`, run step 3 again with the same old state. Then keep `<work>/state.json` as the state for the next report.
6. A line that says WRONG INPUT names a file to make again. When the old state cannot be read, every finding counts as new: say only what matters, and keep the new state. A line that says NOT CHECKED belongs in the report when it was checked the week before.

A repair is not part of this run. A gone link or a red check becomes a pull request when the owner asks for it.
