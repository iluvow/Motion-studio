import copy, json, numpy as np
from demo import *
from cfg2 import CFG
C=CFG  # 규슈·시코쿠 붕괴 설정은 cfg2.py에 통합됨
out={}
for key in ['korea','south','north','kyushu','shikoku']:
    h,f=simulate(C[key]); s={k:[] for k in ['pop','births','deaths','tfr','e0','p014','p65','median','oadr']}; pyr={}
    for y in range(1950,2051):
        i=indicators(h,f,y)
        s['pop'].append(round(i['pop']/1e4)); s['births'].append(round(i['births']/1e3,1)); s['deaths'].append(round(i['deaths']/1e3,1))
        s['tfr'].append(round(f[y]['tfr'],2)); s['e0'].append(round(f[y]['e0'],1))
        s['p014'].append(round(i['p0_14']*100,1)); s['p65'].append(round(i['p65']*100,1)); s['median'].append(round(i['median'],1)); s['oadr'].append(round(i['oadr']*100,1))
        if y%5==0:
            M=h[y]['M'];F=h[y]['F']
            g=lambda a:[round(float(a[j:j+5].sum())/1e3) for j in range(0,100,5)]+[round(float(a[100:].sum())/1e3)]
            pyr[y]=[g(M),g(F)]
    out[key]=dict(s=s,pyr=pyr)
    print(key, s['pop'][76], s['tfr'][76], s['p65'][76], s['pop'][100])
json.dump(out,open(__import__('os').environ.get('OUT','../atlas/data.json'),'w'),separators=(',',':'))
