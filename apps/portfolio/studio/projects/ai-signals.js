// A reading page: the opening has the sky and the hills, and each story is a card. The titles and the text keep the reading face that the
// person chose, OpenDyslexic or Inter, so the page takes no title face of the studio.
module.exports = {
  paper: "var(--panel)", ink: "var(--ink)", deep: "var(--accent)",
  band: ".head", settle: ".head h1,.head .say", label: ".head .label", card: ".story", main: ".share .main", second: ".share .btn",
  own: `:root{--st-on:var(--on-accent)}
.st-band{--st-clear:34px;--st-hills:.35;padding-top:26px}`,
};
