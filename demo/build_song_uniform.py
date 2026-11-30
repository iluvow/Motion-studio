# 1~14줄 전부 동일한 방식: 러시아어 단어 누적 + 한국어 어절 누적, 극성 반전은 최소 0.24초 간격
import json
A=json.load(open('src/song_aligned.json')); T=A['tokens']; lines=A['lines']
for o in T:   # 세 번째 хоп 보정
    if o['line']==9 and o['w'].lower()=='хоп' and o['t']>=17.9: o['t']=17.71
for k in range(1,len(T)):
    if T[k]['t']-T[k-1]['t']<0.07: T[k]['t']=round(T[k-1]['t']+0.07,3)
by={}
for o in T: by.setdefault(o['line'],[]).append(o)
ev=[]; last_flip=-9
def push(t,kind,**kw):
    global last_flip
    flip=(t-last_flip)>=0.24 or kind=='giant'
    if flip: last_flip=t
    ev.append({'t':round(t,3),'kind':kind,'flip':bool(flip),**kw})
push(T[0]['t'],'giant',ru=T[0]['w'].lower())
for li,toks in sorted(by.items()):
    ruw=[o['w'].lower() for o in toks]; kch=lines[li][1].split(); nru,nko=len(toks),len(kch)
    at={}
    for k in range(nko): at.setdefault(min(nru-1,int(k*nru/nko)),[]).append(kch[k])
    cum=[]
    for i,o in enumerate(toks):
        cum+=at.get(i,[]); push(o['t'],'small',ru=' '.join(ruw[:i+1]),ko=' '.join(cum))
ev[1]['t']=round(ev[0]['t']+0.1,3); ev[1]['flip']=False
for k in range(2,len(ev)):
    if ev[k]['t']<=ev[k-1]['t']: ev[k]['t']=round(ev[k-1]['t']+0.03,3)
json.dump({'duration':23.97,'events':ev},open('src/strobe_song.json','w'),ensure_ascii=False,indent=0)
print(len(ev),'events, flips',sum(e['flip'] for e in ev))
E2=ev+[{'t':23.97}]
for a,b in zip(ev,E2[1:]):
    if a['t']>=11.4: print(f"{a['t']:6.2f} {b['t']-a['t']:4.2f}s {a['ru']:34}|{a['ko']}")
