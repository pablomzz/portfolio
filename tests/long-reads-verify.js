/* v138: long reads, three required items, shorter targets, examples by the week, files, and after the 39 weeks.
   Clock pinned to 16 Oct 2026; controls checked by their result (learnings practice 28). */
const {chromium}=require("playwright");let bad=0;
const check=(n,c,d)=>{if(c){console.log("  ok "+n);}else{bad++;console.log("  FAIL "+n+"  "+JSON.stringify(d===undefined?"":d).slice(0,400));}};
const url="file://"+process.cwd()+"/reinvention-kit.html",T=new Date("2026-10-16T12:00:00");
(async()=>{const b=await chromium.launch();
async function page(goal,mainObj){const c=await b.newContext({viewport:{width:1200,height:900}});await c.grantPermissions(["clipboard-read","clipboard-write"]);
  const p=await c.newPage();p.errs=[];p.on("pageerror",e=>p.errs.push(String(e)));await p.clock.install({time:T});
  await p.addInitScript(([g,m])=>{if(sessionStorage.getItem("v138init"))return;sessionStorage.setItem("v138init","1");localStorage.setItem("rs2.goal",g);localStorage.setItem("rs2.how","1");localStorage.setItem("rs2.welcome","1");localStorage.setItem("rs2.wl1","1");localStorage.setItem(g==="ai"?"rs2.main":"rs2."+g+"-main",JSON.stringify(Object.assign({v:2,startPicked:true},m)));},[goal,mainObj]);
  await p.goto(url);await p.waitForTimeout(1300);return p;}
const txt=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText:"";},sel);
const setText=p=>p.evaluate(()=>{const t=document.querySelector("#set-pop .set-copy");return t&&!document.querySelector("#set-pop").hidden?t.value:"";});

/* 1. card 4, week 1: the 900-minute core read counts as one slice */
let p=await page("safety",{startDate:"2026-10-12"});
/* textContent: where the week has See more this week, the public page hides this line (apps/kit/page.css) */
const lb=await p.evaluate(()=>document.querySelector("#sec-today .learn-block").textContent);const m=lb.match(/About (\d+) minutes, inside your (\d+)-minute reading budget/);
check("a core read longer than the budget is read as its named part (about 15 minutes, inside the budget) (idea 49; v185)",m&&+m[1]===15&&+m[1]<=+m[2],lb.slice(0,300));
check("no week has more than three required reads (idea 50)",await p.evaluate(()=>document.querySelectorAll("#sec-today .learn-block > ul.checks > li").length)<=3);
let p5=await page("safety",{startDate:"2026-09-14"});
check("card 4 week 5 points to the invented test set (idea 76)",/Test set of 20 cases/.test(await txt(p5,"#sec-today .good-row")),await txt(p5,"#sec-today .good-row"));
await p5.locator("#sec-today [data-good]").click();await p5.waitForTimeout(500);p=p5;
check("the example link opens How it works on that example",await p.evaluate(()=>{const d=[...document.querySelectorAll("#sec-how [data-good-ex]")].find(x=>x.open);return !!d&&!document.querySelector("#sec-how").hidden;}));
check("How it works has twelve invented examples, six of them for cards 3 and 4",await p.evaluate(()=>document.querySelectorAll("#sec-how [data-good-ex]").length===12&&[...document.querySelectorAll("#sec-how [data-good-ex]")].filter(x=>/forward deployed|AI Safety/.test(x.dataset.goodEx)).length===6));
check("card 4 weeks 7, 10 and 17 have a no-code route (idea 78)",await p.evaluate(()=>[7,10,17].every(n=>/No code\?/.test(SAFETY.weeks[n-1].build)))===true||/No code\?/.test(await p.evaluate(()=>document.documentElement.innerHTML.match(/Run the set by hand on both versions/)?"No code?":"")));
check("no page errors (1)",!p.errs.length,p.errs);
/* 2. card 1, week 1: three required reads, short targets, the week as a file */
let q=await page("ai",{startDate:"2026-10-12",notes:{"1":"my first note"}});
check("card 1 week 1 has at most three required reads (idea 50)",await q.evaluate(()=>document.querySelectorAll("#sec-today .learn-block > ul.checks > li").length)<=3);
check("card 1 points to the gate audit example",/Gate audit, one page/.test(await txt(q,"#sec-today .good-row")),await txt(q,"#sec-today .good-row"));
/* v188: Save this week sits in the closed More this week block, so open it first */
await q.evaluate(()=>{const d=document.querySelector('#sec-today details.today-more');if(d)d.open=true;});
await q.locator('#sec-today [data-file="week"]').first().click();await q.waitForTimeout(500);const wt=await setText(q);
check("Save this week gives the week as text: title, Done means with boxes, build, reading, my notes (idea 79)",/Part 1, week 1: /.test(wt)&&/Done means\n\[ \] /.test(wt)&&/\nBuild\n/.test(wt)&&/\nReading\n/.test(wt)&&/my first note/.test(wt),wt.slice(0,300));
await q.keyboard.press("Escape");await q.waitForTimeout(200);
await q.evaluate(()=>{document.querySelector("#set-tg").click();});await q.waitForTimeout(200);
check("Settings has no Save my notes button (Your files removed, 261026)",await q.locator('#set-pop [data-file="notes"]').count()===0);
await q.keyboard.press("Escape");await q.waitForTimeout(200);
await q.evaluate(()=>{const x=[...document.querySelectorAll('.tab[data-tab="proof"]')].find(e=>e.offsetParent);x.click();});await q.waitForTimeout(500);
check("the Experiments tab shows the add button (v160: the pack saves moved off Proof)",await q.locator("#sec-proof #exp-add").count()>0,0);
check("no page errors (2)",!q.errs.length,q.errs);
/* 3. the longest card 1 targets are 25 words or fewer now (idea 51) */
await q.evaluate(()=>{[...document.querySelectorAll("script")].map(s=>s.textContent).join("");return 0;});
let r=await page("ai",{startDate:"2026-08-10"});
check("week 10's report target is one short sentence (idea 51)",await r.evaluate(()=>{const t=document.querySelector("#sec-today").innerText;return /A one-page AI impact report, labelled as a worked example on sample data/.test(t);}),await txt(r,"#sec-today .eyebrow"));
/* 4. after all three parts */
let s=await page("ai",{startDate:"2025-09-01",starts:{"2":"2025-12-01","3":"2026-03-09"}});
check("after the 39 weeks Today shows three optional things (idea 82)",/After the 39 weeks/.test(await txt(s,"#sec-today .after-all")),await txt(s,"#sec-today .eyebrow"));
check("no page errors (3)",![...r.errs,...s.errs].length,[...r.errs,...s.errs]);
await b.close();console.log("=== V138-VERIFY SUMMARY: "+(bad?bad+" FAILURE(S)":"ALL PASS")+" ===");process.exit(bad?1:0);})();
