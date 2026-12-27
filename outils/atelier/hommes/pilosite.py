# Tête, cheveux, barbes, tresses et fourrures.
from pieces import *
import cv2
from mh import D as DM; MT=DM+'textures/'
YEUX=1.702 # hauteur des yeux (vérifiée à l'export)
UT=lambda a:.5+.5*np.tanh(.95*a)/np.tanh(.95*np.pi); V0,V1=1.475,1.835 # dépliage du visage : serré devant, large derrière
def angle_tete(v): return np.arctan2(v[:,0],v[:,2]+.012)
LISIERE=([0,.45,.85,1.12,1.30,1.45,1.62,1.95,2.3,np.pi],[.071,.073,.063,.043,.021,-.030,-.010,-.028,-.068,-.082])
def racine(a,y): return y-YEUX-np.interp(np.abs(a),*LISIERE) # > 0 : cuir chevelu
def barbe_zone(v): # > 0 : peau barbue
    a=np.abs(angle_tete(v)); y=v[:,1]-YEUX; haut=np.interp(a,[0,.22,.42,.60,.85,1.10,1.30,1.48,1.60],[-.050,-.052,-.058,-.066,-.066,-.050,-.028,-.005,-.06]); return np.minimum(haut-y,(y+.150)*.8)
SOURCIL=lambda t:.0058+.0088*np.sin(np.clip(t,0,1)*2.0)
def masque_mh(nom,uv): im=cv2.imread(MT+nom,0).astype(float)/255; h,w=im.shape; return map_coordinates(im,[(1-uv[:,1])*(h-1),uv[:,0]*(w-1)],order=1,mode='nearest')
def tete(M,K,lod=0,bas=1.485):
    B=K.B; F,FT=B['F'],B['FT']; ok=(B['G']=='body'); c=B['v'][F].mean(1); W=B['Q'][F].mean(1); uvm=B['t'][FT].mean(1); bouche=(uvm[:,0]>.74)&(uvm[:,0]<.94)&(uvm[:,1]<.145)
    ok&=(W[:,BN['hea']]+W[:,BN['nec']]+W[:,BN['che']]>.6)&(c[:,1]>bas)&(np.abs(c[:,0])<.115)&~bouche; F2=F[ok]; u=np.unique(F2); m=np.full(len(B['v']),-1); m[u]=np.arange(len(u)); T=m[tri(F2)]; v=B['v'][u]; Tb=tri(F[(F<13380).all(1)]); n=normales(B['v'],Tb)[u]; a=angle_tete(v)
    # couture à l'arrière : sommets dédoublés
    A=a[T]; g=(A.max(1)-A.min(1))>np.pi; dup={}; V=list(range(len(v))); a2=list(a); T=T.copy()
    for i in np.flatnonzero(g):
        for k in range(3):
            j=T[i,k]
            if a[j]<0:
                if j not in dup: dup[j]=len(V); V.append(j); a2.append(a[j]+TAU)
                T[i,k]=dup[j]
    V=np.array(V); a2=np.array(a2); v=v[V]; n=n[V]; uv=np.stack([np.clip(UT(a2),0,1),1-(v[:,1]-V0)/(V1-V0)],1); uv=np.clip(uv,0,1)*np.array([.5,.5]) # quart haut gauche de la planche
    p=M.ajoute(v,n,uv,T,PLANCHE,(1,1,1),B['Q'][u][V],nom='tete'); vt={}
    for f,ft in zip(F2,FT[ok]):
        for x,y in zip(f,ft): vt[x]=y
    p['uvm']=B['t'][np.array([vt[x] for x in u])][V]; return p
def yeux(M,K):
    B=K.B
    for g,s in(('helper-l-eye',1),('helper-r-eye',-1)):
        F=B['F'][B['G']==g]; u,i=np.unique(F,return_inverse=True); v=B['v'][u]; c=v.mean(0); T=tri(i.reshape(-1,4)); r=np.linalg.norm(v-c,axis=1).max(); v=c+nz_(v-c)*r*.985; n=nz_(v-c); f=nz(np.array([-s*.02,-.015,1.])); x=nz(np.cross([0,1,0],f)); y=np.cross(f,x); an=np.arccos(np.clip(n@f,-1,1))/np.pi*1.9; d=np.stack([n@x,n@y],1); d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); M.ajoute(v,n,np.array([.9375,.875])+(.5+.5*np.clip(an[:,None],0,1)*d*[1,-1])*.0625,T,OEIL,(1,1,1),q_un(len(v),'hea'),nom='oeil',ao=np.full(len(v),.75))
def tirage(v,T,poids,n,g): # points tirés au hasard sur la surface, selon la densité
    r=np.random.default_rng(g); A=np.linalg.norm(np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]),axis=1)*np.maximum(poids[T].mean(1),0); k=r.choice(len(T),n,p=A/A.sum()); b=r.random((n,2)); s=b.sum(1)>1; b[s]=1-b[s]; b=np.stack([1-b.sum(1),b[:,0],b[:,1]],1); return k,b,r
interp=lambda X,T,k,b:(X[T[k]]*b[:,:,None]).sum(1)
def proche(bv,p):
    h=[bv.find_nearest(mathutils.Vector(q)) for q in p]; return np.array([x[0] for x in h]),np.array([x[1] for x in h]),np.array([x[3] for x in h])
def ecarte(bv,p,d): # hors du corps, à la distance d
    q,n,_=proche(bv,p); s=((p-q)*n).sum(1); m=s<d; p=p.copy(); p[m]+=(n*(d-s)[:,None])[m]; return p,n
def bande_mh(n,r,cols,col0,lig=None): # rectangle tiré dans la planche des mèches (moitié droite, haut)
    c=col0+r.integers(0,cols,n); return c
def rects_meche(r,n,genre='long'): # colonnes de la planche : 8 mèches longues ; racine en haut
    c=r.integers(0,8,n); f=r.random(n)<.5; u0=.5+c/16+.002; u1=.5+(c+1)/16-.002; a=np.where(f,u1,u0); b=np.where(f,u0,u1); v0=np.full(n,.002); v1=np.full(n,.248); return np.stack([a,v0,b,v1],1)
def rects_barbe(r,n): c=r.integers(0,8,n); f=r.random(n)<.5; u0=.5+c/16+.002; u1=.5+(c+1)/16-.002; return np.stack([np.where(f,u1,u0),np.full(n,.252),np.where(f,u0,u1),np.full(n,.373)],1)
def rects_poil(r,n): c=r.integers(0,8,n); f=r.random(n)<.5; u0=.5+c/16+.002; u1=.5+(c+1)/16-.002; return np.stack([np.where(f,u1,u0),np.full(n,.377),np.where(f,u0,u1),np.full(n,.498)],1)
CT=np.array([0,1.715,-.012])
def q_cheveux(v,bas=1.52,fin=1.40): v=v.reshape(-1,3); t=S(bas,fin,v[:,1]); Q=Qv(len(v)); Q[:,BN['hea']]=1-t; Q[:,BN['che']]=t; return Q
def cheveux(M,K,p,bvH,n=430,long=(.30,.42),k=8,larg=(.022,.034),lod=0,g=5,vol=.010,arriere=1.,haut=9,zone=None,col=(1,1,1),bas=1.52,fin=1.40,ondule=1.):
    v,T=p['v'],p['T']; a=angle_tete(v); w=S(-.004,.012,racine(a,v[:,1])); w=w*(v[:,1]<YEUX+haut)
    if zone is not None: w=w*zone(v,a)
    w=w*(1+1.2*(np.abs(a)<1.2)); t,b,r=tirage(v,T,w,n,g); P=interp(v,T,t,b); N=nz_(interp(p['n'],T,t,b)); L=r.uniform(*long,n); ds=L/(k-1); C=[P+N*.003]; dos=np.array([0,.12,-1.]); d=None; NL=[N]; rg=np.random.default_rng(g+1); et=rg.uniform(.35,1.,n); ph=rg.random((n,3))*TAU
    for i in range(1,k):
        q=C[-1]; pr,nr,di=proche(bvH,q); sur=S(-.045,.030,q[:,2]+(q[:,1]-1.70)*.35)[:,None]*arriere; tg=dos-nr*(nr@dos)[:,None]; tg=nz_(tg+np.stack([q[:,0]*1.2,0*q[:,0],0*q[:,0]],1)*-.6); bs=np.array([0,-1.,0])-nr*np.minimum(nr@np.array([0,-1.,0]),0)[:,None]; c=nz_(tg*sur+nz_(bs)*(1-sur)); d=c if d is None else nz_(d*.45+c*.75); 
        o=ondule*.10*np.sin(ph[:,0:1]+i*1.3)*np.array([1,0,.4]); q=q+nz_(d+o)*ds[:,None]; q,nr=ecarte(bvH,q,.004+vol*et*min(1,i/2)); C.append(q); NL.append(nz_(nr*.55+nz_(q-CT)*.6))
    C=np.stack(C,1); N=np.stack(NL,1); dd=nz_(np.gradient(C,axis=1)); W=nz_(np.cross(dd,N)+1e-9); tw=rg.uniform(-.5,.5,n)[:,None,None]; W=nz_(W*np.cos(tw)+np.cross(dd,W)*np.sin(tw)); la=rg.uniform(*larg,n); e=1-.45*np.linspace(0,1,k)**3; ao=np.clip(.45+.75*np.linspace(0,1,k)**.6,0,1)[None]*(.55+.45*et[:,None]); c=np.asarray(col)*rg.uniform(.78,1.18,(n,1)); return meches(M,C,N,W,la,rects_meche(rg,n),MECHE,c,lambda v:q_cheveux(v,bas,fin),ao,'cheveux',e)
def barbe(M,K,p,bvH,n=330,long=.11,k=5,larg=(.014,.024),g=9,col=(1,1,1),avant=.45,moustache=.8):
    v,T=p['v'],p['T']; z=barbe_zone(v); a=np.abs(angle_tete(v)); y=v[:,1]-YEUX; lev=S(.45,.85,masque_mh('mpfb_lips.jpg',p['uvm'])); w=S(-.001,.008,z)*(1-np.clip(lev*1.6,0,1))*(1+1.5*np.exp(-(a/.5)**2))*(v[:,2]>-.03); t,b,r=tirage(v,T,w,n,g); P=interp(v,T,t,b); N=nz_(interp(p['n'],T,t,b)); an=angle_tete(P); aa=np.abs(an); yy=P[:,1]-YEUX; mou=(yy>-.074)&(aa<.42)
    Lg=long*(.30+.70*S(1.35,.35,aa))*(.62+.55*S(-.06,-.10,yy))*r.uniform(.75,1.15,n); Lg=np.where(mou,.044+.024*r.random(n),Lg); ds=Lg/(k-1); s=np.sign(an+1e-9); C=[P+N*.001]; d=nz_(N*.75+np.array([0,-.6,.12])); d[mou]=nz_(N*.55+np.stack([s*(.35+aa*1.3),-.65+0*s,.05+0*s],1))[mou]; NL=[N]; ph=r.random(n)*TAU
    for i in range(1,k):
        cible_=nz_(np.stack([-P[:,0]*3.2*(1-mou),np.full(n,-1.),np.full(n,avant*.5)-(aa>.8)*.15],1)); cible_[mou]=nz_(np.stack([s*.35,-1+0*s,.10+0*s],1))[mou]; d=nz_(d*.55+cible_*.6+np.stack([np.sin(ph+i*1.7)*.16,0*ph,np.cos(ph*2+i*1.4)*.10],1)); q=C[-1]+d*ds[:,None]; q,nr=ecarte(bvH,q,.003+.004*r.random()); C.append(q); NL.append(nz_(N*.5+nz_(q-np.array([0,YEUX-.055,-.005]))*.7))
    C=np.stack(C,1); N2=np.stack(NL,1); dd=nz_(np.gradient(C,axis=1)); W=nz_(np.cross(dd,N2)+1e-9); tw=r.uniform(-.6,.6,n)[:,None,None]; W=nz_(W*np.cos(tw)+np.cross(dd,W)*np.sin(tw)); la=r.uniform(*larg,n)*np.where(mou,.62,1.); e=np.array([.8,1,1,.95,.75,.6,.5])[:k] if k<=7 else np.ones(k); ao=(.40+.60*np.linspace(0,1,k)**.7)[None]*np.where(mou,1.1,1.)[:,None]*(.72+.28*S(-.15,-.06,yy))[:,None]
    return meches(M,C,N2,W,la,rects_barbe(r,n),MECHE,np.asarray(col)*r.uniform(.78,1.15,(n,1)),lambda v:q_un(len(v),'hea'),np.clip(ao,0,1),'barbe',e)
def sourcils(M,K,p,g=2,n=40,col=(.50,.47,.44)):
    v=p['v']; r=np.random.default_rng(g); C=[];N=[];W=[];bv=K.sanst if False else K.tout
    for s in(1,-1):
        for i in range(n):
            t=(i+r.random())/n; x=mel(.012,.052,t); y=YEUX+SOURCIL(t)+r.uniform(-.0026,.0022); h=bv.ray_cast(mathutils.Vector((s*x,y,.3)),mathutils.Vector((0,0,-1)),.4)
            if h[0] is None: continue
            q=np.array(h[0]); m=np.array(h[1]); d=nz(np.array([s*(.75+.4*t),.62*(1-t)-.30*t,.06])); d=nz(d-m*(d@m)+m*.22); L=.0115; C.append([q+m*.0002,q+m*.0012+d*L*.5,q+m*.0010+d*L-m*.0012]); N.append([m]*3); W.append([nz(np.cross(d,m))]*3)
    n=len(C); return meches(M,np.array(C),np.array(N),np.array(W),np.full(n,.0068),rects_poil(r,n),MECHE,np.tile(col,(n,1)),lambda v:q_un(len(v),'hea'),np.full((n,3),.85),'sourcils')
def tresse(M,C,ray,Q,pas=.030,seg=6,col=(1,1,1),fin=True,dens=9): # trois brins croisés le long d'une courbe lissée
    C=np.asarray(C,float); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]); n=max(8,int(L[-1]/pas*dens/2)); s=np.linspace(0,L[-1],n); c=np.stack([np.interp(s,L,C[:,i]) for i in range(3)],1); c=gaussian_filter1d(c,1.2,axis=0,mode='nearest'); d=nz_(np.gradient(c,axis=0)); u=np.zeros((n,3)); f=np.array([0,0,1.]) if abs(d[0][2])<.9 else np.array([0,1.,0]); u[0]=nz(np.cross(d[0],f))
    for i in range(1,n): x=u[i-1]-d[i]*(u[i-1]@d[i]); u[i]=nz(x)
    w=np.cross(d,u); th=s/pas*np.pi; r=np.interp(s/L[-1],[0,.06,.75,1],[.85,1,.88,.55])*ray; P=[]
    for k in range(3):
        a=th+k*TAU/3; q=c+u*(np.sin(a)*r*.92)[:,None]+w*(np.sin(2*a)*r*.42)[:,None]; c0=.5+.5*np.random.default_rng(k).random(); P.append(tube(M,q,r*.74,MECHE,np.asarray(col)*(.80+.30*c0),Q,seg,nom='tresse',rect=(.5+(k+.28)/16,.012,.5+(k+.72)/16,.012+min(.12,L[-1]*.5)),aplati=.8))
    return c,r,d
# --- fourrure : touffes couchées sur une surface ---
def touffes(M,P,N,D,larg,long,Q,g=1,k=3,leve=.45,tombe=.6,col=(1,1,1),ao=1.,nom='fourrure',pointe=.55):
    n=len(P); r=np.random.default_rng(g); L=np.broadcast_to(long,(n,))*r.uniform(.7,1.25,n); d=nz_(D+N*leve*r.uniform(.3,1.7,(n,1))+r.normal(0,.28,(n,3))); C=[P-N*.004]; NN=[N]
    for i in range(1,k): d=nz_(d+np.array([0,-1.,0])*tombe/k-N*leve*.35/k); C.append(C[-1]+d*(L/(k-1))[:,None]); NN.append(nz_(N+d*.25))
    C=np.stack(C,1); NN=np.stack(NN,1); dd=nz_(np.gradient(C,axis=1)); W=nz_(np.cross(dd,NN)+1e-9); tw=r.uniform(-.7,.7,n)[:,None,None]; W=nz_(W*np.cos(tw)+np.cross(dd,W)*np.sin(tw)); c=r.integers(0,8,n); l=r.integers(0,2,n); f=r.random(n)<.5; u0=.5+c/16+.002; u1=.5+(c+1)/16-.002; R=np.stack([np.where(f,u1,u0),.502+l*.125,np.where(f,u0,u1),.502+l*.125+.121],1); te=.5+.5*BR(P,9.)[:n]; ton=np.asarray(col)*(r.uniform(.80,1.18,(n,1))*(.62+.75*te[:,None])); a=(np.linspace(.62,1.,k)[None]*np.broadcast_to(np.asarray(ao,float).reshape(-1,1),(n,1)))
    return meches(M,C,NN,W,np.broadcast_to(larg,(n,))*r.uniform(.8,1.25,n),R,TOUFFE,ton,Q,np.clip(a,0,1),nom)
def seme(P,N,n,g,poids=None): # tire n points sur une grille (a,b,3)
    a,b=P.shape[:2]; T,_=grille(P); v=P.reshape(-1,3); w=np.ones(len(v)) if poids is None else np.asarray(poids).ravel(); t,bb,r=tirage(v,T,w,n,g); return interp(v,T,t,bb),nz_(interp(N.reshape(-1,3),T,t,bb)),t,bb,T
