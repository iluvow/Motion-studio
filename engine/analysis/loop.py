import json,numpy as np
def par(n,off=(0,0)):
    D=json.load(open(n+'.json'));f=D['fps'];A=np.array([o[:8] if o and o[8]>.5 else [np.nan]*8 for o in D['O']],float)
    print(n,len(A),'유효',(~np.isnan(A[:,0])).mean());i=np.arange(len(A));ok=~np.isnan(A[:,0]);A=np.array([np.interp(i,i[ok],A[ok,k]) for k in range(8)]).T.reshape(-1,4,2)+np.array(off)
    top=A[:,1]-A[:,0];bot=A[:,2]-A[:,3];lf=A[:,3]-A[:,0];rt=A[:,2]-A[:,1];n_=lambda v:np.hypot(*v.T)
    s=np.sqrt((n_(top)+n_(bot))*(n_(lf)+n_(rt)))/2;C=A.mean(1)
    return f,np.array([C[:,0]/7.68,C[:,1]/5.76,np.log(s/np.median(s)),np.degrees(np.arctan2(*(top+bot).T[::-1]))]).T
f,P=par('ref');t=np.arange(len(P))/f
best=None
for T in np.arange(2.7,3.2,.005):
    w=2*np.pi/T;B=np.column_stack([np.ones_like(t)]+[g(w*k*t) for k in range(1,6) for g in(np.cos,np.sin)])
    c,_,_,_=np.linalg.lstsq(B,P,rcond=None);R=P-B@c;e=((R/P.std(0))**2).mean()
    if best is None or e<best[0]:best=(e,T,c,R)
e,T,c,R=best;print('주기 %.3f초, 설명력 %.0f%%'%(T,100*(1-e)),'잔차',R.std(0).round(3))
d=P-c[0];S=d[:,2];print('화면 중앙 기준 줌으로 설명되는 x:',np.corrcoef(d[:,0],S)[0,1].round(2),'기울기',np.polyfit(S,d[:,0],1)[0].round(1),' y-기울기(roll) 상관',np.corrcoef(d[:,1],d[:,3])[0,1].round(2),np.polyfit(d[:,3],d[:,1],1)[0].round(2))
json.dump(dict(T=T,c=c[1:].tolist()),open('loop.json','w'))
_,X=par('txt',(0,60));_,C=par('cdx',(390,60));m=min(len(X),len(C))
for n,A in(('가사',X[:m]),('CD',C[:m])): print(n,'폭 x %.1f y %.1f 크기 %.1f%% 기울기 %.1f'%tuple((np.percentile(A,97,axis=0)-np.percentile(A,3,axis=0))*[1,1,100,1]))
for k,n in enumerate('x y 크기 기울기'.split()):
    a,b=X[:m,k]-X[:m,k].mean(),C[:m,k]-C[:m,k].mean();L=[np.corrcoef(a[max(0,l):m+min(0,l)],b[max(0,-l):m-max(0,l)])[0,1] for l in range(-20,21)];q=int(np.argmax(np.abs(L)));print(' 가사-CD',n,'동시상관 %.2f, 최대 %.2f @ %.2f초'%(L[20],L[q],(q-20)/30))
# 카메라 곡선 저장 (CD 4고조파, 가사는 한 바퀴뿐이라 3고조파)
def fit(t,P,K):
    w=2*np.pi/T;B=np.column_stack([np.ones_like(t)]+[g(w*k*t) for k in range(1,K+1) for g in(np.cos,np.sin)])
    L=np.diag([0]+[.02*k*k for k in range(1,K+1) for _ in(0,1)])*len(t)**.5;return np.linalg.lstsq(np.vstack([B,L]),np.vstack([P,np.zeros((len(L),4))]),rcond=None)[0][1:]
cd=fit(t+2,P,4);tx=fit(np.arange(len(X))/30+10.3,X,3)
json.dump(dict(cd=cd.round(5).tolist(),tx=tx.round(5).tolist()),open('../engine/loop.json','w'));print('저장')
