import json,re,sys,difflib,subprocess,numpy as np
from scipy.signal import stft,find_peaks
S='/tmp/claude-0/-home-user-Motion-studio/a8f210b5-b8df-5bc6-a547-fd662a597189/scratchpad'
lines=[tuple(x.strip() for x in l.rstrip('\n').split('|',1)) for l in open(S+'/bitter/lyrics.txt',encoding='utf8') if '|' in l][:14]
def toks(s): return s.split()
norm=lambda w: re.sub(r"[^a-z0-9']",'',w.lower())
V=json.load(open(S+'/bitter/vocal_onsets.json')); on=np.array(V['on'])
snap=lambda t,r=0.1: float(on[np.argmin(np.abs(on-t))]) if np.abs(on-t).min()<=r else t
# --- 벌스 1~4줄: 받아쓰기 단어 시각을 가사 토큰에 DP 정렬
W=[w for w in json.load(open(S+'/bitter/words_whisper2.json')) if w[1]<14.6]
wt=[(norm(w),s,e) for w,s,e,p in W]
lt=[(i,j,w,norm(w)) for i in range(4) for j,w in enumerate(toks(lines[i][0]))]
n,m=len(lt),len(wt); G=-0.7; D=np.zeros((n+1,m+1)); P=np.zeros((n+1,m+1),int)
for i in range(1,n+1): D[i,0]=i*G; P[i,0]=1
for j in range(1,m+1): D[0,j]=j*G; P[0,j]=2
sim=lambda a,b: 1 if a==b else difflib.SequenceMatcher(None,a,b).ratio()
for i in range(1,n+1):
    for j in range(1,m+1):
        o=[(D[i-1,j-1]+(sim(lt[i-1][3],wt[j-1][0])-0.45)*3,0),(D[i-1,j]+G,1),(D[i,j-1]+G,2)]; D[i,j],P[i,j]=max(o)
i,j=n,m; match={}
while i>0 or j>0:
    p=P[i,j]
    if i>0 and j>0 and p==0:
        if sim(lt[i-1][3],wt[j-1][0])>=0.5: match[i-1]=j-1
        i-=1;j-=1
    elif i>0 and (j==0 or p==1): i-=1
    else: j-=1
T=[None]*n
for k,v in match.items(): T[k]=wt[v][1]
idx=[k for k in range(n) if T[k] is not None]
for a,b in zip(idx,idx[1:]):
    g=b-a-1
    for q in range(g): T[a+1+q]=snap(T[a]+(T[b]-T[a])*(q+1)/(g+1))
tok=[{'line':lt[k][0],'w':lt[k][2],'t':round(T[k],3)} for k in range(n)]
print('verse matched %d/%d'%(len(match),n))
# --- 5줄 (받아쓰기 실패 → 구간 내 균등 배치 + 보컬 시작점 스냅), 6줄 (스펙트로그램에서 확인한 17.45 / 17.8)
for q,(w,t) in enumerate(zip(toks(lines[4][0]),[15.0,15.45,15.85,16.1,16.3])): tok.append({'line':4,'w':w,'t':round(snap(t,0.1),3)})
for w,t in zip(toks(lines[5][0]),[17.45,17.8]): tok.append({'line':5,'w':w,'t':t})
# --- 후렴 7~14줄: 같은 가사 줄에서 일치한 보컬 위치(박 단위)를 8박 격자에 배치
B=0.5185; L=8*B; T0=18.75
pos={ 7:[1.52,2.38,3.39,4.56,5.42,5.87],
      8:[1.45,3.38,3.90,4.85,6.78,7.42],
      9:[1.38,2.38,3.40,4.55],10:[1.44,3.17,4.58,7.43],
     11:[1.38,2.38,3.40,4.55],12:[1.45,3.38,3.90,4.85,6.78,7.42],
     13:[1.38,2.38,3.40,4.55],14:[1.44,3.17,4.58,7.43]}
for li in range(6,14):
    a=T0+(li-6)*L; ws=toks(lines[li][0]); assert len(ws)==len(pos[li+1]),(li,ws)
    for w,b in zip(ws,pos[li+1]): tok.append({'line':li,'w':w,'t':round(snap(a+b*B,0.09),3)})
tok.sort(key=lambda o:(o['line'],o['t']))
# 줄 안에서 시각이 단조 증가하도록
for k in range(1,len(tok)):
    if tok[k]['line']==tok[k-1]['line'] and tok[k]['t']<=tok[k-1]['t']: tok[k]['t']=round(tok[k-1]['t']+0.08,3)
# --- 이벤트 (러시아어 곡과 같은 방식: 영어 누적 + 한국어 어절 누적, 극성 반전 최소 0.24초)
by={}
for o in tok: by.setdefault(o['line'],[]).append(o)
ev=[];last=-9
def push(t,kind,**kw):
    global last
    f=(t-last)>=0.24 or kind=='giant'
    if f: last=t
    ev.append({'t':round(t,3),'kind':kind,'flip':bool(f),**kw})
clean=lambda w: re.sub(r"[,]$","",w).lower()
push(by[0][0]['t'],'giant',ru=clean(by[0][0]['w']))
for li in sorted(by):
    tk=by[li]; kc=lines[li][1].split(); nr,nk=len(tk),len(kc); at={}
    for k in range(nk): at.setdefault(min(nr-1,int(k*nr/nk)),[]).append(kc[k])
    cum=[]
    for i,o in enumerate(tk):
        cum+=at.get(i,[]); push(o['t'],'small',ru=' '.join(clean(x['w']) for x in tk[:i+1]),ko=' '.join(cum))
ev[1]['t']=round(ev[0]['t']+0.1,3); ev[1]['flip']=False
for k in range(2,len(ev)):
    if ev[k]['t']<=ev[k-1]['t']: ev[k]['t']=round(ev[k-1]['t']+0.03,3)
json.dump({'duration':54.0,'events':ev},open('src/strobe_bitter.json','w'),ensure_ascii=False,indent=0)
print(len(ev),'events')
E2=ev+[{'t':54.0}]
for a,b in zip(ev,E2[1:]): print(f"{a['t']:6.2f} {b['t']-a['t']:4.2f}s {a['ru']:44}|{a.get('ko')}")
# --- 킥 (악기 스템 저역) → 흰 배경 밝기 펄스
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
inst=load(S+'/bitter/sep/htdemucs/full44/no_vocals.wav'); f,t,Z=stft(inst,fs=16000,nperseg=512,noverlap=512-80)
b=(f>=30)&(f<=110); e=np.convolve(np.abs(Z[b]).sum(axis=0),np.ones(3)/3,'same'); fl=np.maximum(0,np.diff(e))
pk,_=find_peaks(fl,height=np.percentile(fl[int(18.5/0.005):],85),distance=int(0.2/0.005))
json.dump({'kicks':[round(float(x),3) for x in t[1:][pk]]},open('src/kicks_bitter.json','w'))
