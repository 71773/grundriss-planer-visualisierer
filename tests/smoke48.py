import asyncio,json,sys
sys.path.insert(0,__import__('os').path.dirname(__file__))
from common import *
async def main():
  async with async_playwright() as p:
    b=await browser(p);proj=open(FIX).read();pg=await open_page(b,proj)
    st=await ST(pg);o=json.loads(proj)
    print('LOADERR:',await pg.evaluate("()=>__t.LOADERR"),'| Lichter EG',len(st['EG']['lights']),'=',len(o['EG']['lights']),'| apps',st['EG'].get('apps'),'| offers',st.get('offers'),'| _app',st.get('_app'))
    print('Sicherung vor Migration vorhanden:',await pg.evaluate("()=>!!localStorage.getItem('grundriss-yarl-v1-vor-v4.8')"))
    await pg.click('[data-tool=equip]');await pg.wait_for_timeout(200);await pg.screenshot(path=OUT+'s48_tool.png')
    print('Fehler:',pg.errs or 'keine');await b.close()
asyncio.run(main())
