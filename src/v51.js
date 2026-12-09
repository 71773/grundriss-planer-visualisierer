/* =====================================================================================
   V5.1 · Treppen (gerade, L, U, Spindel) · Treppenöffnung · Luftraum / Galerie im OG
   Treppen stehen im EG und gelten für alle OG-Varianten. Luftraum gehört zur OG-Variante.
   ===================================================================================== */
const STP={stair1:{n:'Gerade Treppe'},stairL:{n:'L-Treppe mit Podest'},stair:{n:'U-Treppe mit Podest'},stairS:{n:'Spindeltreppe (Beton, Mittelsäule)'}};
const isStair=it=>!!it&&!!STP[it.type];
/* Prüfprofil (dokumentiert in docs/TREPPEN_LUFTRAUM.md). Werte gemäss Vorgabe Bauherr, Anwendbarkeit lokal bestätigen lassen. */
const UDA={n:'UDA Sri Lanka · interne Treppe zu einem Obergeschoss',head:2.10,width:.75,rise:.175,tread:.25,src:'Werte gemäss Vorgabe (UDA Planning & Building Regulations, Sri Lanka). Anwendbarkeit für dieses Projekt lokal durch Architekt bzw. Behörde bestätigen lassen.'};
const STCOMF=[.59,.65],SLABT=.5,STWAIST=.45,STCUT=3.6,RAILH=3.28;
const SBASE={solid:'massiv bis Boden',slab:'Betonplatte',string:'Wangen',cant:'freitragend aus der Wand'};
const SMAT={concrete:['Beton','#d4d2cb'],tile:['Beton mit Plattenbelag','#ebe5d8'],wood:['Holzstufen','#b8895a'],steel:['Stahl','#5d646b']};
const RAILT={glasswood:'Glas mit Holzhandlauf',glass:'Glas',bars:'Stahlstäbe',wall:'Brüstungsmauer',none:'kein Geländer'};
const LRT={de:{v:'Luftraum',a:'Luftraum darüber',so:'Treppenöffnung',up:'AUF',dn:'AB',ant:'Antritt',pod:'Podest',aus:'Austritt'},en:{v:'Void',a:'Void above',so:'Stair opening',up:'UP',dn:'DOWN',ant:'Start',pod:'Landing',aus:'Exit'},ta:{v:'திறந்த பகுதி',a:'மேலே திறந்த பகுதி',so:'படிக்கட்டுத் திறப்பு',up:'மேலே',dn:'கீழே',ant:'தொடக்கம்',pod:'இடைமேடை',aus:'வெளியேறல்'}};
const stH=()=>st().H,FT3=FTM*FTM*FTM;
const legacyStair=it=>it.type==='stair'||it.type==='stair1';
const stBase=it=>it.base||(legacyStair(it)?'solid':'slab');
const stRail=it=>it.rail||(legacyStair(it)&&!it.v51?'none':'glasswood');
const stORail=it=>it.ort||(legacyStair(it)&&!it.v51?'none':'glasswood');
function stRise(){const H=stH(),R=Math.max(4,Math.ceil(H*FTM/UDA.rise-1e-9));return{R,r:H/R,H}}
const stW=(it,q)=>{const[x,y]=rotP(q[0],q[1],+it.rot||0);return[it.x+x,it.y+y]};
const rect4=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

/* ---------- Geometrie (lokale Koordinaten, Mitte = it.x/it.y, vor Drehung) ---------- */
const STG=new Map();
function stairGeo(it){const k=JSON.stringify([it.type,it.w,it.h,it.lw,it.dir,it.ang,it.pa,it.opCut,it.ld,it.rc,stH()]);let g=STG.get(k);if(g)return g;g=stairGeoRaw(it);if(STG.size>300)STG.clear();STG.set(k,g);return g}
function stairGeoRaw(it){const{R,r}=stRise(),w=Math.max(1,+it.w||3),h=Math.max(1,+it.h||3),t=it.type,steps=[],lands=[];let wl,A,E,sd,ed,tread,lw,open,parts,col=null,foot;
 if(t==='stair1'){const T=R-1,td=h/T;lw=w;for(let k=1;k<=T;k++){const y1=h/2-(k-1)*td,y0=h/2-k*td;steps.push({p:rect4(-w/2,y0,w/2,y1),z:k*r,c:[0,(y0+y1)/2],s:[[[-w/2,y0],[-w/2,y1]],[[w/2,y0],[w/2,y1]]]})}
  wl=[[0,h/2],[0,-h/2]];A=[0,h/2];E=[0,-h/2];sd=[0,-1];ed=[0,-1];tread=td;const c=Math.max(0,Math.min(h-1,+it.opCut||0));open=rect4(-w/2,-h/2,w/2,h/2-c);parts=[open];foot=rect4(-w/2,-h/2,w/2,h/2)}
 else if(t==='stair'){const m=it.dir==='l'?-1:1,Y=y=>y*m,fw=h/2,ld=Math.min(w-2,Math.max(1.5,+it.ld||3.05)),L=w-ld,n1=Math.max(1,Math.ceil((R-2)/2)),n2=Math.max(1,R-2-n1),t1=L/n1,t2=L/n2;lw=fw;
  for(let k=1;k<=n1;k++){const x0=w/2-k*t1,x1=w/2-(k-1)*t1;steps.push({p:rect4(x0,Y(0),x1,Y(h/2)),z:k*r,c:[(x0+x1)/2,Y(h/4)],s:[[[x0,Y(h/2)],[x1,Y(h/2)]]]})}
  lands.push({p:rect4(-w/2,Y(-h/2),-w/2+ld,Y(h/2)),z:(n1+1)*r,c:[-w/2+ld/2,0],s:[[[-w/2,Y(-h/2)],[-w/2,Y(h/2)]],[[-w/2,Y(h/2)],[-w/2+ld,Y(h/2)]],[[-w/2,Y(-h/2)],[-w/2+ld,Y(-h/2)]]]});
  for(let j=1;j<=n2;j++){const x0=-w/2+ld+(j-1)*t2,x1=x0+t2;steps.push({p:rect4(x0,Y(-h/2),x1,Y(0)),z:(n1+1+j)*r,c:[(x0+x1)/2,Y(-h/4)],s:[[[x0,Y(-h/2)],[x1,Y(-h/2)]],[[x0,0],[x1,0]]]})}
  wl=[[w/2,Y(h/4)],[-w/2+ld/2,Y(h/4)],[-w/2+ld/2,Y(-h/4)],[w/2,Y(-h/4)]];A=[w/2,Y(h/4)];E=[w/2,Y(-h/4)];sd=[-1,0];ed=[1,0];tread=Math.min(t1,t2);open=rect4(-w/2,-h/2,w/2,h/2);parts=[open];foot=open}
 else if(t==='stairL'){const m=it.dir==='r'?-1:1,X=x=>x*m,b=Math.min(Math.min(w,h)-1,Math.max(2,+it.lw||3)),L1=h-b,L2=w-b,nn=R-2,n1=Math.max(1,Math.min(nn-1,Math.round(nn*L1/(L1+L2)))),n2=nn-n1,t1=L1/n1,t2=L2/n2;lw=b;
  for(let k=1;k<=n1;k++){const y1=h/2-(k-1)*t1,y0=h/2-k*t1;steps.push({p:[[X(w/2-b),y0],[X(w/2),y0],[X(w/2),y1],[X(w/2-b),y1]],z:k*r,c:[X(w/2-b/2),(y0+y1)/2],s:[[[X(w/2-b),y0],[X(w/2-b),y1]],[[X(w/2),y0],[X(w/2),y1]]]})}
  lands.push({p:[[X(w/2-b),-h/2],[X(w/2),-h/2],[X(w/2),-h/2+b],[X(w/2-b),-h/2+b]],z:(n1+1)*r,c:[X(w/2-b/2),-h/2+b/2],s:[[[X(w/2),-h/2],[X(w/2),-h/2+b]],[[X(w/2-b),-h/2],[X(w/2),-h/2]]]});
  for(let j=1;j<=n2;j++){const x1=w/2-b-(j-1)*t2,x0=w/2-b-j*t2;steps.push({p:[[X(x0),-h/2],[X(x1),-h/2],[X(x1),-h/2+b],[X(x0),-h/2+b]],z:(n1+1+j)*r,c:[X((x0+x1)/2),-h/2+b/2],s:[[[X(x0),-h/2],[X(x1),-h/2]],[[X(x0),-h/2+b],[X(x1),-h/2+b]]]})}
  wl=[[X(w/2-b/2),h/2],[X(w/2-b/2),-h/2+b/2],[X(-w/2),-h/2+b/2]];A=[X(w/2-b/2),h/2];E=[X(-w/2),-h/2+b/2];sd=[0,-1];ed=[-m,0];tread=Math.min(t1,t2);
  const p1=[[X(w/2-b),-h/2],[X(w/2),-h/2],[X(w/2),h/2],[X(w/2-b),h/2]],p2=[[X(-w/2),-h/2],[X(w/2-b),-h/2],[X(w/2-b),-h/2+b],[X(-w/2),-h/2+b]];
  open=[[X(w/2-b),h/2],[X(w/2),h/2],[X(w/2),-h/2],[X(-w/2),-h/2],[X(-w/2),-h/2+b],[X(w/2-b),-h/2+b]];parts=[p1,p2];foot=open}
 else{const D=Math.min(w,h),ro=D/2,ri=Math.min(ro-1.5,Math.max(.3,+it.rc||.45)),ang=Math.max(180,Math.min(540,+it.ang||375)),pa=Math.max(30,Math.min(180,+it.pa||60)),T=R-1,dA=ang/T,sg=it.dir==='l'?-1:1,a0=90,rw=(ri+ro)/2,rad=Math.PI/180,pt=(rr,a)=>[rr*Math.cos(a*rad),rr*Math.sin(a*rad)];lw=ro-ri;
  for(let k=1;k<=T;k++){const aA=a0+sg*(k-1)*dA,aB=a0+sg*k*dA,P=[],S2=[],ns=3;for(let q=0;q<=ns;q++)P.push(pt(ro,aA+(aB-aA)*q/ns));for(let q=0;q<ns;q++)S2.push([P[q],P[q+1]]);P.push(pt(ri,aB),pt(ri,aA));steps.push({p:P,z:k*r,c:pt(rw,(aA+aB)/2),s:S2})}
  const aE=a0+sg*ang;wl=[];for(let a=0;a<=ang+1e-6;a+=Math.min(10,ang))wl.push(pt(rw,a0+sg*a));A=pt(rw,a0);E=pt(rw,aE);sd=[-sg*Math.sin(a0*rad),sg*Math.cos(a0*rad)];ed=[-sg*Math.sin(aE*rad),sg*Math.cos(aE*rad)];tread=rw*dA*rad;
  const sec=(a1,a2)=>{const P=[[0,0]],n=Math.max(2,Math.ceil(Math.abs(a2-a1)/10));for(let q=0;q<=n;q++)P.push(pt(ro,a1+(a2-a1)*q/n));return P};
  const s1=aE+sg*pa,s2=aE+sg*360,mid=(s1+s2)/2;open=sec(s1,s2);parts=Math.abs(s2-s1)>180?[sec(s1,mid),sec(mid,s2)]:[open];col={ri};foot=sec(0,360).slice(1)}
 return{R,r,steps,lands,wl,A,E,sd,ed,tread,lw,open,parts,col,foot}}
const stairOpenW=it=>stairGeo(it).open.map(q=>stW(it,q));
function stairOpenings(){return state.EG.items.filter(isStair).map(it=>({kind:'stair',id:it.id,it,P:stairOpenW(it),parts:stairGeo(it).parts.map(p=>p.map(q=>stW(it,q)))}))}
const voidsOf=v=>v.voids||(v.voids=[]),vlist=v=>(v&&v.voids)||[];
function openingsOf(v){const L=stairOpenings();for(const o of(v&&v.voids)||[])if(o.pts&&o.pts.length>2)L.push({kind:'void',id:o.id,o,P:o.pts,parts:convexParts(o.pts)});return L}

/* ---------- Polygon-Hilfen ---------- */
const sA2=P=>{let a=0;for(let i=0;i<P.length;i++){const[x1,y1]=P[i],[x2,y2]=P[(i+1)%P.length];a+=x1*y2-x2*y1}return a};
function isConvex(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=P[(i+2)%P.length],cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(cr)<1e-9)continue;const sg=Math.sign(cr);if(!s)s=sg;else if(sg!==s)return false}return true}
function pgHalf(P,a,b,sg){const out=[],inside=q=>sg*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))>=-1e-9;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],ip=inside(p),iq=inside(q);if(ip)out.push(p);if(ip!==iq){const d1=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),d2=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),t=d1/(d1-d2);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return out.length>2?out:null}
function clipConvex(P,C){const sg=Math.sign(sA2(C))||1;let Q=P;for(let i=0;i<C.length&&Q;i++)Q=pgHalf(Q,C[i],C[(i+1)%C.length],sg);return Q}
function diffConvex(P,C){const sg=Math.sign(sA2(C))||1,out=[];let rest=P;for(let i=0;i<C.length&&rest;i++){const a=C[i],b=C[(i+1)%C.length],o=pgHalf(rest,b,a,sg);if(o&&area(o)>1e-4)out.push(o);rest=pgHalf(rest,a,b,sg)}return out}
function convexParts(P){if(isConvex(P))return[P];const V=P.slice();if(sA2(V)<0)V.reverse();const T=[];let guard=0;while(V.length>3&&guard++<500){let cut=false;for(let i=0;i<V.length;i++){const a=V[(i+V.length-1)%V.length],b=V[i],c=V[(i+1)%V.length];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=1e-9)continue;if(V.some(q=>q!==a&&q!==b&&q!==c&&pip([a,b,c],q[0],q[1])))continue;T.push([a,b,c]);V.splice(i,1);cut=true;break}if(!cut)break}T.push(V);return T}
/* Löcher in einer Bodenfläche: Öffnungen auf den Raum zuschneiden und gegenseitig ausschliessen (gemeinsame Fläche nur einmal) */
function floorHoles(R,OPS){if(!OPS.length)return null;const rb=bbox(R),Rc=isConvex(R),H=[];for(const op of OPS){const ob=bbox(op.P);if(ob[2]<rb[0]||ob[0]>rb[2]||ob[3]<rb[1]||ob[1]>rb[3])continue;
  for(const C of op.parts){let pcs=[Rc?clipConvex(C,R):clipConvex(R,C)].filter(Boolean);for(const E of H)if(isConvex(E))pcs=pcs.flatMap(p=>diffConvex(p,E));pcs=pcs.filter(p=>area(p)>.02);H.push(...pcs)}}return H.length?H:null}
const OVC=new Map();
function ovA(R,L,stp=.1){if(!R||R.length<3||!L.length)return 0;const key=JSON.stringify([R,L]);if(OVC.has(key))return OVC.get(key);const b=bbox(R),bl=L.map(bbox),u=[Math.min(...bl.map(q=>q[0])),Math.min(...bl.map(q=>q[1])),Math.max(...bl.map(q=>q[2])),Math.max(...bl.map(q=>q[3]))],x0=Math.max(b[0],u[0]),y0=Math.max(b[1],u[1]),x1=Math.min(b[2],u[2]),y1=Math.min(b[3],u[3]);let n=0;
 if(x1>x0&&y1>y0)for(let x=x0+stp/2;x<x1;x+=stp)for(let y=y0+stp/2;y<y1;y+=stp)if(pip(R,x,y)&&L.some((P,i)=>x>=bl[i][0]&&x<=bl[i][2]&&y>=bl[i][1]&&y<=bl[i][3]&&pip(P,x,y)))n++;const a=n*stp*stp;if(OVC.size>600)OVC.clear();OVC.set(key,a);return a}
const edgeDist=(P,x,y)=>{let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,distSeg(x,y,P[i],P[(i+1)%P.length]));return d};
/* Netto-Bodenfläche: OG-Räume ohne Treppenöffnungen und Luftraum (Überschneidung nur einmal) */
function netArea(f,r){if(!f||f===state.EG)return area(r.pts);return Math.max(0,area(r.pts)-ovA(r.pts,openingsOf(f).map(o=>o.P)))}
const galleryPolys=v=>((v&&v.voids)||[]).filter(o=>o.pts&&o.pts.length>2).map(o=>o.pts);
const egVoidA=(r,v=curOG())=>ovA(r.pts,galleryPolys(v));
function voidStats(v){const so=stairOpenings().map(o=>o.P),gv=galleryPolys(v),og=[],eg=[];let A=0,V=0;if(!gv.length)return{A,V,og,eg};
 for(const r of v.rooms){const a=ovA(r.pts,[...so,...gv])-ovA(r.pts,so);if(a>.05){og.push({r,a});A+=a}}
 for(const r of state.EG.rooms){const a=ovA(r.pts,gv);if(a>.05){const vol=a*stH(),z=(state.EG.zones||[]).find(z=>(z.rooms||[]).includes(r.id));eg.push({r,a,vol,z});V+=vol}}return{A,V,og,eg}}
const m2t=a=>(a*M2).toFixed(1)+' m²',m3t=v=>(v*FT3).toFixed(1)+' m³';
function lrZoneNote(f,fl,z,vi,lang){if(fl!=='EG')return'';const s=voidStats(state.og[vi]);const v=s.eg.filter(x=>x.z&&x.z.id===z.id).reduce((a,x)=>a+x.vol,0);return v>0?(lang==='en'?` (incl. void +${m3t(v)})`:lang==='ta'?` (திறந்த பகுதி +${m3t(v)})`:` (inkl. Luftraum +${m3t(v)})`):''}

/* ---------- Decke über Luftraum / Treppenöffnung: Leuchten und Ventilatoren im EG ---------- */
function inOpening(x,y,v=curOG()){return openingsOf(v).some(o=>pip(o.P,x,y))}
function ceilTop(f,x,y){if(f===state.EG){const v=curOG();if(inOpening(x,y,v))return stH()+ceilZ(v,x,y)}return ceilZ(f,x,y)}
const hangsHere=(o,f)=>f===state.EG&&!o.pts&&o.x!=null&&(o.t==='fan'||o.mount==='ceil'||o.mount==='pend')&&inOpening(o.x,o.y);
function hangOf(o,f){return o.hang!=null?+o.hang:Math.max(.1,ceilZ(f,o.x,o.y)-(+o.z||0))}
function lzOf(o,f){if(!hangsHere(o,f))return +o.z||0;return ceilTop(f,o.x,o.y)-hangOf(o,f)}
function hangRow(o){const f=cur();if(!hangsHere(o,f))return'';const ct=ceilTop(f,o.x,o.y),z=lzOf(o,f);return row('Pendellänge',inp('hang',fmtL(hangOf(o,f)),'data-hang'))+`<p class="hint" style="margin:-3px 0 7px">Unter Luftraum / Treppenöffnung in «${esc(curOG().name)}»: Decke auf ${fmtLB(ct)}, hängt auf ${fmtLB(z)}. Die Höhe folgt beim Variantenwechsel der jeweiligen Decke.</p>`}

/* ---------- Geländer an freien Kanten von Treppenöffnungen und Luftraum (OG) ---------- */
function openRails(v){const OP=openingsOf(v),out=[],walls=v.walls||[],rooms=v.rooms||[],EX=OP.filter(o=>o.kind==='stair').map(o=>{const g=stairGeo(o.it);return{p:stW(o.it,g.E),r:g.lw/2+.3}});
 OP.forEach((op,oi)=>{const P=op.P,n=P.length;if(n<3)return;let def;
  if(op.kind==='void')def={t:op.o.rt||'glasswood',h:+op.o.rh||RAILH};else def={t:stORail(op.it),h:RAILH};
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,mx0=(a[0]+b[0])/2,my0=(a[1]+b[1])/2;let nx=uy,ny=-ux;if(pip(P,mx0+nx*.05,my0+ny*.05)){nx=-nx;ny=-ny}
   const E=op.kind==='void'?((op.o.edges||[])[i]||{}):{},mode=E.m||'auto',t=E.t||def.t,hh=+E.h||def.h;if(mode==='off'||t==='none')continue;
   const N=Math.max(1,Math.ceil(L/.25)),runs=[];let run=null;
   for(let q=0;q<N;q++){const s0=q*L/N,s1=(q+1)*L/N,mx=a[0]+ux*(s0+s1)/2,my=a[1]+uy*(s0+s1)/2,ox=mx+nx*.35,oy=my+ny*.35;let ok=!OP.some((o2,j)=>j!==oi&&(pip(o2.P,ox,oy)||pip(o2.P,mx,my)));
    if(ok&&mode!=='on'){if(walls.some(w=>distSeg(mx,my,[w.x1,w.y1],[w.x2,w.y2])<=w.t/2+.2))ok=false;else if(!rooms.some(r=>pip(r.pts,ox,oy)))ok=false;else if(EX.some(x=>hyp(mx-x.p[0],my-x.p[1])<x.r))ok=false}
    if(ok&&mode==='on'&&EX.some(x=>hyp(mx-x.p[0],my-x.p[1])<x.r))ok=false;
    if(ok){if(run&&Math.abs(run.s1-s0)<1e-6)run.s1=s1;else{run={s0,s1};runs.push(run)}}}
   for(const r of runs)if(r.s1-r.s0>.2)out.push({a:[a[0]+ux*r.s0,a[1]+uy*r.s0],b:[a[0]+ux*r.s1,a[1]+uy*r.s1],t,h:hh,op:op.kind,id:op.id,edge:i,L:r.s1-r.s0})}});return out}
const RAILC={glasswood:['#7fb6cf','#9a6b3f'],glass:['#7fb6cf','#7fb6cf'],bars:['#374151','#374151'],wall:['#9ca3af','#9ca3af']};
function railsG(v,exp){let s='';for(const r of openRails(v)){const c=RAILC[r.t]||RAILC.glass,d=`M${n3(r.a[0])} ${n3(r.a[1])}L${n3(r.b[0])} ${n3(r.b[1])}`;s+=r.t==='wall'?`<path d="${d}" stroke="${c[0]}" stroke-width=".32" fill="none"/>`:r.t==='bars'?`<path d="${d}" stroke="${c[0]}" stroke-width=".1" fill="none" stroke-dasharray=".22 .12"/>`:`<path d="${d}" stroke="${c[0]}" stroke-width=".17" fill="none" opacity=".9"/><path d="${d}" stroke="${c[1]}" stroke-width=".06" fill="none"/>`}return `<g class="orail" pointer-events="none">${s}</g>`}
function railSeg(F,a,b,za,h,t,li,top){const L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.05||t==='none')return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy,ny=ux,Q=(s,d)=>[a[0]+ux*s+nx*d,a[1]+uy*s+ny*d],zt=za+h,
  bx=(s0,s1,d,z1,z2,c)=>{z2=top(z2);if(z2<=z1)return;addBox(F,[Q(s0,-d),Q(s1,-d),Q(s1,d),Q(s0,d)],z1,z2,c,li)};
 if(t==='wall'){bx(0,L,.2,za,zt,'#efece6');return}
 if(t==='bars'){bx(0,L,.06,zt-.12,zt,'#3f4650');const n=Math.max(1,Math.round(L/.45));for(let q=0;q<=n;q++){const s=Math.min(L-.03,Math.max(.03,q*L/n));bx(s-.03,s+.03,.03,za,zt-.12,'#3f4650')}return}
 const zb=top(zt-.14);if(zb>za+.1)F.push({p:[[...Q(0,0),za+.04],[...Q(L,0),za+.04],[...Q(L,0),zb],[...Q(0,0),zb]],n:[nx,ny,0],col:'#8fbcd2',lvl:li,pass:1,a:.4,two:1,frame:1});
 bx(0,L,t==='glasswood'?.13:.05,zt-.14,zt,t==='glasswood'?'#a8774a':'#9aa3a8');bx(0,L,.06,za,za+.1,'#8a8f96')}
function openFaces3D(F,v,z0,li,top){const rooms=v.rooms||[];for(const op of openingsOf(v)){const P=op.P;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;if(pip(P,mx+nx*.05,my+ny*.05)){nx=-nx;ny=-ny}
  if(!rooms.some(r=>pip(r.pts,mx+nx*.3,my+ny*.3)))continue;F.push({p:[[a[0],a[1],z0-.45],[b[0],b[1],z0-.45],[b[0],b[1],z0+.02],[a[0],a[1],z0+.02]],n:[-nx,-ny,0],col:'#dcd8cf',lvl:li,pass:0,a:1,two:1})}}
 for(const r of openRails(v))railSeg(F,r.a,r.b,z0+.02,r.h,r.t,li,top)}

/* ---------- Prüfung: Kennwerte, Prüfprofil, Konflikte in EG und allen OG-Varianten ---------- */
function stairCheck(it){const g=stairGeo(it),W=q=>stW(it,q),iss=[],H=stH(),SP=[...g.steps,...g.lands].map(s=>({p:s.p.map(W),z:s.z})),inSP=(x,y,m=.15)=>SP.some(s=>pip(s.p,x,y)&&edgeDist(s.p,x,y)>m);
 const EG=state.EG,egRooms=EG.rooms||[],nearWall=(walls,x,y,m=.1)=>walls.some(w=>distSeg(x,y,[w.x1,w.y1],[w.x2,w.y2])<w.t/2+m);
 for(const w of EG.walls){const L=hyp(w.x2-w.x1,w.y2-w.y1),n=Math.max(2,Math.ceil(L/.25));let hit=false;for(let q=0;q<=n&&!hit;q++){const x=w.x1+(w.x2-w.x1)*q/n,y=w.y1+(w.y2-w.y1)*q/n;if(inSP(x,y,w.t/2))hit=true}if(hit){iss.push(`EG: Treppe schneidet ${w.kind==='rail'?'eine Brüstung':'eine Wand'}`);break}}
 for(const op of EG.openings||[]){if(!['door','double'].includes(op.kind))continue;const w=EG.walls.find(q=>q.id===op.wall);if(!w)continue;const i=wI(w),s=op.side||1;let hit=false;for(let a=-.45;a<=.45&&!hit;a+=.15)for(let d=.15;d<=.95&&!hit;d+=.2){const t=op.pos+a*op.w,dd=s*(w.t/2+d*op.w);if(inSP(w.x1+i.ux*t+i.nx*dd,w.y1+i.uy*t+i.ny*dd,0))hit=true}if(hit)iss.push(`EG: Tür${op.label?' '+op.label:''} schlägt in die Treppe`)}
 for(const c of colsOf(false,EG))if(inSP(c.x,c.y,0)||SP.some(s=>edgeDist(s.p,c.x,c.y)<c.s/2&&pip(s.p,c.x,c.y))){iss.push('EG: Stütze steht in der Treppe');break}
 const pb=W([g.A[0]-g.sd[0]*1,g.A[1]-g.sd[1]*1]),low=SP.filter(s=>s.z-g.r-STWAIST<UDA.head/FTM);if(!egRooms.some(r=>pip(r.pts,pb[0],pb[1]))||nearWall(EG.walls,pb[0],pb[1])||low.some(s=>pip(s.p,pb[0],pb[1])))iss.push('EG: Antritt ohne freie Zugangsfläche');
 let head={v:1e9,k:null,vn:''};const lim=UDA.head/FTM;const pe=W([g.E[0]+g.ed[0]*1,g.E[1]+g.ed[1]*1]),own=stairOpenW(it);
 state.og.forEach(v=>{const OP=openingsOf(v),vn=v.name;
  if(!v.rooms.some(r=>pip(r.pts,pe[0],pe[1]))||OP.some(o=>pip(o.P,pe[0],pe[1]))||nearWall(v.walls,pe[0],pe[1]))iss.push(`OG «${vn}»: Austritt nicht auf begehbarer Fläche`);
  for(const w of v.walls){if(w.kind==='rail')continue;const L=hyp(w.x2-w.x1,w.y2-w.y1),n=Math.max(2,Math.ceil(L/.25));let hit=false;for(let q=0;q<=n&&!hit;q++){const x=w.x1+(w.x2-w.x1)*q/n,y=w.y1+(w.y2-w.y1)*q/n;if(pip(own,x,y)&&edgeDist(own,x,y)>w.t/2+.05)hit=true}if(hit){iss.push(`OG «${vn}»: Wand steht in der Treppenöffnung`);break}}
  for(const c of colsOf(true,v))if(pip(own,c.x,c.y)&&edgeDist(own,c.x,c.y)>.05){iss.push(`OG «${vn}»: Stütze steht in der Treppenöffnung`);break}
  const all=[...g.steps.map((s,i)=>({...s,k:i+1})),...g.lands.map(s=>({...s,k:'P'}))];
  for(const s of all){const pts=[s.c];const ps=s.p;for(const q of ps)pts.push([(q[0]+s.c[0])/2,(q[1]+s.c[1])/2]);
   for(const q of pts){const Pw=W(q);let cl=OP.some(o=>pip(o.P,Pw[0],Pw[1]))?1e9:H-SLABT-s.z;for(const u of all){const zu=u.z-g.r-STWAIST;if(zu>s.z+.2&&pip(u.p,q[0],q[1]))cl=Math.min(cl,zu-s.z)}if(cl<head.v)head={v:cl,k:s.k,vn}}}});
 const lwM=g.lw*FTM,riseM=g.r*FTM,trM=g.tread*FTM,hd=head.v>1e8?null:head.v*FTM,comf=2*riseM+trM;
 const uda=[{n:`Lichte Höhe ≥ ${UDA.head.toFixed(2)} m`,v:hd==null?'frei (ganz unter Öffnung)':hd.toFixed(2)+' m'+(head.k!=null?` · ${head.k==='P'?'Podest':'Stufe '+head.k}${state.og.length>1?' · '+head.vn:''}`:''),ok:hd==null||hd>=UDA.head-1e-6},{n:`Laufbreite ≥ ${UDA.width*100} cm`,v:(lwM*100).toFixed(0)+' cm',ok:lwM>=UDA.width-1e-6},{n:`Steigung ≤ ${(UDA.rise*100).toFixed(1)} cm`,v:(riseM*100).toFixed(1)+' cm',ok:riseM<=UDA.rise+1e-6},{n:`Auftritt ≥ ${UDA.tread*100} cm${it.type==='stairS'?' (Lauflinie)':''}`,v:(trM*100).toFixed(1)+' cm',ok:trM>=UDA.tread-1e-6}];
 return{g,R:g.R,riseM,trM,lwM,hd,head,comf,comfOk:comf>=STCOMF[0]&&comf<=STCOMF[1],uda,udaOk:uda.every(x=>x.ok),iss}}

/* ---------- Plan ---------- */
function stairPlan(it,og){const g=stairGeo(it),L=LRT[RL]||LRT.de,fz=.58,pth=P=>'M'+P.map(q=>n3(q[0])+' '+n3(q[1])).join('L')+'Z',pl=P=>'M'+P.map(q=>n3(q[0])+' '+n3(q[1])).join('L');let s='';
 const tx=(q,t,sz=fz,c='')=>`<text x="${n3(q[0])}" y="${n3(q[1]+sz*.35)}" class="tx${c}" font-size="${n3(sz)}" text-anchor="middle" pointer-events="none">${esc(t)}</text>`;
 if(og){s+=`<path d="${pth(g.open)}" fill="url(#${RP}hatch)" class="vd"/>`;for(const q of[...g.steps,...g.lands])s+=`<path d="${pth(q.p)}" class="vl" fill="none"/>`;if(g.col)s+=`<circle r="${n3(g.col.ri)}" class="vl" fill="none"/>`;
  s+=`<path d="${pl(g.wl)}" class="vl" fill="none" stroke-dasharray=".3 .2"/>`;const e=g.E;s+=tx([e[0]+g.ed[0]*.9,e[1]+g.ed[1]*.9],L.dn,.55,' tb halo')+tx([e[0]+g.ed[0]*.9,e[1]+g.ed[1]*.9+.65],L.aus,.42,' halo');return s}
 const cutK=g.steps.findIndex(q=>q.z>STCUT);
 for(const l of g.lands)s+=`<path d="${pth(l.p)}" class="fb"/>`+tx(l.c,L.pod,.5);
 g.steps.forEach((q,i)=>{s+=cutK>=0&&i>cutK?`<path d="${pth(q.p)}" class="fb" stroke-dasharray=".25 .15" fill-opacity=".45"/>`:`<path d="${pth(q.p)}" class="fb"/>`});
 if(g.col)s+=`<circle r="${n3(g.col.ri)}" fill="#9ca3af" stroke="#555" stroke-width=".05"/>`;
 if(cutK>=0){const q=g.steps[cutK],nx=g.steps[cutK+1]||q,dx=nx.c[0]-q.c[0],dy=nx.c[1]-q.c[1],dl=hyp(dx,dy)||1,px=-dy/dl,py=dx/dl,hw=g.lw/2+.15,c=q.c;s+=`<path d="M${n3(c[0]-px*hw)} ${n3(c[1]-py*hw)}L${n3(c[0]-px*.2+dx/dl*.25)} ${n3(c[1]-py*.2+dy/dl*.25)}L${n3(c[0]+px*.2-dx/dl*.25)} ${n3(c[1]+py*.2-dy/dl*.25)}L${n3(c[0]+px*hw)} ${n3(c[1]+py*hw)}" stroke="#111" stroke-width=".07" fill="none"/>`}
 s+=`<path d="${pl(g.wl)}" class="ar" marker-end="url(#${RP}ah)"/><circle cx="${n3(g.A[0])}" cy="${n3(g.A[1])}" r=".2" fill="#111"/>`;
 const pp=[-g.sd[1],g.sd[0]],ms=g.steps[Math.floor(g.steps.length/2)],md=g.steps[Math.floor(g.steps.length/2)+1]||ms,mv=[md.c[0]-ms.c[0],md.c[1]-ms.c[1]],ml=hyp(mv[0],mv[1])||1;
 if(g.col){const rw=hyp(g.A[0],g.A[1])||1,ro=Math.min(+it.w,+it.h)/2,sc=(f,q)=>[q[0]*f,q[1]*f];s+=tx(sc((ro+.55)/rw,g.A),L.ant,.42,' halo')+tx(sc((ro-.6)/rw,g.A),L.up,.5,' tb halo')+tx(sc((g.col.ri+.75)/rw,g.E),L.aus,.42,' halo')}
 else s+=tx([g.A[0]+g.sd[0]*1.1+pp[0]*.55,g.A[1]+g.sd[1]*1.1+pp[1]*.55],L.up,.55,' tb halo')+tx([g.A[0]-g.sd[0]*.8,g.A[1]-g.sd[1]*.8],L.ant,.42,' halo')+tx([g.E[0]+g.ed[0]*.8,g.E[1]+g.ed[1]*.8],L.aus,.42,' halo');
 s+=tx([ms.c[0]-mv[1]/ml*.6,ms.c[1]+mv[0]/ml*.6],`${g.R} × ${(g.r*FTM*100).toFixed(1)} / ${(g.tread*FTM*100).toFixed(1)}`,.42,' halo');
 return s}
function stairWarnG(f,k){if(f!==state.EG)return'';let s='';for(const it of f.items){if(!isStair(it))continue;const C=stairCheck(it);if(!C.iss.length&&C.udaOk)continue;const r=Math.max(.5,9*k),[mx,my]=stW(it,[Math.min(+it.w,+it.h)*0+(+it.w/2-r*1.3),-(+it.h/2)+r*1.3]);s+=`<g pointer-events="none"><circle cx="${n3(mx)}" cy="${n3(my)}" r="${n3(r)}" fill="#dc2626" opacity=".9"/><text x="${n3(mx)}" y="${n3(my+r*.38)}" font-size="${n3(r*1.2)}" text-anchor="middle" fill="#fff" font-weight="700">!</text></g>`}return s}
/* Luftraum im OG (bedienbar) und Umriss «Luftraum darüber» im EG (für Maus und Touch durchlässig) */
function vdG(f,k,O={}){const exp=!!O.exp,P=O.pid||RP,L=LRT[O.lang||'de']||LRT.de,fs=exp?.62:Math.min(.75,Math.max(.36,11*k));let s='';
 for(const o of vlist(f)){if(!o.pts||o.pts.length<3)continue;const pts=o.pts.map(q=>n3(q[0])+','+n3(q[1])).join(' '),b=bbox(o.pts),sel=!exp&&S.sel?.k==='void'&&S.sel.id===o.id,cid=`${P}vc_${o.id}`,c=[(b[0]+b[2])/2,(b[1]+b[3])/2],lp=labelPt(o.pts);
  s+=`<g ${exp?'':`data-k="void" data-id="${o.id}" style="cursor:pointer"`}><clipPath id="${cid}"><polygon points="${pts}"/></clipPath><polygon points="${pts}" fill="#f8fafc" fill-opacity=".72" stroke="${sel?'#2563eb':'#334155'}" stroke-width="${exp?.07:n3((sel?2.4:1.4)*k)}" stroke-dasharray="${exp?'.35 .18':n3(7*k)+' '+n3(4*k)}"/><path d="M${n3(b[0])} ${n3(b[1])}L${n3(b[2])} ${n3(b[3])}M${n3(b[2])} ${n3(b[1])}L${n3(b[0])} ${n3(b[3])}" stroke="#475569" stroke-width="${exp?.04:n3(1*k)}" clip-path="url(#${cid})" fill="none"/>`+
   `<text x="${n3(lp.x)}" y="${n3(lp.y)}" class="tx tb halo" font-size="${n3(fs)}" text-anchor="middle" pointer-events="none">${esc(L.v)}${o.code?' '+esc(o.code):''}</text><text x="${n3(lp.x)}" y="${n3(lp.y+fs*1.15)}" class="tx halo" font-size="${n3(fs*.82)}" text-anchor="middle" pointer-events="none">${(area(o.pts)*M2).toFixed(1)} m²</text></g>`}
 if(!exp&&S.vdpoly&&S.vdpoly.length&&S.cursor){const c=[S.cursor.x,S.cursor.y],Q=(S.opt.vdm||'rect')==='rect'?(a=>[[a[0],a[1]],[c[0],a[1]],c,[a[0],c[1]]])(S.vdpoly[0]):[...S.vdpoly,c];s+=`<path d="M${Q.map(q=>n3(q[0])+' '+n3(q[1])).join('L')}${(S.opt.vdm||'rect')==='rect'?'Z':''}" stroke="#2563eb" stroke-width="${n3(2*k)}" stroke-dasharray="${n3(6*k)} ${n3(3*k)}" fill="#2563eb" fill-opacity=".06" pointer-events="none"/>`}
 return s}
function vdBelowG(v,k,O={}){const exp=!!O.exp,L=LRT[O.lang||'de']||LRT.de,fs=exp?.55:Math.min(.65,Math.max(.32,10*k));let s='';for(const o of vlist(v)){if(!o.pts||o.pts.length<3)continue;const lp=labelPt(o.pts);s+=`<polygon points="${o.pts.map(q=>n3(q[0])+','+n3(q[1])).join(' ')}" fill="none" stroke="#475569" stroke-width="${exp?.06:n3(1.4*k)}" stroke-dasharray="${exp?'.5 .25':n3(9*k)+' '+n3(5*k)}"/><text x="${n3(lp.x)}" y="${n3(lp.y)}" class="tx halo" font-size="${n3(fs)}" text-anchor="middle" font-style="italic">${esc(L.a)}</text>`}
 return s?`<g class="lrbelow" pointer-events="none" style="pointer-events:none">${s}</g>`:''}

/* ---------- 3D ---------- */
function stair3D(F,it,T,z0,top,li){const g=stairGeo(it),base=stBase(it),mat=it.mat||'concrete',mc=(SMAT[mat]||SMAT.concrete)[1],body=SMAT.concrete[1],r=g.r,P=p=>p.map(q=>T(q[0],q[1])),EGW=state.EG.walls;
 const blk=(p,zt,land)=>{const Wp=P(p);let za=base==='solid'?0:base==='slab'?Math.max(0,zt-r-STWAIST):base==='string'?zt-.15:zt-.25;if(land&&base!=='solid')za=Math.max(0,zt-.5);
  if(mat==='concrete'||zt-za<.15)addBox(F,Wp,z0+za,top(z0+zt),mc,li);else{addBox(F,Wp,z0+za,top(z0+zt-.08),body,li);addBox(F,Wp,z0+zt-.08,top(z0+zt),mc,li)}};
 for(const s of g.steps)blk(s.p,s.z,false);for(const l of g.lands)blk(l.p,l.z,true);
 if(g.col){const n=12,C=[];for(let q=0;q<n;q++){const a=q/n*Math.PI*2;C.push([Math.cos(a)*g.col.ri,Math.sin(a)*g.col.ri])}addBox(F,P(C),z0,top(z0+stH()),'#c9c5bd',li)}
 const rt=stRail(it),wallNear=(x,y)=>EGW.some(w=>distSeg(x,y,[w.x1,w.y1],[w.x2,w.y2])<w.t/2+.35);
 const all=[...g.steps.map((s,i)=>({s,i,land:false})),...g.lands.map(s=>({s,i:-1,land:true}))];
 for(const{s,i,land}of all){let dv=null;if(!land){const p0=(g.steps[i-1]||s).c,p1=(g.steps[i+1]||s).c;dv=[p1[0]-p0[0],p1[1]-p0[1]]}const sl=s.s||[];
  sl.forEach((sg,qi)=>{let A0=sg[0],B0=sg[1];if(dv&&!g.col&&((B0[0]-A0[0])*dv[0]+(B0[1]-A0[1])*dv[1])<0)[A0,B0]=[B0,A0];const a=T(A0[0],A0[1]),b=T(B0[0],B0[1]);if(wallNear((a[0]+b[0])/2,(a[1]+b[1])/2))return;
   if(base==='string'){const L=hyp(b[0]-a[0],b[1]-a[1]);if(L>.05){const ux=(b[0]-a[0])/L*.07,uy=(b[1]-a[1])/L*.07;addBox(F,[[a[0]-uy,a[1]+ux],[b[0]-uy,b[1]+ux],[b[0]+uy,b[1]-ux],[a[0]+uy,a[1]-ux]],z0+Math.max(0,s.z-1.1),top(z0+s.z+.12),'#6b7280',li)}}
   if(rt==='none')return;let zf,zb;if(land)zf=zb=s.z+3;else if(g.col){zf=s.z-r/2+r*qi/sl.length+3;zb=zf+r/sl.length}else{zf=s.z-r/2+3;zb=s.z+r/2+3}railSlope(F,a,b,z0+s.z,z0+zf,z0+zb,rt,li,top)})}}
function railSlope(F,a,b,za,zf,zb,t,li,top){const L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.05||t==='none')return;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy,ny=ux;zf=top(zf);zb=top(zb);if(Math.max(zf,zb)<=za+.1)return;
 if(t==='wall'){addBox(F,[[a[0]-nx*.2,a[1]-ny*.2],[b[0]-nx*.2,b[1]-ny*.2],[b[0]+nx*.2,b[1]+ny*.2],[a[0]+nx*.2,a[1]+ny*.2]],za-.5,Math.min(zf,zb),'#efece6',li);return}
 if(t==='glass'||t==='glasswood')F.push({p:[[a[0],a[1],za+.04],[b[0],b[1],za+.04],[b[0],b[1],zb-.14],[a[0],a[1],zf-.14]],n:[nx,ny,0],col:'#8fbcd2',lvl:li,pass:1,a:.4,two:1,frame:1});
 const w=t==='glasswood'?.13:t==='bars'?.06:.05,c=t==='glasswood'?'#a8774a':t==='bars'?'#3f4650':'#9aa3a8';
 F.push({p:[[a[0]+nx*w/2,a[1]+ny*w/2,zf],[b[0]+nx*w/2,b[1]+ny*w/2,zb],[b[0]-nx*w/2,b[1]-ny*w/2,zb],[a[0]-nx*w/2,a[1]-ny*w/2,zf]],n:[0,0,1],col:c,lvl:li,pass:0,a:1,two:1});
 F.push({p:[[a[0],a[1],zf-.13],[b[0],b[1],zb-.13],[b[0],b[1],zb],[a[0],a[1],zf]],n:[nx,ny,0],col:c,lvl:li,pass:0,a:1,two:1});
 if(t==='bars'){const n=Math.max(1,Math.round(L/.45));for(let q=0;q<=n;q++){const s=Math.min(L-.03,Math.max(.03,q*L/n)),zt=zf+(zb-zf)*s/L,x=a[0]+ux*s,y=a[1]+uy*s;addBox(F,[[x-.03,y-.03],[x+.03,y-.03],[x+.03,y+.03],[x-.03,y+.03]],za,zt-.1,'#3f4650',li)}}}

/* ---------- Werkzeuge ---------- */
function stairNew(t,x,y){const{R}=stRise(),tr=.28/FTM,o={id:uid('i'),type:t,x:n3(x),y:n3(y),rot:0,label:'',v51:true,base:'slab',mat:'concrete',rail:'glasswood',ort:'glasswood'};
 if(t==='stair1')Object.assign(o,{w:3,h:n3((R-1)*tr)});else if(t==='stairL'){const run=(R-2)*tr;Object.assign(o,{lw:3,w:n3(3+run/2),h:n3(3+run/2),dir:'l'})}else if(t==='stair')Object.assign(o,{w:n3(3.05+Math.ceil((R-2)/2)*tr),h:6,dir:'r',ld:3.05});else Object.assign(o,{w:7.874,h:7.874,ang:375,pa:60,dir:'r',rc:.45});return o}
function stairRetype(o,t){const n=stairNew(t,o.x,o.y);for(const k of['w','h','lw','ld','ang','pa','rc','opCut','dir'])delete o[k];Object.assign(o,{type:t,w:n.w,h:n.h},Object.fromEntries(['lw','ld','ang','pa','rc','dir'].filter(k=>n[k]!=null).map(k=>[k,n[k]])));o.v51=true}
function stDown(p,e){if(S.floor!=='EG'){setFloor('EG');toast('Treppen stehen im Erdgeschoss und gelten für alle OG-Varianten');return}
 const f=state.EG,h=e.target.closest('[data-h]'),el=e.target.closest('[data-k="item"]');
 if(h&&S.sel?.k==='item'&&isStair(selObj())){begin();drag={mode:'handle',h:h.dataset.h,p0:p,o0:clone(selObj()),conn:null};return}
 if(el){const it=f.items.find(i=>i.id===el.dataset.id);if(isStair(it)){S.sel={k:'item',id:it.id};begin();drag={mode:'move',p0:p,o0:clone(it),conn:null};renderPanel();render2D();return}}
 const q=snapPt(p);change(()=>{const it=stairNew(S.opt.stt||'stairS',q.x,q.y);f.items.push(it);S.sel={k:'item',id:it.id}});toast((STP[S.opt.stt||'stairS']||{}).n+' gesetzt – ziehen verschiebt, R dreht')}
function vdCode(f){let m=0;for(const o of vlist(f)){const x=/LR(\d+)$/.exec(o.code||'');if(x)m=Math.max(m,+x[1])}return 'OG-LR'+String(m+1).padStart(2,'0')}
function vdDown(p,e){if(S.floor!=='OG'){setFloor('OG');toast('Luftraum wird im Obergeschoss gezeichnet (gilt für diese Variante)');return}
 const f=cur(),m=S.opt.vdm||'rect',el=e.target.closest('[data-k="void"]'),h=e.target.closest('[data-h]');
 if(m==='sel'){if(h&&S.sel?.k==='void'&&selObj()){begin();drag={mode:'handle',h:h.dataset.h,p0:p,o0:clone(selObj()),conn:null};return}
  if(el){S.sel={k:'void',id:el.dataset.id};const o=selObj();if(o){begin();drag={mode:'move',p0:p,o0:clone(o),conn:null}}}else S.sel=null;renderPanel();render2D();return}
 const q=snapPt(p);
 if(m==='rect'){if(!S.vdpoly){S.vdpoly=[[n3(q.x),n3(q.y)]];render2D();return}const a=S.vdpoly[0];S.vdpoly=null;if(Math.abs(q.x-a[0])<.5||Math.abs(q.y-a[1])<.5){render2D();toast('Rechteck zu klein');return}vdAdd([[a[0],a[1]],[n3(q.x),a[1]],[n3(q.x),n3(q.y)],[a[0],n3(q.y)]]);return}
 if(!S.vdpoly)S.vdpoly=[];const P=S.vdpoly;if(P.length>2&&hyp(q.x-P[0][0],q.y-P[0][1])<Math.max(.4,8/view.s))return vdFinish();const last=P.at(-1);if(last&&hyp(q.x-last[0],q.y-last[1])<.05)return vdFinish();P.push([n3(q.x),n3(q.y)]);render2D()}
function vdFinish(){const P=(S.vdpoly||[]).filter((q,i,a)=>!i||hyp(q[0]-a[i-1][0],q[1]-a[i-1][1])>.05);S.vdpoly=null;if(P.length<3||area(P)<1){render2D();return}vdAdd(P)}
function vdAdd(P){const f=cur();change(()=>{const o={id:uid('lr'),code:vdCode(f),name:'Galerie',pts:P,rt:S.opt.vdrt||'glasswood',rh:+S.opt.vdrh||RAILH,edges:[]};voidsOf(f).push(o);S.sel={k:'void',id:o.id}});S.opt.vdm='sel';toast('Luftraum angelegt – Geländer an freien Kanten automatisch')}
const STT=[['stair1','Gerade'],['stairL','L mit Podest'],['stair','U mit Podest'],['stairS','Spindel (Beton)']];
function stairsToolOpts(){const o=S.opt;if(!o.stt)o.stt='stairS';const L=state.EG.items.filter(isStair);
 let h=`<div class="pal">${STT.map(([k,n])=>`<button data-stt="${k}" class="${o.stt===k?'on':''}">${n}</button>`).join('')}</div><p class="hint">Klick ins Erdgeschoss setzt die Treppe. Vorhandene Treppe anklicken und ziehen verschiebt sie, Taste R dreht, die Griffe ändern die Grösse. Die Treppe gehört zum EG und gilt für alle OG-Varianten; Austritt, Treppenöffnung und Kopfhöhe werden in jeder Variante geprüft.</p>`;
 h+=`<h3>Treppen im EG</h3>`+(L.length?`<table class="rl">${L.map(it=>{const C=stairCheck(it),n=C.iss.length+C.uda.filter(x=>!x.ok).length;return `<tr data-stsel="${it.id}" class="${S.sel?.id===it.id?'on':''}" style="cursor:pointer"><td>${esc((STP[it.type]||{}).n||'Treppe')}</td><td>${C.R} × ${(C.riseM*100).toFixed(1)} / ${(C.trM*100).toFixed(1)} cm</td><td>${n?`<b style="color:#b91c1c">${n} Hinweis${n>1?'e':''}</b>`:'<b style="color:#15803d">ok</b>'}</td></tr>`}).join('')}</table>`:'<p class="hint">Noch keine Treppe.</p>');
 return sec('Treppe',h+`<p class="hint">Prüfprofil: ${esc(UDA.n)}. ${esc(UDA.src)}</p>`)}
function vdToolOpts(){const o=S.opt;if(!o.vdm)o.vdm='rect';const f=S.floor==='OG'?cur():curOG(),st2=voidStats(f);
 let h=`<div class="seg wrap" style="margin-bottom:8px">${[['rect','Rechteck'],['poly','Freie Form'],['sel','Auswählen / verschieben']].map(([k,n])=>`<button data-vdm="${k}" class="${o.vdm===k?'on':''}">${n}</button>`).join('')}</div>`;
 h+=`<p class="hint">${o.vdm==='rect'?'Zwei Ecken anklicken.':o.vdm==='poly'?'Eckpunkte klicken, Klick auf den Startpunkt, Doppelklick oder Enter schliesst.':'Luftraum anklicken und ziehen. Runde Griffe verschieben Ecken, eckige fügen eine Ecke ein.'} Der Luftraum gehört zur OG-Variante «${esc(f.name)}». Er darf die Treppenöffnung berühren oder überlappen; an der gemeinsamen Kante entsteht kein Geländer.</p>`;
 h+=row('Geländer neu',sel('rt',o.vdrt||'glasswood',Object.entries(RAILT),'data-vddef'))+row('Höhe',inp('rh',fmtL(+o.vdrh||RAILH),'data-vddef'));
 const L=vlist(f);h+=`<h3>Luftraum in dieser Variante</h3>`+(L.length?`<table class="rl">${L.map(v=>`<tr data-vdsel="${v.id}" class="${S.sel?.id===v.id?'on':''}" style="cursor:pointer"><td>${esc(v.code||'')}</td><td>${esc(v.name||'')}</td><td class="n">${(area(v.pts)*M2).toFixed(1)} m²</td></tr>`).join('')}</table><p class="hint">Entfallende OG-Bodenfläche ${m2t(st2.A)} · zusätzliches EG-Luftvolumen ${m3t(st2.V)}.</p>`:'<p class="hint">Noch kein Luftraum.</p>');
 return sec('Luftraum / Galerie',h)}
function stairProps(o){const C=stairCheck(o),g=C.g,t=o.type,B=EQB,len=k=>inp(k,fmtL(+o[k]||0),'data-stf'),ok=b=>b?'<b style="color:#15803d">✓</b>':'<b style="color:#b91c1c">✗</b>';
 let b=row('Typ',sel('type',t,Object.entries(STP).map(([k,v])=>[k,v.n]),'data-stf'));
 if(t==='stairS')b+=row('Durchmesser',inp('dia',fmtL(Math.min(o.w,o.h)),'data-stf'))+row('Drehwinkel °',`<input type="number" data-stf="ang" step="15" min="180" max="540" value="${+o.ang||375}">`)+row('Austrittspodest °',`<input type="number" data-stf="pa" step="15" min="30" max="180" value="${+o.pa||60}">`)+`<p class="hint" style="margin:-3px 0 7px">Der Austrittspodest ist der Teil der OG-Decke über den ersten Stufen; zu gross gewählt, wird die Kopfhöhe dort zu knapp.</p>`;
 else{b+=row(t==='stair1'?'Laufbreite':'Gesamtbreite',len('w'))+row(t==='stair1'?'Lauflänge':'Gesamttiefe',len('h'));if(t==='stairL')b+=row('Laufbreite',inp('lw',fmtL(g.lw),'data-stf'));if(t==='stair')b+=row('Podesttiefe',inp('ld',fmtL(+o.ld||3.05),'data-stf'))}
 if(t!=='stair1')b+=row('Drehrichtung',sel('dir',o.dir||(t==='stairL'?'l':'r'),[['r','rechts'],['l','links']],'data-stf'));
 if(t==='stair1')b+=row('Öffnung kürzen',len('opCut'))+`<p class="hint" style="margin:-3px 0 7px">vom Antritt her; die Kopfhöhe wird geprüft.</p>`;
 b+=row('Drehung',`<input type="number" data-pf="rot" step="15" value="${Math.round(o.rot)}">`)+row('Unterbau',sel('base',stBase(o),Object.entries(SBASE),'data-stf'))+row('Material',sel('mat',o.mat||'concrete',Object.entries(SMAT).map(([k,v])=>[k,v[0]]),'data-stf'))+row('Geländer Lauf',sel('rail',stRail(o),Object.entries(RAILT),'data-stf'))+row('Geländer Öffnung OG',sel('ort',stORail(o),Object.entries(RAILT),'data-stf'));
 b+=`<h3>Kennwerte</h3><table class="rl"><tr><td>Höhe FFB EG → FFB OG</td><td class="n">${fmtLB(stH())}</td></tr><tr><td>Steigungen</td><td class="n">${C.R} × ${(C.riseM*100).toFixed(1)} cm</td></tr><tr><td>Auftritt${t==='stairS'?' (Lauflinie)':''}</td><td class="n">${(C.trM*100).toFixed(1)} cm</td></tr><tr><td>Laufbreite</td><td class="n">${(C.lwM*100).toFixed(0)} cm</td></tr><tr><td>Schrittmass 2s + a</td><td class="n">${(C.comf*100).toFixed(1)} cm ${C.comfOk?ok(true):'<b style="color:#b45309">≈</b>'}</td></tr><tr><td>Kleinste Kopfhöhe</td><td class="n">${C.hd==null?'frei':C.hd.toFixed(2)+' m'}${C.hd!=null&&C.head.k!=null?` · ${C.head.k==='P'?'Podest':'Stufe '+C.head.k}`:''}</td></tr></table><p class="hint" style="margin-top:2px">Komfort (separat): Schrittmass ${STCOMF[0]*100}–${STCOMF[1]*100} cm.</p>`;
 b+=`<h3>Prüfprofil UDA</h3><table class="rl">${C.uda.map(x=>`<tr><td>${esc(x.n)}</td><td class="n">${esc(x.v)} ${ok(x.ok)}</td></tr>`).join('')}</table><p class="hint">${esc(UDA.src)}</p>`;
 b+=`<h3>Konflikte (EG und ${state.og.length} OG-Variante${state.og.length>1?'n':''})</h3>`+(C.iss.length?`<ul class="iss">${C.iss.map(x=>`<li style="color:#b91c1c">${esc(x)}</li>`).join('')}</ul>`:'<p class="hint">Keine Konflikte gefunden.</p>');
 b+=`<div class="btns">${B('rl','90° links')}${B('rr','90° rechts')}${B('stq','Frage an Architekt')}${B('dup','Duplizieren')}${B('del','Löschen','danger')}</div>`;return{h:(STP[t]||{}).n||'Treppe',b}}
function voidProps(o){const f=cur(),B=EQB,R=openRails(f).filter(r=>r.op==='void'&&r.id===o.id),st2=voidStats(f);const n=o.pts.length,so=stairOpenings();
 let b=row('Kennung',inp('code',o.code||'','data-vdf'))+row('Bezeichnung',inp('name',o.name||'','data-vdf'))+row('Fläche',`${(area(o.pts)*M2).toFixed(2)} m²`)+row('Geländer',sel('rt',o.rt||'glasswood',Object.entries(RAILT),'data-vdf'))+row('Höhe',inp('rh',fmtL(+o.rh||RAILH),'data-vdf'));
 b+=`<h3>Kanten</h3>${o.pts.map((a,i)=>{const c=o.pts[(i+1)%n],E=(o.edges||[])[i]||{},rl=R.filter(r=>r.edge===i).reduce((s,r)=>s+r.L,0);return `<div style="margin:0 0 8px"><div style="font-size:13px;margin-bottom:3px"><b>Kante ${i+1}</b> · ${(hyp(c[0]-a[0],c[1]-a[1])*FTM).toFixed(2)} m · Geländer ${(rl*FTM).toFixed(2)} m</div><div style="display:grid;grid-template-columns:1fr 1.5fr .9fr;gap:4px">${sel(i+':m',E.m||'auto',[['auto','auto'],['on','immer'],['off','kein']],'data-vde')}${sel(i+':t',E.t||'',[['','Standard'],...Object.entries(RAILT).filter(([k])=>k!=='none')],'data-vde')}${inp(i+':h',E.h?fmtL(+E.h):'','data-vde').replace('<input ','<input placeholder="Höhe" ')}</div></div>`}).join('')}`;
 b+=`<p class="hint">auto: Geländer nur an freien Kanten – nicht entlang von Wänden, nicht zur Treppenöffnung oder zu einem anderen Luftraum, nicht am Treppenaustritt.</p>`;
 const ov=so.filter(s=>ovA(o.pts,[s.P])>.05||o.pts.some((q,i)=>edgeDist(s.P,q[0],q[1])<.05));if(ov.length)b+=`<p class="hint" style="color:#0f766e">Verbunden mit Treppenöffnung – die gemeinsame Fläche wird nur einmal abgezogen, an der gemeinsamen Kante entsteht kein Geländer.</p>`;
 const me=st2;b+=`<h3>Flächen und Volumen («${esc(f.name)}»)</h3><table class="rl">${me.og.map(x=>`<tr><td>OG ${esc(x.r.name)}</td><td class="n">−${m2t(x.a)}</td></tr>`).join('')}${me.eg.map(x=>`<tr><td>EG ${esc(x.r.name)}${x.z?' · Zone '+esc(x.z.name||x.z.code||''):''}</td><td class="n">+${m3t(x.vol)}</td></tr>`).join('')}<tr><td><b>Entfallende OG-Bodenfläche</b></td><td class="n"><b>${m2t(st2.A)}</b></td></tr><tr><td><b>Zusätzliches EG-Luftvolumen</b></td><td class="n"><b>${m3t(st2.V)}</b></td></tr></table><p class="hint">Werte gelten für alle Lufträume dieser Variante. Das Volumen zählt einmal zum EG-Raum darunter und damit zu dessen Kühlzone.</p>`;
 const warn=[];for(const w of f.walls){if(w.kind==='rail')continue;const L=hyp(w.x2-w.x1,w.y2-w.y1),k=Math.max(2,Math.ceil(L/.25));for(let q=0;q<=k;q++){const x=w.x1+(w.x2-w.x1)*q/k,y=w.y1+(w.y2-w.y1)*q/k;if(pip(o.pts,x,y)&&edgeDist(o.pts,x,y)>w.t/2+.05){warn.push('OG-Wand steht im Luftraum');break}}if(warn.length)break}
 for(const c of colsOf(true,f))if(pip(o.pts,c.x,c.y)&&edgeDist(o.pts,c.x,c.y)>.05){warn.push('Stütze steht im Luftraum');break}
 for(const w of f.walls){if(w.kind!=='rail')continue;const L=hyp(w.x2-w.x1,w.y2-w.y1),k=Math.max(2,Math.ceil(L/.25));let c=0;for(let q=0;q<=k;q++){const x=w.x1+(w.x2-w.x1)*q/k,y=w.y1+(w.y2-w.y1)*q/k;if(pip(o.pts,x,y)&&edgeDist(o.pts,x,y)>.2)c++}if(c>k*.3){warn.push('Gezeichnete Brüstung liegt im Luftraum (z. B. bisheriges Geländer an der Treppenöffnung) – im Plan prüfen bzw. löschen');break}}
 if(warn.length)b+=`<ul class="iss">${warn.map(x=>`<li style="color:#b91c1c">${esc(x)}</li>`).join('')}</ul>`;
 b+=`<p class="hint">Bauzustand offen: Öffnung durch Architekt und Tragwerksplaner beurteilen lassen (Randträger, Bewehrung, Auflager).</p><div class="btns">${B('vdq','Frage an Architekt')}${B('del','Löschen','danger')}</div>`;return{h:`${esc(o.code||'')} · Luftraum`,b}}
function v51Question(kind,o){const fl=kind==='void'?'OG':'EG',v=curOG();let id,n;change(()=>{n=qsAll().reduce((m,q)=>Math.max(m,q.n),0)+1;let text,x,y;
  if(kind==='void'){const b=bbox(o.pts);x=n3((b[0]+b[2])/2);y=n3((b[1]+b[3])/2);text=`Deckenöffnung ${o.code||''} «${o.name||'Galerie'}» im OG (Variante «${v.name}»): ${((b[2]-b[0])*FTM).toFixed(2)} × ${((b[3]-b[1])*FTM).toFixed(2)} m, Fläche ${(area(o.pts)*M2).toFixed(2)} m². Bauzustand offen. Bitte Randträger/Unterzüge, Bewehrung und Auflager prüfen und Geländerhöhe bestätigen. Vermasster Planausschnitt im Übergabepaket.`}
  else{const C=stairCheck(o),b=bbox(stairOpenW(o));x=n3(o.x);y=n3(o.y);text=`${(STP[o.type]||{}).n}: ${C.R} Steigungen × ${(C.riseM*100).toFixed(1)} cm, Auftritt ${(C.trM*100).toFixed(1)} cm, Laufbreite ${(C.lwM*100).toFixed(0)} cm. Treppenöffnung ${((b[2]-b[0])*FTM).toFixed(2)} × ${((b[3]-b[1])*FTM).toFixed(2)} m. Bitte Lage, Treppenöffnung und Prüfprofil (UDA) für das Projekt bestätigen. Vermasster Planausschnitt im Übergabepaket.`}
  const q={id:uid('q'),n,fl,vid:fl==='OG'?vidOf(v):'',x,y,text,status:'open',answer:'',date:isoDate(),ref:{k:kind,id:o.id}};qsAll().push(q);id=q.id});toast(`Frage Nr. ${n} erstellt`)}
/* Vermasster Planausschnitt für Fragen mit Bezug (Luftraum, Treppe) */
function rayHit(o,d,walls,cols){let best=null;for(const w of walls){const ex=w.x2-w.x1,ey=w.y2-w.y1,den=d[0]*ey-d[1]*ex;if(Math.abs(den)<1e-9)continue;const t=((w.x1-o[0])*ey-(w.y1-o[1])*ex)/den,u=((w.x1-o[0])*d[1]-(w.y1-o[1])*d[0])/den;if(t>.05&&u>=-.01&&u<=1.01){const L=hyp(ex,ey),cs=Math.abs((d[0]*ey-d[1]*ex)/L),tt=t-w.t/2/Math.max(.2,cs);if(tt>.02&&(!best||tt<best.t))best={t:tt,k:'Wand'}}}
 for(const c of cols){const h=c.s/2;let t0=-1e9,t1=1e9;for(const ax of[0,1]){const lo=(ax?c.y:c.x)-h,hi=(ax?c.y:c.x)+h;if(Math.abs(d[ax])<1e-9){if(o[ax]<lo||o[ax]>hi){t0=1e9;break}continue}let a=(lo-o[ax])/d[ax],b=(hi-o[ax])/d[ax];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}if(t0<=t1&&t0>.02&&(!best||t0<best.t))best={t:t0,k:'Stütze'}}return best&&best.t<25?best:null}
function dimLine(a,b,off,txt){const L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.3)return'';const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy*off,ny=ux*off,A=[a[0]+nx,a[1]+ny],Bp=[b[0]+nx,b[1]+ny],m=[(A[0]+Bp[0])/2,(A[1]+Bp[1])/2];let an=Math.atan2(uy,ux)*180/Math.PI;if(an>90.1||an<=-89.9)an+=180;
 return `<path d="M${n3(a[0])} ${n3(a[1])}L${n3(A[0])} ${n3(A[1])}M${n3(b[0])} ${n3(b[1])}L${n3(Bp[0])} ${n3(Bp[1])}M${n3(A[0])} ${n3(A[1])}L${n3(Bp[0])} ${n3(Bp[1])}" stroke="#c2410c" stroke-width=".045" fill="none"/><path d="M${n3(A[0]-ux*.15-uy*.15)} ${n3(A[1]-uy*.15+ux*.15)}l${n3(ux*.3+uy*.3)} ${n3(uy*.3-ux*.3)}M${n3(Bp[0]-ux*.15-uy*.15)} ${n3(Bp[1]-uy*.15+ux*.15)}l${n3(ux*.3+uy*.3)} ${n3(uy*.3-ux*.3)}" stroke="#c2410c" stroke-width=".06"/><text x="${n3(m[0])}" y="${n3(m[1])}" dy="-.12" class="tx tb" font-size=".5" fill="#9a3412" text-anchor="middle" transform="rotate(${n3(an)} ${n3(m[0])} ${n3(m[1])})">${esc(txt)}</text>`}
function refDims(P,walls,cols){let s='';const n=P.length,sg=Math.sign(sA2(P))||1;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=hyp(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let off=.9;if(pip(P,mx-uy*.05,my+ux*.05))off=-.9;s+=dimLine(a,b,off,(L*FTM).toFixed(2)+' m')}
 const bb=bbox(P),c=[(bb[0]+bb[2])/2,(bb[1]+bb[3])/2];for(const[d,o]of[[[-1,0],[bb[0],c[1]+.6]],[[1,0],[bb[2],c[1]-.6]],[[0,-1],[c[0]+.6,bb[1]]],[[0,1],[c[0]-.6,bb[3]]]]){const h=rayHit(o,d,walls,cols);if(!h)continue;const e=[o[0]+d[0]*h.t,o[1]+d[1]*h.t];s+=`<path d="M${n3(o[0])} ${n3(o[1])}L${n3(e[0])} ${n3(e[1])}" stroke="#c2410c" stroke-width=".045" stroke-dasharray=".2 .12"/><circle cx="${n3(e[0])}" cy="${n3(e[1])}" r=".09" fill="#c2410c"/><text x="${n3((o[0]+e[0])/2)}" y="${n3((o[1]+e[1])/2-.15)}" class="tx tb halo" font-size=".48" fill="#9a3412" text-anchor="middle">${(h.t*FTM).toFixed(2)} m → ${h.k}</text>`}
 return `<g pointer-events="none">${s}</g>`}
function qRefPages(o,T,X){const out=[];for(const q of qsAll().slice().sort((a,b)=>a.n-b.n)){if(!q.ref)continue;let fl,vi,P,tit;
  if(q.ref.k==='void'){vi=state.og.findIndex(v=>vidOf(v)===q.vid);if(vi<0)continue;const lr=vlist(state.og[vi]).find(v=>v.id===q.ref.id);if(!lr)continue;fl='OG';P=lr.pts;tit=`${lr.code||''} · ${lr.name||''}`}
  else if(q.ref.k==='stair'){const it=state.EG.items.find(i=>i.id===q.ref.id);if(!it)continue;fl='EG';vi=o.vi;P=stairOpenW(it);tit=(STP[it.type]||{}).n}else continue;
  const v=state.og[vi],walls=fl==='OG'?v.walls:state.EG.walls,cols=colsOf(fl==='OG',fl==='OG'?v:state.EG),bb=bbox(P),m=7,b=[bb[0]-m,bb[1]-m,bb[2]+m,bb[3]+m],W=b[2]-b[0],H=b[3]-b[1],av=o.paper==='A3'?[277,260]:[180,175],den=[20,25,50,75,100,150,200].find(d=>W*304.8/d<=av[0]&&H*304.8/d<=av[1])||250,mm=304.8/den;
  const r=planSVG(fl,vi,{...o,furn:false,sb:false,extra:refDims(P,walls,cols)},b,mm,'qr'+q.n+'_');
  out.push(page({...o,scaleTxt:`${T.scale} 1:${den} (${o.paper})`},T,`${X.t} ${q.n} – ${tit}`,fl==='OG'?v.name:'',`<div class="pp">${r.svg}</div><div class="pb"><p><b>${esc(X.q)}:</b> ${esc(q.text||'')}</p></div>`,''))}return out}

/* ---------- Bedienfeld ---------- */
function v51Click(d,o){
 if(d.stt){S.opt.stt=d.stt;renderPanel();return true}
 if(d.vdm){S.opt.vdm=d.vdm;S.vdpoly=null;if(d.vdm!=='sel'&&S.sel?.k==='void')S.sel=null;renderPanel();render2D();return true}
 if(d.act==='stq'&&o&&isStair(o)){v51Question('stair',o);return true}
 if(d.act==='vdq'&&o&&S.sel?.k==='void'){v51Question('void',o);return true}
 return false}
function v51Change(t,d,o){
 if(d.stf&&o&&isStair(o)){const k=d.stf,v=t.value;change(()=>{if(['w','h','lw','ld','opCut'].includes(k)){const x=parseL(v);if(!isNaN(x))o[k]=n3(Math.max(k==='opCut'?0:1,x))}else if(k==='dia'){const x=parseL(v);if(!isNaN(x)&&x>=3.5){o.w=o.h=n3(x)}}else if(k==='ang'||k==='pa')o[k]=+v;else if(k==='type')stairRetype(o,v);else o[k]=v;o.v51=true});return true}
 if(d.vdf&&o&&S.sel?.k==='void'){const k=d.vdf;change(()=>{if(k==='rh'){const x=parseL(t.value);if(!isNaN(x)&&x>.5)o.rh=n3(x)}else o[k]=t.value.trim()});return true}
 if(d.vde&&o&&S.sel?.k==='void'){const[i,k]=d.vde.split(':');change(()=>{const E=o.edges||(o.edges=[]);while(E.length<=+i)E.push({});const e=E[+i];if(k==='h'){const x=parseL(t.value);if(t.value.trim()==='')delete e.h;else if(!isNaN(x)&&x>.5)e.h=n3(x)}else if(t.value)e[k]=t.value;else delete e[k]});return true}
 if(d.vddef){if(d.vddef==='rh'){const x=parseL(t.value);if(!isNaN(x)&&x>.5)S.opt.vdrh=n3(x)}else S.opt.vdrt=t.value;renderPanel();return true}
 if(d.hang&&o){const x=parseL(t.value);if(!isNaN(x)&&x>=0)change(()=>{o.hang=n3(x)});return true}
 return false}
function v51PanelClick(e){const a=e.target.closest('[data-stsel]');if(a){const it=state.EG.items.find(i=>i.id===a.dataset.stsel);if(it){if(S.floor!=='EG')setFloor('EG');S.sel={k:'item',id:it.id};renderAll()}return true}
 const b=e.target.closest('[data-vdsel]');if(b){S.sel={k:'void',id:b.dataset.vdsel};renderAll();return true}return false}
