# Renders the six viewing tools (rim + glass reflections, clear in the middle) from height fields.
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G
OUT='assets/img/'  # run from the project folder
K=2.0            # render px per unit
W,H=1240,780     # units, glass box is 1000x540 in the middle
w,h=int(W*K),int(H*K)
X,Y=np.meshgrid((np.arange(w)+.5)/K-W/2,(np.arange(h)+.5)/K-H/2)
rng=np.random.default_rng(4)
def noise(s):n=G(rng.standard_normal((h,w)),s*K);return n/n.std()
N1,N2,N8=noise(.45),noise(1.2),noise(9)
hexc=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)])/255.
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
circ=lambda x,y,r:np.hypot(X-x,Y-y)-r
def box(x,y,a,b,r):
    qx,qy=np.abs(X-x)-a+r,np.abs(Y-y)-b+r
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
smin=lambda a,b,k:(lambda q:np.minimum(a,b)-q*q*k/4)(np.maximum(k-np.abs(a-b),0)/k)
RGB=np.zeros((h,w,3));A=np.zeros((h,w))
def reset():
    global RGB,A;RGB=np.zeros((h,w,3));A=np.zeros((h,w))
def over(c,a):
    global RGB,A
    a=np.clip(a,0,1);na=a+A*(1-a);RGB=(c*a[...,None]+RGB*(A*(1-a))[...,None])/np.maximum(na,1e-6)[...,None];A=na
def shade(z,col,spec=.35,p=30,amb=.34,env=.25,metal=0,tex=0,tn=None):
    """light the height field z (units): a soft box upper left, a weak warm one lower right"""
    if tex:z=z+tex*(N1 if tn is None else tn)
    gy,gx=np.gradient(z,1/K);n=np.dstack([-gx,-gy,np.ones_like(z)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    def L(v):v=np.array(v,float);return v/np.linalg.norm(v)
    k1,k2=L((-.5,-.72,.6)),L((.7,.6,.35));d1=np.clip(n@k1,0,1);d2=np.clip(n@k2,0,1)
    hv=lambda k:np.clip(n@L(k+np.array([0,0,1.])),0,1)
    col=hexc(col) if isinstance(col,str) else col
    out=col*(amb+.95*d1+.22*d2)[...,None]
    s=spec*hv(k1)**p+spec*.35*hv(k2)**p
    # studio reflection: bright band above, dark horizon
    r=2*n[...,2:3]*n-np.array([0,0,1.]);e=ss(-.2,.75,-r[...,1])*.8+ss(.35,.8,-r[...,0])*.5+ss(.55,.95,r[...,1])*.25
    tint=col*1.5 if metal else np.ones(3)
    return np.clip(out+(s[...,None]+env*e[...,None])*tint,0,1)
def edge(sd,s=.6):return ss(s,-s,sd)          # soft coverage inside sd<0
def drop(sd,blur,op,dx=0,dy=0):                  # contact shadow of a shape
    m=edge(sd);m=np.roll(G(m,blur*K),(int(dy*K),int(dx*K)),(0,1));over(np.zeros(3),m*op)
def ring(s,a,b,z,col,**k):                       # band a<s<b following the glass edge, z in band-units t -1..1
    t=(s-(a+b)/2)/((b-a)/2);zz=z(np.clip(t,-1,1))*(b-a)/2
    over(shade(zz,col,**k),edge(np.maximum(a-s,s-b)))
dome=lambda t:np.sqrt(np.clip(1-t*t,0,1))
flat=lambda t:np.minimum(1,(1-np.abs(t))*5)**.5*.35
def glass(s,tint='#4bbebb',sheen=.2,blobs=()):
    global A;A=A*(1-edge(s+1));ins=-s
    over(np.zeros(3),np.where(s<1.5,(.78*np.exp(-np.maximum(ins,0)/11)+.34*np.exp(-np.maximum(ins,0)/46)),0)*edge(s,1.5))   # the glass sits deep
    for cx,cy,r in blobs:
        d=np.hypot(X-cx,Y-cy);inr=edge(s+16,3)*(1-edge(np.minimum.reduce([np.hypot(X-a,Y-b)-q for a,b,q in blobs if (a,b)!=(cx,cy)]),30)*.0 if len(blobs)>1 else 1)*ss(0,90,np.abs(X))
        # crescent: inside this circle, outside one pushed down and right
        c=ss(r-22,r-30,d)*ss(r-22,r+4,np.hypot(X-cx-18,Y-cy-24))*ss(.9,-.2,(X-cx)/r*.8+(Y-cy)/r)
        over(np.ones(3),np.clip(c,0,1)*sheen*inr)
        c2=ss(r-26,r-32,d)*ss(r-44,r-20,np.hypot(X-cx+14,Y-cy+18))*ss(.2,1.1,(X-cx)/r*.7+(Y-cy)/r*.8)
        over(hexc(tint),np.clip(c2,0,1)*.26*inr)
def save(n,q=80):
    im=Image.fromarray((np.dstack([RGB,A])*255+.5).clip(0,255).astype('uint8'),'RGBA').resize((1860,1170),Image.LANCZOS)
    im.save(OUT+f'view-{n}.webp',quality=q,alpha_quality=88,method=6);print(n,im.size)

def binoculars():
    reset();D=230;r=270;s=np.minimum(circ(-D,0,r),circ(D,0,r))
    body=smin(s-76,box(0,-236,150,100,40),60);body=smin(body,box(0,186,96,70,22),46)
    body=np.maximum(body,-Y-362)
    drop(body,16,.55,0,14)
    zb=np.clip(-body,0,30);zb=30*np.sqrt(np.clip(1-(1-zb/30)**2,0,1))
    over(shade(zb,'#2f3534',spec=.12,p=14,env=.07,tex=.26,tn=N2),edge(body))
    # smooth shoulders round each eyepiece, then the hinge bridge
    ring(s,44,62,lambda t:-dome(t)*.5,'#1b1d1f',spec=.2,env=.08)
    br=box(0,-240,104,78,24);drop(np.maximum(br,-s+50),5,.6,0,4)
    over(shade(np.clip(-br,0,9),'#2c3031',spec=.3,env=.14,tex=.12),edge(np.maximum(br,50-s)))
    pin=circ(0,206,24);drop(np.maximum(pin,50-s),5,.6,0,4);over(shade(22*dome(np.clip(1+pin/24,0,1))*.5,'#8d9498',spec=.8,p=50,env=.5,metal=1),edge(np.maximum(pin,50-s)))
    over(np.zeros(3),edge(box(0,206,13,2.6,1))*.75)
    # eyecups: folded rubber
    drop(np.maximum(s-50,-s),7,.75,2,7)
    ring(s,0,52,lambda t:dome(t)*.85-.10*np.exp(-((t-.42)/.07)**2)-.07*np.exp(-((t-.68)/.05)**2),'#1e1f22',spec=.34,p=14,env=.2,tex=.045)
    ring(s,-5,5,lambda t:dome(t)*.9,'#7d858b',spec=.9,p=60,env=.6,metal=1)
    glass(s+3,blobs=((-D,0,r),(D,0,r)),sheen=.42);save('binoculars')
    # focus wheel: knurled disc seen from the end
    reset();rr=np.hypot(X,Y);th=np.arctan2(Y,X);R=150;kn=R+5.5*np.tanh(2.2*np.cos(th*34))
    sd=rr-kn;drop(sd,9,.6,0,0)
    z=20*dome(np.clip((rr-112)/48,-0,1))+3*np.cos(th*34)*ss(112,132,rr)
    over(shade(z,'#26272b',spec=.5,p=18,env=.34,tex=.08),edge(sd))
    c=rr-104;zc=9*np.minimum(1,np.clip(-c,0,12)/12)+.25*np.sin(rr*1.9);over(shade(zc,'#f36c21',spec=.6,p=34,env=.22),edge(c))
    c=rr-40;over(shade(8*dome(np.clip(rr/40,0,1)),'#9aa1a6',spec=.9,p=60,env=.5,metal=1),edge(c))
    tri=np.maximum(np.abs(X)*1.7+Y+60,-Y-92);over(np.ones(3),edge(tri)*.95)
    im=Image.fromarray((np.dstack([RGB,A])*255+.5).clip(0,255).astype('uint8'),'RGBA');cx,cy=w//2,h//2;m=int(176*K)
    im.crop((cx-m,cy-m,cx+m,cy+m)).resize((400,400),Image.LANCZOS).save(OUT+'view-wheel.webp',quality=90,method=6)

def mask():
    reset();b=box(0,0,500,270,200);nose=circ(0,330,118);k=70
    s=-smin(-b,nose,k)*1.0
    s=np.maximum(b,-nose)+np.maximum(k-np.abs(b+nose),0)**2/(4*k)
    for sx in(-1,1):
        st=box(sx*572,-10,44,46,12);drop(st,8,.5,0,8);over(shade(np.clip(-st,0,7)+.9*np.sin(X*.55),'#25262a',spec=.3,env=.16,tex=.08),edge(st))
        bk=box(sx*572,-10,18,62,12);drop(bk,5,.6,0,4);over(shade(np.clip(-bk,0,9),'#f2e60a',spec=.5,env=.12),edge(bk))
    sk=s-74;drop(sk,16,.5,0,14)
    ring(s,20,74,lambda t:dome(t*.5+.5)*.9+.05*np.cos(t*14),'#26272b',spec=.5,p=18,env=.34,tex=.05)
    drop(np.maximum(s-40,-s),6,.55,0,4)
    ring(s,0,38,lambda t:np.minimum(1,(1-np.abs(t))*2.6)**.6*.55,'#ffe500',spec=.55,p=40,env=.12,amb=.42)
    ring(s,-6,4,lambda t:dome(t),'#1d1e21',spec=.5,env=.3)
    for x,y in((-330,-289),(330,-289),(-330,289),(330,289)):
        q=circ(x,y,9);over(shade(8*dome(np.clip(1+q/9,0,1)),'#8d9498',spec=.9,p=60,env=.5,metal=1),edge(q));over(np.zeros(3),edge(box(x,y,6,1.3,.5))*.7)
    glass(s+3,blobs=((-280,30,285),(280,30,285)),sheen=.2)
    # a few drops of water on the glass
    for x,y,r in((-428,120,9),(-396,168,6),(-446,74,5),(404,-150,8),(436,-104,5.5),(372,-196,4.5),(-60,-232,5),(246,232,7)):
        q=circ(x,y,r);over(np.zeros(3),edge(q,1.4)*np.clip(.1+.45*ss(r*.3,r,np.hypot(X-x+1,Y-y+2)),0,.5));over(np.ones(3),edge(circ(x-r*.3,y-r*.4,r*.28),.8)*.95);over(np.ones(3),edge(np.maximum(q+1,-circ(x-r*.25,y-r*.3,r*.95)))*.5)
    save('mask')

def porthole():
    reset();s=box(0,0,500,270,262)
    for y in(-96,96):
        hg=box(-584,y,30,34,8);drop(hg,6,.5,0,6);over(shade(16*dome(np.clip(np.abs(Y-y)/34,0,1)),'#b98b46',spec=.9,p=40,env=.4,metal=1,tex=.05),edge(hg))
    sc=box(594,0,30,26,12);drop(sc,6,.5,0,6);over(shade(14*dome(np.clip(np.abs(Y)/26,0,1))+1.2*np.sin(X*.9),'#b98b46',spec=.9,p=40,env=.4,metal=1),edge(sc))
    drop(s-84,16,.55,0,14)
    ring(s,0,84,lambda t:np.minimum(1,(1-np.abs(t))*6)**.6*.24+.03*np.exp(-((t+.5)/.06)**2)*-3+.018*N8*.12,'#a8793a',spec=.6,p=26,env=.34,metal=1,tex=.05,tn=N2)
    ring(s,0,24,lambda t:dome(t)*.8,'#bd8d48',spec=.9,p=40,env=.5,metal=1)
    ring(s,-8,3,lambda t:dome(t),'#1d1e21',spec=.4,env=.25)
    pts=[(x,sy*(270+53)) for x in(-190,0,190) for sy in(-1,1)]+[(sx*(238+np.cos(a)*(262+53)),np.sin(a)*(262+53)) for sx in(-1,1) for a in(-.98,-.36,.36,.98)]
    for x,y in pts:
        q=circ(x,y,14);drop(q,3,.7,1,3);over(shade(13*dome(np.clip(1+q/14,0,1)),'#c0924e',spec=.9,p=40,env=.5,metal=1),edge(q));a=(x*7+y*3)%3;u=(X-x)*np.cos(a)+(Y-y)*np.sin(a);v=-(X-x)*np.sin(a)+(Y-y)*np.cos(a);over(np.array([.2,.13,.04]),edge(np.maximum(np.abs(v)-1.5,np.abs(u)-10))*.85)
    glass(s+3,blobs=((-238,0,262),(238,0,262)),sheen=.24);save('porthole')

def viewfinder():
    reset();s=box(0,0,500,270,26);o=box(0,0,590,360,96)
    drop(o,16,.55,0,14)
    f=np.minimum(-o,s)                                 # soft cup between outer edge and eyepiece
    z=26*dome(np.clip(1-(-o)/34,0,1))-.0*f;z=z+2.6*np.exp(-((s-46)/5)**2)*-1
    over(shade(z,'#2a2b2f',spec=.42,p=16,env=.28,tex=.10),edge(np.maximum(o,-s)))
    ring(s,0,26,lambda t:(t+1)*.42,'#17181a',spec=.35,env=.2)
    ring(s,-3,4,lambda t:dome(t),'#6b7278',spec=.8,env=.5,metal=1)
    glass(s+2)
    wh=np.ones(3);b=lambda x,y,a,c:edge(box(x,y,a,c,.6))
    m=np.zeros((h,w))
    for sx in(-1,1):
        for sy in(-1,1):
            m=np.maximum(m,b(sx*(430-27),sy*212,28,1.7));m=np.maximum(m,b(sx*430,sy*(212-27),1.7,28))
    over(wh,m*.92)
    save('viewfinder')

def window():
    reset();cs=(0,);hw=500
    s=np.minimum.reduce([box(c,0,hw,270,150) for c in cs]);o=box(0,0,592,362,150)
    drop(o,18,.5,0,14)
    z=14*np.sqrt(np.clip(1-(1-np.clip(-o,0,16)/16)**2,0,1))
    over(shade(z,'#c9500f',spec=.35,p=24,env=.14,amb=.34,tex=.06),edge(np.maximum(o,-s)))
    drop(np.maximum(s-31,-s),5,.22,0,3)
    ring(s,0,30,lambda t:np.minimum(1,(1-np.abs(t))*2)**.6*.4,'#e0601a',spec=.4,env=.14,amb=.36)
    ring(s,-14,2,lambda t:t*.8,'#26272b',spec=.3,env=.2,amb=.3)
    for c in cs:                                        # blind, pushed up at a different height in each window
        d=np.maximum(box(c,0,hw-14,256,138),Y+270-44);over(shade(np.clip(-d,0,3)+.35*np.sin(Y*.7),'#d5d8df',spec=.1,env=.02),edge(d));over(np.zeros(3),np.where(d>0,np.exp(-np.clip(d,0,99)/7)*.35,0)*edge(box(c,0,hw-14,256,138)))
        g=np.maximum(box(c,-270+44-9,30,3.4,3),0*X-1);over(np.full(3,.62),edge(g)*.8)
    glass(s+15,blobs=tuple((c,10,290) for c in()),sheen=.1)
    for c in cs:
        l=np.abs((X-c)*.82+(Y)*.57+20)-34;over(np.ones(3),edge(l,3)*.10*edge(box(c,0,hw-16,254,120),2));l=np.abs((X-c)*.82+(Y)*.57-42)-9;over(np.ones(3),edge(l,3)*.10*edge(box(c,0,hw-16,254,120),2))
    save('window')

def cup():
    """golf: the world seen out of the hole, turf and a ball on the edge"""
    reset();e=np.hypot(X/500,Y/270);s=(e-1)*np.hypot(X,Y)/np.maximum(e,1e-3)*0+(e-1)*270*np.sqrt(1+ .9*(X/500)**2/np.maximum(e,1e-3)**2)
    S=2;im=Image.new('RGBA',(int(W*S),int(H*S)));d=ImageDraw.Draw(im);r=np.random.default_rng(9)
    pal=[(38,74,30),(52,96,36),(70,120,42),(92,146,52),(124,172,66),(154,194,84)]
    n=52000;rad=1.01+np.abs(r.normal(0,.085,n));rad=np.minimum(rad,1.22-r.random(n)*.03);order=np.argsort(-rad)
    for lay in(0,1):
        for i in(order if lay==0 else order[::3]):
            a=r.uniform(0,2*np.pi);q=rad[i];x,y=np.cos(a)*(500*1.0+(q-1)*470),np.sin(a)*(270+(q-1)*440)
            L=r.uniform(9,22)*(1 if lay else .8);lean=r.normal(0,.35);ux,uy=np.cos(a)*.75+lean,np.sin(a)*.75-.55;m=np.hypot(ux,uy)+1e-6;ux,uy=ux/m,uy/m
            c=pal[min(5,max(0,int(r.normal(2.1+lay*1.1-.6*np.sin(a),1.1))))]
            p=lambda t,o:((x+ux*L*t+W/2-uy*o)*S,(y+uy*L*t+H/2+ux*o)*S)
            d.polygon([p(0,1.5),p(0,-1.5),p(1,0)],fill=c+(255,))
    T=np.asarray(im.resize((w,h),Image.LANCZOS),float)/255
    g=T[...,3];m=np.roll(G(g,14*K),int(12*K),0);over(np.zeros(3),m*.5)
    over(T[...,:3],g*edge(-s,1))
    ring(s,-16,6,lambda t:-t*.8,'#f4f5f8',spec=.2,env=.02,amb=.42);over(np.zeros(3),edge(np.maximum(s-18,-s))*.0)
    over(np.zeros(3),np.where(s>4,np.exp(-np.clip(s-4,0,99)/7)*.5,0)*g)
    glass(s+17,sheen=0)
    b=Image.open(OUT+'do-ball.webp').convert('RGBA');z=int(128*K);b=b.resize((z,int(z*b.height/b.width)),Image.LANCZOS)
    bx,by=int((W/2+452)*K-z/2),int((H/2+214)*K-z/2);sh=circ(452,226,60);over(np.zeros(3),np.roll(G(edge(sh),8*K),(int(8*K),int(6*K)),(0,1))*.55*np.maximum(g,0))
    c=np.zeros((h,w,4));c[by:by+b.height,bx:bx+z]=np.asarray(b,float)/255;over(c[...,:3],c[...,3]);save('cup',70)

for n in sys.argv[1:] or['binoculars','mask','porthole','viewfinder','window','cup']:globals()[n]()
