/* v111: Library items that came with a reinvention (src/packs/<id>.json, field "library") are shown in every
   reinvention: everything under More is the same whichever card is open. Card 1's own list (10-library.js) has 290. */
[AIPACK,ATL,FDPM,SAFETY].forEach(p=>(p.library||[]).forEach(x=>RESOURCES.push(Object.assign({},x))));
