
{
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark=()=>matchMedia('(prefers-color-scheme: dark)').matches;
const st=window.prepStore;
const IC={
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 cloud:'<path d="M7 16h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 16z"/><path d="M12 13l-2 4h3l-2 4"/>',
 box:'<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
 book:'<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>',
 pulse:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
 heart:'<path d="M12 20s-7-4.4-9-9a4.6 4.6 0 0 1 9-2.6A4.6 4.6 0 0 1 21 11c-2 4.6-9 9-9 9z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
 sprout:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 8-6 0 4-3 6-8 6zM12 14c0-3-2.5-5-7-5 0 3 2.5 5 7 5z"/>'};
const N={empezar:'Tu primer paso',colapso:'Miradas',calendario:'Calendario',semanas:'Plan 12 meses',calculadora:'Cuánto y qué guardar',escenarios:'Escenarios',saber:'Lo básico',noticias:'Buenas noticias',biblioteca:'Biblioteca',especiales:'Cuidados especiales',plan:'Plan familiar',plata:'Nuevas economías',semaforo:'Entramado',conversar:'Conversar y decidir'};
const G=[
 {t:'Orientarnos',s:'Miradas de fondo, tu primer paso y los riesgos del año',ic:'sun',secs:['colapso','empezar','calendario'],x:13,y:30,h:0},
 {t:'Organizarnos',s:'Conversar y decidir, nuevas economías y entramado de la vecindad',ic:'heart',secs:['conversar','plata','semaforo'],x:31,y:62,h:1},
 {t:'Prepararnos',s:'Plan familiar, cuidados, qué guardar, un paso por mes y qué hacer si pasa algo',ic:'box',secs:['plan','especiales','calculadora','semanas','escenarios'],x:50,y:22,h:2},
 {t:'Saberes',s:'La biblioteca de 600 fichas, lo básico y buenas noticias',ic:'book',secs:['biblioteca','saber','noticias'],x:69,y:58,h:3,big:1,aux:1}];
const GV=G.filter(g=>!g.aux);
const ORD=G.flatMap(g=>g.secs);
const grpOf=id=>G.find(g=>g.secs.includes(id));
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';
document.body.classList.add('app');const sos=$('#sos');

/* mover contenido de la portada vieja dentro de La mirada (no se pierde nada) */
const col=$('#colapso .wrap'),h2=col&&col.querySelector('h2'),oldP=$('header.top .wrap p'),nums=$('header.top .nums');
if(h2){if(nums)h2.after(nums);if(oldP){oldP.classList.add('callout');h2.after(oldP)}}
if(h2){const rs=col.querySelector('.resumen'),ip=[...col.querySelectorAll(':scope>p')].find(x=>x.textContent.startsWith('Esta guía se apoya'));
 if(rs){h2.after(rs);const d=document.createElement('details');d.className='soft fold';d.innerHTML='<summary>Introducción completa: las doce voces y esta guía</summary>';
  if(oldP){oldP.classList.remove('callout');d.appendChild(oldP)}if(ip)d.appendChild(ip);(nums||rs).after(d)}}

/* semillas y menú */
let vis=st.get('vis',[]);st.on('vis',()=>{vis=st.get('vis',vis);paintSeen()});
$('#seeds').innerHTML=GV.map((g,i)=>'<li><a class="seed" href="#'+g.secs[0]+'" data-g="'+i+'"><span class="n">'+String(i+1).padStart(2,'0')+'</span><b>'+g.t+'</b><small>'+g.s+'</small></a></li>').join('');
$('#menuL').innerHTML='<a href="#inicio">Inicio</a>'+G.map(g=>'<h3>'+g.t+'</h3>'+g.secs.map(s=>'<a href="#'+s+'">'+N[s]+'</a>').join('')).join('')+'<h3>Sobre</h3><a href="#calma" data-calma>¿Necesitás una pausa?</a><a href="#atajos" data-atajos>Atajos de teclado</a><a href="#sobre" data-about>Sobre esta guía y contacto</a>';
function paintSeen(){document.querySelectorAll('.seed').forEach(a=>{const g=GV[a.dataset.g];a.classList.toggle('seen',g.secs.some(s=>vis.includes(s)))});
 const n=ORD.filter(s=>vis.includes(s)).length;const pc=Object.keys(st.get('prac',{})).length;$('#progI').hidden=!n;if(!n)progClose();$('#prog').textContent=n?('Descubriste '+n+' de '+ORD.length+' rincones'+(pc?' · practicaste '+pc+(pc===1?' ficha':' fichas'):'')+''):'Mové el mouse o el dedo: la luz te sigue'}
paintSeen();
const SH=['Orientarnos','Organizarnos','Prepararnos'],SW=['Orientar','Organizar','Preparar'];   /* SW: la palabra debajo del dibujo, en un teléfono */
const sv=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';
$('#gnav').innerHTML=GV.map((g,i)=>'<a href="#'+g.secs[0]+'" data-g="'+i+'" title="'+g.t+'">'+sv(g.ic)+'<span>'+SH[i]+'</span><small>'+SW[i]+'</small></a>').join('');
const snav=$('#snav');
const NS={calculadora:'Guardar',conversar:'Conversar',plata:'Economías',semaforo:'Entramado',semanas:'En 12 meses',especiales:'Cuidados',plan:'Plan familiar',escenarios:'Escenarios',empezar:'Primer paso'};
const ARW={l:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',r:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',u:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>'};
function paintNav(id){
 {const lb=$('#libB');if(lb){if(id&&grpOf(id)&&grpOf(id).aux)lb.setAttribute('aria-current','true');else lb.removeAttribute('aria-current')}}$('#gnav').innerHTML=GV.map((g,i)=>{const on=!!(id&&g.secs.includes(id));return '<a href="#'+g.secs[0]+'" data-g="'+i+'"'+(on?' aria-current="true"':'')+' title="'+g.t+'">'+sv(g.ic)+'<span>'+SH[i]+'</span><small>'+SW[i]+'</small></a>'}).join('');
 $('#gnav').classList.toggle('open',!!id);
 if(!id){snav.hidden=true;snavAlign();return}
 const g=grpOf(id);
 const i=ORD.indexOf(id),pv=ORD[i-1],nx=ORD[i+1];
 snav.innerHTML=(pv?'<a class="sb" href="#'+pv+'" aria-label="Anterior: '+N[pv]+'" title="Anterior: '+N[pv]+'">'+ARW.l+'</a>':'<a class="sb" href="#inicio" aria-label="Volver al inicio" title="Volver al inicio">'+ARW.l+'</a>')
  +'<div class="sch">'+g.secs.map(s=>'<a href="#'+s+'"'+(s===id?' aria-current="page"':'')+' title="'+N[s]+'">'+(NS[s]||N[s])+'</a>').join('')+'</div>'
  +(nx?'<a class="sb" href="#'+nx+'" aria-label="Siguiente: '+N[nx]+'" title="Siguiente: '+N[nx]+'">'+ARW.r+'</a>':'<a class="sb" href="#inicio" aria-label="Volver al inicio" title="Volver al inicio">'+ARW.r+'</a>');
 snav.hidden=false;snavAlign();const sc=snav.querySelector('.sch'),ca=sc.querySelector('[aria-current]');if(ca)sc.scrollLeft=Math.max(0,ca.offsetLeft-sc.clientWidth/2+ca.offsetWidth/2);
 navScroll()}
function snavAlign(){const gn=document.getElementById('gnav'),hbE=document.getElementById('homeG'),lbE=document.getElementById('libB');snav.style.left='';snav.style.transform='';snav.style.minWidth='';if(gn)gn.style.minWidth='';hbE.style.marginLeft='';lbE.style.marginRight='';
 if(gn&&innerWidth>=760&&gn.offsetWidth){const cs=getComputedStyle(document.getElementById('abar')),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight),GAP=14;
  const hw=hbE.getBoundingClientRect().width,lw=lbE.getBoundingClientRect().width;const room=innerWidth-2*(Math.max(pl+hw,pr+lw)+GAP);
  const w=Math.max(gn.getBoundingClientRect().width,Math.min(720,room));snav.style.width=w+'px';gn.style.minWidth=w+'px';
  const gw=gn.getBoundingClientRect().width,gl=innerWidth/2-gw/2,gr=innerWidth/2+gw/2;
  hbE.style.marginLeft=Math.max(0,gl-GAP-hw-pl)+'px';lbE.style.marginRight=Math.max(0,innerWidth-pr-(gr+GAP+lw))+'px'}else snav.style.width=''}
addEventListener('resize',()=>snavAlign());
let nsr=0;function navScroll(){if(nsr)return;nsr=requestAnimationFrame(()=>{nsr=0;document.body.classList.toggle('hdr',scrollY>12);const m=document.documentElement.scrollHeight-innerHeight;snav.style.setProperty('--p',m>0?Math.min(1,scrollY/m):0);snav.classList.toggle('scrolled',scrollY>400)})}
addEventListener('scroll',navScroll,{passive:true});

/* footer de navegación */
const vfoot=document.createElement('nav');vfoot.className='vfoot';vfoot.setAttribute('aria-label','Seguir');
const main=document.createElement('main');main.id='main';
const secs=ORD.map(id=>document.getElementById(id)).filter(Boolean);
secs[0].before(main);secs.forEach(s=>main.appendChild(s));main.before($('#vhead'));main.appendChild(vfoot);
const foot=document.querySelector('footer');
const SRC={};const srcRe=/^(Fuentes?\b|Fuente:|Basado en|Base:|Las estructuras de Liberating|911, 107)/;
secs.forEach(sc=>{sc.querySelectorAll('p.note').forEach(p=>{if(p.closest('details,dialog,.panel,table'))return;if(srcRe.test(p.textContent.trim())){(SRC[sc.id]=SRC[sc.id]||[]).push(p.innerHTML);p.remove()}})});
function paintSrc(id){const w=$('#sfsec'),b=$('#sfsecB');if(!w)return;const L=SRC[id]||[];w.hidden=!L.length;b.innerHTML=L.map(x=>'<p>'+x+'</p>').join('')}

/* escena animada */
function Scene(cv,full){
 const c=cv.getContext('2d');let W=0,H=0,D=1,raf=0,on=false,lx=null,ly=0,pvx=0,pvy=0,px=.5,last=0;
 const bg=document.createElement('canvas'),tr=document.createElement('canvas'),bc=bg.getContext('2d'),tc=tr.getContext('2d');
 let P=[],pet=[];
 const pal=d=>d?{s:['#06120d','#0a2219','#123326'],h:['rgba(18,58,42,.9)','rgba(14,46,34,.92)','rgba(9,30,22,.95)'],glow:'rgba(150,230,190,.16)',ray:'rgba(170,240,205,',p1:'rgba(190,255,220,',p2:'rgba(255,232,170,',fade:.045}
  :{s:['#eef4f0','#dfece4','#c8ddd0'],h:['rgba(190,216,200,.6)','rgba(164,198,178,.6)','rgba(136,178,152,.65)'],glow:'rgba(255,244,214,.75)',ray:'rgba(255,251,236,',p1:'rgba(255,255,252,',p2:'rgba(46,110,80,',fade:.028};
 function field(x,y,t){return Math.sin(x*.0012+t*.00004)*.55+Math.cos(y*.0018-t*.00003)*.45+Math.sin((x-y)*.0007+t*.00002)*.4}
 function paintBg(){const d=isDark(),p=pal(d);bg.width=Math.round(W*D);bg.height=Math.round(H*D);bc.setTransform(D,0,0,D,0,0);
  const g=bc.createLinearGradient(0,0,0,H);g.addColorStop(0,p.s[0]);g.addColorStop(.55,p.s[1]);g.addColorStop(1,p.s[2]);bc.fillStyle=g;bc.fillRect(0,0,W,H);
  const sx=W*.72,sy=H*(full?.26:.3),r=bc.createRadialGradient(sx,sy,0,sx,sy,Math.max(W,H)*.6);r.addColorStop(0,p.glow);r.addColorStop(1,'rgba(255,255,255,0)');bc.fillStyle=r;bc.fillRect(0,0,W,H);
  bc.filter='blur('+(full?22:26)+'px)';
  for(let i=0;i<3;i++){const y0=H*(full?[.7,.8,.9][i]:[.6,.74,.88][i]),A=H*[.06,.05,.035][i],f=[.0016,.0023,.0031][i];bc.beginPath();bc.moveTo(-40,H+40);
   for(let x=-40;x<=W+40;x+=16){bc.lineTo(x,y0+Math.sin(x*f+i*2.1)*A+Math.sin(x*f*2.3+i)*A*.35)}bc.lineTo(W+40,H+40);bc.closePath();bc.fillStyle=p.h[i];bc.fill()}
  bc.filter='none'}
 function seed(){const n=full?Math.round(Math.min(520,W*H/2400)):Math.round(Math.min(180,W*H/2600));P=[];for(let i=0;i<n;i++)P.push(spawn({}));
  pet=[];if(full)for(let i=0;i<9;i++)pet.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*6.28,s:.7+Math.random()*.6,ph:Math.random()*6.28})}
 function spawn(o){o.x=Math.random()*W;o.y=Math.random()*H;o.l=200+Math.random()*400;o.k=Math.random();o.v=.7+Math.random()*.5;return o}
 function size(){const r=cv.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;D=Math.min(1.5,devicePixelRatio||1);
  cv.width=tr.width=Math.round(W*D);cv.height=tr.height=Math.round(H*D);c.setTransform(D,0,0,D,0,0);tc.setTransform(D,0,0,D,0,0);paintBg();seed();
  if(RM){for(let s=0;s<140;s++)step(s*16,true);}draw(performance.now())}
 function step(t,quiet){const d=isDark(),p=pal(d);
  tc.globalCompositeOperation='destination-out';tc.fillStyle='rgba(0,0,0,'+(quiet?.012:p.fade)+')';tc.fillRect(0,0,W,H);
  tc.globalCompositeOperation=d?'lighter':'source-over';tc.lineCap='round';
  for(const pass of [0,1]){tc.beginPath();tc.strokeStyle=(pass?p.p2:p.p1)+(d?(pass?.12:.15):(pass?.12:.42))+')';tc.lineWidth=pass?.7:.9;
   for(const q of P){if((q.k<.18)!==!!pass)continue;if(d&&q.k>.62)continue;let a=field(q.x,q.y,t);let vx=Math.cos(a)*q.v+.35,vy=Math.sin(a)*q.v*.6;
    if(lx!==null){const dx=q.x-lx,dy=q.y-ly,dd=dx*dx+dy*dy;if(dd<26000){const f=1-dd/26000;vx+=pvx*f*.9;vy+=pvy*f*.9}}
    const nx=q.x+vx,ny=q.y+vy;tc.moveTo(q.x,q.y);tc.lineTo(nx,ny);q.x=nx;q.y=ny;q.l--;
    if(q.l<0||q.x>W+10||q.x<-10||q.y<-10||q.y>H+10)spawn(q)}
   tc.stroke()}
  pvx*=.92;pvy*=.92}
 function draw(t){if(!W)return;const d=isDark(),p=pal(d);c.clearRect(0,0,W,H);
  const ox=(px-.5)*-10;c.drawImage(bg,ox-6,0,W+12,H);
  /* rayos de luz */
  c.save();c.globalCompositeOperation=d?'lighter':'screen';const sx=W*.72,sy=-H*.1;
  for(let i=0;i<5;i++){const a=1.75+i*.13+Math.sin(t*.00011+i*1.7)*.035,w=.025+.012*Math.sin(t*.00017+i),al=(d?.05:.13)*(.6+.4*Math.sin(t*.00023+i*2.3));
   const L=H*1.5,gx=c.createLinearGradient(sx,sy,sx+Math.cos(a)*L,sy+Math.sin(a)*L);gx.addColorStop(0,p.ray+al+')');gx.addColorStop(1,p.ray+'0)');c.fillStyle=gx;
   c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(a-w)*L,sy+Math.sin(a-w)*L);c.lineTo(sx+Math.cos(a+w)*L,sy+Math.sin(a+w)*L);c.closePath();c.fill()}
  c.restore();
  c.drawImage(tr,0,0,W,H);
  /* pétalos */
  for(const q of pet){if(!RM){const a=field(q.x,q.y,t);q.x+=Math.cos(a)*.6+.45;q.y+=Math.sin(a)*.35+Math.sin(t*.0008+q.ph)*.2;q.a+=.006;if(q.x>W+30){q.x=-30;q.y=Math.random()*H}}
   c.save();c.translate(q.x,q.y);c.rotate(q.a);c.scale(1,.45+.25*Math.sin(t*.0012+q.ph));c.fillStyle=d?'rgba(210,255,230,.22)':'rgba(255,255,255,.75)';c.beginPath();c.ellipse(0,0,7*q.s,3.2*q.s,0,0,6.283);c.fill();c.restore()}}
 function loop(t){if(!on)return;step(t);draw(t);raf=requestAnimationFrame(loop)}
 return{size,start(){if(on)return;size();if(RM)return;on=true;raf=requestAnimationFrame(loop)},stop(){on=false;cancelAnimationFrame(raf)},
  move(x,y){const r=cv.getBoundingClientRect(),nx=x-r.left,ny=y-r.top;if(lx!==null){pvx=Math.max(-6,Math.min(6,pvx*.6+(nx-lx)*.5));pvy=Math.max(-6,Math.min(6,pvy*.6+(ny-ly)*.5))}lx=nx;ly=ny;px=nx/(W||1)},leave(){lx=null}}}
const S1=Scene($('#sky'),true),S2=Scene($('#skyS'),false);let cur=null;
addEventListener('pointermove',e=>{(cur===S1?S1:S2).move(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerleave',()=>{S1.leave();S2.leave()});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{cur&&cur.size()},150)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){S1.stop();S2.stop()}else cur&&cur.start()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>cur&&cur.size());
function run(s){if(cur&&cur!==s)cur.stop();cur=s;s.start()}

/* router */
let shown=null;
function reveal(sec){if(RM||!('IntersectionObserver' in window))return;const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 sec.querySelectorAll(':scope>.wrap>*').forEach((el,i)=>{if(i<2)return;el.classList.add('rv');el.classList.remove('in');io.observe(el)})}
function route(){const h=decodeURIComponent(location.hash.slice(1));let id=null,target=null,cap=null;
 const cm=/^cap-(\d\d)$/.exec(h);if(cm){cap=cm[1]}
 if(cap)id='biblioteca';else if(h&&h!=='inicio'){if(N[h])id=h;else{const el=document.getElementById(h);const s=el&&el.closest('main>section');if(s){id=s.id;target=el}}}
 if(h&&h!=='inicio'&&!id&&shown)return; /* ancla interna desconocida: no mover */
 closeMenu();
 $('#skipL').href=id?'#main':'#home';
 if(!id){paintNav(null);$('#home').hidden=false;$('#vhead').hidden=true;main.hidden=true;if(foot)foot.hidden=true;document.body.classList.add('onhome');shown=null;paintSeen();run(S1);if(h!=='inicio'||!target)scrollTo(0,0);return}
 const g=grpOf(id);$('#home').hidden=true;$('#vhead').hidden=false;main.hidden=false;if(foot)foot.hidden=false;document.body.classList.remove('onhome');
 secs.forEach(s=>s.hidden=s.id!==id);const sec=document.getElementById(id);paintSrc(id);
 $('#vgrp').innerHTML=(g.aux?'':'<span class="pn">'+String(GV.indexOf(g)+1).padStart(2,'0')+'</span> ')+g.t;$('#vtitle').textContent=g.t;{const h2=sec.querySelector(':scope>.wrap>h2');if(h2)h2.dataset.k=g.secs.length>1?g.t+' · '+(g.secs.indexOf(id)+1)+' de '+g.secs.length:g.t}$('#vsub').textContent=g.s;
 $('#chips').innerHTML=g.secs.length>1?g.secs.map(s=>'<a class="glass" href="#'+s+'"'+(s===id?' aria-current="page"':'')+'>'+N[s]+'</a>').join(''):'';
 document.querySelectorAll('#menuL a').forEach(a=>a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const i=ORD.indexOf(id),pv=ORD[i-1],nx=ORD[i+1];
 $('#shareSlot').innerHTML=vShare(id);const vl=k=>'<b class="lf">'+N[k]+'</b><b class="ls">'+(NS[k]||N[k])+'</b>';vfoot.innerHTML=(pv?'<a href="#'+pv+'"><span aria-hidden="true">←</span><span><small>Anterior</small>'+vl(pv)+'</span></a>':'<a href="#inicio"><span aria-hidden="true">←</span><span><small>Volver</small>Inicio</span></a>')+(pv?'<a href="#inicio">Volver al inicio</a>':'')+(nx?'<a class="nx" href="#'+nx+'"><span><small>Siguiente</small>'+vl(nx)+'</span><span aria-hidden="true">→</span></a>':'');
 if(!vis.includes(id)){vis.push(id);st.set('vis',vis)}
 if(shown!==id){run(S2);sec.classList.remove('enter');void sec.offsetWidth;if(!RM)sec.classList.add('enter');reveal(sec)}
 if(target&&target!==sec){target.hidden=false;if(target.tagName==='DETAILS')target.open=true;target.scrollIntoView()}else if(shown!==id)scrollTo(0,0);
 paintNav(id);shown=id;document.title=N[id]+' · Guía Comunitaria de Preparación';if(cap&&window.prepLibOpen){window.prepLibOpen(cap,null,true)}}
addEventListener('hashchange',route);
/* v97: búsqueda en toda la guía */
let srchIdx=null,srchY=0,srchRet=null,srchHits=[];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const libIdx=window.prepLibIdx||[];const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const srchSum=sm=>{const c=sm.firstElementChild;let t=(c&&c.textContent.trim().length>3?c:sm).textContent.replace(/\s+/g,' ').trim();return t.replace(/\s*Leer m[aá]s\s*[+–-]?\s*$/i,'')};
function srchBuild(){srchIdx=[];const seen=new Set();
 document.querySelectorAll('main>section[id]').forEach(sec=>{const id=sec.id;if(!N[id]||id==='biblioteca')return;
  sec.querySelectorAll('h2,h3,h4,summary,p,li,td,dt,dd,blockquote,label,figcaption').forEach(el=>{if(el.closest('.vfoot,#shareSlot,script,style'))return;if(el.matches('li,td,dd,blockquote')&&el.querySelector('p,li'))return;
   const x=el.textContent.replace(/\s+/g,' ').trim();if(x.length<4)return;const key=id+'|'+x;if(seen.has(key))return;seen.add(key);
   const isH=/^(H[234]|SUMMARY)$/.test(el.tagName);let ctx='';
   if(isH)ctx=el.tagName==='SUMMARY'?srchSum(el):x;else{const d=el.closest('details');const sm=d&&d.querySelector('summary');if(sm&&!sm.contains(el))ctx=srchSum(sm);else if(sm)ctx=srchSum(sm);else{let p=el,h=null;while(p&&p!==sec&&!h){let q=p.previousElementSibling;while(q&&!h){if(/^H[234]$/.test(q.tagName))h=q;else if(q.querySelectorAll){const hh=q.querySelectorAll('h3,h4');if(hh.length)h=hh[hh.length-1]}q=q.previousElementSibling}p=p.parentElement}ctx=h?h.textContent.replace(/\s+/g,' ').trim():''}}
   if(el.tagName==='SUMMARY'){const t=srchSum(el);srchIdx.push({s:id,el,x:t,k:norm(t),t,h:1});return}srchIdx.push({s:id,el,x,k:norm(x),t:ctx||N[id],h:isH?1:0})})})}
/* q es la frase entera. Si no está tal cual, se marca la primera de sus palabras que aparece */
const srchWords=q=>q.split(/[^\p{L}\d]+/u).filter(w=>w.length>2&&!/^(los|las|una|uno|unos|del|con|por|para|que|the|and|for|with|from)$/.test(w));
const srchPut=(n,q)=>{const i=n.indexOf(q);if(i>=0)return[i,q.length];for(const w of srchWords(q)){const k=n.indexOf(w);if(k>=0)return[k,w.length]}return null};
function srchHas(k,q){if(k.includes(q))return 2;const w=srchWords(q);return w.length>1&&w.every(x=>k.includes(x))?1:0}
function srchHi(t,q){const p=srchPut(norm(t),q);if(!p)return esc(t);const [i,l]=p;return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+l))+'</mark>'+esc(t.slice(i+l))}
function srchSnip(x,q){const p=srchPut(norm(x),q);if(!p)return x.slice(0,160);const a=Math.max(0,p[0]-50),b=p[0]+p[1]+110;return(a?'…':'')+x.slice(a,b)+(b<x.length?'…':'')}
/* palabras de peligro (emergency.js): primero los teléfonos y el botón que abre el panel en ese caso, o la ficha que ya lo explica */
const SOS_IC=$('#sosBtn svg').outerHTML;
const srchTel=()=>'<ul class="sosT">'+$('.sosTop .sosT').innerHTML+'</ul>';
function srchSos(q){let h='';const all=window.prepSays(q).map(d=>{if(!d.n)return{kind:'sos',d};const r=libIdx.find(r=>r.n===d.n&&r.id===d.id);return r&&{kind:'lib',r,at:d.at}}).filter(Boolean);if(!all.length)return h;
 const top={kind:'sos',d:{i:0,t:''}},card=all[0].kind==='lib';if(card){if(all[0].r.l)all.unshift(top);else all.push(top)}
 for(const it of all){srchHits.push(it);const i=srchHits.length-1;
  if(it.kind==='sos')h+='<button type="button" class="srchSos" data-i="'+i+'">'+SOS_IC+'<b>Estoy en una emergencia ahora</b>'+(it.d.t?'<span>'+it.d.t+'</span>':'')+'</button>';
  else{const x=it.r.x.replace(/\s+/g,' '),m=it.at.exec(x),a=m?x.lastIndexOf('. ',m.index)+1:0,z=x.indexOf('. ',a+150);h+='<button type="button" class="srchCard" data-i="'+i+'"'+(it.r.l?' lang="'+it.r.l+'"':'')+'><small>'+(it.r.l?'<span class="srchLg">solo en castellano</span> · ':'')+esc(it.r.h)+'</small><span>'+esc(x.slice(a,z<0?a+320:z+1).trim())+'</span></button>'}}
 return srchTel()+h}
const SRCH_HINT='<p class="srchHint">Escribí al menos 3 letras. Busca en todas las secciones y en las 600 fichas de la biblioteca.</p>';
function srchRun(){const raw=$('#srchQ').value.trim(),q=norm(raw),box=$('#srchR');
 if(q.length<3){box.innerHTML=SRCH_HINT;srchHits=[];return}
 if(!srchIdx)srchBuild();
 const secHits=Object.keys(N).filter(k=>srchHas(norm(N[k]),q));
 const g=srchIdx.map(r=>[srchHas(r.k,q),r]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||b[1].h-a[1].h).map(x=>x[1]);const gd=[],used=new Set();g.forEach(r=>{const u=r.s+'|'+norm(r.t);if(used.has(u))return;used.add(u);gd.push(r)});
 const lb=libIdx.map(r=>[3*srchHas(norm(r.h),q)+srchHas(r.k||norm(r.x),q),r]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 srchHits=[];let h=srchSos(q);const btn=(sm,b,sp,l)=>{const lg=l?' lang="'+l+'"':'';return '<button type="button" data-k="'+srchHits[srchHits.length-1].kind+'" data-i="'+(srchHits.length-1)+'"><small>'+sm+'</small><b'+lg+'>'+b+'</b>'+(sp?'<span'+lg+'>'+sp+'</span>':'')+'</button>'};
 if(secHits.length){h+='<h3>Secciones</h3>';secHits.forEach(k=>{srchHits.push({kind:'sec',s:k});const gg=grpOf(k);h+=btn(esc(gg?gg.t:''),srchHi(N[k],q),'')})}
 const GL=14,LL=16;
 if(gd.length){h+='<h3>En la guía</h3>';gd.slice(0,GL).forEach(r=>{srchHits.push({kind:'el',r});h+=btn(esc(N[r.s]),srchHi(r.t,q),r.h?'':srchHi(srchSnip(r.x,q),q))});if(gd.length>GL)h+='<p class="srchMore">Y '+(gd.length-GL)+' coincidencias más: probá con una palabra más precisa.</p>'}
 if(lb.length){h+='<h3>En la biblioteca</h3>';lb.slice(0,LL).forEach(r=>{srchHits.push({kind:'lib',r});h+=btn((r.n==='00'?'Capítulo inicial':'Capítulo '+r.n)+' · '+esc(r.t)+(r.l?' · <span class="srchLg">solo en castellano</span>':''),srchHi(r.h,q),srchHi(srchSnip(r.x,q),q),r.l)});if(lb.length>LL)h+='<p class="srchMore">Y '+(lb.length-LL)+' fichas más.</p>'}
 if(!h)h='<p class="srchHint">No encontramos nada con «'+esc(raw)+'». Probá con otra palabra o una más corta.</p>'+srchTel();
 box.innerHTML=h;box.scrollTop=0}
function srchOpen(){const m=$('#srch');if(!m.hidden)return;closeMenu();srchRet=document.activeElement;srchY=scrollY;m.hidden=false;document.documentElement.classList.add('srchOn');$('#srchB').setAttribute('aria-expanded','true');try{history.pushState({srch:1},'')}catch(e){}const q=$('#srchQ');q.focus({preventScroll:true});q.select();if(q.value.trim().length>=3)srchRun()}
function srchHide(){const m=$('#srch');if(m.hidden)return false;m.hidden=true;document.documentElement.classList.remove('srchOn');$('#srchB').setAttribute('aria-expanded','false');return true}
function srchClose(fromPop){if(!srchHide())return;const y=srchY,rs=()=>scrollTo({top:y,behavior:'instant'});rs();requestAnimationFrame(rs);setTimeout(rs,60);if(!fromPop){try{if(history.state&&history.state.srch)window.prepBack()}catch(e){}}(srchRet&&srchRet.focus?srchRet:$('#srchB')).focus({preventScroll:true})}
function srchFoc(el){if(!el)return;if(el.tagName!=='SUMMARY')el.tabIndex=-1;el.focus({preventScroll:true})}
function srchGo(i){const it=srchHits[i];if(!it)return;srchHide();if(it.kind==='sos'){window.prepSos(srchRet&&srchRet.focus?srchRet:$('#srchB'),it.d.i,it.d.j);return}
 const nav=hash=>{try{history.replaceState(null,'',hash)}catch(e){location.hash=hash;return}route()};
 if(it.kind==='sec'){nav('#'+it.s);scrollTo({top:0,behavior:'instant'});srchFoc($('main>section:not([hidden]) h2'));return}
 if(it.kind==='lib'){nav('#biblioteca');setTimeout(()=>window.prepLibOpen&&window.prepLibOpen(it.r.n,it.r.id),40);return}
 const r=it.r;nav('#'+r.s);
 let p=r.el;while(p&&p.tagName!=='SECTION'){if(p.hidden)p.hidden=false;if(p.tagName==='DETAILS')p.open=true;p=p.parentElement}
 setTimeout(()=>{const t=r.el.tagName==='SUMMARY'?r.el.parentElement:r.el;const y=t.getBoundingClientRect().top+scrollY-(innerWidth<760?150:170);scrollTo({top:Math.max(0,y),behavior:'instant'});srchFoc(r.el);t.classList.remove('srchFlash');void t.offsetWidth;t.classList.add('srchFlash');setTimeout(()=>t.classList.remove('srchFlash'),2600)},60)}
let srchT;$('#srchQ').addEventListener('input',()=>{clearTimeout(srchT);srchT=setTimeout(srchRun,160)});
$('#srchQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(srchHits.length)srchGo(0)}else if(e.key==='ArrowDown'){const b=$('#srchR button');if(b){e.preventDefault();b.focus()}}});
$('#srchR').addEventListener('keydown',e=>{const bs=[...document.querySelectorAll('#srchR button')],i=bs.indexOf(document.activeElement);if(i<0)return;if(e.key==='ArrowDown'&&bs[i+1]){e.preventDefault();bs[i+1].focus()}else if(e.key==='ArrowUp'){e.preventDefault();(bs[i-1]||$('#srchQ')).focus()}});
$('#srchR').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)srchGo(+b.dataset.i)});
$('#srchB').addEventListener('click',srchOpen);$('#srchX').addEventListener('click',()=>srchClose());$('#srchScrim').addEventListener('click',()=>srchClose());
addEventListener('popstate',()=>{if(!$('#srch').hidden)srchClose(true)});
document.addEventListener('keydown',e=>{if(!$('#srch').hidden){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();srchClose()}else if(e.key==='Tab'){const f=[$('#srchQ'),...document.querySelectorAll('#srchR a,#srchR button'),$('#srchX')];const i=f.indexOf(document.activeElement);e.preventDefault();f[e.shiftKey?(i<=0?f.length-1:i-1):(i+1)%f.length].focus()}return}
 if(e.key==='k'&&(e.ctrlKey||e.metaKey)&&sos.hidden){e.preventDefault();srchOpen()}},true);

const CANON='https://claude.ai/artifact/Wsg29ap9hUxxeZZ5XwY5fk';
function vShare(id){const t='Te comparto una Guía Comunitaria de Preparación en Córdoba: aprender a cuidarnos en comunidad, con calma y paso a paso. '+CANON;return '<b>¿Te sirvió?</b> Compartila con tu vecindad <a href="https://wa.me/?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="shCopy" data-t="'+CANON+'">Copiar enlace</button>'}
document.addEventListener('click',e=>{const b=e.target.closest('.shCopy');if(!b)return;const t=b.dataset.t;const ok=()=>{b.textContent='Enlace copiado';setTimeout(()=>b.textContent='Copiar enlace',2200)};
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:'Guía Comunitaria de Preparación · Córdoba',text:t}).catch(()=>{});return}
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(ok).catch(()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');ok()}catch(_){}x.remove()})});

/* v73 teclado: atajos, foco al cambiar de sección, pestañas accesibles */
(function(){
 const dA=document.getElementById('atajos');const openD=d=>{closeMenu();if(d.showModal){if(!d.open)d.showModal()}else d.setAttribute('open','')};const closeD=d=>d.close?d.close():d.removeAttribute('open');
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-atajos]');if(a){e.preventDefault();openD(dA)}});
 document.getElementById('atajosX').addEventListener('click',()=>closeD(dA));dA.addEventListener('click',e=>{if(e.target===dA)closeD(dA)});
 /* saltar al contenido */
 document.getElementById('skipL').addEventListener('click',e=>{e.preventDefault();const onHome=document.body.classList.contains('onhome');if(onHome){const a=document.querySelector('#seeds a');a&&a.focus();return}const h=document.querySelector('main>section:not([hidden]) h2');if(h){h.tabIndex=-1;h.focus()}});
 /* foco en el título al cambiar de sección */
 let kb=false;addEventListener('keydown',()=>{kb=true},true);addEventListener('pointerdown',()=>{kb=false},true);
 addEventListener('hashchange',()=>{const h=decodeURIComponent(location.hash.slice(1));if(!(h in N)&&h!=='inicio'&&!/^cap-/.test(h))return;
  setTimeout(()=>{const t=(h==='inicio'||!h)?document.getElementById('htitle'):document.querySelector('main>section:not([hidden]) h2');if(t){t.tabIndex=-1;t.focus({preventScroll:true})}},30)});
 /* atajos globales */
 const typing=el=>el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||typing(e.target)||!sos.hidden)return;{const lm=document.getElementById('libM');if(lm&&!lm.hidden)return}{const sm=document.getElementById('srch');if(sm&&!sm.hidden)return}
  if(document.querySelector('dialog[open]')&&e.key!=='?')return;
  const k=e.key,cur=decodeURIComponent(location.hash.slice(1));const id=N[cur]?cur:(/^cap-/.test(cur)?'biblioteca':null);
  if((k==='ArrowRight'||k==='ArrowLeft')&&!(e.target.closest&&e.target.closest('[role=tablist],.sch,.scroll,table'))){if(!id){if(k==='ArrowRight'){location.hash='#'+ORD[0];e.preventDefault()}return}const i=ORD.indexOf(id),n=ORD[i+(k==='ArrowRight'?1:-1)];location.hash='#'+(n||'inicio');e.preventDefault();return}
  if(/^[1-3]$/.test(k)&&GV[+k-1]){location.hash='#'+GV[+k-1].secs[0];e.preventDefault();return}
  const l=k.toLowerCase();
  if(l==='i'){location.hash='#inicio';e.preventDefault()}
  else if(k==='/'){e.preventDefault();srchOpen()}
  else if(l==='m'){e.preventDefault();document.getElementById('treeB').click()}
  else if(l==='p'){e.preventDefault();openD(document.getElementById('calma'))}
  else if(k==='?'){e.preventDefault();openD(dA)}});
})();

/* Sobre esta guía */
{const d=$('#sobre');const open=()=>{closeMenu();if(d.showModal){if(!d.open)d.showModal()}else d.setAttribute('open','')};
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-about]');if(a){e.preventDefault();open()}});
 $('#sobreX').addEventListener('click',()=>d.close?d.close():d.removeAttribute('open'));
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 if(location.hash==='#sobre')setTimeout(open,300);}
{const d=$('#calma');const open=()=>{closeMenu();if(d.showModal){if(!d.open)d.showModal()}else d.setAttribute('open','')};const cl=()=>d.close?d.close():d.removeAttribute('open');
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-calma]');if(a){e.preventDefault();open()}const c=e.target.closest('a[data-cclose]');if(c)cl()});
 $('#calmaX').addEventListener('click',cl);d.addEventListener('click',e=>{if(e.target===d)cl()});
 if(location.hash==='#calma')setTimeout(open,300);}


/* transición de florecimiento desde una semilla */
$('#seeds').addEventListener('click',e=>{const a=e.target.closest('.seed');if(!a||RM||!$('#bloom').animate)return;e.preventDefault();
 const bx=(e.clientX||innerWidth/2)+'px',by=(e.clientY||innerHeight/2)+'px',bm=$('#bloom');bm.style.setProperty('--bx',bx);bm.style.setProperty('--by',by);
 const an=bm.animate([{opacity:0,clipPath:'circle(0px at '+bx+' '+by+')'},{opacity:1,clipPath:'circle(160% at '+bx+' '+by+')'}],{duration:900,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});
 an.onfinish=()=>{location.hash=a.getAttribute('href');bm.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'})}});

/* menú */
function openMenu(){$('#menu').hidden=false;$('#treeB').setAttribute('aria-expanded','true');const a=$('#menuL a[aria-current]')||$('#menuL a');a&&a.focus()}
function closeMenu(){if($('#menu').hidden)return;$('#menu').hidden=true;$('#treeB').setAttribute('aria-expanded','false')}
$('#treeB').addEventListener('click',()=>$('#menu').hidden?openMenu():closeMenu());
$('#menuX').addEventListener('click',()=>{closeMenu();$('#treeB').focus()});$('#menuScrim').addEventListener('click',closeMenu);
$('#menuL').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});

/* emergencia: emergency.js */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sos.hidden&&!$('#menu').hidden){closeMenu();$('#treeB').focus()}});

/* recorrido: qué rincones se visitaron y cuáles faltan */
function progClose(){const P=$('#progP'),B=$('#progI');if(P&&!P.hidden){P.hidden=true;B.setAttribute('aria-expanded','false')}}
function progPaint(){const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const ok='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',no='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/></svg>';
 $('#progP').innerHTML='<div class="pt">Tu recorrido</div><div class="pl"><span class="k">'+ok+' visitado</span><span class="k p">'+no+' por descubrir</span></div>'+G.map(g=>'<div class="pg"><div class="ph">'+esc(g.t)+'</div>'+g.secs.map(s=>{const v=vis.includes(s);return '<a href="#'+s+'" class="'+(v?'v':'p')+'">'+(v?ok:no)+'<span>'+esc(N[s])+'</span></a>'}).join('')+'</div>').join('')}
$('#progI').addEventListener('click',e=>{e.stopPropagation();const P=$('#progP'),B=$('#progI');if(P.hidden){progPaint();P.hidden=false;B.setAttribute('aria-expanded','true')}else progClose()});
document.addEventListener('click',e=>{if(!e.target.closest('#progP'))progClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#progP').hidden){progClose();$('#progI').focus()}});
addEventListener('hashchange',progClose);

$('.skip').addEventListener('click',e=>{if(!location.hash||location.hash==='#inicio'){e.preventDefault();const a=$('.seed');a&&a.focus()}});
route();
window.prepReady();
}

/* v53 frase esperanzadora: una distinta cada vez que se abre la guía (solo citas verificadas) */
(function(){const F=[
 ['El único búnker es la organización.','Flavia Broffoni'],
 ['El apoyo mutuo, la colaboración, es un rasgo inherente a toda vida.','Yayo Herrero'],
 ['Con la tierra y desde la tierra es posible crear ese buen vivir.','Moira Millán'],
 ['El dolor por el mundo es una medida de cuánto nos importa.','Joanna Macy (traducción propia)'],
 ['Las pequeñas granjas producen más que las grandes granjas.','Vandana Shiva'],
 ['Para evitar el fin del mundo es necesario reafirmar el sentido de vivir en sociedad.','Ailton Krenak'],
 ['…poder contar siempre una historia más. Si podemos hacer eso, estaremos postergando el fin.','Ailton Krenak (traducción propia)'],
 ['La única manera de atravesar los desastres de este siglo es unirnos.','Pablo Servigne'],
 ['Lo importante es no tenerle miedo al miedo, y cultivar los vínculos, el sentido y la alegría.','Pablo Servigne (traducción propia)'],
 ['Lo que da sentido a nuestra vida no es el trabajo, sino el tiempo libre.','Kohei Saito'],
 ['Es necesario desplazar el objetivo del crecimiento económico hacia el crecimiento de la sociedad.','Kohei Saito'],
 ['Las constelaciones de la solidaridad, el altruismo y la improvisación las llevamos integradas en nuestro interior.','Rebecca Solnit'],
 ['La esperanza, para mí, es simplemente reconocer que el futuro se decide, en cierta medida, en el presente.','Rebecca Solnit'],
 ['Gran parte de mi esperanza es ver cómo el mundo ha cambiado y sigue cambiando.','Rebecca Solnit'],
 ['Necesitamos cosas personales, sí, pero también sentir que formamos parte de algo más grande.','Rebecca Solnit'],
 ['…en la amplitud de la incertidumbre hay lugar para actuar.','Rebecca Solnit (traducción propia)'],
 ['La ciencia es muy clara en cuanto a que nunca es demasiado tarde.','Hannah Ritchie'],
 ['Entre más acción tomemos, más limitaremos el daño climático.','Hannah Ritchie'],
 ["La esperanza es un regalo que no tenés por qué entregar, un poder que no tenés por qué tirar.","Rebecca Solnit (traducción propia)"],
 ["La esperanza abraza lo desconocido: una alternativa a la certeza de optimistas y pesimistas.","Rebecca Solnit (traducción propia)"],
 ["Una victoria es un mojón en el camino: aliento para seguir, no para detenerse.","Rebecca Solnit (traducción propia)"],
 ["Siempre es demasiado pronto para volver a casa.","Rebecca Solnit (traducción propia)"],
 ["La esperanza es apenas un comienzo: no reemplaza a la acción, es su base.","Rebecca Solnit (traducción propia)"],
 ["Las cosas no siempre cambian para mejor, pero cambian, y podemos ser parte de ese cambio si actuamos.","Rebecca Solnit (traducción propia)"],
 ["El pasado puede volverse una antorcha para llevar hacia la noche del futuro.","Rebecca Solnit (traducción propia)"],
 ["Esperanza significa que otro mundo podría ser posible: no una promesa, no una garantía.","Rebecca Solnit (traducción propia)"],
 ["Dentro de la palabra “emergencia” está “emerger”: de una emergencia nacen cosas nuevas.","Rebecca Solnit (traducción propia)"],
 ["Lo que soñamos ya está presente en el mundo.","Rebecca Solnit (traducción propia)"],
 ["Esperás resultados, pero no dependés de ellos.","Rebecca Solnit (traducción propia)"],
 ["La esperanza pide acción; la acción es imposible sin esperanza.","Rebecca Solnit (traducción propia)"],
 ["La alegría no traiciona al activismo: lo sostiene.","Rebecca Solnit (traducción propia)"],
 ["El paraíso no es el lugar al que llegás, sino el camino hacia él.","Rebecca Solnit (traducción propia)"],
 ["Peligro y posibilidad son hermanas.","Rebecca Solnit (traducción propia)"],
 ["Difícil no es lo mismo que imposible.","Rebecca Solnit (traducción propia)"],
 ["Tener esperanza es aceptar la desesperación como emoción, pero no como análisis.","Rebecca Solnit (traducción propia)"],
 ["El desenlace no está decidido.","Rebecca Solnit (traducción propia)"],
 ["Nunca es tarde para ser parte del movimiento social que ayudará a sanar nuestro mundo.","Rebecca Solnit (traducción propia)"],
 ["Muchos hechos siembran semillas imperceptibles que dan fruto mucho después.","Rebecca Solnit (traducción propia)"],
 ["La ayuda mutua y el placer van de la mano: los lazos que nos unen también son motivo de celebración.","Rebecca Solnit (traducción propia)"],
 ["Después de un desastre, la gente se vuelve altruista, comunitaria, ingeniosa e imaginativa.","Rebecca Solnit (traducción propia)"],
 ["Un regalo crea una relación que continúa.","Robin Wall Kimmerer (traducción propia)"],
 ["Todo el mundo vive río abajo.","Robin Wall Kimmerer (traducción propia)"],
 ["La red del agua nos conecta a todas las personas.","Robin Wall Kimmerer (traducción propia)"],
 ["Una huerta es un vivero para cultivar el vínculo.","Robin Wall Kimmerer (traducción propia)"],
 ["Lo más importante es conocer tu don único y saber cómo usarlo en el mundo.","Robin Wall Kimmerer (traducción propia)"],
 ["Prestar atención es una forma de reciprocidad con el mundo vivo.","Robin Wall Kimmerer (traducción propia)"],
 ["La tierra es la verdadera maestra.","Robin Wall Kimmerer (traducción propia)"],
 ["Este es nuestro trabajo: descubrir qué podemos dar.","Robin Wall Kimmerer (traducción propia)"],
 ["En un mundo de escasez, la interconexión y la ayuda mutua se vuelven vitales.","Robin Wall Kimmerer (traducción propia)"],
 ["Restaurar es un poderoso antídoto contra la desesperanza.","Robin Wall Kimmerer (traducción propia)"],
 ["Mientras trabajamos para sanar la tierra, la tierra nos sana.","Robin Wall Kimmerer (traducción propia)"],
 ["Incluso un mundo herido nos sigue alimentando.","Robin Wall Kimmerer (traducción propia)"],
 ["Elijo la alegría antes que la desesperanza.","Robin Wall Kimmerer (traducción propia)"],
 ["La tierra te conoce, aun cuando te perdiste.","Robin Wall Kimmerer (traducción propia)"],
 ["Podemos pasar hambre en conjunto o celebrar un banquete en conjunto.","Robin Wall Kimmerer (traducción propia)"],
 ["Lo que le pasa a una persona nos pasa a todas.","Robin Wall Kimmerer (traducción propia)"],
 ["Agradecé lo que te fue dado.","Robin Wall Kimmerer (traducción propia)"],
 ["Sostené a quienes te sostienen, y la tierra va a durar para siempre.","Robin Wall Kimmerer (traducción propia)"],
 ["Saber que amás la tierra te cambia: te mueve a defenderla, cuidarla y celebrarla.","Robin Wall Kimmerer (traducción propia)"],
 ["En una economía del regalo, la riqueza es tener suficiente para compartir.","Robin Wall Kimmerer (traducción propia)"],
 ["Ante la abundancia, la práctica es regalarla.","Robin Wall Kimmerer (traducción propia)"],
 ["La moneda de una economía del regalo es la relación.","Robin Wall Kimmerer (traducción propia)"],
 ["Reconocer que algo es suficiente es un acto radical.","Robin Wall Kimmerer (traducción propia)"],
 ["Tomá solo lo que necesitás. Nunca más de la mitad. Dejá para las demás personas.","Robin Wall Kimmerer (traducción propia)"],
 ["La prosperidad de una comunidad crece del flujo de relaciones, no de la acumulación de cosas.","Robin Wall Kimmerer (traducción propia)"],
 ["Contar los regalos que recibiste crea una sensación de abundancia.","Robin Wall Kimmerer (traducción propia)"],
 ["Cosechá con mesura, respeto, reverencia y reciprocidad.","Robin Wall Kimmerer (traducción propia)"],
 ["Cada ser tiene sus dones, su propia inteligencia, su propio espíritu, su propia historia.","Robin Wall Kimmerer (traducción propia)"],
 ["La base de la educación es descubrir el don que llevamos y aprender a usarlo bien.","Robin Wall Kimmerer (traducción propia)"],
 ["La atención sola puede competir con la lupa más potente.","Robin Wall Kimmerer (traducción propia)"],
 ["Al fortalecer la compasión, le damos combustible al coraje y a la determinación.","Joanna Macy y Chris Johnstone (traducción propia)"],
 ["Invitar a la experiencia de interconexión agranda nuestra sensación de pertenecer al mundo.","Joanna Macy y Chris Johnstone (traducción propia)"],
 ["La gratitud por el don de la vida es la fuente primera de todas las religiones.","Joanna Macy (traducción propia)"],
 ["Nos permite reconocer nuestra profunda interconexión con todos los seres.","Joanna Macy (traducción propia)"],
 ["La historia de un parentesco profundo con toda la vida trae fuerzas que nunca imaginamos.","Joanna Macy (traducción propia)"],
 ["Si podemos mandar a un hombre a la Luna, ¿por qué no podemos plantar un árbol?","Wangari Maathai (traducción propia)"],
 ["Son las cosas pequeñas que hace la gente las que marcan la diferencia. La mía es plantar árboles.","Wangari Maathai (traducción propia)"],
 ["Necesitamos un desarrollo que no destruya nuestro ambiente.","Wangari Maathai (traducción propia)"],
 ["Nadie es especial, y todas las personas son necesarias.","adrienne maree brown (traducción propia)"],
 ["Lo fácil es sostenible. Los pájaros planean cuando pueden.","adrienne maree brown (traducción propia)"],
 ["Mirar algo tan roto y ver en eso la posibilidad y la totalidad es una conducta sanadora.","adrienne maree brown (traducción propia)"],
 ["La ciencia ficción es una forma de practicar el futuro en conjunto.","adrienne maree brown (traducción propia)"],
 ["Tropezamos, nos caemos, nos levantamos.","adrienne maree brown (traducción propia)"],
 ["Generosidad es dar de lo que tenés, sin condiciones ni expectativas.","adrienne maree brown (traducción propia)"],
 ["Ser vulnerable es mostrar lo que necesitás.","adrienne maree brown (traducción propia)"],
 ["Toda organización es ciencia ficción.","adrienne maree brown (traducción propia)"],
 ["Crear un mundo nuevo es nuestro derecho y nuestra responsabilidad.","adrienne maree brown (traducción propia)"],
 ["En esa posibilidad histórica está la esperanza.","Howard Zinn (traducción propia)"],
 ["Ningún ser humano debe darse por perdido; ningún cambio de pensamiento, por imposible.","Howard Zinn (traducción propia)"],
 ["Ningún acto, por pequeño que sea, debe ser descartado ni ignorado.","Howard Zinn (traducción propia)"],
 ["La política no sirve de nada si no hace más bella nuestra vida.","Howard Zinn (traducción propia)"],
 ["Cada persona importa, tiene un papel para cumplir y hace una diferencia.","Jane Goodall (traducción propia)"],
 ["El amor, la compasión y la entrega humanas me dan esperanza en el futuro.","Jane Goodall (traducción propia)"],
 ["También somos capaces de la conducta más noble, generosa y heroica.","Jane Goodall (traducción propia)"],
 ["Todavía nos falta mucho, pero vamos en la dirección correcta.","Jane Goodall (traducción propia)"],
 ["Cuando la juventud decide cambiar algo, se libera una fuerza poderosa.","Jane Goodall (traducción propia)"],
 ["La mayoría no se da cuenta de la diferencia que podría hacer.","Jane Goodall (traducción propia)"],
 ["La gente no necesita datos nuevos: necesita una historia nueva.","Rob Hopkins (traducción propia)"],
 ["Nuestra imaginación tiene raíces en el mundo natural.","Rob Hopkins (traducción propia)"],
 ["La solidaridad es lo que construye y conecta los grandes movimientos.","Dean Spade (traducción propia)"],
 ["La ayuda mutua debería darnos vida.","Dean Spade (traducción propia)"],
 ["Lo único que sostiene a quienes tienen el poder es la ilusión de nuestra impotencia.","Dean Spade (traducción propia)"],
 ["La ayuda mutua nos deja practicar cómo cubrir nuestras necesidades y las de las demás personas.","Dean Spade (traducción propia)"],
 ["Todo lo que tenés es lo que sos y lo que das.","Ursula K. Le Guin (traducción propia)"],
 ["Somos quienes comparten, no quienes poseen.","Ursula K. Le Guin (traducción propia)"],
 ["Nada es tuyo. Es para usar. Es para compartir.","Ursula K. Le Guin (traducción propia)"],
 ["El cambio es libertad, el cambio es vida.","Ursula K. Le Guin (traducción propia)"],
 ["Quienes levantan muros son sus propios prisioneros.","Ursula K. Le Guin (traducción propia)"],
 ["Vengo con las manos vacías y con ganas de desarmar muros.","Ursula K. Le Guin (traducción propia)"],
 ["No se pueden aplastar las ideas suprimiéndolas.","Ursula K. Le Guin (traducción propia)"],
 ["Aprendés a despedirte de los lugares, a guardarlos en el corazón y a seguir.","Ursula K. Le Guin (traducción propia)"],
 ["Si es un regalo, es un regalo para todo lo vivo, en todos los tiempos.","Wendell Berry (traducción propia)"],
 ["Cuidar la tierra es nuestra responsabilidad más antigua, más digna y más placentera.","Wendell Berry (traducción propia)"],
 ["Cuidar lo que queda y favorecer su renovación es nuestra única esperanza legítima.","Wendell Berry (traducción propia)"],
 ["Bajá el ritmo. Prestá atención. Hacé un buen trabajo.","Wendell Berry (traducción propia)"],
 ["Amá a tus vecinas y vecinos. Amá tu lugar.","Wendell Berry (traducción propia)"],
 ["Cuando es verdadera, cuando nace de la necesidad de decir, a la voz humana no la para nadie.","Eduardo Galeano"],
 ["El mundo es eso: un montón de gente, un mar de fueguitos.","Eduardo Galeano"],
 ["Cada persona brilla con luz propia entre todas las demás.","Eduardo Galeano"],
 ["Para los navegantes con ganas de viento, la memoria es un puerto de partida.","Eduardo Galeano"],
 ["No hay cambio sin sueño, como no hay sueño sin esperanza.","Paulo Freire"],
 ["¿Qué podemos hacer hoy para poder hacer mañana lo que hoy no podemos hacer?","Paulo Freire (traducción propia)"],
 ["Nadie va a ninguna parte en soledad, y menos al exilio.","Paulo Freire (traducción propia)"],
 ["El amor es un acto de coraje, no de miedo; el amor es un compromiso con las demás personas.","Paulo Freire (traducción propia)"],
 ["Somos seres de transformación, no de adaptación.","Paulo Freire (traducción propia)"],
 ["El conocimiento surge solo de la invención y la reinvención.","Paulo Freire (traducción propia)"],
 ["Solo hay personas que intentan, en conjunto, saber más de lo que saben ahora.","Paulo Freire (traducción propia)"],
 ["Confiar en el pueblo es la condición indispensable para el cambio.","Paulo Freire (traducción propia)"],
 ["Todo es naturaleza. El cosmos es naturaleza.","Ailton Krenak (traducción propia)"],
 ["Usemos nuestra capacidad crítica y creativa para construir paracaídas de colores.","Ailton Krenak (traducción propia)"],
 ["Suspender el cielo es ampliar nuestro horizonte.","Ailton Krenak (traducción propia)"],
 ["La lucha por la verdad es nuestro deber como ciudadanía de la tierra.","Vandana Shiva (traducción propia)"],
 ["En la economía de la naturaleza, la moneda no es el dinero: es la vida.","Vandana Shiva (traducción propia)"],
 ["Ser optimista es ver los desafíos como oportunidades para avanzar.","Hannah Ritchie (traducción propia)"],
 ["¿Para qué sirve la utopía? Para eso sirve: para caminar.","Eduardo Galeano"],
 ["La caridad es vertical y humilla; la solidaridad es horizontal e implica respeto mutuo.","Eduardo Galeano"],
 ["Al fin y al cabo, somos lo que hacemos para cambiar lo que somos.","Eduardo Galeano"],
 ["Los movimientos nacen de conexiones críticas, no de una masa crítica.","Grace Lee Boggs (traducción propia)"],
 ["El activismo puede ser el viaje, más que la llegada.","Grace Lee Boggs (traducción propia)"],
 ["Si queremos ver cambios en nuestras vidas, tenemos que cambiar las cosas por nuestra cuenta.","Grace Lee Boggs (traducción propia)"],
 ["El amor no tiene que ver con lo que hicimos ayer, sino con lo que hacemos hoy, mañana y pasado.","Grace Lee Boggs (traducción propia)"],
 ["Para transformar un país hay que amarlo lo suficiente como para cambiarlo.","Grace Lee Boggs (traducción propia)"],
 ["La esperanza es una disciplina, una práctica de todos los días.","Mariame Kaba (traducción propia)"],
 ["La esperanza se genera a través de la acción.","Mariame Kaba (traducción propia)"],
 ["Todo lo que vale la pena se hace con otras personas.","Mariame Kaba (traducción propia)"],
 ["La acción colectiva positiva puede desplazar a la desesperanza.","Mariame Kaba (traducción propia)"],
 ["Cada vez que elegimos la acción constructiva, crece la posibilidad de la libertad.","Mariame Kaba (traducción propia)"],
 ["Otro mundo no solo es posible: ya está en camino. En un día de calma, puedo oírlo respirar.","Arundhati Roy (traducción propia)"],
 ["Somos muchas personas, y son pocas. Nos necesitan más de lo que las necesitamos.","Arundhati Roy (traducción propia)"],
 ["Hay oportunidades incluso en los momentos más difíciles.","Wangari Maathai (traducción propia)"],
 ["Lo que la gente ve como valentía es, en realidad, perseverancia.","Wangari Maathai (traducción propia)"],
 ["No hace falta un diploma para plantar un árbol.","Wangari Maathai (traducción propia)"],
 ["Los árboles son símbolos vivos de paz y de esperanza.","Wangari Maathai (traducción propia)"],
 ["Por más oscura que sea la nube, siempre hay un fino borde plateado.","Wangari Maathai (traducción propia)"],
 ["Cuando plantamos árboles, plantamos semillas de paz y semillas de esperanza.","Wangari Maathai (traducción propia)"],
 ["La esperanza no niega el mal: es una respuesta a él.","Jane Goodall (traducción propia)"],
 ["Hay mucha oscuridad, pero nuestras acciones crean la luz.","Jane Goodall (traducción propia)"],
 ["Tener esperanza es poder ver que hay luz a pesar de toda la oscuridad.","Jane Goodall (traducción propia)"],
 ["El efecto acumulado de millones de pequeñas acciones éticas va a marcar una verdadera diferencia.","Jane Goodall (traducción propia)"],
 ["Solo si comprendemos, podemos cuidar. Solo si cuidamos, vamos a ayudar.","Jane Goodall (traducción propia)"],
 ["Cuando protegemos toda la vida, protegemos también la nuestra.","Jane Goodall (traducción propia)"],
 ["La verdadera esperanza requiere acción y compromiso.","Jane Goodall (traducción propia)"],
 ["Somos nuestro mundo conociéndose a sí mismo.","Joanna Macy (traducción propia)"],
 ["Compartí con generosidad tus fortalezas y habilidades: no son propiedad privada, y crecen al compartirse.","Joanna Macy (traducción propia)"],
 ["Lo sagrado forma parte de cada encuentro cuando te abrís a él y le das toda tu atención.","Joanna Macy (traducción propia)"],
 ["El mundo no es un problema a resolver: es un ser vivo al que pertenecemos.","Joanna Macy (traducción propia)"],
 ["Hasta que no vayamos a la raíz de la idea de separación, no puede haber sanación.","Joanna Macy (traducción propia)"],
 ["Los árboles nos invitan a pensar en el tiempo y a viajar en él como ellos: quietos, extendiéndose hacia afuera y hacia abajo.","Rebecca Solnit (traducción propia)"],
 ["¿Puede ser parte del trabajo estudiar el bien que ya existe o que existió?","Rebecca Solnit (traducción propia)"],
 ["Sanar es imposible en soledad: es lo contrario de la soledad.","Wendell Berry (traducción propia)"],
 ["La convivialidad sana.","Wendell Berry (traducción propia)"],
 ["La comunidad, en su sentido más pleno, un lugar y todas sus criaturas, es la unidad más pequeña de la salud.","Wendell Berry (traducción propia)"],
 ["Hasta que no entendamos qué es la tierra, vamos a estar en conflicto con todo lo que tocamos.","Wendell Berry (traducción propia)"],
 ["Una comunidad responde a muchas necesidades, entre ellas la necesidad de necesitarnos.","Wendell Berry (traducción propia)"],
 ["Nuestra propia vida tiene que ser nuestro mensaje.","Thich Nhat Hanh (traducción propia)"],
 ["El verdadero milagro es despertar al momento presente.","Thich Nhat Hanh (traducción propia)"],
 ["Caminando sobre la Tierra verde, descubrimos la maravilla de estar con vida.","Thich Nhat Hanh (traducción propia)"]];
 const T=document.getElementById('fraseT'),A=document.getElementById('fraseA');if(!T)return;
 let last=-1;try{last=+localStorage.getItem('prepCba_frase')}catch(e){}
 let i=Math.floor(Math.random()*F.length);if(F.length>1&&i===last)i=(i+1+Math.floor(Math.random()*(F.length-1)))%F.length;
 try{localStorage.setItem('prepCba_frase',i)}catch(e){}
 const fig=T.parentNode;function put(k){T.textContent='“'+F[k][0]+'”';A.textContent=F[k][1].replace(' (traducción propia)','')}
 put(i);if(T.scrollWidth>T.clientWidth+1){const o=F.map((_,k)=>k).filter(k=>k!==last).sort(()=>Math.random()-.5);let best=i,bw=1e9;
  for(const k of o){put(k);const w=T.scrollWidth-T.clientWidth;if(w<=1){best=k;bw=0;break}if(w<bw){bw=w;best=k}}i=best;put(i)}
 try{localStorage.setItem('prepCba_frase',i)}catch(e){}
})();

(function(){document.querySelectorAll('.voces article.panel').forEach(a=>{const h=a.querySelector('h3');const ps=[...a.children].filter(x=>x!==h);if(!ps.length)return;
 const body=ps.find(x=>x.tagName==='P'&&!x.classList.contains('meta'));let lead='';
 if(a.dataset.lead)lead=a.dataset.lead;else if(body){const m=body.innerHTML.match(/[.!?]["”]?(?=\s)/);const e=m?m.index+m[0].length:0;const pre=e?body.innerHTML.slice(0,e):'';if(pre&&pre.indexOf('<')<0&&pre.length<240){lead=pre;body.innerHTML=body.innerHTML.slice(e).trim()}}
 const d=document.createElement('details');d.className='vmas';d.innerHTML='<summary>'+(lead?'<p class="lead">'+lead+'</p>':'')+'<span class="mas">Leer más</span></summary>';
 ps.forEach(x=>d.appendChild(x));a.appendChild(d)})})();


