// ============================================================
// 4b. COMBATTANTS ET ARMES : modèles et matières préparés par outils/atelier/hommes
// ============================================================
// matières répétées (couches de uHc, uHd) : 0 peau, 1 matelassé, 2 cuir, 3 sangles, 4 laine, 5 lin, 6 mailles, 7 écailles, 8 poil, 9 fer, 10 bois, 11 bandes ;
// 32 : planche unique (visage, ornements, bouclier, hache) ; 33 mèches, 34 fourrure ; 35 œil ; +64 : teinte du camp
const HOM_GAIN=[.80,1,1,1,.357,.288,1,1,.253,.40,1,.306];
const HOM_IN=`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=10) in vec4 aT;layout(location=11) in vec2 aUV;
#define ECH (1./12000.)
`;
const HOM_SKIN=HOM_IN+`
layout(location=3) in uvec4 aB;layout(location=4) in vec4 aWt;layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;layout(location=7) in vec4 i2;
uniform highp sampler2D uBones;
void os(vec3 p,vec3 n,vec3 t,out vec3 wp,out vec3 wn,out vec3 wt){int row=int(i1.x+.5);vec4 a=vec4(0),b=a,c=a;
 for(int k=0;k<4;k++){float w=aWt[k];if(w<.003)continue;int j=int(aB[k])*3;a+=texelFetch(uBones,ivec2(j,row),0)*w;b+=texelFetch(uBones,ivec2(j+1,row),0)*w;c+=texelFetch(uBones,ivec2(j+2,row),0)*w;}
 vec4 q=vec4(p,1.);vec3 l=vec3(dot(a,q),dot(b,q),dot(c,q))*i1.y,m=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n)),u=vec3(dot(a.xyz,t),dot(b.xyz,t),dot(c.xyz,t));float g=cos(i0.w),s=sin(i0.w);
 wp=vec3(l.x*g+l.z*s,l.y,l.z*g-l.x*s)+i0.xyz;wn=vec3(m.x*g+m.z*s,m.y,m.z*g-m.x*s);wt=vec3(u.x*g+u.z*s,u.y,u.z*g-u.x*s);}
`;
const HOM_OUT=`
out vec3 vW,vN,vR,vTi;out vec4 vT,vC,vI;out vec2 vU;flat out int vM;
`;
const HOM_FIN=`vN=n;vR=p;vU=aUV/4096.;vM=int(aC.a*255.+.5);vec3 c=aC.rgb*aC.rgb*2.;vC=vec4(c,aN.w);`;
const VS_HOM=HEAD+HOM_SKIN+HOM_OUT+`void main(){vec3 p=aP*ECH,w,n,t;os(p,aN.xyz,aT.xyz,w,n,t);vW=w;vT=vec4(t,aT.w);${HOM_FIN}vTi=i2.rgb;vI=vec4(i1.z,i1.w,i2.w,1.);gl_Position=uVP*vec4(w,1.);}`;
const HOM_RIG=HOM_IN+`layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;layout(location=7) in vec4 i2;layout(location=8) in vec4 i3;layout(location=9) in vec4 i4;
`;
const VS_ARME=HEAD+HOM_RIG+HOM_OUT+`void main(){vec3 p=aP*ECH;vec4 q=vec4(p,1.);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q)),n=vec3(dot(i0.xyz,aN.xyz),dot(i1.xyz,aN.xyz),dot(i2.xyz,aN.xyz));vT=vec4(dot(i0.xyz,aT.xyz),dot(i1.xyz,aT.xyz),dot(i2.xyz,aT.xyz),aT.w);vW=w;${HOM_FIN}vTi=i3.rgb;vI=vec4(i3.a,i4.x,i4.y,-i4.z);gl_Position=uVP*vec4(w,1.);}`;
const VS_HOM_SH=HEAD+HOM_SKIN+`uniform mat4 uOVP;out vec2 vU;flat out int vM;void main(){vec3 w,n,t;os(aP*ECH,aN.xyz,aT.xyz,w,n,t);vU=aUV/4096.;vM=int(aC.a*255.+.5);gl_Position=uOVP*vec4(w,1.);}`;
const VS_ARME_SH=HEAD+HOM_RIG+`uniform mat4 uOVP;void main(){vec4 q=vec4(aP*ECH,1.);gl_Position=uOVP*vec4(dot(i0,q),dot(i1,q),dot(i2,q),1.);}`;
const FS_POIL_SH=`#version 300 es
precision mediump float;precision mediump int;uniform sampler2D uPc;in vec2 vU;flat in int vM;void main(){if(texture(uPc,vU).a<.45)discard;}`;
const HOM_FS=HAIRT+`
uniform sampler2DArray uHc,uHd;uniform sampler2D uPc,uPd,uNoise;uniform float uGain[12];
in vec3 vW,vN,vR,vTi;in vec4 vT,vC,vI;in vec2 vU;flat in int vM;out vec4 o;
`;
const FS_HOM=HEAD+LIGHT+HOM_FS+`
void main(){
 int L=vM&63;float eq=(vM&64)!=0?1.:0.,tm=floor(vI.y*.1+.01),fl=vI.y-tm*10.; // camp : 0 héros, 1 ennemi, 2 allié
 vec3 Vv=normalize(vW-uCam.xyz),No=normalize(vN),N=No;if(!gl_FrontFacing)No=N=-N;
 bool pl=L>=32;vec4 c,d;if(pl){c=texture(uPc,vU);d=texture(uPd,vU);}else{c=texture(uHc,vec3(vU,float(L)));d=texture(uHd,vec3(vU,float(L)));}
 float me=smoothstep(.494,.506,d.z),ro=me>.5?(d.z-.5)*2.:d.z*2.,ao=vC.a,cav=c.a;
#ifndef LOWQ
 {vec3 T=vT.xyz,B=cross(vN,T)*vT.w;vec2 t=d.xy*2.-1.;t*=L==0?.7:1.;N=normalize(T*t.x+B*t.y+N*sqrt(max(1.-dot(t,t),.05)));}
#endif
 vec4 nz=texture(uNoise,vR.xy*.9+vR.zz*.7+vI.z),nf=texture(uNoise,vR.zy*2.3+vR.xx*1.7+vI.z*3.);
 bool peau=L==0,etoffe=L==4||L==5||L==11;vec3 alb=c.rgb*vC.rgb;float wr=.05;
 if(!pl){alb/=uGain[L];if(eq>.5)alb*=vTi*1.25;ao*=mix(1.,cav,L==6?.9:.75);}
 else if(L==32){
#ifdef ARME
  alb*=mix(vec3(1.),vTi*4.4,d.w);ao*=mix(1.,cav,.6);
#else
  if(vU.x<.5&&vU.y<.5){peau=true;vec3 h=hairT(vI.z)*(tm>.5&&tm<1.5?.75:1.);alb=mix(alb,h*(.22+.35*nf.r),d.w);if(tm<.5)alb=mix(alb,vec3(.105,.014,.011)*(.45+nf.g),(1.-cav)*.85);
   if(tm>.5&&tm<1.5){float bd=smoothstep(.030,.018,abs(vR.y-1.703+(nz.r-.5)*.016+abs(vR.x)*.10))*step(.0,vR.z);alb=mix(alb,vec3(.014,.010,.010),bd*(.70+.25*nf.g));float ch=smoothstep(.0075,.0035,abs(abs(vR.x)-.040+(nf.r-.5)*.012))*step(vR.y,1.70)*step(1.615,vR.y)*step(.02,vR.z);alb=mix(alb,vec3(.095,.011,.009),ch*.78);}
  }else ao*=mix(1.,cav,.7);
#endif
 }
 if(L==35){ro=.06;peau=false;}if(L==8)ro=1.;
 // usure : la crasse se loge dans les creux et vers le bas, les arêtes restent plus claires
 float sale=smoothstep(.15,.85,nf.g*.35+nz.g*.35+nf.r*.30),fond=(1.-vC.a)*.75;if(L!=35){alb*=mix(1.05,.62,clamp(fond+(1.-sale)*.40,0.,1.));ro=clamp(ro+(.5-sale)*.14,.05,1.);}
 if(tm>.5&&tm<1.5){if(me>.5&&!pl)alb*=.62;else if(L==1||L==2||L==3)alb*=.60;}
 float we=uStorm.y;alb*=1.-.34*we*(1.-me);ro=mix(ro,etoffe||L==8?ro*.80:ro*.56,we);
#ifndef ARME
 {float mud=smoothstep(.62,.02,vR.y+(nz.r-.5)*.5)*.85;alb=mix(alb,vec3(.050,.036,.025)*(.6+.8*nf.r),mud);ro=mix(ro,.72,mud);me*=1.-mud*.9;}
#endif
 // sang
 float bn=nz.r*.45+nf.g*.35+nf.r*.20,bm=smoothstep(.0,.075,vI.x-bn*.92+.03),bw=smoothstep(.0,.30,vI.x-bn*.92+.16);
 alb*=mix(vec3(1),vec3(.62,.30,.27),bw*.8);alb=mix(alb,mix(vec3(.050,.0035,.0025),vec3(.024,.0035,.0025),nf.b),bm*.93);ro=mix(ro,.34,bm*.8);me*=1.-bm;
 {vec3 e=fwidth(N);ro=sqrt(min(ro*ro+min(dot(e,e)*.35,.30),1.));}
#ifdef LOWQ
 if(me>.5)ro=max(ro,.5);
#endif
 float sh=shadow(vW,No);if(peau)wr=.28;else if(etoffe||L==8)wr=.16;
 vec3 col=lit(vW,N,alb,ro,me,ao,sh,wr)+(alb*(1.-me*.45)+me*.10)*fireL(vW,N)*ao+mix(vec3(.04),alb,me)*fireS(vW,N,Vv,ro)*ao;
 float nv=max(dot(N,-Vv),0.);
#ifndef LOWQ
 if(peau){float nl=dot(N,uSun.xyz);col+=alb*uSunC.rgb*vec3(.10,.040,.025)*smoothstep(-.45,.05,nl)*smoothstep(.60,.05,nl)*(.35+.65*sh)*ao;}
 if(etoffe)col+=alb*(ambi(N)+uSunC.rgb*sh*.35)*pow(1.-nv,3.)*.45*ao; // duvet de la laine
#endif
 float ex=min(1.,uSunC.r*.45+.25);if(tm>.5){float ri=pow(1.-nv,3.)*ex*smoothstep(5.,13.,distance(uCam.xyz,vW));col+=(tm<1.5?vec3(.95,.05,.02)*.16:vec3(.06,.24,.62)*.13)*ri;}
 {float fk=fl*ex;col+=fk*vec3(1.,.62,.38)*pow(1.-nv,fk>.35?2.:4.)*1.2;}
 o=vec4(tone(fogIt(col,vW)),0.);}`;
// cheveux, barbes, fourrures : bandes découpées ; la lumière glisse le long des brins
const FS_POIL=HEAD+LIGHT+HOM_FS+`
void main(){
 vec4 c=texture(uPc,vU);float co=1.;vec2 tx=vU*vec2(textureSize(uPc,0));float lo=max(.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))),0.),a=c.a*(1.+.28*lo);
#ifdef LISSE
 co=clamp((a-.42)/max(fwidth(a),.10)+.5,0.,1.);if(co<.04)discard;
#else
 if(a<.42)discard;
#endif
 vec4 d=texture(uPd,vU);bool fo=(vM&63)==34;float tm=floor(vI.y*.1+.01);vec3 V=normalize(vW-uCam.xyz),No=normalize(vN),T=normalize(vT.xyz),B=normalize(cross(vN,T)*vT.w);vec2 t=d.xy*2.-1.;
 vec3 N=normalize(No+T*t.x*(fo?.8:.65));vec4 nf=texture(uNoise,vR.zy*2.3+vR.xx*1.7+vI.z*3.);
 vec3 bas=fo?vec3(.265,.200,.145):hairT(vI.z);if(tm>.5&&tm<1.5)bas*=fo?.42:.72;vec3 alb=bas*vC.rgb*c.rgb*(fo?1.75:1.55)*(.80+.4*nf.g);if(fo)alb=mix(alb,alb*vec3(1.55,1.50,1.42),smoothstep(.55,1.,vC.a));
 float we=uStorm.y;alb*=1.-.45*we;float mud=smoothstep(.45,.05,vR.y);alb=mix(alb,vec3(.05,.036,.025),mud*.6);alb=mix(alb,vec3(.045,.004,.003),smoothstep(.45,.72,vI.x*1.2-nf.g*.5)*.85);
 float ao=vC.a,sh=shadow(vW,No),nl=dot(N,uSun.xyz),w=max((nl+.35)/1.35,0.);vec3 S=uSunC.rgb*sh,col=alb*(S*w*mix(.40,1.,ao)+ambi(N)*ao)+alb*fireL(vW,N)*ao;
#ifndef LOWQ
 vec3 H=normalize(uSun.xyz-V);float k=(d.y-.5)*.55,h1=dot(normalize(B+No*(k-.06)),H),h2=dot(normalize(B+No*(k+.16)),H),s1=pow(sqrt(max(1.-h1*h1,0.)),mix(110.,46.,fo?1.:we*.0)),s2=pow(sqrt(max(1.-h2*h2,0.)),22.);
 col+=S*ao*ao*smoothstep(-.25,.35,dot(No,uSun.xyz))*(vec3(fo?.018:.050)*s1*(1.+2.*we)+alb*s2*(fo?.30:.60));
 col+=alb*uSunC.rgb*sh*pow(max(dot(V,uSun.xyz),0.),4.)*.9*ao; // à contre-jour, les pointes s'allument
#endif
 o=vec4(tone(fogIt(col,vW)),co);}`;
// --- chargement : maillages (hommes.bin) et matières (hom/*.webp) ---
function lireHommes(buf){const n=new Uint32Array(buf,0,2)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),b=8+n,V=32;
  const fait=m=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,b+m.o,m.n*V),gl.STATIC_DRAW);
    const A=(l,k,t,z,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,t,z,V,o)};A(0,3,gl.SHORT,false,0);A(1,4,gl.BYTE,true,8);A(10,4,gl.BYTE,true,12);A(11,2,gl.SHORT,false,16);A(2,4,gl.UNSIGNED_BYTE,true,20);gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,V,24);A(4,4,gl.UNSIGNED_BYTE,true,28);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(buf,b+m.io,m.ni),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:m.ni,it:gl.UNSIGNED_SHORT,is:2,d0:m.d0,f0:m.f0,fn:m.ni-m.f0,verts:m.n}};
  const A={};for(const k in h.armes)A[k]=h.armes[k].map(fait);return{hommes:h.hommes.map(l=>l.map(fait)),armes:A}}
async function chargeHommes(pas){const Q=R.Q,u=x=>'donnees/hom/'+x+'.webp',T=gl.TEXTURE_2D_ARRAY,nb=HOM_GAIN.length,n=Q.hom||512,p=Q.planche||2048,fu=GP.prog(src(PLEIN_V),src(COUCHE_F),'couche'),op={premultiplyAlpha:'none',colorSpaceConversion:'none'};
  const im=async(x,w,h)=>{const r=await fetch(u(x));if(!r.ok)throw Error('Fichier manquant : '+u(x));const b=await r.blob();return createImageBitmap(b,w?{...op,resizeWidth:w,resizeHeight:h,resizeQuality:'high'}:op)};
  const I=[im('mat-c',n<512&&n*4,n*3),im('mat-d',n<512&&n*8,n*6),im('planche-c',p<2048&&p,p),im('planche-d',p<2048&&p*2,p*2)],ani=max(1,min(Q.aniso/2,6));gl.activeTexture(gl.TEXTURE0);
  const c=GP.pile(n,nb,true,ani),d=GP.pile(n,nb,false,min(Q.aniso/4,3)),fb=gl.createFramebuffer();gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  {const m=await I[0];gl.bindTexture(T,c);const L=tuiles(m,n,nb);gl.bindTexture(T,c);L.forEach((o,i)=>gl.texSubImage3D(T,0,0,0,i,n,n,1,gl.RGBA,gl.UNSIGNED_BYTE,o));pas(.3)}
  const quarts=(t,w,cible,x,y,gx,gy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);cible();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);GP.plein(GP.fini(fu),{f:fb,w,h:w},{uA:t},U=>gl.uniform4f(U.uK,x,y,1/gx,1/gy))};
  {const t=GP.tex(await I[1],{mip:false});for(let i=0;i<nb;i++)quarts(t,n,()=>gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,d,0,i),i%4,i>>2,4,3);gl.deleteTexture(t);pas(.6)}
  const pc=GP.tex(await I[2],{srgb:true,mip:true});if(GP.aniso)gl.texParameterf(gl.TEXTURE_2D,GP.aniso[0],min(ani,GP.aniso[1]));pas(.8);
  const pd=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,pd);gl.texStorage2D(gl.TEXTURE_2D,Math.log2(p)+1,gl.RGBA8,p,p);GP.regle(gl.TEXTURE_2D,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);
  {const t=GP.tex(await I[3],{mip:false});quarts(t,p,()=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pd,0),0,0,1,1);gl.deleteTexture(t)}
  gl.deleteFramebuffer(fb);for(const[k,t,x]of[['uHc',c,T],['uHd',d,T],['uPc',pc,gl.TEXTURE_2D],['uPd',pd,gl.TEXTURE_2D]]){gl.activeTexture(gl.TEXTURE0+UNITS[k]);gl.bindTexture(x,t);gl.generateMipmap(x)}gl.activeTexture(gl.TEXTURE0);pas(1)}
const COUCHE_F=`in vec2 vUV;uniform sampler2D uA;uniform vec4 uK;out vec4 sortie;void main(){vec2 h=uK.zw*.5,u=uK.xy*uK.zw+vUV*h;sortie=vec4(textureLod(uA,u,0.).r,textureLod(uA,u+vec2(h.x,0.),0.).r,textureLod(uA,u+vec2(0.,h.y),0.).r,textureLod(uA,u+h,0.).r);}`;
// planche de 4 x 3 matières -> les octets de chacune (l'alpha est gardé tel quel)
function tuiles(m,n,nb){const t=GP.tex(m,{mip:false}),f=gl.createFramebuffer(),L=[];gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);for(let i=0;i<nb;i++){const o=new Uint8Array(n*n*4);gl.readPixels(i%4*n,(i>>2)*n,n,n,gl.RGBA,gl.UNSIGNED_BYTE,o);L.push(o)}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);return L}
