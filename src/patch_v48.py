import re,os
R=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:140]);s=s.replace(a,b)
# ---------- Ladeschutz: gespeicherter Entwurf wird bei Fehler nie überschrieben ----------
rep("let state; try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.EG&&Array.isArray(s.og)&&s.og.length)state=migrate(s)}catch(e){}",
"""const APPV='v4.8';let state,LOADERR=null;
try{const raw=localStorage.getItem(KEY);if(raw){let s=null;try{s=JSON.parse(raw)}catch(e){LOADERR={raw,msg:'Der gespeicherte Entwurf ist beschädigt (kein gültiges JSON).'}}
 if(s){if(s.EG&&Array.isArray(s.og)&&s.og.length){try{state=migrate(s);if((s._app||'')!==APPV){try{if(!localStorage.getItem(KEY+'-vor-'+APPV))localStorage.setItem(KEY+'-vor-'+APPV,raw)}catch(e){}}}catch(e){state=null;LOADERR={raw,msg:'Der gespeicherte Entwurf konnte nicht übernommen werden ('+(e&&e.message||e)+').'}}}
  else if(!LOADERR)LOADERR={raw,msg:'Der gespeicherte Entwurf hat ein unbekanntes Format.'}}}}catch(e){}""")
rep("const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}},300)};",
    "const persist=()=>{clearTimeout(saveT);if(typeof LOADERR!=='undefined'&&LOADERR)return;saveT=setTimeout(()=>{try{state._app=APPV;localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast('Speichern im Browser nicht möglich – bitte «Datei» → Projekt speichern')}},300)};")
rep("function loadJSON(txt){try{const x=JSON.parse(txt);if(!x.EG||!Array.isArray(x.og)||!x.og.length)throw 0;change(()=>{state=migrate(x);S.sel=null;S.floor='EG'});closeModal();fit();toast('Projekt geladen')}catch(e){toast('Datei nicht lesbar')}}",
    "function loadJSON(txt){let x;try{x=JSON.parse(txt)}catch(e){return loadFail('Die Datei ist kein gültiges Projekt (JSON nicht lesbar).')}if(!x||!x.EG||!Array.isArray(x.og)||!x.og.length)return loadFail('Die Datei enthält keinen Grundriss dieses Planers.');let m;try{m=migrate(clone(x))}catch(e){return loadFail('Die Datei konnte nicht übernommen werden ('+(e&&e.message||e)+').')}if(LOADERR){LOADERR=null}change(()=>{state=m;S.sel=null;S.msel=[];S.floor='EG'});closeModal();fit();toast('Projekt geladen')}\nfunction loadFail(msg){modal(`<h2>Projekt nicht geöffnet</h2><p>${esc(msg)}</p><p class=\"hint\">Der aktuelle Entwurf bleibt unverändert.</p><div class=\"btns\"><button data-close class=\"pri\">OK</button></div>`)}\nfunction loadErrDlg(){if(!LOADERR)return;modal(`<h2>Gespeicherter Entwurf nicht geöffnet</h2><p>${esc(LOADERR.msg)}</p><p>Die Originaldaten im Browser wurden <b>nicht verändert</b> und werden nicht überschrieben, solange du nicht ausdrücklich neu beginnst.</p><div class=\"btns\"><button id=\"leSave\" class=\"pri\">Originaldaten als Datei sichern</button><button id=\"leNew\">Mit Standardgrundriss weiterarbeiten</button></div><p class=\"hint\">«Weiterarbeiten» legt die Originaldaten zusätzlich unter einem eigenen Namen im Browser ab.</p>`,()=>{$('#leSave').onclick=()=>saveFile('Entwurf_Originaldaten_'+isoDate()+'.json',new Blob([LOADERR.raw],{type:'application/json'}),'application/json',()=>toast('Speichern nicht möglich'));$('#leNew').onclick=()=>{try{localStorage.setItem(KEY+'-defekt-'+Date.now(),LOADERR.raw)}catch(e){}LOADERR=null;closeModal();persist();toast('Originaldaten gesichert – Standardgrundriss geöffnet')}})}")
rep("setTool('select');renderAll();setView(false);requestAnimationFrame(fit);persist();\n}","setTool('select');renderAll();setView(false);requestAnimationFrame(fit);persist();if(LOADERR)setTimeout(loadErrDlg,60);\n}")
# ---------- Datenmodell ----------
rep("for(const k of['walls','openings','rooms','items','labels','roofs','lights','devs','wires','clads'])if(!Array.isArray(f[k]))f[k]=[];","for(const k of['walls','openings','rooms','items','labels','roofs','lights','devs','wires','clads','apps','zones'])if(!Array.isArray(f[k]))f[k]=[];")
rep("if(!Array.isArray(x.risers))x.risers=[];if((x.v3||0)<1)","if(!Array.isArray(x.risers))x.risers=[];if(!Array.isArray(x.offers))x.offers=[];if(x.settings.appL===undefined)x.settings.appL=true;if((x.v3||0)<1)")
rep("const all=fl?[...LA(f),...LA(f,'devs'),...LA(f,'wires'),...LA(f,'clads')]","const all=fl?[...LA(f),...LA(f,'devs'),...LA(f,'wires'),...LA(f,'clads'),...LA(f,'apps')]")
rep("riser:state.risers||[],clad:f.clads||[]}[q.k]","riser:state.risers||[],clad:f.clads||[],app:f.apps||[]}[q.k]")
rep("const L={wall:'walls',op:'openings',room:'rooms',item:'items',label:'labels',roof:'roofs',light:'lights',dev:'devs',wire:'wires',clad:'clads'}[q.k];f[L]=(f[L]||[]).filter(x=>x.id!==o.id);",
    "const L={wall:'walls',op:'openings',room:'rooms',item:'items',label:'labels',roof:'roofs',light:'lights',dev:'devs',wire:'wires',clad:'clads',app:'apps'}[q.k];f[L]=(f[L]||[]).filter(x=>x.id!==o.id);if(q.k==='app')for(const a of f.apps||[])if(a.out===o.id)a.out=null;")
rep("function dup(){if(S.sel?.k==='clad')","function dup(){if(S.sel?.k==='app'){eqAct('eqdup',selObj());return}if(S.sel?.k==='clad')")
rep("else if((q.k==='light'||q.k==='dev')&&o.x!=null)change(()=>o.rot=","else if((q.k==='light'||q.k==='dev'||q.k==='app')&&o.x!=null)change(()=>o.rot=")
rep(" else if(k==='light'||k==='dev'){const q=lpSnap("," else if(k==='light'||k==='dev'||k==='app'){const q=lpSnap(")
# ---------- Platzierung verallgemeinern (Leuchten + Geräte) ----------
rep("const isPointLT=lt=>!!LT[lt]&&lt!=='strip';","const isPointLT=lt=>(!!LT[lt]&&lt!=='strip')||(!!EQ[lt]&&lt!=='acin'&&lt!=='acout');\nconst plDef=lt=>LT[lt]||EQ[lt]||LT.custom;\nconst plLT=()=>S.tool==='equip'?(S.opt.eq||'socket'):(S.opt.lt||'ceiling');")
rep("function mkAt(f,fl,lt,q,rot){","function mkAt(f,fl,lt,q,rot){if(EQ[lt]){const d=eqDefAt(f,lt,{x:q[0],y:q[1]});return mkApp(f,fl,lt,d.x,d.y,EQ[lt].m==='wall'?d.rot:rot)}")
rep("function plDown(p,e){const o=plO(),lt=o.lt||'ceiling',f=cur(),el=e.target.closest('[data-k]'),onSym=el&&['light','dev','wire','riser'].includes(el.dataset.k);",
    "function plDown(p,e){const o=plO(),lt=plLT(),f=cur(),el=e.target.closest('[data-k]'),onSym=el&&['light','dev','wire','riser','app'].includes(el.dataset.k);")
rep(" if(o.pm==='one'&&isPointLT(lt)&&LT[lt].m!=='wall'&&!onSym){"," if(o.pm==='one'&&isPointLT(lt)&&plDef(lt).m!=='wall'&&!onSym){")
rep(" if((o.pm==='one'&&isPointLT(o.lt||'ceiling')&&LT[o.lt||'ceiling'].m!=='wall')||(o.pm==='row'&&!P)){"," if((o.pm==='one'&&isPointLT(plLT())&&plDef(plLT()).m!=='wall')||(o.pm==='row'&&!P)){")
rep("plCommitPts(pts,P.m==='wall'&&!['spot','floorspot'].includes(plO().lt)?0:rot,V);","plCommitPts(pts,P.m==='wall'&&!['spot','floorspot'].includes(plLT())?0:rot,V);")
rep("const f=cur(),fl=flOf(f),lt=plO().lt||'ceiling',ids=[];change(()=>{for(const q of pts)ids.push(mkAt(f,fl,lt,q,r","const f=cur(),fl=flOf(f),lt=plLT(),ids=[];change(()=>{for(const q of pts)ids.push(mkAt(f,fl,lt,q,r")
rep(" const L=(f.lights||[]).filter(l=>ids.includes(l.id)).map(l=>l.code);if(ids.length>1)toast(`${ids.length} × ${LT[lt].n} gesetzt"," const L=[...(f.lights||[]),...(f.apps||[])].filter(l=>ids.includes(l.id)).map(l=>l.code);if(ids.length>1)toast(`${ids.length} × ${plDef(lt).n} gesetzt")
rep("if((o.lt||'')==='strip'){plCommitStrip(","if(plLT()==='strip'){plCommitStrip(")
rep("function plPanel(){const o=plO(),lt=o.lt||'ceiling',","function plPanel(){const o=plO(),lt=plLT(),")
s=s.replace("if(o.lt==='strip')s+=ln([P.a.x,P.a.y],[P.b.x,P.b.y],'#e0a100',4)","if(plLT()==='strip')s+=ln([P.a.x,P.a.y],[P.b.x,P.b.y],'#e0a100',4)").replace("o.lt==='strip'?fmtD(R.L)","plLT()==='strip'?fmtD(R.L)")
rep(" if(S.tool!=='light')return s;const P=S.pl,o=plO();if(!P)return s;"," if(S.tool!=='light'&&S.tool!=='equip')return s;const P=S.pl,o=plO();if(!P)return s;")
rep(" if(S.tool!=='light')return false;const P=S.pl,o=plO();"," if(S.tool!=='light'&&S.tool!=='equip')return false;const P=S.pl,o=plO();")
# ---------- Werkzeug, Zeichnen, Panel ----------
EQJS=open(os.path.join(R,'equip.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",EQJS+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("['light','Licht','L'],","['light','Licht','L'],['equip','Geräte','X'],")
rep("const IC={","const IC={equip:'<rect x=\"4\" y=\"5\" width=\"12\" height=\"5\" rx=\"1.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><path d=\"M6 13v2M10 13v3M14 13v2\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/>',")
rep("function toolOpts(){const T=S.tool,o=S.opt;","function toolOpts(){const T=S.tool,o=S.opt;\n if(T==='equip')return eqToolOpts();")
rep(" if(O.light||(!exp&&(s.lightL!==false||S.tool==='light')))o.push(lightG(f,og?'OG':'EG',O.light||{exp:false,k,lang}));"," if(O.light||(!exp&&(s.lightL!==false||S.tool==='light')))o.push(lightG(f,og?'OG':'EG',O.light||{exp:false,k,lang}));if(O.apps||(!exp&&(s.appL!==false||S.tool==='equip')))o.push(appG(f,k,{exp}));")
rep(" if(S.pickCtl&&(T==='light'||T==='select')){pickCtlClick(p,e);return}"," if(S.pickCtl&&(T==='light'||T==='select')){pickCtlClick(p,e);return}\n if(T==='equip')return eqDown(p,e);")
rep(" if(plMove(p,e)){render2D();hud(p);return}"," if(S.route){render2D();hud(p);return}\n if(plMove(p,e)){render2D();hud(p);return}")
rep(" if(e.key==='Enter'&&S.pl?.ph==='pend'){plCommit();return}"," if(e.key==='Enter'&&S.pl?.ph==='pend'){plCommit();return}\n if(e.key==='Enter'&&S.route){routeEnd();return}\n if(e.key==='Escape'&&(S.route||S.pickOut||S.pickZone||S.pickRoom)){S.route=null;S.pickOut=null;S.pickZone=null;S.pickRoom=null;renderAll();return}")
rep("SV.addEventListener('dblclick',e=>{","SV.addEventListener('dblclick',e=>{if(S.route){S.route.pts.pop();routeEnd();return}")
rep("k:'clad',i:'cove'}[k]","k:'clad',i:'cove',x:'equip'}[k]")
rep("function setTool(t){if(S.v3)setView(false);S.tool=t;","function setTool(t){if(S.v3)setView(false);S.tool=t;S.route=null;S.pickOut=null;S.pickZone=null;S.pickRoom=null;")
# Panel: Klicks und Eingaben
rep(" if(plClick(d))return;if(d.act&&plAct(d.act))return;"," if(d.eq){S.opt.eq=d.eq;S.pl=null;S.tmp=null;renderPanel();render2D();hud(S.cursor);return}\n if(d.act&&eqAct(d.act,o))return;\n if(plClick(d))return;if(d.act&&plAct(d.act))return;")
rep(" if(plChange(t,d))return;"," if(plChange(t,d))return;\n if(d.clim){climChange(t);return}\n if(d.eqf&&o&&S.sel?.k==='app'){change(()=>eqPf(o,d.eqf,t.value,t));return}")
# Auswahl-Panel
m=re.search(r"function selProps\(\)\{if\(mselOK\(\)\)return mselPanel\(\);const o=selObj\(\);",s);assert m
rep("function selProps(){if(mselOK())return mselPanel();const o=selObj();","function selProps(){if(mselOK())return mselPanel();const o=selObj();if(o&&S.sel?.k==='app'){const r=appProps(o);return sec(r.h,r.b)}")
# Ebenenliste
rep("${C('ortho','Ortho (nur 90°-Wände)')}","${C('appL','Geräte und Anschlüsse')}${C('ortho','Ortho (nur 90°-Wände)')}")
# Version
s=s.replace('<title>Grundriss-Planer Haus V4.7</title>','<title>Grundriss-Planer Haus V4.8</title>').replace('<b>Grundriss-Planer V4.7</b>','<b>Grundriss-Planer V4.8</b>')
open(P,'w',encoding='utf-8').write(s);print('V4.8 Patch angewendet')
