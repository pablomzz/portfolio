// v127: demo kinds for the cards with a pack demo (safety, atl, fdpm): week 1, week 7 and week 12 each show
// that week's title on the plan, and the Settings select offers all three. Card 1 is unchanged.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 for(const goal of ["safety","atl"]){
  for(const [kind,wk] of [["start",0],["mid",6],["done",11]]){
   const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(goal+"/"+kind+": "+e.message));
   await p.goto(url);await p.evaluate(([g,k])=>{localStorage.setItem("rs2.goal",g);localStorage.setItem("rs2.demo","1");localStorage.setItem("rs2.demoKind",k);},[goal,kind]);
   await p.reload();await p.waitForTimeout(1500);
   const title=await p.evaluate(w=>PACK.weeks[w].t,wk);
   await p.locator('[data-tab="path"]:visible').first().click();await p.waitForTimeout(700);
   const txt=await p.evaluate(()=>document.body.innerText);
   ok(txt.includes(title),goal+" "+kind+": the plan shows week "+(wk+1)+" title");
   await ctx.close();
  }
 }
 console.log(errs.length?"PAGEERROR "+errs.join(" | "):"no page errors");
 if(errs.length)fail++;
 console.log("DONE fail="+fail);await b.close();process.exit(fail?1:0);
})();
