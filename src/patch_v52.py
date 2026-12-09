"""V5.2: Variantenvergleich nebeneinander/überlagert, Werkzeuggruppen, Katalogsuche, Ebenen gesperrt,
dauerhafte Masslinien, Wandabstand für Möbel, aufklappbare Bereiche, Smartphone/Tablet, «Nur ansehen»,
Übergabepaket nach Empfänger mit Vorschau, Detailblatt in DE/EN/TA."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
def drop(name):
    global s
    k='\nfunction '+name+'(';assert s.count(k)==1,(name,s.count(k));i=s.index(k)+1
    j=min(x for x in (s.find('\nfunction ',i),s.find('\nconst ',i),s.find('\n/*',i)) if x>0)
    s=s[:i]+s[j+1:]
drop('qRefPages')
rep("function toolOpts(){const T=S.tool,o=S.opt;","function toolOpts0(){const T=S.tool,o=S.opt;")
J=open(os.path.join(R,'v52.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("</style>\n</head>",open(os.path.join(R,'v52.css'),encoding='utf-8').read()+"</style>\n</head>")
# HTML: Vergleich, Hinweis Geschoss/Variante, «Nur ansehen», Bottom-Sheet-Griff
rep("<button id=\"ogmore\">Variante …</button>","<button id=\"ogmore\">Variante …</button><button id=\"cmpbtn\" title=\"Zwei OG-Varianten nebeneinander im gleichen Massstab vergleichen\">Vergleichen</button>")
rep("<button id=\"ovbtn\"","<button id=\"vobtn\" title=\"Nur ansehen: grosse Bedienelemente, keine Bearbeitung\">Nur ansehen</button><button id=\"ovbtn\"")
rep("<div class=\"toast\" id=\"toast\"></div>","""<div class="toast" id="toast"></div>
  <div class="ctxb" id="ctxb"></div>
  <div class="cmp" id="cmp" hidden><div class="cmpbar"><b>Variantenvergleich</b><label>A <select id="cmpSA" aria-label="Variante A"></select></label><button id="cmpSw" title="A und B tauschen">⇄</button><label>B <select id="cmpSB" aria-label="Variante B"></select></label><div class="seg"><button data-cmode="side">Nebeneinander</button><button data-cmode="over">Überlagert</button></div><div class="seg ab"><button data-cshow="A">A</button><button data-cshow="B">B</button></div><button id="cmpZ">Einpassen</button><button id="cmpX" class="pri">Schliessen</button></div><div class="cmpm" id="cmpM"></div><div class="cmpp"><div class="cmpw"><div class="cmptl" id="cmpTA"></div><svg id="cmpA" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="cmpw"><div class="cmptl" id="cmpTB"></div><svg id="cmpB" xmlns="http://www.w3.org/2000/svg"></svg></div></div><div class="cmpl" id="cmpL"></div></div>""")
rep("<aside class=\"panel\">","<aside class=\"panel\"><div class=\"sheeth\" id=\"sheetH\">Eigenschaften</div>")
rep("<div class=\"pv\" id=\"pv\"></div>","<div class=\"pv\" id=\"pv\"></div>\n<div class=\"vo\" id=\"vo\"><div class=\"seg\"><button data-vofl=\"EG\">Erdgeschoss</button><button data-vofl=\"OG\">Obergeschoss</button></div><select id=\"vosel\" aria-label=\"OG-Variante\"></select><div class=\"seg\"><button data-vov=\"2d\">Plan</button><button data-vov=\"3d\">3D</button></div><div id=\"vocam\" class=\"seg\"></div><button id=\"voexit\">Bearbeiten</button></div>")
# Werkzeuge gruppiert; Raum mit zwei Zeichenmodi
rep("$('#tools').innerHTML=TOOLS.map(t=>t[0]==='|'?'<hr>':`<button data-tool=\"${t[0]}\" title=\"${t[1]} (${t[2]})\"><svg viewBox=\"0 0 20 20\">${IC[t[0]]}</svg>${t[1]}</button>`).join('');","toolsRender();")
rep("for(const b of document.querySelectorAll('[data-tool]'))b.classList.toggle('on',b.dataset.tool===t);","for(const b of document.querySelectorAll('[data-tool]'))b.classList.toggle('on',b.dataset.tool===(t==='poly'?'room':t));try{tgEnsure(t)}catch(e){}")
# Möbel: häufigste Eigenschaften zuerst, Wandabstand
rep("b=row('Bezeichnung',inp('label',o.label))+row('Breite',inp('w',fmtL(o.w)))+row('Tiefe',inp('h',fmtL(o.h)))+row('Drehung',`<input type=\"number\" data-pf=\"rot\" step=\"15\" value=\"${Math.round(o.rot)}\">`)",
    "b=row('Breite',inp('w',fmtL(o.w)))+row('Tiefe',inp('h',fmtL(o.h)))+row('Drehung',`<input type=\"number\" data-pf=\"rot\" step=\"15\" value=\"${Math.round(o.rot)}\">`)+wallDistRows(o)+row('Bezeichnung',inp('label',o.label))")
# Masslinien als Objekte
rep("void:f.voids||[]}[q.k]","void:f.voids||[],dim:f.dims||[]}[q.k]")
rep("void:'voids'}[q.k]","void:'voids',dim:'dims'}[q.k]")
rep("if(o&&S.sel?.k==='void'){const r=voidProps(o);return sec(r.h,r.b)}","if(o&&S.sel?.k==='void'){const r=voidProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='dim'){const r=dimProps(o);return sec(r.h,r.b)}")
rep("function doMove(p,e){const d=","function doMove(p,e){if(S.sel?.k==='dim')return;const d=")
# Ebenen: gesperrt = sichtbar, aber für Klicks durchlässig
rep("o.push(`<g data-k=\"item\" data-id=\"${it.id}\" transform=","o.push(`<g data-k=\"item\" data-id=\"${it.id}\"${exp?'':lockA('furn',it)} transform=")
rep("o.push(lightG(f,og?'OG':'EG',O.light||{exp:false,k,lang}))","o.push(lockW('light',lightG(f,og?'OG':'EG',O.light||{exp:false,k,lang}),exp))")
rep("o.push(appG(f,k,{exp}))","o.push(lockW('app',appG(f,k,{exp}),exp))")
rep("o.push(wtG(f,k,{exp}))","o.push(lockW('water',wtG(f,k,{exp}),exp))")
rep("o.push(qG(f,og?'OG':'EG',k,{exp,v:og?f:null}))","o.push(lockW('qs',qG(f,og?'OG':'EG',k,{exp,v:og?f:null}),exp))")
rep("o.push(vdG(f,k,{exp,pid:P,lang,detail:O.detail}))","o.push(lockW('void',vdG(f,k,{exp,pid:P,lang,detail:O.detail,fs:O.fs&&O.fs*.65}),exp))")
rep("L=LRT[O.lang||'de']||LRT.de,fs=exp?.62:Math.min(.75,Math.max(.36,11*k));let s='';","L=LRT[O.lang||'de']||LRT.de,fs=O.fs||(exp?.62:Math.min(.75,Math.max(.36,11*k)));let s='';")
rep("if(!exp&&!og)o.push(stairWarnG(f,k));","if(!O.detail)o.push(lockW('dim',dimG(f,k,{exp,og}),exp));if(!exp&&!og)o.push(stairWarnG(f,k));")
rep("const m=st().pvL||'auto';if(m==='off')return 'hide';","const m=st().pvL||'auto';if(m==='edit')return 'edit';if(m==='off')return 'hide';")
rep("({auto:'automatisch',bg:'als Hintergrund',off:'ausgeblendet'})","({auto:'automatisch',edit:'bearbeitbar',bg:'sichtbar und gesperrt',off:'ausgeblendet'})")
rep("PV-Ebene laut «Ansicht &amp; Raster»","PV-Ebene laut «Ebenen»")
i=s.index("PV-Ebene ausserhalb des Solar-Werkzeugs");j=s.rfind("<div style=\"margin:2px 0 10px\">",0,i);k=s.index("${C('appL','Geräte und Anschlüsse')}",i)+len("${C('appL','Geräte und Anschlüsse')}");s=s[:j]+s[k:]
rep("${C('furn','Möbel zeigen')}","")
rep(" const ids=(cur().lights||[]).filter(l=>{const[x,y]=lpos(l);return x>=x0"," const ids=(layEff('light')==='edit'?(cur().lights||[]):[]).filter(l=>{const[x,y]=lpos(l);return x>=x0")
# Bedienfeld: aufklappbare Bereiche, Ebenen, Bottom-Sheet; Hinweis Geschoss/Variante
rep("$('#rooms').innerHTML=roomList();$('#layers').innerHTML=layersP();","$('#rooms').innerHTML=fold(roomList(),'r');$('#layers').innerHTML=fold(layersP()+layerSec(),'l');sheetSync();")
rep("renderPanel();if(S.v3)render3D();else render2D()}\nnew ResizeObserver","renderPanel();ctxBadge();if(S.viewOnly)voRender();if(CMP.on)cmpRender();if(S.v3)render3D();else render2D()}\nnew ResizeObserver")
# «Nur ansehen»: keine Änderungen, Ziehen verschiebt die Ansicht, keine Tastenkürzel
rep("function change(fn){begin();fn();end();renderAll()}","function change(fn){if(S.viewOnly){toast('Nur ansehen – Bearbeiten ist ausgeschaltet');return}begin();fn();end();renderAll()}")
rep("const p=toPlan(e),T=S.tool,f=cur();\n if(e.button===1||space){","const p=toPlan(e),T=S.tool,f=cur();\n if(S.viewOnly||e.button===1||space){")
rep("addEventListener('keydown',e=>{const tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;","addEventListener('keydown',e=>{const tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;if(S.viewOnly)return;")
rep("panel.addEventListener('click',e=>{if(v51PanelClick(e))return;","panel.addEventListener('click',e=>{if(v51PanelClick(e)||v52PanelClick(e))return;")
rep(" if(v51Click(d,o))return;"," if(v51Click(d,o))return;\n if(v52Click(d,o,e))return;")
rep(" if(v51Change(t,d,o))return;"," if(v51Change(t,d,o))return;\n if(v52Change(t,d,o))return;")
# Übergabepaket: Vorlagen, zweite Variante, Vorschau, Vergleichsblatt
rep("modal(`<h2>Übergabepaket (PDF)</h2>${row('Planstand',","modal(`<h2>Übergabepaket (PDF)</h2>${row('Vorlage',`<div class=\"seg\" id=\"pkT\">${Object.entries(PKTPL).map(([k,t])=>`<button data-tpl=\"${k}\" class=\"${st().pkgTpl===k?'on':''}\">${t.n}</button>`).join('')}</div>`)}${row('Planstand',")
rep("${row('OG-Variante',`<select id=\"pkV\"></select>`)}","${row('OG-Variante',`<select id=\"pkV\"></select>`)}${row('Vergleich mit',`<select id=\"pkV2\"></select>`)}")
rep("<div id=\"pkH\"></div>","<div id=\"pkPrev\" class=\"hint\" style=\"margin-top:8px;padding:8px;border:1px solid var(--line);border-radius:6px\"></div><div id=\"pkH\"></div>")
rep("$('#pkV').innerHTML=V.map((v,i)=>`<option value=\"${i}\"${i===cur0?' selected':''}>${esc(v.name)}</option>`).join('');hints()};",
    "$('#pkV').innerHTML=V.map((v,i)=>`<option value=\"${i}\"${i===cur0?' selected':''}>${esc(v.name)}</option>`).join('');$('#pkV2').innerHTML=V.map((v,i)=>`<option value=\"${i}\"${i===(cur0===V.length-1?Math.max(0,cur0-1):V.length-1)?' selected':''}>${esc(v.name)}</option>`).join('');hints()};")
rep("$('#pkS').addEventListener('change',qn);qn();","$('#pkS').addEventListener('change',qn);qn();\n  $('#pkT').onclick=e=>{const b=e.target.closest('[data-tpl]');if(b){pkTpl(b.dataset.tpl);qn();pkPrev()}};$('#mbox').addEventListener('change',pkPrev);$('#mbox').addEventListener('click',()=>setTimeout(pkPrev,0));pkPrev();")
rep("qDone:s2.pkgQ.qDone,qAll:s2.pkgQ.qAll,","qDone:s2.pkgQ.qDone,qAll:s2.pkgQ.qAll,vi2:+$('#pkV2').value,")
rep("['qs','Offene Fragen',1],","['cmp','Variantenvergleich OG (Variante und «Vergleich mit»)',0],['qs','Offene Fragen',1],")
rep(" if(o.sh.elevs){"," if(o.sh.cmp)out.push(...cmpPages(o,T));\n if(o.sh.elevs){")
rep("setTool('select');renderAll();setView(false);requestAnimationFrame(fit);persist();","v52Init();setTool('select');renderAll();setView(false);requestAnimationFrame(fit);persist();")
for a,b in [('<title>Grundriss-Planer Haus V5.1.1</title>','<title>Grundriss-Planer Haus V5.2</title>'),('<b>Grundriss-Planer V5.1.1</b>','<b>Grundriss-Planer V5.2</b>'),("const APPV='v5.1.1';","const APPV='v5.2';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.2 Patch angewendet')
