# 케이스 틀만(디스크 제외) 호모그래피로 추적 → 네 꼭짓점 궤적 (768x576 기준)
import cv2,numpy as np,sys,json
name,path,a,b,rx0,ry0,rx1,ry1,cx,cy,rad=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:])
cv2.setNumThreads(1)
c=cv2.VideoCapture(path);fps=c.get(5);F=[]
k=0
while True:
    ok,f=c.read()
    if not ok or k/fps>=b:break
    if k/fps>=a:
        g=cv2.cvtColor(cv2.resize(f,(768,576),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)
        F.append(cv2.GaussianBlur(np.clip(g-cv2.GaussianBlur(g,(0,0),12),0,90),(0,0),1.6))
    k+=1
CX0=370;F=[f[60:520,CX0:] for f in F];rx0,rx1,cx=rx0-CX0,rx1-CX0,cx-CX0;ry0,ry1,cy=ry0-60,ry1-60,cy-60
T=F[0];H,W=T.shape
m=np.zeros((H,W),np.uint8);m[int(ry0):int(ry1),int(rx0):int(rx1)]=255;cv2.circle(m,(int(cx),int(cy)),int(rad),0,-1)
x0,y0,x1,y1=int(rx0),int(ry0),int(rx1),int(ry1)
q=np.float32([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]).reshape(-1,1,2);M=np.eye(3,dtype=np.float32);O=[];bad=0;crit=(3,18,1e-4)
for f in F:
    try:
        cc,M=cv2.findTransformECC(T,f,M.copy(),cv2.MOTION_HOMOGRAPHY,crit,m,1)
        O.append(cv2.perspectiveTransform(q,M).reshape(-1).round(3).tolist()+[round(float(cc),3)])
    except cv2.error: bad+=1;O.append(None)
json.dump(dict(fps=fps,q=q.reshape(-1).tolist(),O=O),open(name+'.json','w'));print(name,fps,len(F),'실패',bad,'일치도',np.median([o[-1] for o in O if o]))
