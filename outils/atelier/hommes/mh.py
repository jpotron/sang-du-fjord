# Corps humain : maillage, morphologie, articulations et poids de MPFB (MakeHuman, CC0). Mètres, y vers le haut, z vers l'avant du visage, +x côté gauche.
import numpy as np, json, gzip, os
D=os.environ.get('MPFB','/home/claude/mh/mpfb2/src/mpfb/data')+'/'
def obj():
    v=[];t=[];F=[];FT=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l[:2]=='v ': v.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ': t.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ': g=l[2:].strip()
        elif l[:2]=='f ':
            q=[x.split('/') for x in l.split()[1:]]; a=[int(x[0])-1 for x in q]; b=[int(x[1])-1 for x in q]
            if len(a)==3: a.append(a[2]); b.append(b[2])
            F.append(a);FT.append(b);G.append(g)
    return np.array(v),np.array(t),np.array(F),np.array(FT),np.array(G)
def cible(v,n,k):
    if abs(k)<1e-6: return
    for l in gzip.open(D+'targets/macrodetails/'+n+'.target.gz','rt'):
        l=l.split()
        if len(l)==4 and l[0]!='#': v[int(l[0])]+=k*np.array([float(x) for x in l[1:]])
def tourne(ax,a):
    ax=np.asarray(ax,float); ax=ax/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def normales(v,T):
    n=np.zeros_like(v); f=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]])
    for k in range(3): np.add.at(n,T[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def tri(F): a=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); return a[(a[:,0]!=a[:,1])&(a[:,1]!=a[:,2])&(a[:,0]!=a[:,2])]
# Catmull-Clark ; A : attributs interpolés linéairement (poids), UV portés par les coins de faces
def subdiv(v,F,FT,t,A=None,plat=False):
    nv=len(v); fc=v[F].mean(1); e=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); es=np.sort(e,1); u,inv=np.unique(es,axis=0,return_inverse=True); inv=inv.ravel(); ne=len(u); cnt=np.bincount(inv,minlength=ne); fi=np.repeat(np.arange(len(F)),4)
    mid=v[u].mean(1); s=np.zeros((ne,3)); np.add.at(s,inv,fc[fi]); bord=cnt!=2; ep=np.where(bord[:,None],mid,(v[u].sum(1)+s)/4)
    if plat: vn=v.copy(); ep=mid
    else:
        n=np.zeros(nv); np.add.at(n,F.ravel(),1); q=np.zeros((nv,3)); np.add.at(q,F.ravel(),np.repeat(fc,4,0)); r=np.zeros((nv,3)); m=np.zeros(nv)
        for k in(0,1): np.add.at(r,u[:,k],mid); np.add.at(m,u[:,k],1)
        n1=np.maximum(n,1)[:,None]; vn=(q/n1+2*r/np.maximum(m,1)[:,None]+(n1-3)*v)/n1; vb=np.zeros(nv,bool); vb[u[bord].ravel()]=1; rb=np.zeros((nv,3)); mb=np.zeros(nv)
        for k in(0,1): np.add.at(rb,u[bord][:,k],mid[bord]); np.add.at(mb,u[bord][:,k],1)
        vn[vb]=(v[vb]*2+rb[vb]*2/np.maximum(mb[vb],1)[:,None])/4; vn[n==0]=v[n==0]
    V=np.concatenate([vn,ep,fc]); E=nv+inv.reshape(-1,4); C=nv+ne+np.arange(len(F)); N=np.concatenate([np.stack([F[:,k],E[:,k],C,E[:,k-1]],1) for k in range(4)])
    # UV
    et=np.stack([FT,np.roll(FT,-1,1)],2).reshape(-1,2); ut,it=np.unique(np.sort(et,1),axis=0,return_inverse=True); it=it.ravel(); TT=np.concatenate([t,t[ut].mean(1),t[FT].mean(1)]); ET=len(t)+it.reshape(-1,4); CT=len(t)+len(ut)+np.arange(len(F)); NT=np.concatenate([np.stack([FT[:,k],ET[:,k],CT,ET[:,k-1]],1) for k in range(4)])
    if A is None: return V,N,NT,TT
    return V,N,NT,TT,np.concatenate([A,A[u].mean(1),A[F].mean(1)])
def extrait(F,garde): return F[garde]
def compacte(v,F,*A):
    u,i=np.unique(F,return_inverse=True); return (v[u],i.reshape(F.shape),u,*[a[u] for a in A])
