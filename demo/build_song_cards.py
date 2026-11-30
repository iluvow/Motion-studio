# 7~14줄을 '카드' 단위로 재구성: A(후렴) → B(문장) → C(3박 펀치), 3초 주기 고정
import json
A=json.load(open('src/song_aligned.json')); T=A['tokens']
for o in T:   # 세 번째 хоп 보정(반복 간격 + 보컬 온셋)
    if o['line']==9 and o['w'].lower()=='хоп' and o['t']>=17.9: o['t']=17.71
for k in range(1,len(T)):
    if T[k]['t']-T[k-1]['t']<0.07: T[k]['t']=round(T[k-1]['t']+0.07,3)
by={}
for o in T: by.setdefault(o['line'],[]).append(o)
old=json.load(open('src/strobe_song.json'))
HOOK_START=by[6][0]['t']               # 7줄 'И' 부터 카드 시작
ev=[e for e in old['events'] if e['t']<HOOK_START and e['kind']!='card']
W=lambda toks:[{'w':o['w'],'t':o['t']} for o in toks]
pairs=[(6,7,'와 너 다리','진짜 예쁘다'),(8,9,'와 가슴','장난 아니네'),(10,11,'엉덩이 좀','흔들어 봐'),(12,13,'그래도 걔가 그렇게 좋다며','그래 알았어')]
for hl,ll,koB,koC in pairs:
    h=[o for o in by[hl] if o['w'].lower()!='и']
    start=by[hl][0]['t'] if hl==6 else h[0]['t']
    ev.append({'t':round(start,3),'kind':'card','style':'A','words':[{'w':o['w'].upper(),'t':o['t']} for o in h],'ko':'걔 남친 진짜 찌질해'})
    line=by[ll]; pre=line[:-3]; rep=line[-3:]
    ev.append({'t':round(pre[0]['t'],3),'kind':'card','style':'B','words':W(pre),'ko':koB})
    ev.append({'t':round(rep[0]['t'],3),'kind':'card','style':'C','words':[{'w':o['w'].upper(),'t':o['t']} for o in rep],'ko':koC})
old['events']=ev
json.dump(old,open('src/strobe_song.json','w'),ensure_ascii=False,indent=0)
E2=ev+[{'t':old['duration']}]
for a,b in zip(ev,E2[1:]):
    if a['kind']=='card': print(f"{a['t']:6.2f} {b['t']-a['t']:4.2f}s {a['style']} {' '.join(w['w'] for w in a['words']):28} | {a['ko']}")
