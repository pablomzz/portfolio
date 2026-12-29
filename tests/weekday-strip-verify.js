/* v171 (WD C1b): the five-day strip on Today reads each card's own track. The Atlassian track has every core target
   ticked here, so its row is Done and the others are To do. Checked by what the page shows (learnings practice 28). */
const fs=require("fs");const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,300));}};
const url="file://"+process.cwd()+"/reinvention-kit.html";
const atl=JSON.parse(fs.readFileSync("../apps/kit/src/packs/atl.json","utf8"));
const checks2={};atl.weeks.forEach(w=>{if(w.c!=null)checks2[w.n]={["t"+w.c]:true};});
(async()=>{const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1200,height:900}});const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));
  /* 261226: the plan below starts on 5 October 2026, so the clock stays in its second week. Twelve weeks later the strip is gone. */
  await p.clock.install({time:new Date("2026-10-14T12:00:00")});
  await p.addInitScript((seed)=>{if(sessionStorage.getItem("v171init"))return;sessionStorage.setItem("v171init","1");
    localStorage.setItem("rs2.lang","en");localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.goal","ai");
    /* 261025 (coach panel F1): each card keeps its own store, so the Atlassian ticks live in rs2.atl-main, not in rs2.main.
       The aen store is broken on purpose: the strip must still render, with that row To do. */
    /* The public page shows the days of the five plans only to a person who has started more than one, so the open card has half an hour too. */
    const main={v:2,startDate:"2026-10-05",startPicked:true,done:{},saved:{},tracks:{ai:{hours:{"1":{practice:0.5}}}}};
    localStorage.setItem("rs2.main",JSON.stringify(main));
    localStorage.setItem("rs2.atl-main",JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true,done:{},saved:{},tracks:{atl:{checks2:seed,hours:{"3":{practice:0.5}},mvw:{},notes:{},trail:{},walk:{}}}}));
    localStorage.setItem("rs2.aen-main","{broken");},checks2);
  await p.goto(url);await p.waitForTimeout(1300);
  const rows=await p.evaluate(()=>[...document.querySelectorAll(".day-strip .day-row")].map(li=>({name:li.querySelector(".day-name").textContent,card:li.querySelector(".day-card").textContent,done:li.classList.contains("done"),now:li.classList.contains("now")})));
  check("the strip shows five rows, one per weekday",rows.length===5,rows.length);
  check("the rows run Monday to Friday",rows.map(r=>r.name).join(",")==="Monday,Tuesday,Wednesday,Thursday,Friday",rows.map(r=>r.name));
  const atlRow=rows.find(r=>/Atlassian/.test(r.card));
  check("the Atlassian row is Done (its track has the core ticked)",!!atlRow&&atlRow.done,atlRow);
  check("the other rows are To do",rows.filter(r=>!/Atlassian/.test(r.card)).every(r=>!r.done),rows);
  /* The public page puts the title of the week first, then the strip, then the things of the week. */
  check("the day strip sits right after the week heading and before the things of the week",await p.evaluate(()=>{const d=document.querySelector("#sec-today .day-wrap"),h=document.querySelector("#sec-today .today-h"),f=document.querySelector("#sec-today .focus3");return!!d&&!!h&&!!f&&!!(h.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(d.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_FOLLOWING);}));
  check("the other card's store is only read: rs2.atl-main is unchanged, and rs2.aen-main is still broken",await p.evaluate(()=>localStorage.getItem("rs2.aen-main")==="{broken"&&!!JSON.parse(localStorage.getItem("rs2.atl-main")).tracks.atl.checks2));
  await p.evaluate(()=>{const b=document.querySelector('[data-tab="overview"]');if(b)b.click();});await p.waitForTimeout(500);
  const ov=await p.evaluate(()=>[...document.querySelectorAll("#sec-overview .pick-card")].map(c=>({g:c.dataset.goal,prog:(c.querySelector(".ov-prog")||{}).textContent||"",when:(c.querySelector(".ov-when")||{}).textContent||""})));
  const ovAtl=ov.find(x=>x.g==="atl");
  check("the Overview reads the Atlassian card's own store: its weeks count as started",!!ovAtl&&/^\d+ of 36 plan weeks started · 0\.5 h logged$/.test(ovAtl.prog)&&!/^0 /.test(ovAtl.prog),ov);
  check("the four other plans are on the Overview, each with its day",ov.map(x=>x.g+" "+x.when).join()==="aen Mon,safety Tue,atl Wed,fdpm Fri",ov);
  check("no page errors",p.errs.length===0,p.errs);
  await b.close();
  console.log("  (info) fails: "+bad);console.log("=== V171-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);
})();
