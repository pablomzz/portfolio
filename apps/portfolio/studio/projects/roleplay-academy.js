// Its colour is the one of the game that a person chose. Its title keeps its own face, and each game has a drawing.
const GAMES = { toon: "bomb", lasers: "rocket", oracle: "orb", hitos: "sword", fate: "cards", dnd5e: "die", fiasco: "loot", follow: "flag", cthulhu: "deep", pendragon: "crown", storm: "flame", farwest: "hat", dnd35: "crest", add2e: "tower", darksun: "dunes", comandos: "chute", cyber: "chip" };
module.exports = {
  paper: "var(--bg)", ground: "body", settle: "#home .opening,#play .opening,#closing,.demo",
  label: ".label", quiet: ".quiet", nav: ".views", tab: ".views button", now: ".views button[aria-selected=true]",
  main: "button.pri,a.pri", second: ".second,.sm,.bar button:not(.pri)", field: "input[type=text],input[type=number],input:not([type]),select,textarea", card: ".view>.card,.side>.card,#closing,.demo", press: ".tok,.due .lv", close: ".end",
  marks: { ...Object.fromEntries(Object.entries(GAMES).map(([id, name]) => [`.gi[data-g="${id}"]`, name])), "#t-play": "die", "#t-practice": "pen", "#t-progress": "star", "#t-real": "people", "#t-settings": "wrench" },
  own: `:root{--st-soft:color-mix(in oklab,var(--st-ink) 90%,var(--st-paper))}
body{--st-own:var(--moss);--st-deep:color-mix(in srgb,var(--acc) 72%,#000);--st-hills:.62;--st-high:62%;--st-air:20%;--st-warm:58%;background:var(--bg)!important;padding-bottom:40px}
.opening{padding-block:clamp(14px,5vh,54px) clamp(6px,2vh,22px)}.opening h1{font-size:clamp(36px,6.6vw,66px)}.opening .st-quiet,.quiet{font-size:clamp(17px,2vw,19px)!important}
.st-card{background:var(--card)!important}#play .opening{max-width:none}
footer{color:var(--ink)!important}
/* The views: a drawing and a word. */
.views{padding:4px}.views button{display:inline-flex;align-items:center;justify-content:center;gap:8px;--st-mark:18px}.views button::before{background:currentColor!important}
@media(max-width:600px){.views button::before{display:none!important}}
@media(max-width:380px){.views button{padding-inline:5px!important}}
@media(max-width:340px){.views{padding-right:22px;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 26px),#0003);mask:linear-gradient(90deg,#000 calc(100% - 26px),#0003)}}
/* The chosen game stands on its own hill. */
.gi{--st-deep:var(--moss);--st-mark:30px}
.gi.big{--st-mark:60px;position:relative;width:128px;height:128px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 74% 22%,#ffd98a66,transparent 46%),color-mix(in oklab,var(--moss) 14%,var(--card));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--moss) 40%,transparent)}
.gi.big::after{content:"";position:absolute;inset:0;background:color-mix(in oklab,var(--moss) 36%,var(--card));-webkit-mask:var(--h2) center bottom/320% 130% no-repeat;mask:var(--h2) center bottom/320% 130% no-repeat}
.gi.big::before{z-index:1;margin-top:-6px}
@media(max-width:520px){.gi.big{--st-mark:44px;width:92px;height:92px}}
.tok{border-radius:14px;background:color-mix(in oklab,var(--moss) 5%,var(--card))}.tok[aria-pressed=true]{background:color-mix(in oklab,var(--moss) 15%,var(--card))}
/* The table: felt inside a wooden edge, with paper, cards and dice on it. */
.felt{border:9px solid color-mix(in oklab,#80552f 70%,var(--card))!important;border-radius:30px;background:radial-gradient(120% 90% at 50% 0,color-mix(in oklab,var(--moss) 14%,var(--card)),color-mix(in oklab,var(--moss) 34%,var(--card)));box-shadow:inset 0 3px 16px #0003,0 14px 30px -20px #0008}
.felt .msg{box-shadow:0 1px 2px #0002,0 6px 14px -10px #0006}.felt .msg.note{box-shadow:none;color:var(--ink);font-weight:500}
.felt .msg.gm{background:color-mix(in srgb,var(--gold) 9%,var(--card))}.felt .mapbox{transform:rotate(-.35deg);box-shadow:inset 0 0 40px rgba(90,60,20,.35),0 6px 16px -10px #0008}
.felt .roll{background:var(--card);border-width:1px;border-radius:18px}.felt .die{width:64px;height:64px}
.felt .opts{gap:12px}.felt .opt:nth-child(odd) [data-o]{transform:rotate(-1.2deg)}.felt .opt:nth-child(even) [data-o]{transform:rotate(1deg)}.felt .opts button[data-o]:hover{transform:translateY(-3px)}
.felt textarea{background:var(--card);border-radius:18px}.felt .err:empty{display:none}
.side .coach{border-radius:18px}
@media(max-width:520px){.felt{padding:12px;border-width:7px;border-radius:24px}}
/* The close: the game on its hill, under a sun. */
#closing .dawn{margin:calc(clamp(20px,4vw,40px)*-1) calc(clamp(20px,4vw,40px)*-1) 16px;padding:26px 0 34px;position:relative;isolation:isolate;border-radius:16px 16px 0 0;overflow:hidden;background:radial-gradient(circle at 50% 46%,#ffd98a80,transparent 44%),linear-gradient(color-mix(in oklab,var(--moss) 16%,var(--card)),var(--card))}
#closing .dawn::after{content:"";position:absolute;inset:auto 0 0;height:90px;z-index:-1;background:color-mix(in oklab,var(--moss) 46%,var(--card));-webkit-mask:var(--hz) center/max(100%,700px) 100%;mask:var(--hz) center/max(100%,700px) 100%}
.end{font-size:20px!important;text-align:center;margin:26px 0 14px}`,
};
