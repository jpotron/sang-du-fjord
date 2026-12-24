// ============================================================
// 17. INTERFACE
// ============================================================
const store={get(k,d){try{const v=localStorage.getItem('sangdufjord.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('sangdufjord.'+k,JSON.stringify(v))}catch(e){}}};
const ICO={
 hache:'<path d="M4.2 20.6 13.6 7.2l2 1.4L6.200 22z"/><path d="M11.600 5.300C14.500 2.200 18.700 1.500 22 3.500c.3 4-1.500 7.600-5.200 9.600.3-2.200-.4-3.800-1.900-4.900-1.600-1.100-3-1.500-3.300-2.900z"/>',
 lance:'<path d="M3 20.400 14.300 9.100l1.200 1.200L4.200 21.600z"/><path d="M21.800 2.200c-.3 4-1.700 7.200-5 9.200l-4.200-4.200c2-3.300 5.200-4.700 9.200-5z"/>',
 epee:'<path d="M21.500 2.500 20 8.200 9.800 18.400l-4.200-4.200L15.800 4z"/><path d="M3.600 13.200l7.200 7.200-1.400 1.400-2.700-2.700-2.600 2.600-1.800-1.800 2.600-2.600-2.700-2.700z"/>',
 bouclier:'<path fill-rule="evenodd" d="M12 1.800a10.200 10.200 0 1 0 0 20.400 10.200 10.200 0 0 0 0-20.400zm0 2.200a8 8 0 0 1 7.900 7H15a3.200 3.200 0 0 0-2-2.800V4.100A8 8 0 0 0 12 4zM11 4.100v4.100A3.200 3.200 0 0 0 9 11H4.100A8 8 0 0 1 11 4.100zM4.100 13H9a3.200 3.200 0 0 0 2 2.800v4.100A8 8 0 0 1 4.100 13zm8.900 6.900v-4.100a3.200 3.200 0 0 0 2-2.800h4.900a8 8 0 0 1-6.900 6.900z"/>',
 roulade:'<path d="M12.300 4.200a7.900 7.900 0 1 1-7.700 9.700l2.400-.6a5.400 5.400 0 1 0 5.300-6.600c-1.400 0-2.700.5-3.700 1.400l2.200 2.200-6.700 1.200 1.200-6.700 1.600 1.600a7.900 7.900 0 0 1 5.400-2.200z"/><circle cx="12.300" cy="12.100" r="2.100"/>',
 pied:'<path d="M7 2h7l-.6 9.200c1.600 2.300 4.300 3 6.800 3.900 1.500.6 2 1.900 1.800 3.900H6.200c-.5-2.300-.2-4 .3-6zM6 20.200h16V22H6z"/>',
 poing:'<path d="M4 10.500C4 9 5 8.300 6 8.300V6.900c0-1.300 1-2.100 2.100-2.100.5 0 1 .2 1.300.5.3-.8 1-1.300 1.900-1.300s1.600.5 1.900 1.200c.4-.3.900-.5 1.400-.5 1 0 1.900.7 2.100 1.700.3-.2.700-.3 1.100-.3 1.200 0 2.200.9 2.200 2.200v5.300c0 3.600-2 5.400-3.500 6.500V22H8.200v-2.400C5.700 18 4 15.700 4 12.700zm2 .3v1.800c0 .4.300.700.7.7h5.100c.9 0 1.600-.7 1.600-1.500 0-.9-.7-1.600-1.600-1.600H7.600c-.8 0-1.600.2-1.600.6z"/>',
 saisir:'<path d="M5.600 3.500c1 0 1.700.7 1.900 1.700l1 5 .2-7C8.800 2.100 9.600 1.400 10.500 1.400s1.700.8 1.700 1.800l.2 6.900 1.300-6.100c.2-1 1-1.600 1.900-1.500.9.2 1.500 1 1.400 2l-.9 7.300 1.800-3.400c.5-.8 1.400-1.100 2.200-.8.8.4 1.100 1.300.8 2.200L18 17.400c-1 2.600-3 4.700-6.300 4.700-3.500 0-5.700-2-6.700-5.200L3.800 5.900c-.200-1.300.7-2.400 1.800-2.400z"/>',
 lancer:'<path d="M2 9.300h7.200v1.800H2zM1 13h6v1.800H1zM3.500 16.700h4.700v1.800H3.500z"/><path d="M9.200 21.200 15.700 9l2 1.100-6.500 12.200z"/><path d="M12.800 6.900c2.400-3 5.800-4 9.200-2.700.6 3.500-.6 6.800-3.700 9 .1-2-.8-3.400-2.200-4.200-1.500-.8-2.900-1-3.300-2.100z"/>',
 ralenti:'<path d="M5.500 1.800h13v2.200h-1.300v2.300c0 2.500-1.600 4.200-3.300 5.700 1.700 1.500 3.300 3.200 3.300 5.700V20h1.300v2.200h-13V20h1.300v-2.300c0-2.500 1.600-4.200 3.300-5.700C8.400 10.500 6.800 8.800 6.800 6.300V4H5.500zm3.700 2.200v2.300c0 .7.2 1.300.5 1.900h4.600c.3-.6.5-1.200.5-1.900V4z"/>',
 special:'<path d="M10.700 22.500v-9.200L4.400 7V2.800l6.300 6.300V1.500h2.600v7.600l6.300-6.300V7l-6.300 6.300v9.200z"/>',
 tour:'<path d="M12 2a10 10 0 0 1 9.800 8.100l-2.500.5A7.500 7.500 0 0 0 6.300 7.200l2.200 2L2 11.500 3.200 4.600l1.400 1.300A10 10 0 0 1 12 2zm0 20a10 10 0 0 1-9.800-8.100l2.500-.5a7.500 7.500 0 0 0 13 3.400l-2.200-2 6.500-2.300-1.200 6.900-1.400-1.300A10 10 0 0 1 12 22z"/>',
 choc:'<path d="M13.500 1 6 11.500h4.300L8.600 18 17 7.800h-4.600zM1.500 19.500c3-1.300 6.500-2 10.500-2s7.500.7 10.500 2l-.9 2.200c-2.800-1.200-6-1.800-9.600-1.800s-6.800.6-9.600 1.800z"/>',
 belier:'<path d="M9.500 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17zm0 5.700a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600z"/><path d="M18.200 6.200 24 12l-5.800 5.800-1.300-1.300 4.500-4.500-4.500-4.500z"/>',
 prendre:'<path d="M10.900 2h2.200v9.200l3.300-3.300 1.600 1.600-6 6-6-6 1.600-1.600 3.300 3.300zM3 17.500h18v2.300H3z"/>',
 pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',son:'<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="M15 8.500c1.200 1 1.800 2.200 1.800 3.500s-.6 2.500-1.800 3.500l1.300 1.700c1.700-1.400 2.700-3.200 2.700-5.200s-1-3.800-2.700-5.200z"/>',muet:'<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="m15 9 1.500-1.500 2.500 2.500 2.500-2.500L23 9l-2.500 2.500L23 14l-1.500 1.500-2.500-2.500-2.500 2.500L15 14l2.500-2.500z"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
for(const e of document.querySelectorAll('[data-i]'))e.insertAdjacentHTML('afterbegin',svg(e.dataset.i));
const HINTS=[['Glisse le pouce gauche pour avancer, le droit pour regarder',7],['Hache : touche pour frapper, maintiens pour un coup puissant',8],['Bouclier : maintiens-le levé. Juste avant l’impact, il pare et étourdit',9],['En courant, Roulade devient un plongeon qui renverse',8],['Lancer envoie ta hache ; ta lance prend le relais. Ramasse les armes au sol',9],['Ralenti : frappe d’un ennemi à l’autre pendant que le temps se fige',9],['Saisir, puis Lancer : projette l’ennemi sur les autres',9],['L’anneau rouge monte à chaque coup. Plein, il déclenche la Furie',9],['Un ennemi étourdi ou presque mort s’achève d’une mise à mort',9]];
const UI={h:{},
 say(t,s,d=3){const e=$('#annonce');e.innerHTML='';const b=document.createElement('b'),p=document.createElement('span');b.textContent=t;p.textContent=s||'';e.append(b,p);e.classList.add('on');clearTimeout(this.sT);this.sT=setTimeout(()=>e.classList.remove('on'),d*1000)},
 pop(t){const e=$('#pop');e.classList.remove('grand');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')},
 furie(){document.body.classList.add('furie');this.pop('Furie');$('#pop').classList.add('grand')},furieFin(){document.body.classList.remove('furie')},
 show(s){document.body.dataset.s=s},
 hint(i){if(store.get('vu',0)&&i===0){$('#conseil').classList.remove('on');this.hi=99;return}this.hi=i;this.ht=0;const h=HINTS[i],e=$('#conseil');if(!h){e.classList.remove('on');store.set('vu',1);return}e.textContent=h[0];e.classList.add('on')},
 set(k,v,f){if(this.h[k]!==v){this.h[k]=v;f(v)}},
 hud(dt){const P=G.P;if(!P)return;const s=this;s.t=(s.t||0)+dt;
  if(s.hi<HINTS.length&&G.state==='jeu'){s.ht+=dt;if(s.ht>HINTS[s.hi][1])s.hint(s.hi+1)}
  s.set('hp',round(P.hp/P.max*100),v=>{$('#vie i').style.width=v+'%';$('#vie').classList.toggle('bas',v<30)});
  s.set('gd',round(P.guardP*50),v=>{$('#gar i').style.width=v*2+'%'});
  s.set('el',G.left,v=>{$('#nE').textContent=v});s.set('al',max(0,G.aleft),v=>{$('#nA').textContent=v});
  s.set('mo',round(100*G.aleft/(G.aleft+G.left||1)),v=>{$('#front i').style.width=v+'%'});
  s.set('fu',round(G.fury*20),v=>{const e=$('#bS');e.style.setProperty('--p',v/60);e.classList.toggle('pret',v>=20);e.dataset.n=v>=20?floor(v/20):''});
  s.set('ra',round((G.furieT>0?G.furieT/9:G.rage)*60),v=>$('#bA').style.setProperty('--p',v/60));
  s.set('sl',round(G.slowG*50),v=>{$('#bL').style.setProperty('--p',v/50)});s.set('so',G.slow,v=>$('#bL').classList.toggle('actif',v));
  const it=G.state==='jeu'&&!P.hold&&!P.dead?nearItem(1.9):null,near=it&&(!P.wp||!P.back||it.mine||it.kind!==P.wp&&it.kind!==P.back)?it:null;
  s.set('pk',near?near.kind:'',v=>{const e=$('#prendre');e.classList.toggle('on',!!v);if(v)e.lastElementChild.textContent='Prendre '+({axe:'la hache',spear:'la lance',sword:'l’épée',dane:'la hache danoise'}[v]||'')});
  s.set('wp',(P.wp||'')+'|'+(P.back||''),()=>{const k={axe:'hache',spear:'lance',sword:'epee',dane:'hache'};$('#bA').innerHTML=svg(k[P.wp]||'poing');const e=$('#bW');e.style.display=P.back||P.wp?'':'none';e.innerHTML=svg(k[P.back]||'poing')});
  s.set('sg',G.state==='jeu'&&(G.stats.t>50||s.hi>=HINTS.length&&G.stats.t>14),v=>document.body.classList.toggle('sage',v));
  s.set('hd',!!P.hold,v=>{document.body.classList.toggle('tient',v);$('#bT').lastElementChild.textContent=v?'Projeter':'Lancer';$('#bP').lastElementChild.textContent=v?'Tête':'Poing';$('#bG').lastElementChild.textContent=v?'Projeter':'Saisir'});
  s.set('cb',G.combo>2?G.combo:0,v=>{const e=$('#combo');e.textContent=v?v+' coups':'';e.classList.toggle('on',!!v)})},
 end(w){const S=G.stats;setTimeout(()=>{if(G.state!==(w?'gagne':'perdu'))return;const best=store.get('rec',{}),k=G.pi+'.'+Object.keys(DIFF).find(k=>DIFF[k]===G.diff);if(w){const r=best[k]||{};best[k]={t:min(r.t||1e9,round(S.t)),k:max(r.k||0,S.kills)};store.set('rec',best)}
   $('#fT').textContent=w?'La bataille est gagnée':'Tu es tombé';$('#fP').textContent=w?(G.jarl?'Le jarl est mort et ses hommes fuient vers le nord.':'Le champ est à vous.'):`Il restait ${G.left} ennemi${G.left>1?'s':''}. Tes frères tiennent encore la ligne.`;
   const m=S.t/60|0,sc=(S.t%60|0)+'';$('#bilan').innerHTML=[['Ennemis tués',S.kills],['Durée',m+' min '+sc.padStart(2,'0')],['Plus longue série',S.best],['Parades',S.par],['Mises à mort',S.exec],['Tués au lancer',S.thr],['Furies',S.fur],['Coups spéciaux',S.spec]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
   {const n=w&&G.pi<PRESETS.length-1;$('#suite').hidden=!n;$('#encore').hidden=n;$('#rejouer').hidden=!n}document.body.classList.toggle('defaite',!w);UI.show('fin')},w?3600:3000)}};

// ============================================================
// 18. COMMANDES
// ============================================================
const touch={joy:null,cam:new Map()};
function bindInput(){const zone=$('#zone'),jy=$('#manche'),kn=$('#manche i');let sens=1;
  const joyMove=(x,y)=>{const j=touch.joy;let dx=x-j.x,dy=y-j.y;const l=hypot(dx,dy),R_=52;if(l>R_){j.x+=dx/l*(l-R_);j.y+=dy/l*(l-R_);dx*=R_/l;dy*=R_/l;jy.style.transform=`translate(${j.x}px,${j.y}px)`}IN.mx=dx/R_;IN.my=-dy/R_;kn.style.transform=`translate(${dx}px,${dy}px)`};
  zone.addEventListener('pointerdown',e=>{if(G.state!=='jeu'&&G.state!=='intro')return;try{zone.setPointerCapture(e.pointerId)}catch(_){}
    if(e.pointerType==='mouse'){if(e.button===0){IN.atk=true;IN.atkT=performance.now();press('atk')}else if(e.button===2)IN.block=true;try{zone.requestPointerLock&&zone.requestPointerLock()}catch(_){}return}
    if(!touch.joy&&e.clientX<innerWidth*.44){touch.joy={id:e.pointerId,x:e.clientX,y:e.clientY};jy.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;jy.classList.add('on');joyMove(e.clientX,e.clientY)}else touch.cam.set(e.pointerId,[e.clientX,e.clientY])});
  const camMove=(e)=>{const c=touch.cam.get(e.pointerId);if(!c)return;const k=.0062*sens*(innerHeight>innerWidth?1.15:1);IN.cdx-=(e.clientX-c[0])*k;IN.cdy+=(e.clientY-c[1])*k*.6;c[0]=e.clientX;c[1]=e.clientY};
  zone.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement===zone||e.buttons){IN.cdx-=e.movementX*.0026*sens;IN.cdy+=e.movementY*.0018*sens}return}if(touch.joy&&touch.joy.id===e.pointerId)joyMove(e.clientX,e.clientY);else camMove(e)});
  const up=e=>{if(e.pointerType==='mouse'){if(e.button===0){IN.atk=false;IN.atkT=0}else IN.block=false;return}if(touch.joy&&touch.joy.id===e.pointerId){touch.joy=null;IN.mx=IN.my=0;jy.classList.remove('on');kn.style.transform=''}touch.cam.delete(e.pointerId)};
  for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,up);
  addEventListener('contextmenu',e=>e.preventDefault());for(const n of['touchstart','touchmove','gesturestart'])document.addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('.ecran,.o')))e.preventDefault()},{passive:false});
  // boutons d'action : on peut aussi tourner la caméra en glissant depuis un bouton
  const btn=(id,dn,un)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('app');touch.cam.set(e.pointerId,[e.clientX,e.clientY]);dn()});b.addEventListener('pointermove',camMove);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{b.classList.remove('app');touch.cam.delete(e.pointerId);un&&un()})};
  btn('#bA',()=>{IN.atk=true;IN.atkT=performance.now();press('atk')},()=>{IN.atk=false;IN.atkT=0});btn('#bB',()=>{IN.block=true},()=>{IN.block=false});
  btn('#bR',()=>press('roll'));btn('#bT',()=>press('throw'));btn('#bK',()=>press('kick'));btn('#bP',()=>press('punch'));btn('#bG',()=>press('grab'));btn('#bW',()=>press('swap'));btn('#prendre',()=>press('pick'));
  btn('#bL',toggleSlow);btn('#bS',()=>{if(G.state!=='jeu')return;if(G.fury<1){UI.pop('Fureur insuffisante');return}G.fan=!G.fan;document.body.classList.toggle('eventail',G.fan)});
  const sp=k=>()=>{G.fan=false;document.body.classList.remove('eventail');press(k)};btn('#s1',sp('s1'));btn('#s2',sp('s2'));btn('#s3',sp('s3'));
  const K={Space:'roll',KeyF:'kick',KeyE:'grab',KeyR:'punch',KeyG:'throw',KeyT:'swap',KeyC:'pick',Digit1:'s1',Digit2:'s2',Digit3:'s3',KeyJ:'atk'};
  addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input'))return;if(e.code==='Escape'||e.code==='KeyP'){pause();return}if(e.repeat)return;IN.keys[e.code]=1;if(G.state!=='jeu'&&G.state!=='intro')return;if(e.code==='KeyX')toggleSlow();if(K[e.code]){e.preventDefault();press(K[e.code])}});
  addEventListener('keyup',e=>{delete IN.keys[e.code]});addEventListener('blur',()=>{IN.keys={};IN.block=IN.atk=false});
  // écrans
  const seg=(id,def,cb)=>{const e=$(id);const set=v=>{for(const b of e.children)b.setAttribute('aria-pressed',b.dataset.v===v);cb(v)};e.addEventListener('click',x=>{const b=x.target.closest('button');if(b)set(b.dataset.v)});set(def)};
  seg('#batailles',String(min(3,store.get('bat',0))),v=>{G.selB=+v;store.set('bat',+v);if(G.ready&&G.state==='menu')R.preset=PRESETS[+v]});seg('#dif',store.get('dif','normal'),v=>{G.selD=v;store.set('dif',v)});
  seg('#qual',store.get('qual','auto'),v=>{store.set('qual',v);if(G.ready)applyQuality(v)});
  const si=$('#sens');si.value=store.get('sens',1);sens=+si.value;si.addEventListener('input',()=>{sens=+si.value;store.set('sens',sens)});
  const vo=$('#vol');vo.value=store.get('vol',.8);A.vol=+vo.value;vo.addEventListener('input',()=>{A.vol=+vo.value;store.set('vol',A.vol);setSound(A.on)});
  const sg=$('#sang');sg.value=store.get('sang',1);BL.k=+sg.value;sg.addEventListener('input',()=>{BL.k=+sg.value;store.set('sang',BL.k)});
  const go=()=>{audioStart();startBattle(G.selB,G.selD)};$('#jouer').onclick=go;$('#encore').onclick=$('#rejouer').onclick=()=>startBattle(G.pi,G.selD);$('#suite').onclick=()=>{G.selB=min(PRESETS.length-1,G.pi+1);store.set('bat',G.selB);for(const b of $('#batailles').children)b.setAttribute('aria-pressed',+b.dataset.v===G.selB);startBattle(G.selB,G.selD)};
  for(const b of document.querySelectorAll('.versmenu'))b.onclick=toMenu;$('#reprendre').onclick=resume;$('#bPause').onclick=pause;
  const ss=$('#bSon'),snd=()=>{ss.innerHTML=svg(A.on?'son':'muet');ss.setAttribute('aria-label',A.on?'Couper le son':'Remettre le son')};A.on=store.get('son',true);snd();ss.onclick=()=>{setSound(!A.on);store.set('son',A.on);snd()};
  const fs=$('#plein');if(!document.fullscreenEnabled)fs.hidden=true;else fs.onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen();else{const p=document.documentElement.requestFullscreen();p&&p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}}catch(_){}};
  for(const b of document.querySelectorAll('[data-ouvre]'))b.onclick=()=>{document.body.dataset.v=document.body.dataset.v===b.dataset.ouvre?'':b.dataset.ouvre};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.state==='jeu'||G.state==='intro')pause();AC&&AC.suspend()}else if(AC)AC.resume()});
  addEventListener('resize',()=>{if(G.ready)resize()});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#erreur').hidden=false;$('#erreur p').textContent='La carte graphique a rendu la main. Recharge la page pour reprendre.'})}
function toggleSlow(){if(G.state!=='jeu')return;if(G.slow){G.slow=false;return}if(G.slowG<.18){UI.pop('Le ralenti se recharge');return}G.slow=true;G.marked=new Set();play('heart',1);play('air',.7,null,0,.6);vib(20)}
function pause(){if(G.state!=='jeu'&&G.state!=='intro')return;G.prev=G.state;G.state='pause';UI.show('pause');document.exitPointerLock&&document.exitPointerLock();AC&&AC.suspend()}
function resume(){if(G.state!=='pause')return;G.state=G.prev;UI.show('jeu');AC&&AC.resume()}
function toMenu(){document.exitPointerLock&&document.exitPointerLock();AC&&AC.resume();R.preset=PRESETS[G.selB];resetWorld();const P=newPlayer();P.z=-13;P.yaw=.0;setupMenu();G.state='menu';UI.show('menu')}
const MENUP=pose(REST_P,{hp:[0,-.03,0],hr:[0,-.12,0],sp:[.02,-.05,.02],rh:[-.27,-.42,.10],w:[-.05,-.35,1],e:[0,-1,-.3],lh:[.30,-.24,.14],n:[.86,.05,.45],rf:[-.16,0,-.06],lf:[.13,0,.10],hd:[-.03,.12]});
// Liaison avec l'application Android : bouton retour, mise en veille. Renvoie vrai si le jeu a traité le retour.
window.retour=()=>{if(document.body.dataset.s==='menu'){if(document.body.dataset.v){document.body.dataset.v='';return true}return false}if(G.state==='pause'){resume();return true}if(G.state==='jeu'||G.state==='intro'){pause();return true}if(document.body.dataset.s==='fin'){toMenu();return true}return document.body.dataset.s!=='charge'};
window.veille=()=>{pause();AC&&AC.suspend()};window.auMenu=()=>document.body.dataset.s==='menu';
function setupMenu(){const P=G.P;P.x=0;P.z=-14;P.yaw=-1.62;P.base=MENUP;P.flash=0;P.fade(.01);for(let i=0;i<5;i++){const e=spawnF(i%3===1?'huscarl':i===4?'lancier':'pillard',0,[2.9,1.6,5.0,3.6,6.6][i],[-14.9,-11.6,-12.4,-9.4,-15.6][i],-1.75+rnd(-.25,.25));if(e){e.base=MENUP;e.menu=1}}G.fx=undefined}

// ============================================================
// 19. BOUCLE PRINCIPALE
// ============================================================
function applyQuality(v){const mem=navigator.deviceMemory||4,cr=navigator.hardwareConcurrency||4,mob=matchMedia('(pointer:coarse)').matches,ios=/iP(hone|ad)|Mac.*Mobile/.test(navigator.userAgent);R.auto=v==='auto';const t=v==='auto'?(R.autoTier||(mob?(ios||mem>=4&&cr>=8?'moyen':'bas'):cr>=8?'haut':'moyen')):v;R.scale=1;PERF.reset();setTier(t)}
const PERF={n:0,s:0,cool:0,cap:1,reset(){this.n=this.s=0;this.cool=1.5;this.cap=1},
 add(ms,dt){this.cool-=dt;if(ms>120)return;this.n++;this.s+=ms;if(this.n<36)return;const a=this.s/this.n;this.n=this.s=0;R.ms=a;if(this.cool>0)return;
  if(a>18.8&&R.scale>.56){this.cap=R.scale;R.scale=max(.55,R.scale*clamp(17/a,.78,.94));this.cool=.8}
  else if(a>22&&R.auto&&R.tier!=='bas'){R.autoTier=R.tier==='haut'?'moyen':'bas';setTier(R.autoTier);R.scale=.8;this.cool=2.5}
  else if(a<17.4&&R.scale<min(1,this.cap*.97)){R.scale=min(1,R.scale*1.05);this.cool=2.5;this.cap=min(1.04,this.cap+.01)}}};
function step(real){ // une étape de simulation
  G.rt=(G.rt||0)+real;const st=G.state,P=G.P;
  if(st==='intro'){G.introT+=real;if(G.introT>1.0&&!G.i1){G.i1=1;play('horn',1);say(PRESETS[G.pi].nom,`${G.left} ennemis face à vous`,3.2)}if(G.introT>3.3){G.state='jeu';G.i1=0;for(const e of G.L)if(!e.isPlayer){e.stop();play('shout',.7,e.x,e.z,rnd(.85,1.1))}}}
  let ts=1;if(G.stop>0){G.stop-=real;ts=.04}if(G.cine>0){G.cine-=real;ts*=.42}if(G.slow){ts*=.27;G.slowG-=real/5.5;if(G.slowG<=0){G.slowG=0;G.slow=false}}else if(st==='jeu')G.slowG=min(1,G.slowG+real*.022);if(G.fan)ts*=.12;
  G.slowV=damp(G.slowV,G.slow?1:G.fan?.55:0,G.slow?9:6,real);G.hurt=max(P&&P.hp<30&&!P.dead?.22+.10*sin(G.rt*5):0,G.hurt-real*1.3);G.fade=min(1,G.fade+real*1.4);
  const dt=min(real*ts,.05),dp=G.slow&&G.stop<=0?min(dt*2.1,.05):dt;R.time+=dt;
  if(st==='jeu'||st==='gagne'||st==='perdu'){G.time+=dt;if(st==='jeu')G.stats.t+=real;
    G.tok=0;G.onP=0;for(const e of G.L){e.foes=0}for(const e of G.L)if(!e.dead&&!e.rout&&e!==P){if(e.tgt===P){G.onP++;if(e.tok)G.tok++}else if(e.tgt)e.tgt.foes++}
    playerTick(dp,real);for(const e of G.L.slice())if(e!==P)ai(e,e===P.hold?dp:dt);separate();if(st==='jeu')director(dt);
    if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0}if(G.fury<3&&st==='jeu')G.fury=min(3,G.fury+dt*.006)}
  else for(const e of G.L){e.vx=e.vz=0;if(st==='intro'){if(e!==P&&!e.clip&&G.introT>.6&&rnd()<dt*1.6)e.play(e.shield&&e.wp!=='spear'?'bang':'cheer',rnd(.9,1.2));if(e.clip)e.ct+=dt*e.rate}else e.gw=damp(e.gw,e.isPlayer?0:.0,4,dt)}
  // cadavres : on garde les plus récents
  const C=CAPS[R.tier][2];let nd=0;for(let i=G.L.length-1;i>=0;i--){const e=G.L[i];if(e.gone){freeF(e);continue}if(e.dead&&!e.isPlayer&&(++nd>C||e.sink)){e.sink=(e.sink||0)+dt;e.gy-=dt*.35;e.frozen=true;if(e.sink>1.4)freeF(e)}}
  for(const e of G.L)if(!e.frozen)e.animate(e===P||e===P.hold?dp:dt);
  partsTick(dt);ambiance(real,dt);return dt}
function draw(real,dt){L0N=0;const c=G.cam,P=G.P;for(const a of R.chars)for(const b of a)b.n=0;for(const b of R.shad)b.n=0;for(const k in R.rigid)R.rigid[k].n=0;R.marks.n=0;
  cameraTick(real);const fx=c.tx-c.x,fz=c.tz-c.z,fl=1/hypot(fx,fz),px=G.push;px.fill(0);
  const L=G.L.slice().sort((a,b)=>(a.isPlayer?-1:hypot(a.x-c.x,a.z-c.z))-(b.isPlayer?-1:hypot(b.x-c.x,b.z-c.z)));let k=0;
  for(const e of L){if(k<8&&!e.dead){px[k*4]=e.x;px[k*4+1]=e.z;px[k*4+2]=.75;px[k*4+3]=e.h>.3?0:.85;k++}
    const f=(e.x-c.x)*fx*fl+(e.z-c.z)*fz*fl;if(f<-3)continue;
    // masque un allié ou un ennemi placé entre la caméra et le héros
    if(!e.isPlayer&&G.state!=='menu'){const ax=P.x-c.x,az=P.z-c.z,ll=ax*ax+az*az,u=((e.x-c.x)*ax+(e.z-c.z)*az)/ll,w=hypot(e.x-c.x-ax*u,e.z-c.z-az*u);e.hid=(u>-.2&&u<.86&&w<lerp(1.0,.62,u)||hypot(e.x-c.x,e.z-c.z)<1.45*e.scale)&&!e.dead&&e.state!=='held'&&e.state!=='exec'}else e.hid=false;
    drawFighter(e,c);
    if(e.team&&!e.dead&&G.state==='jeu'){const top=e.gy+e.scale*2.12+e.h;if(e.hpT>0&&e.state!=='down'&&e.state!=='exec'&&!e.T.boss)mark(e.x,top,e.z,21,0,max(0,e.hp/e.max),max(0,e.hp/e.max)+clamp(e.hpT-1.9)*.3,1);
      const cl=e.clip;if(e.tgt===P&&cl&&cl.hit.length&&!cl.thr&&e.ct<cl.hit[0])mark(e.x,top+.20,e.z,12,2,smooth(0,.10,e.ct),0,0)}}
  if(G.state==='jeu'&&!P.dead){if(G.slow)for(const e of G.L)if(e.team&&!e.dead&&D2(P,e)<7)mark(e.x,0,e.z,.66,1,G.rt,G.marked.has(e.id)?0:1,.9);
    const ni=nearItem(2.4);for(const i of G.items)if(i.pick&&(i.mine||i===ni)&&(i.st==='rest'||i.st==='stuck'&&i.in.dead)){const d=hypot(i.x-P.x,i.z-P.z);if(d<30)mark(i.x,ground(i.x,i.z)+.75+.06*sin(G.rt*4),i.z,i.mine?8:5.5,3,(i.mine?.9:.55),0,0)}
    if(G.volley&&G.volley.t<2.6)mark(G.volley.x,0,G.volley.z,6.5,1,G.rt*3,1,.35)}
  {const J=G.jarl;UI.set('bo',J&&!J.dead?round(J.hp/J.max*100):-1,v=>{$('#chef').classList.toggle('on',v>=0);$('#chef i').style.width=max(0,v)+'%'});}UI.set('fi',G.state!=='jeu'&&G.state!=='intro'&&G.state!=='pause',v=>document.body.classList.toggle('fini',v));
  itemsTick(G.state==='pause'?0:dt);arrowsTick(dt);crowdTick(dt,c);mortsDraw(c);trailTick();boltDraw();
  render({cam:c,focus:[P.x,0,P.z],push:px,slow:G.slowV,hurt:clamp(G.hurt),fade:G.fade})}
function mark(x,y,z,s,t,a,b,d){const o=R.marks.push();if(o<0)return;const D=R.marks.d;D[o]=x;D[o+1]=y;D[o+2]=z;D[o+3]=s;D[o+4]=t;D[o+5]=a;D[o+6]=b;D[o+7]=d}
let lastT=0;
function frame(t){requestAnimationFrame(frame);if(G.manual)return;const ms=t-lastT;if(ms<10)return; // 60 images par seconde suffisent, même sur un écran 120 Hz
  lastT=t;const real=clamp(ms/1000,.001,.05);if(G.state==='pause')return;
  const dt=step(real);draw(real,dt);PERF.add(ms,real);UI.hud(real);audioTick(G.state==='menu'?'menu':G.state==='gagne'||G.state==='perdu'?'fin':G.jarl&&!G.jarl.dead?'chef':'combat',G.slowV)}
// ---- chargement ----
function unpackWarriors(buf){const h=new Uint32Array(buf,0,2),hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,h[0])));let o=8+h[0];o+=(4-o%4)%4;const base=o;
  return hd.map(a=>a.map(m=>{const n=m.n,p=new Int16Array(buf,base+m.o,n*3),q=new Uint8Array(buf,base+m.o+n*6,n*16),out=new ArrayBuffer(n*VSIZE),f=new Float32Array(out),u=new Uint8Array(out);
    for(let i=0;i<n;i++){f[i*7]=p[i*3]/12000;f[i*7+1]=p[i*3+1]/12000;f[i*7+2]=p[i*3+2]/12000;u.set(q.subarray(i*16,i*16+16),i*28+12)}
    return uploadRaw(out,new Uint16Array(buf,base+m.io,m.ni),n,m.f0,m.fn)}))}
function packWarriors(W){const hd=[];let o=0;const ch=[];for(const a of W){hd.push(a.map(G_=>{const n=G_.n,I=G_.I.concat(G_.F),p=new Int16Array(n*3),q=new Uint8Array(n*16),s=new Int8Array(q.buffer);for(let i=0;i<n*3;i++)p[i]=round(G_.P[i]*12000);
      for(let i=0;i<n;i++)for(let k=0;k<4;k++){s[i*16+k]=round(clamp(G_.N[i*4+k],-1,1)*127);q[i*16+4+k]=clamp(G_.C[i*4+k])*255;q[i*16+8+k]=G_.B[i*4+k];q[i*16+12+k]=clamp(G_.W[i*4+k])*255}
      const m={n,o,io:o+n*22,ni:I.length,f0:G_.I.length,fn:G_.F.length};ch.push([o,new Uint8Array(p.buffer)],[o+n*6,q],[m.io,new Uint8Array(new Uint16Array(I).buffer)]);o=m.io+I.length*2;o+=(4-o%4)%4;return m}))}
  const j=new TextEncoder().encode(JSON.stringify(hd));let b=8+j.length;b+=(4-b%4)%4;const out=new Uint8Array(b+o);new Uint32Array(out.buffer,0,2).set([j.length,1]);out.set(j,8);for(const[q,d]of ch)out.set(d,b+q);return out}
async function load(){const bar=v=>{$('#jauge').style.transform=`scaleX(${v})`},pauseT=()=>new Promise(r=>setTimeout(r,0));
  R.wantLow=store.get('qual','auto')==='bas';buildPrograms();bar(.05);await pauseT();initTargets();R.noise=noiseTexture();for(const p of detailTexture()){bar(.05+p*.15);await pauseT()}
  let W=null;try{const r=await fetch('donnees/guerriers.bin');if(r.ok){const b=await r.arrayBuffer();if(b.byteLength>1e5)W=unpackWarriors(b)}}catch(e){}
  if(!W){W=[];$('#chargeT').textContent='Sculpture des guerriers…';for(let i=0;i<ARCH.length;i++){const g=buildWarrior(ARCH[i]);let r,k=0;while(!(r=g.next()).done){bar(.2+.45*(i+min(k++/7,1))/5);await pauseT()}W.push(r.value.map(q=>q.upload()))}}
  R.war=W;bar(.66);$('#chargeT').textContent='Le fjord, les armes, les cris…';await pauseT();const wg=weaponGeos();R.wm={};for(const k in wg)R.wm[k]=wg[k].upload();const sc=scenery();R.near=sc.near.upload();R.far=sc.far.upload();bar(.74);await pauseT();
  R.terr=terrainMesh();R.mount=mountainMesh();R.grass=grassMesh(6500);R.water=simpleVAO(new Float32Array([-1400,-900,-38,-900,-1400,900,-38,900]),2);bar(.8);await pauseT();
  let k=0;for(const _ of synthAll()){bar(.8+.12*min(1,k++/12));await pauseT()}for(let i=0;i<GLX.progs.length;i++){finish(GLX.progs[i]);if(i%4===3){bar(.92+.08*i/GLX.progs.length);await pauseT()}}
  applyQuality(store.get('qual','auto'));makeCrowd();R.preset=PRESETS[G.selB||0];resetWorld();newPlayer();setupMenu();G.state='menu';G.ready=true;bar(1);UI.show('menu');lastT=performance.now();requestAnimationFrame(frame)}
function uploadRaw(buf,idx,n,f0,fn){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,VSIZE,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,VSIZE,12);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,VSIZE,16);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,VSIZE,20);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,VSIZE,24);for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:idx.length,it:gl.UNSIGNED_SHORT,is:2,f0,fn,verts:n}}
if('serviceWorker'in navigator&&location.hostname.endsWith('.github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!gl){$('#erreur').hidden=false;$('#erreur p').textContent='Ce navigateur ne propose pas WebGL2, nécessaire au moteur 3D.'}
else{bindInput();load().catch(e=>{console.error(e);$('#erreur').hidden=false;$('#erreur p').textContent='Le moteur 3D n’a pas pu démarrer. '+String(e.message||e).slice(0,300)})}
