// ============================================================
// 11. SON : tout est synthétisé au chargement
// ============================================================
const SR=22050,SND={};let AC=null;
const A={on:true,vol:.8,slow:0,last:{},li:{},voices:0};
function* synthAll(){
  const RN=RNG(42),nz=()=>RN()*2-1;
  const mkb=(d,f)=>{const n=d*SR|0,b=new Float32Array(n);f(b,n);let m=0;for(let i=0;i<n;i++)m=max(m,abs(b[i]));if(m>0)for(let i=0;i<n;i++)b[i]*=.92/m;const e=min(300,n>>2);for(let i=0;i<e;i++)b[n-1-i]*=i/e;return b};
  const bp=(f,q)=>{let a=0,b=0;const g=()=>{};void g;return(x,fr=f)=>{const w=2*sin(PI*min(fr,SR*.23)/SR);const h=x-a-b/q;b+=w*h;a+=w*b;return b}},lp=f=>{let a=0;return(x,fr=f)=>{a+=(1-exp(-TAU*fr/SR))*(x-a);return a}};
  const many=(name,n,fn)=>{SND[name]=[];for(let i=0;i<n;i++)SND[name].push(fn(i,n))};
  // acier contre acier
  many('clang',4,i=>mkb(.75,(b,n)=>{const base=780+i*170,P=[1,1.47,2.09,2.56,3.39,4.08,5.2,6.35].map((r,k)=>[base*r*(1+nz()*.03),exp(-k*.22)*(.5+RN()*.7),6+k*4+RN()*5,RN()*6]);for(let j=0;j<n;j++){const t=j/SR;let s=nz()*exp(-t*260)*1.6;for(const p of P)s+=sin(TAU*p[0]*t+p[3])*p[1]*exp(-t*p[2]);b[j]=s}}));yield;
  many('block',6,i=>mkb(.42,(b,n)=>{const l=lp(700+RN()*700),a1=260+RN()*170,q=bp(a1,5+RN()*4),r=bp(a1*(1.6+RN()*.5),6),g=1.4+RN()*1.4,f0=54+RN()*22,d=11+RN()*7;for(let j=0;j<n;j++){const t=j/SR,x=nz()*exp(-t*(55+i*8));b[j]=sin(TAU*(f0*t+2.2*(1-exp(-t*24))))*exp(-t*d)*1.1+l(x)*1.5+q(x)*g+r(x)*1.4+(t<.01?nz()*.7:0)}}));yield;
  many('whoosh',3,i=>mkb(.36,(b,n)=>{const q=bp(700,1.6),l=lp(3200);for(let j=0;j<n;j++){const u=j/n,e=pow(sin(PI*pow(u,.75)),2);b[j]=l(q(nz(),380+1150*e+i*120))*e}}));
  many('step',4,i=>mkb(.16,(b,n)=>{const l=lp(520+i*90),q=bp(1700,1.3);for(let j=0;j<n;j++){const t=j/SR;b[j]=l(nz())*exp(-t*45)*2+q(nz())*exp(-t*60)*.35*(t>.02?1:.3)}}));yield;
  many('fall',3,i=>mkb(.55,(b,n)=>{const l=lp(260+i*40),q=bp(1900,1.2);for(let j=0;j<n;j++){const t=j/SR,h=t>.13?exp(-(t-.13)*16)*.6:0;b[j]=l(nz())*(exp(-t*17)+h)*3+sin(TAU*(55*t-25*t*t))*exp(-t*12)+q(nz())*(exp(-t*30)*.2+h*.25)}}));
  many('stick',3,i=>mkb(.4,(b,n)=>{const q=bp(240+i*30,9),l=lp(1500);for(let j=0;j<n;j++){const t=j/SR,x=nz()*exp(-t*140);b[j]=l(x)*1.6+q(x)*4+sin(TAU*(26+i*3)*t)*exp(-t*11)*sin(TAU*190*t)*.5}}));yield;
  // voix : impulsions glottiques dans des résonateurs de voyelles
  const voice=(d,pitch,fm,rough,env)=>mkb(d,(b,n)=>{const F=fm.map(f=>bp(f[0],f[1])),l=lp(5200);let ph=0,jit=0;for(let j=0;j<n;j++){const u=j/n;if((j&127)===0)jit=nz()*rough;const f=pitch(u)*(1+jit*.07);ph+=f/SR;if(ph>1)ph-=1;const g=(ph<.62?sin(PI*ph/.62):-.9*(1-ph)*2.4)*(1+.5*rough*sin(TAU*ph*.5+u*60))+nz()*.16*(1+rough);let s=0;for(let k=0;k<F.length;k++)s+=F[k](g,fm[k][0]*(fm[k][3]?lerp(1,fm[k][3],u):1))*fm[k][2];b[j]=l(Math.tanh(s*2.4))*env(u)}});
  const V={a:[[720,5,1,.85],[1180,7,.75,.9],[2550,8,.35],[3400,8,.18]],o:[[470,5,1,.9],[840,7,.6],[2450,8,.22]],e:[[540,5,1],[1750,8,.6],[2550,8,.4]],u:[[330,5,1],[760,7,.35],[2300,8,.12]]};
  const at=(a,r)=>u=>min(1,u/a)*pow(1-u,r);
  many('grunt',5,i=>voice(.26+.03*i,u=>(118+i*9)*(1.18-.42*u),[V.a,V.o,V.e,V.o,V.a][i],.7,at(.06,1.1)));yield;
  many('shout',5,i=>voice(.75+.12*i,u=>(150+i*13)*(1+.34*sin(PI*min(u*1.5,1))-.25*u),[V.a,V.o,V.a,V.e,V.a][i],.95,at(.08,.7)));yield;
  const cou=(v1,v2,k)=>V[v1].map((f,j)=>[f[0]*k,f[1],f[2],(V[v2][j]||f)[0]/f[0]]),vo='aoeu';
  many('mal',12,i=>{const k=.86+RN()*.26,h=92+RN()*88,m=i%4,d=[.17,.26,.36,.52][m]*(.85+RN()*.35),up=RN()*.5,dn=.35+RN()*.35;return voice(d,u=>h*(1+up*sin(PI*min(1,u*2.2))-dn*u*u),cou(vo[RN()*3|0],vo[RN()*4|0],k),.75+RN()*.7,u=>min(1,u/(.03+.05*RN()*0+.02*m))*pow(1-u,.8+m*.35)*(m===3?1-.55*smooth(.30,.42,u)*smooth(.62,.48,u):1))});yield;
  many('death',8,i=>{const k=.86+RN()*.24,h=105+RN()*95,d=.55+RN()*.95,up=RN()*.45,tr=3+RN()*6,g=RN()<.5?1:0;return voice(d,u=>h*(1+up*sin(PI*min(1,u*2.6))-.60*pow(u,.7+RN()*0))*(1+.05*sin(TAU*tr*u*d)),cou(vo[RN()*3|0],vo[RN()*4|0],k),.9+RN()*.7,u=>min(1,u/.035)*pow(1-u,1.1)*(g?1-.75*max(0,sin(TAU*(9+i)*u*d))*smooth(.35,.7,u):1))});yield;
  many('horn',2,i=>mkb(3.2,(b,n)=>{const f0=i?116.5:87.3,l=lp(900),r=bp(520,2);let p=0;for(let j=0;j<n;j++){const u=j/n,t=j/SR,f=f0*(1-.05*exp(-t*7)+.006*sin(TAU*5*t)*smooth(.3,.8,t));p+=f/SR;let s=0;for(let k=1;k<9;k++)s+=sin(TAU*p*k)*pow(k,-.75)*min(1,t*(9-k)*1.2);const e=smooth(0,.12,u)*(1-smooth(.72,1,u));b[j]=(l(Math.tanh(s*1.3),500+1500*e)+r(s)*.4+nz()*.03)*e}}));yield;
  many('drum',2,i=>mkb(i?.4:1.1,(b,n)=>{const l=lp(i?1900:700);for(let j=0;j<n;j++){const t=j/SR;b[j]=sin(TAU*((i?96:47)*t+(i?1.1:2.0)*(1-exp(-t*30))))*exp(-t*(i?15:5.5))+l(nz())*exp(-t*(i?70:45))*.55}}));
  many('boom',1,()=>mkb(1.6,(b,n)=>{const l=lp(300);for(let j=0;j<n;j++){const t=j/SR;b[j]=sin(TAU*(34*t+4*(1-exp(-t*16))))*exp(-t*3.2)+l(nz())*exp(-t*5)*2.6+nz()*exp(-t*60)*.6}}));yield;
  many('crack',2,i=>mkb(.45,(b,n)=>{const q=bp(900+i*200,3),l=lp(2600);for(let j=0;j<n;j++){const t=j/SR,g=(t<.02||(t>.05&&t<.065)||(t>.1&&t<.108))?1:.05;b[j]=(l(nz())*g+q(nz())*g*2)*exp(-t*11)}}));
  many('heart',1,()=>mkb(.5,(b,n)=>{for(let j=0;j<n;j++){const t=j/SR,h=(o,a)=>t>o?sin(TAU*(48*(t-o)))*exp(-(t-o)*24)*a:0;b[j]=h(0,1)+h(.19,.7)}}));
  many('air',1,()=>mkb(1.2,(b,n)=>{const q=bp(260,1.2);for(let j=0;j<n;j++){const u=j/n;b[j]=q(nz(),900-650*u)*sin(PI*pow(u,.4))}}));yield;
  // clameur : plusieurs gorges à la fois
  many('roar',2,i=>mkb(2.0,(b,n)=>{for(let v=0;v<11;v++){const s=SND.shout[RN()*5|0],o=RN()*.5*SR|0,rt=.62+RN()*.45,g=.4+RN()*.6;for(let j=0;j*rt<s.length-2&&j+o<n;j++){const x=j*rt,k=x|0;b[j+o]+=(s[k]+(s[k+1]-s[k])*(x-k))*g}}const l=lp(2300);for(let j=0;j<n;j++)b[j]=Math.tanh(l(b[j])*.7)*(1-smooth(.75,1,j/n))}));yield;
  many('thunder',3,i=>mkb(4.2,(b,n)=>{const l=lp(300),h=lp(2600),w=lp(3.2),r=lp(80);for(let j=0;j<n;j++){const t=j/SR,g=abs(w(nz()))*95,e=exp(-t*.85)*min(1,t*(i?14:120));b[j]=Math.tanh((l(nz(),420*exp(-t*1.1)+90)*(1.2+g)*e*2.2+r(nz())*e*5)*.8)+h(nz())*(i?0:exp(-t*13)*1.2)*(RN()<.6?1:.2)}}));yield;
  many('caw',2,i=>mkb(.95,(b,n)=>{const q=bp(1350+i*140,3),r=bp(2300,4);let p=0;for(let j=0;j<n;j++){const t=j/SR,u=(t%.42)/.30,e=u<1&&t<.8?pow(sin(PI*min(1,pow(u,.6))),1.2):0,f=(430-90*u+i*36)*(1+.10*sin(TAU*62*t));p+=f/SR;const x=((p%1)*2-1)*(.8+.5*sin(TAU*95*t))+nz()*.45;b[j]=(q(x)+r(x)*.6)*e}}));
  // ---- coups dans le corps : couches séparées (lame, masse, chair, os, mailles), mélangées au hasard à chaque impact ----
  const HR=44100,H=(d,f)=>{const n=d*HR|0,b=new Float32Array(n);f(b,n);let m=0;for(let j=0;j<n;j++)m=max(m,abs(b[j]));const e=n>>2;for(let j=0;j<n;j++)b[j]*=.92/(m||1)*(j>n-e?(n-j)/e:1);b.sr=HR;return b},
   hbp=()=>{let a=0,b=0;return(x,f,q)=>{const w=2*sin(PI*min(f,7000)/HR),h=x-a-b/q;b+=w*h;a+=w*b;return b}},hlp=()=>{let a=0;return(x,f)=>a+=(1-exp(-TAU*f/HR))*(x-a)},
   mode=(b,t,f,d,a)=>{const o=t*HR|0,r=exp(-d/HR),w=TAU*f/HR,c=2*cos(w)*r,q=r*r,n=min(b.length-o,7*HR/d|0);let y=0,z=-a*sin(w)/r;for(let j=0;j<n;j++){const s=c*y-q*z;z=y;y=s;b[o+j]+=s}},
   bulle=(b,t,f,g,d,a)=>{const o=t*HR|0,n=min(b.length-o,6*HR/d|0);let p=0;for(let j=0;j<n;j++){const u=j/HR;p+=f*(1+g*u*d*.055)/HR;b[o+j]+=sin(TAU*p)*exp(-u*d)*a*min(1,j/40)}};
  many('corps',8,i=>H(.36,(b,n)=>{const f0=46+RN()*34,k=1.4+RN()*2,d=14+RN()*10,R_=[[150,90],[270,170],[480,330],[900,500]].map(q=>[hbp(),q[0]+RN()*q[1],2.5+RN()*3,.7+RN()*.7]),l=hlp(),e1=26+RN()*20,sl=.25+RN()*.6;let p=0;for(let j=0;j<n;j++){const t=j/HR,x=nz(),e=exp(-t*e1);p+=f0*(1+k*exp(-t*40))/HR;let s=sin(TAU*p)*exp(-t*d)*1.1;for(const r of R_)s+=r[0](x*e,r[1],r[2])*r[3];s+=l(x,1500)*exp(-t*85)*1.2+x*exp(-t*300)*sl;b[j]=Math.tanh(s*1.35)}}));yield;
  many('tranche',7,i=>H(.24,(b,n)=>{const q=hbp(),r=hbp(),hi=4200+RN()*2600,lo=700+RN()*900,v=16+RN()*22,gr=140+RN()*320;let g=0;for(let j=0;j<n;j++){const t=j/HR,x=nz();if(RN()<gr/HR)g=.6+RN();g*=.9975;const f=lo+(hi-lo)*exp(-t*v*1.6);b[j]=(q(x,f,1.3)*(.55+g)+r(x,f*.45,1.8)*.7*g)*min(1,t*400)*exp(-t*v)}}));yield;
  many('perce',6,i=>H(.32,(b,n)=>{const l=hlp(),q=hbp(),o=.07+RN()*.06,f=170+RN()*120,w=hlp();let p=0;for(let j=0;j<n;j++){const t=j/HR,x=nz(),u=(t-o)/.13;p+=f*(1+1.6*exp(-t*60))/HR;b[j]=sin(TAU*p)*exp(-t*42)*1.1+l(x,2400)*exp(-t*120)*1.5+(u>0&&u<1?q(x,500+1500*u,2.6)*sin(PI*u)*max(0,w(nz(),60)*14)*1.3:0)}for(let k=0;k<7;k++)bulle(b,.02+RN()*.16,190+RN()*480,1+RN()*2,80+RN()*110,.08+RN()*.14)}));yield;
  many('gicle',8,i=>H(.42,(b,n)=>{const q=hbp(),w=hlp(),l=hlp(),f0=600+RN()*900,m=26+RN()*40,d=9+RN()*7;for(let j=0;j<n;j++){const t=j/HR,x=nz(),g=max(0,w(nz(),m)*sqrt(HR/m)*.42);b[j]=(q(x,f0*(1-.45*t/.42)+260*g,2.2)*1.5+l(x,700)*.8)*g*exp(-t*d)*min(1,t*160)}const N=9+RN()*12|0;for(let k=0;k<N;k++){const t=pow(RN(),1.7)*.30;bulle(b,t,170+RN()*620,.6+RN()*2.4,80+RN()*150,(.07+RN()*.20)*exp(-t*5))}}));yield;
  many('os',6,i=>H(.20,(b,n)=>{const N=2+RN()*5|0;let t=.001;for(let k=0;k<N;k++){const a=(.5+RN()*.7)*(k?.8:1),f=900+RN()*1500;for(const r of[1,1.62+RN()*.3,2.4+RN()*.6,3.7])mode(b,t,min(f*r,9000),200+RN()*340,a/r);const o=t*HR|0;for(let j=0;j<160&&o+j<n;j++)b[o+j]+=nz()*a*exp(-j/34)*.9;t+=.004+RN()*.022}}));yield;
  many('mailles',6,i=>H(.34,(b,n)=>{const N=50+RN()*50|0;for(let k=0;k<N;k++){const t=-Math.log(1-RN()*.985)*.045;if(t<.3)mode(b,t,2300+RN()*RN()*6800,70+RN()*230,(.15+RN()*.6)*exp(-t*9))}const l=hbp();for(let j=0;j<n;j++){const t=j/HR;b[j]+=l(nz(),2600,1.2)*exp(-t*60)*1.4}}));yield;
  many('cuir',6,i=>H(.20,(b,n)=>{const q=hbp(),r=hbp(),f=520+RN()*900,o=.012+RN()*.03,d=45+RN()*40;for(let j=0;j<n;j++){const t=j/HR,x=nz(),e=exp(-t*d)+(t>o?.55*exp(-(t-o)*d*1.2):0);b[j]=Math.tanh((q(x,f,1.5)*1.6+r(x,f*2.7,1.4)*.6)*e*1.5)}}));yield;
  // fonds sonores qui bouclent : vent, brasiers, pluie
  const loop=(d,f)=>{const n=d*SR|0,e=SR*.5|0,b=new Float32Array(n+e);f(b,n+e);let m=0;for(const v of b)m=max(m,abs(v));for(let j=0;j<e;j++){const t=j/e;b[j]=b[j]*sqrt(t)+b[n+j]*sqrt(1-t)}for(let j=0;j<n;j++)b[j]*=.8/m;return[b.slice(0,n)]};
  SND.vent=loop(7,(b,n)=>{const q=bp(420,4),r=bp(260,1.4),w=lp(.7),x=lp(.4);for(let j=0;j<n;j++){const g=clamp(.45+w(nz())*70,.08,1.2),k=clamp(.5+x(nz())*80,0,1);b[j]=q(nz(),280+520*g*k)*g*.8+r(nz(),190+160*k)*(.4+g*.5)}});yield;
  SND.feu=loop(6,(b,n)=>{const l=lp(210),h=bp(2600,1.2),w=lp(3);let c=0,k=0;for(let j=0;j<n;j++){if(RN()<14/SR){c=.35+RN()*RN()*1.6;k=.988-.012*RN()}c*=k;b[j]=l(nz())*(.9+w(nz())*22)+h(nz())*c*2.4+(c>.9?nz()*c*.35:0)}});
  SND.pluie=loop(5,(b,n)=>{const l=lp(5200),h=bp(3400,.8),r=lp(420);let c=0;for(let j=0;j<n;j++){const x=nz();if(RN()<260/SR)c=.5+RN();c*=.90;b[j]=l(x)*.32+h(x)*.35+r(nz())*.9+h(nz())*c*.7}});yield;
  // rumeur de la bataille : une boucle de huit secondes
  {const n=8*SR,b=new Float32Array(n),mix=(s,at_,g,rt)=>{for(let j=0;j*rt<s.length-2;j++){const x=j*rt,k=x|0;b[(at_+j)%n]+=(s[k]+(s[k+1]-s[k])*(x-k))*g}};
   for(let i=0;i<58;i++){const k=['shout','shout','grunt','death','clang','clang','block','block'][RN()*8|0],s=SND[k];mix(s[RN()*s.length|0],RN()*n|0,(k==='clang'?.10:.22)*(.3+RN()*.8),.72+RN()*.5)}yield;
   const l=lp(1300),w=lp(170);for(let j=0;j<n*2;j++){const q=j%n,x=l(b[q])+w(nz())*.10;if(j>=n)b[q]=x}
   const e=SR*.3|0;for(let j=0;j<e;j++){const t=j/e;b[j]=b[j]*t+b[n-e+j]*(1-t)}SND.crowd=[b.slice(0,n-e)]}}
function audioStart(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  for(const k in SND)SND[k]=SND[k].map(d=>{const b=AC.createBuffer(1,d.length,d.sr||SR);b.copyToChannel(d,0);return b});
  A.out=AC.createGain();A.out.gain.value=A.on?A.vol:0;const c=AC.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=7;c.attack.value=.002;c.release.value=.18;
  A.lp=AC.createGain();A.dry=AC.createGain();A.wet=AC.createGain();A.wet.gain.value=0;const mf=AC.createBiquadFilter();mf.type='lowpass';mf.frequency.value=750;A.lp.connect(A.dry);A.dry.connect(c);A.lp.connect(mf);mf.connect(A.wet);A.wet.connect(c);c.connect(A.out);A.out.connect(AC.destination);
  const L=1.7*AC.sampleRate|0,ir=AC.createBuffer(2,L,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*pow(1-i/L,3.2)*(i<900?i/900:1)}
  const rv=AC.createConvolver();rv.buffer=ir;A.rv=AC.createGain();A.rv.gain.value=.20;A.rv.connect(rv);rv.connect(A.lp);
  A.mus=AC.createGain();A.mus.gain.value=.55;A.mus.connect(A.lp);A.mus.connect(A.rv);
  const s=AC.createBufferSource();s.buffer=SND.crowd[0];s.loop=true;A.cr=AC.createGain();A.cr.gain.value=0;s.connect(A.cr);A.cr.connect(A.lp);s.start();A.crS=s;
  A.am={};for(const k of['vent','feu','pluie']){const q=AC.createBufferSource(),g=AC.createGain();q.buffer=SND[k][0];q.loop=true;g.gain.value=0;q.connect(g);g.connect(A.lp);q.start();A.am[k]=g}
  A.dr=AC.createGain();A.dr.gain.value=0;for(const[f,d,g]of[[55,0,.5],[55,7,.4],[82.4,-4,.22],[110,3,.12]]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;const q=AC.createGain();q.gain.value=g;o.connect(q);q.connect(A.dr);o.start()}
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=260;f.Q.value=5;A.dr.connect(f);f.connect(A.mus);A.df=f;A.next=AC.currentTime+.2;A.step=0}
const CAMP={x:0,z:0,yaw:0};
// position dans l'espace : volume et côté
function lieu(vol,x,z){if(x===null)return[vol,0];const dx=x-CAMP.x,dz=z-CAMP.z,d=hypot(dx,dz);return[vol/(1+max(0,d-3)*.16),clamp((-dx*cos(CAMP.yaw)+dz*sin(CAMP.yaw))/max(d,2),-1,1)*.75]}
function sortie(pan){if(!AC.createStereoPanner){const g=AC.createGain();g.connect(A.lp);g.connect(A.rv);return g}const p=AC.createStereoPanner();p.pan.value=pan;p.connect(A.lp);p.connect(A.rv);return p}
// jamais deux fois de suite la même prise
function prise(n){const L=SND[n],k=L.length;let i=rnd(k)|0;if(k>1&&i===A.li[n])i=(i+1+(rnd(k-1)|0))%k;A.li[n]=i;return L[i]}
function voix(n,g,rate,o,dt=0){const s=AC.createBufferSource(),v=AC.createGain();s.buffer=prise(n);s.playbackRate.value=rate*lerp(1,.55,A.slow);v.gain.value=g;s.connect(v);v.connect(o);A.voices++;s.onended=()=>A.voices--;s.start(AC.currentTime+dt)}
function play(n,vol=1,x=null,z=0,rate=1){if(!AC||!A.on||AC.state!=='running')return;const now=AC.currentTime;if(now-(A.last[n]||0)<.035||A.voices>30)return;A.last[n]=now;const[g,pan]=lieu(vol,x,z);if(g<.03)return;voix(n,g,rate*rnd(.92,1.08),sortie(pan))}
// un coup dans le corps. ty : s tranche, p perce, b choc ; fort 0..2 ; mail : cotte de mailles ; mort : coup fatal
function impact(ty,fort,mail,x=null,z=0,vol=1,mort=0){if(!AC||!A.on||AC.state!=='running')return;const now=AC.currentTime;if(now-(A.last.imp||0)<.03||A.voices>34)return;A.last.imp=now;const[g,pan]=lieu(vol,x,z);if(g<.04)return;
  const o=sortie(pan),r=(a,b)=>rnd(a,b),gr=fort>1?.80:fort?.90:1.06,loin=g<.3; // plus c'est lourd, plus c'est grave
  voix('corps',g*(ty==='p'?.62:.92)*(fort?1.12:.9)*r(.8,1.1),gr*r(.84,1.2),o);
  if(ty==='s')voix('tranche',g*.72*r(.7,1.15),gr*r(.82,1.25),o);else if(ty==='p')voix('perce',g*.95*r(.8,1.1),gr*r(.85,1.2),o);else voix('cuir',g*.8,gr*r(.8,1.15),o);
  if(loin)return;
  if(mail)voix('mailles',g*.50*r(.7,1.2),r(.85,1.2),o,r(0,.008));else if(ty==='s'&&rnd()<.6)voix('cuir',g*.42*r(.6,1.2),r(.85,1.3),o,r(0,.012));
  if(ty!=='b'&&(mort||rnd()<.72))voix('gicle',g*(mort?.85:.55)*r(.6,1.1),gr*r(.8,1.25),o,r(.015,.06));
  if(fort>1||mort||rnd()<(fort?.55:.16))voix('os',g*(fort>1?.72:.5)*r(.7,1.1),r(.72,1.15),o,r(.004,.03))}
const BEAT={calme:['b.......b.......','................'],combat:['b..b..b.b..bb.b.','..s...s...s..ss.'],chef:['b.bb..b.b.bbb.bb','s..s..s.s..s.sss'],furie:['b.bbb.b.b.bbb.bb','s.s.sss.s.s.ssss']};
function audioTick(mode,slow){if(!AC||AC.state!=='running')return;A.slow=slow;const t=AC.currentTime;A.dry.gain.setTargetAtTime(slow>.3?.16:1,t,.08);A.wet.gain.setTargetAtTime(slow>.3?1.1:0,t,.08);A.crS.playbackRate.setTargetAtTime(lerp(1,.5,slow),t,.1);
  const jeu=mode==='combat'||mode==='chef',fu=jeu&&G.furieT>0;A.cr.gain.setTargetAtTime(mode==='menu'?.10:mode==='fin'?.05:.34+.20*R.rage,t,.6);A.dr.gain.setTargetAtTime((mode==='chef'?.5:mode==='combat'?.30:.20)+(jeu?R.rage*.45:0),t,.4);A.df.frequency.setTargetAtTime(260+(jeu?R.rage*520:0),t,.3);
  const am=R.preset.son,on=mode==='fin'?.6:1;for(const k in A.am)A.am[k].gain.setTargetAtTime((am===k?(k==='pluie'?.26:k==='vent'?.34:.95):k==='vent'?.10:0)*on,t,.7);
  const p=BEAT[fu?'furie':mode==='chef'?'chef':mode==='combat'?'combat':'calme'],sp=60/(fu?138:mode==='chef'?116:mode==='combat'?104+10*R.rage:72)/4*lerp(1,1.9,slow);
  while(A.next<t+.12){const i=A.step++%16;if(jeu&&R.rage>.22&&(i===0||fu&&i===8)){const s=AC.createBufferSource(),v=AC.createGain();s.buffer=SND.grunt[1];s.playbackRate.value=.62;v.gain.value=.30*R.rage+.08;s.connect(v);v.connect(A.mus);s.start(max(A.next,t))}for(const[k,q,g]of[[0,'b',.62],[1,'s',.26]])if(p[k][i]===q){const s=AC.createBufferSource(),v=AC.createGain();s.buffer=SND.drum[k];s.playbackRate.value=lerp(1,.6,slow)*rnd(.97,1.03);v.gain.value=g*(i%4?.75:1);s.connect(v);v.connect(A.mus);s.start(max(A.next,t))}A.next+=sp}if(A.next<t-.5)A.next=t+.1}
function setSound(on){A.on=on;if(A.out)A.out.gain.setTargetAtTime(on?A.vol:0,AC.currentTime,.05)}
