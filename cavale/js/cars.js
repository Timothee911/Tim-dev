// ===== Constructeur de véhicules 3D procéduraux (formes riches, fusionnées par matériau) =====
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V2 = THREE.Vector2;
export const MAT = {};
const NIGHT = { v: 0 };

export function getMat(key) {
  if (MAT[key]) return MAT[key];
  let m;
  const S = (o) => new THREE.MeshStandardMaterial(o);
  if (key.startsWith('paint:')) m = S({ color: key.slice(6), metalness: 0.55, roughness: 0.28, envMapIntensity: 1.2 });
  else if (key.startsWith('metal:')) m = S({ color: key.slice(6), metalness: 1, roughness: 0.22, envMapIntensity: 1.4 });
  else if (key.startsWith('rim:')) m = S({ color: key.slice(4), metalness: 0.85, roughness: 0.25 });
  else if (key.startsWith('neon:')) m = new THREE.MeshBasicMaterial({ color: key.slice(5), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  else if (key.startsWith('glowc:')) m = S({ color: '#111', emissive: key.slice(6), emissiveIntensity: 2 });
  else switch (key) {
    case 'glass': m = S({ color: '#0d141d', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.6 }); break;
    case 'chrome': m = S({ color: '#e9edf2', metalness: 1, roughness: 0.12, envMapIntensity: 1.6 }); break;
    case 'trim': m = S({ color: '#16181c', metalness: 0.3, roughness: 0.55 }); break;
    case 'dark': m = S({ color: '#0a0b0d', metalness: 0.2, roughness: 0.7 }); break;
    case 'rubber': m = S({ color: '#151515', metalness: 0, roughness: 0.92, side: THREE.DoubleSide }); break;
    case 'disc': m = S({ color: '#8d9096', metalness: 0.9, roughness: 0.4 }); break;
    case 'caliper': m = S({ color: '#d6202a', metalness: 0.4, roughness: 0.4 }); break;
    case 'white': m = S({ color: '#f4f5f7', metalness: 0.4, roughness: 0.3 }); break;
    case 'whitewall': m = S({ color: '#f1efe8', roughness: 0.8 }); break;
    case 'plate': m = S({ color: '#f2f2ea', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.05 }); break;
    case 'seat': m = S({ color: '#2a2320', roughness: 0.8 }); break;
    case 'engine': m = S({ color: '#3a3d44', metalness: 0.7, roughness: 0.4 }); break;
    case 'head': m = S({ color: '#ffffff', emissive: '#fff2d6', emissiveIntensity: 1.2 }); break;
    case 'tail': m = S({ color: '#400008', emissive: '#ff1530', emissiveIntensity: 1 }); break;
    case 'amber': m = S({ color: '#402000', emissive: '#ff8a00', emissiveIntensity: 0.8 }); break;
    case 'lred': m = S({ color: '#300', emissive: '#ff1a2e', emissiveIntensity: 3 }); break;
    case 'lblue': m = S({ color: '#003', emissive: '#1f5bff', emissiveIntensity: 3 }); break;
    case 'taxi': m = S({ color: '#ffd23a', emissive: '#ffb000', emissiveIntensity: 0.8 }); break;
    case 'gold': m = S({ color: '#ffc531', metalness: 1, roughness: 0.2, emissive: '#5a3a00', emissiveIntensity: 0.4 }); break;
    case 'silver': m = S({ color: '#dfe6ee', metalness: 1, roughness: 0.18, emissive: '#222', emissiveIntensity: 0.3 }); break;
    case 'bronze': m = S({ color: '#d08a4a', metalness: 1, roughness: 0.25, emissive: '#3a1a00', emissiveIntensity: 0.4 }); break;
    case 'gemr': m = S({ color: '#ff1a45', metalness: 0.2, roughness: 0.05, emissive: '#600010', emissiveIntensity: 1 }); break;
    case 'gemb': m = S({ color: '#2a6bff', metalness: 0.2, roughness: 0.05, emissive: '#001a60', emissiveIntensity: 1 }); break;
    case 'gemg': m = S({ color: '#20e07a', metalness: 0.2, roughness: 0.05, emissive: '#00401a', emissiveIntensity: 1 }); break;
    case 'velvet': m = S({ color: '#7a0f24', roughness: 0.95 }); break;
    case 'wood': m = S({ color: '#7a4a24', roughness: 0.8 }); break;
    case 'skin': m = S({ color: '#c98e66', roughness: 0.8 }); break;
    case 'uniform': m = S({ color: '#1b2a4a', roughness: 0.75 }); break;
    case 'armor': m = S({ color: '#2b313a', metalness: 0.8, roughness: 0.45 }); break;
    case 'rivet': m = S({ color: '#9aa0a8', metalness: 1, roughness: 0.3 }); break;
    case 'spike': m = S({ color: '#c8ccd2', metalness: 1, roughness: 0.25 }); break;
    case 'flame': m = S({ color: '#ff7a00', emissive: '#ff4a00', emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.4 }); break;
    default: m = S({ color: '#888' });
  }
  MAT[key] = m;
  return m;
}

// Intensité des phares la nuit, clignotement police
export function setNight(n) {
  NIGHT.v = n;
  getMat('head').emissiveIntensity = 0.6 + n * 2.4;
  getMat('tail').emissiveIntensity = 0.7 + n * 1.6;
}
export const FLASH = { red: false, blue: false };
export function setFlash(t) {
  const s = Math.sin(t * 40) > -0.2, side = Math.sin(t * 8) > 0;
  FLASH.red = side && s; FLASH.blue = !side && s;
  getMat('lred').emissiveIntensity = FLASH.red ? 6 : 0.2;
  getMat('lblue').emissiveIntensity = FLASH.blue ? 6 : 0.2;
}

// ----- primitives partagées -----
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 18),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  sph: new THREE.SphereGeometry(1, 18, 12),
  hemi: new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2),
  cone: new THREE.ConeGeometry(1, 1, 14),
  torus: new THREE.TorusGeometry(1, 0.12, 8, 28),
  cap: new THREE.CapsuleGeometry(0.5, 1, 4, 10),
};
const RB = new Map();
export function rbox(w, h, d, r = 0.04) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  const k = [w, h, d, r].map(v => v.toFixed(3)).join('|');
  if (RB.has(k)) return RB.get(k);
  if (r < 0.015) { const b = new THREE.BoxGeometry(w, h, d); RB.set(k, b); return b; }
  const iw = w - 2 * r, ih = h - 2 * r, c = Math.min(iw, ih) * 0.2;
  const s = new THREE.Shape();
  s.moveTo(-iw / 2 + c, -ih / 2); s.lineTo(iw / 2 - c, -ih / 2); s.quadraticCurveTo(iw / 2, -ih / 2, iw / 2, -ih / 2 + c);
  s.lineTo(iw / 2, ih / 2 - c); s.quadraticCurveTo(iw / 2, ih / 2, iw / 2 - c, ih / 2); s.lineTo(-iw / 2 + c, ih / 2);
  s.quadraticCurveTo(-iw / 2, ih / 2, -iw / 2, ih / 2 - c); s.lineTo(-iw / 2, -ih / 2 + c); s.quadraticCurveTo(-iw / 2, -ih / 2, -iw / 2 + c, -ih / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: r < 0.05 ? 1 : 2, curveSegments: r < 0.05 ? 2 : 3 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  RB.set(k, g);
  return g;
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  _e.set(rx, ry, rz); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

export class Kit {
  constructor() { this.p = {}; }
  addM(geo, key, m) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a);
    g.clearGroups();
    (this.p[key] ||= []).push(g);
    return this;
  }
  add(geo, key, x, y, z, rx, ry, rz, sx, sy, sz) { return this.addM(geo, key, T(x, y, z, rx, ry, rz, sx, sy, sz)); }
  // pièce + sa copie miroir (gauche/droite)
  sym(geo, key, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    this.add(geo, key, x, y, z, rx, ry, rz, sx, sy, sz);
    return this.add(geo, key, -x, y, z, rx, -ry, -rz, sx, sy, sz);
  }
  box(key, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.03) { return this.add(rbox(w, h, d, r), key, x, y, z, rx, ry, rz); }
  sbox(key, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.03) { return this.sym(rbox(w, h, d, r), key, x, y, z, rx, ry, rz); }
  tube(key, a, b, r, geo = G.cyl8) {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
    const m = new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r));
    return this.addM(geo, key, m);
  }
  stube(key, a, b, r) { this.tube(key, a, b, r); return this.tube(key, new THREE.Vector3(-a.x, a.y, a.z), new THREE.Vector3(-b.x, b.y, b.z), r); }
  build(shadow = true) {
    const grp = new THREE.Group();
    for (const k of Object.keys(this.p)) {
      const geo = mergeGeometries(this.p[k], false);
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, getMat(k));
      mesh.castShadow = shadow && !k.startsWith('neon');
      grp.add(mesh);
    }
    return grp;
  }
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ----- roues -----
const WHEELS = new Map();
function tireGeo(r, w) {
  const ri = r * 0.64, c = Math.min(0.07, w * 0.3);
  const pts = [new V2(ri, -w / 2), new V2(r - c, -w / 2), new V2(r - c * 0.25, -w / 2 + c * 0.25), new V2(r, -w / 2 + c),
    new V2(r, w / 2 - c), new V2(r - c * 0.25, w / 2 - c * 0.25), new V2(r - c, w / 2), new V2(ri, w / 2)];
  const g = new THREE.LatheGeometry(pts, 30);
  g.rotateZ(Math.PI / 2);
  return g;
}
// modèle de roue (face extérieure vers +x)
function wheelTemplate(r, w, style, rimColor, whitewall) {
  const key = [r, w, style, rimColor, whitewall].join('|');
  if (WHEELS.has(key)) return WHEELS.get(key);
  const k = new Kit(); const ri = r * 0.64; const rk = 'rim:' + rimColor; const fx = w * 0.32;
  k.addM(tireGeo(r, w), 'rubber', new THREE.Matrix4());
  // tread blocks
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; k.add(G.box, 'rubber', 0, Math.cos(a) * r, Math.sin(a) * r, a, 0, 0, w * 0.85, 0.035, 0.07); }
  k.add(G.cyl, 'dark', 0, 0, 0, 0, 0, Math.PI / 2, ri * 0.98, w * 0.8, ri * 0.98); // barrel
  k.add(G.cyl, 'disc', fx - 0.1, 0, 0, 0, 0, Math.PI / 2, ri * 0.78, 0.03, ri * 0.78); // disque de frein
  k.add(G.torus, rk, fx, 0, 0, 0, Math.PI / 2, 0, ri * 0.93, ri * 0.93, ri * 0.6); // lèvre de jante
  if (whitewall) k.add(G.torus, 'whitewall', w * 0.5, 0, 0, 0, Math.PI / 2, 0, r * 0.8, r * 0.8, r * 0.6);
  const spoke = (n, wid, len, off = 0) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + off; k.add(rbox(0.05, len, wid, 0.012), rk, fx, Math.cos(a) * len / 2 + Math.cos(a) * ri * 0.12, Math.sin(a) * len / 2 + Math.sin(a) * ri * 0.12, a, 0, 0); } };
  if (style === 0) spoke(5, 0.09, ri * 0.8);
  else if (style === 1) spoke(10, 0.035, ri * 0.82);
  else if (style === 2) { spoke(6, 0.05, ri * 0.82, 0.12); spoke(6, 0.05, ri * 0.82, -0.12); }
  else if (style === 3) { k.add(G.cyl, rk, fx - 0.01, 0, 0, 0, 0, Math.PI / 2, ri * 0.88, 0.05, ri * 0.88); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.add(G.cyl, 'dark', fx + 0.02, Math.cos(a) * ri * 0.55, Math.sin(a) * ri * 0.55, 0, 0, Math.PI / 2, 0.06, 0.03, 0.06); } for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.add(G.cyl8, 'chrome', fx + 0.02, Math.cos(a) * ri * 0.86, Math.sin(a) * ri * 0.86, 0, 0, Math.PI / 2, 0.014, 0.04, 0.014); } }
  else if (style === 4) { k.add(G.hemi, 'chrome', fx - 0.02, 0, 0, 0, 0, -Math.PI / 2, ri * 0.9, 0.08, ri * 0.9); }
  k.add(G.cyl, 'chrome', fx + 0.02, 0, 0, 0, 0, Math.PI / 2, ri * 0.22, 0.06, ri * 0.22); // moyeu
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.add(G.cyl8, 'chrome', fx + 0.05, Math.cos(a) * ri * 0.14, Math.sin(a) * ri * 0.14, 0, 0, Math.PI / 2, 0.018, 0.03, 0.018); }
  const t = k.build(true);
  WHEELS.set(key, t);
  return t;
}

// ----- paramètres par silhouette -----
const KIND = {
  sedan: { L: 4.5, W: 1.9, clr: 0.28, wr: 0.35, ww: 0.27, belt: 0.6, nose: 0.45, tail: 0.6, hood: 1.35, deck: 1.0, cab: 0.5, rakeF: 0.65, rakeR: 0.55 },
  hatch: { L: 3.9, W: 1.8, clr: 0.27, wr: 0.33, ww: 0.25, belt: 0.56, nose: 0.42, tail: 0.6, hood: 0.95, deck: 0.35, cab: 0.55, rakeF: 0.65, rakeR: 0.2 },
  coupe: { L: 4.4, W: 1.95, clr: 0.24, wr: 0.36, ww: 0.3, belt: 0.52, nose: 0.38, tail: 0.58, hood: 1.6, deck: 0.8, cab: 0.43, rakeF: 0.8, rakeR: 0.7 },
  pickup: { L: 4.9, W: 2.0, clr: 0.4, wr: 0.42, ww: 0.32, belt: 0.65, nose: 0.6, tail: 0.65, hood: 1.35, deck: 1.75, cab: 0.6, rakeF: 0.45, rakeR: 0.04, bed: 1 },
  van: { L: 4.9, W: 2.0, clr: 0.33, wr: 0.37, ww: 0.28, belt: 0.75, nose: 0.6, tail: 0.75, hood: 0.75, deck: 0.1, cab: 0.95, rakeF: 0.55, rakeR: 0.05 },
  suv: { L: 4.8, W: 2.05, clr: 0.42, wr: 0.44, ww: 0.32, belt: 0.7, nose: 0.62, tail: 0.72, hood: 1.2, deck: 0.25, cab: 0.62, rakeF: 0.5, rakeR: 0.15 },
  super: { L: 4.6, W: 2.1, clr: 0.18, wr: 0.36, ww: 0.32, belt: 0.45, nose: 0.28, tail: 0.55, hood: 1.5, deck: 1.25, cab: 0.4, rakeF: 1.1, rakeR: 0.9 },
  buggy: { L: 3.6, W: 1.9, clr: 0.45, wr: 0.46, ww: 0.36, belt: 0.32, nose: 0.3, tail: 0.35, hood: 0.9, deck: 0.8, cab: 0.6, rakeF: 0.2, rakeR: 0.2, noArch: 1, bw: 0.7 },
  hotrod: { L: 4.2, W: 1.85, clr: 0.3, wr: 0.4, ww: 0.3, belt: 0.55, nose: 0.5, tail: 0.6, hood: 1.6, deck: 0.6, cab: 0.48, rakeF: 0.2, rakeR: 0.2, noArch: 1, bw: 0.72 },
  truck: { L: 5.6, W: 2.3, clr: 0.48, wr: 0.5, ww: 0.38, belt: 0.95, nose: 0.85, tail: 0.95, hood: 1.05, deck: 0.06, cab: 0.7, rakeF: 0.25, rakeR: 0.02 },
  bus: { L: 10, W: 2.5, clr: 0.4, wr: 0.5, ww: 0.34, belt: 1.0, nose: 0.95, tail: 1.0, hood: 0.15, deck: 0.1, cab: 1.25, rakeF: 0.12, rakeR: 0.05 },
};

function bodyShape(P) {
  const hl = P.L / 2, top = P.belt, s = new THREE.Shape();
  const r = P.wr + 0.07, cv = P.wr - P.clr;
  s.moveTo(-hl + 0.25, 0);
  const arch = (ax) => {
    if (P.noArch) return;
    s.lineTo(ax - r, 0); s.lineTo(ax - r, Math.max(0, cv)); s.absarc(ax, Math.max(0, cv), r, Math.PI, 0, true); s.lineTo(ax + r, 0);
  };
  arch(P.ra); arch(P.fa);
  s.lineTo(hl - 0.25, 0);
  s.quadraticCurveTo(hl, 0, hl, 0.18);
  s.lineTo(hl, Math.max(0.2, P.nose - 0.08));
  s.quadraticCurveTo(hl, P.nose, hl - 0.15, P.nose + 0.02);
  s.quadraticCurveTo(hl - P.hood * 0.5, top + 0.02, hl - P.hood, top);
  s.lineTo(-hl + P.deck, top);
  s.quadraticCurveTo(-hl + Math.min(0.25, P.deck * 0.5), top, -hl + 0.04, P.tail);
  s.lineTo(-hl, P.tail - 0.1);
  s.lineTo(-hl, 0.18);
  s.quadraticCurveTo(-hl, 0, -hl + 0.25, 0);
  return s;
}
function cabinShape(P) {
  const hl = P.L / 2, fb = hl - P.hood, rb = -hl + P.deck, rf = fb - P.rakeF, rr = rb + P.rakeR, h = P.cab, s = new THREE.Shape();
  s.moveTo(rb, 0); s.lineTo(fb, 0);
  s.lineTo(rf + 0.06, h * 0.9); s.quadraticCurveTo(rf, h, rf - 0.18, h);
  s.lineTo(rr + 0.18, h); s.quadraticCurveTo(rr, h, rr - 0.03, h * 0.9);
  s.lineTo(rb, 0);
  return { s, fb, rb, rf, rr };
}
function extrudeSide(shape, depth, bev) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, depth - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 12 });
  g.translate(0, 0, -(depth - 2 * bev) / 2);
  g.rotateY(-Math.PI / 2);
  return g;
}

function decalTex(text, bg, fg, w = 512, h = 112) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = fg; x.font = `900 ${h * 0.72}px "Russo One", Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, w / 2, h * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const DECALS = {};
function decalMat(text, fg = '#ffffff', bg = null) {
  const k = text + fg + bg;
  if (!DECALS[k]) DECALS[k] = new THREE.MeshStandardMaterial({ map: decalTex(text, bg, fg), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  return DECALS[k];
}
function addDecal(group, text, w, h, x, y, z, fg, bg) {
  const m = decalMat(text, fg, bg);
  for (const sx of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x * sx, y, z); p.rotation.y = sx * Math.PI / 2;
    group.add(p);
  }
}

/**
 * Construit une voiture détaillée.
 * look : paramètres (voir data.js) ; opts : { paint, police, low }
 * Renvoie { root, body, wheels, lights, radius }
 */
export function buildCar(look, opts = {}) {
  const P = { ...KIND[look.kind || 'sedan'], ...look };
  if (opts.police === 'interceptor') Object.assign(P, KIND.coupe, { L: 4.7, W: 2.0, hood: 1.6, deck: 0.9, cab: 0.45 });
  const L = P.L, W = P.W, hl = L / 2, low = !!opts.low;
  P.wb = P.wb || L * 0.6; P.fa = P.wb / 2 + 0.05; P.ra = -P.wb / 2 + 0.05;
  if (P.bigRear) P.ra -= 0.05;
  const color = opts.paint || P.color || '#c33';
  const paint = (P.metal ? 'metal:' : 'paint:') + color;
  const bs = 0.07, bw = P.bw || 1;
  const yB = P.clr, yTop = P.clr + P.belt + 2 * bs, zf = hl + bs, zr = -hl - bs;
  const k = new Kit();
  const police = opts.police;
  const bodyKey = police && police !== 'swat' && police !== 'boss' ? 'paint:#0c0f16' : paint;

  // --- carrosserie principale (profil latéral extrudé, passages de roues découpés) ---
  const body = extrudeSide(bodyShape(P), W * bw, bs);
  k.addM(body, bodyKey, T(0, yB + bs, 0));
  // jupes latérales, bas de caisse
  if (!P.noArch) {
    const sk = P.fa - P.ra - (P.wr + 0.1) * 2;
    if (!low) k.sbox('trim', 0.06, 0.12, sk, W / 2 + 0.005, yB + 0.06, (P.fa + P.ra) / 2);
  }
  // --- habitacle vitré + montants + toit ---
  let cab = null;
  if (P.kind !== 'buggy') {
    const c = cabinShape(P); cab = c;
    const gw = W * bw * 0.8;
    k.addM(extrudeSide(c.s, gw, 0.05), 'glass', T(0, yTop - 0.03, 0));
    const roofLen = (c.rf - 0.12) - (c.rr + 0.12);
    const yRoof = yTop - 0.03 + P.cab + 0.05;
    const roofKey = P.roofColor ? 'paint:' + P.roofColor : (police && police !== 'swat' && police !== 'boss' ? 'paint:#f4f5f7' : bodyKey);
    k.box(roofKey, gw + 0.04, 0.07, roofLen, 0, yRoof, (c.rf + c.rr) / 2, 0, 0, 0, 0.035);
    const px = gw / 2 + 0.02;
    // montants A, B, C
    const pil = (u0, v0, u1, v1, wid = 0.07) => {
      k.stube(bodyKey === 'glass' ? 'trim' : roofKey, v3(px, yTop - 0.03 + v0, u0), v3(px, yTop - 0.03 + v1, u1), wid / 2);
    };
    pil(c.fb, 0, c.rf + 0.02, P.cab, 0.09);
    pil(c.rb, 0, c.rr - 0.02, P.cab, P.rakeR < 0.2 ? 0.12 : 0.09);
    const span = c.rf - c.rr;
    if (span > 1.4) pil((c.fb + c.rb) / 2 + 0.1, 0, (c.rf + c.rr) / 2 + 0.05, P.cab, 0.1);
    if (span > 3.2) { pil(c.rb + (c.fb - c.rb) * 0.25, 0, c.rr + span * 0.22, P.cab, 0.1); pil(c.rb + (c.fb - c.rb) * 0.75, 0, c.rr + span * 0.78, P.cab, 0.1); }
    // joint de vitre chromé
    if (!low) k.sbox(P.chromeTrim ? 'chrome' : 'trim', 0.03, 0.03, c.fb - c.rb, px - 0.01, yTop - 0.01, (c.fb + c.rb) / 2);
    // fourgon : panneaux tôlés sur l'arrière
    if (P.kind === 'van' || police === 'swat') k.sbox(roofKey === bodyKey ? bodyKey : bodyKey, 0.04, P.cab * 0.85, (c.rr - c.rb) + span * 0.5, px + 0.01, yTop - 0.03 + P.cab * 0.45, c.rb + ((c.rr - c.rb) + span * 0.5) / 2 + 0.02, 0, 0, 0, 0.02);
    // essuie-glaces
    if (!low) k.sbox('dark', 0.5, 0.025, 0.025, 0.25, yTop + 0.01, c.fb - 0.08, 0, 0.3, 0);
    // toit : barres, rampe de phares, antenne
    if (P.roofRack) { k.sbox('trim', 0.05, 0.08, roofLen * 0.9, gw / 2 - 0.08, yRoof + 0.08, (c.rf + c.rr) / 2); for (let i = 0; i < 3; i++) k.box('trim', gw - 0.1, 0.04, 0.05, 0, yRoof + 0.12, c.rr + 0.2 + i * (roofLen - 0.4) / 2); }
    if (P.roofLights) { k.box('trim', gw * 0.9, 0.06, 0.08, 0, yRoof + 0.17, c.rf - 0.25); for (let i = -2; i <= 2; i++) { k.add(G.cyl, 'chrome', i * gw * 0.18, yRoof + 0.24, c.rf - 0.22, Math.PI / 2, 0, 0, 0.08, 0.08, 0.08); k.add(G.cyl, 'head', i * gw * 0.18, yRoof + 0.24, c.rf - 0.17, Math.PI / 2, 0, 0, 0.065, 0.03, 0.065); } }
    if (!low && !police) k.tube('dark', v3(-gw * 0.3, yRoof, c.rr + 0.3), v3(-gw * 0.3 - 0.05, yRoof + 0.45, c.rr + 0.1), 0.008);
    if (P.taxi) { k.box('taxi', 0.75, 0.2, 0.3, 0, yRoof + 0.14, (c.rf + c.rr) / 2, 0, 0, 0, 0.06); k.box('dark', 0.78, 0.04, 0.33, 0, yRoof + 0.05, (c.rf + c.rr) / 2); }
    if (P.stripes) { k.sbox('paint:' + P.stripes, 0.22, 0.012, roofLen, 0.18, yRoof + 0.035, (c.rf + c.rr) / 2, 0, 0, 0, 0.004); }
    if (P.scoop && P.kind === 'hatch') k.box(bodyKey, 0.5, 0.1, 0.4, 0, yRoof + 0.07, c.rf - 0.4, 0, 0, 0, 0.04);
    // rétroviseurs
    if (!low) {
      const my = yTop + 0.12, mz = c.fb - 0.12;
      k.stube('trim', v3(px - 0.05, yTop + 0.03, mz), v3(W * bw / 2 + 0.12, my, mz - 0.03), 0.025);
      k.sbox(bodyKey, 0.22, 0.13, 0.1, W * bw / 2 + 0.17, my + 0.02, mz - 0.05, 0, 0.15, 0, 0.04);
      k.sbox('glass', 0.18, 0.1, 0.02, W * bw / 2 + 0.17, my + 0.02, mz - 0.1, 0, 0.15, 0, 0.008);
    }
  }

  // --- capot : prise d'air, bandes ---
  const qb = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  const hoodPt = (t) => ({ z: qb(t, hl - 0.15, hl - P.hood * 0.5, hl - P.hood), y: yB + bs + qb(t, P.nose + 0.02, P.belt + 0.02, P.belt) + bs });
  if (P.scoop && P.kind !== 'hatch') { const h = hoodPt(0.6); k.box(bodyKey, 0.62, 0.16, 0.7, 0, h.y + 0.04, h.z, -0.05, 0, 0, 0.05); k.box('dark', 0.5, 0.08, 0.05, 0, h.y + 0.06, h.z + 0.36); }
  if (P.stripes) for (let i = 0; i < 6; i++) { const a = hoodPt(i / 6), b = hoodPt((i + 1) / 6); k.stube('paint:' + P.stripes, v3(0.18, a.y + 0.005, a.z), v3(0.18, b.y + 0.005, b.z), 0.11); }
  if (P.vents && !low) { for (let i = 0; i < 4; i++) k.sbox('dark', 0.05, 0.05, 0.4, W * 0.32 - i * 0.07, hoodPt(0.75).y + 0.01, hoodPt(0.75).z + 0.1); k.sbox('dark', 0.05, 0.22, 0.55, W / 2 + 0.01, yB + P.belt * 0.55, P.ra + P.wr + 0.45, 0, 0, 0, 0.02); }
  if (P.blower) {
    const h = hoodPt(0.55);
    k.box('engine', 0.7, 0.3, 1.0, 0, h.y + 0.1, h.z, 0, 0, 0, 0.05);
    k.box('chrome', 0.5, 0.25, 0.4, 0, h.y + 0.38, h.z, 0, 0, 0, 0.05);
    for (let i = 0; i < 2; i++) k.add(G.cyl, 'chrome', (i - 0.5) * 0.22, h.y + 0.62, h.z, 0, 0, 0, 0.1, 0.22, 0.1);
    k.box('dark', 0.55, 0.06, 0.25, 0, h.y + 0.75, h.z, 0, 0, 0, 0.02);
    for (let i = 0; i < 4; i++) k.sym(G.cyl, 'chrome', 0.42, h.y + 0.05, h.z + 0.35 - i * 0.24, 0, 0, Math.PI / 2, 0.06, 0.25, 0.06);
  }
  if (P.sideExhaust) for (let i = 0; i < 4; i++) k.stube('chrome', v3(W * bw / 2 - 0.05, yB + 0.35, hoodPt(0.55).z + 0.35 - i * 0.24), v3(W * bw / 2 + 0.12, yB + 0.12, hoodPt(0.55).z - 0.2 - i * 0.05), 0.045);

  // --- face avant : calandre, phares, pare-chocs, plaque ---
  const yFace = yB + bs + Math.max(0.2, P.nose - 0.08) * 0.55;
  const faceZ = zf;
  const gw2 = W * bw * (P.kind === 'super' ? 0.42 : 0.5);
  k.box('dark', gw2, Math.max(0.1, (P.nose - 0.15) * 0.5), 0.06, 0, yFace, faceZ - 0.01, 0, 0, 0, 0.02);
  if (!low) {
    const nS = P.kind === 'super' ? 0 : 4;
    for (let i = 0; i < nS; i++) k.box(P.chromeTrim || P.kind === 'truck' ? 'chrome' : 'trim', gw2 - 0.04, 0.018, 0.03, 0, yFace - (P.nose - 0.15) * 0.18 + i * (P.nose - 0.15) * 0.12, faceZ + 0.02);
    k.box(P.chromeTrim ? 'chrome' : 'trim', W * bw * 0.96, 0.12, 0.16, 0, yB + 0.1, faceZ - 0.04, 0, 0, 0, 0.05);
    k.box('plate', 0.5, 0.12, 0.02, 0, yB + 0.22, faceZ + 0.04);
    k.sbox('amber', 0.14, 0.05, 0.04, W * bw * 0.42, yB + 0.17, faceZ + 0.02);
  }
  const hx = W * bw * 0.36, hy = yB + bs + Math.max(0.24, P.nose - 0.1), hz = zf - 0.03;
  const lights = { head: [], tail: [], flash: [] };
  if (P.lights === 'round') {
    k.sym(G.sph, 'head', hx, hy, hz, 0, 0, 0, 0.13, 0.13, 0.08);
    k.sym(G.torus, 'chrome', hx, hy, hz + 0.02, 0, 0, 0, 0.14, 0.14, 0.4);
    if (!low) k.sym(G.sph, 'amber', hx - 0.24, hy - 0.06, hz - 0.01, 0, 0, 0, 0.05, 0.05, 0.04);
  } else if (P.lights === 'square') {
    k.sbox('chrome', 0.34, 0.2, 0.06, hx, hy, hz, 0, 0, 0, 0.03);
    k.sbox('head', 0.28, 0.14, 0.05, hx, hy, hz + 0.02, 0, 0, 0, 0.03);
  } else if (P.lights === 'bar') {
    k.box('head', W * bw * 0.86, 0.045, 0.05, 0, hy, hz + 0.02, -0.4, 0, 0, 0.02);
  } else {
    k.sbox('trim', 0.44, 0.11, 0.08, hx - 0.02, hy, hz - 0.02, -0.35, -0.12, 0, 0.04);
    k.sbox('head', 0.38, 0.06, 0.06, hx - 0.02, hy + 0.005, hz, -0.35, -0.12, 0, 0.02);
    if (!low) k.sbox('head', 0.3, 0.015, 0.03, hx - 0.02, hy - 0.06, hz + 0.02, -0.35, -0.12, 0, 0.006);
  }
  lights.head.push(v3(hx, hy, hz + 0.1), v3(-hx, hy, hz + 0.1));

  // --- arrière : feux, pare-chocs, échappements, plaque ---
  const ty = yB + bs + P.tail - 0.14;
  if (P.lights === 'bar' || P.kind === 'super') k.box('tail', W * bw * 0.9, 0.06, 0.05, 0, ty, zr + 0.02, 0, 0, 0, 0.02);
  else { k.sbox('tail', 0.42, 0.14, 0.06, W * bw * 0.33, ty, zr + 0.02, 0, 0, 0, 0.03); if (!low) k.sbox('white', 0.12, 0.08, 0.05, W * bw * 0.16, ty, zr + 0.02, 0, 0, 0, 0.02); }
  lights.tail.push(v3(W * bw * 0.33, ty, zr - 0.05), v3(-W * bw * 0.33, ty, zr - 0.05));
  if (!low) {
    k.box(P.chromeTrim ? 'chrome' : 'trim', W * bw * 0.96, 0.14, 0.16, 0, yB + 0.1, zr + 0.04, 0, 0, 0, 0.05);
    k.box('plate', 0.5, 0.12, 0.02, 0, yB + 0.3, zr - 0.02);
    const ne = P.exhaust || 1;
    for (let i = 0; i < ne; i++) { const ex = ne === 1 ? W * 0.3 : (i - (ne - 1) / 2) * (ne > 2 ? 0.22 : W * 0.55); k.add(G.cyl, 'chrome', ex, yB + 0.08, zr - 0.06, Math.PI / 2, 0, 0, 0.055, 0.25, 0.055); k.add(G.cyl, 'dark', ex, yB + 0.08, zr - 0.18, Math.PI / 2, 0, 0, 0.04, 0.02, 0.04); }
  }
  // --- portes : lignes, poignées ---
  if (!low && P.kind !== 'buggy' && cab) {
    const dz1 = cab.fb - 0.05, dz2 = (cab.fb + cab.rb) / 2 + 0.1, dz3 = cab.rb + 0.1, sx = W * bw / 2 + 0.004;
    const seam = (z) => k.sbox('dark', 0.012, P.belt * 0.75, 0.014, sx, yB + bs + P.belt * 0.5, z, 0, 0, 0, 0.004);
    seam(dz1); seam(dz2); if (cab.fb - cab.rb > 1.6 && P.kind !== 'van') seam(dz3);
    k.sbox('chrome', 0.03, 0.035, 0.16, sx + 0.01, yTop - 0.18, dz2 + 0.2, 0, 0, 0, 0.012);
    if (cab.fb - cab.rb > 1.6) k.sbox('chrome', 0.03, 0.035, 0.16, sx + 0.01, yTop - 0.18, dz3 + 0.25, 0, 0, 0, 0.012);
  }
  if (P.sideStripe) k.sbox('paint:' + P.sideStripe, 0.012, 0.09, L * 0.82, W * bw / 2 + 0.006, yB + bs + P.belt * 0.62, 0, 0, 0, 0, 0.004);
  if (P.chromeTrim && !low) k.sbox('chrome', 0.02, 0.03, L * 0.86, W * bw / 2 + 0.008, yB + bs + P.belt * 0.35, 0, 0, 0, 0, 0.01);

  // --- ailerons / becquets ---
  const deckY = yTop, deckZ = -hl + Math.min(0.35, P.deck * 0.5);
  if (P.spoiler === 1) k.box(bodyKey, W * bw * 0.8, 0.05, 0.22, 0, deckY + 0.02, deckZ, 0.2, 0, 0, 0.02);
  if (P.spoiler === 2) { k.box(bodyKey, W * bw * 0.86, 0.04, 0.32, 0, deckY + 0.24, deckZ, 0.12, 0, 0, 0.02); k.sbox('trim', 0.04, 0.24, 0.14, W * 0.3, deckY + 0.11, deckZ); }
  if (P.spoiler === 3) {
    k.box('trim', W * 0.98, 0.05, 0.38, 0, deckY + 0.42, deckZ - 0.05, 0.15, 0, 0, 0.02);
    k.sbox(bodyKey, 0.03, 0.28, 0.5, W * 0.49, deckY + 0.42, deckZ - 0.05, 0, 0, 0, 0.01);
    k.sbox('trim', 0.05, 0.42, 0.1, W * 0.28, deckY + 0.2, deckZ, -0.25, 0, 0, 0.02);
  }
  if (P.fins) { const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(1.1, 0); fs.lineTo(0.05, 0.32); fs.lineTo(0, 0.3); const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); fg.rotateY(-Math.PI / 2); for (const sx of [1, -1]) k.add(fg, bodyKey, sx * W * 0.4, yTop - 0.03, zr + 0.02, 0, 0, 0); k.sym(G.sph, 'tail', W * 0.4, yTop + 0.1, zr + 0.06, 0, 0, 0, 0.05, 0.08, 0.05); }
  if (P.mud && !low) k.sbox('trim', 0.3, 0.32, 0.02, W / 2 - 0.15, yB + 0.06, P.ra - P.wr - 0.12);
  if (P.bullbar || police === 'patrol' || police === 'swat' || police === 'barrage') {
    const bk = police ? 'dark' : 'chrome', by = yB + 0.45, bz = zf + 0.15;
    k.stube(bk, v3(W * 0.3, yB + 0.05, bz - 0.12), v3(W * 0.3, by + 0.18, bz), 0.04);
    k.tube(bk, v3(-W * 0.32, by + 0.18, bz), v3(W * 0.32, by + 0.18, bz), 0.04);
    k.tube(bk, v3(-W * 0.32, by - 0.05, bz), v3(W * 0.32, by - 0.05, bz), 0.035);
    if (police) k.sbox('lblue', 0.08, 0.05, 0.03, W * 0.12, by + 0.06, bz + 0.03); if (police) k.sbox('lred', 0.08, 0.05, 0.03, W * 0.2, by + 0.06, bz + 0.03);
  }
  // --- caisse de camion de livraison ---
  if (P.cargo && cab) {
    const cl = cab.rb + hl - 0.12;
    k.box('paint:' + P.cargo, W * 0.98, 2.1, cl, 0, yTop + 0.95, -hl + cl / 2 + 0.02, 0, 0, 0, 0.06);
    k.box('trim', W * 0.9, 0.08, 0.06, 0, yTop - 0.05, -hl - 0.02);
    if (!low) k.box('trim', 0.03, 1.9, 0.03, 0, yTop + 0.95, -hl - 0.01);
  }
  // --- benne de pick-up ---
  if (P.bed && cab) {
    const bl = cab.rb + hl - 0.1, bz = -hl + bl / 2 + 0.05;
    k.box('trim', W * 0.82, 0.04, bl - 0.1, 0, yTop - 0.04, bz);
    k.sbox(bodyKey, 0.08, 0.26, bl, W / 2 - 0.08, yTop + 0.12, bz, 0, 0, 0, 0.03);
    k.box(bodyKey, W * 0.95, 0.26, 0.08, 0, yTop + 0.12, -hl + 0.05, 0, 0, 0, 0.03);
    k.box('chrome', 0.3, 0.05, 0.03, 0, yTop + 0.15, -hl, 0, 0, 0, 0.01);
    if (!low) for (let i = 0; i < 3; i++) k.box('wood', 0.5, 0.35, 0.5, (i - 1) * 0.5, yTop + 0.15, bz + (i % 2) * 0.4 - 0.2, 0, i * 0.3, 0, 0.03);
  }
  // --- buggy : cage tubulaire, sièges, moteur ---
  if (P.kind === 'buggy') {
    const y0 = yTop - 0.05, cx = W * bw * 0.42, z0 = 0.5, z1 = -0.6, h = 1.05;
    k.stube('trim', v3(cx, y0, z0 + 0.5), v3(cx * 0.85, y0 + h, z0), 0.04);
    k.stube('trim', v3(cx, y0, z1 - 0.3), v3(cx * 0.85, y0 + h, z1), 0.04);
    k.stube('trim', v3(cx * 0.85, y0 + h, z0), v3(cx * 0.85, y0 + h, z1), 0.04);
    k.tube('trim', v3(-cx * 0.85, y0 + h, z0), v3(cx * 0.85, y0 + h, z0), 0.04);
    k.tube('trim', v3(-cx * 0.85, y0 + h, z1), v3(cx * 0.85, y0 + h, z1), 0.04);
    k.tube('trim', v3(-cx * 0.85, y0 + h, z1), v3(cx * 0.85, y0 + h, z0), 0.03);
    k.stube('trim', v3(cx * 0.85, y0 + h, z1), v3(cx * 0.5, y0, z1 - 0.9), 0.035);
    k.sbox('seat', 0.45, 0.5, 0.12, 0.3, y0 + 0.3, -0.25, -0.2, 0, 0, 0.05); k.sbox('seat', 0.45, 0.1, 0.45, 0.3, y0 + 0.08, 0, 0, 0, 0, 0.04);
    k.add(G.cyl, 'dark', 0.3, y0 + 0.45, 0.55, -1.0, 0, 0, 0.17, 0.04, 0.17);
    k.box('engine', 0.8, 0.35, 0.6, 0, y0 + 0.15, -hl + 0.5, 0, 0, 0, 0.05);
    for (let i = 0; i < 5; i++) k.box('chrome', 0.78, 0.02, 0.04, 0, y0 + 0.34, -hl + 0.3 + i * 0.1);
    k.add(G.cyl, 'chrome', 0.25, y0 + 0.2, -hl - 0.05, Math.PI / 2 - 0.3, 0, 0, 0.06, 0.5, 0.06);
    k.sym(G.cyl, 'head', 0.35, y0 + h + 0.1, z0 + 0.05, Math.PI / 2, 0, 0, 0.1, 0.06, 0.1);
    k.sym(G.cyl, 'chrome', 0.35, y0 + h + 0.1, z0 - 0.0, Math.PI / 2, 0, 0, 0.11, 0.08, 0.11);
    lights.head.push(v3(0.35, y0 + h + 0.1, z0 + 0.1), v3(-0.35, y0 + h + 0.1, z0 + 0.1));
  }
  // --- hot rod : ailes arrondies au-dessus des roues ---
  if (P.kind === 'hotrod') {
    const wx = W / 2 - P.ww / 2;
    for (const az of [P.fa, P.ra]) for (const sx of [1, -1]) k.add(G.torus, bodyKey, sx * wx, P.wr, az, 0, Math.PI / 2, 0, P.wr + 0.1, P.wr + 0.1, 1.6);
  }
  // --- blindage (SUV, SWAT, boss) ---
  if (P.armor || police === 'swat' || police === 'boss') {
    const ak = 'armor';
    for (let i = 0; i < 3; i++) k.sbox(ak, 0.05, P.belt * 0.6, L * 0.24, W * bw / 2 + 0.03, yB + P.belt * 0.55, -L * 0.3 + i * L * 0.3, 0, 0, 0, 0.02);
    for (let i = 0; i < 12; i++) k.sym(G.sph, 'rivet', W * bw / 2 + 0.06, yB + P.belt * 0.8, -L * 0.4 + i * L * 0.07, 0, 0, 0, 0.025, 0.025, 0.025);
    k.box(ak, W * 0.5, 0.06, 0.6, 0, yTop + 0.01, hoodPt(0.5).z, -0.1, 0, 0, 0.02);
  }
  // --- néons sous caisse ---
  if (P.neon) k.add(G.box, 'neon:' + P.neon, 0, 0.06, 0, 0, 0, 0, W * 0.95, 0.02, L * 0.9);

  // --- police : rampe lumineuse, livrée, projecteur ---
  if (police && cab) {
    const yR = yTop - 0.03 + P.cab + 0.12, zc = (cab.rf + cab.rr) / 2;
    if (police === 'interceptor') {
      k.box('trim', W * 0.5, 0.05, 0.22, 0, yR + 0.01, cab.rf - 0.2, 0, 0, 0, 0.02);
      k.box('lred', W * 0.22, 0.06, 0.16, -W * 0.12, yR + 0.05, cab.rf - 0.2, 0, 0, 0, 0.03);
      k.box('lblue', W * 0.22, 0.06, 0.16, W * 0.12, yR + 0.05, cab.rf - 0.2, 0, 0, 0, 0.03);
      k.sbox('lblue', 0.1, 0.04, 0.03, W * 0.15, yFace, faceZ + 0.03); k.sbox('lred', 0.1, 0.04, 0.03, W * 0.05, yFace, faceZ + 0.03);
      lights.flash.push({ p: v3(-W * 0.12, yR + 0.1, cab.rf - 0.2), c: 0 }, { p: v3(W * 0.12, yR + 0.1, cab.rf - 0.2), c: 1 });
    } else {
      const lw = W * 0.78, ly = police === 'swat' ? yR + 0.06 : yR + 0.05;
      k.box('trim', lw, 0.06, 0.32, 0, ly - 0.02, zc, 0, 0, 0, 0.02);
      const n = 6;
      for (let i = 0; i < n; i++) { const x = -lw / 2 + 0.08 + i * (lw - 0.16) / (n - 1); k.box(i < n / 2 ? 'lred' : 'lblue', (lw - 0.2) / n, 0.1, 0.26, x, ly + 0.07, zc, 0, 0, 0, 0.03); }
      k.sbox('chrome', 0.06, 0.12, 0.3, lw / 2, ly + 0.06, zc, 0, 0, 0, 0.02);
      k.box('white', 0.25, 0.08, 0.1, 0, ly + 0.07, zc + 0.15, 0, 0, 0, 0.02);
      lights.flash.push({ p: v3(-lw * 0.3, ly + 0.15, zc), c: 0 }, { p: v3(lw * 0.3, ly + 0.15, zc), c: 1 });
      // projecteur de montant
      if (!low) { k.add(G.cyl, 'chrome', W * bw / 2 - 0.02, yTop + 0.2, cab.fb - 0.25, Math.PI / 2, 0, 0, 0.08, 0.18, 0.08); k.add(G.cyl, 'head', W * bw / 2 - 0.02, yTop + 0.2, cab.fb - 0.15, Math.PI / 2, 0, 0, 0.065, 0.02, 0.065); }
      // antennes
      k.tube('dark', v3(-0.3, yR - 0.05, cab.rr + 0.2), v3(-0.32, yR + 0.6, cab.rr + 0.15), 0.01);
      k.tube('dark', v3(0.3, yR - 0.05, cab.rr + 0.2), v3(0.32, yR + 0.4, cab.rr + 0.15), 0.01);
      // calandre clignotante
      k.sbox('lred', 0.1, 0.035, 0.03, 0.12, yFace + 0.03, faceZ + 0.04); k.sbox('lblue', 0.1, 0.035, 0.03, 0.26, yFace + 0.03, faceZ + 0.04);
    }
    if (police === 'patrol' || police === 'barrage' || police === 'interceptor') {
      // portes blanches
      const dz = (cab.fb + cab.rb) / 2, dl = (cab.fb - cab.rb) + 0.25;
      k.sbox('white', 0.03, P.belt * 0.78, dl, W / 2 + 0.008, yB + bs + P.belt * 0.52, dz, 0, 0, 0, 0.015);
    }
  }

  // ===== assemblage =====
  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  const meshes = k.build(!low);
  bodyG.add(meshes);
  root.add(bodyG);
  if (police && cab && police !== 'swat' && police !== 'boss') addDecal(bodyG, 'POLICE', 1.45, 0.32, W / 2 + 0.03, yB + bs + P.belt * 0.55, (cab.fb + cab.rb) / 2, '#0c0f16');
  if (police === 'swat') addDecal(bodyG, 'S.W.A.T.', 2.2, 0.48, W / 2 + 0.06, yB + bs + P.belt * 0.55, -0.4, '#ffffff');
  if (police === 'boss') addDecal(bodyG, 'MASTODONTE', 3.2, 0.6, W / 2 + 0.06, yB + bs + P.belt * 0.6, -0.4, '#ffcc33');
  if (police && cab && police !== 'interceptor') { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.2), decalMat('911', '#0c0f16')); t.rotation.x = -Math.PI / 2; t.position.set(0, yTop - 0.03 + P.cab + 0.1, cab.rr + 0.35); t.rotation.z = Math.PI; bodyG.add(t); }

  // roues
  const wheels = [];
  const ww = P.ww, wr = P.wr;
  const wx = P.noArch ? W / 2 - ww / 2 + 0.02 : W * bw / 2 - ww / 2 - 0.03;
  const style = P.rim ?? 0, rimC = P.rimColor || (P.metal ? '#1a1a1a' : '#cfd3da');
  for (const [az, front] of [[P.fa, true], [P.ra, false]]) {
    const r = (!front && P.bigRear) ? wr * 1.18 : wr, w = (!front && P.bigRear) ? ww * 1.4 : ww;
    const tpl = low ? null : wheelTemplate(r, w, style, rimC, P.whitewall);
    for (const sx of [1, -1]) {
      if (low) {
        k.add(tireGeo(r, w), 'rubber', sx * wx, r, az);
        continue;
      }
      const pivot = new THREE.Group(); pivot.position.set(sx * wx, r, az);
      const spin = new THREE.Group(); pivot.add(spin);
      const w3 = tpl.clone(); if (sx < 0) w3.rotation.y = Math.PI;
      spin.add(w3);
      if (P.kind === 'super' || P.kind === 'coupe' || police === 'interceptor') { const cal = new THREE.Mesh(rbox(0.1, 0.16, 0.2, 0.03), getMat('caliper')); cal.position.set(sx * -0.02, r * 0.35, -r * 0.25); pivot.add(cal); }
      if (P.covers && !front) { const cv = new THREE.Mesh(rbox(0.06, r * 1.2, r * 1.9, 0.03), getMat(bodyKey)); cv.position.set(sx * (w / 2 + 0.03), r * 0.15, 0); cv.castShadow = true; pivot.add(cv); }
      root.add(pivot);
      wheels.push({ pivot, spin, front, r });
    }
  }
  if (low) { // roues fusionnées pour la circulation
    const wm = new THREE.Mesh(mergeGeometries(k.p.rubber.slice(-4), false), getMat('rubber'));
    bodyG.add(wm);
  }
  return { root, body: bodyG, wheels, lights, radius: Math.max(W, L) * 0.42, halfL: hl, halfW: W / 2, P };
}

// ===== Moto de police avec motard =====
export function buildMoto() {
  const k = new Kit(); const r = 0.36, fz = 0.82, rz = -0.75;
  const tpl = wheelTemplate(r, 0.15, 1, '#c8ccd2');
  k.add(G.sph, 'paint:#f4f5f7', 0, 0.98, 0.25, 0, 0, 0, 0.2, 0.17, 0.36); // réservoir
  k.box('paint:#0c0f16', 0.28, 0.06, 0.4, 0, 1.05, 0.25, 0, 0, 0, 0.03);
  k.box('seat', 0.3, 0.1, 0.62, 0, 1.0, -0.25, 0.08, 0, 0, 0.05);
  k.add(G.hemi, 'paint:#f4f5f7', 0, 1.02, 0.66, Math.PI / 2 - 0.25, 0, 0, 0.27, 0.16, 0.3); // carénage
  k.box('paint:#0c0f16', 0.5, 0.05, 0.05, 0, 1.0, 0.82, 0.3, 0, 0, 0.02);
  k.add(G.sph, 'glass', 0, 1.3, 0.7, -0.5, 0, 0, 0.22, 0.2, 0.04);
  k.box('engine', 0.3, 0.3, 0.42, 0, 0.6, 0.12, 0, 0, 0, 0.05);
  for (let i = 0; i < 4; i++) k.add(G.cyl, 'chrome', 0, 0.62 + i * 0.055, 0.32, 0, 0, Math.PI / 2, 0.15, 0.36, 0.15);
  k.stube('chrome', v3(0.1, r, fz), v3(0.12, 1.12, 0.62), 0.03); // fourche
  k.tube('trim', v3(-0.38, 1.2, 0.55), v3(0.38, 1.2, 0.55), 0.022); // guidon
  k.tube('trim', v3(0, 0.8, 0.5), v3(0, 0.95, -0.55), 0.035); k.tube('trim', v3(0, 0.5, 0.2), v3(0, r, rz), 0.035);
  k.stube('chrome', v3(0.16, 0.45, 0.0), v3(0.2, 0.55, -1.0), 0.05);
  k.sbox('paint:#f4f5f7', 0.16, 0.32, 0.5, 0.25, 0.8, -0.55, 0, 0, 0, 0.05); // sacoches
  k.box('tail', 0.2, 0.06, 0.04, 0, 0.95, -0.98); k.add(G.sph, 'head', 0, 1.0, 1.02, 0, 0, 0, 0.09, 0.09, 0.05);
  k.box('lred', 0.07, 0.07, 0.05, -0.12, 1.24, 0.6); k.box('lblue', 0.07, 0.07, 0.05, 0.12, 1.24, 0.6);
  k.sbox('lred', 0.05, 0.12, 0.05, 0.2, 1.2, -0.75);
  // motard
  k.add(G.cap, 'uniform', 0, 1.45, -0.12, -0.35, 0, 0, 0.36, 0.42, 0.26);
  k.add(G.sph, 'white', 0, 1.95, 0.05, 0, 0, 0, 0.17, 0.18, 0.19);
  k.add(G.sph, 'glass', 0, 1.95, 0.15, 0, 0, 0, 0.14, 0.08, 0.11);
  k.stube('uniform', v3(0.2, 1.65, 0.0), v3(0.33, 1.25, 0.48), 0.06);
  k.stube('dark', v3(0.13, 1.08, -0.2), v3(0.2, 0.95, 0.25), 0.075); k.stube('dark', v3(0.2, 0.95, 0.25), v3(0.2, 0.55, 0.15), 0.065);
  const root = new THREE.Group(), body = new THREE.Group(); body.add(k.build()); root.add(body);
  const wheels = [];
  for (const [z, front] of [[fz, true], [rz, false]]) { const pivot = new THREE.Group(); pivot.position.set(0, r, z); const spin = new THREE.Group(); spin.add(tpl.clone()); pivot.add(spin); body.add(pivot); wheels.push({ pivot, spin, front, r }); }
  return { root, body, wheels, lights: { head: [v3(0, 1.0, 1.1)], tail: [v3(0, 0.95, -1)], flash: [{ p: v3(-0.12, 1.3, 0.6), c: 0 }, { p: v3(0.12, 1.3, 0.6), c: 1 }] }, radius: 0.9, halfL: 1, halfW: 0.4 };
}

// ===== Hélicoptère =====
export function buildHeli() {
  const k = new Kit();
  k.add(G.sph, 'paint:#0c0f16', 0, 0, 0, 0, 0, 0, 1.25, 1.15, 2.3);
  k.add(G.sph, 'paint:#f4f5f7', 0, -0.35, 0.2, 0, 0, 0, 1.2, 0.75, 2.1);
  k.add(G.sph, 'glass', 0, 0.2, 1.35, -0.2, 0, 0, 0.95, 0.75, 1.0);
  k.add(new THREE.CylinderGeometry(0.15, 0.45, 1, 12), 'paint:#0c0f16', 0, 0.25, -3.6, Math.PI / 2 + 0.06, 0, 0, 1, 3.2, 1);
  k.box('paint:#0c0f16', 0.1, 1.4, 0.8, 0, 0.9, -5.0, 0, 0, 0, 0.05);
  k.box('paint:#f4f5f7', 1.6, 0.08, 0.5, 0, 0.35, -4.3, 0, 0, 0, 0.03);
  k.box('engine', 0.9, 0.45, 1.6, 0, 1.15, -0.3, 0, 0, 0, 0.15);
  k.add(G.cyl, 'chrome', 0, 1.5, 0, 0, 0, 0, 0.14, 0.4, 0.14);
  k.stube('trim', v3(0.85, -1.45, 1.4), v3(0.85, -1.45, -1.4), 0.07);
  k.stube('trim', v3(0.85, -1.45, 1.4), v3(0.85, -1.35, 1.8), 0.07);
  k.stube('trim', v3(0.55, -0.85, 0.8), v3(0.85, -1.45, 0.8), 0.05); k.stube('trim', v3(0.55, -0.85, -0.8), v3(0.85, -1.45, -0.8), 0.05);
  k.add(G.cyl, 'chrome', 0, -1.0, 1.6, 0.4, 0, 0, 0.22, 0.35, 0.22); k.add(G.cyl, 'head', 0, -1.12, 1.72, 0.4, 0, 0, 0.18, 0.05, 0.18);
  k.box('lred', 0.15, 0.1, 0.15, -0.5, 1.2, -1.0); k.box('lblue', 0.15, 0.1, 0.15, 0.5, 1.2, -1.0);
  k.add(G.sph, 'lred', 0, 1.7, -5.3, 0, 0, 0, 0.07, 0.07, 0.07);
  const root = new THREE.Group(); root.add(k.build());
  addDecal(root, 'POLICE', 1.8, 0.4, 1.2, -0.25, 0.1, '#0c0f16');
  const rk = new Kit(); for (let i = 0; i < 4; i++) rk.box('trim', 0.32, 0.04, 6.2, 0, 0, 0, 0, i * Math.PI / 2 + 0.2, 0, 0.02); rk.add(G.cyl, 'chrome', 0, 0, 0, 0, 0, 0, 0.25, 0.15, 0.25);
  const rotor = rk.build(); rotor.position.set(0, 1.75, 0); root.add(rotor);
  const tk = new Kit(); for (let i = 0; i < 2; i++) tk.box('trim', 0.05, 1.3, 0.14, 0, 0, 0, i * Math.PI / 2, 0, 0, 0.02);
  const trotor = tk.build(); trotor.position.set(0.12, 0.9, -5.2); root.add(trotor);
  return { root, rotor, trotor, lights: { flash: [{ p: v3(-0.5, 1.3, -1), c: 0 }, { p: v3(0.5, 1.3, -1), c: 1 }] } };
}

// ===== Tourelle du boss =====
export function buildTurret() {
  const k = new Kit();
  k.add(G.cyl, 'armor', 0, 0, 0, 0, 0, 0, 0.7, 0.35, 0.7);
  k.box('armor', 0.9, 0.4, 1.0, 0, 0.3, 0.1, 0, 0, 0, 0.1);
  k.add(G.cyl, 'trim', 0, 0.32, 0.9, Math.PI / 2, 0, 0, 0.1, 1.2, 0.1);
  k.add(G.cyl, 'trim', 0, 0.32, 1.5, Math.PI / 2, 0, 0, 0.14, 0.2, 0.14);
  k.box('lred', 0.15, 0.08, 0.08, 0.35, 0.55, 0.5);
  return k.build();
}

// ===== Couronne =====
export function buildCrown(tier = 2) {
  const mk = ['bronze', 'silver', 'gold'][tier] || 'gold';
  const k = new Kit();
  const prof = [new V2(0.5, 0), new V2(0.52, 0.02), new V2(0.52, 0.28), new V2(0.5, 0.3), new V2(0.45, 0.3), new V2(0.45, 0)];
  const band = new THREE.LatheGeometry(prof, 32);
  k.add(band, mk, 0, 0, 0);
  k.add(G.torus, mk, 0, 0.02, 0, Math.PI / 2, 0, 0, 0.51, 0.51, 0.5);
  k.add(G.torus, mk, 0, 0.29, 0, Math.PI / 2, 0, 0, 0.51, 0.51, 0.5);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 0.49, z = Math.sin(a) * 0.49;
    k.add(G.cone, mk, x, 0.48, z, 0, -a, 0, 0.1, 0.4, 0.05);
    k.add(G.sph, mk, x * 1.0, 0.7, z * 1.0, 0, 0, 0, 0.055, 0.055, 0.055);
    k.add(G.sph, ['gemr', 'gemb', 'gemg'][i % 3], Math.cos(a + 0.39) * 0.53, 0.15, Math.sin(a + 0.39) * 0.53, 0, 0, 0, 0.055, 0.07, 0.04);
  }
  k.add(G.hemi, 'velvet', 0, 0.05, 0, 0, 0, 0, 0.44, 0.5, 0.44);
  k.add(G.sph, mk, 0, 0.58, 0, 0, 0, 0, 0.08, 0.08, 0.08);
  k.tube(mk, v3(0, 0.62, 0), v3(0, 0.82, 0), 0.025); k.tube(mk, v3(-0.08, 0.74, 0), v3(0.08, 0.74, 0), 0.025);
  return k.build(false);
}

// ===== Coffre au trésor (cadeau du jour) =====
export function buildChest() {
  const base = new Kit();
  base.box('wood', 1.6, 0.85, 1.0, 0, 0.42, 0, 0, 0, 0, 0.04);
  for (const x of [-0.65, 0.65]) base.box('gold', 0.1, 0.88, 1.04, x, 0.42, 0, 0, 0, 0, 0.02);
  base.box('gold', 1.64, 0.08, 1.04, 0, 0.06, 0, 0, 0, 0, 0.02);
  base.box('gold', 0.26, 0.3, 0.06, 0, 0.7, 0.52, 0, 0, 0, 0.03);
  base.add(G.cyl, 'dark', 0, 0.66, 0.56, Math.PI / 2, 0, 0, 0.04, 0.03, 0.04);
  for (let i = 0; i < 6; i++) base.add(G.sph, 'gold', -0.5 + i * 0.2, 0.83, -0.1 + (i % 2) * 0.15, 0, 0, 0, 0.12, 0.05, 0.12);
  const lid = new Kit();
  const half = new THREE.CylinderGeometry(0.5, 0.5, 1.6, 20, 1, false, 0, Math.PI);
  lid.add(half, 'wood', 0, 0, 0.5, 0, 0, Math.PI / 2, 1, 1, 1);
  for (const x of [-0.65, 0, 0.65]) lid.add(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 20, 1, true, 0, Math.PI), 'gold', x, 0, 0.5, 0, 0, Math.PI / 2, 1, 1, 1);
  const lidG = lid.build(); const pivot = new THREE.Group(); pivot.position.set(0, 0.85, -0.5); pivot.add(lidG);
  const g = new THREE.Group(); g.add(base.build()); g.add(pivot);
  return { group: g, lid: pivot };
}
