// Contrôles de Sang du Fjord : mêmes batailles, mêmes positions, pour comparer deux versions de l'image ou mesurer la vitesse. Se sert de essai.html (node outils/assembler.mjs essai).
//   const p=await import('./outils/planche.js'); await p.planche(['menu0','melee1']); await p.mesure(['melee0'])
const g=n=>window.__G(n);const graine=(a=7)=>{Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
const G=()=>g('G'),R=()=>g('R');export const pas=(n,dt=1/60,dessine=0)=>{for(let i=0;i<n;i++){const d=g('step')(dt);if(!dessine||i%dessine===0||i===n-1)g('draw')(dt,d);}};
// bataille n° b menée t secondes ; le héros frappe et pare tout seul
export function bataille(b,t=9){graine(11+b);G().manual=true;g('startBattle')(b,'normal');const IN=g('IN');for(let i=0;i<t*60;i++){const P=G().P;P.hp=P.max;IN.my=i%200<70?.8:0;IN.mx=0;if(i%46===5&&G().state==='jeu')g('press')('atk');const d=g('step')(1/60);if(i%40===0||i>t*60-4)g('draw')(1/60,d);}IN.my=0;UI();}
const UI=()=>{G().fade=1;};
// caméra libre autour d'un point : az tour, el hauteur, d distance
export function libre(x,y,z,az,el,d,f=.7){const c={x:x+Math.sin(az)*Math.cos(el)*d,y:y+Math.sin(el)*d,z:z+Math.cos(az)*Math.cos(el)*d,tx:x,ty:y,tz:z,fov:f,roll:0};c.y=Math.max(c.y,g('ground')(c.x,c.z)+.25);R().marks.n=0;for(let i=0;i<4;i++)g('render')({cam:c,focus:[x,0,z],push:G().push,slow:0,hurt:0,fade:1});}
export function vue(v){const m=/^(\D+)(\d?)(.*)$/.exec(v),b=+m[2]||0;G().manual=true;const n=m[1];
  if(n==='menu'){graine();G().selB=b;g('toMenu')();pas(90,1/60,6);return;}
  if(!(G().pi===b&&G().state==='jeu')||n==='melee')bataille(b);const P=G().P;
  if(n==='heros')libre(P.x,P.gy+1.15,P.z,P.yaw+.6,.05,2.6,.62);if(n==='tete')libre(P.x,P.gy+1.62,P.z,P.yaw+.5,.03,1.15,.5);if(n==='dos')libre(P.x,P.gy+1.1,P.z,P.yaw+Math.PI-.5,.12,3.2,.62);
  if(n==='loin')libre(P.x,P.gy+1.5,P.z,-1.2,.16,17,.9);if(n==='sol')libre(P.x+2,P.gy+.1,P.z+2,2.2,.35,3.4,.8);if(n==='eau')libre(-46,1,-6,1.35,.10,16,.9);if(n==='soleil'){const s=R().preset.sun,l=Math.hypot(s[0],s[2]);libre(P.x,P.gy+1.6,P.z,Math.atan2(-s[0]/l,-s[2]/l),-.02,5,1.0);}
  if(n==='village')libre(48,3,28,-1.7,.10,30,.8);}
export async function planche(vues,{cote=2,l=960}={}){const cv=document.getElementById('c'),h=Math.round(l*innerHeight/innerWidth),C=document.createElement('canvas');C.width=l*cote;C.height=h*Math.ceil(vues.length/cote);const x=C.getContext('2d');
  for(let i=0;i<vues.length;i++){vue(vues[i]);x.drawImage(cv,(i%cote)*l,Math.floor(i/cote)*h,l,h);}
  for(const e of[...document.body.children])e.style.display='none';document.body.style.cssText='margin:0;background:#000;overflow:hidden';C.style.cssText='position:static;width:100vw;height:auto;display:block';document.body.append(C);const X=g('GLX'),q=new Float32Array(4),L=g('gl'),E=R().e;L.bindFramebuffer(L.FRAMEBUFFER,E.oeil[E.n&1?0:1].f);const oe=[];L.readPixels(0,0,1,1,L.RGBA,L.FLOAT,q);return{oeil:q[0].toFixed(2),gl:g('gl').getError(),image:[cv.width,cv.height],niveau:R().tier,dessins:X.calls,tri:Math.round(X.tris)};}
// durée d'une image (ms), processeur compris : plusieurs images d'affilée, puis on attend que la puce ait fini
export async function mesure(vues,n=8){const gl=g('gl'),p=new Uint8Array(4),M={},fini=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);};
  for(const v of vues){vue(v);fini();const T=[],Cc=[];for(let k=0;k<3;k++){const t=performance.now();for(let i=0;i<n;i++)g('draw')(1/60,1/60);Cc.push((performance.now()-t)/n);fini();T.push((performance.now()-t)/n);}M[v]=[T.sort((a,b)=>a-b)[1],Cc.sort((a,b)=>a-b)[1]].map(q=>Math.round(q*10)/10);}M.image=[gl.canvas.width,gl.canvas.height];M.niveau=R().tier;return M;}
// ce que coûte chaque partie de l'image (ms) : on refait la même image sans elle
export async function detail(v,noms,n=6){const gl=g('gl'),P=R().P,p=new Uint8Array(4);let cur=null,sauf=null;const o={};const up=gl.useProgram;gl.useProgram=function(q){cur=q;return up.call(gl,q);};
  for(const k of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){o[k]=gl[k];gl[k]=function(...a){if(sauf&&sauf.has(cur))return;return o[k].apply(gl,a);};}
  const fini=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);},t=()=>{const T=[];for(let k=0;k<3;k++){const t0=performance.now();for(let i=0;i<n;i++)g('draw')(1/60,1/60);fini();T.push((performance.now()-t0)/n);}return T.sort((a,b)=>a-b)[1];};
  vue(v);fini();t();const M={tout:+t().toFixed(1)};for(const k of noms){sauf=new Set(k.split('+').map(x=>P[x].p||P[x]));M[k]=+(M.tout-t()).toFixed(1);}sauf=null;M.fin=+t().toFixed(1);return M;}
