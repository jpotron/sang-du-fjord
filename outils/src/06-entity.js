// ============================================================
// 10. COMBATTANTS : état, animation, envoi au rendu
// ============================================================
let UID=0;const _T=new Float32Array(NP),_C=new Float32Array(NP),FEET=[26,27,28,29,30,31,32,33];
const GP=pose(REST_P,GUARD),GMASKI=[1,2,6,7,8,9,11,12,13,20,21,22,23,24,25];
class Fighter{
  constructor(arch,row){this.id=++UID;this.arch=arch;this.row=row;this.K=mk();this.P=new Float32Array(NP);this.P0=new Float32Array(NP);
    this.x=0;this.z=0;this.h=0;this.vh=0;this.yaw=0;this.vx=0;this.vz=0;this.scale=1;this.base=BASES.axe;this.baseName='axe';
    this.clip=null;this.ct=0;this.rate=1;this.bT=1;this.bD=.1;this.phase=rnd();this.lspd=0;this.lvx=0;this.lvz=0;this.gw=0;this.guard=false;
    this.fl=[0,0,0,0,0,0];this.cp=[.1,0,.1,0,0,0,0,0];this.spin=0;this.rag=null;this.rj=null;this.rjT=0;this.hasCape=!!ARCH[arch].cape;
    this.wp='axe';this.shield=true;this.back=null;this.tint=[.2,.3,.4];this.seed=rnd();this.pat=0;this.blood=0;this.bw=0;this.flash=0;this.stuck=[];
    this.hp=this.max=60;this.dead=false;this.t=rnd(9);this.turn=0;this.vyaw=0;this.P.set(this.base)}
  setWeapon(w){this.wp=w;this.baseName=this.dual?'dual':w||'fist';this.base=BASES[this.baseName]||BASES.axe;this.fade(.16)}
  fade(d){this.P0.set(this.P);this.bT=0;this.bD=d}
  play(name,rate=1){const c=CLIPS[name];this.clip=c;this.ct=0;this.rate=rate;this.hi=0;this.fade(c.bt||.09);return c}
  stop(d=.14){if(this.clip){this.clip=null;this.fade(d)}this.spin=0}
  flinch(p,y,r){this.fl[3]+=p;this.fl[4]+=y;this.fl[5]+=r}
  animate(dt){
    const K=this.K,T=_T;this.t+=dt;
    if(this.rag){this.rag.step(min(dt,.034));const g=this.rag;this.x=g.x;this.z=g.z;this.gy=ground(this.x,this.z);this.vyaw=0;g.out(K,this.x,this.gy,this.z);writeBones(K,this.row,null);return}
    T.set(this.base);const br=sin(this.t*2.1+this.seed*9);T[6]+=.022*br;T[21]+=.006*br;T[12]+=.006*br;T[1]+=.004*br;
    // vitesse dans le repère du personnage
    const c=cos(this.yaw),s=sin(this.yaw),lx=this.vx*c-this.vz*s,lz=this.vx*s+this.vz*c,sc=1/this.scale;this.lvx=damp(this.lvx,lx*sc,14,dt);this.lvz=damp(this.lvz,lz*sc,14,dt);this.lspd=hypot(this.lvx,this.lvz);
    let wk=smooth(.15,1.0,this.lspd);const tq=abs(this.turn)>2&&this.lspd<.6?min(1,abs(this.turn)/5)*.6:0;
    this.phase=(this.phase+dt/lerp(1.02,.60,clamp((this.lspd-.8)/4.2))*(wk>.01?1:tq?1.2:0))%1;
    if(wk>.01)locomotion(T,this,wk);else if(tq){const a=this.phase*TAU;T[27]+=max(0,sin(a))*.10*tq;T[30]+=max(0,-sin(a))*.10*tq}
    const g=this.gw;if(g>.01){for(const i of GMASKI)T[i]=lerp(T[i],GP[i],g);if(wk>.01)T[6]-=.05*g}
    let two=this.baseName==='dane'?-.36:0,roll=0;
    if(this.clip){const C=_C,cl=this.clip;let t=this.ct;if(cl.loop)t%=cl.d;sample(C,cl,t);
      if(!cl.full){const w=(cl.lunge?smooth(cl.d*.62,cl.d,this.ct):1)*wk;for(const i of FEET)C[i]=lerp(C[i],T[i],w);C[1]=lerp(C[1],min(C[1],T[1]),w)}
      if(cl.arr||cl.grab||cl.name[0]==='h'||cl===CLIPS.stun||cl===CLIPS.bash||cl===CLIPS.charge||cl===CLIPS.blk){ // garde l'arme telle que tenue
        if(this.baseName==='spear'){C[14]=lerp(C[14],.1,.7);C[15]=lerp(C[15],.55,.6);C[16]=lerp(C[16],.8,.6)}}
      if(cl.full)for(let i=0;i<NP;i++)T[i]=C[i];else T.set(C);
      if(cl.roll){const u=clamp((this.ct-cl.roll[0])/(cl.roll[1]-cl.roll[0]));roll=u*u*(3-2*u)*.4+u*.6;roll*=TAU;if(this.ct>=cl.roll[1])roll=0}
      if(cl.spin){const u=clamp((this.ct-cl.spin[0])/(cl.spin[1]-cl.spin[0]));this.spin=(cl.spin[2]>9?u:u*u*(3-2*u))*cl.spin[2];if(u>=1)this.spin=0}}
    if(this.bT<this.bD){this.bT+=dt;const u=clamp(this.bT/this.bD),k=u*u*(3-2*u);for(let i=0;i<NP;i++)this.P[i]=lerp(this.P0[i],T[i],k)}else this.P.set(T);
    // secousses amorties quand un coup porte
    const f=this.fl;for(let i=0;i<3;i++){f[i+3]+=(-f[i]*190-f[i+3]*15)*dt;f[i]+=f[i+3]*dt}
    const P=T;P.set(this.P);P[6]+=f[0];P[7]+=f[1];P[8]+=f[2];P[3]+=f[0]*.35;P[5]+=f[2]*.4;P[9]+=f[0]*.7;P[10]+=f[1]*.8;
    if(roll){P[3]+=roll;P[1]+=.15-.17*cos(roll);P[2]-=.17*sin(roll)}
    if(this.look)P[10]=clamp(P[10]+this.look*(1-P[34]),-1.1,1.1);
    this.gy=ground(this.x,this.z);let gl_=0,gr=0;if(P[34]<.1&&this.h<.02){const q=(i)=>{const fx=P[i]*this.scale,fz=P[i+2]*this.scale;return(ground(this.x+fx*c+fz*s,this.z+fz*c-fx*s)-this.gy)*sc};gr=q(26);gl_=q(29)}
    if(two&&this.clip&&!this.clip.name.startsWith('da'))two=0;
    solve(P,K,two,gl_,gr);this.vyaw=this.yaw+this.spin;
    if(this.rj){this.rjT+=dt/.55;const u=clamp(this.rjT),k=u*u*(3-2*u),J=K.J,R=this.rj,cc=cos(-this.yaw),ss=sin(-this.yaw); // relève depuis la position au sol
      const L=(A,B)=>{for(let i=0;i<9;i++)A[i]=lerp(B[i],A[i],k);ortho3(A)};
      for(let i=0;i<51;i++)J[i]=lerp(R.J[i],J[i],k);L(K.H,R.H);L(K.S,R.S);L(K.C,R.C);L(K.D,R.D);if(u>=1)this.rj=null}
    let cape=null;if(this.hasCape){const q=this.cp,pit=P[3]+P[6],v=this.lvz,sw=this.spin?1.2:0;
        const tg=[clamp(.05+v*.115+sw*.6+this.h*.35,-.05,1.35),clamp(this.lvx*.07+this.turn*.045,-.6,.6)+sw*.4,clamp(.06+v*.15+sw*.8+this.h*.6,-.1,1.7),clamp(this.lvx*.10+this.turn*.07,-.8,.8)+sw*.5];
        const fl_=sin(this.t*7+this.seed*8)*(.02+.018*this.lspd);tg[2]+=fl_;tg[3]+=fl_*.7;
        for(let i=0;i<4;i++){const K_=i<2?85:52,D_=i<2?11:7;q[i+4]+=((tg[i]-q[i])*K_-q[i+4]*D_)*dt;q[i]+=q[i+4]*dt}
        const lo=pit*.95+.02;if(q[0]<lo)q[0]=lo;if(q[2]<min(q[0],lo*.6))q[2]=min(q[0],lo*.6);if(P[34]<.3&&!this.rj)cape=q}
    writeBones(K,this.row,cape)}
  // point local -> monde
  pt(x,y,z,o=[0,0,0]){const c=cos(this.vyaw),s=sin(this.vyaw),k=this.scale;o[0]=(x*c+z*s)*k+this.x;o[1]=y*k+this.gy+this.h;o[2]=(z*c-x*s)*k+this.z;return o}
  dir(x,y,z){const c=cos(this.vyaw),s=sin(this.vyaw);return[x*c+z*s,y,z*c-x*s]}
  joint(i){const J=this.K.J;return this.pt(J[i*3],J[i*3+1],J[i*3+2])}
  startRag(vx,vy,vz,hit){const g=this.ragS||(this.ragS=new Ragdoll());g.start(this.K.J,this.x,this.gy+this.h,this.z,this.vyaw,this.scale,vx,vy,vz,hit);this.rag=g;this.h=0;this.vh=0;this.clip=null;this.spin=0;this.gw=0}
  endRag(){ // calcule l'orientation debout et prépare la transition
    const K=this.K,g=this.rag,fx=K.C[1],fz=K.C[7],face=K.C[5];let y=atan2(fx,fz);if(face>0)y+=PI;this.yaw=wrap(y);const c=cos(this.yaw),s=sin(this.yaw),R={J:new Float32Array(51),H:new Float32Array(9),S:new Float32Array(9),C:new Float32Array(9),D:new Float32Array(9)};
    for(let i=0;i<17;i++){const x=K.J[i*3],z=K.J[i*3+2];R.J[i*3]=x*c-z*s;R.J[i*3+1]=K.J[i*3+1];R.J[i*3+2]=x*s+z*c}
    for(const k of'HSCD')for(let i=0;i<3;i++){const x=K[k][i],z=K[k][6+i];R[k][i]=x*c-z*s;R[k][3+i]=K[k][3+i];R[k][6+i]=x*s+z*c}
    void g;this.rag=null;this.rj=R;this.rjT=0;this.vx=this.vz=0;this.play('up');this.bT=1}
}
const _m=new Float32Array(9);
function pushRigid(kind,p,Y,Z,s,tint,blood=0,flash=0,seed=.5,pat=0){const I=R.rigid[kind],o=I.push();if(o<0)return;const d=I.d;
  let zx=Z[0],zy=Z[1],zz=Z[2];const k=zx*Y[0]+zy*Y[1]+zz*Y[2];zx-=Y[0]*k;zy-=Y[1]*k;zz-=Y[2]*k;const l=hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;const xx=Y[1]*zz-Y[2]*zy,xy=Y[2]*zx-Y[0]*zz,xz=Y[0]*zy-Y[1]*zx;
  d[o]=xx*s;d[o+1]=Y[0]*s;d[o+2]=zx*s;d[o+3]=p[0];d[o+4]=xy*s;d[o+5]=Y[1]*s;d[o+6]=zy*s;d[o+7]=p[1];d[o+8]=xz*s;d[o+9]=Y[2]*s;d[o+10]=zz*s;d[o+11]=p[2];
  d[o+12]=tint[0];d[o+13]=tint[1];d[o+14]=tint[2];d[o+15]=blood;d[o+16]=flash;d[o+17]=seed;d[o+18]=pat;d[o+19]=0}
const WHITE=[1,1,1];
let L0N=0;
function drawFighter(e,cam,lodM){
  const d=hypot(e.x-cam.x,e.z-cam.z),Q=R.Q;let l=d<Q.lod[0]?0:d<Q.lod[1]?1:2;if(e.isPlayer)l=0;else if(l===0&&(L0N>=Q.l0))l=1;else if(l===0)L0N++;
  const w=(I)=>{const o=I.push();if(o<0)return;const a=I.d;a[o]=e.x;a[o+1]=e.gy+e.h;a[o+2]=e.z;a[o+3]=e.vyaw;a[o+4]=e.row;a[o+5]=e.scale;a[o+6]=e.blood*min(1,BL.k);a[o+7]=e.flash+(e.isPlayer?0:e.team?10:20);a[o+8]=e.tint[0];a[o+9]=e.tint[1];a[o+10]=e.tint[2];a[o+11]=e.seed};
  if(!e.hid)w(R.chars[e.arch][l]);if(d<26)w(R.shad[e.arch]);if(e.hid){e.wpos=e.wp?e.joint(10):null;return}
  const K=e.K,s=e.scale;
  if(e.wp){const p=e.joint(10),Y=e.dir(K.w[0],K.w[1],K.w[2]),Z=e.dir(K.e[0],K.e[1],K.e[2]);pushRigid(e.wp,p,Y,Z,s,WHITE,e.bw,e.glint||0,e.seed);e.wpos=p;e.wdir=Y}
  if(e.dual){const p=e.joint(7),Y=e.dir(K.n[0],K.n[1],K.n[2]);pushRigid('axe',p,Y,e.dir(K.D[2],K.D[5]-.4,K.D[8]),s,WHITE,e.bw,0,e.seed)}
  else if(e.shield){const n=K.n,J=K.J,p=e.pt(J[21]+n[0]*.055,J[22]+n[1]*.055,J[23]+n[2]*.055);let u=[-n[1]*n[0],1-n[1]*n[1],-n[1]*n[2]];if(u[1]<.1)u=[n[1],0,0.01];const q=hypot(...u);u=u.map(x=>x/q);pushRigid(d>15?'shieldL':'shield',p,e.dir(...u),e.dir(...n),s*(e.isPlayer?1.02:1),e.shT||e.tint,e.bs||0,(e.shF||0)+(e.team?10:20),e.seed,e.pat)}
  if(e.back){const C=K.C,J=K.J,q=(x,y,z)=>e.pt(J[6]+C[0]*x+C[1]*y+C[2]*z,J[7]+C[3]*x+C[4]*y+C[5]*z,J[8]+C[6]*x+C[7]*y+C[8]*z),v=(x,y,z)=>e.dir(C[0]*x+C[1]*y+C[2]*z,C[3]*x+C[4]*y+C[5]*z,C[6]*x+C[7]*y+C[8]*z);
    pushRigid(e.back,q(e.back==='spear'?.05:.10,e.back==='spear'?-.05:-.22,-.265),v(-.42,.9,-.04),v(.2,.1,-1),s*.96,WHITE,0,0,e.seed)}
  for(const k of e.stuck){const C=K.C,J=K.J,a=k.l,q=e.pt(J[6]+C[0]*a[0]+C[1]*a[1]+C[2]*a[2],J[7]+C[3]*a[0]+C[4]*a[1]+C[5]*a[2],J[8]+C[6]*a[0]+C[7]*a[1]+C[8]*a[2]),v=b=>e.dir(C[0]*b[0]+C[1]*b[1]+C[2]*b[2],C[3]*b[0]+C[4]*b[1]+C[5]*b[2],C[6]*b[0]+C[7]*b[1]+C[8]*b[2]);k.q=v(k.Y);if(e.clip&&e.clip.arr){const u=smooth(.20,.34,e.ct)*.42;for(let i=0;i<3;i++)q[i]-=k.q[i]*u}k.p=q;pushRigid(k.kind,q,v(k.Y),v(k.Z),1,WHITE,.6,0,.5)}}
