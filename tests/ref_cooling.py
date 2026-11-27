"""Unabhängige Referenzrechnung der Kühllast (Python, eigene Sonnenstandsformel nach NOAA/Spencer).
Rechnet denselben dokumentierten Ansatz aus den Raumdaten, ohne Code des Planers zu verwenden."""
import math
R=math.pi/180
FRD=[.82,.88,.92,.95,.98,1,.98,.91,.74,.55,.38,.23,.13,.05,0,0,.06,.14,.24,.39,.5,.59,.68,.75]
LAT,LON,TZ=9.673839,80.170908,5.5
def sunpos(doy,hour):
    g=2*math.pi/365*(doy-1+(hour-12)/24)
    decl=.006918-.399912*math.cos(g)+.070257*math.sin(g)-.006758*math.cos(2*g)+.000907*math.sin(2*g)-.002697*math.cos(3*g)+.00148*math.sin(3*g)
    eot=229.18*(.000075+.001868*math.cos(g)-.032077*math.sin(g)-.014615*math.cos(2*g)-.040849*math.sin(2*g))
    tst=hour*60+eot+4*LON-60*TZ;ha=(tst/4-180)*R;la=LAT*R
    cz=math.sin(la)*math.sin(decl)+math.cos(la)*math.cos(decl)*math.cos(ha);cz=max(-1,min(1,cz));zen=math.acos(cz)
    az=math.degrees(math.atan2(math.sin(ha),math.cos(ha)*math.sin(la)-math.tan(decl)*math.cos(la)))+180
    return 90-math.degrees(zen),az%360
def rotcw(v,d):a=d*R;c,s=math.cos(a),math.sin(a);return(v[0]*c-v[1]*s,v[0]*s+v[1]*c)
def pws(T):return .6108*math.exp(17.27*T/(T+237.3))
def W(pv):return .622*pv/(101.325-pv)
def calc(room,door,az0):
    """room: dict mit A, H (m), Ti, RHi, occ, use(list), eqW, ach, roof:{flat:A}, roofU, roofIns, walls:[{n:(x,y),A,U,alpha}], wins:[{n,A,U,g}]"""
    Tdb,DR,Tdp=35,7.6,25.5;A,B,C=1136,.180,.097;CN=.95;ho=17;rho=.2
    doy=105  # 15. April
    To=[Tdb-DR*FRD[h] for h in range(24)]
    sun=[]
    for h in range(24):
        alt,az=sunpos(doy,h);v=rotcw(door,az-az0);sun.append((alt,(v[0]*math.cos(alt*R),v[1]*math.cos(alt*R),math.sin(alt*R))))
    def irr(h,n,horiz=False):
        alt,s=sun[h]
        if alt<=0:return 0,0
        sa=math.sin(alt*R);Edn=CN*A*math.exp(-B/max(.05,sa));c=n[0]*s[0]+n[1]*s[1]+(n[2] if len(n)>2 else 0)*s[2]
        d=Edn*max(0,c)
        if horiz:return d,C*Edn
        Y=max(.45,.55+.437*c+.313*c*c);return d,C*Edn*Y+Edn*(C+sa)*rho*.5
    Ti=room['Ti'];Q=[0]*24
    # Dach (Betondecke)
    Ar=room['roof'];U=room['roofU'];ph,fd={'none':(5,.45),'some':(6,.3),'good':(7,.2)}[room['roofIns']]
    Tsa=[To[h]+(.7*sum(irr(h,(0,0,1),True))/ho-3.9) for h in range(24)];m=sum(Tsa)/24
    for h in range(24):Q[h]+=U*Ar*(m-Ti+fd*(Tsa[(h-ph)%24]-m))
    for w in room['walls']:
        n=(w['n'][0],w['n'][1],0);Tsa=[To[h]+w['alpha']*sum(irr(h,n))/ho for h in range(24)];m=sum(Tsa)/24
        for h in range(24):Q[h]+=w['U']*w['A']*(m-Ti+.35*(Tsa[(h-6)%24]-m))
    for g in room['wins']:
        n=(g['n'][0],g['n'][1],0);raw=[g['A']*g['g']*sum(irr(h,n)) for h in range(24)]
        for h in range(24):Q[h]+=.65*raw[h]+.35*raw[(h-2)%24]+g['U']*g['A']*(To[h]-Ti)
    V=room['A']*room['H'];Wo=W(pws(Tdp));Wi=W(pws(Ti)*room['RHi']/100)
    for h in range(24):
        if h in room['use']:Q[h]+=room['occ']*130+room['eqW']*room['A']
        Q[h]+=.335*room['ach']*V*(To[h]-Ti)+816.7*room['ach']*V*max(0,Wo-Wi)
    hs=[h for h in range(24) if h in room['use']];hb=max(hs,key=lambda h:Q[h]);return Q[hb],hb,Q
