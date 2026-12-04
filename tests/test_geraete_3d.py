"""Regressionstest V5.0.2: Steckdosen und übrige Geräte in der 3D-Ansicht.
V5.0-Projekt (OG – offene Terrasse: Steckdose OG-SD01, Klima innen/aussen, Ventilator, Schalter/Dimmer/Auslass).
Prüft: 3D-Körper je Gerät, Sichtbarkeit am Bildschirm (Pixelvergleich Geräte an/aus), Hervorhebung der Auswahl,
Schalter «Geräte» in der 3D-Leiste, Schnittansicht, Ebene «Geräte und Anschlüsse» im Plan ausgeschaltet,
Mindestgrösse des Steckdosensymbols im Plan.  Aufruf: python3 tests/test_geraete_3d.py [--ref]"""
import asyncio,json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from common import *
REF='--ref' in sys.argv
URL='file://'+OUT+('dbg501ref.html' if REF else 'dbg.html')
FIX50=os.path.join(ROOT,'tests','fixtures','projekt_v50_kopie.json')
OK=[];BAD=[]
def check(name,cond,detail=''):
    (OK if cond else BAD).append(name);print(('  OK   ' if cond else '  FEHLER ')+name+(f' – {detail}' if detail else ''))
FOCUS="""([x,y,z,yaw,pitch,zm])=>{const c=__t.cam;c.yaw=yaw;c.pitch=pitch;c.fit=false;const pv=__t.pivot3(),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const P=([x,y,z])=>{x-=pv[0];y-=pv[1];z-=pv[2];const x1=x*cy-y*sy,y1=x*sy+y*cy;return[x1,y1*sp-z*cp]};const q=P([x,y,z]);c.cx=q[0];c.cy=q[1];c.z=zm;__t.render3D();
 const r=document.getElementById('c3').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}"""
async def main():
  async with async_playwright() as p:
    b=await browser(p);pg=await b.new_page(viewport={'width':1440,'height':900});pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    await pg.goto(URL);await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",open(FIX50).read());await pg.goto(URL);await pg.wait_for_timeout(700)
    scr,click,fill,zoom=helpers(pg)
    print(('REFERENZ V5.0.1' if REF else 'V5.0.2')+' – OG «OG – offene Terrasse»')
    await pg.click('[data-floor=OG]')
    # Ebene «Geräte und Anschlüsse» wie im Screenshot ausgeschaltet, Steckdose im Geräte-Werkzeug gewählt
    await pg.evaluate("()=>{__t.st().appL=false;__t.setTool('equip');const f=__t.cur(),o=f.apps.find(a=>a.code==='OG-SD01');__t.S.sel={k:'app',id:o.id};__t.renderAll()}")
    exp=await pg.evaluate("()=>{const f=__t.cur();return[...f.apps.map(a=>[a.id,a.code,a.t]),...f.devs.filter(d=>d.t!=='driver').map(d=>[d.id,d.code,d.t])]}")
    sd=await pg.evaluate("()=>{const o=__t.cur().apps.find(a=>a.code==='OG-SD01');return[o.x,o.y,o.z,o.rot]}")
    print('   Geräte im OG:',[e[1]+' '+e[2] for e in exp],'| Steckdose',sd)
    await pg.click('[data-view="3d"]');await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{__t.S.w3='OG';__t.sync3&&__t.sync3()}")
    ids=await pg.evaluate("()=>[...new Set(__t.faces3D().filter(f=>f.eq).map(f=>f.eq))]")
    miss=[e[1] for e in exp if e[0] not in ids]
    check('3D: jedes Gerät hat einen Körper (Steckdose, Klima innen/aussen, Ventilator, Schalter, Dimmer, Auslass)',not miss and len(exp)>=7,f'{len(ids)} Geräte mit 3D-Körper, fehlend {miss}')
    sid=[e for e in exp if e[1]=='OG-SD01'][0][0]
    hz=await pg.evaluate("(id)=>{const A=__t.faces3D(),F=A.filter(f=>f.eq===id),Z=F.flatMap(f=>f.p.map(q=>q[2])),fl=A.filter(f=>f.floor&&f.lvl===1).flatMap(f=>f.p.map(q=>q[2]));return[Math.min(...Z),Math.max(...Z),F.some(f=>f.eqSel),Math.min(...fl)-.02]}",sid)
    mid=(hz[0]+hz[1])/2-hz[3]
    print('   Steckdose OG-SD01 im 3D: Mitte über OG-Boden',round(mid,2),'ft, Höhe',round(hz[1]-hz[0],2),'ft')
    check('Steckdose sitzt auf der eingestellten Höhe',abs(mid-sd[2])<.05,f'{round(mid,2)} ft statt {sd[2]} ft')
    check('gewählte Steckdose im 3D hervorgehoben',hz[2])
    # Bildschirm: Ausschnitt auf die Steckdose, Geräte an/aus vergleichen
    async def shot(name,yaw=3.1416,pitch=.32):
        c=await pg.evaluate(FOCUS,[sd[0],sd[1],(hz[0]+hz[1])/2,yaw,pitch,140]);await pg.wait_for_timeout(150)
        await pg.screenshot(path=OUT+name+'.png',clip={'x':c[0]-180,'y':c[1]-120,'width':360,'height':240})
        return await pg.evaluate("([x,y])=>{const cv=document.getElementById('c3'),r=cv.getBoundingClientRect(),d=devicePixelRatio||1,g=cv.getContext('2d'),q=g.getImageData(Math.round((x-r.left)*d)-6,Math.round((y-r.top)*d)-6,13,13).data;let R=0,G=0,B=0;for(let i=0;i<q.length;i+=4){R+=q[i];G+=q[i+1];B+=q[i+2]}const n=q.length/4;return[R/n,G/n,B/n]}",c)
    await pg.click('#cut3');await pg.wait_for_timeout(200)
    on=await shot('v502_3d_steckdose_an')
    await pg.uncheck('#eq3');await pg.wait_for_timeout(150);off=await shot('v502_3d_steckdose_aus')
    diff=sum(abs(a-b2) for a,b2 in zip(on,off))
    print('   Farbe an der Steckdose: an',[round(v) for v in on],'aus',[round(v) for v in off])
    check('Steckdose am Bildschirm sichtbar (Schnittansicht, Unterschied Geräte an/aus)',diff>60,f'Farbdifferenz {round(diff)}')
    check('ausgewählte Steckdose blau markiert',on[2]>on[0]+40,str([round(v) for v in on]))
    check('Schalter «Geräte» blendet alle Geräte im 3D aus',await pg.evaluate("()=>__t.scene3D().F.filter(f=>f.eq).length")==0)
    await pg.check('#eq3');await pg.evaluate("()=>{__t.S.sel=null;__t.render3D()}");on2=await shot('v502_3d_steckdose_ohne_auswahl')
    check('ohne Auswahl: Steckdose hell vor der Wand erkennbar',sum(abs(a-b2) for a,b2 in zip(on2,off))>25,f'{[round(v) for v in on2]} gegen Wand {[round(v) for v in off]}')
    await pg.click('#cut3')
    await pg.evaluate("()=>{__t.cam.fit=true;__t.render3D()}");await pg.wait_for_timeout(200);await pg.screenshot(path=OUT+'v502_3d_og.png')
    # Plan: Mindestgrösse des Symbols beim Herauszoomen
    await pg.evaluate("()=>{__t.setView(false);__t.setTool('equip');__t.view.s=10;__t.applyView();__t.renderAll()}");await pg.wait_for_timeout(150)
    scl=await pg.evaluate("()=>{const f=__t.cur(),o=f.apps.find(a=>a.code==='OG-SD01'),g=document.querySelector(`#plan [data-id='${o.id}'] g[transform]`);return g?g.getAttribute('transform'):null}")
    import re;m=re.search(r'scale\(([\d.]+)\)',scl or '');sv=float(m.group(1)) if m else 0
    check('Plan, herausgezoomt: Steckdosensymbol mindestens ca. 7 px gross',sv>1.5,f'{scl}')
    await pg.evaluate("()=>{__t.view.s=60;__t.applyView();__t.renderAll()}");scl=await pg.evaluate("()=>{const o=__t.cur().apps.find(a=>a.code==='OG-SD01');return document.querySelector(`#plan [data-id='${o.id}'] g[transform]`).getAttribute('transform')}")
    check('Plan, nah: Symbol in Originalgrösse',re.search(r'scale\(([\d.]+)\)',scl).group(1)=='1',scl)
    await pg.evaluate("()=>{__t.setTool('furn');__t.renderAll()}")
    n=await pg.evaluate("()=>document.querySelectorAll('#plan [data-k=\"app\"]').length")
    check('Ebene «Geräte und Anschlüsse» aus: ausserhalb des Geräte-Werkzeugs im Plan verborgen (wie eingestellt)',n==0,f'{n} Symbole')
    check('keine Seitenfehler',not pg.errs,str(pg.errs[:3]))
    print(f'Ergebnis: {len(OK)} bestanden, {len(BAD)} nicht bestanden')
    await b.close();sys.exit(1 if BAD and not REF else 0)
asyncio.run(main())
