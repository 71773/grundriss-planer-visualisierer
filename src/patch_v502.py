"""V5.0.2: Steckdosen, Schalter und übrige Geräte erscheinen in der 3D-Ansicht (eigener Schalter «Geräte»),
ausgewähltes Gerät farbig hervorgehoben; kleine Wandgeräte im Plan beim Herauszoomen lesbar."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
# ---------- 3D-Körper für Geräte und Anschlüsse ----------
rep("function findLight(id){","""/* Geräte (Steckdosen, Anschlüsse, LAN, Klima, Ventilator) und Elektro-Bedienelemente (Schalter, Dimmer, Melder, Auslass) als 3D-Körper.
   Wandgeräte: Position liegt «off» vor der Wandfläche, Drehung zeigt in den Raum. z = Mitte der Dose über Boden (wie Wandansicht). */
function eqMarkers(F,f,z0,li,top){const SEL=S.sel&&(S.sel.k==='app'||S.sel.k==='dev')?S.sel.id:null,HI='#2563eb';
 const put=(o,off,parts)=>{const a=(+o.rot||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),T=(lx,ly)=>[o.x+(lx-off)*c-ly*sn,o.y+(lx-off)*sn+ly*c],hi=o.id===SEL;
  for(const[x0,x1,y0,y1,za,zb,col]of parts){const s0=F.length;addBox(F,[T(x0,y0),T(x1,y0),T(x1,y1),T(x0,y1)],z0+za,top(z0+zb),hi&&col!=='#1f2937'?HI:col,li);for(let q=s0;q<F.length;q++){F[q].eq=o.id;if(hi)F[q].eqSel=1}}};
 const plate=(o,w,h,z,hole,n=1,gap=.24)=>{const P=[[-.01,.012,-w/2-.03,w/2+.03,z-h/2-.03,z+h/2+.03,'#7c8088'],[.012,.035,-w/2,w/2,z-h/2,z+h/2,'#ffffff']];for(let i=0;i<n;i++){const yc=(i-(n-1)/2)*gap;P.push([.035,.06,yc-.055,yc+.055,z-.055,z+.055,hole])}return P};
 for(const o of f.apps||[]){if(o.x==null)continue;const z=+o.z||0,d=EQ[o.t];if(!d)continue;
  if(o.t==='socket'){const n=Math.max(1,Math.min(4,+o.n||1));put(o,.06,plate(o,.3+.24*(n-1),.3,z,'#1f2937',n))}
  else if(o.t==='fixed')put(o,.06,plate(o,.34,.34,z,'#6b7280'));
  else if(o.t==='lan')put(o,.06,plate(o,.3,.3,z,'#0284c7'));
  else if(o.t==='acin'){const w=EQ.acin.w,off=EQ.acin.off||.45;put(o,off,[[.02,.72,-w/2,w/2,z-.5,z+.5,'#f4f6f8'],[.72,.76,-w/2+.15,w/2-.15,z-.42,z-.3,'#64748b']])}
  else if(o.t==='acout'){const w=EQ.acout.w,off=EQ.acout.off||.75,za=Math.max(0,z-1),zb=za+2;put(o,off,[[.02,1.12,-w/2,w/2,za,zb,'#e2e5e9'],[1.12,1.15,-w/2+.25,.35,za+.3,zb-.3,'#475569']])}
  else if(o.t==='fan'){const zc=ceilZ(f,o.x,o.y),r=(+o.dia||52)/24,b=[];b.push([-.05,.05,-.05,.05,z,zc,'#6b7280'],[-.28,.28,-.28,.28,z-.25,z,'#8a8f98']);
   const a0=(+o.rot||0)*Math.PI/180;for(let k=0;k<3;k++){const a=a0+k*2*Math.PI/3,c=Math.cos(a),sn=Math.sin(a),T=(lx,ly)=>[o.x+lx*c-ly*sn,o.y+lx*sn+ly*c],s0=F.length;addBox(F,[T(.25,-.22),T(r,-.22),T(r,.22),T(.25,.22)],z0+z-.2,top(z0+z-.16),o.id===SEL?HI:'#a8896a',li);for(let q=s0;q<F.length;q++)F[q].eq=o.id}
   put({...o,rot:0},0,b)}}
 for(const d of f.devs||[]){if(d.x==null||d.t==='driver')continue;const z=+d.z||0;
  if(d.t==='motion')put(d,.06,[[-.01,.12,-.16,.16,z-.16,z+.16,'#fbfbf8'],[.12,.17,-.08,.08,z-.08,z+.08,'#cbd5e1']]);
  else if(d.t==='outlet')put(d,.06,[[-.01,.04,-.15,.15,z-.15,z+.15,'#fbfbf8'],[.04,.06,-.04,.04,z-.04,z+.04,'#6b7280']]);
  else put(d,.06,[[-.01,.035,-.15,.15,z-.15,z+.15,'#fbfbf8'],[.035,.06,-.08,.08,z-.1,z+.1,d.t==='dimmer'?'#94a3b8':'#d6d3cb']])}}
function findLight(id){""")
rep("function faces3D(o={}){const F=[],s=st(),H=s.H,cap=(o.cap??S.cap3)?4.2:null,which=o.w||S.w3,ROOF3=o.roof??S.roof3,FURN3=o.furn??S.furn3;",
    "function faces3D(o={}){const F=[],s=st(),H=s.H,cap=(o.cap??S.cap3)?4.2:null,which=o.w||S.w3,ROOF3=o.roof??S.roof3,FURN3=o.furn??S.furn3,EQ3=o.eq??(S.eq3!==false);")
rep("  lightMarkers(F,f,z0,li);cladFaces(","  lightMarkers(F,f,z0,li);if(EQ3)eqMarkers(F,f,z0,li,top);cladFaces(")
rep("function scene3D(){const key=JSON.stringify(state)+'|'+[S.w3,S.cap3,S.roof3,S.furn3].join(',');",
    "function scene3D(){const key=JSON.stringify(state)+'|'+[S.w3,S.cap3,S.roof3,S.furn3,S.eq3!==false,S.sel&&(S.sel.k==='app'||S.sel.k==='dev')?S.sel.id:''].join(',');")
rep('<label><input type="checkbox" id="furn3" checked> Möbel</label>','<label><input type="checkbox" id="furn3" checked> Möbel</label>\n   <label title="Steckdosen, Schalter, Klima, Ventilatoren"><input type="checkbox" id="eq3" checked> Geräte</label>')
rep("$('#furn3').addEventListener('change',e=>{S.furn3=e.target.checked;render3D()});","$('#furn3').addEventListener('change',e=>{S.furn3=e.target.checked;render3D()});$('#eq3').addEventListener('change',e=>{S.eq3=e.target.checked;render3D()});")
# 3D: Auswahl eines Geräts (Plan oder Liste) soll sofort neu zeichnen – render3D baut die Szene über den Schlüssel neu auf.
# ---------- Plan: kleine Wandgeräte beim Herauszoomen nicht kleiner als ca. 7 px Radius ----------
rep("  const sel=ed&&S.sel?.k==='app'&&S.sel.id===o.id;s+=`<g ${id}><g transform=\"translate(${n3(o.x)} ${n3(o.y)}) rotate(${n3(+o.rot||0)}) scale(${SCL})\">${eqSym(o)}</g>",
    "  const sc=ed&&['socket','fixed','lan'].includes(o.t)?Math.max(1,Math.min(2.4,7*k/.3)):SCL,sel=ed&&S.sel?.k==='app'&&S.sel.id===o.id;s+=`<g ${id}><g transform=\"translate(${n3(o.x)} ${n3(o.y)}) rotate(${n3(+o.rot||0)}) scale(${n3(sc)})\">${eqSym(o)}</g>")
rep("off=o.t==='acin'?1.25:o.t==='acout'?1.6:1.1,lx=wl?o.x+Math.cos(a)*off*SCL:o.x+.6*SCL,ly=wl?o.y+Math.sin(a)*off*SCL+fs*.35:o.y-.5*SCL;",
    "off=o.t==='acin'?1.25:o.t==='acout'?1.6:1.1+(sc-1)*.3,lx=wl?o.x+Math.cos(a)*off*SCL:o.x+.6*SCL,ly=wl?o.y+Math.sin(a)*off*SCL+fs*.35:o.y-.5*SCL;")
for a,b in [('<title>Grundriss-Planer Haus V5.0.1</title>','<title>Grundriss-Planer Haus V5.0.2</title>'),('<b>Grundriss-Planer V5.0.1</b>','<b>Grundriss-Planer V5.0.2</b>'),("const APPV='v5.0.1';","const APPV='v5.0.2';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.0.2 Patch angewendet')
