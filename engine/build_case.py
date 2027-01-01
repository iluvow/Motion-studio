import cv2,numpy as np
a=cv2.imread('../works/case_avg.png');W,H=1200,1104
M=cv2.getPerspectiveTransform(np.float32([[97,157],[1799,74],[1799,1787],[88,1715]]),np.float32([[0,0],[W,0],[W,H],[0,H]]))
c=cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC)
b=cv2.GaussianBlur(c,(0,0),1.6);c=np.clip(c*1.5-b*.5,0,255).astype(np.float32)
G=c[...,1]; s=lambda x,l,h:(lambda t:t*t*(3-2*t))(np.clip((x-l)/(h-l),0,1))
al=s(G,68,150)
fr=np.zeros((H,W),np.float32);fr[:]=1;fr[int(.062*H):int(.945*H),int(.108*W):int(.956*W)]=0
fr=cv2.GaussianBlur(fr,(0,0),2); al=np.maximum(al,fr)
gray=c.mean(2,keepdims=True); col=gray*.75+c*.25; col=np.clip(col*1.04,0,255)   # 배경 붉은기 제거
inner=(1-fr)[...,None]; col=col*(1-inner)+np.clip(gray*1.1+20,0,255)*inner
cv2.imwrite('cd/rim.png',np.dstack([col,al*255]).astype(np.uint8))
# 바닥판: 옅은 어두운 보랏빛 유리
base=np.zeros((H,W,4),np.uint8);base[...]=(44,24,34,150);base[:6]=0
cv2.imwrite('cd/case.png',base)
