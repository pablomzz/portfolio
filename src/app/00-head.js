
/* Reinvention Kit by Pablo Augusto Mazzeo. Build e8ba9e408f5e14dd. */
(function(){
"use strict";
const $=(s,el)=>(el||document).querySelector(s);
const $$=(s,el)=>Array.from((el||document).querySelectorAll(s));
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
/* v108: html`...` builds markup and escapes every ${value} unless it is already markup: another html`` result or
   trusted(...). Arrays are joined, and null, undefined and false print nothing (so cond&&html`...` works); write String(b) for a true/false attribute value. Use it for new and rewritten views
   instead of string joins with esc(), so a forgotten esc() cannot happen. */
class Markup{constructor(s){this.s=s;}toString(){return this.s;}}
const trusted=s=>new Markup(s==null?"":String(s));
const markupPart=x=>x==null||x===false?"":(x instanceof Markup?x.s:(Array.isArray(x)?x.map(markupPart).join(""):esc(x)));
const html=(str,...v)=>{let o=str[0];for(let i=0;i<v.length;i++)o+=markupPart(v[i])+str[i+1];return new Markup(o);};

const po=x=>(x&&typeof x==="object"&&!Array.isArray(x))?x:{};
const pa=x=>Array.isArray(x)?x:[];
const str=(x,n)=>typeof x==="string"?x.slice(0,n||4000):"";
const TRACK_NAME={}; TRACKS.forEach(t=>{TRACK_NAME[t[0]]=t[1];});
const isOpt=note=>/^(optional|alternative|opcional|alternativa)/i.test(note||"");
const IN_WEEKS={},CORE={};
[WEEK0].concat(WEEKS).forEach(w=>w.learn.forEach(l=>{(IN_WEEKS[l[0]]=IN_WEEKS[l[0]]||[]).push(w.n);if(!isOpt(l[1]))CORE[l[0]]=1;}));
/* three parts: global week n is 1-12 (Part 1), 13-24 (Part 2), 25-36 (Part 3); Week 0 is n=0 */
/* v39: 37 is Part 2 week 0, 38 is Part 3 week 0, 39 is the closing week after Part 3 */
const partOf=n=>n===37?2:(n>=38?3:(n<=12?1:(n<=24?2:3))),partFirst=p=>(p-1)*12+1,localOf=n=>(n<1||n===37||n===38)?0:(n===39?13:n-partFirst(partOf(n))+1),isExtra=n=>n===0||n>=37;
function wkName(n){return n===0?$t("Week 0"):(n===39?$t("Closing week"):((n===37||n===38)?$t("Part ")+partOf(n)+$t(" week 0"):(n<=12?$t("Week ")+n:$t("Part ")+partOf(n)+$t(" week ")+localOf(n))));}
function wkShort(n){return n===39?"END":(n<=12?"W"+n:"P"+partOf(n)+"W"+localOf(n));}
function weekOf(n){return n===0?WEEK0:(n===37?PREP_WEEKS[2]:(n===38?PREP_WEEKS[3]:(n===39?CLOSE_WEEK:WEEKS[n-1])));}
const RES_MIN={};RESOURCES.forEach(r=>{RES_MIN[r.id]=+r.m||0;});
RESOURCES.forEach(r=>{r.track=r.id.split("-")[0];r.k=CORE[r.id]?1:(r.k||2);});
const CK_ON={};Object.keys(CHECKED_ON).forEach(d=>CHECKED_ON[d].forEach(id=>{CK_ON[id]=d;}));
RESOURCES.forEach(r=>{r.ck=CK_ON[r.id]||CHECKED_BASE;});

function bytes(s){try{return new TextEncoder().encode(s).length;}catch(e){return s.length*2;}}
/* v110: a list of functions to run at a fixed moment (before a redraw, after a recompute...). A file that needs to act
   at that moment adds to the list, instead of replacing the function it wants to follow. */
function hooks(){const l=[];const run=(...a)=>{l.forEach(h=>h(...a));};run.add=h=>{l.push(h);};return run;}
function isTyping(){const a=document.activeElement;return!!a&&(a.tagName==="TEXTAREA"||a.tagName==="SELECT"||(a.tagName==="INPUT"&&!/checkbox|radio|button|submit/.test(a.type)));}
/* v111: when the page reloads itself (switching reinvention), a live subscription can fail once with
   "Invalid subscription id"; trying again works. listen() retries a failed subscription a few times. */
window.__listen=(...a)=>listen(...a); /* for the tests */
function listen(ref,onData,onFail,tries){tries=tries||0;ref.onSnapshot(onData,err=>{if(tries<5)setTimeout(()=>listen(ref,onData,onFail,tries+1),800*(tries+1));else if(onFail)onFail(err);});}
