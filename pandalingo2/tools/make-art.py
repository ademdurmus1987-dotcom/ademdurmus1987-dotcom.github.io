# Kelime resimlerinden türetilen tekil resimler (art/train, beak, tall, short). Çalıştırma: python3 tools/make-art.py
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art','')
OUT=sys.argv[1] if len(sys.argv)>1 else A
def cell(n,i,k=2):
    im=Image.open(A+n+'.webp').convert('RGBA');s=im.width//4;c=im.crop(((i%4)*s,(i//4)*s,(i%4+1)*s,(i//4+1)*s));return c.resize((s*k,s*k),Image.LANCZOS)
def hsv(im):
    a=np.asarray(im).astype(float);h=np.asarray(im.convert('RGB').convert('HSV')).astype(float);return a,h[...,0]*360/255,h[...,1]/255,h[...,2]/255
def back(H,S,V,al):
    x=np.stack([(H%360)*255/360,np.clip(S,0,1)*255,np.clip(V,0,1)*255],-1).round().astype('uint8')
    r=np.asarray(Image.fromarray(x,'HSV').convert('RGB'));return Image.fromarray(np.dstack([r,al.astype('uint8')]),'RGBA')
def soft(m,r=1.2): return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def mixim(a,b,m): # a → b, maske kadar
    a=np.asarray(a).astype(float);b=np.asarray(b).astype(float);o=a*(1-m[...,None])+b*m[...,None];o[...,3]=a[...,3];return Image.fromarray(o.round().astype('uint8'),'RGBA')
# 1) kırmızı tren: mavi gövde ve tekerlekler kırmızı
t=cell('play',1);a,H,S,V=hsv(t);m=((H>78)&(H<345)&(S>.12)).astype(float)
red=back(np.full_like(H,354.),np.clip(S*.95,0,1),np.clip(V*1.02,0,1),a[...,3]);mixim(t,red,soft(m,1)).save(OUT+'train.webp',quality=90,method=6)
# 2) sarı gaga, yeşil papağan
b=cell('neighbors',11);a,H,S,V=hsv(b);h,w=H.shape;yy,xx=np.mgrid[0:h,0:w];X=xx/w*400;Y=yy/h*400
GP=[(258,33),(330,28),(372,40),(400,76),(400,178),(372,168),(316,141),(314,160),(285,161),(251,149),(241,108),(247,92),(252,60)]
G=Image.new('L',(w,h),0);ImageDraw.Draw(G).polygon([(x/400*w,y/400*h) for x,y in GP],fill=255);G=np.asarray(G)>0
beak=(G&(H>14)&(H<62)&(S>.12)&(V>.45)).astype(float)
feet=(X>126)&(Y>300)&(H<40)
eye=((X-224)**2+(Y-74)**2<20**2)|((Y<48)&(X>185)&(X<235)&(V<.62))
body=((H>=20)&(H<78)&(S>.13)&~feet&~eye&~G).astype(float)
g=back(np.clip(H,40,60)*.55+78,S*.88,V*.84,a[...,3]);y=back(np.clip(H*.35+38,44,54),S*.96,np.clip(V*1.06,0,1),a[...,3])
o=mixim(b,g,soft(body,1));o=mixim(o,y,soft(beak,1.4));o.save(OUT+'beak.webp',quality=90,method=6)
# 3) uzun / kısa boylu: aynı resimde anlatılan renkli, diğeri soluk
f=cell('family',8);w,h=f.size;P=[(290,100),(289,131),(283,138),(268,140),(250,150),(240,160),(231,166),(224,180),(222,215),(217,235),(214,300),(220,330),(219,400),(400,400),(400,100)]
M=Image.new('L',(w*2,h*2),0);ImageDraw.Draw(M).polygon([(x/400*w*2,y/400*h*2) for x,y in P],fill=255);boy=np.asarray(M.resize((w,h),Image.LANCZOS)).astype(float)/255
a=np.asarray(f).astype(float);gr=(a[...,:3]@[.299,.587,.114])[...,None].repeat(3,-1)
for name,dim in (('tall',boy),('short',1-boy)):
    o=a.copy();o[...,:3]=a[...,:3]*(1-dim[...,None])+gr*dim[...,None];o[...,3]=a[...,3]*(1-dim*.7);Image.fromarray(o.round().astype('uint8'),'RGBA').save(OUT+name+'.webp',quality=90,method=6)
