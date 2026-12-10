"""V5.3: vermasster Gebäudeschnitt (Werkzeug «Schnitt», Ansicht, Blatt im Übergabepaket) und Innenkamera mit
gespeicherten Blickpunkten (Werkzeug «Kamera», typische Blickpunkte, Ansicht, Bild ins Familien-PDF, «Nur ansehen»)."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
J=open(os.path.join(R,'v53.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("</style>\n</head>",open(os.path.join(R,'v53.css'),encoding='utf-8').read()+"</style>\n</head>")
# Werkzeuge, Tastenkürzel B und C
rep("['quest','Frage','Q'],","['quest','Frage','Q'],['sect','Schnitt','B'],['cam','Kamera','C'],")
rep("const m={v:'select',","const m={b:'sect',c:'cam',v:'select',")
rep("function toolOpts(){const T=S.tool;if(T==='measure')return measOpts();","function toolOpts(){const T=S.tool;if(T==='sect')return sectOpts();if(T==='cam')return camOpts();if(T==='measure')return measOpts();")
rep("if(T==='equip')return eqDown(p,e);","if(T==='sect'||T==='cam')return v53Down(p,e);\n if(T==='equip')return eqDown(p,e);")
rep("const p=toPlan(e);S.cursor=p;","const p=toPlan(e);S.cursor=p;if(S.sc0||S.cm0)render2D();")
rep("S.marq=null;S.lpoly=null;","S.marq=null;S.sc0=null;S.cm0=null;S.lpoly=null;")
rep("else if(S.chain||S.poly||S.tmp||S.meas){S.chain=null;S.poly=null;S.tmp=null;S.meas=null}","else if(S.chain||S.poly||S.tmp||S.meas||S.sc0||S.cm0){S.chain=null;S.poly=null;S.tmp=null;S.meas=null;S.sc0=null;S.cm0=null}")
# Schnittlinien und Kameras als Objekte (gelten für alle Varianten)
rep("dim:f.dims||[]}[q.k]","dim:f.dims||[],cam:state.cams||[],sect:state.sects||[]}[q.k]")
rep("else if(q.k==='q'){state.qs=state.qs.filter(x=>x.id!==o.id)}","else if(q.k==='q'){state.qs=state.qs.filter(x=>x.id!==o.id)}else if(q.k==='cam'){state.cams=(state.cams||[]).filter(x=>x.id!==o.id)}else if(q.k==='sect'){state.sects=(state.sects||[]).filter(x=>x.id!==o.id)}")
rep("if(!o||k==='scol'||k==='xcol'||k==='clad')return;","if(!o||k==='scol'||k==='xcol'||k==='clad')return;if(k==='cam'){o.x=n3(o0.x+d.x);o.y=n3(o0.y+d.y);return}if(k==='sect'){o.a=[n3(o0.a[0]+d.x),n3(o0.a[1]+d.y)];o.b=[n3(o0.b[0]+d.x),n3(o0.b[1]+d.y)];return}")
rep("if(o&&S.sel?.k==='dim'){const r=dimProps(o);return sec(r.h,r.b)}","if(o&&S.sel?.k==='dim'){const r=dimProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='cam'){const r=camProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='sect'){const r=sectProps(o);return sec(r.h,r.b)}")
rep("if(!exp&&!og)o.push(stairWarnG(f,k));","if(!exp){o.push(lockW('sect',sectG(k,og),exp));o.push(lockW('cam',camG(k,og),exp))}if(!exp&&!og)o.push(stairWarnG(f,k));")
rep("panel.addEventListener('click',e=>{if(v51PanelClick(e)||v52PanelClick(e))return;","panel.addEventListener('click',e=>{if(v51PanelClick(e)||v52PanelClick(e)||v53PanelClick(e))return;")
rep(" if(v52Click(d,o,e))return;"," if(v52Click(d,o,e))return;\n if(v53Click(d,o,e))return;")
rep(" if(v52Change(t,d,o))return;"," if(v52Change(t,d,o))return;\n if(v53Change(t,d,o))return;")
rep("function migrate(x){qMigrate(x);","function migrate(x){qMigrate(x);v53Migrate(x);")
# Ansichten Schnitt und Kamera
rep('<div class="ctxb" id="ctxb"></div>','''<div class="ctxb" id="ctxb"></div>
  <div class="cmp" id="sectv" hidden><div class="cmpbar"><b>Gebäudeschnitt</b><select id="secSel" aria-label="Schnitt"></select><select id="secVar" aria-label="OG-Variante"></select><button id="secFlip">Blickrichtung umkehren</button><button id="secZ">Einpassen</button><button id="secX" class="pri">Schliessen</button></div><div class="xt" id="secT"></div><div class="xbody"><svg id="secS" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"></svg></div><div class="cmpl" id="secL"></div></div>
  <div class="cmp" id="camv" hidden><div class="cmpbar"><b>Innenansicht</b><select id="camSel" aria-label="Kamera"></select><select id="camVar" aria-label="OG-Variante"></select><button id="camPng">Bild speichern (PNG)</button><button id="camX" class="pri">Schliessen</button></div><div class="camr"><label>Augenhöhe <input type="range" id="cam_eye" min="0.9" max="2.2" step="0.05"><output id="camv_eye"></output></label><label>Neigung <input type="range" id="cam_tilt" min="-80" max="80" step="1"><output id="camv_tilt"></output></label><label>Bildwinkel <input type="range" id="cam_fov" min="30" max="110" step="1"><output id="camv_fov"></output></label><label>Blickrichtung <input type="range" id="cam_yaw" min="-180" max="360" step="1"><output id="camv_yaw"></output></label></div><div class="xt" id="camT"></div><div class="xbody"><canvas id="camC"></canvas></div><div class="cmpl"><span class="dl">Im Bild ziehen: umsehen · Mausrad: Bildwinkel. Die Kamera gilt für alle OG-Varianten.</span></div></div>''')
# Übergabepaket: Schnitte und Innenansichten
rep("['cmp','Variantenvergleich OG (Variante und «Vergleich mit»)',0],","['cmp','Variantenvergleich OG (Variante und «Vergleich mit»)',0],['sect','Gebäudeschnitte (gespeicherte Schnittlinien)',0],['cams','Innenansichten (gespeicherte Kameras)',0],")
rep(" if(o.sh.cmp)out.push(...cmpPages(o,T));"," if(o.sh.cmp)out.push(...cmpPages(o,T));\n if(o.sh.sect)out.push(...sectPages(o,T));\n if(o.sh.cams)out.push(...camPages(o,T));")
rep(".filter(c=>c.checked).map(c=>(SHEETS.find(s=>s[0]===c.dataset.sh)||[])[1])",".filter(c=>c.checked&&!shEmpty(c.dataset.sh)).map(c=>(SHEETS.find(s=>s[0]===c.dataset.sh)||[])[1])")
rep("v52Init();setTool('select');renderAll();","v53Init();v52Init();setTool('select');renderAll();")
for a,b in [('<title>Grundriss-Planer Haus V5.2</title>','<title>Grundriss-Planer Haus V5.3</title>'),('<b>Grundriss-Planer V5.2</b>','<b>Grundriss-Planer V5.3</b>'),("const APPV='v5.2';","const APPV='v5.3';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.3 Patch angewendet')
