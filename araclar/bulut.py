# Kümülüs bulutları: yüzlerce kürenin birleşik yüzeyi, soldan üstten ışıklı. R: ışık, A: örtme. 3 bulut alt alta.
# python3 araclar/bulut.py [çıktı]  (pip install numpy scipy pillow)
import numpy as np, sys
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates
rs=np.random.RandomState(11); S=2; W,H=768*S,256*S
def gur(w,h,f,seed):
    r=np.random.RandomState(seed); o=np.zeros((h,w),np.float32); a=1
    for k in range(5):
        n=r.rand(int(h/f)+3,int(w/f)+3).astype(np.float32); y,x=np.mgrid[0:h,0:w].astype(np.float32)/f; o+=a*(map_coordinates(n,[y,x],order=3)-.5); a*=.52; f/=2.1
    return o
def bulut(tohum,kume):
    r=np.random.RandomState(tohum); Z=np.full((H,W),-1e9,np.float32); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    wx=gur(W,H,46*S,tohum+1)*20*S; wy=gur(W,H,46*S,tohum+2)*16*S; X=xx+wx; Y=yy+wy; taban=H*.8
    top=[]
    for (cx,gen,yuk,n) in kume:
        for i in range(n):
            u=r.normal(0,.42); u=np.clip(u,-1,1); t=r.rand()**.7; hh=yuk*(1-abs(u)**1.7); y=taban-t*hh*H; rad=(.055+.075*r.rand())*H*(1.25-.5*t)*(1-.45*abs(u)); top.append((cx*W+u*gen*W,y,rad,r.normal(0,.05)*H))
    for cx,cy,rad,z in top:
        x0,x1=int(max(0,cx-rad-40*S)),int(min(W,cx+rad+40*S)); y0,y1=int(max(0,cy-rad-40*S)),int(min(H,cy+rad+40*S))
        d=(X[y0:y1,x0:x1]-cx)**2+(Y[y0:y1,x0:x1]-cy)**2; h=np.where(d<rad*rad,z+np.sqrt(np.maximum(rad*rad-d,0)),-1e9); Z[y0:y1,x0:x1]=np.maximum(Z[y0:y1,x0:x1],h)
    a=(Z>-1e8).astype(np.float32); alt=1-1/(1+np.exp(-(yy-taban+gur(W,H,60*S,tohum+5)*14*S)/(5*S))); a*=alt
    Zf=np.where(Z>-1e8,Z,Z[Z>-1e8].min()); Zs=gaussian_filter(Zf,4.5*S)+gur(W,H,30*S,tohum+3)*7*S; Zb=gaussian_filter(Zf,13*S)
    gy,gx=np.gradient(Zs*.42+Zb*.62); n=1/np.sqrt(gx*gx+gy*gy+1); isik=(gx*.55+gy*.62+.55)*n  # sol üst
    kovuk=np.clip((Zs-gaussian_filter(Zs,14*S))/(16*S)+.5,0,1); dik=np.clip((taban-yy)/(H*.62),0,1)
    L=(.42+.58*np.clip(isik*1.15,0,1))*(.8+.2*gaussian_filter(kovuk,2*S))*(.62+.38*np.clip(dik*1.25,0,1)**.8); L=np.clip(gaussian_filter(L,1.2*S)*1.1,0,1); L=np.clip((L-.2)/.72,0,1)
    kn=gur(W,H,18*S,tohum+7); a=np.clip((gaussian_filter(a,3.2*S)+kn*.22-.3)/.5,0,1); a=gaussian_filter(a*a*(3-2*a),.8*S); return L,a
P=[bulut(3,[(.5,.3,.62,130),(.3,.2,.34,60),(.72,.2,.4,70)]),bulut(8,[(.4,.26,.42,90),(.66,.24,.5,90),(.82,.12,.22,30)]),bulut(21,[(.5,.4,.24,110),(.34,.16,.3,40)])]
L=np.concatenate([p[0] for p in P]); A=np.concatenate([p[1] for p in P]); L=np.where(A>.02,L,.75)
im=Image.merge('LA',[Image.fromarray((x*255).astype(np.uint8)) for x in (L,A)]).resize((W//S,3*H//S),Image.LANCZOS)
im.convert('RGBA').save(sys.argv[1] if len(sys.argv)>1 else 'assets/img/bulut.webp',quality=45,alpha_quality=45,method=6)
