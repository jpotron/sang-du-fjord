// ============================================================
// 12. EFFETS : sang, étincelles, poussière, armes au sol
// ============================================================
const BL={k:1};
const PMAX=1000,PA=new Float32Array(PMAX*11);let PN=0;
function part(ty,x,y,z,vx,vy,vz,life,size,grow=0){if(PN>=PMAX)return;const o=PN++*11,a=PA;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=vx;a[o+4]=vy;a[o+5]=vz;a[o+6]=0;a[o+7]=life;a[o+8]=size;a[o+9]=ty;a[o+10]=grow||rnd()}
function splat(x,z,s,k=rnd()){if(!BL.k)return;s*=min(1,.5+BL.k*.5);const o=R.splats.push();if(o<0)return;const d=R.splats.d;d[o]=x;d[o+1]=z;d[o+2]=s;d[o+3]=k}
function partsTick(dt){const a=PA;for(let i=0;i<PN;i++){const o=i*11,t=a[o+9];a[o+6]+=dt;let dead=a[o+6]>=a[o+7];
    if(t===0||t===4||t===3)a[o+4]-=(t===3?7:9.8)*dt;else if(t!==6){const k=exp(-2.4*dt);a[o+3]*=k;a[o+4]*=k;a[o+5]*=k}
    a[o]+=a[o+3]*dt;a[o+1]+=a[o+4]*dt;a[o+2]+=a[o+5]*dt;
    if(t===0||t===4){const g=ground(a[o],a[o+2]);if(a[o+1]<g+.015){if(t===0){splat(a[o],a[o+2],rnd(5,13)*a[o+8]);dead=true}else{a[o+1]=g+.02;a[o+3]*=.3;a[o+4]=abs(a[o+4])*.25;a[o+5]*=.3}}}
    if(dead){PN--;if(i<PN){a.copyWithin(o,PN*11,PN*11+11);i--}}}
  R.parts.n=0;const d=R.parts.d;for(let i=0;i<PN;i++){const o=i*11,q=R.parts.push(),t=a[o+9],l=min(a[o+6]/a[o+7],.995);d[q]=a[o];d[q+1]=a[o+1];d[q+2]=a[o+2];d[q+3]=a[o+8]*(t===1||t===2||t===5?1+l*2.2:t===6?.25+l*a[o+10]:1);
    if(t===0||t===3||t===4){d[q+4]=a[o+3];d[q+5]=a[o+4];d[q+6]=a[o+5]}else{d[q+4]=a[o+10];d[q+5]=0;d[q+6]=0}d[q+7]=t+l}}
function bleed(x,y,z,dx,dz,n,pw=1){if(!BL.k)return;n=n*1.7*BL.k|0;const cx=G.cam.x-x,cy=G.cam.y-y,cz=G.cam.z-z,far=cx*cx+cy*cy+cz*cz;if(far>700)n=n*.35|0;
  for(let i=0;i<n;i++){const s=rnd(.5,1)*pw,a=rnd(-.8,.8),c=cos(a),q=sin(a);part(0,x+rnd(-.06,.06),y+rnd(-.08,.08),z+rnd(-.06,.06),(dx*c-dz*q)*s*rnd(1,4.6)+rnd(-.5,.5),rnd(.4,3.6)*s,(dz*c+dx*q)*s*rnd(1,4.6)+rnd(-.5,.5),1.6,rnd(.0028,.0095)*(1+.25*pw))}
  for(let i=0;i<min(6,1+n/7);i++){const u=rnd(.30);part(1,x+dx*u+rnd(-.07,.07),y+rnd(-.10,.14),z+dz*u+rnd(-.07,.07),dx*rnd(1,3.6)+rnd(-.8,.8),rnd(-.2,1.9),dz*rnd(1,3.6)+rnd(-.8,.8),rnd(.18,.34),rnd(.08,.17))}
  splat(x+dx*rnd(.3,.9),z+dz*rnd(.3,.9),rnd(.12,.28)*pw);splat(x+dx*rnd(.8,1.9)+rnd(-.3,.3),z+dz*rnd(.8,1.9)+rnd(-.3,.3),rnd(.06,.16)*pw)}
function sparks(x,y,z,n){for(let i=0;i<n;i++)part(3,x,y,z,rnd(-3,3),rnd(0,3.6),rnd(-3,3),rnd(.15,.42),rnd(.008,.016))}
function splinters(x,y,z,n){for(let i=0;i<n;i++)part(4,x+rnd(-.15,.15),y+rnd(-.15,.15),z+rnd(-.15,.15),rnd(-2.6,2.6),rnd(.5,3.6),rnd(-2.6,2.6),rnd(.7,1.5),rnd(.010,.030))}
function dust(x,z,n,s=1){const y=ground(x,z);for(let i=0;i<n;i++)part(2,x+rnd(-.3,.3)*s,y+rnd(.05,.25),z+rnd(-.3,.3)*s,rnd(-1,1)*s,rnd(.2,.8),rnd(-1,1)*s,rnd(.5,1.1),rnd(.16,.34)*s)}
const rotV=(v,k,a)=>{const c=cos(a),s=sin(a),d=(v[0]*k[0]+v[1]*k[1]+v[2]*k[2])*(1-c);return[v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d,v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d,v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]};

// ============================================================
// 13. BATAILLE
// ============================================================
const TYPES={
 pillard:{arch:1,hp:66,wps:['axe','axe','sword'],shield:1,spd:3.7,dmg:9,cd:[1.3,2.6],blk:.28},
 lancier:{arch:1,hp:60,wps:['spear'],shield:1,spd:3.6,dmg:10,cd:[1.5,2.8],blk:.24,thr:1},
 huscarl:{arch:2,hp:118,wps:['sword','axe'],shield:1,spd:3.4,dmg:12,cd:[1.2,2.3],blk:.48,arm:.8},
 berserker:{arch:3,hp:100,wps:['axe'],dual:1,spd:5,dmg:11,cd:[.7,1.5],blk:0,poise:.45,scale:1.04},
 jarl:{arch:4,hp:640,wps:['dane'],spd:3.9,dmg:23,cd:[.9,1.8],blk:0,poise:.86,scale:1.17,boss:1,arm:.85}};
const DIFF={facile:{n:'Facile',tot:40,al:30,dmg:.45,men:1,tele:.98,par:.46,rep:[1.0,1.7],reg:2.4,grp:2,esp:9.5,pause:[2.2,3.6],thr:[8,13]},normal:{n:'Normal',tot:56,al:32,dmg:.75,men:1,tele:.80,par:.40,rep:[.40,.90],reg:1.3,grp:3,esp:8.6,pause:[1.1,2.4],thr:[5.5,9]},brutal:{n:'Brutal',tot:72,al:34,dmg:1.15,men:1,tele:.60,par:.31,rep:[.12,.40],reg:.7,grp:3,esp:7.8,pause:[.4,1.4],thr:[3.5,6]}};
const CAPS={haut:[17,8,14],moyen:[15,7,11],bas:[11,5,6]};
const ARENA=33;
const TA=[.038,.100,.180],TE=[[.205,.022,.016],[.160,.018,.016],[.225,.038,.018],[.115,.015,.016]],LA=[TA,[.045,.115,.200],[.070,.130,.190],[.028,.075,.145],[.270,.265,.245]],LE=[TE[0],TE[1],TE[2],TE[3],[.032,.026,.027]]; // bleu et lin clair d'un côté, rouge et noir de l'autre
const G={rage:0,furieT:0,kick:[0,0,0,0,0,0],crows:[],state:'charge',L:[],items:[],arrows:[],rows:[],crowd:[],P:null,cam:{x:0,y:3,z:-9,tx:0,ty:1.3,tz:0,fov:1},cy:0,cpit:.17,ts:1,slow:false,slowV:0,slowG:1,fury:0,stop:0,cine:0,hurt:0,fade:0,shake:0,time:0,diff:DIFF.normal,push:new Float32Array(32),stats:{},msgs:[]};
const alive=(t)=>{let n=0;for(const e of G.L)if(e.team===t&&!e.dead&&!e.rout)n++;return n};
const D2=(a,b)=>hypot(a.x-b.x,a.z-b.z),ANG=(a,b)=>atan2(b.x-a.x,b.z-a.z);
const say=(t,s,d)=>UI.say(t,s,d);

function spawnF(type,team,x,z,yaw){const row=G.rows.pop();if(row===undefined)return null;const t=TYPES[type],e=new Fighter(t.arch,row);
  e.type=type;e.T=t;e.team=team;e.x=x;e.z=z;e.yaw=yaw;e.scale=(t.scale||1)*rnd(.965,1.035);e.hp=e.max=t.hp;e.shield=!!t.shield;e.shHp=3;e.dual=!!t.dual;e.setWeapon(pick(t.wps));
  e.seed=team?rnd(.52,.80):rnd(.02,.50);e.shT=(team?pick(TE):[.042,.130,.270]).map(c=>c*rnd(.85,1.15));e.tint=(t.arch===2?(team?pick(TE):TA):pick(team?LE:LA)).map(c=>c*rnd(.8,1.15));e.tim=rnd(.86,1.15);e.sx=x;e.sz=z;e.jz=rnd(-.22,.22);e.as=0;e.asT=0;e.pat=rnd(4)|0;e.state='';e.cd=rnd(.4,1.8);e.think=0;e.side=rnd()<.5?-1:1;e.stunT=0;e.kx=e.kz=0;e.hpT=0;e.win=1;e.rushT=0;e.bT=1;G.L.push(e);return e}
function freeF(e){G.rows.push(e.row);for(const k of e.stuck)if(k.item){const i=G.items.indexOf(k.item);if(i>=0)G.items.splice(i,1)}const i=G.L.indexOf(e);if(i>=0)G.L.splice(i,1)}
function newPlayer(){const e=new Fighter(0,G.rows.pop());e.isPlayer=true;e.team=0;e.T={dmg:1};e.tint=[.034,.076,.135];e.flash=.07;e.shT=[.06,.14,.25];e.pat=0;e.seed=.15;e.hp=e.max=100;e.back='spear';e.state='';e.guardP=1;e.combo=0;e.lastA=0;e.stunT=0;e.kx=e.kz=0;e.x=0;e.z=-15;e.inv=0;e.hold=null;e.hpT=0;e.lastHurt=0;G.L.push(e);G.P=e;return e}

function resetWorld(){for(const e of G.L.slice())freeF(e);G.L=[];G.items=[];G.arrows=[];G.rows=[];for(let i=0;i<46;i++)G.rows.push(45-i);PN=0;clearBlood();G.slow=false;G.slowV=0;G.slowG=1;G.fury=0;G.stop=0;G.cine=0;G.hurt=0;G.ts=1;G.volley=null;G.jarl=null;G.spE=0;G.spA=0;G.trail=[];G.fin=null;UI.furieFin();G.rage=0;G.furieT=0;G.clash=0;G.cx=0;G.bolt=null;G.nextFin=0;G.kick.fill(0);R.lens=0;R.rage=0;R.flash=0}
function makeCrowd(){ // rangs lointains : huit poses partagées, des dizaines de silhouettes
  G.pup=[];for(let i=0;i<10;i++){const e=new Fighter([1,2,1,3,1][i%5],46+i);e.wp=null;e.shield=false;e.setWeapon(i%5===4?'spear':'axe');e.wp=null;e.k=rnd(3);G.pup.push(e)}
  G.crowd=[];const r=RNG(12);for(let i=0;i<52;i++){const a=lerp(-1.45,1.25,r())+(i%4===0?2.0:0),d=lerp(36.5,50,r()*r()),x=cos(a)*d,z=sin(a)*d;if(x<-32||(z>41&&abs(x)<34))continue;const y=r()*TAU;for(const s of[0,1]){const p=G.pup[(r()*10)|0];G.crowd.push({x:x+sin(y)*(s?.95:-.95),z:z+cos(y)*(s?.95:-.95),yaw:y+(s?PI:0),p,s,tint:(s?TE[i%4]:TA).map(c=>c*(.8+r()*.4)),sc:.95+r()*.1,seed:s?.52+r()*.28:r()*.5,sh:r()<.8,w:r()<.3?'spear':'axe'})}}
  // six poses de cadavres, partagées par une vingtaine de corps
  G.morts=[];const K=[];for(let i=0;i<6;i++){const e=new Fighter([1,2,1,3,1,2][i],56+i);e.x=e.z=0;e.yaw=i;e.animate(.02);e.startRag(rnd(-3,3),rnd(1,3),rnd(-3,3));for(let k=0;k<110;k++)e.rag.step(.02);e.animate(.001);K.push(e)}
  for(let i=0;i<34;i++){const a=r()*TAU,d=i<20?lerp(4.5,17,r()):lerp(15,36,r()),e=K[i%6];if(cos(a)*d<-34)continue;G.morts.push({x:cos(a)*d,z:sin(a)*d,yaw:r()*TAU,e,tint:pick(r()<.5?LE:LA).map(c=>c*.8),seed:r()})}}
function mortsDraw(cam){const Q=R.Q,n=Q.low?12:Q.l0>4?34:22;for(let i=0;i<min(n,G.morts.length);i++){const c=G.morts[i],e=c.e,d=hypot(c.x-cam.x,c.z-cam.z);if((c.x-cam.x)*(cam.tx-cam.x)+(c.z-cam.z)*(cam.tz-cam.z)<-4)continue;const w=I=>{const o=I.push();if(o<0)return;const a=I.d;a[o]=c.x;a[o+1]=ground(c.x,c.z);a[o+2]=c.z;a[o+3]=c.yaw;a[o+4]=e.row;a[o+5]=1;a[o+6]=.46*min(1,BL.k);a[o+7]=0;a[o+8]=c.tint[0];a[o+9]=c.tint[1];a[o+10]=c.tint[2];a[o+11]=c.seed};w(R.chars[e.arch][d<(Q.l0>4?13:7)?1:2]);if(d<(Q.l0>4?18:9))w(R.shad[e.arch])}}
function crowdTick(dt,cam){const Q=R.Q;for(const e of G.pup){e.k-=dt;if(e.clip){e.ct+=dt*.8;if(e.ct>=e.clip.d)e.stop(.2)}if(e.k<=0){e.k=rnd(1.1,2.6);if(!e.clip)e.play(e.baseName==='spear'?pick(['sp1','sp2','hitA']):pick(['ax1','ax2','ax3','hitA','hitB','bash']))}e.gw=damp(e.gw,e.clip?0:.7,6,dt);e.x=0;e.z=0;e.yaw=0;e.animate(dt);e.gy=0}
  const n=min(G.crowd.length,Q.crowd);for(let i=0;i<n;i++){const c=G.crowd[i],e=c.p,d=hypot(c.x-cam.x,c.z-cam.z),l=d<17&&!Q.low?1:2,I=R.chars[e.arch][l],o=I.push();if(o<0)continue;const a=I.d,gy=ground(c.x,c.z);a[o]=c.x;a[o+1]=gy;a[o+2]=c.z;a[o+3]=c.yaw+e.spin;a[o+4]=e.row;a[o+5]=c.sc;a[o+6]=.15;a[o+7]=c.s?10:20;a[o+8]=c.tint[0];a[o+9]=c.tint[1];a[o+10]=c.tint[2];a[o+11]=c.seed;
    if(d<(Q.l0>4?46:32)&&!Q.low){const K=e.K,s=sin(c.yaw+e.spin),k=cos(c.yaw+e.spin),J=K.J,w=(x,y,z)=>[(x*k+z*s)*c.sc+c.x,y*c.sc+gy,(z*k-x*s)*c.sc+c.z],v=(x,y,z)=>[x*k+z*s,y,z*k-x*s];pushRigid(c.w,w(J[30],J[31],J[32]),v(K.w[0],K.w[1],K.w[2]),v(K.e[0],K.e[1],K.e[2]),c.sc,WHITE);
      if(c.sh){const N=K.n;pushRigid('shieldL',w(J[21]+N[0]*.05,J[22]+N[1]*.05,J[23]+N[2]*.05),v(K.u[0]||0,K.u[1]||1,K.u[2]||0),v(N[0],N[1],N[2]),c.sc,c.tint,0,c.s?10:20,c.seed,c.p.row%4)}}}}

// ---- objets : lancés, tombés, plantés ----
function dropItem(kind,p,vx,vy,vz,o={}){const it={kind,x:p[0],y:p[1],z:p[2],vx,vy,vz,Y:unit([rnd(-1,1),rnd(.2,1),rnd(-1,1)]),Z:[0,0,1],st:'loose',t:0,sp:rnd(5,11),pick:kind!=='shield',tint:WHITE,pat:0,seed:.5,...o};G.items.push(it);
  const L=G.items.filter(i=>i.st==='rest');if(L.length>38)G.items.splice(G.items.indexOf(L.find(i=>!i.mine)||L[0]),1);return it}
function throwItem(e,kind,dx,dy,dz,sp,dmg){const p=e.wpos||e.joint(10),d=unit([dx,dy,dz]);const it={kind,x:p[0],y:p[1],z:p[2],vx:d[0]*sp,vy:d[1]*sp,vz:d[2]*sp,Y:kind==='spear'?d:unit([d[0]*.2,1,d[2]*.2]),Z:d,st:'fly',t:0,dmg,own:e,pick:true,mine:e.isPlayer,tint:WHITE,pat:0,seed:.5,ax:unit(cross([0,1,0],d))};G.items.push(it);return it}
function itemsTick(dt){for(let i=G.items.length-1;i>=0;i--){const t=G.items[i];t.t+=dt;
    if(t.st==='fly'){const px=t.x,py=t.y,pz=t.z;t.vy-=(t.kind==='spear'?3.4:4.4)*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;
      if(t.kind==='spear')t.Y=unit([t.vx,t.vy,t.vz]);else{t.Y=rotV(t.Y,t.ax,17*dt);t.Z=rotV(t.Z,t.ax,17*dt)}
      for(const v of G.L){if(v===t.own||v.team===t.own.team||v.dead||v.state==='down'&&v.h===0&&t.y>.7+v.gy)continue;const mx=t.x-px,mz=t.z-pz,q=clamp(((v.x-px)*mx+(v.z-pz)*mz)/(mx*mx+mz*mz||1)),hx=px+mx*q,hz=pz+mz*q,hy=lerp(py,t.y,q)-v.gy;
        if(hypot(hx-v.x,hz-v.z)<.46*v.scale&&hy>.05&&hy<1.95*v.scale){hitItem(t,v,hx,hy,hz);break}}
      if(t.st==='fly'){const g=ground(t.x,t.z);if(t.y<g+.12||t.t>4){t.st='rest';t.y=g+(t.kind==='spear'?.62:.20);play('stick',.7,t.x,t.z);dust(t.x,t.z,3,.6);
          if(t.kind==='spear'){const d=unit([t.vx,0,t.vz]);t.Y=unit([d[0]*.75,-.8,d[2]*.75]);t.Z=[0,0,1];t.y=g-t.Y[1]*1.12}else{const d=unit([t.vx,0,t.vz]);t.Z=unit([d[0]*.5,-1,d[2]*.5]);t.Y=unit([-d[0],-.05,-d[2]].map((q,k)=>q+[0,.75,0][k]));t.y=g+.03-t.Y[1]*.36;t.x-=t.Y[0]*.1;t.z-=t.Y[2]*.1}}}}
    else if(t.st==='loose'){t.vy-=9.8*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;const k=unit([t.vz||.3,.4,-t.vx||.2]);t.Y=rotV(t.Y,k,t.sp*dt);t.Z=rotV(t.Z,k,t.sp*dt);const g=ground(t.x,t.z);
      if(t.y<g+.05){t.st='rest';t.y=g+(t.kind==='shield'?.045:.035);const a=rnd(TAU);if(t.kind==='shield'){t.Z=unit([rnd(-.12,.12),rnd()<.5?1:-1,rnd(-.12,.12)]);t.Y=[cos(a),0,sin(a)]}else{t.Y=[cos(a),.02,sin(a)];t.Z=[-sin(a),.1,cos(a)]}play(t.kind==='shield'?'block':'step',.28,t.x,t.z)}}
    if(t.st!=='stuck')pushRigid(t.kind,[t.x,t.y,t.z],t.Y,t.Z,1,t.tint,t.st==='rest'?.35:.2,0,t.seed,t.pat);
    else{const v=t.in,k=v.stuck.find(k=>k.item===t);if(k&&k.p){t.x=k.p[0];t.y=k.p[1];t.z=k.p[2]}}}}
function hitItem(t,v,x,y,z){const d=unit([t.vx,0,t.vz]),a=abs(wrap(atan2(-d[0],-d[2])-v.yaw));
  if(v.isPlayer){const r=applyHit(t.own,v,{dmg:t.dmg,type:'p',push:3,thr:1,dx:d[0],dz:d[2]});if(r!=='hit'){t.st='loose';t.vx=-t.vx*.15;t.vz=-t.vz*.15;t.vy=2;return}}
  else if(v.shield&&v.gw>.5&&a<1.0&&!v.stunT&&rnd()<(v.team?.35:.6)&&t.kind!=='spear'){play('block',1,v.x,v.z);splinters(x,y+v.gy,z,8);breakShield(v);v.play('hitA');t.st='loose';t.vx*=-.1;t.vz*=-.1;t.vy=2;return}
  else{G.thrHit=true;applyHit(t.own,v,{dmg:t.dmg,type:'p',push:4,heavy:2,unblock:1,thr:1,dx:d[0],dz:d[2]});G.thrHit=false}
  // reste planté dans le corps
  const K=v.K;if(v.rag||v.dead){t.st='loose';t.vx*=.2;t.vz*=.2;t.vy=1}
  const C=K.C,J=K.J,s=1/v.scale,c=cos(-v.vyaw),n=sin(-v.vyaw),L=(q)=>{const X=q[0]*c+q[2]*n,Z=q[2]*c-q[0]*n;return[C[0]*X+C[3]*q[1]+C[6]*Z,C[1]*X+C[4]*q[1]+C[7]*Z,C[2]*X+C[5]*q[1]+C[8]*Z]};
  const back=t.kind==='spear'?1.12:.36,Y=t.kind==='spear'?t.Y:unit([-d[0]*.25,1,-d[2]*.25]),p=t.kind==='spear'?[x-Y[0]*back+d[0]*.05,y-Y[1]*back,z-Y[2]*back+d[2]*.05]:[x-Y[0]*back-d[0]*.26,y-Y[1]*back,z-Y[2]*back-d[2]*.26];
  const q=[(p[0]-v.x)*s,p[1]*s,(p[2]-v.z)*s],X=q[0]*c+q[2]*n-J[6],Yy=q[1]-J[7],Z=q[2]*c-q[0]*n-J[8];
  t.st='stuck';t.in=v;v.stuck.push({kind:t.kind,l:[C[0]*X+C[3]*Yy+C[6]*Z,C[1]*X+C[4]*Yy+C[7]*Z,C[2]*X+C[5]*Yy+C[8]*Z],Y:L(Y),Z:L(d),item:t})}
// arrache ce qui est planté dans le corps ; les mains vides, le héros s'en sert aussitôt
function arrache(e){const L=e.stuck;e.stuck=[];e.stkT=0;for(const k of L){const t=k.item,p=k.p||e.joint(2),y=k.q||[0,0,1];bleed(p[0]+y[0]*1.05,p[1]+y[1]*1.05,p[2]+y[2]*1.05,-y[0],-y[2],e===G.P?20:12,.9);impact('p',0,0,e.x,e.z,.8);if(!t)continue;
    if(e===G.P&&!e.wp){const i=G.items.indexOf(t);if(i>=0)G.items.splice(i,1);e.setWeapon(t.kind);e.bw=.35;continue}
    t.st='loose';t.t=0;t.x=p[0]-y[0]*.4;t.y=p[1]+.1;t.z=p[2]-y[2]*.4;t.vx=-y[0]*1.7+cos(e.yaw)*1.5;t.vy=1.3;t.vz=-y[2]*1.7-sin(e.yaw)*1.5;t.sp=3;t.in=null}if(e===G.P){kickCam(.5,-.5,-.6);vib(20)}}
function breakShield(v){if(!v.shield)return;v.shield=false;const p=v.joint(7);splinters(p[0],p[1],p[2],14);play('crack',.9,v.x,v.z);dropItem('shield',p,rnd(-1.5,1.5),2.4,rnd(-1.5,1.5),{tint:v.shT||v.tint,pat:v.pat,seed:v.seed,pick:false})}

// ---- coups reçus ----
function applyHit(a,v,o){ // renvoie hit | block | parry | miss
  if(v.dead||v.inv>0)return'miss';const P=G.P;
  if(v===P&&P.hold&&!o.thr){const f=abs(wrap(ANG(P,a)-P.yaw));if(f<1.2){applyHit(a,P.hold,{...o,unblock:1});return'miss'}}
  const front=abs(wrap(atan2(-o.dx,-o.dz)-v.yaw)),px=v.x-o.dx*.25,pz=v.z-o.dz*.25,by=v.gy+1.2*v.scale;
  if(v===P){
    if(P.gw>.30&&P.guard&&front<(o.arrow?1.6:2.6)&&P.shield){const gv=a.clip||o.thr?garde(o.thr?null:a):P.gv;P.gv=gv;
      if(G.time-P.guardT<G.diff.par&&!o.arrow){G.stats.par++;P.play(P.dP=sauf(gv===1?['parH','parA']:gv===4?['parB','parry']:gv===2?['parG','parry','parA']:gv===3?['parD','parA']:['parry','parA','parD','parB'],P.dP),rnd(.95,1.08));G.duT=max(G.duT,1.1);for(const e of G.L)if(e.team&&e!==a&&e.tok)e.tok=false;play('clang',1,px,pz,1.15);sparks(px,by+.1,pz,22);G.stop=.09;G.cine=max(G.cine,.35);fury(.22);if(!o.thr&&!a.T.boss)stun(a,1.9);else if(a.T.boss){a.play('hitA');a.poiseV=0}UI.pop('Parade !');return'parry'}
      P.guardP-=o.dmg*(o.unblock?.034:.016);play('block',1,px,pz);splinters(px,by,pz,5);P.play(P.dB=P.dB===BLKS[gv]?pick(gv===0?['blkG','blkD']:gv===1?['blk','blkG']:['blk']):BLKS[gv],rnd(.9,1.1));if(!o.thr&&!o.arrow&&a.play&&!a.T.boss){a.kx-=o.dx*2.2;a.kz-=o.dz*2.2;a.chain=0}G.shake=max(G.shake,.25);P.kx+=o.dx*2.4;P.kz+=o.dz*2.4;vib(12);P.shF=.6;
      if(P.guardP<=0){P.guardP=0;P.guardBrk=1.6;P.play('hitA');play('crack',.8);UI.pop('Garde brisée');G.shake=.6}return'block'}
    const d=o.dmg*(o.thr||o.arrow?1:1);P.hp-=d;P.lastHurt=G.time;G.hurt=min(1,G.hurt+.45+d*.02);G.shake=max(G.shake,.3+d*.02);vib(35);bleed(px,by,pz,-o.dx*.3,-o.dz*.3,10,.8);impact(o.type||'s',o.heavy||0,1,null,0,.8);if(rnd()<.6)play('mal',.75,null,0,.92);P.blood=min(.48,P.blood+.04);P.flinch(-2.4,rnd(-3,3),rnd(-2,2));P.kx+=o.dx*(o.push||2);P.kz+=o.dz*(o.push||2);
    if(P.hold&&d>14)release(false);
    if(P.hp<=0){P.hp=0;kill(P,a,o);return'hit'}
    const sup=P.clip&&(P.clip.spin||P.clip.name==='slam'||P.clip.name==='charge'||P.clip.full);if(!sup&&(d>9||o.heavy))P.play(rnd()<.5?'hitA':'hitB');
    if(o.heavy>=2&&!P.hold&&!sup&&d>20){knock(P,o.dx*4.5,2.2,o.dz*4.5,.9)}return'hit'}
  // garde des autres combattants
  const st=v.state==='down'||v.state==='held'||v.state==='up'||v.stunT>0,busy=v.clip&&v.clip.hit.length&&v.ct<v.clip.d*.7;
  if(v.shield&&!st&&!o.unblock&&front<1.35&&!busy&&rnd()<v.T.blk*(o.heavy?.6:1)*(G.slow&&a===P?.35:1)){
    v.gv=o.type==='p'?0:o.dir>0?2:o.dir<0?3:rnd()<.5?1:4;v.play(BLKS[v.gv],rnd(.9,1.15));v.gw=1;play('block',.95,v.x,v.z);splinters(px,by,pz,6);v.shF=.5;v.kx+=o.dx*1.6;v.kz+=o.dz*1.6;if(a===P){v.shHp-=o.heavy?1.6:1;if(v.shHp<=0){breakShield(v);stun(v,.9)}}return'block'}
  let d=o.dmg*(v.T.arm||1);if(v.state==='down')d*=1.4;if(v.stunT>0&&a===P)d*=1.5;v.hp-=d;if(a===P){v.hpT=2.6;if(v.team&&!v.as)enChasse(v,2)}v.lastBy=a;
  v.flinch(o.type==='b'?-3.2:-2.4,(o.dir||rnd(-1,1))*-4,rnd(-1.5,1.5));v.kx+=o.dx*(o.push||1.6);v.kz+=o.dz*(o.push||1.6);
  const near=D2(v,P)<14;
  if(o.type==='b'){impact('b',o.heavy||0,v.T.arch===2||v.T.arch===4,v.x,v.z,a===P?.95:.6);if(near&&rnd()<.5)bleed(px,by+.32,pz,o.dx,o.dz,4,.5)}
  else{impact(o.type||'s',o.heavy||0,v.T.arch===2||v.T.arch===4,v.x,v.z,a===P?1:.6,v.hp<=0);bleed(px,by+rnd(-.1,.2),pz,o.dx+(o.dir||0)*o.dz*.8,o.dz-(o.dir||0)*o.dx*.8,near?(o.heavy?34:20):7,o.heavy?1.25:1);v.blood=min(.50,v.blood+(o.heavy?.17:.11));a.bw=min(.56,a.bw+.08);if(a===P)a.blood=min(.42,a.blood+.006)}
  if(v.hp>0&&rnd()<.24)play('mal',.34,v.x,v.z,v.tim);
  if(v.hp<=0){kill(v,a,o);return'hit'}
  if(o.launch||o.knock){knock(v,o.dx*(o.push||3)*.8,o.knock||2.8,o.dz*(o.push||3)*.8,1.0);return'hit'}
  if(v.state!=='held'&&v.state!=='down'){const pz_=v.T.poise||0;v.poiseV=(v.poiseV??1)-(o.heavy?.5:.2);if(rnd()>pz_||v.poiseV<0){v.poiseV=1;v.play(o.type==='p'||o.type==='b'&&rnd()<.6?'hitC':(o.dir||rnd(-1,1))>0?'hitA':'hitB',a===P?.9:1.1);v.cd=max(v.cd,.35);v.tok=false}}
  return'hit'}
function stun(e,t){if(e.dead||e.state)return;e.stunT=t;e.play('stun');e.guard=false;e.tok=false}
function knock(e,vx,vy,vz,t){if(e.dead||e.state==='held'&&!e.freeing)return;if(e===G.P&&G.P.hold)release(false);if(e.state==='down')return;e.startRag(vx,vy,vz);e.state='down';e.downT=t;e.tok=false;e.stunT=0;play('fall',.6,e.x,e.z)}
function kill(v,a,o){v.dead=true;v.deadT=0;v.tok=false;const P=G.P;if(P&&P.hold===v){P.hold=null;if(P.clip===CLIPS.hold)P.stop()}
  const pw=o.heavy?1.5:1,s=(o.push||2);v.blood=min(.54,v.blood+.10);
  const lent=!v.rag&&!o.launch&&!o.knock&&v!==P&&!v.T.boss&&v.state!=='held'&&v.state!=='exec'&&(o.heavy||0)<2&&rnd()<.38;if(lent){v.agT=rnd(.75,1.5);v.vx=v.vz=0;v.stunT=0;v.play('agony',rnd(.9,1.15))}
  else if(!v.rag)v.startRag(o.dx*(1.3*pw+s*.35)+v.kx*.3,(o.launch?3.4:.5+rnd(.9)),o.dz*(1.3*pw+s*.35)+v.kz*.3,[[1,o.dx*3*pw+(o.dir||0)*o.dz*1.6,.8,o.dz*3*pw-(o.dir||0)*o.dx*1.6],[2,o.dx*2.4*pw,.5,o.dz*2.4*pw]]);
  v.state='dead';rnd()<.55?play('death',.42,v.x,v.z,v.tim||1):play('mal',.4,v.x,v.z,(v.tim||1)*.82);if(o.type!=='b')bleed(v.x,v.gy+1.35,v.z,o.dx,o.dz,o.heavy?40:24,1.4);
  if(v.wp){const p=v.joint(10);dropItem(v.wp,p,rnd(-1.4,1.4),rnd(1,2.4),rnd(-1.4,1.4));v.wp=null}if(v.dual){v.dual=false}
  if(v.shield){dropItem('shield',v.joint(7),rnd(-1,1),rnd(.8,2),rnd(-1,1),{tint:v.shT||v.tint,pat:v.pat,seed:v.seed,pick:false});v.shield=false}
  if(v===P){lose();return}
  if(v.team){G.left--;if(a===P){const S=G.stats;S.kills++;fury(.11);rage(.085);tueries();if(D2(v,P)<2.6){if(R.lens<.12)R.lensN=rnd();R.lens=min(.60,R.lens+(o.heavy?.34:.20)*min(1,BL.k))}G.slowG=min(1,G.slowG+.10);P.hp=min(P.max,P.hp+4);if(o.thr)S.thr++;G.stop=max(G.stop,o.heavy?.10:.05)}if(v.T.boss)jarlDown()}else G.aleft--;
  if(G.left<=0&&G.state==='jeu')win()}
function fury(x){const a=G.fury|0;G.fury=min(3,G.fury+x);if((G.fury|0)>a){UI.pop(G.fury>=3?'Trois coups spéciaux prêts':'Coup spécial prêt');play('horn',.25,null,0,1.5)}}
// Furie : elle monte à chaque coup porté et, une fois pleine, tout s'emballe pendant quelques secondes
function rage(x){if(G.furieT>0||G.state!=='jeu')return;G.rage=min(1,G.rage+x);G.rageT=2.6;if(G.rage>=1)furie()}
function furie(){const P=G.P;G.furieT=9;G.stats.fur=(G.stats.fur||0)+1;UI.furie();play('shout',1,null,0,.72);play('roar',1);play('boom',.8);G.shake=.9;G.cine=max(G.cine,.35);vib(90);P.hp=min(P.max,P.hp+25);P.guardP=1;
  if(!P.hold&&!(P.clip&&/^fin|slam|whirl|charge/.test(P.clip.name))&&P.state==='')P.play('cri');part(6,P.x,ground(P.x,P.z)+.1,P.z,0,0,0,.6,1,6);dust(P.x,P.z,14,2);
  for(const v of G.L){if(v===P||v.dead)continue;const d=D2(P,v);if(v.team){if(d<6&&!v.T.boss){v.fear=rnd(1.2,2.2);if(d<4&&!v.state&&!v.stunT){const k=1/(d||1);v.kx+=(v.x-P.x)*k*5;v.kz+=(v.z-P.z)*k*5;v.play('hitA')}}}else if(d<16&&!v.clip&&rnd()<.6)taunt(v)}}
function taunt(e){e.play(e.shield&&e.wp!=='spear'&&rnd()<.6?'bang':'cheer',rnd(1,1.3));e.tauntT=rnd(.5,1.1);if(rnd()<.6)play('shout',.6,e.x,e.z,rnd(.85,1.1))}
function tueries(){const t=G.rt;G.kT=(G.kT||[]).filter(x=>t-x<1.1);G.kT.push(t);if(G.kT.length>=2){G.cine=max(G.cine,.55);if(G.kT.length>=3){UI.pop(['','','','Triple mort','Carnage'][min(4,G.kT.length)]);play('roar',.8)}}}
// secousse de caméra dans le sens du coup : lacet, tangage, recul
function kickCam(y,p,z){const k=G.kick;k[3]+=y;k[4]+=p;k[5]+=z}
function vib(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function release(push){const P=G.P,v=P.hold;if(!v)return;P.hold=null;if(P.clip===CLIPS.hold)P.stop();if(v.dead)return;v.state='';v.stop();v.cd=.8;if(push){v.kx+=sin(P.yaw)*5;v.kz+=cos(P.yaw)*5;stun(v,.7)}}

// ---- moment d'impact d'un clip ----
function arcHit(e,c,o={}){if(c.duo&&e.hi===1)c={...c,dmg:11,type:'b',arc:.95,reach:1.95,dir:0,push:3}; // bouclier d'abord, hache ensuite
  const P=G.P,slow=G.slow&&e===P,rc=(o.reach||c.reach)*e.scale+(slow?.7:0),ar=slow&&c.type!=='p'?2.4:(o.arc||c.arc)+(slow?.4:0);let n=0,best=0;const S=e===P?G.L.slice():[e.tgt];if(e!==P&&c.arc>1)for(const v of G.L)if(v!==e.tgt&&v.team!==e.team&&D2(e,v)<rc)S.push(v);
  for(const v of S){if(!v||v===e||v.dead||v.team===e.team||v===e.hold)continue;const d=D2(e,v);if(d>rc+.25*v.scale)continue;if(d>.5&&abs(wrap(ANG(e,v)-e.yaw))>ar)continue;const k=1/(d||1),dx=(v.x-e.x)*k,dz=(v.z-e.z)*k;
    let dm=c.dmg||10,q=1;if(e===P){q=(P.wp==='sword'&&!c.bash?1.12:1)*(o.mul||1)*(P.fin===v?6:1)*(G.furieT>0?1.35:1)}else dm=e.T.dmg*(c.heavy?1.35:1)*(v===P?G.diff.dmg:e.team?1.65:1.75);
    const r=applyHit(e,v,{dmg:dm*q*rnd(.9,1.12),dx,dz,dir:c.dir||0,type:c.type||'s',heavy:P.fin===v?2:c.heavy||0,push:o.push||c.push||1.6,unblock:c.unblock||o.unblock||P.fin===v||e===P&&G.furieT>0,launch:c.launch,knock:o.knock});
    if(r==='hit'||r==='block'){n++;if(r==='hit')best=1;if(e===P){if(c.bash)stun(v,1.1);if(slow){G.marked=G.marked||new Set();G.marked.add(v.id)}}}}
  if(e===P&&n){if(best){rage(.032*n);if(G.furieT>0)P.hp=min(P.max,P.hp+1.6*n);kickCam((c.dir||rnd(-.5,.5))*(c.heavy?-1.5:-.8),c.heavy?1.1:.45,c.heavy?-2.4:-1.1);G.combo=(G.combo||0)+1;G.comboT=2.6;G.stats.best=max(G.stats.best,G.combo);fury(.024*n)}G.stop=max(G.stop,c.heavy?.11:.062);G.shake=max(G.shake,c.heavy?.62:.32);vib(c.heavy?28:14)}
  return n}
function onHit(e,c,i){const P=G.P,fx=sin(e.yaw),fz=cos(e.yaw);
  if(c.arr){arrache(e);return}
  if(c.thr){doThrow(e);return}
  if(e===P){
    if(c.grab){let b=null,bd=2.1;for(const v of G.L){if(!v.team||v.dead||v.state==='down')continue;const d=D2(P,v);if(d<bd&&abs(wrap(ANG(P,v)-P.yaw))<1){b=v;bd=d}}
      if(!b){play('whoosh',.4);return}if(b.T.boss){play('grunt',.9,b.x,b.z,.7);b.play('bash');P.kx-=fx*6;P.kz-=fz*6;P.play('hitA');UI.pop('Trop fort pour être saisi');return}
      P.hold=b;P.holdT=0;b.state='held';b.stunT=0;b.tok=false;b.guard=false;b.play('held');play('grunt',.9,b.x,b.z);impact('b',0,0,null,0,.5);P.play('hold');vib(20);return}
    if(c.name==='finA'||c.name==='finL'){const v=P.fin;if(!v||v.dead)return;if(!i){v.blood=min(.5,v.blood+.12);v.state='exec';v.stunT=0;v.tok=false;v.play('kneel');bleed(v.x-fx*.2,v.gy+(c.name==='finA'?.55:1.05),v.z-fz*.2,fx+rnd(-.6,.6),fz+rnd(-.6,.6),14,.9);impact(c.name==='finA'?'s':'p',1,v.T.arch===2,v.x,v.z,1);play('mal',.85,v.x,v.z,v.tim*.92);G.stop=.07;kickCam(-1,.5,-1);vib(20)}
      else{v.state='exec';applyHit(P,v,{dmg:9999,dx:fx,dz:fz,type:c.name==='finA'?'s':'p',heavy:2,unblock:1,push:.4});bleed(v.x,v.gy+1.1,v.z,-fx*.5,-fz*.5,26,1.2);bleed(v.x,v.gy+1.1,v.z,rnd(-1,1),rnd(-1,1),20,1.1);impact('s',2,0,null,0,.8,1);G.stop=.15;G.shake=.85;kickCam(0,1.6,-2);vib(60);rage(.15);fury(.10);G.stats.exec=(G.stats.exec||0)+1;if(BL.k){R.lensN=rnd();R.lens=.72*min(1,BL.k)}for(const q of G.L)if(q.team&&!q.dead&&!q.T.boss&&D2(P,q)<7)q.fear=rnd(.9,1.9)}return}
    if(c.name==='pick'){takeNear();return}
    if(c.name==='heave'){const v=P.hold;if(!v)return;P.hold=null;v.freeing=true;v.startRag(fx*8.5,4.2,fz*8.5);v.freeing=false;v.state='down';v.downT=1.2;v.flyT=1.1;v.hit=new Set();v.hp-=22;v.hpT=2;impact('b',1,0,v.x,v.z,.9);play('mal',.8,v.x,v.z,v.tim);play('air',.6);G.shake=.35;vib(25);if(v.hp<=0){v.hp=0;kill(v,P,{dx:fx,dz:fz,type:'b'})}return}
    if(c.name==='holdHit'){const v=P.hold;if(!v)return;applyHit(P,v,{dmg:17,dx:fx,dz:fz,type:'b',unblock:1});G.stop=.06;G.shake=.4;if(!v.dead)v.flinch(-6,0,2);return}
    if(c.name==='exec'){const v=P.hold;if(!v)return;G.cine=max(G.cine,.5);applyHit(P,v,{dmg:999,dx:fx,dz:fz,type:'s',heavy:2,unblock:1,dir:1});G.stop=.12;G.shake=.6;return}
    if(c.name==='slam'){const x=P.x+fx*.9,z=P.z+fz*.9;play('boom',1);play('thunder',.9);play('crack',.7);R.flash=1;G.bolt={t:0,x,z,s:rnd(99)};G.shake=1.3;kickCam(0,2.4,-3);G.stop=.11;vib(80);dust(x,z,22,2.6);part(6,x,ground(x,z)+.1,z,0,0,0,.55,1,5.2);sparks(x,ground(x,z)+.2,z,18);for(let k=0;k<26;k++)part(4,x+rnd(-.6,.6),ground(x,z)+.1,z+rnd(-.6,.6),rnd(-4,4),rnd(2,6),rnd(-4,4),1.4,rnd(.02,.05));
      for(const v of G.L){if(!v.team||v.dead)continue;const d=hypot(v.x-x,v.z-z);if(d>4.8)continue;const k=1/(d||1),dx=(v.x-x)*k,dz=(v.z-z)*k;applyHit(P,v,{dmg:d<1.8?110:58,dx,dz,type:d<1.8?'s':'b',heavy:2,unblock:1,push:7,knock:v.T.boss?0:3.6})}return}
    const n=arcHit(P,c,{mul:c.name==='whirl'?1.0:1,push:c.name==='whirl'?3:0});if(!n)G.miss=1;return}
  arcHit(e,c)}
CLIPS.whirl.dmg=34;CLIPS.whirl.arc=PI;CLIPS.whirl.reach=2.75;CLIPS.whirl.type='s';CLIPS.whirl.dir=1;CLIPS.whirl.heavy=1;
function doThrow(e){const P=G.P,k=e.wp;if(!k)return;const t=e===P?e.thT:e.tgt,ax=sin(e.yaw),az=cos(e.yaw),p=e.wpos||e.joint(10);let dx=ax,dy=.06,dz=az;const sp=k==='spear'?23:18;
  if(t&&!t.dead){const d=D2(e,t),T=d/sp;dx=t.x+t.vx*T*.7-p[0];dz=t.z+t.vz*T*.7-p[2];dy=t.gy+1.22*t.scale-p[1]+.5*(k==='spear'?3.4:4.4)*T*T;const l=hypot(dx,dz)||1;dy/=l;dx/=l;dz/=l}
  throwItem(e,k,dx,dy,dz,sp,e===P?(k==='spear'?92:k==='sword'?64:78):e.T.dmg*1.2*(t===P?G.diff.dmg:.6));play('whoosh',1,e.x,e.z,.8);play('grunt',.7,e.x,e.z);
  if(e===P){e.wp=null;e.reeq=.34}else{e.wp=null;e.setWeapon('axe');e.wp='axe'}}
function takeNear(){const P=G.P,t=nearItem(2.1);if(!t)return;if(t.st==='stuck'){const v=t.in;v.stuck=v.stuck.filter(k=>k.item!==t);bleed(t.x,t.y,t.z,rnd(-.5,.5),rnd(-.5,.5),12,.7);impact('p',0,0,t.x,t.z,.6)}
  G.items.splice(G.items.indexOf(t),1);if(P.wp){if(!P.back)P.back=P.wp;else{const o=P.wp;dropItem(o,P.joint(10),rnd(-1,1),1.4,rnd(-1,1))}}P.reeq=0;P.setWeapon(t.kind);play('step',.8);play('clang',.18,null,0,1.4)}
function nearItem(r){const P=G.P;let b=null,bd=r;for(const t of G.items){if(!t.pick||t.st==='fly'||t.st==='loose')continue;if(t.st==='stuck'&&!t.in.dead)continue;const d=hypot(t.x-P.x,t.z-P.z);if(d<bd){b=t;bd=d}}return b}
