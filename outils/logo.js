// Prend la photo du logo dans le jeu lui-même. Fabriquer essai.html (node outils/assembler.mjs essai), l'ouvrir en carré avec ?q=ultra, puis :
//   const l=await import('./outils/logo.js');await l.pret();return l.trois()   → trois images PNG (textes « data: »), à passer ensuite à outils/logo.py
// b : bataille (0 crépuscule) ; x, z : place du viking ; az : côté d'où on regarde ; face : de combien il se tourne par rapport à la caméra ; r, h, vise, fov : cadrage ; vx, vy : décalage ; pose : position du corps ; soleil : [direction x, y, z, force], teinte : sa couleur
const g = n => window.__G(n), dors = s => new Promise(r => setTimeout(r, s * 1000)); let der = '';
export async function pret() { for (let i = 0; i < 900 && !(window.__G && g('G').ready); i++) await dors(.2); for (const e of [...document.body.children]) if (e.id !== 'c') e.style.visibility = 'hidden'; }
const REPOS = { rh: [-.32, .10, .22], w: [.25, 1, 0], e: [-1, .05, .2], lh: [.20, -.27, .26], n: [.50, .28, .80], hp: [0, -.06, 0], hr: [0, -.10, 0], sp: [.02, .04, 0], hd: [-.06, -.05], rf: [-.20, 0, -.16], lf: [.18, 0, .20] };
// les trois photos du logo : serrée (icône), moyenne (icône découpée en rond), large (avant-plan Android)
export const trois = () => { const S = [Math.sin(.9), .36, Math.cos(.9), 1.15], P = o => photo({ az: 1.5, h: -.16, fov: .58, face: -.28, soleil: S, teinte: [2.85, 2.3, 1.8], ...o }); return { serree: P({ r: 1.42, vise: 1.62, vx: .21 }), moyenne: P({ r: 1.85, vise: 1.62, vx: .16, vy: .02 }), large: P({ r: 2.3, vise: 1.60, vx: .13, vy: .02 }) }; };
export function photo(o = {}) {
  const q = { b: 0, x: 0, z: -13, az: -.6, face: -.35, r: 2.1, h: .05, vise: 1.52, fov: .62, vx: 0, vy: 0, roulis: 0, pose: REPOS, soleil: null, expo: 1, freres: [], ...o }, G = g('G'), R = g('R'), cle = JSON.stringify([q.b, q.x, q.z, q.az, q.face, q.pose, q.freres]);
  if (cle !== der) { der = cle; let a = 7; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    g('BL').k = 0; G.manual = true; g('startBattle')(q.b, 'normal'); for (let i = 0; i < 90; i++) g('step')(1 / 60); g('draw')(1 / 60, 1 / 60);
    const P = G.P; g('BASES').logo = g('pose')(g('REST_P'), q.pose); P.x = q.x; P.z = q.z; P.vx = P.vz = P.kx = P.kz = 0; P.yaw = q.az + q.face; P.turn = 0; P.guard = false; P.gw = 0; P.clip = null; P.back = null; P.look = 0; P.base = g('BASES').logo;
    const amis = G.L.filter(e => e !== P && !e.team && e.wp && e.arch === 1); G.L = [P]; q.freres.forEach(([d, c, w], i) => { const e = amis[i]; if (!e) return; e.x = q.x - Math.sin(q.az) * d + Math.cos(q.az) * c; e.z = q.z - Math.cos(q.az) * d - Math.sin(q.az) * c; e.vx = e.vz = 0; e.yaw = q.az + (w || 0); e.clip = null; e.gw = 0; e.base = g('BASES').logo; e.look = 0; G.L.push(e); });
    G.items = []; G.arrows = []; G.morts = []; G.volley = null; g('(PN=0)'); for (let i = 0; i < 90; i++) for (const e of G.L) e.animate(1 / 60); G.state = 'menu'; }
  const P = G.P, pr = R.preset, garde = { sun: pr.sun, sunC: pr.sunC, exp: pr.exp }; if (q.soleil) { pr.sun = q.soleil.slice(0, 3); pr.sunC = (q.teinte || garde.sunC).map(c => c * q.soleil[3]); } pr.exp = garde.exp * q.expo;
  const cy = P.gy + q.vise, t = Math.tan(q.fov / 2) * q.r, sx = Math.sin(q.az), cz = Math.cos(q.az), c = { x: q.x + sx * q.r, y: cy + q.h, z: q.z + cz * q.r, tx: q.x - cz * q.vx * t, ty: cy - q.vy * t, tz: q.z + sx * q.vx * t, fov: q.fov, roll: q.roulis }; c.x += c.tx - q.x; c.z += c.tz - q.z; c.y += c.ty - cy;
  Object.assign(G.cam, c); G.hurt = 0; G.fade = 1; g('draw')(1 / 60, 0); R.marks.n = 0; R.saut = true; for (let i = 0; i < 6; i++) g('render')({ cam: c, focus: [q.x, 0, q.z], push: G.push, slow: 0, hurt: 0, fade: 1, dt: .3 });
  const im = document.getElementById('c').toDataURL('image/png'); Object.assign(pr, garde); return im;
}
