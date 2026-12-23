// v122: Settings > Event sources. Outside Claude there is no shared database, so the dialog must open, say that the list
// is kept in the shared database, show no table and no edit controls, close with Escape, and leave no page errors.
// The owner's edit path needs the shared database, so it is not run here (it is checked after publish, by hand).
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.waitForTimeout(1400);
 console.log("== event sources (settings)");
 await p.evaluate(()=>document.querySelector("#set-tg").click());await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!!document.querySelector('#set-pop [data-sources="open"]')),"Settings has an Event sources button");
 await p.evaluate(()=>document.querySelector('#set-pop [data-sources="open"]').click());await p.waitForTimeout(400);
 ok(await p.evaluate(()=>{const d=document.querySelector("#src-dlg");return!!d&&!d.hidden;}),"the Event sources dialog opens");
 ok(await p.evaluate(()=>(document.querySelector("#src-dlg .src-body").innerText||"").indexOf("shared database")>=0),"outside Claude it says the list is kept in the shared database");
 ok(await p.evaluate(()=>document.querySelectorAll("#src-dlg input, #src-dlg select, #src-dlg textarea, #src-dlg table").length===0),"no table and no edit controls without the shared database");
 await p.keyboard.press("Escape");await p.waitForTimeout(200);
 ok(await p.evaluate(()=>document.querySelector("#src-dlg").hidden===true),"Escape closes the dialog");
 ok(errs.length===0,"no page errors"+(errs.length?": "+errs.slice(0,2).join(" | "):""));
 await b.close();console.log(fail?"FAILED "+fail:"all ok");process.exit(fail?1:0);
})().catch(e=>{console.log("SCRIPT ERROR "+e.message);process.exit(1);});
