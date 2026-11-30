import copy
from demo import *
from cfg2 import CFG
base=CFG['kyushu']
def run(name,**ch):
    c=copy.deepcopy(base)
    for k,v in ch.items(): c[k]=v
    h,f=simulate(c)
    i=indicators(h,f,2026); i50=indicators(h,f,2050)
    tot=lambda y:sum(h[y][s].sum() for s in 'MF')
    peak=max(range(1950,2051),key=tot)
    print(name,'pop %.2fM'%(i['pop']/1e6),'births %.1fk deaths %.1fk'%(i['births']/1e3,i['deaths']/1e3),'nat %.2f%%'%(i['nat']/i['pop']*100),'med %.0f'%i['median'],'65+ %.1f OADR %.0f'%(i['p65']*100,i['oadr']*100),'e0 %.1f'%i['e0'],'peak',peak,'%.2fM'%(tot(peak)/1e6),'2050 %.2fM 65+ %.1f'%(tot(2050)/1e6,i50['p65']*100))
run('기존')
run('붕괴',
  mig={(1950,1975):-40000,(1976,1983):-10000,(1990,2007):3000,(2008,2026):-40000},
  tfr={1950:3.6,1960:2.4,1970:2.1,1980:1.9,2000:1.5,2008:1.4,2026:1.05},
  e0={1950:59,1960:66,1980:75,2000:80,2008:81,2026:79.5})
