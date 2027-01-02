// A map at night is a landscape already, so the map stays as it is. The panel beside it opens under the same night, with a moon and
// low hills. Each walk has its own drawing and its own colour, the one it has on the map.
const WALKS = { familias: "shell", viernes13: "ghost", arte: "frame", musica: "note", ciencia: "flask", memoria: "people", fe: "bell", edificios: "door", letras: "book", alberdi: "ball", imprescindibles: "star", joven: "drum",
  oeste: "telescope", cu: "cap", parque: "tree", norte: "compass", fierros: "car", soloesteano: "flame", trasnoche: "moon", primerachicos: "balloon", yrigoyen: "fountain", manzana: "temple", parquechicos: "flag", invitados: "loupe" };
const walks = Object.fromEntries(Object.entries(WALKS).map(([id, d]) => [`.rcard[data-route="${id}"] i,.cover[data-ic="${id}"]`, d]));
module.exports = {
  paper: "var(--panel)", deep: "var(--accent)",
  band: ".head", title: ".head h1", settle: ".head h1,.head .say", label: ".head .when,.kick", quiet: ".head .say,.cover .theme", nav: ".tabs", tab: ".tabs button", now: '.tabs button[aria-selected="true"]',
  name: ".cover h2,.view h2,h3.sec,.rcard h3,ol.stops strong,.mine .main strong,.stoprow strong,.past b,.saved strong", main: ".btn:not(.ghost):not(.danger)", second: ".btn,.mapbtn button", field: true, card: ".rcard,.past,.intro,.visit,.endbox", press: ".rcard", close: ".foot .fin",
  marks: {
    "#tab-recorridos": "path", "#tab-mi-recorrido": "heart", "#tab-museos": "temple", "#tab-agenda": "clock", "#tab-colectivo": "bus", "#tab-google-maps": "map",
    ...walks, '.cover[data-ic="museo"]': "temple", '.cover[data-ic="mio"]': "heart", '.cover[data-ic="mapa"]': "map", ".past": "moon",
  },
  own: `:root{--st-own:#2f8fb3;--st-on:var(--accent-ink);--st-lift:#4a9db6;--st-soft:var(--ink-2);--hill:#0b4a5b}
/* The opening: stars, a low moon and two hills. */
.st-band{--st-clear:64px;--st-hills:1;padding:22px 20px 64px!important}
.st-band::before{background:radial-gradient(circle at calc(100% - 54px) 58px,#ffeccb 0 15px,transparent 16px),radial-gradient(circle at calc(100% - 54px) 58px,rgba(255,226,170,.28),transparent 110px),linear-gradient(transparent 30%,var(--panel))}
.st-band::after{height:62px;background:linear-gradient(var(--hill),var(--panel) 92%);-webkit-mask:var(--h1) center bottom -8px/max(100%,560px) 170px no-repeat;mask:var(--h1) center bottom -8px/max(100%,560px) 170px no-repeat}
.st-title{font-size:33px!important;line-height:1.08!important;text-transform:none!important;margin:10px 60px 8px 0!important}
.st-title em{display:block;font-style:italic!important}
.head p.when{font-family:var(--body);letter-spacing:.1em!important;color:var(--ink-2)!important;padding-right:62px;margin:0}
.head .say{margin:0}.head .unoff{margin-top:4px}
/* The views: six in one pill, a drawing over each word. */
.bar{padding:8px 10px;background:linear-gradient(var(--panel) 82%,transparent)!important}
.st-nav{gap:0;padding:3px;border-radius:22px!important;background:#07303a!important}
.st-tab{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative;min-height:48px;padding:6px 4px 5px!important;border:0!important;border-radius:19px!important;font-size:12px!important;letter-spacing:-.01em;--st-mark:20px;--st-deep:var(--ink-2)}
.st-now{--st-deep:var(--accent)}.st-now::before{background:var(--accent-ink)!important}
#tab-mi-recorrido[data-n]::after{content:attr(data-n);position:absolute;top:3px;left:calc(50% + 6px);min-width:16px;padding:0 4px;border-radius:8px;background:var(--ink);color:var(--accent-ink);font:700 11px/16px var(--body)}
.st-tab:focus-visible{outline-offset:-3px}.st-tab[aria-selected=true]:focus-visible{outline-color:var(--accent-ink)}
.panel,html{scroll-padding-top:76px}
/* Cards */
.view{padding-top:8px}
.past{display:grid;grid-template-columns:30px 1fr;column-gap:12px;padding:14px 16px;border-left:1px solid var(--st-line);--st-mark:26px;color:var(--ink-2)}
.past::before{grid-row:1/3}.past b{font-size:20px;margin-bottom:2px}
.lead{font-size:15px}.view h2.sec{font-size:25px}h3.sec{font-size:20px;color:var(--ink)}
.rcard{--st-deep:var(--c);grid-template-columns:44px 1fr;gap:14px;align-items:start;padding:14px 16px 14px 14px;background:linear-gradient(100deg,color-mix(in oklab,var(--c) 11%,var(--panel)),color-mix(in oklab,var(--panel) 88%,var(--st-lift)) 62%)!important}
.rcard i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:color-mix(in oklab,var(--c) 16%,var(--panel));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c) 55%,transparent)}
.rcard div{padding:0}.rcard h3{font-size:20px;color:var(--ink)}.rcard .who{margin:3px 0 6px}
.stats{gap:0}.stats span{background:none;border:0;padding:0;color:var(--ink-2)}.stats span+span::before{content:"·";margin:0 7px}
.intro,.visit,.endbox{padding:14px 16px}
/* The top of an inner screen: its colour, its drawing, and a hill. */
.cover{--st-deep:var(--c,var(--accent));--st-mark:26px;position:relative;isolation:isolate;overflow:hidden;margin:0 0 16px;padding:18px 18px 54px;border-radius:18px;border:1px solid color-mix(in oklab,var(--st-deep) 34%,var(--panel));background:radial-gradient(circle at calc(100% - 41px) 41px,var(--st-deep) 0 22px,transparent 23px),radial-gradient(circle at calc(100% - 41px) 41px,color-mix(in oklab,var(--st-deep) 34%,transparent),transparent 150px),linear-gradient(#0a1c26,#0a3b49)}
.cover::before{position:absolute;top:28px;right:28px;background:var(--accent-ink)!important}
.cover::after{content:"";position:absolute;inset:auto 0 0;height:56px;z-index:-1;background:#11596b;-webkit-mask:var(--h1) center bottom -8px/max(100%,560px) 150px no-repeat;mask:var(--h1) center bottom -8px/max(100%,560px) 150px no-repeat}
.cover .kick,.cover .org{margin:0 56px 8px 0}.cover h2{font-size:28px!important;margin:0 52px 6px 0!important}.cover .theme{margin:0 0 8px;font-size:17px!important}
.cover .stats span{color:var(--ink)}
/* Buttons: words in small letters, one filled button in a screen. */
.btn{text-transform:none;letter-spacing:0;padding:10px 18px;min-height:44px}.btn.sm{min-height:36px;padding:6px 14px}
.btn.ghost{border-color:color-mix(in oklab,var(--accent) 45%,transparent)}
.chip{border-radius:999px;padding:5px 13px;border-color:color-mix(in oklab,var(--accent) 40%,transparent)}
.tip{border-radius:14px;border-left:0;padding:12px 16px;font-size:15px;background:color-mix(in oklab,var(--panel) 80%,var(--st-lift))}
.search,.nameinp,.dep select{border-radius:12px}.kv dt{letter-spacing:.12em;font-size:12px}
.kv dd.q{font-family:var(--st-serif);font-style:italic;color:var(--ink)}
/* Stops and rows: a number, a serif name, a hair of a line. */
ol.stops li{border-top:1px solid var(--st-line);padding:12px 0 10px;gap:0 12px}ol.stops li:first-child{border-top:0}
ol.stops .leg{padding:0 0 6px}ol.stops strong,.mine strong,.stoprow strong{font-size:18.5px;line-height:1.25}ol.stops small,.mine small{margin-top:2px}
.mine .ctl button{border-radius:50%;border-color:var(--st-line)}.stoprow{padding:12px 0}.saved strong{font-size:18px}
/* The foot: the hills again, and a last sentence. */
.foot{position:relative;margin-top:70px;padding:10px 20px 28px;background:var(--hill);color:var(--ink)}
.foot::before{content:"";position:absolute;left:0;right:0;bottom:calc(100% - 2px);height:76px;background:var(--hill);-webkit-mask:var(--h1) center bottom -14px/max(100%,560px) 210px no-repeat;mask:var(--h1) center bottom -14px/max(100%,560px) 210px no-repeat}
.foot .fin{font-size:21px;line-height:1.35;color:var(--ink)!important;margin-bottom:12px}.foot a{color:var(--ink)}
.undo{border-radius:16px 16px 0 0}
@media(max-width:780px){.st-title{font-size:30px!important}.st-band{padding:14px 18px 34px!important;--st-clear:34px}.st-band::after{height:40px;-webkit-mask-size:max(100%,560px) 138px;mask-size:max(100%,560px) 138px}}
@media(max-width:360px){.st-tab{font-size:11.5px!important;padding:6px 3px 5px!important}}`,
};
