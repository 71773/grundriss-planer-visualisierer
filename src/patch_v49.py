import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:140]);s=s.replace(a,b)
J=open(os.path.join(R,'v49.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
rep("const APPV='v4.8';","const APPV='v4.9';")
# Datenmodell
rep("'clads','apps','zones'])if(!Array.isArray(f[k]))f[k]=[];","'clads','apps','zones','water'])if(!Array.isArray(f[k]))f[k]=[];")
rep("if(!Array.isArray(x.offers))x.offers=[];","if(!Array.isArray(x.offers))x.offers=[];if(!Array.isArray(x.qs))x.qs=[];if(!Array.isArray(x.elevs))x.elevs=[];for(const v of x.og)if(!v.vid)v.vid=uid('ov');")
rep("...LA(f,'clads'),...LA(f,'apps')]","...LA(f,'clads'),...LA(f,'apps'),...LA(f,'water')]")
rep("clad:f.clads||[],app:f.apps||[]}[q.k]","clad:f.clads||[],app:f.apps||[],wt:f.water||[],q:state.qs||[]}[q.k]")
rep("if(q.k==='riser'){state.risers=state.risers.filter(x=>x.id!==o.id)}","if(q.k==='riser'){state.risers=state.risers.filter(x=>x.id!==o.id)}else if(q.k==='q'){state.qs=state.qs.filter(x=>x.id!==o.id)}")
rep("light:'lights',dev:'devs',wire:'wires',clad:'clads',app:'apps'}[q.k];","light:'lights',dev:'devs',wire:'wires',clad:'clads',app:'apps',wt:'water'}[q.k];")
rep(" else if((k==='light'||k==='wire')&&o0.pts)o.pts=o0.pts.map("," else if((k==='light'||k==='wire'||k==='wt')&&o0.pts)o.pts=o0.pts.map(")
rep("else if(q.k==='room'||((q.k==='light'||q.k==='wire')&&o.pts))o.pts=","else if(q.k==='room'||((q.k==='light'||q.k==='wire'||q.k==='wt')&&o.pts))o.pts=")
# Speichern: Planstände in JSON, Ansicht nicht speichern
rep("const persist=()=>{clearTimeout(saveT);","const persist=()=>{clearTimeout(saveT);if(S.snapView)return;")
rep("const jsonText=()=>JSON.stringify(state);","const jsonText=()=>JSON.stringify({...(S.snapView?JSON.parse(S.snapView.saved):state),_snaps:snaps()});")
rep("if(!x||!x.EG||!Array.isArray(x.og)||!x.og.length)return loadFail('Die Datei enthält keinen Grundriss dieses Planers.');let m;try{m=migrate(clone(x))}",
    "if(!x||!x.EG||!Array.isArray(x.og)||!x.og.length)return loadFail('Die Datei enthält keinen Grundriss dieses Planers.');const sn=Array.isArray(x._snaps)?x._snaps:[];delete x._snaps;let m;try{m=migrate(clone(x))}")
rep("if(LOADERR){LOADERR=null}change(()=>{state=m;","if(LOADERR){LOADERR=null}if(S.snapView){S.snapView=null;snapBanner()}if(sn.length){const a=snaps(),ids=new Set(a.map(q=>q.id));for(const q of sn)if(q&&q.id&&q.data&&!ids.has(q.id))a.push(q);saveSnaps(a)}change(()=>{state=m;")
# Zeichnen
rep("if(O.apps||(!exp&&(s.appL!==false||S.tool==='equip')))o.push(appG(f,k,{exp}));","if(O.apps||(!exp&&(s.appL!==false||S.tool==='equip')))o.push(appG(f,k,{exp}));if(!exp||O.water!==false)o.push(wtG(f,k,{exp}));if(!exp||O.qs!==false)o.push(qG(f,og?'OG':'EG',k,{exp,v:og?f:null}));")
# Werkzeuge
rep("['equip','Geräte','X'],","['equip','Geräte','X'],['water','Wasser','Y'],['|'],['elev','Ansicht','J'],['quest','Frage','Q'],")
rep("const IC={","const IC={water:'<path d=\"M10 3C7 8 5 10.5 5 13a5 5 0 0 0 10 0c0-2.5-2-5-5-10z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>',elev:'<path d=\"M3 16V5h14v11M3 16h14M6 16v-5h3v5M11 8h4v3h-4z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/>',quest:'<circle cx=\"10\" cy=\"8\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><path d=\"M10 13v4\" stroke=\"currentColor\" stroke-width=\"1.5\"/><text x=\"10\" y=\"10.5\" font-size=\"7\" text-anchor=\"middle\" fill=\"currentColor\" font-weight=\"700\">?</text>',")
rep(" if(T==='equip')return eqToolOpts();"," if(T==='equip')return eqToolOpts();\n if(T==='water')return wtToolOpts();\n if(T==='elev')return sec('Wandansicht','<p class=\"hint\">Auf eine Wandseite klicken: vermasste Vorderansicht mit Türen, Fenstern, Verkleidungen, Leuchten, Steckdosen und Klimageräten. Die Seite des Klicks bestimmt die Blickrichtung.</p>');\n if(T==='quest')return sec('Fragen an den Architekten','<p class=\"hint\">Klick in den Plan setzt eine nummerierte Frage. Status «Offen», «In Klärung» oder «Entschieden» – dieselbe Nummer steht in der PDF-Fragenliste.</p>'+qList());")
rep(" if(T==='equip')return eqDown(p,e);"," if(T==='equip')return eqDown(p,e);\n if(T==='water')return wtDown(p,e);\n if(T==='quest')return qDown(p,e);\n if(T==='elev'){const sw=snapWall(p,f,3);if(!sw){toast('Auf eine Wandseite klicken');return}elevDlg(sw.w,sw.sd);return}")
rep("k:'clad',i:'cove',x:'equip'}[k]","k:'clad',i:'cove',x:'equip',y:'water',j:'elev',q:'quest'}[k]")
rep("function setTool(t){if(S.v3)setView(false);S.tool=t;","function setTool(t){if(S.v3)setView(false);S.tool=t;S.wpoly=null;")
rep(" if(e.key==='Enter'&&S.route){routeEnd();return}"," if(e.key==='Enter'&&S.route){routeEnd();return}\n if(e.key==='Enter'&&S.wpoly){wtFinish();return}\n if(e.key==='Escape'&&S.wpoly){S.wpoly=null;render2D();return}")
rep("SV.addEventListener('dblclick',e=>{if(S.route){S.route.pts.pop();routeEnd();return}","SV.addEventListener('dblclick',e=>{if(S.route){S.route.pts.pop();routeEnd();return}if(S.wpoly){wtFinish();return}")
rep(" if(S.route){render2D();hud(p);return}"," if(S.route||S.wpoly){render2D();hud(p);return}")
rep("function upH(e){ptrs.delete(e.pointerId);if(!drag)return;","function upH(e){ptrs.delete(e.pointerId);if(!drag)return;\n if(drag.mode==='wslope'){const p=toPlan(e),a=drag.a;drag=null;wtSlopeUp(p,a);return}")
rep("equip:plHud()||'Klick setzt das Gerät · Klick auf Symbol wählt',","equip:plHud()||'Klick setzt das Gerät · Klick auf Symbol wählt',water:'Gefälle ziehen · Ablauf, Fallrohr klicken · Rinne: Punkte, Doppelklick beendet',elev:'Wandseite anklicken',quest:'Klick setzt eine nummerierte Frage',")
# Panel
rep(" if(d.eq){S.opt.eq=d.eq;"," if(d.wt){S.opt.wt=d.wt;S.wpoly=null;renderPanel();return}\n if(d.qst&&o&&S.sel?.k==='q'){change(()=>{o.status=d.qst});return}\n if(d.qgo){const q=qsAll().find(x=>x.id===d.qgo);if(q){if(q.fl!==S.floor)setFloor(q.fl);S.sel={k:'q',id:q.id};renderAll()}return}\n if(d.act==='elevA'||d.act==='elevB'){if(o&&S.sel?.k==='wall')elevDlg(o,d.act==='elevA'?1:-1);return}\n if(d.eq){S.opt.eq=d.eq;")
rep(" if(d.clim){climChange(t);return}"," if(d.clim){climChange(t);return}\n if(d.qf&&o&&S.sel?.k==='q'){change(()=>{o[d.qf]=t.value});return}\n if(d.wtf&&o&&S.sel?.k==='wt'){change(()=>{const k=d.wtf;if(k==='pct'||k==='rot'){const v=+t.value;if(isFinite(v))o[k]=k==='rot'?((v%360)+360)%360:Math.max(0,v)}else o[k]=t.value.trim()});return}")
rep("if(o&&S.sel?.k==='app'){const r=appProps(o);return sec(r.h,r.b)}","if(o&&S.sel?.k==='app'){const r=appProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='q'){const r=qProps(o);return sec(r.h,r.b)}if(o&&S.sel?.k==='wt'){const r=wtProps(o);return sec(r.h,r.b)}")
rep("  if(kn==='wall'){const f=cur(),ws=S.wside,","  b+=`<div class=\"btns\"><button data-act=\"elevA\">Wandansicht ${esc(sideName(cur(),o,1))}</button><button data-act=\"elevB\">Wandansicht ${esc(sideName(cur(),o,-1))}</button></div>`;\n  if(kn==='wall'){const f=cur(),ws=S.wside,")
# Datei-Menü: Planstände
rep(" <button id=\"f2\">Projekt öffnen<small>"," <button id=\"f8\">Planstände<small>Benannte, eingefrorene Stände speichern und wieder öffnen</small></button>\n <button id=\"f2\">Projekt öffnen<small>")
rep(" $('#f7').onclick=()=>siteDlg();"," $('#f7').onclick=()=>siteDlg();\n $('#f8').onclick=()=>snapDlg();")
s=s.replace('<title>Grundriss-Planer Haus V4.8</title>','<title>Grundriss-Planer Haus V4.9</title>').replace('<b>Grundriss-Planer V4.8</b>','<b>Grundriss-Planer V4.9</b>')
open(P,'w',encoding='utf-8').write(s);print('V4.9 Patch angewendet')
