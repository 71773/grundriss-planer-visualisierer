"""Ab V5.5 liegen Werkzeuge in Reitern (links) und Ansichts-/Raumeinstellungen in Panel-Reitern (rechts).
Wie ein Nutzer öffnen die Tests vor einem Klick zuerst den Reiter (bzw. «Weitere»), in dem das Bedienelement liegt.
Der Helfer ändert nichts am Programm: er ruft nur die öffentlichen Funktionen tabShowFor/ptabShow auf."""
from playwright.async_api import Page
JS="""sel=>{try{if(!window.ptabShow)return;let el=null;sel=String(sel).split(' >> ')[0];try{el=document.querySelector(sel)}catch(e){return}
 const m=sel.match(/data-tool=["']?([a-z0-9]+)/);if(m&&(!el||!el.offsetParent)&&window.tabShowFor){tabShowFor(m[1]);el=document.querySelector(sel)}
 if(el){const d=el.closest('details.more');if(d&&!d.open)d.open=true;const p=el.closest('.ptoff');if(p){const t={props:'obj',sunp:'obj',litp:'obj',rooms:'rooms',layers:'view',helpP:'help'}[p.id];if(t)ptabShow(t)}}}catch(e){}}"""
def _wrap(name):
    orig=getattr(Page,name)
    if getattr(orig,'_tabnav',False):return
    async def f(self,selector,*a,**k):
        try:await self.evaluate(JS,selector)
        except Exception:pass
        return await orig(self,selector,*a,**k)
    f._tabnav=True;setattr(Page,name,f)
for _n in ('click','select_option','check','uncheck','fill','dispatch_event','is_visible','is_checked','inner_text','input_value'):_wrap(_n)
