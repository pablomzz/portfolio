// A bar table with warm paper. The pizza with its slice apart is the drawing of the page, and each step has a small one.
module.exports = {
  paper: "var(--bg)", deep: "var(--accent)",
  band: "header", title: "h1", label: ".kicker", quiet: ".say", name: "h2,h3", card: ".card", main: ".primary", second: "button:not(.primary)", field: true, note: ".banner:has([data-act=reset])", close: ".fin",
  marks: { "#h-people": "people", "#h-gastos": "cup", "#h-res": "bill" },
  own: `:root{--st-on:var(--accent-ink);--st-lift:light-dark(#fff,#4a4020);--st-own:#c08a00}html,body{overflow-x:clip}
.st-band{--st-out:50vw;--st-up:0px;--st-air:16%;--st-warm:38%;--st-clear:74px;padding-bottom:80px;margin-bottom:-10px}
.st-band::before{background:radial-gradient(44% 80% at 72% 12%,var(--st-sun),transparent),linear-gradient(var(--st-sky),transparent)}
h2{--st-mark:26px}`,
};
