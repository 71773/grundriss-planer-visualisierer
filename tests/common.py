import json,os,asyncio
from playwright.async_api import async_playwright
import sys as _sys;_sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import tabnav
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'test-output')+'/'
DBG='file://'+os.environ.get('DBGF',OUT+'dbg.html')
FIX=os.path.join(ROOT,'tests','fixtures','projekt_v47_kopie.json')
K="localStorage.getItem('grundriss-yarl-v1')"
async def ST(pg):
    await pg.wait_for_timeout(500);return json.loads(await pg.evaluate(K))
async def open_page(b,proj=None,url=DBG,clear=True):
    pg=await b.new_page(viewport={'width':1440,'height':900});pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    await pg.goto(url)
    if proj is not None:
        await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('grundriss-yarl-v1',s)}",proj)
        await pg.goto(url)
    await pg.wait_for_timeout(700);return pg
def helpers(pg):
    async def scr(x,y): return await pg.evaluate("([x,y])=>{const r=document.getElementById('plan').getBoundingClientRect(),v=__t.view;return[r.left+(x-v.x)*v.s,r.top+(y-v.y)*v.s]}",[x,y])
    async def click(x,y,mod=None):
        a=await scr(x,y)
        if mod: await pg.keyboard.down(mod)
        await pg.mouse.click(a[0],a[1])
        if mod: await pg.keyboard.up(mod)
        await pg.wait_for_timeout(150)
    async def fill(sel,val):
        await pg.fill(sel,val);await pg.dispatch_event(sel,'change');await pg.wait_for_timeout(180)
    async def zoom(cx,cy,w,h):
        await pg.evaluate("([cx,cy,w,h])=>{const v=__t.view,r=document.getElementById('plan').getBoundingClientRect();v.s=Math.min(r.width/w,r.height/h);v.x=cx-r.width/2/v.s;v.y=cy-r.height/2/v.s;__t.applyView();__t.renderAll()}",[cx,cy,w,h])
    return scr,click,fill,zoom
async def browser(p):
    return await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
