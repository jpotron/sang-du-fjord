# Boîte à outils de couture : grilles, manches, sangles, mèches. Une pièce = sommets, normales, coutures (uv), triangles, matière, teinte, poids d'os.
import numpy as np, bpy, mathutils
from mathutils.bvhtree import BVHTree
from corps import *
from mh import tri
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates
TAU=2*np.pi
# matières répétées (taille d'un motif en mètres) ; à partir de 32 : planche unique (visage, mèches, fourrure, ornements)
PEAU,MATELAS,CUIR,SANGLE,LAINE,LIN,MAILLE,ECAILLE,POIL,FER,BOIS,BANDE=range(12); PLANCHE=32; MECHE=33; TOUFFE=34; OEIL=35; EQUIPE=64
TAILLE={PEAU:.12,MATELAS:.26,CUIR:.30,SANGLE:.25,LAINE:.11,LIN:.10,MAILLE:.112,ECAILLE:.20,POIL:.20,FER:.25,BOIS:.25,BANDE:.20}
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
mel=lambda a,b,t:a+(b-a)*t
def tangentes(v,n,uv,T):
    a,b,c=T.T; e1=v[b]-v[a]; e2=v[c]-v[a]; u1=uv[b]-uv[a]; u2=uv[c]-uv[a]; r=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1]; k=np.where(np.abs(r)<1e-14,0,1/np.where(r==0,1,r))[:,None]; tg=(e1*u2[:,1:]-e2*u1[:,1:])*k; bt=(e2*u1[:,:1]-e1*u2[:,:1])*k; A=np.zeros_like(v); C=np.zeros_like(v)
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]; tg*=ar/np.maximum(np.linalg.norm(tg,axis=1)[:,None],1e-12); bt*=ar/np.maximum(np.linalg.norm(bt,axis=1)[:,None],1e-12)
    for k in range(3): np.add.at(A,T[:,k],tg); np.add.at(C,T[:,k],bt)
    A-=n*(A*n).sum(1)[:,None]; A/=np.maximum(np.linalg.norm(A,axis=1)[:,None],1e-12); return A,np.sign((np.cross(n,A)*C).sum(1)+1e-20)
class Bruit: # bruit lisse 3D reproductible
    def __init__(s,g=1): s.t=np.random.default_rng(g).random((32,32,32))
    def __call__(s,p,f=1.): q=np.moveaxis(np.atleast_2d(p)*f,-1,0)%32; return map_coordinates(s.t,q,order=1,mode='grid-wrap')*2-1
    def fbm(s,p,f=1.,o=3): return sum(s(np.atleast_2d(p)+i*7.3,f*2**i)*.5**i for i in range(o))/(2-.5**(o-1))
BR=Bruit(3)
class Mes:
    def __init__(s): s.L=[]
    def ajoute(s,v,n,uv,T,mat,col,Q,ao=None,arete=0,occ=True,nom=''):
        v=np.asarray(v,float); N=len(v); col=np.broadcast_to(np.asarray(col,float),(N,3)).copy(); s.L.append(dict(v=v,n=np.asarray(n,float),uv=np.asarray(uv,float),T=np.asarray(T,int).reshape(-1,3),mat=np.full(N,mat) if np.isscalar(mat) else mat,col=col,Q=Q,ao=np.ones(N) if ao is None else np.asarray(ao,float),occ=occ,nom=nom)); return s.L[-1]
    def tout(s):
        o={k:np.concatenate([p[k] for p in s.L]) for k in('v','n','uv','mat','col','Q','ao')}; b=0; T=[]
        for p in s.L: T.append(p['T']+b); b+=len(p['v'])
        o['T']=np.concatenate(T); return o
def grille(P,ferme=False): # P : (na,nb,3) -> triangles et normales (couture dédoublée si ferme)
    a,b=P.shape[:2]; i=np.arange(a*b).reshape(a,b); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
    if ferme: G=np.concatenate([P[-2:-1],P,P[1:2]],0); du=G[2:]-G[:-2]
    else: du=np.gradient(P,axis=0)
    dv=np.gradient(P,axis=1); n=np.cross(du,dv); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12); return T,n
class Corps3:
    def __init__(s,B):
        s.B=B; s.v=B['v']; F=B['F']; b=(F<13380).all(1); s.F=F[b]; s.Q=B['Q']; T=tri(s.F); W=s.Q[T].mean(1); g=lambda *k:W[:,[BN[x] for x in k]].sum(1); s.T=T
        bras=g('uaL','faL','twL','haL','uaR','faR','twR','haR'); tete=g('hea'); jam=g('thL','shL','foL','thR','shR','foR')
        bv=lambda m:BVHTree.FromPolygons(s.v[:13380].tolist(),T[m].tolist()); s.torse=bv((bras<.35)&(tete<.5)); s.tout=bv(np.ones(len(T),bool)); s.sanst=bv(tete<.5); s.membre={}
        for c in'LR':
            sg=1 if c=='L' else -1; cx=s.v[T].mean(1)[:,0]*sg>0; s.membre['b'+c]=bv((bras>.25)&cx); s.membre['j'+c]=bv((jam>.35)&cx)
        s.ya=np.linspace(.86,1.60,60); z=[]
        for y in s.ya:
            q=[s.torse.ray_cast(mathutils.Vector((x,y,.6*g)),mathutils.Vector((0,0,-g)),1.2)[0] for g in(1,-1) for x in(-.03,.0,.03)]; q=[h[2] for h in q if h]; z.append((max(q)+min(q))/2 if q else np.nan)
        z=np.array(z); m=np.isnan(z); z[m]=np.interp(s.ya[m],s.ya[~m],z[~m]); s.za=gaussian_filter1d(z,4)
        s.table=s.radial(s.torse,np.linspace(.86,1.60,150),180); s.lisse=s.arrondi(s.table)
    def radial(s,bv,ys,na): # rayon du torse autour de l'axe, par angle (0 = devant, sens +x) et hauteur
        R=np.zeros((na+1,len(ys)))
        for j,y in enumerate(ys):
            c=mathutils.Vector((0,y,s.axe(y)))
            for i in range(na):
                a=i/na*TAU; d=mathutils.Vector((np.sin(a),0,np.cos(a))); h=bv.ray_cast(c+d*.6,-d,.6); R[i,j]=(h[0]-c).length if h[0] else np.nan
        R[na]=R[0]; s.ys=ys
        for i in range(na+1):
            m=np.isnan(R[i]); 
            if m.any() and not m.all(): R[i,m]=np.interp(np.flatnonzero(m),np.flatnonzero(~m),R[i,~m])
        return np.nan_to_num(R,nan=.12)
    def axe(s,y): return np.interp(y,s.ya,s.za)
    def arrondi(s,R): # le vêtement tend sur les bosses : on comble les creux puis on adoucit
        from scipy.ndimage import grey_closing
        E=np.concatenate([R[:-1]]*3); E=grey_closing(E,size=(19,23)); E=gaussian_filter(E,(4,5)); n=len(R)-1; E=E[n:2*n]; return np.concatenate([E,E[:1]])
    def R(s,a,y,lisse=1.):
        a,y=np.broadcast_arrays(np.asarray(a,float),np.asarray(y,float)); f=a.shape; a=np.atleast_1d(a)%TAU/TAU*(len(s.table)-1); y=np.clip((np.atleast_1d(y)-s.ys[0])/(s.ys[1]-s.ys[0]),0,len(s.ys)-1); g=lambda t:map_coordinates(t,[a,y],order=1,mode='nearest'); return (g(s.lisse)*lisse+g(s.table)*(1-lisse)).reshape(f)
    def pt(s,a,y,e=0.,lisse=1.): r=s.R(a,y,lisse)+e; return np.stack([np.sin(a)*r,np.broadcast_to(y,np.shape(r)).astype(float),s.axe(y)+np.cos(a)*r],-1)
# --- poids d'os ---
def Qv(n): return np.zeros((n,len(OS)))
def q_torse(v,epaule=False):
    v=v.reshape(-1,3); y=v[:,1]; Q=Qv(len(v)); a=S(1.00,1.12,y); b=S(1.13,1.27,y); Q[:,0]=1-a; Q[:,1]=a*(1-b); Q[:,2]=a*b
    if epaule: q_epaule(Q,v)
    return Q
def q_epaule(Q,v,maxi=.60,x0=.150,x1=.290):
    for s,k in(('L',1),('R',-1)): w=S(x0,x1,v[:,0]*k-(v[:,1]-1.45)*.35)*maxi; Q*=(1-w)[:,None]; Q[:,BN['ua'+s]]+=w
    return Q
def q_jupe(v,haut=1.0,bas=.62,k=.84,large=.10):
    v=v.reshape(-1,3); t=S(haut,bas,v[:,1])*k; s=S(-large,large,v[:,0]); Q=Qv(len(v)); Q[:,0]=1-t; Q[:,BN['thL']]=t*s; Q[:,BN['thR']]=t*(1-s); return Q
def q_bras(v,c): # épaule -> main, avec torsion répartie
    v=v.reshape(-1,3); a,e,w=J['S'+c],J['E'+c],J['W'+c]; u=(v-a)@(e-a)/((e-a)@(e-a)); t=(v-e)@(w-e)/((w-e)@(w-e)); Q=Qv(len(v)); ep=S(-.05,.42,u); co=S(-.20,.20,(u-1)*L1/.29+0) if False else S(-.055,.055,(v-e)@nz(nz(e-a)+nz(w-e))); k=S(.05,.55,t)
    Q[:,BN['cl'+c]]=(1-ep)*(1-co); Q[:,BN['ua'+c]]=ep*(1-co); Q[:,BN['fa'+c]]=co*(1-k); Q[:,BN['tw'+c]]=co*k; return Q
def q_jambe(v,c):
    v=v.reshape(-1,3); y=v[:,1]; Q=Qv(len(v)); h=S(.99,.84,y); g=S(.56,.43,y); p=S(.115,.055,y); Q[:,0]=1-h; Q[:,BN['th'+c]]=h*(1-g); Q[:,BN['sh'+c]]=h*g*(1-p); Q[:,BN['fo'+c]]=h*g*p; return Q
def q_un(n,k): Q=Qv(n); Q[:,BN[k]]=1; return Q
# --- tubes autour d'un membre ---
def repere_axe(d,h=(0,0,1)): d=nz(d); u=nz(np.cross(d,np.cross(np.asarray(h,float),d))); return d,u,np.cross(d,u)
def tube_membre(K,cle,A,B_,t,na,ep,lisse=2.,plis=None,ref=(0,0,1),ecr=None):
    # surface autour du segment A->B_, en suivant la peau à l'épaisseur ep(t) ; t : positions le long de l'axe (0..1)
    A,B_=np.asarray(A,float),np.asarray(B_,float); d,u,w=repere_axe(B_-A,ref); bv=K.membre[cle]; R=np.zeros((na,len(t))); an=np.arange(na)/na*TAU
    for j,tt in enumerate(t):
        c=A+(B_-A)*tt
        for i,a in enumerate(an):
            q=u*np.cos(a)+w*np.sin(a); h=bv.ray_cast(mathutils.Vector(c+q*.16),mathutils.Vector(-q),.16); R[i,j]=(np.array(h[0])-c)@q if h[0] else np.nan
    m=np.nanmedian(R,0); m=np.where(np.isnan(m),np.nanmedian(m),m); R=np.where(np.isnan(R)|(R>m*1.6)|(R<m*.5),m,R); R=gaussian_filter(np.concatenate([R]*3),(na/24*lisse,lisse*.6))[na:2*na]; R=np.concatenate([R,R[:1]]); an=np.append(an,TAU); e=ep(np.asarray(t)) if callable(ep) else ep; R=R+e
    if plis is not None: R=R+plis(an[:,None],np.asarray(t)[None],R)
    C=A+(B_-A)*np.asarray(t)[:,None]; P=C[None]+(u*np.cos(an)[:,None]+w*np.sin(an)[:,None])[:,None]*R[...,None]; return P,R
def plis_manche(L,force=.006,n=9,g=0,serre=1.): # anneaux de tissu tassé, brisés et de travers
    r=np.random.default_rng(g); ph=r.random(8)*TAU
    def f(a,t,R):
        x=t*n+.55*np.sin(a+ph[0])+.30*np.sin(2*a+ph[1])+.25*np.sin(t*7+ph[2]); k=np.abs(((x)%1)-.5)*2; k=k**1.4; m=.55+.45*np.sin(a*2+x*1.7+ph[3]); return force*(1-k)*m*serre+force*.4*np.sin(a*5+t*9+ph[4])*np.sin(t*np.pi)
    return f
def piece_grille(M,P,mat,col,Q,taille=None,uv=None,ferme=False,ao=None,retourne=False,nom='',occ=True,uv0=(0,0)):
    a,b=P.shape[:2]; T,n=grille(P,ferme)
    if uv is None:
        t=taille or TAILLE[mat&31 if mat<PLANCHE else 0] if np.isscalar(mat) else taille; du=np.linalg.norm(np.diff(P,axis=0),axis=-1).mean(1); dv=np.linalg.norm(np.diff(P,axis=1),axis=-1).mean(0); U=np.concatenate([[0],np.cumsum(du)])/t; V=np.concatenate([[0],np.cumsum(dv)])/t
        if ferme: U*=max(1,round(U[-1]))/U[-1]
        uv=np.stack(np.broadcast_arrays(U[:,None]+uv0[0],V[None]+uv0[1]),-1)
    c0=P[:-1].mean(0)[None] if ferme else np.stack([0*P[...,1],P[...,1],0*P[...,1]-.012],-1) # l'endroit regarde vers l'extérieur
    if ((n*(P-c0)).sum()<0)!=retourne: T=T[:,::-1]; n=-n
    c=np.asarray(col,float); c=c.reshape(-1,3) if c.ndim==3 else c; return M.ajoute(P.reshape(-1,3),n.reshape(-1,3),uv.reshape(-1,2),T,mat,c,Q if not callable(Q) else Q(P.reshape(-1,3)),None if ao is None else np.broadcast_to(ao,(a,b)).ravel(),nom=nom,occ=occ)
# --- sangle : ruban épais posé le long d'une courbe ; bande : partie de la planche des sangles (0..3) ---
def sangle(M,C,N,larg,ep,Q,bande=0,col=(1,1,1),mat=SANGLE,ferme=False,taille=.25,biseau=.18,uv0=0.,nom='sangle',bout=False,vlim=None):
    C=np.asarray(C,float); N=np.asarray(N,float); n=len(C); d=np.gradient(C,axis=0)
    if ferme: d[0]=d[-1]=C[1]-C[-2]
    d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9); N=N-d*(N*d).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True); W=np.cross(N,d); larg=np.broadcast_to(larg,(n,)).astype(float); h=larg/2
    prof=[(-1,-.35),(-1,.55),(-1+biseau*2,1),(1-biseau*2,1),(1,.55),(1,-.35)]; P=np.stack([C+W*(h*x)[:,None]+N*(ep*y) for x,y in prof],1); v0,v1=vlim or(bande*.25+.012,(bande+1)*.25-.012); vv=[0,.03,biseau,1-biseau,.97,1]; L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))])/taille
    if ferme: L*=max(1,round(L[-1]*2)/2)/L[-1]
    uv=np.stack(np.broadcast_arrays((L+uv0)[:,None],np.array([mel(v0,v1,x) for x in vv])[None]),-1); T,_=grille(P); nn=np.stack([-W,nz_(-W*.8+N*.6),nz_(-W*.15+N),nz_(W*.15+N),nz_(W*.8+N*.6),W],1); q=Q(P.reshape(-1,3)) if callable(Q) else Q
    # les triangles doivent regarder vers l'extérieur
    a=P.reshape(-1,3)[T]; s=(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])*nn.reshape(-1,3)[T[:,0]]).sum(); T=T if s>0 else T[:,::-1]; return M.ajoute(P.reshape(-1,3),nn.reshape(-1,3),uv.reshape(-1,2),T,mat,col,q,nom=nom)
def nz_(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def ceinture(M,K,y0,larg,ep,off,Q=q_torse,tilt=0.,vague=None,n=72,bande=0,col=(1,1,1),a0=0,a1=TAU,**k):
    a=np.linspace(a0,a1,n); y=y0+tilt*np.sin(a)+(vague(a) if vague else 0); C=K.pt(a,y,off); e=1e-2; N=np.cross(K.pt(a+e,y,off)-K.pt(a-e,y,off),np.array([0,1.,0])); N=nz_(N); N*=np.sign((N*np.stack([np.sin(a),0*a,np.cos(a)],1)).sum(1))[:,None]; return sangle(M,C,N,larg,ep,Q,bande,col,ferme=abs(a1-a0-TAU)<1e-6,**k)
# disque bombé (broche, boucle, rivet) ; rect : place dans la planche (u0,v0,u1,v1)
def disque(M,c,n,h,r,bombe,rect,Q,col=(1,1,1),ns=28,mat=PLANCHE,anneaux=(0,.35,.7,.93,1.,1.),nom='disque'):
    n=nz(n); u=nz(np.cross(h,n)); w=np.cross(n,u); a=np.arange(ns+1)/ns*TAU; P=[]; UV=[]; NN=[]
    for i,q in enumerate(anneaux):
        z=bombe*(1-q*q) if i<len(anneaux)-1 else -.35*abs(bombe)-.003; p=c+(u*np.cos(a)[:,None]+w*np.sin(a)[:,None])*r*q+n*z; P.append(p); UV.append(np.stack([mel(rect[0],rect[2],.5+.5*q*np.cos(a)),mel(rect[1],rect[3],.5-.5*q*np.sin(a))],1)); k=2*bombe*q/r if i<len(anneaux)-1 else 6; NN.append(nz_(n+(u*np.cos(a)[:,None]+w*np.sin(a)[:,None])*k))
    P=np.stack(P,1); T,_=grille(P); NN=np.stack(NN,1); A=P.reshape(-1,3)[T]; s=(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0])*n).sum(); T=T if s>0 else T[:,::-1]; v=P.reshape(-1,3); return M.ajoute(v,NN.reshape(-1,3),np.stack(UV,1).reshape(-1,2),T,mat,col,Q(v) if callable(Q) else np.tile(Q,(len(v),1)),nom=nom)
# --- mèches et touffes : bandes découpées, lumière prise sur la forme d'ensemble ---
def meches(M,C,N,W,larg,rects,mat,col,Q,ao=None,nom='meches',effile=None): # C : (n,k,3) courbes ; N : normales de lumière (n,k,3) ; W : travers (n,k,3) ; larg : (n,) ; rects : (n,4) u0,v0 (racine),u1,v1 (pointe)
    n,k=C.shape[:2]; h=(np.asarray(larg)[:,None]*(effile if effile is not None else np.ones(k))[None]/2)[...,None]; P=np.stack([C-W*h,C+W*h],2); t=np.linspace(0,1,k); uv=np.zeros((n,k,2,2)); uv[:,:,0,0]=rects[:,0:1]; uv[:,:,1,0]=rects[:,2:3]; uv[...,1]=(rects[:,1:2]+(rects[:,3:4]-rects[:,1:2])*t)[:,:,None]; i=np.arange(n*k*2).reshape(n,k,2); q=np.stack([i[:,:-1,0],i[:,1:,0],i[:,1:,1],i[:,:-1,1]],-1).reshape(-1,4); T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); nn=np.repeat(N[:,:,None],2,2).reshape(-1,3); v=P.reshape(-1,3)
    c=np.asarray(col,float); c=np.repeat(c[:,None],k*2,1).reshape(-1,3) if c.ndim==2 else c; A=None if ao is None else np.repeat(np.broadcast_to(ao,(n,k))[:,:,None],2,2).ravel(); return M.ajoute(v,nn,uv.reshape(-1,2),T,mat,c,Q(v) if callable(Q) else Q,A,occ=False,nom=nom)
def tube(M,C,r,mat,col,Q,seg=8,taille=None,ref=(0,0,1),uv=None,nom='tube',bouts=False,rect=None,aplati=1.): # corde, manche, tresse
    C=np.asarray(C,float); n=len(C); r=np.broadcast_to(r,(n,)).astype(float); d=nz_(np.gradient(C,axis=0)); u=np.zeros((n,3)); u[0]=nz(np.cross(d[0],np.cross(np.asarray(ref,float),d[0])+1e-6))
    for i in range(1,n): x=u[i-1]-d[i]*(u[i-1]@d[i]); u[i]=x/max(np.linalg.norm(x),1e-9)
    w=np.cross(d,u); a=np.arange(seg+1)/seg*TAU; rad=u[:,None]*np.cos(a)[None,:,None]+w[:,None]*np.sin(a)[None,:,None]*aplati; P=(C[:,None]+rad*r[:,None,None]).transpose(1,0,2); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]); t=taille or .25
    if rect is not None: UV=np.stack(np.broadcast_arrays(mel(rect[0],rect[2],a/TAU)[:,None],mel(rect[1],rect[3],(L/L[-1]))[None]),-1)
    else: k=max(1,round(TAU*r.mean()/t*2))/2; UV=np.stack(np.broadcast_arrays((L/t)[None],(a/TAU*k)[:,None]),-1)
    p=piece_grille(M,P,mat,col,Q,uv=UV,ferme=True,nom=nom); A=p['v'][p['T']]; ce=np.repeat(C[None],seg+1,0).reshape(-1,3)[p['T'][:,0]]
    if (np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0])*(A[:,0]-ce)).sum()<0: p['T']=p['T'][:,::-1]; 
    if (p['n']*(p['v']-np.repeat(C[None],seg+1,0).reshape(-1,3))).sum()<0: p['n']=-p['n']
    return p
