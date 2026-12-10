"""V5.5 (Lieferung 2 des Folgeauftrags ab V5.3): Reiter-Navigation, Panel-Reiter, einklappbare/anpassbare Leisten,
Ansichten Architektur/Fachansichten mit Beschriftungs-Vorrang, Hilfe «So geht's» mit Suche, Einheiten exakt (⅛″),
Glossar und Sprachfassungen, Kennungen, Architektenfassung EN/TA mit Hinweisen, Massliste, Rückmeldeblatt,
Fassadenleitungen, Auflager ungeklärt als Frage und Vorschlagsvariante, typisierte Masslinien (Achse/Licht/Aussen)."""
import os,re
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
J=open(os.path.join(R,'v55.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("</style>\n</head>",open(os.path.join(R,'v55.css'),encoding='utf-8').read()+"</style>\n</head>")
# bestehende Funktionen umbenennen, V5.5 legt Hüllen darum
for a,b in [("function toolsHTML(){if(!TOPEN0)","function toolsHTML52(){if(!TOPEN0)"),("function tgEnsure(t){const g=tgGrpOf(t)","function tgEnsure52(t){const g=tgGrpOf(t)"),("function layEff(k){const v=layState(k)","function layEff52(k){const v=layState(k)"),
 ("function roomName(r,lang){if(!lang||lang==='de')return r.name;","function roomName0(r,lang){if(!lang||lang==='de')return r.name;"),("function toolOpts(){const T=S.tool;if(T==='sect')","function toolOpts53(){const T=S.tool;if(T==='sect')"),
 ("function qProps(q){const B=EQB;","function qProps0(q){const B=EQB;"),("function dimProps(d){const f=cur()","function dimProps0(d){const f=cur()"),("function render2D(exp,O={}){if(S.v3&&!exp)return;","function render2D0(exp,O={}){if(S.v3&&!exp)return;"),
 ("function packagePages(o){const T=L10[o.lang]","function packagePages0(o){const T=L10[o.lang]")]:rep(a,b)
# Layout: Panel-Reiter, Breite, Hilfe, Leisten
rep('<aside class="panel"><div class="sheeth" id="sheetH">Eigenschaften</div>','<aside class="panel"><div class="sheeth" id="sheetH">Eigenschaften</div><div class="pres" title="Breite ziehen"></div><div class="ptabs" role="tablist" aria-label="Bereiche">'+''.join(f'<button role="tab" data-ptab="{k}">{n}</button>' for k,n in [('obj','Objekt'),('rooms','Räume'),('view','Ansicht'),('help','Hilfe')])+'<button class="pclose" data-side="panelCol" title="Leiste einklappen" aria-label="Rechte Leiste einklappen">›</button></div>')
rep('  <div class="sec" id="layers"></div>\n </aside>','  <div class="sec" id="layers"></div>\n  <div class="sec" id="helpP"></div>\n </aside>')
rep('<button id="vobtn" ','<button id="helpbtn" title="Hilfe: So geht\'s, Suche, Tastenkürzel">Hilfe</button><button id="vobtn" ')
rep('<div class="ctxb" id="ctxb"></div>','<div class="ctxb" id="ctxb"></div><div class="vmbar" id="vmbar" role="toolbar" aria-label="Ansicht"></div><button class="sideopen l" data-side="toolsCol" title="Werkzeuge einblenden" aria-label="Werkzeuge einblenden">›</button><button class="sideopen r" data-side="panelCol" title="Leiste einblenden" aria-label="Rechte Leiste einblenden">‹</button>')
rep("$('#layers').innerHTML=fold(layersP()+layerSec(),'l');sheetSync();","$('#layers').innerHTML=fold(layersP()+layerSec()+unitSec(),'l');sheetSync();")
rep("if(S.v3&&S.light3)renderLitP();vkElevBind()}","if(S.v3&&S.light3)renderLitP();vkElevBind();if(S.sel&&S.sel!==S._ls||S.tool!==S._lt&&S.tool!=='select'){S.ptab='obj'}S._ls=S.sel;S._lt=S.tool;ptabApply()}")
rep("${row('Einheit',`<div class=\"seg\"><button data-unit=\"ftin\" class=\"${s.unit==='ftin'?'on':''}\">Fuss/Zoll</button><button data-unit=\"m\" class=\"${s.unit==='m'?'on':''}\">Meter</button></div>`)}","")
rep("function parseL(v){let s=String(v)","function parseL0(v){let s=String(v)")
rep("renderPanel();ctxBadge();if(S.viewOnly)voRender();","renderPanel();ctxBadge();vmRender();if(S.viewOnly)voRender();")
rep("panel.addEventListener('click',e=>{if(v51PanelClick(e)||v52PanelClick(e)||v53PanelClick(e))return;","panel.addEventListener('click',e=>{if(v51PanelClick(e)||v52PanelClick(e)||v53PanelClick(e)||v55PanelClick(e))return;")
rep(" if(v53Click(d,o,e))return;"," if(v53Click(d,o,e))return;\n if(v55Click(d,o,e))return;")
rep(" if(v54Change(t,d,o))return;"," if(v54Change(t,d,o))return;\n if(v55Change(t,d,o))return;")
# Kürzel aus dem Standardpanel in die Hilfe; Auflager-Hinweis im OG
i=s.index("+sec('Kürzel','<div class=\"kbd\">");j=s.index("</div>')",i)+len("</div>')");s=s[:i]+"+strucSec()+`<p class=\"hint kbhint\">Tastenkürzel und Anleitungen: Reiter «Hilfe».</p>`"+s[j:]
rep("Wand ohne Auflager</div>","Auflager ungeklärt – Tragwerk prüfen</div>")
# Fassadenleitungen
rep("if(T==='sect'||T==='cam')return v53Down(p,e);","if(T==='sect'||T==='cam')return v53Down(p,e);\n if(T==='fpipe')return fpDown(p,e);")
rep("dim:f.dims||[],cam:state.cams||[],sect:state.sects||[]}[q.k]","dim:f.dims||[],cam:state.cams||[],sect:state.sects||[],fpipe:state.fpipes||[]}[q.k]")
rep("else if(q.k==='sect'){state.sects=(state.sects||[]).filter(x=>x.id!==o.id)}","else if(q.k==='sect'){state.sects=(state.sects||[]).filter(x=>x.id!==o.id)}else if(q.k==='fpipe'){state.fpipes=(state.fpipes||[]).filter(x=>x.id!==o.id)}")
rep("if(o&&S.sel?.k==='sect'){const r=sectProps(o);return sec(r.h,r.b)}","if(o&&S.sel?.k==='sect'){const r=sectProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='fpipe'){const r=fpProps(o);return sec(r.h,r.b)}")
rep("function doMove(p,e){if(S.sel?.k==='dim')return;","function doMove(p,e){if(S.sel?.k==='dim'||S.sel?.k==='fpipe')return;")
rep("if(!exp){o.push(lockW('sect',sectG(k,og),exp));","o.push(lockW('fp',fpG(k,og),exp));if(!exp){o.push(lockW('sect',sectG(k,og),exp));")
rep("function migrate(x){qMigrate(x);v53Migrate(x);v54Migrate(x);","function migrate(x){qMigrate(x);v53Migrate(x);v54Migrate(x);v55Migrate(x);")
# Druck: Kennungen in Raumtexten, Fragen übersetzt, Kopf «Entwurf der Bauherrschaft», Fachprüfung im Fuss
rep("const lines=[`<tspan class=\"tb\" x=\"${n3(lp.x)}\" dy=\"0\">${esc(nm)}</tspan>`];","const lines=[`<tspan class=\"tb\" x=\"${n3(lp.x)}\" dy=\"0\">${esc(nm)}</tspan>`];if(exp&&r.code)lines.push(`<tspan x=\"${n3(lp.x)}\" dy=\"${n3(z*1.1)}\" font-size=\"${n3(z*.7)}\" fill=\"#555\">${esc(r.code)}</tspan>`);")
rep("<td>${esc(q.text||'–')}</td>","<td>${esc(qText(q,o.lang))}</td>")
rep("<td>${esc(q.answer||'')}</td></tr>`});","<td>${esc(qAns(q,o.lang))}</td></tr>`});")
rep("<div class=\"pt\">${esc(title)}${variant?` · ${esc(T.variant)}: ${esc(variant)}`:''}</div></div>","<div class=\"pt\">${esc(title)}${variant?` · ${esc(T.variant)}: ${esc(variant)}`:''}</div>${T.owner?`<div class=\"pown\">${esc(T.owner)}${o.rev?` · ${esc(XL(o.lang).rev)} ${esc(o.rev)}`:''}</div>`:''}</div>")
rep("<div>${esc(T.ext)}<br>${esc(T.draft)}</div>","<div>${esc(T.ext)}<br>${esc(T.draft)}${o.lang&&o.lang!=='de'?`<br>${esc(XL(o.lang).rvT)}: ${esc(revP(o.lang))}`:''}</div>",2)
rep("<div class=\"pt\">${esc(T.ovVar)}: ${esc(v.name)}</div></div>","<div class=\"pt\">${esc(T.ovVar)}: ${esc(v.name)}</div>${T.owner?`<div class=\"pown\">${esc(T.owner)}${o.rev?` · ${esc(XL(o.lang).rev)} ${esc(o.rev)}`:''}</div>`:''}</div>")
rep(" pv.classList.add('on');pv.scrollTop=0;"," pv.classList.add('on');pv.scrollTop=0;try{declutterAll(pv)}catch(e){}")
# Übergabepaket: Blätter, Vorlagen, Revision, Masseinheit
rep("['qs','Offene Fragen',1],","['notes','Hinweise zur Abstimmung (Planstand, Massbezug, Annahmen)',0],['mass','Massliste ft/in und m',0],['fpipe','Fassadenleitungen (Ansicht und Fachblatt)',0],['fb','Rückmeldeblatt mit Kennungen',0],['qs','Offene Fragen',1],")
rep("${row('Vergleich mit',`<select id=\"pkV2\"></select>`)}","${row('Vergleich mit',`<select id=\"pkV2\"></select>`)}${row('Revision',`<input id=\"pkRev\" value=\"${esc(st().rev||'')}\" placeholder=\"z.B. R1\" style=\"width:90px\">`)}${row('Masse im PDF',`<select id=\"pkU\"><option value=\"ftin8\"${(st().pkgU||'ftin8')!=='m'?' selected':''}>Fuss/Zoll (⅛″), Massliste mit Meter</option><option value=\"m\"${st().pkgU==='m'?' selected':''}>Meter</option></select>`)}")
rep("s2.pkgQ={qDone:$('#pkQd').checked,qAll:$('#pkQa').checked};persist();withState(","s2.pkgQ={qDone:$('#pkQd').checked,qAll:$('#pkQa').checked};s2.rev=$('#pkRev').value.trim();s2.pkgU=$('#pkU').value;persist();withState(")
rep("qDone:s2.pkgQ.qDone,qAll:s2.pkgQ.qAll,vi2:+$('#pkV2').value,","qDone:s2.pkgQ.qDone,qAll:s2.pkgQ.qAll,vi2:+$('#pkV2').value,rev:s2.rev,uOut:s2.pkgU,")
rep('class="us" pointer-events="none"/>`)}a=null}','class="us" pointer-events="none"/>`);if(w.code){const m=(t1+t2)/2;o.push(`<text x="${n3(w.x1+i.ux*m+i.nx*.9)}" y="${n3(w.y1+i.uy*m+i.ny*.9)}" font-size="${n3(k*10)}" fill="#c2410c" font-weight="700" text-anchor="middle" class="halo" pointer-events="none">${esc(w.code)}</text>`)}}a=null}')
# Masslinien: Achse, Typ im Text
rep("if(r.k==='wc'||r.k==='wf'){const w=f.walls.find(x=>x.id===r.id);","if(r.k==='wa'){const w=f.walls.find(x=>x.id===r.id);if(!w)return null;const I=wI(w),t=r.u*I.L;return[w.x1+I.ux*t,w.y1+I.uy*t]}if(r.k==='wc'||r.k==='wf'){const w=f.walls.find(x=>x.id===r.id);")
rep("txt=I.miss?`${fmtL(L)} – Bezug fehlt`:st().unit==='m'?fmtL(L):`${fmtL(L)} (${(L*FTM).toFixed(2)} m)`;","txt=(d.typ?(DTP[S.plang||'de']||DTP.de)[d.typ]+' ':'')+(I.miss?`${fmtL(L)} – Bezug fehlt`:st().unit==='m'?fmtL(L):`${fmtL(L)} (${(L*FTM).toFixed(2)} m)`);")
# Einheiten: Ausgabe ⅛ Zoll
rep("function fmtL(ft){if(st().unit==='m')return","function fmtL(ft){if(st().unit==='ftin8')return fmtFI8(ft);if(st().unit==='m')return")
rep("function toolsRender(){$('#tools').innerHTML=toolsHTML();","function toolsRender0(){$('#tools').innerHTML=toolsHTML();")
rep("let s='';for(const d of dlist(f)){const I=dimInfo(f,d,og),[a,b]=[I.A,I.B],L=I.L;if(L<.01)continue;","let s='';for(const d of dlist(f)){const I=dimInfo(f,d,og),[a,b]=dimOff(I.A,I.B,d),L=I.L;if(L<.01)continue;if(d.off)s+=dimExt(I.A,I.B,a,b,exp,k);")
rep("if(s.roof2d)for(const r of(f.roofs||[]))if(r.pts?.length>2)p.push(...roofGeom(r).op)}\n if(s.eave)","if(s.roof2d)for(const r of(f.roofs||[]))if(r.pts?.length>2)p.push(...roofGeom(r).op)}p.push(...expExtra(list));\n if(s.eave)")
rep("function snapLabel(s){const d=new Date(s.date);return `${s.name} · ${d.toLocaleDateString('de-CH')} ${d.toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'})} · Prüfsumme ${s.hash}`}","function snapLabel(s,lang){const d=new Date(s.date);return `${s.name} · ${d.toLocaleDateString('de-CH')} ${d.toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'})} · ${({en:'Checksum',ta:'சரிபார்ப்பு எண்'})[lang]||'Prüfsumme'} ${s.hash}`}")
rep("stamp:`${PKX(lang).stand}: ${sn?snapLabel(sn):","stamp:`${PKX(lang).stand}: ${sn?snapLabel(sn,lang):")
rep("saveT=setTimeout(()=>{try{state._app=APPV;localStorage.setItem(KEY,JSON.stringify(state))}","saveT=setTimeout(()=>{saveT=0;try{state._app=APPV;localStorage.setItem(KEY,LS55=JSON.stringify(state))}")
rep("function setView(v3){if(v3&&!S.v3)S.w3=S.floor;","function setView0(v3){if(v3&&!S.v3)S.w3=S.floor;")
rep("v54Init();v53Init();v52Init();","v55Init();v54Init();v53Init();v52Init();")
for a,b in [('<title>Grundriss-Planer Haus V5.4</title>','<title>Grundriss-Planer Haus V5.5</title>'),('<b>Grundriss-Planer V5.4</b>','<b>Grundriss-Planer V5.5</b>'),("const APPV='v5.4';","const APPV='v5.5';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.5 Patch angewendet')
