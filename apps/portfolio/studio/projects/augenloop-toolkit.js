// The opening is the same on the menu and on each tool: the label with the stage, the title, one quiet sentence. Each stage has its drawing.
// The pages have a dark theme of their own (apps/augenloop-toolkit/dark.js), so the colours here follow it.
module.exports = {
  paper: "var(--bg)", ink: "var(--text)", deep: "light-dark(#a84928,#f0a07c)",
  band: "header.open,#main>.hero", title: "header.open h1,.hero h1", label: ".stage-label", quiet: ".say,.hero .dek", name: "main h2,main h3,main summary h2",
  nav: ".stages", now: ".stages a[aria-current]", card: ".card,#map .stage,.move,.q-card", field: ":is(input[type=text],input[type=number],input[type=date],input:not([type]),select,textarea):not(td *)", close: ".stage-close",
  marks: { ".to-see": "eye", ".to-measure": "ruler", ".to-target": "target", ".to-experiment": "flask", ".to-learn": "bulb" },
  own: `:root{--st-own:#c4622f;--st-warm:34%;--st-on:light-dark(#fff,#1a120e);--st-lift:light-dark(#fff,#4a392e)}html,body{overflow-x:clip}
.st-band{--st-out:50vw;--st-up:120px;--st-air:11%;--st-clear:78px;--st-hills:light-dark(.42,.3)}.st-band::before{background:radial-gradient(46% 78% at 78% 8%,var(--st-sun),transparent),linear-gradient(var(--st-sky),transparent)}.st-band::after{opacity:.4}
header.open{padding-bottom:86px!important}
.stages a{--st-mark:18px}.stages a[aria-current]::before{background:var(--st-on)}
#map h3{--st-mark:22px;display:flex;align-items:center;gap:9px;font-size:22px}#map h3::before{background:var(--c)}
#map .stage{border-top:1px solid var(--st-line)!important}
@media(max-width:699px){.stages a{--st-mark:21px}.st-band{--st-clear:56px;--st-up:200px}header.open{padding-top:26px!important;padding-bottom:62px!important}}`,
};
