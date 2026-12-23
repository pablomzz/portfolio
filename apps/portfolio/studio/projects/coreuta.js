// A stage with a curtain is a place already, and Today keeps all of it: the arch, the gold frames, the acts.
// The inner views are for work. They get the plain card and one drawing each, in the gold of the stage.
module.exports = {
  paper: "var(--bg)", ink: "var(--ink)", deep: "var(--leaf)",
  card: ".view:not(#v-hoy) .card,#warmList li,.view .fig", press: "#songs .card",
  marks: { "#v-coach h2": "talk", "#v-grabacion h2": "mic", "#v-calentamiento h2": "sun", "#v-oido h2": "ear", "#v-repertorio h2": "note", "#v-progreso h2": "hills" },
  own: `:root{--st-lift:light-dark(#fff,#43222a);--st-mark:34px}
.view h2::before{display:block!important;margin-bottom:10px}
.view:not(#v-hoy) .card::before,.view:not(#v-hoy) .card::after{content:none}
#warmList li.playing{border-color:var(--gold)!important;box-shadow:0 0 0 2px var(--gold)!important}`,
};
