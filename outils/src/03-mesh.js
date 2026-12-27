// ============================================================
// 5. MAILLAGES : squelette, rochers et objets
// ============================================================
const BN={hip:0,spi:1,che:2,nec:3,hea:4,clL:5,uaL:6,faL:7,haL:8,clR:9,uaR:10,faR:11,haR:12,thL:13,shL:14,foL:15,thR:16,shR:17,foR:18,ca1:19,ca2:20,twL:21,twR:22}; // twL, twR : bas de l'avant-bras, qui tourne avec la main
const NB=23;
// articulations au repos (mètres) : la droite du personnage est du côté -X
const L1=.29,L2=.32,T1=.43,T2=.415,AD=[.77,-.638];
const REST=(()=>{const J=new Float32Array(51),s=(i,x,y,z)=>{J[i*3]=x;J[i*3+1]=y;J[i*3+2]=z};
  s(0,0,.96,0);s(1,0,1.09,0);s(2,0,1.29,0);s(3,0,1.53,-.01);s(4,0,1.62,.005);
  for(const k of[1,-1]){const a=k>0?5:8,l=k>0?11:14;
    s(a,k*.185,1.45,-.01);s(a+1,k*(.185+AD[0]*L1),1.45+AD[1]*L1,-.01);s(a+2,k*(.185+AD[0]*(L1+L2)),1.45+AD[1]*(L1+L2),-.01);
    s(l,k*.095,.92,0);s(l+1,k*.1,.49,.012);s(l+2,k*.105,.075,-.008)}
  return J})();

// --- bruit des rochers ---
const sn3=(x,y,z)=>sin(x)*sin(y+1.3)*sin(z+2.1);
// Extraction de surface (surface nets), puis projection exacte sur la forme
function polygonize(f,lo,hi,h){
  const nx=ceil((hi[0]-lo[0])/h)+2,ny=ceil((hi[1]-lo[1])/h)+2,nz=ceil((hi[2]-lo[2])/h)+2,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  const B=6;for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){
    const c=f(lo[0]+(i0+B/2)*h,lo[1]+(j0+B/2)*h,lo[2]+(k0+B/2)*h),far=abs(c)>B*h*1.25;
    for(let k=k0;k<min(k0+B,nz);k++)for(let j=j0;j<min(j0+B,ny);j++)for(let i=i0;i<min(i0+B,nx);i++)
      D[id(i,j,k)]=far?c:f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)}
  const V=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],q=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;for(let c=0;c<8;c++){q[c]=D[id(i+(c&1),j+(c>>1&1),k+(c>>2))];if(q[c]<0)m|=1<<c}
    if(!m||m===255)continue;
    let x=0,y=0,z=0,n=0;for(const[a,b]of E)if((m>>a&1)!==(m>>b&1)){const t=q[a]/(q[a]-q[b]);
      x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
    V[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h)}
  const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[id(i,j,k)]<0;
    if(a!==D[id(i+1,j,k)]<0)quad(V[id(i,j-1,k-1)],V[id(i,j,k-1)],V[id(i,j,k)],V[id(i,j-1,k)],a);
    if(a!==D[id(i,j+1,k)]<0)quad(V[id(i-1,j,k-1)],V[id(i-1,j,k)],V[id(i,j,k)],V[id(i,j,k-1)],a);
    if(a!==D[id(i,j,k+1)]<0)quad(V[id(i-1,j-1,k)],V[id(i,j-1,k)],V[id(i,j,k)],V[id(i-1,j,k)],a)}
  const N=[],e=h*.35;
  for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2],gx,gy,gz;
    for(let s=0;s<3;s++){const d=f(x,y,z);gx=f(x+e,y,z)-f(x-e,y,z);gy=f(x,y+e,z)-f(x,y-e,z);gz=f(x,y,z+e)-f(x,y,z-e);
      const l=hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(s<2){const t=clamp(d*min(1,2*e/l),-h*.5,h*.5);x-=gx*t;y-=gy*t;z-=gz*t}}
    P[i]=x;P[i+1]=y;P[i+2]=z;N.push(gx,gy,gz)}
  return{P,N,I}}

const VSIZE=28;
class Geo{ // accumulateur de sommets, format commun à tout le moteur
  constructor(){this.P=[];this.N=[];this.C=[];this.B=[];this.W=[];this.I=[];this.F=[];this.X=null}
  get n(){return this.P.length/3}
  v(p,n,c,m,ao=1,w=0,b=null){let q=p,k=n;if(this.X){const x=this.X;q=[x[0]*p[0]+x[1]*p[1]+x[2]*p[2]+x[3],x[4]*p[0]+x[5]*p[1]+x[6]*p[2]+x[7],x[8]*p[0]+x[9]*p[1]+x[10]*p[2]+x[11]];
      k=[x[0]*n[0]+x[1]*n[1]+x[2]*n[2],x[4]*n[0]+x[5]*n[1]+x[6]*n[2],x[8]*n[0]+x[9]*n[1]+x[10]*n[2]]}
    const l=hypot(k[0],k[1],k[2])||1;this.P.push(q[0],q[1],q[2]);this.N.push(k[0]/l,k[1]/l,k[2]/l,ao);this.C.push(c[0],c[1],c[2],w);
    if(b)this.B.push(b[0],b[1],b[2],m),this.W.push(b[3],b[4],b[5],0);else this.B.push(0,0,0,m),this.W.push(1,0,0,0);return this.n-1}
  t(a,b,c){this.I.push(a,b,c)}
  q(a,b,c,d){this.I.push(a,b,c,a,c,d)}
  flat(ps,c,m,ao=1,w=0){const u=[ps[1][0]-ps[0][0],ps[1][1]-ps[0][1],ps[1][2]-ps[0][2]],k=ps[ps.length-1],v=[k[0]-ps[0][0],k[1]-ps[0][1],k[2]-ps[0][2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const i=ps.map(p=>this.v(p,n,c,m,ao,w));for(let j=1;j<i.length-1;j++)this.t(i[0],i[j],i[j+1])}
  box(c,s,col,m,ao=1){const[x,y,z]=c,[a,b,d]=s;const p=(i,j,k)=>[x+i*a,y+j*b,z+k*d];
    for(const f of[[p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],[p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],[p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],[p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)]])this.flat(f,col,m,ao)}
  // tube le long d'une liste [centre, rayon, couleur?]
  tube(rings,seg,col,m,ao=1,capEnds=true){let prev=null;const R=rings.length;
    for(let r=0;r<R;r++){const[c,ra]=rings[r],a=rings[max(r-1,0)][0],b=rings[min(r+1,R-1)][0];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=hypot(...d)||1;d=d.map(x=>x/l);
      const h=abs(d[1])>.9?[1,0,0]:[0,1,0];let u=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]];const k=hypot(...u);u=u.map(x=>x/k);
      const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],cur=[];
      for(let s=0;s<=seg;s++){const t=s/seg*TAU,x=cos(t),y=sin(t),n=[u[0]*x+v[0]*y,u[1]*x+v[1]*y,u[2]*x+v[2]*y];cur.push(this.v([c[0]+n[0]*ra,c[1]+n[1]*ra,c[2]+n[2]*ra],n,rings[r][2]||col,m,ao))}
      if(prev)for(let s=0;s<seg;s++)this.q(prev[s],prev[s+1],cur[s+1],cur[s]);
      if(capEnds&&(r===0||r===R-1)&&ra>.004){const s=r?1:-1,o=this.v(c,[d[0]*s,d[1]*s,d[2]*s],col,m,ao);const e=[];for(let i=0;i<=seg;i++)e.push(this.v(this.X?[c[0]+(u[0]*cos(i/seg*TAU)+v[0]*sin(i/seg*TAU))*ra,c[1]+(u[1]*cos(i/seg*TAU)+v[1]*sin(i/seg*TAU))*ra,c[2]+(u[2]*cos(i/seg*TAU)+v[2]*sin(i/seg*TAU))*ra]:this.P.slice(cur[i]*3,cur[i]*3+3),[d[0]*s,d[1]*s,d[2]*s],col,m,ao));
        for(let i=0;i<seg;i++)s>0?this.t(o,e[i],e[i+1]):this.t(o,e[i+1],e[i])}
      prev=cur}}
  // lame plate : contour (z,y), épaisseur selon une fonction
  blade(poly,th,col,m){const n=poly.length;let cz=0,cy=0;for(const p of poly){cz+=p[0]/n;cy+=p[1]/n}
    for(const s of[1,-1]){const c=this.v([s*th(cz,cy),cy,cz],[s,0,0],col,m);const ids=poly.map(p=>{const t=th(p[0],p[1]),dz=p[0]-cz,dy=p[1]-cy,l=hypot(dz,dy);return this.v([s*t,p[1],p[0]],[s,dy/l*.35,dz/l*.35],col,m)});
      for(let i=0;i<n;i++){const j=(i+1)%n;s>0?this.t(c,ids[j],ids[i]):this.t(c,ids[i],ids[j])}}
    for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],ta=th(...a),tb=th(...b);if(max(ta,tb)<.0022)continue;this.flat([[ta,a[1],a[0]],[tb,b[1],b[0]],[-tb,b[1],b[0]],[-ta,a[1],a[0]]].reverse(),col,m)}}
  upload(){const n=this.n,buf=new ArrayBuffer(n*VSIZE),f=new Float32Array(buf),s=new Int8Array(buf),u=new Uint8Array(buf);
    for(let i=0;i<n;i++){const o=i*VSIZE;f[o/4]=this.P[i*3];f[o/4+1]=this.P[i*3+1];f[o/4+2]=this.P[i*3+2];
      for(let k=0;k<4;k++){s[o+12+k]=round(clamp(this.N[i*4+k],-1,1)*127);u[o+16+k]=clamp(this.C[i*4+k])*255;u[o+20+k]=this.B[i*4+k];u[o+24+k]=clamp(this.W[i*4+k])*255}}
    const all=this.I.concat(this.F),vao=gl.createVertexArray();gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,VSIZE,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,VSIZE,12);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,VSIZE,16);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,VSIZE,20);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,VSIZE,24);
    for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());const big=n>65535,ia=big?new Uint32Array(all):new Uint16Array(all);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ia,gl.STATIC_DRAW);gl.bindVertexArray(null);
    return{vao,n:all.length,it:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,is:big?4:2,f0:this.I.length,fn:this.F.length,verts:n}}
}

// ============================================================
// 6. GUERRIERS : modèles préparés par outils/atelier/hommes ; même ordre que FAITS dans hommes.py ; cape : flotte au vent
// ============================================================
const ARCH=[{name:'joueur',cape:1},{name:'pillard'},{name:'huscarl',cape:1},{name:'berserker'},{name:'jarl',cape:1}];
// ============================================================
// 7. DÉCOR, armes plantées ou tombées au loin
// ============================================================
const WOODC=[.46,.33,.21],IRONC=[.62,.64,.67],EDGE=[.85,.87,.90];
function weaponGeos(){const R={};
  const wrap=(G,y0,y1,r,n=5)=>{for(let i=0;i<n;i++){const y=lerp(y0,y1,(i+.5)/n),h=(y1-y0)/n*.46;G.tube([[[0,y-h,0],r],[[0,y,0],r*1.12],[[0,y+h,0],r]],8,[.24,.15,.09],MAT.LEATHER,.9,false)}};
  {const G=new Geo(); // hache barbue
   G.tube([[[0,-.24,-.012],.0165],[[0,-.22,-.012],.019],[[0,-.05,.0],.0165],[[0,.2,.006],.016],[[0,.42,0],.0165],[[0,.55,-.004],.0145],[[0,.565,-.004],.010]],9,WOODC,MAT.WOOD);wrap(G,-.17,.06,.0185);
   const th=z=>lerp(.017,.0012,smooth(.0,.15,z));
   G.blade([[-.030,.445],[-.026,.400],[.020,.408],[.060,.395],[.092,.345],[.112,.290],[.135,.300],[.152,.355],[.160,.420],[.158,.480],[.146,.535],[.128,.560],[.085,.520],[.045,.500],[.015,.498],[-.028,.494]],th,IRONC,MAT.IRON);
   G.tube([[[0,.395,-.002],.023],[[0,.50,-.002],.023]],8,IRONC,MAT.IRON);R.axe=G}
  {const G=new Geo(); // lance
   G.tube([[[0,-.85,0],.012],[[0,-.4,0],.0155],[[0,.4,0],.0155],[[0,.92,0],.0135]],8,WOODC,MAT.WOOD);wrap(G,-.10,.12,.0168,5);
   G.tube([[[0,.86,0],.0165],[[0,.99,0],.012]],8,IRONC,MAT.IRON);
   const th=z=>lerp(.0075,.0012,clamp(abs(z)/.036));
   for(const s of[1])G.blade([[0,1.34],[-.016,1.26],[-.033,1.15],[-.036,1.09],[-.022,1.02],[-.008,.97],[.008,.97],[.022,1.02],[.036,1.09],[.033,1.15],[.016,1.26]].reverse(),th,IRONC,MAT.IRON);R.spear=G}
  {const G=new Geo(); // hache danoise à deux mains
   G.tube([[[0,-.48,0],.0175],[[0,-.1,0],.0185],[[0,.5,0],.018],[[0,.90,0],.0165],[[0,.93,0],.012]],9,[.32,.22,.14],MAT.WOOD);wrap(G,-.14,.12,.021,5);wrap(G,.28,.46,.0205,4);
   const th=z=>lerp(.019,.0012,smooth(0,.21,z));
   G.blade([[-.034,.80],[-.030,.755],[.03,.765],[.095,.735],[.150,.665],[.172,.600],[.196,.625],[.216,.700],[.222,.790],[.214,.880],[.194,.955],[.172,.985],[.148,.920],[.095,.850],[.03,.825],[-.032,.842]],th,[.50,.52,.56],MAT.IRON);
   G.tube([[[0,.745,-.002],.027],[[0,.855,-.002],.027]],8,[.7,.55,.3],MAT.GOLD);R.dane=G}
  {const G=new Geo(); // épée
   G.tube([[[0,-.075,0],.0145],[[0,.075,0],.014]],8,[.22,.14,.09],MAT.LEATHER);wrap(G,-.07,.07,.0145,6);
   G.box([0,.092,0],[.014,.014,.052],IRONC,MAT.IRON);G.tube([[[0,-.105,-.034],.008],[[0,-.110,-.02],.019],[[0,-.114,0],.024],[[0,-.110,.02],.019],[[0,-.105,.034],.008]],8,[.75,.58,.3],MAT.GOLD);
   const th=(z,y)=>lerp(.0055,.0010,clamp(abs(z)/.026));
   G.blade([[0,.90],[-.014,.865],[-.024,.76],[-.0275,.40],[-.028,.105],[.028,.105],[.0275,.40],[.024,.76],[.014,.865]].reverse(),th,[.74,.76,.80],MAT.IRON);R.sword=G}
  {const G=new Geo(),S=30,ring=[[.0,.03],[.12,.030],[.24,.022],[.36,.008],[.425,-.006]]; // bouclier rond : z = face avant
   for(const sd of[1,-1]){let pv=null;for(const[r,z]of ring){const cur=[];for(let i=0;i<=S;i++){const a=i/S*TAU;cur.push(G.v([cos(a)*r,sin(a)*r,z+(sd>0?.007:-.007)],[cos(a)*r*.25*sd,sin(a)*r*.25*sd,sd],sd>0?[.9,.9,.9]:[.44,.32,.21],sd>0?MAT.SHIELD:MAT.WOOD,sd>0?1:.7))}
      if(pv)for(let i=0;i<S;i++)sd>0?G.q(pv[i],cur[i],cur[i+1],pv[i+1]):G.q(pv[i],pv[i+1],cur[i+1],cur[i]);pv=cur}}
   {let pv=null;for(let i=0;i<=S;i++){const a=i/S*TAU,c=cos(a),s=sin(a),cur=[];for(const[r,z,nr,nz]of[[.408,.012,-.4,1],[.434,.008,.7,.7],[.440,-.006,1,0],[.434,-.020,.7,-.7],[.408,-.022,-.4,-1]])cur.push(G.v([c*r,s*r,z],[c*nr,s*nr,nz],[.36,.30,.24],MAT.IRON));
      if(pv)for(let k=0;k<4;k++)G.q(pv[k],pv[k+1],cur[k+1],cur[k]);pv=cur}}
   {let pv=null;for(const[r,z,nr,nz]of[[.102,.034,.2,1],[.098,.042,.4,.9],[.078,.044,.7,.6],[.074,.066,.9,.4],[.055,.092,.7,.7],[.025,.106,.3,1],[0,.109,0,1]]){const cur=[];for(let i=0;i<=16;i++){const a=i/16*TAU;cur.push(G.v([cos(a)*r,sin(a)*r,z],[cos(a)*nr,sin(a)*nr,nz],[.60,.61,.63],MAT.IRON,r>.09?.7:1))}
      if(pv)for(let i=0;i<16;i++)G.q(pv[i],pv[i+1],cur[i+1],cur[i]);pv=cur}}
   for(let i=0;i<8;i++){const a=i/8*TAU+.2;G.tube([[[cos(a)*.385,sin(a)*.385,.010],.012],[[cos(a)*.385,sin(a)*.385,.020],.008]],6,IRONC,MAT.IRON)}
   G.box([0,0,-.024],[.24,.020,.012],[.36,.25,.16],MAT.WOOD,.8);R.shield=G}
  {const G=new Geo(),S=14;for(const sd of[1,-1]){const c=G.v([0,0,sd>0?.10:-.01],[0,0,sd],[.7,.7,.7],sd>0?MAT.IRON:MAT.WOOD),m=[],e=[];for(let i=0;i<=S;i++){const a=i/S*TAU,x=cos(a),y=sin(a);m.push(G.v([x*.1,y*.1,sd>0?.03:-.01],[x*.5,y*.5,sd],sd>0?[.9,.9,.9]:[.44,.32,.21],sd>0?MAT.SHIELD:MAT.WOOD));e.push(G.v([x*.435,y*.435,0],[x*.3,y*.3,sd],sd>0?[.9,.9,.9]:[.44,.32,.21],sd>0?MAT.SHIELD:MAT.WOOD))}
    for(let i=0;i<S;i++)if(sd>0){G.t(c,m[i],m[i+1]);G.q(m[i],e[i],e[i+1],m[i+1])}else{G.t(c,m[i+1],m[i]);G.q(m[i],m[i+1],e[i+1],e[i])}}R.shieldL=G}
  {const G=new Geo();G.tube([[[0,-.40,0],.0048],[[0,.36,0],.0045]],5,[.55,.42,.28],MAT.WOOD);G.tube([[[0,.35,0],.009],[[0,.43,0],.001]],5,IRONC,MAT.IRON);
   for(let i=0;i<3;i++){const a=i/3*TAU,c=cos(a)*.024,s=sin(a)*.024;for(const f of[1,-1])G.flat(f>0?[[0,-.39,0],[c,-.38,s],[c,-.28,s],[0,-.25,0]]:[[0,-.25,0],[c,-.28,s],[c,-.38,s],[0,-.39,0]],[.75,.72,.66],MAT.CLOTH2)}R.arrow=G}
  return R}

function scenery(){ // décor fixe, fusionné en deux maillages (proche = ombres portées)
  const R=RNG(77),r=(a,b)=>a+R()*(b-a),near=new Geo(),far=new Geo();
  const place=(G,x,z,ry=0,s=1,dy=0,tilt=0)=>{const c=cos(ry),n=sin(ry),a=cos(tilt),b=sin(tilt);G.X=[c*s,n*b*s,n*a*s,x,0,a*s,-b*s,ground(x,z)+dy,-n*s,c*b*s,c*a*s,z]};
  // rochers
  const rock=(G,x,z,s,seed)=>{const Rr=RNG(seed),o=[Rr()*9,Rr()*9,Rr()*9],g=polygonize((a,b,c)=>{const l=hypot(a,b*1.45,c);return(l-1+.24*sn3(a*2.1+o[0],b*2.3+o[1],c*2.2+o[2])+.13*sn3(a*4.7+o[1],b*4.4,c*4.9+o[0])+.05*sn3(a*11,b*11+o[2],c*11))*.6},[-1.4,-1,-1.4],[1.4,1.1,1.4],s>.9?.17:.24);
    place(G,x,z,Rr()*6,s,s*.12);const b=G.n;for(let i=0;i<g.P.length;i+=3)G.v([g.P[i],g.P[i+1],g.P[i+2]],[g.N[i],g.N[i+1],g.N[i+2]],[.42,.41,.40],MAT.ROCK,clamp(.45+.6*(g.P[i+1]+.6)));for(const i of g.I)G.I.push(i+b);G.X=null};
  for(let i=0;i<13;i++){const a=r(0,TAU),d=r(30,44);rock(near,cos(a)*d,sin(a)*d,r(.4,1.5),i+3)}
  for(let i=0;i<9;i++){const a=r(0,TAU),d=r(8,28);rock(near,cos(a)*d,sin(a)*d,r(.16,.34),i+40)}
  // arbres morts
  const branch=(G,p,d,l,ra,n)=>{const e=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],m=[(p[0]+e[0])/2+r(-.06,.06)*l,(p[1]+e[1])/2+r(-.03,.03)*l,(p[2]+e[2])/2+r(-.06,.06)*l];
    G.tube([[p,ra],[m,ra*.82],[e,ra*.6]],n>2?9:5,[.27,.23,.20],MAT.BARK,1,false);if(!n)return;
    for(let i=0;i<(n>2?3:2+(R()>.5));i++){let q=[d[0]+r(-.75,.75),d[1]*.75+r(-.05,.45),d[2]+r(-.75,.75)];const k=hypot(...q);branch(G,i?[lerp(m[0],e[0],R()),lerp(m[1],e[1],R()),lerp(m[2],e[2],R())]:e,q.map(x=>x/k),l*r(.55,.8),ra*.58,n-1)}};
  for(const[x,z,h]of[[-21,24,2.3],[27,12,2.6],[24,-25,2.1],[-29,-14,2.4]]){place(near,x,z,r(0,6),1,-.15);branch(near,[0,0,0],[r(-.1,.1),1,r(-.1,.1)],h,.24,4);near.X=null}
  // sapins
  const pins=[],pine=(G,x,z,s)=>{pins.push(x,ground(x,z)-.35,z,s*.86,r(0,6),r(.82,1.12),r(.2,1),0)}; // dessinés à part (sapinGeo)
  for(let i=0;i<150;i++){const a=r(-1.15,1.15)+(R()>.5?0:-1.9),d=r(58,125),x=cos(a)*d,z=sin(a)*d;if(x<-20)continue;pine(far,x,z,r(1.1,2.3))}
  for(let i=0;i<70;i++)pine(far,r(-40,55),r(74,125),r(1.1,2.2));
  // palissade et pieux au nord
  const log=(G,x,z,h,lean,ry)=>{place(G,x,z,ry,1,-.3,lean);const c=[r(.27,.36),r(.21,.26),r(.15,.19)],k=r(.10,.15);G.tube([[[0,0,0],k],[[0,h,0],k*.94],[[0,h+.38,0],.012]],7,c,MAT.BARK,1,false);G.X=null};
  for(let i=0;i<92;i++){const x=-34+i*.62;if(x>-6&&x<5)continue;log(near,x+r(-.05,.05),47+3*sin(x*.05)+r(-.08,.08),r(2.7,3.3),r(-.04,.04),0)}
  for(let i=0;i<26;i++){const a=r(.35,PI-.35),d=r(36.5,41);log(near,cos(a)*d,sin(a)*d,r(1.3,1.9),-.75+r(-.12,.12),r(-.3,.3)+atan2(-cos(a),-sin(a))+PI)}
  // --- traces du combat : bûchers, chariots brisés, armes plantées, boucliers abandonnés ---
  const stamp=(G,S,x,z,ry,s,dy,tl,col=1)=>{const b=G.n;place(G,x,z,ry,s,dy,tl);for(let i=0;i<S.n;i++)G.v([S.P[i*3],S.P[i*3+1],S.P[i*3+2]],[S.N[i*4],S.N[i*4+1],S.N[i*4+2]],[S.C[i*4]*(col[0]||col),S.C[i*4+1]*(col[1]||col),S.C[i*4+2]*(col[2]||col)],S.B[i*4+3],S.N[i*4+3]);for(const i of S.I)G.I.push(i+b);G.X=null};
  const beam=(G,a,b,ra,c,m)=>G.tube([[a,ra],[b,ra*.85]],5,c,m,1,true);
  for(const[x,z,k]of CAMPS){place(near,x,z,r(0,6),k,0);for(let i=0;i<9;i++){const a=i/9*TAU+r(-.2,.2),h=r(.35,.75);beam(near,[cos(a)*r(.7,1),-.05,sin(a)*r(.7,1)],[cos(a+2.8)*.25,h,sin(a+2.8)*.25],r(.05,.085),[.20,.13,.10],MAT.EMBER)}near.X=null}
  const wheel=(G,x,y,z,ry,R0,tilt)=>{const q=[];for(let i=0;i<=14;i++){const a=i/14*TAU;q.push([[x+cos(a)*R0*cos(ry),y+sin(a)*R0*cos(tilt),z+cos(a)*R0*sin(ry)+sin(a)*R0*sin(tilt)],.045])}G.tube(q,5,[.27,.19,.13],MAT.WOOD,1,false);for(let i=0;i<4;i++){const a=i/4*PI,c=cos(a)*R0,s=sin(a)*R0;beam(G,[x+c*cos(ry),y+s*cos(tilt),z+c*sin(ry)+s*sin(tilt)],[x-c*cos(ry),y-s*cos(tilt),z-c*sin(ry)-s*sin(tilt)],.028,[.27,.19,.13],MAT.WOOD)}};
  for(const[x,z,ry]of[[-17,14,.6],[21,-12,2.1],[8,30,1.1]]){place(near,x,z,ry,1,-.08,.22);near.box([0,.62,0],[1.35,.045,.72],[.29,.21,.14],MAT.PLANK);for(const s of[1,-1]){near.box([0,.86,s*.70],[1.35,.20,.035],[.26,.19,.13],MAT.PLANK);beam(near,[1.3,.60,s*.45],[2.9,.18,s*.40],.05,[.28,.2,.14],MAT.WOOD)}wheel(near,-.2,.55,.92,0,.58,.12);near.X=null;place(near,x+1.6,z-1.4,ry+1,1,0);wheel(near,0,.06,0,0,.58,1.5);near.X=null}
  {const W=weaponGeos();for(let i=0;i<30;i++){const a=r(0,TAU),d=r(5,34),x=cos(a)*d,z=sin(a)*d,k=R();if(k<.42)stamp(near,W.spear,x,z,r(0,6),1,.62,r(-.55,.55)+PI,.62);else if(k<.62)stamp(near,W.arrow,x,z,r(0,6),1.05,.26,PI+r(-.6,.6),.8);else if(k<.85)stamp(near,W.shieldL,x,z,r(0,6),1,.05,-PI/2+r(-.18,.18),R()<.5?[.15,.045,.035]:[.05,.075,.10]);else stamp(near,W.sword,x,z,r(0,6),1,.62,PI+r(-.4,.4),.7)}
   for(let i=0;i<26;i++){const a=r(0,TAU),d=r(3,34);stamp(near,W.arrow,cos(a)*d,sin(a)*d,r(-.4,.4),1.05,.27,PI-.75+r(-.2,.2),.8)}}
  // maisons longues en flammes
  const house=(x,z,ry,L)=>{place(far,x,z,ry,1,-.3);const W=3.1,h=1.9,H=5.4,n=8;
    for(const s of[1,-1]){for(let i=0;i<n;i++){const a=lerp(-L,L,i/n),b=lerp(-L,L,(i+1)/n),sg=q=>H-.7*(1-(q/L)**2),wd=q=>W*(1-.18*(q/L)**2),burn=R()>.45,m=burn?MAT.EMBER:MAT.THATCH,c=burn?[.22,.15,.11]:[.42,.34,.23];
        if(R()<.16)continue;const p=[[s*wd(a)*1.12,h-.25,a],[s*wd(b)*1.12,h-.25,b],[0,sg(b),b],[0,sg(a),a]];far.flat(s>0?p.slice().reverse():p,c,m,.9);const d=p.map(([x,y,z])=>[x-s*.10,y-.13,z]);far.flat(s>0?d:d.slice().reverse(),[.12,.09,.07],MAT.EMBER,.6);const bo=[p[0],p[1],d[1],d[0]];far.flat(s>0?bo:bo.slice().reverse(),[.30,.24,.16],m,.7)}
      for(let i=0;i<n;i++){const a=lerp(-L,L,i/n),b=lerp(-L,L,(i+1)/n),wd=q=>s*W*(1-.18*(q/L)**2),p=[[wd(a),0,a],[wd(b),0,b],[wd(b),h,b],[wd(a),h,a]];far.flat(s>0?p.reverse():p,[.26,.19,.14],MAT.PLANK,.8)}}
    for(const e of[1,-1]){const w=W*.82,p=[[-w,0,e*L],[w,0,e*L],[w,h,e*L],[0,H-.7,e*L],[-w,h,e*L]];far.flat(e>0?p:p.reverse(),[.25,.18,.13],MAT.PLANK,.8);far.tube([[[-w*1.3,h-.8,e*(L+.1)],.12],[[w*.24,H+.9,e*(L+.12)],.09]],5,[.2,.14,.1],MAT.EMBER);far.tube([[[w*1.3,h-.8,e*(L+.1)],.12],[[-w*.24,H+.9,e*(L+.12)],.09]],5,[.2,.14,.1],MAT.EMBER)}far.X=null};
  house(56,30,.7,8);house(62,6,1.9,7);house(47,52,.2,7);house(74,24,1.2,8);
  // drakkars échoués
  const ship=(x,z,ry,sail)=>{const dy=-ground(x,z)-1.25;place(far,x,z,ry,1,dy);const L=10.5,U=26,S=7,g=[];
    const w=u=>2.15*pow(max(1-u*u,0),.62)+.05,kl=u=>.15+3.0*pow(abs(u),7),gw=u=>1.55+3.4*pow(abs(u),4.5);
    for(let i=0;i<=U;i++){const u=i/U*2-1;g.push([]);for(let s=0;s<=S*2;s++){const k=s/S-1,a=abs(k),y=lerp(kl(u),gw(u),pow(a,1.6)),x=sign(k)*w(u)*pow(a,.62);g[i].push([x,y,u*L*(1+.04*a)])}}
    for(let i=0;i<U;i++)for(let s=0;s<S*2;s++){const p=[g[i][s],g[i+1][s],g[i+1][s+1],g[i][s+1]],e=(s%2?.75:1),c=[.30*e,.20*e,.13*e];far.flat(p.slice().reverse(),c,MAT.WOOD,.9);far.flat(p,[.2,.14,.1],MAT.WOOD,.45)}
    for(const e of[1,-1]){const q=[];for(let i=0;i<=10;i++){const t=i/10,a=t*4.2;q.push([[0,gw(1)*.98+t*1.6-(t>.6?(t-.6)*1.7:0),e*(L*1.02+.55*sin(a)*(1-t*.3)+t*.25)],lerp(.22,.10,t)])}far.tube(q,7,[.26,.17,.11],MAT.WOOD);if(e>0)far.box([0,q[10][0][1]-.1,q[10][0][2]+.28],[.12,.13,.36],[.26,.17,.11],MAT.WOOD)}
    far.tube([[[0,.3,0],.15],[[0,8.8,0],.09]],7,[.3,.21,.14],MAT.WOOD);
    if(sail){far.tube([[[-3.6,7.9,.15],.07],[[3.6,7.9,.15],.07]],5,[.3,.21,.14],MAT.WOOD);const n=12,m=6;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=(a,b)=>{const u=a/n*2-1,v=b/m;return[u*3.5,lerp(7.85,2.7,v),.2+1.15*sin(v*PI*.8+.25)*(1-u*u*.35)]},c=i%4<2?[.50,.14,.10]:[.72,.66,.55],p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];far.flat(p.slice().reverse(),c,MAT.CLOTH2,1);far.flat(p,c.map(q=>q*.7),MAT.CLOTH2,.8)}}
    else far.tube([[[-.3,3.4,-3.6],.32],[[0,3.5,0],.36],[[.3,3.4,3.6],.32]],7,[.55,.48,.38],MAT.CLOTH2);
    for(let i=0;i<9;i++)for(const s of[1,-1]){const u=lerp(-.62,.62,i/8),X=s*(w(u)+.10),Y=gw(u)-.1,q=[],c=[[.5,.13,.1],[.62,.55,.40],[.14,.2,.28]][i%3];for(let k=0;k<12;k++){const a=k/12*TAU*s;q.push([X+.02*s,Y+sin(a)*.45,u*L+cos(a)*.45*-1])}far.flat(q,c,MAT.CLOTH2,1)}far.X=null};
  ship(-60,18,1.35,1);ship(-61,-6,1.62,0);ship(-60,-30,1.8,1);ship(-88,2,2.9,1);ship(-104,40,2.7,1);
  // étendards
  const flag=(G,x,z,c,ry)=>{place(G,x,z,ry,1,-.2);G.tube([[[0,0,0],.035],[[0,4.6,0],.026],[[0,4.85,0],.004]],6,[.35,.25,.16],MAT.WOOD);const n=9,m=5;
    for(const f of[1,-1]){const id=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,v=j/m,cut=1-.55*v*u;id.push(G.v([.04+u*1.35,4.45-v*1.05*cut-(u*.05),0],[0,0,f],(abs(u-.42)<.2&&abs(v-.42)<.22&&abs(u-.42)+abs(v-.42)<.28)||(i===0)?[.78,.72,.6]:c,MAT.BANNER,1,u*.5))}
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;f>0?G.q(id[a],id[a+1],id[b+1],id[b]):G.q(id[a],id[b],id[b+1],id[a+1])}}G.X=null};
  flag(near,-4,-31,[.20,.33,.46],.3);flag(near,9,-33,[.20,.33,.46],-.2);flag(near,3,35,[.42,.08,.06],.2);flag(near,-12,36,[.42,.08,.06],0);flag(near,19,33,[.10,.09,.09],.4);
  return{near,far,pins:new Float32Array(pins)}}
// conifère : branches pliées en toit, texture de vraies branches (repris de Roi du Bitume) ; NL : morceaux par branche
function sapinGeo(sd,etages,parEtage,NL){const r=RNG(sd),P=[],N=[],TA=[],U=[],I=[];const nor=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},pl=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  const som=(p,n,ao,t,f,u,v)=>{P.push(p[0],p[1],p[2]);N.push(n[0]*127,n[1]*127,n[2]*127,clamp(ao,.12,1)*127);TA.push(t[0]*127,t[1]*127,t[2]*127,f*127);U.push(u,v);return P.length/3-1};
  for(let e=0;e<etages;e++){const t=e/(etages-1),y=.85+6.55*(t*.42+(1-(1-t)**1.5)*.58),L=((1-t)**.86*2.1+.34)*(e<1?.86:1),n=max(4,round(parEtage*(1-t*.42)));
    for(let i=0;i<n;i++){const a=(i+r()*.6+e*.41)/n*TAU,l=L*(.66+r()*.50),la=min(l*.58,.80)+.12,ch=.36+(1-t)*.26+r()*.22,mo=lerp(.16,.70,t*t)+(r()-.5)*.18,D=[sin(a),0,cos(a)],X=[-cos(a),0,sin(a)],b=r()<.5?0:.5,g=[];
      for(let k=0;k<=NL;k++){const s=k/NL,av=l*(s*.97+.02),h=mo*l*s*.55-ch*l*s*s*1.15+(s>.99?.05*l:0),li=[];for(const x of[-1,0,1]){const pt=pl(pl([0,y+h-abs(x)*la*(.24+.16*s),0],D,av),X,la*.5*x),nn=nor(pl(pl([0,1,0],D,.42+.35*s),X,x*.38)),ao=lerp(.26,1,s**.8)*lerp(.66,1,t);li.push(som(pt,nn,ao,D,1,b+(x*.46+.5)*.5,s))}g.push(li)}
      for(let k=0;k<NL;k++)for(let x=0;x<2;x++){const p=g[k][x],q=g[k][x+1],u=g[k+1][x],w=g[k+1][x+1];I.push(p,q,u,q,w,u)}
      const f=[];for(let k=0;k<=NL;k++){const s=k/NL,p=g[k][1]*3,b0=[P[p],P[p+1],P[p+2]],nn=nor(pl([0,.55,0],D,.75)),h=la*.62*(.35+.65*sin(min(1,s*1.25+.12)*2.6)),ao=lerp(.24,.78,s);f.push([som(b0,nn,ao*1.1,D,1,b+.25,s),som([b0[0],b0[1]-h,b0[2]],nn,ao*.75,D,1,b+(i&1?.02:.48),s)])}for(let k=0;k<NL;k++)I.push(f[k][0],f[k][1],f[k+1][0],f[k][1],f[k+1][1],f[k+1][0])}}
  for(let i=0;i<4;i++){const a=i*PI/4+.3,X=[cos(a),0,-sin(a)],n=[sin(a)*.6,.8,cos(a)*.6],D=[0,1,0],b=i&1?.5:0,q=[];for(const[x,h]of[[-1,0],[1,0],[-1,1],[1,1]])q.push(som(pl([0,6.95+h*1.25,0],X,x*(h?.05:.17)),n,.95,D,1,b+(x*.46+.5)*.5,.42+h*.58));I.push(q[0],q[1],q[2],q[1],q[3],q[2])}
  {const n=8,b=[];for(let i=0;i<=n;i++){const a=i/n*TAU,D=[sin(a),.25,cos(a)];b.push([[.58,.95],[.34,3.1],[.10,5.4],[.03,7.4]].map(([q,y],k)=>som([D[0]*q,y,D[2]*q],D,.42+y*.06,D,-1,i&1?.05:.45,k&1?.92:.08)))}for(let i=0;i<n;i++)for(let k=0;k<3;k++)I.push(b[i][k],b[i+1][k],b[i][k+1],b[i+1][k],b[i+1][k+1],b[i][k+1])}
  {const n=7,b=[];for(let i=0;i<=n;i++){const a=i/n*TAU,D=[sin(a),0,cos(a)];b.push([som([D[0]*.19,-.8,D[2]*.19],D,.75,D,0,0,0),som([D[0]*.10,3.2,D[2]*.10],D,.25,D,0,0,0)])}for(let i=0;i<n;i++)I.push(b[i][0],b[i+1][0],b[i][1],b[i+1][0],b[i+1][1],b[i][1])}
  const t=(d,c=gl.ARRAY_BUFFER)=>{gl.bindBuffer(c,gl.createBuffer());gl.bufferData(c,d,gl.STATIC_DRAW)},vao=gl.createVertexArray();gl.bindVertexArray(vao);[[new Float32Array(P),3,gl.FLOAT],[new Int8Array(N),4,gl.BYTE],[new Int8Array(TA),4,gl.BYTE],[new Float32Array(U),2,gl.FLOAT]].forEach(([d,n,ty],i)=>{t(d);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,ty,ty===gl.BYTE,0,0)});t(new Uint16Array(I),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,n:I.length}}
function sapins(d,Q){const n=d.length/8,m=[1,2,3].map(s=>sapinGeo(s*31,Q.low?8:Q.douce?11:9,Q.low?5:6,Q.low?1:2));
  const inst=(vao,t)=>{const b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,t,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(5+i,1)}gl.bindVertexArray(null);return b};
  m.forEach((g,j)=>{const L=[];for(let i=j;i<n;i+=3)L.push(d.slice(i*8,i*8+8));for(const p of L)p[7]=j;g.L=L;g.nb=L.length;g.pr=0;g.T=new Float32Array(L.length*8);L.forEach((p,i)=>g.T.set(p,i*8));g.b=inst(g.vao,g.T)});
  // images des trois sapins, vues de face : couleur et densité ; pente et ombre propre
  const w=Q.low?768:1536,h=Q.low?448:896,f=gl.createFramebuffer(),T=[0,1].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGBA8,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);return t});
  const z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const U=useP(R.P.impF);bindT(UNITS.uBra,R.bra[0]);bindT(UNITS.uBraN,R.bra[1]);m.forEach((g,j)=>{gl.uniform1f(U.uK,j);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)});gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteRenderbuffer(z);for(const t of T){bindT(0,t);gl.generateMipmap(gl.TEXTURE_2D)}
  const vao=gl.createVertexArray(),I=new Float32Array(n*8);m.images={T,vao,I,b:inst(vao,I),nb:0};return m}
// lesquels sont proches (vrai volume), lesquels sont loin (image) ; refait quand la caméra a bougé
function triSapins(c){const S=R.pins,o=S.ou,D=R.Q.pins;if(o&&hypot(c.x-o[0],c.z-o[1])<1)return;S.ou=[c.x,c.z];const di=p=>(p[0]-c.x)**2+(p[2]-c.z)**2,loin=[];
  for(const g of S){g.L.sort((a,b)=>di(a)-di(b));g.pr=0;g.L.forEach((p,i)=>{g.T.set(p,i*8);if(di(p)<D*D)g.pr++;else loin.push(p)});gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.T)}
  loin.sort((a,b)=>di(a)-di(b));const m=S.images;loin.forEach((p,i)=>m.I.set(p,i*8));m.nb=loin.length;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.I)}

function terrainMesh(){const N=112,P=new Float32Array((N+1)*(N+1)*2),I=[];const m=t=>{const s=sign(t),a=abs(t);return s*(a*42+pow(a,4)*150)};
  for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++){P[k++]=m(i/N*2-1);P[k++]=m(j/N*2-1)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}
  return simpleVAO(P,2,new Uint16Array(I))}
function mountainMesh(fin){const A=fin?320:150,R=fin?30:16,nz=tileNoise(5),P=[],N=[],I=[],H=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=i/A*TAU,t=j/R,r=150*pow(6.2,t),u=i/A;
    const rg=1-abs(fbm(nz,u,t*.5,7,5)*2-1),b=fbm(nz,u+.3,t*.4,4,3);let gap=smooth(.16,.42,abs(wrap(a-PI)));gap=lerp(gap,1,smooth(.62,.95,t)*.75);
    const h=-6+(pow(rg,1.7)*150+b*75)*smooth(.02,.55,t)*lerp(.12,1,gap)*(.75+.5*t);H.push(h);P.push(cos(a)*r,h,sin(a)*r)}
  const w=A+1;for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const g=(a,b)=>{const q=(clamp(b,0,R)*w+(a+A)%A)*3;return[P[q],P[q+1],P[q+2]]},a=g(i-1,j),b=g(i+1,j),c=g(i,j-1),d=g(i,j+1),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[1]<0)n=n.map(x=>-x);const l=hypot(...n);N.push(n[0]/l,n[1]/l,n[2]/l)}
  for(let j=0;j<R;j++)for(let i=0;i<A;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const[l,d]of[[0,P],[1,N]]){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:I.length,it:gl.UNSIGNED_SHORT}}
function simpleVAO(P,sz,I){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,sz,gl.FLOAT,false,0,0);
  if(I){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{vao,n:I?I.length:P.length/sz,it:gl.UNSIGNED_SHORT}}
function grassMesh(count){ // touffes de brins, sans transparence
  const R=RNG(3),P=[],I=[];for(let b=0;b<5;b++){const o=(R()-.5)*.16,w=.011+R()*.007,h=.65+R()*.5,l=(R()-.5)*.14,k=P.length/3;
    P.push(o-w,0,0, o+w,0,0, o-w*.75+l*.4,h*.5,0, o+w*.75+l*.4,h*.5,0, o+l,h,0);I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  const v=simpleVAO(new Float32Array(P),3,new Uint16Array(I)),D=new Float32Array(count*4);for(let i=0;i<count*4;i++)D[i]=R();
  gl.bindVertexArray(v.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(5,1);gl.bindVertexArray(null);v.count=count;return v}
