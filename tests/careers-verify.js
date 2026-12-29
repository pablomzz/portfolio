// v118: Careers under More. Every posting in data/90-careers.js is listed on every card; the card filter narrows
// the list (one or more cards; none or all three means every posting). Each posting links to its page, shows the day
// the page was opened, lists the skills of its own card, and never says "apply", "offer", "sponsor" or "pilot".
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch(),errs=[];let fail=0;const ok=(c,m)=>{console.log((c?"  ok ":"  FAIL ")+m);if(!c)fail++;};
 const url="file://"+require("path").resolve(__dirname,"reinvention-kit.html");
 const ctx=await b.newContext({viewport:{width:1200,height:800}}),p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.waitForTimeout(1400);
 const nav=async t=>{await p.evaluate(t=>document.querySelector('[data-tab="'+t+'"]').click(),t);await p.waitForTimeout(500);};
 const cards=()=>p.evaluate(()=>[...document.querySelectorAll("#sec-careers article.cr-card")].length);
 const pressed=()=>p.evaluate(()=>[...document.querySelectorAll("#sec-careers [data-cr-card]")].filter(b=>b.dataset.crCard!==""&&b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.crCard));
 const clickCard=async id=>{await p.locator('#sec-careers [data-cr-card="'+id+'"]').click();await p.waitForTimeout(300);};
 const total=await p.evaluate(()=>CAREER_ROLES.length);
 const want=g=>p.evaluate(g=>CAREER_ROLES.filter(r=>r.goal===g).length,g);
 console.log("== careers");
 await nav("careers");
 ok(await cards()===total,"all "+total+" postings are listed with no card picked (shows "+(await cards())+")");
 ok((await p.evaluate(()=>document.querySelector('[data-tab="careers"]').textContent.trim()))==="Example roles","the tab is named Example roles, its name on the public page");
 ok(await p.evaluate(()=>{const s=[...document.querySelectorAll("#sec-careers article a")];return s.length>0&&s.every(a=>/^https:\/\//.test(a.href)&&a.target==="_blank"&&/noopener/.test(a.rel));}),"every posting link is https, opens in a new tab and has rel noopener");
 ok(await p.evaluate(()=>[...document.querySelectorAll("#sec-careers article.cr-card")].every(a=>/Page opened \d{4}-\d{2}-\d{2}/.test(a.innerText))),"every posting says the day its page was opened");
 ok(await p.evaluate(()=>{const u=CAREER_ROLES.find(r=>r.open==="unconfirmed");return!!u&&[...document.querySelectorAll("#sec-careers article.cr-card")].some(a=>a.innerText.includes("Not confirmed")&&a.innerText.includes(u.t));}),"a posting the page does not confirm says so");
 for(const g of ["ai","atl","fdpm","safety","aen"]){
  await clickCard(g);
  const n=await want(g);
  ok(JSON.stringify(await pressed())===JSON.stringify([g]),"picking "+g+" marks only that card ("+JSON.stringify(await pressed())+")");
  ok(await cards()===n,"card "+g+" lists its "+n+" posting"+(n===1?"":"s")+" (shows "+(await cards())+")");
  ok(await p.evaluate(g=>[...document.querySelectorAll("#sec-careers article.cr-card")].every(a=>a.innerText.indexOf(({ai:"Engineering Enabler",atl:"Atlassian Specialist",fdpm:"Field Consultant",safety:"Safety Assessor"})[g])>=0),g),"every posting shown for "+g+" names that card");
  ok(await p.evaluate(g=>{const pack={ai:AIPACK,atl:ATL,fdpm:FDPM,safety:SAFETY}[g];const want=CAREER_ROLES.filter(r=>r.goal===g).reduce((a,r)=>a+r.skills.length,0);
    const have=[...document.querySelectorAll("#sec-careers article.cr-card .cr-skills .stamp")].map(s=>s.textContent.trim());
    return have.length===want&&have.every(t=>pack.comps.some(c=>c.n===t));},g),"each posting lists its own card's skills for "+g);
  await clickCard(g); // back off
 }
 ok((await pressed()).length===0&&await cards()===total,"picking a card again clears the filter (all postings back)");
 await clickCard("ai");await clickCard("atl");await clickCard("fdpm");await clickCard("safety");await clickCard("aen");
 ok((await pressed()).length===0&&await cards()===total,"picking all four cards shows every posting again");
 ok(errs.length===0,"no page errors"+(errs.length?": "+errs.slice(0,2).join(" | "):""));
 await b.close();console.log(fail?"FAILED "+fail:"all ok");process.exit(fail?1:0);
})().catch(e=>{console.log("SCRIPT ERROR "+e.message);process.exit(1);});
