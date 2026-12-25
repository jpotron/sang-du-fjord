// ============================================================
// 14. JOUEUR
// ============================================================
const IN={mx:0,my:0,block:false,atkT:0,atk:false,buf:null,cdx:0,cdy:0,camT:0,keys:{}};
const press=(a)=>{if(G.state!=='jeu')return;IN.buf={a,t:performance.now()}};
const CANCEL={ax1:.25,ax2:.24,ax3:.42,ax4:.46,sp1:.26,sp2:.27,sp3:.42,axH:.68,spH:.62,bash:.25,thA:.38,thS:.40,pick:.27,grab:.30,holdHit:.28,exec:.62,heave:.42,roll:.54,dive:1.0,whirl:1.24,slam:1.02,charge:.88,hitA:.26,hitB:.26,blk:.05,blkH:.05,blkG:.05,blkD:.05,blkB:.05,parry:.10,parH:.10,parG:.10,parD:.10,parB:.10,parA:.12,ax5:.27,ax6:.29,ax7:.28,ax8:.22,ax9:.46,axW:.70,sw1:.26,sp4:.28,sp5:.32,sp6:.40,bash2:.26,hold:0,up:.55,stun:9,finA:1.12,finL:1.12,cri:.40,hitC:.30,arrache:.36};
// Répertoire : [geste, côté de départ, côté d'arrivée, poids]. D droite, G gauche, * peu importe.
const COUPS={axe:[['ax1','D','G',1.2],['ax5','D','G',1.1],['ax3','*','D',.8],['ax8','D','D',.55],['ax9','D','D',.7],['ax4','D','G',.35],['ax2','G','D',1.2],['ax6','G','D',1],['ax7','G','D',1.1]],
 sword:[['ax1','D','G',1.1],['ax5','D','G',1.1],['sw1','D','D',1],['ax3','*','D',.5],['ax4','D','G',.3],['ax2','G','D',1.1],['ax7','G','D',1.2],['ax6','G','D',.8]],
 spear:[['sp1','*','D',1],['sp2','*','D',1],['sp4','*','D',1],['sp6','*','D',.8],['sp5','D','D',.8],['sp3','*','D',.4]]};
// choisit un coup différent des deux derniers, qui part de là où l'arme se trouve
function coup(k,t){const P=G.P,now=G.rt;if(now-P.lastA>.85||P.ck!==k)P.cote='D';P.ck=k;P.lastA=now;P.der=P.der||[];let n=0;for(const v of G.L)if(v.team&&!v.dead&&D2(P,v)<2.8)n++;
  let S=0;const L=COUPS[k].filter(c=>(c[1]==='*'||c[1]===P.cote)&&!P.der.includes(c[0])).map(c=>{const q=CLIPS[c[0]];let w=c[3];if(n>1&&q.arc>1)w*=1.7;if(n<2&&c[0]==='ax4')w*=.3;if(t&&t.state==='down')w*=q.low||c[0]==='ax3'?4:.4;if(t&&D2(P,t)>2.9&&(c[0]==='ax8'||c[0]==='ax6'))w*=.4;S+=w;return[c,w]});
  let r=rnd()*S,c=L[0][0];for(const[x,w]of L){c=x;if((r-=w)<=0)break}P.cote=c[2];P.der.push(c[0]);if(P.der.length>2)P.der.shift();return c[0]}
const sauf=(L,d)=>pick(L.filter(x=>x!==d));
function stick(){if(G.state!=='jeu')return{x:0,z:0,m:0,lx:0,ly:0};let x=IN.mx,y=IN.my;const k=IN.keys;if(k.KeyW||k.ArrowUp)y=1;if(k.KeyS||k.ArrowDown)y=-1;if(k.KeyA||k.ArrowLeft)x=-1;if(k.KeyD||k.ArrowRight)x=1;let m=hypot(x,y);if(m>1){x/=m;y/=m;m=1}
  const s=sin(G.cy),c=cos(G.cy);return{x:s*y-c*x,z:c*y+s*x,m,lx:x,ly:y}}
function findTarget(r,dir,cone=PI){const P=G.P;let b=null,bs=1e9;for(const v of G.L){if(!v.team||v.dead||v.rout&&D2(P,v)>4||v===P.hold)continue;const d=D2(P,v);if(d>r)continue;const a=abs(wrap(ANG(P,v)-dir));if(a>cone)continue;let s=d+a*(d>1.6?1.9:.9)+(v.state==='down'?1.6:0);if(G.slow&&G.marked&&G.marked.has(v.id))s+=5;if(s<bs){b=v;bs=s}}return b}
function facing(v){const P=G.P;P.yaw=P.yaw+wrap(ANG(P,v)-P.yaw)*.999}
const nmOk=P=>P.state===''&&(!P.clip||!/^(arrache|roll|dive|whirl|slam|charge|fin)/.test(P.clip.name));
function pPlay(n,r=1){const P=G.P;if(G.furieT>0&&!/^(fin|hit|roll|dive)/.test(n))r*=1.24;P.spin=0;P.lun=null;const c=P.play(n,r);return c}
function act(a){const P=G.P,S=stick(),dir=S.m>.3?atan2(S.x,S.z):null;
  if(P.hold){
    if(a==='atk'){pPlay(P.wp&&P.wp!=='spear'?'exec':'holdHit');play('whoosh',.6);return}
    if(a==='throw'||a==='grab'){if(dir!==null)P.yaw=dir;const t=findTarget(9,P.yaw,.9);if(t)facing(t);pPlay('heave');play('grunt',.9);return}
    if(a==='roll'){release(true)}}
  if(a==='atk'||a==='heavy'){
    if(!P.wp){if(P.back){P.wp=P.back;P.back=null;P.reeq=0;P.setWeapon(P.wp)}else if(nearItem(2.1)){act('pick');return}} // mains vides : la seconde arme, sinon celle qui traîne au sol, sinon le bouclier
    if(!P.wp||a==='atk'&&P.guard&&P.shield&&(IN.block||IN.keys.ShiftLeft))a='bash';
    const k=P.wp||'bash';
    const t=findTarget(G.slow?7:a==='heavy'?4.6:3.9,dir??P.yaw,dir!==null?1.35:PI);
    let n=a==='bash'?(P.dB=sauf(['bash','bash2'],P.dB)):a==='heavy'?(k==='spear'?'spH':(P.dH=sauf(['axH','axW'],P.dH))):coup(k,t);
    P.fin=null;if(t&&a!=='bash'&&!t.T.boss&&!t.rag&&(t.stunT>0||t.hp<t.max*.34)&&D2(P,t)<3&&(t.stunT>0||G.rt>G.nextFin)){P.fin=t;n=k==='spear'?'finL':'finA';G.nextFin=G.rt+4.5;P.inv=1.5;G.finS=rnd()<.5?-1:1}
    if(t)facing(t);else if(dir!==null)P.yaw=dir;
    const c=pPlay(n,(P.wp==='sword'&&k==='sword'?1.18:1.06)*(P.fin?.96:rnd(.96,1.06))),d=t?D2(P,t):0;P.lun=P.fin?0:t?clamp(d-c.reach*.70,-.2,G.slow?5:a==='heavy'?2.8:2.5):c.lunge[2];
    if(rnd()<(c.heavy?.8:.3))play(c.heavy?'shout':'grunt',.55);P.swT=c.hit[0]-.09;return}
  if(a==='grab'){const t=findTarget(3.4,dir??P.yaw,dir!==null?1.3:PI);if(t)facing(t);else if(dir!==null)P.yaw=dir;pPlay('grab',1.05);P.lun=t?clamp(D2(P,t)-.95,0,2.2):.8;return}
  if(a==='roll'){P.yaw=dir??P.yaw;const dive=S.m>.75&&hypot(P.vx,P.vz)>3.6;pPlay(dive?'dive':'roll',dive?1:1.05);P.rv=dive?7.2:5.6;P.hitS=new Set();if(dive){P.vh=2.5;P.h=.02;play('shout',.5)}play('air',.5);P.inv=dive?.0:.42;P.guard=false;return}
  if(a==='throw'){if(!P.wp){if(P.back){P.wp=P.back;P.back=null;P.setWeapon(P.wp)}else{UI.pop('Ramasse une arme');return}}
    const t=findTarget(30,dir??G.cy,dir!==null?.55:.75)||findTarget(9,P.yaw,1.2);P.thT=t;if(t)facing(t);else P.yaw=dir??G.cy;pPlay(P.wp==='spear'?'thS':'thA',1.1);return}
  if(a==='pick'){const t=nearItem(2.1);if(t){P.yaw=atan2(t.x-P.x,t.z-P.z);pPlay('pick',1.2)}return}
  if(a==='swap'){if(P.back){const w=P.wp;P.wp=P.back;P.back=w;P.setWeapon(P.wp);play('clang',.12,null,0,1.6)}return}
  if(a==='s1'||a==='s2'||a==='s3'){if(G.fury<1)return;G.fury-=1;G.stats.spec++;play('shout',1,null,0,.85);if(a==='s1'){pPlay('whirl');P.inv=.2;P.combo=0}
    else if(a==='s2'){const t=findTarget(8,dir??G.cy,1.1);if(t)facing(t);else if(dir!==null)P.yaw=dir;pPlay('slam');P.jmp=t?clamp(D2(P,t)-.7,1,6.5):3.6;P.inv=.72;G.cine=.25}
    else{P.yaw=dir??(findTarget(12,G.cy,.8)?ANG(P,findTarget(12,G.cy,.8)):P.yaw);pPlay('charge');P.hitS=new Set();P.inv=.9}}}
function playerTick(dt,real){const P=G.P,S=stick();P.lvY=P.yaw;if(P.dead){bodyTick(P,dt);return}
  P.inv=max(0,P.inv-dt);if(P.state==='down'){bodyTick(P,dt);if(!P.rag&&P.state==='down')P.state='up';return}if(P.state==='up'&&(!P.clip||P.clip.name!=='up'))P.state='';
  if(P.reeq>0){P.reeq-=dt;if(P.reeq<=0){P.wp=P.back;P.back=null;P.setWeapon(P.wp)}}
  // garde
  const c=P.clip,free=!c||P.ct>=(CANCEL[c.name]??c.d),bk=!!(IN.block||IN.keys.ShiftLeft);if(bk&&!P.bk0)P.tap=.34;P.bk0=bk;P.tap=max(0,(P.tap||0)-real);const wantG=G.state==='jeu'&&(bk||P.tap>0)&&P.shield&&!P.hold&&!(P.guardBrk>0),coupe=c&&c.hit.length&&!c.heavy&&!c.full&&!c.thr&&!c.arr&&!c.grab&&!c.spin&&(P.ct<c.hit[0]-.03||P.ct>c.hit[0]+.03);P.guardBrk=max(0,(P.guardBrk||0)-dt);
  const g=wantG&&(free||coupe||c&&(c.blk||c.par||c.bash));if(g&&coupe&&!c.bash)P.stop(.07);if(g&&!P.guard)P.guardT=G.time;P.guard=g;{const m=G.menace;if(g&&m&&m!==P.gvM){P.gvM=m;P.gv=garde(m)}else if(!m)P.gvM=null;if(!g)P.gvN=rnd()*3|0;else if(!m&&!P.gvM&&G.time-P.guardT<.02)P.gv=[0,2,3][P.gvN]}P.gw=damp(P.gw,g?1:0,g?26:12,dt);P.guardP=min(1,P.guardP+dt*(g?.05:.24));
  if(G.state==='gagne'){IN.buf=null;IN.atk=false;if(P.hold)release(false);if(!P.clip&&G.ended++>20)P.play('cheer',.9)}
  if(P.stuck.length){P.stkT=(P.stkT||0)+dt;if(P.stkT>.5&&free&&!IN.buf&&!P.hold&&(!P.guard||P.stkT>2)&&nmOk(P)){pPlay('arrache');play('grunt',.8)}else if(P.stkT>4)arrache(P)}else P.stkT=0; // une lance ne reste pas dans le corps
  if(!P.wp&&!P.back&&!P.clip&&!(P.reeq>0)&&!P.hold&&G.state==='jeu'&&nearItem(1.35))act('pick');
  // actions en attente
  const now=performance.now();if(IN.buf&&now-IN.buf.t>(G.slow?800:420))IN.buf=null;
  if(IN.buf){const a=IN.buf.a,urgent=a==='roll'&&c&&!['hitA','hitB','hitC','finA','finL','whirl','slam','charge','roll','dive','exec','up'].includes(c.name);if(free||urgent){IN.buf=null;act(a)}}
  if(IN.atk&&IN.atkT&&now-IN.atkT>300&&free&&!P.hold){IN.atkT=0;act('heavy')}
  // vitesse
  const cl=P.clip,nm=cl&&cl.name;let sp=0;const run=S.m>.55?5.3:2.4;if(!P.clip||cl.blk||nm==='hold'||P.ct>=(CANCEL[nm]??9)+.03&&nm!=='up')sp=S.m>.12?(P.guard?2.1:P.hold?2.2:run*(S.m>.55?1:S.m/.55)):0;else if(nm==='whirl')sp=S.m*3.4;else if(nm==='arrache')sp=S.m*2.6;else if(cl&&!cl.full&&!cl.lunge)sp=S.m*1.2;
  if(sp&&P.clip&&P.ct>=(CANCEL[nm]??9)+.03&&nm!=='hold'&&!cl.blk&&nm!=='whirl')P.stop(.12);
  if(P.lastHurt&&G.time-P.lastHurt>5&&P.hp<P.max)P.hp=min(P.max,P.hp+G.diff.reg*dt);
  const m=S.m||1,tx=S.x/m*sp,tz=S.z/m*sp;P.vx=damp(P.vx,tx,sp?11:13,dt);P.vz=damp(P.vz,tz,sp?11:13,dt);
  let near=null;if(!cl||cl.blk||nm==='hold')near=findTarget(P.guard?8:4.6,P.guard?G.cy:P.yaw,P.guard?1.4:PI);P.near=near;
  let wy=null;if(P.hold)wy=S.m>.3?atan2(S.x,S.z):null;else if(P.guard)wy=G.menace?ANG(P,G.menace):near?ANG(P,near):G.cy;else if(sp>.1&&(!cl))wy=atan2(S.x,S.z);else if(!cl&&near)wy=ANG(P,near);else if(!cl&&!near&&S.m<.1)wy=null;
  const py=P.yaw;if(wy!==null)P.yaw=dampA(P.yaw,wy,P.hold?5:P.guard?(G.menace?30:12):sp>.1?13:7,dt);P.turn=damp(P.turn,wrap(P.yaw-py)/max(dt,.001),12,dt);P.look=near&&!P.guard&&sp>.1?clamp(wrap(ANG(P,near)-P.yaw),-.9,.9)*.7:0;
  // mise à mort : la victime est tenue devant le héros jusqu'au coup final
  if(P.fin){const v=P.fin;if(!cl||nm!=='finA'&&nm!=='finL'){if(v.state==='exec'&&!v.dead){v.state='';v.stop();stun(v,.6)}P.fin=null}
    else{P.vx=P.vz=0;if(!v.dead&&!v.rag){const X=P.x+sin(P.yaw)*1.12,Z=P.z+cos(P.yaw)*1.12;v.x=damp(v.x,X,16,dt);v.z=damp(v.z,Z,16,dt);v.vx=v.vz=v.kx=v.kz=0;v.yaw=dampA(v.yaw,P.yaw+PI,14,dt);if(P.ct>.16&&P.ct<.30||P.ct>.64)G.cine=max(G.cine,.05)}}}
  // mouvements propres aux clips
  const fx=sin(P.yaw),fz=cos(P.yaw);
  if(cl){const p0=P.ct;advance(P,dt);const p1=P.ct,q=(a,b)=>max(0,min(p1,b)-max(p0,a))/(b-a);
    if(P.swT&&p1>=P.swT){P.swT=0;play('whoosh',cl.heavy?.9:.6,null,0,cl.heavy?.8:1.05)}
    if(P.clip===cl){if(cl.lunge&&P.lun){const k=q(cl.lunge[0],cl.lunge[1])*P.lun;P.x+=fx*k;P.z+=fz*k}
      if(cl.hop){const u=clamp((p1-cl.hop[0])/(cl.hop[1]-cl.hop[0]));P.h=sin(PI*u)*cl.hop[2]}
      if(nm==='roll'){const v=P.rv*(1-smooth(.44,.66,p1))*smooth(0,.08,p1);P.vx=fx*v;P.vz=fz*v;if(p1>.1&&p1<.5&&rnd()<dt*30)dust(P.x,P.z,1,.8)}
      if(nm==='dive'){const v=P.rv*(1-smooth(.86,1.1,p1))*smooth(.02,.12,p1);P.vx=fx*v;P.vz=fz*v;P.inv=max(P.inv,p1>.45&&p1<.95?.05:0);if(p1>.12&&p1<.62)for(const v of G.L)if(v.team&&!v.dead&&v.state!=='down'&&!P.hitS.has(v.id)&&D2(P,v)<1.15){P.hitS.add(v.id);applyHit(P,v,{dmg:20,dx:fx,dz:fz,type:'b',push:6,knock:v.T.boss?0:2.6,unblock:1,heavy:1});G.stop=.05;G.shake=.4;vib(25)}if(p1>.5&&p0<=.5){dust(P.x,P.z,7,1);play('fall',.6)}}
      if(nm==='slam'){const u=clamp((p1-.18)/.54);P.h=sin(PI*pow(u,.85))*1.75*(u<1?1:0);const k=q(.20,.70)*P.jmp;P.x+=fx*k;P.z+=fz*k}
      if(nm==='charge'){const v=p1>.12&&p1<.86?10.5:0;P.vx=fx*v;P.vz=fz*v;if(S.m>.3)P.yaw=dampA(P.yaw,atan2(S.x,S.z),2.4,dt);if(v){if(rnd()<dt*40)dust(P.x,P.z,1,1);for(const v of G.L)if(v.team&&!v.dead&&v.state!=='down'&&!P.hitS.has(v.id)&&D2(P,v)<1.6&&abs(wrap(ANG(P,v)-P.yaw))<1.4){P.hitS.add(v.id);const a=wrap(ANG(P,v)-P.yaw),s=a>0?1:-1;applyHit(P,v,{dmg:34,dx:fx+cos(P.yaw)*s*.5,dz:fz-sin(P.yaw)*s*.5,type:'b',heavy:2,push:8,knock:v.T.boss?0:3.4,unblock:1});play('block',1);splinters(v.x,v.gy+1.2,v.z,8);G.stop=.05;G.shake=.55;vib(30)}}}
      if(nm==='whirl'&&(p1*5.6|0)!==(p0*5.6|0)&&p1<1.2)play('whoosh',.9,null,0,.9);}}
  if(!P.clip||!['axH','spH','slam','dive'].includes(P.clip.name)){if(P.h>0)P.h=max(0,P.h-dt*5)}
  if(P.clip&&P.clip.name==='dive'){P.vh-=9*dt;P.h=max(0,P.h+P.vh*dt)}
  if(P.hold){const v=P.hold;P.holdT+=dt;v.x=P.x+fx*.64;v.z=P.z+fz*.64;v.yaw=P.yaw+PI;v.vx=P.vx;v.vz=P.vz;if(P.holdT>4.2*(v.T.arch===3?.6:1)&&nm==='hold'){release(false);v.play('bash');P.kx-=fx*4;P.kz-=fz*4;P.play('hitA');play('grunt',.8,v.x,v.z);UI.pop('Il s’est dégagé')}else if(!P.clip)P.play('hold')}
  bodyTick(P,dt)}
function advance(e,dt){const c=e.clip;if(!c)return;const h=c.hit.length?c.hit[0]:0;if(e.tele>0&&e.ct<h){ // l'arme monte, reste en l'air, puis s'abat à pleine vitesse : on a le temps de la voir venir
    e.tw+=dt;const kw=min(c.k[1].t,h-.05),b=e.tele-(h-kw)/1.05,a=min(e.tele*.42,b*.8),u=e.tw;e.ct=u<a?kw*.9*smooth(0,a,u):u<b?kw*(.9+.1*(u-a)/(b-a)):min(h,kw+(u-b)*1.05)}
  else e.ct+=dt*e.rate*(e.ct<h-.05?e.win||1:1);while(e.clip===c&&e.hi<c.hit.length&&e.ct>=c.hit[e.hi]){const i=e.hi++;onHit(e,c,i)}if(e.clip===c&&!c.loop&&e.ct>=c.d)e.stop()}
// physique commune : poussées, limites, corps au sol
function bodyTick(e,dt){
  if(e.rag){e.ragT=(e.ragT||0)+dt;if(e.flyT>0){e.flyT-=dt;const g=e.rag;if(e.flyT>.2)for(const v of G.L)if(v.team&&v!==e&&!v.dead&&v.state!=='down'&&!e.hit.has(v.id)&&hypot(v.x-g.x,v.z-g.z)<1.05){e.hit.add(v.id);const k=1/(hypot(g.v[0],g.v[2])||1);applyHit(G.P,v,{dmg:24,dx:g.v[0]*k,dz:g.v[2]*k,type:'b',push:5,knock:v.T.boss?0:2.4,unblock:1,heavy:1});play('fall',.8,v.x,v.z)}}
    if(e.dead){e.deadT+=dt;if(e.deadT<2.6&&rnd()<dt*7)splat(e.rag.p[3]+rnd(-.2,.2),e.rag.p[5]+rnd(-.2,.2),rnd(.16,.30)+e.deadT*.10);if(e.rag.still>.7||e.deadT>6)e.frozen=true}
    else{e.downT-=dt;if(e.downT<=0&&(e.rag.still>.1||e.rag.t>2.4)){e.endRag();e.state='up';return}}
    const r=hypot(e.x,e.z);if(r>ARENA+3){const g=e.rag;g.v[0]-=e.x/r*dt*20;g.v[2]-=e.z/r*dt*20}return}
  e.x+=(e.vx+e.kx)*dt;e.z+=(e.vz+e.kz)*dt;const k=exp(-6.5*dt);e.kx*=k;e.kz*=k;
  if(!e.rout){const r=hypot(e.x,e.z),lim=e.isPlayer?ARENA:ARENA+(e.rushT>0?9:1);if(r>lim){e.x*=lim/r;e.z*=lim/r}}
  const s0=e.stp||0,s1=e.phase*2|0;if(s0!==s1){e.stp=s1;const v=hypot(e.vx,e.vz);if(v>1&&(e.isPlayer||rnd()<.3)){play(G.pi===1&&SND.neige?'neige':'step',e.isPlayer?.22+.04*v:.25,e.x,e.z);if(v>3.4&&rnd()<.4)dust(e.x,e.z,1,.5)}}}

// ============================================================
// 15. IA
// ============================================================
function ai(e,dt){const P=G.P,T=e.T;
  e.hpT=max(0,e.hpT-dt);e.shF=max(0,(e.shF||0)-dt*3);e.glint=max(0,(e.glint||0)-dt*2.4);
  if(e.dead){if(e.agT>0){e.agT-=dt;e.ct+=dt*e.rate;if(rnd()<dt*9)bleed(e.x+sin(e.yaw)*.15,e.gy+(e.ct>.5?.75:1.15),e.z+cos(e.yaw)*.15,sin(e.yaw)*.5,cos(e.yaw)*.5,3,.55);if(e.agT<=0){const a=e.yaw+rnd(-.9,.9)+(rnd()<.35?PI:0);e.startRag(sin(a)*1.3,.1,cos(a)*1.3)}}bodyTick(e,dt);return}
  if(e.state==='exec'){e.ct+=dt;e.vx=e.vz=0;e.gw=0;if(G.P.fin!==e){e.state='';e.stop()}return}
  if(e.state==='down'){bodyTick(e,dt);return}
  if(e.state==='up'){advance(e,dt);if(!e.clip)e.state='';return}
  if(e.state==='held'){e.ct+=dt;return}
  e.cd-=dt;e.rushT=max(0,e.rushT-dt);e.fear=max(0,(e.fear||0)-dt);
  {const r=e.rushT>0&&(e.wp==='axe'||e.wp==='sword')&&!e.dual&&hypot(e.vx,e.vz)>2.5,b=r?BASES.rue:BASES[e.baseName]||BASES.axe;if(e.base!==b&&!e.dead){e.base=b;if(!e.clip)e.fade(.22)}}
  if(e.tauntT>0){e.tauntT-=dt;if(e.tauntT<=0&&e.clip&&e.clip.loop&&!e.stunT)e.stop(.2)}
  if(e.stunT>0){e.stunT-=dt;e.ct+=dt;e.vx=damp(e.vx,0,8,dt);e.vz=damp(e.vz,0,8,dt);e.gw=damp(e.gw,0,14,dt);if(e.stunT<=0)e.stop();bodyTick(e,dt);return}
  if(e.rout||G.state==='gagne'&&!e.team||G.state==='perdu'&&e.team){ // déroute ou victoire
    if(e.rout){e.yaw=dampA(e.yaw,atan2(e.x*.3-e.x*0,1),5,dt);e.clip&&e.stop();e.vx=damp(e.vx,sin(e.yaw)*5.6,4,dt);e.vz=damp(e.vz,cos(e.yaw)*5.6,4,dt);e.gw=0;if(e.z>43)e.gone=true}
    else{e.vx=damp(e.vx,0,6,dt);e.vz=damp(e.vz,0,6,dt);e.gw=0;if(!e.clip&&e.cd<0)e.play('cheer',rnd(.8,1.2));e.clip&&(e.ct+=dt)}bodyTick(e,dt);return}
  if(e.stuck.length){e.stkT=(e.stkT||0)+dt;if(e.stkT>1.1&&!e.clip)e.play('arrache',.95)}else e.stkT=0;
  e.think-=dt;const ligne=e.team&&!e.as&&!T.boss;
  if(!e.tgt||e.tgt.dead||e.tgt.rout||e.think<=0){e.think=rnd(.5,1.1);let b=null,bs=1e9;for(const v of G.L){if(v.team===e.team||v.dead||v.rout)continue;const d=D2(e,v);let s=d+rnd(1.2)+(v===e.tgt?-1.4:0);
      if(e.team)s+=v===P?(T.boss||e.as===2?-5:e.as===1?3:-2):(v.foes||0)*1.5;
      else{const seul=!v.as&&!v.T.boss;if(seul&&d>2.8||d>(v.as===2?7:12))continue;s+=(v.foes||0)*3+abs(v.x-e.sx)*.3;if(v.as===2&&e.tgt!==v&&G.nearA>1)s+=9} // un allié ne se jette pas seul sur la ligne d'en face
      if(s<bs){bs=s;b=v}}if(!e.team&&bs>13)b=null;if(b!==e.tgt)e.tok=false;e.tgt=b}
  const v=e.tgt,cl=e.clip,nm=cl&&cl.name;let dvx=0,dvz=0;
  if(cl){const p0=e.ct;advance(e,dt);if(e.clip===cl&&cl.lunge&&e.lun){const k=max(0,min(e.ct,cl.lunge[1])-max(p0,cl.lunge[0]))/(cl.lunge[1]-cl.lunge[0])*e.lun;e.x+=sin(e.yaw)*k;e.z+=cos(e.yaw)*k}
    if(!e.clip&&cl.hit.length&&!cl.thr&&!cl.arr){if(e.chain>0&&v&&!v.dead&&D2(e,v)<3.2){e.chain--;aiAttack(e,v,true)}else{e.tok=false;e.cd=rnd(...T.cd)*(v===P?1:.85)}}}
  const d=v?D2(e,v):99,a=v?ANG(e,v):0,onP=v===P,rch=(e.wp==='spear'?2.45:e.wp==='dane'?2.5:1.85)*e.scale,wind=cl&&cl.hit.length&&!cl.arr&&e.ct<cl.hit[0],tr=cl?(wind?(e.ct<cl.hit[0]*.62?5:.8):1.5):9,py=e.yaw;
  if(ligne||!v){ // ---- dans le rang : chacun rejoint sa place, bouclier levé, face à l'adversaire
    const ox=e.sx-e.x,oz=e.sz-e.z,l=hypot(ox,oz)||.001,loin=l>3,face=e.team?PI:0;
    let w=loin?atan2(ox,oz):v&&d<16&&abs(wrap(a-face))<1.15?a:v&&d<5?a:face;e.yaw=dampA(e.yaw,w,cl?tr:6,dt);
    if(!cl||cl.blk){const s=l>.2?min(T.spd*(l>7||e.rushT>0?1.55:1.15),l*1.9):0;dvx=ox/l*s;dvz=oz/l*s;
      if(ligne&&v){
        if(onP&&d<3.3&&G.hc<G.diff.grp+1){enChasse(e,2);G.hc++}else if(!onP&&d<2.7)enChasse(e,1); // on vient à son contact : il se bat
        else if(d<rch+.3&&e.cd<=0&&!onP)aiAttack(e,v);
        else if(d<2.6){dvx-=sin(a)*1.6;dvz-=cos(a)*1.6}
        else if(e.wp==='spear'&&T.thr&&onP&&!loin&&d>6&&d<18&&G.thrT<=0&&!G.menace&&!G.duN&&visible(e)&&P.state!=='down'&&G.state==='jeu'){G.thrT=rnd(...G.diff.thr);e.play('thS');e.al=0;e.tele=G.diff.tele*1.15;e.glint=1;G.duT=max(G.duT,1.5)}
        else if(!loin&&rnd()<dt*.09)taunt(e)}}
    e.guard=e.shield&&!cl&&!loin&&(e.team||!!v)}
  else{const dx=(v.x-e.x)/(d||1),dz=(v.z-e.z)/(d||1);e.yaw=dampA(e.yaw,a,tr,dt);
    if(!cl||cl.blk){let s=0;
      if(onP&&(!e.tok||G.menace&&G.menace!==e||abs(wrap(a+PI-G.cy))>1.05||!visible(e,.94))){ // ---- il attend son tour dans l'arc devant le héros ; pris dans le dos, il le contourne
        const cur=a+PI,da=wrap((e.tok?G.cy:G.arc+(e.arcA||0))-cur),w=e.fear>0?5.4:e.tok?2.5:e.arcR||3.3,far=d>w+2.6,tg=far?0:clamp(da*2.4,-1,1)*T.spd*(abs(da)>1.2?1.15:.72);
        s=far?T.spd*(e.rushT>0||d>8?1.5:1.1):clamp((d-w)*2.4,-T.spd*.85,T.spd*.8);
        dvx=dx*s+cos(cur)*tg;dvz=dz*s-sin(cur)*tg;
        if(!far&&abs(da)<.35&&!e.fear&&rnd()<dt*.16)taunt(e)}
      else{const want=rch-.2;if(d>want+.25)s=e.rushT>0&&d>4?T.spd*1.5:d>7?T.spd*1.32:d>want+1.4?T.spd*1.1:T.spd*.8;else if(d<want-.55)s=-2.1;
        dvx=dx*s;dvz=dz*s;if(d<want+.4){if(rnd()<dt*.35)e.side*=-1;const q=.45*e.side;dvx+=-dz*q;dvz+=dx*q}
        if(!e.team){const o=e.sx-e.x;if(abs(o)>3)dvx+=clamp(o*.3,-1,1)}
        if(d<rch+.4&&(onP||e.cd<=0)&&v.state!=='down')aiAttack(e,v)}}
    const g0=e.guard;e.guard=T.blk>0&&e.shield&&!cl&&d<4.6;if(e.guard&&!g0)e.gv=rnd()*5|0}
  e.turn=damp(e.turn,wrap(e.yaw-py)/max(dt,.001),10,dt);
  // les alliés dégagent l’axe de la caméra
  if(!e.team&&(!cl||cl.blk)){const c=G.cam,ax=P.x-c.x,az=P.z-c.z,ll=ax*ax+az*az||1,u=((e.x-c.x)*ax+(e.z-c.z)*az)/ll,wx=e.x-c.x-ax*u,wz=e.z-c.z-az*u,w=hypot(wx,wz);if(u>.1&&u<1.06&&w<1.9){const k=4.2*(1-w/1.9)/(w||.1);dvx+=wx*k;dvz+=wz*k}}
  e.gw=damp(e.gw,e.guard?.92:0,9,dt);
  e.vx=damp(e.vx,dvx,cl&&!cl.blk?9:6,dt);e.vz=damp(e.vz,dvz,cl&&!cl.blk?9:6,dt);bodyTick(e,dt)}
// ---- la ligne de front ----
// as : 0 dans la ligne, 1 lancé contre les alliés, 2 lancé contre le héros
function enChasse(e,as){e.as=as;e.asT=0;e.think=0;if(e.clip&&e.clip.loop&&!e.stunT)e.stop(.15);e.tauntT=0}
function detache(en,n,as,t){const f=en.filter(e=>!e.as&&e.state===''&&!e.stunT);if(!f.length)return 0;const c=(e,x)=>abs(e.x-x)+(e.type==='berserker'?-9:0)+rnd(1.2),by=x=>{const k=new Map(f.map(e=>[e,c(e,x)]));f.sort((a,b)=>k.get(a)-k.get(b))};
  by(t.x);const o=f[0];by(o.x);const g=f.slice(0,n);g.forEach((e,i)=>{enChasse(e,as);e.rushT=G.time<4?5:2.6;e.cd=rnd(.1,.5)+i*.4});play('shout',.95,o.x,o.z,rnd(.85,1));if(as===2)play('roar',.45,o.x,o.z);return g.length}
function formation(dt){const P=G.P,D=G.diff,en=[],al=[];let hc=0,ac=0;G.thrT-=dt;
  for(const e of G.L){if(e.dead||e.rout||e.isPlayer||e.T.boss)continue;if(!e.team){al.push(e);continue}
    if(e.as){e.asT+=dt;const far=D2(e,P);if(e.as===2&&e.asT>9&&far>11||e.as===1&&e.asT>12&&(!e.tgt||D2(e,e.tgt)>5)){e.as=0;e.tok=false}else if(e.as===2)hc++;else ac++}if(!e.as)en.push(e)}
  G.hc=hc;
  // elle avance au pas vers le héros et ne recule qu'à contrecœur
  const wz=clamp(P.z+D.esp,-7,ARENA-9),dz=wz-G.lineZ;if(!P.dead)G.lineZ+=clamp(dz*.45,dz<-9?-2.5:-1.1,.4)*dt;G.lineX=damp(G.lineX,clamp(P.x,-13,13),.45,dt);G.alX=damp(G.alX,P.x,.8,dt);
  G.fmT-=dt;if(G.fmT<=0){G.fmT=.35;
    {const n=en.length,sp=clamp(17/(n||1),1.4,1.9),w=sqrt(max(60,ARENA*ARENA-G.lineZ*G.lineZ))-1.5;en.sort((a,b)=>a.x-b.x);en.forEach((e,i)=>{const x=(i-(n-1)/2)*sp;e.sx=clamp(G.lineX+x,-w,w);e.sz=G.lineZ-.012*x*x+e.jz})}
    {const n=al.length,h=n>>1,z=clamp(P.z-.7,-21,G.lineZ-4.6);al.sort((a,b)=>a.x-b.x);al.forEach((e,i)=>{const g=i<h,r=g?h-1-i:i-h;e.sx=clamp(G.alX+(g?-1:1)*(2.4+1.75*r),-25,25);e.sz=z-.10*r+e.jz})}}
  if(G.state!=='jeu')return;
  const J=G.jarl&&!G.jarl.dead;if(G.resE<=0&&en.length+hc<=(J?2:3)){for(const e of en)enChasse(e,2);return}
  // le mur de boucliers gronde, puis un groupe s'en détache
  G.murT-=dt;if(G.murT<=0&&en.length>=4&&hc<=1){G.murT=rnd(9,15);G.murN=4;G.murB=0;for(const e of en)if(e.shield&&!e.clip&&hypot(e.sx-e.x,e.sz-e.z)<2){e.play('bang',1.24);e.tauntT=2.05}}
  if(G.murN>0){G.murB-=dt;if(G.murB<=0){G.murB=.5;G.murN--;play('block',.8,G.lineX,G.lineZ,.8);play('boom',.3,G.lineX,G.lineZ,1.2);if(!G.murN){play('roar',.8,G.lineX,G.lineZ);G.grpT=min(G.grpT,.15)}}}
  if(hc<=(D.grp>2?1:0)&&!G.murN)G.grpT-=dt;
  if(G.grpT<=0&&en.length&&!P.dead){const n=max(1,D.grp-(J?1:0)-(hc>0?1:0)+(G.time<4?1:rnd()<(1-G.left/D.tot)*.5?1:0));if(detache(en,n,2,P))G.grpT=rnd(...D.pause);else G.grpT=.5}
  if(al.length&&ac<=1)G.grpA-=dt;if(G.grpA<=0&&al.length&&en.filter(e=>!e.as).length>=6){detache(en,G.time<4?3:rnd()<.5?3:2,1,pick(al));G.grpA=rnd(2.2,4.5)}}
const FRAPPES={spear:['sp1','sp2','sp4','sp5'],axe:['ax1','ax2','ax3','ax5','ax6','ax7'],sword:['ax1','ax2','ax5','ax7','sw1'],dane:['da1','da3','da2']};
function aiAttack(e,v,ch){const P=G.P,b=e.T.boss,on=v===P,D=G.diff;if(on){if(!e.tok)return;const h=G.rt+D.tele*(ch?.72:1);if(h<(G.nHit||0)+.6)return;G.nHit=h}
  let L=FRAPPES[e.wp]||FRAPPES.axe;if(e.shield&&e.wp!=='spear'&&rnd()<.14)L=['bash','bash2'];const n=e.dA=sauf(L,e.dA),c=e.play(n,b?.92:e.wp==='sword'?1.05:.98);e.win=.55;if(!on)e.rate=.85;else e.al=0,e.tele=D.tele*(ch?.72:b||c.heavy?1.12:1)*rnd(.94,1.08);
  e.lun=clamp(D2(e,v)-c.reach*.72*e.scale,0,b?2.4:1.3);if(!ch)e.chain=b?(rnd()<.55?1+(rnd()<.4?1:0):0):e.dual?(rnd()<.6?1:0):rnd()<(on?.20:.25)?1:0;e.glint=on?.8:.3;if(rnd()<(on?.6:.18))play(b?'shout':'grunt',.6,e.x,e.z,b?.72:1)}
// Quelle garde opposer à un coup : le bouclier monte, descend ou s'ouvre du bon côté
function garde(m){const c=m&&m.clip;if(!c)return 0;return c.low?4:c.dir===1?2:c.dir===-1?3:c.type==='p'||c.bash?0:1}
// dans le champ de la caméra, avec une marge
function visible(e,m=.86){const c=G.cam,a=abs(wrap(atan2(e.x-c.x,e.z-c.z)-G.cy));return a<atan2(Math.tan(c.fov/2)*innerWidth/innerHeight,1)*m}
// ---- à tour de rôle : un seul ennemi frappe le héros à la fois, toujours dans son champ de vision ----
function duel(dt){const P=G.P,D=G.diff,A=[];G.duT-=dt;G.menace=null;let mr=9,n=0;G.arc=dampA(G.arc??G.cy,G.cy,1.8,dt);
  for(const e of G.L){if(!e.team||e.dead||e.rout||e.state!=='')continue;const c=e.clip,w=c&&c.hit.length&&!c.arr&&e.ct<c.hit[0]&&(e.tgt===P);if(w&&e.tele>0){const r=e.tele-e.tw;if(r<mr){mr=r;G.menace=e}}
    if(e.tgt!==P||!e.as&&!e.T.boss)continue;if(!e.stunT)A.push(e);if(e.tok){n++;e.tokT=(e.tokT||0)+dt;if(!c&&e.tokT>3)e.tok=false}}
  if(!G.menace)for(const t of G.items)if(t.st==='fly'&&t.own&&t.own.team&&(P.x-t.x)*t.vx+(P.z-t.z)*t.vz>0){G.menace={x:t.x,z:t.z,clip:CLIPS.sp1,vol:1};mr=0;break}
  G.menR=mr;
  {const m=G.menace;if(m&&!m.vol){if(mr<D.par&&!m.al){m.al=1;m.glint=1;play('ting',.5,m.x,m.z)}}}
  if(n<(G.duN||0))G.duT=max(G.duT,rnd(...D.rep));G.duN=n; // un temps mort après chaque passe d'armes
  if(P.dead||P.state!==''||P.fin||P.hold||P.clip&&(P.clip.name==='dive'||P.clip.name==='roll'||P.clip.name==='slam'))G.duT=max(G.duT,.45);if(G.volley)G.duT=max(G.duT,.8);
  G.arT=(G.arT||0)-dt;if(G.arT<=0&&A.length){G.arT=.3;const k=A.length,s=min(2.1,.68*(k-1))*(innerHeight>innerWidth?.58:1),q=e=>wrap(ANG(P,e)-G.arc);A.sort((a,b)=>q(a)-q(b));A.forEach((e,i)=>{e.arcA=k<2?0:-s/2+s*i/(k-1);e.arcR=3.15+(i%2)*.55+(e.wp==='spear'?.5:0)})}
  if(n<D.men&&G.duT<=0&&G.state==='jeu'&&!P.dead){let b=null,bs=1e9;for(const e of A){if(e.tok||e.fear>0||e.clip&&!e.clip.loop&&!e.clip.blk)continue;const d=D2(P,e);if(d>6.5)continue;const a=abs(wrap(ANG(P,e)-G.cy)),s=d*.6+a*1.6+(a>1||!visible(e)?5:0)+(e.id===G.derM?2.2:0)+(e.T.boss?-1.5:0)+rnd(.9);if(s<bs){bs=s;b=e}}
    if(b){b.tok=true;b.tokT=0;G.derM=b.id;G.duT=.6;if(b.clip&&b.clip.loop)b.stop(.12)}}}
function separate(){const L=G.L,P=G.P;for(let i=0;i<L.length;i++){const a=L[i];if(a.dead||a.state==='down'||a.state==='held')continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.dead||b.state==='down'||b.state==='held')continue;const dx=b.x-a.x,dz=b.z-a.z,q=dx*dx+dz*dz,m=(a.team===b.team?((a===P||b===P)?1.75:1.30):.84)*(a.scale+b.scale)*.5;if(q<m*m&&q>1e-6){const d=sqrt(q),k=(m-d)/d*.5,wa=a===P?(P.clip&&(P.clip.lunge||P.clip.roll)?0:.35):1,wb=b===P?(P.clip&&(P.clip.lunge||P.clip.roll)?0:.35):1;a.x-=dx*k*wa;a.z-=dz*k*wa;b.x+=dx*k*wb;b.z+=dz*k*wb}}}}

// ============================================================
// 16. MISE EN SCÈNE DE LA BATAILLE
// ============================================================
function startBattle(preset,diff){R.preset=PRESETS[preset];G.diff=DIFF[diff];G.pi=preset;resetWorld();const P=newPlayer();P.yaw=0;G.cy=0;G.cpit=CPIT;G.left=G.diff.tot;G.aleft=G.diff.al;const C=CAPS[R.tier];
  G.resE=G.left;G.resA=G.aleft;for(let i=0;i<C[0]-2;i++){const e=spawnF(i%4===3?'lancier':i%7===5?'huscarl':'pillard',1,(i-(C[0]-3)/2)*1.7,17+rnd(-.3,.3),PI);if(e)G.resE--}
  for(let i=0;i<C[1];i++){const e=spawnF(i%4===2?'huscarl':i%4===3?'lancier':'pillard',0,(i-(C[1]-1)/2)*1.75+(i>=C[1]/2?1.5:-1.5),-14.6+rnd(-.3,.3),0);if(e){G.resA--;e.rushT=3}}
  G.duT=1;G.duN=0;G.arc=0;G.menace=null;G.nHit=0;G.lineZ=17;G.lineX=0;G.alX=0;G.fmT=0;G.grpT=1.5;G.grpA=1.9;G.murT=rnd(9,13);G.murN=0;G.thrT=rnd(5,8);G.hc=0;
  for(const c of G.morts)for(let k=0;k<2;k++)splat(c.x+rnd(-.5,.5),c.z+rnd(-.5,.5),rnd(.35,.75));
  G.nextTh=rnd(3,6);G.stats={exec:0,fur:0,kills:0,par:0,best:0,thr:0,spec:0,t:0};G.combo=0;G.comboT=0;G.time=0;G.rt=0;G.state='intro';G.introT=0;G.volT=rnd(38,48);G.jarl=null;G.fade=0;G.ended=0;IN.buf=null;G.fan=false;document.body.classList.remove('eventail','tient','sage','defaite');IN.atk=IN.block=false;IN.atkT=0;P.x=0;P.z=-13.4;UI.show('jeu');UI.hint(0)}
function director(dt){const C=CAPS[R.tier],nE=alive(1),nA=alive(0)-1;G.spE-=dt;G.spA-=dt;
  if(G.resE>0&&G.spE<=0){const boss=G.resE===1&&!G.jarl;if(boss){if(nE<=5){const e=spawnF('jarl',1,rnd(-3,3),ARENA+5,PI);if(e){G.resE--;G.jarl=e;e.rushT=5;e.tint=[.20,.035,.03];say('Le jarl Hrothgar','Abats-le et son armée s’enfuira',4);play('horn',1,null,0,.8);play('shout',1,e.x,e.z,.65)}G.spE=9}}
    else if(nE<C[0]){const n=min(C[0]-nE,G.resE-1,3+(rnd(2)|0)),p=1-G.resE/G.diff.tot,x=G.lineX+rnd(-7,4);for(let i=0;i<n;i++){const r=rnd(),t=p>.45&&r<.26?'berserker':r<.26+.22*(p>.15)?'huscarl':r<.70?'pillard':'lancier',e=spawnF(t,1,x+i*2.2,ARENA+4+rnd(3),PI);if(e){G.resE--;e.rushT=5}}G.spE=rnd(1.4,2.6);if(rnd()<.4)play('shout',.7,x,ARENA)}else G.spE=.5}
  if(G.resA>0&&G.spA<=0){if(nA<C[1]){const n=min(C[1]-nA,G.resA,2),x=G.alX+rnd(-7,7);for(let i=0;i<n;i++){const e=spawnF(pick(['pillard','pillard','huscarl','lancier']),0,x+i*1.5,-ARENA-4-rnd(2),0);if(e){G.resA--;e.rushT=5}}G.spA=rnd(4,7)}else G.spA=.8}
  // volée de flèches
  G.volT-=dt;if(G.volT<=0&&!G.volley&&!G.jarl&&G.left>6){G.volley={t:0,n:0,x:G.P.x,z:G.P.z};G.volT=rnd(42,58);say('Volée de flèches !','Lève ton bouclier',2.4);play('horn',.8,null,0,1.25)}
  const V=G.volley;if(V){V.t+=dt;const N=R.Q.low?26:44;V.x=damp(V.x,G.P.x,1.2,dt);V.z=damp(V.z,G.P.z,1.2,dt);while(V.n<N&&V.t>1.5+V.n/N*1.5){V.n++;const a=rnd(TAU),r=V.n%5===0?rnd(.5):sqrt(rnd())*6.5,x=V.x+cos(a)*r,z=V.z+sin(a)*r,T=1.25,vx=rnd(-2,2),vz=-15,vy=-17;G.arrows.push({x:x-vx*T,y:ground(x,z)-vy*T,z:z-vz*T,vx,vy,vz,t:0,st:0})}if(V.t>4.6)G.volley=null;if(V.t>1.3&&V.t<1.3+dt*1.5)play('air',1)}}
function arrowsTick(dt){for(let i=G.arrows.length-1;i>=0;i--){const a=G.arrows[i];a.t+=dt;if(!a.st){a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;const g=ground(a.x,a.z);
      if(a.y<g+1.7&&!a.ck)for(const v of G.L)if(!v.dead&&v.state!=='down'&&hypot(v.x-a.x,v.z-a.z)<.42){a.ck=1;if(v===G.P){const k=1/hypot(a.vx,a.vz);applyHit({T:{},x:a.x,z:a.z+3},v,{dmg:7*G.diff.dmg,dx:a.vx*k,dz:a.vz*k,type:'p',arrow:1,push:.6});if(v.guard)play('stick',.8)}else if(rnd()<.5)applyHit(G.P.team===v.team?{T:{},isF:1,bw:0}:{T:{},bw:0},v,{dmg:14,dx:0,dz:-1,type:'p',push:.5,unblock:rnd()<.4});a.st=3;break}
      if(a.y<g){a.st=1;a.t=0;const d=unit([a.vx,a.vy,a.vz]);a.Y=d;a.x-=d[0]*.32;a.y=g-d[1]*.32;a.z-=d[2]*.32;if(rnd()<.3)play('stick',.4,a.x,a.z)}}
    if(a.st===3||a.st===1&&a.t>16){G.arrows.splice(i,1);continue}if(!a.st&&R.preset.id==='nuit'&&rnd()<dt*45){part(3,a.x,a.y,a.z,rnd(-.4,.4),rnd(0,1),rnd(-.4,.4),.45,rnd(.02,.05));}
    const Y=a.Y||unit([a.vx,a.vy,a.vz]);pushRigid('arrow',[a.x,a.y,a.z],Y,[1,0,.01],1,WHITE)}}
function jarlDown(){say('Le jarl est tombé','Ses hommes fuient',4);G.cine=1.4;G.shake=1;play('horn',1);G.resE=0;for(const e of G.L)if(e.team&&!e.dead){e.rout=true;e.stunT=0;if(e.state==='held')release(false);e.tok=false}G.left=0;}
function win(){if(G.state!=='jeu')return;G.state='gagne';G.ended=0;G.cy=wrap(G.P.yaw+2.5);G.slow=false;G.cine=max(G.cine,1.2);play('horn',1);for(const e of G.L)if(!e.team&&!e.isPlayer){e.cd=rnd(.3,1.6)}UI.end(true)}
function lose(){if(G.state!=='jeu')return;G.state='perdu';G.ended=0;G.slow=false;G.cine=1.6;play('horn',.8,null,0,.7);UI.end(false)}

// ---- caméra ----
const CPIT=.205;
function cameraTick(dt){const P=G.P,c=G.cam,por=innerHeight>innerWidth;let dist=por?4.5:3.45,h=1.46,side=por?.30:.66,fov=por?1.20:1.02;
  if(G.state==='menu'||G.state==='charge'){const t=G.menuT=(G.menuT||0)+dt,a=-2.0+sin(t*.11)*.22,fx=P.x,fz=P.z,r=por?3.5:3.1;c.x=fx+sin(a)*r;c.z=fz+cos(a)*r;c.y=ground(fx,fz)+1.25+sin(t*.13)*.12;const o=por?0:.95,q=a-PI/2;c.tx=fx+sin(q)*o;c.tz=fz+cos(q)*o;c.ty=ground(fx,fz)+(por?.86:1.30);c.fov=por?1.0:.78;c.roll=0;CAMP.x=c.x;CAMP.z=c.z;CAMP.yaw=a+PI;return}
  IN.camT+=dt;G.cy=wrap(G.cy+IN.cdx);G.cpit=clamp(G.cpit+IN.cdy,-.16,.85);if(IN.cdx||IN.cdy)IN.camT=0;IN.cdx=IN.cdy=0;
  if(G.state==='jeu'&&IN.camT>.9&&!P.dead){const S=stick();let w=0;if(S.m>.2&&S.ly>-.5)w=-S.lx*1.25*S.m;G.cy=wrap(G.cy+w*dt);const m=G.menace&&!G.menace.vol?G.menace:null,t=m||P.near||findTarget(7,G.cy,2.4);if(t){const a=wrap(ANG(P,t)-G.cy);if(abs(a)>.35)G.cy=wrap(G.cy+clamp(a,-1,1)*(m?2.1:1.35)*dt)}G.cpit=damp(G.cpit,CPIT,.7,dt)}
  if(G.state==='gagne'||G.state==='perdu'){G.cy=wrap(G.cy+dt*.22);G.cpit=damp(G.cpit,G.state==='perdu'?.55:.14,1,dt);dist=por?5:4.4;side=por?0:-1.25;if(P.dead)h=.7}
  if(G.state==='intro'){const u=smooth(0,3.0,G.introT);dist=lerp(por?6.5:6,dist,u);G.cpit=lerp(.05,CPIT,u);side*=u;h=lerp(1.1,h,u)}
  {let n=0;for(const v of G.L)if(v.team&&!v.dead&&D2(P,v)<4.6)n++;G.nr=damp(G.nr||0,min(n,5),1.6,dt);dist+=G.nr*.17;h+=G.nr*.012} // recule un peu quand la mêlée se resserre
  const fin=P.fin&&P.clip&&P.clip.name.startsWith('fin')?1:0;G.finV=damp(G.finV||0,fin,fin?7:4,dt);dist=lerp(dist,por?3.1:2.55,G.finV);h=lerp(h,1.22,G.finV);side=lerp(side,.10,G.finV);
  fov*=1+.05*R.rage;const v0=hypot(P.vx,P.vz);G.spd=damp(G.spd||0,v0>4?1:0,3,dt);fov*=1+.045*G.spd;
  const ci=G.cine>0?1:0;G.ciV=damp(G.ciV||0,ci,6,dt);dist*=1-.16*G.ciV;fov*=1-.10*G.ciV+.10*G.slowV;if(P.clip&&(P.clip.name==='slam'||P.clip.name==='charge'))fov*=1.06;
  G.fv=damp(G.fv||fov,fov,7,dt);G.ds=damp(G.ds||dist,dist,6,dt);
  const px=P.rag?P.rag.x:P.x,pz=P.rag?P.rag.z:P.z,k=G.state==='intro'?20:P.clip&&P.clip.lunge?9:13;if(G.fx===undefined||hypot(G.fx-px,G.fz-pz)>6){G.fx=px;G.fz=pz;G.fy=ground(px,pz)}G.fx=damp(G.fx,px,k,dt);G.fz=damp(G.fz,pz,k,dt);G.fy=damp(G.fy,ground(px,pz)+P.h*.5,8,dt);
  const K=G.kick;for(let i=0;i<3;i++){K[i+3]+=(-K[i]*260-K[i+3]*21)*dt;K[i]+=K[i+3]*dt}
  const tm=G.rt,yw=G.cy+K[0]+(G.finS||1)*.85*G.finV+.010*sin(tm*.83)+.006*sin(tm*1.9),pt=clamp(lerp(G.cpit,.06,G.finV)+K[1]+.007*sin(tm*1.13+1),-.2,1);G.ds=max(1.6,G.ds+K[2]*dt*8);
  const s=sin(yw),q=cos(yw),cp=cos(pt),sp=sin(pt),rx=-q*side,rz=s*side;c.tx=G.fx+rx;c.tz=G.fz+rz;c.ty=G.fy+h;c.x=c.tx-s*cp*G.ds;c.z=c.tz-q*cp*G.ds;c.y=c.ty+sp*G.ds+.12;const g=ground(c.x,c.z)+.32;if(c.y<g)c.y=g;c.ty+=.02;
  G.shake=max(0,G.shake-dt*2.6);const sh=(G.shake*G.shake+.05*G.spd*(.6+R.rage))*.12,t=G.rt*38;c.x+=sin(t*1.1)*sh;c.y+=sin(t*1.7+1)*sh;c.tx+=sin(t*1.3+2)*sh*.8;c.ty+=cos(t*1.9)*sh*.8;c.roll=sin(t)*sh*.35;c.fov=G.fv;CAMP.x=c.x;CAMP.z=c.z;CAMP.yaw=G.cy}
// ---- traînées d'armes ----
function trailTick(){const T=R.trail;T.n=0;for(const e of G.L){const c=e.clip,on=e.wp&&e.wdir&&c&&c.hit.length&&!c.thr&&!c.bash&&!c.grab&&!c.arr&&e.ct>c.hit[0]-.10&&e.ct<c.hit[c.hit.length-1]+.07;e.tr=e.tr||[];
    if(on&&(e.isPlayer||hypot(e.x-G.cam.x,e.z-G.cam.z)<11)){const l=e.wp==='spear'?[.95,1.34]:e.wp==='dane'?[.62,.95]:e.wp==='sword'?[.35,.9]:[.30,.55],p=e.wpos,d=e.wdir,s=e.scale;e.tr.push([p[0]+d[0]*l[0]*s,p[1]+d[1]*l[0]*s,p[2]+d[2]*l[0]*s,p[0]+d[0]*l[1]*s,p[1]+d[1]*l[1]*s,p[2]+d[2]*l[1]*s]);if(e.tr.length>9)e.tr.shift()}else if(e.tr.length)e.tr.splice(0,2);
    const n=e.tr.length;if(n<3)continue;const col=e.isPlayer?[1,.95,.85,.19]:e.team?[1,.55,.42,.20]:[.8,.9,1,.13],D=T.d,v=(p,o,a)=>{if(T.n>=590)return;const k=T.n++*8;D[k]=p[o];D[k+1]=p[o+1];D[k+2]=p[o+2];D[k+3]=1;D[k+4]=col[0];D[k+5]=col[1];D[k+6]=col[2];D[k+7]=a*col[3]};
    for(let i=0;i<n-1;i++){const a=e.tr[i],b=e.tr[i+1],u=i/(n-1),w=(i+1)/(n-1);v(a,0,0);v(a,3,u*u);v(b,3,w*w);v(a,0,0);v(b,3,w*w);v(b,0,0)}}}

// ---- atmosphère vivante : orage, corbeaux, souffle, choc des deux lignes, furie ----
function ambiance(real,dt){const P=G.P,pr=R.preset,st=G.state;
  R.flash=max(0,R.flash-real*(R.flash>.5?3.2:1.7));
  if(pr.rain&&st!=='pause'){G.nextTh=(G.nextTh??3)-real;if(G.nextTh<=0){G.nextTh=rnd(5,12);const pr_=rnd();R.flash=rnd(.55,1);G.re=rnd()<.6?.12:0;const a=G.cy+rnd(-.9,.9),d=rnd(48,90);if(pr_<.65)G.bolt={t:0,x:G.cam.x+sin(a)*d,z:G.cam.z+cos(a)*d,s:rnd(99)};G.thD=rnd(.15,1.3)}
    if(G.re>0){G.re-=real;if(G.re<=0)R.flash=rnd(.4,.8)}if(G.thD>0){G.thD-=real;if(G.thD<=0)play('thunder',st==='menu'?.35:.85,null,0,rnd(.8,1.1))}}
  if(G.bolt){G.bolt.t+=real;if(G.bolt.t>.30)G.bolt=null}
  // furie
  if(G.furieT>0){G.furieT-=real;G.rage=clamp(G.furieT/9);if(G.furieT<=0){G.rage=.15;G.rageT=0;UI.furieFin()}G.hb=(G.hb||0)-real;if(G.hb<=0){G.hb=.62;play('heart',.8)}}
  else{G.rageT=max(0,(G.rageT||0)-dt);if(!G.rageT)G.rage=max(0,G.rage-dt*.075)}
  R.rage=damp(R.rage,G.furieT>0?1:G.rage*G.rage*.42,G.furieT>0?8:3,real);R.lens=max(0,R.lens-real*(R.lens>.5?.34:.14));
  // corbeaux qui tournent au-dessus des morts
  if(!pr.rain){if(!G.crows.length)for(let i=0;i<8;i++)G.crows.push([rnd(TAU),rnd(12,27),rnd(8,15),rnd(.16,.30)*(rnd()<.5?-1:1),rnd(9)]);
    for(const c of G.crows){c[0]+=c[3]*dt;const a=c[0],x=sin(a)*c[1],z=cos(a)*c[1]+4,o=R.parts.push();if(o<0)break;const D=R.parts.d;D[o]=x;D[o+1]=c[2]+sin(G.rt*.6+c[4])*1.2;D[o+2]=z;D[o+3]=.42;D[o+4]=cos(a)*c[3]*c[1];D[o+5]=0;D[o+6]=-sin(a)*c[3]*c[1];D[o+7]=7.2}
    G.caw=(G.caw??4)-real;if(G.caw<=0){G.caw=rnd(6,15);const c=pick(G.crows);play('caw',.5,sin(c[0])*c[1],cos(c[0])*c[1]+4)}}
  // souffle visible dans le froid
  if((pr.id==='neige'||pr.id==='nuit'||pr.rain)&&!R.Q.low)for(const e of G.L)if(!e.dead&&!e.rag){e.so=(e.so??rnd(2))-dt;if(e.so<=0){e.so=rnd(1,2.1);if(hypot(e.x-G.cam.x,e.z-G.cam.z)<9){const p=e.joint(4),d=e.dir(e.K.D[2],e.K.D[5],e.K.D[8]);for(let i=0;i<2;i++)part(5,p[0]+d[0]*.16,p[1]+.03,p[2]+d[2]*.16,d[0]*rnd(.5,1.1),rnd(.05,.25),d[2]*rnd(.5,1.1),rnd(.5,.9),rnd(.05,.09))}}}
  // les deux lignes se percutent
  if(st==='jeu'&&G.time<7){G.shake=max(G.shake,.30);if(!G.clash)for(const a of G.L){if(a.team||a===P&&0)continue;for(const b of G.L)if(b.team&&D2(a,b)<2.3){G.clash=1;const x=(a.x+b.x)/2,z=(a.z+b.z)/2;play('boom',1);play('crack',.9);play('block',1);play('clang',1);play('roar',1);G.shake=1.15;G.cine=max(G.cine,.8);kickCam(0,1.2,-2.5);vib(70);for(const e of G.L)if(!e.dead&&abs(e.z-z)<5)dust(e.x,e.z,2,1.3);splinters(x,ground(x,z)+1.2,z,14);break}if(G.clash)break}}
  if(st==='jeu'||st==='gagne'){G.cr=(G.cr??3)-real;if(G.cr<=0){G.cr=rnd(1.4,3.6);const l=G.L.filter(e=>!e.dead&&!e.isPlayer);if(l.length){const e=pick(l);play(rnd()<.6?'shout':'grunt',.55,e.x,e.z,rnd(.8,1.15))}}}
  G.cx=damp(G.cx||0,P.x,.12,dt);G.nearA=0;for(const e of G.L)if(!e.team&&e!==P&&!e.dead&&D2(e,P)<3.8)G.nearA++}
// éclair : ruban brisé du nuage jusqu'au sol
function boltDraw(){const b=G.bolt,T=R.trail;if(!b||b.t>.30||(b.t>.09&&b.t<.14))return;const r=RNG(b.s*1000|0),g=ground(b.x,b.z),c=G.cam,D=T.d,near=hypot(b.x-c.x,b.z-c.z)<20,w=near?.07:.42,al=near?.9:.8;let dx=b.x-c.x,dz=b.z-c.z;const l=hypot(dx,dz)||1,px=-dz/l,pz=dx/l;
  const v=(x,y,z,a)=>{if(T.n>=596)return;const k=T.n++*8;D[k]=x;D[k+1]=y;D[k+2]=z;D[k+3]=1;D[k+4]=.80*2;D[k+5]=.90*2;D[k+6]=2.4;D[k+7]=a};
  const seg=(x,y,z,n,H,j,W)=>{for(let i=0;i<n;i++){const X=x+px*(r()-.5)*j,Z=z+pz*(r()-.5)*j,Y=y-H/n,q=W*(1-i/n*.5);v(x-px*q,y,z-pz*q,al);v(x+px*q,y,z+pz*q,al);v(X+px*q,Y,Z+pz*q,al);v(x-px*q,y,z-pz*q,al);v(X+px*q,Y,Z+pz*q,al);v(X-px*q,Y,Z-pz*q,al);if(W>w*.9&&r()<.22)seg(X,Y,Z,4,H*.22,j*1.3,W*.45);x=X;y=Y;z=Z}return[x,z]};
  const H=near?26:46;seg(b.x+px*(r()-.5)*4,g+H,b.z+pz*(r()-.5)*4,13,H,near?2.6:7,w)}
