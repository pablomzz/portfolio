// The kit is minimal, and it stays so. Each view opens under the sky with a small label, a serif title and one quiet sentence, Today too.
// Below that: one pill of views, round buttons, plain cards, and one small drawing on each plan card. Texts, ticks and lists keep their face.
module.exports = {
  paper: "var(--ds-sunken)", ink: "var(--ds-text)", deep: "light-dark(#1558bc,#2f6fd0)",
  band: "main>section>.sec-h,main>section>.today-h",
  label: ".sec-h .crumbs,.today-h .eyebrow,#sec-overview .sec-h .eyebrow", title: ".sec-h h2,.today-h h2", line: "main>section>.sec-h h2",
  quiet: "main>section>.sec-h>p:not(.crumbs,.eyebrow),.today-h .quiet", settle: "main>section:not([hidden])>*",
  name: ".pick-card strong,.nx strong,main .block>h3,.focus3>h3,#wl-h,.sp-t b,.intro h2",
  nav: ".subtabs", tab: ".subtab,.sidenav .tab,.tabs .tab", now: ".sidenav .tab[aria-selected=true],.tabs .tab[aria-selected=true]",
  main: ".btn:not(.ghost,.danger)", second: ".btn.ghost,.btn.danger,.trk,.tog",
  card: "main .block,#sec-path .intro,.pick-card,.nx li,.welcome,.filters,#cards .card", press: ".pick-card", field: "main :is(input[type=text],input[type=search],input[type=date],input[type=number],input[type=url],input:not([type]),select,textarea)", close: ".kit-quote",
  marks: {
    '.pick-card[data-goal="aen"]': "people", '.pick-card[data-goal="ai"]': "wrench", '.pick-card[data-goal="safety"]': "shield", '.pick-card[data-goal="atl"]': "layers", '.pick-card[data-goal="fdpm"]': "path",
    ".focus3>h3": "sun", "#wl-h": "seed", "#sec-proof .block:nth-child(3)>h3": "flask", "#sec-proof .block:nth-child(4)>h3": "book", "#sec-field .block:nth-child(2)>h3": "people",
  },
  own: `
.st-band{--st-out:32px;--st-up:24px;--st-clear:92px;--st-hills:.66;--st-sky:light-dark(color-mix(in oklab,var(--st-own) 15%,var(--st-paper)),color-mix(in oklab,var(--st-own) 26%,var(--st-paper)))}
.st-band::before{background:radial-gradient(30% 90% at 86% 0,light-dark(rgb(255 240 200/.85),rgb(255 217 138/.12)),transparent),linear-gradient(var(--st-sky),transparent)}
.subtabs{position:relative;z-index:1}main>section:has(.subtabs)>.sec-h{--st-up:98px}
.sec-h .crumbs{display:block}.sec-h .crumbs span:last-child:not(:first-child){display:none}.sec-h .crumbs span::before{content:none!important}
#sec-overview .sec-h .eyebrow{display:block}
.st-title{font-size:2.375rem!important;line-height:1.12!important;text-wrap:balance}
.sec-h,.today-h>div:first-child{display:flex;flex-direction:column;gap:12px!important}.today-h .eyebrow{margin:0!important}
.st-quiet{max-width:58ch!important}.st-quiet .small{font-size:inherit}
.today-h{align-items:flex-end}
main .block>h3,.focus3>h3,#wl-h{font-size:1.25rem!important;line-height:1.3!important;display:flex;align-items:center;gap:4px 10px;--st-mark:22px}
.nx strong{font-size:1.125rem!important}.sp-t b{font-size:1rem!important}
.ov-grid .pick-card{--st-mark:34px;padding:22px!important;gap:10px!important}.ov-grid .pick-card strong{font-size:1.375rem!important;line-height:1.25!important}
.ov-grid .pick-fit{font-size:.875rem!important}
.ov-grid .pick-card.is-today{border-color:var(--st-deep)!important}
.subtabs{gap:4px!important;padding:4px;width:max-content;max-width:100%}.subtab{padding:6px 14px!important;min-height:36px}.subtab::after{display:none}
.subtab[aria-selected=true],.subtab[aria-selected=true] .n{color:var(--st-ink)!important}.subtab[aria-selected=true]{background:color-mix(in oklab,var(--st-own) 14%,var(--st-paper));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--st-own) 40%,transparent)}
.st-now :is(svg,.n){color:inherit!important;opacity:1}.st-now .n{background:color-mix(in oklab,#000 24%,transparent)!important}
.intro h2{font-size:1.625rem!important;line-height:1.35!important;text-wrap:balance}
.part-row button[aria-pressed=true]{background:color-mix(in oklab,var(--st-own) 14%,var(--st-paper))!important;border-radius:14px!important;color:var(--st-ink)!important;box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--st-own) 40%,transparent)}.part-row button[aria-pressed=true] small{color:inherit!important}.part-row button::after{display:none!important}.part-row,.part-bar{border-bottom:0!important}.part-row button{padding:8px 16px!important}
.st-card{background:var(--ds-surface)!important}
.sidenav{background:color-mix(in oklab,var(--st-paper) 60%,var(--ds-surface))}.sidenav .tab{padding-inline:12px}
.tabs{gap:4px!important;padding-block:6px}.tabs .tab{border-bottom:0!important;padding:8px 14px!important}.tabs .tab::after{display:none!important}
.btn{padding-inline:20px!important;min-height:40px!important}.btn.sm{padding-inline:16px!important;min-height:36px!important}@media(pointer:coarse){.btn,.btn.sm,.subtab,.tabs .tab{min-height:44px!important}}
.trk[aria-pressed=true]{background:color-mix(in oklab,var(--st-own) 14%,var(--st-paper))!important;color:var(--st-ink)!important;box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--st-own) 45%,transparent)}
.kit-quote{font-size:1.0625rem!important}.kit-foot{border-top-color:var(--st-line)!important;padding-top:28px;margin-top:48px}
.wl-art{display:none}.welcome{grid-template-columns:minmax(0,1fr)!important}.wl-n{background:none!important;box-shadow:none!important;font-weight:500!important;letter-spacing:.1em;color:var(--st-soft)}
/* The focus and a jump to a title stop under the bars that stay. Without the menu at the left, the name of the kit scrolls away, and the row of views stays. */
html{scroll-padding-top:calc(var(--top-h) + 12px)!important}
@media(max-width:899px),(max-height:560px){.top{position:relative!important;top:auto!important}.tabbar{top:0!important}}
@media(max-width:760px){.st-band{--st-clear:64px;--st-out:16px}.st-title{font-size:2rem!important}.today-h{gap:14px}}
`,
};
