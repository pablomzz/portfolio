/* The address of the page: #<project>--<part>, where a part is the name of a screen inside the project. page.html reads it and writes it.
   - It changes in place, so the button to go back has no new step.
   - history.state.own marks an address that the page wrote. Such an address opens its part after a reload. A project that still
     runs behind another one stays as the person left it, because a new start would lose what they did not save. */
const ADDRESS = {
  // Only a short name. A project says the names of its public screens, never what a person typed, picked or saved.
  part: (name) => (/^[\w-]{1,60}$/.test(name || "") ? name : ""),
  write(to) {
    if (location.hash === to && history.state?.own) return;
    try { history.replaceState({ own: true }, "", to); } catch (e) { /* the place around the page keeps its address */ }
  },
  // The part that the page has to open now, or none.
  asks: (part, runs) => (part && !(runs && history.state?.own) ? part : ""),
};
if (typeof module !== "undefined") module.exports = ADDRESS;
