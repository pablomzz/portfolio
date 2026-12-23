// v108: proves a rewritten view renders exactly the same markup as before, across the three goals and several states.
// node tools/view-compare.js old.html new.html <tab>     (tabs with steps: recall, skills, proof, today, how, cohort, path, side, careers; any tab with lists works with the generic list steps)
// Add a STEPS entry for each view you convert to html``: drive it through its states, including user text with <, & and quotes.
// v139: all four goals, a seeded Math.random, Today through 16 seeded situations (the clock is 14 Oct 2026), and How it
// works and Cohort as snapshots with every fold opened.
const { chromium } = require("playwright"),path=require("path");
const [oldF,newF,tab]=process.argv.slice(2);
const T='Is <b>this</b> & "that" ok?';
const STEPS={
 recall:async(p,snap)=>{for(let k=0;k<14;k++){const s=await p.$("#rc-show");if(s){await s.click();await p.waitForTimeout(80);await snap();}
   const g=await p.$('[data-rc="'+["got","hard","miss"][k%3]+'"]');if(!g)break;await g.click();await p.waitForTimeout(80);await snap();}
  await p.evaluate(t=>{document.querySelector("#rc-add").open=true;document.querySelector("#rc-q").value=t;document.querySelector("#rc-a").value="<i>yes</i>";document.querySelector("#rc-form").requestSubmit();},T);await p.waitForTimeout(200);await snap();},
 skills:async(p,snap)=>{for(const sel of ['[data-lvl="C1:2"]','[data-lvl="C3:4"]','[data-lvl="C8:0"]']){const b=await p.$(sel);if(b){await b.click();await p.waitForTimeout(120);await snap();}}
  await p.fill("#ev-C1",T);await p.dispatchEvent("#ev-C1","change");await p.fill("#rv-C1",T);await p.dispatchEvent("#rv-C1","change");await p.waitForTimeout(150);
  await p.evaluate(()=>document.querySelector('[data-tab="skills"]').click());await p.waitForTimeout(150);await snap();
  const sa=await p.$("#snap-add");if(sa){await sa.click();await p.waitForTimeout(200);await snap();}
  const q=await p.$("[data-cert-add]");if(q){await q.click();await p.waitForTimeout(200);await snap();}}
};
// generic: add one row to every list on the tab, type text with markup characters into every field, redraw
const lists=async(p,snap)=>{const adds=await p.$$eval("#sec-"+tab+" [data-le-add]",b=>b.map(x=>x.dataset.leAdd));
  for(const a of adds){await p.evaluate(a=>{const b=document.querySelector('[data-le-add="'+a+'"]');b&&b.click();},a);await p.waitForTimeout(120);}
  await snap();
  const filled=await p.evaluate(([t,tab])=>{let n=0;document.querySelectorAll("#sec-"+tab+" [data-le]").forEach(el=>{n++;if(el.tagName==="SELECT"){el.selectedIndex=Math.min(1,el.options.length-1);}else if(el.type==="date"){el.value="2026-10-20";}else if(el.type==="url"){el.value="https://x.test/?a=1&b=<2>";}else el.value=t;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));});return n;},[T,tab]);
  if(!filled)throw new Error("no list fields found on "+tab);
  await p.waitForTimeout(300);await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),tab);await p.waitForTimeout(300);await snap();
  const has=await p.evaluate(([t,tab])=>document.querySelector("#sec-"+tab).innerHTML.includes("Is &lt;b&gt;this&lt;/b&gt;"),[T,tab]);if(!has)throw new Error("typed text did not come back on "+tab);
  for(const d of await p.$$("#sec-"+tab+" details:not([open])"))await d.evaluate(x=>x.open=true);await snap();};
STEPS.proof=async(p,snap)=>{
  for(const x of [T,"Second <i>thing</i>"]){await p.fill("#proof-new",x);await p.click("#proof-add");await p.waitForTimeout(150);await snap();}
  for(const k of ["what","judge","pass","plain"]){await p.fill("#pc-"+k,T);await p.dispatchEvent("#pc-"+k,"input");await p.dispatchEvent("#pc-"+k,"change");}
  // fill the ledger rows on Field (link with & and <, a team without sign-off, a user), then come back
  await p.evaluate(()=>document.querySelector('[data-tab="field"]').click());await p.waitForTimeout(250);
  const n=await p.evaluate(t=>{let n=0;document.querySelectorAll('[data-le^="growth|ledger|"]').forEach(el=>{n++;const f=el.dataset.le.split("|")[3];
    el.value=f==="url"?"https://x.test/?a=1&b=<2>":(el.type==="date"?"2026-10-20":(el.tagName==="SELECT"?el.options[1].value:(f==="so"?"":t)));el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));});return n;},T);
  if(!n)throw new Error("no ledger fields on Field");
  await p.evaluate(()=>document.querySelector('[data-tab="proof"]').click());await p.waitForTimeout(300);await snap();
  const has=await p.evaluate(()=>document.querySelector("#sec-proof").innerHTML.includes("x.test/?a=1&amp;b=&lt;2&gt;"));if(!has)throw new Error("ledger link did not reach the wall");};
/* v139: Today in 16 situations, each a fresh saved state and a reload. Dates are relative to 14 Oct 2026 (a Wednesday). */
const TODAY_CASES=[
 ["new coach, welcome card",{},null],
 ["week 2, template profile",{startDate:"2026-10-05",startPicked:true},1],
 ["week 6: dip check and level hint",{startDate:"2026-09-07",startPicked:true,commitment:"medium",hours:{3:{practice:1},4:{practice:1.5},5:{practice:1}},checks2:{5:{t0:true}}},1],
 ["week 5: dip note and an example",{startDate:"2026-09-14",startPicked:true,checks2:{4:{t0:true}}},1],
 ["week 4 checkpoint at Minimum",{startDate:"2026-09-21",startPicked:true,commitment:"minimum",checks2:{3:{t0:true}}},1],
 ["three quiet weeks: welcome back",{startDate:"2026-09-07",startPicked:true,checks2:{1:{t0:true}}},1],
 ["two quiet weeks: what got in the way",{startDate:"2026-09-21",startPicked:true,checks2:{1:{t0:true}}},1],
 ["a pause week",{startDate:"2026-10-05",startPicked:true,pauses:{"1":[2]}},1],
 ["a minimum week",{startDate:"2026-10-05",startPicked:true,mvw:{"2":true}},1],
 ["Part 2, week 1",{startDate:"2026-07-13",startPicked:true,starts:{"2":"2026-10-12"},checks2:{"12":{t0:true}}},1],
 ["between Part 1 and Part 2",{startDate:"2026-06-01",startPicked:true},1],
 ["after all three parts",{startDate:"2025-09-01",startPicked:true,starts:{"2":"2025-12-01","3":"2026-03-09"}},1],
 ["an old default start: moves with no note (v141)",{startPicked:false,startDate:"2026-09-28"},1],
 ["week 1 with Week 0 open",{startDate:"2026-10-12",startPicked:true},1],
 ["why answered, profile written",{startDate:"2026-10-05",startPicked:true,why:"risk",profile:"Me: a coach who builds."},1],
 ["demo mode",{},"demo"]];
STEPS.today=async(p,snap)=>{for(const [,m,mode] of TODAY_CASES){
  await p.evaluate(([m,mode])=>{const g=localStorage.getItem("rs2.goal");localStorage.clear();localStorage.setItem("rs2.goal",g);
    if(Object.keys(m).length)localStorage.setItem(g==="ai"?"rs2.main":"rs2."+g+"-main",JSON.stringify(Object.assign({v:2},m)));
    if(mode){localStorage.setItem("rs2.welcome","1");localStorage.setItem("rs2.how","1");}if(mode==="demo")localStorage.setItem("rs2.demo","1");},[m,mode]);
  await p.reload();await p.waitForTimeout(900);await p.evaluate(()=>document.querySelector('[data-tab="today"]').click());await p.waitForTimeout(250);await snap();}};
const openAll=async(p,snap)=>{await p.evaluate(t=>document.querySelectorAll("#sec-"+t+" details:not([open])").forEach(d=>d.open=true),tab);await snap();};
STEPS.how=openAll;STEPS.cohort=openAll;STEPS.path=openAll;STEPS.side=openAll;STEPS.careers=openAll;
if(!STEPS[tab])STEPS[tab]=lists;
(async()=>{const b=await chromium.launch();let diff=0,n=0;
 for(const goal of ["ai","atl","fdpm","safety"]){
  const run=async f=>{const ctx=await b.newContext();await ctx.addInitScript(g=>{let s=42;Math.random=()=>((s=(s*16807)%2147483647)/2147483647);localStorage.setItem("rs2.goal",g);},goal);const p=await ctx.newPage();
   p.on("dialog",d=>d.accept("A snapshot <b>"));await p.clock.setFixedTime(new Date("2026-10-14T12:00:00-03:00"));
   await p.goto("file://"+path.resolve(f));await p.waitForTimeout(900);await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),tab);await p.waitForTimeout(300);
   const snaps=[];const snap=async()=>snaps.push(await p.evaluate(t=>document.querySelector("#sec-"+t).innerHTML,tab));
   await snap();await STEPS[tab](p,snap);await ctx.close();return snaps;};
  const A=await run(oldF),B=await run(newF);
  if(A.length!==B.length){console.log(goal,"different number of states",A.length,B.length);diff++;}
  for(let i=0;i<Math.max(A.length,B.length);i++){n++;if(A[i]!==B[i]){diff++;const a=A[i]||"",c=B[i]||"";let j=0;while(a[j]===c[j])j++;
   console.log(goal,"state",i,"differs at",j,":",JSON.stringify(a.slice(Math.max(0,j-60),j+60)),"\n   vs",JSON.stringify(c.slice(Math.max(0,j-60),j+60)));}}}
 console.log((diff?"  FAIL ":"  ok ")+tab+": "+n+" states compared, "+diff+" different");await b.close();process.exit(diff?1:0);})();
