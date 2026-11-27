import asyncio,json,sys
sys.path.insert(0,__import__('os').path.dirname(__file__))
from common import *
async def main():
  async with async_playwright() as p:
    b=await browser(p);pg=await open_page(b,open(FIX).read())
    r=await pg.evaluate("""()=>{const t=__t,out=[];for(const[fl,f]of[['EG',t.getState().EG],['OG',t.curOG()]])for(const r of f.rooms){if(r.open)continue;const env=t.roomEnv(f,fl,r),rf=t.roomRoof(f,fl,r);out.push([fl,r.name,+(t.polyArea(r.pts)*t.M2).toFixed(1),env.map(e=>t.dirName(((t.cwAng(t.doorDir(),e.n)+t.sunAz())%360+360)%360)+':'+(e.ext*.3048).toFixed(1)+'m/'+e.wins.length+'F'+(e.glass?'/G':'')).join(' '),Object.entries(rf).filter(x=>x[1]>.1).map(x=>x[0]+' '+x[1].toFixed(1)).join(',')])}return out}""")
    for x in r:print(x)
    print(pg.errs or 'ok');await b.close()
asyncio.run(main())
