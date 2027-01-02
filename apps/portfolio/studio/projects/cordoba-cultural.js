// A map by day. The map stays plain, because the pins have to be found on it. The panel opens under a light sky with two low hills,
// and each route keeps the colour that it has on the map.
module.exports = {
  paper: "var(--panel)", ink: "var(--ink)", deep: "var(--accent)",
  band: ".head", title: ".head h1", settle: ".head h1,.head .say", label: ".head .where", quiet: ".head .say", nav: ".tabs", tab: ".tabs button", now: '.tabs button[aria-selected="true"]',
  name: ".view h2,.card h3", main: ".btn:not(.ghost)", second: ".btn", field: true, card: ".card", press: ".card",
  marks: { "#tab-agenda": "clock", "#tab-recorridos": "path", "#tab-mio": "heart", "#tab-lugares": "map", "#tab-fuentes": "book" },
  own: `:root{--st-on:var(--accent-ink);--st-soft:var(--ink-2)}
.st-band{--st-clear:46px;--st-hills:1;padding:18px 20px 46px!important}
.st-title{font-size:34px!important;line-height:1.08!important;margin:4px 0 6px!important}
.bar{padding:8px 10px;background:linear-gradient(var(--panel) 82%,transparent)!important}
.st-nav{gap:0;padding:3px;border-radius:22px!important}
.st-tab{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative;min-height:48px;padding:6px 6px 5px!important;border:0!important;border-radius:19px!important;font-size:12px!important;--st-mark:20px;--st-deep:var(--ink-2)}
.st-now{--st-deep:var(--accent)}.st-now::before{background:var(--accent-ink)!important}
#tab-mio[data-n]::after{content:attr(data-n);position:absolute;top:3px;left:calc(50% + 6px);min-width:16px;padding:0 4px;border-radius:8px;background:var(--ink);color:#fff;font:700 11px/16px var(--body)}
.st-tab:focus-visible{outline-offset:-3px}.st-tab[aria-selected=true]:focus-visible{outline-color:var(--accent-ink)}
.panel,html{scroll-padding-top:76px}
.card{padding:0!important}
@media(max-width:780px){.st-title{font-size:27px!important}.st-band{--st-clear:16px;padding:10px 18px 18px!important}}
/* On the smallest phone the row of views goes on, and its edge says so. */
@media(max-width:340px){.st-nav{overflow-x:auto;padding-right:24px;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 28px),#0003);mask:linear-gradient(90deg,#000 calc(100% - 28px),#0003)}}`,
};
