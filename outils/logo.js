// Photo du logo, prise dans le jeu : node outils/assembler.mjs essai, ouvrir essai.html en carré avec ?q=ultra, puis
//   const l=await import('./outils/logo.js');await l.pret();return l.trois()   → trois images PNG (serrée, moyenne, large), à passer à outils/logo.py
const g = n => window.__G(n), dors = s => new Promise(r => setTimeout(r, s * 1000));
export async function pret() { for (let i = 0; i < 900 && !(window.__G && g('G').ready); i++) await dors(.2); for (const e of [...document.body.children]) if (e.id !== 'c') e.style.visibility = 'hidden'; }
// az : côté d'où on regarde ; face : de combien le guerrier se tourne ; r, vise, fov, h : cadrage ; vx, vy : décalage ; soleil : [direction x, y, z, force], teinte : sa couleur ; brume : [couleur, densité]
const POSE = { rh: [-.17, -.03, .27], w: [-.02, 1, -.02], e: [-1, .05, .25], lh: [.24, -.34, .22], n: [.55, .10, .85], hp: [0, -.03, 0], hr: [0, -.05, 0], sp: [.04, .03, 0], hd: [.02, .0], rf: [-.17, 0, -.12], lf: [.14, 0, .14] };
export function photo(o = {}) {
  const q = { b: 1, az: 0, face: -.18, r: 1.7, h: -.10, vise: 1.62, fov: .60, vx: .06, vy: 0, pose: POSE, soleil: null, teinte: null, brume: null, expo: 1, ...o }, G = g('G'), R = g('R');
  let a = 7; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  g('BL').k = 0; G.manual = true; G.selB = q.b; g('toMenu')(); const P = G.P; P.x = 0; P.z = -13; P.yaw = q.az + q.face; P.base = g('pose')(g('REST_P'), q.pose); P.back = null; P.look = 0; P.flash = 0; G.L = [P]; G.items = []; G.arrows = []; G.morts = []; for (let i = 0; i < 90; i++) P.animate(1 / 60); g('draw')(1 / 60, 1 / 60);
  const pr = R.preset, avant = { sun: pr.sun, sunC: pr.sunC, exp: pr.exp, fog: pr.fog, fogC: pr.fogC }; if (q.soleil) { pr.sun = q.soleil.slice(0, 3); pr.sunC = (q.teinte || pr.sunC).map(c => c * q.soleil[3]); } pr.exp *= q.expo; if (q.brume) { pr.fogC = q.brume.slice(0, 3); pr.fog = q.brume[3]; } R.ombreDe = null; R.autourDe = null;
  const t = Math.tan(q.fov / 2) * q.r, s = Math.sin(q.az), c = Math.cos(q.az), dx = -c * q.vx * t, dz = s * q.vx * t, dy = -q.vy * t, y = P.gy + q.vise + dy, cam = { x: s * q.r + dx, y: y + q.h, z: P.z + c * q.r + dz, tx: dx, ty: y, tz: P.z + dz, fov: q.fov, roll: 0 };
  R.marks.n = 0; R.parts.n = 0; R.saut = true; for (let i = 0; i < 8; i++) g('render')({ cam, focus: [0, 0, P.z], push: G.push, slow: 0, hurt: 0, fade: 1, dt: .3 });
  const im = document.getElementById('c').toDataURL('image/png'); Object.assign(pr, avant); R.ombreDe = null; R.autourDe = null; return im;
}
const S = (a, e, k) => [Math.sin(a), e, Math.cos(a), k];
export const REGLAGE = { b: 1, az: 1.4, soleil: S(.62, .60, 1.6), teinte: [1.50, 1.42, 1.32], brume: [.085, .105, .135, .03], expo: .92, vise: 1.61, vx: .17 };
export const trois = () => ({ serree: photo({ ...REGLAGE, r: 1.22 }), moyenne: photo({ ...REGLAGE, r: 1.46, vise: 1.60 }), large: photo({ ...REGLAGE, r: 1.76, vise: 1.60 }) });
