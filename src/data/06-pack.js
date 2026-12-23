/* v106: every reinvention is a goal pack (src/packs/<id>.json, joined in by build.js as 05-pack-<id>.js).
   Card 1 is AIPACK. The data and app files read PACK.x; no file keeps a second copy of card 1's content. */
const PACK={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY,aen:AENPACK}[GOAL];
/* What differs per goal in app behaviour, as flags, so app files never test GOAL. */
const FEAT=Object.assign({demo:false,aiBlocks:false,classicPath:false},PACK.features||{});
