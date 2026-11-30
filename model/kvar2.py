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
    print(name,'pop %.1fM'%(i['pop']/1e6),'births %.0fk deaths %.0fk'%(i['births']/1e3,i['deaths']/1e3),'med %.0f'%i['median'],'0-14 %.1f 15-64 %.1f 65+ %.1f OADR %.0f'%(i['p0_14']*100,i['p15_64']*100,i['p65']*100,i['oadr']*100),'peak',peak,'%.1fM'%(tot(peak)/1e6),'2050 %.1fM 65+ %.1f'%(tot(2050)/1e6,i50['p65']*100),'14%%:%s 20%%:%s'%(reach(0.14),reach(0.20)),'pop1975 %.1f 2000 %.1f'%(tot(1975)/1e6,tot(2000)/1e6))
M={(1965,1985):-25000,(1990,2026):150000}
T1={1950:6.4,1955:6.3,1960:6.0,1965:5.4,1970:4.4,1975:3.2,1980:2.09,1990:1.55,2000:1.17,2010:1.26,2020:1.35,2026:1.41}
T2={1950:6.2,1955:6.0,1960:5.6,1965:5.0,1970:4.0,1975:3.0,1980:2.09,1990:1.55,2000:1.17,2010:1.26,2020:1.35,2026:1.41}
run('A 현실형 초기출산율(1960 6.0)',tfr=T1,r0=0.022,mig=M)
run('B 완화형(1960 5.6)',tfr=T2,r0=0.021,mig=M)
run('C A+이민 기존',tfr=T1,r0=0.022,mig={(1965,1985):-25000,(2000,2026):60000})
