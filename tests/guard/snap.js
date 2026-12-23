// Refactor guard (step 7). node guard/snap.js <page.html> <base|check> [outdir]
// Records every tab for 4 goals x 2 widths with a pinned clock and seeded randomness:
// normalised visible text + a DOM skeleton hash, and a screenshot. "check" compares with baseline.json.
const { chromium } = require("playwright"), fs=require("fs"), path=require("path"), crypto=require("crypto");
const [page_, mode="check", out=path.join(__dirname,"out")] = process.argv.slice(2);
const url="file://"+path.resolve(page_||path.join(__dirname,"..","reinvention-kit.html"));
const FIXED=new Date("2026-10-14T12:00:00-03:00");
const norm=t=>t.replace(/Version \d{6}\.\d+/g,"Version X").replace(/[ \t]+/g," ").replace(/\n{2,}/g,"\n").trim();
// v139: the project keeps only a stub baseline (the real one was about 1 MB of knowledge, and every setup re-records it).
if(mode!=="base"){let st;try{st=JSON.parse(fs.readFileSync(path.join(__dirname,"baseline.json"),"utf8"))._stub||null;}catch(e){st="missing";}
 if(st){console.log("  FAIL no baseline yet: build the live version (node build.js out<n>.html) and record it with ./release.sh --after <n> (claude/BUILDING.md, setup)");console.log("=== GUARD: 1 DIFFERENCE(S) ===");process.exit(1);}}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(), res={}, errs=[];
 for(const goal of ["ai","atl","fdpm","safety","aen"]) for(const w of [320,1200]){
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
   res[k]={text:norm(r.text),dom:crypto.createHash("sha1").update(r.sk).digest("hex").slice(0,12),overflow:r.sw>w};
   await p.evaluate(()=>{const v=document.querySelector("#kit-foot span");if(v)v.textContent="Reinvention Kit · Version X";}); // the label changes every release
   await p.screenshot({path:path.join(out,k.replace(/\//g,"_")+".png"),fullPage:true,animations:"disabled",caret:"hide",mask:[p.locator("#kit-foot span").first()]}); // the version label changes every release
  }
  await ctx.close();
 }
 await b.close();
 const basef=path.join(__dirname,"baseline.json");
 const pdir=path.join(__dirname,"base-png");
 if(mode==="base"){fs.rmSync(pdir,{recursive:true,force:true});fs.mkdirSync(pdir);for(const f of fs.readdirSync(out))fs.copyFileSync(path.join(out,f),path.join(pdir,f));
  fs.writeFileSync(basef,JSON.stringify(res,null,1));console.log("baseline written:",Object.keys(res).length,"views; page errors:",errs.length);process.exit(errs.length?1:0);}
 const base=JSON.parse(fs.readFileSync(basef,"utf8"));let bad=0;const noPix=new Set();
 for(const k of new Set([...Object.keys(base),...Object.keys(res)])){
  const a=base[k],c=res[k];
  if(!a||!c){console.log("  FAIL view "+(a?"missing":"new")+": "+k);bad++;continue;}
  if(a.text!==c.text&&/\/notes$/.test(k)){ // a new Version history entry adds a few lines; everything else must stay, in order
   const al=a.text.split("\n"),cl=c.text.split("\n");let x=0;for(const l of cl)if(x<al.length&&l===al[x])x++;
   if(x===al.length&&cl.length-al.length<=3){console.log("  ok "+k+" (new Version history entry only)");noPix.add(k);continue;}}
  if(a.text!==c.text){const al=a.text.split("\n"),cl=c.text.split("\n");const i=al.findIndex((x,j)=>x!==cl[j]);console.log("  FAIL text "+k+" line "+i+": «"+(al[i]||"").slice(0,90)+"» -> «"+(cl[i]||"").slice(0,90)+"»");bad++;}
  else if(a.dom!==c.dom){console.log("  FAIL dom "+k);bad++;}
  else if(a.overflow!==c.overflow){console.log("  FAIL overflow "+k);bad++;}
  else console.log("  ok "+k);
 }
 // v107: pixels. base-png/ is local (re-record it from the live build at session start: ./release.sh --after <n>).
 if(fs.existsSync(pdir)){const {PNG}=require("pngjs"),pm=(m=>m.default||m)(require("pixelmatch"));let px=0;
  for(const k of Object.keys(res)){if(noPix.has(k)){continue;}const f=k.replace(/\//g,"_")+".png",A=path.join(pdir,f),C=path.join(out,f);
   if(!fs.existsSync(A)){console.log("  FAIL pixels "+k+": no baseline image");bad++;continue;}
   const a=PNG.sync.read(fs.readFileSync(A)),c=PNG.sync.read(fs.readFileSync(C));
   if(a.width!==c.width||a.height!==c.height){console.log("  FAIL pixels "+k+": size "+a.width+"x"+a.height+" -> "+c.width+"x"+c.height);bad++;continue;}
   const d=new PNG({width:a.width,height:a.height}),n=pm(a.data,c.data,d.data,a.width,a.height,{threshold:0.1});
   if(n>0){fs.writeFileSync(path.join(out,"DIFF_"+f),PNG.sync.write(d));console.log("  FAIL pixels "+k+": "+n+" pixels differ (see "+path.join(out,"DIFF_"+f)+")");bad++;}else px++;}
  console.log("  ok pixels identical in "+px+" views");}
 else console.log("  ok pixels not compared (no base-png/ yet)");
 errs.forEach(e=>{console.log("  FAIL PAGEERROR "+e);bad++;});
 console.log(bad?"=== GUARD: "+bad+" DIFFERENCE(S) ===":"=== GUARD SUMMARY: ALL PASS ===");process.exit(bad?1:0);
})();
