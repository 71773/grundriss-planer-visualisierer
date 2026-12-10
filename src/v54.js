/* ===================== V5.4: Korrekturen V5.3, Zeichenbedienung =====================
   Rechtsklick beendet Werkzeuge, getrennte Einstellung von sichtbarem Raster und Fangabstand,
   freies Platzieren (Alt oder Schalter), genaue Bearbeitung von Raumflächen,
   Decke über EG mit angenommener Stärke in Kamera und Schnitt gleich. */
const nq=v=>Math.round(v*1e6)/1e6;
const freeOn=()=>!!(S.freeP||S.alt);
/* Fangabstand und sichtbares Raster */
const SNAPM=[[.001/FTM,'1 mm'],[.005/FTM,'5 mm'],[.01/FTM,'1 cm'],[.05/FTM,'5 cm'],[.1/FTM,'10 cm'],[0,'frei']];
const SNAPI=[[1/96,'⅛"'],[1/24,'½"'],[1/12,'1"'],[.25,'3"'],[.5,'6"'],[1,"1'"],[0,'frei']];
const GRIDM=[.001,.005,.01,.05,.1,.5,1,5,10,50].map(m=>m/FTM),GRIDI=[1/96,1/12,.5,1,5,10,50,100];
function gridSteps(k){const L=st().unit==='m'?GRIDM:GRIDI,px=1/k;let i=L.findIndex(s=>s*px>=14);if(i<0)i=L.length-3;const mi=L[i],ma=L[Math.min(L.length-1,i+2)];S.gstep=[mi,ma];return[mi,ma]}
function snapName(v){const L=st().unit==='m'?SNAPM:SNAPI;if(!v)return'frei';const b=L.reduce((a,x)=>x[0]&&Math.abs(x[0]-v)<Math.abs(a[0]-v)?x:a,L[0]);return Math.abs(b[0]-v)<1e-9?b[1]:fmtL(v)}
function gridName(v){if(st().unit==='m'){const m=v*FTM;return m<.0095?`${Math.round(m*1000)} mm`:m<.95?`${Math.round(m*100)} cm`:`${Math.round(m)} m`}const i=v*12;return i<1?`${Math.round(i*8)}/8"`:i<12?`${Math.round(i)}"`:`${Math.round(v)}'`}
function hudSnap(){if(S.v3)return'';if(freeOn())return`  ·  Frei platzieren${S.alt?' (Alt)':''}`;const s=st().snap;return`  ·  Fang ${snapName(s)}${st().gridV==='off'?'':S.gstep?`  ·  Raster ${gridName(S.gstep[0])}`:''}`}
/* Rechtsklick auf der Planfläche: Entwurf verwerfen, Werkzeug beenden, Auswahl aktiv */
function rightEnd(){if(drag&&(drag.mode==='move'||drag.mode==='handle'))return;drag=null;
 if(S.tool!=='select'){setTool('select');toast('Werkzeug beendet – Auswahl aktiv')}else{S.tmp=null;S.marq=null;render2D()}}
/* Raumfläche genau bearbeiten */
function fmtE(ft){if(st().unit==='m')return`${(ft*FTM).toFixed(3)} m`;return fmtIn8(ft)}
function fmtIn8(ft){const neg=ft<0;let e=Math.round(Math.abs(ft)*96);const F=Math.floor(e/96);e-=F*96;const I=Math.floor(e/8),r=e%8;const fr=r?['','⅛','¼','⅜','½','⅝','¾','⅞'][r]:'';return`${neg?'-':''}${F}' ${I}${fr?' '+fr:''}"`}
const fmtA2=a=>st().unit==='m'?`${(a*M2).toFixed(2)} m²`:`${a.toFixed(1)} ft² · ${(a*M2).toFixed(2)} m²`;
function roomEditRows(o){const bb=bbox(o.pts),rect=isRect(o.pts);let h='<h4 style="margin:10px 0 4px">Genau bearbeiten</h4>';
 if(rect)h+=row('Breite',`<input type="text" data-rm="w" value="${esc(fmtE(bb[2]-bb[0]))}">`)+row('Tiefe',`<input type="text" data-rm="h" value="${esc(fmtE(bb[3]-bb[1]))}">`);
 h+=row('Verschieben',`<input type="text" data-rm="dx" placeholder="→ 0" aria-label="nach rechts verschieben" style="width:46%"><input type="text" data-rm="dy" placeholder="↓ 0" aria-label="nach unten verschieben" style="width:46%">`)+'<p class="hint" style="margin:-2px 0 6px">Distanz mit Einheit, z.B. «5 cm», «-0,5 m», «3"». Rechts und unten positiv. Wände bleiben stehen.</p>';
 h+=`<details class="vx"><summary>Eckpunkte (${o.pts.length})</summary>${o.pts.map((p,i)=>row(`Ecke ${i+1}`,`<input type="text" data-rp="${i}:x" value="${esc(fmtE(p[0]))}" aria-label="Ecke ${i+1} x"><input type="text" data-rp="${i}:y" value="${esc(fmtE(p[1]))}" aria-label="Ecke ${i+1} y">`)).join('')}</details>`;
 return h+row('Fläche genau',`<b data-rarea>${fmtA2(area(o.pts))}</b>`)}
function v54Change(t,d,o){if(!o||S.sel?.k!=='room')return false;
 if(d.rm){const v=parseL(t.value);if(isNaN(v)){toast('Mass nicht erkannt – z.B. «300,5 cm» oder «3,005 m»');renderPanel();return true}
  change(()=>{const bb=bbox(o.pts);if(d.rm==='w'&&v>0){const x0=bb[0],x1=bb[2];o.pts=o.pts.map(([x,y])=>[Math.abs(x-x1)<1e-6?nq(x0+v):x,y])}
   else if(d.rm==='h'&&v>0){const y0=bb[1],y1=bb[3];o.pts=o.pts.map(([x,y])=>[x,Math.abs(y-y1)<1e-6?nq(y0+v):y])}
   else if(d.rm==='dx')o.pts=o.pts.map(([x,y])=>[nq(x+v),y]);else if(d.rm==='dy')o.pts=o.pts.map(([x,y])=>[x,nq(y+v)])});return true}
 if(d.rp){const[i,ax]=d.rp.split(':'),v=parseL(t.value);if(isNaN(v)){toast('Mass nicht erkannt');renderPanel();return true}change(()=>{const p=o.pts[+i];if(p)p[ax==='x'?0:1]=nq(v)});return true}
 return false}
/* Decke über dem EG: gemeinsame Unterkante für 3D, Kamera und Schnitt */
function ogFloorAt(x,y){const v=curOG();return(v.rooms||[]).some(r=>pip(r.pts,x,y))&&!inOpening(x,y,v)}
function v54Migrate(x){const s=x.settings||(x.settings={});if(s.ceilRef==='slab')return;const SL=.5,H=+s.H||10,uk=H-SL,E=x.EG,n=[],V=(x.og||[])[x.ogi||0]||{rooms:[]},under=(px,py)=>(V.rooms||[]).some(r=>pip(r.pts,px,py));
 for(const k of['lights','apps'])for(const o of E&&E[k]||[]){const ceilish=o.mount==='ceil'||o.t==='strip'&&o.mount!=='wall',q=o.pts?o.pts[0]:[o.x,o.y];if(ceilish&&o.z!=null&&+o.z>uk+1e-9&&q&&under(q[0],q[1])){o.z=Math.round((+o.z-SL)*1000)/1000;n.push(o.code||o.id)}}
 s.ceilRef='slab';if(n.length)setTimeout(()=>{try{toast(`${n.length} Deckenleuchten im EG an die angenommene Deckenunterkante angepasst (15 cm tiefer)`)}catch(e){}},900)}
/* Bezeichnung von Öffnungen im Schnitt */
function opLbl(D,p,X,fs,xs){if(Math.abs(p.u1-p.u0)<fs*3.4)return'';const zl=p.lv==='OG'?D.H:0,nm={door:X.door,double:X.dbl,slide:X.slide,window:X.win,vent:X.vent}[p.kind]||X.door,low=p.z0-zl>1e-6,t=low?`${nm} ${((p.z0-zl)*FTM).toFixed(2)}–${((p.z1-zl)*FTM).toFixed(2)} m`:`${nm} ${((p.z1-p.z0)*FTM).toFixed(2)} m`;
 return`<text x="${n3((xs(p.u0)+xs(p.u1))/2)}" y="${n3(-(p.z0+p.z1)/2)}" font-size="${n3(fs*.8)}" text-anchor="middle" fill="#1f1f1f">${esc(t)}</text>`}
/* Schnitt: geschnittene Wand an den tatsächlichen Öffnungskanten unterteilen */
function secSplit(F,w,i,f,u0,u1){const lx=u=>{const p=F.P(u);return(p[0]-w.x1)*i.ux+(p[1]-w.y1)*i.uy},la=lx(u0),lb=lx(u1),ops=f.openings.filter(o=>o.wall===w.id),cuts=[u0,u1];
 if(Math.abs(lb-la)>1e-9)for(const o of ops)for(const e of[o.pos-o.w/2,o.pos+o.w/2]){const t=(e-la)/(lb-la);if(t>1e-9&&t<1-1e-9)cuts.push(u0+(u1-u0)*t)}
 cuts.sort((a,b)=>a-b);const out=[];for(let k=0;k+1<cuts.length;k++){const a=cuts[k],b=cuts[k+1];if(b-a<1e-6)continue;const m=lx((a+b)/2);out.push([a,b,ops.find(o=>m>=o.pos-o.w/2-1e-6&&m<=o.pos+o.w/2+1e-6)||null])}return out}
/* Sieht die Kamera das Sofa tatsächlich? Sichtstrahl der Bildmitte muss auf dem Sofa enden */
function camSees(c,vi,so){const h=camHit(c,vi<0?state.ogi:vi,400,250,800,500),r=Math.max(+so.w||0,+so.h||0)/2+.6;return!!h&&Math.abs(h.p[0]-so.x)<=r&&Math.abs(h.p[1]-so.y)<=r&&h.z<4}
const camSafe=s=>String(s||'').replace(/\s*→\s*/g,'-').replace(/[^\w\-äöüÄÖÜ]+/g,'_').replace(/_+/g,'_').replace(/^_|_$/g,'');
function v54Init(){
 const z=document.querySelector('.zoom');if(z&&!$('#freebtn'))z.insertAdjacentHTML('afterbegin','<button id="freebtn" aria-pressed="false" title="Frei platzieren: ohne Raster und Einrasten. Gleiche Wirkung wie gedrückte Alt-Taste.">Frei platzieren</button>');
 $('#freebtn').onclick=()=>{S.freeP=!S.freeP;$('#freebtn').classList.toggle('on',S.freeP);$('#freebtn').setAttribute('aria-pressed',S.freeP?'true':'false');hud(S.cursor);toast(S.freeP?'Frei platzieren: Raster und Einrasten aus':'Raster und Einrasten wieder aktiv')};
 addEventListener('keydown',e=>{if(e.key==='Alt'){if(!S.alt){S.alt=true;hud(S.cursor)}e.preventDefault()}},true);
 addEventListener('keyup',e=>{if(e.key==='Alt'){S.alt=false;e.preventDefault();hud(S.cursor)}},true);
 addEventListener('blur',()=>{if(S.alt){S.alt=false;hud(S.cursor)}});
 document.querySelector('aside.panel').addEventListener('click',e=>{const b=e.target.closest('[data-gridv]');if(b){st().gridV=b.dataset.gridv;persist();renderAll()}})}
