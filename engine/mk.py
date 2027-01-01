import json,numpy as np,librosa
o=json.load(open('sync.json'));cam=json.load(open('../engine/loop.json'))
y,sr=librosa.load('full.wav',sr=22050);r=librosa.feature.rms(y=y,hop_length=220,frame_length=1024)[0];lo,hi=np.percentile(r,[10,99]);env=[round(float(np.clip((v-lo*.6)/(hi-lo*.6),0,1)),3) for v in r[:4420]]
base=dict(E=43.8,TW=560,AMP=.7,KFS=50,CAM=cam,BG=[['#5a1a20',330,160,760],['#34407a',1180,250,720],['#6e3a2c',930,700,560],['#1c2a22',190,980,700],['#2a1f47',1300,1000,620]])
V={'1':dict(EN=['Inter',800,-.035],KO=['Noto Sans KR',700,-.02],FMAX=84,SW=[9.50,18.38,27.20,34.62]),'2':dict(EN=['Anton',400,0],KO=['Black Han Sans',400,0],FMAX=100,LE=1.16)}
F='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@600;800&family=Anton&family=Black+Han+Sans&family=Noto+Sans+KR:wght@700&display=block">'
P=open('../engine/page.html',encoding='utf-8').read().replace('<!--FONT-->',F)
for k,v in V.items():
    open(f'data{k}.js','w').write('window.KD='+json.dumps(o,ensure_ascii=False)+';window.ENVD='+json.dumps(env)+';window.CFG='+json.dumps({**base,**v},ensure_ascii=False)+';')
    open(f'g{k}.html','w',encoding='utf-8').write(P.replace('data.js',f'data{k}.js'))
