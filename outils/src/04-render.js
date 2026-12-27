// ============================================================
// 8. RENDU
// ============================================================
const PRESETS=[
 {id:'crepuscule',nom:'Crépuscule sur le fjord',sun:[-.80,.30,.34],sunC:[3.05,2.10,1.32],exp:.80,sky:[.27,.33,.45],fog:.0056,gnd:[.115,.09,.07],snow:0,fogC:[.36,.285,.26],scat:.9,wind:[.9,.35,.9],wet:1,ciel:0,zen:[.62,.60,.66],cloud:.40,glow:[1,.38,.09],gi:.12,wea:'cendre',amb:{air:[.0007,75,.05,.72],oeil:[.74,2.6,6.2,.2],ton:[1,2.55,1.06,.46],teinteO:[.90,.96,1.05],teinteC:[1.01,1,.98],halo:.06,net:.22,soleil:.55},weaN:300,fire:1.5,mist:1,son:'feu'},
 {id:'neige',nom:'La plaine blanche',sun:[.45,.42,-.55],sunC:[1.55,1.44,1.34],exp:.62,sky:[.38,.44,.54],fog:.0115,gnd:[.20,.21,.24],snow:.90,fogC:[.40,.45,.52],scat:.5,wind:[.8,-.5,1.35],wet:.35,ciel:1,zen:[.17,.22,.31],cloud:.75,glow:[1,.4,.1],gi:.05,wea:'neige',amb:{air:[.0010,70,.05,.6],oeil:[1,2.4,7,.24],ton:[1,2.5,1.15,.5],teinteO:[.92,.97,1.05],teinteC:[1,1,1],halo:.05,net:.22,soleil:.12},weaN:1100,fire:1.1,mist:.9,son:'vent'},
 {id:'nuit',nom:'La nuit des brasiers',sun:[-.42,.55,-.62],sunC:[.60,.80,1.22],exp:.98,sky:[.066,.088,.150],fog:.0080,gnd:[.045,.034,.030],snow:0,fogC:[.040,.042,.066],scat:.6,wind:[-.7,.4,1.0],wet:1,ciel:1,zen:[.006,.011,.030],cloud:1,glow:[1.3,.42,.09],gi:.19,wea:'braise',amb:{air:[.0030,60,.06,.55],oeil:[.32,1.6,4.2,.12],ton:[1,2.5,1.04,.42],teinteO:[.86,.94,1.10],teinteC:[1.02,1,.98],halo:.08,net:.2,soleil:0},weaN:620,fire:3.0,mist:1,son:'feu'},
 {id:'orage',nom:'L’orage de Thor',sun:[-.55,.50,.30],sunC:[1.10,1.20,1.38],exp:1.0,sky:[.150,.180,.235],fog:.0115,gnd:[.060,.062,.066],snow:0,fogC:[.135,.155,.185],scat:.35,wind:[.9,-.4,1.7],wet:1.35,ciel:1,zen:[.040,.052,.075],cloud:1,glow:[1.2,.42,.09],gi:.10,wea:'pluie',amb:{air:[.0008,60,.05,.4],oeil:[.8,2.6,8,.18],ton:[1,2.5,1.1,.6],teinteO:[.90,.97,1.06],teinteC:[1,1,1],halo:.05,net:.22,soleil:0},weaN:1300,fire:1.7,mist:.8,rain:1,son:'pluie'}];
// quatre niveaux, choisis d'après la puce graphique ou dans les réglages. h : finesse (plus petit côté, en points) ; msaa : bords lissés ; ombre, petite, corps : cartes d'ombre du décor et des guerriers ;
// direct : pas de copie de l'image (aucun reflet) ; douce : ombres qui s'adoucissent ; rayons : lumière dans l'air ; low : matières allégées ; caps : guerriers en jeu (ennemis, frères, corps au sol)
const NIVEAUX={
 leger:{hom:256,planche:1024,pins:24,mat:512,aniso:2,ciel:2048,h:560,msaa:0,direct:1,ombre:2048,petite:1024,corps:1,rayons:0,net:1,grass:1600,lod:[3.4,11],l0:1,crowd:24,low:1,lodMul:.6,caps:[11,5,6]},
 moyen:{hom:512,planche:1024,pins:32,mat:1024,aniso:4,ciel:4096,h:760,msaa:2,ombre:2048,petite:1536,corps:1,rayons:8,net:1,grass:4200,lod:[4.8,14],l0:3,crowd:46,low:0,lodMul:.8,caps:[15,7,11]},
 beau:{pins:42,mat:1024,aniso:8,ciel:4096,creuse:1,miroir:1,h:1000,msaa:4,ombre:2048,douce:1,petite:1536,corps:2,rayons:12,net:1,grass:6500,lod:[6.4,20],l0:5,crowd:84,low:0,lodMul:1,caps:[17,8,14]},
 ultra:{pins:60,mat:1024,aniso:12,ciel:4096,creuse:1,miroir:1,h:1440,msaa:4,ombre:4096,douce:1,petite:2048,corps:2,rayons:18,net:1,grass:9000,lod:[8.5,26],l0:8,crowd:84,low:0,lodMul:1,caps:[17,8,14]}};
const NOMS=['leger','moyen','beau','ultra'],RAYON=50,FOND=130; // carte d'ombre du décor : mètres autour du joueur, et devant-derrière
class Inst{constructor(st,cap){this.st=st;this.d=new Float32Array(st*cap);this.n=0;this.cap=cap}
  push(){if(this.n>=this.cap)return-1;return this.st*this.n++}}
const R={P:{},tier:'moyen',Q:NIVEAUX.moyen,scale:1,preset:PRESETS[0],time:0,saut:true,amb:{air:[0,60,.02,.7],oeil:[1,.5,2,.2],ton:[1,2.5,1.2,.4],teinteO:[1,1,1],teinteC:[1,1,1],halo:.05,net:.2}};
R.chars=ARCH.map(()=>[new Inst(12,24),new Inst(12,40),new Inst(12,130)]);
R.shad=ARCH.map(()=>new Inst(12,24));R.shadL=ARCH.map(()=>new Inst(12,48)); // ombres : modèle moyen de près, silhouette au loin
R.rigid={};for(const k of['axe','spear','dane','sword','shield','axeL','spearL','daneL','swordL','shieldL','arrow'])R.rigid[k]=new Inst(20,k==='arrow'?110:80); // L : modèle léger, au loin
R.parts=new Inst(8,1100);R.marks=new Inst(8,48);R.splats=new Inst(4,90);
R.trail={d:new Float32Array(8*600),n:0};
const NROW=62,BONES=new Float32Array(NB*3*4*NROW);

function buildPrograms(){const P=R.P,Q=R.Q,d=Q.low?'#define LOWQ\n':'';GLX.defs='#define CORPS_OMBRE\n#define NB_CORPS '+Q.corps+'\n#define BIAIS_CORPS .0011\n#define BIAIS_FIXE .00025\n'+(Q.douce?'#define DOUCE\n':'')+(Q.low?'#define UNE\n#define CORPS_UNE\n':'')+(Q.creuse?'#define CREUSE\n':'')+(Q.miroir&&!Q.direct?'#define MIROIR\n':'')+(Q.msaa?'#define LISSE\n':'');
  P.hom=program(VS_HOM,FS_HOM,d);P.poil=program(VS_HOM,FS_POIL,d);P.arme=program(VS_ARME,FS_HOM,d+'#define ARME\n');P.homSh=program(VS_HOM_SH,FS_NONE);P.poilSh=program(VS_HOM_SH,FS_POIL_SH);P.armeSh=program(VS_ARME_SH,FS_NONE);P.rigid=program(VS_RIGID,FS_SURF,d+'#define TWOSIDE\n');P.terr=program(VS_TERR,FS_TERR,d);P.grass=program(VS_GRASS,FS_GRASS,d);
  P.rigidSh=program(VS_RIGID_SH,FS_NONE);
  P.pin=program(VS_PIN,FS_PIN,d+(Q.crowd>46&&Q.h>1000?'':'#undef DOUCE\n#undef UNE\n#undef CORPS_UNE\n#define UNE\n#define CORPS_UNE\n'));P.impF=program(VS_IMPF,FS_IMPF);P.imp=program(VS_IMP,FS_IMP,d);P.pinSh=program(VS_PIN_SH,FS_PIN_SH);P.skyB=program(VS_FULL,FS_SKY,'#define BRUT\n');P.mountB=program(VS_MOUNT,FS_MOUNT,'#define BRUT\n#define LOWQ\n');P.sky=program(VS_FULL,FS_SKY,d);P.mount=program(VS_MOUNT,FS_MOUNT,d);P.water=program(VS_WATER,FS_WATER,d);
  P.part=program(VS_PART,FS_PART,d);P.fire=program(VS_FIRE,FS_FIRE,d);P.wea=program(VS_WEA,FS_WEA);P.trail=program(VS_TRAIL,FS_TRAIL);P.mark=program(VS_MARK,FS_MARK);P.splat=program(VS_SPLAT,FS_SPLAT);
  R.e=new Ecran(GP,Q,R.amb,['VITESSE','MAL','BORD','SOLEIL','SOLEIL_VU','TACHES']);R.om=new Ombres(GP,Q,{petite:Q.petite,corps:Q.corps})}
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
// niveau de qualité : fixé au chargement (en changer recharge la page)
function choisirNiveau(){const q=new URLSearchParams(location.search).get('q'),v={bas:'leger',haut:'beau'}[store.get('qual','auto')]||store.get('qual','auto'),c=NOMS.includes(q)?q:v;R.choix=NOMS.includes(c)?c:'auto';
  R.tier=R.choix==='auto'?NOMS[min(niveauPuce(GP.puce),store.get('plafond',3))]:R.choix;const Q=R.Q={...NIVEAUX[R.tier]};Q.msaa=min(Q.msaa,GP.msaaMax);
  for(const x of(new URLSearchParams(location.search).get('regl')||'').split(',')){const[k,w]=x.split(':');if(k in NIVEAUX.ultra)Q[k]=+w}} // ?regl=nom:valeur,… : essais de réglages
function resize(){$('#hud')&&$('#hud').style.setProperty('--u',clamp(min(innerWidth,innerHeight)/400,.82,1.2).toFixed(3));if(R.e.tailles(R.scale))R.saut=true}
// matières et ciels photographiés (outils/atelier) ; chaque relief est rangé en quatre quarts : pente x, pente y, rugosité, hauteur
const PHOTOS=['boue','herbe','roche','planche','ecorce','neige'];
async function chargePhotos(pas){const Q=R.Q,n=Q.mat,L=PHOTOS.length,T=gl.TEXTURE_2D_ARRAY,u=x=>'donnees/mat/'+x+'.webp',op={premultiplyAlpha:'none',colorSpaceConversion:'none'};gl.activeTexture(gl.TEXTURE0);
  const cou=GP.pile(n,L,true,Q.aniso),rel=GP.pile(n,L,false,min(Q.aniso,4)),fu=GP.prog(src(PLEIN_V),src(FUSION_F),'fusion'),fb=gl.createFramebuffer();
  const ciel=async(nom)=>{const b=await(await fetch(u(nom))).blob(),im=await createImageBitmap(b,{...op,resizeWidth:Q.ciel,resizeHeight:Q.ciel/4,resizeQuality:'high'});return im};
  const Ci=PHOTOS.map(x=>Promise.all([GP.image(u(x+'-c'),n),GP.image(u(x+'-d'))])),Cl=['ciel-soir','ciel-nues'].map(ciel),Br=[GP.image('donnees/mat/branche.webp',Q.low?512:0),GP.image('donnees/mat/branche-n.webp',Q.low?512:0)];
  for(let i=0;i<L;i++){const[c,d]=await Ci[i];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,cou);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage3D(T,0,0,0,i,n,n,1,gl.RGBA,gl.UNSIGNED_BYTE,c);c.close();
    const t=GP.tex(d,{mip:false});gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,rel,0,i);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);GP.plein(GP.fini(fu),{f:fb,w:n,h:n},{uA:t,uB:t},U=>gl.uniform1i(U.uMode,1));gl.deleteTexture(t);pas((i+1)/(L+3))}
  gl.deleteFramebuffer(fb);gl.activeTexture(gl.TEXTURE0+UNITS.uMon);gl.bindTexture(T,cou);gl.generateMipmap(T);gl.activeTexture(gl.TEXTURE0+UNITS.uMonN);gl.bindTexture(T,rel);gl.generateMipmap(T);gl.activeTexture(gl.TEXTURE0);
  R.ciels=(await Promise.all(Cl)).map(im=>GP.tex(im,{rep:1,repY:false}));pas((L+2)/(L+3));R.bra=(await Promise.all(Br)).map(im=>GP.tex(im));
  R.env=gl.createTexture();gl.activeTexture(gl.TEXTURE0+UNITS.uEnv);gl.bindTexture(gl.TEXTURE_CUBE_MAP,R.env);gl.texStorage2D(gl.TEXTURE_CUBE_MAP,8,GP.HDR,128,128);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_CUBE_MAP,k,v);R.envF=GP.cible(128,128,GP.HDR,{prof:'tampon'});pas(1)}
// vue tout autour du champ de bataille : elle donne la lumière et les reflets ; refaite à chaque changement de bataille
const FACES=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]];
function faireAutour(u){const v=u.slice(),A=new Float32Array(16),B=new Float32Array(16),C=new Float32Array(16),I=new Float32Array(16),y=2.5;M4.persp(B,PI/2,1,.5,2500);v[48]=0;v[49]=y;v[50]=0;v[132]=0;gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  FACES.forEach((f,i)=>{M4.look(A,0,y,0,f[0],y+f[1],f[2],f[3],f[4],f[5]);M4.mul(C,B,A);M4.inv(I,C);v.set(C,0);v.set(I,32);gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,v);gl.bindFramebuffer(gl.FRAMEBUFFER,R.envF.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,R.env,0);gl.viewport(0,0,128,128);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);useP(R.P.skyB);gl.bindVertexArray(R.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);useP(R.P.mountB);gl.bindVertexArray(R.mount.vao);gl.drawElements(gl.TRIANGLES,R.mount.n,R.mount.it,0)});
  gl.activeTexture(gl.TEXTURE0+UNITS.uEnv);gl.bindTexture(gl.TEXTURE_CUBE_MAP,R.env);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);gl.bufferSubData(gl.UNIFORM_BUFFER,0,u)}
const useP=p=>{gl.useProgram(p.p);return p.u};
const bindT=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
function instAttribs(st,n,off,div=1){gl.bindBuffer(gl.ARRAY_BUFFER,R.instB);for(let i=0;i<n;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,st*4,off+i*16);gl.vertexAttribDivisor(5+i,div)}}
function drawMesh(m,count,start=0,num=m.n){if(!count||!num)return;gl.drawElementsInstanced(gl.TRIANGLES,num,m.it,start*m.is,count);GLX.calls++;GLX.tris+=num/3*count}
const mV=new Float32Array(16),mP=new Float32Array(16),mVP=new Float32Array(16),mVA=new Float32Array(16),mI=new Float32Array(16),mSV=new Float32Array(16),mSP=new Float32Array(16),mO=[new Float32Array(16),new Float32Array(16)];
// carte d'ombre des guerriers : carré de r mètres autour d'un point, calé sur les points de la carte pour que l'ombre ne tremble pas
function caisse(o,s,x,y,z,r,n){M4.look(mSV,x+s[0]*40,y+s[1]*40,z+s[2]*40,x,y,z);M4.ortho(mSP,r,r,18,62);M4.mul(o,mSP,mSV);const h=n/2;o[12]+=(round(o[12]*h)-o[12]*h)/h;o[13]+=(round(o[13]*h)-o[13]*h)/h;return o}
R.IB=new Float32Array(34000);
function render(S){
  const Q=R.Q,P=R.P,c=S.cam,pr=R.preset,E=R.e,om=R.om,rw=E.W,rh=E.H;GLX.calls=0;GLX.tris=0;mVA.set(mVP);
  // --- constantes de l'image ---
  M4.look(mV,c.x,c.y,c.z,c.tx,c.ty,c.tz,c.roll||0,1,0);M4.persp(mP,c.fov,rw/rh,.12,1600);M4.mul(mVP,mP,mV);M4.inv(mI,mVP);
  const sl=1/hypot(...pr.sun),sx=pr.sun[0]*sl,sy=pr.sun[1]*sl,sz=pr.sun[2]*sl;
  const fx=c.tx-c.x,fz=c.tz-c.z,fl=1/(hypot(fx,fz)||1),sun=[sx,sy,sz];if(R.saut)mVA.set(mVP);
  const u=R.uf;u.set(mVP,0);u.set(mVA,16);u.set(mI,32);const s4=(o,a,b,d,e)=>{u[o]=a;u[o+1]=b;u[o+2]=d;u[o+3]=e};
  s4(48,c.x,c.y,c.z,R.time);s4(52,sx,sy,sz,pr.ciel);s4(56,...pr.sunC,pr.exp);s4(60,...pr.sky,pr.fog);s4(64,...pr.gnd,pr.snow);s4(68,...pr.fogC,pr.scat);
  const wl=1/hypot(pr.wind[0],pr.wind[1]);s4(72,pr.wind[0]*wl,pr.wind[2]*(.8+.35*sin(R.time*.5)+.15*sin(R.time*1.7)),pr.wind[1]*wl,pr.wet);
  const ec=R.flash;if(ec>.01){u[60]+=ec*.55;u[61]+=ec*.65;u[62]+=ec*.85;u[68]+=ec*.25;u[69]+=ec*.30;u[70]+=ec*.38}s4(76,...pr.zen,pr.cloud);s4(80,...pr.glow,pr.gi*(1+.08*sin(R.time*9)+.06*sin(R.time*14.3)));u.set(S.push,84);
  {const L=R.camps,fxx=S.focus[0],fzz=S.focus[2],t=R.time;for(const l of L)l[4]=hypot(l[0]-fxx,l[2]-fzz)-(l[3]>2?14:0);L.sort((a,b)=>a[4]-b[4]);for(let i=0;i<4;i++){const l=L[i],k=pr.fire*l[3]*(.86+.13*sin(t*11+l[0])+.10*sin(t*17.3+l[2])+.06*sin(t*31));s4(116+i*4,l[0]+.05*sin(t*9),l[1],l[2]+.05*sin(t*13),k)}}
  s4(132,ec,pr.rain||0,R.rage,0);
  gl.bindBuffer(gl.UNIFORM_BUFFER,R.ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,u);bindT(UNITS.uCiel,R.ciels[pr.ciel]);if(R.autourDe!==pr){R.autourDe=pr;faireAutour(u);R.saut=true}
  gl.activeTexture(gl.TEXTURE0+UNITS.uBones);gl.bindTexture(gl.TEXTURE_2D,R.boneTex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NB*3,NROW,gl.RGBA,gl.FLOAT,BONES);
  // --- toutes les instances dans un seul tampon ---
  const IB=R.IB;let o=0;const put=I=>{if(o+I.n*I.st>IB.length)I.n=0;I.off=o*4;IB.set(I.d.subarray(0,I.n*I.st),o);o+=I.n*I.st};
  for(const a of R.chars)for(const b of a)put(b);for(const b of R.shad)put(b);for(const b of R.shadL)put(b);for(const k in R.rigid)put(R.rigid[k]);put(R.parts);put(R.marks);put(R.splats);
  const fo=o*4;IB.set(R.fire,o);o+=R.fire.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,R.instB);gl.bufferData(gl.ARRAY_BUFFER,IB.subarray(0,o),gl.STREAM_DRAW);
  gl.enable(gl.CULL_FACE);
  // --- taches de sang au sol ---
  if(R.splats.n){gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,R.bloodF);gl.viewport(0,0,1024,1024);bindT(UNITS.uBlood,null);useP(P.splat);gl.bindVertexArray(R.pvao);instAttribs(16,1,R.splats.off);gl.vertexAttribPointer(5,4,gl.FLOAT,false,16,R.splats.off);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.splats.n);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);R.splats.n=0}
  bindT(UNITS.uBlood,R.bloodTex);
  // --- ombres : une carte pour le décor, refaite quand on s'est éloigné ; une ou deux pour les guerriers, à chaque image ---
  const ARM=['axe','spear','dane','sword','shield'],armes=o=>{for(const k of ARM)for(const l of['','L']){const b=R.rigid[k+l];if(!b.n)continue;const m=R.armes[k][o||l?1:0];gl.bindVertexArray(m.vao);instAttribs(20,5,b.off);drawMesh(m,b.n)}},fleches=()=>{const b=R.rigid.arrow;if(b.n){gl.bindVertexArray(R.wm.arrow.vao);instAttribs(20,5,b.off);drawMesh(R.wm.arrow,b.n)}};
  const stat=m=>{gl.bindVertexArray(m.vao);for(let i=5;i<10;i++)gl.disableVertexAttribArray(i);gl.vertexAttrib4f(5,1,0,0,0);gl.vertexAttrib4f(6,0,1,0,0);gl.vertexAttrib4f(7,0,0,1,0);gl.vertexAttrib4f(8,1,1,1,0);gl.vertexAttrib4f(9,0,.4,0,0);drawMesh(m,1)};
  om.suit(sun,[S.focus[0],0,S.focus[2]],RAYON,FOND,VP=>{const U=useP(P.rigidSh);gl.uniformMatrix4fv(U.uOVP,false,VP);stat(R.near);stat(R.far);const V=useP(P.pinSh);gl.uniformMatrix4fv(V.uOVP,false,VP);bindT(UNITS.uBraN,R.bra[1]);for(const g of R.pins){gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0,g.nb)}},{pas:9,refait:R.ombreDe!==pr});R.ombreDe=pr;
  {const g=(x,z)=>ground(x,z)+.8,vol=VP=>{gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,2.5);gl.disable(gl.CULL_FACE);for(const[p,k]of[[P.homSh,0],[P.poilSh,1]]){const U=useP(p);gl.uniformMatrix4fv(U.uOVP,false,VP);ARCH.forEach((a,i)=>{for(const[b,m]of[[R.shad[i],R.war[i][1]],[R.shadL[i],R.war[i][2]]]){if(!b.n)continue;gl.bindVertexArray(m.vao);instAttribs(12,3,b.off);k?drawMesh(m,b.n,m.f0,m.fn):drawMesh(m,b.n,0,m.f0)}})}{const U=useP(P.armeSh);gl.uniformMatrix4fv(U.uOVP,false,VP);armes(1);const V=useP(P.rigidSh);gl.uniformMatrix4fv(V.uOVP,false,VP);fleches()}gl.enable(gl.CULL_FACE);gl.disable(gl.POLYGON_OFFSET_FILL)};
   const L=(Q.corps>1?[[5.5,2.2],[17,8]]:[[Q.low?12:15,Q.low?5.5:7]]).map(([r,d],i)=>{const x=S.focus[0]+fx*fl*d,z=S.focus[2]+fz*fl*d;return[caisse(mO[i],sun,x,g(x,z),z,r,Q.petite),vol]});om.mobiles(L)}
  gl.enable(gl.CULL_FACE);
  // --- scène ---
  E.debut();gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  for(const[n,t,s]of[['uOmS',om.omS.t,om.eCmp],['uOmH',om.omH.t,null],['uOmB',om.omS.t,om.eLit],['uOmD',om.omD.t,om.eCmp]]){bindT(UNITS[n],t);gl.bindSampler(UNITS[n],s)}
  bindT(UNITS.uCiel,R.ciels[pr.ciel]);const reflet=!Q.direct;if(reflet){bindT(UNITS.uAvant,E.sc.t);bindT(UNITS.uProfA,E.sc.z)}
  const proj=[-mP[14],mP[10],0,0],met=p=>{const U=useP(p);if(U.uOmM){gl.uniformMatrix4fv(U.uOmM,false,om.VO);gl.uniform4fv(U.uOmK,om.K)}if(U.uOmN){gl.uniformMatrix4fv(U.uOmN,false,om.VOd);gl.uniform1f(U.uOmDOn,om.on)}if(U.uProj)gl.uniform4fv(U.uProj,proj);return U};
  let U=met(P.hom);gl.uniform1fv(U.uGain,HOM_GAIN);const corps=k=>ARCH.forEach((a,i)=>{for(let l=0;l<3;l++){const b=R.chars[i][l];if(!b.n)continue;const m=R.war[i][l];gl.bindVertexArray(m.vao);instAttribs(12,3,b.off);if(k)drawMesh(m,b.n,m.f0,m.fn);else{gl.enable(gl.CULL_FACE);drawMesh(m,b.n,0,m.d0);gl.disable(gl.CULL_FACE);drawMesh(m,b.n,m.d0,m.f0-m.d0)}}});corps(0);
  U=met(P.arme);gl.uniform1fv(U.uGain,HOM_GAIN);gl.enable(gl.CULL_FACE);armes();gl.disable(gl.CULL_FACE);met(P.poil);if(Q.msaa)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);corps(1);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.CULL_FACE);
  U=met(P.rigid);gl.uniform4fv(U.uMat,MATT);fleches();stat(R.near);stat(R.far);
  met(P.terr);gl.bindVertexArray(R.terr.vao);gl.drawElements(gl.TRIANGLES,R.terr.n,R.terr.it,0);GLX.calls++;GLX.tris+=R.terr.n/3;
  gl.disable(gl.CULL_FACE);
  {U=met(P.grass);gl.uniform4f(U.uArea,c.x+(c.tx-c.x)*fl*13,c.z+(c.tz-c.z)*fl*13,Q.low?26:36,0);gl.bindVertexArray(R.grass.vao);const n=min(Q.grass,R.grass.count);gl.drawElementsInstanced(gl.TRIANGLES,R.grass.n,R.grass.it,0,n);GLX.calls++;GLX.tris+=n*15}
  gl.enable(gl.CULL_FACE);
  met(P.pin);bindT(UNITS.uBra,R.bra[0]);bindT(UNITS.uBraN,R.bra[1]);gl.disable(gl.CULL_FACE);if(Q.msaa)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);triSapins(c);for(const g of R.pins){if(!g.pr)continue;gl.bindVertexArray(g.vao);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0,g.pr);GLX.calls++;GLX.tris+=g.n/3*g.pr}{const m=R.pins.images;met(P.imp);bindT(UNITS.uBra,m.T[0]);bindT(UNITS.uBraN,m.T[1]);gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m.nb);GLX.calls++}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  met(P.mount);gl.disable(gl.CULL_FACE);gl.bindVertexArray(R.mount.vao);gl.drawElements(gl.TRIANGLES,R.mount.n,R.mount.it,0);
  met(P.water);gl.bindVertexArray(R.water.vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.depthMask(false);met(P.sky);gl.bindVertexArray(R.empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);GLX.calls+=3;
  // --- transparences (couleurs prémultipliées, le canal alpha garde la clarté du ciel) ---
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.bindVertexArray(R.pvao);
  met(P.fire);instAttribs(8,2,fo);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.mistO+(Q.low?0:(Q.l0>4?15:9)*pr.mist|0));GLX.calls++;
  if(R.trail.n){gl.bindBuffer(gl.ARRAY_BUFFER,R.trB);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.trail.d.subarray(0,R.trail.n*8));met(P.trail);gl.bindVertexArray(R.tvao);gl.drawArrays(gl.TRIANGLES,0,R.trail.n);gl.bindVertexArray(R.pvao);GLX.calls++}
  if(R.parts.n){met(P.part);instAttribs(8,2,R.parts.off);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.parts.n);GLX.calls++}
  U=met(P.wea);gl.uniform4f(U.uWea,pr.rain?2:pr.wea==='neige'?0:1,0,rh,0);gl.bindVertexArray(R.empty);gl.drawArrays(pr.rain?gl.LINES:gl.POINTS,0,2*((Q.low?pr.weaN*.45:pr.weaN)/2|0));GLX.calls++;
  gl.disable(gl.BLEND);gl.depthMask(true);E.lisse();
  // --- image finale (moteur commun) : œil, halos, rayons, couleurs ; ralenti, furie, blessure et sang par-dessus ---
  const a=R.amb,b=pr.amb,sl_=S.slow,fu=R.rage,pa=.86+.14*sin(R.time*9),mix3=(p,q,k)=>p.map((v,i)=>lerp(v,q[i],k));
  a.air=b.air;a.oeil=b.oeil;a.halo=b.halo;a.net=b.net;a.ton=[b.ton[0]*S.fade*S.fade*(1+.10*fu),b.ton[1]*(1+.06*fu+.04*sl_),b.ton[2]*lerp(1,.46,sl_),b.ton[3]+.35*sl_+.25*fu];a.teinteO=mix3(b.teinteO,[.72,.95,1.14],sl_*.7);a.teinteC=mix3(b.teinteC,[.90,1,1.07],sl_*.6);
  let so=null;{const v=mVP,w=v[3]*sx+v[7]*sy+v[11]*sz;if(w>0&&b.soleil){const X=(v[0]*sx+v[4]*sy+v[8]*sz)/w,Y=(v[1]*sx+v[5]*sy+v[9]*sz)/w,k=clamp((1.35-max(abs(X),abs(Y)))/.45)*b.soleil*S.fade;if(k>.003)so=[X*.5+.5,Y*.5+.5,k]}}
  E.fin({VP:mVP,proj,cam:[c.x,c.y,c.z],dt:S.dt||1/60,saut:R.saut,ombre:om.omS.t,bruit:R.noise,vite:sl_*.16+.05*fu,vers:[.5,.48],mal:S.hurt,bord:[.34,.030,.018,fu*.62*pa],soleil:so,taches:R.lens>.01?[R.lens,R.lensN,R.noise]:null,
    communs:p=>{const U=p.u;gl.uniform3f(U.uCam,c.x,c.y,c.z);if(U.uSol)gl.uniform3f(U.uSol,sx,sy,sz);if(U.uSolC)gl.uniform3f(U.uSolC,u[56]*pr.exp,u[57]*pr.exp,u[58]*pr.exp);if(U.uOmM)gl.uniformMatrix4fv(U.uOmM,false,om.VO);if(U.uTemps)gl.uniform1f(U.uTemps,R.time)}});R.saut=false;
  // repères de jeu (vie, alerte, cible) : posés sur l'image finie, toujours nets
  if(R.marks.n&&S.fade>.5){const W=cv.width,H=cv.height;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);U=useP(P.mark);gl.uniform4f(U.uRes,W,H,0,H/420);gl.bindVertexArray(R.pvao);instAttribs(8,2,R.marks.off);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.marks.n);gl.disable(gl.BLEND);GLX.calls++}
  gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)}
