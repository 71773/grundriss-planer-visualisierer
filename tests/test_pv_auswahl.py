"""Regressionstest V5.0.1: PV-Flächen dürfen Möbel nicht verdecken.
Klickfolge laut Abnahme: PV-Fläche über Sofa → Möbel: Stuhl setzen → Auswahl: Sofa verschieben (Fläche und Rand),
dasselbe mit PV-Ebene als Hintergrund (Maus und Touch) → PV-Werkzeug: Fläche wählen und verschieben →
V5.0-Projekt laden, speichern, PV-Export mit ausgeblendeter PV-Ebene.
Aufruf: python3 tests/test_pv_auswahl.py [--ref]   (--ref: dieselbe Klickfolge gegen V5.0, zeigt den alten Fehler)"""
import asyncio,json,sys,os,subprocess,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
REF='--ref' in sys.argv
URL='file://'+OUT+('dbg50ref.html' if REF else 'dbg.html')
FIX50=os.path.join(ROOT,'tests','fixtures','projekt_v50_kopie.json')
OK=[];BAD=[]
def check(name,cond,detail=''):
    (OK if cond else BAD).append(name);print(('  OK   ' if cond else '  FEHLER ')+name+(f' – {detail}' if detail else ''))
async def main():
  async with async_playwright() as p:
    b=await browser(p);ctx=await b.new_context(viewport={'width':1440,'height':900},accept_downloads=True,has_touch=True);pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    await pg.goto(URL);await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",open(FIX).read());await pg.goto(URL);await pg.wait_for_timeout(700)
    scr,click,fill,zoom=helpers(pg)
    async def drag(a,bq):
        A=await scr(*a);B=await scr(*bq);await pg.mouse.move(*A);await pg.mouse.down();await pg.mouse.move(*B,steps=8);await pg.mouse.up();await pg.wait_for_timeout(200)
    S=lambda:pg.evaluate("()=>{const s=__t.getState(),f=s.EG,so=f.items.find(i=>i.id==='iofzu25'),ch=f.items.filter(i=>i.type==='chair'),pv=(f.pv||[])[0];return{sofa:[so.x,so.y],chairs:ch.map(c=>[c.x,c.y]),pv:pv?pv.pts:null,sel:__t.S.sel?__t.S.sel.k:null,selid:__t.S.sel?__t.S.sel.id:null}}")
    hit=lambda x,y:pg.evaluate("([x,y])=>{const r=document.getElementById('plan').getBoundingClientRect(),v=__t.view,e=document.elementFromPoint(r.left+(x-v.x)*v.s,r.top+(y-v.y)*v.s),k=e&&e.closest('[data-k]');return k?k.dataset.k+':'+k.dataset.id:'–'}",[x,y])
    pvdom=lambda:pg.evaluate("()=>({klick:document.querySelectorAll('#plan [data-k=\"pv\"]').length,bg:document.querySelectorAll('#plan .pvbg').length,griffe:document.querySelectorAll('#plan [data-h]').length})")
    print(('REFERENZ V5.0' if REF else 'V5.0.1')+' – EG, Sofa iofzu25 (Mitte 39.9 / 19.5)')
    await pg.click('[data-floor=EG]');await zoom(38,20,22,16)
    print('== 1 PV-Fläche über das Sofa zeichnen (linker Rand verläuft über dem Sofa) ==')
    await pg.click('[data-tool=pv]')
    if not REF: await pg.click('[data-pvm=draw]')
    await pg.click('[data-pvt=area]')
    for q in [(40,14),(46,14),(46,25),(40,25),(40,14)]:await click(*q)
    s0=await S();pv0=s0['pv'];print('   PV-Fläche',pv0)
    check('PV-Fläche angelegt',pv0 is not None and len(pv0)==4)
    xe=pv0[0][0]  # x des linken Randes
    print('== 2 Möbel: Stuhl setzen ==')
    await pg.click('[data-tool=furn]');await pg.evaluate("()=>{__t.S.opt.furn='chair';__t.renderPanel()}");await click(35,24)
    s1=await S();check('Stuhl gesetzt',len(s1['chairs'])==1,str(s1['chairs']));check('PV-Auswahl beim Werkzeugwechsel aufgehoben',s1['sel']!='pv',f"Auswahl {s1['sel']}")
    print('== 3 Auswahl, PV-Ebene «Automatisch»: Sofa verschieben ==')
    await pg.click('[data-tool=select]');d=await pvdom();print('   PV-Elemente im Plan:',d)
    if not REF: check('PV-Ebene in «Auswahl» ausgeblendet (keine Klickflächen)',d['klick']==0 and d['bg']==0,str(d))
    for nm,pt,dy in [('Klick auf PV-Fläche über dem Sofa',(41,19.5),1),('Klick auf PV-Rand über dem Sofa',(xe,20.5),1)]:
        a=await S();h=await hit(*pt);await drag(pt,(pt[0],pt[1]+dy));z=await S()
        check(nm+': nur das Sofa bewegt',z['sofa']==[a['sofa'][0],a['sofa'][1]+dy] and z['pv']==a['pv'] and z['chairs']==a['chairs'] and z['sel']=='item',f"getroffen {h} · Sofa {a['sofa']}→{z['sofa']} · PV gleich {z['pv']==a['pv']} · Auswahl {z['sel']}")
    print('== 4 PV-Ebene «Als Hintergrund» ==')
    if not REF:
        await pg.click('[data-pvl=bg]');await pg.wait_for_timeout(200);d=await pvdom();check('PV-Ebene dezent sichtbar, ohne Klickflächen',d['bg']==1 and d['klick']==0,str(d))
        ev=await pg.evaluate("()=>{const g=document.querySelector('#plan .pvbg');return[getComputedStyle(g).pointerEvents,[...g.querySelectorAll('*')].filter(e=>getComputedStyle(e).pointerEvents!=='none').length,g.getAttribute('opacity')]}")
        check('Fläche, Rand, Text, Symbole lassen alle Eingaben durch',ev[0]=='none' and ev[1]==0,f'pointer-events {ev[0]}, Ausnahmen {ev[1]}, Deckkraft {ev[2]}')
    for nm,pt,dy in [('Hintergrund: Klick auf PV-Fläche über dem Sofa',(41,21.5),-1),('Hintergrund: Klick direkt auf den PV-Rand über dem Sofa',(xe,20.5),-1)]:
        a=await S();h=await hit(*pt);await drag(pt,(pt[0],pt[1]+dy));z=await S()
        check(nm+': nur das Sofa bewegt',z['sofa']==[a['sofa'][0],a['sofa'][1]+dy] and z['pv']==a['pv'] and z['chairs']==a['chairs'] and z['sel']=='item',f"getroffen {h} · Sofa {a['sofa']}→{z['sofa']} · Auswahl {z['sel']}")
    await pg.evaluate("()=>{__t.S.sel=null;__t.renderAll()}");a=await S();T=await scr(xe,19.5);await pg.touchscreen.tap(*T);await pg.wait_for_timeout(200);z=await S()
    check('Hintergrund: Touch-Tipp auf den PV-Rand wählt das Sofa',z['sel']=='item' and z['selid']=='iofzu25',f"Auswahl {z['sel']} {z['selid']}")
    print('== 5 PV-Werkzeug: Fläche wählen und verschieben ==')
    await pg.click('[data-tool=pv]')
    if not REF:
        hint=await pg.inner_text('#props');check('Bedienhilfe verweist nicht mehr auf die allgemeine «Auswahl»','Werkzeug «Auswahl»' not in hint and 'PV-Objekt auswählen / verschieben' in hint)
        await pg.click('[data-pvm=sel]')
    a=await S();await drag((44,17),(45,17));z=await S()
    check('PV-Fläche verschoben, Sofa bleibt',z['pv']==[[q[0]+1,q[1]] for q in a['pv']] and z['sofa']==a['sofa'] and z['sel']=='pv',f"PV {a['pv'][0]}→{z['pv'][0]} · Sofa {a['sofa']}→{z['sofa']}")
    n0=len((await S())['pv']);await click(43,22);z=await S();check('Klick im Modus «Auswählen» zeichnet nichts Neues',len(z['pv'])==n0 and (await pg.evaluate("()=>__t.getState().EG.pv.length"))==1)
    if not REF:
        await pg.evaluate("()=>{const f=__t.getState().EG;__t.S.sel={k:'pv',id:f.pv[0].id};__t.renderAll()}");d=await pvdom();a=await S()
        await drag((a['pv'][1][0],a['pv'][1][1]),(a['pv'][1][0]+1,a['pv'][1][1]));z=await S()
        check('Eckgriff verschiebt eine Ecke',d['griffe']>=8 and z['pv'][1]==[a['pv'][1][0]+1,a['pv'][1][1]] and z['pv'][0]==a['pv'][0] and z['sofa']==a['sofa'],f"Griffe {d['griffe']} · Ecke {a['pv'][1]}→{z['pv'][1]}")
        await pg.click('[data-tool=furn]');d=await pvdom();z=await S();check('Wechsel zu Möbel: PV-Auswahl und Griffe weg',z['sel']!='pv' and d['griffe']==0,str(d))
        await pg.keyboard.press('Control+z');await pg.keyboard.press('Control+z');z=await S();check('Rückgängig nimmt Eckgriff und Verschieben zurück',z['pv']==[[q[0],q[1]] for q in pv0],f"{z['pv'][0]}")
    st=json.loads(await pg.evaluate(K));print('   gespeicherte Einstellung PV-Ebene:',st['settings'].get('pvL'))
    if not REF:
        print('== 6 V5.0-Projekt laden, erneut speichern, PV-Export bei ausgeblendeter PV-Ebene ==')
        q=await ctx.new_page();q.errs=[];q.on('pageerror',lambda e:q.errs.append(str(e)));await q.goto(URL);await q.evaluate("()=>localStorage.clear()");await q.reload();await q.wait_for_timeout(500)
        await q.set_input_files('#fileIn',FIX50);await q.wait_for_timeout(900);J=json.load(open(FIX50))
        s=json.loads(await q.evaluate(K));v0=J['og'][J['ogi']];v1=s['og'][s['ogi']]
        def pip_(P,x,y):
            c=False
            for i in range(len(P)):
                a,b=P[i],P[i-1]
                if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
            return c
        def v54(J):
            # seit V5.4 einmalig: Deckenleuchten im EG unter OG-Boden, die in der angenommenen Decke (15 cm) lägen, 15 cm tiefer
            J=json.loads(json.dumps(J));uk=J['settings'].get('H',10)-.5;V=J['og'][J.get('ogi',0)]
            for k in('lights','apps'):
                for o in J['EG'].get(k,[]):
                    q=o['pts'][0] if o.get('pts') else [o.get('x'),o.get('y')]
                    if (o.get('mount')=='ceil' or (o.get('t')=='strip' and o.get('mount')!='wall')) and o.get('z') is not None and o['z']>uk+1e-9 and q[0] is not None and any(pip_(r['pts'],q[0],q[1]) for r in V['rooms']):o['z']=round(o['z']-.5,3)
            return J
        def v55(J):
            # seit V5.5 einmalig: Raumkennungen EG-Rnn / OG-Rnn (fehlende ergänzt, bestehende bleiben)
            J=json.loads(json.dumps(J))
            for f,pre in [(J['EG'],'EG')]+[(v,'OG') for v in J['og']]:
                used={r.get('code') for r in f['rooms'] if r.get('code')};n=1
                for r in f['rooms']:
                    if r.get('code'):continue
                    while f'{pre}-R{n:02d}' in used:n+=1
                    r['code']=f'{pre}-R{n:02d}';used.add(r['code'])
            return J
        J=v55(v54(J))
        keys=lambda st:json.dumps([st['EG'],[{k:x for k,x in v.items()} for v in st['og']],st['offers'],st.get('climate'),st['qs'],st['elevs'],st['lgroups']],sort_keys=True)
        check('V5.0-Projekt vollständig geöffnet (Geschosse, Varianten, Angebote, Klima, Fragen, Gruppen)',keys(s)==keys({k:x for k,x in J.items() if k!='_snaps'}))
        check('Planstände übernommen',await q.evaluate("()=>__t.snaps().length")==len(J['_snaps']))
        async with q.expect_download() as dd:
            await q.click('#filebtn');await q.click('#f1')
        dl=await dd.value;await dl.save_as(OUT+'projekt_v501.json');J2=json.load(open(OUT+'projekt_v501.json'))
        check('erneut gespeichert: Inhalt unverändert',keys({k:x for k,x in J2.items() if k!='_snaps'})==keys({k:x for k,x in J.items() if k!='_snaps'}) and len(J2['_snaps'])==len(J['_snaps']))
        await q.click('[data-floor=OG]');await q.click('[data-pvl=off]');await q.click('[data-tool=furn]');await q.wait_for_timeout(200)
        d=await q.evaluate("()=>document.querySelectorAll('#plan [data-k=\"pv\"], #plan .pvbg').length");check('Bildschirm: PV-Ebene beim Möblieren ausgeblendet',d==0)
        await q.click('#filebtn');await q.click('#f9');await q.wait_for_timeout(300)
        for c in await q.query_selector_all('[data-sh]'):
            k=await c.get_attribute('data-sh');(await c.check()) if k in('pv','plans') else (await c.uncheck())
        await q.click('#pkL [data-l=de]');await q.wait_for_timeout(100)
        await q.click('#pkGo');await q.wait_for_timeout(700);await q.emulate_media(media='print');await q.pdf(path=OUT+'pv_export.pdf',prefer_css_page_size=True,print_background=True);await q.emulate_media(media='screen')
        t=subprocess.run(['pdftotext','-layout',OUT+'pv_export.pdf','-'],capture_output=True,text=True).stdout;n=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',OUT+'pv_export.pdf'],capture_output=True,text=True).stdout).group(1))
        codes=['OG-PV01','OG-HI01','OG-WR01','OG-BA01','OG-PL01']
        check('PDF: PV-Plan vollständig trotz ausgeblendeter PV-Ebene',all(c in t for c in codes) and 'Photovoltaik-Vorbereitung' in t and 'Wassertank' in t,f"{n} Seiten, fehlend {[c for c in codes if c not in t]}")
        subprocess.run(['pdftoppm','-r','60','-png','-f',str(n),'-l',str(n),OUT+'pv_export.pdf',OUT+'pvexp'])
        await q.screenshot(path=OUT+'pv_moebel_ausgeblendet.png');pg.errs+=q.errs
    check('keine Seitenfehler',not pg.errs,str(pg.errs[:3]))
    print(f'Ergebnis: {len(OK)} bestanden, {len(BAD)} nicht bestanden')
    await b.close();sys.exit(1 if BAD and not REF else 0)
asyncio.run(main())
