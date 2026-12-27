# Vêtements et armures. q : finesse (1 = de près, .5 = à mi-distance).
from pilosite import *
MARINE=(.022,.028,.038); BRUN=(.150,.088,.046); BORDEAUX=(.036,.0080,.0088); NOIRCI=(.045,.040,.038)
ent=lambda n,q,m=3:max(m,int(round(n*q)))
def epaules(K,na,ne,e1,ep,lisse=1.,e0=1.12,C=(0,1.30,-.015),bosses=.012,g=0): # surface posée sur les épaules : a autour du cou, e de haut en bas (radians)
    C=np.array(C); a=np.linspace(-np.pi,np.pi,na+1); t=np.linspace(0,1,ne); R=np.zeros((na+1,ne)); E=np.zeros((na+1,ne)); A=np.linspace(-np.pi,np.pi,97)[:-1]; Es=np.linspace(-.45,1.25,44); G=np.zeros((96,44))
    for i,x in enumerate(A):
        for j,e in enumerate(Es):
            d=mathutils.Vector((np.sin(x)*np.cos(e),np.sin(e),np.cos(x)*np.cos(e))); h=K.sanst.ray_cast(mathutils.Vector(C)+d*.75,-d,.74); G[i,j]=(np.array(h[0])-C)@np.array(d) if h[0] else np.nan
    m=np.isnan(G); G[m]=np.nanmedian(G); G3=np.concatenate([G]*3); from scipy.ndimage import grey_closing; G3=gaussian_filter(grey_closing(G3,(9,7)),(2.2*lisse,1.5*lisse))[95:193]
    P=np.zeros((na+1,ne,3)); 
    for i in range(na+1):
        x=a[i]; e=e0+(e1(x)-e0)*t; r=map_coordinates(G3,[np.full(ne,(x+np.pi)/TAU*96+1),(e+.45)/1.70*43],order=1,mode='nearest')+(ep(x,t) if callable(ep) else ep); P[i]=C+np.stack([np.sin(x)*np.cos(e),np.sin(e),np.cos(x)*np.cos(e)],1)*r[:,None]
    P+=nz_(P-C)*(bosses*BR.fbm(P.reshape(-1,3)+g,7.,2).reshape(na+1,ne,1)); P[-1]=P[0]; return P
def q_epaulesv(v): return q_epaule(q_torse(v),v.reshape(-1,3),.66,.150,.300)
def manteau(M,K,q,e1,ep=.024,n=900,long=.080,larg=.052,col=(1,1,1),fond=(.30,.22,.15),g=4,dens=None,ouvre=None,k=3):
    na,ne=ent(44,q,16),ent(12,q,5); P=epaules(K,na,ne,e1,ep,g=g); _,N=grille(P,True); C=np.array([0,1.30,-.015])
    piece_grille(M,P,POIL,np.asarray(fond)*(.75+.5*(.5+.5*BR(P.reshape(-1,3),6.)))[:,None],q_epaulesv,ferme=True,nom='manteau'); s=np.sign((N*nz_(P-C)).sum()); N=N*s; D=nz_(np.gradient(P,axis=1)); t=np.linspace(0,1,ne); w=(.95+.6*t+1.4*(t>.86))[None]*np.ones((na+1,1)); w=w*np.linalg.norm(np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)),axis=-1)**0
    m=ent(n,q*q if q<1 else 1,60); f=1 if q>=1 else 1.7; p,nn,tt,b,T=seme(P,N,m,g,w); d=nz_(interp(D.reshape(-1,3),T,tt,b)); tv=interp(np.broadcast_to(t[None,:,None],(na+1,ne,1)).reshape(-1,1),T,tt,b)[:,0]; touffes(M,p,nn,d,larg*f,long*(.8+.45*tv),q_epaulesv,g,k if q>=1 else 2,.40,.75,col); return P,N
def carrure(M,K,q,mat,col,ep=.020,equipe=False,plis=.004,bas=.10): # épaules d'une tunique ou d'un haubert
    P=epaules(K,ent(44,q,16),ent(9,q,4),lambda a:bas-.10*S(.9,1.4,abs((a+np.pi)%TAU-np.pi))*S(2.3,1.9,abs((a+np.pi)%TAU-np.pi)),ep,1.2,1.16,bosses=plis); piece_grille(M,P,mat|(EQUIPE if equipe else 0),col,lambda v:q_epaule(q_torse(v),v.reshape(-1,3),.62,.150,.285),ferme=True,nom='carrure')
def cape(M,K,q,bas,col,mat=LAINE,larg=1.22,haut=1.475,g=2,ampl=1.,rmax=.40,z0=-.030,equipe=False):
    na,nb=ent(46,q,12),ent(26,q,7); u=np.linspace(-1,1,na+1)[:,None]; t=np.linspace(0,1,nb+1)[None]; y=haut+(bas-haut)*t; r0=np.random.default_rng(g); ph=r0.random(9)*TAU; w=S(0,.55,t)
    f=0
    for i,(fr,am) in enumerate(((3.4,1.),(5.3,.72),(7.9,.42),(12.3,.16))): x=np.sin(u*fr*np.pi*.5*(1+.10*np.sin(t*3+ph[i]))+ph[i]+t*(.5-.25*i)); f=f+am*np.sign(x)*np.abs(x)**.8
    f*=ampl*(.004+.030*t**.9); phi=u*larg; R=mel(.205,rmax,t**.85)+f+.010*np.sin(t*9+u*4+ph[5])*w; x=np.sin(phi)*R*1.10; z=z0-np.cos(phi)*R*mel(.86,.80,t)-.028*np.sin(np.pi*np.clip(t*1.6,0,1))*np.cos(phi)-.05*t; yb=np.clip(np.broadcast_to(y,x.shape),1.05,1.47); A_=np.pi-phi*1.05; Rb=K.R(np.broadcast_to(A_,x.shape),yb)+.030; k0=S(.34,.04,t)*np.ones_like(x); x=mel(x,np.sin(np.broadcast_to(A_,x.shape))*Rb,k0); z=mel(z,K.axe(yb)+np.cos(np.broadcast_to(A_,x.shape))*Rb,k0)
    y=np.broadcast_to(y,x.shape)+.030*(1-t)*np.cos(phi*1.1)+.012*np.sin(u*11+ph[6])*t**4-.02*np.abs(u)**3*t; P=np.stack([x,y,z],-1)
    def Q(P):
        v=P.reshape(-1,3); tt=np.broadcast_to(t,x.shape).ravel(); uu=np.abs(np.broadcast_to(u,x.shape).ravel()); a=S(.02,.40,tt); b=S(.35,1.,tt); Q=Qv(len(v)); Q[:,2]=1-a; Q[:,BN['ca1']]=a*(1-b); Q[:,BN['ca2']]=a*b; return Q
    c=np.asarray(col)*(.86+.22*BR.fbm(P.reshape(-1,3),5.,2)[:,None]+.10*S(.90,1.,np.broadcast_to(t,x.shape)).ravel()[:,None]*-1); return piece_grille(M,P,mat|(EQUIPE if equipe else 0),c,Q,nom='cape')
def buste(M,K,q,y0,y1,off,mat,col,taille=None,lisse=1.,na=60,ny=24,equipe=False,plis=0.,g=0,nom='buste'):
    a=np.linspace(0,TAU,ent(na,q,16)+1); y=np.linspace(y0,y1,ent(ny,q,6)); A,Y=np.meshgrid(a,y,indexing='ij'); P=K.pt(A,Y,off,lisse); 
    if plis: x=np.sin(A*7+Y*30+3*np.sin(A*2+g))*np.sin(Y*55+A*3+g); P+=np.stack([np.sin(A),0*A,np.cos(A)],-1)*(plis*x)[...,None]
    P[-1]=P[0]; return piece_grille(M,P,mat|(EQUIPE if equipe else 0),col,lambda P:q_epaule(q_torse(P),P.reshape(-1,3),.5,.150,.27),taille,ferme=True,nom=nom)
def jupe(M,K,q,y0,y1,off,evase,mat,col,na=64,ny=14,plis=.016,npl=11,g=1,taille=None,equipe=False,dechire=.012,nom='jupe',fente=0.,k=.84):
    a=np.linspace(0,TAU,ent(na,q,18)+1); t=np.linspace(0,1,ent(ny,q,5)); A,T=np.meshgrid(a,t,indexing='ij'); r0=np.random.default_rng(g); ph=r0.random(8)*TAU; R0=K.R(a,np.full(len(a),max(y0,.95)))[:,None]; rg=np.hypot(np.sin(A)*.205,np.cos(A)*.150); x=np.sin(A*npl+ph[0]+.7*np.sin(A*3+ph[1])+T*.6)+.5*np.sin(A*(npl*2-3)+ph[2]+T); x=np.sign(x)*np.abs(x)**.85
    R=np.maximum(R0+off,(rg+off)*S(0,.5,T))+evase*T**.9+plis*T**.7*x; Y=y0+(y1-y0)*T+dechire*T**6*(np.sin(A*5+ph[3])+.6*np.sin(A*23+ph[4])); C=K.axe(np.maximum(Y,.95)); P=np.stack([np.sin(A)*R,Y,C+np.cos(A)*R],-1); P[-1]=P[0]; return piece_grille(M,P,mat|(EQUIPE if equipe else 0),col,lambda P:q_jupe(P,1.0,.62,k),taille,ferme=True,nom=nom),P
def panneau(M,K,q,a0,a1,y0,y1,off,evase,mat=CUIR,col=(1,1,1),bord=2,pointe=0.,taille=None,larg=.022): # plaque de cuir bordée d'une bande rivetée, suspendue à la ceinture
    na,nb=ent(12,q,4),ent(12,q,4); s=np.linspace(0,1,na+1)[:,None]; t=np.linspace(0,1,nb+1)[None]; c=(a0+a1)/2; h=(a1-a0)/2; coin=np.abs(s*2-1); A=c+(s*2-1)*h*(1-.10*t+.0*t)*(1-.0*t); Y=y0+(y1-y0)*t*(1-.13*coin**3.2+pointe*(s-.5)); R0=np.maximum(K.R(A,np.full(A.shape,.97)),np.hypot(np.sin(A)*.200,np.cos(A)*.146)*S(0,.5,t)); R=R0+off+evase*t**.9+.006*np.sin(np.pi*s)*t; Yc=K.axe(np.maximum(Y,.95)); P=np.stack([np.sin(A)*R,np.broadcast_to(Y,R.shape),Yc+np.cos(A)*R],-1); p=piece_grille(M,P,mat,col,lambda P:q_jupe(P,1.,.62),taille,nom='panneau')
    _,N=grille(P); N*=np.sign((N*np.stack([np.sin(A),0*A,np.cos(A)],-1)).sum()); L=np.concatenate([P[0,:-1],P[:-1,-1],P[-1,::-1]]); Nl=np.concatenate([N[0,:-1],N[:-1,-1],N[-1,::-1]]); L=L+Nl*.002; m=L.mean(0)
    if bord is not None: # la bande suit le bord, arrondie aux coins
        s_=np.linspace(0,1,len(L)); u=np.linspace(0,1,ent(34,q,10)); L2=np.stack([np.interp(u,s_,gaussian_filter1d(L[:,i],.8,mode='nearest')) for i in range(3)],1); N2=nz_(np.stack([np.interp(u,s_,Nl[:,i]) for i in range(3)],1)); d=nz_(np.gradient(L2,axis=0)); w=np.cross(N2,d); w*=np.sign(((m-L2)*w).sum()); sangle(M,L2+w*larg*.42,N2,larg,.0045,lambda P:q_jupe(P,1.,.62),bord,col,nom='bord')
    return P
def jambes(M,K,q,col=(.075,.052,.036),bandes=(.32,.26,.19),botte=(.62,.5,.42),poil=(1,1,1),bande=True,haut_botte=.265,equipe=False,poils=130):
    for c,sg in(('L',1),('R',-1)):
        bv=K.membre['j'+c]; cx=lambda y:np.interp(y,[0,.075,.49,.92],[.105,.105,.1,.095])*sg; cz=lambda y:np.interp(y,[0,.075,.49,.92],[-.008,-.008,.012,0.])
        def tj(ys,na,ep,plis=None,lis=1.4):
            an=np.linspace(0,TAU,na+1); R=np.full((na+1,len(ys)),np.nan)
            for j,y in enumerate(ys):
                o=np.array([cx(y),y,cz(y)])
                for i in range(na):
                    d=np.array([np.sin(an[i]),0,np.cos(an[i])]); h=bv.ray_cast(mathutils.Vector(o+d*.22),mathutils.Vector(-d),.22); R[i,j]=(np.array(h[0])-o)@d if h[0] else np.nan
            m=np.nanmedian(R[:-1],0); m=np.where(np.isnan(m),np.nanmedian(m),m); R=np.where(np.isnan(R)|(R>m*1.7),m,R); R=gaussian_filter(np.concatenate([R[:-1]]*3),(na/16*lis,.8))[na:2*na+1]; R=R+(ep(ys) if callable(ep) else ep)
            if plis: R=R+plis(an[:,None],ys[None])
            P=np.stack([cx(ys)+np.sin(an)[:,None]*R,np.broadcast_to(ys,R.shape),cz(ys)+np.cos(an)[:,None]*R],-1); P[-1]=P[0]; return P
        pl=lambda a,y:.0045*np.sin(y*60+a*2*sg)*np.sin(a*3+y*17)+.007*np.abs(np.sin(y*42+a))*np.exp(-((y-.50)/.09)**2)
        P=tj(np.linspace(.96,.40,ent(22,q,7)),ent(20,q,8),lambda y:.012+.010*np.exp(-((y-.47)/.06)**2),pl); piece_grille(M,P,LIN,col,lambda P:q_jambe(P,c),ferme=True,nom='braies')
        if bande: P=tj(np.linspace(.455,.10,ent(26,q,7)),ent(18,q,8),.013,lambda a,y:.0035*(((y*25+a/TAU*sg)%1))); piece_grille(M,P,BANDE,bandes,lambda P:q_jambe(P,c),ferme=True,nom='bandes')
        # botte : tige puis pied
        ys=np.linspace(haut_botte,.045,ent(14,q,5)); P=tj(ys,ent(18,q,8),lambda y:.018+.006*S(haut_botte-.05,haut_botte,y),lambda a,y:.004*np.sin(y*85+a*sg)*S(.24,.10,y)); piece_grille(M,P,CUIR,botte,lambda P:q_jambe(P,c),ferme=True,nom='tige')
        s=np.linspace(0,1,ent(16,q,7)); th=np.linspace(0,TAU,ent(18,q,8)+1); z=mel(-.088,.196,s); hw=np.interp(s,[0,.06,.25,.45,.68,.85,.95,1],[.004,.030,.040,.043,.055,.050,.034,.002]); hh=np.interp(s,[0,.06,.18,.34,.50,.70,.88,1],[.04,.085,.120,.118,.088,.062,.050,.028]); ox=np.interp(s,[0,.5,1],[0,.004,-.004])*sg; ct,st=np.cos(th),np.sin(th); X=np.sign(ct)*np.abs(ct)**.8; Yy=np.where(st>0,np.abs(st)**.85,-np.abs(st)**.45); yc=np.minimum(.030,hh*.45); P=np.stack([cx(.05)+ox[None]+X[:,None]*hw[None],yc[None]+np.where(Yy[:,None]>0,Yy[:,None]*(hh-yc)[None],Yy[:,None]*(yc-.002)[None]),np.broadcast_to(z,(len(th),len(s)))-.0],-1); P[...,0]+=sg*(P[...,2]+.01)*.10; piece_grille(M,P,CUIR,np.asarray(botte)*.92,lambda P:(lambda Q:Q)(q_un(P.reshape(-1,3).shape[0],'fo'+c)),ferme=True,nom='pied')
        # lanières croisées sur la tige
        if q>=1:
            for y in(.205,.150,.098): an=np.linspace(0,TAU,13); C=tj(np.array([y,y-.004]),12,.026)[:,0]; N=np.stack([np.sin(an),0*an,np.cos(an)],1); sangle(M,C,N,.013,.004,lambda P:q_jambe(P,c),0,np.asarray(botte)*.7,ferme=True,nom='laniere')
        if poils:
            an=np.random.default_rng(3).random(ent(poils,q*q if q<1 else 1,26))*TAU; y=haut_botte+.012+.020*np.random.default_rng(4).random(len(an)); Pp=tj(np.linspace(haut_botte+.045,haut_botte-.02,4),12,.020); piece_grille(M,Pp,POIL,(.22,.16,.11),lambda P:q_jambe(P,c),ferme=True,nom='revers'); ib=np.interp(an,np.linspace(0,TAU,13),np.arange(13)); rr=.024+np.interp(an,np.linspace(0,TAU,13),np.linalg.norm(Pp[:,1,[0,2]]-np.array([cx(.27),cz(.27)]),axis=1)); p=np.stack([cx(y)+np.sin(an)*(rr-.012),y,cz(y)+np.cos(an)*(rr-.012)],1); N=np.stack([np.sin(an),0*an,np.cos(an)],1); touffes(M,p,N,np.tile([0,-1.,0],(len(an),1))+N*.5,.034*(1 if q>=1 else 1.8),.052,lambda v:q_jambe(v,c),8,3 if q>=1 else 2,.5,.6,poil,nom='poil botte')
def bras(M,K,q,haut=dict(mat=LAINE,col=MARINE),bas=dict(mat=LIN,col=BRUN),brassard=(1,1,1),fourrure=(1,1,1),equipe=False,nu=False,ourlet=True,longh=.36,lacets=4):
    for c,sg in(('L',1),('R',-1)):
        A,B=J['S'+c],J['W'+c]; Q=lambda P:q_bras(P,c)
        if bas and not nu: t=np.linspace(.20,.74,ent(30,q,8)); P,_=tube_membre(K,'b'+c,A,B,t,ent(20,q,8),lambda t:.013+.012*np.exp(-((t-.50)/.13)**2)-.006*S(.64,.74,t),plis=plis_manche(.6,.0085,11,sg+3)); piece_grille(M,P,bas['mat']|(EQUIPE if bas.get('eq') else 0),bas['col'],Q,ferme=True,nom='manche')
        if haut and not nu:
            t=np.linspace(-.06,longh,ent(20,q,6)); P,_=tube_membre(K,'b'+c,A,B,t,ent(22,q,8),lambda t:.017+.013*S(.05,longh,t),plis=plis_manche(.6,.008,8,sg+9)); p=piece_grille(M,P,haut['mat']|(EQUIPE if haut.get('eq') else 0),haut['col'],Q,ferme=True,nom='manche haute')
            if ourlet: C=P[:,-1]; tube(M,C-nz(B-A)*.004,.0075,haut['mat']|(EQUIPE if haut.get('eq') else 0),np.asarray(haut['col'])*.85,Q,6 if q>=1 else 4,.11,nom='ourlet')
        if brassard is not None:
            t=np.linspace(.655,.870,ent(14,q,4)); P,R=tube_membre(K,'b'+c,A,B,t,ent(20,q,8),lambda t:.012+.004*np.abs(t-.76)/.1,plis=lambda a,t,R:.0016*np.sin(t*190+a)); piece_grille(M,P,CUIR,np.asarray(brassard)*.80,Q,ferme=True,nom='brassard')
            if q>=1:
                d,u,w=repere_axe(B-A,(0,0,1))
                for ph,s_ in((0,1),(1.4,-1),(np.pi,1),(1.4+np.pi,-1))[:lacets]:
                    k=22; x=np.linspace(0,1,k); an=ph+s_*x*TAU*.95; tt=mel(.668,.858,x); cc=A+(B-A)*tt[:,None]; Ra=map_coordinates(R[:-1],[an%TAU/TAU*(len(R)-1),(tt-.655)/.215*(len(t)-1)],order=1,mode='grid-wrap')+.0025+(.002 if s_<0 else 0); N=u*np.cos(an)[:,None]+w*np.sin(an)[:,None]; sangle(M,cc+N*Ra[:,None],N,.0125,.0035,Q,0,np.asarray(brassard)*.62,nom='lacet')
            if fourrure is not None:
                r=np.random.default_rng(7)
                for tt,n,L,dd in((.660,ent(70,q*q if q<1 else 1,14),.046,-1),(.862,ent(46,q*q if q<1 else 1,10),.030,1)):
                    d,u,w=repere_axe(B-A,(0,0,1)); an=r.random(n)*TAU; cc=A+(B-A)*(tt+r.uniform(-.012,.012,n))[:,None]; j=0 if dd<0 else -1; Ra=np.interp(an,np.linspace(0,TAU,len(R)),R[:,j]); N=u*np.cos(an)[:,None]+w*np.sin(an)[:,None]; touffes(M,cc+N*(Ra+.001)[:,None],N,nz(B-A)*(.55*dd)+N*.8,.030*(1 if q>=1 else 1.8),L,Q,11,3 if q>=1 else 2,.35,.35,fourrure,nom='poil brassard')
def mains(M,K,nu=False,gant=None,u0=.815):
    B=K.B; v=B['v']; F=B['F'][(B['F']<13380).all(1)]; n=normales(v,tri(F))
    for c in'LR':
        A,W=J['S'+c],J['W'+c]; u=(v-A)@(W-A)/((W-A)@(W-A)); Q=B['Q']; b=Q[:,[BN[x+c] for x in('ua','fa','tw','ha')]].sum(1)>.5; ok=(b[F]&(u[F]>u0)).all(1); f=F[ok]; k,i=np.unique(f,return_inverse=True); T=tri(i.reshape(f.shape)); p=v[k]; N=n[k]; t=(p-A)@nz(W-A); a=np.arctan2(p[:,2]-W[2],(p-W)@np.cross(nz(W-A),[0,0,1.])); uv=np.stack([p[:,2]/.12,t/.12],1); d=np.linalg.norm(p-W,axis=1); c0=np.array([.62,.40,.30]) if gant is None else np.asarray(gant); col=c0*(.86+.20*BR.fbm(p,30.,2)[:,None]); 
        if gant is None: ar=S(.030,.055,np.linalg.norm(p-W-nz(W-A)*.0,axis=1)); col=col*np.array([1.08,.95,.92])*(1-.25*(1-ar))[:,None]
        qv=B['Q'][k]; M.ajoute(p,N,uv,T,PEAU if gant is None else CUIR,col,qv,nom='main')
def tete_seule(M,K,q): p=tete(M,K); yeux(M,K); return p
def queue(M,K,x,y0,L,g,col,q,larg=.020): # queue de fourrure pendue à la ceinture
    a=np.arcsin(np.clip(x/.15,-1,1)); y=np.linspace(y0,y0-L,8); R=np.maximum(K.R(np.full(8,a),np.maximum(y,.95)),.150)+.040+.05*np.linspace(0,1,8)**.9; C=np.stack([np.sin(a)*R+.008*np.sin(np.linspace(0,6,8)+g),y,K.axe(.97)+np.cos(a)*R],1); qj=lambda P:q_jupe(P,1.,.62,.70); tube(M,C,np.interp(np.linspace(0,1,8),[0,.3,1],[.006,larg*.5,.006]),POIL,np.asarray(col)*.35,qj,5,.2,nom='queue'); n=ent(60,q*q if q<1 else 1,12); r=np.random.default_rng(g); s=r.random(n); p=np.stack([np.interp(s,np.linspace(0,1,8),C[:,i]) for i in range(3)],1); an=r.random(n)*TAU; N=np.stack([np.cos(an),0*an,np.sin(an)],1); touffes(M,p+N*larg*.25,N,np.tile([0,-1.,0],(n,1))+N*.35,.026*(1 if q>=1 else 1.7),.050,qj,g,3 if q>=1 else 2,.3,.5,col,nom='poil queue')
def pendant(M,K,a,y0,L,larg,bande,off=.034,col=(1,1,1),q=1): # bout de sangle qui pend
    k=ent(14,q,5); y=np.linspace(y0,y0-L,k); A=np.full(k,a); R=np.maximum(K.R(A,np.maximum(y,.95)),np.hypot(np.sin(a)*.200,np.cos(a)*.146)*S(y0,y0-.15,y))+off+.058*np.linspace(0,1,k)**.9; C=np.stack([np.sin(a)*R,y,K.axe(np.maximum(y,.95))+np.cos(a)*R],1); C[:,0]+=.006*np.sin(np.linspace(0,4,k)); N=np.tile([np.sin(a),.12,np.cos(a)],(k,1)); w=np.full(k,larg); w[-1]*=.55; return sangle(M,C,N,w,.004,lambda P:q_jupe(P,1.,.62,.78),bande,col,nom='pendant')
# places sur la planche (u0,v0,u1,v1), en 2048
PL={'broche':(.75,.75,.875,.875),'boucle':(.875,.75,1.,.875),'umbo':(.75,.875,.875,1.),'clou':(.875,.875,.9375,.9375),'laiton':(.9375,.9375,1.,1.),'noir':(.875,.9375,.9375,1.),'oeil':(.9375,.875,1.,.9375),'hache':(.5,.75,.75,1.),'bouclier':(0,.5,.5,1.)}
# --- casques, camail, dépouille ---
def rayon_tete(K,y,a):
    out=[]
    for x in np.atleast_1d(a): d=mathutils.Vector((np.sin(x),0,np.cos(x))); h=K.tout.ray_cast(mathutils.Vector((0,y,-.012))+d*.3,-d,.3); out.append((np.array(h[0])-[0,y,-.012])@np.array(d) if h[0] else .09)
    return np.array(out)
def casque(M,K,q,haut=.165,pointe=1.,col=(.95,.94,.92),garni=(.80,.66,.40),nasal=True,lunettes=False,cote=True,y0=.034):
    na=ent(40,q,12); a=np.linspace(0,TAU,na+1); ar=np.minimum(a,TAU-a); rim=YEUX+y0-.050*S(.7,1.7,ar); R=gaussian_filter1d(np.concatenate([rayon_tete(K,YEUX+.030,a[:-1])]*3),1.5)[na:2*na+1]+.013; nt=ent(16,q,5); t=np.linspace(0,1,nt); prof=(1-t**(2.1 if pointe<.5 else 1.75))**(.58 if pointe<.5 else .80); prof[-1]=.02; top=YEUX+y0+haut; P=np.stack([np.sin(a)[:,None]*R[:,None]*prof,rim[:,None]+(top-rim[:,None])*t,-.012+np.cos(a)[:,None]*R[:,None]*prof],-1); Q=lambda v:q_un(len(v),'hea'); piece_grille(M,P,FER,col,Q,ferme=True,nom='casque')
    N=np.stack([np.sin(a),.12+0*a,np.cos(a)],1); C=np.stack([np.sin(a)*(R+.0015),rim+.011,-.012+np.cos(a)*(R+.0015)],1); sangle(M,C,N,.026,.0055,Q,0,garni,mat=FER,ferme=True,nom='bandeau',vlim=(.05,.2))
    if cote: # arête d'avant en arrière et de côté
        for ax in((0,np.pi),(np.pi/2,-np.pi/2)) if pointe>.5 else((0,np.pi),):
            pts=[]; nn=[]
            for sgn,x in((1,ax[0]),(-1,ax[1])):
                i=np.interp(x%TAU,a,np.arange(na+1)); L=np.stack([np.interp(i,np.arange(na+1),P[:,j,k]) for j in range(nt) for k in range(3)]).reshape(nt,3); pts.append(L if sgn>0 else L[::-1]); d=np.array([np.sin(x),0,np.cos(x)]); m=d*np.linspace(1,.15,nt)[:,None]+np.array([0,1,0])*np.linspace(.1,1,nt)[:,None]; nn.append(m if sgn>0 else m[::-1])
            C=np.concatenate([pts[0][:-1],pts[1]]); Nn=nz_(np.concatenate([nn[0][:-1],nn[1]])); sangle(M,C+Nn*.001,Nn,.019,.005,Q,0,garni,mat=FER,nom='arête',vlim=(.05,.2))
    if pointe>.5: tube(M,np.array([[0,top-.012,-.012],[0,top+.010,-.012],[0,top+.026,-.012]]),np.array([.013,.010,.002]),FER,garni,Q,8 if q>=1 else 5,.1,nom='pointe')
    if q>=1:
        for i in range(18): x=i/18*TAU; r=np.interp(x,a,R); y=np.interp(x,a,rim)+.011; disque(M,np.array([np.sin(x)*(r+.006),y,-.012+np.cos(x)*(r+.006)]),(np.sin(x),.1,np.cos(x)),(0,1.,0),.0050,.003,PL['laiton'],Q,ns=6,anneaux=(0,.8,1.))
    zf=lambda x,y:(lambda h:h[0][2] if h[0] else .10)(K.tout.ray_cast(mathutils.Vector((x,y,.3)),mathutils.Vector((0,0,-1)),.4))
    if nasal: y=np.linspace(YEUX+.052,YEUX-.044,ent(10,q,4)); z=np.array([max(zf(0,b),zf(.006,b))+.010 for b in y]); z=np.maximum(gaussian_filter1d(z,1.),-.012+R[0]+.004*0); w=np.interp(y,[YEUX-.044,YEUX-.030,YEUX+.01,YEUX+.05],[.030,.027,.019,.024]); sangle(M,np.stack([0*y,y,z+.002],1),np.tile([0,0,1.],(len(y),1)),w,.005,Q,0,garni,mat=FER,nom='nasal',vlim=(.05,.2))
    if lunettes:
        for s in(1,-1): th=np.linspace(0,TAU,ent(22,q,10)); x=s*(.033+.0335*np.cos(th)); y=YEUX-.004+.0275*np.sin(th)*(1-.0*np.cos(th)); z=np.array([zf(b,c) for b,c in zip(x,y)]); z=np.maximum(z,.070-(np.abs(x)-.02)*.35)+.010; z=gaussian_filter1d(z,2.,mode='wrap'); C=np.stack([x,y,z],1); C[-1]=C[0]; sangle(M,C,np.tile(nz(np.array([s*.35,0,1.])),(len(th),1)),.017,.0055,Q,0,garni,mat=FER,ferme=True,nom='lunettes',vlim=(.05,.2))
    return R,rim,a
def camail(M,K,q,R,rim,a,col=(1,1,1),bas=1.475,ouvre=.62): # mailles pendues au casque
    na=ent(34,q,10); x=np.linspace(ouvre,TAU-ouvre,na+1); t=np.linspace(0,1,ent(12,q,4)); r0=np.interp(x,a,R)-.002; y0=np.interp(x,a,rim)+.004; am=np.abs(x-np.pi); r1=.125+.030*np.sin(x)**2; Rr=r0[:,None]+(r1-r0)[:,None]*t**1.4+.004*np.sin(x*13)[:,None]*t; Y=y0[:,None]+(bas+.02*np.cos(x)[:,None]-y0[:,None])*t; P=np.stack([np.sin(x)[:,None]*Rr,Y,-.012+np.cos(x)[:,None]*Rr],-1); piece_grille(M,P,MAILLE,col,lambda v:q_cheveux(v,1.60,1.50),nom='camail')
def capuche(M,K,q,col=(.66,.60,.54),fond=(.105,.085,.068),n=460): # dépouille de loup : crâne, oreilles, museau
    na,nb=ent(36,q,12),ent(16,q,6); C0=np.array([0,1.735,-.020]); a=np.linspace(-np.pi,np.pi,na+1); t=np.linspace(0,1,nb); P=np.zeros((na+1,nb,3)); Q=lambda v:q_cheveux(v,1.58,1.46)
    for i,x in enumerate(a):
        for j,tt in enumerate(t):
            lim=mel(-.95,.42,S(1.05,.55,abs(x))); e=mel(1.50,lim,tt); d=np.array([np.sin(x)*np.cos(e),np.sin(e),np.cos(x)*np.cos(e)]); h=K.tout.ray_cast(mathutils.Vector(C0+d*.35),mathutils.Vector(-d),.35); r=min((np.array(h[0])-C0)@d if h[0] else .11,.17); P[i,j]=C0+d*(max(r,.085)+.026+.02*S(-.2,-.9,e))
    P=gaussian_filter(np.concatenate([P[:-1]]*3),(1.0,.7,0))[na:2*na+1]; P[-1]=P[0]; _,N=grille(P,True); N*=np.sign((N*nz_(P-C0)).sum()); piece_grille(M,P,POIL,fond,Q,ferme=True,nom='manteau'); D=nz_(np.gradient(P,axis=1)); f=1 if q>=1 else 1.7; m=ent(n,q*q if q<1 else 1,50); p,nn,tt,b,T=seme(P,N,m,21); d=nz_(interp(D.reshape(-1,3),T,tt,b)); touffes(M,p,nn,d,.036*f,.058,Q,22,3 if q>=1 else 2,.35,.5,col)
    # museau posé sur le front, truffe, crocs
    s=np.linspace(0,1,ent(9,q,4)); th=np.linspace(0,TAU,ent(14,q,6)+1); ax=np.stack([0*s,YEUX+.112-.020*s-.014*s**2,.070+.118*s],1); w=mel(.052,.024,s**.8); hh=mel(.036,.017,s**.8); X=ax[None]+np.stack([np.cos(th)[:,None]*w,np.sin(th)[:,None]*hh,0*np.cos(th)[:,None]*w],-1); piece_grille(M,X,POIL,np.asarray(fond)*1.1,Q,ferme=True,nom='manteau'); _,Nm=grille(X,True); Nm*=np.sign((Nm*(X-ax[None])).sum()); hautm=(np.sin(th)[:,None]>-.3)*np.ones(len(s)); p,nn,tt,b,T=seme(X,Nm,ent(110,q*q if q<1 else 1,14),23,hautm+1e-3); touffes(M,p,nn,np.tile([0,.1,-1.],(len(p),1)),.022*f,.032,Q,24,3 if q>=1 else 2,.22,.2,np.asarray(col)*1.05)
    c=ax[-1]; disque(M,c+[0,.004,.006],(0,.1,1.),(0,1.,0),.0135,.009,PL['noir'],Q,ns=10,col=(.25,.24,.24)); 
    for g in(1,-1):
        e0=np.array([g*.062,YEUX+.125,-.012]); e1=np.array([g*.082,YEUX+.176,-.022]); k=np.linspace(0,1,ent(6,q,3)); Cx=e0+(e1-e0)*k[:,None]; tube(M,Cx,np.interp(k,[0,.30,1],[.034,.033,.004]),POIL,np.asarray(fond)*1.1,Q,ent(9,q,5),.2,nom='manteau',aplati=.45); r=np.random.default_rng(30+g); m=ent(46,q*q if q<1 else 1,8); kk=r.random(m); an=r.random(m)*TAU; p=e0+(e1-e0)*kk[:,None]; N3=np.stack([np.cos(an),0*an,np.sin(an)*.5],1); touffes(M,p+N3*(.028*(1-kk))[:,None],nz_(N3),np.tile(nz(e1-e0),(m,1)),.020*f,.030,Q,31,3 if q>=1 else 2,.3,0,col)
        if q>=1: disque(M,np.array([g*.030,YEUX+.128,.092]),(g*.55,.45,.6),(0,1.,0),.0085,.006,PL['noir'],Q,ns=8,col=(.3,.24,.1))
        for z in(.110,.128,.146,.162): tube(M,np.array([[g*np.interp(z,[.07,.19],[.040,.020]),YEUX+.088-(z-.11)*.25,z],[g*np.interp(z,[.07,.19],[.036,.018]),YEUX+.070-(z-.11)*.25,z+.002]]),np.array([.0036,.0006]),PLANCHE*0+BOIS,(5.,5.4,6.),Q,4,.1,nom='croc') if q>=1 else None
def broche_petite(M,c,n,q,r=.022,quoi='broche',Q=q_torse): disque(M,c,n,(0,1.,0),r,r*.25,PL[quoi],Q,ns=20 if q>=1 else 8)
