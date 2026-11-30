import sys,subprocess,numpy as np,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.signal import stft,find_peaks
files=sys.argv[2:]; out=sys.argv[1]; T0,T1=float(0),12.0
fig,axs=plt.subplots(len(files),1,figsize=(16,3*len(files)))
for ax,f in zip(axs,files):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-t',str(T1),'-vf','fps=30,scale=72:128','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    fr=np.frombuffer(raw,np.uint8).reshape(-1,128,72).astype(float)
    d=np.abs(np.diff(fr,axis=0)).mean(axis=(1,2)); t=np.arange(1,len(fr))/30
    wav=subprocess.run(['ffmpeg','-v','error','-i',f,'-t',str(T1),'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout
    y=np.frombuffer(wav,np.float32); fq,tt,Z=stft(y,fs=22050,nperseg=1024,noverlap=1024-256)
    S=np.log1p(np.abs(Z)*50); band=(fq>250)&(fq<4000)
    ax.imshow(S[fq<6000],origin='lower',aspect='auto',extent=[tt[0],tt[-1],0,6000],cmap='magma')
    ax2=ax.twinx(); ax2.plot(t,d,color='cyan',lw=1.2); ax2.set_ylim(0,max(d.max(),1)*1.1)
    pk,_=find_peaks(d,height=max(3,np.median(d)*3),distance=3)
    for p in pk: ax.axvline(t[p],color='lime',lw=0.8,alpha=0.7)
    ax.set_xlim(0,T1); ax.set_xticks(np.arange(0,T1,0.5)); ax.set_title(f.split('/')[-1][:40],fontsize=9)
plt.tight_layout(); plt.savefig(out,dpi=70)
