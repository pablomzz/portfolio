// A drawing for each step of a dinner, 240 by 120. The third part of a step names it.
// Parts first: a pot, a pan, a bowl and so on. Flames say the heat: 3 the highest, 2 medium, 1 the lowest, 0 off.
const HEAT = { off: 0, low: 1, medium: 2, high: 3 };
const at = (x, y, inside, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}">${inside}</g>`;
const moves = (how, inside, wait = 0) => `<g class="a-${how}"${wait ? ` style="animation-delay:${wait}s"` : ""}>${inside}</g>`;
const many = (places, one) => places.map(([x, y, r = 0], i) => at(x, y, typeof one === "function" ? one(i) : one, r)).join("");
const steam = (...places) => places.map(([x, y], i) => `<g class="a-steam" style="animation-delay:${i * 0.3}s"><path class="mist" d="M${x} ${y}c-7-7 7-10 0-20"/></g>`).join("");
const fire = (heat, x = 120) => {
  const n = HEAT[heat], w = n === 1 ? 0.8 : 1;
  return `<g data-heat="${heat}"><path class="thin" d="M10 116H230"/><path class="line" d="M${x - 36} 116h72"/>${n ? "" : `<path class="line" d="M${x - 30} 104h60M${x - 24} 104v12M${x + 24} 104v12"/>`}${Array.from({ length: n }, (_, i) => `<g transform="translate(${x + (i - (n - 1) / 2) * 20} 116) scale(${w})"><path class="flame a-flick" d="M-7 0c0-7 5-8 7-14 2 6 7 7 7 14z"/></g>`).join("")}</g>`;
};
const TABLE = '<path class="thin" d="M10 110H230"/>';
// A pot with what it holds. top: how high it is filled.
const pot = (heat, holds, inside = "", top = 70) => `${fire(heat)}<path class="soft" d="M78 58h84v32a12 12 0 0 1-12 12H90a12 12 0 0 1-12-12z"/><path class="${holds}" d="M80 ${top}h80v20a10 10 0 0 1-10 10H90a10 10 0 0 1-10-10z"/>${inside}<path class="line" d="M78 58h84v32a12 12 0 0 1-12 12H90a12 12 0 0 1-12-12zM72 58h96M78 68H66v8h12M162 68h12v8h-12"/>`;
const pan = (heat, inside = "") => `${fire(heat, 104)}${inside}<path class="metal" d="M50 84h108l-9 18H59z"/><path class="line" d="M44 84h120M50 84l9 18h90l9-18M160 88h52"/>`;
const bowl = (inside, x = 120) => at(x - 120, 0, `${inside}<path class="plate" d="M70 72h100c0 24-20 36-50 36S70 96 70 72z"/><path class="line" d="M64 72h112M70 72c0 24 20 36 50 36s50-12 50-36"/>`);
const plate = (inside, x = 120) => at(x - 120, 0, `${inside}<path class="plate" d="M54 98h132l-20 11H74z"/><path class="line" d="M50 98h140M54 98l20 11h92l20-11"/>`);
const tray = (inside) => `${inside}<path class="metal" d="M46 82h148l-8 24H54z"/><path class="line" d="M46 82l8 24h132l8-24M38 82h164"/>`;
const board = (inside) => `${TABLE}<rect class="wood" x="38" y="98" width="164" height="10" rx="4"/>${inside}`;
const bubbles = many([[96, 90], [114, 94], [132, 90], [148, 93]], (i) => moves("up", `<circle class="bubble" r="${[5, 7, 5.5, 4][i]}"/>`, i * 0.25));
const spoon = moves("stir", '<path class="wood" d="M100 88L78 24l5-2 23 62z"/><ellipse class="wood" cx="103" cy="89" rx="8" ry="6"/>');
const oilBottle = (x, y, of = "oil") => `${at(x, y, `<path class="glass" d="M-10-8h26v18h-26l-7-5h-9v-8h9z"/><path class="${of}" d="M-10 1h26v9h-26l-7-5z"/><path class="line" d="M-10-8h26v18h-26l-7-5h-9v-8h9z"/>`, -28)}`;
const drops = (x, y, of = "oil") => moves("pour", `<path class="${of}" d="M${x} ${y}c3 5 4 6 4 9a4 4 0 0 1-8 0c0-3 1-4 4-9zM${x - 3} ${y + 17}c2 4 3 5 3 7a3 3 0 0 1-6 0c0-2 1-3 3-7z"/>`);
const salt = (x, y) => `${at(x, y, '<path class="plate" d="M-8-12h16l3 24h-22z"/><path class="line" d="M-8-12h16l3 24h-22zM-9-5h18"/>', 205)}${moves("pour", many([[x - 3, y + 18], [x + 3, y + 22], [x - 6, y + 27], [x + 1, y + 31]], '<circle class="salt" r="1.5"/>'))}`;
const cloth = '<path class="cloth" d="M-9-8H9V8H-9z"/><path class="fine" d="M-3-8V8M3-8V8"/>';
const slice = '<path class="cheese" d="M-15-3h30v5h-30z"/>';
const egg = '<path class="white" d="M-20 0c0-7 8-9 14-8 6-5 20-2 22 3 6 2 5 7 0 7h-32c-3 0-4 0-4-2z"/><path class="yolk" d="M-7-5a8 7 0 0 1 16 0z"/>';
const shell = (x, y) => `${at(x - 11, y, '<path class="shell" d="M9 8a11 11 0 1 1-6-18l-4 6 6 3-3 5z"/>', -20)}${at(x + 11, y, '<path class="shell" d="M-9 8a11 11 0 1 0 6-18l4 6-6 3 3 5z"/>', 20)}`;
const knife = moves("cut", '<path class="blade" d="M0 0h50c8 0 12 4 14 10H0z"/><path class="line" d="M0 0h50c8 0 12 4 14 10H0z"/><rect class="wood" x="-32" y="0" width="32" height="9" rx="4"/>');
const packet = (x, y, inside = "") => at(x, y, `<path class="packet" d="M-17-23h34v46h-34z"/><rect class="label" x="-11" y="-9" width="22" height="16" rx="2"/>${inside}<path class="line" d="M-17-23h34v46h-34z"/>`, -62);
const falling = (one) => moves("pour", many([[141, 40], [136, 46], [144, 49], [132, 54], [140, 57], [128, 61], [135, 64]], one));
const grain = (of) => `<path class="${of}" d="M-1.5-3h3v6h-3z"/>`;
const noodles = '<path class="noodle" d="M78 76c6-12 14 2 20-8s14 6 20-3 14 6 22 11"/>';
const rice = many([[80, 74], [88, 70], [96, 73], [104, 69], [112, 73], [120, 70], [128, 73], [137, 75], [92, 66], [110, 65], [122, 65]], '<ellipse class="rice" rx="4.5" ry="2.4"/>');
const dumplings = many([[82, 73], [97, 70], [113, 72], [129, 71], [141, 75], [105, 62], [122, 62]], '<ellipse class="dough" rx="9" ry="6"/><path class="fine" d="M-4-2h8M-4 1h8"/>');
// The colander stands in the sink, and the pot pours away from the face.
const drain = (holds) => `${TABLE}<path class="soft" d="M40 84h160v26H40z"/><path class="line" d="M40 84h28M172 84h28M40 84v26M200 84v26"/>${holds}<path class="metal" d="M68 78h84a42 26 0 0 1-84 0z"/><path class="line" d="M62 78h96M68 78a42 26 0 0 0 84 0"/><path class="holes" d="M88 88h.1M100 92h.1M112 94h.1M124 92h.1M136 88h.1M100 84h.1M112 85h.1M124 84h.1"/>${moves("pour", '<path class="stream" d="M140 52c-9 4-14 12-15 21"/>')}${at(168, 40, `<path class="metal" d="M-26-14h52v26a7 7 0 0 1-7 7h-38a7 7 0 0 1-7-7z"/><path class="line" d="M-30-14h60M-26-14v26a7 7 0 0 0 7 7h38a7 7 0 0 0 7-7v-26"/>${at(31, -3, cloth)}${at(-31, -3, cloth)}`, -112)}${steam([78, 58], [92, 52], [106, 54])}`;
const taste = (heat, holds, bite) => `${pot(heat, "water", holds, 72)}${moves("lift", at(186, 40, bite))}${steam([176, 30], [190, 28])}`;
const dial = (x, y) => at(x, y, '<g data-heat="off"><circle class="plate" r="15"/><circle class="line" r="15"/><path class="mark" d="M0-4v-8"/><circle class="fine" r="4"/><path class="line" d="M0-19v-4"/></g>');
const oven = (inside, door = "") => `${TABLE}<rect class="soft" x="52" y="10" width="112" height="100" rx="6"/><rect class="dark" x="64" y="34" width="88" height="${door ? 60 : 56}" rx="3"/>${inside}<path class="line" d="M58 10h100a6 6 0 0 1 6 6v94H52V16a6 6 0 0 1 6-6zM52 28h112"/><circle class="line" cx="70" cy="19" r="4"/><circle class="line" cx="86" cy="19" r="4"/>${door}`;
const door = '<path class="metal" d="M60 96h96l14 14H46z"/><path class="line" d="M60 96h96l14 14H46z"/>';
const badge = (n, x, y) => at(x, y, `<circle class="badge" r="9"/><path class="digit" d="${["M-2-3l3-2v10", "M-3-3c1-3 6-3 6 0 0 3-6 4-6 8h6", "M-3-4c2-2 6-1 6 1s-2 3-4 3c2 0 4 1 4 3s-4 3-6 1"][n - 1]}"/>`);
const served = (inside, dials = [[204, 48]]) => `${TABLE}${plate(inside, 96)}${steam([78, 62], [96, 58], [114, 62])}${dials.map(([x, y]) => dial(x, y)).join("")}`;
const potatoes = '<path class="potato" d="M58 82c0-10 32-10 32 0zM88 82c0-11 34-11 34 0zM120 82c0-10 32-10 32 0zM150 82c0-9 30-9 30 0z"/>';
const chickpeas = many([[70, 78], [100, 76], [128, 77], [158, 77], [112, 72], [84, 73]], '<circle class="pea" r="4.5"/>');
const tin = (x, y, label = "packet") => at(x, y, `<path class="metal" d="M-20-16h40v32h-40z"/><path class="${label}" d="M-20-8h40v16h-40z"/><path class="line" d="M-20-16h40v32h-40z"/><path class="metal" d="M20-16l12-24 5 2-13 23z"/><path class="line" d="M20-16l12-24 5 2-13 23"/><path class="alarm a-glow" d="M42-46l6-5M45-38h8M36-48l1-8"/>`);
const tomato = '<circle class="tomato" r="15"/><circle class="tomato2" r="10"/><path class="seeds" d="M-5-3h.1M4-5h.1M0 5h.1M6 3h.1M-6 4h.1"/>';
const tortilla = '<path class="bread" d="M-44-1c0-10 88-10 88 0z"/><path class="tomato" d="M-43-1h86v2h-86z"/><path class="cheese" d="M-44 1h88v3l-8 4-6-4h-74z"/><path class="bread" d="M-44 4h88c0 5-88 5-88 0z"/>';
const sandwich = '<rect class="bread" x="-26" y="-18" width="52" height="7" rx="3"/><path class="ham" d="M-27-11h54v3h-54z"/><path class="cheese" d="M-26-8h52v3l-8 4-6-4h-38z"/><rect class="bread" x="-26" y="-5" width="52" height="7" rx="3"/>';
const spatula = '<path class="metal" d="M-20 0h34l4-5h-34z"/><path class="line" d="M14-3l46-28"/>';
const turn = moves("turn", '<path class="arrow" d="M76 44c10-26 46-26 56 0M125 38l8 7 5-10"/>');
const sausage = '<rect class="sausage" x="-25" y="-6" width="50" height="12" rx="6"/><path class="shine" d="M-16-2h24"/>';
const fork = '<path class="line" d="M0-42v34M-9-10v10c0 8 18 8 18 0v-10M0 0v22M-6 2v14M6 2v14"/>';

const topped = many([[80, 72, -4], [120, 70, 3], [160, 72, -3]], '<path class="ham" d="M-18 0h36v4h-36z"/><path class="cheese" d="M-18-4h36v5l-7 6-5-6h-24z"/>');
const tender = (holds) => TABLE + tray(holds) + at(120, 50, moves("poke", fork)) + steam([66, 64], [170, 64]);
const baked = (holds) => TABLE + tray(holds) + many([[34, 84], [206, 84]], cloth) + steam([92, 58], [120, 54]) + dial(196, 34);

const DRAW = {
  boil: () => pot("high", "water", bubbles, 66) + steam([104, 48], [121, 46], [138, 48]),
  polenta: () => pot("low", "corn", spoon, 74) + packet(174, 32) + falling(grain("corn")),
  thick: () => pot("low", "corn", spoon, 64) + moves("pop", many([[126, 50], [140, 44], [150, 52]], '<circle class="corn" r="3.5"/>')) + '<path class="alarm" d="M160 38l6-6M164 47h9M154 32l2-8"/>',
  melt: () => pot("off", "corn", "", 70) + moves("drop", at(104, 40, '<path class="cheese" d="M-10-6h20V6h-20z"/><path class="fine" d="M-10-1h20"/>') + many([[128, 32, 30], [138, 42, -20], [124, 46, 60], [144, 30, 70], [134, 50, 10]], '<path class="cheese" d="M-5-1.200H5v2.400H-5z"/>')),
  wait: () => TABLE + bowl('<path class="corn" d="M72 72c10-14 86-14 96 0z"/>', 96) + steam([82, 52], [98, 48], [114, 52]) + at(190, 56, '<circle class="plate" r="22"/><circle class="line" r="22"/><path class="slice" d="M0 0v-18a18 18 0 0 1 15.6 9z"/><path class="line" d="M0 0v-14M0 0l9-5"/>'),
  empty: () => oven('<path class="line" d="M64 60h88M64 78h88"/>') + moves("out", '<path class="metal" d="M112 62h84l-5 14h-74z"/><path class="line" d="M106 62h96M112 62l5 14h74l5-14"/>') + '<path class="arrow" d="M178 44h28M199 37l8 7-8 7"/>',
  gas: () => oven('<path class="burner" d="M74 88h68"/>', door) + '<path class="line" d="M108 82l78-26"/><path class="wood" d="M150 66l40-14 2 6-40 14z"/>' + at(106, 84, '<path class="flame a-flick" d="M-5 0c0-6 4-7 5-12 2 5 5 6 5 12z"/>') + badge(1, 190, 102) + badge(2, 208, 50) + badge(3, 108, 19),
  potatoes: () => board('<path class="potato" d="M56 98c-6-30 40-34 52-22l-2 22z"/>' + many([[122, 86], [138, 87], [154, 88]], '<ellipse class="potato" rx="7" ry="12"/><ellipse class="cut" rx="4.5" ry="9"/>') + at(98, 48, knife, 62)),
  oiled: () => TABLE + tray(potatoes) + oilBottle(92, 30) + drops(66, 46) + salt(158, 26),
  oiled2: () => TABLE + tray(potatoes + chickpeas) + oilBottle(92, 30) + drops(66, 46) + salt(158, 26),
  tender: () => tender(potatoes),
  tender2: () => tender(potatoes + chickpeas),
  gratin: () => TABLE + tray(potatoes + topped) + many([[34, 84], [206, 84]], cloth) + steam([100, 58], [140, 58]),
  ovenoff: () => baked(potatoes + topped),
  ovenoff2: () => baked(potatoes + chickpeas),
  eggs: () => TABLE + bowl('<path class="yolk" d="M74 72c10-8 82-8 92 0z"/>') + shell(108, 30) + moves("drop", '<ellipse class="yolk" cx="108" cy="50" rx="7" ry="8"/>') + at(162, 46, fork, 38),
  heatoil: () => pan("medium", '<path class="oil" d="M56 84h94v-3H56z"/>') + oilBottle(120, 34) + drops(94, 50),
  scramble: () => pan("medium", '<path class="yolk" d="M58 85c2-10 14-6 20-10s14-4 20 1 14-6 22 0 24 0 28 9z"/>' + moves("stir", '<path class="line" d="M112 78l30-56"/>')) + steam([74, 64], [92, 60]),
  cheesed: () => pan("off", '<path class="yolk" d="M58 85c2-10 14-6 20-10s14-4 20 1 14-6 22 0 24 0 28 9z"/>' + moves("drop", many([[84, 70, -5], [122, 71, 6]], slice))) + steam([78, 56], [104, 52]),
  clean: () => TABLE + plate('<path class="yolk" d="M66 98c2-14 14-9 20-13s16 0 20 5 8 8 8 8z"/>' + at(142, 88, '<path class="bread" d="M-18 10v-14c-4-10 40-10 36 0v14z"/>', 12), 90) + at(204, 88, '<path class="plate" d="M-22-8h44c0 16-9 24-22 24s-22-8-22-24z"/><path class="yolk" d="M-20-6h40c-2 6-4 8-7 10h-26c-4-2-6-6-7-10z"/><path class="line" d="M-26-8h52M-22-8c0 16 9 24 22 24s22-8 22-24"/><path class="no" d="M-18-22l36 42M18-22l-36 42"/>'),
  pasta: () => pot("high", "water", moves("drop", '<path class="noodle" d="M104 90L92 26M110 90l-6-66M116 90V22M122 90l6-66M128 90l12-64"/>') + '<path class="water" d="M80 72h80v18a10 10 0 0 1-10 10H90a10 10 0 0 1-10-10z"/>', 72) + steam([68, 50], [168, 50]),
  tastepasta: () => taste("high", '<path class="noodle" d="M86 84c8-8 14 6 22-2s14 6 22-2 14 4 20 0"/>', '<path class="line" d="M0 0l34 36M-10-6l8 8M-6-10l8 8M-12-12l12 12"/><path class="noodle" d="M-12-8c-8 4-2 12-8 18s2 8-2 14"/>'),
  tasterice: () => taste("medium", at(0, 14, rice), '<path class="line" d="M6 4l30 32"/><ellipse class="metal" rx="13" ry="8" transform="rotate(20)"/><ellipse class="line" rx="13" ry="8" transform="rotate(20)"/>' + many([[-5, -4], [2, -5], [6, -1], [-2, 0]], '<ellipse class="rice" rx="4" ry="2.2"/>')),
  drainpasta: () => drain(noodles),
  drainrice: () => drain(rice),
  draindough: () => drain(dumplings),
  sauce: () => pot("low", "sauce", spoon, 68) + at(172, 30, '<path class="glass" d="M-15-20h30v36a5 5 0 0 1-5 5h-20a5 5 0 0 1-5-5z"/><path class="sauce" d="M-14-14h28v29a5 5 0 0 1-5 5H-9a5 5 0 0 1-5-5z"/><path class="line" d="M-15-20h30v36a5 5 0 0 1-5 5h-20a5 5 0 0 1-5-5z"/>', -70) + moves("pour", '<path class="spill" d="M149 38c-7 4-10 12-11 24"/>') + steam([98, 48], [116, 46]),
  serve: () => served('<path class="corn" d="M66 98c6-26 102-26 108 0z"/><path class="sauce" d="M88 84c8-10 56-10 64 0-8 6-14-1-22 4s-14-3-22 1-14 1-20-5z"/>'),
  servetortilla: () => served(at(120, 90, tortilla)),
  servetoast: () => served(at(92, 95, sandwich) + at(150, 95, sandwich)),
  ricein: () => pot("medium", "water", "", 72) + at(176, 34, '<path class="plate" d="M-14-14h28v26a5 5 0 0 1-5 5H-9a5 5 0 0 1-5-5z"/><path class="line" d="M-14-14h28v26a5 5 0 0 1-5 5H-9a5 5 0 0 1-5-5zM14-7h9v14h-9"/>', -70) + moves("pour", many([[152, 38, 40], [146, 44, 60], [153, 48, 80], [142, 52, 70], [148, 58, 90], [138, 60, 80], [143, 66, 90]], '<ellipse class="rice" rx="4" ry="2.2"/>')),
  tuna: () => TABLE + tin(62, 92, "sea") + at(62, 92, '<path class="plate" d="M-11 0c6-6 14-6 18 0l5-4v8l-5-4c-4 6-12 6-18 0z"/>') + bowl(at(12, 0, rice) + many([[104, 64, 10], [122, 60, -14], [140, 65, 6]], '<path class="tuna" d="M-9-3h18l-3 7H-7z"/>'), 172),
  drizzle: () => TABLE + bowl('<path class="corn" d="M72 72c10-14 86-14 96 0z"/>') + oilBottle(146, 26) + drops(120, 40),
  crack: () => pan("medium", at(74, 84, egg)) + shell(122, 34) + moves("drop", '<ellipse class="yolk" cx="122" cy="58" rx="7" ry="8"/>'),
  firm: () => pan("medium", at(78, 84, egg) + at(124, 84, egg)) + at(176, 74, moves("lift", spatula)) + steam([80, 64], [104, 60]),
  soy: () => TABLE + bowl(at(12, 0, rice) + at(108, 64, egg) + at(142, 66, egg)) + oilBottle(158, 24, "soy") + drops(132, 38, "soy"),
  tomato: () => board(many([[128, 84], [152, 84], [176, 84]], tomato) + '<path class="tomato" d="M52 98c-10-34 44-38 48-10v10z"/><path class="leaf" d="M70 68l6-7 5 6 7-2-4 7z"/>' + at(92, 42, knife, 66)),
  cubes: () => board(many([[126, 90], [142, 91], [158, 90], [174, 91], [134, 76], [151, 77]], '<rect class="tomato" x="-7" y="-7" width="14" height="14" rx="3"/><path class="seeds" d="M-2-1h.1M3 2h.1"/>') + '<path class="tomato" d="M52 98c-10-34 44-38 48-10v10z"/><path class="leaf" d="M70 68l6-7 5 6 7-2-4 7z"/>' + at(92, 42, knife, 66)),
  fold: () => TABLE + '<ellipse class="bread" cx="120" cy="82" rx="74" ry="24"/><path class="line" d="M120 58v48" stroke-dasharray="4 5"/>' + many([[78, 80, -8], [98, 90, 6]], slice) + many([[84, 88], [102, 76]], '<ellipse class="tomato" rx="10" ry="5"/>') + '<ellipse class="line" cx="120" cy="82" rx="74" ry="24"/><path class="arrow" d="M168 50c-14-30-62-34-80-8M86 30l1 13 12-4"/>',
  folded: () => pan("medium", at(104, 76, tortilla)) + steam([84, 48], [106, 44], [126, 48]),
  flip: () => pan("medium", at(104, 76, tortilla)) + turn + at(168, 76, spatula),
  stack: () => TABLE + moves("drop", '<rect class="bread" x="80" y="20" width="80" height="13" rx="6"/><path class="cheese" d="M78 44h84v6l-14 8-8-8H78z"/>') + '<path class="ham" d="M76 68c12-6 20 5 32 0s22 5 34 0 18 3 24 0v8c-12 5-20-4-32 0s-22-4-34 0-18-2-24 0z"/><rect class="bread" x="80" y="90" width="80" height="14" rx="6"/>',
  toast: () => pan("low", at(104, 81, sandwich)) + steam([90, 52], [116, 52]),
  press: () => pan("low", at(104, 81, sandwich)) + turn + at(168, 78, spatula),
  sausages: () => pot("low", "water", many([[112, 80, -8], [126, 92, 6]], sausage), 68) + steam([104, 48], [134, 48]),
  halved: () => TABLE + plate(at(80, 88, '<path class="sausage" d="M22-9H-20a9 9 0 0 0 0 18h42z"/><ellipse class="cut2" cx="22" rx="4" ry="9"/>') + at(158, 88, '<path class="sausage" d="M-22-9H20a9 9 0 0 1 0 18h-42z"/><ellipse class="cut2" cx="-22" rx="4" ry="9"/>')) + steam([106, 72], [120, 68], [132, 72]),
  milk: () => pot("low", "milk", "", 74) + steam([106, 50], [122, 48], [138, 50]),
  mash: () => pot("off", "milk", spoon, 74) + packet(174, 32) + falling('<path class="corn" d="M-3-1.500h6v3h-6z"/>'),
  sausageplate: () => TABLE + plate('<path class="corn" d="M66 98c2-28 50-28 54 0z"/>' + many([[146, 82, 8], [148, 93, 0]], sausage), 92) + steam([70, 62], [90, 58]) + dial(204, 26) + dial(204, 72),
  float: () => pot("high", "water", many([[96, 74], [118, 72], [142, 74]], (i) => moves("up", '<ellipse class="dough" rx="10" ry="6.5"/><path class="fine" d="M-4-2h8M-4 1h8"/>', i * 0.3)), 70) + steam([104, 48], [136, 48]) + '<path class="arrow" d="M194 92V56M187 63l7-8 7 8"/>',
  open: () => TABLE + plate(many([[82, 90], [120, 90], [158, 90]], '<path class="bread" d="M-17 8h34v-8h-34z"/><path class="cheese" d="M-19-4h38v5l-6 5-5-5h-27z"/><ellipse class="tomato" cy="-6" rx="13" ry="4.5"/>')),
  yoghurt: () => TABLE + bowl('<path class="white" d="M72 72c8-10 88-10 96 0z"/>', 100) + at(182, 40, '<path class="plate" d="M-14-16h28l-4 32h-20z"/><path class="line" d="M-14-16h28l-4 32h-20zM-12-4h24"/>', -110) + moves("pour", '<path class="creamy" d="M160 44c-16 2-34 8-38 24"/>'),
  banana: () => TABLE + bowl('<path class="white" d="M72 72c8-12 88-12 96 0z"/>' + many([[92, 64], [110, 61], [128, 62]], '<ellipse class="banana" rx="8" ry="5"/><path class="seeds" d="M-2 0h.1M2 0h.1"/>'), 88) + moves("pour", many([[112, 38], [120, 46], [108, 50], [118, 56], [126, 38]], '<circle class="oat" r="3"/>')) + '<path class="banana" d="M168 92c18 8 40-4 44-28l6 2c2 30-26 46-52 32z"/><path class="fine" d="M174 95c18 4 34-8 39-28"/>',
  salad: () => TABLE + bowl(many([[84, 68], [98, 64], [114, 68], [130, 63], [146, 68], [106, 58], [138, 58]], '<circle class="pea" r="6"/>') + many([[92, 58], [122, 60], [154, 64]], '<rect class="tomato" x="-6" y="-6" width="12" height="12" rx="3"/>')) + moves("stir", '<path class="wood" d="M150 66l22-46 5 2-20 46z"/>') + oilBottle(92, 24) + drops(66, 40),
  rinse: () => TABLE + tin(52, 92) + '<path class="line" d="M176 16h-24a10 10 0 0 0-10 10v8M176 10v12M158 16v-7M150 9h16"/>' + moves("pour", '<path class="stream" d="M142 40v18"/>') + many([[112, 72], [124, 68], [137, 71], [150, 68], [163, 72], [130, 62], [144, 62]], '<circle class="pea" r="6"/>') + '<path class="metal" d="M94 74h94a47 28 0 0 1-94 0z"/><path class="line" d="M88 74h106M94 74a47 28 0 0 0 94 0"/><path class="holes" d="M116 84h.1M130 90h.1M144 92h.1M158 88h.1M130 81h.1M144 82h.1M170 82h.1"/>',
};
const picture = (name) => `<svg class="pic" data-pic="${name}" viewBox="0 0 240 120" aria-hidden="true">${DRAW[name]()}</svg>`;
