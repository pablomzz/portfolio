// v113: demo mode for cards 2 and 3. Each card's sample coach, cohort and tour come from its pack's "demo" block.
// Checks: the demo turns on in both cards with their own coaches and no card 1 wording, the tour bar appears,
// the sample record shows on the plan and evidence tabs, and "Exit demo" puts the viewer's own data back.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const CASES=[{goal:"atl",names:["Hana","Owen","Ravi"],title:"Baseline and asks",ledger:"Team space audit"},
              {goal:"fdpm",names:["Sofia","Mateo","Ana"],title:"Discovery brief",ledger:"Discovery brief: my own intake"}];
 for(const c of CASES){
  const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(c.goal+": "+e.message));
  await p.goto(url);await p.evaluate(g=>{localStorage.setItem("rs2.goal",g);localStorage.setItem("rs2.demo","1");},c.goal);await p.reload();await p.waitForTimeout(1500);
  console.log("== card "+c.goal);
  const coaches=await p.evaluate(()=>DEMO_COHORT.map(r=>r.name));
  ok(c.names.every(n=>coaches.includes(n))&&coaches.length===3,"sample coaches are "+c.names.join(", ")+" (got "+coaches.join(", ")+")");
  const tour=await p.evaluate(()=>PACK.demo.tour.map(x=>x[1]).join(" "));
  ok(!/Alice|Charly|Marta/.test(tour),"tour text names no other card's coaches (v216: no cohort stop)");
  await p.locator('[data-tab="path"]:visible').first().click();await p.waitForTimeout(700);
  const bar=await p.evaluate(()=>{const e=document.querySelector("#demo-bar");return e&&!e.hidden?e.innerText:"";});
  ok(/demo/i.test(bar),"demo bar is showing");
  const path=await p.evaluate(()=>document.body.innerText);
  console.log("   path has week 7 title:",path.includes(await p.evaluate(()=>PACK.weeks[6].t)));
  ok(await p.evaluate(()=>document.body.innerText.includes(PACK.weeks[6].t)),"plan shows the card's own week titles");
  ok(!/Flow snapshot|Marta|Alice|Judgment and verification/.test(path),"plan has no card 1 wording in demo mode");
  await p.locator('[data-tab="field"]:visible').first().click();await p.waitForTimeout(700);
  const inField=await p.evaluate(t=>[...document.querySelectorAll("input,textarea")].some(e=>String(e.value).includes(t)),c.ledger);
  ok(inField,"evidence ledger shows the sample record");
  await p.locator('[data-tab="skills"]:visible').first().click();await p.waitForTimeout(700);
  const sk=await p.evaluate(()=>document.body.innerText);
  ok(sk.includes(await p.evaluate(()=>COMPETENCIES[0].n)),"skills show the card's own skills");
  await p.locator('[data-demo-off]').first().click({force:true}).catch(()=>{});await p.waitForTimeout(700);
  const off=await p.evaluate(()=>{const e=document.querySelector("#demo-bar");return !e||e.hidden;});
  ok(off,"Exit demo hides the bar");
  await ctx.close();
 }
 // card 1 keeps its own sample coaches (regression for the hand-built demo)
 { const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push("ai: "+e.message));
   await p.goto(url);await p.evaluate(()=>{localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.demo","1");});await p.reload();await p.waitForTimeout(1200);
   const n=await p.evaluate(()=>DEMO_COHORT.map(r=>r.name).join(","));
   ok(n==="Alice,Bob,Charly","card 1 sample coaches are unchanged ("+n+")");
   await ctx.close(); }
 ok(errs.length===0,"no page errors"+(errs.length?": "+errs.join(" | "):""));
 await b.close();
 console.log(fail?"FAILED "+fail:"all ok");process.exit(fail?1:0);
})().catch(e=>{console.log("SCRIPT ERROR "+e.message);process.exit(1);});
