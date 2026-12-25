# Compose donnees/sons.bin à partir des enregistrements libres (CC0) de Kenney : « Impact Sounds » et « RPG Audio ».
# usage : python -I sons_reels.py <dossier de wav mono 44,1 kHz> <sortie sons.bin> [dossier d'écoute]
import sys,os,json,struct,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SR=44100;src,out=sys.argv[1:3];ec=sys.argv[3] if len(sys.argv)>3 else None
R=np.random.default_rng(7);U=lambda a,b:R.uniform(a,b);cache={}
def L(n):
    if n not in cache:
        sr,x=wavfile.read(f'{src}/{n}.wav');assert sr==SR;x=x.astype(np.float64)/32768;p=abs(x).max();lame=n.startswith(('knife','draw','cloth','handleCoins','belt'));i=max(0,np.argmax(abs(x)>p*(.07 if lame else .34))-(60 if lame else 90));cache[n]=x[i:]/p
    return cache[n]
def f(x,t,fr,o=2):return sosfilt(butter(o,np.array(fr)/(SR/2),t,output='sos'),x)
# s : son, r : hauteur, g : volume, d : départ, a : début dans la prise, l : longueur gardée (s), hp/lp : filtres
def c(s,g=1,r=1,d=0,a=0,l=None,hp=None,lp=None,at=0):
    x=L(s)[int(a*SR):]
    if l:x=x[:int(l*r*SR)]
    n=int(len(x)/r);y=np.interp(np.arange(n)*r,np.arange(len(x)),x)
    k=max(1,int(min(.45*n,.09*SR)));y=y.copy();y[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2
    if at:k=int(at*SR);y[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2
    if hp:y=f(y,'highpass',hp)
    if lp:y=f(y,'lowpass',lp)
    y/=abs(y).max()+1e-9;return y*g,int(d*SR)
def mix(*C,dur=.4,hp=55,cr=.93,dec=.1):
    b=np.zeros(int(dur*SR))
    for y,o in C:m=min(len(y),len(b)-o);b[o:o+m]+=y[:m]
    t=np.arange(len(b))/SR;b*=np.exp(-np.maximum(0,t-.012)/dec) # une attaque nette puis une chute franche
    b=f(b,'highpass',hp);b=np.tanh(b/abs(b).max()*1.5) # léger tassement, comme une prise de son proche
    k=int(.05*SR);b[-k:]*=np.linspace(1,0,k)**2;e=np.cumsum(b[::-1]**2)[::-1];n=min(len(b),int(np.argmax(e<e[0]*2e-5) or len(b))+200);b=b[:n];b[-150:]*=np.linspace(1,0,150);return b/abs(b).max()*cr
P=lambda L_:L_[R.integers(len(L_))]
pm=[f'impactPunch_medium_00{i}' for i in range(5)];ph=[f'impactPunch_heavy_00{i}' for i in range(5)];bk=['bookPlace1','bookPlace2','bookPlace3','bookClose'];sn=[f'footstep_snow_00{i}' for i in range(5)]
gr=[f'footstep_grass_00{i}' for i in range(5)];pl=[f'impactPlank_medium_00{i}' for i in range(5)];wm=[f'impactWood_medium_00{i}' for i in range(5)];wl=[f'impactWood_light_00{i}' for i in range(5)];wh=[f'impactWood_heavy_00{i}' for i in range(5)]
ml=[f'impactMetal_light_00{i}' for i in range(5)];ppl=[f'impactPlate_light_00{i}' for i in range(5)];pt=['metalPot1','metalPot2','metalPot3'];sh=[f'impactSoft_heavy_00{i}' for i in range(5)];le=['dropLeather','handleSmallLeather','handleSmallLeather2','cloth1','cloth3']
S={}
S['corps']=[mix(c((pm+ph)[i],1,U(.92,1.2),l=.24),c(bk[i%4],1.15,U(.80,1.08),l=.16,hp=260),c(sn[i%5],.42,U(.8,1.1),l=.12,hp=400),c('chop',.30,U(.6,.8),l=.10),dec=0.065,dur=.30,hp=85) for i in range(10)]
S['tranche']=[mix(c('chop',U(.7,.95),U(.72,1.12),l=.16),c(['knifeSlice','knifeSlice2'][i%2],U(.45,.7),U(.8,1.15),d=.004,a=.09+.02*(i%4),l=U(.09,.15),hp=900,at=.008),c(sn[(i*2)%5],U(.4,.65),U(.85,1.2),l=.13,hp=250),c(bk[(i+1)%4],.5,U(.85,1.1),l=.10),dec=0.06,dur=.30,hp=80) for i in range(10)]
S['perce']=[mix(c(bk[i%4],.9,U(.95,1.25),l=.10),c(sn[i%5],.75,U(1.1,1.5),d=.02,l=.13,hp=300,at=.01),c('drawKnife3',.4,U(.9,1.3),d=.015,l=.10,hp=700,at=.02),c(pm[i%5],.7,U(1.1,1.4),l=.14),dec=0.06,dur=.28,hp=80) for i in range(8)]
S['gicle']=[mix(c(sn[i%5],.9,U(.62,.85),l=.17,hp=220,lp=4200),c(gr[(i*3)%5],.8,U(.55,.8),d=U(.03,.07),l=.12,hp=250),c('dropLeather',.5,U(1.2,1.6),d=U(.02,.05),l=.15,hp=300),dec=0.1,dur=.34,hp=120,cr=.8) for i in range(7)]
S['os']=[mix(c('chop',1,U(1.15,1.5),l=.09,hp=500),c('chop',U(.4,.7),U(1.3,1.8),d=U(.014,.034),l=.07,hp=700),c(wl[i%5],.6,U(1.2,1.6),l=.08),c(pl[i%5],.5,U(1.2,1.5),l=.09,hp=200),dec=0.045,dur=.18,hp=150) for i in range(7)]
S['mailles']=[mix(c(['handleCoins2','handleCoins','clothBelt','clothBelt2','beltHandle2','handleCoins2'][i],1,U(.82,1.12),a=[0,0,0,.02,0,.08][i],l=.20,hp=900),c('metalLatch',.5,U(.85,1.2),l=.07,hp=900),dec=0.085,dur=.28,hp=500,cr=.85) for i in range(6)]
S['cuir']=[mix(c(le[i%5],1,U(.95,1.3),l=.16,hp=160),c(bk[i%4],.6,U(.9,1.2),l=.09,hp=200),dec=0.055,dur=.22,hp=110) for i in range(6)]
S['block']=[mix(c(['doorClose_2','doorClose_4','doorClose_3','bookPlace2'][i%4],.85,U(1.0,1.35),a=[0,0,0,0][i%4],l=.17,hp=150),c(pl[i%5],.9,U(.95,1.3),l=.16),c((wm+wh)[(i*3)%10],.7,U(1,1.4),l=.14),c('chop',.55,U(.75,1),l=.10),c(ppl[i%5],.30 if i%2 else .12,U(1,1.4),l=.16,hp=700),dec=0.075,dur=.32,hp=80) for i in range(9)]
S['clang']=[mix(c(pt[i%3],1,U(1.35,1.85),l=.15,hp=800),c('metalLatch',.8,U(.7,1.05),l=.09,hp=600),c(ml[i%5],.20,U(1.3,1.9),l=.18,hp=900),c(ppl[(i*2)%5],.5,U(1.3,1.8),l=.20,hp=700),c('drawKnife2',.28,U(1,1.3),d=.02,l=.16,hp=1500,at=.02),dec=0.115,dur=.42,hp=450,cr=.88) for i in range(8)]
S['ting']=[mix(c('metalLatch',1,U(1.1,1.3),l=.05,hp=1800),c('beltHandle1',.8,U(.95,1.1),l=.06,hp=1500),c('drawKnife1',.22,U(1.2,1.4),l=.10,hp=1500,at=.02),dec=0.07,dur=.22,hp=900,cr=.8) for i in range(2)]
S['whoosh']=[mix(c(['knifeSlice','knifeSlice2','drawKnife1','drawKnife2'][i%4],1,U(.50,.66),a=[.02,.10,0,0][i%4],l=.32,lp=3800,hp=200,at=.09),dec=9,dur=.40,hp=150,cr=.8) for i in range(5)]
S['step']=[mix(c((gr+['footstep01','footstep05','footstep07'])[i],1,U(.9,1.1),l=.16),dec=0.06,dur=.20,hp=90,cr=.85) for i in range(8)]
S['neige']=[mix(c(sn[i],1,U(.92,1.08),l=.20),dec=0.09,dur=.24,hp=110,cr=.85) for i in range(5)]
S['fall']=[mix(c(sh[i],.45,U(1.1,1.4),l=.20),c(ph[i],.55,U(.8,.95),l=.22,hp=70),c('dropLeather',1.2,U(.8,1.05),d=.01,l=.25,hp=200),c(bk[i],.8,U(.7,.85),l=.18,hp=200),c(['clothBelt','clothBelt2','cloth1','handleCoins'][i],.45,U(.9,1.1),d=.05,l=.30,hp=400),c(gr[i],.6,.8,d=.12,l=.15),dec=0.13,dur=.5,hp=60) for i in range(4)]
S['stick']=[mix(c('chop',1,U(.62,.85),l=.16),c(wl[i],.7,U(.8,1),l=.12),c(gr[i],.5,1,l=.10),dec=0.07,dur=.24,hp=90) for i in range(3)]
S['crack']=[mix(c('chop',1,U(.6,.75),l=.16),c(pl[i],1,U(.85,1.05),l=.20),c('chop',.8,U(.9,1.15),d=.05+U(0,.02),l=.12),c('chop',.55,U(1.1,1.4),d=.11+U(0,.02),l=.10),c('doorClose_4',.7,U(1.1,1.3),l=.25),dec=0.16,dur=.42,hp=80) for i in range(3)]
# ADPCM 4 bits (IMA)
ST=[7]
while ST[-1]<32767 and len(ST)<89:ST.append(min(32767,int(ST[-1]*1.1)+ (1 if len(ST)<9 else 0)))
IX=[-1,-1,-1,-1,2,4,6,8]
def enc(x):
    v=0;k=0;K=len(ST)-1;o=bytearray((len(x)+1)//2)
    for i,s in enumerate(np.clip(np.round(x*32000),-32767,32767).astype(int).tolist()):
        st=ST[k];d=s-v;n=8 if d<0 else 0;d=abs(d);q=min(7,d*4//st);dl=st*q//4+st//8;v=max(-32768,min(32767,v+(-dl if n else dl)));k=max(0,min(K,k+IX[q]));o[i>>1]|=(n|q)<<(4*(i&1))
    return bytes(o)
idx={};B=bytearray()
for n,T in S.items():
    idx[n]=[]
    for x in T:e=enc(x);idx[n].append([len(B),len(x)]);B+=e
    if ec:
        for i,x in enumerate(T):np.round(x*30000).astype(np.int16).tofile(f'{ec}/{n}_{i}_{SR}.raw')
h=json.dumps({'sr':SR,'pas':ST,'sons':idx},separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(out,'wb').write(b'SONS'+struct.pack('<I',len(h))+h+B);print(len(B)+len(h)+8,'octets',{n:len(T) for n,T in S.items()})
