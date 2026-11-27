"""Baut die einzelne HTML-Datei aus src/src.html und den eingebetteten Ressourcen.
Aufruf: python3 src/build.py [Ausgabedatei] [--debug]"""
import sys,os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(R,'src.html'),encoding='utf-8').read()
A=lambda n:open(os.path.join(R,'assets',n)).read()
out=s.replace('__UNDER__',A('under.b64')).replace('__SITE__',A('site.b64')).replace('__TAFONT__',A('taf.b64'))
dst=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else os.path.join(R,'..','Grundriss-Planer Haus.html')
if '--debug' in sys.argv:
    a3="setTool('select');renderAll();setView(false);requestAnimationFrame(fit);persist();"
    assert out.count(a3)==1
    out=out.replace(a3,a3+"try{window.__t=new Proxy({},{get:(o,k)=>k==='S'?S:k==='cam'?cam:k==='view'?view:k==='getState'?(()=>state):eval(k)})}catch(e){}")
open(dst,'w',encoding='utf-8').write(out)
m=re.findall(r'<script>([\s\S]*?)</script>',out);open('/tmp/_chk.js','w').write(max(m,key=len))
r=subprocess.run(['node','-e',"new Function(require('fs').readFileSync('/tmp/_chk.js','utf8'))"],capture_output=True,text=True)
print(r.stderr[:600] or 'Syntax ok',dst)
