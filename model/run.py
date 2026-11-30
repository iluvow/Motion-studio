import sys
from demo import *
from cfg2 import CFG
for k,c in CFG.items():
    h,f=simulate(c)
    print(k,c['name'])
    for y in (1950,1975,2000,2026,2050):
        i=indicators(h,f,y)
        print(' ',y,'pop %.1fM'%(i['pop']/1e6),'births %.0fk'%(i['births']/1e3),'deaths %.0fk'%(i['deaths']/1e3),'med %.0f'%i['median'],'65+ %.1f%%'%(i['p65']*100),'tfr %.2f'%i['tfr'])
    peak=max(range(1950,2051),key=lambda y:sum(h[y][s].sum() for s in 'MF'))
    print('  peak',peak, '%.1fM'%(sum(h[peak][s].sum() for s in 'MF')/1e6))
