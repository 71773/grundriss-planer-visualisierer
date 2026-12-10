"""Abnahmetest V5.3: vermasster Gebäudeschnitt und Innenkamera mit gespeicherten Blickpunkten.
Zwei Varianten (geschlossen / mit Galerie) mit demselben Schnitt und derselben Kamera; Kamera sieht in der
Galerie-Variante durch die Öffnung und in der geschlossenen Variante die Decke; Schnitt gegen Referenzgeometrie
(Fixture-Koordinaten und unabhängige Abtastung); JSON-Rundlauf; Übergabepaket (Familie mit Innenansichten,
Architekt mit Schnitt, EN/TA); «Nur ansehen»; 390 px.  Aufruf: python3 tests/test_v53.py"""
import asyncio,json,sys,os,subprocess,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
FIX50=os.path.join(ROOT,'tests','fixtures','projekt_v50_kopie.json');J0=open(FIX50).read();FX=json.loads(J0)
OK=[];BAD=[]
def check(name,cond,detail=''):
    (OK if cond else BAD).append(name);print(('  OK   ' if cond else '  FEHLER ')+name+(f' – {detail}' if detail else ''))
async def newpage(ctx,W=1440,H=900,proj=J0):
    pg=await ctx.new_page();await pg.set_viewport_size({'width':W,'height':H});pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    await pg.goto(DBG);await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",proj);await pg.goto(DBG);await pg.wait_for_timeout(700);return pg
def pdftext(f):return subprocess.run(['pdftotext','-layout',f,'-'],capture_output=True,text=True).stdout
VOID="{id:'lrB',code:'OG-LR01',name:'Galerie',pts:[[10.75,20.75],[21.5,20.75],[21.5,26.75],[10.75,26.75]],rt:'glasswood',rh:3.28,edges:[]}"
SX=17.0;YA=-9.0;YB=40.0
async def main():
  async with async_playwright() as p:
    b=await browser(p);ctx=await b.new_context(accept_downloads=True);pg=await newpage(ctx);scr,click,fill,zoom=helpers(pg);H=FX['settings']['H']
    print('== 1 Zwei Varianten: geschlossen (A) und mit Galerie (B) ==')
    await pg.click('[data-floor=OG]');await pg.select_option('#ogsel','4');await pg.wait_for_timeout(200);await pg.click('#ogcopy');await pg.wait_for_timeout(300)
    A,B=4,await pg.evaluate("()=>__t.getState().ogi")
    await pg.evaluate(f"()=>{{const v=__t.curOG();__t.change(()=>{{v.voids=[{VOID}]}})}}")
    nm=await pg.evaluate("([a,b])=>[__t.getState().og[a].name,__t.getState().og[b].name,(__t.getState().og[a].voids||[]).length,__t.getState().og[b].voids.length]",[A,B])
    check('Variante kopiert, Galerie nur in B',nm[2]==0 and nm[3]==1,str(nm))
    print('== 2 Schnittwerkzeug: zwei Klicks, Name, Ansicht ==')
    await pg.click('#tools [data-tab=pr]')  # ab V5.5: Reiter statt Klappgruppen
    tb=await pg.evaluate("()=>['sect','cam'].map(k=>{const b=document.querySelector(`#tools [data-tool=${k}]`);return b&&[document.querySelector('#tools [data-tab].on').textContent,b.textContent.trim(),!!b.querySelector('svg path,svg rect')]})")
    check('Knöpfe «Schnitt» und «Kamera» in der Gruppe «Prüfen», mit Symbol',tb[0] and tb[1] and all('Prüfen' in str(x[0]) or 'pr'==x[0] for x in tb) and tb[0][2] and tb[1][2],str(tb))
    await pg.click('#tools [data-tool=cam]');t0=await pg.evaluate("()=>__t.S.tool");await pg.click('#tools [data-tool=select]')
    check('Kamera-Werkzeug per Knopf wählbar',t0=='cam',t0)
    await pg.click('[data-floor=EG]');await zoom(17,15,60,56);await pg.keyboard.press('b');t=await pg.evaluate("()=>__t.S.tool")
    await click(SX,YA);await pg.keyboard.press('Escape');s0=await pg.evaluate("()=>__t.S.sc0");check('Taste B wählt «Schnitt»; Escape bricht den ersten Punkt ab',t=='sect' and s0 is None,f'{t} {s0}')
    await pg.keyboard.press('b');await click(SX,YA);await click(SX,YB);await pg.wait_for_timeout(300)
    sc=await pg.evaluate("()=>__t.getState().sects");vis=await pg.is_visible('#sectv')
    check('Schnitt A–A gespeichert und Ansicht geöffnet',len(sc)==1 and sc[0]['name']=='A–A' and abs(sc[0]['a'][0]-SX)<.01 and abs(sc[0]['a'][1]-YA)<.01 and abs(sc[0]['b'][1]-YB)<.01 and vis,str(sc))
    sid=sc[0]['id'];await pg.screenshot(path=OUT+'v53_schnitt_ansicht.png')
    print('== 3 Schnitt gegen Referenzgeometrie (Variante B) ==')
    D=await pg.evaluate("([id,vi])=>{const s=__t.getState().sects.find(x=>x.id===id),D=__t.sectData(s,vi);return{L:D.L,dir:D.F.dir,cut:D.cut,slab:D.slab,opn:D.opn,steps:D.steps,lands:D.lands,rails:D.rails,cl:D.cl,stair:D.stair}}",[sid,B])
    u=lambda y:y-YA
    ref=[]
    for w in FX['EG']['walls']:
        if abs(w['y1']-w['y2'])<1e-6 and min(w['x1'],w['x2'])+1<SX<max(w['x1'],w['x2'])-1:ref.append((round(u(w['y1'])-w['t']/2,3),round(u(w['y1'])+w['t']/2,3)))
    got={(round(c['u0'],3),round(c['u1'],3)) for c in D['cut'] if c['lv']=='EG' and c['kind']!='col'}
    miss=[r for r in ref if not any(abs(r[0]-g[0])<.002 and abs(r[1]-g[1])<.002 for g in got)]
    check(f'EG-Wände im Schnitt an der Lage aus der Fixture ({len(ref)} Wände, ±2 mm)',ref and not miss,f'fehlend {miss}')
    vo=[o for o in D['opn'] if o['kind']=='void']
    check('Luftraum B: Öffnung exakt y 20,75–26,75 ft (u 29,75–35,75)',len(vo)==1 and abs(vo[0]['u0']-29.75)<1e-6 and abs(vo[0]['u1']-35.75)<1e-6,str(vo))
    check('keine Decke über dem Luftraum',not any(s['u0']<35.7 and s['u1']>29.8 for s in D['slab']),str([(round(s['u0'],2),round(s['u1'],2)) for s in D['slab']]))
    sm=await pg.evaluate("([id,vi])=>{const s=__t.getState().sects.find(x=>x.id===id),F=__t.secFrame(s),E=__t.getState().EG,it=E.items.find(__t.isStair),g=__t.stairGeo(it),P=__t.stairOpenW(it);let ins=[],steps=new Map();for(let k=0;k<=F.L*200;k++){const uu=k/200,p=F.P(uu);if(__t.pip(P,p[0],p[1]))ins.push(uu);for(const [i,st] of g.steps.entries()){const W=st.p.map(q=>__t.stW(it,q));if(__t.pip(W,p[0],p[1]))steps.set(i,st.z)}}return{op:[Math.min(...ins),Math.max(...ins)],steps:[...steps.values()].sort((a,b)=>a-b)}}",[sid,B])
    so=[o for o in D['opn'] if o['kind']=='stair']
    check('Treppenöffnung: analytisch = Abtastung (5 mm)',len(so)==1 and abs(so[0]['u0']-sm['op'][0])<.006 and abs(so[0]['u1']-sm['op'][1])<.006,f"{[round(so[0]['u0'],3),round(so[0]['u1'],3)] if so else None} / {[round(x,3) for x in sm['op']]}")
    cs=sorted(s['z'] for s in D['steps'] if s['cut'])
    check(f'geschnittene Stufen: Anzahl und Höhen = Abtastung ({len(sm["steps"])} Stufen)',len(cs)==len(sm['steps']) and all(abs(a-b)<1e-9 for a,b in zip(cs,sm['steps'])) and len(cs)>0,f'{[round(z,3) for z in cs]}')
    rl=[r for r in D['rails'] if abs(r['u']-29.75)<.01]
    check('Galeriegeländer an der Luftraumkante, Höhe 1,00 m',len(rl)==1 and abs(rl[0]['h']-3.28)<1e-9 and abs(rl[0]['z0']-H)<1e-9,str(rl))
    eg=[c for c in D['cl'] if c['k']=='eg'];sl=[s for s in D['slab']]
    check('lichte Höhe EG = Geschosshöhe − Decke = 2,90 m; Decke 15 cm angenommen',eg and abs(eg[0]['z1']-(H-0.5))<1e-9 and all(abs(s['z1']-s['z0']-.5)<1e-9 and abs(s['z1']-H)<1e-9 for s in sl),f"{eg[0]['z1']*0.3048:.3f} m" if eg else '')
    txt=await pg.evaluate("()=>[...document.querySelectorAll('#secS text')].map(t=>t.textContent).join('|')")
    check('Zeichnung: Koten, lichte Höhe, Geländer, Treppe, Podest/Antritt beschriftet',all(k in txt for k in['±0.00 FFB EG','+3.05 FFB OG','+2.90 UK Decke','lichte Höhe','(2.90 m)','Geländer','Treppe:']),txt[:200])
    rf=await pg.evaluate("()=>{let n=0,dev=0,segs=0,svg=true;for(const [a,b] of [[[24.4,24],[24.4,42]],[[18,34.2],[34,34.2]]]){const s={id:'tmp',name:'R–R',a,b,dir:1},D=__t.sectData(s,4),F=__t.secFrame(s),E=__t.getState().EG;segs=Math.max(segs,D.roofC.length);svg=svg&&__t.sectSVG(D,{}).svg.includes('Dach (');for(let k=0;k<=F.L*100;k++){const u=k/100,p=F.P(u),ru=__t.roofUnder(E,p[0],p[1]);if(ru==null)continue;const c=D.roofC.find(c=>!c.vert&&u>=c.a[0]-1e-9&&u<=c.b[0]+1e-9);if(!c){dev=99;continue}const z=c.a[1]+(c.b[1]-c.a[1])*(u-c.a[0])/(c.b[0]-c.a[0]);dev=Math.max(dev,Math.abs(z-ru));n++}}return{n,dev,segs,svg}}")
    check('Dach im Schnitt: geschnittene Dachflächen = Dach-Unterkante aus dem Modell (Abtastung)',rf['n']>100 and rf['dev']<1e-3 and rf['segs']>=2 and rf['svg'],f"{rf['n']} Punkte, max. Abweichung {rf['dev']:.2e} ft, {rf['segs']} Flächen")
    print('== 4 Gleicher Schnitt in beiden Varianten ==')
    DA=await pg.evaluate("([id,vi])=>{const s=__t.getState().sects.find(x=>x.id===id),D=__t.sectData(s,vi);return{opn:D.opn,rails:D.rails,slab:D.slab}}",[sid,A])
    check('A ohne Luftraum: Decke durchgehend bis zur Treppenöffnung, kein Galeriegeländer',not any(o['kind']=='void' for o in DA['opn']) and any(s['u0']<29.8 and s['u1']>34.6 for s in DA['slab']) and not any(abs(r['u']-29.75)<.01 for r in DA['rails']))
    await pg.select_option('#secVar',str(A));await pg.wait_for_timeout(150);ta=await pg.evaluate("()=>document.getElementById('secS').innerHTML.includes('Luftraum')")
    await pg.select_option('#secVar',str(B));await pg.wait_for_timeout(150);tb=await pg.evaluate("()=>document.getElementById('secS').innerHTML.includes('Luftraum')")
    check('Ansicht: Variantenwahl wechselt die Zeichnung, Schnittlinie bleibt',not ta and tb and await pg.evaluate("id=>JSON.stringify(__t.getState().sects)",sid)==json.dumps(sc,separators=(',',':'),ensure_ascii=False))
    await pg.click('#secFlip');d2=await pg.evaluate("()=>__t.getState().sects[0].dir");await pg.click('#secFlip');check('Blickrichtung umkehrbar',d2==-1)
    await pg.screenshot(path=OUT+'v53_schnitt_B.png');await pg.click('#secX')
    print('== 5 Kamera: zwei Klicks, unter dem Luftraum nach oben ==')
    await pg.keyboard.press('c');await click(16,23.75);await click(16,21.5);await pg.wait_for_timeout(300)
    cam=await pg.evaluate("()=>__t.getState().cams.at(-1)");vis=await pg.is_visible('#camv')
    check('Taste C, Standpunkt und Blickziel → Kamera gespeichert, Ansicht offen',cam and cam['fl']=='EG' and abs(cam['x']-16)<.01 and abs(cam['yaw']-(-90))<1 and vis,str(cam))
    await pg.click('#camX');await pg.evaluate("id=>{__t.S.sel={k:'cam',id};__t.renderAll()}",cam['id']);await fill('[data-cm=tilt]','75');tilt=await pg.evaluate("()=>__t.getState().cams.at(-1).tilt");check('Neigung in den Eigenschaften gesetzt',tilt==75)
    hits=await pg.evaluate("([id,a,b])=>{const c=__t.getState().cams.find(x=>x.id===id),r=vi=>{const h=__t.camHit(c,vi,400,250,800,500);return h&&{z:h.z,ceil:h.ceil,floor:h.floor,lvl:h.lvl}};return[r(a),r(b)]}",[cam['id'],A,B])
    check('geschlossene Variante: Blick trifft die Decke über dem EG (seit V5.4: FFB OG − 15 cm)',hits[0] and hits[0]['ceil'] and abs(hits[0]['z']-(H-.5))<1e-6,str(hits[0]))
    check('Galerie-Variante: Blick geht durch die Öffnung bis ins OG (Treffer über dem OG-Boden)',hits[1] is None or hits[1]['z']>H+.5,str(hits[1]))
    px=await pg.evaluate("([id,a,b])=>{const c=__t.getState().cams.find(x=>x.id===id),pix=vi=>{const cv=document.createElement('canvas');cv.width=400;cv.height=250;const g=cv.getContext('2d');__t.camDraw(g,400,250,c,vi);return g.getImageData(0,0,400,250).data};const x=pix(a),y=pix(b);let n=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>30)n++;return n/(x.length/4)}",[cam['id'],A,B])
    check('Bild: in B ist durch die Öffnung das OG zu sehen (Bildanteil mit anderem Inhalt)',px>.15,f'{px*100:.0f} % der Bildpunkte verschieden')
    print('== 6 Typische Blickpunkte ==')
    await pg.select_option('#ogsel',str(B)) if await pg.is_visible('#ogsel') else None
    await pg.evaluate("vi=>{__t.getState().ogi=vi}",B)
    for k in['wk','gs','po']:
        await pg.evaluate(f"()=>__t.camPreset('{k}')");await pg.wait_for_timeout(250);await pg.screenshot(path=OUT+f'v53_kamera_{k}.png');await pg.click('#camX')
    pr=await pg.evaluate("()=>{const C=__t.getState().cams,E=__t.getState().EG,it=E.items.find(__t.isStair),g=__t.stairGeo(it);return{C:C.slice(-3).map(c=>[c.name,c.fl,c.base,c.tilt]),ld:g.lands[0].z}}")
    names=[c[0] for c in pr['C']]
    check('drei Blickpunkte angelegt',names==['Wohnzimmer → offene Küche','Galerie → Luftraum','Podest → OG-Austritt'],str(names))
    check('Podest: Standhöhe = Podesthöhe, Blick nach oben zum OG-Austritt',abs(pr['C'][2][2]-pr['ld'])<1e-3 and pr['C'][2][3]>0 and pr['C'][2][1]=='EG',str(pr['C'][2]))
    gh=await pg.evaluate("([a,b])=>{const c=__t.getState().cams.find(x=>x.name==='Galerie → Luftraum'),r=vi=>{const h=__t.camHit(c,vi,400,250,800,500);return h&&{z:h.z,floor:h.floor}};return[c.fl,r(a),r(b)]}",[A,B])
    check('Galerie-Blick: in B durch den Luftraum ins EG, in A auf den OG-Boden',gh[0]=='OG' and gh[2] and gh[2]['z']<H-.5 and gh[1] and gh[1]['floor'] and abs(gh[1]['z']-H)<.1,str(gh))
    print('== 7 Kameras bleiben beim Variantenwechsel gleich ==')
    c0=await pg.evaluate("()=>JSON.stringify(__t.getState().cams)");await pg.click('[data-floor=OG]')
    for vi in(A,B,0):
        await pg.select_option('#ogsel',str(vi));await pg.wait_for_timeout(120)
    await pg.evaluate("id=>__t.camShow(id)",cam['id']);await pg.select_option('#camVar',str(A));await pg.select_option('#camVar',str(B));await pg.click('#camX')
    c1=await pg.evaluate("()=>JSON.stringify(__t.getState().cams)");check('alle Kamera-Parameter nach Varianten- und Ansichtswechsel unverändert',c0==c1)
    print('== 8 JSON-Rundlauf ==')
    async with pg.expect_download() as dd_:
        await pg.click('#filebtn');await pg.click('#f1')
    await (await dd_.value).save_as(OUT+'v53_projekt.json')
    q=await newpage(ctx);await q.set_input_files('#fileIn',OUT+'v53_projekt.json');await q.wait_for_timeout(900)
    rt=await q.evaluate("([id,cid,b])=>{const S=__t.getState(),s=S.sects.find(x=>x.id===id),c=S.cams.find(x=>x.id===cid),D=__t.sectData(s,b),h=__t.camHit(c,b,400,250,800,500);return{sects:JSON.stringify(S.sects),cams:JSON.stringify(S.cams),D:JSON.stringify([D.cut,D.slab,D.opn,D.steps,D.rails]),h:h&&h.z}}",[sid,cam['id'],B])
    rp=await pg.evaluate("([id,cid,b])=>{const S=__t.getState(),s=S.sects.find(x=>x.id===id),c=S.cams.find(x=>x.id===cid),D=__t.sectData(s,b),h=__t.camHit(c,b,400,250,800,500);return{sects:JSON.stringify(S.sects),cams:JSON.stringify(S.cams),D:JSON.stringify([D.cut,D.slab,D.opn,D.steps,D.rails]),h:h&&h.z}}",[sid,cam['id'],B])
    check('Schnitte und Kameras nach Speichern und Laden identisch',rt['sects']==rp['sects'] and rt['cams']==rp['cams'])
    check('Schnittdaten und Kamera-Treffer nach Laden identisch',rt['D']==rp['D'] and rt['h']==rp['h'])
    pg.errs+=q.errs;await q.close()
    print('== 9 Übergabepaket ==')
    sn=await pg.evaluate("()=>{const s=__t.snapCreate('Stand Schnitt/Kamera');__t.renderAll();return s.id}")
    async def pk(tpl,lang,name,only=None):
        await pg.click('#filebtn');await pg.click('#f9');await pg.wait_for_timeout(300);await pg.select_option('#pkS',sn);await pg.wait_for_timeout(150)
        await pg.select_option('#pkV',str(B));await pg.select_option('#pkV2',str(A));await pg.click(f'#pkT [data-tpl={tpl}]');await pg.click(f'#pkL [data-l={lang}]');await pg.wait_for_timeout(150)
        if only:
            for c in await pg.query_selector_all('[data-sh]'):
                k=await c.get_attribute('data-sh');(await c.check()) if k in only else (await c.uncheck())
        prev=await pg.inner_text('#pkPrev');await pg.click('#pkGo');await pg.wait_for_timeout(2200);f=OUT+name;await pg.emulate_media(media='print');await pg.pdf(path=f,prefer_css_page_size=True,print_background=True);await pg.emulate_media(media='screen');await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);return f,prev
    f1,pv1=await pk('fam','de','V5.3_Familie.pdf');t1=pdftext(f1);ncam=await pg.evaluate("()=>__t.getState().cams.filter(c=>c.pdf!==false).length")
    imgs=subprocess.run(['pdfimages','-list',f1],capture_output=True,text=True).stdout.strip().splitlines()[2:]
    check('Familien-PDF: Blatt Innenansichten mit allen Kamerabildern',('Innenansichten' in t1) and len(imgs)>=ncam and 'Innenansichten' in pv1,f'{len(imgs)} Bilder für {ncam} Kameras')
    check('Familien-PDF ohne Gebäudeschnitt (nicht in der Vorlage)','Gebäudeschnitt' not in t1)
    f2,pv2=await pk('arch','de','V5.3_Architekt.pdf');t2=pdftext(f2)
    check('Architekten-PDF: Gebäudeschnitt A–A mit Massstab, Koten und Hinweis',re.search(r'Gebäudeschnitt A–A',t2) and re.search(r'Massstab 1:\d+',t2) and '+3.05 FFB OG' in t2 and 'angenommen' in t2,'')
    sp=await pg.evaluate("()=>{const o={lang:'de',paper:'A4',vi:%d,furn:false,sh:{sect:true}};const h=__t.sectPages(o,__t.L10.de)[0];const d=document.createElement('div');d.innerHTML=h;document.body.appendChild(d);const s=d.querySelector('section.page svg'),r=[s.getBoundingClientRect().width/3.7795,parseFloat(s.getAttribute('width')),d.querySelector('.pr').textContent];d.remove();return r}"%B)
    check('Schnittblatt im angegebenen Massstab gedruckt',abs(sp[0]-sp[1])<.5,f'{sp[0]:.1f} mm / {sp[1]} mm · {sp[2][-20:]}')
    f3,_=await pk('arch','en','V5.3_Section_en.pdf',('sect','cams'));t3=pdftext(f3);f4,_=await pk('arch','ta','V5.3_Section_ta.pdf',('sect','cams'));t4=pdftext(f4)
    check('Schnitt und Innenansichten auf Englisch und Tamil','Building section A–A' in t3 and 'Interior views' in t3 and 'குறுக்குவெட்டு' in t4 and 'உள் காட்சிகள்' in t4)
    for f in(f1,f2):subprocess.run(['pdftoppm','-r','60','-png',f,f[:-4]])
    print('== 10 «Nur ansehen» mit Kameras ==')
    await pg.click('#vobtn');await pg.wait_for_timeout(250);nb=await pg.evaluate("()=>document.querySelectorAll('#vocam [data-vocam]').length")
    before=await pg.evaluate("()=>JSON.stringify(__t.getState())");await pg.click('#vocam [data-vocam]');await pg.wait_for_timeout(250);ttl=await pg.inner_text('#camT')
    bx=await pg.eval_on_selector('#camC','e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}');await pg.mouse.move(*bx);await pg.mouse.down();await pg.mouse.move(bx[0]+120,bx[1]+30,steps=6);await pg.mouse.up()
    tmp=await pg.evaluate("()=>__t.CV.tmp&&__t.CV.tmp.yaw");after=await pg.evaluate("()=>JSON.stringify(__t.getState())")
    check('Kameraliste in «Nur ansehen»; Umsehen ändert nichts am Projekt',nb==ncam+0 and 'nur ansehen' in ttl and tmp is not None and before==after,f'{nb} Knöpfe · {ttl[-40:]}')
    await pg.screenshot(path=OUT+'v53_ansehen_kamera.png');await pg.click('#camX');await pg.click('#voexit')
    print('== 11 Smartphone 390 px ==')
    m=await newpage(ctx,390,844,proj=open(OUT+'v53_projekt.json').read());await m.evaluate("()=>__t.camShow(__t.getState().cams[1].id)");await m.wait_for_timeout(300)
    hh=await m.eval_on_selector('#camC','e=>e.getBoundingClientRect().height');check('390px: Innenansicht im Vollbild nutzbar',hh>300,f'{hh:.0f}px')
    await m.screenshot(path=OUT+'v53_390_kamera.png');await m.click('#camX');await m.evaluate("()=>__t.sectShow(__t.getState().sects[0].id)");await m.wait_for_timeout(200)
    vb=lambda:m.evaluate("()=>document.getElementById('secS').getAttribute('viewBox').split(' ').map(Number)")
    v0=await vb();bx=await m.eval_on_selector('#secS','e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}')
    await m.mouse.move(*bx);await m.mouse.wheel(0,-400);await m.wait_for_timeout(100);v1=await vb()
    await m.evaluate("([x,y])=>{const el=document.getElementById('secS'),f=(t,id,cx,cy)=>el.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:cx,clientY:cy,pointerType:'touch',bubbles:true}));f('pointerdown',11,x-40,y);f('pointerdown',12,x+40,y);for(let i=1;i<=5;i++){f('pointermove',11,x-40-i*16,y);f('pointermove',12,x+40+i*16,y)}f('pointerup',11,x-120,y);f('pointerup',12,x+120,y)}",bx);v2=await vb()
    await m.mouse.move(*bx);await m.mouse.down();await m.mouse.move(bx[0]+60,bx[1]+20,steps=5);await m.mouse.up();v3=await vb()
    await m.screenshot(path=OUT+'v53_390_schnitt.png');await m.click('#secZ');v4=await vb()
    check('390px Schnitt: Mausrad und zwei Finger zoomen, Ziehen verschiebt, «Einpassen» setzt zurück',v1[2]<v0[2]*.8 and v2[2]<v1[2]*.8 and (v3[0]!=v2[0] or v3[1]!=v2[1]) and abs(v4[2]-v0[2])<1e-6,f'Breite {v0[2]:.1f} → {v1[2]:.1f} → {v2[2]:.1f} ft')
    pg.errs+=m.errs;await m.close()
    print('== 12 Löschen und Rückgängig ==')
    n0=await pg.evaluate("()=>__t.getState().cams.length");await pg.evaluate("id=>{__t.setTool('select');__t.S.sel={k:'cam',id};__t.renderAll()}",cam['id']);await pg.keyboard.press('Delete');n1=await pg.evaluate("()=>__t.getState().cams.length");await pg.keyboard.press('Control+z');n2=await pg.evaluate("()=>__t.getState().cams.length")
    check('Kamera löschen und mit Ctrl Z zurückholen',n1==n0-1 and n2==n0,f'{n0}→{n1}→{n2}')
    check('keine Seitenfehler',not pg.errs,str(pg.errs[:3]))
    print(f'Ergebnis: {len(OK)} bestanden, {len(BAD)} nicht bestanden')
    await b.close();sys.exit(1 if BAD else 0)
asyncio.run(main())
