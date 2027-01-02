// A reading page: the opening has the sky and the hills, and each story is a card. The title of the page takes the face of the studio,
// and all the rest is in Inter.
module.exports = {
  paper: "var(--panel)", ink: "var(--ink)", deep: "var(--accent)",
  band: ".head", title: ".head h1", settle: ".head h1,.head .say", label: ".head .label", card: ".story", main: ".share .main", second: ".share .btn", field: true,
  own: `:root{--st-on:var(--on-accent)}
.st-band{--st-clear:34px;--st-hills:.35;padding-top:26px}
.head h1{font-size:clamp(2rem,6vw,2.375rem);line-height:1.12}`,
};
