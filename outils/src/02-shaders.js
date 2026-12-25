// ============================================================
// 4. SHADERS
// ============================================================
const SURF_IN=`
uniform sampler2DArray uDet;uniform sampler2D uNoise;uniform vec4 uMat[36];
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
 vec4 t=textureGrad(uDet,vec3(uv,m0.x),ux,uy);
 float ao=vC.a*mix(1.,.45+.55*t.z,min(m1.x,1.)*.7),ro=m0.z,me=m0.w;
#ifndef LOWQ
 vec3 p1=dFdx(vW),p2=dFdy(vW),b=cross(p2,N),a=cross(N,p1);
 vec3 T=b*ux.x+a*uy.x,B=b*ux.y+a*uy.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
 vec2 tn=(t.xy*2.-1.)*m1.x;N=normalize(N+(T*tn.x+B*tn.y)*iv);
#endif
 vec3 alb=vC.rgb*vC.rgb*mix(vec3(1),vT,m1.y)*(.30+1.05*t.w);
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
 if(vM==17){float g=smoothstep(.45,.75,nz.r*.6+nz.g*.5+.12*sin(uCam.w*1.7+vR.x*3.));em=vec3(2.2,.5,.07)*g*(1.-ao*.3);alb*=.25;}
 if(vM==16||vM==14||vM==15){float sn=uGnd.w*smoothstep(.35,.75,N.y+(nz.g-.5)*.5);alb=mix(alb,vec3(.62,.66,.72),sn);ro=mix(ro,.8,sn);}
 // sang
 float bn=nz.r*.45+nf.g*.35+nf.r*.20,bm=smoothstep(.0,.075,vI.x-bn*.92+.03),bw=smoothstep(.0,.30,vI.x-bn*.92+.16);
 alb*=mix(vec3(1),vec3(.62,.30,.27),bw*.8);alb=mix(alb,mix(vec3(.050,.0035,.0025),vec3(.024,.0035,.0025),nf.b),bm*.93);ro=mix(ro,.34,bm*.8);me*=1.-bm;
 float sh=shadow(vW,normalize(vN));
 vec3 c=lit(vW,N,alb,ro,me,ao,sh,m1.z)+em+(alb*(1.-me*.45)+me*.18)*fireL(vW,N)*ao;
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
const VS_SKIN_SH=HEAD+SKIN_FN+`void main(){vec3 w,n;skin(aP,aN.xyz,w,n);gl_Position=uSVP*vec4(w,1.);}`;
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
const VS_RIGID_SH=HEAD+RIGID_IN+`void main(){gl_Position=uSVP*vec4(wpos(aP),1.);}`;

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
const FS_TERR=HEAD+LIGHT+`uniform sampler2D uNoise,uBlood;uniform sampler2DArray uDet;in vec3 vW;in vec3 vN;out vec4 o;
${GMASK}
void main(){
 vec2 p=vW.xz;vec4 m=gmask(p);float dist=length(uCam.xyz-vW);
 vec4 d1=texture(uDet,vec3(p*.42,8.)),d2=texture(uDet,vec3(p.yx*.093+.4,8.));
 vec4 nz=texture(uNoise,p*.31);
 float h=d1.z*.6+d2.z*.4;
 float pud=smoothstep(.25,.75,m.y+(.5-h)*.9)*step(.02,m.y);
 vec3 mudC=mix(vec3(.052,.036,.024),vec3(.115,.082,.054),d1.w*.6+d2.w*.4);
 vec4 mz=texture(uNoise,p*.0231+.17);vec3 grC=mix(vec3(.038,.050,.018),vec3(.150,.118,.050),clamp(nz.g*.45+m.w*.35+(mz.r-.5)*.9+.12,0.,1.))*(.50+.75*d1.w);
 float mud=smoothstep(.2,.8,m.x+(h-.5)*.7);
 vec3 alb=mix(grC,mudC,mud);
 float ro=mix(.92,mix(.78,.42,uWind.w*smoothstep(.65,.3,h)),mud);
 vec3 N=normalize(vN);
 vec2 dn=((d1.xy*2.-1.)*mix(.55,.95,mud)+(d2.xy*2.-1.)*.6)*(1.-pud);
#ifndef LOWQ
 vec4 d3=texture(uDet,vec3(p*1.7,8.));dn+=(d3.xy*2.-1.)*.4*(1.-pud)*smoothstep(16.,3.,dist);
#endif
 float sn=smoothstep(.35,.65,m.z+(h-.5)*.55)*step(.01,m.z);
 alb=mix(alb,vec3(.66,.70,.76)*(.86+.2*d2.w),sn);ro=mix(ro,.72,sn);dn*=1.-sn*.55;
 float ao=mix(.55+.45*h,1.,max(pud,sn*.6));
 alb=mix(alb,vec3(.022,.018,.014),pud);ro=mix(ro,.07,pud);
 N=normalize(N+vec3(dn.x,0.,dn.y));
 if(pud>.3){float rp=uCam.w*.35;vec2 w=texture(uNoise,p*.35+vec2(rp*.12,rp*.05)).xy-.5;w+=(texture(uNoise,p*2.1+vec2(fract(uCam.w*3.7),fract(uCam.w*2.9))).xy-.5)*4.*uStorm.y*smoothstep(20.,7.,dist);N=normalize(N+vec3(w.x,0.,w.y)*.05);}
 // terre piétinée : mottes et ornières à moyenne distance
 {vec4 tr=texture(uNoise,p*.083+.6);float ru=smoothstep(.62,.80,tr.b)*mud*(1.-pud);alb*=1.-.38*ru;ao*=1.-.35*ru;N=normalize(N+vec3(tr.r-.5,0.,tr.g-.5)*.55*mud*(1.-pud));}
 // sang imbibé dans la boue
 vec2 bu=p/84.+.5;float bl=0.;
 if(max(abs(bu.x-.5),abs(bu.y-.5))<.5){bl=texture(uBlood,bu).r;
  bl=smoothstep(.16,.52,bl*(1.+.2*bl)+(nz.a*.35+nz.g*.65-.5)*.34*step(.02,bl));}
 alb=mix(alb,mix(vec3(.105,.006,.004),vec3(.034,.002,.0015),bl*.8),bl*.95);ro=mix(ro,.24,bl*.85);ao*=1.-.45*bl;N=normalize(mix(N,normalize(vN),bl*.45));
 float sh=shadow(vW,vec3(0,1,0));
 vec3 c=lit(vW,N,alb,ro,0.,ao,sh,0.)+(alb+pow(1.-ro,3.)*.10)*fireL(vW,N)*ao;
 o=vec4(tone(fogIt(c,vW)),0.);}`;

const VS_GRASS=HEAD+`layout(location=0) in vec3 aP;layout(location=5) in vec4 i0;uniform sampler2D uNoise;uniform vec4 uArea;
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
 vC.rgb=mix(vC.rgb,vec3(.6,.64,.7),m.z*t*.8);
 gl_Position=k<.02?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
const FS_GRASS=HEAD+LIGHT+`in vec3 vW;in vec3 vN;in vec4 vC;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(uCam.xyz-vW);float sh=shadow(vW,vec3(0,1,0));
 float nl=max(dot(N,uSun.xyz)*.6+.4,0.);
 vec3 c=vC.rgb*(uSunC.rgb*nl*sh+mix(uGnd.rgb,uSky.rgb,.75)*(.35+.65*vC.a));
 c+=vC.rgb*uSunC.rgb*pow(max(dot(-V,uSun.xyz),0.),3.)*1.5*vC.a*sh+vC.rgb*fireL(vW,vec3(0,1,0))*1.3; // transparence à contre-jour
 o=vec4(tone(fogIt(c,vW)),0.);}`;

const VS_FULL=HEAD+`out vec2 vU;out vec3 vD;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;vec4 q=vec4(p*2.-1.,1.,1.);
 vec4 a=uIVP*vec4(q.xy,1.,1.);vD=a.xyz/a.w-uCam.xyz;gl_Position=vec4(q.xy,1.,1.);}`;
const FS_SKY=HEAD+LIGHT+`uniform sampler2D uNoise;in vec2 vU;in vec3 vD;out vec4 o;
void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float s=max(dot(d,uSun.xyz),0.);
 float y=max(d.y,0.)+.20;vec2 u=d.xz/y;
 float t=uCam.w*.0016;
 float n=texture(uNoise,u*.055+t).r*.56+texture(uNoise,u*.17-t*1.7+.3).g*.30+texture(uNoise,u*.52+t*2.).g*.19;
 float cv=uZen.w,k=smoothstep(cv,cv+.30,n)*smoothstep(-.01,.12,d.y);
 float th=smoothstep(cv+.08,cv+.5,n);
 vec3 lit0=mix(uFogC.rgb*1.05,uSky.rgb*1.0,.5)+uSunC.rgb*(.045+.27*pow(s,3.)+.45*pow(s,16.))+vec3(.75,.85,1.1)*uStorm.x*smoothstep(.35,.75,texture(uNoise,u*.03+uStorm.x*.1).g)*1.6;
 vec3 dark=mix(uZen.rgb,uFogC.rgb,.45)*.62;
 vec3 cl=mix(lit0,dark,th*(1.-.35*pow(s,4.)));
 c=mix(c,cl,k*.93);
 float disc=smoothstep(.9991,.9996,s)*(1.-k*.8);c+=uSunC.rgb*disc*5.;
 if(uSunC.r<1.2){vec2 q=floor(d.xz/y*70.);float st=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);c+=vec3(.5,.6,.8)*step(.9965,st)*(1.-k)*smoothstep(.1,.4,d.y)*.7;}
 vec3 q=tone(c);o=vec4(q,clamp(dot(q,vec3(.33))*1.15-.15,0.,1.));}`;

const VS_MOUNT=HEAD+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;out vec3 vW,vN;void main(){vW=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.9999);}`;
const FS_MOUNT=HEAD+LIGHT+`uniform sampler2D uNoise;in vec3 vW;in vec3 vN;out vec4 o;
void main(){vec4 a=texture(uNoise,vW.xz*.006+vW.y*.004),b=texture(uNoise,vec2(vW.x+vW.z,vW.y)*.021);
 vec4 e=texture(uNoise,vec2(vW.x*.9-vW.z,vW.y*1.6)*.052);vec3 N=normalize(normalize(vN)+vec3(a.r-.5,0.,b.g-.5)*.65+vec3(e.r-.5,0.,e.g-.5)*.55);
 float sn=smoothstep(.40,.62,normalize(vN).y+(vW.y-70.)*.0034+(b.b-.5)*.30+(e.b-.5)*.34-.03);
 vec3 rock=mix(vec3(.035,.038,.042),vec3(.12,.11,.105),b.r);
 rock=mix(rock,vec3(.022,.034,.022),smoothstep(46.,12.,vW.y+a.g*24.)*.9);
 vec3 alb=mix(rock,vec3(.74,.79,.87),sn);
 float nl=max(dot(N,uSun.xyz),0.);
 vec3 c=alb*(uSunC.rgb*nl+mix(uGnd.rgb,uSky.rgb,N.y*.5+.5));
 o=vec4(tone(fogIt(c,vW)),0.);}`;
const VS_WATER=HEAD+`layout(location=0) in vec2 aP;out vec3 vW;void main(){vW=vec3(aP.x,-1.15,aP.y);gl_Position=uVP*vec4(vW,1.);}`;
const FS_WATER=HEAD+LIGHT+`uniform sampler2D uNoise;in vec3 vW;out vec4 o;
void main(){vec2 p=vW.xz;float t=uCam.w;float L=length(uCam.xyz-vW);
 vec2 n=(texture(uNoise,p*.045+vec2(t*.011,t*.006)).rg+texture(uNoise,p*.13-vec2(t*.021,-t*.012)).gr-1.)*mix(.32,.07,smoothstep(20.,240.,L));
 vec3 N=normalize(vec3(n.x,1.,n.y)),V=normalize(uCam.xyz-vW),R=reflect(-V,N);R.y=abs(R.y);
 float f=.03+.97*pow(1.-max(dot(N,V),0.),5.);
 float dep=clamp(-1.15-hgt(p),0.,3.);
 vec3 c=mix(vec3(.012,.03,.034),vec3(.04,.045,.035),exp(-dep*1.4))*(uSky.rgb+uSunC.rgb*.2);
 c=mix(c,skyCol(R),f);
 float s=max(dot(R,uSun.xyz),0.);c+=uSunC.rgb*(pow(s,320.)*7.+pow(s,60.)*.35);
 float fo=smoothstep(.42,.0,dep+(texture(uNoise,p*.2+t*.02).r-.5)*.5+.12*sin(t*.8+p.y*.2));c=mix(c,(uSky.rgb+uSunC.rgb*.5)*.7,fo*.65);
 o=vec4(tone(fogIt(c,vW)),0.);}`;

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
 else if(t==3){float a=smoothstep(1.,.2,r)*(1.-l);c=vec4(vec3(3.2,1.7,.55)*a,0.);}
 else if(t==4){float w=abs(vU.x)-(vU.y*.5+.5)*.80,tr=smoothstep(.10,.0,w)*step(vU.y,.85),in1=smoothstep(.10,.0,w+.24)*step(vU.y,.64);c=vec4(mix(vec3(.05,.0,.0),vec3(.95,.13,.07),in1),tr*vK.y);}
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
 if(sm){p.y+=l*30.+2.;p.xz+=uWind.xz*uWind.y*l*l*26.+vec2(sin(i1.y*40.),cos(i1.y*31.))*l*2.;s*=1.1+l*4.8;}
 else{p.y+=l*2.6*i1.z;p.x+=sin(uCam.w*3.+i1.y*30.)*.25*l;s*=1.1-l*.55;}
 vec3 V=normalize(uCam.xyz-p);V.y=0.;V=normalize(V);vec3 R=normalize(cross(vec3(0,1,0),V));
 vU=q;vK=vec3(sm?1.:0.,l,i1.y);vW=p+(R*q.x+vec3(0,1,0)*q.y*(sm?1.:1.7))*s;gl_Position=uVP*vec4(vW,1.);}`;
const FS_FIRE=HEAD+LIGHT+`uniform sampler2D uNoise;in vec2 vU;flat in vec3 vK;in vec3 vW;out vec4 o;
void main(){float r=length(vU),l=vK.y;vec2 u=vU*.16+vK.z*7.;
 if(vK.x>1.5){vec4 n=texture(uNoise,vU*vec2(.24,.10)+vK.z*5.+vec2(uCam.w*.006,uCam.w*.003));float a=smoothstep(1.,.0,r+(n.r-.5)*.9)*smoothstep(1.,.6,r)*l*smoothstep(-.9,-.2,vU.y+n.g*.5)*.30;if(a<.004)discard;
  float s=max(dot(normalize(vW-uCam.xyz),uSun.xyz),0.);vec3 c=mix(uSky.rgb*.75,uFogC.rgb,.6)+uSunC.rgb*(.05+.30*pow(s,4.))+fireL(vW,vec3(0,1,0))*.35;o=vec4(tone(c)*a,a);return;}
 if(vK.x>.5){vec4 n=texture(uNoise,u+vec2(0.,-uCam.w*.012));float a=smoothstep(1.,.15,r+(n.r-.5)*1.15)*smoothstep(1.,.55,r)*smoothstep(0.,.08,l)*pow(1.-l,1.3)*.58;if(a<.004)discard;
  vec3 c=mix(vec3(.045,.040,.038),uFogC.rgb*.55,l)*(.6+.8*n.g)+vec3(1.3,.38,.07)*uGlow.w*.35*pow(1.-l,7.)+uSunC.rgb*.02;o=vec4(tone(fogIt(c,vW))*a,a);}
 else{vec4 n=texture(uNoise,u*1.3+vec2(vK.z,-uCam.w*.75));float f=smoothstep(.95,.1,length(vU*vec2(1.25,.85)+vec2((n.r-.5)*.8,.18))+ (n.g-.5)*.9)*smoothstep(0.,.12,l)*(1.-l);
  vec3 c=mix(vec3(1.9,.34,.03),vec3(3.2,1.9,.6),f*f)*f*1.1;if(f<.01)discard;o=vec4(tone(c)*min(f*1.5,1.),0.);}}`;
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
const FS_WEA=HEAD+`in float vA;flat in int vT;out vec4 o;void main(){if(vT==2){vec3 c=uSky.rgb*1.2+uSunC.rgb*.25+vec3(.05);o=vec4(sqrt(c*uSunC.w)*.55*vA*2.2,vA*.22);return;}float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,r)*vA;if(a<.01)discard;
 o=vT==1?vec4(vec3(1.,.45,.12)*a,0.):vec4((uSky.rgb*.9+uSunC.rgb*.25)*a,a*.9);}`;
// --- traînée d'arme ---
const VS_TRAIL=HEAD+`layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;out vec4 vC;void main(){vC=aC;gl_Position=uVP*vec4(aP.xyz,1.);}`;
const FS_TRAIL=`#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){o=vec4(vC.rgb*vC.a,vC.a*.35);}`;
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
// --- post-traitement ---
const POST=`#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uTex,uTexB,uTexC;uniform vec4 uP,uQ,uR,uS;uniform sampler2D uNoise;
`;
const VS_POST=`#version 300 es
out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS_DOWN=POST+`void main(){vec2 u=vU*uP.xy,t=uP.zw;vec4 c=vec4(0);
 c+=texture(uTex,u+t*vec2(-1,-1));c+=texture(uTex,u+t*vec2(1,-1));c+=texture(uTex,u+t*vec2(-1,1));c+=texture(uTex,u+t*vec2(1,1));c*=.25;
 vec3 b=max(c.rgb-.66,0.)*1.6;o=vec4(b,c.a);}`;
const FS_BLUR=POST+`void main(){vec2 t=uP.xy;vec4 c=texture(uTex,vU)*.227;c+=(texture(uTex,vU+t*1.385)+texture(uTex,vU-t*1.385))*.316;c+=(texture(uTex,vU+t*3.231)+texture(uTex,vU-t*3.231))*.0703;o=c;}`;
const FS_RAYS=POST+`void main(){vec2 d=(uP.xy-vU)*.052;vec2 u=vU;float s=0.,w=1.,a=0.;
 u+=d*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
 for(int i=0;i<16;i++){s+=texture(uTex,u).a*w;a+=w;w*=.93;u+=d;}o=vec4(s/a*uP.z);}`;
const FS_FINAL=POST+`
void main(){vec2 c=vU-.5;float r2=dot(c,c);
 vec2 u=vU;vec3 s;
 float ch=uQ.x*.010+uQ.y*.012; // ralenti / choc : dispersion sur les bords
 if(ch>.0005){vec2 k=c*r2*ch*4.;s=vec3(texture(uTex,(u-k)*uP.xy).r,texture(uTex,u*uP.xy).g,texture(uTex,(u+k)*uP.xy).b);
  if(uQ.x>.05){vec3 b=vec3(0);for(int i=1;i<5;i++)b+=texture(uTex,(u-c*r2*float(i)*.035*uQ.x)*uP.xy).rgb;s=mix(s,b*.25,smoothstep(.04,.22,r2)*uQ.x);}}
 else s=texture(uTex,u*uP.xy).rgb;
#ifdef BLOOM
 s+=texture(uTexB,u).rgb*.75;s+=uR.rgb*texture(uTexC,u).r;
#endif
 float l=dot(s,vec3(.3,.59,.11));
 s=mix(vec3(l),s,mix(1.04,.52,uQ.x));s=mix(s,s*vec3(.82,.96,1.12),uQ.x*.6);
 s=s*s*(3.-2.*s)*.42+s*.58;                       // contraste cinéma
 s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,.93);s=mix(s,s*vec3(1.04,1.,.94)+vec3(.0,.004,.012),.7);
 s*=1.-smoothstep(.13,.60,r2)*(.68+.2*uQ.x);
 // furie : l'image se resserre, les couleurs se durcissent, les bords palpitent
 if(uS.y>.01){float g=smoothstep(.05,.40,r2)*uS.y;s=mix(s,s*vec3(.98,.46,.34),g*.72);s=mix(s,s*s*(3.-2.*s),uS.y*.22);s*=1.+.10*uS.y;s*=1.-.34*g*smoothstep(.12,.46,r2);}
 s=mix(s,vec3(.20,.008,.004)*(.25+l),smoothstep(.16,.50,r2)*uQ.y*.85); // blessure
 // sang et boue projetés sur l'objectif
 if(uS.x>.01){vec2 a=vU*vec2(2.1,1.05)+uS.w*.37;vec4 n=texture(uNoise,a),m=texture(uNoise,a*3.3+.4);float e=smoothstep(.06,.42,r2);float k=smoothstep(.735,.775,n.g*.56+m.r*.40+e*.22-(1.-uS.x)*.30);
  float th=smoothstep(.76,.86,n.g*.56+m.r*.40+e*.22);s=mix(s,(s*vec3(.50,.045,.035)+vec3(.050,.002,.001))*(1.-.45*th),k*.86);}
 s+=(fract(sin(dot(gl_FragCoord.xy+uQ.w,vec2(12.98,78.23)))*43758.5)-.5)*.022;
 s*=uQ.z;o=vec4(s,1.);}`;
