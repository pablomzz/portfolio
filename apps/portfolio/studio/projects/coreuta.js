// A stage with a curtain is a place already, and Today keeps all of it: the arch, the gold frames, the acts.
// The inner views are for work. They get the plain card and one drawing each, in the gold of the stage.
module.exports = {
  paper: "var(--bg)", ink: "var(--ink)", deep: "var(--leaf)",
  card: ".view:not(#v-hoy) .card,#warmList li,.view .fig", press: "#songs .card", field: ".view :is(input[type=text],input:not([type]),select,textarea)",
  marks: { "#v-coach h2": "talk", "#v-grabacion h2": "mic", "#v-calentamiento h2": "sun", "#v-oido h2": "ear", "#v-repertorio h2": "note", "#v-progreso h2": "hills" },
  own: `:root{--st-lift:light-dark(#fff,#43222a);--st-mark:34px}
/* By day the pale gold ring cannot be seen on the cream. The leaf of the theatre can. */
.view :focus-visible{outline-color:var(--leaf)}
/* On a phone the row of views goes on, and its edge says so. */
@media(max-width:700px){#nav{padding-inline-end:36px!important;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 44px),#0003);mask:linear-gradient(90deg,#000 calc(100% - 44px),#0003)}}
.view h2::before{display:block!important;margin-bottom:10px}
.view:not(#v-hoy) .card::before,.view:not(#v-hoy) .card::after{content:none}
#warmList li.playing{border-color:var(--gold)!important;box-shadow:0 0 0 2px var(--gold)!important}`,
};
