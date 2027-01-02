// The first visit is a place to arrive at: sky, two hills, one title and two ways in. The four tools behind the board (Compass, CV, Coach, Grow)
// open like the survival kit's inner pages. The board itself stays plain and dense, because it is data. Its title and the names of its columns are serif, over a low sky:
// it takes one accent in place of violet gradients, stages in a numbered row, and a small drawing in each empty column.
const tool = (name) => `body.t-${name}`;
module.exports = {
  paper: "var(--bg)", deep: "light-dark(#5b4bb0,#7563cf)",
  ground: "body:has(#ttl)", band: "header.top",
  label: "header.top .lab,.arr .lab,.first .pfw::before", title: "header.top h1,.arr h2,.first #pfh", quiet: "header.top .sub,.arr .quiet", name: ".arrl b,.panel .card h2",
  nav: ".vsw,nav.tabs", tab: ".vsw button,nav.tabs a", now: ".vsw button[aria-pressed=true]",
  main: "#profd :is([data-pf=start],[data-pf=save]),.btn.pri,button.primary,.chip.call,.viewtog button[aria-pressed=true],.toast button", second: "#profd .chip,.btn,.panel .row>button,.pvbtn", field: ".panel :is(input[type=text],input[type=url],input[type=email],input:not([type]),textarea),#q", note: "#made,#away",
  card: ".panel .card", settle: ".arrin,header.top>*",
  marks: {
    ".col.short .empty": "star", ".col.apply .empty": "pen", ".col.applied .empty": "send", ".col.interview .empty": "talk", ".col.offer .empty": "door", ".col.passed .empty": "moon",
    [`${tool("compass")} #hC`]: "talk", [`${tool("compass")} #hN`]: "sun", [`${tool("compass")} #hV`]: "compass", [`${tool("compass")} #hK`]: "loop",
    [`${tool("coach")} #left .card:first-child h2`]: "talk", [`${tool("coach")} #left .card:nth-child(2) h2`]: "book", [`${tool("coach")} .card.empty`]: "cup",
    [`${tool("cv")} #left .card:first-child h2`]: "path", [`${tool("cv")} #left .card:nth-child(2) h2`]: "layers", [`${tool("cv")} #pvPane .pvhead h2`]: "eye",
    [`${tool("grow")} #left .card:nth-child(2) h2`]: "hills", [`${tool("grow")} #mid .card:first-child h2`]: "path", [`${tool("grow")} #mid .card:nth-child(2) h2`]: "tick", [`${tool("grow")} #right .card .empty`]: "seed",
  },
  own: `
:root:root{--mute:light-dark(#5a6072,#a3aabb);--acc:light-dark(#5b4bb0,#7563cf);--acc2:var(--acc);--acc3:var(--acc);--grad:linear-gradient(var(--acc),var(--acc));--glow:transparent;--acc-ink:light-dark(#4f409f,#b9aef5);--acc-soft:light-dark(#eceaf7,#241f3d)}
:root:has(body.t-coach,body.t-cv){--accent:light-dark(#5b4bb0,#b9aef5)!important;--accent-soft:light-dark(#eceaf7,#241f3d)!important}
:root{color-scheme:light dark}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
.aura,.gridbg,.seg.hot::after,.tag.sug::after,.btn.pri::after{display:none!important}

.st-ground,.st-band{--st-sky:light-dark(color-mix(in oklab,var(--st-own) 9%,var(--st-paper)),color-mix(in oklab,var(--st-own) 24%,var(--st-paper)))}
.st-ground{--st-hills:.4;--st-high:70%;--st-warm:30%;--st-air:13%}
#ttl{font:400 clamp(25px,2.5vw,34px)/1.1 var(--st-serif)!important;letter-spacing:-.02em!important;background:none!important;color:var(--ink)!important}
.colh{font-family:var(--st-serif)!important;font-weight:400!important;font-size:17px!important;line-height:1.2}.colh small{font-family:Geist,system-ui,sans-serif}
.live::before{animation:none!important}
.meter{background:none!important;border:0!important;border-top:1px solid var(--st-line)!important;border-radius:0!important;box-shadow:none!important;backdrop-filter:none!important;counter-reset:s}
.meter .seg{counter-increment:s;display:grid!important;grid-template-columns:auto 1fr;column-gap:10px;align-items:baseline;padding:10px 16px 8px!important;background:none!important}
.meter .seg:first-child{padding-left:0!important}
.meter .seg+.seg{border-left:1px solid var(--st-line)!important}
.meter .seg::before{display:block!important;content:counter(s,decimal-leading-zero)!important;position:static!important;width:auto!important;height:auto!important;margin:0!important;border:0!important;background:none!important;transform:none!important;font-size:12px;letter-spacing:.14em;color:var(--st-soft)}
.meter .seg.hot :is(span,b){color:var(--acc-ink)!important;opacity:1!important}.meter .seg.hot span{font-weight:600}
.meter .seg b{grid-column:2}.meter .seg i{grid-column:2;margin-top:4px!important}.meter .seg.hot i{background:var(--acc)!important}
.bar[role=search]{border-bottom:0!important;background:color-mix(in oklab,var(--st-paper) 55%,transparent)!important}
.col{--stc:color-mix(in oklab,var(--acc) 62%,var(--bg))!important;background:color-mix(in oklab,var(--st-paper) 58%,transparent)!important;border-color:var(--st-line)!important}
.col.sourced,.col.passed{--stc:color-mix(in oklab,var(--ink) 30%,var(--bg))!important}
.col.apply{background:color-mix(in oklab,var(--acc) 7%,color-mix(in oklab,var(--st-paper) 60%,transparent))!important}
.col::before{display:none}.colh::before{box-shadow:none!important}
.board .card,.board .card:hover{box-shadow:none}.board .card:hover{border-color:color-mix(in oklab,var(--acc) 45%,transparent)}
.board .empty{--st-mark:34px;border:0!important;padding:34px 16px!important;font-size:14px!important;color:var(--st-soft)!important}
.board .empty::before{display:block!important;margin:0 auto 14px;opacity:.75}
:is(.uchip,.board .stages .chip,.cvb)[aria-pressed=true]{background:var(--acc)!important;box-shadow:none!important}
#away{margin-inline:max(3vw,16px)!important}
/* A finger has room for the whole name of a place: the tags take a row of their own, above the two buttons. */
@media(pointer:coarse){.cf .tags.st{grid-column:1/-1;padding-right:0;overflow:visible}.cf{row-gap:8px!important}.cf .star{grid-column:2}.cf .xp{grid-column:3}.xall .cf .star{grid-column:2}}
/* On a phone a column is as long as its cards, so there is one scroll and not two. */
@media(max-width:760px){.col{max-height:none!important}}
.drawer::before{height:0!important}.btn.pri{overflow:visible}

body.cvmode #ttl{font-size:14px!important;font-weight:500!important;letter-spacing:0!important;color:var(--st-soft)!important}
body.cvmode .cvv{padding:0!important}body.cvmode .cvv iframe{border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important}
body.cvmode.st-ground::after{display:none}body.cvmode.st-ground::before{background:var(--st-sky)}
.vsw{padding:4px!important}.vsw button{padding-inline:16px!important}

.st-band{--st-clear:50px;--st-hills:.44;--st-air:8%;background:none!important;border:0!important;padding:18px max(3vw,16px) 62px!important;gap:8px 12px!important;align-items:center;flex:none;position:relative!important;z-index:1!important}
header.top .lab{display:block!important;order:0;flex:1 1 100%;margin:0}
header.top h1{display:block!important;order:1;flex:1 1 auto;font-size:38px!important;line-height:1.1!important;margin:0!important}
header.top>.save{order:2;margin:0!important}header.top>.btn{order:3}
header.top .sub{order:5;flex:1 1 100%;font-size:16px!important}header.top .sub b{font-weight:500!important}
header.top nav.tabs{order:6;padding:4px;gap:2px!important}header.top .target{order:7}
nav.tabs a{padding:5px 14px!important;font-size:14px}
nav.tabs a[aria-current=page]{background:var(--accent-soft)!important;color:var(--accent)!important;box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--accent) 40%,transparent)}
:is(body.t-compass,body.t-coach,body.t-cv,body.t-grow){background:var(--bg)}
.panel .card{padding:16px 18px!important}
.panel .card h2{--st-mark:22px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px!important;font-size:19px!important;line-height:1.3!important;letter-spacing:-.01em!important;text-transform:none!important;color:var(--ink)!important}
.panel .card h2 :is(small,span:not(.dot)){font-family:var(--body);letter-spacing:0;text-transform:none}
.nudge{background:var(--card)!important;border-color:color-mix(in oklab,var(--acc) 40%,transparent)!important}
:is(.t-coach .card.empty,.t-grow .card .empty){--st-mark:38px;padding-block:44px!important}
:is(.t-coach .card.empty,.t-grow .card .empty)::before{display:block!important;margin:0 auto 14px}
.zb.ctr{background:var(--acc)!important}
.kitp{background:none!important;border:0!important}
:is(.t-compass,.t-grow,.t-coach,.t-cv) :is(main,.kitp){padding-inline:max(3vw,16px)!important}
.chip:not(.uchip)[aria-pressed=true]{background:var(--acc-soft,var(--accent-soft))!important;color:var(--acc-ink,var(--accent))!important;border-color:color-mix(in oklab,var(--acc) 45%,transparent)!important}

.arr{padding-bottom:210px!important}
.arr::before,.arr::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
.arr::before{background:radial-gradient(46% 52% at 78% 16%,light-dark(color-mix(in oklab,#ffd98a 42%,transparent),color-mix(in oklab,#ffd98a 15%,transparent)),transparent),linear-gradient(light-dark(color-mix(in oklab,var(--st-own) 15%,var(--st-paper)),color-mix(in oklab,var(--st-own) 30%,var(--st-paper))),color-mix(in oklab,var(--st-own) 5%,var(--st-paper)) 92%,var(--st-paper))}
.arr::after{top:auto;height:min(440px,58%);background:linear-gradient(color-mix(in oklab,var(--st-own) 72%,var(--st-paper)) 20%,var(--st-paper) 98%);opacity:.6;-webkit-mask:var(--h1) center bottom/max(100%,1200px) 100% no-repeat,var(--h2) center bottom/max(100%,1200px) 100% no-repeat;mask:var(--h1) center bottom/max(100%,1200px) 100% no-repeat,var(--h2) center bottom/max(100%,1200px) 100% no-repeat}
.arr h2{font-size:clamp(42px,5.6vw,68px)!important}.arr .quiet{font-size:19px!important;text-wrap:balance}
.arrl b{font-size:21px!important}
.first #pfh{font-size:34px!important}
@media(max-width:760px){.arr h2{font-size:42px!important}.arr .quiet{font-size:17px!important}.arrl b{font-size:19px!important}
.st-band{padding:14px 16px 52px!important;--st-clear:42px}header.top h1{font-size:32px!important}header.top .sub{order:2}
.meter{border-radius:0!important}.meter .seg{display:flex!important}.meter .seg::before{display:none!important}.vsw button{padding-inline:4px!important}
.sortw span{display:none}.sortw{flex:1 1 90px!important}
nav.tabs{flex-wrap:nowrap!important;overflow-x:auto;max-width:100%;scrollbar-width:none}nav.tabs a{flex:none;min-height:36px;display:inline-flex;align-items:center}}
`,
};
