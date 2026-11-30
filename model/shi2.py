import copy
from demo import *
from cfg2 import CFG
base=CFG['shikoku']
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
    print(name,'pop %.2fM'%(i['pop']/1e6),'births %.1fk deaths %.1fk'%(i['births']/1e3,i['deaths']/1e3),'nat %.2f%%'%(i['nat']/i['pop']*100),'med %.0f'%i['median'],'0-14 %.1f 15-64 %.1f 65+ %.1f OADR %.0f'%(i['p0_14']*100,i['p15_64']*100,i['p65']*100,i['oadr']*100),'e0 %.1f'%i['e0'],'peak',peak,'%.2fM'%(tot(peak)/1e6),'2050 %.2fM 65+ %.1f'%(tot(2050)/1e6,i50['p65']*100),'20%%:%s'%reach(0.20),'pop2000 %.2f'%(tot(2000)/1e6))
run('기존')
run('붕괴',
  mig={(1950,1953):100000,(1954,1977):-15000,(1978,1997):-5000,(1998,2026):-30000},
  tfr={1950:3.4,1960:2.3,1970:2.0,1980:1.8,1990:1.5,2000:1.2,2010:1.0,2026:0.85},
  e0={1950:58,1960:65,1980:75,1995:79,2000:79,2010:78.5,2026:78})
