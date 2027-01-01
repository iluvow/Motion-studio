import torch,librosa,torchaudio,json
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
torch.set_num_threads(4);N='facebook/wav2vec2-large-960h-lv60-self'
P=Wav2Vec2Processor.from_pretrained(N);M=Wav2Vec2ForCTC.from_pretrained(N).eval();V=P.tokenizer.get_vocab();BL=P.tokenizer.pad_token_id;SEP=V['|']
A={k:librosa.load(f,sr=16000)[0] for k,f in (('v','sep/htdemucs/full/vocals.wav'),('m','full.wav'))}
L=[(0,2.1,'throwing knife like pick your fight'),(1.9,3.85,'pussy boy i wanna see my bride'),(3.6,5.7,"i feel like xzibit cause i pimp my ride"),(5.4,7.8,'yeah bitch just want you to pick up your side'),(7.4,9.5,'thoughts contrived yeah baby'),(9.1,12.4,'i can never do right in your mind'),(12.1,15.3,"it's just so hard to stay attached to this world"),(15,16.8,'love you like matter'),(16.4,18.3,'m p five like scatter'),(18,20,'blunts just leaves me staggered'),(19.8,21.1,'got twelve on me'),(20.7,21.95,"won't let me be"),(21.6,23.5,'got gummy worms stuck in my teeth'),(23.2,25.2,"i seen her face i'm that o g"),(25,26.9,'grapple tape on my s m g'),(26.6,28.9,"talk talk talk but you won't beat me"),(28.5,30.3,'cover fire'),(29.9,32,'i need a rumor'),(31.5,33.6,"i'm just cooler"),(33.2,34.8,'all right i g'),(34.5,38,'i had a had a hard workout today but'),(37.2,40.3,"i'll see y'all later"),(39.5,44.8,"what's up boy")]
for n,(a,b,t) in enumerate(L):
    ws=t.upper().split()
    for k,r in (('v',1.),('v',.75),('m',1.)):
        x=A[k][int(a*16000):int(b*16000)]
        if r!=1:x=librosa.effects.time_stretch(x,rate=r)
        with torch.no_grad():em=torch.log_softmax(M(P(x,sampling_rate=16000,return_tensors='pt').input_values).logits,-1)
        ids=[];own=[]
        for wi,w in enumerate(ws):
            for ci,ch in enumerate(w):ids.append(V[ch]);own.append((wi,ci))
            if wi<len(ws)-1:ids.append(SEP);own.append(None)
        p,s=torchaudio.functional.forced_align(em,torch.tensor([ids]),blank=BL);sp=torchaudio.functional.merge_tokens(p[0],s[0].exp(),blank=BL);sec=len(x)/16000/em.shape[1]*r
        print('##',n+1,k,r,round(float(s.mean()),2),' '.join(ws[o[0]]+f'@{a+z.start*sec:.2f}' for z,o in zip(sp,own) if o and o[1]==0),flush=True)
