import copy
from demo import *
from cfg2 import CFG
base=CFG['korea']
def run(name,**ch):
    c=copy.deepcopy(base)
    for k,v in ch.items(): c[k]=v
    h,f=simulate(c)
    i=indicators(h,f,2026); i50=indicators(h,f,2050)
    tot=lambda y:sum(h[y][s].sum() for s in 'MF')
    peak=max(range(1950,2051),key=tot)
    def reach(th):
        for y in range(1950,2051):
            T=h[y]['M']+h[y]['F']
            if T[65:].sum()/T.sum()>=th: return y
    print(name,'pop %.1fM'%(i['pop']/1e6),'births %.0fk'%(i['births']/1e3),'med %.0f'%i['median'],'0-14 %.1f 65+ %.1f OADR %.0f'%(i['p0_14']*100,i['p65']*100,i['oadr']*100),'peak',peak,'%.1fM'%(tot(peak)/1e6),'2050 %.1fM'%(tot(2050)/1e6),'20%%:%s'%reach(0.20))
run('V0 기존')
run('V1 이민 확대',mig={(1965,1985):-25000,(1990,2026):150000})
t2=dict(base['tfr']); t2.update({1950:6.0,1955:5.8,1960:5.4,1970:4.2,1975:3.2})
run('V2 초기출산율 상향',tfr=t2)
run('V3 V2+이민',tfr=t2,mig={(1965,1985):-25000,(1990,2026):150000})
t4=dict(t2); t4.update({1960:5.0,1970:3.8,1975:2.9})
run('V4 V2변형(1960 5.0)',tfr=t4,mig={(1965,1985):-25000,(2000,2026):60000})
