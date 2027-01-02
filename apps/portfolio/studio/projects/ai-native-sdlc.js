// The scenes stay in the bold face, because people read them aloud. The six stages are the centre of the first screen.
module.exports = {
  paper: "light-dark(#f7f4ef,#12181c)", ground: "body", deep: "light-dark(#1c5f77,#8fcbe0)", ink: "light-dark(#1c1a17,#ece7de)", settle: ".open,.built",
  title: '[data-screen="welcome"] h1.prompt,h1.last,h1.warn', line: '[data-screen="welcome"] h1.prompt', label: ".eyebrow", quiet: ".lead", name: ".head,.stage-text h3,.reader .who",
  main: ".btn.big:not(.ghost)", second: ".btn.ghost", card: ".card,.stage-text", field: true, rows: ".recap-list", row: ".recap-item", close: ".bye",
  marks: { '.ic[data-stage="1"]': "bulb", '.ic[data-stage="2"]': "pen", '.ic[data-stage="3"]': "wrench", '.ic[data-stage="4"]': "flask", '.ic[data-stage="5"]': "rocket", '.ic[data-stage="6"]': "loop" },
  own: `:root:root{color-scheme:light dark;--stage-line:var(--st-deep);--mm-card:light-dark(#fffdfa,#1c2429);--bg:light-dark(#f7f4ef,#12181c);--surface:var(--mm-card);--ink:light-dark(#1c1a17,#ece7de);--line:light-dark(#e5ded2,#3a454b);--cool:light-dark(#235fd6,#8db2ff);--mid:light-dark(#8e3c8c,#dc9ada);--warm:light-dark(#b84e0a,#ffa76b);--accent:light-dark(#2f6fed,#8db2ff);--ok:light-dark(#1f8a5f,#1c7a54)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body :is(.guess-row .bad,.err,.bad){color:light-dark(#b3261e,#ff9d94)}[tabindex="-1"]:focus-visible{outline-offset:10px}
body .rounds li.on,body .stages [aria-expanded=true] .ic,body .stages button:hover .ic{color:light-dark(#fff,#12181c)}
body{--st-air:15%;--st-warm:44%;--st-hills:.52;--st-high:64%;--ink-soft:light-dark(#575046,#bdb6aa)}
.card,.stage-text{background:var(--mm-card)!important}
.st-title{font-size:clamp(44px,8vw,68px)!important;line-height:1.04!important}h1.warn{font-size:clamp(32px,6vw,50px)!important}h1.last{font-size:clamp(38px,7vw,60px)!important}
.lead{font-size:clamp(17px,2vw,19px)!important}
.open .prompt{margin-top:14px}
[data-screen="welcome"] .open{padding-top:clamp(0px,2vh,20px)}
/* A drawing for each stage, and one line that joins them. "body" comes first, because the page has its own styles after these. */
body .stages{--st-mark:30px;margin:18px 0 0}
body .stages .ic{width:64px;height:64px;background:var(--mm-card);transition:background .25s}body .stages .ic::before{background:var(--st-deep)}
body .stages li+li::before{top:31px;right:calc(50% + 32px);left:calc(-50% + 32px);opacity:.75}
body .stages [aria-expanded=true] .ic,body .stages button:hover .ic{background:var(--st-deep)}body .stages [aria-expanded=true] .ic::before,body .stages button:hover .ic::before{background:light-dark(#fff,#12181c)!important}
body .stages b{font-family:var(--st-serif);font-weight:400;font-size:20px}
body .stages small,body .stage-hint{color:var(--st-ink)}
@media(max-width:560px){body .stages{--st-mark:23px}body .stages .ic{width:46px;height:46px}body .stages li+li::before{top:22px;right:calc(50% + 23px);left:calc(-50% + 23px)}body .stages b{font-size:13.5px;letter-spacing:-.02em}}
body .rounds li.on{background:var(--st-deep);border-color:var(--st-deep)}
body[data-screen="private"]{--st-air:34%;--st-hills:.7}
body .out .quiet-btn{color:var(--st-ink);text-decoration:none;background:color-mix(in oklab,var(--st-paper) 84%,transparent);border-radius:999px;padding:0 18px}
body .sun{width:210px;height:210px;background:radial-gradient(circle,#ffd98a,#ffe3a899 46%,#ffe3a800 70%)}
body .recap-item{grid-template-columns:auto minmax(0,1fr);gap:6px 18px;padding:20px 0}body .recap-item::before{padding-top:7px}
body .bye{font-size:19px!important;color:var(--st-ink)!important}`,
};
