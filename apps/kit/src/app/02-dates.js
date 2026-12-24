/* ================= dates ================= */
const KIT_LOCALE="en-US",MF=new Intl.DateTimeFormat(KIT_LOCALE,{month:"short",day:"numeric"});
function longD(s){return new Intl.DateTimeFormat(KIT_LOCALE,{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(parseD(s));}
function parseD(s){const p=String(s).split("-").map(Number);return new Date(p[0],p[1]-1,p[2]);}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function isoToday(){return iso(new Date());}
function partStart(p){return p===1?M().startDate:(po(M().starts)[p]||"");}
function pausesOf(p){return pa(po(M().pauses)[p]).slice();}
/* a part's calendar: plan weeks 1-12 with any pause weeks (0) slotted in before the week they delay */
function slotsFor(p){const P=pausesOf(p).sort((a,b)=>a-b),s=[];for(let i=1;i<=12;i++){P.forEach(x=>{if(x===i)s.push(0);});s.push(i);}return s;}
function startOrGuess(p){const s=partStart(p);if(s)return parseD(s);if(p<=1)return parseD(M().startDate);return addDays(startOrGuess(p-1),slotsFor(p-1).length*7+7);}
function partEnd(p){return addDays(startOrGuess(p),slotsFor(p).length*7-1);}
function weekRange(n){if(n===0){const s0=addDays(parseD(M().startDate),-7);return[s0,addDays(s0,6)];}if(n===37||n===38){const s0=addDays(startOrGuess(partOf(n)),-7);return[s0,addDays(s0,6)];}if(n===39){const s0=addDays(partEnd(3),1);return[s0,addDays(s0,6)];}const p=partOf(n),k=slotsFor(p).indexOf(localOf(n)),s=addDays(startOrGuess(p),k*7);return[s,addDays(s,6)];}
/* v30: the plan runs Monday to Friday, so a week reads as its working days (Oct 5 – 9) */
function fmtRange(a,b){if(Math.round((b-a)/864e5)===6)b=addDays(a,4);if(!KIT_LOCALE.startsWith("en"))return(a.getMonth()===b.getMonth()?a.getDate():MF.format(a))+" – "+MF.format(b);/* day before month, for the portfolio's Spanish page */return MF.format(a)+" – "+(a.getMonth()===b.getMonth()?b.getDate():MF.format(b));}
function onWeekday(d){const x=new Date(d),g=x.getDay();return g===6?addDays(x,2):(g===0?addDays(x,1):x);}
function fEnd(ri){return MF.format(addDays(new Date(ri.end),-3));}
/* placement (v21): a part marked placed is skipped; the coach showed its end evidence instead */
function placedPart(q){return q<3&&!!po(M().placed)[q];}
function firstOpenPart(){for(const q of [1,2,3])if(!placedPart(q))return q;return 3;}
/* n: global plan week (0 before Part 1 starts). part: the latest part whose start date has passed.
   after: that part's twelve weeks are over. paused: this calendar week is a pause week. */
function curWeek(){
  const t=new Date();t.setHours(0,0,0,0);let p=0;
  for(const q of [3,2,1]){if(placedPart(q))continue;const s=partStart(q);if(s&&parseD(s)<=t){p=q;break;}}
  if(!p){const up=firstOpenPart(),s=partStart(up);return{n:0,until:s?Math.round((parseD(s)-t)/864e5):null,part:up,local:0,paused:false,after:false};}
  const sl=slotsFor(p),k=Math.floor(Math.round((t-parseD(partStart(p)))/864e5)/7);
  if(k>=sl.length)return{n:partFirst(p)+11,until:0,part:p,local:13,paused:false,after:true};
  if(sl[k]===0){let j=k;while(j<sl.length&&sl[j]===0)j++;return{n:partFirst(p)+sl[j]-1,until:0,part:p,local:sl[j],paused:true,after:false,resume:iso(addDays(parseD(partStart(p)),j*7))};}
  return{n:partFirst(p)+sl[k]-1,until:0,part:p,local:sl[k],paused:false,after:false};
}
function focusWeek(){const cw=curWeek();return cw.n<1?partFirst(cw.part):cw.n;}
function curPart(){return curWeek().part||1;}
function viewPart(){if(partView)return partView;const x=nowExtra(curWeek());return(x!=null&&x!==39)?partOf(x):curPart();}
function fmtMin(m){if(!m)return $t("Ongoing");if(m<60)return m+" min";const h=Math.round(m/30)/2;return"~"+h+" h";}
function fmtH(h){const m=Math.round(h*60);if(m<60)return m+" min";return(Math.round(h*100)/100)+" h";}

/* v41: which extra week the calendar is in right now: a part's week 0 (0, 37, 38) or the closing week (39) */
const prepOf=p=>p===1?0:35+p;
function nowExtra(cw){const t=isoToday(),inR=n=>{const r=weekRange(n);return iso(r[0])<=t&&t<=iso(r[1]);};
  if(cw.n===0){const n=prepOf(cw.part);return partStart(cw.part)&&inR(n)?n:null;}
  if(cw.after){if(cw.part<3){const q=cw.part+1,n=prepOf(q);return partStart(q)&&inR(n)?n:null;}return inR(39)?39:null;}
  return null;}
/* a day with its year, when that is not this year */
function dayY(d){return d.getFullYear()===new Date().getFullYear()?MF.format(d):new Intl.DateTimeFormat(KIT_LOCALE,{month:"short",day:"numeric",year:"numeric"}).format(d);}
function nextMonday(){const d=new Date();d.setHours(0,0,0,0);return addDays(d,(8-d.getDay())%7);}
function mondayOnOrAfter(x){const d=new Date(x);d.setHours(0,0,0,0);return addDays(d,(8-d.getDay())%7);}
function daysSince(s){if(!/^\d{4}-\d\d-\d\d$/.test(s||""))return 999;
  const d=Math.floor((Date.now()-parseD(s).getTime())/864e5);return d<0?0:d;}
function fDay(s){return/^\d{4}-\d\d-\d\d$/.test(s||"")?MF.format(parseD(s)):String(s||"");}
