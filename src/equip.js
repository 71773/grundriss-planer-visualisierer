/* =====================================================================================
   V4.8 · Geräte und Anschlüsse · Split-Klimageräte · Kühllast · Händlerangebote
   ===================================================================================== */
const EQ={socket:{n:'Steckdose',p:'SD',m:'wall',z:1,off:.06},fixed:{n:'Geräteanschluss (fest)',p:'GA',m:'wall',z:1.6,off:.06},lan:{n:'Router / LAN',p:'NW',m:'wall',z:1,off:.06},fan:{n:'Deckenventilator',p:'VE',m:'ceil'},acin:{n:'Klima Innengerät',p:'KI',m:'wall',z:7.2,off:.45,w:2.95},acout:{n:'Klima Aussengerät',p:'KA',m:'wall',z:1,off:.75,w:2.6}};
const EQN={de:{socket:'Steckdose',fixed:'Geräteanschluss fest',lan:'Router / LAN',fan:'Deckenventilator',acin:'Klima Innengerät',acout:'Klima Aussengerät'},en:{socket:'Socket outlet',fixed:'Fixed appliance connection',lan:'Router / LAN',fan:'Ceiling fan',acin:'Split AC indoor unit',acout:'Split AC outdoor unit'},ta:{socket:'மின் இணைப்புப் புள்ளி',fixed:'நிலையான சாதன இணைப்பு',lan:'ரூட்டர் / LAN',fan:'கூரை மின்விசிறி',acin:'குளிரூட்டி உள் அலகு',acout:'குளிரூட்டி வெளி அலகு'}};
const USE={nacht:['nachts (18–8 Uhr)',[18,19,20,21,22,23,0,1,2,3,4,5,6,7]],abend:['abends (16–24 Uhr)',[16,17,18,19,20,21,22,23]],tag:['tagsüber (8–23 Uhr)',[8,9,10,11,12,13,14,15,16,17,18,19,20,21,22]],immer:['ganztags',[...Array(24).keys()]]};
const appsOf=f=>f.apps||(f.apps=[]),zonesOf=f=>f.zones||(f.zones=[]);
function climate(){if(!state.climate)state.climate={Ti:25,RHi:55,glaze:'unknown',roofIns:'unknown',wallIns:'none',ach:.7,eqW:3,shade:'none'};if(!Array.isArray(state.offers))state.offers=[];return state.climate}
/* ---------- Auslegungsdaten Jaffna (offline hinterlegt) ---------- */
const CLD={Tdb:35,DR:7.6,Tdp:25.5,date:'2026-04-15',A:1136,B:.180,C:.097,CN:.95,rho:.2,ho:17,
 src:'Klimanormwerte Jaffna 1991–2020 (NOAA, Department of Meteorology Sri Lanka): wärmster Monat April, mittleres Tagesmaximum 33.8 °C, mittleres Tagesminimum 26.2 °C, Rekord 38.7 °C.',
 basis:'Aussen 35.0 °C trocken (Monatsmittel April + 1.2 K), Tagesschwankung 7.6 K, Taupunkt 25.5 °C (feuchtes Küstenklima), Auslegungstag 15. April, Standort 9.673839 N / 80.170908 O, Zeitzone Asia/Colombo.',
 method:'Stündliche Spitzenlast (0–23 Uhr) nach den Grundsätzen des ASHRAE Handbook Fundamentals: Tagesgang der Aussentemperatur (2009, Kap. 14, Tab. 6), Klarhimmel-Einstrahlung mit Konstanten A, B, C für April (1997, Kap. 29), Sonnenstand aus dem Sonnenverlauf des Planers. Wände und Dach über die Sonnenlufttemperatur mit Zeitverzug und Dämpfung je Bauweise, Fenster mit Wärmedurchgang und Sonneneintrag (35 % um 2 h verzögert), Verschattung durch das 3D-Modell (Strahltest je Stunde), Personen 75 W fühlbar + 55 W latent, Geräte und Licht, Luftwechsel fühlbar und latent (Feuchte). Innenwände gegen Nachbarräume und der Boden auf Erdreich werden nicht angesetzt. Empfohlene Gerätegrösse = Spitzenlast + 10 % Reserve.'};
const FRD=[.82,.88,.92,.95,.98,1,.98,.91,.74,.55,.38,.23,.13,.05,0,0,.06,.14,.24,.39,.5,.59,.68,.75];/* Index = Stunde 0..23 (ASHRAE: Stunde 24 = 0) */
const toutH=h=>CLD.Tdb-CLD.DR*FRD[h];
const pws=T=>.6108*Math.exp(17.27*T/(T+237.3));const Wof=pv=>.622*pv/(101.325-pv);
const UW={none:2.4,some:1.0,good:.5},UR={flat:{none:3.0,some:1.1,good:.45},tile:{none:2.0,some:.9,good:.4},sheet:{none:2.6,some:1.0,good:.45}},AR={flat:.7,tile:.65,sheet:.6};
const GLZ={single:{n:'Einfachglas klar',U:5.8,g:.82},tint:{n:'Sonnenschutzglas einfach',U:5.8,g:.55},double:{n:'Isolierglas Low-E',U:2.8,g:.4}};
const INS={none:'ungedämmt',some:'leicht gedämmt (ca. 25 mm)',good:'gut gedämmt (ab 50 mm)',unknown:'unbekannt'};
const BTU=3.41214,ACCL=[9000,12000,18000,24000,30000];
const acClass=W=>{const b=W*BTU*1.1;return ACCL.find(c=>c>=b)||null};
function sunPlanVec(sp,dAz=0){const h=sp.alt*R_,v=rotCW(doorDir(),sp.az-(sunAz()+dAz));return[v[0]*Math.cos(h),v[1]*Math.cos(h),Math.sin(h)]}
/* Einstrahlung (W/m²) auf eine Fläche mit Normale n (Plan-Koordinaten, z nach oben) */
function irr(sp,s,n,lit){if(sp.alt<=0)return{dir:0,dif:0};const sa=Math.sin(sp.alt*R_),Edn=CLD.CN*CLD.A*Math.exp(-CLD.B/Math.max(.05,sa)),c=n[0]*s[0]+n[1]*s[1]+n[2]*s[2],dir=Edn*Math.max(0,c)*(lit??1);
 if(Math.abs(n[2])>.9)return{dir,dif:CLD.C*Edn};const Y=Math.max(.45,.55+.437*c+.313*c*c);return{dir,dif:CLD.C*Edn*Y+Edn*(CLD.C+sa)*CLD.rho*.5}}
/* ---------- Geometrie je Raum ---------- */
function roomPoly(r){return r.pts}
function opH(kind){return kind==='window'?[3,7]:kind==='vent'?[5.5,7]:kind==='slide'?[0,7.2]:null}
function roomEnv(f,fl,r){const P=r.pts,n=P.length,ccw=polyA2(P)>0,H=st().H,edges=[],rooms=f.rooms.filter(q=>q!==r&&!q.open);
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=hyp(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=ccw?uy:-uy,ny=ccw?-ux:ux;
  /* nach aussen zeigende Normale: Testpunkt ausserhalb des Raums */const tx=(a[0]+b[0])/2+nx*.2,ty=(a[1]+b[1])/2+ny*.2;const sg=pip(P,tx,ty)?-1:1,NX=nx*sg,NY=ny*sg;
  let ext=0;const segs=[];const N=Math.max(2,Math.round(L/.5));for(let k=0;k<N;k++){const t=(k+.5)*L/N,x=a[0]+ux*t,y=a[1]+uy*t,q=[x+NX*1.3,y+NY*1.3],inside=rooms.some(o=>pip(o.pts,q[0],q[1]));if(!inside){ext+=L/N;segs.push(t)}}
  if(ext<.2)continue;const ws=f.walls.filter(w=>w.kind!=='rail').map(w=>({w,i:wI(w)})).filter(({w,i})=>Math.abs(i.ux*uy-i.uy*ux)<.05&&Math.abs((a[0]-w.x1)*i.nx+(a[1]-w.y1)*i.ny)<w.t/2+.45);
  const glass=ws.filter(q=>q.w.kind==='glass').reduce((s,q)=>{const t0=(q.w.x1-a[0])*ux+(q.w.y1-a[1])*uy,t1=(q.w.x2-a[0])*ux+(q.w.y2-a[1])*uy;return s+Math.max(0,Math.min(L,Math.max(t0,t1))-Math.max(0,Math.min(t0,t1)))},0);
  const wins=[];for(const{w,i}of ws)for(const op of f.openings.filter(o=>o.wall===w.id)){const hz=opH(op.kind);if(!hz)continue;const cx=w.x1+i.ux*op.pos,cy=w.y1+i.uy*op.pos,t=(cx-a[0])*ux+(cy-a[1])*uy;if(t<-.2||t>L+.2)continue;if(!segs.some(s=>Math.abs(s-t)<op.w/2+.5))continue;wins.push({op,t,A:op.w*(hz[1]-hz[0])*M2*.8,hz,label:op.label||''})}
  const col=(()=>{const w=ws.find(q=>q.w.kind!=='glass');if(!w)return DEFW;const dt=w.i.nx*NX+w.i.ny*NY;return(dt>0?w.w.cA:w.w.cB)||DEFW})();
  const wt=ws.reduce((m,q)=>Math.max(m,q.w.t),.5);edges.push({a,b,u:[ux,uy],n:[NX,NY],L,ext,segs,wins,glass,col,off:wt+.2})}
 return edges}
/* Dachanteil über dem Raum: Rasterprobe – EG unter OG-Raum = Innendecke; sonst Decke als Dach (Beton) oder modelliertes Dach */
function roomRoof(f,fl,r){const og=fl==='OG',ogf=curOG(),bb=bbox(r.pts),st2=.75,o={flat:0,tile:0,sheet:0,inner:0};let n=0;
 for(let x=bb[0]+st2/2;x<bb[2];x+=st2)for(let y=bb[1]+st2/2;y<bb[3];y+=st2){if(!pip(r.pts,x,y))continue;n++;let k=null;
  if(!og&&ogf.rooms.some(q=>!q.open&&pip(q.pts,x,y)))k='inner';else{const rf=(f.roofs||[]).concat(og?[]:[]).find(R=>R.pts&&R.pts.length>2&&pip(R.pts,x,y));k=rf?(rf.mat==='tile'?'tile':rf.mat==='sheet'?'sheet':'flat'):'flat'}o[k]++}
 const A=polyArea(r.pts)*M2;for(const k in o)o[k]=n?o[k]/n*A:0;return o}
function polyArea(P){return Math.abs(polyA2(P))}
/* Verschattung durch das 3D-Modell: Anteil besonnter Prüfpunkte */
let SHD={key:'',G:null,c:new Map()};
function shadeGrid(){const key=JSON.stringify([state.EG.walls,state.EG.roofs,state.EG.openings,curOG().walls,curOG().roofs,curOG().openings,state.cols,curOG().cols,curOG().colOff,state.ogi,st().H]);if(SHD.key===key&&SHD.G)return SHD;
 const F=faces3D({w:'both',roof:true,furn:false,cap:false}).filter(f=>f.lvl>=0);for(const f of F)f._pl=planeOf(f);SHD={key,G:occGrid({F:F.filter(f=>f._pl)}),c:new Map()};return SHD}
function litFrac(pts,n,s,off=.75){if(s[2]<=0)return 0;const G=shadeGrid().G;let k=0;for(const p of pts){const a=[p[0]+n[0]*off,p[1]+n[1]*off,p[2]+.02],b=[a[0]+s[0]*70,a[1]+s[1]*70,a[2]+s[2]*70];if(!blocked(G,a,b,null))k++}return pts.length?k/pts.length:1}
/* ---------- Kühllast ---------- */
function roomPar(r){const C=climate(),o={...C,...(r.cl||{})},nm=(r.name||'').toLowerCase();
 const bed=/schlaf|zimmer|bed|master|eltern|kinder/.test(nm),liv=/wohn|famil|halle|living|ess|stube/.test(nm),kit=/küche|kitchen/.test(nm);
 if(o.occ==null)o.occ=bed?2:liv?4:kit?2:2;if(!o.use)o.use=bed?'nacht':'tag';o._occSet=r.cl&&r.cl.occ!=null;o._useSet=!!(r.cl&&r.cl.use);return o}
function roomLoad(f,fl,r,V={}){const p=roomPar(r),H=st().H,Hm=H*FTM,A=polyArea(r.pts)*M2,Vol=A*Hm,Ti=+p.Ti||25,Wi=Wof(pws(Ti)*(+p.RHi||55)/100),Wo=Wof(pws(CLD.Tdp)),z0=fl==='OG'?H:0;
 const env=roomEnv(f,fl,r),rf=roomRoof(f,fl,r),uw=UW[p.wallIns]||UW.none,rIns=V.roofIns||(p.roofIns==='unknown'?'some':p.roofIns),gz=V.glaze||(p.glaze==='unknown'?'single':p.glaze),G=GLZ[gz]||GLZ.single,iac=p.shade==='curtain'?.75:1,dAz=V.dAz||0,use=new Set(USE[p.use]?.[1]||USE.tag[1]);
 const hours=[...Array(24).keys()],sp=hours.map(h=>sunPos(CLD.date,h*60)),S3=sp.map(q=>q.alt>0?sunPlanVec(q,dAz):[0,0,-1]),To=hours.map(toutH);
 const comp=()=>hours.map(()=>0),Q={roof:comp(),wall:comp(),gcond:comp(),gsol:comp(),ppl:comp(),eq:comp(),infS:comp(),infL:comp(),pplL:comp()},solBy={};
 /* Dach */const ra={flat:rf.flat,tile:rf.tile,sheet:rf.sheet};
 for(const k of['flat','tile','sheet']){const Ar=ra[k];if(Ar<.05)continue;const U=UR[k][rIns],al=AR[k],ph=k==='flat'?({none:5,some:6,good:7}[rIns]):k==='tile'?1:0,fd=k==='flat'?({none:.45,some:.3,good:.2}[rIns]):k==='tile'?.85:1,att=k==='flat'?1:k==='tile'?.6:.8;
  const Tsa=hours.map(h=>{const I=irr(sp[h],S3[h],[0,0,1]);return To[h]+att*(al*(I.dir+I.dif)/CLD.ho-3.9)}),m=Tsa.reduce((a,b)=>a+b,0)/24;for(const h of hours)Q.roof[h]+=U*Ar*(m-Ti+fd*(Tsa[(h-ph+24)%24]-m))}
 /* Wände und Fenster */
 for(const e of env){const n3v=[e.n[0],e.n[1],0],Agl=e.glass*(H-1)*M2*.85,Awin=e.wins.reduce((s,w)=>s+w.A,0)+Agl,Aw=Math.max(0,e.ext*FTM*Hm-Awin/.8),lum=(()=>{const[r1,g1,b1]=hex(e.col);return(.3*r1+.59*g1+.11*b1)/255})(),al=Math.max(.3,Math.min(.9,.95-.65*lum));
  const mid=e.segs.length?e.segs[Math.floor(e.segs.length/2)]:e.L/2,wp=[.15,.5,.85].map(q=>{const t=e.segs.length?e.segs[Math.floor(q*(e.segs.length-1))]:e.L*q;return[e.a[0]+e.u[0]*t,e.a[1]+e.u[1]*t]}),WP=[];for(const[x,y]of wp)for(const zz of[1.5,4.5,7.5])WP.push([x,y,z0+zz]);
  const litW=hours.map(h=>sp[h].alt>0?litFrac(WP,n3v,S3[h],e.off):0),Tsa=hours.map(h=>{const I=irr(sp[h],S3[h],n3v,litW[h]);return To[h]+al*(I.dir+I.dif)/CLD.ho}),m=Tsa.reduce((a,b)=>a+b,0)/24;
  for(const h of hours)Q.wall[h]+=uw*Aw*(m-Ti+.35*(Tsa[(h-6+24)%24]-m));
  const az=((cwAng(doorDir(),e.n)+sunAz()+dAz)%360+360)%360,dn=dirName(az);
  const glz=[...e.wins.map(w=>({A:w.A,t:w.t,z:(w.hz[0]+w.hz[1])/2})),...(Agl>0?[{A:Agl,t:mid,z:(H-1)/2}]:[])];
  for(const w of glz){const P=[-.3,0,.3].map(d=>[e.a[0]+e.u[0]*(w.t+d),e.a[1]+e.u[1]*(w.t+d),z0+w.z]),raw=hours.map(h=>{if(sp[h].alt<=0)return 0;const lf=litFrac(P,n3v,S3[h],e.off),I=irr(sp[h],S3[h],n3v,lf);return w.A*G.g*iac*(I.dir+I.dif)});
   for(const h of hours){const q=.65*raw[h]+.35*raw[(h-2+24)%24];Q.gsol[h]+=q;solBy[dn]=(solBy[dn]||[]);solBy[dn][h]=(solBy[dn][h]||0)+q;Q.gcond[h]+=G.U*w.A*(To[h]-Ti)}}}
 /* Personen, Geräte, Licht, Luftwechsel */
 const inR=(x,y)=>pip(r.pts,x,y),apps=appsOf(f).filter(a=>a.x!=null&&inR(a.x,a.y)&&a.t!=='acin'&&a.t!=='acout'),lts=(f.lights||[]).filter(l=>{const[x,y]=l.pts?ptAlong(l.pts,stripLen(l)/2):[l.x,l.y];return inR(x,y)});
 const lW=lts.reduce((s,l)=>s+(l.pts?(+l.lm||0)*stripLen(l)*FTM:(+l.lm||0))/80,0);
 for(const h of hours){const on=use.has(h);if(on){Q.ppl[h]=p.occ*75;Q.pplL[h]=p.occ*55;Q.eq[h]=(+p.eqW||0)*A+(h>=18||h<=6?lW:0)}
  for(const a of apps){const pw=+a.pw||0;if(!pw)continue;const hs=hrsSet(a.hrs);if(hs?hs.has(h):on)Q.eq[h]+=pw}
  Q.infS[h]=.335*(+p.ach||.7)*Vol*(To[h]-Ti);Q.infL[h]=816.7*(+p.ach||.7)*Vol*Math.max(0,Wo-Wi)}
 const tot=hours.map(h=>Object.values(Q).reduce((s,c)=>s+c[h],0));
 return{r,p,A,Vol,env,rf,Q,tot,use,solBy,Ti,rIns,gz}}
function hrsSet(s){if(!s)return null;const o=new Set();for(const part of String(s).split(',')){const m=part.trim().match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/);if(!m)continue;let a=+m[1]%24,b=+m[2]%24;for(let k=0;k<24&&a!==b;k++){o.add(a);a=(a+1)%24}}return o.size?o:null}
/* Zone = ein oder mehrere zusammenhängende Räume; Spitzenwert über die Nutzungsstunden */
function zoneRooms(f,z){return z.rooms.map(id=>f.rooms.find(r=>r.id===id)).filter(Boolean)}
function zoneCalc(f,fl,z,V={}){const R=zoneRooms(f,z).map(r=>roomLoad(f,fl,r,V));if(!R.length)return null;const use=new Set();R.forEach(x=>x.use.forEach(h=>use.add(h)));
 let best=-1,bh=0;for(let h=0;h<24;h++){if(!use.has(h))continue;const t=R.reduce((s,x)=>s+x.tot[h],0);if(t>best){best=t;bh=h}}
 const c={};for(const x of R)for(const k in x.Q)c[k]=(c[k]||0)+x.Q[k][bh];return{R,W:best,h:bh,c,lat:(c.pplL||0)+(c.infL||0)}}
function coolRes(f,fl,z){shadeGrid();const k=JSON.stringify([fl,z,state.climate,f.rooms.filter(r=>z.rooms.includes(r.id)),appsOf(f).filter(a=>a.pw).map(a=>[a.x,a.y,a.pw,a.hrs]),(f.lights||[]).map(l=>[l.x,l.y,l.lm,l.pts]),sunAz(),sunSet()]);const C=SHD.c;if(C.has(k))return C.get(k);
 const base=zoneCalc(f,fl,z);if(!base){C.set(k,null);return null}const R0=zoneRooms(f,z),P=R0.map(roomPar),U=[];
 const hasRoof=base.R.some(x=>x.rf.flat+x.rf.tile+x.rf.sheet>.5),hasGl=base.R.some(x=>x.env.some(e=>e.wins.length||e.glass>.1));
 if(hasRoof&&P.some(p=>p.roofIns==='unknown'))U.push({k:'roof',lo:{roofIns:'good'},hi:{roofIns:'none'},n:'Dachdämmung',q:'Dachaufbau vor Bestellung bestätigen (Dämmung ja/nein, Stärke).'});
 if(hasGl&&P.some(p=>p.glaze==='unknown'))U.push({k:'glaze',lo:{glaze:'double'},hi:{glaze:'single'},n:'Verglasung',q:'Fensterglas beim Fensterbauer bestätigen (Einfachglas, Sonnenschutzglas oder Isolierglas).'});
 if(!sunSet())U.push({k:'orient',lo:{dAz:-30},hi:{dAz:30},n:'Nordausrichtung (geschätzt)',q:'Nordrichtung im Sonnenverlauf festlegen (Pfeil auf Lageplan oder Kompass).'});
 const one=v=>zoneCalc(f,fl,z,v).W;for(const u of U){const a=one(u.lo),b=one(u.hi);u.a=Math.min(a,b);u.b=Math.max(a,b)}
 const all=(w)=>Object.assign({},...U.map(u=>u[w]));let lo=base.W,hi=base.W;if(U.length){const a=one(all('lo')),b=one(all('hi'));const o2=U.find(u=>u.k==='orient');lo=Math.min(a,b,base.W);hi=Math.max(a,b,base.W);if(o2){lo=Math.min(lo,o2.a);hi=Math.max(hi,o2.b)}}
 const res={...base,lo,hi,U,cls:acClass(base.W),clsLo:acClass(lo),clsHi:acClass(hi)};C.set(k,res);return res}
const fmtW=W=>`${Math.round(W*BTU/100)*100} BTU/h · ${(W/1000).toFixed(1)} kW`;
const fmtBTU=W=>(Math.round(W*BTU/100)*100).toLocaleString('de-CH');
function topFactors(res){const c=res.c,L=[];const rA=res.R.reduce((s,x)=>s+x.rf.flat+x.rf.tile+x.rf.sheet,0),ins=res.R[0]?.rIns;
 if(c.roof>0)L.push([c.roof,`Dach über dem Raum (${INS[res.R[0].p.roofIns]||INS[ins]}, ${rA.toFixed(0)} m²)`]);
 const sb={};for(const x of res.R)for(const d in x.solBy)sb[d]=(sb[d]||0)+(x.solBy[d][res.h]||0);for(const d in sb)if(sb[d]>20)L.push([sb[d],`Sonne durch Fenster nach ${d}`]);
 if(c.wall>0)L.push([c.wall,'Aussenwände']);if(c.gcond>0)L.push([c.gcond,'Wärmedurchgang Fenster']);L.push([c.ppl+c.pplL,`Personen (${res.R.reduce((s,x)=>s+x.p.occ,0)})`]);if(c.eq>0)L.push([c.eq,'Geräte und Licht']);L.push([c.infS+c.infL,'Feuchte, warme Aussenluft (Luftwechsel)']);
 return L.sort((a,b)=>b[0]-a[0]).slice(0,3)}
/* ---------- Angebote ---------- */
const kWof=o=>+o.cap>0?(o.unit==='btu'?+o.cap/BTU/1000:+o.cap):0;
const kWv=(o,k)=>+o[k]>0?(o.unit==='btu'?+o[k]/BTU/1000:+o[k]):0;
function offerFit(of,res,others=0){if(!(kWof(of)>0))return{s:'miss',t:'Produktangaben fehlen',d:'Kühlleistung fehlt'};const cap=kWof(of)*1000+others,mx=(kWv(of,'capMax')*1000||kWof(of)*1000)+others,lo=res.lo,hi=res.hi,miss=!(+of.pin>0);
 let s,t;if(mx<lo*.95){s='low';t='Leistung voraussichtlich zu gering'}else if(cap<hi*.95&&mx<hi){s='low';t=hi-lo>50?'je nach offener Angabe zu gering':'Leistung voraussichtlich zu gering'}else if(cap>1.6*hi){s='big';t='deutlich überdimensioniert'}else{s='ok';t='passt'}
 const det=`${(kWof(of)).toFixed(2)} kW Kühlleistung${others?` + ${(others/1000).toFixed(2)} kW weitere Innengeräte der Zone`:''} gegen ${(res.lo/1000).toFixed(2)}${res.hi>res.lo+1?'–'+(res.hi/1000).toFixed(2):''} kW Bedarf`;
 const notes=[];if(miss)notes.push('Aufnahmeleistung fehlt');if(kWv(of,'capMin')>0&&kWv(of,'capMin')*1000>.5*res.lo)notes.push('kleinste Leistungsstufe hoch – taktet bei Teillast');
 if(s==='ok'&&miss)return{s:'miss',t:'Produktangaben fehlen',d:det+' – Kühlleistung würde passen',n:notes};return{s,t,d:det,n:notes}}
const FITC={ok:'#15803d',low:'#b91c1c',big:'#b45309',miss:'#6b7280'};
/* ---------- Plan ---------- */
function eqDefAt(f,t,p){const d=EQ[t];let x=p.x,y=p.y,rot=0;if(d.m==='wall'){const sw=snapWall(p,f,3);if(sw){const sd=sw.sd,off=sw.w.t/2+(d.off||.06);x=sw.w.x1+sw.i.ux*sw.t+sw.i.nx*sd*off;y=sw.w.y1+sw.i.uy*sw.t+sw.i.ny*sd*off;rot=Math.atan2(sw.i.ny*sd,sw.i.nx*sd)*180/Math.PI}}return{x,y,rot}}
function mkApp(f,fl,t,x,y,rot){const d=EQ[t],o={id:uid('eq'),t,code:nextCode(f,d.p,fl),x:n3(x),y:n3(y),rot:n3((((rot||0)%360)+360)%360),z:d.m==='ceil'?n3(ceilZ(f,x,y)-.9):d.z};
 if(t==='socket'){o.n=2;o.pw=0}if(t==='fixed'){o.name='Gerät';o.pw=2000}if(t==='lan')o.pw=12;if(t==='fan'){o.dia=52;o.pw=70;o.sweep=true}if(t==='acin'){o.out=null;o.zone=null;o.model=null;o.pipe=[];o.cond=[];o.rc=false}appsOf(f).push(o);return o}
function eqRoomAt(f,o){const a=(+o.rot||0)*R_,q=[o.x+Math.cos(a)*1.6,o.y+Math.sin(a)*1.6];return f.rooms.find(r=>!r.open&&pip(r.pts,q[0],q[1]))||f.rooms.find(r=>!r.open&&pip(r.pts,o.x,o.y))||null}
function zoneOfRoom(f,rid){return zonesOf(f).find(z=>z.rooms.includes(rid))||null}
function roomsAdj(a,b){for(const p of a.pts)for(let i=0;i<b.pts.length;i++){const q=b.pts[i],r=b.pts[(i+1)%b.pts.length];if(distSeg(p[0],p[1],q,r)<1.1)return true}for(const p of b.pts)for(let i=0;i<a.pts.length;i++){const q=a.pts[i],r=a.pts[(i+1)%a.pts.length];if(distSeg(p[0],p[1],q,r)<1.1)return true}return false}
function eqSym(o){const c='#0e7490',fl='#e0f2fe',sw=.06;switch(o.t){
 case'socket':return `<path d="M0 -.3A.3 .3 0 0 1 0 .3Z" fill="#fff" stroke="#111" stroke-width="${sw}"/><path d="M0 -.3V.3" stroke="#111" stroke-width=".08"/>${(+o.n||1)>1?`<path d="M.12 -.12V.12M.2 -.1V.1" stroke="#111" stroke-width=".04"/>`:''}`;
 case'fixed':return `<rect x="0" y="-.28" width=".56" height=".56" fill="#fff" stroke="#111" stroke-width="${sw}"/><path d="M0 -.28L.56 .28" stroke="#111" stroke-width=".05"/>`;
 case'lan':return `<rect x="0" y="-.26" width=".6" height=".52" rx=".06" fill="#ecfeff" stroke="${c}" stroke-width="${sw}"/><text x=".3" y=".11" font-size=".28" text-anchor="middle" fill="${c}" font-weight="700">LAN</text>`;
 case'fan':return `<circle r=".22" fill="${fl}" stroke="${c}" stroke-width="${sw}"/>${[0,120,240].map(a=>`<path d="M0 0L.6 -.12L.62 .1Z" fill="${c}" opacity=".8" transform="rotate(${a})"/>`).join('')}`;
 case'acin':{const w=EQ.acin.w;return `<rect x="-.35" y="${-w/2}" width=".7" height="${w}" rx=".08" fill="${fl}" stroke="${c}" stroke-width=".07"/><path d="M.22 ${-w/2+.2}V${w/2-.2}" stroke="${c}" stroke-width=".05"/><text x="-.02" y=".12" font-size=".36" text-anchor="middle" fill="${c}" font-weight="700" transform="rotate(90)">AC</text>`}
 case'acout':{const w=EQ.acout.w;return `<rect x="-.55" y="${-w/2}" width="1.1" height="${w}" rx=".05" fill="#f1f5f9" stroke="#334155" stroke-width=".07"/><circle cx="0" cy="-.25" r=".42" fill="none" stroke="#334155" stroke-width=".05"/><path d="M-.3 -.25H.3M0 -.55V.05" stroke="#334155" stroke-width=".04"/>`}}return''}
function appG(f,k,O={}){const exp=!!O.exp,ed=!exp,fs=exp?.82:Math.min(.7,Math.max(.3,11*k)),SCL=exp?1.4:1,halo=`class="tx tb halo" font-size="${n3(fs)}" pointer-events="none"`;let s='<g class="apps">';const A=appsOf(f),byId=id=>A.find(a=>a.id===id);
 if(ed&&S.sel?.k==='app'){const o=byId(S.sel.id);if(o&&o.t==='acin'){const z=o.zone&&zonesOf(f).find(q=>q.id===o.zone),rs=z?zoneRooms(f,z):[eqRoomAt(f,o)].filter(Boolean);for(const r of rs)s+=`<polygon points="${r.pts.map(q=>n3(q[0])+','+n3(q[1])).join(' ')}" fill="rgba(14,165,233,.16)" stroke="#0284c7" stroke-width="${n3(2.4*k)}" stroke-dasharray="${z?'':`${n3(6*k)} ${n3(4*k)}`}" pointer-events="none"/>`}}
 if(S.pickZone)for(const r of f.rooms.filter(r=>!r.open))s+=`<polygon points="${r.pts.map(q=>n3(q[0])+','+n3(q[1])).join(' ')}" fill="rgba(14,165,233,.05)" stroke="#7dd3fc" stroke-width="${n3(k)}" pointer-events="none"/>`;
 for(const o of A)if(o.t==='acin'){const out=byId(o.out);const route=(pts,end)=>[[o.x,o.y],...(pts||[]),...(end?[end]:[])];
  if(out){const P=route(o.pipe,[out.x,out.y]);s+=`<path d="M${P.map(q=>n3(q[0])+' '+n3(q[1])).join('L')}" stroke="#0891b2" stroke-width="${exp?.1:n3(2.2*k)}" fill="none" stroke-linejoin="round" pointer-events="none"/>`;if(!(o.pipe||[]).length)s+=`<path d="M${n3(o.x)} ${n3(o.y)}L${n3(out.x)} ${n3(out.y)}" stroke="#0891b2" stroke-width="${exp?.05:n3(1.2*k)}" stroke-dasharray="${exp?'.3 .2':`${n3(5*k)} ${n3(4*k)}`}" pointer-events="none"/>`}
  if((o.cond||[]).length){const P=route(o.cond);const a=P[P.length-1],b=P[P.length-2]||P[0],an=Math.atan2(a[1]-b[1],a[0]-b[0])*180/Math.PI;s+=`<path d="M${P.map(q=>n3(q[0])+' '+n3(q[1])).join('L')}" stroke="#1d4ed8" stroke-width="${exp?.07:n3(1.6*k)}" stroke-dasharray="${exp?'.12 .14':`${n3(2*k)} ${n3(3*k)}`}" fill="none" pointer-events="none"/><path d="M0 0L-.5 -.25L-.5 .25Z" fill="#1d4ed8" transform="translate(${n3(a[0])} ${n3(a[1])}) rotate(${n3(an)})" pointer-events="none"/>`}}
 if(S.route){const o=byId(S.route.id);if(o){const P=[[o.x,o.y],...S.route.pts,...(S.cursor?[[S.cursor.x,S.cursor.y]]:[])];s+=`<path d="M${P.map(q=>n3(q[0])+' '+n3(q[1])).join('L')}" stroke="${S.route.k==='pipe'?'#0891b2':'#1d4ed8'}" stroke-width="${n3(2*k)}" stroke-dasharray="${n3(5*k)} ${n3(3*k)}" fill="none" pointer-events="none"/>`}}
 for(const o of A){const id=ed?`data-k="app" data-id="${o.id}" style="cursor:pointer"`:'';
  if(o.t==='fan'&&o.sweep!==false){const r=(+o.dia||52)/24;s+=`<circle cx="${n3(o.x)}" cy="${n3(o.y)}" r="${n3(r)}" fill="rgba(14,116,144,.05)" stroke="#0e7490" stroke-width="${exp?.04:n3(1.1*k)}" stroke-dasharray="${exp?'.25 .15':`${n3(5*k)} ${n3(3*k)}`}" pointer-events="none"/>`}
  const sel=ed&&S.sel?.k==='app'&&S.sel.id===o.id;s+=`<g ${id}><g transform="translate(${n3(o.x)} ${n3(o.y)}) rotate(${n3(+o.rot||0)}) scale(${SCL})">${eqSym(o)}</g>${sel?`<circle cx="${n3(o.x)}" cy="${n3(o.y)}" r="${n3(Math.max(.6,9*k))}" fill="none" stroke="#2563eb" stroke-width="${n3(2*k)}" pointer-events="none"/>`:''}`;
  const a=(+o.rot||0)*R_,wl=['socket','fixed','lan','acin','acout'].includes(o.t),off=o.t==='acin'?1.25:o.t==='acout'?1.6:1.1,lx=wl?o.x+Math.cos(a)*off*SCL:o.x+.6*SCL,ly=wl?o.y+Math.sin(a)*off*SCL+fs*.35:o.y-.5*SCL;
  s+=`<text x="${n3(lx)}" y="${n3(ly)}" ${wl?'text-anchor="middle"':''} ${halo} fill="#0e7490">${esc(o.code||'')}</text></g>`}
 return s+'</g>'}
/* ---------- Werkzeug ---------- */
function eqDown(p,e){const f=cur(),fl=flOf(f),t=S.opt.eq||'socket',el=e.target.closest('[data-k]');
 if(S.route){const o=appsOf(f).find(a=>a.id===S.route.id);if(!o){S.route=null;return}const q=snapPt(p);if(S.route.k==='pipe'){const out=appsOf(f).find(a=>a.id===o.out);if(out&&hyp(q.x-out.x,q.y-out.y)<Math.max(1,12/view.s)){routeEnd();return}}S.route.pts.push([n3(q.x),n3(q.y)]);render2D();return}
 if(S.pickOut){const o=appsOf(f).find(a=>a.id===S.pickOut.id);S.pickOut=null;if(!o)return;const hit=el?.dataset.k==='app'?appsOf(f).find(a=>a.id===el.dataset.id&&a.t==='acout'):appsOf(f).filter(a=>a.t==='acout').map(a=>[a,hyp(a.x-p.x,a.y-p.y)]).filter(x=>x[1]<Math.max(1.5,14/view.s)).sort((a,b)=>a[1]-b[1])[0]?.[0];
  change(()=>{let out=hit;if(!out){const d=eqDefAt(f,'acout',p);out=mkApp(f,fl,'acout',d.x,d.y,d.rot)}o.out=out.id;S.sel={k:'app',id:o.id}});toast(`${o.code} mit Aussengerät ${appsOf(f).find(a=>a.id===o.out).code} verbunden`);return}
 if(S.pickZone){const z=zonesOf(f).find(q=>q.id===S.pickZone.zid),r=f.rooms.find(q=>!q.open&&pip(q.pts,p.x,p.y));S.pickZone=null;if(!z||!r){toast('Kein Innenraum getroffen');renderAll();return}
  if(z.rooms.includes(r.id)){toast(`${r.name} gehört schon zur Zone`);renderAll();return}const oz=zoneOfRoom(f,r.id);if(!zoneRooms(f,z).some(q=>roomsAdj(q,r))){toast(`${r.name} grenzt nicht an die Zone – nur zusammenhängende Räume`);renderAll();return}
  change(()=>{if(oz){oz.rooms=oz.rooms.filter(x=>x!==r.id);for(const a of appsOf(f))if(a.zone===oz.id&&!oz.rooms.length)a.zone=z.id;if(!oz.rooms.length)f.zones=zonesOf(f).filter(q=>q!==oz)}z.rooms.push(r.id)});toast(`${r.name} zur Kühlzone ${z.code} hinzugefügt`);return}
 if(S.pickRoom){const o=appsOf(f).find(a=>a.id===S.pickRoom.id),r=f.rooms.find(q=>!q.open&&pip(q.pts,p.x,p.y));S.pickRoom=null;if(o&&r)acConfirm(o,r);else{toast('Kein Innenraum getroffen');renderAll()}return}
 if(el?.dataset.k==='app'){S.sel={k:'app',id:el.dataset.id};S.msel=[];const o=selObj();if(o){begin();drag={mode:'move',p0:p,o0:clone(o),conn:null}}renderPanel();render2D();return}
 if(plDown(p,e))return;
 if(el&&['light','dev'].includes(el.dataset.k))return;
 const d=eqDefAt(f,t,EQ[t].m==='wall'?p:(()=>{const q=lpSnap(p);return{x:q.x,y:q.y}})());let id;change(()=>{const o=mkApp(f,fl,t,d.x,d.y,d.rot);id=o.id;S.sel={k:'app',id}});
 if(t==='acin'){const o=appsOf(f).find(a=>a.id===id),r=eqRoomAt(f,o);toast(r?`Klimagerät ${o.code} – Raum «${r.name}» erkannt: rechts bestätigen`:'Kein Raum erkannt – rechts Raum wählen')}}
function routeEnd(){const R=S.route;S.route=null;if(!R)return;const f=cur(),o=appsOf(f).find(a=>a.id===R.id);if(!o)return renderAll();change(()=>{o[R.k]=R.pts.map(q=>[n3(q[0]),n3(q[1])])});toast(R.k==='pipe'?'Leitungsweg Kälteleitung gespeichert (Vorschlag für den Architekten)':'Kondensatablauf gespeichert – Pfeil zeigt die Fliessrichtung')}
function acConfirm(o,r){const f=cur(),fl=flOf(f);let z=zoneOfRoom(f,r.id);change(()=>{if(!z){z={id:uid('kz'),code:nextZone(f,fl),rooms:[r.id]};zonesOf(f).push(z)}o.zone=z.id;o.rc=true;S.sel={k:'app',id:o.id}});const res=coolRes(f,fl,z);toast(`Raum «${r.name}» bestätigt · Kühlzone ${z.code}`+(res?` · ${fmtW(res.W)}`:''))}
function nextZone(f,fl){let m=0;for(const z of zonesOf(f)){const r=/(\d+)$/.exec(z.code||'');if(r)m=Math.max(m,+r[1])}return fl+'-Z'+String(m+1).padStart(2,'0')}
/* ---------- Panel ---------- */
const EQB=(a,l,c='')=>`<button data-act="${a}" class="${c}">${l}</button>`;
function climRow(lbl,key,val,opts,scope){return row(lbl,`<select data-clim="${scope}:${key}">${opts.map(([a,b])=>`<option value="${a}"${String(a)===String(val)?' selected':''}>${b}</option>`).join('')}</select>`)}
function climInp(lbl,key,val,scope,unit=''){return row(lbl,`<input type="text" data-clim="${scope}:${key}" value="${esc(String(val))}" style="width:5.5em"> ${unit}`)}
const INSO=Object.entries(INS),GLO=[['unknown','unbekannt'],...Object.entries(GLZ).map(([k,v])=>[k,v.n])],WINS=[['none','ungedämmt (Block/Ziegel verputzt)'],['some','leicht gedämmt'],['good','gut gedämmt']],USEO=Object.entries(USE).map(([k,v])=>[k,v[0]]),SHO=[['none','keine'],['curtain','Vorhänge / Rollos innen']];
function houseStdPanel(){const C=climate();return `<details class="gend"><summary><b>Hausstandard Klima</b> <span class="hint">gilt für alle Räume, je Raum anpassbar</span></summary>`+climInp('Raumtemperatur','Ti',C.Ti,'H','°C')+climInp('rel. Feuchte innen','RHi',C.RHi,'H','%')+climRow('Verglasung','glaze',C.glaze,GLO,'H')+climRow('Dachdämmung','roofIns',C.roofIns,INSO,'H')+climRow('Aussenwände','wallIns',C.wallIns,WINS,'H')+climInp('Luftwechsel','ach',C.ach,'H','1/h')+climInp('Geräte Grundlast','eqW',C.eqW,'H','W/m²')+climRow('Sonnenschutz innen','shade',C.shade,SHO,'H')+`<p class="hint">Auslegung: ${esc(CLD.basis)}</p></details>`}
function offersPanel(){const O=state.offers||[];return `<details class="gend"${O.length?'':' open'}><summary><b>Händlerangebote</b> <span class="hint">${O.length} erfasst</span></summary>${O.map(of=>`<div class="optr" style="display:flex;justify-content:space-between;gap:6px;margin:4px 0"><span><b>${esc(of.model||'–')}</b> <span class="hint">${esc(of.dealer||'')}</span><br><span class="hint">${kWof(of)?kWof(of).toFixed(2)+' kW kühlen':'Kühlleistung fehlt'} · ${+of.pin>0?Math.round(+of.pin)+' W elektrisch':'Aufnahme fehlt'}${kWv(of,'capMin')?` · ${kWv(of,'capMin').toFixed(1)}–${(kWv(of,'capMax')||kWof(of)).toFixed(1)} kW`:''}</span></span><span>${EQB('ofed_'+of.id,'Ändern')}</span></div>`).join('')}<div class="btns">${EQB('ofnew','+ Angebot erfassen')}</div></details>`}
function eqToolOpts(){const o=S.opt;if(!o.eq)o.eq='socket';const B=EQB;
 return sec('Geräte und Anschlüsse',`<div class="pal">${Object.entries(EQ).map(([k,v])=>`<button data-eq="${k}" class="${o.eq===k?'on':''}">${v.n}</button>`).join('')}</div>`+plPanel()+`<p class="hint">${EQ[o.eq].m==='wall'?'Nahe an eine Wandseite klicken: rastet ein, richtet sich vom Mauerwerk weg aus.':'Klick setzt das Gerät. Der Drehkreis wird über den Leuchten angezeigt.'}${o.eq==='acin'?' Danach Raum bestätigen, Kühllast ansehen und Angebote vergleichen.':''}</p><label class="chk"><input type="checkbox" data-set="appL"${st().appL!==false?' checked':''}> Ebene «Geräte und Anschlüsse» anzeigen</label>`+hgPanel())+sec('Klima',houseStdPanel()+offersPanel()+zonesOverview())}
function zonesOverview(){const f=cur(),fl=flOf(f),Z=zonesOf(f);if(!Z.length)return'<p class="hint">Noch keine Kühlzone. Klimagerät platzieren und Raum bestätigen.</p>';
 return `<table class="rl" style="width:100%;font-size:12.5px"><tr><th align="left">Zone</th><th align="left">Räume</th><th align="right">Bedarf</th></tr>${Z.map(z=>{const r=coolRes(f,fl,z);return `<tr><td><b>${esc(z.code)}</b></td><td>${esc(zoneRooms(f,z).map(x=>x.name).join(', '))}</td><td align="right">${r?fmtBTU(r.W)+(r.hi-r.lo>50?` <span class="hint">(${fmtBTU(r.lo)}–${fmtBTU(r.hi)})</span>`:'')+' BTU/h':'–'}</td></tr>`}).join('')}</table>`}
function consumerRows(o){return `<h3 style="margin:10px 0 4px">Verbraucher</h3>`+row('Leistung (elektrisch)',`<input type="text" data-eqf="pw" value="${+o.pw||0}" style="width:6em"> W`)+row('Nutzungszeiten',`<input type="text" data-eqf="hrs" value="${esc(o.hrs||'')}" placeholder="z. B. 18-23, 5-7">`)+`<label class="chk"><input type="checkbox" data-eqf="backup"${o.backup?' checked':''}> Bei Stromausfall versorgen</label>`+(o.t==='socket'&&!(+o.pw>0)?'<p class="hint">Unbenutzte Steckdose: kein Verbrauch, keine Wärme.</p>':'')}
function appProps(o){const f=cur(),fl=flOf(f),d=EQ[o.t]||EQ.socket,B=EQB;let h=`${esc(o.code)} · ${d.n}`,b=row('Kennung',inp('code',o.code||'','data-eqf'))+row('Höhe',inp('z',fmtL(+o.z||0),'data-eqf'))+(d.m==='wall'?row('Ausrichtung °',`<input type="number" data-eqf="rot" step="15" value="${Math.round(+o.rot||0)}">`):'');
 if(o.t==='socket')b+=row('Ausführung',`<select data-eqf="n">${[1,2,3,4].map(n=>`<option value="${n}"${+o.n===n?' selected':''}>${n}-fach</option>`).join('')}</select>`);
 if(o.t==='fixed')b+=row('Gerät',inp('name',o.name||'','data-eqf'));
 if(o.t==='fan')b+=row('Durchmesser',`<select data-eqf="dia">${[36,42,48,52,56,60].map(n=>`<option value="${n}"${+o.dia===n?' selected':''}>${n}" (${Math.round(n*2.54)} cm)</option>`).join('')}</select>`)+`<label class="chk"><input type="checkbox" data-eqf="sweep"${o.sweep!==false?' checked':''}> Drehkreis im Plan zeigen</label>`;
 if(o.t==='acin')b+=acPanel(o,f,fl);else if(o.t!=='acout')b+=consumerRows(o);
 if(o.t==='acout'){const ins=appsOf(f).filter(a=>a.t==='acin'&&a.out===o.id);b+=`<p class="hint">Verbunden mit: ${ins.length?esc(ins.map(a=>a.code).join(', ')):'–'}</p>`}
 b+=`<div class="btns">${B('eqdup','Duplizieren')}${B('del','Löschen','danger')}</div>`;return{h,b}}
function acPanel(o,f,fl){const B=EQB,z=o.zone&&zonesOf(f).find(q=>q.id===o.zone),r0=eqRoomAt(f,o);let s='';
 s+=`<h3 style="margin:10px 0 4px">1 · Raum</h3>`;
 if(!z){s+=`<p style="margin:0 0 6px">${r0?`Erkannt: <b>${esc(r0.name)}</b> (${fl}) – im Plan blau gestrichelt.`:'Kein Raum erkannt.'}</p><div class="btns">${r0?B('acok','Raum bestätigen','pri'):''}${B('acroom',S.pickRoom?'Raum im Plan anklicken …':'Anderen Raum wählen')}</div>`;return s}
 const rs=zoneRooms(f,z),others=appsOf(f).filter(a=>a.t==='acin'&&a.zone===z.id&&a.id!==o.id);
 s+=`<p style="margin:0 0 4px">Kühlzone <b>${esc(z.code)}</b>: ${rs.map(r=>`<b>${esc(r.name)}</b>`).join(', ')}${others.length?` · weitere Innengeräte: ${esc(others.map(a=>a.code).join(', '))} (Bedarf zählt einmal)`:''}</p><div class="btns">${B('aczone',S.pickZone?'Nachbarraum anklicken …':'Nachbarraum zur Zone')}${rs.length>1?B('aczrm','Letzten Raum entfernen'):''}</div>`;
 const res=coolRes(f,fl,z);if(!res)return s+'<p class="hint">Keine Raumdaten.</p>';
 /* fehlende, für diesen Raum relevante Angaben zuerst */
 const P=roomPar(rs[0]),miss=[];const hasRoof=res.R.some(x=>x.rf.flat+x.rf.tile+x.rf.sheet>.5),hasGl=res.R.some(x=>x.env.some(e=>e.wins.length||e.glass>.1));
 if(hasRoof&&P.roofIns==='unknown')miss.push(climRow('Dachdämmung','roofIns',P.roofIns,INSO,'R'));if(hasGl&&P.glaze==='unknown')miss.push(climRow('Verglasung','glaze',P.glaze,GLO,'R'));
 if(!P._occSet)miss.push(climInp('Personen','occ',P.occ,'R','(Annahme)'));if(!P._useSet)miss.push(climRow('Nutzung','use',P.use,USEO,'R'));
 s+=`<h3 style="margin:10px 0 4px">2 · Kühllast</h3><div class="gend on" style="margin:0 0 6px"><div style="font-size:18px;font-weight:700">${fmtBTU(res.W)} BTU/h</div><div>${(res.W/1000).toFixed(2)} kW Kühlleistung · Spitze ${String(res.h).padStart(2,'0')}:00 · davon latent ${Math.round(res.lat)} W</div>`
  +(res.hi-res.lo>50?`<div class="hint">Spanne ${fmtBTU(res.lo)}–${fmtBTU(res.hi)} BTU/h wegen offener Angaben</div>`:'')+`<div style="margin-top:4px">${topFactors(res).map(([w,t])=>`· ${esc(t)}: ${Math.round(w)} W`).join('<br>')}</div>`
  +`<div style="margin-top:4px">Gerätegrösse inkl. 10 % Reserve: <b>${res.cls?fmtBTU(res.cls/BTU)+' BTU/h-Klasse':'über 30 000 BTU/h – zwei Geräte prüfen'}</b></div>`;
 for(const u of res.U){const ca=acClass(u.a),cb=acClass(u.b);if(ca!==cb)s+=`<p style="color:#b45309;margin:6px 0 0"><b>Je nach ${esc(u.n)} kommen zwei Geräteklassen infrage</b> (${fmtBTU(ca/BTU)} / ${fmtBTU(cb/BTU)} BTU/h). ${esc(u.q)}</p>`;else s+=`<p class="hint" style="margin:4px 0 0">${esc(u.n)} offen: ${fmtBTU(u.a)}–${fmtBTU(u.b)} BTU/h, Geräteklasse ändert sich nicht.</p>`}
 if(!sunSet())s+=`<p class="hint" style="margin:4px 0 0"><span style="background:#f59e0b;color:#111;padding:0 4px;border-radius:3px">Ausrichtung geschätzt</span></p>`;
 s+=`</div>`;if(miss.length)s+=`<p class="lcat" style="margin-top:6px">Offene Angaben für diesen Raum</p>`+miss.join('');
 s+=`<details><summary class="hint">Raumanpassungen und Rechenweg</summary>${climInp('Raumtemperatur','Ti',P.Ti,'R','°C')}${climInp('Personen','occ',P.occ,'R')}${climRow('Nutzung','use',P.use,USEO,'R')}${climRow('Dachdämmung','roofIns',P.roofIns,INSO,'R')}${climRow('Verglasung','glaze',P.glaze,GLO,'R')}${climInp('Luftwechsel','ach',P.ach,'R','1/h')}${climRow('Sonnenschutz innen','shade',P.shade,SHO,'R')}
  <table style="width:100%;font-size:12px">${[['roof','Dach'],['wall','Aussenwände'],['gcond','Fenster Wärmedurchgang'],['gsol','Fenster Sonne'],['ppl','Personen fühlbar'],['pplL','Personen latent'],['eq','Geräte und Licht'],['infS','Luftwechsel fühlbar'],['infL','Luftwechsel latent (Feuchte)']].map(([k,l])=>`<tr><td>${l}</td><td align="right">${Math.round(res.c[k]||0)} W</td></tr>`).join('')}<tr><td><b>Summe</b></td><td align="right"><b>${Math.round(res.W)} W</b></td></tr></table>
  <p class="hint">${res.R.map(x=>`${esc(x.r.name)}: ${x.A.toFixed(1)} m², ${x.Vol.toFixed(0)} m³, Aussenwände ${x.env.map(e=>dirName(((cwAng(doorDir(),e.n)+sunAz())%360+360)%360)+' '+(e.ext*FTM).toFixed(1)+' m'+(e.wins.length?` (${e.wins.length} Fenster)`:'')).join(', ')||'keine'}, Dach ${(x.rf.flat+x.rf.tile+x.rf.sheet).toFixed(1)} m²`).join('<br>')}</p><p class="hint">${esc(CLD.method)}</p><p class="hint">Quelle: ${esc(CLD.src)}</p></details>`;
 /* Angebote */
 const othersCap=others.reduce((s2,a)=>{const of=(state.offers||[]).find(x=>x.id===a.model);return s2+(of?kWof(of)*1000:0)},0);
 s+=`<h3 style="margin:10px 0 4px">3 · Angebote vergleichen</h3>`;const O=state.offers||[];
 s+=O.length?O.map(of=>{const ft=offerFit(of,res,othersCap),on=o.model===of.id;return `<div class="gend${on?' on':''}" style="margin:3px 0"><label class="chk" style="margin:0"><input type="radio" name="acm" data-eqf="model" value="${of.id}"${on?' checked':''}> <b>${esc(of.model||'–')}</b> <span class="hint">${esc(of.dealer||'')}</span></label><div><span class="cst" style="background:${FITC[ft.s]};color:#fff;padding:1px 6px;border-radius:9px;font-size:12px">${esc(ft.t)}</span> <span class="hint">${esc(ft.d)}</span></div><div class="hint">Kühlleistung ${kWof(of)?kWof(of).toFixed(2)+' kW ('+fmtBTU(kWof(of)*1000)+' BTU/h)':'–'} · elektrische Aufnahme ${+of.pin>0?Math.round(+of.pin)+' W':'<b>fehlt</b>'}${kWof(of)&&+of.pin>0?` · EER ${(kWof(of)*1000/+of.pin).toFixed(2)}`:''}${(ft.n||[]).length?' · '+esc(ft.n.join(' · ')):''}</div></div>`}).join(''):'<p class="hint">Noch kein Angebot. Unter «Klima» im Werkzeug «Geräte» erfassen.</p>';
 s+=`<div class="btns">${EQB('ofnew','+ Angebot erfassen')}${o.model?EQB('acnomodel','Auswahl aufheben'):''}</div>`;
 const of=(state.offers||[]).find(x=>x.id===o.model);s+=`<h3 style="margin:10px 0 4px">4 · Aussengerät und Leitungen</h3><p style="margin:0 0 4px">${o.out?`Aussengerät: <b>${esc(appsOf(f).find(a=>a.id===o.out)?.code||'–')}</b>`:'Noch kein Aussengerät verbunden.'}</p><div class="btns">${EQB('acout',S.pickOut?'Aussengerät anklicken oder Ort wählen …':o.out?'Anderes Aussengerät':'Aussengerät verbinden / setzen')}${o.out?EQB('acpipe',S.route?.k==='pipe'?'Punkte klicken, Enter beendet':'Leitungsweg zeichnen'):''}${EQB('accond',S.route?.k==='cond'?'Punkte klicken, Enter beendet':'Kondensatablauf zeichnen')}</div>`;
 s+=`<h3 style="margin:10px 0 4px">Elektrisch (für Solar und Batterie)</h3><p class="hint" style="margin:0">Aufnahmeleistung ${of&&+of.pin>0?`<b>${Math.round(+of.pin)} W</b> (${esc(of.model)})`:'<b>fehlt</b> – Modell wählen oder Angabe ergänzen'} · getrennt von der Kühlleistung. Nutzung: ${esc(USE[P.use][0])}${o.hrs?` · eigene Zeiten ${esc(o.hrs)}`:''}.</p>`+row('Eigene Zeiten',`<input type="text" data-eqf="hrs" value="${esc(o.hrs||'')}" placeholder="z. B. 21-6">`)+`<label class="chk"><input type="checkbox" data-eqf="backup"${o.backup?' checked':''}> Bei Stromausfall versorgen</label>`;
 return s}
function offerDlg(id){const of=id?(state.offers||[]).find(x=>x.id===id):{unit:'kw'};if(!of)return;const v=k=>esc(of[k]==null?'':String(of[k]));
 modal(`<h2>${id?'Angebot ändern':'Angebot erfassen'}</h2>${row('Händler',`<input id="ofD" value="${v('dealer')}" placeholder="z. B. Singer Jaffna">`)}${row('Modell',`<input id="ofM" value="${v('model')}" placeholder="z. B. Inverter 12000">`)}
 ${row('Einheit Kühlleistung',`<select id="ofU"><option value="kw"${of.unit!=='btu'?' selected':''}>kW</option><option value="btu"${of.unit==='btu'?' selected':''}>BTU/h</option></select>`)}${row('Kühlleistung nominal',`<input id="ofC" value="${v('cap')}">`)}${row('Leistungsbereich min',`<input id="ofMin" value="${v('capMin')}" placeholder="optional">`)}${row('Leistungsbereich max',`<input id="ofMax" value="${v('capMax')}" placeholder="optional">`)}
 ${row('Elektrische Aufnahme nominal',`<input id="ofP" value="${v('pin')}" placeholder="W"> W`)}${row('Preis',`<input id="ofPr" value="${v('price')}" placeholder="optional, z. B. LKR 185000">`)}${row('Notiz',`<input id="ofN" value="${v('note')}">`)}
 <p class="hint">Kühlleistung und elektrische Aufnahme bleiben getrennt. Angaben laut Datenblatt bei Normbedingungen (35 °C aussen / 27 °C innen).</p><div class="btns"><button id="ofOk" class="pri">Speichern</button>${id?'<button id="ofDel" class="danger">Löschen</button>':''}<button data-close>Abbrechen</button></div>`,()=>{
  $('#ofOk').onclick=()=>{const num=s=>{const x=parseFloat(String(s).replace(/[’' ]/g,'').replace(',','.'));return isFinite(x)&&x>0?x:null};const d={dealer:$('#ofD').value.trim(),model:$('#ofM').value.trim(),unit:$('#ofU').value,cap:num($('#ofC').value),capMin:num($('#ofMin').value),capMax:num($('#ofMax').value),pin:num($('#ofP').value),price:$('#ofPr').value.trim(),note:$('#ofN').value.trim()};
   closeModal();change(()=>{climate();if(id)Object.assign(state.offers.find(x=>x.id===id),d);else state.offers.push({id:uid('of'),...d})});toast(id?'Angebot geändert':'Angebot erfasst')};
  if(id)$('#ofDel').onclick=()=>{closeModal();change(()=>{state.offers=state.offers.filter(x=>x.id!==id);for(const f of[state.EG,...state.og])for(const a of appsOf(f))if(a.model===id)a.model=null})}})}
function eqAct(a,o){const f=cur(),fl=flOf(f);
 if(a==='ofnew'){offerDlg(null);return true}if(a.startsWith('ofed_')){offerDlg(a.slice(5));return true}
 if(!o||S.sel?.k!=='app')return false;
 if(a==='eqdup'){change(()=>{const c=clone(o);c.id=uid('eq');c.code=nextCode(f,EQ[c.t].p,fl);c.x+=1;c.y+=1;if(c.t==='acin'){c.out=null;c.pipe=[];c.cond=[]}appsOf(f).push(c);S.sel={k:'app',id:c.id}});return true}
 if(a==='acok'){const r=eqRoomAt(f,o);if(r)acConfirm(o,r);return true}if(a==='acroom'){S.pickRoom={id:o.id};toast('Raum im Plan anklicken');renderAll();return true}
 if(a==='aczone'){S.pickZone={zid:o.zone};toast('Angrenzenden Raum anklicken (offener Grundriss)');renderAll();return true}
 if(a==='aczrm'){const z=zonesOf(f).find(q=>q.id===o.zone);if(z&&z.rooms.length>1)change(()=>{z.rooms.pop()});return true}
 if(a==='acout'){S.pickOut={id:o.id};toast('Vorhandenes Aussengerät anklicken – oder an der Aussenwand klicken, um eines zu setzen');renderAll();return true}
 if(a==='acpipe'||a==='accond'){S.route={id:o.id,k:a==='acpipe'?'pipe':'cond',pts:[]};toast(a==='acpipe'?'Leitungsweg: Punkte klicken, am Aussengerät oder mit Enter beenden':'Kondensatablauf: Punkte bis zur Einleitstelle klicken, Enter beendet');renderAll();return true}
 if(a==='acnomodel'){change(()=>{o.model=null});return true}
 return false}
function eqPf(o,k,v,t){if(k==='code'){o.code=String(v).trim();return}if(k==='z'){const x=parseL(v);if(!isNaN(x))o.z=n3(x);return}if(k==='rot'){const x=+v;if(isFinite(x))o.rot=((x%360)+360)%360;return}
 if(k==='n'||k==='dia'){o[k]=+v;return}if(k==='sweep'||k==='backup'){o[k]=!!t.checked;return}if(k==='name'||k==='hrs'){o[k]=String(v).trim();return}if(k==='pw'){const x=parseFloat(String(v).replace(',','.'));if(isFinite(x)&&x>=0)o.pw=x;return}if(k==='model'){o.model=v||null;return}}
function climChange(t){const[sc,k]=t.dataset.clim.split(':'),v=t.value,num=['Ti','RHi','ach','eqW','occ'].includes(k),val=num?parseFloat(String(v).replace(',','.')):v;if(num&&!isFinite(val))return renderPanel();
 if(sc==='H'){change(()=>{climate()[k]=val});return}const f=cur(),o=selObj(),z=o&&o.zone&&zonesOf(f).find(q=>q.id===o.zone);if(!z)return;change(()=>{for(const r of zoneRooms(f,z)){r.cl={...(r.cl||{}),[k]:val}}})}
