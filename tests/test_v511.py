"""Abnahmetest V5.1.1: exakte Schnittflächen, Fragenfilter im Übergabepaket, Architektendetail, Prüfprofil.
- Geometriefälle mit bekannten Sollwerten (3.00 × 0.01 m Streifen, berührende Öffnungen, Überlappung, konkaver Raum,
  schräge Kanten, Galerie ganz in / fast ganz in der Treppenöffnung), dazu Vorher-Nachher gegen V5.1 (dbg51ref.html)
- Fragen: gemeinsame EG-Frage, offene OG-A-Frage, entschiedene OG-B-Frage (je mit Detailblatt) und eine manuelle
  OG-A-Frage «In Klärung»; alle Filterkombinationen gegen das erzeugte PDF (Liste und Detailblätter getrennt)
- Eingefrorener Planstand: Fragen und Geometrie aus dem Stand
- Detailblatt A4 und A3: keine überlappenden Texte (pdftotext -bbox), Masse aus der Zeichnung, kein Mass im Fragetext
- V5.1-Fragetext mit Massen wird beim Laden bereinigt, manuelle Texte und Antworten bleiben
- Treppe: amtliche Quelle, Kopfhöhe vorbehaltlich Unterzüge, Komfort und Konflikte getrennt, Türschwenkbereich
Aufruf: python3 tests/test_v511.py"""
import asyncio,json,sys,os,subprocess,re,itertools
sys.path.insert(0,os.path.dirname(__file__))
from common import *
FIX50=os.path.join(ROOT,'tests','fixtures','projekt_v50_kopie.json');REF='file://'+OUT+'dbg51ref.html'
OK=[];BAD=[]
def check(name,cond,detail=''):
    (OK if cond else BAD).append(name);print(('  OK   ' if cond else '  FEHLER ')+name+(f' – {detail}' if detail else ''))
M2=0.09290304;FT=0.3048
GEO="""()=>{const M2=0.09290304,ft=1/0.3048,R=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],o={};
 o.strip=__t.ovA(R(0,0,20,10),[R(5,10-0.01*ft,5+3*ft,15)])*M2;
 o.touch=__t.ovA(R(0,0,20,10),[R(2,2,8,6),R(8,2,12,6)]);
 o.over=__t.ovA(R(-5,-5,20,20),[R(0,0,10,10),R(5,5,15,15)]);
 o.concave=__t.ovA([[0,0],[20,0],[20,10],[10,10],[10,20],[0,20]],[R(5,5,15,15)]);
 const dia=[[5,2],[8,5],[5,8],[2,5]];o.slant=__t.ovA(R(0,0,20,20),[dia]);o.slantHalf=__t.ovA(R(5,-10,20,20),[dia]);
 o.concaveOpen=__t.ovA(R(0,0,20,20),[[[2,2],[12,2],[12,12],[8,12],[8,6],[2,6]]]);
 return o}"""
async def main():
  async with async_playwright() as p:
    b=await browser(p);ctx=await b.new_context(viewport={'width':1440,'height':900},accept_downloads=True);pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    async def load(page,url,data):
        await page.goto(url);await page.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",data);await page.goto(url);await page.wait_for_timeout(600)
    J0=open(FIX50).read();await load(pg,DBG,J0)
    print('== 1 Geometriefälle mit bekannten Sollwerten ==')
    g=await pg.evaluate(GEO)
    exp={'strip':0.03,'touch':40,'over':175,'concave':75,'slant':18,'slantHalf':9,'concaveOpen':64}
    for k,v in exp.items():check(f'{k}: Sollwert {v}{" m²" if k=="strip" else " ft²"}',abs(g[k]-v)<1e-6,f'{g[k]:.6f}')
    holes=await pg.evaluate("()=>{const R=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],H=__t.floorHoles(R(0,0,20,10),[{P:R(2,2,8,6),parts:[R(2,2,8,6)]},{P:R(8,2,12,6),parts:[R(8,2,12,6)]},{P:R(6,3,10,5),parts:[R(6,3,10,5)]}]);return H.reduce((s,h)=>s+__t.area(h),0)}")
    check('3D-Löcher: berührende und überlappende Öffnungen ohne Doppelzählung',abs(holes-40)<1e-6,f'{holes:.6f} ft²')
    rp=await ctx.new_page();await load(rp,REF,J0);g0=await rp.evaluate(GEO)
    print('   Vorher (V5.1 Raster 0.1 ft) → nachher (V5.1.1 geometrisch):');rows=[]
    for k in exp:rows.append(f'   {k:12s} {g0[k]:10.4f} → {g[k]:10.4f}  (Soll {exp[k]})');print(rows[-1])
    v=await pg.evaluate("""()=>{const S=__t.getState(),v=S.og[S.ogi];const it=S.EG.items.find(i=>i.type==='stair'),so=__t.stairOpenW(it),b=__t.bbox(so);
      const out={};v.voids=[{id:'t1',code:'OG-LR01',pts:[[b[0]+1,b[1]+1],[b[2]-1,b[1]+1],[b[2]-1,b[3]-1],[b[0]+1,b[3]-1]],edges:[]}];__t.OVC.clear();const s1=__t.voidStats(v);out.inside=[s1.A,s1.V];
      v.voids[0].pts=[[b[0],b[1]-0.05],[b[2],b[1]-0.05],[b[2],b[3]],[b[0],b[3]]];__t.OVC.clear();const s2=__t.voidStats(v);out.almost=[s2.A,s2.V,(b[2]-b[0])*0.05];
      v.voids[0].pts=[[10.75,20.75],[21.5,20.75],[21.5,26.75],[10.75,26.75]];__t.OVC.clear();const s3=__t.voidStats(v);out.main=[s3.A,s3.V,s3.Vs,s3.eg.map(x=>x.r.name)];
      const h=v.rooms.find(r=>r.name.startsWith('Familienraum'));out.halle=[__t.area(h.pts),__t.netArea(v,h)];v.voids=[];return out}""")
    check('Galerie ganz in der Treppenöffnung: 0 m² zusätzlicher Bodenverlust, 0 m³',v['inside'][0]==0 and v['inside'][1]==0,str(v['inside']))
    check('Galerie fast ganz in der Treppenöffnung: nur der Rand 10.6 ft × 0.05 ft zählt',abs(v['almost'][0]-v['almost'][2])<1e-6,f"{v['almost'][0]*M2:.5f} m² (Soll {v['almost'][2]*M2:.5f})")
    print('   Hauptbeispiel Galerie OG-LR01:',f"Bodenverlust {v['main'][0]*M2:.3f} m², EG +{v['main'][1]*FT**3:.2f} m³ (Treppenöffnung bestehend {v['main'][2]*FT**3:.2f} m³, nicht zusätzlich)")
    await rp.close()
    print('== 2 Testprojekt mit Fragen in EG, OG-A (offen), OG-B (entschieden) ==')
    await pg.evaluate("""()=>{const S=__t.getState();const A=S.og[0],B=S.og[1];
      A.voids=[{id:'lrA',code:'OG-LR01',name:'Galerie A',pts:[[11,12],[20,12],[20,18],[11,18]],rt:'glasswood',rh:3.28,edges:[]}];
      B.voids=[{id:'lrB',code:'OG-LR01',name:'Galerie B',pts:[[24,14],[34,14],[34,20],[24,20]],rt:'glasswood',rh:3.28,edges:[]}];
      S.ogi=0;__t.renderAll()}""")
    async def qref(kind,oid,vi,marker,status):
        await pg.evaluate("([kind,oid,vi])=>{const S=__t.getState();S.ogi=vi;const o=kind==='void'?S.og[vi].voids.find(v=>v.id===oid):S.EG.items.find(i=>i.id===oid);__t.v51Question(kind,o)}",[kind,oid,vi])
        await pg.evaluate("([m,st])=>{const q=__t.getState().qs.at(-1);q.text=m+' '+q.text;q.status=st}",[marker,status])
    sid=await pg.evaluate("()=>__t.getState().EG.items.find(i=>i.type==='stair').id")
    await qref('stair',sid,0,'QEGSTAIR','open');await qref('void','lrA',0,'QAOFFEN','open');await qref('void','lrB',1,'QBENTSCHIEDEN','done')
    await pg.evaluate("()=>{const S=__t.getState(),n=S.qs.reduce((m,q)=>Math.max(m,q.n),0)+1;S.qs.push({id:'qman',n,fl:'OG',vid:__t.vidOf(S.og[0]),x:5,y:5,text:'QAKLAERUNG Manuelle Frage: Fenster 1.20 × 1.50 m prüfen',status:'clar',answer:'Antwort bleibt 2.40 m',date:'2026-12-09'});S.ogi=0;__t.persist();__t.renderAll()}")
    nums=await pg.evaluate("()=>__t.getState().qs.map(q=>[q.n,q.text.split(' ')[0]])");print('   Fragen:',nums)
    num={m:n for n,m in nums}
    async def export(vi,qd,qa,paper='A4',snap=''):
        await pg.click('#filebtn');await pg.click('#f9');await pg.wait_for_timeout(300)
        if snap: await pg.select_option('#pkS',snap);await pg.wait_for_timeout(200)
        await pg.select_option('#pkV',str(vi));await pg.wait_for_timeout(100)
        for cb in await pg.query_selector_all('[data-sh]'):
            k=await cb.get_attribute('data-sh');(await cb.check()) if k=='qs' else (await cb.uncheck())
        for sel_,val in (('#pkQd',qd),('#pkQa',qa)):(await pg.check(sel_)) if val else (await pg.uncheck(sel_))
        hint=await pg.inner_text('#pkQn');await pg.select_option('#pkP',paper);await pg.click('#pkL [data-l=de]');await pg.click('#pkGo');await pg.wait_for_timeout(900)
        f=OUT+f'v511_q_{vi}{int(qd)}{int(qa)}_{paper}{"_s" if snap else ""}.pdf';await pg.emulate_media(media='print');await pg.pdf(path=f,prefer_css_page_size=True,print_background=True);await pg.emulate_media(media='screen');await pg.keyboard.press('Escape');await pg.wait_for_timeout(150)
        n=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f],capture_output=True,text=True).stdout).group(1));L=set();D=set();pages=[]
        for i in range(1,n+1):
            t=subprocess.run(['pdftotext','-layout','-f',str(i),'-l',str(i),f,'-'],capture_output=True,text=True).stdout;pages.append(t);ms={m for m in num if m in t}
            (D if 'Werte aus der aktuellen Zeichnung' in t else L).update(ms)
        return f,n,L,D,hint,pages
    print('== 3 Filterkombinationen (Variante A bzw. B) gegen das PDF ==')
    E={'QEGSTAIR','QAOFFEN','QBENTSCHIEDEN','QAKLAERUNG'};ref={'QEGSTAIR','QAOFFEN','QBENTSCHIEDEN'}
    def expect(vi,qd,qa):
        vis={'QEGSTAIR'}|({'QAOFFEN','QAKLAERUNG'} if (vi==0 or qa) else set())|({'QBENTSCHIEDEN'} if (vi==1 or qa) and qd else set())
        return vis,vis&ref
    for vi,qd,qa in itertools.product([0,1],[False,True],[False,True]):
        f,n,L,D,hint,_=await export(vi,qd,qa);eL,eD=expect(vi,qd,qa)
        check(f"Variante {'AB'[vi]}, Entschiedene {'ja' if qd else 'nein'}, alle Varianten {'ja' if qa else 'nein'}: Liste und Detailblätter",L==eL and D==eD and f'Fragen im Paket: {len(eL)}' in hint,f"Liste {sorted(L)} Detail {sorted(D)} · {hint.split('·')[0].strip()}")
    _,_,_,_,_,pages=await export(0,True,True)
    lst='\n'.join(x for x in pages if 'Werte aus der aktuellen Zeichnung' not in x)
    check('Nummern stabil (gleich wie im Plan)',all(re.search(rf'(^|\s){num[m]}\s',lst,re.M) for m in E),str(num))
    print('== 4 Eingefrorener Planstand: Fragen und Geometrie aus dem Stand ==')
    snap=await pg.evaluate("()=>{const s=__t.snapCreate('Stand Test V5.1.1');return s.id}")
    await pg.evaluate("()=>{const S=__t.getState(),v=S.og[0].voids[0];v.pts=[[11,12],[22,12],[22,18],[11,18]];const q=S.qs.find(q=>q.text.startsWith('QAOFFEN'));q.text=q.text.replace('QAOFFEN','QAGEAENDERT');__t.persist()}")
    f,n,L,D,_,pages=await export(0,False,False,snap=snap)
    det=[x for x in pages if 'Galerie A' in x and 'Werte aus der aktuellen Zeichnung' in x]
    check('Planstand: alter Fragetext und alte Fläche (2.74 × 1.83 m = 5.02 m²)',det and 'QAOFFEN' in det[0] and '5.02 m²' in det[0] and 'QAGEAENDERT' not in ''.join(pages),det and re.search(r'Fläche\s+([\d.]+ m²)',det[0]).group(1))
    f,n,L,D,_,pages=await export(0,False,False)
    det=[x for x in pages if 'Galerie A' in x and 'Werte aus der aktuellen Zeichnung' in x]
    check('Arbeitsstand: neue Fläche (3.35 × 1.83 m = 6.13 m²), Text ohne Masse',det and '6.13 m²' in det[0] and '3.35 m' in det[0],det and re.search(r'Fläche\s+([\d.]+ m²)',det[0]).group(1))
    qt=await pg.evaluate("()=>__t.getState().qs.filter(q=>q.ref).map(q=>q.text)")
    check('automatische Fragetexte enthalten keine Masse',all(not re.search(r'\d+\.\d+ (×|m)',t) for t in qt),qt[1][:80])
    print('== 5 Detailblatt A4 und A3: Lesbarkeit ==')
    for paper in ('A4','A3'):
        f,n,L,D,_,pages=await export(0,False,False,paper)
        idx=[i+1 for i,x in enumerate(pages) if 'Galerie A' in x and 'Werte aus der aktuellen Zeichnung' in x][0]
        x=subprocess.run(['pdftotext','-bbox','-f',str(idx),'-l',str(idx),f,'-'],capture_output=True,text=True).stdout
        W=[(float(a),float(b_),float(c),float(d),t) for a,b_,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>',x)]
        bad=[]
        for (a,b1,c,d,t),(a2,b2,c2,d2,t2) in itertools.combinations(W,2):
            iw=min(c,c2)-max(a,a2);ih=min(d,d2)-max(b1,b2)
            if iw>0 and ih>0 and iw*ih>.25*min((c-a)*(d-b1),(c2-a2)*(d2-b2)):bad.append((t,t2))
        sz=subprocess.run(['pdfinfo','-f',str(idx),'-l',str(idx),f],capture_output=True,text=True).stdout
        check(f'{paper}: keine überlappenden Texte im Detailblatt',not bad,f'{len(W)} Wörter, Überlappungen {bad[:4]}')
        check(f'{paper}: Raumtexte entfallen, Massstab und Abstände vorhanden','Familienraum' not in pages[idx-1] and 'Gerichteter Abstand' in pages[idx-1] and 'Massstab 1:' in pages[idx-1],re.search(r'Massstab 1:\d+ \(\w+\)',pages[idx-1]).group(0))
        subprocess.run(['pdftoppm','-r','80','-png','-f',str(idx),'-l',str(idx),f,OUT+f'v511_detail_{paper}'])
    m=re.search(r'nach links bis zur ersten (\w+)\s+([\d.]+) m',pages[idx-1]);ex=await pg.evaluate("()=>{const v=__t.getState().og[0],D=__t.detailData(v.voids[0].pts,'OG',v);return D.dir.map(x=>[x.ar,x.t*0.3048,x.k])}")
    check('gerichtete Abstände im PDF = Zeichnung',m and any(abs(float(m.group(2))-t)<.006 for a,t,k in ex if a=='←'),f'{m and m.group(0)} · {ex}')
    sh=await pg.evaluate("""()=>{const v=__t.getState().og[0],P=v.voids[0].pts,D=__t.detailData(P,'OG',v);return D.near.map(n=>{const E=__t.detailElems('OG',v).filter(e=>e.k===n.k);const onP=__t.edgeDist(P,n.p[0],n.p[1])<1e-6,onE=E.some(e=>__t.edgeDist(e.P,n.q[0],n.q[1])<1e-6),brute=Math.min(...E.map(e=>{let d=1e9;for(const a of P)for(let i=0;i<e.P.length;i++)d=Math.min(d,__t.distSeg(a[0],a[1],e.P[i],e.P[(i+1)%e.P.length]));for(const a of e.P)for(let i=0;i<P.length;i++)d=Math.min(d,__t.distSeg(a[0],a[1],P[i],P[(i+1)%P.length]));return d}).filter(d=>d>.005));return[n.k,n.d,onP,onE,brute]})}""")
    check('kürzester Abstand reicht von der Öffnungskante bis zur Bauteilfläche',sh and all(x[2] and x[3] and abs(x[1]-x[4])<1e-6 for x in sh),str([[x[0],round(x[1]*FT,3)] for x in sh]))
    print('== 6 V5.1-Fragetext mit Massen: beim Laden bereinigt ==')
    J=json.loads(J0);vn=J['og'][0]['name'];J['og'][0]['voids']=[{'id':'lrA','code':'OG-LR01','name':'Galerie','pts':[[11,12],[20,12],[20,18],[11,18]],'edges':[]}]
    J['qs']=[{'id':'q1','n':1,'fl':'OG','vid':J['og'][0]['vid'],'x':15,'y':15,'status':'clar','answer':'Randträger 30/40 cm vorgesehen','ref':{'k':'void','id':'lrA'},'text':f'Deckenöffnung OG-LR01 «Galerie» im OG (Variante «{vn}»): 3.28 × 1.83 m, Fläche 5.99 m². Baustand offen. Bitte Randträger/Unterzüge, Bewehrung und Auflager prüfen und Geländerhöhe bestätigen. Vermasster Planausschnitt im Übergabepaket. Ergänzung: bitte bis Januar.'.replace('Baustand','Bauzustand')},
             {'id':'q2','n':2,'fl':'EG','vid':'','x':5,'y':5,'status':'open','answer':'','text':'Fenster 1.20 × 1.50 m: Sturz prüfen'}]
    open(OUT+'v511_altfragen.json','w').write(json.dumps(J))
    q2=await ctx.new_page();await q2.goto(DBG);await q2.evaluate("()=>localStorage.clear()");await q2.reload();await q2.wait_for_timeout(400);await q2.set_input_files('#fileIn',OUT+'v511_altfragen.json');await q2.wait_for_timeout(800)
    Q=await q2.evaluate("()=>__t.getState().qs.map(q=>[q.text,q.answer])")
    check('Masse aus V5.1-Automatiktext entfernt, Ergänzung und Antwort erhalten','3.28 ×' not in Q[0][0] and 'Ergänzung: bitte bis Januar.' in Q[0][0] and 'Detailblatt' in Q[0][0] and Q[0][1]=='Randträger 30/40 cm vorgesehen',Q[0][0][:120])
    check('manuelle Frage ohne Bezug unverändert',Q[1][0]=='Fenster 1.20 × 1.50 m: Sturz prüfen')
    await q2.close()
    print('== 7 Treppe: Quelle, Kopfhöhe vorbehaltlich, Komfort und Konflikte getrennt, Türschwenkbereich ==')
    await pg.evaluate("id=>{__t.setFloor('EG');__t.setTool('select');__t.S.sel={k:'item',id};__t.renderAll()}",sid);t=await pg.inner_text('#props');html=await pg.inner_html('#props')
    check('amtliche Quelle mit Link','Gazette Extraordinary 2235/54 vom 08.07.2021, Regulation 68, Schedule 8, Kategorie 1' in t and '2235-54_E.pdf#page=123' in html)
    check('Abschnitte Prüfprofil, Kopfhöhe-Grundlagen, Komfort, Geometrische Konflikte getrennt',all(h in t for h in ['Prüfprofil UDA','Kopfhöhe – Grundlagen','Komfort (keine Vorschrift)','Geometrische Konflikte']))
    check('Kopfhöhe: Bauteile und Dicken genannt, ohne Unterzug-Klärung nur vorbehaltlich','angenommener Dicke 15 cm' in t and 'Nicht berücksichtigt: Unterzüge' in t and 'vorbehaltlich Unterzüge' in t and '⚠' in t)
    await pg.check('[data-stf=beamChk]');await pg.wait_for_timeout(250);C=await pg.evaluate("id=>__t.stairCheck(__t.getState().EG.items.find(i=>i.id===id)).uda[0]",sid)
    check('nach Klärung der Unterzüge: Kopfhöhe bestätigt',C['st']=='ok' and 'vorbehaltlich' not in C['v'],C['v'])
    r=await pg.evaluate("""id=>{const S=__t.getState(),it=S.EG.items.find(i=>i.id===id),x0=it.x;it.x=x0+10.5;const a=__t.stairCheck(it).geo.filter(g=>g.includes('Tür'));const op=S.EG.openings.find(o=>o.label==='D1');op.side=-op.side;const b=__t.stairCheck(it).geo.filter(g=>g.includes('Tür'));op.side=-op.side;it.x=x0;return[a,b]}""",sid)
    check('Türschwenkbereich: Flügel zur Treppe → Konflikt, Flügel zur anderen Seite → kein Konflikt',r[0] and not r[1],f'{r[0]} / {r[1]}')
    check('keine Seitenfehler',not pg.errs,str(pg.errs[:3]))
    open(OUT+'v511_vorher_nachher.txt','w').write('\n'.join(rows))
    print(f'Ergebnis: {len(OK)} bestanden, {len(BAD)} nicht bestanden')
    await b.close();sys.exit(1 if BAD else 0)
asyncio.run(main())
