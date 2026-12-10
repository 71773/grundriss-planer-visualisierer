/* ===================== V5.3: Gebäudeschnitt und Innenkamera =====================
   Schnitte (state.sects) und Kameras (state.cams) gelten für das ganze Haus, nicht je OG-Variante.
   Beim Variantenwechsel bleiben alle Parameter gleich; gezeichnet wird jeweils die gewählte Variante. */
const I53={
 de:{sect:'Gebäudeschnitt',cams:'Innenansichten',cut:'geschnitten',vis:'sichtbar dahinter',asm:'angenommen',ffbEG:'FFB EG',ffbOG:'FFB OG',ukD:'UK Decke',clear:'lichte Höhe',slab:'Decke',slabA:'Deckenstärke angenommen',rail:'Geländer',podest:'Podest',ant:'Antritt',aus:'Austritt',stair:'Treppe',steps:'Steigungen',beamA:'Unterzug angenommen',beamN:'Unterzüge: keine modelliert, keine angenommen',open:'Treppenöffnung',void:'Luftraum',crown:'bis Wandkrone',roof:'bis Dach',eye:'Augenhöhe',tilt:'Neigung',fov:'Bildwinkel',look:'Blickrichtung',fl:{EG:'Erdgeschoss',OG:'Obergeschoss'},base:'Standhöhe',ext:'Aussenmass im Schnitt',roofN:'Dach (Dachfläche, Stärke angenommen)',crownL:'Wandkrone',roofL:'UK Dach',lookTo:'Blick in Pfeilrichtung',note:'Schnitt aus dem Planmodell. Decken- und Bodenplattenstärke angenommen (15 cm), Dachaufbau und Fundamente nicht dargestellt. Vor Ausführung durch Architekt bzw. Ingenieur prüfen.',camNote:'Innenansicht aus dem Planmodell, ohne Materialien und Kunstlicht – zur Orientierung.',v:'Variante'},
 en:{sect:'Building section',cams:'Interior views',cut:'cut',vis:'visible beyond',asm:'assumed',ffbEG:'FFL ground floor',ffbOG:'FFL upper floor',ukD:'Soffit',clear:'clear height',slab:'Slab',slabA:'Slab thickness assumed',rail:'Railing',podest:'Landing',ant:'Start',aus:'Exit',stair:'Stair',steps:'risers',beamA:'Beam assumed',beamN:'Beams: none modelled, none assumed',open:'Stair opening',void:'Void',crown:'to wall top',roof:'to roof',eye:'Eye height',tilt:'Tilt',fov:'Field of view',look:'Direction',fl:{EG:'Ground floor',OG:'Upper floor'},base:'Standing level',ext:'Overall in section',roofN:'Roof (roof surface, thickness assumed)',crownL:'Wall top',roofL:'Roof soffit',lookTo:'View in arrow direction',note:'Section from the plan model. Slab and ground slab thickness assumed (15 cm); roof build-up and foundations not shown. To be checked by architect or engineer before construction.',camNote:'Interior view from the plan model, without materials or artificial light – for orientation.',v:'Variant'},
 ta:{sect:'கட்டிடக் குறுக்குவெட்டு',cams:'உள் காட்சிகள்',cut:'வெட்டப்பட்டது',vis:'பின்னால் தெரிவது',asm:'அனுமானம்',ffbEG:'தரைத்தள தரை மட்டம்',ffbOG:'மேல்தள தரை மட்டம்',ukD:'தளத் தட்டின் அடி',clear:'உள் உயரம்',slab:'தளத் தட்டு',slabA:'தளத் தட்டு தடிமன் அனுமானம்',rail:'கைப்பிடி',podest:'இடைமேடை',ant:'தொடக்கம்',aus:'வெளியேறல்',stair:'படிக்கட்டு',steps:'படிகள்',beamA:'உத்தரம் (அனுமானம்)',beamN:'உத்தரங்கள்: மாதிரியில் இல்லை, அனுமானிக்கப்படவில்லை',open:'படிக்கட்டு திறப்பு',void:'வெற்றிடம்',crown:'சுவர் உச்சி வரை',roof:'கூரை வரை',eye:'கண் உயரம்',tilt:'சாய்வு',fov:'பார்வைக் கோணம்',look:'பார்வை திசை',fl:{EG:'தரைத்தளம்',OG:'மேல்தளம்'},base:'நிற்கும் உயரம்',ext:'குறுக்குவெட்டில் வெளி அளவு',roofN:'கூரை (தடிமன் அனுமானம்)',crownL:'சுவர் உச்சி',roofL:'கூரை அடி',lookTo:'அம்புக்குறி திசையில் பார்வை',note:'திட்ட மாதிரியிலிருந்து குறுக்குவெட்டு. தளத் தட்டு தடிமன் 15 செ.மீ. என அனுமானம்; கூரை அமைப்பு மற்றும் அடித்தளம் காட்டப்படவில்லை. கட்டுமானத்திற்கு முன் கட்டிடக் கலைஞர் அல்லது பொறியாளர் சரிபார்க்க வேண்டும்.',camNote:'திட்ட மாதிரியிலிருந்து உள் காட்சி – பொருட்கள் மற்றும் செயற்கை ஒளி இல்லாமல், வழிகாட்டலுக்கு மட்டும்.',v:'மாற்று வடிவம்'}};
const L53=l=>I53[l]||I53.de;
const sectsL=()=>state.sects||[],camsL=()=>state.cams||[];
function v53Migrate(x){if(!Array.isArray(x.sects))x.sects=[];if(!Array.isArray(x.cams))x.cams=[]}
const mL=v=>{const a=fmtL(v);return / m$/.test(a)?a:`${a} (${(v*FTM).toFixed(2)} m)`};
const lvT=z=>(z>=0?(z<1e-6?'±':'+'):'−')+Math.abs(z*FTM).toFixed(2);
function pcen(P){let a=0,cx=0,cy=0;for(let i=0,n=P.length;i<n;i++){const[x0,y0]=P[i],[x1,y1]=P[(i+1)%n],c=x0*y1-x1*y0;a+=c;cx+=(x0+x1)*c;cy+=(y0+y1)*c}if(Math.abs(a)<1e-9){const m=P.reduce((s,q)=>[s[0]+q[0],s[1]+q[1]],[0,0]);return[m[0]/P.length,m[1]/P.length]}return[cx/(3*a),cy/(3*a)]}

/* ---------- Schnitt: Geometrie ---------- */
function secFrame(s){const ax=s.a[0],ay=s.a[1],L=hyp(s.b[0]-ax,s.b[1]-ay)||1,dx=(s.b[0]-ax)/L,dy=(s.b[1]-ay)/L,dir=s.dir===-1?-1:1,nx=-dy*dir,ny=dx*dir;
 return{L,dx,dy,nx,ny,dir,U:(x,y)=>(x-ax)*dx+(y-ay)*dy,W:(x,y)=>(x-ax)*nx+(y-ay)*ny,P:u=>[ax+dx*u,ay+dy*u]}}
/* Abschnitte der Schnittlinie innerhalb eines Polygons (exakt, über die Kantenschnittpunkte) */
function lineIv(P,F){const xs=[],n=P.length;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],wp=F.W(p[0],p[1]),wq=F.W(q[0],q[1]);if((wp>0)!==(wq>0)){const t=wp/(wp-wq);xs.push(F.U(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))}}
 xs.sort((a,b)=>a-b);const out=[];for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>1e-6)out.push([xs[i],xs[i+1]]);return out}
function ivMerge(A){const s=A.filter(x=>x[1]-x[0]>1e-6).sort((a,b)=>a[0]-b[0]),o=[];for(const[a,b]of s){const l=o[o.length-1];if(l&&a<=l[1]+1e-6)l[1]=Math.max(l[1],b);else o.push([a,b])}return o}
function ivSub(A,B){let out=A.map(x=>x.slice());for(const[b0,b1]of B){const n=[];for(const[a0,a1]of out){if(b1<=a0||b0>=a1){n.push([a0,a1]);continue}if(b0>a0)n.push([a0,b0]);if(b1<a1)n.push([b1,a1])}out=n}return out.filter(x=>x[1]-x[0]>1e-4)}
const OPZ=kd=>kd==='window'?[3,7]:kd==='vent'?[5.5,7]:[0,7.2];
function sectData(s,vi){const keep=state.ogi;if(vi!=null&&state.og[vi])state.ogi=vi;try{return sectData0(s)}finally{state.ogi=keep}}
function shEmpty(k){return(k==='cams'&&!camsL().some(c=>c.pdf!==false))||(k==='sect'&&!sectsL().some(s=>s.pdf!==false))}
function sectData0(s){const F=secFrame(s),H=st().H,E=state.EG,O=curOG(),D={F,H,L:F.L,name:s.name,vname:O.name,cut:[],vis:[],slab:[],base:[],opn:[],ops:[],steps:[],lands:[],rails:[],railsV:[],marks:[],cl:[],beam:null,roofC:[],roofV:[]};
 const clip=iv=>iv.map(([a,b])=>[Math.max(0,a),Math.min(F.L,b)]).filter(([a,b])=>b-a>1e-4);
 for(const[f,z0,lv]of[[E,0,'EG'],[O,H,'OG']]){
  for(const w of f.walls){const P=wallPoly(w),i=wI(w),rail=w.kind==='rail',glass=w.kind==='glass',wh=rail?3.3:H,kind=rail?'rail':glass?'glass':'wall',iv=clip(lineIv(P,F));
   if(iv.length){for(const[u0,u1]of iv){const pm=F.P((u0+u1)/2),lx=(pm[0]-w.x1)*i.ux+(pm[1]-w.y1)*i.uy,op=f.openings.find(o=>o.wall===w.id&&lx>=o.pos-o.w/2-1e-6&&lx<=o.pos+o.w/2+1e-6);let zs=[[0,wh]];
     if(op){const[sl,hd]=OPZ(op.kind);zs=[];if(sl>0)zs.push([0,sl]);if(hd<wh)zs.push([hd,wh]);D.ops.push({u0,u1,z0:z0+sl,z1:z0+Math.min(hd,wh),kind:op.kind,label:op.label||'',lv})}
     for(const[za,zb]of zs)D.cut.push({u0,u1,z0:z0+za,z1:z0+zb,kind,lv,id:w.id})}continue}
   const ws=P.map(q=>F.W(q[0],q[1]));if(Math.min(...ws)<=0)continue;const us=P.map(q=>F.U(q[0],q[1])),u0=Math.max(0,Math.min(...us)),u1=Math.min(F.L,Math.max(...us));if(u1-u0<.04)continue;
   const par=Math.abs(i.ux*F.dx+i.uy*F.dy)>.9,ops=par?f.openings.filter(o=>o.wall===w.id).map(o=>{const[sl,hd]=OPZ(o.kind),a=F.U(w.x1+i.ux*(o.pos-o.w/2),w.y1+i.uy*(o.pos-o.w/2)),b=F.U(w.x1+i.ux*(o.pos+o.w/2),w.y1+i.uy*(o.pos+o.w/2));return{u0:Math.min(a,b),u1:Math.max(a,b),z0:z0+sl,z1:z0+Math.min(hd,wh),kind:o.kind}}):[];
   D.vis.push({u0,u1,z0,z1:z0+wh,d:Math.min(...ws),lv,kind,ops})}
  for(const c of colsOf(lv==='OG',f)){const h=c.s/2,P=[[c.x-h,c.y-h],[c.x+h,c.y-h],[c.x+h,c.y+h],[c.x-h,c.y+h]],iv=clip(lineIv(P,F));
   if(iv.length){for(const[u0,u1]of iv)D.cut.push({u0,u1,z0,z1:z0+H,kind:'col',lv,id:c.id});continue}
   const ws=P.map(q=>F.W(q[0],q[1]));if(Math.min(...ws)<=0)continue;const us=P.map(q=>F.U(q[0],q[1]));D.vis.push({u0:Math.max(0,Math.min(...us)),u1:Math.min(F.L,Math.max(...us)),z0,z1:z0+H,d:Math.min(...ws),lv,kind:'col',ops:[]})}}
 /* Dächer EG/OG: Schnitt der Dachflächen mit der Schnittebene; Flächen ganz dahinter als Ansicht */
 for(const[f,z0,lv]of[[E,0,'EG'],[O,H,'OG']])for(const r of f.roofs||[]){if(!r.pts||r.pts.length<3)continue;const G=roofGeom(r),bz=z0+(+r.base||0);
  for(const fc of G.F){const P=fc.map(i=>G.V[i]),ws=P.map(q=>F.W(q[0],q[1])),pts=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],wa=ws[i],wc=ws[(i+1)%P.length];if((wa>0)!==(wc>0)){const t=wa/(wa-wc);pts.push([F.U(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t),bz+a[2]+(c[2]-a[2])*t])}}
   if(pts.length>=2){pts.sort((p,q)=>p[0]-q[0]);const a=pts[0],b=pts[pts.length-1];if(b[0]-a[0]>1e-4||Math.abs(b[1]-a[1])>1e-4)D.roofC.push({a,b,lv,id:r.id,vert:Math.abs(b[0]-a[0])<1e-4});continue}
   if(Math.min(...ws)>0)D.roofV.push({P:P.map(q=>[F.U(q[0],q[1]),bz+q[2]]),d:Math.min(...ws),lv})}}
 /* Decke über dem EG = Boden der OG-Variante, ohne Treppenöffnung und Lufträume; Bodenplatte = EG-Räume */
 const OP=openingsOf(O),opIv=[];for(const op of OP)for(const iv of clip(lineIv(op.P,F))){opIv.push(iv);D.opn.push({u0:iv[0],u1:iv[1],kind:op.kind,id:op.id})}
 const gapC=A=>{const o=[];for(const x of A){const l=o[o.length-1];if(l&&x[0]-l[1]<.9)l[1]=Math.max(l[1],x[1]);else o.push(x.slice())}return o},ogIv=gapC(ivMerge(O.rooms.flatMap(r=>clip(lineIv(r.pts,F)))));D.slab=ivSub(ogIv,ivMerge(opIv)).map(([u0,u1])=>({u0,u1,z0:H-SLABT,z1:H}));
 const egIv=gapC(ivMerge(E.rooms.flatMap(r=>clip(lineIv(r.pts,F)))));D.base=egIv.map(([u0,u1])=>({u0,u1,z0:-SLABT,z1:0}));D.egIv=egIv;D.ogIv=ogIv;
 /* Treppen: Stufen und Podeste, geschnitten oder dahinter sichtbar */
 for(const it of E.items.filter(isStair)){const g=stairGeo(it),one=(P,z,k)=>{const W=P.map(q=>stW(it,q)),iv=clip(lineIv(W,F));if(iv.length){for(const[u0,u1]of iv)(k==='land'?D.lands:D.steps).push({u0,u1,z,cut:true,id:it.id});return}const ws=W.map(q=>F.W(q[0],q[1]));if(Math.min(...ws)<=0)return;const us=W.map(q=>F.U(q[0],q[1])),u0=Math.max(0,Math.min(...us)),u1=Math.min(F.L,Math.max(...us));if(u1-u0>.04)(k==='land'?D.lands:D.steps).push({u0,u1,z,cut:false,d:Math.min(...ws),id:it.id})};
  for(const st_ of g.steps)one(st_.p,st_.z,'step');for(const ld of g.lands||[])one(ld.p,ld.z,'land');
  D.stair={R:g.R,r:g.r};for(const[k,q]of[['ant',g.A],['aus',g.E]]){if(!q)continue;const w=stW(it,q),u=F.U(w[0],w[1]),d=F.W(w[0],w[1]);if(u>=0&&u<=F.L&&Math.abs(d)<12)D.marks.push({k,u,z:k==='aus'?H:0})}}
 /* Geländer an Treppenöffnung und Luftraum */
 for(const r of openRails(O)){const wa=F.W(r.a[0],r.a[1]),wb=F.W(r.b[0],r.b[1]);if((wa>0)!==(wb>0)){const t=wa/(wa-wb),u=F.U(r.a[0]+(r.b[0]-r.a[0])*t,r.a[1]+(r.b[1]-r.a[1])*t);if(u>=0&&u<=F.L)D.rails.push({u,z0:H,z1:H+r.h,h:r.h,t:r.t});continue}
  if(wa>0&&wb>0){const ua=F.U(r.a[0],r.a[1]),ub=F.U(r.b[0],r.b[1]),u0=Math.max(0,Math.min(ua,ub)),u1=Math.min(F.L,Math.max(ua,ub));if(u1-u0>.05)D.railsV.push({u0,u1,z0:H,z1:H+r.h,h:r.h,t:r.t,d:Math.min(wa,wb)})}}
 /* lichte Höhen */
 const cz=(u,f)=>{const p=F.P(u);return ceilZ(f,p[0],p[1])};
 {const big=D.slab.filter(s0=>{const m=(s0.u0+s0.u1)/2;return egIv.some(([a,b])=>m>a&&m<b)&&s0.u1-s0.u0>1}).sort((a,b)=>(b.u1-b.u0)-(a.u1-a.u0))[0];if(big)D.cl.push({u:(big.u0+big.u1)/2,z0:0,z1:H-SLABT,k:'eg'})}
 for(const[a,b]of ivMerge(D.opn.map(o=>[o.u0,o.u1]))){const m=(a+b)/2,kv=D.opn.some(o=>o.kind==='void'&&o.u0<b&&o.u1>a);D.cl.push({u:m,z0:0,z1:H+cz(m,O),k:kv?'void':'open',top:roofUnder(O,...F.P(m))!=null?'roof':'crown'})}
 const og0=ivSub(ogIv,ivMerge(opIv)).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];if(og0){const m=(og0[0]+og0[1])/2;D.cl.push({u:m,z0:H,z1:H+cz(m,O),k:'og',top:roofUnder(O,...F.P(m))!=null?'roof':'crown'})}
 const bd=+(s.beam&&s.beam.d)||0;if(bd>0){const bw=(+s.beam.w||25)/30.48,bu=Math.max(0,Math.min(F.L,+s.beam.u||F.L/2)),dd=bd/30.48;D.beam={u0:bu-bw/2,u1:bu+bw/2,z0:H-SLABT-dd,z1:H-SLABT,d:dd};D.cl.push({u:bu,z0:0,z1:H-SLABT-dd,k:'beam'})}
 const all=[...D.cut,...D.slab,...D.base];D.ext=all.length?[Math.min(...D.cut.filter(c=>c.lv==='EG').map(c=>c.u0).concat([F.L])),Math.max(...D.cut.filter(c=>c.lv==='EG').map(c=>c.u1).concat([0]))]:null;if(D.ext&&D.ext[1]<=D.ext[0])D.ext=null;
 return D}

/* ---------- Schnitt: Zeichnung (Einheiten Fuss, x = Lage aus Blickrichtung, y = −Höhe) ---------- */
function sectSVG(D,o={}){const X=L53(o.lang||'de'),F=D.F,L=D.L,H=D.H,fs=o.fs||.6,xs=u=>F.dir===1?L-u:u,R=(u0,u1,z0,z1,a)=>{const x0=Math.min(xs(u0),xs(u1)),x1=Math.max(xs(u0),xs(u1));return`<rect x="${n3(x0)}" y="${n3(-z1)}" width="${n3(x1-x0)}" height="${n3(z1-z0)}" ${a}/>`},T=(x,y,t,a='')=>`<text x="${n3(x)}" y="${n3(y)}" font-size="${n3(fs)}" ${a}>${esc(t)}</text>`,sw=n3(fs*.05);
 const ztop=Math.max(2*H,...D.cl.map(c=>c.z1),...D.rails.map(r=>r.z1),...D.roofC.flatMap(c=>[c.a[1],c.b[1]]).map(z=>z+.6),...D.roofV.flatMap(v=>v.P.map(p=>p[1]))),vb=[-4.5,-(ztop+2.2),L+14.5,ztop+2.2+3.4];let g=`<defs><pattern id="sh" width=".5" height=".5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V.5" stroke="#8a8a8a" stroke-width=".06"/></pattern><pattern id="sb" width=".6" height=".6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V.6" stroke="#b45309" stroke-width=".07"/></pattern></defs><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#fff"/>`;
 g+=`<path d="M${n3(-1)} ${n3(SLABT)}H${n3(L+1)}" stroke="#6b6b6b" stroke-width="${n3(fs*.08)}"/>`;
 /* dahinter sichtbar (fern zuerst) */
 for(const v of D.vis.slice().sort((a,b)=>b.d-a.d)){g+=R(v.u0,v.u1,v.z0,v.z1,`fill="#fff" stroke="#a3a3a3" stroke-width="${sw}"`);for(const p of v.ops)g+=R(p.u0,p.u1,p.z0,p.z1,`fill="${p.kind==='door'?'#fff':'#eef6fa'}" stroke="#a3a3a3" stroke-width="${sw}"`)}
 for(const v of D.roofV.slice().sort((a,b)=>b.d-a.d))g+=`<path d="M${v.P.map(p=>`${n3(xs(p[0]))} ${n3(-p[1])}`).join('L')}z" fill="#fbf7f4" stroke="#b8a090" stroke-width="${sw}"/>`;
 for(const s0 of D.steps.filter(x=>!x.cut))g+=R(s0.u0,s0.u1,Math.max(0,s0.z-D.stair.r),s0.z,`fill="#f6f6f4" stroke="#9ca3af" stroke-width="${sw}"`);
 for(const l of D.lands.filter(x=>!x.cut))g+=R(l.u0,l.u1,l.z-STWAIST,l.z,`fill="#f6f6f4" stroke="#9ca3af" stroke-width="${sw}"`);
 for(const r of D.railsV){g+=R(r.u0,r.u1,r.z0,r.z1,`fill="rgba(127,182,207,.22)" stroke="#7fb6cf" stroke-width="${sw}"`);g+=R(r.u0,r.u1,r.z1-.12,r.z1,`fill="#9a6b3f"`)}
 /* geschnitten */
 for(const b of D.base)g+=R(b.u0,b.u1,b.z0,b.z1,`fill="url(#sh)" stroke="#555" stroke-width="${sw}"`);
 for(const s0 of D.slab)g+=R(s0.u0,s0.u1,s0.z0,s0.z1,'fill="#3f3f3f"');
 for(const c of D.cut)g+=R(c.u0,c.u1,c.z0,c.z1,`fill="${c.kind==='glass'?'#7fb6cf':c.kind==='rail'?'#6b7280':'#1f1f1f'}"`);
 for(const p of D.ops)g+=R(p.u0,p.u1,p.z0,p.z1,`fill="none" stroke="#1f1f1f" stroke-width="${sw}" stroke-dasharray="${n3(fs*.25)} ${n3(fs*.18)}"`);
 for(const s0 of D.steps.filter(x=>x.cut))g+=R(s0.u0,s0.u1,Math.max(0,s0.z-D.stair.r-STWAIST),s0.z,'fill="#333"');
 for(const l of D.lands.filter(x=>x.cut))g+=R(l.u0,l.u1,l.z-STWAIST,l.z,'fill="#333"');
 for(const r of D.rails){g+=R(r.u-.05,r.u+.05,r.z0,r.z1,`fill="${r.t==='glass'||r.t==='glasswood'?'#7fb6cf':'#374151'}"`);if(r.t==='glasswood')g+=R(r.u-.12,r.u+.12,r.z1-.14,r.z1,'fill="#9a6b3f"')}
 const RT=.4;for(const c of D.roofC){const a=c.a,b=c.b;g+=c.vert?R(a[0]-.05,a[0]+.05,Math.min(a[1],b[1]),Math.max(a[1],b[1]),'fill="#5b4636"'):`<path d="M${n3(xs(a[0]))} ${n3(-a[1])}L${n3(xs(b[0]))} ${n3(-b[1])}L${n3(xs(b[0]))} ${n3(-b[1]-RT)}L${n3(xs(a[0]))} ${n3(-a[1]-RT)}z" fill="#5b4636"/>`}
 if(D.roofC.length){const top=D.roofC.reduce((m,c)=>Math.max(m,c.a[1],c.b[1]),0),c0=D.roofC.find(c=>c.a[1]===top||c.b[1]===top),u=c0.a[1]===top?c0.a[0]:c0.b[0];g+=T(xs(u),-top-RT-fs*.6,X.roofN,'text-anchor="middle" fill="#5b4636"')}
 if(D.beam){const b=D.beam;g+=R(b.u0,b.u1,b.z0,b.z1,`fill="url(#sb)" stroke="#b45309" stroke-width="${sw}" stroke-dasharray="${n3(fs*.3)} ${n3(fs*.2)}"`)}
 /* Öffnungen in der Decke */
 const ol=[];for(const p of D.opn.slice().sort((a,b)=>a.u0-b.u0)){const x0=Math.min(xs(p.u0),xs(p.u1)),x1=Math.max(xs(p.u0),xs(p.u1));let lv=0;while(ol.some(q=>q.lv===lv&&q.x0<x1+fs*8&&q.x1>x0-fs*8))lv++;ol.push({x0,x1,lv});g+=`<path d="M${n3(x0)} ${n3(-H+SLABT/2)}H${n3(x1)}" stroke="#7c3aed" stroke-width="${sw}" stroke-dasharray="${n3(fs*.3)} ${n3(fs*.2)}"/>`+dimH(x0,x1,-H-fs*1.1-lv*fs*1.7,`${p.kind==='void'?X.void:X.open} ${mL(p.u1-p.u0)}`,fs,'#7c3aed')}
 /* Höhenkoten rechts */
 const xr=L+1.2,og=D.cl.find(c=>c.k==='og'),lev=[[0,`${lvT(0)} ${X.ffbEG}`],[H-SLABT,`${lvT(H-SLABT)} ${X.ukD}`],[H,`${lvT(H)} ${X.ffbOG}`]];if(og)lev.push([og.z1,`${lvT(og.z1)} ${og.top==='roof'?X.roofL:X.crownL}`]);
 lev.forEach(([z,t],i)=>{const y=-z;g+=`<path d="M${n3(xr)} ${n3(y)}l${n3(-fs*.45)} ${n3(-fs*.55)}h${n3(fs*.9)}z" fill="#111"/><path d="M${n3(xr-.6)} ${n3(y)}H${n3(xr+fs*6)}" stroke="#111" stroke-width="${sw}"/>`+T(xr+fs*.6,y-fs*.25+(i===1?fs*1.15:0),t)});
 /* Massketten links */
 const xl=-2.2,mm_=v=>`${(v*FTM).toFixed(2)} m`,chain=[[0,H-SLABT,mm_(H-SLABT)],[H-SLABT,H,'']];if(og)chain.push([H,og.z1,mm_(og.z1-H)]);
 for(const[a,b,t]of chain)g+=dimV(xl,a,b,t,fs);g+=T(xl-fs*.7,-(H-SLABT/2)+fs*.3,`${Math.round(SLABT*30.48)}`,'text-anchor="end" font-size-adjust="none"');
 /* lichte Höhen im Schnitt */
 for(const c of D.cl.filter(c=>c.k!=='og')){const x=xs(c.u);g+=`<path d="M${n3(x)} ${n3(-c.z0)}V${n3(-c.z1)}" stroke="#2563eb" stroke-width="${sw}" marker-start="url(#ar)" marker-end="url(#ar)"/>`+T(x+fs*.3,-(c.z0+(c.z1-c.z0)*.38),`${c.k==='beam'?X.beamA+': ':c.k==='void'?X.void+' ':c.k==='open'?X.open+' ':''}${X.clear} ${mL(c.z1-c.z0)}`,'fill="#1d4ed8"')}
 g=g.replace('</defs>',`<marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="${n3(fs*1.2)}" markerHeight="${n3(fs*1.2)}" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>`);
 /* Geländerhöhe, Treppe, Austritt */
 const rs=D.rails.slice().sort((a,b)=>a.u-b.u);rs.forEach((r,i)=>{if(i&&Math.abs(r.u-rs[i-1].u)<fs*4)return;g+=T(xs(r.u)+fs*.4,-r.z1+fs*.2,`${X.rail} ${mL(r.h)}`,'fill="#0e7490"')});
 const cs=D.steps.filter(s=>s.cut);if(cs.length&&D.stair){const m=cs.reduce((a,b)=>a.z<b.z?a:b);g+=T(xs((m.u0+m.u1)/2),-Math.max(fs*1.2,m.z-D.stair.r-STWAIST-fs*.6),`${X.stair}: ${D.stair.R} ${X.steps} × ${(D.stair.r*30.48).toFixed(1)} cm`,'text-anchor="middle"')}
 for(const l of D.lands.filter(x=>x.cut)){g+=T(xs((l.u0+l.u1)/2),-l.z-fs*.4,X.podest,'text-anchor="middle"')}
 for(const m of D.marks)g+=T(xs(m.u),-m.z+fs*1.2,X[m.k],'text-anchor="middle" fill="#7c3aed"');
 if(D.beam)g+=T(xs((D.beam.u0+D.beam.u1)/2),-D.beam.z0+fs*1.2,`${X.beamA} ${Math.round(D.beam.d*30.48)} cm`,'text-anchor="middle" fill="#b45309"');
 /* Aussenmass unten */
 if(D.ext){const a=xs(D.ext[0]),b=xs(D.ext[1]);g+=dimH(Math.min(a,b),Math.max(a,b),SLABT+1.6,`${X.ext} ${mL(D.ext[1]-D.ext[0])}`,fs,'#111')}
 /* Schnittbezeichnung und Ende A/B */
 const nm=(D.name||'A–A').split(/[–-]/)[0]||'A';g+=T(xs(0),SLABT+2.9,nm,`text-anchor="middle" font-weight="700"`)+T(xs(L),SLABT+2.9,nm,`text-anchor="middle" font-weight="700"`);
 return{svg:g,vb}}
function dimH(x0,x1,y,t,fs,c){const k=fs*.35;return`<path d="M${n3(x0)} ${n3(y)}H${n3(x1)}M${n3(x0-k)} ${n3(y+k)}l${n3(2*k)} ${n3(-2*k)}M${n3(x1-k)} ${n3(y+k)}l${n3(2*k)} ${n3(-2*k)}M${n3(x0)} ${n3(y-k*1.5)}v${n3(3*k)}M${n3(x1)} ${n3(y-k*1.5)}v${n3(3*k)}" stroke="${c}" stroke-width="${n3(fs*.05)}" fill="none"/><text x="${n3((x0+x1)/2)}" y="${n3(y-fs*.35)}" font-size="${n3(fs)}" text-anchor="middle" fill="${c}">${esc(t)}</text>`}
function dimV(x,z0,z1,t,fs){if(!t)t='';const k=fs*.35,y0=-z0,y1=-z1;return`<path d="M${n3(x)} ${n3(y0)}V${n3(y1)}M${n3(x-k)} ${n3(y0+k)}l${n3(2*k)} ${n3(-2*k)}M${n3(x-k)} ${n3(y1+k)}l${n3(2*k)} ${n3(-2*k)}M${n3(x-1.5*k)} ${n3(y0)}h${n3(3*k+1.6)}M${n3(x-1.5*k)} ${n3(y1)}h${n3(3*k+1.6)}" stroke="#111" stroke-width="${n3(fs*.05)}" fill="none"/><text transform="translate(${n3(x-fs*.4)} ${n3((y0+y1)/2)}) rotate(-90)" font-size="${n3(fs*.85)}" text-anchor="middle">${esc(t)}</text>`}
function sectLegend(lang){const X=L53(lang);return`<span class="dl"><i style="height:9px;background:#1f1f1f"></i>${esc(X.cut)}</span><span class="dl"><i style="height:9px;border:1px solid #a3a3a3"></i>${esc(X.vis)}</span><span class="dl"><i style="height:9px;background:#3f3f3f"></i>${esc(X.slabA)} 15 cm</span><span class="dl"><i style="height:9px;border:1px dashed #b45309"></i>${esc(X.asm)}</span>`}
function sectName(){const used=new Set(sectsL().map(s=>(s.name||'')[0]));for(const c of 'ABCDEFGHJKLMNPQRSTUVWXYZ')if(!used.has(c))return`${c}–${c}`;return'Schnitt'}

/* ---------- Schnitt: Plan, Werkzeug, Eigenschaften, Ansicht ---------- */
function sectG(k,og){let s='';const col='#7c3aed',sw=n3(1.6*k),fs=n3(12*k);
 for(const x of sectsL()){const F=secFrame(x),sel=S.sel?.k==='sect'&&S.sel.id===x.id,al=n3(18*k),nm=(x.name||'A')[0];s+=`<g data-k="sect" data-id="${x.id}"><path d="M${n3(x.a[0])} ${n3(x.a[1])}L${n3(x.b[0])} ${n3(x.b[1])}" stroke="transparent" stroke-width="${n3(12*k)}"/><path d="M${n3(x.a[0])} ${n3(x.a[1])}L${n3(x.b[0])} ${n3(x.b[1])}" stroke="${col}" stroke-width="${sel?n3(2.6*k):sw}" stroke-dasharray="${n3(14*k)} ${n3(4*k)} ${n3(3*k)} ${n3(4*k)}" pointer-events="none"/>`;
  for(const p of[x.a,x.b]){const e=[p[0]+F.nx*al,p[1]+F.ny*al];s+=`<path d="M${n3(p[0])} ${n3(p[1])}L${n3(e[0])} ${n3(e[1])}" stroke="${col}" stroke-width="${n3(2.4*k)}"/><path d="M${n3(e[0]+F.nx*6*k)} ${n3(e[1]+F.ny*6*k)}L${n3(e[0]-F.dx*5*k)} ${n3(e[1]-F.dy*5*k)}L${n3(e[0]+F.dx*5*k)} ${n3(e[1]+F.dy*5*k)}z" fill="${col}"/><text x="${n3(p[0]-F.nx*9*k)}" y="${n3(p[1]-F.ny*9*k+4*k)}" font-size="${fs}" font-weight="700" fill="${col}" text-anchor="middle">${esc(nm)}</text>`}s+='</g>'}
 if(S.tool==='sect'&&S.sc0&&S.cursor){const a=S.sc0,c=S.cursor;s+=`<path d="M${n3(a[0])} ${n3(a[1])}L${n3(c.x)} ${n3(c.y)}" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${n3(6*k)} ${n3(4*k)}" pointer-events="none"/>`}
 return s}
function v53Down(p,e){const q=snapPt(p);
 if(S.tool==='sect'){if(!S.sc0){S.sc0=[q.x,q.y];render2D();return}const a=S.sc0,b=[q.x,q.y];S.sc0=null;if(hyp(b[0]-a[0],b[1]-a[1])<1){toast('Schnittlinie zu kurz – zweiten Punkt weiter weg klicken');render2D();return}let id;change(()=>{const s={id:uid('sc'),name:sectName(),a:a.map(n3),b:b.map(n3),dir:1,pdf:true};(state.sects=state.sects||[]).push(s);id=s.id});setTool('select');S.sel={k:'sect',id};renderAll();sectShow(id);return}
 if(S.tool==='cam'){if(!S.cm0){S.cm0=[q.x,q.y];render2D();return}const a=S.cm0;S.cm0=null;if(hyp(q.x-a[0],q.y-a[1])<.3){toast('Blickziel weiter weg klicken');render2D();return}const c=mkCam(`Kamera ${camsL().length+1}`,S.floor,a,[q.x,q.y],0,null);let id=c.id;change(()=>(state.cams=state.cams||[]).push(c));setTool('select');S.sel={k:'cam',id};renderAll();camShow(id)}}
function sectOpts(){const L=sectsL();return sec('Schnitt',`<p class="hint">Zwei Punkte klicken: Anfang A und Ende der Schnittlinie. Geschaut wird in Pfeilrichtung (links von A nach B); umkehren in den Eigenschaften.</p>${L.length?`<div class="dlist">${L.map(s=>`<div class="drow" data-sectsel="${s.id}">${esc(s.name)} <small>${fmtL(hyp(s.b[0]-s.a[0],s.b[1]-s.a[1]))}</small></div>`).join('')}</div>`:''}`)}
function sectProps(s){const L=hyp(s.b[0]-s.a[0],s.b[1]-s.a[1]),b=s.beam||{};const ip=(k,v)=>`<input type="text" data-sc="${k}" value="${esc(v)}">`;
 return{h:`Schnitt ${esc(s.name)}`,b:row('Name',ip('name',s.name))+row('A',`${ip('ax',fmtL(s.a[0]))}${ip('ay',fmtL(s.a[1]))}`)+row('B',`${ip('bx',fmtL(s.b[0]))}${ip('by',fmtL(s.b[1]))}`)+row('Länge',fmtL(L))
  +`<h4 style="margin:10px 0 4px">Unterzug (nur wenn angenommen)</h4>`+row('Tiefe [cm]',ip('bd',b.d||0))+row('Breite [cm]',ip('bw',b.w||25))+row('Lage ab A',ip('bu',fmtL(b.u!=null?b.u:L/2)))
  +`<p class="hint">Ohne Angabe werden keine Unterzüge gezeichnet. Decke und Bodenplatte sind mit 15 cm angenommen.</p>`+row('Übergabepaket',`<label><input type="checkbox" data-sc="pdf"${s.pdf!==false?' checked':''}> Blatt «${esc(L53('de').sect)}»</label>`)
  +`<div class="btns">${EQB('sview','Schnitt ansehen','pri')}${EQB('sflip','Blickrichtung umkehren')}${EQB('del','Löschen','danger')}</div>`}}
const SXV={on:false,id:null,vi:0,vb:null,zm:false};
function sectShow(id){if(CV.on)camClose();SXV.on=true;SXV.zm=false;SXV.id=id;SXV.vi=state.ogi;$('#sectv').hidden=false;document.body.classList.add('xopen');sectRender()}
function sectClose(){SXV.on=false;$('#sectv').hidden=true;document.body.classList.remove('xopen')}
function sectRender(){if(!SXV.on)return;const L=sectsL();let s=L.find(x=>x.id===SXV.id)||L[0];if(!s){sectClose();return}SXV.id=s.id;
 $('#secSel').innerHTML=L.map(x=>`<option value="${x.id}"${x.id===s.id?' selected':''}>${esc(x.name)}</option>`).join('');$('#secVar').innerHTML=state.og.map((v,i)=>`<option value="${i}"${i===SXV.vi?' selected':''}>${esc(v.name)}</option>`).join('');$('#secFlip').disabled=!!S.viewOnly;
 const D=sectData(s,SXV.vi),r=sectSVG(D,{fs:.75}),el=$('#secS');if(!SXV.zm||!SXV.vb)SXV.vb=r.vb.slice();SXV.fit=r.vb.slice();el.setAttribute('viewBox',SXV.vb.map(n3).join(' '));el.innerHTML=r.svg;$('#secL').innerHTML=sectLegend('de')+`<span class="dl">${esc(D.beam?'':L53('de').beamN)}</span>`;$('#secT').textContent=`Schnitt ${s.name} · Variante «${D.vname}»`}
function secPt(cx,cy){const el=$('#secS'),m=el.getScreenCTM();if(!m)return null;const p=el.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(m.inverse())}
function secZoom(k,cx,cy){const p=secPt(cx,cy),v=SXV.vb;if(!p||!v)return;const f=SXV.fit,nw=Math.max(f[2]/12,Math.min(f[2]*1.5,v[2]*k)),q=nw/v[2];SXV.vb=[p.x-(p.x-v[0])*q,p.y-(p.y-v[1])*q,v[2]*q,v[3]*q];SXV.zm=true;$('#secS').setAttribute('viewBox',SXV.vb.map(n3).join(' '))}
function sectBind(){const r=$('#sectv'),el=$('#secS'),P=new Map();let pan=null,pin=null;
 el.addEventListener('wheel',e=>{e.preventDefault();secZoom(Math.exp(e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
 el.addEventListener('dblclick',()=>{SXV.zm=false;sectRender()});
 el.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);try{el.setPointerCapture(e.pointerId)}catch(_){}if(P.size===2){const[a,b]=[...P.values()];pin={d:hyp(a[0]-b[0],a[1]-b[1])};pan=null}else if(P.size===1)pan={x:e.clientX,y:e.clientY}});
 el.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&P.size===2){const[a,b]=[...P.values()],d=hyp(a[0]-b[0],a[1]-b[1]);if(d>4){secZoom(pin.d/d,(a[0]+b[0])/2,(a[1]+b[1])/2);pin.d=d}return}
  if(pan&&SXV.vb){const m=el.getScreenCTM();if(!m)return;const dx=(e.clientX-pan.x)/m.a,dy=(e.clientY-pan.y)/m.d;SXV.vb=[SXV.vb[0]-dx,SXV.vb[1]-dy,SXV.vb[2],SXV.vb[3]];SXV.zm=true;pan={x:e.clientX,y:e.clientY};el.setAttribute('viewBox',SXV.vb.map(n3).join(' '))}});
 const up=e=>{P.delete(e.pointerId);if(P.size<2)pin=null;if(P.size===1){const[a]=[...P.values()];pan={x:a[0],y:a[1]}}else if(!P.size)pan=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='secX')sectClose();if(b.id==='secZ'){SXV.zm=false;sectRender()}if(b.id==='secFlip'&&!S.viewOnly){const s=sectsL().find(x=>x.id===SXV.id);if(s){change(()=>{s.dir=s.dir===-1?1:-1});sectRender()}}});
 r.addEventListener('change',e=>{if(e.target.id==='secSel'){SXV.id=e.target.value;SXV.zm=false;sectRender()}if(e.target.id==='secVar'){SXV.vi=+e.target.value;sectRender()}})}
function sectPages(o,T){const X=L53(o.lang),out=[];for(const s of sectsL().filter(x=>x.pdf!==false)){const D=sectData0(s),av=o.paper==='A3'?[270,330]:[184,200],r0=sectSVG(D,{fs:.7,lang:o.lang}),W=r0.vb[2],Hh=r0.vb[3],den=[50,75,100,125,150,200,250].find(d=>W*304.8/d<=av[0]&&Hh*304.8/d<=av[1])||300,mm=304.8/den,r=sectSVG(D,{fs:2.3/mm,lang:o.lang});
  const body=`<div class="pp" style="gap:3mm"><svg xmlns="http://www.w3.org/2000/svg" style="flex:none" viewBox="${r.vb.map(n3).join(' ')}" width="${n3(r.vb[2]*mm)}mm" height="${n3(r.vb[3]*mm)}mm">${r.svg}</svg><div style="font-size:8pt;display:flex;flex-wrap:wrap;gap:2mm 7mm">${sectLegend(o.lang)}${D.beam?'':`<span>${esc(X.beamN)}</span>`}</div></div><div class="pb" style="flex:none"><p style="font-size:7.5pt;color:#555;margin:0">${esc(X.lookTo)} · ${esc(X.note)}</p></div>`;
  out.push(page({...o,scaleTxt:`${T.scale} 1:${den} (${o.paper})`},T,`${X.sect} ${s.name}`,D.vname,body,''))}return out}

/* ---------- Innenkamera: Szene, Projektion, Treffer ---------- */
let CSC={key:''};
function camScene(vi){const key=JSON.stringify({...state,cams:0,sects:0,_snaps:0,ogi:0})+'|'+vi;if(CSC.key===key)return CSC;const keep=state.ogi;state.ogi=vi;let F;try{F=faces3D({w:'both',cap:false,roof:true,furn:true,eq:true})}finally{state.ogi=keep}
 const list=[];for(const f of F){if(f.lvl<0||f.outline)continue;const pl=planeOf(f);if(!pl)continue;f._pl=pl;list.push(f)}CSC={key,F,ground:F.filter(f=>f.lvl<0),list,bsp:bspBuild(list)};return CSC}
function camBasis(c,W,H){const y=(+c.yaw||0)*Math.PI/180,t=(+c.tilt||0)*Math.PI/180,cy=Math.cos(y),sy=Math.sin(y),ct=Math.cos(t),st_=Math.sin(t),E=[+c.x,+c.y,(c.fl==='OG'?st().H:0)+(+c.base||0)+(+c.eye||5.25)];
 return{E,f:[ct*cy,ct*sy,st_],r:[-sy,cy,0],u:[-st_*cy,-st_*sy,ct],fp:(W/2)/Math.tan(Math.max(20,Math.min(120,+c.fov||70))*Math.PI/360),W,H}}
const ZN=.15;
function camProj(B,p){const v=[p[0]-B.E[0],p[1]-B.E[1],p[2]-B.E[2]];return[v[0]*B.r[0]+v[1]*B.r[1]+v[2]*B.r[2],v[0]*B.u[0]+v[1]*B.u[1]+v[2]*B.u[2],v[0]*B.f[0]+v[1]*B.f[1]+v[2]*B.f[2]]}
function camClipZ(Q){const out=[];for(let i=0,n=Q.length;i<n;i++){const a=Q[i],b=Q[(i+1)%n],ia=a[2]>=ZN,ib=b[2]>=ZN;if(ia)out.push(a);if(ia!==ib){const t=(ZN-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ZN])}}return out}
const LD53=(()=>{const v=[-.35,-.45,.82],l=hyp(...v);return v.map(x=>x/l)})();
function camShadeCol(f){const c=hex(f.col)||[205,205,200],n=f.n||[0,0,1];let k=.74+.26*Math.max(0,n[0]*LD53[0]+n[1]*LD53[1]+n[2]*LD53[2]);if(f.ceil||n[2]<-.5)k=.86;else if(f.floor)k=Math.max(k,.9);return`rgba(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0},${f.a==null?1:f.a})`}
function camDraw(g,W,H,c,vi){const SC=camScene(vi),B=camBasis(c,W,H),sx=q=>W/2+B.fp*q[0]/q[2],sy=q=>H/2-B.fp*q[1]/q[2];
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#cfe0ee');bg.addColorStop(.55,'#eef2f2');bg.addColorStop(1,'#e6e0d4');g.fillStyle=bg;g.fillRect(0,0,W,H);g.lineJoin='round';
 const path=(Q)=>{Q.forEach((q,i)=>i?g.lineTo(sx(q),sy(q)):g.moveTo(sx(q),sy(q)));g.closePath()};
 const draw=f=>{if(f.outline)return;const p0=f.p[0],n=f.n||[0,0,1];if(!f.two&&n[0]*(B.E[0]-p0[0])+n[1]*(B.E[1]-p0[1])+n[2]*(B.E[2]-p0[2])<=1e-6)return;const Q=camClipZ(f.p.map(q=>camProj(B,q)));if(Q.length<3)return;
  g.beginPath();path(Q);if(f.holes)for(const h of f.holes){const Hq=camClipZ(h.map(q=>camProj(B,q)));if(Hq.length>2)path(Hq)}g.fillStyle=camShadeCol(f);g.fill('evenodd');
  if((f.a==null||f.a>.5)&&!f.floor){g.strokeStyle='rgba(40,40,40,.28)';g.lineWidth=1;g.stroke()}};
 for(const f of SC.ground)draw({...f,two:1});const E=B.E;
 (function walk(nd){if(!nd)return;const s=nd.pl[0]*E[0]+nd.pl[1]*E[1]+nd.pl[2]*E[2]-nd.pl[3];if(s>=0){walk(nd.B);nd.on.forEach(draw);walk(nd.F)}else{walk(nd.F);nd.on.forEach(draw);walk(nd.B)}})(SC.bsp)}
/* Sichtstrahl durch einen Bildpunkt: erste getroffene Fläche (Glas und Umrisse durchsichtig) */
function camHit(c,vi,px,py,W=800,H=500){const SC=camScene(vi),B=camBasis(c,W,H),a=(px-W/2)/B.fp,b=-(py-H/2)/B.fp,d=[B.f[0]+B.r[0]*a+B.u[0]*b,B.f[1]+B.r[1]*a+B.u[1]*b,B.f[2]+B.r[2]*a+B.u[2]*b],E=B.E;let best=null;
 const test=f=>{if(f.outline||(f.a!=null&&f.a<.5))return;const pl=f._pl||planeOf(f);if(!pl)return;const den=pl[0]*d[0]+pl[1]*d[1]+pl[2]*d[2];if(Math.abs(den)<1e-9)return;const t=(pl[3]-(pl[0]*E[0]+pl[1]*E[1]+pl[2]*E[2]))/den;if(t<ZN||(best&&t>=best.t))return;
  const P=[E[0]+d[0]*t,E[1]+d[1]*t,E[2]+d[2]*t],ax=Math.abs(pl[0])>Math.abs(pl[1])?(Math.abs(pl[0])>Math.abs(pl[2])?0:2):(Math.abs(pl[1])>Math.abs(pl[2])?1:2),i0=ax===0?1:0,i1=ax===2?1:2,pr=q=>[q[i0],q[i1]];
  if(!pip(f.p.map(pr),P[i0],P[i1]))return;if(f.holes&&f.holes.some(h=>pip(h.map(pr),P[i0],P[i1])))return;best={t,z:P[2],p:P,ceil:!!f.ceil,floor:!!f.floor,lvl:f.lvl,col:f.col}};
 SC.list.forEach(test);SC.ground.forEach(test);return best}
function camImage(c,vi,W=1400,H=875){const cv=document.createElement('canvas');cv.width=W;cv.height=H;camDraw(cv.getContext('2d'),W,H,c,vi);return cv.toDataURL('image/png')}

/* ---------- Innenkamera: Plan, Werkzeug, Eigenschaften, Ansicht ---------- */
function mkCam(name,fl,a,b,base,tz){const eye=5.25,H=st().H,ez=(fl==='OG'?H:0)+base+eye,yaw=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,dist=hyp(b[0]-a[0],b[1]-a[1]),tilt=tz==null?0:Math.max(-60,Math.min(60,Math.atan2(tz-ez,Math.max(.5,dist))*180/Math.PI));
 return{id:uid('cm'),name,fl,x:n3(a[0]),y:n3(a[1]),base:n3(base||0),eye,yaw:Math.round(yaw),tilt:Math.round(tilt),fov:70,pdf:true}}
function camG(k,og){let s='';const fl=og?'OG':'EG';for(const c of camsL()){const mine=c.fl===fl,sel=S.sel?.k==='cam'&&S.sel.id===c.id,y=(+c.yaw||0)*Math.PI/180,hf=Math.min(60,(+c.fov||70)/2)*Math.PI/180,L=Math.max(3.5,40*k),p=(a)=>[c.x+Math.cos(a)*L,c.y+Math.sin(a)*L],A=p(y-hf),B=p(y+hf),col=mine?'#0f766e':'#94a3b8';
  s+=`<g data-k="cam" data-id="${c.id}" opacity="${mine?1:.55}"><path d="M${n3(c.x)} ${n3(c.y)}L${n3(A[0])} ${n3(A[1])}L${n3(B[0])} ${n3(B[1])}z" fill="${mine?'rgba(15,118,110,.16)':'rgba(148,163,184,.12)'}" stroke="${col}" stroke-width="${n3((sel?2.2:1.2)*k)}"/><circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(7*k)}" fill="#fff" stroke="${col}" stroke-width="${n3(2*k)}"/><circle cx="${n3(c.x)}" cy="${n3(c.y)}" r="${n3(3*k)}" fill="${col}"/><text x="${n3(c.x)}" y="${n3(c.y-10*k)}" font-size="${n3(11*k)}" text-anchor="middle" fill="${col}" class="halo">${esc(c.name)}${mine?'':` (${c.fl})`}</text></g>`}
 if(S.tool==='cam'&&S.cm0&&S.cursor){const a=S.cm0,q=S.cursor;s+=`<path d="M${n3(a[0])} ${n3(a[1])}L${n3(q.x)} ${n3(q.y)}" stroke="#0f766e" stroke-width="${n3(1.4*k)}" stroke-dasharray="${n3(6*k)} ${n3(4*k)}" pointer-events="none"/><circle cx="${n3(a[0])}" cy="${n3(a[1])}" r="${n3(6*k)}" fill="#0f766e" pointer-events="none"/>`}
 return s}
function camOpts(){const L=camsL();return sec('Kamera',`<p class="hint">Erst den Standpunkt, dann das Blickziel klicken. Augenhöhe 1,60 m; Neigung, Bildwinkel und Standhöhe danach anpassen.</p><h4 style="margin:8px 0 4px">Typische Blickpunkte</h4><div class="btns">${EQB('campre:wk','Wohnzimmer → offene Küche')}${EQB('campre:gs','Galerie → Sofa')}${EQB('campre:po','Podest → OG-Austritt')}</div>${L.length?`<div class="dlist">${L.map(c=>`<div class="drow" data-camsel="${c.id}">${esc(c.name)} <small>${c.fl}</small></div>`).join('')}</div>`:''}`)}
function camProps(c){const ip=(k,v)=>`<input type="text" data-cm="${k}" value="${esc(v)}">`,nm=(k,v,mn,mx,st_)=>`<input type="number" data-cm="${k}" value="${v}" min="${mn}" max="${mx}" step="${st_}">`;
 return{h:`Kamera ${esc(c.name)}`,b:row('Name',ip('name',c.name))+row('Geschoss',`<select data-cm="fl"><option value="EG"${c.fl==='EG'?' selected':''}>Erdgeschoss</option><option value="OG"${c.fl==='OG'?' selected':''}>Obergeschoss</option></select>`)+row('Standpunkt',`${ip('x',fmtL(c.x))}${ip('y',fmtL(c.y))}`)
  +row('Standhöhe über FFB',ip('base',fmtL(+c.base||0)))+row('Augenhöhe',ip('eye',fmtL(+c.eye||5.25)))+row('Blickrichtung [°]',nm('yaw',Math.round(+c.yaw||0),-360,360,5))+row('Neigung [°]',nm('tilt',Math.round(+c.tilt||0),-80,80,5))+row('Bildwinkel [°]',nm('fov',Math.round(+c.fov||70),30,110,5))
  +row('Übergabepaket',`<label><input type="checkbox" data-cm="pdf"${c.pdf!==false?' checked':''}> im Blatt «Innenansichten»</label>`)+`<p class="hint">Die Kamera gilt für alle OG-Varianten. Blickrichtung 0° = nach rechts im Plan, 90° = nach unten.</p><div class="btns">${EQB('cview','Ansicht öffnen','pri')}${EQB('del','Löschen','danger')}</div>`}}
function camPreset(k){const E=state.EG,H=st().H;let c=null;
 if(k==='wk'){const w=E.rooms.find(r=>/wohn|living/i.test(r.name||'')),ku=E.rooms.find(r=>/küche|kueche|kitchen/i.test(r.name||''));if(!w||!ku)return toast('Wohnbereich oder Küche im EG nicht gefunden');const wc=pcen(w.pts),kc=pcen(ku.pts);let a=[wc[0]+(wc[0]-kc[0])*.45,wc[1]+(wc[1]-kc[1])*.45];if(!pip(w.pts,a[0],a[1]))a=wc;c=mkCam('Wohnzimmer → offene Küche','EG',a,kc,0,3.2)}
 if(k==='gs'){const V=state.og;let vd=(curOG().voids||[]).find(v=>v.pts&&v.pts.length>2);for(let i=0;i<V.length&&!vd;i++)vd=(V[i].voids||[]).find(v=>v.pts&&v.pts.length>2);const so=E.items.find(i=>/sofa/i.test(i.type));if(!vd)return toast('Keine OG-Variante mit Luftraum – zuerst einen Luftraum zeichnen');if(!so)return toast('Kein Sofa im EG gefunden');
  const sp=[so.x,so.y],vv=V.find(v=>(v.voids||[]).includes(vd))||curOG(),OPv=openingsOf(vv),P=vd.pts,n=P.length,cands=[],blocked=(q,m)=>{for(let t=0;t<=1.0001;t+=1/12){const x=q[0]+(m[0]-q[0])*t,y=q[1]+(m[1]-q[1])*t;if(vv.walls.some(w=>w.kind!=='rail'&&distSeg(x,y,[w.x1,w.y1],[w.x2,w.y2])<w.t/2+.05))return true}return false};
  for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],L=hyp(B[0]-A[0],B[1]-A[1]);if(L<1)continue;let nx=(B[1]-A[1])/L,ny=-(B[0]-A[0])/L;const m=[(A[0]+B[0])/2,(A[1]+B[1])/2];if(pip(P,m[0]+nx*.1,m[1]+ny*.1)){nx=-nx;ny=-ny}
   for(const off of[1.5,2.2,3]){const q=[m[0]+nx*off,m[1]+ny*off];if(!vv.rooms.some(r=>pip(r.pts,q[0],q[1]))||OPv.some(o=>pip(o.P,q[0],q[1]))||vv.walls.some(w=>distSeg(q[0],q[1],[w.x1,w.y1],[w.x2,w.y2])<w.t/2+.7)||blocked(q,m))continue;cands.push({q,L});break}}
  if(!cands.length)return toast('Kein freier Standpunkt am Luftraum gefunden – Kamera bitte von Hand setzen');
  const through=q=>{let k=0;for(let t=1;t<20;t++){const x=q[0]+(sp[0]-q[0])*t/20,y=q[1]+(sp[1]-q[1])*t/20;if(pip(P,x,y))k++}return k};for(const c0 of cands)c0.th=through(c0.q);cands.sort((a,b)=>b.th-a.th||b.L-a.L);const best=cands[0];
  if(best.th)c=mkCam('Galerie → Sofa','OG',best.q,sp,0,1.5);else{c=mkCam('Galerie → Sofa','OG',best.q,pcen(P),0,1.5);toast('Das Sofa ist durch diesen Luftraum nicht zu sehen – die Kamera blickt auf die Mitte des Luftraums.')}}
 if(k==='po'){const it=E.items.find(isStair);if(!it)return toast('Keine Treppe im EG');const g=stairGeo(it),ld=(g.lands||[])[0];if(!ld)return toast('Diese Treppe hat kein Podest');const a=pcen(ld.p.map(q=>stW(it,q))),b=stW(it,g.E);c=mkCam('Podest → OG-Austritt','EG',a,b,ld.z,H+3)}
 if(!c)return;change(()=>(state.cams=state.cams||[]).push(c));setTool('select');S.sel={k:'cam',id:c.id};renderAll();camShow(c.id)}
const CV={on:false,id:null,vi:0,tmp:null};
const camCur=()=>CV.tmp||camsL().find(c=>c.id===CV.id)||null;
function camShow(id){const c=camsL().find(x=>x.id===id);if(!c)return;if(SXV.on)sectClose();CV.on=true;CV.id=id;CV.vi=state.ogi;CV.tmp=S.viewOnly?clone(c):null;$('#camv').hidden=false;document.body.classList.add('xopen');camOvRender()}
function camClose(){CV.on=false;CV.tmp=null;$('#camv').hidden=true;document.body.classList.remove('xopen');if(!S.viewOnly)renderAll()}
function camOvRender(){if(!CV.on)return;const c=camCur();if(!c){camClose();return}
 $('#camSel').innerHTML=camsL().map(x=>`<option value="${x.id}"${x.id===CV.id?' selected':''}>${esc(x.name)}</option>`).join('');$('#camVar').innerHTML=state.og.map((v,i)=>`<option value="${i}"${i===CV.vi?' selected':''}>${esc(v.name)}</option>`).join('');
 for(const[k,f]of[['eye',v=>(v*FTM).toFixed(2)],['tilt',v=>Math.round(v)],['fov',v=>Math.round(v)],['yaw',v=>Math.round(v)]]){const el=$('#cam_'+k);if(document.activeElement!==el)el.value=k==='eye'?(+c.eye*FTM).toFixed(2):Math.round(+c[k]||0);$('#camv_'+k).textContent=k==='eye'?`${f(+c.eye)} m`:`${f(+c[k]||0)}°`}
 const cv=$('#camC'),dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);camDraw(g,W,H,c,CV.vi);
 $('#camT').textContent=`${c.name} · ${c.fl} · Variante «${state.og[CV.vi].name}»${S.viewOnly?' · nur ansehen (Änderungen werden nicht gespeichert)':''}`}
function camSet(k,v){const c=camCur();if(!c)return;c[k]=v;if(!CV.tmp)persist();camOvRender()}
function camBind(){const r=$('#camv'),cv=$('#camC');let dr=null;
 r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='camX')camClose();if(b.id==='camPng'){const c=camCur();const a=document.createElement('a');a.href=camImage(c,CV.vi,1600,1000);a.download=`Innenansicht_${(c.name||'Kamera').replace(/[^\w\-äöüÄÖÜ]+/g,'_')}.png`;document.body.appendChild(a);a.click();a.remove()}});
 r.addEventListener('change',e=>{const t=e.target;if(t.id==='camSel'){const c=camsL().find(x=>x.id===t.value);CV.id=t.value;CV.tmp=S.viewOnly&&c?clone(c):null;camOvRender()}if(t.id==='camVar'){CV.vi=+t.value;camOvRender()}});
 r.addEventListener('input',e=>{const t=e.target,m=/^cam_(eye|tilt|fov|yaw)$/.exec(t.id);if(!m)return;const v=+t.value;if(!isFinite(v))return;camSet(m[1],m[1]==='eye'?n3(v/FTM):v)});
 cv.addEventListener('pointerdown',e=>{const c=camCur();if(!c)return;dr={x:e.clientX,y:e.clientY,yaw:+c.yaw||0,tilt:+c.tilt||0};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!dr)return;const c=camCur();c.yaw=Math.round((dr.yaw-(e.clientX-dr.x)*.25)*10)/10;c.tilt=Math.max(-80,Math.min(80,Math.round((dr.tilt+(e.clientY-dr.y)*.2)*10)/10));camOvRender()});
 const up=()=>{if(dr&&!CV.tmp)persist();dr=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();const c=camCur();if(!c)return;camSet('fov',Math.max(30,Math.min(110,Math.round((+c.fov||70)+Math.sign(e.deltaY)*3))))},{passive:false})}
function voCams(){return camsL().map(c=>`<button data-vocam="${c.id}">${esc(c.name)}</button>`).join('')}
function camPages(o,T){const X=L53(o.lang),C=camsL().filter(c=>c.pdf!==false),out=[];for(let i=0;i<C.length;i+=2){const fig=C.slice(i,i+2).map(c=>`<figure style="margin:0 0 4mm;text-align:center"><img src="${camImage(c,state.ogi,1400,875)}" style="width:${o.paper==='A3'?240:150}mm;max-width:100%;border:1px solid #ccc;display:block;margin:0 auto"><figcaption style="font-size:8.5pt;margin-top:1.5mm;text-align:left"><b>${esc(c.name)}</b> · ${esc(X.fl[c.fl]||c.fl)} · ${esc(X.eye)} ${((+c.eye||5.25)*FTM).toFixed(2)} m${+c.base?` · ${esc(X.base)} ${lvT(+c.base)} m`:''} · ${esc(X.look)} ${Math.round(+c.yaw||0)}° · ${esc(X.tilt)} ${Math.round(+c.tilt||0)}° · ${esc(X.fov)} ${Math.round(+c.fov||70)}°</figcaption></figure>`).join('');
  out.push(page({...o,scaleTxt:''},T,X.cams,curOG().name,`<div class="pp" style="justify-content:flex-start;align-items:stretch">${fig}</div><div class="pb" style="flex:none"><p style="font-size:7.5pt;color:#555;margin:0">${esc(X.camNote)}</p></div>`,''))}return out}

/* ---------- Ereignisse und Start ---------- */
function v53Click(d,o,e){
 if(d.act==='sflip'&&o&&S.sel?.k==='sect'){change(()=>{o.dir=o.dir===-1?1:-1});if(SXV.on)sectRender();return true}
 if(d.act==='sview'&&o){sectShow(o.id);return true}
 if(d.act==='cview'&&o){camShow(o.id);return true}
 if(d.act&&d.act.startsWith('campre:')){camPreset(d.act.slice(7));return true}
 return false}
function v53PanelClick(e){const a=e.target.closest('[data-sectsel]');if(a){S.sel={k:'sect',id:a.dataset.sectsel};setTool('select');renderAll();return true}const c=e.target.closest('[data-camsel]');if(c){S.sel={k:'cam',id:c.dataset.camsel};setTool('select');renderAll();return true}return false}
function v53Change(t,d,o){
 if(d.sc&&o&&S.sel?.k==='sect'){const k=d.sc,v=t.type==='checkbox'?t.checked:t.value;change(()=>{if(k==='name')o.name=String(v).trim()||o.name;else if(k==='pdf')o.pdf=!!v;else if(/^[ab][xy]$/.test(k)){const x=parseL(v);if(!isNaN(x))o[k[0]][k[1]==='x'?0:1]=n3(x)}else if(k==='bd'||k==='bw'){const x=parseFloat(String(v).replace(',','.'));o.beam={...(o.beam||{}),[k[1]]:isFinite(x)?Math.max(0,x):0};if(o.beam.u==null)o.beam.u=n3(hyp(o.b[0]-o.a[0],o.b[1]-o.a[1])/2)}else if(k==='bu'){const x=parseL(v);if(!isNaN(x))o.beam={...(o.beam||{}),u:n3(x)}}});if(SXV.on)sectRender();return true}
 if(d.cm&&o&&S.sel?.k==='cam'){const k=d.cm,v=t.type==='checkbox'?t.checked:t.value;change(()=>{if(k==='name')o.name=String(v).trim()||o.name;else if(k==='pdf')o.pdf=!!v;else if(k==='fl')o.fl=v==='OG'?'OG':'EG';else if(['x','y','base','eye'].includes(k)){const x=parseL(v);if(!isNaN(x))o[k]=n3(k==='eye'?Math.max(1,x):x)}else{const x=+v;if(isFinite(x))o[k]=k==='fov'?Math.max(30,Math.min(110,x)):k==='tilt'?Math.max(-80,Math.min(80,x)):x}});if(CV.on)camOvRender();return true}
 return false}
function v53Init(){IC.sect='<path d="M3 10h14" stroke-dasharray="4 2 1 2"/><path d="M4 10V5M16 10V5"/><path d="M2.5 6.5L4 4.5l1.5 2M14.5 6.5L16 4.5l1.5 2"/>';IC.cam='<rect x="2.5" y="6" width="11" height="8" rx="1.5"/><path d="M13.5 9l4-2.5v7l-4-2.5"/>';
 if(!TGRP[4][2].includes('sect'))TGRP[4][2].push('sect','cam');for(const l of[['sect','Schnittlinien','sect'],['cam','Kameras','cam']])if(!LAYERS.some(x=>x[0]===l[0]))LAYERS.push(l);
 PKTPL.fam.sh.includes('cams')||PKTPL.fam.sh.push('cams');PKTPL.arch.sh.includes('sect')||PKTPL.arch.sh.push('sect','cams');
 toolsRender();sectBind();camBind();addEventListener('resize',()=>{if(CV.on)camOvRender()})}
