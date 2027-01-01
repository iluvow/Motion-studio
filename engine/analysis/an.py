import json,numpy as np,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,ax=plt.subplots(5,3,figsize=(20,16),sharex='col')
for j,n in enumerate(('ref','old','now')):
    D=json.load(open(n+'.json'));fps=D['fps'];A=np.array([o[:8] if o and o[8]>.5 else [np.nan]*8 for o in D['O']],float);t=np.arange(len(A))/fps
    ok=~np.isnan(A[:,0]);A=np.array([np.interp(t,t[ok],A[ok,k]) for k in range(8)]).T.reshape(-1,4,2)
    C=A.mean(1);top=A[:,1]-A[:,0];bot=A[:,2]-A[:,3];lf=A[:,3]-A[:,0];rt=A[:,2]-A[:,1]
    w=(np.hypot(*top.T)+np.hypot(*bot.T))/2;h=(np.hypot(*lf.T)+np.hypot(*rt.T))/2
    roll=np.degrees(np.arctan2(*(top+bot).T[::-1]));yaw=100*(np.hypot(*rt.T)/np.hypot(*lf.T)-1);pit=100*(np.hypot(*bot.T)/np.hypot(*top.T)-1)
    S=dict(x=C[:,0]/7.68,y=C[:,1]/5.76,크기=100*np.sqrt(w*h)/np.median(np.sqrt(w*h)),좌우각=yaw,기울기=roll)
    print(f'== {n} {len(t)/fps:.1f}s 추적 {ok.mean()*100:.0f}%')
    for i,(k,v) in enumerate(S.items()):
        ax[i,j].plot(t,v-np.median(v),lw=1.2);ax[i,j].set_title(n+' '+'x% y% size% yaw roll'.split()[i]);ax[i,j].grid()
        d=v-v.mean();F=np.abs(np.fft.rfft(d*np.hanning(len(d)),8192))**2;f=np.fft.rfftfreq(8192,1/fps)
        tot=F[(f>.1)].sum();sh=[F[(f>=a)&(f<b)].sum()/tot*100 for a,b in((.1,.5),(.5,1),(1,2),(2,15))]
        pk=[];G=F.copy()
        for _ in range(4):
            q=np.argmax(np.where(f>.1,G,0));pk.append((round(f[q],2),round(float(np.sqrt(G[q]/F[f>.1].max())),2)));G[(abs(f-f[q])<.18)]=0
        g=np.gradient(v,1/fps);ac=np.gradient(g,1/fps);rev=(np.diff(np.sign(np.convolve(g,np.ones(5)/5,'same')))!=0).sum()/(len(v)/fps)
        print(f'  {k:<4} 폭 {np.percentile(v,98)-np.percentile(v,2):5.2f} 속도 {np.abs(g).mean():5.1f}/s 방향전환 {rev:.1f}회/s | 대역 <.5Hz {sh[0]:.0f}% .5-1 {sh[1]:.0f}% 1-2 {sh[2]:.0f}% >2 {sh[3]:.1f}% | 주파수 {pk}')
plt.tight_layout();plt.savefig('an.png',dpi=70)
