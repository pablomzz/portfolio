// It keeps its own title face, its three glows, and the dark for the four minutes. The hills take the colour of each part.
module.exports = {
  paper: "var(--bg)", ground: "body", deep: "var(--ink)", label: ".eyebrow",
  card: ".parts button", press: ".parts button",
  marks: { '.ic[data-ic="intro"]': "talk", '.ic[data-ic="1"]': "seed", '.ic[data-ic="2"]': "moon", '.ic[data-ic="3"]': "heart", '.ic[data-ic="end"]': "eye",
    '.ic[data-ic="preguntas"]': "talk", '.ic[data-ic="ocho"]': "clock", '.ic[data-ic="hace"]': "send", '.ic[data-ic="cancion"]': "note", '.ic[data-ic="cuatro"]': "people",
    '.ic[data-ic="mano"]': "box", '.ic[data-ic="buendia"]': "sun", '.ic[data-ic="repreguntar"]': "ear", '.ic[data-ic="mesa"]': "cup", '.ic[data-ic="silencio"]': "book", '.ic[data-ic="juntar"]': "loop", '.ic[data-ic="martes"]': "bell" },
  own: `:root{--st-own:var(--b2)}body::before,body::after{display:none!important}
.app{position:relative;z-index:1}
/* Two hills in front of the glows, each in the colour of the part. */
.field::before,.field::after{content:"";position:absolute;inset:auto 0 0;height:48%;z-index:1;-webkit-mask:var(--d) center bottom/max(100%,1200px) 100% no-repeat;mask:var(--d) center bottom/max(100%,1200px) 100% no-repeat}
.field::before{--d:var(--h1);background:color-mix(in oklab,var(--b2) 62%,var(--bg));opacity:.75}
@media(max-width:600px){.field::before,.field::after{height:40%}}
.field::after{--d:var(--h2);background:color-mix(in oklab,var(--b1) 72%,var(--b2));opacity:.62}
:root[data-mood="4"] .field::before,:root[data-mood="4"] .field::after,:root[data-mood="5"] .field::before,:root[data-mood="5"] .field::after{opacity:.9;background:color-mix(in oklab,var(--b2) 34%,var(--bg))}
:root[data-mood="4"] .field::after,:root[data-mood="5"] .field::after{background:color-mix(in oklab,var(--b1) 18%,var(--bg))}
:root[data-mood="5"] .blob:nth-child(3){opacity:1;bottom:-18vmax}
.st-label,.eyebrow{color:var(--ink)!important}.eyebrow .ic{--st-mark:22px}
.lede{font-style:italic}
.round{background:color-mix(in srgb,var(--bg) 60%,transparent)}
.pill{background:color-mix(in srgb,var(--bg) 60%,transparent)}
.parts button{background:linear-gradient(color-mix(in oklab,var(--p) 20%,var(--bg)),color-mix(in oklab,var(--p) 46%,var(--bg)))!important;isolation:isolate;padding-bottom:34px!important}
.parts button::after{content:"";position:absolute;inset:auto 0 0;height:74px;z-index:-1;background:color-mix(in oklab,var(--p) 78%,var(--bg));opacity:.8;-webkit-mask:var(--h2) center bottom/420px 74px no-repeat;mask:var(--h2) center bottom/420px 74px no-repeat}
.tools .ic{--st-mark:26px;align-self:center}.parts .ic{--st-mark:28px;justify-content:start;margin-bottom:4px}
.parts button[aria-selected=true]{border-color:var(--ink)!important;box-shadow:inset 0 0 0 1px var(--ink)!important}`,
};
