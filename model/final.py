import json
from demo import *
from cfg2 import CFG
res={}
for k,c in CFG.items():
    h,f=simulate(c)
    i26=indicators(h,f,2026); i50=indicators(h,f,2050)
    tot=lambda y:sum(h[y][s].sum() for s in 'MF')
    peak=max(range(1950,2051),key=tot)
    def reach(th):
        for y in range(1950,2051):
            T=h[y]['M']+h[y]['F']
            if T[65:].sum()/T.sum()>=th: return y
    d=dict(i26); d['pop2050']=i50['pop']; d['p65_2050']=i50['p65']; d['median2050']=i50['median']
    d['peak_year']=peak; d['peak_pop']=tot(peak); d['aged14']=reach(0.07); d['aging14']=reach(0.14); d['super']=reach(0.20)
    d['growth']=(tot(2027)-tot(2026))/tot(2026)*100
    M=h[2026]['M'];F=h[2026]['F']
    d['women15_49']=F[15:50].sum()
    res[k]=d
    print(k, c['name'],'pop %.1fM'%(d['pop']/1e6),'births %.0fk'%(d['births']/1e3),'deaths %.0fk'%(d['deaths']/1e3),'nat %.2f%%'%(d['nat']/d['pop']*100),
      'CBR %.1f CDR %.1f'%(d['crude_birth'],d['crude_death']),'med %.0f'%d['median'],
      '0-14 %.1f 15-64 %.1f 65+ %.1f 75+ %.1f 85+ %.1f'%(d['p0_14']*100,d['p15_64']*100,d['p65']*100,d['p75']*100,d['p85']*100),
      'OADR %.0f TDR %.0f'%(d['oadr']*100,d['tdr']*100),'e0 %.1f'%d['e0'],
      '| 2050 pop %.1fM 65+ %.1f%% med %.0f'%(d['pop2050']/1e6,d['p65_2050']*100,d['median2050']),
      '| peak',d['peak_year'],'%.1fM'%(d['peak_pop']/1e6),'| 7%%:%s 14%%:%s 20%%:%s'%(d['aged14'],d['aging14'],d['super']))
json.dump({k:{kk:float(vv) for kk,vv in v.items()} for k,v in res.items()},open('indicators_2026.json','w'),ensure_ascii=False,indent=1)
