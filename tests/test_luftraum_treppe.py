"""Regressionstest V5.1: Luftraum / Galerie im OG und Treppen-Werkzeug.
V5.0-Projekt (OG-Variante «OG – offene Terrasse», U-Treppe aus dem Yarl-Plan).
Prüft: Bestand unverändert, Luftraum per Klick, Geländer an freien Kanten (kein Geländer zur Treppenöffnung
und am Treppenaustritt), Netto-Flächen (Überschneidung nur einmal), EG-Zusatzvolumen und Kühllast-Volumen,
3D-Ausschnitt von oben und unten, Klicks im EG durch «Luftraum darüber», Treppe verschieben mit Konflikten
je Variante, Spindeltreppe mit Prüfprofil und Kopfhöhe, gerade Treppe mit verkürzter Öffnung,
Pendelleuchte/Ventilator unter Luftraum beim Variantenwechsel, Architektenfrage mit Planausschnitt im PDF,
Speichern/Laden.   Aufruf: python3 tests/test_luftraum_treppe.py"""
import asyncio,json,sys,os,subprocess,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
FIX50=os.path.join(ROOT,'tests','fixtures','projekt_v50_kopie.json')
OK=[];BAD=[]
def check(name,cond,detail=''):
    (OK if cond else BAD).append(name);print(('  OK   ' if cond else '  FEHLER ')+name+(f' – {detail}' if detail else ''))
# --- Referenzrechnung in Python (unabhängig vom Planer): Polygon ∩ konvexes Polygon ---
def clip(P,C):
    sg=1 if sum(C[i][0]*C[(i+1)%len(C)][1]-C[(i+1)%len(C)][0]*C[i][1] for i in range(len(C)))>0 else -1
    for i in range(len(C)):
        a,b=C[i],C[(i+1)%len(C)];Q=[]
        ins=lambda q:sg*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))>=-1e-9
        for j in range(len(P)):
            p,q=P[j],P[(j+1)%len(P)]
            if ins(p):Q.append(p)
            if ins(p)!=ins(q):
                d1=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);d2=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]);t=d1/(d1-d2);Q.append([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
        P=Q
        if len(P)<3:return []
    return P
def A(P):return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2 if len(P)>2 else 0
rect=lambda x0,y0,x1,y1:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
near=lambda a,b,tol=.01:abs(a-b)<=tol*max(1,abs(b))
M2=0.09290304;FT3=0.3048**3
async def main():
  async with async_playwright() as p:
    b=await browser(p);ctx=await b.new_context(viewport={'width':1440,'height':900},accept_downloads=True);pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    J=json.load(open(FIX50))
    await pg.goto(DBG);await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",open(FIX50).read());await pg.goto(DBG);await pg.wait_for_timeout(700)
    scr,click,fill,zoom=helpers(pg)
    async def drag(a,c):
        P=await scr(*a);Q=await scr(*c);await pg.mouse.move(*P);await pg.mouse.down();await pg.mouse.move(*Q,steps=10);await pg.mouse.up();await pg.wait_for_timeout(250)
    await pg.evaluate("()=>{const s=__t.st();s.lightL=false;s.appL=false;__t.renderAll()}")
    V=J['og'][J['ogi']];halle=[r for r in V['rooms'] if r['name'].startswith('Familienraum')][0];wohn=[r for r in J['EG']['rooms'] if r['name']=='Wohnbereich'][0]
    stair=[i for i in J['EG']['items'] if i['type']=='stair'][0]
    S=rect(stair['x']-stair['w']/2,stair['y']-stair['h']/2,stair['x']+stair['w']/2,stair['y']+stair['h']/2)
    print('V5.1 – Projekt V5.0, OG-Variante «%s», U-Treppe %s'%(V['name'],[stair['x'],stair['y'],stair['w'],stair['h']]))
    print('== 1 Bestand: U-Treppe und Flächen ==')
    it=await pg.evaluate("()=>__t.getState().EG.items.find(i=>i.type==='stair')");check('U-Treppe unverändert übernommen (Lage, Masse, Drehung)',all(it[k]==stair[k] for k in ['x','y','w','h','rot']))
    C=await pg.evaluate("()=>{const C=__t.stairCheck(__t.getState().EG.items.find(i=>i.type==='stair'));return{iss:C.iss,uda:C.uda.map(x=>x.ok),R:C.R,r:C.riseM,t:C.trM}}")
    check('U-Treppe: Prüfprofil ohne Verstoss (Kopfhöhe vorbehaltlich Unterzüge)',all(C['uda']),f"{C['R']} × {C['r']*100:.1f} cm / {C['t']*100:.1f} cm")
    check('U-Treppe: Teilüberschneidung mit Stützen (Mittelpunkt ausserhalb) wird gemeldet',len(C['iss'])==4 and all('Stütze' in x and 'Mittelpunkt ausserhalb' in x for x in C['iss']) and sum('alle 5 Varianten' in x for x in C['iss'])==2,'; '.join(C['iss']))
    hA=A(halle['pts']);exS=A(clip(halle['pts'],S))
    na=await pg.evaluate("()=>{const v=__t.curOG();return __t.netArea(v,v.rooms.find(r=>r.name.startsWith('Familienraum')))}")
    check('OG-Halle: Netto-Fläche ohne Treppenöffnung',near(na,hA-exS),f'{na:.2f} ft² (erwartet {hA-exS:.2f}, brutto {hA:.2f})')
    vol0=await pg.evaluate("()=>{const E=__t.getState().EG;return __t.roomLoad(E,'EG',E.rooms.find(r=>r.name==='Wohnbereich')).Vol}")
    print('== 2 Luftraum per Klick (Rechteck), berührt/überlappt die Treppenöffnung ==')
    await pg.click('[data-floor=OG]');await pg.click('[data-tool=void]');await pg.click('[data-vdm=rect]');await zoom(16,24,26,18)
    await click(10.75,20.75);await click(21.5,26.75)
    G=await pg.evaluate("()=>__t.cur().voids[0]");check('Luftraum angelegt (Variante OG – offene Terrasse)',G and G['pts']==[[10.75,20.75],[21.5,20.75],[21.5,26.75],[10.75,26.75]],str(G and G['pts']))
    Gp=G['pts']
    R=await pg.evaluate("()=>__t.openRails(__t.cur()).filter(r=>r.op==='void').map(r=>[r.edge,r.a,r.b,r.t,r.h])")
    by={i:sum(((r[2][0]-r[1][0])**2+(r[2][1]-r[1][1])**2)**.5 for r in R if r[0]==i) for i in range(4)}
    ex=await pg.evaluate("()=>{const it=__t.getState().EG.items.find(i=>i.type==='stair'),g=__t.stairGeo(it);return [__t.stW(it,g.E),g.lw/2+.3]}")
    check('Geländer an der freien Kante (oben, ganze Länge)',near(by[0],10.75),f'{by[0]:.2f} ft')
    check('kein Geländer an der gemeinsamen Kante zur Treppenöffnung',by[2]==0)
    e1=[r for r in R if r[0]==1];ymax=max(max(r[1][1],r[2][1]) for r in e1) if e1 else 0
    check('Treppenaustritt bleibt frei (Kante neben dem Austritt)',e1 and ymax<=ex[0][1]-ex[1]+.26,f'Geländer bis y={ymax:.2f}, Austritt y={ex[0][1]:.2f}')
    check('Standard-Geländer: Glas mit Holzhandlauf, 1.00 m',all(r[3]=='glasswood' and abs(r[4]*0.3048-1.0)<.01 for r in R))
    na2=await pg.evaluate("()=>{const v=__t.cur();return __t.netArea(v,v.rooms.find(r=>r.name.startsWith('Familienraum')))}")
    GS=clip(clip(halle['pts'],Gp),S);uni=A(clip(halle['pts'],Gp))+exS-A(GS)
    check('Netto-Fläche: Treppenöffnung und Luftraum zusammen nur einmal abgezogen',near(na2,hA-uni),f'{na2:.2f} ft² (erwartet {hA-uni:.2f})')
    st=await pg.evaluate("()=>{const s=__t.voidStats(__t.cur());return{A:s.A,V:s.V,og:s.og.map(x=>[x.r.name,x.a]),eg:s.eg.map(x=>[x.r.name,x.a,x.vol])}}")
    expA=A(clip(halle['pts'],Gp))-A(GS);expV=(A(clip(wohn['pts'],Gp))-A(clip(clip(wohn['pts'],Gp),S)))*10
    check('entfallende OG-Bodenfläche je Raum',len(st['og'])==1 and near(st['A'],expA),f"{st['og']} → {st['A']*M2:.2f} m² (erwartet {expA*M2:.2f})")
    check('zusätzliches EG-Luftvolumen nur unter dem Luftraum ausserhalb der Treppenöffnung',len(st['eg'])==1 and st['eg'][0][0]=='Wohnbereich' and near(st['V'],expV),f"{st['V']*FT3:.2f} m³ (erwartet {expV*FT3:.2f})")
    vol1=await pg.evaluate("()=>{const E=__t.getState().EG;return __t.roomLoad(E,'EG',E.rooms.find(r=>r.name==='Wohnbereich')).Vol}")
    check('Kühllast: Volumen des EG-Raums um das Luftraum-Volumen erhöht',near(vol1-vol0,expV*FT3),f'{vol0:.1f} → {vol1:.1f} m³')
    txt=await pg.inner_text('#props')
    check('Bedienfeld zeigt m² und m³ und den Hinweis auf das bisherige Geländer','Entfallende OG-Bodenfläche' in txt and 'm³' in txt and 'Gezeichnete Brüstung liegt im Luftraum' in txt and 'Verbunden mit Treppenöffnung' in txt)
    await pg.screenshot(path=OUT+'v51_luftraum_og.png')
    print('== 3 Kanten einzeln einstellen ==')
    await pg.select_option('[data-vde="0:m"]','off');await pg.wait_for_timeout(200)
    n0=await pg.evaluate("()=>__t.openRails(__t.cur()).filter(r=>r.op==='void'&&r.edge===0).length");check('Kante 1 auf «kein» → kein Geländer',n0==0)
    await pg.select_option('[data-vde="0:m"]','auto');await pg.select_option('[data-vde="2:m"]','on');await pg.wait_for_timeout(200)
    n2=await pg.evaluate("()=>__t.openRails(__t.cur()).filter(r=>r.op==='void'&&r.edge===2).length");check('auch «immer»: kein Geländer quer durch den Durchgang zur Treppe',n2==0)
    await pg.select_option('[data-vde="2:m"]','auto');await pg.select_option('[data-vde="1:t"]','bars');await fill('[data-vde="1:h"]',"3'-7\"")
    e=await pg.evaluate("()=>__t.openRails(__t.cur()).filter(r=>r.op==='void'&&r.edge===1).map(r=>[r.t,r.h])");check('Typ und Höhe je Kante',e and all(x[0]=='bars' and abs(x[1]-43/12)<.01 for x in e),str(e))
    print('== 4 3D: Durchblick von oben und unten ==')
    F=await pg.evaluate("""()=>{__t.S.w3='both';const F=__t.faces3D({w:'both'}),ar=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
      const v=__t.cur(),h=v.rooms.find(r=>r.name.startsWith('Familienraum')),same=f=>f.p.length===h.pts.length&&f.p.every(q=>h.pts.some(r=>Math.abs(r[0]-q[0])<1e-6&&Math.abs(r[1]-q[1])<1e-6));
      const fl=F.find(f=>f.floor&&f.lvl===1&&same(f)),ce=F.find(f=>f.ceil&&f.lvl===1&&Math.abs(f.p[0][2]-(__t.st().H-__t.SLABT))<1e-6&&same(f));/* seit V5.4: Decke über EG = FFB OG − angenommene Deckenstärke */
      return{fl:fl&&fl.holes?fl.holes.reduce((s,x)=>s+ar(x),0):0,ce:ce&&ce.holes?ce.holes.reduce((s,x)=>s+ar(x),0):0,fas:F.filter(f=>f.two&&f.col==='#dcd8cf').length,gl:F.filter(f=>f.pass===1&&f.a===.4&&f.p[0][2]>__t.st().H).length}}""")
    check('OG-Boden (oben) mit Öffnung = Treppenöffnung ∪ Luftraum',near(F['fl'],uni,.02),f"{F['fl']:.2f} ft² (erwartet {uni:.2f})")
    check('Decke von unten mit derselben Öffnung',near(F['ce'],uni,.02),f"{F['ce']:.2f} ft²")
    check('Deckenrand und Glasgeländer im 3D',F['fas']>=4 and F['gl']>=2,f"Deckenrand {F['fas']} Flächen, Glas {F['gl']}")
    FOCUS="""([x,y,z,yaw,pitch,zm])=>{const c=__t.cam;c.yaw=yaw;c.pitch=pitch;c.fit=false;const pv=__t.pivot3(),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const P=([x,y,z])=>{x-=pv[0];y-=pv[1];z-=pv[2];const x1=x*cy-y*sy,y1=x*sy+y*cy;return[x1,y1*sp-z*cp]};const q=P([x,y,z]);c.cx=q[0];c.cy=q[1];c.z=zm;__t.render3D();const r=document.getElementById('c3').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}"""
    PIX="([x,y])=>{const cv=document.getElementById('c3'),r=cv.getBoundingClientRect(),d=devicePixelRatio||1,q=cv.getContext('2d').getImageData(Math.round((x-r.left)*d)-5,Math.round((y-r.top)*d)-5,11,11).data;let R=0,G=0,B=0;for(let i=0;i<q.length;i+=4){R+=q[i];G+=q[i+1];B+=q[i+2]}const n=q.length/4;return[R/n,G/n,B/n]}"
    await pg.click('[data-view="3d"]');await pg.wait_for_timeout(300);await pg.click('text=EG + OG');await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{const r=__t.getState().EG.rooms.find(r=>r.name==='Wohnbereich');r._c=r.color;r.color='#d62828';__t.render3D()}");c=await pg.evaluate(FOCUS,[15,22.5,10.02,0.3,1.35,40]);await pg.wait_for_timeout(200);on=await pg.evaluate(PIX,c)
    await pg.evaluate("()=>{__t.S.sel=null}");await pg.evaluate("()=>{const v=__t.cur();v._tmp=v.voids;v.voids=[];__t.render3D()}");await pg.wait_for_timeout(200);off=await pg.evaluate(PIX,c)
    await pg.evaluate("()=>{const v=__t.cur();v.voids=v._tmp;delete v._tmp;const r=__t.getState().EG.rooms.find(r=>r.name==='Wohnbereich');r.color=r._c;delete r._c;__t.render3D()}")
    d=sum(abs(x-y) for x,y in zip(on,off))
    check('Bildschirm: Blick durch den Luftraum auf den EG-Boden (zum Test rot eingefärbt)',on[0]>on[1]+60 and d>60,f'Farbe {[round(v) for v in on]} statt {[round(v) for v in off]}, Differenz {d:.0f}')
    await pg.evaluate(FOCUS,[16,23,10,0.6,1.0,32]);await pg.wait_for_timeout(200);await pg.screenshot(path=OUT+'v51_3d_luftraum.png',clip={'x':74,'y':103,'width':1036,'height':797})
    await pg.click('[data-view="2d"]')
    print('== 5 EG: «Luftraum darüber» ist für Klicks durchlässig ==')
    await pg.click('[data-floor=EG]');await pg.click('[data-tool=select]');await zoom(16,24,26,18)
    cid=await pg.evaluate("()=>{let id;__t.change(()=>{const it={id:__t.uid('i'),type:'chair',x:13,y:22,w:1.6,h:1.6,rot:0,label:''};__t.getState().EG.items.push(it);id=it.id});return id}")
    hit=await pg.evaluate("([x,y])=>{const r=document.getElementById('plan').getBoundingClientRect(),v=__t.view;const e=document.elementFromPoint(r.left+(x-v.x)*v.s,r.top+(y-v.y)*v.s);return [!!e.closest('.lrbelow'),(e.closest('[data-k]')||{dataset:{}}).dataset.k]}",[10.75,22.0])
    check('Klick auf die gestrichelte Linie trifft nicht die Markierung',not hit[0],str(hit))
    await click(13,22);sel=await pg.evaluate("()=>__t.S.sel");check('Stuhl unter dem Luftraum direkt anwählbar',sel and sel.get('id')==cid,str(sel))
    await pg.keyboard.press('Delete')
    print('== 6 U-Treppe verschieben: Konflikte je OG-Variante ==')
    await pg.click('[data-tool=stairs]');await drag((13,30.5),(23.5,30.5))
    it=await pg.evaluate("()=>__t.getState().EG.items.find(i=>i.type==='stair')");iss=await pg.evaluate("()=>__t.stairCheck(__t.getState().EG.items.find(i=>i.type==='stair')).iss")
    names=[v['name'] for v in J['og'] if any(v['name'] in x for x in iss)]
    check('Treppe verschoben, Treppenöffnung wandert mit',abs(it['x']-(stair['x']+10.5))<.3,f"x {stair['x']} → {it['x']}")
    check('Konflikte mit Variantennamen angezeigt',len(names)>=2,'; '.join(iss[:4]))
    ow=await pg.evaluate("()=>{const o=__t.stairOpenings()[0];return __t.bbox(o.P)}");check('Treppenöffnung im OG folgt der Treppe',abs(ow[0]-(S[0][0]+10.5))<.3,str(ow))
    await pg.keyboard.press('Control+z');it=await pg.evaluate("()=>__t.getState().EG.items.find(i=>i.type==='stair')");check('Rückgängig stellt die Lage wieder her',it['x']==stair['x'] and it['y']==stair['y'])
    print('== 7 Spindeltreppe (Beton) ==')
    await zoom(30,22,26,18);await pg.click('[data-stt=stairS]');await click(35,23.5)
    Cs=await pg.evaluate("()=>{const it=__t.selObj(),C=__t.stairCheck(it);return{t:it.type,R:C.R,r:C.riseM,tr:C.trM,lw:C.lwM,hd:C.hd,k:C.head.k,uda:C.uda.map(x=>[x.n,x.v,x.ok]),iss:C.iss,open:__t.stairOpenings().find(o=>o.id===it.id).P.length}}")
    print('   ',Cs['uda'])
    check('Spindeltreppe gesetzt: Prüfprofil UDA erfüllt (Standard 2.40 m, 375°)',Cs['t']=='stairS' and all(x[2] for x in Cs['uda']),f"{Cs['R']} × {Cs['r']*100:.1f} / {Cs['tr']*100:.1f} cm, Kopfhöhe {Cs['hd']:.2f} m Stufe {Cs['k']}")
    check('Auftritt auf der Lauflinie gemessen',.25<=Cs['tr']<.27,f"{Cs['tr']*100:.1f} cm")
    check('runde Treppenöffnung mit Austrittspodest',Cs['open']>12)
    await pg.fill('[data-stf=ang]','360');await pg.dispatch_event('[data-stf=ang]','change');await pg.wait_for_timeout(150);await pg.fill('[data-stf=pa]','90');await pg.dispatch_event('[data-stf=pa]','change');await pg.wait_for_timeout(250)
    Cs2=await pg.evaluate("()=>{const C=__t.stairCheck(__t.selObj());return{tr:C.trM,hd:C.hd,k:C.head.k,ok:C.uda.map(x=>x.ok)}}");txt=await pg.inner_text('#props')
    check('360°/90°: Auftritt und Kopfhöhe nicht erfüllt, Stufe angezeigt',not Cs2['ok'][3] and not Cs2['ok'][0] and f"Stufe {Cs2['k']}" in txt,f"Auftritt {Cs2['tr']*100:.1f} cm, Kopfhöhe {Cs2['hd']:.2f} m bei Stufe {Cs2['k']}")
    n3d=await pg.evaluate("()=>{const id=__t.selObj().id,a=__t.faces3D({w:'EG'}).length;return a}")
    check('3D: Stufen, Mittelsäule und Geländer der Spindeltreppe',n3d>0)
    await pg.click('[data-view="3d"]');await pg.wait_for_timeout(300);await pg.click('text=EG + OG');await pg.evaluate(FOCUS,[35,23.5,6,0.7,0.7,40]);await pg.wait_for_timeout(300);await pg.screenshot(path=OUT+'v51_3d_spindel.png',clip={'x':74,'y':103,'width':1036,'height':797});await pg.click('[data-view="2d"]')
    await pg.screenshot(path=OUT+'v51_spindel_panel.png')
    await pg.keyboard.press('Delete')
    print('== 8 Gerade Treppe: verkürzte Öffnung, kleinste Kopfhöhe ==')
    await pg.click('[data-stt=stair1]');await click(33,24);await fill('[data-pf=rot]','90');await fill('[data-stf=opCut]',"7'")
    Cg=await pg.evaluate("()=>{const C=__t.stairCheck(__t.selObj());return{hd:C.hd,k:C.head.k,ok:C.uda[0].ok,tr:C.trM}}")
    check('Öffnung 7\' kürzer: Kopfhöhe zu knapp, betroffene Stufe genannt',Cg['hd'] is not None and Cg['hd']<2.10 and not Cg['ok'] and isinstance(Cg['k'],int),f"{Cg['hd']:.2f} m bei Stufe {Cg['k']}")
    await fill('[data-stf=opCut]',"2'");Cg2=await pg.evaluate("()=>{const C=__t.stairCheck(__t.selObj());return{hd:C.hd,ok:C.uda[0].ok}}")
    check('Öffnung 2\' kürzer: Kopfhöhe ≥ 2.10 m',Cg2['ok'],f"{Cg2['hd']:.2f} m")
    await pg.keyboard.press('Delete')
    print('== 9 Pendelleuchte und Ventilator unter dem Luftraum ==')
    ids=await pg.evaluate("""()=>{let a,b;__t.change(()=>{const E=__t.getState().EG;const l={id:__t.uid('l'),t:'pendant',code:'EG-LX1',x:16,y:23,z:7,mount:'pend',lm:700,k:2700};(E.lights||(E.lights=[])).push(l);a=l.id;const f={id:__t.uid('a'),t:'fan',code:'EG-VX1',x:18.5,y:22,z:9.1,dia:52};(E.apps||(E.apps=[])).push(f);b=f.id});return[a,b]}""")
    z=await pg.evaluate("ids=>{const E=__t.getState().EG;return[__t.lzOf(E.lights.find(l=>l.id===ids[0]),E),__t.lzOf(E.apps.find(l=>l.id===ids[1]),E)]}",ids)
    check('unter Luftraum: Decke = OG-Decke, Abhängung bleibt (Leuchte 3\', Ventilator 0.9\')',abs(z[0]-17)<.01 and abs(z[1]-19.1)<.01,str(z))
    await pg.evaluate("id=>{__t.S.sel={k:'light',id};__t.renderAll()}",ids[0]);await pg.wait_for_timeout(150)
    hv=await pg.query_selector('[data-hang]');check('Bedienfeld: Pendellänge einstellbar',hv is not None)
    if hv: await fill('[data-hang]',"6'")
    z2=await pg.evaluate("ids=>{const E=__t.getState().EG;return __t.lzOf(E.lights.find(l=>l.id===ids[0]),E)}",ids);check('Pendellänge 6\': Leuchte hängt auf 14\'',abs(z2-14)<.01,str(z2))
    vi=await pg.evaluate("()=>__t.getState().ogi");await pg.select_option('#ogsel','0');await pg.wait_for_timeout(250)
    z3=await pg.evaluate("ids=>{const E=__t.getState().EG;return[__t.getState().ogi,__t.lzOf(E.lights.find(l=>l.id===ids[0]),E),__t.lzOf(E.apps.find(l=>l.id===ids[1]),E)]}",ids)
    check('Variante ohne Luftraum: Höhe aus der normalen Decke (7\', 9.1\')',z3[0]==0 and abs(z3[1]-7)<.01 and abs(z3[2]-9.1)<.01,str(z3))
    nb=await pg.evaluate("()=>document.querySelectorAll('#plan .lrbelow').length");check('EG ohne «Luftraum darüber» in Variante ohne Luftraum',nb==0)
    await pg.evaluate("vi=>{__t.getState().ogi=vi;__t.renderAll()}",vi);await pg.wait_for_timeout(200)
    fz=await pg.evaluate("ids=>{const F=__t.faces3D({w:'both'});return Math.max(...F.filter(f=>f.emis===ids[0]).flatMap(f=>f.p.map(q=>q[2])))}",ids);check('3D: Pendelleuchte hängt im Luftraum',abs(fz-14.12)<.05,f'{fz:.2f} ft')
    print('== 10 Frage an Architekt mit vermasstem Planausschnitt, Variantenvergleich ==')
    await pg.click('[data-floor=OG]');await pg.click('[data-tool=void]');await pg.evaluate("()=>{const v=__t.cur();__t.S.sel={k:'void',id:v.voids[0].id};__t.renderAll()}");await pg.click('[data-act=vdq]');await pg.wait_for_timeout(200)
    q=await pg.evaluate("()=>__t.getState().qs.find(q=>q.ref&&q.ref.k==='void')");check('Frage mit Bezug zum Luftraum erstellt',q and 'Randträger' in q['text'],q and q['text'][:90])
    vt=await pg.evaluate("()=>{__t.S.sel=null;__t.setTool('select');__t.renderAll();return __t.roomList()}")
    check('Variantenvergleich zeigt Luftraum (m² und m³)','Luftraum' in vt and 'm³' in vt)
    await pg.click('#filebtn');await pg.click('#f9');await pg.wait_for_timeout(300)
    for cb in await pg.query_selector_all('[data-sh]'):
        k=await cb.get_attribute('data-sh');(await cb.check()) if k in('qs','plans') else (await cb.uncheck())
    await pg.click('#pkL [data-l=de]');await pg.click('#pkGo');await pg.wait_for_timeout(900);await pg.emulate_media(media='print');await pg.pdf(path=OUT+'v51_paket.pdf',prefer_css_page_size=True,print_background=True);await pg.emulate_media(media='screen')
    t=subprocess.run(['pdftotext','-layout',OUT+'v51_paket.pdf','-'],capture_output=True,text=True).stdout;npg=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',OUT+'v51_paket.pdf'],capture_output=True,text=True).stdout).group(1))
    check('PDF: Detailblatt mit Öffnungsmassen, gerichteten und kürzesten Abständen','OG-LR01' in t and '3.28 m' in t and '1.83 m' in t and 'Gerichteter Abstand' in t and 'Kürzester Abstand' in t,f"{npg} Seiten")
    check('PDF: OG-Plan mit Luftraum und Treppenöffnung','Luftraum' in t and 'Treppenöffnung' in t)
    subprocess.run(['pdftoppm','-r','70','-png','-f',str(npg),'-l',str(npg),OUT+'v51_paket.pdf',OUT+'v51_frage'])
    await pg.keyboard.press('Escape')
    print('== 11 Speichern und Laden ==')
    async with pg.expect_download() as dd:
        await pg.click('#filebtn');await pg.click('#f1')
    dl=await dd.value;await dl.save_as(OUT+'projekt_v51.json');J2=json.load(open(OUT+'projekt_v51.json'))
    q2=await ctx.new_page();q2.errs=[];q2.on('pageerror',lambda e:q2.errs.append(str(e)));await q2.goto(DBG);await q2.evaluate("()=>localStorage.clear()");await q2.reload();await q2.wait_for_timeout(500)
    await q2.set_input_files('#fileIn',OUT+'projekt_v51.json');await q2.wait_for_timeout(900)
    s2=await q2.evaluate("()=>{const s=__t.getState();return{v:s.og[s.ogi].voids,st:s.EG.items.find(i=>i.type==='stair'),n:s.qs.filter(q=>q.ref).length}}")
    check('Luftraum, Kanten-Einstellungen, Treppe und Frage nach dem Laden erhalten',s2['v'] and s2['v'][0]['pts']==Gp and s2['v'][0]['edges'][1].get('t')=='bars' and s2['st']['x']==stair['x'] and s2['n']==1)
    await q2.click('[data-floor=OG]');await q2.wait_for_timeout(200);await q2.click('[data-view="3d"]');await q2.wait_for_timeout(400)
    pg.errs+=q2.errs
    check('keine Seitenfehler',not pg.errs,str(pg.errs[:3]))
    print(f'Ergebnis: {len(OK)} bestanden, {len(BAD)} nicht bestanden')
    await b.close();sys.exit(1 if BAD else 0)
asyncio.run(main())
