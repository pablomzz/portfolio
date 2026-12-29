# Vaivén
A kit of small tools for getting closer to people. `site/index.html` shows five tools, and seven more behind one button. It holds all of them but the 36 questions. `site/preguntas.html` has the 36 questions for two and a timer of four minutes. A mistake breaks a private moment, or calls a person by the wrong gender.

## Must hold
- One tap on the first screen starts a tool, with five tools or fewer, and a tool asks for nothing that it can do without. Before you add a box, a question or a step, say what breaks without it. Check: `kit: the first screen has five tools and each one starts with one tap`, `kit: no tool asks for a name or a choice before it starts`
- The kit only reads the place of the 36 questions, and a tool that was left halfway goes on from its own row. Check: `kit: the row of a tool that was left halfway goes on from there, also from an old save, and changes nothing in it`
- The crisis line of Ocho minutos and the line on who Hace mucho is not for stay on the screen, outside the links that a person has to open. Check: `kit: the crisis line is on the screen that opens Ocho minutos, outside what a person has to open`, `kit: Hace mucho says who it is not for, and forgets the message at the end`
- The first screen of a tool has its drawing, and no later step has one. The drawing gives way to the crisis line on a small phone. Check: `kit: each tool opens with its drawing, and a later step has none`, `question 1 has the drawing, and no other question`, `kit: a drawing is hidden from a screen reader and has no words`
- A slip loses nothing: the last song can be taken back, the words of a person stay as one of the messages, and Listo comes after the message went out. A second tap that comes right after a screen changed does nothing. Check: `kit: the last song can be taken back, also when two people brought it, and old songs can go at once`, `kit: the words of a person stay as one of the messages, and Listo comes after the message went out`
- The bell of the eight minutes rings on every screen of the kit. Check: `kit: the bell of the eight minutes rings also when the person is on another screen`
- A new tool stays out when it needs shared saving, an account or a trained person. The README has the list. One clock runs at a time, and the bell moves to the next step. Siguiente and Atrás never stop the clock: the other step shows it, with a button to stop it. Check: `kit: a tool with steps moves on when its bell rings, and the clock is right in each one`, `kit: one clock runs at a time`, `kit: Siguiente and then Atrás keep the clock that runs, and the other step shows it`, `kit: a bell that rings while the group is on another step moves nobody, and one clock runs at a time`
- A group shares one phone, so the question stays on the screen while they need it. Check: `kit: Juntar mesas keeps the same question in front of the group, also after Atrás`
- Una canción has no connection to a music service, only links to a search. Spotify's developer policy bars games and profiles of users. Check: `kit: nothing on the page sends what a person writes`
- The 36 questions come in the order of the study, 12 in each part, and none comes twice. The index opens the question that it shows. Check: `the 36 questions come in the order of the study, in three parts`, `no question comes twice`, `the index opens the question that it shows`
- A pair that never came before starts at question 1, and a saved place opens where it was. The names are optional. Check: `a pair that never came before starts at question 1, and a saved place opens where it was`, `question 1 says that a question can wait, and leads to the names without losing the place`
- The person who answers first changes with each question. Check: `the person who answers first changes each time`
- No Spanish word says if a person is a woman or a man. Check: `no word says if a person is a woman or a man`
- The timer lasts four minutes, and a pause loses no time. No key or swipe ends it, and a reload keeps its time. Check: `the look into the eyes lasts four minutes`, `a pause keeps the time that is left`, `no key or swipe ends the four minutes`, `a reload in the four minutes keeps the time that is left, and one after them stays at the close`
- The pair does not look at the phone in those minutes: the screen stays on, a bell says the end, and the clock waits when they leave the page. Check: `the screen stays on in the four minutes, and the clock waits when the pair leaves the page`, `the end of the four minutes has a sound and a vibration, and a pause has none`
- The place and the names are saved in the browser of the pair, and a visit to the start keeps the place. Check: `the page saves the place and the names`, `a visit to the start keeps the place in the questions`
- The page names the study and its authors. Check: `the page names the study and its authors`
- The page has no code that sends the names. The case knows the usual ways, so a person also looks at a new address. Check: `nothing on the page sends the names away`

## Commands
- `node tools/project.js mas-cerca`: the checks of this project, in seconds.
- `node tools/cases.js apps/mas-cerca "timer"`: the cases with "timer" in their name.
- There is no build. Serve `apps/mas-cerca/site/` and open it in a browser: the 36 questions open in a frame.

## Before you change it
- `before` in `cases.json` is a stand-in for the screen and the clock, with a visit saved at screen 39, question 36. The cases press the buttons there.
- The check on gender also stops at a new word that ends like "cansado". Read it, and add it to the list if it names a thing. It cannot find each mistake, so a person also reads a new text.
- The clock keeps its time when the pair leaves the last screen. Its end sets four minutes again, and so does each screen before question 36, so a case must end what it starts, and close the index that it opens. The seconds that are left are saved as `t`, and 0 is the close.
- The drawings are in `DRAW` of `index.html`, made from shared parts. The one of the 36 questions stands alone in `preguntas.html`, so a change of the look goes in both.
- The index is a modal dialog. The browser closes it with Escape, and the page has no code for that.
- The page still opens what an older version saved, with the number of the question under `i`.
- The questions come from a study. Read "Whose questions" in the README before you change one or share the page.
- A new Spanish text needs its English in `apps/languages/texts/mas-cerca.en.json`. Run `node apps/languages/build.js --check mas-cerca`.
