# 원본 데모 트랙 합성 (120 BPM, 15초). 가사 타이밍과 같은 표를 공유한다.
import numpy as np, wave, json
SR=44100; BPM=120; BEAT=60/BPM; DUR=15.0
N=int(SR*DUR); L=np.zeros(N)
def t_arr(d): return np.arange(int(SR*d))/SR
def add(sig,t0,gain=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if i<N: L[i:j]+=gain*sig[:j-i]
def midi(n): return 440*2**((n-69)/12)
def pluck(f,d=1.2):
    t=t_arr(d); s=sum((1/h**1.3)*np.sin(2*np.pi*f*h*t)*np.exp(-t*(3+h*2.2)) for h in range(1,7))
    s*=np.minimum(1,t/0.004); return s*0.5
def kick():
    t=t_arr(0.45); f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*1.0+ (np.random.randn(len(t))*np.exp(-t*90)*0.15)
def clap():
    t=t_arr(0.25); n=np.random.randn(len(t)); env=np.exp(-t*28)+0.7*np.exp(-((t-0.012)%0.02)*0)*0
    env=sum(np.exp(-np.maximum(t-o,0)*60)*(t>=o) for o in (0,0.01,0.02))*0.4+np.exp(-t*22)*0.5
    from numpy.fft import rfft,irfft
    S=rfft(n); f=np.fft.rfftfreq(len(n),1/SR); S[(f<900)|(f>7000)]=0
    return irfft(S,len(n))*env*0.9
def hat(op=False):
    t=t_arr(0.18 if op else 0.05); n=np.random.randn(len(t)); n=np.diff(n,prepend=0)
    return n*np.exp(-t*(18 if op else 90))*0.25
def bass(f,d):
    t=t_arr(d); s=np.sin(2*np.pi*f*t)+0.25*np.sin(2*np.pi*2*f*t); return s*np.minimum(1,t/0.01)*np.minimum(1,(d-t)/0.02)*0.55
def pad(notes,d):
    t=t_arr(d); s=0
    for n in notes:
        for det in (-0.07,0,0.07): s=s+np.sin(2*np.pi*midi(n)*(1+det*0.01)*t)
    return s*np.minimum(1,t/0.25)*np.minimum(1,(d-t)/0.3)*0.04
# --- 가사 타이밍 (초) — 영상 쪽과 동일 JSON 사용
lines=json.load(open('src/lyrics.json'))
scale=[57,60,64,67,69,72,76]  # A minor pentatonic
words=[w for l in lines for w in l['words']]
rng=np.random.default_rng(3)
for k,w in enumerate(words):
    n=[64,67,69,67,72,69,67,64,67,64,69,72,76,72,69,67,64,67,69,72,76,79,76,72,69,67,64][k%27]
    add(pluck(midi(n),1.6 if w['t']<4 else 0.7),w['t'],0.55 if w['t']<4 else 0.4)
# 코드 패드 (마디 2초)
chords=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]
for b in range(int(DUR/2)):
    add(pad([n+0 for n in chords[b%4]],2.0),b*2.0,1.0 if b>=2 else 0.8)
# 드롭 4.0~14.0
D0,D1=4.0,14.0
kicks=[]
t=D0
while t<D1-1e-6:
    add(kick(),t,0.9); kicks.append(round(t,3)); t+=BEAT
for i in range(int((D1-D0)/BEAT)):
    tt=D0+i*BEAT
    if i%2==1: add(clap(),tt,0.7)
    add(hat(),tt+BEAT/2,0.8)
    if i%4==3: add(hat(True),tt+BEAT*0.75,0.7)
root=[33,29,24,31]  # A1 F1 C1 G1
for b in range(2,7):
    r=midi(root[b%4]+12)
    for q in range(4): add(bass(r,BEAT*0.9),b*2.0+q*BEAT,0.9)
# 라이저 3.0~4.0 + 임팩트
n=np.random.randn(int(SR*1.0)); tt=t_arr(1.0); n=np.diff(n,prepend=0); add(n*(tt**2)*0.5,3.0,0.7)
add(np.random.randn(int(SR*1.2))*np.exp(-t_arr(1.2)*5)*0.4,D0,0.7)
# 사이드체인 덕킹
duck=np.ones(N)
for k in kicks:
    i=int(k*SR); m=min(N,i+int(0.25*SR)); x=np.arange(m-i)/SR; duck[i:m]=np.minimum(duck[i:m],1-0.55*np.exp(-x*14))
# (덕킹은 킥 제외한 합산에 적용하기 어려우므로 전체에 약하게)
L*=0.6+0.4*duck
# 간단 리버브(피드백 딜레이)
out=L.copy()
for d,g in ((0.083,0.28),(0.137,0.22),(0.211,0.16)):
    k=int(d*SR); out[k:]+=L[:-k]*g
out=np.tanh(out*1.3); out/=np.abs(out).max(); out*=0.89
# 마지막 0.05s 페이드 (루프 클릭 방지)
f=int(0.03*SR); out[-f:]*=np.linspace(1,0,f)
pcm=(out*32767).astype(np.int16)
with wave.open('public/track.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
json.dump({'kicks':kicks,'bpm':BPM,'duration':DUR},open('src/beats.json','w'))
print('ok',len(words),'words')
