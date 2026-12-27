# Matières des combattants, toutes calculées : couleur (+ creux ou découpe dans l'alpha), relief (pente x, pente y, rugosité, 4e voie).
# Rugosité rangée en deux : 0..0,5 = matière ordinaire, 0,5..1 = métal. 4e voie : hauteur (matières répétées) ou masque de teinte (planche).
import numpy as np, cv2, cairocffi as cairo
from scipy.ndimage import gaussian_filter,map_coordinates
TAU=2*np.pi; N=512
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); mel=lambda a,b,t:a+(b-a)*t; lin=lambda c:np.asarray(c,float)**2.2; srgb=lambda c:np.clip(c,0,1)**(1/2.2)
def bruit(g,n=N,f0=2,pente=1.6,fmax=None,ani=(1,1),m=None): # bruit répétable, spectre en puissance
    r=np.random.default_rng(g); m=m or n; F=np.fft.fft2(r.normal(size=(m,n))); y=np.fft.fftfreq(m)*m*ani[1]; x=np.fft.fftfreq(n)*n*ani[0]; k=np.hypot(*np.meshgrid(x,y)); a=np.where(k<f0*.5,0,1/np.maximum(k,f0)**pente); 
    if fmax: a=a*np.exp(-(k/fmax)**2)
    b=np.fft.ifft2(F*a).real; b-=b.mean(); return b/b.std()
def pente(H,mm): # H en millimètres, mm : taille d'un point -> normale codée
    gx=(np.roll(H,1,1)-np.roll(H,-1,1))/(2*mm); gy=(np.roll(H,1,0)-np.roll(H,-1,0))/(2*mm); q=1/np.sqrt(gx*gx+gy*gy+1); return gx*q*.5+.5,gy*q*.5+.5
def creux(H,s=6): return np.clip(.5+(H-cv2.GaussianBlur(np.pad(H,32,mode='wrap').astype('f4'),(0,0),s)[32:-32,32:-32])/(H.std()*2.2+1e-6),0,1)
grille_=lambda n=N,m=None:np.meshgrid((np.arange(n)+.5)/n,(np.arange(m or n)+.5)/(m or n))
def fini(col,H,mm,ro,me=0,cav=None,ech=1.): # col linéaire
    nx,ny=pente(H*ech,mm); c=creux(H) if cav is None else cav; h=(H-H.min())/max(np.ptp(H),1e-6); ro=np.clip(np.broadcast_to(ro,H.shape),.02,.98)*.5; ro=np.where(np.broadcast_to(me,H.shape)>.5,ro+.5,np.minimum(ro,.495)); return np.dstack([srgb(col),np.broadcast_to(c,H.shape)]),np.dstack([nx,ny,ro,h])
def vor(g,n,cells,wrap=True): # cellules de cuir : distance au bord
    r=np.random.default_rng(g); P=(np.stack(np.meshgrid(np.arange(cells),np.arange(cells)),-1).reshape(-1,2)+r.random((cells*cells,2)))/cells; P=np.concatenate([P+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); from scipy.spatial import cKDTree; x,y=grille_(n); d,i=cKDTree(P).query(np.stack([x.ravel(),y.ravel()],1),k=2); return ((d[:,1]-d[:,0])*cells).reshape(n,n),i[:,0].reshape(n,n)%(cells*cells)
def griffures(n,g,nb,long=(20,120),ang=None,larg=(.5,1.3)): # rayures répétables
    r=np.random.default_rng(g); s=cairo.ImageSurface(cairo.FORMAT_A8,n,n); c=cairo.Context(s)
    for _ in range(nb):
        x,y=r.random(2)*n; a=r.random()*TAU if ang is None else ang+r.normal(0,.25); L=r.uniform(*long); c.set_line_width(r.uniform(*larg)); k=r.normal(0,.15)
        for dx in(-n,0,n):
            for dy in(-n,0,n):
                if -L<x+dx<n+L and -L<y+dy<n+L: c.set_source_rgba(0,0,0,r.uniform(.3,1)); c.move_to(x+dx,y+dy); c.curve_to(x+dx+np.cos(a)*L*.3,y+dy+np.sin(a)*L*.3,x+dx+np.cos(a+k)*L*.7,y+dy+np.sin(a+k)*L*.7,x+dx+np.cos(a+k)*L,y+dy+np.sin(a+k)*L); c.stroke()
    return np.frombuffer(s.get_data(),np.uint8).reshape(n,s.get_stride())[:,:n].astype(float)/255
def grain_cuir(g,n=N,cel=95): e,_=vor(g,n,cel); return sm(.0,.55,e)
C_CUIR=lin([.355,.225,.160])
def cuir(g=1,n=N): # cuir usé : grain, plis, rayures, parties lustrées
    gr=grain_cuir(g,n,110); a=bruit(g+1,n,2,1.7); b=bruit(g+2,n,5,1.9); pl=1-np.abs(bruit(g+3,n,4,1.9,60))*1.1; pl=np.clip(pl,0,1)**6; gf=griffures(n,g+4,46); H=.09*gr-.16*pl-.10*gf+.10*b; u=sm(-.2,1.8,a+.6*b); c=C_CUIR*np.ones((n,n,1)); c=c*(.62+.30*gr[...,None])*(1+.42*a[...,None]*.5)*(1-.45*pl[...,None]); c=mel(c,lin([.60,.41,.28]),(.40*u+.40*gf)[...,None]*.6); return c,H,np.clip(.60-.16*u+.08*pl,.3,.8)
def m_peau():
    r=np.random.default_rng(1); p=np.zeros((N,N)); k=r.integers(0,N,(5200,2)); np.add.at(p,(k[:,0],k[:,1]),r.uniform(.5,1,len(k))); p=cv2.GaussianBlur(np.pad(p,8,mode='wrap'),(0,0),1.25)[8:-8,8:-8]; e,_=vor(3,N,70); H=-.55*p+.05*sm(0,.4,e)+.035*bruit(4,N,20,1.2,140); t=bruit(5,N,2,1.6); c=np.ones((N,N,3))*.80; c*=1+.07*t[...,None]*np.array([.6,1.1,1.1]); c*=1-.35*np.clip(p,0,.5)[...,None]; return fini(c,H,.23,np.clip(.50+.05*bruit(6,N,6,1.2)-.05*p,.3,.8),cav=np.clip(1-.8*p,0,1))
def m_matelas():
    x,y=grille_(); w1,w2=bruit(11,N,2,2.2,12)*.010,bruit(12,N,2,2.2,12)*.010; a=(x+y+w1)*3; b=(x-y+w2)*3; da=np.abs((a%1)-.5)*2; db=np.abs((b%1)-.5)*2; ea,eb=1-da,1-db; bo=np.minimum(ea,eb) # 0 sur la couture
    cous=np.minimum(ea,eb)*N/3/2/1.414; pil=(1-(1-np.clip(bo,0,1))**2.6); c,H0,ro=cuir(21); an=np.arctan2(((b%1)-.5),((a%1)-.5)); ray=np.sin(an*13+bruit(13,N,3,2,20)*2.2)*np.exp(-bo*5)*sm(.02,.12,bo) # plis tirés par la couture
    pt=np.where(ea<eb,b,a)*26; pts=(np.abs((pt%1)-.5)<.33)&(cous<1.9); cr=np.exp(-(cous/2.6)**2); H=3.4*pil+.45*ray-1.1*cr+.55*pts+H0*1.4; noe=np.exp(-((((a%1)-.5)*0+np.hypot(np.minimum(a%1,1-a%1),np.minimum(b%1,1-b%1)))/.045)**2); H-=1.2*noe
    c=c*(.50+.62*sm(0,.5,bo))[...,None]*(1-.25*cr[...,None]); c=mel(c,lin([.58,.40,.28]),(.34*sm(.55,1,pil)*sm(-.4,1.2,bruit(14,N,3,1.6)))[...,None]); c=np.where(pts[...,None],lin([.40,.31,.22])*np.ones(3),c); return fini(c*1.02,H,.51,np.clip(ro-.05*pil+.1*cr,.3,.85),cav=np.clip(.30+.75*sm(0,.30,bo)-.12*(ray<-.4),0,1))
def m_cuir(): c,H,ro=cuir(31); return fini(c,H,.59,ro,ech=1.6)
def plait(s,t,om,A,h,o,nb=3): # entrelacs : s le long, t en travers ; renvoie hauteur 0..1, dedans, contour
    H=np.full(s.shape,-9.); Z=np.full(s.shape,-9.); D=np.zeros(s.shape,bool); L=[]
    for k in range(nb): p=s*om+TAU*k/nb; tk=A*np.sin(p); pe=A*om*np.cos(p); d=np.abs(t-tk)/np.sqrt(1+pe*pe); z=np.sin(2*p); L.append((d,z))
    for d,z in L: m=(d<h)&(z>Z); Z=np.where(m,z,Z); H=np.where(m,np.sqrt(np.clip(1-(d/h)**2*.75,0,1)),H); D|=d<h
    c=np.zeros(s.shape,bool)
    for d,z in L: c|=(d>=h)&(d<h+o)&(z>Z)
    D&=~c; return np.where(D,H,0),D,c
def m_sangle():
    x,y=grille_(); c,H0,ro=cuir(41); H=H0*1.5; b=(y*4)%1; k=np.floor(y*4).astype(int); me=np.zeros((N,N)); cav=np.ones((N,N)); mmx=.49; ed=np.minimum(b,1-b); bord=sm(.02,.12,ed); H+=1.3*bord; c=c*(.55+.55*sm(.02,.16,ed))[...,None]; usé=np.exp(-((ed-.10)/.035)**2)*sm(-.2,1.2,bruit(42,N,4,1.4)); c=mel(c,lin([.66,.47,.33]),(.45*usé)[...,None])
    # 0 : coutures au bord
    m=k==0; d=np.abs(ed-.20); st=(np.abs(((x*44)%1)-.5)<.31)&(d<.022); gr=np.exp(-(d/.035)**2); H=np.where(m,H-.7*gr+.75*st,H); c=np.where((m&st)[...,None],lin([.62,.50,.36]),np.where(m[...,None],c*(1-.35*gr)[...,None],c))
    # 1 : entrelacs repoussés dans le cuir
    m=k==1; h,D,co=plait(x*TAU,(b-.5),6,.17,.062,.022); bd=np.exp(-((np.abs(b-.5)-.33)/.022)**2); H=np.where(m,H*.6+1.35*h-.75*co-.4*(~D&(np.abs(b-.5)<.30))-.8*bd,H); c=np.where(m[...,None],c*(.55+.75*h-.25*co-.25*bd)[...,None],c)
    # 2 : rivets de fer entre deux rainures
    m=k==2; q=8; u=((x*q)%1-.5)/q*.25; v=(b-.5)*.0625*.80; r=np.hypot(u,v); riv=np.sqrt(np.clip(1-(r/.0052)**2,0,1)); mr=(r<.0054)&m; gr=np.exp(-((np.abs(b-.5)-.30)/.03)**2); H=np.where(m,H-.8*gr+3.*riv-.5*np.exp(-((r-.0064)/.0010)**2),H); c=np.where(m[...,None],c*(1-.4*gr-.4*np.exp(-((r-.0066)/.0014)**2))[...,None],c); c=np.where(mr[...,None],lin([.62,.58,.52])*(.55+.45*riv)[...,None],c); me=np.where(mr,1,me); ro=np.where(mr,.38,ro)
    # 3 : galon tissé aux plaquettes
    m=k==3; X=np.floor(x*64); Y=np.floor(b*18); mo=((X+np.abs(Y-8.5)*1.5)%12<4)|((X-np.abs(Y-8.5)*1.5)%12<4); fond=lin([.30,.10,.08]); or_=lin([.72,.55,.28]); ga=np.where((np.abs(Y-8.5)>7)[...,None],lin([.55,.44,.28]),np.where(mo[...,None],or_,fond)); w=np.abs(np.sin(x*64*np.pi))*np.abs(np.sin(b*18*np.pi)); H=np.where(m,1.1*w**.6+.2*H0,H); c=np.where(m[...,None],ga*(.45+.7*w[...,None]**.5),c); ro=np.where(m,.85,ro); return fini(c,H,mmx,ro,me)
def m_laine(): # sergé : fils en biais, duvet
    x,y=grille_(); n=84; w1=bruit(51,N,3,1.8,30)*.0035; w2=bruit(52,N,3,1.8,30)*.0035; u=(x+w1)*n; v=(y+w2)*n; d=((np.floor(u)+np.floor(v))%4); fu,fv=(u%1)-.5,(v%1)-.5; ch=d<2; h=np.where(ch,np.sqrt(np.clip(1-(fu*2)**2*.9,0,1)),np.sqrt(np.clip(1-(fv*2)**2*.9,0,1))*.86); tor=.12*np.sin((fu+fv)*9+np.where(ch,v,u)*7); du=bruit(53,N,30,.6,200); H=.40*h+tor*.25+.10*du+.10*bruit(54,N,4,1.7); fi=np.random.default_rng(5).random((n,n,2)); idc=np.where(ch,fi[0,np.floor(u).astype(int)%n,0],fi[np.floor(v).astype(int)%n,0,1]); c=(.30+.55*h+.14*(idc-.5)+.07*du+.05*bruit(55,N,3,1.5)); return fini(np.dstack([c]*3)*.5,H,.215,np.clip(.90+.05*du,.7,.98),cav=np.clip(.35+.65*h,0,1),ech=1.5)
def m_lin():
    x,y=grille_(); n=52; w1=bruit(61,N,2,1.7,40)*.006; w2=bruit(62,N,2,1.7,40)*.006; u,v=(x+w1)*n,(y+w2)*n; r=np.random.default_rng(6); ep1,ep2=r.uniform(.75,1.2,n),r.uniform(.75,1.2,n); iu,iv=np.floor(u).astype(int)%n,np.floor(v).astype(int)%n; fu,fv=(u%1)-.5,(v%1)-.5; ch=((iu+iv)%2)==0; h=np.where(ch,np.sqrt(np.clip(1-(fu*2/ep1[iu])**2,0,1))*np.cos(fv*np.pi*.8),np.sqrt(np.clip(1-(fv*2/ep2[iv])**2,0,1))*np.cos(fu*np.pi*.8)); du=bruit(63,N,24,.7,200); H=.62*h+.07*du+.12*bruit(64,N,3,1.8); c=.22+.62*np.clip(h,0,1)+.10*(np.where(ch,ep1[iu],ep2[iv])-1)+.06*du+.07*bruit(65,N,2,1.5); return fini(np.dstack([c]*3)*.5,H,.195,.92,cav=np.clip(.30+.75*h,0,1),ech=1.4)
def m_maille():
    x,y=grille_(); nx,ny=10,16; H=np.full((N,N),-1.); T=np.zeros((N,N)); X=x*nx; Y=y*ny
    for j in range(-2,ny+2):
        for i in range(-1,nx+2):
            cx=i+(j%2)*.5; dx=(X-cx)*8.5; dy=(Y-j)*5.3; m=(np.abs(dx)<6)&(np.abs(dy)<6)
            if not m.any(): continue
            a=(.62 if j%2 else -.62); yy=dy/np.cos(.45); r=np.hypot(dx,yy); d=np.abs(r-3.95); h=np.sqrt(np.clip(1-(d/.92)**2,0,1))*.92+yy*.0+dx*np.sin(a)*.34+dy*.20; k=m&(d<.92)&(h>H); H[k]=h[k]; ri=np.hypot(dx-3.95*np.cos(.7),yy-3.95*np.sin(.7)); H=np.where(m&(ri<1.15)&(d<1.2),np.maximum(H,h+.35*np.sqrt(np.clip(1-(ri/1.15)**2,0,1))),H); T=np.where(k,((i*7+j*13)%11)/11,T)
    plein=H>-.99; H=np.where(plein,H,-2.6); b=bruit(71,N,3,1.5); c=np.where(plein,.34+.13*sm(-1.5,1.6,H)+.05*(T-.5)+.03*b,.012); c=np.dstack([c*1.02,c,c*.97]); ru=sm(1.0,2.2,b+.4*bruit(72,N,14,1.2)); c=mel(c,lin([.44,.28,.18]),(ru*.5*plein)[...,None]); return fini(c,cv2.GaussianBlur(np.pad(H,8,mode='wrap'),(0,0),.7)[8:-8,8:-8]*.8,.166*1.0,np.where(plein,.40+.20*ru,.9),plein.astype(float),cav=np.where(plein,.55+.45*sm(-1.5,1.2,H),.10))
def m_ecaille():
    x,y=grille_(); nx,ny=6,4; j=np.floor(y*ny); X=x*nx+(j%2)*.5; fx=(X%1)-.5; fy=(y*ny)%1; e=np.minimum(.5-np.abs(fx),np.minimum(fy*1.4+.02,(1-fy)*1.4+.10)); ro_=np.hypot(np.maximum(np.abs(fx)-.28,0),np.maximum(fy-.72,0)*1.4)<.21; dedans=(e>.025)&(ro_|(fy<.72)); bo=sm(.02,.11,e); m=bruit(81,N,7,1.6); id_=((np.floor(X)*5+j*11)%13)/13; H=np.where(dedans,1.2+.8*bo+.9*(1-np.abs(fx*2)**2)+.9*fy+.10*m,0); gf=griffures(N,82,60,(10,60)); H-=.08*gf*dedans; tr=np.zeros((N,N),bool)
    for px,py in((-.2,.16),(.2,.16),(-.2,.62),(.2,.62)): d=np.hypot((fx-px)*33,(fy-py)*50); tr|=d<2.
    la=(np.abs(np.abs(fx)-.2)<.035)&(fy>.16)&(fy<.62); H=np.where(la,H+.9*np.sqrt(np.clip(1-((np.abs(fx)-.2)/.035)**2,0,1)),H); c=np.where(dedans[...,None],lin([.60,.555,.49])*(.62+.35*bo+.18*(id_-.5)+.07*m)[...,None],lin([.10,.07,.05])); ru=sm(.7,2.,m+.6*(1-bo))*dedans; c=mel(c,lin([.40,.27,.18]),(.55*ru)[...,None]); c=np.where((la|tr)[...,None],lin([.28,.18,.12]),c); return fini(c,cv2.GaussianBlur(np.pad(H,8,mode='wrap'),(0,0),.7)[8:-8,8:-8],.39,np.where(la,.7,np.where(dedans,.40+.22*ru,.8)),(dedans&~la&~tr).astype(float),cav=np.where(dedans,.45+.55*bo,.15))
def m_poil():
    a=bruit(91,N,6,1.0,220,(.16,1)); b=bruit(92,N,3,1.4,60,(.35,1)); c_=bruit(93,N,20,.5,240,(.10,1)); H=.35*a+.45*b+.18*c_; c=np.clip(.42+.13*a+.11*b+.07*c_,.05,1); return fini(np.dstack([c]*3)*.6,H,.39,.85,ech=1.3)
def m_fer():
    a=bruit(101,N,3,1.6); ma=bruit(102,N,9,2.2,26); gf=griffures(N,103,150,(20,200)); gf2=griffures(N,104,240,(10,60),.3); pi=.7*sm(2.0,3.0,bruit(105,N,30,.9,160)); H=.22*ma-.09*gf-.05*gf2-.25*pi; ru=sm(1.1,2.3,a+.5*bruit(106,N,12,1.1)); c=lin([.62,.612,.60])*(.86+.09*a+.12*gf)[...,None]; c=mel(c,lin([.42,.28,.19]),(.50*ru+.5*pi)[...,None]); return fini(c,H,.49,np.clip(.42+.07*a+.25*ru+.2*pi-.08*gf,.24,.85),1,cav=np.clip(1-.6*pi-.25*ru,0,1),ech=1.2)
def fibre(g,n,m=None,per=9): # bois : fibres le long de x
    a=bruit(g,n,3,1.1,250,(1,.10),m); b=bruit(g+1,n,2,1.8,30,(1,.18),m); return a,b
def m_bois():
    a,b=fibre(111,N); x,y=grille_(); an=np.sin((y*7+b*.16)*TAU); H=.16*a+.10*an; fe=sm(1.5,2.5,bruit(113,N,5,1.0,200,(1,.05))); c=lin([.45,.330,.225])*(.72+.15*a+.13*an+.10*b)[...,None]; c*=(1-.6*fe)[...,None]; return fini(np.clip(c,0,1),H-.45*fe,.49,np.clip(.56+.06*a,.3,.9),cav=np.clip(.8+.2*a-.6*fe,0,1),ech=1.4)
def m_bande():
    x,y=grille_(); c0,d0=m_laine(); q=((y+.012*np.sin(x*TAU*2)+.008*bruit(121,N,2,2,10))*4)%1; e=sm(0,.07,q)*sm(1.0,.90,q); H=1.6*q+.8*e+.35*bruit(122,N,5,1.6,60)+.45*(c0[...,3]-.5); c=(c0[...,:3]**2.2)*2*(.45+.60*e)[...,None]*(.86+.14*bruit(123,N,3,1.4))[...,None]; return fini(np.clip(c*.5,0,1),H,.39,.92,cav=np.clip(.25+.75*e,0,1))
MATIERES=[m_peau,m_matelas,m_cuir,m_sangle,m_laine,m_lin,m_maille,m_ecaille,m_poil,m_fer,m_bois,m_bande]
GAIN=[]
def toutes():
    C=[];D=[]
    for f in MATIERES:
        c,d=f(); l=(c[...,:3]**2.2).mean(); GAIN.append(l); C.append(c); D.append(d)
    return C,D
def quarts(d): h,w=d.shape[:2]; o=np.zeros((2*h,2*w)); o[:h,:w]=d[...,0]; o[:h,w:]=d[...,1]; o[h:,:w]=d[...,2]; o[h:,w:]=d[...,3]; return o
