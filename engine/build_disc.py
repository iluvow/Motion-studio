import cv2,numpy as np,sys
src,out=sys.argv[1:3];im=cv2.imread(src);h,w=im.shape[:2];s=min(h,w);im=im[(h-s)//2:(h+s)//2,(w-s)//2:(w+s)//2]
N=1200;im=cv2.resize(im,(N,N),interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(im,(0,0),2.2);im=cv2.addWeighted(im,1.45,b,-.45,0).astype(np.float32)
y,x=np.mgrid[:N,:N]-(N-1)/2;r=np.hypot(x,y)/(N/2);t=np.arctan2(y,x);cl=lambda v:np.clip(v,0,1);e=1.6/N*2
sh=.5+.5*np.cos(2*t+.9);sh=sh**6;im=im*(1-.10*(1-sh))[...,None]+255*.13*(sh*cl((r-.2)*3))[...,None]   # 디스크 광택
ring=cl((.285-r)/e);hub=np.dstack([np.full((N,N),v,np.float32) for v in (176,172,170)])*(.82+.3*sh)[...,None]
im=im*(1-ring*.82)[...,None]+hub*(ring*.82)[...,None]
for q,wd,v in ((.285,.006,235),(.225,.004,110),(.985,.010,225),(.962,.003,120)):
    g=np.exp(-((r-q)/wd)**2)[...,None]*.7;im=im*(1-g)+v*g
al=cl((.995-r)/e)*cl((r-.125)/e)*(1-.45*cl((.215-r)/e))
cv2.imwrite(out,np.dstack([im.clip(0,255),al*255]).astype(np.uint8))
