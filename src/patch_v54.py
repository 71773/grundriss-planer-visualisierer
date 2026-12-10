"""V5.4 (Lieferung 1 des Folgeauftrags ab V5.3): Korrekturen an Schnitt und Kamera, Rechtsklick beendet Werkzeuge,
Fangabstand 1 mm…10 cm / ⅛"…1' und «frei», sichtbares Raster nach Zoom, Alt bzw. «Frei platzieren»,
Raumflächen genau bearbeiten, Decke über EG mit angenommener Stärke (15 cm) in 3D, Kamera und Schnitt gleich."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
J=open(os.path.join(R,'v54.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("</style>\n</head>",open(os.path.join(R,'v54.css'),encoding='utf-8').read()+"</style>\n</head>")
# 1 Schnitt: Wand an den Öffnungskanten unterteilen, Öffnungen beschriften
rep("""   if(iv.length){for(const[u0,u1]of iv){const pm=F.P((u0+u1)/2),lx=(pm[0]-w.x1)*i.ux+(pm[1]-w.y1)*i.uy,op=f.openings.find(o=>o.wall===w.id&&lx>=o.pos-o.w/2-1e-6&&lx<=o.pos+o.w/2+1e-6);let zs=[[0,wh]];
     if(op){const[sl,hd]=OPZ(op.kind);zs=[];if(sl>0)zs.push([0,sl]);if(hd<wh)zs.push([hd,wh]);D.ops.push({u0,u1,z0:z0+sl,z1:z0+Math.min(hd,wh),kind:op.kind,label:op.label||'',lv})}
     for(const[za,zb]of zs)D.cut.push({u0,u1,z0:z0+za,z1:z0+zb,kind,lv,id:w.id})}continue}""",
"""   if(iv.length){for(const[u0,u1]of iv)for(const[a,b,op]of secSplit(F,w,i,f,u0,u1)){let zs=[[0,wh]];
     if(op){const[sl,hd]=OPZ(op.kind);zs=[];if(sl>0)zs.push([0,sl]);if(hd<wh)zs.push([hd,wh]);D.ops.push({u0:a,u1:b,z0:z0+sl,z1:z0+Math.min(hd,wh),kind:op.kind,label:op.label||'',lv,id:op.id})}
     for(const[za,zb]of zs)D.cut.push({u0:a,u1:b,z0:z0+za,z1:z0+zb,kind,lv,id:w.id})}continue}""")
rep(""" for(const p of D.ops)g+=R(p.u0,p.u1,p.z0,p.z1,`fill="none" stroke="#1f1f1f" stroke-width="${sw}" stroke-dasharray="${n3(fs*.25)} ${n3(fs*.18)}"`);""",
""" for(const p of D.ops)g+=R(p.u0,p.u1,p.z0,p.z1,`fill="none" stroke="#1f1f1f" stroke-width="${sw}" stroke-dasharray="${n3(fs*.25)} ${n3(fs*.18)}"`);for(const p of D.ops)g+=opLbl(D,p,X,fs,xs);""")
rep("crownL:'Wandkrone',","crownL:'Wandkrone',door:'Tür',dbl:'Doppeltür',slide:'Schiebetür',win:'Fenster',vent:'Lüftung',")
rep("crownL:'Wall top',","crownL:'Wall top',door:'Door',dbl:'Double door',slide:'Sliding door',win:'Window',vent:'Vent',")
rep("crownL:'சுவர் உச்சி',","crownL:'சுவர் உச்சி',door:'கதவு',dbl:'இரட்டைக் கதவு',slide:'நகர்வுக் கதவு',win:'ஜன்னல்',vent:'காற்றோட்டம்',")
# 2 Decke über EG: gleiche Unterkante (FFB OG − 15 cm) in 3D/Kamera und Schnitt; Deckenleuchten einmalig angepasst
rep("function ceilZ(f,x,y){const r=roofUnder(f,x,y),H=st().H;return r!=null?Math.min(H,r):H}","function ceilZ(f,x,y){const r=roofUnder(f,x,y),H=f===state.EG&&ogFloorAt(x,y)?st().H-SLABT:st().H;return r!=null?Math.min(H,r):H}")
rep("F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:holesAt(r.pts,z0-.01)})","F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0-SLABT]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:holesAt(r.pts,z0-SLABT)})")
rep("F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0+s.H-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:li===0?holesAt(r.pts,z0+s.H-.01):null})","F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0+s.H-(li===0?SLABT:.01)]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:li===0?holesAt(r.pts,z0+s.H-SLABT):null})")
rep("F.push({p:[[a[0],a[1],z0-.45],[b[0],b[1],z0-.45],[b[0],b[1],z0+.02],[a[0],a[1],z0+.02]]","F.push({p:[[a[0],a[1],z0-SLABT],[b[0],b[1],z0-SLABT],[b[0],b[1],z0+.02],[a[0],a[1],z0+.02]]")
rep("function migrate(x){qMigrate(x);v53Migrate(x);","function migrate(x){qMigrate(x);v53Migrate(x);v54Migrate(x);")
# 3 Kamera: «Galerie → Luftraum», Dateiname mit Variante, Variante im Familien-PDF
rep("if(best.th)c=mkCam('Galerie → Sofa','OG',best.q,sp,0,1.5);else{c=mkCam('Galerie → Sofa','OG',best.q,pcen(P),0,1.5);toast('Das Sofa ist durch diesen Luftraum nicht zu sehen – die Kamera blickt auf die Mitte des Luftraums.')}",
    "{const vix=state.og.indexOf(vv);for(const c0 of cands){if(!c0.th)continue;const c1=mkCam('Galerie → Sofa','OG',c0.q,sp,0,1.5);if(camSees(c1,vix,so)){c=c1;break}}if(!c){c=mkCam('Galerie → Luftraum','OG',best.q,pcen(P),0,1.5);toast('Das Sofa ist von der Galerie aus nicht zu sehen – angelegt als «Galerie → Luftraum».')}}")
rep("a.download=`Innenansicht_${(c.name||'Kamera').replace(/[^\\w\\-äöüÄÖÜ]+/g,'_')}.png`","a.download=`Innenansicht_${camSafe(c.name||'Kamera')}_${camSafe(state.og[CV.vi].name)}.png`")
rep("<b>${esc(c.name)}</b> · ${esc(X.fl[c.fl]||c.fl)} · ","<b>${esc(c.name)}</b> · ${esc(X.fl[c.fl]||c.fl)} · ${esc(X.v)} «${esc(curOG().name)}» · ")
rep("for(const off of[1.5,2.2,3])","for(const off of[2.2,3,1.5])")
# 4 Rechtsklick beendet das Werkzeug
rep("if(e.button===2){endChain();S.poly=null;S.tmp=null;S.lpoly=null;render2D();return}","if(e.button===2){rightEnd();return}")
# 5 Fangabstand, Raster, frei platzieren
rep("function snapPt(p,o={}){const tol=9/view.s,f=cur(),cand=[];","function snapPt(p,o={}){if(freeOn()&&!o.roofs){const q={x:p.x,y:p.y};if(o.from&&o.ortho){if(Math.abs(p.x-o.from.x)>=Math.abs(p.y-o.from.y))q.y=o.from.y;else q.x=o.from.x}return q}const tol=9/view.s,f=cur(),cand=[];")
rep("const snapV=v=>{const s=st().snap;return s?Math.round(v/s)*s:v};","const snapV=v=>{const s=st().snap;return s&&!freeOn()?Math.round(v/s)*s:v};")
rep("function lpSnap(p,excl,raw){const h=hg(),","function lpSnap(p,excl,raw){if(freeOn())return{x:p.x,y:p.y,G:[]};const h=hg(),")
rep("const p=toPlan(e);S.cursor=p;","const p=toPlan(e);S.cursor=p;S.alt=e.altKey;")
rep("const p=toPlan(e),T=S.tool,f=cur();\n if(S.viewOnly||","const p=toPlan(e),T=S.tool,f=cur();S.alt=e.altKey;\n if(S.viewOnly||")
rep("sn=s.unit==='m'?[[.01/FTM,'1 cm'],[.05/FTM,'5 cm'],[.1/FTM,'10 cm'],[0,'aus']]:[[1/12,'1\"'],[.25,'3\"'],[.5,'6\"'],[1,\"1'\"],[0,'aus']];","sn=s.unit==='m'?SNAPM:SNAPI;")
rep("${row('Fangraster',sel('snap',","${row('Raster sichtbar',`<div class=\"seg\"><button data-gridv=\"auto\" class=\"${s.gridV!=='off'?'on':''}\">Nach Zoom</button><button data-gridv=\"off\" class=\"${s.gridV==='off'?'on':''}\">Aus</button></div>`)}${row('Fangabstand',sel('snap',")
rep("const gm=s.unit==='m'?.5/FTM:1,gM=s.unit==='m'?1/FTM:5;","const[gm,gM]=exp?(s.unit==='m'?[.5/FTM,1/FTM]:[1,5]):gridSteps(k),gOff=!exp&&s.gridV==='off';")
rep('<path d="M${n3(gm)} 0H0V${n3(gm)}" fill="none" stroke="#ebebe5"','<path d="M${n3(gm)} 0H0V${n3(gm)}" fill="none" stroke="${gOff?\'none\':\'#ebebe5\'}"')
rep('<path d="M${n3(gM)} 0H0V${n3(gM)}" fill="none" stroke="#dcdcd4"','<path d="M${n3(gM)} 0H0V${n3(gM)}" fill="none" stroke="${gOff?\'none\':\'#dcdcd4\'}"')
rep("$('#hud').textContent=(p?`x ${fmtL(p.x)}  y ${fmtL(p.y)}  ·  `:'')+t}","$('#hud').textContent=(p?`x ${fmtL(p.x)}  y ${fmtL(p.y)}  ·  `:'')+t+hudSnap()}")
# 6 Raumfläche genau bearbeiten
rep("+(isRect(o.pts)?row('Masse',`${fmtL(bb[2]-bb[0])} × ${fmtL(bb[3]-bb[1])}`):'');","+(isRect(o.pts)?row('Masse',`${fmtL(bb[2]-bb[0])} × ${fmtL(bb[3]-bb[1])}`):'')+roomEditRows(o);")
rep(" if(v53Change(t,d,o))return;"," if(v53Change(t,d,o))return;\n if(v54Change(t,d,o))return;")
rep("v53Init();v52Init();","v54Init();v53Init();v52Init();")
for a,b in [('<title>Grundriss-Planer Haus V5.3</title>','<title>Grundriss-Planer Haus V5.4</title>'),('<b>Grundriss-Planer V5.3</b>','<b>Grundriss-Planer V5.4</b>'),("const APPV='v5.3';","const APPV='v5.4';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.4 Patch angewendet')
