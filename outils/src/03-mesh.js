// ============================================================
// 5. MAILLAGES : sculpture par champs de distance + objets
// ============================================================
const BN={hip:0,spi:1,che:2,nec:3,hea:4,clL:5,uaL:6,faL:7,haL:8,clR:9,uaR:10,faR:11,haR:12,thL:13,shL:14,foL:15,thR:16,shR:17,foR:18,ca1:19,ca2:20};
const NB=21;
// articulations au repos (mètres) : la droite du personnage est du côté -X
const L1=.29,L2=.32,T1=.43,T2=.415,AD=[.77,-.638];
const REST=(()=>{const J=new Float32Array(51),s=(i,x,y,z)=>{J[i*3]=x;J[i*3+1]=y;J[i*3+2]=z};
  s(0,0,.96,0);s(1,0,1.09,0);s(2,0,1.29,0);s(3,0,1.53,-.01);s(4,0,1.62,.005);
  for(const k of[1,-1]){const a=k>0?5:8,l=k>0?11:14;
    s(a,k*.185,1.45,-.01);s(a+1,k*(.185+AD[0]*L1),1.45+AD[1]*L1,-.01);s(a+2,k*(.185+AD[0]*(L1+L2)),1.45+AD[1]*(L1+L2),-.01);
    s(l,k*.095,.92,0);s(l+1,k*.1,.49,.012);s(l+2,k*.105,.075,-.008)}
  return J})();

// --- primitives de sculpture ---
const cap=(a,b,ra,rb)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],q=1/(bx*bx+by*by+bz*bz);
  return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*bx+py*by+pz*bz)*q),dx=px-bx*h,dy=py-by*h,dz=pz-bz*h;return sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*h)}};
const ell=(c,r,p=0)=>{const cp=cos(p),sp=sin(p);return(x,y,z)=>{const px=x-c[0];let py=y-c[1],pz=z-c[2];if(p){const t=py*cp+pz*sp;pz=pz*cp-py*sp;py=t}
  const a=px/r[0],b=py/r[1],d=pz/r[2],k=sqrt(a*a+b*b+d*d);if(k<1e-4)return-min(r[0],r[1],r[2]);
  const e=px/(r[0]*r[0]),f=py/(r[1]*r[1]),g=pz/(r[2]*r[2]);return k*(k-1)/sqrt(e*e+f*f+g*g)}};
const band=(rx,rz,y0,hw,th,tilt=0,cz=0)=>(x,y,z)=>{const k=hypot(x/rx,(z-cz)/rz),dr=abs((k-1)*min(rx,rz))-th,dy=abs(y-y0-tilt*(z-cz))-hw;return max(dr,dy)};
const sn3=(x,y,z)=>sin(x)*sin(y+1.3)*sin(z+2.1);
const furN=(x,y,z)=>.5*sn3(x*47,y*31,z*47)+.35*sn3(x*83+2,y*55,z*83)+.3*sin(x*21+z*17)*sin(y*19);

function field(prims){const n=prims.length;return(x,y,z)=>{let d=9;for(let i=0;i<n;i++){const p=prims[i],q=p.f(x,y,z),k=p.k;
  if(p.sub){const h=max(k-abs(d+q),0)/k;d=max(d,-q)+h*h*k*.25}
  else{if(q-d>k)continue;const h=max(k-abs(d-q),0)/k;d=min(d,q)-h*h*k*.25}}return d}}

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
  // sculpture : ajoute une surface extraite, avec matières et poids d'os
  sculpt(prims,lo,hi,h,skinK=.016,around=null){let f=field(prims);const g=polygonize(f,lo,hi,h),base=this.n,n=g.P.length/3,solid=prims.filter(p=>!p.sub),q=new Float32Array(solid.length),w=new Float32Array(NB);if(around)f=field(around);
    for(let i=0;i<n;i++){const x=g.P[i*3],y=g.P[i*3+1],z=g.P[i*3+2],nx=g.N[i*3],ny=g.N[i*3+1],nz=g.N[i*3+2];
      let mn=9,mb=9,best=null;w.fill(0);for(let j=0;j<solid.length;j++){const d=solid[j].f(x,y,z);q[j]=d;if(d<mn)mn=d;const e=d-(solid[j].pr||0);if(e<mb){mb=e;best=solid[j]}}
      for(let j=0;j<solid.length;j++){const u=exp(-(q[j]-mn)/skinK);if(u<.02)continue;const b=solid[j].b;if(typeof b==='number')w[b]+=u;else for(const[bi,bw]of b(x,y,z))w[bi]+=u*bw}
      let a=0,b=-1,c=-1;for(let j=1;j<NB;j++)if(w[j]>w[a])a=j;for(let j=0;j<NB;j++)if(j!==a&&(b<0||w[j]>w[b]))b=j;for(let j=0;j<NB;j++)if(j!==a&&j!==b&&(c<0||w[j]>w[c]))c=j;
      const t=w[a]+w[b]+w[c];
      const ao=clamp(.18+.42*clamp(f(x+nx*.035,y+ny*.035,z+nz*.035)/.035)+.40*clamp(f(x+nx*.11,y+ny*.11,z+nz*.11)/.11));
      const col=typeof best.c==='function'?best.c(x,y,z):best.c;
      this.v([x,y,z],[nx,ny,nz],col,best.m,ao,0,[a,b,c,w[a]/t,w[b]/t,w[c]/t])}
    const dup=new Map(),mt=i=>this.B[i*4+3],as=(i,m,src)=>{if(mt(i)===m)return i;const k=i*32+m;let j=dup.get(k);if(j===undefined){j=this.n;
        for(let q=0;q<3;q++)this.P.push(this.P[i*3+q]);for(let q=0;q<4;q++){this.N.push(this.N[i*4+q]);this.C.push(this.C[src*4+q]);this.B.push(q===3?m:this.B[i*4+q]);this.W.push(this.W[i*4+q])}dup.set(k,j)}return j};
    for(let i=0;i<g.I.length;i+=3){let a=g.I[i]+base,b=g.I[i+1]+base,c=g.I[i+2]+base;const ma=mt(a),mb=mt(b),mc=mt(c);
      if(ma!==mb||mb!==mc){const m=mb===mc?mb:ma,src=mb===mc?b:a;a=as(a,m,src);b=as(b,m,src);c=as(c,m,src)}
      const m=mt(a);(m===MAT.FUR||m===MAT.HAIR?this.F:this.I).push(a,b,c)}}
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
// 6. GUERRIERS : anatomie, armures, barbes, fourrures
// ============================================================
const SKINC=[.70,.51,.41],HAIRC=[.86,.79,.68];
function warrior(o){ // o : description de l'archétype -> primitives {corps, tête, mains}
  const body=[],head=[],hand=[],acc=[],k0=o.bulk||1;
  const add=(L,f,m,c,b,k=.035,pr=0)=>L.push({f,m,c,b,k,pr});
  const T=o.torso,tc=T.c,tm=T.m,th=(T.t||0);
  const mix2=(a,b,y0,y1)=>(x,y)=>{const t=smooth(y0,y1,y);return[[a,1-t],[b,t]]};
  
  // --- torse ---
  add(body,ell([0,.975,0],[.163+th,.125,.125+th]),tm,tc,BN.hip);
  add(body,ell([0,1.11,.004],[.15*k0+th,.16,.115*k0+th]),tm,tc,mix2(BN.hip,BN.spi,1.0,1.12),.05);
  add(body,ell([0,1.31,-.006],[.182*k0+th,.19,.132*k0+th]),tm,tc,mix2(BN.spi,BN.che,1.13,1.27),.06);
  for(const s of[1,-1]){
    const cl=s>0?BN.clL:BN.clR,ua=s>0?BN.uaL:BN.uaR,fa=s>0?BN.faL:BN.faR,ha=s>0?BN.haL:BN.haR,t=s>0?BN.thL:BN.thR,sh=s>0?BN.shL:BN.shR,fo=s>0?BN.foL:BN.foR;
    const j=i=>[REST[i*3],REST[i*3+1],REST[i*3+2]],S=j(s>0?5:8),El=j(s>0?6:9),W=j(s>0?7:10),H=j(s>0?11:14),K=j(s>0?12:15),A=j(s>0?13:16);
    const at=(a,b,u,z=0)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)+z];
    add(body,ell([s*.078,1.355,.068*k0],[.092*k0,.075,.062*k0+th*.6]),tm,tc,BN.che,.04);
    add(body,ell([s*.10,1.33,-.075],[.09*k0,.12,.055*k0+th*.6]),tm,tc,BN.che,.05);
    add(body,ell([s*.178,1.452,-.008],[.078*k0+th*.7,.076*k0+th*.6,.078*k0+th*.7]),tm,tc,(x,y,z)=>[[cl,.55],[ua,.45]],.05);
    add(body,cap([s*.05,1.545,-.03],[s*.16,1.475,-.02],.045,.05),o.neckM||tm,o.neckC||tc,(x)=>[[BN.che,.55],[cl,.45]],.05);
    // bras
    const sl=o.sleeve;
    add(body,cap(S,at(S,El,.98),.062*k0+sl.t,.05*k0+sl.t),sl.m,sl.c,ua,.03);
    if(o.bare)add(body,ell(at(S,El,.45,.02),[.05*k0,.052*k0,.05*k0]),MAT.SKIN,SKINC,ua,.05);
    if(sl.hem)add(body,cap(at(S,El,.70),at(S,El,.98),.062*k0+sl.t,.060*k0+sl.t),sl.m,sl.c,ua,.012);
    const wr=at(El,W,.80);
    add(body,cap(at(El,W,.02),wr,.05*k0,.033),o.foreM??MAT.SKIN,o.foreC||SKINC,fa,.03);
    const br=cap(at(El,W,.22),at(El,W,.74),.053*k0,.040);
    if(o.bracer)add(acc,(x,y,z)=>br(x,y,z)+.0025*sin((x*s*AD[0]+y*AD[1])*230),MAT.LEATHER,o.bracer,fa,.006,.002);
    // poing serré
    const w=W;add(hand,ell([w[0]-s*.012,w[1]+.012,w[2]],[.037,.040,.046]),o.glove?MAT.LEATHER:MAT.SKIN,o.glove||SKINC,ha,.018);
    for(let f=0;f<4;f++){const z=w[2]-.031+f*.0205;add(hand,cap([w[0]+s*.022,w[1]+.022,z],[w[0]+s*.012,w[1]-.030,z],.0125,.011),o.glove?MAT.LEATHER:MAT.SKIN,o.glove||SKINC,ha,.006);add(hand,cap([w[0]+s*.012,w[1]-.030,z],[w[0]-s*.022,w[1]-.030,z],.011,.0105),o.glove?MAT.LEATHER:MAT.SKIN,o.glove||SKINC,ha,.006)}
    add(hand,cap([w[0]-s*.028,w[1]+.012,w[2]+.03],[w[0]-s*.018,w[1]-.028,w[2]+.04],.013,.011),o.glove?MAT.LEATHER:MAT.SKIN,o.glove||SKINC,ha,.008);
    add(hand,cap(wr,at(El,W,.92),.032,.028),o.glove?MAT.LEATHER:(o.foreM??MAT.SKIN),o.glove||o.foreC||SKINC,(x)=>[[fa,.6],[ha,.4]],.02);
    // jambes
    const fold=(f,a)=>(x,y,z)=>f(x,y,z)+a*sin(y*70+x*20)*sin(z*31+y*18);
    add(body,fold(cap(H,at(H,K,1),.088*k0,.063),.0035),MAT.CLOTH2,o.legs,t,.035);
    add(body,ell([K[0],K[1]+.0,K[2]+.018],[.053,.062,.05]),MAT.CLOTH2,o.legs,(x,y)=>{const u=smooth(K[1]+.05,K[1]-.05,y);return[[t,1-u],[sh,u]]},.03);
    const wrp=cap(at(K,A,.06),at(K,A,.95),.060,.044),calf=ell([K[0]+s*.004,.36,-.022],[.05,.105,.052]);
    const wf=q=>(x,y,z)=>q(x,y,z)-.0035*abs(sin(y*62+atan2(x-K[0],z)*1.0));
    add(body,wf(wrp),MAT.CLOTH2,o.wraps,sh,.03);add(body,wf(calf),MAT.CLOTH2,o.wraps,sh,.03);
    const bt=cap([A[0],.27,-.012],[A[0],.075,-.01],.061,.052);
    add(body,(x,y,z)=>max(bt(x,y,z),y-.27+.01*sin(atan2(x-A[0],z)*3)),MAT.LEATHER,o.boots,sh,.008,.002);
    if(o.bootFur)add(body,(x,y,z)=>band(.063,.060,.262,.026,.014,0,-.012)(x-A[0],y,z)+.006*furN(x*1.5,y*1.5,z*1.5),MAT.FUR,o.bootFur,sh,.012,.003);
    const ft=cap([A[0],.05,-.045],[A[0]+s*.012,.040,.135],.047,.036),fm=ell([A[0]+s*.006,.062,.05],[.044,.038,.08]);
    add(body,(x,y,z)=>max(ft(x,y,z),.008-y),MAT.LEATHER,o.boots,fo,.02);add(body,(x,y,z)=>max(fm(x,y,z),.008-y),MAT.LEATHER,o.boots,fo,.02);
  }
  // --- jupe de tunique ou de maille ---
  const y0=o.skirt.y,sr=o.skirt.r||0;
  add(body,(x,y,z)=>{const t=clamp((1.03-y)/.42),a=atan2(x,z),rx=lerp(.168,.225+sr,t)*k0,rz=lerp(.132,.195+sr,t)*k0,q=hypot(x/rx,z/rz)*(1-.05*t*sin(a*9+sin(y*9)*.7)-.02*t*sin(a*17));
    return max((q-1)*min(rx,rz)*.92,max(y-1.032,y0-y+.012*sin(a*6)))},o.skirt.m,o.skirt.c,(x,y)=>{const t=smooth(1.0,.62,y)*.82,s=smooth(-.09,.09,x);return[[BN.hip,1-t],[BN.thL,t*s],[BN.thR,t*(1-s)]]},.02);
  if(o.skirt2){const q=o.skirt2;add(body,(x,y,z)=>{const t=clamp((1.03-y)/.42),a=atan2(x,z),rx=lerp(.16,.215+(q.r||0),t)*k0,rz=lerp(.125,.19+(q.r||0),t)*k0;return max((hypot(x/rx,z/rz)*(1-.06*t*sin(a*11))-1)*min(rx,rz)*.92,max(y-1.0,q.y-y))},q.m,q.c,(x,y)=>{const t=smooth(1.0,.6,y)*.86,s=smooth(-.09,.09,x);return[[BN.hip,1-t],[BN.thL,t*s],[BN.thR,t*(1-s)]]},.01)}
  // --- ceinture, bourse, couteau, baudrier ---
  add(acc,band(.172*k0+th,.138*k0+th,1.03,.025,.013),MAT.LEATHER,o.belt,BN.hip,.004,.004);
  add(acc,ell([0,1.03,.150*k0+th],[.033,.030,.012]),MAT.GOLD,[.80,.62,.32],BN.hip,.003,.004);
  add(acc,ell([.13,.965,.095],[.043,.055,.032]),MAT.LEATHER,[.30,.19,.11],BN.hip,.008,.002);
  add(acc,cap([.15,1.0,-.10],[-.10,.955,-.155],.021,.015),MAT.LEATHER,[.20,.13,.09],BN.hip,.004,.002);
  if(!o.bare)add(acc,band(.083*k0,.080*k0,1.512,.014,.011,.35,-.004),o.collarM??MAT.CLOTH2,o.collar||[.40,.32,.22],BN.che,.004,.004);
  if(o.strap){const n=[.72,.69,0],f=(x,y,z)=>{const k=hypot(x/(.20*k0+th),z/(.155*k0+th)),e=(y-1.30)/.25;return max(abs((hypot(k,e*.55)-1)*.14+.004)-.010,abs((x*n[0]+(y-1.28)*n[1]))-.021)};add(acc,f,MAT.LEATHER,o.strap,BN.che,.004,.005)}
  add(body,cap([0,1.47,-.012],[0,1.62,.008],.062*k0,.057),o.bare?MAT.SKIN:o.neckM||MAT.SKIN,o.neckC&&!o.bare?o.neckC:SKINC,mix2(BN.che,BN.nec,1.47,1.56),.03);
  // --- manteau de fourrure ---
  if(o.fur){const c=o.fur,g=(x,y,z)=>.017*furN(x,y,z),F=(f,b,k=.05)=>add(body,(x,y,z)=>f(x,y,z)+g(x,y,z),MAT.FUR,(x,y,z)=>{const n=.5+.5*furN(x*.5+1,y*.5,z*.5+2),e=.72+.5*n;return[c[0]*e,c[1]*e,c[2]*e]},b,k,.01);
    F(ell([0,1.495,-.055],[.215,.082,.125]),BN.che);F(ell([0,1.40,-.125],[.205,.15,.062]),BN.che);
    for(const s of[1,-1]){const cl=s>0?BN.clL:BN.clR,ua=s>0?BN.uaL:BN.uaR;F(ell([s*.198,1.478,-.018],[.115,.082,.118]),()=>[[cl,.6],[ua,.4]]);F(ell([s*.118,1.465,.075],[.075,.085,.052]),BN.che)}}
  // ============ tête ============
  const sk=o.face||SKINC,H=(f,m,c,k=.02,pr=0,b=BN.hea)=>add(head,f,m,c,b,k,pr);
  const skc=(x,y,z)=>{let c=sk;const lip=exp(-((x*x)/.0006+(y-1.652)**2/.00006))*.4;if(o.paint){const p=o.paint(x,y,z);if(p)return p}
    const e=smooth(.02,.008,hypot(abs(x)-.031,y-1.714)-.004)*.55;return[c[0]*(1-e*.7)+lip*.05,c[1]*(1-e*.8)-lip*.2,c[2]*(1-e*.8)-lip*.18]};
  H(ell([0,1.728,-.012],[.077,.099,.094]),MAT.SKIN,skc);
  H(ell([0,1.69,.032],[.062,.085,.066]),MAT.SKIN,skc,.03);
  H(ell([0,1.637,.046],[.047,.038,.046]),MAT.SKIN,skc,.03);
  H(cap([0,1.745,.088],[0,1.735,.092],.03,.025),MAT.SKIN,skc,.03);
  for(const s of[1,-1]){H(ell([s*.044,1.69,.068],[.022,.018,.024]),MAT.SKIN,skc,.025);H(cap([s*.012,1.734,.097],[s*.050,1.733,.078],.0125,.010),MAT.SKIN,skc,.012);H(ell([s*.081,1.70,-.002],[.010,.030,.019]),MAT.SKIN,skc,.008)}
  H(cap([0,1.722,.098],[0,1.682,.120],.0095,.0150),MAT.SKIN,skc,.014);for(const s of[1,-1])H(ell([s*.012,1.679,.108],[.010,.008,.011]),MAT.SKIN,skc,.008);
  for(const s of[1,-1]){head.push({f:ell([s*.031,1.713,.106],[.020,.0125,.018]),sub:1,k:.014});H(ell([s*.031,1.712,.0800],[.0135,.0105,.0135]),MAT.EYE,[.5,.47,.43],.003,.0012);H(ell([s*.031,1.7215,.0835],[.0185,.0075,.0145]),MAT.SKIN,skc,.006)}
  H(cap([0,1.62,.0],[0,1.45,-.012],.057,.066),o.aventail?MAT.MAIL:MAT.SKIN,o.aventail||SKINC,.03,0,mix2(BN.che,BN.nec,1.46,1.56));
  const hn=(x,y,z)=>.005*sin(x*190+y*22)*sin(z*150+y*14)+.004*sin(x*95+z*83);
  const hc=(x,y,z)=>{const e=.72+.45*(.5+.5*sin(x*160+z*140+y*12));return[HAIRC[0]*e,HAIRC[1]*e,HAIRC[2]*e]};
  const hr=(f,k=.02,pr=.002,b=BN.hea)=>H((x,y,z)=>f(x,y,z)+hn(x,y,z),MAT.HAIR,hc,k,pr,b);
  if(o.hair!=='none'){
    hr((x,y,z)=>max(ell([0,1.742,-.022],[.090,.099,.103])(x,y,z),(z-.052-(y-1.76)*.55)),.012);
    if(o.hair==='long'||o.hair==='braid'){hr(cap([0,1.72,-.075],[0,1.55,-.105],.076,.066),.04);for(const s of[1,-1])hr(cap([s*.072,1.73,-.02],[s*.088,1.545,-.03],.026,.030),.02)}
    if(o.hair==='braid')for(let i=0;i<9;i++){const y=1.53-i*.036,z=-.150-.035*sin(min(i/5,1)*1.5),r=.031-.0014*i;hr(ell([(i&1?.007:-.007),y,z],[r,.026,r*.85]),.006,.004,(x,yy)=>{const t=smooth(1.52,1.38,yy);return[[BN.hea,1-t],[BN.che,t]]})}
    if(o.hair==='braid')H(band(.027,.024,1.215,.012,.007,0,-.186),MAT.GOLD,[.8,.6,.3],.003,.006,BN.che)}
  if(o.beard){const l=o.beard;hr(ell([0,1.632,.060],[.058,.046,.050]),.018);hr(cap([0,1.615,.082],[0,1.625-l,.094],.045,.018),.03);for(const s of[1,-1]){hr(cap([s*.062,1.685,.028],[s*.044,1.622,.062],.016,.024),.015);hr(cap([s*.008,1.665,.112],[s*.040,1.638,.098],.0115,.009),.006,.004)}
    if(l>.17)H(band(.024,.022,1.655-l,.010,.007,0,.094),MAT.IRON,[.6,.6,.6],.003,.006)}
  // casques
  const IR=o.helmC||[.50,.52,.55];
  if(o.helm){const HM=(f,k=.004,pr=.006,m=MAT.IRON,c=IR)=>H(f,m,c,k,pr);
    const cone=o.helm==='cone';
    HM((x,y,z)=>{const e=ell([0,1.725,-.002],[.104,cone?.150:.128,.120])(x,y,z);return max(max(e,-(e+.012)),1.738-y-(z<-.02?.03:0))});
    HM(band(.107,.123,1.742,.013,.0065,0,-.002),.003,.008,MAT.GOLD,o.trim||[.62,.50,.30]);
    if(cone)HM(ell([0,1.878,-.002],[.013,.02,.013]),.006,.008,MAT.GOLD,o.trim||[.62,.50,.30]);
    else HM((x,y,z)=>max(max(abs(x)-.011,abs(ell([0,1.725,-.002],[.106,.130,.122])(x,y,z))-.006),1.74-y),.003,.008,MAT.GOLD,o.trim||[.62,.50,.30]);
    HM((x,y,z)=>max(max(abs(x)-.0125-.004*smooth(1.70,1.67,y),abs(z-.127)-.006),abs(y-1.708)-.044),.004,.008);
    if(o.helm==='spec')for(const s of[1,-1]){HM((x,y,z)=>{const dx=(x-s*.040)/.0415,dy=(y-1.7135)/.031,q=(hypot(dx,dy)-1)*.033;return max(abs(q)-.0085,abs(z-(.120-abs(x)*abs(x)*5.5))-.007)},.004,.008);
      HM(cap([s*.012,1.746,.121],[s*.075,1.752,.090],.009,.007),.006,.008)}
    if(o.aventail)H((x,y,z)=>{const e=ell([0,1.62,-.006],[.112,.15,.122])(x,y,z);const cut=max(z-.028+(abs(x)-.09)*.3,-.2);return max(max(abs(e)-.008,cut),max(y-1.742,1.50-y))},MAT.MAIL,o.aventail,.006,.004,mix2(BN.che,BN.hea,1.50,1.62))}
  if(o.wolf){ // tête de loup en capuche (berserker)
    const g=o.wolf,F=(f,k=.03)=>H((x,y,z)=>f(x,y,z)+.010*furN(x*1.4,y*1.4,z*1.4),MAT.FUR,(x,y,z)=>{const e=.65+.6*(.5+.5*furN(x*.7,y*.7,z*.7));return[g[0]*e,g[1]*e,g[2]*e]},k,.008);
    F((x,y,z)=>max(ell([0,1.75,-.03],[.115,.115,.125])(x,y,z),z-.05-(y-1.78)*.9));F(cap([0,1.835,.03],[0,1.805,.155],.050,.026));F(cap([0,1.72,-.10],[0,1.5,-.13],.10,.10));
    for(const s of[1,-1]){F(cap([s*.058,1.85,-.01],[s*.078,1.915,-.025],.024,.006),.015);H(ell([s*.026,1.835,.110],[.007,.006,.007]),MAT.EYE,[.05,.04,.03],.002,.02)}H(ell([0,1.812,.182],[.012,.010,.010]),MAT.LEATHER,[.05,.04,.04],.004,.02)}
  return{body,head,hand,acc}}
function capeSheet(G,o,lod){ // cape : feuille de tissu animée par deux os à ressort
  const X=lod?5:9,Y=lod?5:13,g=[[],[]];
  for(let sd=0;sd<2;sd++)for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const u=i/X*2-1,t=j/Y,y=lerp(1.455,o.y,t),w=lerp(.215,.36,pow(t,.8)),f=.030*t*sin(u*9.5+1)+.018*t*sin(u*17);
    const x=u*w,z=-.135-.055*smooth(0,.35,t)-.04*t+.085*u*u*(1-t*.35)+f-(sd?0:.014);
    const w1=smooth(.02,.45,t),w2=smooth(.35,1,t),c=1-w1,b=w1*(1-w2),d=w1*w2,ny=0,nx=(-u*.5-.9*t*cos(u*9.5+1)*.3)*(sd?-1:1),e=.8+.2*sin(u*9.5+1);
    g[sd].push(G.v([x,y+(j===Y?.012*sin(u*23):0),z],[nx,ny+.1,sd?1:-1],o.c.map(q=>q*(sd?.55:1)),o.m||MAT.CLOTH,sd?.35:clamp(.55+.45*e),0,[BN.che,BN.ca1,BN.ca2,c,b,d]))}
  const w=X+1;for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const a=j*w+i;G.q(g[0][a],g[0][a+1],g[0][a+w+1],g[0][a+w]);G.q(g[1][a],g[1][a+w],g[1][a+w+1],g[1][a+1])}
  for(let j=0;j<Y;j++)for(const i of[0,X]){const a=j*w+i;i?G.q(g[0][a],g[1][a],g[1][a+w],g[0][a+w]):G.q(g[0][a],g[0][a+w],g[1][a+w],g[1][a])}
  for(let i=0;i<X;i++){const a=Y*w+i;G.q(g[0][a],g[0][a+1],g[1][a+1],g[1][a])}}
const STEEL=[.66,.68,.72],DARKM=[.42,.43,.46];
const ARCH=[
 {name:'joueur',torso:{m:MAT.MAIL,c:STEEL,t:.012},sleeve:{m:MAT.MAIL,c:STEEL,t:.012,hem:1},skirt:{m:MAT.MAIL,c:STEEL,y:.74},skirt2:{m:MAT.CLOTH,c:[.78,.78,.78],y:.62,r:.01},bracer:[.33,.20,.12],legs:[.30,.26,.22],wraps:[.46,.41,.33],boots:[.24,.16,.11],bootFur:[.42,.34,.26],belt:[.26,.16,.10],strap:[.30,.19,.12],fur:[.44,.35,.26],hair:'braid',beard:.15,glove:0,foreM:MAT.CLOTH2,foreC:[.33,.29,.24],neckM:MAT.CLOTH2,neckC:[.33,.29,.24],cape:{y:.60,c:[.62,.62,.62]},bulk:1.05,paint:(x,y,z)=>(abs(y-1.712-abs(x)*.12)<.013&&z>.02&&abs(x)<.075)||(abs(abs(x)-.031)<.006&&y<1.70&&y>1.655&&z>.03)?[.10,.16,.24]:null},
 {name:'pillard',torso:{m:MAT.CLOTH,c:[.85,.85,.85],t:.016},sleeve:{m:MAT.CLOTH,c:[.8,.8,.8],t:.012},skirt:{m:MAT.CLOTH,c:[.8,.8,.8],y:.64,r:.01},bracer:[.28,.18,.12],legs:[.28,.24,.20],wraps:[.50,.45,.36],boots:[.22,.15,.10],belt:[.22,.14,.09],strap:[.24,.15,.10],hair:'long',beard:.13,helm:'cone',foreM:MAT.CLOTH,foreC:[.7,.7,.7]},
 {name:'huscarl',torso:{m:MAT.MAIL,c:STEEL,t:.016},sleeve:{m:MAT.MAIL,c:STEEL,t:.014,hem:1},skirt:{m:MAT.MAIL,c:STEEL,y:.66,r:.01},bracer:[.25,.17,.12],legs:[.22,.20,.19],wraps:[.36,.33,.29],boots:[.17,.12,.09],belt:[.20,.13,.09],hair:'none',beard:.16,helm:'spec',aventail:[.56,.58,.62],foreM:MAT.CLOTH,foreC:[.6,.6,.6],cape:{y:.56,c:[.8,.8,.8]},bulk:1.07,glove:[.22,.15,.10],neckM:MAT.MAIL,neckC:STEEL},
 {name:'berserker',torso:{m:MAT.SKIN,c:[.67,.48,.385]},sleeve:{m:MAT.SKIN,c:[.67,.48,.385],t:0},bare:1,skirt:{m:MAT.LEATHER,c:[.30,.21,.15],y:.68,r:.005},bracer:[.24,.16,.11],legs:[.26,.20,.16],wraps:[.40,.32,.25],boots:[.20,.14,.10],bootFur:[.30,.26,.23],belt:[.22,.14,.09],strap:[.27,.17,.11],fur:[.30,.28,.27],hair:'long',beard:.19,wolf:[.36,.34,.33],bulk:1.12,face:[.67,.48,.385],paint:(x,y,z)=>z>.03&&((x>.004&&y>1.655)||abs(y-1.70)<.008)?[.30,.05,.04]:null},
 {name:'jarl',torso:{m:MAT.SCALE,c:[.52,.46,.38],t:.022},sleeve:{m:MAT.MAIL,c:DARKM,t:.016,hem:1},skirt:{m:MAT.SCALE,c:[.50,.44,.36],y:.70,r:.012},skirt2:{m:MAT.CLOTH,c:[.6,.6,.6],y:.54,r:.0},bracer:[.42,.33,.20],legs:[.16,.14,.14],wraps:[.24,.21,.20],boots:[.14,.10,.08],bootFur:[.16,.14,.13],belt:[.20,.12,.08],fur:[.17,.15,.14],hair:'long',beard:.24,helm:'spec',helmC:[.34,.34,.37],trim:[.85,.64,.28],foreM:MAT.CLOTH2,foreC:[.2,.17,.16],cape:{y:.36,c:[.7,.7,.7]},bulk:1.13,glove:[.16,.11,.08],neckM:MAT.MAIL,neckC:DARKM}];
const DETAIL=[.0265,.0125,.0125,.0140];
function* buildWarrior(a){ // trois niveaux de détail par archétype
  const w=warrior(a),out=[],H=REST[7*3],hy=REST[7*3+1];
  {const G=new Geo();G.sculpt(w.body,[-.68,.0,-.30],[.68,1.66,.30],DETAIL[0],.016,w.body.concat(w.acc));yield;
   G.sculpt(w.acc,[-.64,.90,-.25],[.64,1.56,.27],DETAIL[3],.016,w.body.concat(w.acc));yield;
   G.sculpt(w.head,[-.15,1.42,-.27],[.15,1.95,.24],DETAIL[1],.02);yield;
   for(const s of[1,-1])G.sculpt(w.hand.filter(p=>p.f(s*H,hy,-.01)<.12),[s*H-.095,hy-.075,-.085],[s*H+.095,hy+.085,.07],DETAIL[2]);
   if(a.cape)capeSheet(G,a.cape,0);out.push(G);yield}
  {const G=new Geo();G.sculpt(w.body.concat(w.acc,w.hand.filter((p,i)=>i%11===0)),[-.72,.0,-.32],[.72,1.68,.32],.048,.03);
   G.sculpt(w.head,[-.17,1.42,-.29],[.17,1.97,.26],.0290,.02);if(a.cape)capeSheet(G,a.cape,1);out.push(G);yield}
  {const G=new Geo();G.sculpt(w.body.concat(w.acc,w.head.filter(p=>!p.sub),w.hand.filter((p,i)=>i%11===0)),[-.74,.0,-.34],[.74,1.99,.34],.068,.04);if(a.cape)capeSheet(G,a.cape,1);out.push(G);yield}
  return out}

// ============================================================
// 7. ARMES, BOUCLIERS, DÉCOR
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
