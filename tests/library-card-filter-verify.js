// v130: the Library has a card filter (multi select). Pick one or more cards and the Library shows the resources
// that a card's pack uses; none picked, or all four, means every resource. Resources the person added always show.
// The expected counts are worked out here from the pack objects, not from the page's own filter.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);
 
 // ids a card's pack refers to, found by walking the pack object (independent of the page's libRefs)
 const refsOf=g=>p.evaluate(g=>{const packs={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY},s=new Set();
   const walk=o=>{if(typeof o==="string"){if(/^[A-Z]{2,4}-\d+$/.test(o))s.add(o);}else if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==="object")Object.values(o).forEach(walk);};
   walk(packs[g]);return [...s];},g);
 const expect=async gs=>{const sets=await Promise.all(gs.map(refsOf));const u=new Set([].concat(...sets));
   return p.evaluate(u=>RESOURCES.filter(r=>(r.k<=1||r.custom)&&(r.custom||u.indexOf(r.id)>=0)).length,[...u]);};
 const total=()=>p.evaluate(()=>RESOURCES.filter(r=>r.k<=1||r.custom).length);
 const shownCount=()=>p.evaluate(()=>{const t=document.querySelector("#count").textContent;return +t.split(" of ")[0];});
 const pressed=()=>p.evaluate(()=>[...document.querySelectorAll("#lib-cards [data-lib-card]")].filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.libCard||"all"));
 const clickChip=async id=>{await p.locator('#lib-cards [data-lib-card="'+id+'"]').click();await p.waitForTimeout(250);};
 const library=async()=>{await p.evaluate(()=>{const b=document.createElement("button");b.dataset.goto="library";document.body.appendChild(b);b.click();b.remove();});await p.waitForTimeout(500);};
 for(const g of ["ai","safety"]){
  await p.evaluate(g=>localStorage.setItem("rs2.goal",g),g);await p.reload();await p.waitForTimeout(1400);
  console.log("== card "+g);
  await library();
  const all=await total();
  ok((await pressed()).join()==="all","no card picked: All cards is pressed");
  ok(await shownCount()===all,"no card picked: the Library shows all "+all+" (shows "+(await shownCount())+")");
  const nA=await expect(["ai"]),nB=await expect(["atl"]),_nC=await expect(["fdpm"]),nS=await expect(["safety"]);
  ok(nA>0&&nA<all,"the AI enablement pack uses some but not all resources ("+nA+" of "+all+")");
  await clickChip("ai");
  ok((await pressed()).join()==="ai","picking Engineering Enabler marks only that card");
  ok(await shownCount()===nA,"filter ai shows the "+nA+" resources its pack uses (shows "+(await shownCount())+")");
  const cards=await p.evaluate(()=>[...document.querySelectorAll("#cards [data-card]")].map(x=>x.dataset.card));
  const refs=new Set(await refsOf("ai"));
  ok(cards.length>0&&cards.every(id=>refs.has(id)),"every card shown is one the AI pack uses");
  await clickChip("atl");
  const union=await expect(["ai","atl"]);
  ok((await pressed()).sort().join()==="ai,atl","two cards can be picked together");
  ok(await shownCount()===union,"ai and atl together show their "+union+" resources (shows "+(await shownCount())+")");
  await clickChip("ai");
  ok(await shownCount()===nB&&(await pressed()).join()==="atl","untick ai: atl alone shows its "+nB+" resources");
  await clickChip("ai");await clickChip("fdpm");await clickChip("safety");await clickChip("aen");
  ok(await shownCount()===all&&(await pressed()).join()==="all","picking all five is the same as no filter (shows "+(await shownCount())+")");
  await clickChip("atl");
  await clickChip("");
  ok(await shownCount()===all&&(await pressed()).join()==="all","All cards clears the card filter");
  // the card filter and the shelf filter work together, and the side chips do not reset the shelf
  await clickChip("safety");
  await p.locator('#tracks [data-track=""]').click();await p.waitForTimeout(250);
  ok(await shownCount()===nS,"All shelves with safety picked shows the "+nS+" safety resources (shows "+(await shownCount())+")");
  await p.evaluate(()=>document.querySelector('#tab-side').click());/* not in the public menu */await p.waitForTimeout(400);
  await p.locator('#sec-side [data-sq-card=""]').click();await p.waitForTimeout(250);
  await library();
  ok((await pressed()).join()==="safety","a side-quest card chip does not clear the library card filter");
  const shelfPressed=await p.evaluate(()=>{const b=document.querySelector('#tracks [data-track=""]');return b?b.getAttribute("aria-pressed"):null;});
  ok(shelfPressed==="true","a side-quest card chip leaves the All shelves button pressed");
  await clickChip("");
 }
 ok(errs.length===0,"no page errors"+(errs.length?": "+errs.slice(0,2).join(" | "):""));
 await b.close();console.log(fail?"FAILED "+fail:"all ok");process.exit(fail?1:0);
})().catch(e=>{console.log("SCRIPT ERROR "+e.message);process.exit(1);});
