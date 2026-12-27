# Corps d'homme libre (MPFB / MakeHuman, CC0) -> amené sur le squelette du jeu (REST de 03-mesh.js). Mètres, y vers le haut, z vers l'avant, +x côté gauche du personnage.
from mh import *
import ctypes, subprocess, tempfile, hashlib
def outil_c(): # cuisson.c compilé une fois
    s=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cuisson.c'); o=os.path.join(tempfile.gettempdir(),'cuisson-'+hashlib.md5(open(s,'rb').read()).hexdigest()[:8]+'.so')
    if not os.path.exists(o): subprocess.run(['gcc','-O3','-ffast-math','-shared','-fPIC','-o',o,s,'-lm'],check=True)
    return ctypes.CDLL(o)
T_=D+'targets/'
OS=['hip','spi','che','nec','hea','clL','uaL','faL','haL','clR','uaR','faR','haR','thL','shL','foL','thR','shR','foR','ca1','ca2','twL','twR']; BN={n:i for i,n in enumerate(OS)}
AD=np.array([.77,-.638,0]); AD/=np.linalg.norm(AD); L1,L2=.29,.32
def repos():
    J={'hip':(0,.96,0),'spi':(0,1.09,0),'che':(0,1.29,0),'nec':(0,1.53,-.01),'hea':(0,1.62,.005)}
    for k,s in((1,'L'),(-1,'R')):
        S=np.array([k*.185,1.45,-.01]); d=AD*[k,1,1]; J.update({'S'+s:S,'E'+s:S+np.array([k*.77,-.638,0])*L1,'W'+s:S+np.array([k*.77,-.638,0])*(L1+L2),'H'+s:(k*.095,.92,0),'K'+s:(k*.1,.49,.012),'A'+s:(k*.105,.075,-.008)})
    return {k:np.array(v,float) for k,v in J.items()}
J=repos()
def cible2(v,n,k):
    if abs(k)<1e-6: return
    for l in gzip.open(T_+n+'.target.gz','rt'):
        l=l.split()
        if len(l)==4 and l[0]!='#': v[int(l[0])]+=k*np.array([float(x) for x in l[1:]])
def deux(d,k): return {f'{d}/{c}-{n}':w for n,w in k.items() for c in'lr'}
_M=None
def modele():
    global _M
    if _M is None: _M=obj()
    v,t,F,FT,G=_M; return v.copy(),t,F,FT,G
def base(muscle=.85,poids=.55,age=.2,ideal=.55,visage={},taille=1.80):
    v,t,F,FT,G=modele(); mu={'averagemuscle':1-(muscle-.5)*2,'maxmuscle':(muscle-.5)*2}; po=({'minweight':1-poids*2,'averageweight':poids*2} if poids<=.5 else {'averageweight':2-poids*2,'maxweight':poids*2-1})
    for a,k in(('young',1-age),('old',age)):
        cible(v,'caucasian-male-'+a,k)
        for m,x in mu.items():
            for p,y in po.items(): cible(v,f'universal-male-{a}-{m}-{p}',x*y*k); cible(v,f'proportions/male-{a}-{m}-{p}-idealproportions',x*y*ideal*k)
    for n,k in visage.items(): cible2(v,n,k)
    g=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json')); r=json.load(open(D+'rigs/standard/rig.game_engine.json')); r=r.get('bones',r)
    v*=.1; v[:,1]-=v[:13380,1].min(); v*=taille/v[:13380,1].max(); cub={k[6:]:v[a[0][0]:a[0][1]+1].mean(0) for k,a in g.items() if k.startswith('joint-')}; A={}
    for n,b in r.items():
        q=[]
        for e in('head','tail'):
            h=b[e]; q.append(cub[h['cube_name'][6:]] if h['strategy']=='CUBE' else v[h['vertex_indices']].mean(0))
        A[n]=(q[0],q[1])
    W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']; nm=[n for n in A if n!='Root']; P=np.zeros((len(v),len(nm)))
    for i,n in enumerate(nm):
        for a,w in W.get(n,[]): P[a,i]=w
    P/=np.maximum(P.sum(1,keepdims=True),1e-9); return dict(v=v,t=t,F=F,FT=FT,G=G,J=A,nm=nm,P=P,g=g,cub=cub)
nz=lambda a:a/np.linalg.norm(a)
def lbs(v,P,nm,R):
    o=np.zeros_like(v); s=np.zeros(len(v))
    for i,n in enumerate(nm):
        if n in R and P[:,i].max()>0: A,p,d=R[n]; w=P[:,i]; s+=w; o+=w[:,None]*((v-p)@A.T+d)
    return o+(1-s)[:,None]*v
def poing(B,repli=(.62,1.38,.95),pouce=(-.8,.5,.5)):
    Jm=B['J']; R={}
    for c in('_l','_r'):
        a,b=Jm['index_01'+c][0],Jm['pinky_01'+c][0]; h=Jm['middle_01'+c][0]-Jm['hand'+c][0]; ax=nz(b-a)
        # sens de flexion : vers la paume
        pa=np.cross(a-b,h)*(1 if c=='_r' else -1); pa=nz(pa); s=np.sign(np.cross(ax,h)@pa); ax=ax*s
        for f,k in(('index',.92),('middle',1.),('ring',1.03),('pinky',1.05)):
            A=np.eye(3); d=None
            for q in(1,2,3):
                n=f'{f}_0{q}{c}'; p=Jm[n][0]; d2=p if d is None else (p-pp)@A.T+d; A=tourne(ax,repli[q-1]*k)@A; d=d2; pp=p; R[n]=(A.copy(),p,d2)
        # pouce : il passe par-dessus les doigts repliés
        A=np.eye(3); d=None; u=nz(Jm['thumb_03'+c][0]-Jm['thumb_01'+c][0]); axp=nz(np.cross(u,pa+.35*nz(b-a)))
        for q in(1,2,3):
            n=f'thumb_0{q}{c}'; p=Jm[n][0]; d2=p if d is None else (p-pp)@A.T+d; A=tourne(axp,pouce[q-1])@A; d=d2; pp=p; R[n]=(A.copy(),p,d2)
        B['paume'+c]=pa
    B['v']=lbs(B['v'],B['P'],B['nm'],R); return B
def rot2(a,b): # rotation la plus courte de a vers b
    a,b=nz(a),nz(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-9 else tourne(c,np.arctan2(s,a@b))
def repere(x,z): x=nz(x); z=nz(z-x*(x@z)); return np.stack([x,np.cross(z,x),z],1)
def etire(d,k): d=nz(d); return np.eye(3)+(k-1)*np.outer(d,d)
CREUX=(-.012,.031) # place du manche dans le poing : le long des doigts, vers la paume
def ajuste(B,gros=1.,main=.98):  # chaque os du modèle va sur l'os du jeu
    Jm=B['J']; v,P,nm=B['v'],B['P'],B['nm']; R={}
    # torse et tête : hauteurs recalées, puis bras et jambes amenés sur leurs articulations
    ys=np.array([0,Jm['thigh_l'][0][1],Jm['upperarm_l'][0][1],Jm['neck_01'][0][1],Jm['head'][0][1],3]); yr=np.array([ys[0]+.92-ys[1],.925,1.452,1.55,1.660,1.660+3-ys[4]])
    dz_=np.interp; zc=[-.0,-.014,-.012-Jm['upperarm_l'][0][2]*.6,-.012-Jm['neck_01'][0][2],-.018-Jm['head'][0][2]+.012,-.018-Jm['head'][0][2]+.012]
    def tors(q): q=np.atleast_2d(q); o=q.copy(); o[:,1]=np.interp(q[:,1],ys,yr); o[:,2]=q[:,2]+np.interp(q[:,1],ys,zc); return o
    t=tors(v); idx={n:i for i,n in enumerate(nm)}; bras=np.zeros(len(v)); o=np.zeros_like(v); reste=np.ones(len(v))
    for c,s,k in(('_l','L',1),('_r','R',-1)):
        S,El,W=J['S'+s],J['E'+s],J['W'+s]; a,e,w=Jm['upperarm'+c][0],Jm['lowerarm'+c][0],Jm['hand'+c][0]; d=nz(W-El)
        def os(n,p,q,p2,q2,g=1.):  # de p->q vers p2->q2
            R0=rot2(q-p,q2-p2); K=etire(q2-p2,np.linalg.norm(q2-p2)/np.linalg.norm(q-p)/g)*g; return (K@R0,p,p2)
        ex=np.array([k*.012,0,0]); R['clavicle'+c]=None
        R['upperarm'+c]=os('ua',a,e,S+ex,El,gros)
        # main : doigts le long de l'avant-bras, rangée des doigts vers l'avant (+z) ; le creux du poing tombe sur l'articulation W
        kn=Jm['index_01'+c][0]-Jm['pinky_01'+c][0]; h=Jm['middle_01'+c][0]-w; M0=repere(h,kn); M1=repere(d,np.array([0,0,1.])); Rm=M1@M0.T*main
        pa=B['paume'+c]; cre=Jm['middle_01'+c][0]+nz(h)*CREUX[0]+pa*CREUX[1]; po=W-Rm@(cre-w)
        R['hand'+c]=(Rm,w,po); R['lowerarm'+c]=os('fa',e,w,El,po,gros*.98)
        # torsion : le haut de l'avant-bras garde l'angle du coude, le bas celui de la main
        for n in nm:
            if n.endswith(c) and any(f in n for f in('index','middle','ring','pinky','thumb')): R[n]=R['hand'+c]
        hh,kk,aa=Jm['thigh'+c][0],Jm['calf'+c][0],Jm['foot'+c][0]; R['thigh'+c]=os('th',hh,kk,J['H'+s],J['K'+s],gros); R['calf'+c]=os('sh',kk,aa,J['K'+s],J['A'+s],gros); f=Jm['ball'+c][0]-aa; f[1]=0; R['foot'+c]=R['ball'+c]=(rot2(f,np.array([k*.10,0,1.])),aa,J['A'+s])
    for i,n in enumerate(nm):
        w=P[:,i:i+1]
        if R.get(n) is None: o+=w*t if not n.startswith('clavicle') else w*(t*np.array([1,1,1])-np.array([np.sign(1 if n.endswith('_l') else -1)*(Jm['upperarm_l'][0][0]-.197),0,0])*np.clip(np.abs(t[:,:1])/Jm['upperarm_l'][0][0],0,1))
        else: A,p,q=R[n]; o+=w*((v-p)@A.T+q)
    r=P.sum(1); 
    te=(r<.5); o[te]=t[te]; B['v0']=v; B['v']=o; B['R']=R
    # poids sur les os du jeu
    Q=np.zeros((len(v),len(OS))); w={n:P[:,i] for i,n in enumerate(nm)}; Q[:,0]+=w['pelvis']; Q[:,1]+=w['spine_01']; Q[:,2]+=w['spine_02']+w['spine_03']; Q[:,3]+=w['neck_01']; Q[:,4]+=w['head']; Q[te,4]=1
    for c,s in(('_l','L'),('_r','R')):
        ma=w['hand'+c].copy()
        for f in('thumb','index','middle','ring','pinky'):
            for q in'123': ma+=w[f'{f}_0{q}{c}']
        Q[:,BN['cl'+s]]=w['clavicle'+c]; Q[:,BN['ua'+s]]=w['upperarm'+c]; El,W=J['E'+s],J['W'+s]; u=np.clip((o-El)@(W-El)/((W-El)@(W-El)),0,1); k=np.clip((u-.05)/.55,0,1); k=k*k*(3-2*k); Q[:,BN['fa'+s]]=w['lowerarm'+c]*(1-k); Q[:,BN['tw'+s]]=w['lowerarm'+c]*k; Q[:,BN['ha'+s]]=ma; Q[:,BN['th'+s]]=w['thigh'+c]; Q[:,BN['sh'+s]]=w['calf'+c]; Q[:,BN['fo'+s]]=w['foot'+c]+w['ball'+c]
    B['Q']=Q/np.maximum(Q.sum(1,keepdims=True),1e-9); return B
def voir(v,T,C,chemin,az=0,el=0,c=(0,1,0),h=2.0,W=700,H=900):  # aperçu rapide
    import ctypes as ct; L=outil_c(); p=lambda a,t:a.ctypes.data_as(ct.POINTER(t)); ca,sa,ce,se=np.cos(az),np.sin(az),np.cos(el),np.sin(el); q=v-np.array(c); x=q[:,0]*ca-q[:,2]*sa; z=q[:,0]*sa+q[:,2]*ca; y=q[:,1]*ce-z*se; z=q[:,1]*se+z*ce; s=H/h
    S=np.stack([W/2+x*s,H/2-y*s,z],1).astype('f4'); N=normales(v,T); l=nz(np.array([.5,.7,.6])); lx=N@np.array([l[0]*ca+l[2]*sa,l[1],-l[0]*sa+l[2]*ca]); Co=(C*(.25+.75*np.clip(lx,0,1))[:,None]*255).astype('f4'); im=np.full((H,W,3),70,'f4'); zb=np.full((H,W),-1e9,'f4'); T=T.astype('i4').copy()
    L.rendu(W,H,len(v),p(S,ct.c_float),p(Co,ct.c_float),len(T),p(T,ct.c_int),p(im,ct.c_float),p(zb,ct.c_float)); import cv2; cv2.imwrite(chemin,im[...,::-1]) if chemin else None; return im[...,::-1]
