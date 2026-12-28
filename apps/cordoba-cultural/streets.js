// The walk between two places, along the streets of the map of apps/noche-de-los-museos.
// The streets were drawn small for that map, so a street that ends on another one no longer shares a point with it. An end that
// lies within SNAP metres of another street joins it. Compared with the 4,544 distances of the older map, the middle one is 3% shorter.
const X=0.8533*1.1132,Y=1.1132;
module.exports=(B,{snap=9,skip=["pk","wp","pp","wa","ra","mw"]}={})=>{
 const segs=[],lines=[];
 for(const w of B.w){if(w[0][0]==="~"||skip.includes(w[0]))continue;const L=[];for(let i=0;i<w[2].length;i+=2)L.push([(w[2][i+1])*X,(w[2][i])*Y]);if(L.length>1)lines.push(L)}
 const C=60,grid=new Map(),cell=(x,y)=>Math.floor(x/C)+","+Math.floor(y/C);
 lines.forEach((L,l)=>{for(let i=0;i<L.length-1;i++){const s={l,i,a:L[i],b:L[i+1],cuts:[]};segs.push(s);const x0=Math.min(s.a[0],s.b[0])-snap,x1=Math.max(s.a[0],s.b[0])+snap,y0=Math.min(s.a[1],s.b[1])-snap,y1=Math.max(s.a[1],s.b[1])+snap;for(let x=Math.floor(x0/C);x<=Math.floor(x1/C);x++)for(let y=Math.floor(y0/C);y<=Math.floor(y1/C);y++){const k=x+","+y;(grid.get(k)||grid.set(k,[]).get(k)).push(s)}}});
 const near=(p,r=snap)=>{const c=grid.get(cell(...p))||[];return c.map(s=>{const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/q)):0,o=[s.a[0]+t*dx,s.a[1]+t*dy];return{s,t,o,d:Math.hypot(p[0]-o[0],p[1]-o[1])}}).filter(x=>x.d<=r)};
 const P=[],adj=[],add=p=>{P.push(p);adj.push([]);return P.length-1},link=(a,b,d)=>{adj[a].push([b,d]);adj[b].push([a,d])};
 const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 // crossings
 for(const list of grid.values())for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const s=list[i],q=list[j];if(s.l===q.l)continue;const[rx,ry]=[s.b[0]-s.a[0],s.b[1]-s.a[1]],[sx,sy]=[q.b[0]-q.a[0],q.b[1]-q.a[1]],z=rx*sy-ry*sx;if(!z)continue;const t=((q.a[0]-s.a[0])*sy-(q.a[1]-s.a[1])*sx)/z,u=((q.a[0]-s.a[0])*ry-(q.a[1]-s.a[1])*rx)/z;if(t<0||t>1||u<0||u>1)continue;if(s.cuts.some(c=>c.q===q))continue;const n=add([s.a[0]+t*rx,s.a[1]+t*ry]);s.cuts.push({t,n,q});q.cuts.push({t:u,n,q:s})}
 // ends that lie on another street
 const endN=lines.map(L=>L.map(()=>-1));
 lines.forEach((L,l)=>L.forEach((p,i)=>{endN[l][i]=add(p)}));
 lines.forEach((L,l)=>[0,L.length-1].forEach(i=>{for(const h of near(L[i])){if(h.s.l===l)continue;const n=add(h.o);h.s.cuts.push({t:h.t,n});link(n,endN[l][i],h.d)}}));
 for(const s of segs){const c=[{t:0,n:endN[s.l][s.i]},...s.cuts.sort((a,b)=>a.t-b.t),{t:1,n:endN[s.l][s.i+1]}];s.nodes=c;for(let i=1;i<c.length;i++)link(c[i-1].n,c[i].n,D(P[c[i-1].n],P[c[i].n]))}
 // largest part
 const comp=new Int32Array(P.length).fill(-1),size=[];for(let i=0;i<P.length;i++)if(comp[i]<0){const st=[i];comp[i]=size.length;let n=0;while(st.length){const x=st.pop();n++;for(const[y]of adj[x])if(comp[y]<0){comp[y]=size.length;st.push(y)}}size.push(n)}
 const main=size.indexOf(Math.max(...size));
 const at=(lat,lng)=>{const p=[(lng*1e5-B.o[1])*X,(lat*1e5-B.o[0])*Y];let best=null;for(let r=0;r<=30&&!best;r++){const[cx,cy]=[Math.floor(p[0]/C),Math.floor(p[1]/C)];for(let x=cx-r;x<=cx+r;x++)for(let y=cy-r;y<=cy+r;y++)for(const s of grid.get(x+","+y)||[]){if(comp[s.nodes[0].n]!==main)continue;const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/q)):0,o=[s.a[0]+t*dx,s.a[1]+t*dy],d=D(p,o);if(!best||d<best.d)best={d,s,t,o}}}
  const c=best.s.nodes;let k=1;while(k<c.length-1&&c[k].t<best.t)k++;return{p,off:best.d,o:best.o,ends:[c[k-1].n,c[k].n].map(n=>[n,D(best.o,P[n])]),s:best.s}};
 const ll=p=>[+((p[1]/Y+B.o[0])/1e5).toFixed(5),+((p[0]/X+B.o[1])/1e5).toFixed(5)];
 const from=a=>{const dist=new Float64Array(P.length).fill(Infinity),prev=new Int32Array(P.length).fill(-1),h=[];const push=(d,n)=>{h.push([d,n]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],e=h.pop();if(h.length){h[0]=e;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return r};
  for(const[n,d]of a.ends)if(d<dist[n]){dist[n]=d;push(d,n)}while(h.length){const[d,n]=pop();if(d>dist[n])continue;for(const[y,w]of adj[n])if(d+w<dist[y]){dist[y]=d+w;prev[y]=n;push(d+w,y)}}
  return b=>{if(a.s===b.s)return{d:Math.round(D(a.o,b.o)),line:[ll(a.p),ll(a.o),ll(b.o),ll(b.p)]};let best=[Infinity];for(const[n,d]of b.ends)if(dist[n]+d<best[0])best=[dist[n]+d,n];const line=[ll(b.p),ll(b.o)];let n=best[1];while(n!==undefined&&n>=0){line.push(ll(P[n]));n=prev[n]}line.push(ll(a.o),ll(a.p));return{d:Math.round(best[0]),line:line.reverse()}}};
 return{at,from,size:size[main],total:P.length}};
