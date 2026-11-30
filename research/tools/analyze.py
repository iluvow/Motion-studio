import sys,json,subprocess,numpy as np,os,librosa
f=sys.argv[1]; name=os.path.basename(f)[:-4]
pr=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',f],capture_output=True,text=True).stdout)
vs=[s for s in pr['streams'] if s['codec_type']=='video'][0]
W,H=int(vs['width']),int(vs['height']); num,den=map(int,vs['r_frame_rate'].split('/')); fps=num/den
dur=float(pr['format']['duration'])
# frames at 15fps, 72x128 rgb
w,h=72,128
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps=15,scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,h,w,3).astype(np.float32)
diff=np.abs(np.diff(fr,axis=0)).mean(axis=(1,2,3))  # per step
t=np.arange(1,len(fr))/15
# visual events: peaks above adaptive threshold
thr=max(8,np.median(diff)*3)
ev=[t[i] for i in range(1,len(diff)-1) if diff[i]>thr and diff[i]>=diff[i-1] and diff[i]>=diff[i+1]]
hard=[t[i] for i in range(len(diff)) if diff[i]>40]
gray=fr.mean(axis=3)
bright=gray.mean()/255
mx=fr.max(axis=3);mn=fr.min(axis=3);sat=((mx-mn)/(mx+1e-6)).mean()
loopsim=1-np.abs(fr[0]-fr[-1]).mean()/255
first_motion=float(diff[:15].mean()) if len(diff)>15 else None
# audio
has_audio=any(s['codec_type']=='audio' for s in pr['streams'])
A={}
if has_audio:
    wav=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout
    y=np.frombuffer(wav,np.float32)
    if len(y)>22050:
        from scipy.signal import find_peaks,stft
        sr=22050;hop=512
        _,_,Z=stft(y,fs=sr,nperseg=2048,noverlap=2048-hop); S=np.log1p(np.abs(Z)*100)
        env=np.maximum(0,np.diff(S,axis=1)).sum(axis=0); env=env/(env.max()+1e-9); et=np.arange(len(env))*hop/sr
        pk,_=find_peaks(env,height=np.median(env)+0.5*env.std(),distance=int(0.08*sr/hop)); onsets=et[pk]
        ac=np.correlate(env-env.mean(),env-env.mean(),'full')[len(env)-1:]
        lags=np.arange(len(ac))*hop/sr; m=(lags>=60/200)&(lags<=60/70)
        period=lags[m][np.argmax(ac[m])]; tempo=60/period
        best=-1
        for ph in np.arange(0,period,hop/sr):
            g=np.arange(ph,et[-1],period); sc=env[np.clip((g*sr/hop).astype(int),0,len(env)-1)].sum()
            if sc>best: best=sc;beats=g
        rms=np.sqrt(np.convolve(y**2,np.ones(hop)/hop,'same'))[::hop]; rt=np.arange(len(rms))*hop/sr
        A=dict(tempo=float(np.atleast_1d(tempo)[0]),nbeats=len(beats),
            rms_first05=float(rms[rt<0.5].mean()/(rms.mean()+1e-9)),
            silence_lead=float(rt[np.argmax(rms>0.1*rms.max())]))
        def near(evs,ref,tol):
            if not evs or len(ref)==0: return None
            return float(np.mean([np.min(np.abs(np.array(ref)-e))<=tol for e in evs]))
        A['ev_on_onset']=near(ev,onsets,0.05)
        A['ev_on_beat']=near(ev,beats,0.067)
        # random baseline
        rng=np.random.default_rng(0); rnd=list(rng.uniform(0,dur,200))
        A['rand_on_onset']=near(rnd,onsets,0.05)
        A['rand_on_beat']=near(rnd,beats,0.067)
        A['beats']=[round(b,2) for b in beats]
res=dict(name=name,W=W,H=H,fps=round(fps,2),dur=round(dur,2),n_events=len(ev),events_per_s=round(len(ev)/dur,2),
 first_event=round(ev[0],2) if ev else None,events=[round(e,2) for e in ev],n_hard=len(hard),
 bright=round(float(bright),3),sat=round(float(sat),3),loopsim=round(float(loopsim),3),first1s_motion=first_motion,
 mean_diff=round(float(diff.mean()),2),**A)
json.dump(res,open(f'ana/{name}.json','w'))
# contact sheet
times=[0,0.2,0.4,0.6,0.8,1.0,1.5,2.0,2.5,3.0]+list(np.arange(4,dur,max(1.0,(dur-4)/14)))
times=[x for x in times if x<dur-0.05][:24]
os.makedirs('sheets',exist_ok=True); tmp=f'./tmpf_{name}'; os.makedirs(tmp,exist_ok=True)
for i,x in enumerate(times):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(x),'-i',f,'-frames:v','1','-vf',f"scale=200:356:force_original_aspect_ratio=decrease,pad=200:356:(ow-iw)/2:(oh-ih)/2,drawtext=text='{x:.1f}s':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black",f'{tmp}/{i:02d}.jpg'])
n=len(times); cols=8; rows=(n+cols-1)//cols
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{tmp}/%02d.jpg','-vf',f'tile={cols}x{rows}:padding=2','-frames:v','1',f'sheets/{name}.jpg'])
subprocess.run(['rm','-rf',tmp])
print(name,'ok')
