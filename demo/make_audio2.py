# 스트로브 시안용 원본 트랙 (100 BPM, 16.5s). strobe.json 의 이벤트 시각에 맞춰 합성.
import numpy as np, wave, json, sys
from numpy.fft import rfft, irfft, rfftfreq
SR=44100; BEAT=0.6
SRC,WAV,KJ=(sys.argv[1:4] if len(sys.argv)>=4 else ('src/strobe.json','public/track2.wav','src/kicks2.json'))
S=json.load(open(SRC)); DUR=S['duration']; ev=S['events']
N=int(SR*DUR); L=np.zeros(N); rng=np.random.default_rng(5)
def ta(d): return np.arange(int(SR*d))/SR
def add(sig,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if 0<=i<N: L[i:j]+=g*sig[:j-i]
def midi(n): return 440*2**((n-69)/12)
def pluck(f,d=0.9):
    t=ta(d); s=sum((1/h**1.3)*np.sin(2*np.pi*f*h*t)*np.exp(-t*(3.5+h*2.4)) for h in range(1,7)); return s*np.minimum(1,t/0.004)*0.5
def kick():
    t=ta(0.4); f=48+110*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)
def clap():
    t=ta(0.22); n=rng.standard_normal(len(t)); S_=rfft(n); f=rfftfreq(len(n),1/SR); S_[(f<900)|(f>7000)]=0; n=irfft(S_,len(n))
    env=sum(np.exp(-np.maximum(t-o,0)*65)*(t>=o) for o in (0,0.01,0.02))*0.4+np.exp(-t*24)*0.5; return n*env*0.9
def hat(op=False):
    t=ta(0.16 if op else 0.05); n=np.diff(rng.standard_normal(len(t)),prepend=0); return n*np.exp(-t*(20 if op else 95))*0.25
def bass(f,d):
    t=ta(d); return (np.sin(2*np.pi*f*t)+0.25*np.sin(4*np.pi*f*t))*np.minimum(1,t/0.01)*np.minimum(1,(d-t)/0.02)*0.55
def pad(ns,d):
    t=ta(d); s=0
    for n in ns:
        for det in (-0.07,0,0.07): s=s+np.sin(2*np.pi*midi(n)*(1+det*0.01)*t)
    return s*np.minimum(1,t/0.2)*np.minimum(1,(d-t)/0.3)*0.04
notes_t=[e['t'] for e in ev if e['kind']=='note']
def in_break(t): return any(0<=t-n<0.6 for n in notes_t)
mel=[64,67,69,72,69,67,64,62,64,67,71,67,64,62,60,62]
k=0
for e in ev:                       # 가사 이벤트마다 음 하나 (싱크 기준)
    if e['kind'] in ('small','big'):
        add(pluck(midi(mel[k%len(mel)]),0.8),e['t'],0.5); k+=1
# 간주: 0.3초마다 아르페지오(♪ 구간 = 멜로디만)
for n0 in notes_t:
    for q in range(2):
        add(pluck(midi([69,72,76,72,69,67][(int((n0*10))//6*2+q)%6]),0.5),n0+q*0.3,0.55)
chords=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]
for b in range(int(DUR/2.4)+1): add(pad(chords[b%4],2.4),b*2.4,0.9)
kicks=[]; t=0.6
while t<DUR-0.05:
    if not in_break(t):
        add(kick(),t,0.95); kicks.append(round(t,3))
        if round((t-0.6)/BEAT)%2==1: add(clap(),t,0.7)
        add(hat(),t+0.3,0.8)
        b=int((t)//2.4)%4; add(bass(midi([33,29,24,31][b]+12),BEAT*0.9),t,0.9)
    else:
        add(hat(),t,0.5); add(hat(),t+0.3,0.5)
    t+=BEAT
add(np.diff(rng.standard_normal(int(SR*0.6)),prepend=0)*(ta(0.6)/0.6)**2*0.5,0.0,0.7)        # 인트로 라이저
add(rng.standard_normal(int(SR*0.8))*np.exp(-ta(0.8)*6)*0.4,0.6,0.7)                       # 첫 단어 임팩트
add(np.sin(2*np.pi*(40+60*np.exp(-ta(0.7)*20)).cumsum()/SR)*np.exp(-ta(0.7)*5),0.6,0.8)
duck=np.ones(N)
for kk in kicks:
    i=int(kk*SR); m=min(N,i+int(0.22*SR)); x=np.arange(m-i)/SR; duck[i:m]=np.minimum(duck[i:m],1-0.5*np.exp(-x*14))
L*=0.6+0.4*duck
out=L.copy()
for d,g in ((0.083,0.25),(0.137,0.2),(0.211,0.14)):
    kk=int(d*SR); out[kk:]+=L[:-kk]*g
out=np.tanh(out*1.3); out/=np.abs(out).max(); out*=0.89
f=int(0.03*SR); out[-f:]*=np.linspace(1,0,f)
with wave.open(WAV,'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
json.dump({'kicks':kicks},open(KJ,'w')); print('ok',len(kicks),'kicks')
