"""V5.1.1: exakte Schnittflächen, Fragenfilter im Übergabepaket (Planstand, Variante, Status), lesbares
Architektendetail mit gerichteten und kürzesten Abständen, Prüfprofil mit amtlicher Quelle und Grenzen."""
import os
R=os.path.dirname(os.path.abspath(__file__));P=os.path.join(R,'src.html')
s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:150]);s=s.replace(a,b)
def drop(name):
    """Entfernt eine V5.1-Funktion, die in v511.js neu definiert wird."""
    global s
    k='\nfunction '+name+'(';assert s.count(k)==1,(name,s.count(k));i=s.index(k)+1
    j=min(x for x in (s.find('\nfunction ',i),s.find('\nconst ',i),s.find('\n/*',i)) if x>0)
    s=s[:i]+s[j+1:]
for n in ['ovA','voidStats','lrZoneNote','v51Question','rayHit','dimLine','refDims','qRefPages','stairCheck','stairProps']:drop(n)
rep("const egVoidA=(r,v=curOG())=>ovA(r.pts,galleryPolys(v));","const egVoidA=(r,v=curOG())=>lrAdd(r.pts,v);")
J=open(os.path.join(R,'v511.js'),encoding='utf-8').read()
rep("/* ---------- Verkleidung von Wandseiten und Säulen ----------",J+"\n/* ---------- Verkleidung von Wandseiten und Säulen ----------")
# Laden: automatisch erzeugte Masse aus V5.1-Fragetexten entfernen (Zeichnung ist massgebend)
rep("function migrate(x){x.v=2;","function migrate(x){qMigrate(x);x.v=2;")
# Fragenliste: dieselbe Auswahl wie die Detailblätter
rep("const X=QSTL[o.lang]||QSTL.de,Q=qsAll().slice().sort((a,b)=>a.n-b.n);","const X=QSTL[o.lang]||QSTL.de,Q=qSel(o);")
rep("P.push(page({...o,scaleTxt:''},T,X.t,'',","P.push(page({...o,scaleTxt:''},T,o.qDone?(QSEL[o.lang]||QSEL.de).all:X.t,'',")
# Übergabepaket: Filter für Fragen
rep("Möbel in den Grundrissen</label>","Möbel in den Grundrissen</label><label class=\"chk\"><input type=\"checkbox\" id=\"pkQd\"${(st().pkgQ||{}).qDone?' checked':''}> Fragen: Entschiedene einschliessen</label><label class=\"chk\"><input type=\"checkbox\" id=\"pkQa\"${(st().pkgQ||{}).qAll?' checked':''}> Fragen: alle OG-Varianten</label><p class=\"hint\" id=\"pkQn\" style=\"margin:2px 0 0\"></p>")
rep("$('#pkS').onchange=fillV;$('#pkV').onchange=hints;fillV();",
    "$('#pkS').onchange=fillV;$('#pkV').onchange=hints;fillV();\n  const qn=()=>{const vi=+$('#pkV').value||0,qd=$('#pkQd').checked,qa=$('#pkQa').checked,L=withState(()=>qSel({vi,qDone:qd,qAll:qa}))||[];$('#pkQn').textContent=`Fragen im Paket: ${L.length} (${L.filter(q=>q.fl==='EG').length} gemeinsame EG-Fragen, ${L.filter(q=>q.fl==='OG').length} OG) · Standard: EG und gewählte Variante, Status offen oder in Klärung`};for(const id of['#pkQd','#pkQa'])$(id).onchange=qn;$('#pkV').addEventListener('change',qn);$('#pkS').addEventListener('change',qn);qn();")
rep("withState(sn=>{const T=L10[lang],o={lang,paper:s2.paper,vi,sh,furn:$('#pkF').checked,scaleTxt:'',",
    "s2.pkgQ={qDone:$('#pkQd').checked,qAll:$('#pkQa').checked};persist();withState(sn=>{const T=L10[lang],o={lang,paper:s2.paper,vi,sh,furn:$('#pkF').checked,qDone:s2.pkgQ.qDone,qAll:s2.pkgQ.qAll,scaleTxt:'',")
# Detailblatt: nur Bauteile, Öffnung und Masse; Raumtexte und Nebenebenen entfallen
rep("O={f,floor:fl,lang:o.lang,furn:o.furn,pid,b,scalebar:o.sb!==false,vi,extra:o.extra}","O={f,floor:fl,lang:o.lang,furn:o.furn,pid,b,scalebar:o.sb!==false,vi,extra:o.extra,...(o.detail?{detail:true,water:false,pv:false,qs:false}:{})}")
rep(" for(const r of f.rooms){const lp=labelPt(r.pts),a=og?netArea(f,r):area(r.pts);"," for(const r of O.detail?[]:f.rooms){const lp=labelPt(r.pts),a=og?netArea(f,r):area(r.pts);")
rep(" if(s.tags){for(const op of f.openings){"," if(s.tags&&!O.detail){for(const op of f.openings){")
rep(" for(const l of f.labels)o.push(`<text data-k=\"label\""," for(const l of O.detail?[]:f.labels)o.push(`<text data-k=\"label\"")
rep(" if(s.dims){for(const w of f.walls){const i=wI(w);if(i.L<1.5)continue;"," if(s.dims&&!O.detail){for(const w of f.walls){const i=wI(w);if(i.L<1.5)continue;")
rep("pointer-events=\"none\">${esc(T.void)}</text>`);","pointer-events=\"none\">${O.detail?'':esc(T.void)}</text>`);")
rep("if(og)o.push(vdG(f,k,{exp,pid:P,lang}));","if(og)o.push(vdG(f,k,{exp,pid:P,lang,detail:O.detail}));")
rep("`<text x=\"${n3(lp.x)}\" y=\"${n3(lp.y)}\" class=\"tx tb halo\" font-size=\"${n3(fs)}\" text-anchor=\"middle\" pointer-events=\"none\">${esc(L.v)}",
    "(O.detail?'':`<text x=\"${n3(lp.x)}\" y=\"${n3(lp.y)}\" class=\"tx tb halo\" font-size=\"${n3(fs)}\" text-anchor=\"middle\" pointer-events=\"none\">${esc(L.v)}")
rep("${(area(o.pts)*M2).toFixed(1)} m²</text></g>`}","${(area(o.pts)*M2).toFixed(1)} m²</text>`)+`</g>`}")
rep("function stairPlan(it,og){","function stairPlan(it,og,noTxt){")
rep("const e=g.E;s+=tx([e[0]+g.ed[0]*.9,e[1]+g.ed[1]*.9],L.dn,.55,' tb halo')","const e=g.E;if(!noTxt)s+=tx([e[0]+g.ed[0]*.9,e[1]+g.ed[1]*.9],L.dn,.55,' tb halo')")
rep("${stairPlan(it,true)}</g>","${stairPlan(it,true,O.detail)}</g>")
rep("RL=lang;RP=P;","RL=lang;RP=P;RDET=!!O.detail;")
rep("RL='de';RP='';","RL='de';RP='';RDET=false;")
rep("function stairPlan(it,og,noTxt){","function stairPlan(it,og,noTxt){noTxt=noTxt||RDET;")
rep("if(s.roof2d)for(const r of(f.roofs||[]))o.push(roofG(","if(s.roof2d&&!O.detail)for(const r of(f.roofs||[]))o.push(roofG(")
rep("o.push(cladG(f,exp,k));","if(!O.detail)o.push(cladG(f,exp,k));")
rep(" if(g.col){const rw=hyp(g.A[0],g.A[1])||1"," if(!noTxt&&g.col){const rw=hyp(g.A[0],g.A[1])||1")
rep(" else s+=tx([g.A[0]+g.sd[0]*1.1"," else if(!noTxt)s+=tx([g.A[0]+g.sd[0]*1.1")
rep(" s+=tx([ms.c[0]-mv[1]/ml*.6"," if(!noTxt)s+=tx([ms.c[0]-mv[1]/ml*.6")
rep("for(const l of g.lands)s+=`<path d=\"${pth(l.p)}\" class=\"fb\"/>`+tx(l.c,L.pod,.5);","for(const l of g.lands)s+=`<path d=\"${pth(l.p)}\" class=\"fb\"/>`+(noTxt?'':tx(l.c,L.pod,.5));")
rep("else o.push(vdBelowG(O.vi!=null?state.og[O.vi]:curOG(),k,{exp,lang}));","else o.push(vdBelowG(O.vi!=null?state.og[O.vi]:curOG(),k,{exp,lang,detail:O.detail}));")
rep("text-anchor=\"middle\" font-style=\"italic\">${esc(L.a)}</text>`}","text-anchor=\"middle\" font-style=\"italic\">${O.detail?'':esc(L.a)}</text>`}")
# Fragen: Hinweis auf Bezug; Treppenprüfung: Kontrollkästchen
rep("<p class=\"hint\">Nummer bleibt fest und erscheint gleich in Plan und PDF-Fragenliste.</p>","<p class=\"hint\">Nummer bleibt fest und erscheint gleich in Plan und PDF-Fragenliste.${q.ref?' Bezug auf '+(q.ref.k==='void'?'einen Luftraum':'eine Treppe')+': Die Masse stehen nicht im Text, das Detailblatt im Übergabepaket rechnet sie aus der aktuellen Zeichnung.':''}</p>")
rep("else if(k==='type')stairRetype(o,v);else o[k]=v;","else if(k==='type')stairRetype(o,v);else if(t.type==='checkbox')o[k]=t.checked;else o[k]=v;")
for a,b in [('<title>Grundriss-Planer Haus V5.1</title>','<title>Grundriss-Planer Haus V5.1.1</title>'),('<b>Grundriss-Planer V5.1</b>','<b>Grundriss-Planer V5.1.1</b>'),("const APPV='v5.1';","const APPV='v5.1.1';")]:rep(a,b)
open(P,'w',encoding='utf-8').write(s);print('V5.1.1 Patch angewendet')
