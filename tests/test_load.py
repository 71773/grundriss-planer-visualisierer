import asyncio,json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from common import *
async def main():
  async with async_playwright() as p:
    b=await browser(p)
    bad=open(FIX).read()[:-200]   # abgeschnittener Entwurf (kein gültiges JSON)
    pg=await open_page(b,bad);await pg.wait_for_timeout(800)
    t=await pg.evaluate("()=>document.getElementById('modal').classList.contains('on')?document.querySelector('#modal .box').innerText:null")
    print('Defekter Browser-Entwurf → Meldung:',(t or 'KEINE').replace('\n',' | ')[:220])
    await pg.mouse.click(700,500);await pg.wait_for_timeout(1200)
    print('Originaldaten unverändert nach 1.2 s (kein Überschreiben):',await pg.evaluate("s=>localStorage.getItem('grundriss-yarl-v1')===s",bad))
    await pg.click('#leNew');await pg.wait_for_timeout(900)
    keys=await pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.startsWith('grundriss-yarl-v1'))");print('nach «Weiterarbeiten» gesicherte Schlüssel:',keys)
    print('Kopie der Originaldaten identisch:',await pg.evaluate("s=>Object.keys(localStorage).some(k=>k.includes('-defekt-')&&localStorage.getItem(k)===s)",bad))
    # ungültige Projektdatei laden: aktueller Entwurf bleibt
    good=open(FIX).read();pg2=await open_page(b,good);before=await pg2.evaluate("()=>localStorage.getItem('grundriss-yarl-v1')")
    open('/tmp/kaputt.json','w').write('{"EG":{"walls":[}');await pg2.set_input_files('#fileIn','/tmp/kaputt.json');await pg2.wait_for_timeout(900)
    t2=await pg2.evaluate("()=>document.querySelector('#modal .box')?.innerText");print('Defekte Datei geöffnet → Meldung:',(t2 or '').replace('\n',' | ')[:160])
    print('Entwurf im Browser unverändert:',await pg2.evaluate("s=>localStorage.getItem('grundriss-yarl-v1')===s",before))
    print('Fehler:',(pg.errs+pg2.errs) or 'keine');await b.close()
asyncio.run(main())
