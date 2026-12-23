/* window.claude stub backed by the Node-side store exposed as __s/__u/__g/__d/__q.
   Snapshots arrive by polling, and __pause(true) freezes a client's view so a write made
   from a stale view is a genuine race rather than a simulated one. */
/* v75 harness: open Today's "More this week" fold so older checks can read and click inside it */
(function(){try{new MutationObserver(()=>{document.querySelectorAll("details.today-more:not([open]),details.why-how:not([open])").forEach(d=>d.open=true);}).observe(document,{childList:true,subtree:true});}catch(e){}})();
(function(){
  let paused=false, colSubs={}, docSubs=[];
  window.__pause=(v)=>{paused=!!v;};
  async function pump(){
    if(paused)return;
    for(const name of Object.keys(colSubs)){
      const rows=await window.__q(name);
      colSubs[name].forEach(cb=>cb({docs:rows.map(r=>({id:r.id,exists:true,metadata:{fromCache:false,hasPendingWrites:false},data:()=>r.data}))}));
    }
    for(const s of docSubs){
      const d=await window.__g(s.path);
      s.cb({id:s.path.split("/").pop(),exists:!!d,metadata:{fromCache:false,hasPendingWrites:false},data:()=>d||undefined});
    }
  }
  /* localStorage "__pumpMs" slows the polling for runs with a large store (default 100 ms) */
  /* v152: solo coach journey is on by default; older suites keep the cohort, unless __soloDefault is "1" */
  /* v216: solo only; the old seed that turned solo off is gone */
  /* v175: More is collapsed by default; every suite opens it, unless __moreDefault is "1" (the nav suite). */
  try{if(localStorage.getItem("__moreDefault")!=="1"&&localStorage.getItem("rs2.more")===null)localStorage.setItem("rs2.more","open");}catch(e){}
  let pumpMs=100;try{pumpMs=+localStorage.getItem("__pumpMs")||100;}catch(e){}
  setInterval(pump,pumpMs);
  const mkDoc=(path)=>({
    id:path.split("/").pop(), path:path,
    set:async(v)=>{if(window.__dbFail)throw{code:"unavailable",message:"offline"};await window.__s(path,v);},
    update:async(v)=>{if(window.__dbFail)throw{code:"unavailable",message:"offline"};const r=await window.__u(path,v);if(r&&r.err)throw{code:r.err,message:"no such document"};},
    get:async()=>{const d=await window.__g(path);return{id:path.split("/").pop(),exists:!!d,metadata:{fromCache:false,hasPendingWrites:false},data:()=>d||undefined};},
    delete:async()=>{await window.__d(path);},
    onSnapshot:(cb)=>{docSubs.push({path:path,cb:cb});pump();return()=>{};},
    collection:(n)=>collection(path+"/"+n)
  });
  const collection=(name)=>({
    path:name,
    doc:(id)=>mkDoc(name+"/"+(id||("x"+Math.random().toString(36).slice(2,8)))),
    add:async(v)=>{const id="x"+Math.random().toString(36).slice(2,8);await window.__s(name+"/"+id,v);return mkDoc(name+"/"+id);},
    onSnapshot:(cb)=>{(colSubs[name]=colSubs[name]||[]).push(cb);pump();return()=>{};}
  });
  const db={doc:mkDoc,collection:collection};
  const user={id:async()=>window.__uid,me:async()=>({id:window.__uid,name:window.__name}),
    profiles:async(ids)=>{const o={};ids.forEach(i=>{o[i]={name:(window.__names||{})[i]||""};});return o;},
    isOwner:()=>false,canEdit:()=>true,can:()=>true};
  /* the panel's model: records every prompt it is sent (window.__samples), answers with
     window.__reply (default "ok"), and, when localStorage "__tools" is "1", reports tools as
     available and runs any calls queued in window.__toolPlan against the page's own tools. */
  const sample=async(input,opts)=>{
    (window.__samples=window.__samples||[]).push(input);
    if(window.__sampleError){const e=window.__sampleError;if(!e.sticky)window.__sampleError=null;throw e;}
    const plan=window.__toolPlan||[];window.__toolPlan=[];const ran=[];
    for(const c of plan){const t=((opts&&opts.tools)||[]).find(x=>x.name===c.name);
      if(!t){ran.push(c.name+": not offered");continue;}
      try{ran.push(c.name+": "+(await t.execute(c.input)));}catch(e){ran.push(c.name+": error "+(e&&e.message));}}
    window.__toolRuns=(window.__toolRuns||[]).concat(ran);
    const text=window.__reply||"ok";if(opts&&opts.onText)opts.onText({text:text});
    return{text:text,truncated:false};};
  sample.limits=async()=>{let on=false;try{on=localStorage.getItem("__tools")==="1";}catch(e){}return{tools:on};};
  /* localStorage "__noClaude" = "1" opens the page as if outside Claude: no window.claude at all */
  let off=false;try{off=localStorage.getItem("__noClaude")==="1";}catch(e){}
  if(!off)window.claude={use:async(k)=>k==="db"?db:(k==="user"?user:(k==="sample"?sample:null))};
})();
