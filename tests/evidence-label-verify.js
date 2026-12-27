/* v141 · Library evidence label. A Library item shows "Re-checked on its page" with a date only when the daily job's
   check for it is ok (the job opened the item's own page). An item with no check, or with a check that is not ok,
   keeps the plain "Checked" date from when it was added. The suite drives ckSpan directly through hooks in a copy of the
   page, and checks the Safety pack's new PECB course is in the Library. Hooks go into a copy, not the page. */
const fs=require("fs");const {chromium}=require("playwright");let ok=0,bad=0;
const check=(n,c,d)=>{if(c){ok++;console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const ANCHOR="initGuide();initDb();initUser();";
const HOOKS='window.__p={span:id=>ckSpan(RESOURCES.find(x=>x.id===id)),setChecks:c=>{checks=c;},has:id=>RESOURCES.some(x=>x.id===id),title:id=>{const r=RESOURCES.find(x=>x.id===id);return r?r.t:"";}};';
const src=fs.readFileSync("reinvention-kit.html","utf8");
if(src.split(ANCHOR).length!==2)throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v141ev.html",src.replace(ANCHOR,HOOKS+ANCHOR));
const hooked="file://"+process.cwd()+"/reinvention-kit.v141ev.html";
(async()=>{const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();
  p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
  /* 261226: a check gets old after 183 days, and then the label says "Due a check". So the clock stays near the dates below. */
  await p.clock.install({time:new Date("2026-10-16T12:00:00")});
  await p.addInitScript(()=>{if(sessionStorage.getItem("v141ev"))return;sessionStorage.setItem("v141ev","1");localStorage.setItem("rs2.goal","ai");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.tour","1");});
  await p.goto(hooked);await p.waitForTimeout(1200);
  const none=await p.evaluate(()=>{window.__p.setChecks({});return window.__p.span("FND-01");});
  check("an item with no re-check reads Checked", /Checked /.test(none)&&!/Re-checked/.test(none), none);
  const okc=await p.evaluate(()=>{window.__p.setChecks({"FND-01":{ok:true,ck:"2026-10-14",note:""}});return window.__p.span("FND-01");});
  check("a re-check the job marked ok reads Re-checked on its page", /Re-checked on its page/.test(okc), okc);
  const bad2=await p.evaluate(()=>{window.__p.setChecks({"FND-01":{ok:false,ck:"2026-10-14",note:"The page moved."}});return window.__p.span("FND-01");});
  check("a re-check that is not ok does not read as verified", !/Re-checked/.test(bad2), bad2);
  const pec=await p.evaluate(()=>({has:window.__p.has("SAF-22"),t:window.__p.title("SAF-22")}));
  check("the PECB course is in the Library as SAF-22", pec.has&&/PECB/.test(pec.t), pec);
  check("no page errors", p.errs.length===0, p.errs);
  await b.close();
  console.log("\n"+ok+" ok, "+bad+" failed");process.exit(bad?1:0);
})().catch(e=>{console.error("SCRIPT ERROR",e);process.exit(2);});
