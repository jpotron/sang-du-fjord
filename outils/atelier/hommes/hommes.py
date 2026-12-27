# Les cinq combattants.
from tenues import *
def vis(f=.7,**k): # f : sourcils froncés
    d={'chin/chin-jaw-drop-incr':.3,'chin/chin-width-incr':.4,'chin/chin-prominent-incr':.3,'head/head-square':.3,**deux('cheek',{'cheek-bones-incr':.5,'cheek-inner-decr':.45,'cheek-volume-decr':.4}),'nose/nose-hump-incr':.25,'nose/nose-scale-depth-incr':.15,'nose/nose-width2-incr':.1,'nose/nose-point-width-incr':.2,'eyebrows/eyebrows-trans-forward':.50,'eyebrows/eyebrows-trans-down':.5,'eyebrows/eyebrows-angle-down':.45,'expression/units/caucasian/eyebrows-left-down':f,'expression/units/caucasian/eyebrows-right-down':f,'expression/units/caucasian/eye-left-slit':.09,'expression/units/caucasian/eye-right-slit':.09,**deux('eyes',{'eye-scale-decr':.3,'eye-bag-incr':.25}),'mouth/mouth-scale-horiz-incr':.15,'mouth/mouth-angles-down':.3,'expression/units/caucasian/mouth-compression':.7,'mouth/mouth-scale-vert-decr':.35,'forehead/forehead-temple-decr':.2,'neck/neck-scale-horiz-incr':.5,'neck/neck-scale-depth-incr':.3,'head/head-age-incr':.25}
    d.update({a.replace('__','/').replace('_','-'):b for a,b in k.items()}); return d
def joueur(M,K,q):
    p=tete_seule(M,K,q); f=1 if q>=1 else 1.9
    mains(M,K); jambes(M,K,q); bras(M,K,q)
    buste(M,K,q,1.0,1.50,.012,LAINE,MARINE,nom='tunique',na=40,ny=10)
    jupe(M,K,q,1.01,.585,.012,.050,LAINE,MARINE,plis=.013,npl=9)
    buste(M,K,q,1.02,1.47,.022,MATELAS,(1,1,1),nom='cuirasse')
    # sangles de poitrine, baudriers
    ceinture(M,K,1.428,.050,.006,.030,bande=2,n=ent(46,q,14)); ceinture(M,K,1.362,.056,.006,.031,bande=1,n=ent(46,q,14),tilt=-.012)
    ceinture(M,K,1.262,.052,.006,.033,tilt=-.150,bande=0,n=ent(50,q,14)); ceinture(M,K,1.250,.030,.005,.029,tilt=.135,bande=0,n=ent(50,q,14),col=(.8,.75,.7))
    # large ceinture gravée, ceinturon à boucle, deux ceintures de hanche
    a=np.linspace(0,TAU,ent(52,q,14)); ar=np.minimum(a,TAU-a); ceinture(M,K,1.100,.088+.034*np.exp(-(ar/.42)**2),.007,.031,bande=1,n=len(a),vague=lambda a:.013*np.exp(-(np.minimum(a,TAU-a)/.42)**2)); ceinture(M,K,1.030,.050,.008,.036,bande=2,n=len(a),tilt=.004)
    ceinture(M,K,.978,.034,.006,.040,bande=0,n=len(a),tilt=.022,Q=lambda P:q_jupe(P,.99,.62)); ceinture(M,K,.958,.028,.006,.046,bande=0,n=len(a),tilt=-.026,col=(.85,.8,.75),Q=lambda P:q_jupe(P,.99,.62))
    c=K.pt(0.,1.032,.046); disque(M,c,(0,0,1.),(0,1.,0),.046,.010,PL['boucle'],lambda v:q_torse(v),ns=28 if q>=1 else 12)
    if q>=1:
        for a_ in(-.62,.62,-1.15,1.15,2.3,-2.3): c=K.pt(a_,1.030,.044); disque(M,c,(np.sin(a_),0,np.cos(a_)),(0,1.,0),.0155,.006,PL['clou'],lambda v:q_torse(v),ns=12,anneaux=(0,.6,1.,1.))
        for a_ in(-.45,-.9,-1.35,.45,.9,1.35): c=K.pt(a_,1.362-.012*np.sin(a_),.037); disque(M,c,(np.sin(a_),0,np.cos(a_)),(0,1.,0),.0085,.004,PL['clou'],lambda v:q_torse(v),ns=8,anneaux=(0,.7,1.))
    # jupes de cuir
    for s in(1,-1):
        panneau(M,K,q,*sorted((s*.30,s*1.02)),.985,.640,.030,.062,pointe=-s*.16); panneau(M,K,q,*sorted((s*1.08,s*1.86)),.985,.690,.026,.058); panneau(M,K,q,*sorted((s*1.92,s*3.04)),.985,.665,.028,.060)
    pendant(M,K,-.235,1.00,.335,.034,0,q=q); pendant(M,K,-.115,.985,.235,.026,1,col=(.9,.85,.8),q=q); queue(M,K,.022,.985,.290,3,(1.,.86,.68),q); queue(M,K,.070,.965,.215,4,(.85,.72,.56),q,.016)
    # col de laine
    for i,(y,r,e,rr) in enumerate(((1.505,.088,.021,1),(1.533,.076,.018,2))): an=np.linspace(0,TAU,ent(26,q,10)); C=np.stack([np.sin(an)*r*1.05,y+.012*np.cos(an)*-1+.006*np.sin(an*3+i),K.axe(1.5)+.004+np.cos(an)*r],1); tube(M,C,e*(1+.18*np.sin(an*5+i)),LAINE,np.asarray(MARINE)*1.1,lambda P:q_torse(P),8 if q>=1 else 5,.11,nom='col')
    # fourrure sur les épaules, broche
    def bord(a): a=(a+np.pi)%TAU-np.pi; return np.interp(a,[-np.pi,-2.2,-1.57,-.95,-.55,-.28,-.05,.25,.6,1.0,1.57,2.2,np.pi],[-.02,-.02,-.10,.02,.12,.42,.86,.80,.26,-.02,-.12,-.02,-.02])
    ep=lambda a,t:.030+.030*S(.75,1.25,abs(a))*S(1.0,.55,t*0+.5)*(1-.35*t)+.012*S(2.2,2.8,abs(a)); P,N=manteau(M,K,q,bord,ep,2100,.092,.036,(.74,.655,.55)); 
    i=int(round((-.50+np.pi)/TAU*(P.shape[0]-1))); j=int(P.shape[1]*.62); c=P[i,j]; n=nz(np.array([-.30,.22,1.])); disque(M,c+n*.030,n,(0,1.,0),.050,.012,PL['broche'],lambda v:q_torse(v),ns=32 if q>=1 else 14)
    cape(M,K,q,.335,BORDEAUX)
    # cheveux, tresses, barbe
    m=1 if q>=1 else .30; r=nz; haut=lambda v,a:1-.75*np.exp(-((np.abs(a)-1.32)/.16)**2)
    cheveux(M,K,p,K.tout,int(470*m),(.30,.43),8 if q>=1 else 5,(.022*f,.034*f),vol=.012,col=(.80,.76,.72)); barbe(M,K,p,K.tout,int(360*m),.088,5 if q>=1 else 4,(.013*f,.023*f),col=(.84,.77,.70)); sourcils(M,K,p,n=34 if q>=1 else 8)
    if q>=1 or True:
        for s in(1,-1):
            for k,(a0,y0,yb,xb,rb) in enumerate(((1.02,YEUX+.058,1.300,.108,.0125),(1.28,YEUX+.030,1.360,.140,.0105))):
                if q<1 and k: continue
                H=[]; 
                for t in np.linspace(0,1,9): a=mel(a0,1.92,t); y=y0+.012*np.sin(t*np.pi)-.030*t-k*.012*t; h=K.tout.ray_cast(mathutils.Vector((s*np.sin(a)*.3,y,-.012+np.cos(a)*.3)),mathutils.Vector((-s*np.sin(a),0,-np.cos(a))),.3); H.append(np.array(h[0])+np.array(h[1])*(rb*.9+.004))
                e=H[-1]; X=[e,e+[s*.004,-.05,-.004],[s*.094,1.585,-.012],[s*(.108+k*.02),1.520,.040+.0*k],[s*(xb+.006),1.455,.108-.03*k],[s*xb,1.400,.138-.03*k],[s*xb,yb,.150-.03*k]]; C=np.concatenate([H[:-1],np.array(X)]); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]); u=np.linspace(0,L[-1],60); C=np.stack([gaussian_filter1d(np.interp(u,L,C[:,i]),2.) for i in range(3)],1); Q=lambda v:q_cheveux(v,1.54,1.44); tresse(M,C,rb,Q,.030-.004*k,5 if q>=1 else 3,(.82,.77,.72),dens=7.5 if q>=1 else 3.4)
                b=C[-7]; disque(M,b,(0,0,1.),(0,1,0),.001,.001,PL['clou'],Q,ns=3) if False else tube(M,np.stack([C[-9],C[-6]]),rb*.95,FER,(.75,.58,.32),Q,8,.1,nom='bague')
CORPS=[dict(muscle=.86,poids=.58,age=.28,visage=vis(.95))]
FAITS=[joueur]
CORPS=CORPS[:1]
def galon(M,P,larg,Q,q,col=(1,1,1),ferme=True): # bande tissée le long du bas d'une pièce
    C=P[:,-1]; T,N=grille(P,ferme); N=N[:,-1]; m=P.reshape(-1,3).mean(0); N=N*np.sign((N*(C-m)*[1,0,1]).sum()); up=nz_(P[:,-2]-P[:,-1]); k=slice(None,None,1); sangle(M,C+up*larg*.45+N*.0015,N,larg,.0025,Q,3,col,ferme=ferme,nom='galon')
def pillard(M,K,q):
    p=tete_seule(M,K,q); f=1 if q>=1 else 1.9; m=1 if q>=1 else .3; W=(1,1,1)
    mains(M,K); jambes(M,K,q,(.10,.082,.062),(.30,.26,.20),(.50,.42,.36),None,poils=0,haut_botte=.215)
    buste(M,K,q,1.0,1.505,.018,LAINE,W,equipe=True,na=52,ny=18,plis=.0035,nom='tunique'); carrure(M,K,q,LAINE,W,.027,True); _,P=jupe(M,K,q,1.012,.600,.018,.060,LAINE,W,na=60,ny=12,plis=.015,npl=8,equipe=True,dechire=.004); galon(M,P,.040,lambda v:q_jupe(v,1.,.62),q)
    bras(M,K,q,haut=None,bas=dict(mat=LAINE,col=W,eq=1),brassard=(.80,.72,.66),fourrure=None,lacets=2); 
    for c in'LR': # la manche monte jusqu'à l'épaule
        A,B=J['S'+c],J['W'+c]; t=np.linspace(-.06,.30,ent(14,q,5)); P,_=tube_membre(K,'b'+c,A,B,t,ent(20,q,8),lambda t:.017,plis=plis_manche(.6,.007,6,3)); piece_grille(M,P,LAINE|EQUIPE,W,lambda v:q_bras(v,c),ferme=True,nom='manche haute')
    n=ent(46,q,14); ceinture(M,K,1.028,.046,.007,.030,bande=0,n=n); ceinture(M,K,1.27,.044,.006,.029,tilt=-.155,bande=1,n=n,col=(.8,.74,.68)); c=K.pt(0.,1.028,.038); disque(M,c,(0,0,1.),(0,1.,0),.030,.007,PL['boucle'],q_torse,ns=20 if q>=1 else 8); pendant(M,K,.12,1.02,.24,.030,0,off=.040,q=q)
    # bourse, couteau
    c=K.pt(1.15,.950,.046); th=np.linspace(0,TAU,ent(12,q,6)+1); s=np.linspace(0,1,ent(7,q,4)); w=np.interp(s,[0,.2,.7,1],[.018,.034,.040,.010]); X=c+np.stack([np.cos(th)[:,None]*w*.7,np.broadcast_to(.045-.095*s,(len(th),len(s))),np.sin(th)[:,None]*w],-1); piece_grille(M,X,CUIR,(.75,.68,.6),lambda v:q_jupe(v,1.,.62,.5),ferme=True,nom='bourse')
    a_=-1.02; y=np.linspace(0,1,7); yy=1.010-.215*y; Rk=np.maximum(K.R(np.full(7,a_),np.maximum(yy,.95)),np.hypot(np.sin(a_)*.205,np.cos(a_)*.150)*S(1.0,.86,yy))+.050+.030*y; C=np.stack([np.sin(a_)*Rk,yy,K.axe(.97)+np.cos(a_)*Rk],1); tube(M,C,np.interp(y,[0,.05,.34,.38,.42,1],[.008,.0115,.0105,.0150,.0140,.005]),CUIR,(.62,.55,.48),lambda v:q_jupe(v,1.,.62,.7),7,.2,nom='couteau',aplati=.55)
    # écharpe de laine, casque à nasal
    for i,(y,r,e) in enumerate(((1.500,.092,.024),(1.532,.080,.021))): an=np.linspace(0,TAU,ent(24,q,10)); C=np.stack([np.sin(an)*r*1.05,y-.012*np.cos(an)+.007*np.sin(an*3+i),K.axe(1.5)+.004+np.cos(an)*r],1); tube(M,C,e*(1+.2*np.sin(an*5+i)),LIN,(.16,.135,.10),q_torse,8 if q>=1 else 5,.10,nom='col')
    casque(M,K,q); cheveux(M,K,p,K.tout,int(210*m),(.16,.26),7 if q>=1 else 4,(.022*f,.034*f),vol=.010,zone=lambda v,a:S(YEUX+.012,YEUX-.004,v[:,1])); barbe(M,K,p,K.tout,int(300*m),.085,5 if q>=1 else 4,(.013*f,.023*f)); sourcils(M,K,p,n=30) if q>=1 else None
def huscarl(M,K,q):
    p=tete_seule(M,K,q); f=1 if q>=1 else 1.9; m=1 if q>=1 else .3; W=(1,1,1); FERC=(1,1,1)
    mains(M,K,gant=(.55,.48,.42)); jambes(M,K,q,(.060,.052,.045),(.17,.15,.13),(.40,.35,.31),None,poils=0,haut_botte=.225)
    _,P=jupe(M,K,q,1.0,.560,.012,.052,LAINE,W,na=48,ny=8,plis=.013,npl=8,equipe=True,dechire=.004); galon(M,P,.038,lambda v:q_jupe(v,1.,.62),q)
    buste(M,K,q,1.0,1.50,.020,MAILLE,FERC,na=52,ny=18,plis=.002,nom='haubert'); carrure(M,K,q,MAILLE,FERC,.029,plis=.002,bas=.04); jupe(M,K,q,1.012,.655,.022,.056,MAILLE,FERC,na=60,ny=12,plis=.008,npl=7,dechire=.006,nom='jupe')
    bras(M,K,q,haut=dict(mat=MAILLE,col=FERC),bas=dict(mat=LAINE,col=W,eq=1),brassard=(.62,.56,.52),fourrure=None,ourlet=False,longh=.44,lacets=2)
    n=ent(46,q,14); ceinture(M,K,1.030,.050,.007,.034,bande=2,n=n); ceinture(M,K,.985,.034,.006,.040,bande=0,n=n,tilt=-.022,Q=lambda v:q_jupe(v,.99,.62)); ceinture(M,K,1.27,.046,.006,.032,tilt=.150,bande=1,n=n); c=K.pt(0.,1.030,.042); disque(M,c,(0,0,1.),(0,1.,0),.034,.008,PL['boucle'],q_torse,ns=22 if q>=1 else 8); pendant(M,K,.14,1.02,.26,.032,1,off=.044,q=q)
    R,rim,a=casque(M,K,q,haut=.140,pointe=0.,garni=(.88,.74,.46),lunettes=True); camail(M,K,q,R,rim,a); cape(M,K,q,.520,W,equipe=True,rmax=.36,ampl=.9,g=5)
    for s in(1,-1): c=K.pt(s*.72,1.415,.042); broche_petite(M,c,(s*.5,.35,1.),q,.026)
    barbe(M,K,p,K.tout,int(300*m),.090,5 if q>=1 else 4,(.013*f,.023*f))
def berserker(M,K,q):
    p=tete_seule(M,K,q); f=1 if q>=1 else 1.9; m=1 if q>=1 else .3
    B=K.B; F=K.F; c=B['v'][F].mean(1); W=B['Q'][F].mean(1); tors=(W[:,[BN[x] for x in('spi','che','hip','clL','clR','uaL','uaR','faL','faR','twL','twR','nec')]].sum(1)>.55)&(c[:,1]>.98)&(c[:,1]<1.50); u=np.array([(c-J['S'+s])@(J['W'+s]-J['S'+s])/((J['W'+s]-J['S'+s])**2).sum() for s in'LR']); u=np.where(c[:,0]>0,u[0],u[1]); dehors=(W[:,[BN[x] for x in('faL','faR','twL','twR','haL','haR')]].sum(1)>.4)&(u>.80); tors&=~dehors; F2=F[tors]; k,i=np.unique(F2,return_inverse=True); T=tri(i.reshape(F2.shape)); v=B['v'][k]; n=normales(B['v'],tri(F))[k]; an=np.arctan2(v[:,0],v[:,2]); uv=np.stack([an*.14/.12,v[:,1]/.12],1); g=np.abs(v[:,0])>.21; uv[g]=np.stack([v[g,2]/.12,(np.abs(v[g,0])*1.3)/.12],1); col=np.array([.50,.315,.23])*(.84+.22*BR.fbm(v,18.,3)[:,None]); r=np.random.default_rng(5)
    for _ in range(9): # vieilles cicatrices
        o=v[r.integers(len(v))]; d=nz(r.normal(size=3)*[1,1,.2]); w=v-o; l=w@d; q_=np.linalg.norm(w-l[:,None]*d,axis=1); col*=1-.35*(np.exp(-(q_/.006)**2)*(np.abs(l)<.05))[:,None]*[.4,1,1]
    M.ajoute(v,n,uv,T,PEAU,col,B['Q'][k],nom='corps')
    mains(M,K); jambes(M,K,q,(.070,.050,.036),(.20,.155,.115),(.42,.34,.28),(.62,.58,.54),haut_botte=.285); bras(M,K,q,haut=None,bas=None,brassard=(.62,.54,.48),fourrure=(.62,.58,.54))
    jupe(M,K,q,1.005,.655,.014,.050,POIL,(.13,.105,.085),na=44,ny=8,plis=.010,npl=8,dechire=.02,nom='jupe'); n=ent(50,q,14)
    for s in(1,-1): panneau(M,K,q,*sorted((s*.10,s*.80)),.985,.660,.026,.058,col=(.75,.68,.62)); panneau(M,K,q,*sorted((s*1.2,s*2.0)),.985,.700,.026,.056,col=(.75,.68,.62))
    a=np.linspace(0,TAU,n); ar=np.minimum(a,TAU-a); ceinture(M,K,1.050,.094+.02*np.exp(-(ar/.5)**2),.008,.014,bande=1,n=n,col=(.75,.68,.62)); ceinture(M,K,1.018,.044,.008,.026,bande=2,n=n); c=K.pt(0.,1.020,.036); disque(M,c,(0,0,1.),(0,1.,0),.042,.010,PL['umbo'],q_torse,ns=26 if q>=1 else 10); queue(M,K,-.03,.985,.25,8,(.6,.56,.52),q); ceinture(M,K,1.27,.050,.006,.010,tilt=-.150,bande=0,n=n,col=(.7,.62,.55)); ceinture(M,K,1.26,.034,.006,.008,tilt=.150,bande=0,n=n,col=(.6,.52,.46))
    bord=lambda a:np.interp((a+np.pi)%TAU-np.pi,[-np.pi,-2.2,-1.57,-1.0,-.62,-.35,0,.35,.62,1.0,1.57,2.2,np.pi],[-.30,-.22,-.06,.14,.46,.80,1.0,.80,.46,.14,-.06,-.22,-.30]); manteau(M,K,q,bord,lambda a,t:.022+.014*S(.8,1.4,abs(a)),900,.084,.046,(.66,.60,.54),(.100,.080,.064),g=14); capuche(M,K,q)
    cheveux(M,K,p,K.tout,int(170*m),(.20,.32),7 if q>=1 else 4,(.022*f,.034*f),vol=.012,zone=lambda v,a:S(1.0,1.35,np.abs(a))*S(YEUX+.05,YEUX+.03,v[:,1]),ondule=2.); barbe(M,K,p,K.tout,int(380*m),.125,6 if q>=1 else 4,(.015*f,.026*f)); sourcils(M,K,p,n=36) if q>=1 else None
def jarl(M,K,q):
    p=tete_seule(M,K,q); f=1 if q>=1 else 1.9; m=1 if q>=1 else .3; N_=(.050,.044,.042)
    mains(M,K,gant=(.38,.33,.30)); jambes(M,K,q,(.040,.034,.030),(.095,.080,.070),(.32,.28,.26),(.30,.28,.27),haut_botte=.275)
    _,P=jupe(M,K,q,1.0,.520,.012,.060,LAINE,(.090,.014,.012),na=48,ny=8,plis=.014,npl=8,dechire=.004); galon(M,P,.044,lambda v:q_jupe(v,1.,.62),q)
    buste(M,K,q,1.0,1.49,.026,ECAILLE,(.85,.80,.72),na=52,ny=16,nom='écailles'); carrure(M,K,q,MAILLE,(.62,.61,.60),.022,plis=.002); jupe(M,K,q,1.012,.690,.026,.060,MAILLE,(.62,.61,.60),na=52,ny=10,plis=.008,npl=7,dechire=.006)
    for s in(1,-1): panneau(M,K,q,*sorted((s*.16,s*.95)),.985,.650,.050,.070,mat=ECAILLE,col=(.85,.80,.72)); panneau(M,K,q,*sorted((s*1.02,s*1.9)),.985,.690,.048,.068,mat=ECAILLE,col=(.85,.80,.72)); panneau(M,K,q,*sorted((s*1.96,s*3.05)),.985,.690,.046,.066,col=(.45,.40,.37))
    bras(M,K,q,haut=dict(mat=MAILLE,col=(.62,.61,.60)),bas=dict(mat=LAINE,col=N_),brassard=(.42,.37,.34),fourrure=(.30,.28,.27),ourlet=False,longh=.46)
    n=ent(50,q,14); a=np.linspace(0,TAU,n); ar=np.minimum(a,TAU-a); ceinture(M,K,1.085,.080+.03*np.exp(-(ar/.42)**2),.007,.036,bande=1,n=n,col=(.45,.40,.37)); ceinture(M,K,1.022,.050,.008,.042,bande=2,n=n,col=(.6,.55,.5)); c=K.pt(0.,1.024,.052); disque(M,c,(0,0,1.),(0,1.,0),.048,.011,PL['boucle'],q_torse,ns=28 if q>=1 else 10); ceinture(M,K,1.27,.052,.007,.040,tilt=-.150,bande=1,n=n,col=(.45,.40,.37)); pendant(M,K,0.,1.0,.34,.040,1,off=.052,q=q,col=(.45,.4,.37))
    bord=lambda a:np.interp((a+np.pi)%TAU-np.pi,[-np.pi,-2.2,-1.57,-1.0,-.62,-.35,0,.35,.62,1.0,1.57,2.2,np.pi],[-.16,-.14,-.10,.04,.28,.62,.95,.62,.28,.04,-.10,-.14,-.16]); manteau(M,K,q,bord,lambda a,t:.034+.030*S(.75,1.25,abs(a))*(1-.35*t),1150,.092,.046,(.40,.35,.32),(.050,.041,.035),g=15)
    for s in(1,-1): c=K.pt(s*.62,1.40,.070); broche_petite(M,c,(s*.4,.35,1.),q,.032,'boucle')
    cape(M,K,q,.300,(.030,.026,.028),rmax=.42,g=8)
    R,rim,a=casque(M,K,q,haut=.150,pointe=1.,col=(.62,.61,.62),garni=(1.0,.76,.36),lunettes=True); camail(M,K,q,R,rim,a,(.62,.61,.60),bas=1.50); barbe(M,K,p,K.tout,int(340*m),.150,6 if q>=1 else 4,(.015*f,.027*f)); cheveux(M,K,p,K.tout,int(120*m),(.22,.34),7 if q>=1 else 4,(.022*f,.034*f),vol=.014,zone=lambda v,a:S(YEUX+.0,YEUX-.02,v[:,1]))
CORPS+=[dict(muscle=.72,poids=.50,age=.18,visage=vis(.6,nose__nose_hump_incr=.0,nose__nose_width2_incr=.3,head__head_square=.0,head__head_oval=.35,chin__chin_width_incr=.1)),
 dict(muscle=.88,poids=.62,age=.40,visage=vis(.7,nose__nose_hump_incr=.5,head__head_rectangular=.3)),
 dict(muscle=1.,poids=.66,age=.36,visage=vis(1.,nose__nose_width2_incr=.5,chin__chin_prominent_incr=.6,**{'torso__torso_muscle_pectoral_incr':.4,'torso__torso_vshape_incr':.4})),
 dict(muscle=.95,poids=.70,age=.62,visage=vis(.9,nose__nose_hump_incr=.6,head__head_square=.6))]
FAITS=[joueur,pillard,huscarl,berserker,jarl]
