/* =====================================================================================
   V5.2 · Variantenvergleich · Werkzeuggruppen · Katalogsuche · Ebenen gesperrt · Masslinien
          · Smartphone/Tablet und «Nur ansehen» · Übergabepaket nach Empfänger
   ===================================================================================== */
const I52={
 de:{cmp:'Variantenvergleich OG',inner:'Nutzbare OG-Innenfläche',loss:'Zusätzlicher Bodenverlust durch Luftraum',vol:'Zusätzliches EG-Luftvolumen',diff:'Unterschied B − A',same:'Beide Pläne im gleichen Massstab und Ausschnitt.',leg:['nur in A (entfällt in B)','nur in B (neu)','unverändert (Grundriss B)'],chg:'Änderungen gegenüber A',
  det:{t:'Werte aus der aktuellen Zeichnung',area:'Fläche',edge:'Kante',dir:'Gerichteter Abstand {a} entlang der Planachse nach {d} bis zur ersten {k}',near:'Kürzester Abstand Öffnungskante – nächste {k}',dup:'gleich wie gerichteter Abstand {a}',green:'grün',wall:'Wandfläche',col:'Stützenfläche',wallN:'Wandfläche (ohne anliegende Wände)',dirs:{'←':'links','→':'rechts','↑':'oben (im Plan)','↓':'unten (im Plan)'},legend:'Blau: Öffnungskante. Orange gestrichelt: gerichteter Abstand in Pfeilrichtung bis zur ersten Bauteilfläche. Grün: kürzester Abstand. Masse in Metern, aus der Planzeichnung, nicht vor Ort gemessen.',what:{void:'Luftraum',stair:'Treppenöffnung'},ans:'Antwort / Entscheid'}},
 en:{cmp:'Upper floor variant comparison',inner:'Usable upper floor interior area',loss:'Additional floor area lost to the void',vol:'Additional ground floor air volume',diff:'Difference B − A',same:'Both plans at the same scale and extent.',leg:['only in A (removed in B)','only in B (new)','unchanged (plan B)'],chg:'Changes compared with A',
  det:{t:'Values from the current drawing',area:'Area',edge:'Edge',dir:'Directed distance {a} along the plan axis to the {d} up to the first {k}',near:'Shortest distance opening edge – nearest {k}',dup:'same as directed distance {a}',green:'green',wall:'wall face',col:'column face',wallN:'wall face (excluding adjoining walls)',dirs:{'←':'left','→':'right','↑':'top (in plan)','↓':'bottom (in plan)'},legend:'Blue: opening edge. Orange dashed: directed distance in arrow direction up to the first building element face. Green: shortest distance. Dimensions in metres, taken from the drawing, not measured on site.',what:{void:'Void',stair:'Stair opening'},ans:'Answer / decision'}},
 ta:{cmp:'மேல்தள வடிவமைப்பு ஒப்பீடு',inner:'மேல்தளத்தில் பயன்படுத்தக்கூடிய உட்பரப்பு',loss:'திறந்த பகுதியால் கூடுதலாகக் குறையும் தரைப் பரப்பு',vol:'தரைத்தளத்தின் கூடுதல் காற்றுக் கொள்ளளவு',diff:'வேறுபாடு B − A',same:'இரண்டு வரைபடங்களும் ஒரே அளவுகோலில், ஒரே பகுதியில்.',leg:['A-யில் மட்டும் (B-யில் இல்லை)','B-யில் மட்டும் (புதியது)','மாற்றமில்லை (வரைபடம் B)'],chg:'A-யுடன் ஒப்பிடும்போது மாற்றங்கள்',
  det:{t:'தற்போதைய வரைபடத்திலிருந்து அளவுகள்',area:'பரப்பு',edge:'விளிம்பு',dir:'திசை அளவு {a}: வரைபட அச்சில் {d} நோக்கி முதல் {k} வரை',near:'திறப்பு விளிம்பிலிருந்து அருகிலுள்ள {k} வரை குறைந்த தூரம்',dup:'திசை அளவு {a} போன்றதே',green:'பச்சை',wall:'சுவர் மேற்பரப்பு',col:'தூண் மேற்பரப்பு',wallN:'சுவர் மேற்பரப்பு (ஒட்டிய சுவர்கள் தவிர)',dirs:{'←':'இடது','→':'வலது','↑':'மேல் (வரைபடத்தில்)','↓':'கீழ் (வரைபடத்தில்)'},legend:'நீலம்: திறப்பின் விளிம்பு. ஆரஞ்சு கோடு: அம்புக்குறி திசையில் முதல் கட்டடப் பகுதி வரையிலான தூரம். பச்சை: குறைந்த தூரம். அளவுகள் மீட்டரில், வரைபடத்திலிருந்து; இடத்தில் அளக்கப்படவில்லை.',what:{void:'திறந்த பகுதி',stair:'படிக்கட்டுத் திறப்பு'},ans:'பதில் / முடிவு'}}};
const L52=l=>I52[l]||I52.de,fmtT=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]??'');
const narrow=()=>window.innerWidth<=900;

/* ---------- Kennwerte einer OG-Variante (für Vergleich und Druck) ---------- */
function varStats(v){const FA=floorAreas(v),L=voidStats(v);return{inner:FA.inside,loss:L.A,vol:L.V}}
const sgn=(x,u)=>(x>0?'+':x<0?'−':'±')+Math.abs(x).toFixed(1)+' '+u;
function cmpRows(a,b,lang){const X=L52(lang),A=varStats(a),B=varStats(b),r=(l,x,y,f,u)=>`<tr><td>${esc(l)}</td><td class="n">${(f(x)).toFixed(1)} ${u}</td><td class="n">${(f(y)).toFixed(1)} ${u}</td><td class="n"><b>${sgn(f(y)-f(x),u)}</b></td></tr>`;
 return r(X.inner,A.inner,B.inner,v=>v*M2,'m²')+r(X.loss,A.loss,B.loss,v=>v*M2,'m²')+r(X.vol,A.vol,B.vol,v=>v*FT3,'m³')}
/* Unterschiede zwischen zwei Varianten: Wände, Brüstungen, Räume, Lufträume */
function cmpDiff(A,B){const kw=w=>w.kind+'|'+[[w.x1,w.y1],[w.x2,w.y2]].map(q=>q.map(v=>Math.round(v*20)/20).join(',')).sort().join('|'),kp=P=>(P||[]).map(q=>q.map(v=>Math.round(v*20)/20).join(',')).sort().join('|');
 const set=(L,k)=>new Map(L.map(x=>[k(x),x])),d=(L1,L2,k)=>{const m=set(L2,k);return L1.filter(x=>!m.has(k(x)))};
 return{wA:d(A.walls,B.walls,kw),wB:d(B.walls,A.walls,kw),rA:d(A.rooms,B.rooms,r=>kp(r.pts)),rB:d(B.rooms,A.rooms,r=>kp(r.pts)),vA:d(vlist(A),vlist(B),o=>kp(o.pts)),vB:d(vlist(B),vlist(A),o=>kp(o.pts))}}
function diffSVG(D,sc=1){let s='';const ln=(w,c,da)=>`<path d="M${n3(w.x1)} ${n3(w.y1)}L${n3(w.x2)} ${n3(w.y2)}" stroke="${c}" stroke-width="${n3(.32*sc)}" fill="none"${da?` stroke-dasharray="${n3(.7*sc)} ${n3(.4*sc)}"`:''} stroke-linecap="round"/>`,pg=(P,c,da,fl)=>`<polygon points="${P.map(q=>n3(q[0])+','+n3(q[1])).join(' ')}" fill="${fl}" stroke="${c}" stroke-width="${n3(.16*sc)}"${da?` stroke-dasharray="${n3(.5*sc)} ${n3(.3*sc)}"`:''}/>`;
 for(const r of D.rA)s+=pg(r.pts,'#dc2626',1,'none');for(const r of D.rB)s+=pg(r.pts,'#2563eb',0,'none');
 for(const v of D.vA)s+=pg(v.pts,'#dc2626',1,'rgba(220,38,38,.12)');for(const v of D.vB)s+=pg(v.pts,'#2563eb',0,'rgba(37,99,235,.14)');
 for(const w of D.wA)s+=ln(w,'#dc2626',1);for(const w of D.wB)s+=ln(w,'#2563eb',0);return `<g class="diff" pointer-events="none">${s}</g>`}
function diffLegend(lang){const X=L52(lang);return `<span class="dl"><i style="border-top:2.5px dashed #dc2626"></i>${esc(X.leg[0])}</span><span class="dl"><i style="border-top:2.5px solid #2563eb"></i>${esc(X.leg[1])}</span><span class="dl"><i style="border-top:2px solid #555;opacity:.5"></i>${esc(X.leg[2])}</span>`}

/* ---------- Vergleichsansicht im Planer ---------- */
const CMP={on:false,a:0,b:1,mode:'side',show:'A',c:[21,16],s:20};
function cmpOpen(){if(state.og.length<2)return toast('Für den Vergleich braucht es mindestens zwei OG-Varianten – «Kopieren» legt eine an');CMP.a=state.ogi;CMP.b=state.ogi===state.og.length-1?state.ogi-1:state.og.length-1;const r=SV.getBoundingClientRect(),[w,h]=vbox();CMP.c=[view.x+w/view.s/2,view.y+h/view.s/2];CMP.s=view.s;CMP.on=true;$('#cmp').hidden=false;cmpRender()}
function cmpClose(){CMP.on=false;$('#cmp').hidden=true}
function cmpPaneSize(el){const r=el.getBoundingClientRect();return[Math.max(50,r.width),Math.max(50,r.height)]}
function cmpVB(el){const[w,h]=cmpPaneSize(el);return[CMP.c[0]-w/2/CMP.s,CMP.c[1]-h/2/CMP.s,w/CMP.s,h/CMP.s]}
function cmpRender(){if(!CMP.on)return;const one=narrow()||CMP.mode==='over',V=state.og,A=V[CMP.a],B=V[CMP.b],root=$('#cmp');root.classList.toggle('one',one);root.classList.toggle('over',CMP.mode==='over');
 $('#cmpSA').innerHTML=V.map((v,i)=>`<option value="${i}"${i===CMP.a?' selected':''}>${esc(v.name)}</option>`).join('');$('#cmpSB').innerHTML=V.map((v,i)=>`<option value="${i}"${i===CMP.b?' selected':''}>${esc(v.name)}</option>`).join('');
 for(const b of root.querySelectorAll('[data-cmode]'))b.classList.toggle('on',b.dataset.cmode===CMP.mode);for(const b of root.querySelectorAll('[data-cshow]'))b.classList.toggle('on',b.dataset.cshow===CMP.show);
 const rend=(v,i,pid)=>render2D(true,{f:v,floor:'OG',lang:'de',furn:st().furn,pid,vi:i,fs:Math.min(1.15,Math.max(.42,12/CMP.s))});
 const pA=$('#cmpA'),pB=$('#cmpB'),tA=$('#cmpTA'),tB=$('#cmpTB');
 if(CMP.mode==='over'){pA.innerHTML=`<g opacity=".5">${rend(B,CMP.b,'cb_')}</g>`+diffSVG(cmpDiff(A,B),1);tA.textContent=`B «${B.name}» mit Änderungen gegenüber A «${A.name}»`}
 else if(one){const i=CMP.show==='A'?CMP.a:CMP.b;pA.innerHTML=rend(V[i],i,'ca_');tA.textContent=`${CMP.show} · ${V[i].name}`}
 else{pA.innerHTML=rend(A,CMP.a,'ca_');pB.innerHTML=rend(B,CMP.b,'cb_');tA.textContent=`A · ${A.name}`;tB.textContent=`B · ${B.name}`}

 const D=cmpDiff(A,B);$('#cmpM').innerHTML=`<table class="cmpt"><tr><th></th><th>A</th><th>B</th><th>B − A</th></tr>${cmpRows(A,B,'de')}</table><div class="cmpd">Wände: ${D.wA.length} entfallen, ${D.wB.length} neu · Räume geändert: ${Math.max(D.rA.length,D.rB.length)} · Lufträume: ${vlist(A).length} → ${vlist(B).length}</div>`;
 $('#cmpL').innerHTML=CMP.mode==='over'?diffLegend('de'):'<span class="dl">Gleicher Massstab, Zoomen und Verschieben laufen in beiden Plänen gleich.</span>';
 for(const p of[pA,pB])p.setAttribute('viewBox',cmpVB(p).map(n3).join(' '))}
function cmpBind(){const root=$('#cmp');let dr=null;const P=root.querySelector('.cmpp');
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.cmode){CMP.mode=d.cmode;cmpRender()}if(d.cshow){CMP.show=d.cshow;cmpRender()}if(b.id==='cmpX')cmpClose();if(b.id==='cmpSw'){[CMP.a,CMP.b]=[CMP.b,CMP.a];cmpRender()}if(b.id==='cmpZ'){const bb=exportBounds([['OG',state.og[CMP.a]],['OG',state.og[CMP.b]]],false),[w,h]=cmpPaneSize($('#cmpA'));CMP.c=[(bb[0]+bb[2])/2,(bb[1]+bb[3])/2];CMP.s=Math.min(w/(bb[2]-bb[0]),h/(bb[3]-bb[1]))*.95;cmpRender()}});
 root.addEventListener('change',e=>{if(e.target.id==='cmpSA')CMP.a=+e.target.value;if(e.target.id==='cmpSB')CMP.b=+e.target.value;cmpRender()});
 P.addEventListener('wheel',e=>{e.preventDefault();const svg=e.target.closest('svg');if(!svg)return;const r=svg.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,vb=cmpVB(svg),px=vb[0]+mx/CMP.s,py=vb[1]+my/CMP.s,ns=Math.min(120,Math.max(2,CMP.s*Math.exp(-e.deltaY*.0015)));CMP.c=[px+r.width/2/ns-mx/ns,py+r.height/2/ns-my/ns];CMP.s=ns;cmpRender()},{passive:false});
 P.addEventListener('pointerdown',e=>{if(!e.target.closest('svg'))return;P.setPointerCapture(e.pointerId);dr={x:e.clientX,y:e.clientY,c:CMP.c.slice()}});
 P.addEventListener('pointermove',e=>{if(!dr)return;CMP.c=[dr.c[0]-(e.clientX-dr.x)/CMP.s,dr.c[1]-(e.clientY-dr.y)/CMP.s];cmpRender()});
 const up=()=>{dr=null};P.addEventListener('pointerup',up);P.addEventListener('pointercancel',up)}
/* Druckblatt Variantenvergleich (zwei OG-Varianten, gleicher Massstab) */
function cmpPages(o,T){const vi2=o.vi2!=null&&o.vi2!==o.vi?o.vi2:(o.vi+1)%state.og.length;if(vi2===o.vi)return[];const X=L52(o.lang),A=state.og[o.vi],B=state.og[vi2],b=exportBounds([['OG',A],['OG',B]],false),W=b[2]-b[0],H=b[3]-b[1],av=o.paper==='A3'?[270,150]:[184,96],den=[50,75,100,125,150,200,250].find(d=>W*304.8/d<=av[0]&&H*304.8/d<=av[1])||300,mm=304.8/den,D=cmpDiff(A,B);
 const pa=planSVG('OG',o.vi,{...o},b,mm,'cpa_'),pb=planSVG('OG',vi2,{...o,extra:diffSVG(D,den/100)},b,mm,'cpb_');for(const x of[pa,pb])x.svg=x.svg.replace('<svg ','<svg style="flex:none" ');
 const body=`<div class="pp" style="gap:2mm"><div style="font-size:9pt;font-weight:700;align-self:flex-start">A · ${esc(A.name)}</div>${pa.svg}<div style="font-size:9pt;font-weight:700;align-self:flex-start">B · ${esc(B.name)} – ${esc(X.chg)}</div>${pb.svg}<div style="font-size:8pt;display:flex;flex-wrap:wrap;gap:2mm 7mm">${diffLegend(o.lang)}</div></div><div class="pb" style="flex:none"><table class="lt" style="font-size:8.5pt"><tr><th></th><th>A</th><th>B</th><th>${esc(X.diff)}</th></tr>${cmpRows(A,B,o.lang)}</table><p style="font-size:7.5pt;color:#555;margin:1.5mm 0 0">${esc(X.same)}</p></div>`;
 return[page({...o,scaleTxt:`${T.scale} 1:${den} (${o.paper})`},T,X.cmp,`${A.name} / ${B.name}`,body,'')]}

/* ---------- Werkzeuggruppen ---------- */
const TGRP=[['','',['select','measure']],['bau','Bauen',['wall','rail','room','door','window','col','roof','stairs','void']],['ein','Einrichten',['furn','clad','text']],['ht','Haustechnik',['light','cove','equip','water','pv']],['pr','Prüfen',['elev','quest']]];
const TOPEN=new Set();let TOPEN0=false;
function tgGrpOf(t){t=t==='poly'?'room':t;const g=TGRP.find(g=>g[2].includes(t));return g?g[0]:''}
function toolsHTML(){if(!TOPEN0){TOPEN0=true;if(!narrow())for(const g of TGRP)if(g[0])TOPEN.add(g[0])}const by=Object.fromEntries(TOOLS.filter(t=>t[0]!=='|').map(t=>[t[0],t])),btn=id=>{const t=by[id];if(!t)return'';const lab=id==='room'?'Raum':t[1];return `<button data-tool="${id}" title="${lab} (${id==='room'?'A / P':t[2]})"><svg viewBox="0 0 20 20">${IC[id]||''}</svg>${lab}</button>`};
 return TGRP.map(([id,ti,L])=>id?`<div class="tgrp${TOPEN.has(id)?' open':''}" data-grp="${id}"><button class="tgh" data-tg="${id}" aria-expanded="${TOPEN.has(id)}">${ti}</button><div class="tgb">${L.map(btn).join('')}</div></div>`:`<div class="tgrp open tg0">${L.map(btn).join('')}</div>`).join('')}
function toolsRender(){$('#tools').innerHTML=toolsHTML();const t=S.tool==='poly'?'room':S.tool;for(const b of document.querySelectorAll('#tools [data-tool]'))b.classList.toggle('on',b.dataset.tool===t)}
function tgEnsure(t){const g=tgGrpOf(t);if(g&&!TOPEN.has(g)){if(narrow())TOPEN.clear();TOPEN.add(g);toolsRender()}}
function roomModeSeg(){const p=S.tool==='poly';return sec('Raum zeichnen',`<div class="seg" style="margin-bottom:6px"><button data-rmode="room" class="${p?'':'on'}">Rechteck</button><button data-rmode="poly" class="${p?'on':''}">Freie Form</button></div><p class="hint">Zwei Zeichenmodi desselben Werkzeugs. Tastenkürzel: A Rechteck, P freie Form.</p>`)}

/* ---------- Katalogsuche Möbel, Geräte, Leuchten ---------- */
const CATSYN={fan:'ventilator lüfter fan',socket:'steckdose dose socket',acin:'klima klimaanlage ac innengerät',acout:'klima aussengerät ac',lan:'router internet wlan',fixed:'anschluss herd boiler'};
function catalog(){const fc=Object.fromEntries(FCAT.flatMap(([c,ks])=>ks.map(k=>[k,c])));return[...Object.entries(FURN).map(([k,v])=>({id:'furn:'+k,k,n:v.n,g:'Möbel · '+(fc[k]||'Sonstiges'),kind:'furn'})),...Object.entries(EQ).map(([k,v])=>({id:'eq:'+k,k,n:v.n,g:'Geräte und Anschlüsse',kind:'eq',syn:CATSYN[k]||''})),...Object.entries(LT).map(([k,v])=>({id:'lt:'+k,k,n:v.n,g:'Leuchten',kind:'lt'}))]}
function catIcon(c){if(c.kind==='furn'){const d=FURN[c.k];return `<svg class="mini" viewBox="${n3(-d.w/2-.3)} ${n3(-d.h/2-.3)} ${n3(d.w+.6)} ${n3(d.h+.6)}">${sym({type:c.k,w:d.w,h:d.h,x:0,y:0,rot:0})}</svg>`}if(c.kind==='eq'){const w=Math.max(.9,(EQ[c.k].w||.8)*.6);return `<svg class="mini" viewBox="${n3(-w)} ${n3(-w)} ${n3(2*w)} ${n3(2*w)}">${eqSym({t:c.k,n:1,dia:52})}</svg>`}return `<svg class="mini" viewBox="-.8 -.8 1.6 1.6">${lsym({t:c.k})}</svg>`}
function catFind(q){const n=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');q=n(q.trim());if(!q)return[];return catalog().filter(c=>n(c.n+' '+(c.syn||'')+' '+c.g).includes(q)).slice(0,24)}
function catList(L){return L.length?L.map(c=>`<button class="catb" data-cat="${c.id}" title="${esc(c.g)}">${catIcon(c)}<span><b>${esc(c.n)}</b><small>${esc(c.g)}</small></span></button>`).join(''):'<p class="hint">Nichts gefunden.</p>'}
function catSec(){const R=(st().recentCat||[]).map(id=>catalog().find(c=>c.id===id)).filter(Boolean),q=S.catq||'';return sec('Katalog suchen',`<input type="search" id="catq" placeholder="z. B. Ventilator, Steckdose, Sofa …" value="${esc(q)}" autocomplete="off"><div id="catres" class="catl">${q?catList(catFind(q)):''}</div>${R.length?`<p style="margin:8px 0 4px;font-size:13px;font-weight:700">Zuletzt verwendet</p><div class="catl">${catList(R)}</div>`:''}`)}
function catPick(id){const[kind,k]=id.split(':'),s=st();s.recentCat=[id,...(s.recentCat||[]).filter(x=>x!==id)].slice(0,8);S.catq='';
 if(kind==='furn'){S.opt.furn=k;setTool('furn')}else if(kind==='eq'){S.opt.eq=k;setTool('equip')}else{S.opt.lt=k;setTool('light')}persist();toast(`${(kind==='furn'?FURN:kind==='eq'?EQ:LT)[k].n}: Klick im Plan platziert`)}

/* ---------- Möbel: Abstand zu einer gewählten Wand ---------- */
function itemCorners(o){return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const[x,y]=rotP(a*o.w/2,b*o.h/2,+o.rot||0);return[o.x+x,o.y+y]})}
function itemWallDist(o,w){const I=wI(w),C=itemCorners(o),side=Math.sign((o.x-w.x1)*I.nx+(o.y-w.y1)*I.ny)||1,d=Math.min(...C.map(c=>side*((c[0]-w.x1)*I.nx+(c[1]-w.y1)*I.ny)))-w.t/2;return{d,side,I}}
function itemWalls(o){const f=cur();return f.walls.filter(w=>w.kind!=='rail').map(w=>{const I=wI(w),t=Math.max(0,Math.min(I.L,(o.x-w.x1)*I.ux+(o.y-w.y1)*I.uy)),dc=hyp(w.x1+I.ux*t-o.x,w.y1+I.uy*t-o.y);return{w,dc}}).filter(x=>x.dc<20).sort((a,b)=>a.dc-b.dc).slice(0,5)}
function wallSideName(w,o){const I=wI(w),t=Math.max(0,Math.min(I.L,(o.x-w.x1)*I.ux+(o.y-w.y1)*I.uy)),dx=w.x1+I.ux*t-o.x,dy=w.y1+I.uy*t-o.y;return Math.abs(dx)>Math.abs(dy)?(dx>0?'rechts':'links'):(dy>0?'unten':'oben')}
function wallDistRows(o){const L=itemWalls(o);if(!L.length)return'';if(!L.some(x=>x.w.id===S.iw))S.iw=L[0].w.id;const w=L.find(x=>x.w.id===S.iw).w,D=itemWallDist(o,w);
 return row('Wand',sel('iw',S.iw,L.map(x=>[x.w.id,`Wand ${wallSideName(x.w,o)} · ${fmtL(itemWallDist(o,x.w).d)}`]),'data-iw'))+row('Wandabstand',inp('iwd',fmtL(D.d),'data-iwd'))+`<p class="hint" style="margin:-3px 0 7px">Abstand von der nächsten Möbelkante zur Wandfläche. Eine Eingabe verschiebt das Möbel rechtwinklig zu dieser Wand.</p>`}

/* ---------- Ebenen: bearbeitbar, sichtbar und gesperrt, ausgeblendet ---------- */
const LAYERS=[['furn','Möbel','furn'],['light','Leuchten','light'],['app','Geräte und Anschlüsse','equip'],['water','Wasserweg','water'],['void','Luftraum (OG)','void'],['qs','Fragen','quest'],['dim','Masslinien','measure']];
const LAYST=[['edit','Bearbeitbar'],['lock','Sichtbar und gesperrt'],['hide','Ausgeblendet']];
function layState(k){const s=st(),L=s.lay||{};if(L[k])return L[k];if(k==='furn')return s.furn===false?'hide':'edit';if(k==='light')return s.lightL===false?'hide':'edit';if(k==='app')return s.appL===false?'hide':'edit';return'edit'}
function layOwn(k){const t=S.tool;return(LAYERS.find(x=>x[0]===k)||[])[2]===t||(k==='light'&&t==='cove')}
function layEff(k){const v=layState(k);return layOwn(k)?'edit':v}
function lockA(k,it){if(it&&it.type&&it.type.startsWith('stair'))return'';return layEff(k)==='lock'?' style="pointer-events:none"':''}
function lockW(k,svg,exp){if(exp)return svg;const v=layEff(k);if(v==='hide')return'';if(v==='lock')return `<g class="lk" style="pointer-events:none">${svg}</g>`;return svg}
function laySet(k,v){const s=st();s.lay={...(s.lay||{}),[k]:v};if(k==='furn')s.furn=v!=='hide';if(k==='light')s.lightL=v!=='hide';if(k==='app')s.appL=v!=='hide';if(S.sel&&layEff(S.sel.k==='item'?'furn':S.sel.k==='light'?'light':S.sel.k==='app'?'app':S.sel.k==='void'?'void':S.sel.k==='q'?'qs':S.sel.k==='dim'?'dim':'')!=='edit')S.sel=null;persist();renderAll()}
function layerSec(){const s=st(),pv=s.pvL||'auto';return `<h3>Ebenen</h3><p class="hint" style="margin-top:-4px">Gesperrte Ebenen bleiben sichtbar, lassen Klicks aber zu den Objekten darunter durch. Im eigenen Werkzeug ist eine Ebene immer bearbeitbar.</p>`+LAYERS.map(([k,l])=>`<div class="layr"><span>${l}</span><div class="seg">${LAYST.map(([v,t])=>`<button data-lay="${k}:${v}" class="${layState(k)===v?'on':''}" title="${t}">${t.split(' ')[0]}</button>`).join('')}</div></div>`).join('')+
 `<div class="layr"><span>PV-Ebene</span><div class="seg" id="pvL">${[['auto','Automatisch'],['edit','Bearbeitbar'],['bg','Sichtbar und gesperrt'],['off','Ausgeblendet']].map(([k,l])=>`<button data-pvl="${k}" class="${pv===k?'on':''}" title="${l}">${l.split(' ')[0]}</button>`).join('')}</div></div><p class="hint">PV automatisch: im Solar-Werkzeug bearbeitbar, beim Möblieren und in der Auswahl ausgeblendet, sonst gesperrt sichtbar.</p>`}

/* ---------- Dauerhafte Masslinien an Bauteilkanten ---------- */
const dimsOf=f=>f.dims||(f.dims=[]),dlist=f=>(f&&f.dims)||[];
function refAt(f,p,og){let best=null,bd=.3;const take=(d,r)=>{if(d<bd){bd=d;best=r}};
 for(const w of f.walls){const P=wallPoly(w);P.forEach((q,i)=>take(hyp(q[0]-p.x,q[1]-p.y),{k:'wc',id:w.id,i}));const I=wI(w),t=(p.x-w.x1)*I.ux+(p.y-w.y1)*I.uy;if(t>=0&&t<=I.L)for(const sd of[-1,1])take(hyp(w.x1+I.ux*t+I.nx*sd*w.t/2-p.x,w.y1+I.uy*t+I.ny*sd*w.t/2-p.y)+.02,{k:'wf',id:w.id,u:t/I.L,sd})}
 for(const c of colsOf(og,f)){const h=c.s/2;for(const dx of[-1,1])for(const dy of[-1,1])take(hyp(c.x+dx*h-p.x,c.y+dy*h-p.y),{k:'cc',id:c.id,dx,dy});for(const ax of[0,1])for(const sd of[-1,1]){const o=ax?p.x-c.x:p.y-c.y;if(Math.abs(o)<=h){const fx=ax?p.x:c.x+sd*h,fy=ax?c.y+sd*h:p.y;take(hyp(fx-p.x,fy-p.y)+.02,{k:'cf',id:c.id,ax,sd,o})}}}
 for(const it of f.items)itemCorners(it).forEach((q,i)=>take(hyp(q[0]-p.x,q[1]-p.y),{k:'ic',id:it.id,i}));
 return best||{k:'pt',x:n3(p.x),y:n3(p.y)}}
function refPt(f,r,og){if(r.k==='pt')return[r.x,r.y];if(r.k==='wc'||r.k==='wf'){const w=f.walls.find(x=>x.id===r.id);if(!w)return null;if(r.k==='wc')return wallPoly(w)[r.i];const I=wI(w),t=r.u*I.L;return[w.x1+I.ux*t+I.nx*r.sd*w.t/2,w.y1+I.uy*t+I.ny*r.sd*w.t/2]}
 if(r.k==='cc'||r.k==='cf'){const c=colsOf(og,f).find(x=>x.id===r.id);if(!c)return null;const h=c.s/2;if(r.k==='cc')return[c.x+r.dx*h,c.y+r.dy*h];return r.ax?[c.x+r.o,c.y+r.sd*h]:[c.x+r.sd*h,c.y+r.o]}
 if(r.k==='ic'){const it=f.items.find(x=>x.id===r.id);return it?itemCorners(it)[r.i]:null}return null}
const REFN={pt:'freier Punkt',wc:'Wandecke',wf:'Wandfläche',cc:'Stützenecke',cf:'Stützenfläche',ic:'Möbelecke'};
function dimSave(){if(!S.meas)return;const f=cur(),og=S.floor==='OG',a=refAt(f,S.meas.a,og),b=refAt(f,S.meas.b,og);if(hyp(S.meas.b.x-S.meas.a.x,S.meas.b.y-S.meas.a.y)<.05)return toast('Zuerst im Plan eine Strecke messen');let id;change(()=>{const d={id:uid('dm'),a,b,a0:[n3(S.meas.a.x),n3(S.meas.a.y)],b0:[n3(S.meas.b.x),n3(S.meas.b.y)]};dimsOf(f).push(d);id=d.id});S.meas=null;S.sel={k:'dim',id};renderAll();toast('Masslinie gespeichert – folgt den Bauteilen')}
function dimInfo(f,d,og){const A=refPt(f,d.a,og),B=refPt(f,d.b,og);return{A:A||d.a0,B:B||d.b0,miss:!A||!B,L:hyp((B||d.b0)[0]-(A||d.a0)[0],(B||d.b0)[1]-(A||d.a0)[1])}}
function dimG(f,k,O={}){const exp=!!O.exp,og=O.og,fs=exp?.62:Math.min(.75,Math.max(.36,11*k));let s='';for(const d of dlist(f)){const I=dimInfo(f,d,og),[a,b]=[I.A,I.B],L=I.L;if(L<.01)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy,ny=ux,sel=!exp&&S.sel?.k==='dim'&&S.sel.id===d.id,c=I.miss?'#dc2626':sel?'#2563eb':'#7c2d12',sw=exp?.05:1.4*k,tk=exp?.18:6*k;
  let an=Math.atan2(uy,ux)*180/Math.PI;if(an>90.1||an<=-89.9)an+=180;const m=[(a[0]+b[0])/2+nx*fs*.5,(a[1]+b[1])/2+ny*fs*.5],txt=I.miss?`${fmtL(L)} – Bezug fehlt`:st().unit==='m'?fmtL(L):`${fmtL(L)} (${(L*FTM).toFixed(2)} m)`;
  s+=`<g ${exp?'':`data-k="dim" data-id="${d.id}" style="cursor:pointer"`}><path d="M${n3(a[0])} ${n3(a[1])}L${n3(b[0])} ${n3(b[1])}" stroke="${c}" stroke-width="${n3(sw)}"${I.miss?` stroke-dasharray="${n3(tk)} ${n3(tk*.6)}"`:''}/>${[a,b].map(p=>`<path d="M${n3(p[0]-(ux+nx)*tk*.5)} ${n3(p[1]-(uy+ny)*tk*.5)}L${n3(p[0]+(ux+nx)*tk*.5)} ${n3(p[1]+(uy+ny)*tk*.5)}" stroke="${c}" stroke-width="${n3(sw*1.5)}"/>`).join('')}${exp?'':`<path d="M${n3(a[0])} ${n3(a[1])}L${n3(b[0])} ${n3(b[1])}" stroke="transparent" stroke-width="${n3(12*k)}"/>`}<text x="${n3(m[0])}" y="${n3(m[1])}" class="tx tb halo" font-size="${n3(fs)}" fill="${c}" text-anchor="middle" transform="rotate(${n3(an)} ${n3(m[0])} ${n3(m[1])})">${esc(txt)}</text></g>`}return s}
function dimProps(d){const f=cur(),I=dimInfo(f,d,S.floor==='OG');return{h:'Masslinie',b:row('Länge',`<b>${fmtL(I.L)}</b> (${(I.L*FTM).toFixed(3)} m)`)+row('Anfang',REFN[d.a.k]+(refPt(f,d.a,S.floor==='OG')?'':' – gelöscht'))+row('Ende',REFN[d.b.k]+(refPt(f,d.b,S.floor==='OG')?'':' – gelöscht'))+(I.miss?'<p class="hint" style="color:#b91c1c">Ein Bezugsbauteil wurde gelöscht. Die Linie zeigt die letzte bekannte Lage.</p>':'<p class="hint">Die Masslinie hängt an den Bauteilen und aktualisiert sich beim Verschieben.</p>')+`<div class="btns">${EQB('del','Löschen','danger')}</div>`}}
function measOpts(){const m=S.meas,f=cur(),L=dlist(f);return sec('Messen',(m?`<p><b>${fmtL(hyp(m.b.x-m.a.x,m.b.y-m.a.y))}</b> · Δx ${fmtL(Math.abs(m.b.x-m.a.x))} · Δy ${fmtL(Math.abs(m.b.y-m.a.y))}</p><div class="btns">${EQB('dimsave','Als Masslinie speichern','pri')}</div><p class="hint">Gespeichert wird an der nächsten Bauteilkante (Wandecke, Wandfläche, Stütze, Möbelecke). Die Linie folgt, wenn das Bauteil verschoben wird.</p>`:'<p class="hint">Im Plan ziehen. Shift richtet aus. Danach lässt sich die Messung als dauerhafte Masslinie speichern.</p>')+(L.length?`<h3 style="margin-top:10px">Masslinien hier (${L.length})</h3><table class="rl">${L.map(d=>{const I=dimInfo(f,d,S.floor==='OG');return `<tr data-dimsel="${d.id}" style="cursor:pointer" class="${S.sel?.id===d.id?'on':''}"><td>${REFN[d.a.k]} – ${REFN[d.b.k]}</td><td class="n" style="${I.miss?'color:#b91c1c':''}">${fmtL(I.L)}${I.miss?' · Bezug fehlt':''}</td></tr>`}).join('')}</table>`:''))}

/* ---------- Aufklappbare Bereiche im Bedienfeld ---------- */
function fold(html,pre){const parts=html.split(/(?=<h3[\s>])/),F=st().fold||{};return parts.map(p=>{const m=/^<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*)$/.exec(p);if(!m)return p;const t=m[1].replace(/<[^>]+>/g,'').trim(),key=pre+':'+t.split(/[\s·]/)[0],open=F[key]!==false;return `<details class="fold" data-fold="${esc(key)}"${open?' open':''}><summary><h3>${m[1]}</h3></summary>${m[2]}</details>`}).join('')}
function ctxBadge(){const b=$('#ctxb');if(!b)return;b.innerHTML=S.floor==='OG'?`<b>Obergeschoss</b> · Variante «${esc(curOG().name)}»`:`<b>Erdgeschoss</b> · gilt für alle OG-Varianten`;b.classList.toggle('og',S.floor==='OG')}

/* ---------- Smartphone/Tablet: Eigenschaften als aufziehbares Feld; «Nur ansehen» ---------- */
let SHLAST=null;
function sheetSync(){if(!narrow()){document.body.classList.remove('sheet');return}const k=S.sel?S.sel.k+':'+S.sel.id:null;if(k&&k!==SHLAST)document.body.classList.add('sheet');if(!k&&SHLAST)document.body.classList.remove('sheet');SHLAST=k}
function sheetBind(){const h=$('#sheetH');if(!h)return;let d=null;h.addEventListener('pointerdown',e=>{d={y:e.clientY,h:$('aside.panel').getBoundingClientRect().height,m:false};h.setPointerCapture(e.pointerId)});
 h.addEventListener('pointermove',e=>{if(!d)return;const dy=d.y-e.clientY;if(Math.abs(dy)>6)d.m=true;if(!d.m)return;document.body.classList.add('sheet');const vh=window.innerHeight,nh=Math.max(.2*vh,Math.min(.88*vh,d.h+dy));document.documentElement.style.setProperty('--sheetH',nh+'px')});
 h.addEventListener('pointerup',()=>{if(d&&!d.m)document.body.classList.toggle('sheet');d=null})}
function voSet(on){S.viewOnly=!!on;document.body.classList.toggle('viewonly',S.viewOnly);if(on){setTool('select');S.sel=null;S.msel=[];cmpClose&&CMP.on&&cmpClose()}voRender();renderAll();if(!S.v3)requestAnimationFrame(fit)}
function voRender(){const v=$('#vo');if(!v)return;$('#vosel').innerHTML=state.og.map((x,i)=>`<option value="${i}"${i===state.ogi?' selected':''}>${esc(x.name)}</option>`).join('');for(const b of v.querySelectorAll('[data-vofl]'))b.classList.toggle('on',b.dataset.vofl===S.floor);for(const b of v.querySelectorAll('[data-vov]'))b.classList.toggle('on',(b.dataset.vov==='3d')===!!S.v3);if(typeof voCams==='function')$('#vocam').innerHTML=voCams()}
function voBind(){const v=$('#vo');v.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.vofl){setFloor(b.dataset.vofl);voRender()}if(b.dataset.vov){setView(b.dataset.vov==='3d');voRender()}if(b.id==='voexit')voSet(false);if(b.dataset.vocam&&typeof camShow==='function')camShow(b.dataset.vocam)});
 $('#vosel').addEventListener('change',e=>{state.ogi=+e.target.value;S.sel=null;renderAll();voRender()})}

/* ---------- Übergabepaket: Vorlagen nach Empfänger und Vorschau ---------- */
const PKTPL={fam:{n:'Familie',sh:['ov','plans','cmp'],furn:true,qd:false,qa:false},arch:{n:'Architekt',sh:['ov','plans','cmp','elevs','qs','pv','bom'],furn:false,qd:false,qa:false},elec:{n:'Elektriker',sh:['plans','light','clim','cons','pv'],furn:true,qd:false,qa:false}};
function pkTpl(k){const t=PKTPL[k];if(!t)return;for(const c of document.querySelectorAll('[data-sh]'))c.checked=t.sh.includes(c.dataset.sh);$('#pkF').checked=t.furn;$('#pkQd').checked=t.qd;$('#pkQa').checked=t.qa;for(const b of document.querySelectorAll('#pkT [data-tpl]'))b.classList.toggle('on',b.dataset.tpl===k);st().pkgTpl=k}
function pkPrev(){const p=$('#pkPrev');if(!p)return;const sel=$('#pkS'),vs=$('#pkV'),lang=document.querySelector('#pkL .on')?.dataset.l||'de',sh=[...document.querySelectorAll('[data-sh]')].filter(c=>c.checked).map(c=>(SHEETS.find(s=>s[0]===c.dataset.sh)||[])[1]).filter(Boolean),tpl=document.querySelector('#pkT .on')?.textContent;
 p.innerHTML=`<b>Vorschau</b>${tpl?' · Vorlage '+esc(tpl):''}<br>Planstand: ${esc(sel.options[sel.selectedIndex]?.text||'')} · Variante: ${esc(vs.options[vs.selectedIndex]?.text||'')}${document.querySelector('[data-sh="cmp"]')?.checked?' · Vergleich mit: '+esc($('#pkV2').options[$('#pkV2').selectedIndex]?.text||''):''} · Sprache: ${({de:'Deutsch',en:'English',ta:'தமிழ்'})[lang]} · Papier: ${$('#pkP').value}<br>Blätter (${sh.length}): ${esc(sh.join(', ')||'keine')}${$('#pkF').checked?' · Möbel in den Grundrissen':''}`}

/* ---------- Detailblatt in Deutsch, Englisch und Tamil ---------- */
function qRefPages(o,T,X){const Y=L52(o.lang).det,out=[];for(const q of qSel(o)){if(!q.ref)continue;const R=qRefGeo(q,o);if(!R)continue;const v=state.og[R.vi],D=detailData(R.P,R.fl,v),bb=bbox(R.P);
  const ext=[bb[0],bb[1],bb[2],bb[3]];for(const r of D.dir){ext[0]=Math.min(ext[0],r.h[0]);ext[1]=Math.min(ext[1],r.h[1]);ext[2]=Math.max(ext[2],r.h[0]);ext[3]=Math.max(ext[3],r.h[1])}
  const m=4,b=[Math.max(ext[0],bb[0]-12)-m,Math.max(ext[1],bb[1]-12)-m,Math.min(ext[2],bb[2]+12)+m,Math.min(ext[3],bb[3]+12)+m],W=b[2]-b[0],H=b[3]-b[1],av=o.paper==='A3'?[270,290]:[184,158],den=[20,25,50,75,100,150].find(d=>W*304.8/d<=av[0]&&H*304.8/d<=av[1])||200,mm=304.8/den,fz=2.7*den/304.8;
  const r=planSVG(R.fl,R.vi,{...o,furn:false,sb:false,detail:true,extra:detailSVG(D,R.P,fz)},b,mm,'qr'+q.n+'_'),what=Y.what[q.ref.k]||R.what,kn=k=>k==='Wand'?Y.wall:Y.col;
  const tb=`<table class="lt" style="font-size:8pt"><tr><th colspan="2">${esc(what)} ${esc(R.tit)} – ${esc(Y.t)}</th></tr><tr><td>${esc(Y.area)}</td><td class="n">${(D.A*M2).toFixed(2)} m²</td></tr>${D.edges.length<=8?D.edges.map(e=>`<tr><td>${esc(Y.edge)} ${e.i+1}</td><td class="n">${(e.L*FTM).toFixed(2)} m</td></tr>`).join(''):''}${D.dir.map(x=>`<tr><td>${esc(fmtT(Y.dir,{a:x.ar,d:Y.dirs[x.ar],k:kn(x.k)}))}</td><td class="n">${(x.t*FTM).toFixed(2)} m</td></tr>`).join('')}${D.near.map(x=>`<tr><td>${esc(fmtT(Y.near,{k:x.k==='Wand'?Y.wallN:Y.col}))} (${esc(x.dup?fmtT(Y.dup,{a:x.dup}):Y.green)})</td><td class="n">${(x.d*FTM).toFixed(2)} m</td></tr>`).join('')}</table>`;
  out.push(page({...o,scaleTxt:`${T.scale} 1:${den} (${o.paper})`},T,`${(o.qDone?(QSEL[o.lang]||QSEL.de).all:X.t)} · ${X.n} ${q.n} – ${R.tit}`,R.fl==='OG'?v.name:'',`<div class="pp">${r.svg}</div><div class="pb"><p style="margin:0 0 2mm"><b>${esc(X.q)} ${q.n}</b> (${esc(X[q.status||'open']||q.status)}): ${esc(q.text||'')}</p>${q.answer?`<p style="margin:0 0 2mm"><b>${esc(Y.ans)}:</b> ${esc(q.answer)}</p>`:''}${tb}<p style="font-size:7.5pt;color:#555;margin:1.5mm 0 0">${esc(Y.legend)}</p></div>`,''))}return out}

/* ---------- Bedienfeld-Ereignisse V5.2 ---------- */
function v52Click(d,o,e){
 if(d.rmode){setTool(d.rmode);return true}
 if(d.cat){catPick(d.cat);return true}
 if(d.lay){const[k,v]=d.lay.split(':');laySet(k,v);return true}
 if(d.act==='dimsave'){dimSave();return true}
 return false}
function v52PanelClick(e){const a=e.target.closest('[data-dimsel]');if(a){S.sel={k:'dim',id:a.dataset.dimsel};renderAll();return true}const c=e.target.closest('[data-cat]');if(c&&c.tagName!=='BUTTON'){catPick(c.dataset.cat);return true}return false}
function v52Change(t,d,o){
 if(d.iw){S.iw=t.value;renderPanel();return true}
 if(d.iwd&&o&&S.sel?.k==='item'){const x=parseL(t.value),w=cur().walls.find(q=>q.id===S.iw);if(isNaN(x)||!w)return true;change(()=>{const D=itemWallDist(o,w),dd=x-D.d;o.x=n3(o.x+D.I.nx*D.side*dd);o.y=n3(o.y+D.I.ny*D.side*dd)});return true}
 return false}
function v52Init(){cmpBind();sheetBind();voBind();
 $('#tools').addEventListener('click',e=>{const h=e.target.closest('[data-tg]');if(!h)return;const g=h.dataset.tg;if(TOPEN.has(g))TOPEN.delete(g);else{if(narrow())TOPEN.clear();TOPEN.add(g)}toolsRender()});
 panel.addEventListener('click',e=>{const sm=e.target.closest&&e.target.closest('details[data-fold]>summary');if(sm){const dt=sm.parentElement,s=st();s.fold={...(s.fold||{}),[dt.dataset.fold]:!dt.open};persist()}},true);
 panel.addEventListener('toggle',e=>{const dt=e.target;if(dt.matches&&dt.matches('details[data-fold]')&&dt.isConnected){const s=st(),k=dt.dataset.fold;if(((s.fold||{})[k]!==false)!==dt.open){s.fold={...(s.fold||{}),[k]:dt.open};persist()}}},true);
 panel.addEventListener('input',e=>{if(e.target.id==='catq'){S.catq=e.target.value;$('#catres').innerHTML=catList(catFind(S.catq))}});
 $('#cmpbtn').addEventListener('click',()=>CMP.on?cmpClose():cmpOpen());$('#vobtn').addEventListener('click',()=>voSet(true));
 window.addEventListener('resize',()=>{if(CMP.on)cmpRender();sheetSync()});
 if(/^#(ansehen|view)$/.test(location.hash))setTimeout(()=>voSet(true),50)}
function toolOpts(){const T=S.tool;if(T==='measure')return measOpts();let pre='';if(T==='room'||T==='poly')pre=roomModeSeg();if(T==='furn'||T==='equip'||T==='light')pre=catSec();return pre+toolOpts0()}
