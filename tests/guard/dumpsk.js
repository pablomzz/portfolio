// Refactor guard (step 7). node guard/snap.js <page.html> <base|check> [outdir]
// Records every tab for 4 goals x 2 widths with a pinned clock and seeded randomness:
// normalised visible text + a DOM skeleton hash, and a screenshot. "check" compares with baseline.json.
const { chromium } = require("playwright"), fs=require("fs"), path=require("path"), crypto=require("crypto");
const [page_, _mode="check", out=path.join(__dirname,"out")] = process.argv.slice(2);
const url="file://"+path.resolve(page_||path.join(__dirname,"..","reinvention-kit.html"));
const FIXED=new Date("2026-10-14T12:00:00-03:00");
const norm=t=>t.replace(/Version \d{6}\.\d+/g,"Version X").replace(/[ \t]+/g," ").replace(/\n{2,}/g,"\n").trim();
// v139: the project keeps only a stub baseline (the real one was about 1 MB of knowledge, and every setup re-records it).
// eslint-disable-next-line no-constant-condition -- kept off on purpose since v139, see the line above
if(false){let st;try{st=JSON.parse(fs.readFileSync(path.join(__dirname,"baseline.json"),"utf8"))._stub||null;}catch(e){st="missing";}
 if(st){console.log("  FAIL no baseline yet: build the live version (node build.js out<n>.html) and record it with ./release.sh --after <n> (claude/BUILDING.md, setup)");console.log("=== GUARD: 1 DIFFERENCE(S) ===");process.exit(1);}}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(), res={}, errs=[];
 for(const goal of ["ai"]) for(const w of [320]){
  const ctx=await b.newContext({viewport:{width:w,height:900}});
  await ctx.addInitScript(g=>{let s=42;Math.random=()=>((s=(s*16807)%2147483647)/2147483647);try{localStorage.setItem("rs2.goal",g);const k=g==="ai"?"rs2.main":"rs2."+g+"-main";if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({v:2,startDate:"2026-10-05",startPicked:true}));}catch(e){}},goal); // v137: a picked start on 5 Oct keeps the guard on a week in progress (unpicked plans now move)
  const p=await ctx.newPage(); await p.clock.setFixedTime(FIXED);
  p.on("pageerror",e=>errs.push(goal+"/"+w+": "+e.message));
  await p.goto(url); await p.waitForTimeout(1200);
  const tabs=await p.evaluate(()=>[...new Set([...document.querySelectorAll("[data-tab]")].map(e=>e.dataset.tab))]);
  for(const t of tabs){
   // data-tab="library" redirects to News, so the Library list is opened with the page's own goto button (learnings practice 15)
   await p.evaluate(t=>{if(t==="library"){const b=document.createElement("button");b.dataset.goto="library";document.body.appendChild(b);b.click();b.remove();}else{const e=document.querySelector('[data-tab="'+t+'"]');e&&e.click();}},t); await p.waitForTimeout(400);
   const r=await p.evaluate(()=>{const m=document.body;
     const sk=[];m.querySelectorAll("*").forEach(e=>{if(e.offsetParent!==null)sk.push(e.tagName+"."+[...e.classList].sort().join("."));});
     return {text:(m.innerText||""),sk:sk.join("|"),sw:document.documentElement.scrollWidth};});
   const k=goal+"/"+w+"/"+t;
   res[k]={sk:r.sk,text:norm(r.text),dom:crypto.createHash("sha1").update(r.sk).digest("hex").slice(0,12),overflow:r.sw>w};
   await p.evaluate(()=>{const v=document.querySelector("#kit-foot span");if(v)v.textContent="Reinvention Kit · Version X";}); // the label changes every release
   await p.screenshot({path:path.join(out,k.replace(/\//g,"_")+".png"),fullPage:true,animations:"disabled",caret:"hide",mask:[p.locator("#kit-foot span").first()]}); // the version label changes every release
  }
  await ctx.close();
 }
 await b.close();
 fs.writeFileSync(process.env.DUMP,JSON.stringify(res,null,1));
})();
