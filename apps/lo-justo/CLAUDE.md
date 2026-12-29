# Clarita la Cuenta
It splits the bill of a night out, in Argentine pesos. A wrong sum makes one person pay for another. The README says what is in this folder.

## Must hold
- The parts of an expense add up to it, to the cent. The transfers pay every debt, before the rounding that a person chooses. Check: `the parts of an expense add up to the expense`, `the transfers leave nobody in debt`, `a transfer rounds to the peso, to 10 or to 100`
- A tip counts only what is marked for a tip, and splits by what each person had. Check: `the tip counts only what has a tip`
- "12,500" and "12.500" are both twelve thousand five hundred, and "2 x 4500" gets a message. Check: `12,500 and 12.500 are the same amount`, `an amount that is not one plain number gets a message, and never becomes another number`
- A new expense keeps who paid, the amount and the people. An edit changes only that expense. Check: `a new expense keeps who paid, the amount and the people`, `an edit of an expense changes that expense and the sum`
- An expense that is not complete stays out of the sum, and the page says so. Check: `an expense that is not complete stays out and says why`
- The screen and the message say who owes, who gets and how much. Check: `the screen says who owes, who gets and who pays whom`, `the message for the group has each sum`, `the message that goes to the group is the one of this bill`
- A deletion can be undone until the next change, with its sums. Check: `an undo brings back what was deleted, with its sums`, `an undo does not take back an alias that changed after the deletion`
- A tick says that one sum was sent. When the sum changes, the tick goes. Check: `a transfer that changed is not marked as sent`, `a tick that an older page saved is still a tick, for the sum of that transfer`
- Money that was marked as sent never leaves the page or the message without a word. Check: `money that was already sent stays on the page when the transfer goes away or turns round`, `the message for the group says what was already sent, also when the debt changed`
- A sum that is marked as sent is not asked for again, in the message or on the card of a person. Check: `a sum that is marked as sent is not asked for again, on the card of a person or in the message`, `a payment that fits no debt keeps its own list and its warning, and changes no card`
- Nobody becomes a payer without a word when the payer leaves, for an expense, the tip or the form. Check: `a tip whose payer leaves the bill has no payer`, `a form whose payer leaves the bill asks who paid, and an undo gives the payer back`
- A bill that the browser cannot save is never lost without a word, and two tabs hold one bill. Check: `a browser that cannot save the bill says so, and the promise at the foot goes`, `a bill that is open in two tabs is one bill`
- A name that a person types never becomes code in the page. Check: `a name cannot break the page`
- A price with marks that do not agree is refused. Check: `a price whose marks do not agree is refused, and is never a thousand times more`
- A person who is in no expense is told so. Check: `a person who comes after the first expense is told that they share none, and one press adds them to all`

## Commands
- `node tools/project.js lo-justo`: the checks of this project, in seconds.
- `node tools/cases.js apps/lo-justo "tip"`: the cases with "tip" in their name.
- `node apps/lo-justo/build.js <new folder>`: makes the page. Open `index.html` in that folder.

## Before you change it
- Every amount in the code is in cents. Only `money` and `plain` turn it into pesos for a person.
- Never copy the live page over `source/index.html`. It has the old faults, such as "12,500" read as 12.50. The README lists what differs.
- The undo keeps a copy of the bill and of the form (`copy`). Each change of the bill must end it: `touched`, or `noUndo` when the example stays an example.
- Each change of the form saves it with `keepDraft`: a letter, a payer or a chip. `draft.payer` is null when the page must ask who paid.
- `S.done` keeps the exact debt of each tick, in cents. Bills from before 23 December 2026 have `true` there, and the page turns it into the debt at the start. A tick is no payment in the sum: `compute` does not know it, and `sends` lists it. `rest` and `paidOff` take it off the transfer that it belongs to.
- The place of an expense in the list decides who pays the extra cent.
- `before` in `cases.json` is a stand-in for the screen. The cases fill in the forms and press the buttons there, then read the text.
- A new Spanish text needs its English in `apps/languages/texts/lo-justo.en.json`. Run `node apps/languages/build.js --check lo-justo`.
