// ============================================================
// 8. RENDU
// ============================================================
const PRESETS=[
 {id:'crepuscule',nom:'Crépuscule sur le fjord',sun:[-.80,.30,.34],sunC:[3.3,1.98,1.05],exp:.72,sky:[.27,.33,.45],fog:.0056,gnd:[.115,.09,.07],snow:0,fogC:[.36,.285,.26],scat:.9,wind:[.9,.35,.9],wet:1,zen:[.085,.15,.29],cloud:.40,glow:[1,.38,.09],gi:.12,wea:'cendre',weaN:300,fire:1.5,mist:1,son:'feu'},
 {id:'neige',nom:'La plaine blanche',sun:[.45,.42,-.55],sunC:[1.55,1.44,1.34],exp:.62,sky:[.38,.44,.54],fog:.0115,gnd:[.20,.21,.24],snow:.90,fogC:[.40,.45,.52],scat:.5,wind:[.8,-.5,1.35],wet:.35,zen:[.17,.22,.31],cloud:.30,glow:[1,.4,.1],gi:.05,wea:'neige',weaN:1100,fire:1.1,mist:.9,son:'vent'},
 {id:'nuit',nom:'La nuit des brasiers',sun:[-.42,.55,-.62],sunC:[.60,.80,1.22],exp:.98,sky:[.066,.088,.150],fog:.0080,gnd:[.045,.034,.030],snow:0,fogC:[.040,.042,.066],scat:.6,wind:[-.7,.4,1.0],wet:1,zen:[.006,.011,.030],cloud:.46,glow:[1.3,.42,.09],gi:.19,wea:'braise',weaN:620,fire:3.0,mist:1,son:'feu'},
 {id:'orage',nom:'L’orage de Thor',sun:[-.55,.50,.30],sunC:[1.10,1.20,1.38],exp:1.0,sky:[.150,.180,.235],fog:.0115,gnd:[.060,.062,.066],snow:0,fogC:[.135,.155,.185],scat:.35,wind:[.9,-.4,1.7],wet:1.35,zen:[.040,.052,.075],cloud:.20,glow:[1.2,.42,.09],gi:.10,wea:'pluie',weaN:1300,fire:1.7,mist:.8,rain:1,son:'pluie'}];
const TIERS={
 haut:{px:1.75e6,ms:4,sh:2048,shells:7,grass:6500,bloom:1,lod:[8.5,24],l0:8,crowd:84,low:0,lodMul:1},
 moyen:{px:1.15e6,ms:4,sh:1536,shells:5,grass:4200,bloom:1,lod:[6,14.5],l0:4,crowd:46,low:0,lodMul:.8},
 bas:{px:.62e6,ms:0,sh:1024,shells:0,grass:1600,bloom:0,lod:[4,12],l0:2,crowd:24,low:1,lodMul:.6}};
class Inst{constructor(st,cap){this.st=st;this.d=new Float32Array(st*cap);this.n=0;this.cap=cap}
  push(){if(this.n>=this.cap)return-1;return this.st*this.n++}}
const R={P:{},tier:'moyen',Q:TIERS.moyen,scale:1,W:0,H:0,preset:PRESETS[0],time:0};
R.chars=ARCH.map(()=>[new Inst(12,24),new Inst(12,40),new Inst(12,130)]);
R.shad=ARCH.map(()=>new Inst(12,48));
R.rigid={};for(const k of['axe','spear','dane','sword','shield','shieldL','arrow'])R.rigid[k]=new Inst(20,k==='arrow'?110:80);
R.parts=new Inst(8,1100);R.marks=new Inst(8,48);R.splats=new Inst(4,90);
R.trail={d:new Float32Array(8*600),n:0};
const NROW=62,BONES=new Float32Array(NB*3*4*NROW);

function buildSet(lo){const P=R.P,d=lo?'#define LOWQ\n':'',s=lo?'L':'';if(P['skin'+s])return; // jeu de shaders complet ou allégé
  P['skin'+s]=program(VS_SKIN,FS_SURF,d+'#define TWOSIDE\n');P['rigid'+s]=program(VS_RIGID,FS_SURF,d+'#define TWOSIDE\n');P['terr'+s]=program(VS_TERR,FS_TERR,d);P['grass'+s]=program(VS_GRASS,FS_GRASS,d)}
function buildPrograms(){const P=R.P;buildSet(R.wantLow?1:0);
  P.shell=program(VS_SKIN,FS_SHELL,'#define SHELL\n');P.skinSh=program(VS_SKIN_SH,FS_NONE);P.rigidSh=program(VS_RIGID_SH,FS_NONE);
  P.sky=program(VS_FULL,FS_SKY);P.mount=program(VS_MOUNT,FS_MOUNT);P.water=program(VS_WATER,FS_WATER);
  P.part=program(VS_PART,FS_PART);P.fire=program(VS_FIRE,FS_FIRE);P.wea=program(VS_WEA,FS_WEA);P.trail=program(VS_TRAIL,FS_TRAIL);P.mark=program(VS_MARK,FS_MARK);
  P.splat=program(VS_SPLAT,FS_SPLAT);P.down=program(VS_POST,FS_DOWN);P.blur=program(VS_POST,FS_BLUR);P.rays=program(VS_POST,FS_RAYS);
  P.final=program(VS_POST,FS_FINAL,'#define BLOOM\n');P.finalL=program(VS_POST,FS_FINAL)}
function tex2D(w,h,ifmt,fmt,type,filt,unit){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+(unit??7));gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,null);
  for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,filt);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
const fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(t)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
// foyers sur le champ de bataille : x, z, taille
const CAMPS=[[-14,8,1.15],[14,-5,1],[-8.5,-21,.9],[18,16,1.2],[1.5,25,1.1],[-23,-5,1.1],[25,2,1]];
function initTargets(){ // textures et tampons fixes
  R.boneTex=tex2D(NB*3,NROW,gl.RGBA32F,gl.RGBA,gl.FLOAT,gl.NEAREST,UNITS.uBones);
  R.bloodTex=tex2D(1024,1024,gl.R8,gl.RED,gl.UNSIGNED_BYTE,gl.LINEAR,UNITS.uBlood);R.bloodF=fbo(R.bloodTex);
  R.instB=gl.createBuffer();R.ubo=gl.createBuffer();R.uf=new Float32Array(136);R.flash=0;R.rage=0;R.lens=0;R.lensN=0;gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferData(gl.UNIFORM_BUFFER,544,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,R.ubo);
  R.empty=gl.createVertexArray();R.pvao=gl.createVertexArray();R.trB=gl.createBuffer();R.tvao=gl.createVertexArray();
  gl.bindVertexArray(R.tvao);gl.bindBuffer(gl.ARRAY_BUFFER,R.trB);gl.bufferData(gl.ARRAY_BUFFER,R.trail.d.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);
  // feux
  const F=[],fx=(x,z,s,n)=>{for(let i=0;i<n;i++)F.push(x+rnd(-2.4,2.4)*s,ground(x,z)+rnd(.4,4)*s,z+rnd(-3.4,3.4)*s,rnd(.8,1.7)*s,0,rnd(),rnd(.7,1.4)*s,0)},sm=(x,z,s,n)=>{for(let i=0;i<n;i++)F.push(x,ground(x,z)+2,z,1.9*s,1,(i+rnd(.5))/n,1,0)};
  const S=[[56,30,1],[62,6,1.05],[47,52,.9],[74,24,1.1]];for(const[x,z,s]of S)sm(x,z,s,9);for(const[x,z,s]of S)fx(x,z,s,15);R.camps=CAMPS.map(([x,z,k])=>{for(let i=0;i<5;i++)F.push(x+rnd(-.75,.75)*k,ground(x,z)+.15,z+rnd(-.6,.6)*k,rnd(.38,.62)*k,0,rnd(),.62*k,0);for(let i=0;i<4;i++)F.push(x,ground(x,z)+.4,z,.62*k,1,(i+rnd(.5))/4,1,0);return[x,ground(x,z)+1.05,z,k]});
  R.camps.push([54,3,30,3.2],[60,3,7,3.2]);
  R.mistO=F.length/8;for(let i=0;i<15;i++)F.push(rnd(84),0,rnd(84),rnd(8,13),2,rnd(),rnd(.9),0);R.fire=new Float32Array(F)}
function clearBlood(){gl.bindFramebuffer(gl.FRAMEBUFFER,R.bloodF);gl.viewport(0,0,1024,1024);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}
function setTier(n){R.tier=n;R.Q=TIERS[n];const Q=R.Q;buildSet(Q.low);for(const p of GLX.progs)if(!p.ready)finish(p);
  if(R.shTex){gl.deleteTexture(R.shTex);gl.deleteFramebuffer(R.shF)}
  R.shTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,Q.sh,Q.sh);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  R.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,R.shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  R.W=0;resize()}
function resize(){$('#hud')&&$('#hud').style.setProperty('--u',clamp(min(innerWidth,innerHeight)/400,.82,1.2).toFixed(3));const w=innerWidth,h=innerHeight,Q=R.Q,d=min(devicePixelRatio||1,3),k=min(1,sqrt(Q.px/(w*h*d*d))),W=max(2,round(w*d*k)),H=max(2,round(h*d*k));
  if(W===R.W&&H===R.H)return;R.W=cv.width=W;R.H=cv.height=H;
  for(const t of R.tmp||[])gl.deleteTexture(t);for(const f of R.tf||[])gl.deleteFramebuffer(f);for(const b of R.rb||[])gl.deleteRenderbuffer(b);
  const A=gl.RGBA,U=gl.UNSIGNED_BYTE;R.scT=tex2D(W,H,gl.RGBA8,A,U,gl.LINEAR);R.scF=fbo(R.scT);R.tmp=[R.scT];R.tf=[R.scF];
  const c=gl.createRenderbuffer(),z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);
  if(Q.ms){gl.renderbufferStorageMultisample(gl.RENDERBUFFER,Q.ms,gl.DEPTH_COMPONENT24,W,H);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,Q.ms,gl.RGBA8,W,H);
    R.msF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.msF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);R.tf.push(R.msF)}
  else{gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,R.scF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);R.msF=R.scF}
  R.rb=[c,z];
  if(Q.bloom){R.bw=max(2,W>>2);R.bh=max(2,H>>2);R.bT=[0,1,2,3].map(()=>tex2D(R.bw,R.bh,gl.RGBA8,A,U,gl.LINEAR));R.bF=R.bT.map(fbo);R.tmp.push(...R.bT);R.tf.push(...R.bF)}}
const useP=p=>{gl.useProgram(p.p);return p.u};
const bindT=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
function instAttribs(st,n,off,div=1){gl.bindBuffer(gl.ARRAY_BUFFER,R.instB);for(let i=0;i<n;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,st*4,off+i*16);gl.vertexAttribDivisor(5+i,div)}}
function drawMesh(m,count,start=0,num=m.n){if(!count||!num)return;gl.drawElementsInstanced(gl.TRIANGLES,num,m.it,start*m.is,count);GLX.calls++;GLX.tris+=num/3*count}
const mV=new Float32Array(16),mP=new Float32Array(16),mVP=new Float32Array(16),mI=new Float32Array(16),mSV=new Float32Array(16),mSP=new Float32Array(16),mS=new Float32Array(16);
R.IB=new Float32Array(34000);
function render(S){
  const Q=R.Q,P=R.P,c=S.cam,pr=R.preset,lo=Q.low?'L':'';GLX.calls=0;GLX.tris=0;
  const rw=max(2,round(R.W*R.scale)),rh=max(2,round(R.H*R.scale));
  // --- constantes de l'image ---
  M4.look(mV,c.x,c.y,c.z,c.tx,c.ty,c.tz,c.roll||0,1,0);M4.persp(mP,c.fov,rw/rh,.12,1600);M4.mul(mVP,mP,mV);M4.inv(mI,mVP);
  const sl=1/hypot(...pr.sun),sx=pr.sun[0]*sl,sy=pr.sun[1]*sl,sz=pr.sun[2]*sl;
  let fx=c.tx-c.x,fz=c.tz-c.z;const fl=1/(hypot(fx,fz)||1),ext=Q.low?12:16.5;fx=S.focus[0]+fx*fl*ext*.48;fz=S.focus[2]+fz*fl*ext*.48;const fy=ground(fx,fz)+.5;
  M4.look(mSV,fx+sx*60,fy+sy*60,fz+sz*60,fx,fy,fz);M4.ortho(mSP,ext,ext,10,120);
  M4.mul(mS,mSP,mSV);{const h=Q.sh/2,ox=mS[12]*h,oy=mS[13]*h;mS[12]+=(round(ox)-ox)/h;mS[13]+=(round(oy)-oy)/h}
  const u=R.uf;u.set(mVP,0);u.set(mS,16);u.set(mI,32);const s4=(o,a,b,d,e)=>{u[o]=a;u[o+1]=b;u[o+2]=d;u[o+3]=e};
  s4(48,c.x,c.y,c.z,R.time);s4(52,sx,sy,sz,1/Q.sh);s4(56,...pr.sunC,pr.exp);s4(60,...pr.sky,pr.fog);s4(64,...pr.gnd,pr.snow);s4(68,...pr.fogC,pr.scat);
  const wl=1/hypot(pr.wind[0],pr.wind[1]);s4(72,pr.wind[0]*wl,pr.wind[2]*(.8+.35*sin(R.time*.5)+.15*sin(R.time*1.7)),pr.wind[1]*wl,pr.wet);
  const ec=R.flash;if(ec>.01){u[60]+=ec*.55;u[61]+=ec*.65;u[62]+=ec*.85;u[68]+=ec*.25;u[69]+=ec*.30;u[70]+=ec*.38}s4(76,...pr.zen,pr.cloud);s4(80,...pr.glow,pr.gi*(1+.08*sin(R.time*9)+.06*sin(R.time*14.3)));u.set(S.push,84);
  {const L=R.camps,fxx=S.focus[0],fzz=S.focus[2],t=R.time;for(const l of L)l[4]=hypot(l[0]-fxx,l[2]-fzz)-(l[3]>2?14:0);L.sort((a,b)=>a[4]-b[4]);for(let i=0;i<4;i++){const l=L[i],k=pr.fire*l[3]*(.86+.13*sin(t*11+l[0])+.10*sin(t*17.3+l[2])+.06*sin(t*31));s4(116+i*4,l[0]+.05*sin(t*9),l[1],l[2]+.05*sin(t*13),k)}}
  s4(132,ec,pr.rain||0,R.rage,0);
  gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,u);
  gl.activeTexture(gl.TEXTURE0+UNITS.uBones);gl.bindTexture(gl.TEXTURE_2D,R.boneTex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NB*3,NROW,gl.RGBA,gl.FLOAT,BONES);
  // --- toutes les instances dans un seul tampon ---
  const IB=R.IB;let o=0;const put=I=>{if(o+I.n*I.st>IB.length)I.n=0;I.off=o*4;IB.set(I.d.subarray(0,I.n*I.st),o);o+=I.n*I.st};
  for(const a of R.chars)for(const b of a)put(b);for(const b of R.shad)put(b);for(const k in R.rigid)put(R.rigid[k]);put(R.parts);put(R.marks);put(R.splats);
  const fo=o*4;IB.set(R.fire,o);o+=R.fire.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,R.instB);gl.bufferData(gl.ARRAY_BUFFER,IB.subarray(0,o),gl.STREAM_DRAW);
  gl.enable(gl.CULL_FACE);
  // --- taches de sang au sol ---
  if(R.splats.n){gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bloodF);gl.viewport(0,0,1024,1024);bindT(UNITS.uBlood,null);useP(P.splat);gl.bindVertexArray(R.pvao);instAttribs(16,1,R.splats.off);gl.vertexAttribPointer(5,4,gl.FLOAT,false,16,R.splats.off);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.splats.n);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);R.splats.n=0}
  bindT(UNITS.uBlood,R.bloodTex);
  // --- ombres ---
  bindT(0,null);gl.bindFramebuffer(gl.FRAMEBUFFER,R.shF);gl.viewport(0,0,Q.sh,Q.sh);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);gl.colorMask(false,false,false,false);gl.disable(gl.CULL_FACE);
  useP(P.skinSh);ARCH.forEach((a,i)=>{const b=R.shad[i];if(!b.n)return;const m=R.war[i][1];gl.bindVertexArray(m.vao);instAttribs(12,3,b.off);drawMesh(m,b.n)});
  useP(P.rigidSh);const rig=sh=>{for(const k in R.rigid){const b=R.rigid[k];if(!b.n||sh&&k==='shieldL')continue;const m=R.wm[k];gl.bindVertexArray(m.vao);instAttribs(20,5,b.off);drawMesh(m,b.n)}};rig(1);
  const stat=m=>{gl.bindVertexArray(m.vao);for(let i=5;i<10;i++)gl.disableVertexAttribArray(i);gl.vertexAttrib4f(5,1,0,0,0);gl.vertexAttrib4f(6,0,1,0,0);gl.vertexAttrib4f(7,0,0,1,0);gl.vertexAttrib4f(8,1,1,1,0);gl.vertexAttrib4f(9,0,.4,0,0);drawMesh(m,1)};
  stat(R.near);
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.enable(gl.CULL_FACE);
  // --- scène ---
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.msF);gl.viewport(0,0,rw,rh);gl.clearColor(0,0,0,0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  bindT(0,R.shTex);
  let U=useP(P['skin'+lo]);gl.uniform4fv(U.uMat,MATT);
  ARCH.forEach((a,i)=>{for(let l=0;l<3;l++){const b=R.chars[i][l];if(!b.n)continue;const m=R.war[i][l];gl.bindVertexArray(m.vao);instAttribs(12,3,b.off);drawMesh(m,b.n)}});
  U=useP(P['rigid'+lo]);gl.uniform4fv(U.uMat,MATT);rig();stat(R.near);stat(R.far);
  useP(P['terr'+lo]);gl.bindVertexArray(R.terr.vao);gl.drawElements(gl.TRIANGLES,R.terr.n,R.terr.it,0);GLX.calls++;GLX.tris+=R.terr.n/3;
  gl.disable(gl.CULL_FACE);
  {U=useP(P['grass'+lo]);gl.uniform4f(U.uArea,c.x+(c.tx-c.x)*fl*13,c.z+(c.tz-c.z)*fl*13,Q.low?26:36,0);gl.bindVertexArray(R.grass.vao);const n=min(Q.grass,R.grass.count);gl.drawElementsInstanced(gl.TRIANGLES,R.grass.n,R.grass.it,0,n);GLX.calls++;GLX.tris+=n*15}
  gl.enable(gl.CULL_FACE);
  useP(P.mount);gl.disable(gl.CULL_FACE);gl.bindVertexArray(R.mount.vao);gl.drawElements(gl.TRIANGLES,R.mount.n,R.mount.it,0);
  useP(P.water);gl.bindVertexArray(R.water.vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.depthMask(false);useP(P.sky);gl.bindVertexArray(R.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);GLX.calls+=3;
  // fourrure : coquilles pour les personnages proches
  if(Q.shells){U=useP(P.shell);gl.uniform1f(U.uLayers,Q.shells);gl.enable(gl.CULL_FACE);
    ARCH.forEach((a,i)=>{const b=R.chars[i][0],m=R.war[i][0];if(!b.n||!m.fn)return;const n=min(b.n,i?2:1);gl.bindVertexArray(m.vao);instAttribs(12,3,b.off,Q.shells);drawMesh(m,n*Q.shells,m.f0,m.fn);instAttribs(12,3,b.off,1)});gl.disable(gl.CULL_FACE)}
  // --- transparences (couleurs prémultipliées, le canal alpha garde la clarté du ciel) ---
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.bindVertexArray(R.pvao);
  useP(P.fire);instAttribs(8,2,fo);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.mistO+(Q.low?0:(Q.l0>4?15:9)*pr.mist|0));GLX.calls++;
  if(R.trail.n){gl.bindBuffer(gl.ARRAY_BUFFER,R.trB);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.trail.d.subarray(0,R.trail.n*8));useP(P.trail);gl.bindVertexArray(R.tvao);gl.drawArrays(gl.TRIANGLES,0,R.trail.n);gl.bindVertexArray(R.pvao);GLX.calls++}
  if(R.parts.n){useP(P.part);instAttribs(8,2,R.parts.off);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.parts.n);GLX.calls++}
  U=useP(P.wea);gl.uniform4f(U.uWea,pr.rain?2:pr.wea==='neige'?0:1,0,rh,0);gl.bindVertexArray(R.empty);gl.drawArrays(pr.rain?gl.LINES:gl.POINTS,0,2*((Q.low?pr.weaN*.45:pr.weaN)/2|0));GLX.calls++;
  if(R.marks.n){U=useP(P.mark);gl.uniform4f(U.uRes,rw,rh,0,rh/420);gl.bindVertexArray(R.pvao);instAttribs(8,2,R.marks.off);gl.disable(gl.DEPTH_TEST);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.marks.n);gl.enable(gl.DEPTH_TEST);GLX.calls++}
  gl.disable(gl.BLEND);gl.depthMask(true);
  // --- résolution et post-traitement ---
  if(Q.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.scF);gl.blitFramebuffer(0,0,rw,rh,0,0,rw,rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(R.empty);const ux=rw/R.W,uy=rh/R.H,tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);let ray=0;
  if(Q.bloom){gl.viewport(0,0,R.bw,R.bh);U=useP(P.down);gl.uniform4f(U.uP,ux,uy,1.1/R.W,1.1/R.H);bindT(5,R.scT);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bF[0]);tri();
    U=useP(P.blur);bindT(5,R.bT[0]);gl.uniform4f(U.uP,1.5/R.bw,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bF[1]);tri();bindT(5,R.bT[1]);gl.uniform4f(U.uP,0,1.5/R.bh,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bF[2]);tri();
    const qx=mVP[0]*sx+mVP[4]*sy+mVP[8]*sz,qy=mVP[1]*sx+mVP[5]*sy+mVP[9]*sz,qw=mVP[3]*sx+mVP[7]*sy+mVP[11]*sz;
    if(qw>.05){const X=qx/qw*.5+.5,Y=qy/qw*.5+.5;ray=smooth(1.5,.55,hypot(X-.5,Y-.5))*smooth(.05,.35,qw);if(ray>.01){U=useP(P.rays);bindT(5,R.bT[0]);gl.uniform4f(U.uP,X,Y,1,0);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bF[3]);tri()}}
    bindT(6,R.bT[2]);bindT(7,R.bT[3])}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,R.W,R.H);U=useP(P[Q.bloom?'final':'finalL']);bindT(5,R.scT);gl.uniform4f(U.uP,ux,uy,0,0);gl.uniform4f(U.uQ,S.slow,S.hurt,S.fade,(R.time*60)%97);gl.uniform4f(U.uS,R.lens,R.rage*(.86+.14*sin(R.time*9)),0,R.lensN);
  if(U.uR)gl.uniform4f(U.uR,pr.sunC[0]*.10*ray,pr.sunC[1]*.10*ray,pr.sunC[2]*.10*ray,0);tri();
  bindT(5,null);bindT(6,null);bindT(7,null)}
