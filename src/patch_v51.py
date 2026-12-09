"""V5.1: Treppen-Werkzeug (gerade, L, U, Spindel) mit Prüfprofil, Luftraum/Galerie im OG mit Geländern,
3D-Ausschnitt in allen Ansichten, Netto-Flächen, EG-Luftvolumen je Kühlzone, Pendelhöhe unter Luftraum,
Architektenfrage mit vermasstem Planausschnitt."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
J=open(os.path.join(R,'v51.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
# Möbelkatalog
rep("stair:{n:'Treppe U',w:10.6,h:6,z:0,c:'#d8d8d4'},\n stair1:{n:'Treppe gerade',w:3,h:12,z:0,c:'#d8d8d4'},",
    "stair:{n:'U-Treppe',w:10.6,h:6,z:0,c:'#d8d8d4'},\n stair1:{n:'Gerade Treppe',w:3,h:12,z:0,c:'#d8d8d4'},stairL:{n:'L-Treppe',w:10.35,h:10.35,z:0,c:'#d8d8d4'},stairS:{n:'Spindeltreppe',w:7.874,h:7.874,z:0,c:'#d8d8d4'},")
rep("['Treppen & Sonstiges',['stair','stair1','car','box']]","['Treppen & Sonstiges',['stair','stair1','stairL','stairS','car','box']]")
# Plan: Treppensymbole
rep("case'stair':return stairSym(it,false);\n case'stair1':{let d='';const n=Math.round(h/.85),td=h/n;for(let k=1;k<n;k++)d+=`M${x} ${n3(y+k*td)}H${x+w}`;s+=L(d)+`<path d=\"M0 ${n3(y+h-.4)}V${n3(y+.6)}\" class=\"ar\" marker-end=\"url(#${RP}ah)\"/>`;break}}",
    "case'stair':case'stair1':case'stairL':case'stairS':return stairPlan(it,false);}")
rep("if(og)for(const it of state.EG.items)if(it.type==='stair'||it.type==='stair1')o.push(`<g pointer-events=\"none\" transform=\"translate(${n3(it.x)} ${n3(it.y)}) rotate(${n3(it.rot)})\">${it.type==='stair'?stairSym(it,true):`<rect x=\"${-it.w/2}\" y=\"${-it.h/2}\" width=\"${it.w}\" height=\"${it.h}\" fill=\"url(#${P}hatch)\" class=\"vd\"/>`}</g>",
    "if(og)for(const it of state.EG.items)if(isStair(it))o.push(`<g pointer-events=\"none\" transform=\"translate(${n3(it.x)} ${n3(it.y)}) rotate(${n3(it.rot)})\">${stairPlan(it,true)}</g>")
rep("for(const it of f.items){if(!showF&&!it.type.startsWith('stair'))continue;",
    "if(og)o.push(vdG(f,k,{exp,pid:P,lang}));else o.push(vdBelowG(O.vi!=null?state.og[O.vi]:curOG(),k,{exp,lang}));\n for(const it of f.items){if(!showF&&!it.type.startsWith('stair'))continue;")
rep("for(const w of f.walls)o.push(wallG(f,w,'wl',true,`data-k=\"wall\" data-id=\"${w.id}\"`));",
    "for(const w of f.walls)o.push(wallG(f,w,'wl',true,`data-k=\"wall\" data-id=\"${w.id}\"`));if(og)o.push(railsG(f,exp));")
rep("if(!exp){o.push(selG());o.push(tmpG(fs))}","if(!exp&&!og)o.push(stairWarnG(f,k));if(O.extra)o.push(O.extra);if(!exp){o.push(selG());o.push(tmpG(fs))}")
rep("void:'Treppenauge'","void:'Treppenöffnung'")
# Flächen
rep("a=area(r.pts);const z=Math.min(fs","a=og?netArea(f,r):area(r.pts);const z=Math.min(fs")
rep("map(r=>({r,a:area(r.pts),open:!!r.open}))","map(r=>({r,a:f&&f!==state.EG?netArea(f,r):area(r.pts),open:!!r.open}))")
rep("<th>ohne Auflager</th></tr>${state.og.map((v,i)=>{const VA=floorAreas(v)","<th>ohne Auflager</th><th>Luftraum</th></tr>${state.og.map((v,i)=>{const VA=floorAreas(v),LS=voidStats(v)")
rep("<td>${u}</td></tr>`}).join('')}</table>`}","<td>${u}</td><td>${LS.A>0?m2t(LS.A)+' · +'+m3t(LS.V):'–'}</td></tr>`}).join('')}</table>`}")
# Kühllast: Netto-Fläche OG, Zusatzvolumen EG unter Luftraum
rep("A=polyArea(r.pts)*M2,Vol=A*Hm,","A=(fl==='OG'?netArea(f,r):polyArea(r.pts))*M2,Vol=A*Hm+(fl==='EG'?egVoidA(r)*H*FT3:0),")
rep("sunAz(),sunSet()]);const C=SHD.c;","sunAz(),sunSet(),fl==='EG'?galleryPolys(curOG()):openingsOf(f).map(o=>o.P)]);const C=SHD.c;")
rep("const rn=zoneRooms(f,z).map(x=>o.lang==='de'?x.name:roomName(x,o.lang)).join(', ')","const rn=zoneRooms(f,z).map(x=>o.lang==='de'?x.name:roomName(x,o.lang)).join(', ')+lrZoneNote(f,fl,z,o.vi,o.lang)")
# 3D: Öffnungen in allen Ansichten, von oben und unten, Deckenrand, Geländer, Treppen
rep(" const voids=state.EG.items.filter(i=>i.type.startsWith('stair')).map(it=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const[x,y]=rotP(a*it.w/2,b*it.h/2,it.rot);return[it.x+x,it.y+y]}));",
    " const OPN=openingsOf(curOG()),voids=OPN.map(o=>o.P),holesAt=(R,z)=>{const hs=floorHoles(R,OPN);return hs?hs.map(h=>h.map(([x,y])=>[x,y,z])):null};")
rep("holes:li===1&&which==='both'?(()=>{const hs=voids.filter(v=>{const cx=v.reduce((a,q)=>a+q[0],0)/v.length,cy=v.reduce((a,q)=>a+q[1],0)/v.length;return pip(r.pts,cx,cy)}).map(v=>v.map(([x,y])=>[x,y,z0+.02]));return hs.length?hs:null})():null",
    "holes:li===1?holesAt(r.pts,z0+.02):null")
rep("if(li===1&&which==='both')for(const r of f.rooms)F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1});",
    "if(li===1&&which==='both')for(const r of f.rooms)F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:holesAt(r.pts,z0-.01)});if(li===1)openFaces3D(F,f,z0,li,top);")
rep("if((which==='both'&&li===1)||which!=='both')for(const r of f.rooms)if(!r.open)F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0+s.H-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1});",
    "if((which==='both'&&li===1)||which!=='both')for(const r of f.rooms)if(!r.open)F.push({p:r.pts.slice().reverse().map(([x,y])=>[x,y,z0+s.H-.01]),n:[0,0,-1],col:'#efece4',lvl:li,pass:0,a:1,ceil:1,holes:li===0?holesAt(r.pts,z0+s.H-.01):null});")
i=s.index("   if(it.type==='stair'){");j=s.index("   if(!FURN3)continue;",i)
s=s[:i]+"   if(isStair(it)){stair3D(F,it,T,z0,top,li);continue}\n"+s[j:]
rep("function voidPolys(){return state.EG.items.filter(i=>i.type.startsWith('stair')).map(it=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const[x,y]=rotP(a*it.w/2,b*it.h/2,it.rot);return[it.x+x,it.y+y]}))}",
    "function voidPolys(){return stairOpenings().map(o=>o.P)}")
# Leuchten und Ventilatoren unter Luftraum: Höhe aus der vorhandenen Decke der aktiven Variante
rep("const z=z0+(+l.z||0),s=l.t==='spot'?.16","const z=z0+lzOf(l,f),s=l.t==='spot'?.16")
rep("for(let q=s0;q<F.length;q++)F[q].emis=l.id}}\n/* Geräte (Steckdosen",
    "for(let q=s0;q<F.length;q++)F[q].emis=l.id;if(l.mount==='pend'){const zc=z0+ceilTop(f,l.x,l.y);if(zc>zb+.05)addBox(F,[[x-.03,y-.03],[x+.03,y-.03],[x+.03,y+.03],[x-.03,y+.03]],zb,zc,'#6b7280',li)}}}\n/* Geräte (Steckdosen")
rep("h=[Math.cos(rot),Math.sin(rot)],z=z0+(+l.z||0);","h=[Math.cos(rot),Math.sin(rot)],z=z0+lzOf(l,f);")
rep("else if(o.t==='fan'){const zc=ceilZ(f,o.x,o.y),","else if(o.t==='fan'){const zc=ceilTop(f,o.x,o.y),z=lzOf(o,f),")
rep("row('Höhe',inp('z',fmtL(+o.z||0)))+`<p class=\"hint\" style=\"margin:-3px 0 7px\">über Geschossboden","hangRow(o)+row('Höhe',inp('z',fmtL(+o.z||0)))+`<p class=\"hint\" style=\"margin:-3px 0 7px\">über Geschossboden")
rep("row('Höhe',inp('z',fmtL(+o.z||0),'data-eqf'))","hangRow(o)+row('Höhe',inp('z',fmtL(+o.z||0),'data-eqf'))")
# Werkzeuge
rep("['furn','Möbel','E'],['col','Stütze','S'],","['furn','Möbel','E'],['stairs','Treppe','N'],['void','Luftraum','U'],['col','Stütze','S'],")
rep("const IC={pv:","const IC={stairs:'<path d=\"M3 16h4v-4h4V8h4V4h2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>',void:'<rect x=\"3.5\" y=\"4.5\" width=\"13\" height=\"11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-dasharray=\"2.5 1.5\"/><path d=\"M3.5 4.5l13 11M16.5 4.5l-13 11\" stroke=\"currentColor\" stroke-width=\"1\"/>',pv:")
rep("o:'pv'}[k]","o:'pv',n:'stairs',u:'void'}[k]")
rep(" if(T==='pv')return pvDown(p,e);"," if(T==='pv')return pvDown(p,e);\n if(T==='void')return vdDown(p,e);\n if(T==='stairs')return stDown(p,e);")
rep("if(S.route||S.wpoly||S.pvpoly){render2D();hud(p);return}","if(S.route||S.wpoly||S.pvpoly||S.vdpoly){render2D();hud(p);return}")
rep("if(S.pvpoly){pvFinish();return}if(S.tool==='wall'","if(S.pvpoly){pvFinish();return}if(S.vdpoly&&S.opt.vdm==='poly'){vdFinish();return}if(S.tool==='wall'")
rep(" if(e.key==='Enter'&&S.pvpoly){pvFinish();return}"," if(e.key==='Enter'&&S.pvpoly){pvFinish();return}\n if(e.key==='Enter'&&S.vdpoly){vdFinish();return}\n if(e.key==='Escape'&&S.vdpoly){S.vdpoly=null;render2D();return}")
rep("S.pvpoly=null;if(t!=='pv'&&S.sel?.k==='pv')S.sel=null;","S.pvpoly=null;if(t!=='pv'&&S.sel?.k==='pv')S.sel=null;S.vdpoly=null;if(t!=='void'&&t!=='select'&&S.sel?.k==='void')S.sel=null;")
rep(" if(T==='pv')return pvToolOpts();"," if(T==='pv')return pvToolOpts();\n if(T==='void')return vdToolOpts();\n if(T==='stairs')return stairsToolOpts();")
rep("pv:(S.opt.pvm==='sel'?","stairs:'Klick setzt die Treppe im EG · Treppe ziehen verschiebt · R dreht',void:(S.opt.vdm==='sel'?'Luftraum anklicken und ziehen':S.opt.vdm==='poly'?'Eckpunkte klicken, Startpunkt schliesst':'Zwei Ecken klicken'),pv:(S.opt.pvm==='sel'?")
# Auswahl, Verschieben, Griffe, Löschen
rep("q:state.qs||[],pv:f.pv||[]}[q.k]","q:state.qs||[],pv:f.pv||[],void:f.voids||[]}[q.k]")
rep("wt:'water',pv:'pv'}[q.k]","wt:'water',pv:'pv',void:'voids'}[q.k]")
rep("else if((k==='light'||k==='wire'||k==='wt'||k==='pv')&&o0.pts)","else if((k==='light'||k==='wire'||k==='wt'||k==='pv'||k==='void')&&o0.pts)")
rep("else if(q.k==='room'||((q.k==='light'||q.k==='wire'||q.k==='wt'||q.k==='pv')&&o.pts))","else if(q.k==='room'||((q.k==='light'||q.k==='wire'||q.k==='wt'||q.k==='pv'||q.k==='void')&&o.pts))")
rep(" if(k==='pv'&&o.pts){if(drag.h[0]==='m')"," if(k==='void'&&o.pts){if(drag.h[0]==='m'){const i=+drag.h.slice(1);o.pts.splice(i+1,0,[p.x,p.y]);if(o.edges&&o.edges.length>i)o.edges.splice(i+1,0,{});drag.h='v'+(i+1)}const i=+drag.h.slice(1),q=snapPt(p);o.pts[i]=[n3(q.x),n3(q.y)];return}\n if(k==='pv'&&o.pts){if(drag.h[0]==='m')")
rep("o.pts.forEach((q,i)=>s+=H(q[0],q[1],'v'+i))}break}","o.pts.forEach((q,i)=>s+=H(q[0],q[1],'v'+i))}break\n case'void':if(o.pts&&(S.tool==='select'||(S.tool==='void'&&S.opt.vdm==='sel'))){const n=o.pts.length;for(let i=0;i<n;i++){const a=o.pts[i],b2=o.pts[(i+1)%n];s+=H((a[0]+b2[0])/2,(a[1]+b2[1])/2,'m'+i,1)}o.pts.forEach((q,i)=>s+=H(q[0],q[1],'v'+i))}break}")
# Eigenschaften und Bedienfeld
rep("if(o&&S.sel?.k==='pv'){const r=pvProps(o);return sec(r.h,r.b)}","if(o&&S.sel?.k==='pv'){const r=pvProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='void'){const r=voidProps(o);return sec(r.h,r.b)}")
rep("if(k==='item'){h=FURN[o.type]?.n||'Element';","if(k==='item'&&isStair(o)){const r=stairProps(o);h=r.h;b=r.b}else if(k==='item'){h=FURN[o.type]?.n||'Element';")
rep("panel.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset,o=selObj();",
    "panel.addEventListener('click',e=>{if(v51PanelClick(e))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset,o=selObj();\n if(v51Click(d,o))return;")
rep(" if(d.clim){climChange(t);return}"," if(d.clim){climChange(t);return}\n if(v51Change(t,d,o))return;")
# Übergabepaket: Planausschnitt mit Massen für Fragen mit Bezug
rep("O={f,floor:fl,lang:o.lang,furn:o.furn,pid,b,scalebar:true}","O={f,floor:fl,lang:o.lang,furn:o.furn,pid,b,scalebar:o.sb!==false,vi,extra:o.extra}")
rep("rows.slice(i,i+18).join('')}</table></div>`,''));return P}","rows.slice(i,i+18).join('')}</table></div>`,''));return[...P,...qRefPages(o,T,X)]}")
for a,b in [('<title>Grundriss-Planer Haus V5.0.2</title>','<title>Grundriss-Planer Haus V5.1</title>'),('<b>Grundriss-Planer V5.0.2</b>','<b>Grundriss-Planer V5.1</b>'),("const APPV='v5.0.2';","const APPV='v5.1';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.1 Patch angewendet')
