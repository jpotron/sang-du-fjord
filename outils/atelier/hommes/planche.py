# Planche unique 2048 : visage, mèches, touffes, bouclier, hache gravée, broches, œil.  Couleur + découpe ; pentes, rugosité, masque de teinte.
from matieres import *; from pilosite import *; import ctypes as ct
P=2048
def pose(C,D,x,y,c,d): h,w=c.shape[:2]; C[y:y+h,x:x+w]=c; D[y:y+h,x:x+w]=d
def brins(w,h,n,g,larg=(1.0,2.0),rac=.46,poi=.30,onde=6.,long=(.75,1.),freq=1.6,clair=(.45,1.),pointe=.5,ecart=0.,sur=2,paquets=0,serre=.8): # une mèche : brins de haut en bas
    r=np.random.default_rng(g); W,H=w*sur,h*sur; s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND); z=np.argsort(r.random(n)); ph=r.random(3)*TAU; t=np.linspace(0,1,26); pu=np.sort(r.uniform(-1,1,paquets)) if paquets else None; pl=r.uniform(.62,1.,paquets) if paquets else None; pk=r.uniform(.72,1.12,paquets) if paquets else None; po=r.random(paquets)*TAU if paquets else None
    for i in range(n):
        u=r.normal(0,.42); u=np.clip(u,-1,1); L=r.uniform(*long)*(1-.22*abs(u)); p2=r.random()*TAU; ip=int(np.argmin(np.abs(pu-u+r.normal(0,.12,paquets)))) if paquets else 0; L=L*pl[ip] if paquets else L; ut=mel(u,mel(u,pu[ip],serre),t**1.1) if paquets else u; x=W/2+W*(ut*mel(rac,poi,t**1.2)+(.5*onde/w*np.sin(t*4+po[ip])*t if paquets else 0)+(onde/w)*np.sin(t*TAU*freq+ph[0]+u*.8)*t+(onde*.5/w)*np.sin(t*TAU*freq*1.9+p2)*t+ecart*np.sign(u)*t*t*.1); y=2+t*L*(H-8); k=(clair[0]+(clair[1]-clair[0])*(i/n)**.8*r.uniform(.70,1.))*(pk[ip] if paquets else 1); la=r.uniform(*larg)*sur; m=int(255*0)
        for j in range(len(t)-1):
            lw=la*np.interp(t[j],[0,.12,pointe,1],[.8,1,.95,.18]); c.set_line_width(max(lw,.5)); q=k*(.70+.42*t[j])*(1+.10*np.sin(j*1.1+p2)); c.set_source_rgba(min(q,1),r_:=.5+.5*np.sin(p2),i/n,1); c.move_to(x[j],y[j]); c.line_to(x[j+1],y[j+1]); c.stroke()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(H,s.get_stride()//4,4)[:,:W].astype('f4')/255; a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); al=a[...,3]; k=np.maximum(al,1/255); q=a[...,2]/k; idn=a[...,1]/k; hz=a[...,0]/k; return np.clip(q,0,1),al,idn,hz
def meche_img(w,h,*a,**k):
    q,al,idn,hz=brins(w,h,*a,**k); moy=(q*al).sum()/al.sum(); q=np.where(al>.02,q,moy); # la couleur déborde sous la découpe
    f=q*al; 
    for s in(2,6,18): b=cv2.GaussianBlur(f,(0,0),s)/np.maximum(cv2.GaussianBlur(al,(0,0),s),1e-3); q=np.where(al>.25,q,np.where(cv2.GaussianBlur(al,(0,0),s)>.02,b,q)); 
    H=hz*1.2+q*.6; gx=(np.roll(H,-1,1)-np.roll(H,1,1)); nx=np.clip(.5-gx*.55,.1,.9); nx=mel(.5,nx,sm(.1,.6,al)); x=(np.arange(w)+.5)/w*2-1; nx=np.clip(nx+x[None]*.20,.05,.95); return np.dstack([srgb(np.dstack([q**1.6*.75]*3)),al]),np.dstack([nx,.35+.3*idn,np.full_like(q,.30),np.ones_like(q)])
def visage(p): # cuisson : positions du modèle -> image ; puis peau peinte en trois dimensions
    L=outil_c(); n=1024; f=lambda a,t:a.ctypes.data_as(ct.POINTER(t)); uv=(p['uv']*2).astype('f4').copy(); lv=masque_mh('mpfb_lips.jpg',p['uvm']); pa=masque_mh('mpfb_eyelids.jpg',p['uvm']); A=np.concatenate([p['v'],p['n'],lv[:,None],pa[:,None]],1).astype('f4').copy(); T=p['T'].astype('i4').copy(); im=np.zeros((n,n,8),'f4'); pr=np.zeros((n,n),np.uint8); L.cuire(n,n,len(T),f(T,ct.c_int),f(uv,ct.c_float),8,f(A,ct.c_float),f(im,ct.c_float),f(pr,ct.c_ubyte))
    from scipy.ndimage import distance_transform_edt; i=distance_transform_edt(pr==0,return_distances=False,return_indices=True); im=im[i[0],i[1]]; X,Y,Z=im[...,0],im[...,1]-YEUX,im[...,2]; v=im[...,:3].reshape(-1,3); a=np.arctan2(X,Z+.012); lev=sm(.35,.75,im[...,6]); g=lambda x,y,z,s,k=1.:np.exp(-(((np.abs(X)-x)**2+(Y-y)**2+(Z-z)**2)/s**2)*k); br=Bruit(11); b=lambda f_,o=3:br.fbm(v,f_,o).reshape(n,n)
    zr=racine(a,Y+YEUX); sc=sm(-.003,.007,zr+.0028*b(160.,2)); zb=barbe_zone(v).reshape(n,n); ba=sm(-.004,.008,zb+.004*b(120.,2))*(1-lev)
    c=np.array([.585,.462,.375])*np.ones((n,n,3)); rg=np.array([.030,-.036,-.030]); rou=.95*g(0,-.030,.118,.020)+.75*g(.045,-.035,.075,.026)+.35*g(0,.045,.09,.035)+.45*(np.abs(X)>.070)*sm(-.05,-.02,Y)*sm(.03,.0,Y); c+=rou[...,None]*rg; c+=(b(45.)*.030)[...,None]*np.array([1,.9,.8])+(b(230.,2)*.022)[...,None]*np.array([.7,1,1])
    cer=g(.031,-.002,.085,.021); c*=1-(cer*.40)[...,None]*np.array([.75,1,.95]); r=np.random.default_rng(4); fr=np.zeros((n,n),'f4'); k=r.integers(0,n,(5200,2)); np.add.at(fr,(k[:,0],k[:,1]),r.uniform(2,9,len(k)).astype('f4')); fr=np.clip(cv2.GaussianBlur(fr,(0,0),1.5),0,1)*sm(.3,-.3,b(30.)); c*=1-(fr*.16*sm(-.075,-.02,Y))[...,None]*np.array([.6,1,1.1])
    c=mel(c,np.array([.50,.335,.295])*(1+.10*b(300.,2))[...,None],lev[...,None]*.75)
    # rides, pores
    rid=0
    for y0,am in((.034,1.),(.045,1.1),(.056,.8)): rid=rid+am*np.exp(-((Y-y0-.004*np.sin(X*60+y0*300)-.0025*b(40.,2))/.0011)**2)*sm(.058,.030,np.abs(X))
    rid=rid+1.1*np.exp(-((np.abs(X)-.0085-.10*(Y-.018))/.0011)**2)*sm(.008,.016,Y)*sm(.036,.024,Y) # entre les sourcils
    for q in(-.5,-.05,.4): rid=rid+.8*np.exp(-(((Y+.002)-(np.abs(X)-.050)*q)/.0009)**2)*sm(.050,.055,np.abs(X))*sm(.072,.062,np.abs(X))
    rid=rid+.7*np.exp(-((Y+.0165+.0035*np.cos((np.abs(X)-.031)*70))/.0010)**2)*sm(.024,.014,np.abs(np.abs(X)-.031))
    po=np.zeros((n,n),'f4'); k=r.integers(0,n,(42000,2)); np.add.at(po,(k[:,0],k[:,1]),r.uniform(1.,3.4,len(k)).astype('f4')); po=np.clip(cv2.GaussianBlur(po,(0,0),1.0),0,1); H=-.30*rid-.10*po*(1-lev)+.05*b(330.,2)+.07*b(120.,2); c*=1-(.13*np.clip(rid,0,1)+.08*po)[...,None]
    # sourcils et barbe : poils peints sous les mèches ; crâne sombre
    x_=np.abs(X); ty=(x_-.012)/.040; sy=SOURCIL(ty); so=np.exp(-((Y-sy)/.0036)**2)*sm(-.02,.10,ty)*sm(1.06,.82,ty); poils=sm(-.2,1.,br(v*np.array([1,.35,1]),420.).reshape(n,n)+.4*b(200.,2)); 
    ms=np.clip(sc*.97+ba*(.62+.33*poils)*(1-sc)+so*(.55+.45*poils),0,1); H=H*(1-sc)+.10*poils*np.clip(ba+sc,0,1)
    # crasse
    cr=sm(.05,1.0,b(26.)*1.1+b(90.,2)*.5)*.62+.30*sm(.02,.07,np.abs(X))*sm(-.1,.8,b(18.)); c*=1-(cr*.52)[...,None]*np.array([.80,1.,1.08])
    # cils : bord des paupières
    pau=sm(.55,.95,im[...,7]); c*=1-(pau*.25)[...,None]
    # blessures du héros, rangées dans l'alpha
    sc1=np.exp(-((X-.036-.0022*np.sin(Y*160)-.10*(Y-.04))/.0021)**2)*sm(.021,.026,Y)*sm(.070,.058,Y); sc2=np.exp(-((X-.040-.0015*np.sin(Y*220))/.0011)**2)*sm(-.030,-.026,Y)*sm(-.012,-.016,Y)*.9; sc3=np.exp(-((Y+.040+.45*(X-.030)+.0012*np.sin(X*300))/.0011)**2)*sm(.026,.031,X)*sm(.052,.047,X)*.8; ec=.75*np.exp(-((X-.040)/.010)**2)*sm(.0,.03,Y)*sm(.075,.05,Y)*sm(.1,.8,b(180.,2)); bl=np.clip(sc1+sc2+sc3+ec,0,1); H-=.35*np.clip(sc1+sc2+sc3,0,1)
    gx=(np.roll(H,-1,1)-np.roll(H,1,1)); gy=(np.roll(H,-1,0)-np.roll(H,1,0)); sx=np.where(np.abs(a)<1.2,1.,.5); nx=-gx*1.6*sx; ny=-gy*1.6; q=1/np.sqrt(nx*nx+ny*ny+1); ro=np.clip(.50-.10*g(0,-.02,.11,.03)-.06*g(0,.05,.09,.04)+.05*b(60.)-.12*lev+.22*ba+.2*sc,.25,.9); return np.dstack([np.clip(c,0,1),1-bl]),np.dstack([nx*q*.5+.5,ny*q*.5+.5,np.minimum(ro*.5,.495),ms])
def rel(H,k): gx=(np.roll(H,-1,1)-np.roll(H,1,1))*.5*k; gy=(np.roll(H,-1,0)-np.roll(H,1,0))*.5*k; q=1/np.sqrt(gx*gx+gy*gy+1); return -gx*q*.5+.5,-gy*q*.5+.5
def bouclier(n=1024):
    x,y=grille_(n); X,Y=(x-.5)*2,(y-.5)*2; r=np.hypot(X,Y); npl=9; w=bruit(201,n,2,2.,8)*.0035; u=(x+w)*npl; k=np.floor(u).astype(int); f=(u%1); r0=np.random.default_rng(12); id_=r0.random(npl+2)[k%npl]; fa=bruit(202,n,3,1.1,420,(1,.07)).T; fb=bruit(203,n,2,1.8,40,(1,.14)).T; an=np.sin((x*46+fb*.28+id_*9)*TAU); j=np.minimum(f,1-f)/npl*n; joint=sm(4.6,1.2,j); H=.10*fa+.07*an-1.5*joint+.5*(id_-.5); fe=sm(1.6,2.6,bruit(204,n,5,1.,300,(.05,1)))
    nat=lin([.43,.325,.225])*(.70+.16*fa+.13*an+.12*fb+.5*(id_-.5))[...,None]; som=lin([.150,.125,.110])*(.80+.22*fa+.10*fb+.5*(id_-.5))[...,None]; mil=((k>=3)&(k<=4)); c=np.where(mil[...,None],nat,som)
    # deux grands entrelacs en arc, de part et d'autre du bois clair
    H2=np.zeros((n,n)); M=np.zeros((n,n)); K=np.zeros((n,n))
    for s in(-1,1):
        cx=-s*1.05; ray=1.62 if False else 1.60; d=np.hypot((X-cx),Y); an_=np.arctan2(Y,(X-cx)*s); t=d-ray; sl=an_*ray; h,D,co=plait(sl,t,9.4,.112,.046,.016); lim=sm(.90,.86,np.abs(sl)/.98)*1.; ok=(np.abs(sl)<.86); h=h*ok; M=np.maximum(M,D*ok); H2=np.maximum(H2,h); K=np.maximum(K,(co&ok)*1.)
        for q in(-.205,.205): m=(np.abs(t-q)<.0075)&(np.abs(sl)<.93); M=np.maximum(M,m)
    us=sm(.35,1.25,bruit(205,n,4,1.5)+.55*fa+.5*sm(.7,.95,r)); M=cv2.GaussianBlur(M.astype('f4'),(0,0),.8)*(r<.93); K=cv2.GaussianBlur(K.astype('f4'),(0,0),1.); pe=M*(1-.86*us)*(1-.9*joint); c=c*(1-.55*K*(1-us))[...,None]; te=pe; c=mel(c,np.ones(3)*(.62+.14*fa+.08*fb+.10*H2)[...,None]*.55,pe[...,None]); H+=.12*pe
    # entailles
    ci=griffures(n,207,26,(50,240),None,(1.2,3.4)); c=mel(c,lin([.50,.37,.25]),(ci*.75)[...,None]); te=te*(1-ci); H-=1.1*ci; c*=(1-.75*joint)[...,None]*(1-.5*fe)[...,None]; c*=(mel(1,.55,sm(.70,.98,r))*mel(.45,1,sm(.20,.30,r)))[...,None]; nx,ny=rel(cv2.GaussianBlur(H.astype('f4'),(0,0),.8),1.1); ro=np.clip(.62+.06*fa-.10*pe,.3,.9); return np.dstack([srgb(c),np.clip(1-.8*joint-.3*ci,0,1)]),np.dstack([nx,ny,np.minimum(ro*.5,.495),te])
AXE=((-.060,.255),(.215,.585)) # rectangle (z,y) couvert par l'image de la hache
def hache(n=512):
    x,y=grille_(n); z=mel(AXE[0][0],AXE[1][0],x); yy=mel(AXE[1][1],AXE[0][1],y); mm=(AXE[1][0]-AXE[0][0])*1000/n; c,d=m_fer(); c=c[...,:3]**2.2; H=np.zeros((n,n)); a=np.arctan2(yy-.445,z+.10); R=np.hypot(z+.10,yy-.445); s=a*.20; t=R-.180; h,D,co=plait(s,t,150.,.0125,.0046,.0016); zone=sm(.030,.028,np.abs(t))*sm(.52,.50,np.abs(a)); h2,D2,co2=plait(z-.03,yy-.452,150.,.010,.0040,.0014); z2=sm(.018,.0165,np.abs(yy-.452))*sm(.018,.021,z)*sm(.056,.053,z); cad=np.exp(-((np.abs(t)-.0315)/.0010)**2)*sm(.55,.53,np.abs(a))+np.exp(-((np.abs(yy-.452)-.0195)/.0010)**2)*sm(.018,.021,z)*sm(.058,.055,z); gr=np.maximum(D*zone,D2*z2); hh=h*zone+h2*z2; fond=np.clip(zone+z2,0,1)*(1-gr); H=1.05*hh-1.0*fond-.8*cad; tr=sm(.226-.10,.236-.10,R-.0) if False else sm(.0,1.,0*z); fil=sm(.232,.246,R); c=c*(1-.62*fond-.35*cad)[...,None]*(1+.10*hh)[...,None]; c=mel(c,np.ones(3)*.62,(fil*.7)[...,None]); ro=np.clip(d[...,2]*2-1+.22*fond-.10*fil,.14,.9); nx,ny=pente(H*.55+((d[...,3]-.5)*.6),mm); return np.dstack([srgb(np.clip(c*1.05,0,1)),np.clip(1-.55*fond-.3*cad,0,1)]),np.dstack([nx,ny,ro*.5+.5,np.zeros((n,n))])
def rosace(n,g=0,m=4,teinte=(.62,.55,.42)): # broche ronde : deux boucles croisées, cordon, bossette
    x,y=grille_(n*2); X,Y=(x-.5)*2,(y-.5)*2; r=np.hypot(X,Y); a=np.arctan2(Y,X); H=np.zeros_like(r); Z=np.full(r.shape,-9.); B=np.zeros_like(r); CC=np.zeros_like(r); 
    cou=[]; 
    for k in(0,1): f=.52+.185*np.cos(m*a+np.pi*k); df=-.185*m*np.sin(m*a+np.pi*k); cou.append((np.abs(r-f)/np.sqrt(1+(df/np.maximum(r,.1))**2),np.sin(m*2*a+np.pi*(k)+.0)*.0+np.where(np.sin(m*a)>0,1-2*k,2*k-1)))
    cou.append((np.abs(r-.52),np.zeros_like(r))); h=.052; o=.020
    for d,z in cou: q=(d<h)&(z>Z); Z=np.where(q,z,Z); B=np.where(q,np.sqrt(np.clip(1-(d/h)**2*.8,0,1)),B)
    for d,z in cou: CC=np.maximum(CC,(d>=h)&(d<h+o)&(z>Z))
    B=np.where(CC>0,0,B); co=np.exp(-((r-.875)/.060)**4)*(.55+.45*np.sin(a*46+r*40)); bo=np.sqrt(np.clip(1-(r/.17)**2,0,1)); an2=np.exp(-((r-.225)/.022)**2)+np.exp(-((r-.775)/.020)**2); pt=0
    for k in range(m*2): t=(k+.5)*TAU/(m*2); pt=np.maximum(pt,np.sqrt(np.clip(1-(np.hypot(X-.655*np.cos(t),Y-.655*np.sin(t))/.030)**2,0,1)))
    H=np.maximum.reduce([B,co,bo*1.5,an2*.7,pt*.8]); b=bruit(300+g,n*2,6,1.4); H=cv2.GaussianBlur((H+.05*b).astype('f4'),(0,0),1.6); H=cv2.resize(H,(n,n),interpolation=cv2.INTER_AREA); b=cv2.resize(b.astype('f4'),(n,n)); nx,ny=rel(H,4.2*n/256*(256/n)**1.); c=lin(teinte)*(.10+.95*sm(.1,.95,H)+.05*b)[...,None]; pat=sm(.45,.0,H); c=mel(c,lin([.12,.115,.095]),(pat*.75)[...,None]); ro=np.clip(.30+.35*pat+.05*b,.18,.8); return np.dstack([srgb(np.clip(c,0,1)),np.clip(.25+.9*H,0,1)]),np.dstack([nx,ny,ro*.5+.5,np.zeros((n,n))])
def clou(n,t=(.60,.55,.46)): x,y=grille_(n); r=np.hypot(x-.5,y-.5)*2; b=bruit(320,n,3,1.4); H=np.sqrt(np.clip(1-r*r,0,1))*0+.08*b-.7*np.exp(-((r-.74)/.05)**2); nx,ny=rel(H,2.); c=lin(t)*(.85+.12*b-.5*np.exp(-((r-.74)/.07)**2))[...,None]; return np.dstack([srgb(np.clip(c,0,1)),np.ones((n,n))]),np.dstack([nx,ny,np.full((n,n),.5+.36*.5),np.zeros((n,n))])
def oeil(n=128):
    x,y=grille_(n); X,Y=(x-.5)*2,(y-.5)*2; r=np.hypot(X,Y); a=np.arctan2(Y,X); g=np.random.default_rng(6); ri=.300; f=sum(np.sin(a*k+g.random()*TAU+r*8)*.5 for k in(17,29,41,53))/2; c=np.array([.80,.74,.70])*np.ones((n,n,3)); c-=(sm(.35,1.,r)*.22)[...,None]*np.array([.3,1,1]); ir=mel(np.array([.40,.50,.56]),np.array([.20,.29,.36]),sm(.12,.28,r)[...,None])*(1+.22*f)[...,None]; ir=mel(ir,np.array([.46,.40,.28]),(sm(.17,.11,r)*.5)[...,None]); c=mel(c,ir,sm(ri+.012,ri-.012,r)[...,None]); c*=(1-.62*np.exp(-((r-ri)/.030)**2))[...,None]; c=mel(c,np.array([.012,.012,.014]),sm(.118,.098,r)[...,None]); return np.dstack([np.clip(c,0,1),np.ones((n,n))]),np.dstack([np.full((n,n),.5),np.full((n,n),.5),np.full((n,n),.04),np.zeros((n,n))])
def planche(p):
    C=np.zeros((P,P,4)); D=np.zeros((P,P,4)); D[...,:2]=.5; D[...,2]=.4; C[...,3]=1; pose(C,D,0,0,*visage(p)); pose(C,D,0,1024,*bouclier())
    for i in range(8):
        pose(C,D,1024+128*i,0,*meche_img(128,508,92+(i%3)*14,400+i,(1.,2.),rac=.40,poi=.20+.05*(i%4),onde=5+(i%3)*4,freq=1.2+.3*(i%3),paquets=6,serre=.55))
        pose(C,D,1024+128*i,512,*meche_img(128,256,64+(i%3)*8,420+i,(1.1,2.3),rac=.38,poi=.30-.05*(i%3),onde=9+(i%3)*4,freq=1.0+.35*(i%4),clair=(.38,1.),paquets=5,serre=.75))
        pose(C,D,1024+128*i,768,*meche_img(128,256,20+(i%3)*5,440+i,(2.2,4.),rac=.36,poi=.34,onde=4,freq=.6,clair=(.5,.95),pointe=.35))
        for l in(0,1): pose(C,D,1024+128*i,1024+256*l,*meche_img(128,256,190+(i%3)*24,460+i+8*l,(.9,1.9),rac=.36,poi=.42-.05*((i+l)%3),onde=9,long=(.55,1.),freq=.7,clair=(.26,1.),pointe=.30,paquets=6+(i+l)%3,serre=.86))
    pose(C,D,1024,1536,*hache()); pose(C,D,1536,1536,*rosace(256,0,4,(.66,.62,.54))); pose(C,D,1792,1536,*rosace(256,1,6,(.68,.56,.36))); pose(C,D,1536,1792,*rosace(256,2,5,(.60,.60,.60))); pose(C,D,1792,1792,*clou(128)); pose(C,D,1920,1792,*oeil()); pose(C,D,1920,1920,*clou(128,(.70,.54,.28))); pose(C,D,1792,1920,*clou(128,(.35,.34,.33))); return C,D
