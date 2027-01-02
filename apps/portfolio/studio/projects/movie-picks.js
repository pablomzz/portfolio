// A board to look through. The films bring the colour, so the opening is quiet and the cards are plain.
module.exports = {
  paper: "var(--bg)", ink: "var(--ink)", deep: "var(--brand)",
  band: ".top", title: "h1", settle: "h1,.lede", quiet: ".lede", nav: ".seg", tab: ".seg button", now: '.seg button[aria-pressed="true"]',
  name: "h2", main: ".btn.primary", second: ".btn,.card .chip:not([aria-pressed=true])", field: true, note: ".note:not(.bad)", card: ".card",
  marks: { '[data-tab="all"]': "star", '[data-tab="unseen"]': "eye", '[data-tab="want"]': "heart" },
  own: `:root{--st-on:var(--brand-ink)}
.st-nav{border-radius:22px!important}
.st-tab{display:flex;flex-direction:column;align-items:center;gap:1px;min-height:52px!important;padding:5px 14px!important;border-radius:19px!important;font-size:13px!important;--st-mark:20px;--st-deep:var(--sub)}
.st-now{--st-deep:var(--brand)}.st-now::before{background:var(--brand-ink)!important}
.st-band{--st-clear:52px;--st-hills:.45;padding-top:34px;margin-bottom:-8px}
.poster,.poster .t{letter-spacing:0}`,
};
