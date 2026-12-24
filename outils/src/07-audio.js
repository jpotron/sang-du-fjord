// ============================================================
// 11. SON : tout est synthétisé au chargement
// ============================================================
const SR=22050,SND={};let AC=null;
const A={on:true,vol:.8,slow:0,last:{},voices:0};
function* synthAll(){
  const RN=RNG(42),nz=()=>RN()*2-1;
  const mkb=(d,f)=>{const n=d*SR|0,b=new Float32Array(n);f(b,n);let m=0;for(let i=0;i<n;i++)m=max(m,abs(b[i]));if(m>0)for(let i=0;i<n;i++)b[i]*=.92/m;const e=min(300,n>>2);for(let i=0;i<e;i++)b[n-1-i]*=i/e;return b};
  const bp=(f,q)=>{let a=0,b=0;const g=()=>{};void g;return(x,fr=f)=>{const w=2*sin(PI*min(fr,SR*.23)/SR);const h=x-a-b/q;b+=w*h;a+=w*b;return b}},lp=f=>{let a=0;return(x,fr=f)=>{a+=(1-exp(-TAU*fr/SR))*(x-a);return a}};
  const many=(name,n,fn)=>{SND[name]=[];for(let i=0;i<n;i++)SND[name].push(fn(i,n))};
  // acier contre acier
  many('clang',4,i=>mkb(.75,(b,n)=>{const base=780+i*170,P=[1,1.47,2.09,2.56,3.39,4.08,5.2,6.35].map((r,k)=>[base*r*(1+nz()*.03),exp(-k*.22)*(.5+RN()*.7),6+k*4+RN()*5,RN()*6]);for(let j=0;j<n;j++){const t=j/SR;let s=nz()*exp(-t*260)*1.6;for(const p of P)s+=sin(TAU*p[0]*t+p[3])*p[1]*exp(-t*p[2]);b[j]=s}}));yield;
  many('block',4,i=>mkb(.42,(b,n)=>{const l=lp(900),q=bp(330+i*40,6),r=bp(610+i*50,7);for(let j=0;j<n;j++){const t=j/SR,x=nz()*exp(-t*70);b[j]=sin(TAU*(62*t+18*(1-exp(-t*24))/24*3))*exp(-t*13)*1.1+l(x)*1.5+q(x)*2.1+r(x)*1.4+(t<.01?nz()*.7:0)}}));yield;
  many('flesh',4,i=>mkb(.38,(b,n)=>{const l=lp(420+i*60),q=bp(1100+i*160,2.2),w=lp(38);for(let j=0;j<n;j++){const t=j/SR,x=nz();b[j]=l(x)*exp(-t*26)*3+q(x)*exp(-t*16)*(.2+max(0,w(nz())*9))*1.1+sin(TAU*(85*t-60*t*t))*exp(-t*20)*.9}}));yield;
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
  many('death',5,i=>voice(.85+.13*i,u=>(205-i*12)*(1.12-.62*pow(u,.8)),[V.a,V.a,V.o,V.e,V.a][i],1.1,at(.04,1.3)));yield;
  many('horn',2,i=>mkb(3.2,(b,n)=>{const f0=i?116.5:87.3,l=lp(900),r=bp(520,2);let p=0;for(let j=0;j<n;j++){const u=j/n,t=j/SR,f=f0*(1-.05*exp(-t*7)+.006*sin(TAU*5*t)*smooth(.3,.8,t));p+=f/SR;let s=0;for(let k=1;k<9;k++)s+=sin(TAU*p*k)*pow(k,-.75)*min(1,t*(9-k)*1.2);const e=smooth(0,.12,u)*(1-smooth(.72,1,u));b[j]=(l(Math.tanh(s*1.3),500+1500*e)+r(s)*.4+nz()*.03)*e}}));yield;
  many('drum',2,i=>mkb(i?.4:1.1,(b,n)=>{const l=lp(i?1900:700);for(let j=0;j<n;j++){const t=j/SR;b[j]=sin(TAU*((i?96:47)*t+(i?1.1:2.0)*(1-exp(-t*30))))*exp(-t*(i?15:5.5))+l(nz())*exp(-t*(i?70:45))*.55}}));
  many('boom',1,()=>mkb(1.6,(b,n)=>{const l=lp(300);for(let j=0;j<n;j++){const t=j/SR;b[j]=sin(TAU*(34*t+4*(1-exp(-t*16))))*exp(-t*3.2)+l(nz())*exp(-t*5)*2.6+nz()*exp(-t*60)*.6}}));yield;
  many('crack',2,i=>mkb(.45,(b,n)=>{const q=bp(900+i*200,3),l=lp(2600);for(let j=0;j<n;j++){const t=j/SR,g=(t<.02||(t>.05&&t<.065)||(t>.1&&t<.108))?1:.05;b[j]=(l(nz())*g+q(nz())*g*2)*exp(-t*11)}}));
  many('heart',1,()=>mkb(.5,(b,n)=>{for(let j=0;j<n;j++){const t=j/SR,h=(o,a)=>t>o?sin(TAU*(48*(t-o)))*exp(-(t-o)*24)*a:0;b[j]=h(0,1)+h(.19,.7)}}));
  many('air',1,()=>mkb(1.2,(b,n)=>{const q=bp(260,1.2);for(let j=0;j<n;j++){const u=j/n;b[j]=q(nz(),900-650*u)*sin(PI*pow(u,.4))}}));yield;
  // clameur : plusieurs gorges à la fois
  many('roar',2,i=>mkb(2.0,(b,n)=>{for(let v=0;v<11;v++){const s=SND.shout[RN()*5|0],o=RN()*.5*SR|0,rt=.62+RN()*.45,g=.4+RN()*.6;for(let j=0;j*rt<s.length-2&&j+o<n;j++){const x=j*rt,k=x|0;b[j+o]+=(s[k]+(s[k+1]-s[k])*(x-k))*g}}const l=lp(2300);for(let j=0;j<n;j++)b[j]=Math.tanh(l(b[j])*.7)*(1-smooth(.75,1,j/n))}));yield;
  // choc sourd dans la chair et les côtes, sous la lame
  many('punch',3,i=>mkb(.30,(b,n)=>{const l=lp(700+i*120),q=bp(1500+i*260,1.4);for(let j=0;j<n;j++){const t=j/SR;b[j]=Math.tanh((sin(TAU*(52*t+3.4*(1-exp(-t*34))))*exp(-t*15)*1.5+l(nz())*exp(-t*46)*2.6)*1.6)+q(nz())*exp(-t*75)*.9}}));
  many('thunder',3,i=>mkb(4.2,(b,n)=>{const l=lp(300),h=lp(2600),w=lp(3.2),r=lp(80);for(let j=0;j<n;j++){const t=j/SR,g=abs(w(nz()))*95,e=exp(-t*.85)*min(1,t*(i?14:120));b[j]=Math.tanh((l(nz(),420*exp(-t*1.1)+90)*(1.2+g)*e*2.2+r(nz())*e*5)*.8)+h(nz())*(i?0:exp(-t*13)*1.2)*(RN()<.6?1:.2)}}));yield;
  many('caw',2,i=>mkb(.95,(b,n)=>{const q=bp(1350+i*140,3),r=bp(2300,4);let p=0;for(let j=0;j<n;j++){const t=j/SR,u=(t%.42)/.30,e=u<1&&t<.8?pow(sin(PI*min(1,pow(u,.6))),1.2):0,f=(430-90*u+i*36)*(1+.10*sin(TAU*62*t));p+=f/SR;const x=((p%1)*2-1)*(.8+.5*sin(TAU*95*t))+nz()*.45;b[j]=(q(x)+r(x)*.6)*e}}));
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
  for(const k in SND)SND[k]=SND[k].map(d=>{const b=AC.createBuffer(1,d.length,SR);b.copyToChannel(d,0);return b});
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
function play(n,vol=1,x=null,z=0,rate=1){if(!AC||!A.on||AC.state!=='running')return;const now=AC.currentTime;if(now-(A.last[n]||0)<.035||A.voices>26)return;A.last[n]=now;
  let g=vol,pan=0;if(x!==null){const dx=x-CAMP.x,dz=z-CAMP.z,d=hypot(dx,dz);g*=1/(1+max(0,d-3)*.16);if(g<.03)return;const r=-dx*cos(CAMP.yaw)+dz*sin(CAMP.yaw);pan=clamp(r/max(d,2),-1,1)*.75}
  const s=AC.createBufferSource(),v=AC.createGain();s.buffer=pick(SND[n]);s.playbackRate.value=rate*rnd(.92,1.08)*lerp(1,.55,A.slow);v.gain.value=g;s.connect(v);let o=v;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;v.connect(p);o=p}o.connect(A.lp);o.connect(A.rv);A.voices++;s.onended=()=>A.voices--;s.start()}
const BEAT={calme:['b.......b.......','................'],combat:['b..b..b.b..bb.b.','..s...s...s..ss.'],chef:['b.bb..b.b.bbb.bb','s..s..s.s..s.sss'],furie:['b.bbb.b.b.bbb.bb','s.s.sss.s.s.ssss']};
function audioTick(mode,slow){if(!AC||AC.state!=='running')return;A.slow=slow;const t=AC.currentTime;A.dry.gain.setTargetAtTime(slow>.3?.16:1,t,.08);A.wet.gain.setTargetAtTime(slow>.3?1.1:0,t,.08);A.crS.playbackRate.setTargetAtTime(lerp(1,.5,slow),t,.1);
  const jeu=mode==='combat'||mode==='chef',fu=jeu&&G.furieT>0;A.cr.gain.setTargetAtTime(mode==='menu'?.10:mode==='fin'?.05:.34+.20*R.rage,t,.6);A.dr.gain.setTargetAtTime((mode==='chef'?.5:mode==='combat'?.30:.20)+(jeu?R.rage*.45:0),t,.4);A.df.frequency.setTargetAtTime(260+(jeu?R.rage*520:0),t,.3);
  const am=R.preset.son,on=mode==='fin'?.6:1;for(const k in A.am)A.am[k].gain.setTargetAtTime((am===k?(k==='pluie'?.26:k==='vent'?.34:.95):k==='vent'?.10:0)*on,t,.7);
  const p=BEAT[fu?'furie':mode==='chef'?'chef':mode==='combat'?'combat':'calme'],sp=60/(fu?138:mode==='chef'?116:mode==='combat'?104+10*R.rage:72)/4*lerp(1,1.9,slow);
  while(A.next<t+.12){const i=A.step++%16;if(jeu&&R.rage>.22&&(i===0||fu&&i===8)){const s=AC.createBufferSource(),v=AC.createGain();s.buffer=SND.grunt[1];s.playbackRate.value=.62;v.gain.value=.30*R.rage+.08;s.connect(v);v.connect(A.mus);s.start(max(A.next,t))}for(const[k,q,g]of[[0,'b',.62],[1,'s',.26]])if(p[k][i]===q){const s=AC.createBufferSource(),v=AC.createGain();s.buffer=SND.drum[k];s.playbackRate.value=lerp(1,.6,slow)*rnd(.97,1.03);v.gain.value=g*(i%4?.75:1);s.connect(v);v.connect(A.mus);s.start(max(A.next,t))}A.next+=sp}if(A.next<t-.5)A.next=t+.1}
function setSound(on){A.on=on;if(A.out)A.out.gain.setTargetAtTime(on?A.vol:0,AC.currentTime,.05)}
