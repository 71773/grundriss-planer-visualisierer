import asyncio,json,sys,math,os
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import ref_cooling as REF
def key(s):
    v=s['og'][s['ogi']];return json.dumps([s['EG']['lights'],s['EG']['devs'],s['EG']['clads'],s['EG']['roofs'],s['lgroups'],v['lights'],v['devs'],v['roofs'],[x['walls'] for x in s['og']]],sort_keys=True)
async def main():
  async with async_playwright() as p:
    b=await browser(p);raw=open(FIX).read();orig=json.loads(raw);pg=await open_page(b,raw);scr,click,fill,zoom=helpers(pg)
    print('== V4.7-Projektkopie öffnen ==')
    st=await ST(pg);print('   unverändert übernommen (Leuchten, Gruppen, Verkleidungen, Dächer, alle OG-Varianten):',key(st)==key(orig),'| Fehlermeldung:',await pg.evaluate("()=>__t.LOADERR"))
    # Testannahmen: Ausrichtung festgelegt (Rückseite nach Westen) und Vordach an der EG-Rückseite als Beschattung
    await pg.evaluate("""()=>{const s=__t.getState();s.sun={...(s.sun||{}),az:90};s.EG.roofs.push({id:'rfSchatten',pts:[[25,-8],[41.67,-8],[41.67,0],[25,0]],shape:'flat',mat:'concrete',base:7.6,pitch:2,dir:0,over:0,color:'#b9b6ad'});__t.renderAll();__t.persist()}""")
    print('   Testannahmen: Nordrichtung festgelegt (Hausrückseite nach Westen), Betonvordach 8\' tief über dem EG-Elternzimmerfenster')
    async def setsel(sel,v):
        await pg.evaluate("([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}",[sel,v]);await pg.wait_for_timeout(300)
    res={}
    for fl,room,click_at in [('OG','Schlafzimmer 3',(33,10.45)),('EG','Elternzimmer',(33,10.45))]:
        await pg.click(f'[data-floor={fl}]');await zoom(30,8,24,18);await pg.click('[data-tool=equip]');await pg.click('[data-eq=acin]')
        await click(*click_at);txt=(await pg.inner_text('#props'))
        det=txt[txt.find('1 · Raum'):txt.find('1 · Raum')+80].replace('\n',' ');print(f'== Klimagerät {fl} ==\n   nach dem Setzen:',det)
        await pg.click('[data-act=acok]');await pg.wait_for_timeout(300)
        if fl=='OG':
            await pg.select_option('[data-clim="R:roofIns"]','none');await pg.select_option('[data-clim="R:glaze"]','single')
        else:
            await pg.select_option('[data-clim="R:glaze"]','single')
        await pg.wait_for_timeout(300)
        r=await pg.evaluate("""()=>{const t=__t,f=t.cur(),o=t.selObj(),z=t.zonesOf(f).find(q=>q.id===o.zone),R=t.coolRes(f,t.flOf(f),z);return{code:o.code,zone:z.code,W:R.W,h:R.h,lo:R.lo,hi:R.hi,c:R.c,top:t.topFactors(R).map(x=>[Math.round(x[0]),x[1]]),cls:R.cls,
          room:(()=>{const x=R.R[0];return{A:x.A,H:x.Vol/x.A,Ti:x.Ti,occ:x.p.occ,use:[...x.use],eqW:x.p.eqW,ach:x.p.ach,rf:x.rf,rIns:x.rIns,gz:x.gz,env:x.env.map(e=>({n:e.n,ext:e.ext,col:e.col,wins:e.wins.map(w=>w.A),glass:e.glass}))}})(),door:t.doorDir(),az:t.sunAz()}}""")
        res[fl]=r;print(f'   {r["code"]} in {room}, Zone {r["zone"]}: {round(r["W"])} W = {round(r["W"]*3.41214)} BTU/h, Spitze {r["h"]}:00, Klasse {r["cls"]} BTU/h')
        print('   Anteile:',{k:round(v) for k,v in r['c'].items()});print('   wichtigste Faktoren:',r['top'])
        await pg.screenshot(path=OUT+f't48_{fl}.png')
    o,e=res['OG'],res['EG'];print('== Vergleich gleich grosser Räume ==\n   Fläche OG',round(o['room']['A'],2),'m² / EG',round(e['room']['A'],2),'m²')
    for k in ['roof','wall','gcond','gsol','ppl','pplL','eq','infS','infL']:print(f'   {k:6s} OG {round(o["c"][k]):5d} W | EG {round(e["c"][k]):5d} W | Differenz {round(o["c"][k]-e["c"][k]):5d} W')
    print('   Summe OG',round(o['W']),'W vs EG',round(e['W']),'W')
    # unabhängige Referenzrechnung (OG-Raum, unverschattet)
    rm=o['room'];FT=.3048;H=rm['H'];walls=[];wins=[]
    UWv={'none':2.4};UR={'none':3.0}
    for en in rm['env']:
        Aw=sum(en['wins']);Agl=en['glass']*(10-1)*.09290304*.85;Awin=Aw+Agl
        lum=(lambda c:(.3*int(c[1:3],16)+.59*int(c[3:5],16)+.11*int(c[5:7],16))/255)(en['col']);al=max(.3,min(.9,.95-.65*lum))
        walls.append({'n':en['n'],'A':max(0,en['ext']*FT*H-Awin/.8),'U':2.4,'alpha':al})
        for a in en['wins']:wins.append({'n':en['n'],'A':a,'U':5.8,'g':.82})
    ref=REF.calc({'A':rm['A'],'H':H,'Ti':rm['Ti'],'RHi':55,'occ':rm['occ'],'use':rm['use'],'eqW':rm['eqW'],'ach':rm['ach'],'roof':rm['rf']['flat'],'roofU':3.0,'roofIns':'none','walls':walls,'wins':wins},o['door'],o['az'])
    print('== Unabhängige Referenzrechnung (Python, eigene Sonnenstandsformel) OG ==\n   Referenz',round(ref[0]),'W um',ref[1],':00 | Planer',round(o['W']),'W um',o['h'],':00 | Abweichung',round(100*(o['W']-ref[0])/ref[0],2),'%')
    print('== Fehlende Angabe: Dachdämmung unbekannt (OG) ==')
    await pg.click('[data-floor=OG]');await pg.evaluate("""()=>{const f=__t.cur(),a=__t.appsOf(f).find(x=>x.t==='acin');__t.S.sel={k:'app',id:a.id};__t.S.tool='equip';__t.renderAll()}""")
    await setsel('[data-clim="R:roofIns"]','unknown');txt=await pg.inner_text('#props')
    i=txt.find('2 · Kühllast');print('  ',txt[i:i+700].replace('\n',' | '))
    await pg.screenshot(path=OUT+'t48_unbekannt.png')
    print('== Angebote vergleichen ==')
    for d in [('Singer Jaffna','Inverter 9000','btu','9000','','','820'),('Abans','Inverter 12000','btu','12000','3000','13600','1050'),('Damro','Inverter 24000','btu','24000','','','2150'),('Händler X','Modell ohne Datenblatt','kw','3.5','','','')]:
        await pg.locator('[data-act=ofnew]:visible').first.click();await pg.fill('#ofD',d[0]);await pg.fill('#ofM',d[1]);await pg.select_option('#ofU',d[2]);await pg.fill('#ofC',d[3]);await pg.fill('#ofMin',d[4]);await pg.fill('#ofMax',d[5]);await pg.fill('#ofP',d[6]);await pg.click('#ofOk');await pg.wait_for_timeout(250)
    await setsel('[data-clim="R:roofIns"]','none')
    fits=await pg.evaluate("""()=>{const f=__t.cur(),o=__t.selObj(),z=__t.zonesOf(f).find(q=>q.id===o.zone),R=__t.coolRes(f,'OG',z);return __t.getState().offers.map(of=>{const x=__t.offerFit(of,R);return[of.model,x.t,x.d,(x.n||[]).join('; ')]})}""")
    for x in fits:print('  ',x)
    await pg.click('[name=acm][value="'+(await pg.evaluate("()=>__t.getState().offers[1].id"))+'"]');await pg.wait_for_timeout(250)
    el=await pg.evaluate("()=>{const o=__t.selObj(),of=__t.getState().offers.find(x=>x.id===o.model);return[o.model?of.model:null,of.cap,of.pin]}");print('   gewählt:',el,'(Kühlleistung und Aufnahme getrennt gespeichert)')
    await pg.screenshot(path=OUT+'t48_angebote.png')
    print('== Aussengerät, Leitungsweg, Kondensat ==')
    sel=await pg.evaluate("()=>{const o=__t.selObj();return[o.x,o.y]}")
    await pg.click('[data-act=acout]');await click(41.9,6);await pg.click('[data-act=acpipe]');await click(38,10.2);await click(41.2,10.2);await pg.keyboard.press('Enter')
    await pg.click('[data-act=accond]');await click(41.2,9.6);await click(41.75,9.6);await pg.keyboard.press('Enter')
    st=await ST(pg);v=st['og'][st['ogi']];a=[x for x in v['apps'] if x['t']=='acin'][0];out=[x for x in v['apps'] if x['id']==a['out']]
    print('  ',a['code'],'→ Aussengerät',out[0]['code'] if out else None,(round(out[0]['x'],2),round(out[0]['y'],2)) if out else '','| Leitungsweg',a['pipe'],'| Kondensat',a['cond'])
    await zoom(34,6,22,16);await pg.screenshot(path=OUT+'t48_leitungen.png')
    print('== Gemeinsame Kühlzone (offener Grundriss, zwei Innengeräte) ==')
    await zoom(15,21,34,25)
    await pg.click('[data-eq=acin]');await click(15,11.4);await pg.click('[data-act=acok]');await pg.wait_for_timeout(200)
    z1=await pg.evaluate("()=>{const f=__t.cur(),o=__t.selObj(),z=__t.zonesOf(f).find(q=>q.id===o.zone);return[z.code,__t.zoneRooms(f,z).map(r=>r.name),__t.coolRes(f,'OG',z).W]}")
    await pg.click('[data-eq=acin]');await click(5,21.2);r2=await pg.evaluate("()=>{const f=__t.cur(),o=__t.selObj(),r=__t.eqRoomAt(f,o);return r&&r.name}");await pg.click('[data-act=acroom]');await click(15,20)
    z2=await pg.evaluate("()=>{const f=__t.cur(),o=__t.selObj(),z=__t.zonesOf(f).find(q=>q.id===o.zone);return[o.code,z.code,__t.zoneRooms(f,z).map(r=>r.name),__t.coolRes(f,'OG',z).W]}")
    print('   erstes Gerät:',z1,'| zweites Gerät, erkannter Raum',r2,'→ gewählt',z2)
    await zoom(21,21,46,34);await pg.click('[data-act=aczone]');await click(35,25);z3=await pg.evaluate("()=>{const f=__t.cur(),Z=__t.zonesOf(f);return Z.map(z=>[z.code,__t.zoneRooms(f,z).map(r=>r.name),Math.round(__t.coolRes(f,'OG',z).W),__t.appsOf(f).filter(a=>a.zone===z.id).map(a=>a.code)])}")
    print('   Zone um Nachbarraum erweitert:',z3)
    one=await pg.evaluate("()=>{const f=__t.cur(),z=__t.zonesOf(f).find(z=>z.rooms.length>1);const sum=__t.zoneRooms(f,z).map(r=>__t.roomLoad(f,'OG',r).tot);let m=0;for(let h=0;h<24;h++){const u=__t.zoneRooms(f,z).some(r=>__t.roomLoad(f,'OG',r).use.has(h));if(u)m=Math.max(m,sum.reduce((s,a)=>s+a[h],0))}return[Math.round(m),Math.round(__t.coolRes(f,'OG',z).W)]}")
    print('   Zonenbedarf (einmal gerechnet) =',one[1],'W | Kontrolle Stundensumme der Räume:',one[0],'W')
    print('== Ventilator und Steckdosen ==')
    await pg.click('[data-floor=EG]');await zoom(26,21,34,25);await pg.click('[data-eq=fan]');await pg.click('[data-pm=one]');await click(31,21.4)
    await pg.click('[data-eq=socket]');await pg.click('[data-pm=wall]');await fill('[data-po=wallOff]','0');await pg.click('[data-pob="wallSub:row"]');await fill('[data-po=rowN]','3')
    await click(30,11.5);await pg.wait_for_timeout(150)
    G=await pg.evaluate("()=>{const P=__t.S.pl;const f=__t.cur(),w=f.walls.find(x=>x.id===P.g.wid),G=__t.wallGuide(w,P.g.sd,0,f,P.g.tc);return[G.at(G.t0+1),G.at(G.t0+9)]}")
    await click(*G[0]);await click(*G[1]);await pg.keyboard.press('Enter')
    st=await ST(pg);ap=st['EG']['apps'];print('   EG-Geräte:',[(a['code'],a['t'],round(a['x'],2),round(a['y'],2),a.get('pw')) for a in ap])
    await pg.screenshot(path=OUT+'t48_ventilator.png')
    eg=await pg.evaluate("()=>{const f=__t.cur(),z=__t.zonesOf(f)[0];return Math.round(__t.coolRes(f,'EG',z).c.eq)}")
    print('   Wärme Geräte im Elternzimmer (unbenutzte Steckdosen nicht gezählt):',eg,'W')
    print('== Speichern, Rückgängig, Neuladen, JSON ==')
    n=len(st['EG']['apps']);await pg.keyboard.press('Control+z');s2=await ST(pg);await pg.keyboard.press('Control+y');s3=await ST(pg);print('   Ctrl Z/Y Steckdosenreihe:',n,'→',len(s2['EG']['apps']),'→',len(s3['EG']['apps']))
    before=await ST(pg);await pg.reload();await pg.wait_for_timeout(900);after=await ST(pg)
    k2=lambda s:json.dumps([s['EG']['apps'],s['EG']['zones'],[v.get('apps') for v in s['og']],[v.get('zones') for v in s['og']],s['offers'],s.get('climate'),s['lgroups']],sort_keys=True)
    print('   nach Neuladen identisch (Geräte, Zonen, Angebote, Klima, Gruppen):',k2(before)==k2(after))
    print('   andere OG-Varianten ohne Geräte:',[ (v['name'],len(v.get('apps') or [])) for v in after['og']])
    print('Fehler:',pg.errs or 'keine');await b.close()
asyncio.run(main())
