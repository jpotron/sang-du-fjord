// ============================================================
// 4. SHADERS
// ============================================================
// matières photo : uMon couleur ; uMonN relief x y, rugosité, hauteur. Couches : 0 boue, 1 herbe, 2 roche, 3 planches, 4 écorce, 5 neige
const SURF_IN=`
uniform sampler2DArray uDet;uniform sampler2D uNoise;uniform vec4 uMat[40];uniform sampler2DArray uMon,uMonN;
in vec3 vW;in vec3 vN;in vec3 vR;in vec3 vRN;in vec4 vC;in vec4 vI;in vec3 vT;flat in int vM;
out vec4 o;`;
const HAIRT=`
vec3 hairT(float s){return s<.28?vec3(.40,.325,.215):s<.50?vec3(.28,.135,.065):s<.80?vec3(.155,.105,.070):vec3(.33,.32,.31);}
`;
const FS_SURF=HEAD+LIGHT+HAIRT+SURF_IN+`
void main(){
 vec4 m0=uMat[vM*2],m1=uMat[vM*2+1];float tm=floor(vI.y*.1+.01),fl=vI.y-tm*10.; // camp : 1 ennemi, 2 allié
 vec3 N=normalize(vN);
#ifdef TWOSIDE
 if(!gl_FrontFacing)N=-N;
#endif
 {vec3 vv=normalize(uCam.xyz-vW);float q=dot(N,vv);if(q<0.&&(vM==1||vM==2))N=normalize(N-2.*q*vv);} // étoffe vue de dos : la normale regarde toujours l'œil
 vec3 an=abs(vRN),q=vR*m0.y,dx=dFdx(q),dy=dFdy(q);
 vec2 uv,ux,uy;
 if(an.y>max(an.x,an.z)*1.25){uv=q.xz;ux=dx.xz;uy=dy.xz;}
 else if(an.x>an.z){uv=q.zy;ux=dx.zy;uy=dy.zy;}else{uv=q.xy;ux=dx.xy;uy=dy.xy;}
 int ph=vM==14?2:vM==18?4:vM==19?3:-1;vec4 t;vec3 pc=vec3(1);float ao=vC.a,ro=m0.z,me=m0.w;
 if(ph>=0){float k=(ph==2?.42:ph==4?.80:.50)/m0.y;uv*=k;ux*=k;uy*=k;vec4 q4=textureGrad(uMonN,vec3(uv,ph),ux,uy);pc=textureGrad(uMon,vec3(uv,ph),ux,uy).rgb*(ph==2?5.2:ph==4?13.:9.);ro=q4.z;ao*=.55+.45*q4.a;t=vec4(q4.x,1.-q4.y,q4.a,.667);}
 else{t=textureGrad(uDet,vec3(uv,m0.x),ux,uy);ao*=mix(1.,.45+.55*t.z,min(m1.x,1.)*.7);}
#ifndef LOWQ
 vec3 p1=dFdx(vW),p2=dFdy(vW),b=cross(p2,N),a=cross(N,p1);
 vec3 T=b*ux.x+a*uy.x,B=b*ux.y+a*uy.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
 vec2 tn=(t.xy*2.-1.)*m1.x;N=normalize(N+(T*tn.x+B*tn.y)*iv);
 vec3 brin=B*iv;
#endif
 vec3 alb=vC.rgb*vC.rgb*mix(vec3(1),vT,m1.y)*(.30+1.05*t.w)*pc;
 if(vM==6)alb*=hairT(vI.z);if(vM==2&&vI.w>.5)alb*=.65+.7*fract(vI.z*7.3);
 if(vM==10){float d=length(vec2(abs(vR.x)-.0305,vR.y-1.7115));alb=mix(vec3(.05,.07,.09),vec3(.30,.27,.24),smoothstep(.0052,.0066,d));if(d<.0026)alb=vec3(.005);}
 vec4 nz=texture(uNoise,vR.xy*.9+vR.zz*.7+vI.z);
 vec4 nf=texture(uNoise,vR.zy*2.3+vR.xx*1.7+vI.z*3.);
 if(vI.w>.5&&vM!=10){ // crasse, usure, étoffes jamais neuves
  float lum=dot(alb,vec3(.3,.59,.11));if(vM==1||vM==2)alb=mix(vec3(lum),alb,tm>.5?.96:.74);
  if(tm>.5&&tm<1.5){ // l'ennemi : fer noirci, cuir sombre, peinture de guerre
   if(vM==7||vM==3||vM==9){alb*=vec3(.34,.29,.27);ro=min(ro+.10,1.);}if(vM==4||vM==5)alb*=.55;
   if(vM==0&&vR.y>1.60&&vR.z>.02){float bd=smoothstep(.034,.022,abs(vR.y-1.708+(nz.r-.5)*.014));alb=mix(alb,vec3(.012,.008,.008),bd*.93);float ch=smoothstep(.011,.006,abs(abs(vR.x)-.042+(nf.r-.5)*.01))*step(vR.y,1.70)*step(1.625,vR.y);alb=mix(alb,vec3(.22,.010,.008),ch*.85);}}
  float gr=smoothstep(.15,.85,nf.g*.35+nz.g*.35+nf.r*.30);alb*=mix(.66,1.10,gr);ro=clamp(ro+(.5-gr)*.16,.05,1.);
  if(vM==0)alb=mix(alb,vec3(.10,.065,.045),smoothstep(.55,.85,nf.r*.6+nz.r*.4)*.55);
  float we=uStorm.y;alb*=1.-.34*we*(1.-me);ro=mix(ro,ro*.52,we);}
 // boue sur le bas du corps, usure
 if(vI.w>.5){float mud=smoothstep(.75,.05,vR.y+(nz.r-.5)*.5)*.8;alb=mix(alb,vec3(.045,.032,.022),mud);ro=mix(ro,.7,mud);me*=1.-mud*.8;}
#ifdef LOWQ
 if(vM==3||vM==9){ro=max(ro,.60);me*=.80;} // sans relief fin, les mailles ne doivent pas briller comme un miroir
#endif
 vec3 em=vec3(0);
 if(vM==12){ // face peinte du bouclier : planches + motif d'équipe
  float r=length(vR.xy),an=atan(vR.y,vR.x),pt=floor(vI.w*-1.+.5),k;
  if(pt<.5)k=step(0.,sin(an*2.));else if(pt<1.5)k=step(0.,sin(an*3.+r*16.));else if(pt<2.5)k=step(.0,vR.x);else k=step(.27,r)*step(r,.36);
  vec3 c2=(pt>2.5?vec3(.24,.19,.11):vec3(.30,.26,.19))*(vC.r<.5?.35:1.),ct=vT*min(vC.rgb*1.12,vec3(1.));if(tm>.5)c2=tm<1.5?vec3(.030,.026,.026):vec3(.50,.47,.40);
  float pl=smoothstep(.0,.006,abs(fract(vR.x*11.+.5)-.5)/11.);
  float worn=smoothstep(.68,.40,nz.g*.6+t.w*.4+(vR.y-.1)*.12);
  alb=mix(mix(ct*.8,c2,k)*(.45+.7*t.w),vec3(.17,.105,.055)*(.5+t.w)*(vC.r<.5?.5:1.),worn*(tm>.5?.45:.85))*mix(.25,1.,pl);ao*=mix(.5,1.,pl);
  float cut=smoothstep(.012,.0,abs(vR.x*.8+vR.y*.6-.09+nz.r*.03))*step(vR.x,.15);alb=mix(alb,vec3(.3,.2,.11),cut);}
 if(tm>.5&&vI.w<.5&&vM==7&&length(vR.xy)>.40)alb=(tm<1.5?vec3(.26,.018,.014):vec3(.05,.15,.33))*(.5+.7*t.w); // bord du bouclier peint : lisible aussi de dos
 if(vM==17){ // bois brûlé : charbon mat, braises au fond des fentes, par plaques qui respirent
  vec4 g1=texture(uNoise,vW.xz*.19+vW.y*.27),g2=texture(uNoise,vW.xz*1.7+vW.y*2.3);float pl=smoothstep(.50,.72,g1.r*.7+g1.g*.4+.05*sin(uCam.w*1.7+vW.x*3.)),fe=smoothstep(.13,.02,abs(g2.r-.5))*smoothstep(.35,.65,g2.g+pl*.3);em=vec3(5.5,1.05,.10)*pl*(fe+.05);alb*=mix(.40,.16,pl)*(.6+.8*g2.b);ro=.9;}
 if(vM==14||vM==15||vM==19){float sn=uGnd.w*smoothstep(.35,.75,N.y+(nz.g-.5)*.5);alb=mix(alb,vec3(.62,.66,.72),sn);ro=mix(ro,.8,sn);}
 // sang
 float bn=nz.r*.45+nf.g*.35+nf.r*.20,bm=smoothstep(.0,.075,vI.x-bn*.92+.03),bw=smoothstep(.0,.30,vI.x-bn*.92+.16);
 alb*=mix(vec3(1),vec3(.62,.30,.27),bw*.8);alb=mix(alb,mix(vec3(.050,.0035,.0025),vec3(.024,.0035,.0025),nf.b),bm*.93);ro=mix(ro,.34,bm*.8);me*=1.-bm;
 {vec3 e=fwidth(N);ro=sqrt(min(ro*ro+min(dot(e,e)*.35,.30),1.));} // au loin, un relief trop fin devient de la matité au lieu de scintiller
 float sh=shadow(vW,normalize(vN));vec3 Vv=normalize(vW-uCam.xyz);
 vec3 c=lit(vW,N,alb,ro,me,ao,sh,m1.z)+em+(alb*(1.-me*.45)+me*.10)*fireL(vW,N)*ao+mix(vec3(.04),alb,me)*fireS(vW,N,Vv,ro)*ao;
#ifndef LOWQ
 if(vM==0){float nl=dot(N,uSun.xyz);c+=alb*uSunC.rgb*vec3(.24,.065,.035)*smoothstep(-.45,.05,nl)*smoothstep(.60,.05,nl)*(.35+.65*sh)*ao;} // la lumière traverse un peu la peau
 if(vM==6||vM==5){vec3 H=normalize(uSun.xyz-Vv);float th=dot(brin,H),st=sqrt(max(1.-th*th,0.));c+=uSunC.rgb*sh*ao*(pow(st,90.)*.10+alb*pow(st,18.)*.55)*smoothstep(-.3,.4,dot(N,uSun.xyz));} // reflet le long des mèches
#endif
 float ex=min(1.,uSunC.r*.45+.25),fk=fl*ex,nv=max(dot(N,normalize(uCam.xyz-vW)),0.);
 if(tm>.5){float ri=pow(1.-nv,2.6)*ex*smoothstep(2.,7.,distance(uCam.xyz,vW));c+=(tm<1.5?vec3(.95,.05,.02)*.21:vec3(.06,.24,.62)*.17)*ri;}
#ifdef LOWQ
 fk*=.35;
#endif
 c+=fk*vec3(1.,.62,.38)*pow(1.-nv,fk>.35?2.:4.)*1.6;
 o=vec4(tone(fogIt(c,vW)),0.);}`;
const SKIN_FN=`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;
layout(location=3) in uvec4 aB;layout(location=4) in vec4 aWt;
layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;layout(location=7) in vec4 i2;
uniform highp sampler2D uBones;
void skin(vec3 p,vec3 n,out vec3 wp,out vec3 wn){
 int row=int(i1.x+.5);vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0);
 for(int k=0;k<3;k++){float w=aWt[k];int b=int(aB[k])*3;
  r0+=texelFetch(uBones,ivec2(b,row),0)*w;r1+=texelFetch(uBones,ivec2(b+1,row),0)*w;r2+=texelFetch(uBones,ivec2(b+2,row),0)*w;}
 vec4 q=vec4(p,1.);vec3 l=vec3(dot(r0,q),dot(r1,q),dot(r2,q))*i1.y,m=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));
 float c=cos(i0.w),s=sin(i0.w);
 wp=vec3(l.x*c+l.z*s,l.y,l.z*c-l.x*s)+i0.xyz;wn=vec3(m.x*c+m.z*s,m.y,m.z*c-m.x*s);}
`;
const VS_SKIN=HEAD+SKIN_FN+`
#ifdef SHELL
uniform float uLayers;out float vS;
#endif
out vec3 vW,vN,vR,vRN,vT;out vec4 vC,vI;flat out int vM;
void main(){
 vec3 p=aP;vM=int(aB.w);
#ifdef SHELL
 float s=(float(gl_InstanceID%int(uLayers))+1.)/uLayers;vS=s;
 float len=vM==5?.055:.02;p+=aN.xyz*len*s;p.y-=len*s*s*.7;
#endif
 vec3 w,n;skin(p,aN.xyz,w,n);
 vW=w;vN=n;vR=aP;vRN=aN.xyz;vC=vec4(aC.rgb,aN.w);vT=i2.rgb;vI=vec4(i1.z,i1.w,i2.w,1.);
 gl_Position=uVP*vec4(w,1.);}`;
// Fourrure en coquilles superposées
const FS_SHELL=HEAD+LIGHT+HAIRT+`
uniform sampler2D uNoise;in float vS;
in vec3 vW;in vec3 vN;in vec3 vR;in vec3 vRN;in vec4 vC;in vec4 vI;in vec3 vT;flat in int vM;out vec4 o;
void main(){
 vec3 an=abs(vRN);vec2 uv=an.x>an.z?vR.zy:vR.xy;if(an.y>max(an.x,an.z)*1.25)uv=vR.xz;
 float k=vM==5?1.:1.6;
 float a=texture(uNoise,uv*k*vec2(1.5,.95)).a,cl=texture(uNoise,uv*2.3).g;
 float h=a*.75+cl*.45;if(h<vS*.95+.12)discard;
 vec3 N=normalize(normalize(vN)+(vec3(a,cl,.5)-.5)*.5);
 vec3 alb=vC.rgb*vC.rgb*mix(.25,1.15,vS)*(.55+.75*cl);
 if(vM==6)alb*=hairT(vI.z);
 alb=mix(alb,vec3(.075,.005,.003),smoothstep(.45,.7,vI.x*1.2-cl*.5));
 float sh=shadow(vW,normalize(vN));
 vec3 c=lit(vW,N,alb,.75,0.,vC.a*mix(.35,1.,vS),sh,.45)+alb*fireL(vW,N);
 vec3 V=normalize(uCam.xyz-vW);c+=uSunC.rgb*alb*pow(1.-max(dot(normalize(vN),V),0.),2.)*sh*.45*vS;
 o=vec4(tone(fogIt(c,vW)),0.);}`;
const VS_SKIN_SH=HEAD+SKIN_FN+`uniform mat4 uOVP;void main(){vec3 w,n;skin(aP,aN.xyz,w,n);gl_Position=uOVP*vec4(w,1.);}`;
const FS_NONE=`#version 300 es
precision mediump float;void main(){}`;
const RIGID_IN=`
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in uvec4 aB;
layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;layout(location=7) in vec4 i2;layout(location=8) in vec4 i3;layout(location=9) in vec4 i4;
vec3 wpos(vec3 p){vec4 q=vec4(p,1.);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q));
 if(aB.w==13u){float k=aC.a*2.;w.xz+=uWind.xz*k*(sin(uCam.w*5.2-k*4.+w.y*1.5)*.16+.12)*uWind.y;w+=vec3(uWind.z,.0,-uWind.x)*sin(uCam.w*6.7-k*6.+w.y*2.)*.13*k;}
 if(aB.w==16u){w.xz+=uWind.xz*sin(uCam.w*.9+w.x*.3)*.02*max(p.y-1.,0.);}
 return w;}
`;
const VS_RIGID=HEAD+RIGID_IN+`
out vec3 vW,vN,vR,vRN,vT;out vec4 vC,vI;flat out int vM;
void main(){vec3 w=wpos(aP);vM=int(aB.w);vec3 n=aN.xyz;
 vW=w;vN=vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n));vR=aP;vRN=n;
 vC=vec4(aC.rgb,aN.w);vT=i3.rgb;vI=vec4(i3.a,i4.x,i4.y,-i4.z);gl_Position=uVP*vec4(w,1.);}`;
const VS_RIGID_SH=HEAD+RIGID_IN+`uniform mat4 uOVP;void main(){gl_Position=uOVP*vec4(wpos(aP),1.);}`;

// --- masque du sol partagé entre terrain et herbe ---
const GMASK=`
vec4 gmask(vec2 p){
 float a=textureLod(uNoise,p*.0117,0.).r,b=textureLod(uNoise,p*.043+.31,0.).g,c=textureLod(uNoise,p*.021+.7,0.).b;
 float r=length(p);
 float mud=smoothstep(.40,.60,a*.55+b*.45+(1.-smoothstep(5.,42.,r))*.13-.045);
 float pud=smoothstep(.80,.90,c*.72+(1.-b)*.34)*mud*uWind.w;
 float snow=uGnd.w*smoothstep(.62,.40,b*.6+a*.5-uGnd.w*.12)*(1.-pud);
 return vec4(mud,pud,snow,b);}
`;
const VS_TERR=HEAD+`layout(location=0) in vec2 aP;out vec3 vW;out vec3 vN;
void main(){vec2 p=aP;float h=hgt(p);vec2 e=vec2(.35,0.);
 vN=normalize(vec3(hgt(p-e.xy)-hgt(p+e.xy),.7,hgt(p-e.yx)-hgt(p+e.yx)));vW=vec3(p.x,h,p.y);gl_Position=uVP*vec4(vW,1.);}`;
const REFLET=`
#ifdef MIROIR
${MIROIR.replace('uniform mat4 uVPA;','')}
#endif
`; // reflet de ce qui est à l'image (flaques, fjord) ; la matrice de l'image d'avant est déjà dans Frame
const FS_TERR=HEAD+LIGHT+REFLET+`uniform sampler2D uNoise,uBlood;uniform sampler2DArray uMon,uMonN;in vec3 vW;in vec3 vN;out vec4 o;
${GMASK}
#ifdef CREUSE
#define PAS 12
${CREUX}
#endif
void main(){
 vec2 p=vW.xz;vec3 D=vW-uCam.xyz;float dist=length(D);vec3 V=D/dist;vec4 m=gmask(p);vec2 gx=dFdx(p),gy=dFdy(p);
 vec4 nz=texture(uNoise,p*.31),mz=texture(uNoise,p*.0231+.17),tr=vec4(.5);
#ifndef LOWQ
 tr=texture(uNoise,p*.083+.6);
#endif
 const float kB=.40,kH=.37,kN=.30;
#ifdef CREUSE
 {float hh;int l=m.z>.5?5:m.x>.45?0:1;float k=l==5?kN:l==0?kB:kH;p=creuse(uMonN,float(l),p*k,gx*k,gy*k,vec3(V.x,-V.z,V.y),(l==0?.060:.035)*k*smoothstep(9.,4.,dist),dist,9.,hh)/k;}
#endif
 // boue et herbe : on ne lit que celle qui se voit
 vec4 b=vec4(.5,.5,.8,.5),g=vec4(.5,.5,.9,.45);vec3 cb=vec3(0.),cg=vec3(0.);
 if(m.x>.02){b=textureGrad(uMonN,vec3(p*kB,0.),gx*kB,gy*kB);cb=textureGrad(uMon,vec3(p*kB,0.),gx*kB,gy*kB).rgb;}
 if(m.x<.98){
#ifndef LOWQ
  g=textureGrad(uMonN,vec3(p*kH,1.),gx*kH,gy*kH);
#endif
  cg=textureGrad(uMon,vec3(p*kH,1.),gx*kH,gy*kH).rgb;}
#ifdef LOWQ
 float b2=.5,h=b.a;vec2 n2=vec2(0.);
#else
 vec4 q2=texture(uMonN,vec3(mat2(.80,.60,-.60,.80)*p*.115,0.));float b2=q2.a,h=b.a*.62+b2*.38;vec2 n2=(q2.xy*2.-1.)*vec2(1.,-1.); // la même terre en plus grand et tournée : casse la répétition
#endif
 float mud=smoothstep(.25,.75,m.x+(h-.5)*.8+(.45-g.a)*.35);
 float ru=smoothstep(.62,.80,tr.b)*mud; // terre piétinée
 float pud=smoothstep(.52,.80,m.y+(.5-h)*.9)*step(.02,m.y);
 vec3 mudC=cb*mix(vec3(.30,.235,.18),vec3(.62,.50,.38),clamp(b2*.55+mz.g*.6-.1,0.,1.));
 vec3 grC=cg*mix(vec3(.62,.70,.40),vec3(1.30,.98,.56),clamp(nz.g*.35+m.w*.30+(mz.r-.5)*.9+.15,0.,1.));
 vec3 alb=mix(grC,mudC,mud);float ro=mix(.95,b.z,mud);
 vec2 dn=mix((g.xy*2.-1.)*vec2(1.,-1.)*.9,(b.xy*2.-1.)*vec2(1.,-1.)*1.25+n2*.8,mud);
 float sn=smoothstep(.35,.62,m.z+(h-.5)*.6)*step(.01,m.z);
 if(sn>.004){vec4 s=textureGrad(uMonN,vec3(p*kN,5.),gx*kN,gy*kN);alb=mix(alb,vec3(.70,.74,.80)*(.80+.3*s.a),sn);ro=mix(ro,.62,sn);dn=mix(dn,(s.xy*2.-1.)*vec2(1.,-1.)*.8+n2*.35,sn);h=mix(h,s.a,sn*.7);}
 // l'eau s'installe dans les creux : terre sombre et luisante, puis flaques
 float we=clamp(uWind.w*(1.25-h*1.35)*mix(.30,1.,mud)*(1.-sn*.8),0.,1.);alb*=1.-.45*we;ro=mix(ro,.30,we*.85);
 float ao=mix(.45+.55*smoothstep(.05,.65,h),1.,sn*.4);
 {alb*=1.-.35*ru;ao*=1.-.30*ru;dn+=(vec2(tr.r,tr.g)-.5)*.9*mud;}
 vec3 No=normalize(vN),N=normalize(No+vec3(dn.x,0.,dn.y)*(1.-pud));
 // sang imbibé dans la boue
 vec2 bu=vW.xz/84.+.5;float bl=0.;
 if(max(abs(bu.x-.5),abs(bu.y-.5))<.5){bl=texture(uBlood,bu).r;
  bl=smoothstep(.16,.52,bl*(1.+.2*bl)+(nz.a*.20+nz.g*.45+(1.-h)*.45-.5)*.42*step(.02,bl));}
 alb=mix(alb,mix(vec3(.105,.006,.004),vec3(.034,.002,.0015),bl*.8),bl*.95);ro=mix(ro,.20,bl*.85);ao*=1.-.35*bl;N=normalize(mix(N,No,bl*.40));
 // les corps proches cachent un peu de ciel : ils sont posés sur le sol
 float pi=1.;
#ifndef LOWQ
 if(dist<24.)for(int i=0;i<8;i++){vec2 d=vW.xz-uPush[i].xy;pi*=1.-.55*uPush[i].w*exp(-dot(d,d)*4.5);}ao*=pi;
#endif

 {vec3 e=fwidth(N);ro=sqrt(min(ro*ro+min(dot(e,e)*.35,.30),1.));}
 float sh=shadow(vW,vec3(0,1,0));
 vec3 c=lit(vW,N,alb,ro,0.,ao,sh,0.)+alb*fireL(vW,N)*ao+vec3(.04)*fireS(vW,N,V,ro)*ao;
 if(pud>.01){ // flaque : reflet du ciel, des feux et de tout ce qui est à l'image
  vec3 Np=No;float rp=uCam.w*.35;vec2 w=texture(uNoise,vW.xz*.35+vec2(rp*.12,rp*.05)).xy-.5;w+=(texture(uNoise,vW.xz*2.1+vec2(fract(uCam.w*3.7),fract(uCam.w*2.9))).xy-.5)*4.*uStorm.y*smoothstep(20.,7.,dist);Np=normalize(vec3(0.,1.,0.)+No*.25+vec3(w.x,0.,w.y)*.035);
  vec3 R=reflect(V,Np);R.y=abs(R.y)+.01;R=normalize(R);float F=.02+.98*pow(1.-max(dot(Np,-V),0.),5.);vec3 rf=autour(R,.05);
#ifdef MIROIR
  vec4 r=miroir(vW,R,0.);rf=mix(rf,depl(r.rgb),r.a);
#endif
  vec3 H=normalize(uSun.xyz-V);float nh=max(dot(Np,H),0.),k=nh*nh*(.0009-1.)+1.;
  vec3 e=alb*.45*(ambi(No)*ao+uSunC.rgb*max(uSun.y,0.)*sh)*(1.-F)+rf*F*mix(.6,1.,pi)+uSunC.rgb*sh*min(.0009/(3.1416*k*k)*.25*F*3.,14.)+fireS(vW,Np,V,.16)*F*1.4;c=mix(c,e,pud);}
 o=vec4(tone(fogIt(c,vW)),0.);}`;

const VS_GRASS=HEAD+`layout(location=0) in vec3 aP;layout(location=5) in vec4 i0;uniform sampler2D uNoise;uniform sampler2DArray uMon;uniform vec4 uArea;
out vec3 vW;out vec3 vN;out vec4 vC;
${GMASK}
void main(){
 vec2 c=i0.xy*uArea.z;c=uArea.xy+mod(c-uArea.xy+uArea.z*.5,uArea.z)-uArea.z*.5;
 vec4 m=gmask(c);float r=length(c-uArea.xy)/(uArea.z*.5);
 float den=(1.-m.x)*(1.-smoothstep(.72,1.,r))*step(-44.,c.x);
 float k=smoothstep(i0.w*.8,i0.w*.8+.25,den);
 float a=i0.z*6.283,h=(.20+.34*fract(i0.w*7.3))*k*(1.-.45*m.z);
 vec3 dir=vec3(cos(a),0.,sin(a));
 vec3 g=vec3(c.x,hgt(c),c.y);
 float t=aP.y;
 vec2 bend=dir.zx*vec2(1,-1)*(.35+.4*fract(i0.z*13.))*h;
 float gust=sin(uCam.w*1.9+c.x*.35+c.y*.2)*.5+.5;
 bend+=uWind.xz*uWind.y*h*(.25+.5*gust+.12*sin(uCam.w*7.+i0.w*40.));
 float fl=0.;
 for(int i=0;i<8;i++){vec2 d=c-uPush[i].xy;float l=length(d);float f=smoothstep(uPush[i].z,uPush[i].z*.3,l)*uPush[i].w;bend+=d/max(l,.05)*f*h*1.2;fl=max(fl,f);}
 vec3 w=g+dir*aP.x*(.6+.8*k)*(1.-m.z*.3)+vec3(bend.x,0.,bend.y)*t*t;w.y+=t*h*(1.-.7*fl);
 vW=w;vN=normalize(vec3(-bend.x*.7,1.1,-bend.y*.7)+dir*aP.x*8.);
 vC=vec4(mix(vec3(.055,.060,.018),mix(vec3(.23,.185,.062),vec3(.12,.125,.035),fract(i0.w*3.7)),t),t);
 {vec3 s=textureLod(uMon,vec3(c*.37,1.),4.5).rgb;vC.rgb=mix(s*vec3(.80,.80,.42),vC.rgb*1.15,.35+.40*t);} // la couleur du sol remonte dans les brins
 vC.rgb=mix(vC.rgb,vec3(.6,.64,.7),m.z*t*.8);
 gl_Position=k<.02?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
const FS_GRASS=HEAD+LIGHT+`in vec3 vW;in vec3 vN;in vec4 vC;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(uCam.xyz-vW);float sh=shadow(vW,vec3(0,1,0));
 float nl=max(dot(N,uSun.xyz)*.6+.4,0.);
 float occ=.22+.78*vC.a;vec3 c=vC.rgb*(uSunC.rgb*nl*sh*occ+ambi(vec3(0.,.8,0.))*occ);
 c+=vC.rgb*uSunC.rgb*pow(max(dot(-V,uSun.xyz),0.),3.)*1.8*vC.a*sh+vC.rgb*fireL(vW,vec3(0,1,0))*1.3; // transparence à contre-jour
 o=vec4(tone(fogIt(c,vW)),0.);}`;

const VS_FULL=HEAD+`out vec2 vU;out vec3 vD;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;vec4 q=vec4(p*2.-1.,1.,1.);
 vec4 a=uIVP*vec4(q.xy,1.,1.);vD=a.xyz/a.w-uCam.xyz;gl_Position=vec4(q.xy,1.,1.);}`;
const CIELF=`uniform sampler2D uNoise,uCiel;
// photo de ciel (voir outils/atelier/cieux.py) : 360 degrés en largeur, du zénith à 6 degrés sous l'horizon ; le soleil au milieu
vec3 photo(vec3 d){vec2 u=vec2((atan(d.z,d.x)-atan(uSun.z,uSun.x))*.1591549+.5,(1.5707963-asin(clamp(d.y,-.10,1.)))/1.6755161);vec3 c=textureLod(uCiel,u,0.).rgb;c*=c;return c/(1.004-c);}
vec3 leCiel(vec3 d){float s=max(dot(d,uSun.xyz),0.),y=max(d.y,0.);vec3 h=skyCol(d),c;float cache;
#ifndef BRUT
 {float t=uCam.w*.004;vec2 u=d.xz/(y+.18);vec4 n=texture(uNoise,u*.10+t),n1=texture(uNoise,u*.31-t*1.3);d=normalize(d+vec3(n.r-.5+(n1.r-.5)*.5,(n.g-.5)*.4,n.b-.5+(n1.g-.5)*.5)*.030*smoothstep(.0,.3,y));} // les nuages vivent lentement
#endif
 vec3 p=photo(d);float l=dot(p,vec3(.3,.5,.2));
 if(uSun.w<.5){c=p*uZen.rgb;cache=smoothstep(1.2,.2,l);} // vrai coucher de soleil
 else{float cl=smoothstep(.42,.80,p.r/max(p.b,.001)+(l-.6)*.25);cache=cl; // vrais nuages, éclairés par notre soleil ou notre lune
  float ep=1.-exp(-l*1.1);vec3 cc=mix(uZen.rgb*1.2+uSky.rgb*.10,uFogC.rgb*.75+uSky.rgb*.55,ep)+uSunC.rgb*(pow(l,1.35)*.075*(.35+2.4*pow(s,6.)));
  cc+=vec3(.75,.85,1.1)*uStorm.x*smoothstep(.35,.75,texture(uNoise,d.xz/(y+.2)*.03+uStorm.x*.1).g)*1.6;c=mix(h,cc,cl*uZen.w);}
 c=mix(uFogC.rgb*1.02+uSunC.rgb*(pow(s,5.)*.055+pow(s,24.)*.08)*uFogC.w+uGlow.rgb*uGlow.w*.75*pow(max(d.x*.89+d.z*.45,0.),4.),c,smoothstep(-.03,uSun.w<.5?.13:.24,d.y)); // l'horizon se perd dans la brume
#ifndef BRUT
 c+=uSunC.rgb*smoothstep(.99985,.99994,s)*(uSun.w<.5?60.:14.)*(1.-cache*.9);
 if(uSunC.r<1.&&uStorm.y<.5){vec2 q=floor(d.xz/(y+.20)*90.),g=fract(d.xz/(y+.20)*90.)-.5;float st=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);c+=vec3(.75,.85,1.)*smoothstep(.40,.05,length(g))*step(.988,st)*fract(st*917.)*(1.-cache)*smoothstep(.06,.4,d.y)*.9;}
#else
 c=min(c,vec3(12.));
#endif
 return c;}
`;
const FS_SKY=HEAD+LIGHT+CIELF+`in vec2 vU;in vec3 vD;out vec4 o;
void main(){vec3 d=normalize(vD);
#ifdef BRUT
 // vue tout autour, pour les reflets : sous l'horizon, le sol éclairé
 vec3 c=leCiel(d);vec3 g=vec3(.115,.090,.066)*(uSky.rgb*1.4+uSunC.rgb*max(uSun.y,0.));g=mix(g,vec3(.62,.66,.72)*(uSky.rgb+uSunC.rgb*max(uSun.y,0.)*.8),uGnd.w*.6);o=vec4(mix(c,mix(g,uFogC.rgb,exp(d.y*9.)),smoothstep(.0,-.02,d.y)),1.);
#else
 o=vec4(tone(leCiel(d)),1.);
#endif
}`;

const VS_MOUNT=HEAD+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;out vec3 vW,vN;void main(){vW=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.9999);}`;
const FS_MOUNT=HEAD+LIGHT+`uniform sampler2D uNoise;uniform sampler2DArray uMon,uMonN;in vec3 vW;in vec3 vN;out vec4 o;
void main(){vec3 Ng=normalize(vN);vec4 a=texture(uNoise,vW.xz*.006+vW.y*.004),b=texture(uNoise,vec2(vW.x+vW.z,vW.y)*.021);
 // vraie roche, vue de face sur les parois et de dessus sur les pentes douces, en deux grandeurs
 vec4 bo=texture(uNoise,vW.xz*.013+vW.y*.009);float cx=step(abs(Ng.z)+(bo.r-.5)*.5,abs(Ng.x));vec3 T=cx>.5?vec3(0.,0.,1.):vec3(1.,0.,0.); // paroi tournée vers x ou vers z ; la limite suit un bruit, elle ne se voit pas
 vec3 dX=dFdx(vW),dY=dFdy(vW);vec2 w0=vec2(dot(vW,T),-vW.y),wx=vec2(dot(dX,T),-dX.y),wy=vec2(dot(dY,T),-dY.y);w0+=(bo.gb-.5)*9.;vec2 u1=w0*.0125,u2=vec2(w0.x*.8+w0.y*.6,w0.y*.8-w0.x*.6)*.049;
 vec4 r1=textureGrad(uMonN,vec3(u1,2.),wx*.0125,wy*.0125),r2=r1;
#ifndef LOWQ
 r2=textureGrad(uMonN,vec3(u2,2.),wx*.049,wy*.049);
#endif
vec3 k1=textureGrad(uMon,vec3(u1,2.),wx*.0125,wy*.0125).rgb,k2=k1;
#ifndef LOWQ
 k2=textureGrad(uMon,vec3(u2,2.),wx*.049,wy*.049).rgb;
#endif
 vec2 n=(r1.xy*2.-1.)*1.3+(r2.xy*2.-1.)*.9;vec3 N=normalize(Ng+T*n.x*.8+vec3(0.,n.y*.7,0.)+vec3(a.r-.5,0.,b.g-.5)*.5);float h=r1.a*.6+r2.a*.4;
 float sn=smoothstep(.50,.66,Ng.y+(vW.y-120.)*.0026+(b.b-.5)*.30+(N.y-Ng.y)*.75+(.5-h)*.30-.02);
 vec3 rock=(k1*.6+k2*.4)*mix(vec3(.40,.42,.46),vec3(.72,.68,.64),b.r);
 rock=mix(rock,mix(vec3(.018,.028,.018),vec3(.050,.055,.026),b.g)*(.5+h),smoothstep(58.,14.,vW.y+a.g*34.-Ng.y*18.)*.92);
 vec3 alb=mix(rock,vec3(.76,.81,.89),sn);float ao=mix(.45+.55*smoothstep(.1,.7,h),1.,sn*.6);
 float nl=max(dot(N,uSun.xyz),0.)*smoothstep(-.15,.2,dot(Ng,uSun.xyz));
 vec3 c=alb*(uSunC.rgb*nl*mix(ao,1.,.5)+ambi(N)*ao);
#ifdef BRUT
 vec3 d=normalize(vW-uCam.xyz);c=fogIt(c,vW);o=vec4(c,1.);
#else
 o=vec4(tone(fogIt(c,vW)),0.);
#endif
}`;
const VS_WATER=HEAD+`layout(location=0) in vec2 aP;out vec3 vW;void main(){vW=vec3(aP.x,-1.15,aP.y);gl_Position=uVP*vec4(vW,1.);}`;
const FS_WATER=HEAD+LIGHT+REFLET+`uniform sampler2D uNoise;in vec3 vW;out vec4 o;
void main(){vec2 p=vW.xz;float t=uCam.w;vec3 D=vW-uCam.xyz;float L=length(D);vec3 V=D/L;
 float cal=mix(.36,.050,smoothstep(12.,260.,L))*(.75+.5*uStorm.y+.25*uWind.y);
 vec2 n=(texture(uNoise,p*.045+vec2(t*.011,t*.006)).rg+texture(uNoise,p*.13-vec2(t*.021,-t*.012)).gr-1.)+(texture(uNoise,p*.41+vec2(-t*.05,t*.035)).rg-.5)*.7*smoothstep(60.,8.,L);n*=cal;
 vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(V,N);R.y=abs(R.y)+.004;R=normalize(R);
 float f=.02+.98*pow(1.-max(dot(N,-V),0.),5.);f=mix(f,.02+.55*pow(1.-max(-V.y,0.),4.),.45); // vagues lointaines : le reflet ne monte jamais à fond
 float dep=clamp(-1.15-hgt(p),0.,3.);
 vec3 c=mix(vec3(.010,.028,.032),vec3(.050,.050,.036),exp(-dep*1.4))*(ambi(vec3(0,1,0))+uSunC.rgb*.25);
 vec3 rf=autour(R,.10+.10*smoothstep(40.,300.,L));
#ifdef MIROIR
 vec4 r=miroir(vW,normalize(reflect(V,normalize(vec3(n.x*.35,1.,n.y*.35)))),.2);rf=mix(rf,depl(r.rgb),r.a);
#endif
 c=mix(c,rf,f);
 float al=.10+.06*smoothstep(20.,200.,L),a2=al*al*al*al;vec3 H=normalize(uSun.xyz-V);float nh=max(dot(N,H),0.),k=nh*nh*(a2-1.)+1.;c+=uSunC.rgb*min(a2/(3.1416*k*k)*.10,18.)*shadow(vW,vec3(0,1,0));
 float fo=smoothstep(.42,.0,dep+(texture(uNoise,p*.2+t*.02).r-.5)*.5+.12*sin(t*.8+p.y*.2));c=mix(c,(ambi(vec3(0,1,0))+uSunC.rgb*.5)*.62,fo*.65);
 o=vec4(tone(fogIt(c,vW)),0.);}`;

// --- sapins : branches pliées en toit, vraies branches photographiées (mêmes sapins que Roi du Bitume) ---
const PIN_IN=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aT;layout(location=3)in vec2 aUV;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;
vec3 tou(vec3 v){float c=cos(iB.x),k=sin(iB.x);return vec3(v.x*c+v.z*k,v.y,v.z*c-v.x*k);}
vec3 pin(){vec3 p=aP;p.x+=sin(uCam.w*1.3+iB.x*9.+p.y*.7)*.012*uWind.y*p.y*.25*length(p.xz);p.xz*=iB.y;return tou(p)*iA.w+iA.xyz;}
`;
const VS_PIN=HEAD+PIN_IN+`out vec3 vW,vN,vT;out vec2 vU;out float vA,vI;flat out float vB;void main(){vW=pin();vN=tou(aN.xyz);vT=tou(aT.xyz);vA=aN.w;vB=aT.w;vU=aUV;vI=iB.z;gl_Position=uVP*vec4(vW,1.);}`;
const VS_PIN_SH=HEAD+PIN_IN+`uniform mat4 uOVP;out vec2 vU;flat out float vB;void main(){vU=aUV;vB=aT.w;gl_Position=uOVP*vec4(pin(),1.);}`;
const FS_PIN_SH=`#version 300 es
precision mediump float;in vec2 vU;flat in float vB;uniform sampler2D uBraN;void main(){if(vB>.5&&texture(uBraN,vU).b<.40)discard;}`;
const FS_PIN=HEAD+LIGHT+`uniform sampler2D uBra,uBraN;in vec3 vW,vN,vT;in vec2 vU;in float vA,vI;flat in float vB;out vec4 o;
void main(){vec3 Ng=normalize(vN),N=Ng,alb=vec3(.085,.062,.046);float co=1.;
 if(vB>.5){vec3 t=texture(uBraN,vU).rgb;
#ifdef LISSE
  co=clamp((t.b-.42)/max(fwidth(t.b),.06)+.5,0.,1.);if(co<.04)discard;
#else
  if(t.b<.40)discard;
#endif
  alb=texture(uBra,vU).rgb;alb*=alb*vec3(.80,.90,.66)*(.60+.5*vI);vec2 n=t.xy*2.-1.;vec3 Y=normalize(vT);N=normalize(Ng*.9+(cross(Y,Ng)*n.x+Y*n.y)*.9);
  float sn=uGnd.w*smoothstep(.25,.70,N.y+(t.b-.5)*.5)*smoothstep(.2,.8,vA+.2);alb=mix(alb,vec3(.66,.70,.77),sn);}
 else if(vB<-.5){alb=texture(uBra,vU).rgb;alb*=alb*vec3(.13,.10,.07);}
 vec3 V=normalize(vW-uCam.xyz);float so=shadow(vW+uSun.xyz*.10,N),nl=dot(N,uSun.xyz),w=max((nl+.25)/1.25,0.),t2=max(dot(V,uSun.xyz),0.);
 vec3 c=alb*(uSunC.rgb*so*w*mix(.45,1.,vA)+ambi(N)*vA+uSunC.rgb*so*(t2*t2*t2*.8+max(-nl,0.)*.35)*vA)+alb*fireL(vW,N)*vA;
 o=vec4(tone(fogIt(c,vW)),co);}`;

// au loin, chaque sapin devient une image éclairée (couleur, pente et ombre propre prises sur le vrai volume au démarrage)
const VS_IMPF=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aT;layout(location=3)in vec2 aUV;uniform float uK;out vec3 vN,vT;out vec2 vU;out float vA;flat out float vB;
void main(){vN=aN.xyz;vT=aT.xyz;vA=aN.w;vB=aT.w;vU=aUV;gl_Position=vec4((clamp(aP.x/2.7,-.99,.99)+2.*uK+1.)/3.-1.,(aP.y+.9)/9.4*2.-1.,-aP.z*.2,1.);}`;
const FS_IMPF=`#version 300 es
precision highp float;uniform sampler2D uBra,uBraN;in vec3 vN,vT;in vec2 vU;in float vA;flat in float vB;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){vec3 Ng=normalize(vN),N=Ng,alb=vec3(.085,.062,.046);if(vB>.5){vec3 t=texture(uBraN,vU).rgb;if(t.b<.40)discard;alb=texture(uBra,vU).rgb;alb*=alb*vec3(.80,.90,.66);vec2 n=t.xy*2.-1.;vec3 Y=normalize(vT);N=normalize(Ng*.9+(cross(Y,Ng)*n.x+Y*n.y)*.9);}
 else if(vB<-.5){alb=texture(uBra,vU).rgb;alb*=alb*vec3(.13,.10,.07);}o0=vec4(sqrt(alb),1.);o1=vec4(N.xy*.5+.5,vA,1.);}`;
const VS_IMP=HEAD+`layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vW,vF;out vec2 vU;out float vI;flat out float vM;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 f=normalize(vec3(uCam.x-iA.x,.0001,uCam.z-iA.z)),r=vec3(f.z,0.,-f.x);float x=q.x*2.-1.;vM=iB.x>3.?-1.:1.;vF=f;vI=iB.z;vU=vec2((iB.w+x*vM*.5+.5)/3.,q.y);
 vW=iA.xyz+(r*x*2.7*iB.y+vec3(0.,q.y*9.4-.9,0.))*iA.w;gl_Position=uVP*vec4(vW,1.);}`;
const FS_IMP=HEAD+LIGHT+`uniform sampler2D uBra,uBraN;in vec3 vW,vF;in vec2 vU;in float vI;flat in float vM;out vec4 o;
void main(){vec4 a=texture(uBra,vU);float co=1.;vec2 tx=vU*vec2(textureSize(uBra,0));float lo=max(.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))),0.),k=a.a*(1.+.22*lo);
#ifdef LISSE
 co=clamp((k-.45)/max(fwidth(k),.08)+.5,0.,1.);if(co<.04)discard;
#else
 if(k<.45)discard;
#endif
 vec4 b=texture(uBraN,vU)/max(a.a,.05);vec3 alb=a.rgb/max(a.a,.05);alb*=alb*(.60+.5*vI);vec2 n=b.xy*2.-1.;n.x*=vM;vec3 N=normalize(vec3(vF.z,0.,-vF.x)*n.x+vec3(0.,n.y,0.)+vF*sqrt(max(1.-dot(n,n),.02)));float A=b.z;
 float sn=uGnd.w*smoothstep(.25,.70,N.y)*smoothstep(.2,.8,A+.2);alb=mix(alb,vec3(.66,.70,.77),sn);
 vec3 V=normalize(vW-uCam.xyz);float nl=dot(N,uSun.xyz),w=max((nl+.25)/1.25,0.),t2=max(dot(V,uSun.xyz),0.),so=.80;
 vec3 c=alb*(uSunC.rgb*so*w*mix(.45,1.,A)+ambi(N)*A+uSunC.rgb*so*(t2*t2*t2*.8+max(-nl,0.)*.35)*A);o=vec4(tone(fogIt(c,vW)),co);}`;
// --- particules ---
const VS_PART=HEAD+`layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;out vec2 vU;flat out vec2 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float ty=floor(i1.w),life=fract(i1.w);vK=vec2(ty,life);vU=q;
 vec3 V=normalize(uCam.xyz-i0.xyz);vec3 vel=i1.xyz;float sp=length(vel);vec3 R,U;
 if(ty<.5||ty==3.||ty==4.){vec3 d=sp>.01?vel/sp:vec3(0,1,0);R=normalize(cross(d,V)+1e-4);U=d*(1.+min(sp*(ty<.5?.62:.32),7.));}
 else if(ty==1.){vec3 d=sp>.01?vel/sp:vec3(0,1,0);R=normalize(cross(d,V)+1e-4)*.62;U=d*(.9+min(sp*.62,2.6));}
 else if(ty==6.){R=vec3(1,0,0);U=vec3(0,0,1);}
 else if(ty==7.){vec3 d=normalize(vel+1e-4);R=normalize(cross(vec3(0,1,0),d));U=d*.55;R.y+=sin(uCam.w*11.+i0.x)*.55*sign(q.x)*step(.1,abs(q.x));}
 else{R=normalize(cross(vec3(0,1,0),V));U=cross(V,R);float a=i1.x*9.;vec3 r=R*cos(a)+U*sin(a);U=U*cos(a)-R*sin(a);R=r;}
 vW=i0.xyz+(R*q.x+U*q.y)*i0.w;if(ty==6.)vW.y=hgt(vW.xz)+.12;gl_Position=uVP*vec4(vW,1.);}`;
const FS_PART=HEAD+LIGHT+`uniform sampler2D uNoise;in vec2 vU;flat in vec2 vK;in vec3 vW;out vec4 o;
void main(){float r=length(vU),l=vK.y;int t=int(vK.x+.5);vec4 c=vec4(0);
 vec3 amb=mix(uGnd.rgb,uSky.rgb,.7)+uSunC.rgb*.30;
 vec4 n=texture(uNoise,vU*.21+vK.y*.12+fract(gl_FragCoord.xy*0.)+vW.xz*.02);
 if(t==0){float a=smoothstep(1.,.45,r+(n.g-.5)*.35)*.95;float hl=smoothstep(.4,.05,length(vU-vec2(-.2,.3)));c=vec4((vec3(.085,.0035,.0025)*amb*1.4+uSunC.rgb*hl*.035)*a,a);}
 else if(t==1){vec4 fi=texture(uNoise,vU*.95+vK.y*.06+vW.xz*.1);float a=smoothstep(.50,.74,fi.g*.62+fi.r*.22+n.r*.36+(1.-r)*.26-.26*l)*smoothstep(1.,.30,r)*(1.-l)*.66;c=vec4(vec3(.105,.006,.004)*amb*1.3*a,a);}
 else if(t==2){float a=smoothstep(1.,.0,r+(n.r-.5)*.9)*(1.-l)*.34;c=vec4(mix(vec3(.30,.24,.17),vec3(.8),uGnd.w*.6)*amb*a,a);}
 else if(t==3){float a=smoothstep(1.,.2,r)*(1.-l);c=vec4(vec3(9.,4.4,1.2)*a,0.);}
 else if(t==4){float w=abs(vU.x)-(vU.y*.5+.5)*.80,tr=smoothstep(.10,.0,w)*step(vU.y,.85),in1=smoothstep(.10,.0,w+.24)*step(vU.y,.64);c=vec4(mix(vec3(.05,.0,.0),vec3(.95,.13,.07),in1),tr*vK.y);c.rgb=pow(c.rgb,vec3(2.2))/uSunC.w;}
 else if(t==5){float a=smoothstep(1.,.0,r+(n.r-.5)*.8)*(1.-l)*l*1.1;c=vec4(amb*.55*a,a*.6);}
 else if(t==6){float w=smoothstep(.12,.0,abs(r-.86))*(1.-l)*(.4+n.r);c=vec4(vec3(1.3,1.05,.75)*amb*w*.8,w*.35);}
 else if(t==7){float w=abs(vU.x);float a=step(abs(vU.y+w*.35-.05),.30*(1.-w)+.04)+step(w,.12)*step(abs(vU.y),.8);c=vec4(vec3(.008,.008,.010),1.)*min(a,1.);}
 if(c.a<.003&&c.r<.003)discard;
 vec3 q=c.rgb;if(t!=3)q=fogIt(q/max(c.a,.02),vW)*c.a;
 vec3 tq=tone(q/max(c.a,.02));o=t==3?vec4(tone(q),0.):vec4(tq*c.a,c.a);}`;
// --- feu et fumée des maisons incendiées, calculés sur la carte graphique ---
const VS_FIRE=HEAD+`layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;out vec2 vU;flat out vec3 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;bool sm=i1.x>.5;float sp=sm?.055:.62,l=fract(uCam.w*sp+i1.y);
 vec3 p=i0.xyz;float s=i0.w;
 if(i1.x>1.5){ // nappes de fumée qui rampent sur le champ de bataille
  vec2 w=i0.xz+uWind.xz*uCam.w*(1.1+i1.y);p.xz=uCam.xz+mod(w-uCam.xz+42.,84.)-42.;p.y=hgt(p.xz)+1.1+i1.z;s=i0.w;l=.5;
  vec3 V=normalize(uCam.xyz-p);V.y=0.;V=normalize(V);vec3 R=normalize(cross(vec3(0,1,0),V));vec2 e=q*vec2(1.,.34);
  vU=q;vK=vec3(2.,smoothstep(4.,11.,length(p.xz-uCam.xz))*smoothstep(42.,28.,length(p.xz-uCam.xz)),i1.y);vW=p+(R*e.x+vec3(0,1,0)*e.y)*s;gl_Position=uVP*vec4(vW,1.);return;}
 if(sm){p.y+=l*30.+2.;p.xz+=uWind.xz*uWind.y*l*l*26.+vec2(sin(i1.y*40.),cos(i1.y*31.))*l*2.;s*=1.1+l*8.;}
 else{p.y+=l*2.6*i1.z;p.x+=sin(uCam.w*3.+i1.y*30.)*.25*l;s*=1.1-l*.55;}
 vec3 V=normalize(uCam.xyz-p);V.y=0.;V=normalize(V);vec3 R=normalize(cross(vec3(0,1,0),V));
 vU=q;vK=vec3(sm?1.:0.,l,i1.y);vW=p+(R*q.x+vec3(0,1,0)*q.y*(sm?1.:1.7))*s;gl_Position=uVP*vec4(vW,1.);}`;
const FS_FIRE=HEAD+LIGHT+`uniform sampler2D uNoise;in vec2 vU;flat in vec3 vK;in vec3 vW;out vec4 o;
void main(){float r=length(vU),l=vK.y;vec2 u=vU*.16+vK.z*7.;
 if(vK.x>1.5){vec4 n=texture(uNoise,vU*vec2(.24,.10)+vK.z*5.+vec2(uCam.w*.006,uCam.w*.003));float a=smoothstep(1.,.0,r+(n.r-.5)*.9)*smoothstep(1.,.6,r)*l*smoothstep(-.9,-.2,vU.y+n.g*.5)*.30;if(a<.004)discard;
  float s=max(dot(normalize(vW-uCam.xyz),uSun.xyz),0.);vec3 c=mix(uSky.rgb*.75,uFogC.rgb,.6)+uSunC.rgb*(.05+.30*pow(s,4.))+fireL(vW,vec3(0,1,0))*.35;o=vec4(tone(c)*a,a);return;}
 if(vK.x>.5){vec4 n=texture(uNoise,u+vec2(0.,-uCam.w*.012));float a=smoothstep(1.,.15,r+(n.r-.5)*1.15)*smoothstep(1.,.55,r)*smoothstep(0.,.08,l)*pow(1.-l,2.2)*.62;if(a<.004)discard;
  vec3 c=mix(vec3(.045,.040,.038),uFogC.rgb*.85,min(l*2.4,1.))*(.6+.8*n.g)+vec3(1.3,.38,.07)*uGlow.w*.35*pow(1.-l,7.)+uSunC.rgb*.02;o=vec4(tone(fogIt(c,vW))*a,a);}
 else{vec4 n=texture(uNoise,u*1.3+vec2(vK.z,-uCam.w*.75));float f=smoothstep(.95,.1,length(vU*vec2(1.25,.85)+vec2((n.r-.5)*.8,.18))+ (n.g-.5)*.9)*smoothstep(0.,.12,l)*(1.-l);
  vec3 c=mix(vec3(3.2,.62,.05),vec3(9.,5.2,1.5),f*f)*f*1.25;if(f<.01)discard;o=vec4(tone(c)*min(f*1.5,1.),0.);}}`;
// --- neige, braises et cendres ---
const VS_WEA=HEAD+`uniform vec4 uWea;out float vA;flat out int vT;
float h0(float n){return fract(sin(n*61.3)*2917.7);}
float h1(float n){return fract(sin(n*91.7)*4375.5);}
void main(){
 if(uWea.x>1.5){float i=float(gl_VertexID>>1),e=float(gl_VertexID&1);vec3 s=vec3(h0(i),h0(i+.37),h0(i+.71)),b=vec3(22.,13.,22.);vec3 v=vec3(uWind.x*uWind.y*3.2,-(15.+5.*s.x),uWind.z*uWind.y*3.2);
  vec3 p=s*b+v*uCam.w,c=uCam.xyz+vec3(0,2.,0);p=c+mod(p-c+b*.5,b)-b*.5;p+=v*e*.030;gl_Position=uVP*vec4(p,1.);gl_PointSize=1.;float d=length(p-uCam.xyz);vA=smoothstep(12.,3.,d)*smoothstep(.5,1.6,d)*(.36+.38*s.y)*(1.-e*.55);vT=2;return;}
 float i=float(gl_VertexID);vec3 s=vec3(h1(i),h1(i+.37),h1(i+.71));float t=uCam.w;vec3 b=vec3(26.,11.,26.);bool em=uWea.x>.5;
 vec3 p=s*b;p.y+=em?t*(.5+s.x*.9):-t*(1.1+s.x*.7);p.xz+=uWind.xz*uWind.y*t*(1.6+s.z)+vec2(sin(t*.9+i),cos(t*.7+i*1.3))*.5;
 vec3 c=uCam.xyz+vec3(0,1.5,0);p=c+mod(p-c+b*.5,b)-b*.5;vec4 q=uVP*vec4(p,1.);gl_Position=q;
 float d=max(q.w,.2);gl_PointSize=clamp(uWea.z*(em?.020:.030)*(.5+s.y)/d,1.,14.);
 vA=smoothstep(14.,6.,d)*smoothstep(.4,1.6,d)*(em?(.4+.6*sin(t*9.+i*3.)):.75);vT=em?1:0;}`;
const FS_WEA=HEAD+LIGHT+`in float vA;flat in int vT;out vec4 o;void main(){if(vT==2){vec3 c=uSky.rgb*1.2+uSunC.rgb*.25+vec3(.05);o=vec4(tone(c*1.5)*vA,vA*.35);return;}float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,r)*vA;if(a<.01)discard;
 o=vT==1?vec4(lum1(vec3(1.,.62,.26))*1.6*a,0.):vec4(tone(uSky.rgb*1.1+uSunC.rgb*.35)*a,a*.9);}`;
// --- traînée d'arme ---
const VS_TRAIL=HEAD+`layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;out vec4 vC;void main(){vC=aC;gl_Position=uVP*vec4(aP.xyz,1.);}`;
const FS_TRAIL=HEAD+LIGHT+`in vec4 vC;out vec4 o;void main(){o=vec4(lum1(min(vC.rgb,vec3(1.)))*vC.a,vC.a*.30);}`;
// --- repères dans le monde : vie, cible, alerte, arme à ramasser ---
const VS_MARK=HEAD+`layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;uniform vec4 uRes;out vec2 vU;flat out vec4 vK;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q;vK=i1;int t=int(i1.x+.5);
 if(t==1){vec3 w=i0.xyz+vec3(q.x,0.,q.y)*i0.w;w.y=hgt(w.xz)+.06;gl_Position=uVP*vec4(w,1.);gl_Position.z-=.002*gl_Position.w;return;}
 vec4 c=uVP*vec4(i0.xyz,1.);vec2 s=i0.w*uRes.w/uRes.xy*2.;if(t==0)s.y*=.14;c.xy+=q*s*c.w;c.z-=.01*c.w;gl_Position=c;}`;
const FS_MARK=`#version 300 es
precision highp float;in vec2 vU;flat in vec4 vK;out vec4 o;
void main(){int t=int(vK.x+.5);vec4 c=vec4(0);
 if(t==0){float x=vU.x*.5+.5;vec3 k=x<vK.y?vec3(.86,.16,.10):x<vK.z?vec3(.95,.8,.55):vec3(.05,.03,.02);float e=step(abs(vU.x),.985)*step(abs(vU.y),.72);c=vec4(mix(vec3(0),k,e),.88);}
 else if(t==1){float r=length(vU),a=atan(vU.y,vU.x);float s=smoothstep(.05,.0,abs(r-.88))*step(.25,fract(a*.6366+vK.y*.2));c=vec4(mix(vec3(1.,.93,.78),vec3(1.,.25,.12),vK.z),s*vK.w);}
 else if(t==4){float y=vU.y*1.15+.1,d=abs(vU.x)*.9+(-y)*.55-.40;float g=smoothstep(.08,-.02,d)*step(-.75,y)*step(y,.75);d=abs(vU.x)*.80+y*-.0;float h=.62-(vU.y*.5+.5)*.0;float tr=smoothstep(.10,.0,abs(vU.x)-(vU.y*.5+.5)*.80)*step(vU.y,.85);float in1=smoothstep(.10,.0,abs(vU.x)-(vU.y*.5+.5)*.80+.24)*step(vU.y,.66);c=vec4(mix(vec3(.05,.0,.0),vec3(.95,.13,.07),in1),tr*vK.y);}
 else if(t==2){vec2 q=vU/.60;float d=abs(q.x)*.95+q.y*.62-.42;float tr=smoothstep(.07,-.07,d)*step(-.95,q.y);float in1=smoothstep(.07,-.07,d+.26)*step(-.72,q.y);float ex=step(abs(q.x),.10)*(step(-.22,q.y)*step(q.y,.42)+step(-.56,q.y)*step(q.y,-.36));
  vec3 k=vK.w>.5?vec3(.86,.96,1.):vec3(1.,.24,.10);float R=mix(.95,.64,vK.z),g=smoothstep(.09,.0,abs(length(vU)-R))*(.55+.45*vK.w); // l'anneau se referme sur l'instant de l'impact
  c=vec4(mix(vec3(.10,.02,.0),k,max(clamp(tr-in1*.75+ex,0.,1.),g)),max(tr,g)*vK.y);}
 else{float r=length(vU);float s=smoothstep(.16,.0,abs(r-.7))+smoothstep(.35,.1,r);c=vec4(vec3(1.,.82,.5),s*vK.y);}
 if(c.a<.01)discard;o=vec4(c.rgb*c.a,c.a);}`;
// --- taches de sang peintes dans la carte du sol ---
const VS_SPLAT=`#version 300 es
layout(location=5) in vec4 i0;out vec2 vU;flat out float vS;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q;vS=i0.w;gl_Position=vec4(i0.xy/42.+q*i0.z/42.,0.,1.);}`;
const FS_SPLAT=`#version 300 es
precision highp float;in vec2 vU;flat in float vS;uniform sampler2D uNoise;out vec4 o;
void main(){float r=length(vU),a=atan(vU.y,vU.x);float n=textureLod(uNoise,vec2(a*.35,vS*7.),0.).r;float k=smoothstep(1.,.35,r+(n-.5)*.9);o=vec4(k*(.35+.65*fract(vS*3.)),0,0,1);}`;
// le passage à l'écran (halos, rayons, œil, couleurs, sang sur l'objectif) est fait par le moteur commun : voir R.e dans 04-render.js
