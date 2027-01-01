import librosa,sys,json
from faster_whisper import WhisperModel
T="Throwing knife, like, pick your fight. Pussy boy, I wanna see my bride. I feel like Xzibit 'cause I pimp my ride. MP5 like scatter. Blunts just leaves me staggered. Got 12 on me. Grapple tape on my SMG."
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=2)
src,tag,r=sys.argv[1],sys.argv[2],float(sys.argv[3]);y,_=librosa.load(src,sr=16000)
if r!=1:y=librosa.effects.time_stretch(y,rate=r)
s,_=m.transcribe(y,language='en',word_timestamps=True,condition_on_previous_text=False,initial_prompt=T)
W=[[w.word.strip(),round(w.start*r,2),round(w.end*r,2)] for q in s for w in q.words];json.dump(W,open(f'asr_{tag}.json','w'));print('DONE',len(W))
