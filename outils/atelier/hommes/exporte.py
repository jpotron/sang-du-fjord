# Écrit donnees/hommes.bin (maillages) et donnees/hom/*.webp (matières).   python3 exporte.py [textures] [maillages]
import sys,os,json,time; from hommes import *; from armes import *; from planche import planche; import matieres as mt, cv2
from PIL import Image
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/donnees/'; ECH=12000
def occ(o,cartes,n=40,porte=.22,g=1): # lumière du ciel arrivant à chaque sommet
    v=o['v'].astype(float); Nn=o['n']; T=o['T']; op=~cartes[T[:,0]]&o['occ'][T[:,0]]; bv=BVHTree.FromPolygons(v.tolist(),T[op].tolist()); r=np.random.default_rng(g); k=np.arange(n)+.5; z=np.sqrt(1-k/n); ph=k*2.39996; dl=np.stack([np.cos(ph)*np.sqrt(k/n),np.sin(ph)*np.sqrt(k/n),z],1); out=np.ones(len(v)); V=mathutils.Vector
    for i in range(len(v)):
        m=Nn[i]; t=np.cross(m,[1,0,0] if abs(m[0])<.8 else [0,1,0]); t/=np.linalg.norm(t); b=np.cross(m,t); a=r.random()*TAU; t,b=t*np.cos(a)+b*np.sin(a),b*np.cos(a)-t*np.sin(a); D=dl@np.stack([t,b,m]); p=V(v[i]+m*.006); s=0.
        for d in D:
            h=bv.ray_cast(p,V(d),porte)
            if h[0] is None: s+=1
            else: s+=min(1,(h[3]/porte)**1.2)*.75
        out[i]=s/n
    return np.clip(out,0,1)
def reduire(v,n,uv,mat,col,Q,ao,T,cible): # simplification de Blender ; les coutures sont recollées avant, puis rouvertes pour garder le dépliage
    if len(T)<=cible: return v,n,uv,mat,col,Q,ao,T
    _,pr,inv=np.unique(np.round(v*2e4).astype(int),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); nb=np.bincount(inv).astype(float)[:,None]; moy=lambda a:np.stack([np.bincount(inv,a[:,k]) for k in range(a.shape[1])],1)/nb; F=inv[T]; ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]); F=F[ok]; Tk=T[ok]
    me=bpy.data.meshes.new('a'); me.from_pydata(v[pr].tolist(),[],F.tolist()); me.update(); ob=bpy.data.objects.new('a',me); bpy.context.scene.collection.objects.link(ob); assert len(me.loops)==F.size; L=np.array([l.vertex_index for l in me.loops]); assert (L==F.ravel()).all(); u=me.uv_layers.new(name='u'); u.data.foreach_set('uv',uv[Tk.ravel()].astype('f4').ravel()); A=np.concatenate([moy(col),moy(ao[:,None]),mat[pr][:,None].astype(float),moy(n),moy(Q)],1)
    for i in range(A.shape[1]): a=me.attributes.new(f'a{i}','FLOAT','POINT'); a.data.foreach_set('value',A[:,i].astype('f4'))
    m=ob.modifiers.new('d','DECIMATE'); m.ratio=cible/len(T); m.use_collapse_triangulate=True; d=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(d).to_mesh(); nv=len(e.vertices)
    def g(k): x=np.zeros(nv,'f4'); e.attributes[k].data.foreach_get('value',x); return x
    V=np.zeros(nv*3,'f4'); e.vertices.foreach_get('co',V); V=V.reshape(-1,3); e.calc_loop_triangles(); TT=np.zeros(len(e.loop_triangles)*3,'i4'); e.loop_triangles.foreach_get('vertices',TT); TL=np.zeros(len(TT),'i4'); e.loop_triangles.foreach_get('loops',TL); UV=np.zeros(len(e.loops)*2,'f4'); e.uv_layers['u'].data.foreach_get('uv',UV); UV=UV.reshape(-1,2)[TL]; A2=np.stack([g(f'a{i}') for i in range(A.shape[1])],1); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    cle=np.concatenate([TT[:,None],np.round(UV*512).astype(int)],1); _,p2,i2=np.unique(cle,axis=0,return_index=True,return_inverse=True); w=TT[p2]; A2=A2[w]; Q2=np.clip(A2[:,8:],0,1); return V[w].astype(float),nz_(A2[:,5:8]),UV[p2].astype(float),np.round(A2[:,4]).astype(int),A2[:,:3],Q2/np.maximum(Q2.sum(1,keepdims=True),1e-9),A2[:,3],i2.ravel().reshape(-1,3)
def assemble(M,red={},ao_n=40):
    L=[]
    for p in M.L:
        k=red.get(p['nom']); 
        if k: v,n,uv,mat,col,Q,ao,T=reduire(p['v'],p['n'],p['uv'],p['mat'],p['col'],p['Q'],p['ao'],p['T'],int(len(p['T'])*k)); p=dict(p,v=v,n=n,uv=uv,mat=mat,col=col,Q=Q,ao=ao,T=T)
        # coutures répétées : ramenées près de zéro, morceau par morceau
        t=p['mat']&63; 
        if (t<32).all(): p['uv']=p['uv']-np.round((p['uv'].min(0)+p['uv'].max(0))/2); assert np.abs(p['uv']).max()<8,(p['nom'],p['uv'].max())
        p['occ']=np.full(len(p['v']),p['occ'] is not False if not isinstance(p['occ'],np.ndarray) else True); L.append(p)
    M.L=L=L[::-1]; o=M.tout(); o['deux']=np.concatenate([np.full(len(p['T']),p['nom'] in DEUX) for p in L]) # les pièces du dessus d'abord : ce qu'elles cachent n'est pas calculé
    o['occ']=np.concatenate([p['occ'] for p in L]); noms=np.concatenate([[i]*len(p['v']) for i,p in enumerate(L)]); m=o['mat']&63; cartes=(m==MECHE)|(m==TOUFFE); tr=np.array(['tresse' in p['nom'] for p in L])[noms]; 
    a=occ(o,cartes&~tr,ao_n); o['ao']=np.where(cartes&~tr,o['ao']*np.clip(.35+.75*a,0,1),o['ao']*a); cc=cartes[o['T'][:,0]]; vu=cc|(o['ao'][o['T']].max(1)>.012); o['T']=o['T'][vu]; o['deux']=o['deux'][vu]; return o,cartes # triangles pris en sandwich : retirés
DEUX={'cape','jupe','panneau','camail','manteau','manche haute','galon','bord','face'} # vues des deux côtés
def ecrit(o,cartes,rep='',libre=False):
    v,n,uv,T=o['v'],o['n'],o['uv'],o['T']; ar=np.linalg.norm(np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]),axis=1); DX=o['deux'][ar>1e-10]; T=T[ar>1e-10]; t,ts=tangentes(v,n,uv,T); u=np.unique(T); m=np.full(len(v),-1); m[u]=np.arange(len(u)); T=m[T]; c=cartes[u]; F=c[T[:,0]]; S1=~F&~DX; S2=~F&DX; T=np.concatenate([T[S1],T[S2],T[F]]); f0=int((~F).sum()*3); d0=int(S1.sum()*3); D=np.dtype([('p','<i2',4),('n','i1',4),('t','i1',4),('uv','<i2',2),('c','u1',4),('j','u1',4),('w','u1',4)]); s=np.zeros(len(u),D); q=lambda a:np.round(np.clip(a,-1,1)*127)
    s['p'][:,:3]=np.round(v[u]*ECH); s['n'][:,:3]=q(n[u]); s['n'][:,3]=np.round(np.clip(o['ao'][u],0,1)*127); s['t'][:,:3]=q(t[u]); s['t'][:,3]=np.where(ts[u]<0,-127,127); s['uv']=np.round(uv[u]*4096); s['c'][:,:3]=np.round(np.sqrt(np.clip(o['col'][u],0,2)/2)*255); s['c'][:,3]=o['mat'][u]; Q=o['Q'][u]; i=np.argsort(-Q,1)[:,:4]; w=np.take_along_axis(Q,i,1); w/=w.sum(1,keepdims=True); w=np.round(w*255).astype(int); w[:,0]+=255-w.sum(1); s['j']=i; s['w']=w
    # ordre des sommets : premier usage, pour le cache de la puce
    f=np.unique(T.ravel(),return_index=True); od=f[0][np.argsort(f[1])]; r=np.empty(len(od),int); r[od]=np.arange(len(od)); s=s[od]; T=r[T]; assert len(s)<65536; return s.tobytes(),T.astype('<u2').tobytes(),dict(n=len(s),ni=int(T.size),d0=d0,f0=f0)
def textures():
    os.makedirs(R+'hom',exist_ok=True); C,D=mt.toutes(); K=Corps3(ajuste(poing(base(**CORPS[0])))); M=Mes(); p=tete(M,K); PC,PD=planche(p); sv=lambda a,f,**k:(Image.fromarray(np.round(np.clip(a,0,1)*255).astype(np.uint8)).save(R+'hom/'+f,**k),print(f,os.path.getsize(R+'hom/'+f)//1024,'ko'))
    gr=lambda L:np.concatenate([np.concatenate(L[i:i+4],1) for i in(0,4,8)]); sv(gr(C),'mat-c.webp',quality=86,method=5,exact=True); sv(gr([mt.quarts(d) for d in D]),'mat-d.webp',quality=82,method=5); sv(PC,'planche-c.webp',quality=88,method=5,exact=True); sv(mt.quarts(PD),'planche-d.webp',quality=80,method=5); print('clarté moyenne de chaque matière (HOM_GAIN dans 02b-hommes.js, pour celles qui se teignent) :',[round(float(g),3) for g in mt.GAIN])
def maillages(liste=None):
    hd={'hommes':[],'armes':{}}; B=[]; o_=0
    def range_(o,c):
        nonlocal o_
        a,b,d=ecrit(o,c); d['o']=o_; d['io']=o_+len(a); x=a+b; x+=b'\0'*(-len(x)%4); B.append(x); o_+=len(x); return d
    for i,f in enumerate(FAITS):
        t=time.time(); K=Corps3(ajuste(poing(base(**CORPS[i])))); L=[]
        for l,(q,red,ao) in enumerate(((1,{'main':.26,'tete':.70 if i in(0,3) else .5,'corps':.8},40),(.42,{'main':.07,'tete':.14,'oeil':.12,'corps':.25},24),(.26,None,16))):
            M=Mes(); f(M,K,q)
            if l==2: # silhouette lointaine : on ne garde que les grandes pièces
                P2=[]
                for p in M.L:
                    k=p['nom']; y=p['v'][:,1]
                    if k in('cheveux','barbe','fourrure'): P2.append(tronque(p,{'cheveux':64,'barbe':22,'fourrure':90}[k]))
                    elif k=='sangle':
                        if 1.0<y.mean()<1.12 and np.ptp(y)<.16: P2.append(p)
                    elif (p['mat'][0]&63) in(MECHE,TOUFFE) or k in('oeil','laniere','ourlet','lacet','bague','disque','bord','pendant','queue','croc','couteau','bourse','col','arête','pointe','revers','lunettes','nasal','bandeau','tunique') and not(k=='tunique' and i==1): continue
                    else:
                        if k=='manteau': p['col']=p['col']*2.
                        P2.append(p)
                M.L=P2; red={p['nom']:.42 for p in P2 if (p['mat'][0]&63) not in(MECHE,TOUFFE)}; red.update({'tete':.05,'main':.035,'corps':.08,'manteau':.7,'cape':.8})
            o,c=assemble(M,red,ao); d=range_(o,c); L.append(d)
        hd['hommes'].append(L); print(f.__name__,[(d['n'],d['ni']//3) for d in L],round(time.time()-t,1),'s',flush=True)
    for k,f in ARMES.items():
        L=[]
        for q in(1,.3): M=Mes(); f(M,q); o,c=assemble(M,{},32); L.append(range_(o,c))
        hd['armes'][k]=L; print(k,[(d['n'],d['ni']//3) for d in L])
    j=json.dumps(hd,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); import gzip; open(R+'hommes.bin','wb').write(gzip.compress(np.array([len(j),2],'<u4').tobytes()+j+b''.join(B),9,mtime=0)); print('hommes.bin',os.path.getsize(R+'hommes.bin')//1024,'ko')
def tronque(p,n): # garde n mèches sur l'ensemble, élargies
    T=p['T']; v=p['v']; k=len(v); u=np.unique(T); 
    # une mèche = bloc de sommets consécutifs
    c=np.zeros(k,int); c[1:]=(np.arange(1,k)%2==0); s=int(np.diff(np.flatnonzero(np.concatenate([[True],np.abs(np.diff(p['uv'][:,1]))>1e-9]))).min()) if False else None
    t0=T.min(1); t1=T.max(1); br=[0]; m=0
    o=np.argsort(t0); fin=0; blocs=[]
    for i in o:
        if t0[i]>=fin: blocs.append([t0[i],t1[i]+1]); fin=t1[i]+1
        else: blocs[-1][1]=max(blocs[-1][1],t1[i]+1); fin=blocs[-1][1]
    g=np.random.default_rng(1).permutation(len(blocs))[:n]; ks=np.zeros(k,bool); vv=v.copy(); f=min(2.6,(len(blocs)/n)**.5)
    for i in g: a,b=blocs[i]; ks[a:b]=1; x=vv[a:b].reshape(-1,2,3); m=x.mean(1,keepdims=True); vv[a:b]=(m+(x-m)*f).reshape(-1,3)
    return dict(p,v=vv,T=T[ks[T].all(1)])
if __name__=='__main__':
    a=sys.argv[1:] or ['textures','maillages']
    if 'textures' in a: textures()
    if 'maillages' in a: maillages()
