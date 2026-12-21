// ===== Ville procédurale : quartiers, immeubles, routes, feux, ponts couverts, tremplins, objets cassables =====
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, getMat } from './cars.js';

export const N = 16, B = 48, R = 16, SIZE = N * B;
export const LANE = [2.2, 5.8];
export const NIGHTU = { value: 0 };
export const CUT = { value: new THREE.Vector4(0, 0, 0, 0) };
function cutaway(sh) {
  sh.uniforms.uCut = CUT;
  sh.vertexShader = 'varying vec3 vCW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 cw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        cw = instanceMatrix * cw;
      #endif
      vCW = (modelMatrix * cw).xyz; }`);
  sh.fragmentShader = 'varying vec3 vCW; uniform vec4 uCut;\n' + sh.fragmentShader.replace('void main() {', `void main() {
    if (uCut.w > 0.5 && vCW.y > 1.4) { vec3 ab = uCut.xyz - cameraPosition; float t = dot(vCW - cameraPosition, ab) / dot(ab, ab);
      float d = length(vCW - (cameraPosition + ab * clamp(t, 0.0, 1.0)));
      if (t > 0.0 && t < 0.97 && d < 1.5 + 3.8 * t) discard; }`);
}
const withCut = (m) => { m.onBeforeCompile = cutaway; return m; };

function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function buildCity(scene, quality, rnd) {
  const city = { bridges: [], ramps: [], lots: [], nightMats: [], shadowCasters: [] };
  const mid = N / 2;
  const district = (i, j) => {
    const d = Math.max(Math.abs(i + 0.5 - mid), Math.abs(j + 0.5 - mid));
    if (j === 0) return 'beach';
    if (i >= N - 3) return 'port';
    if (d < 2.6) return 'down';
    if (d < 5) return 'mid';
    return 'res';
  };
  // ----- sol routier -----
  const S = 1024, px = S / B;
  const roadTex = canvasTex(S, S, (x) => {
    x.fillStyle = '#2a2c31'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) { const g = 34 + Math.random() * 22 | 0; x.fillStyle = `rgb(${g},${g},${g + 3})`; x.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
    const H = R / 2 * px;
    const vLine = (cx, w, col, dash) => { x.fillStyle = col; for (let y = H; y < S - H; y += dash ? 6 * px : S) x.fillRect(cx - w / 2, y, w, dash ? 3 * px : S - 2 * H); };
    const hLine = (cy, w, col, dash) => { x.fillStyle = col; for (let xx = H; xx < S - H; xx += dash ? 6 * px : S) x.fillRect(xx, cy - w / 2, dash ? 3 * px : S - 2 * H, w); };
    const m = (v) => v * px;
    // double ligne jaune centrale (moitié de chaque côté du bord de tuile)
    for (const p of [m(0.25), S - m(0.25)]) { vLine(p, m(0.15), '#e8b923'); hLine(p, m(0.15), '#e8b923'); }
    // lignes de voies pointillées
    for (const p of [m(4), S - m(4)]) { vLine(p, m(0.15), '#d9dadc', true); hLine(p, m(0.15), '#d9dadc', true); }
    // passages piétons
    x.fillStyle = '#dcdcdc';
    for (const ys of [H + m(0.6), S - H - m(3.6)]) {
      for (let xx = m(0.6); xx < H - m(0.4); xx += m(1.1)) {
        x.fillRect(xx, ys, m(0.55), m(3)); x.fillRect(S - xx - m(0.55), ys, m(0.55), m(3));
        x.fillRect(ys, xx, m(3), m(0.55)); x.fillRect(ys, S - xx - m(0.55), m(3), m(0.55));
      }
    }
  });
  const W = SIZE + R;
  roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(W / B, W / B); roadTex.offset.set(-R / (2 * B), -R / (2 * B));
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.05 });
  city.roadMat = roadMat;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(W, W, N + 1, N + 1), roadMat);
  road.rotation.x = -Math.PI / 2; road.position.set(SIZE / 2, 0, SIZE / 2); road.receiveShadow = true; scene.add(road);
  // terrain extérieur, plage, mer
  // l'herbe entoure la ville sans passer dessous (sinon elle peut apparaître à travers la route)
  const grassMat = new THREE.MeshStandardMaterial({ color: '#3d5a34', roughness: 1 }), E0 = -R / 2, E1 = SIZE + R / 2, G = 900;
  for (const [x0, x1, z0, z1] of [[E0 - G, E0, E0, E1 + G], [E1, E1 + G, E0, E1 + G], [E0, E1, E1, E1 + G]]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0, 12, 12), grassMat); g.rotation.x = -Math.PI / 2; g.position.set((x0 + x1) / 2, -0.05, (z0 + z1) / 2); scene.add(g);
  }
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(SIZE + 1800, 60, 24, 2), new THREE.MeshStandardMaterial({ color: '#d9c38f', roughness: 1 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(SIZE / 2, -0.02, -R / 2 - 30); sand.receiveShadow = true; scene.add(sand);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(SIZE + 1800, 1400, 24, 16), new THREE.MeshStandardMaterial({ color: '#1d5f86', roughness: 0.12, metalness: 0.4 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(SIZE / 2, -0.4, -R / 2 - 60 - 700); scene.add(sea); city.sea = sea;

  // ----- trottoirs -----
  const paveTex = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#b9b4ad'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#a6a19a'; x.lineWidth = 2; const n = 16;
    for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * w / n, 0); x.lineTo(i * w / n, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / n); x.lineTo(w, i * h / n); x.stroke(); }
    x.strokeStyle = '#d8d4cc'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  });
  const lotMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.9 }), N * N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const setM = (mesh, idx, x, y, z, sx, sy, sz, ry = 0) => { q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ry); m4.compose(p3.set(x, y, z), q, s3.set(sx, sy, sz)); mesh.setMatrixAt(idx, m4); };
  const LS = B - R, TOP = 0.22;
  const instFrom = (geo, mat, list, f) => { const mm = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); list.forEach((v, i) => f(mm, i, v)); mm.count = list.length; scene.add(mm); return mm; };

  // ----- collisions : murs, arbres, clôtures… rangés par pâté de maisons -----
  const solids = Array.from({ length: N * N }, () => []);
  const lotOf = (x, z) => Math.max(0, Math.min(N - 1, Math.floor(x / B))) * N + Math.max(0, Math.min(N - 1, Math.floor(z / B)));
  const solidBox = (x, z, w, d, top = 99) => solids[lotOf(x, z)].push({ b: 1, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, top });
  const solidCirc = (x, z, r) => solids[lotOf(x, z)].push({ b: 0, x, z, r });
  city.solids = solids;

  // ----- géométrie fusionnée par zone (4×4 pâtés), couleurs par sommet, rendu « low poly » -----
  const CH = 4, NC = Math.ceil(N / CH), ZW = CH * B;
  const zones = Array.from({ length: NC * NC }, () => ({ body: [], lit: [] }));
  const prep = (g) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
  const prismGeo = () => { // base w×d au sol, faîtage le long de z
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5], 3));
    g.setIndex([3, 4, 5, 0, 2, 1, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4, 0, 1, 4, 0, 4, 3]);
    const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
  };
  const GE = {
    box: prep(new THREE.BoxGeometry(1, 1, 1)), pl: prep(new THREE.PlaneGeometry(1, 1)),
    cyl: prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 8)), cyl6: prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 6)),
    cone: prep(new THREE.ConeGeometry(0.5, 1, 7)), pyr: prep(new THREE.ConeGeometry(0.7072, 1, 4).rotateY(Math.PI / 4)),
    ico: prep(new THREE.IcosahedronGeometry(0.5, 0)), dod: prep(new THREE.DodecahedronGeometry(0.5, 0)), prism: prismGeo(),
  };
  const _mt = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _c = new THREE.Color();
  let F = { x: 0, z: 0, y: TOP, ry: 0, c: 1, s: 0 };
  const frame = (x, z, ry = 0, y = TOP) => { F = { x, z, y, ry, c: Math.cos(ry), s: Math.sin(ry) }; };
  const wx = (lx, lz) => F.x + lx * F.c + lz * F.s, wz = (lx, lz) => F.z - lx * F.s + lz * F.c;
  // pièce dans le repère courant : centre (lx, ly, lz), taille (sx, sy, sz)
  const part = (g, col, lx, ly, lz, sx, sy, sz, rx = 0, ryl = 0, rz = 0, lit = false) => {
    const X = wx(lx, lz), Z = wz(lx, lz);
    _e.set(rx, F.ry + ryl, rz); _q.setFromEuler(_e); _mt.compose(_p.set(X, F.y + ly, Z), _q, _s.set(sx, sy, sz));
    const geo = g.clone().applyMatrix4(_mt);
    const n = geo.attributes.position.count, ca = new Float32Array(n * 3); _c.set(col);
    for (let i = 0; i < n; i++) { ca[i * 3] = _c.r; ca[i * 3 + 1] = _c.g; ca[i * 3 + 2] = _c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(ca, 3));
    const ci = Math.max(0, Math.min(NC - 1, Math.floor(X / ZW))), cj = Math.max(0, Math.min(NC - 1, Math.floor(Z / ZW)));
    zones[ci * NC + cj][lit ? 'lit' : 'body'].push(geo);
  };
  // boîte solide (collision) dans le repère courant
  const solidLocal = (lx, lz, w, d, top) => { const sw = Math.abs(F.s) > 0.5; solidBox(wx(lx, lz), wz(lx, lz), sw ? d : w, sw ? w : d, top); };
  const shade = (col, k) => '#' + _c.set(col).multiplyScalar(k).getHexString();

  const pick = (a) => a[rnd() * a.length | 0];
  const WALLS = ['#f3d5a8', '#eaa9a0', '#a9d3e6', '#bfe0a6', '#f6e7a1', '#d9bfe8', '#f2bb8f', '#a3c7dc', '#ece4d4', '#c9dbb3', '#f6c5d6', '#fff1d6'];
  const ROOFS = ['#c4504a', '#4f6fa0', '#5f8f4a', '#8a5a44', '#d97a3a', '#5a5f6e', '#3f8f8f', '#a34a6a'];
  const BRIGHT = ['#e94f4f', '#2f9be0', '#f2b632', '#3fbf6f', '#a85fd6', '#ff7a3d', '#e0508f'];
  const APTS = ['#e3cfb2', '#cfa684', '#bccad6', '#e7b796', '#b2c2a6', '#dcaeae', '#f1e3cb', '#c8b6d8', '#a9c3c8'];
  const GLASS = '#3f5675', FRAMEC = '#f6f3ec', DOORS = ['#7a4b2a', '#2f4f6f', '#8b2f2f', '#2f6f4f', '#4a3a6a'];
  const LITP = 0.55;

  // fenêtres sur une façade : 0 avant (+z), 1 arrière, 2 droite (+x), 3 gauche
  const facePos = (face, u, w, d, off) => face === 0 ? [u, d / 2 + off, 0] : face === 1 ? [-u, -d / 2 - off, Math.PI] : face === 2 ? [w / 2 + off, -u, Math.PI / 2] : [-w / 2 - off, u, -Math.PI / 2];
  const win = (face, u, y, w, d, ww, wh, framed = true) => {
    if (framed) { const [fx, fz, r] = facePos(face, u, w, d, 0.02); part(GE.pl, FRAMEC, fx, y, fz, ww + 0.3, wh + 0.3, 1, 0, r); }
    const [x, z, r] = facePos(face, u, w, d, 0.04); part(GE.pl, GLASS, x, y, z, ww, wh, 1, 0, r, 0, rnd() < LITP);
  };
  const winRow = (face, w, d, y, ww, wh, step, framed, skip = null) => {
    const fw = face < 2 ? w : d, n = Math.max(1, Math.floor((fw - 0.6) / step));
    for (let k = 0; k < n; k++) { const u = -fw / 2 + (k + 0.5) * fw / n; if (skip !== null && Math.abs(u - skip) < 1.1) continue; win(face, u, y, w, d, ww, wh, framed); }
  };
  const roofProps = (w, d, y) => {
    const n = 1 + (rnd() * 2 | 0);
    for (let k = 0; k < n; k++) { const x = (rnd() - 0.5) * (w - 3), z = (rnd() - 0.5) * (d - 3); part(GE.box, '#cfd4d8', x, y + 0.45, z, 1.5, 0.9, 1.1); part(GE.cyl6, '#9aa2a8', x + 0.3, y + 0.92, z, 0.6, 0.06, 0.6); }
    if (rnd() < 0.4) { const x = (rnd() - 0.5) * (w - 3), z = (rnd() - 0.5) * (d - 3); part(GE.cyl, '#8a6f55', x, y + 1.4, z, 1.8, 1.8, 1.8); part(GE.cone, '#6f5845', x, y + 2.6, z, 2.0, 0.6, 2.0); for (const a of [-0.6, 0.6]) part(GE.box, '#555', x + a, y + 0.25, z, 0.12, 0.5, 0.12); }
  };

  // ----- catalogue de bâtiments (repère local : façade vers +z) -----
  function house(w, d) {
    const fl = rnd() < 0.45 ? 2 : 1, H = fl * 2.8 + 0.3, wall = pick(WALLS), roof = pick(ROOFS);
    part(GE.box, shade(wall, 0.72), 0, 0.2, 0, w + 0.25, 0.4, d + 0.25);
    part(GE.box, wall, 0, H / 2, 0, w, H, d);
    const rh = 1.5 + Math.min(w, d) * 0.17;
    if (rnd() < 0.72) { if (w >= d) part(GE.prism, roof, 0, H, 0, d + 0.8, rh, w + 0.8, 0, Math.PI / 2); else part(GE.prism, roof, 0, H, 0, w + 0.8, rh, d + 0.8); }
    else part(GE.pyr, roof, 0, H + rh / 2, 0, w + 0.8, rh, d + 0.8);
    part(GE.box, '#9a6f5c', w * 0.25, H + rh * 0.5, -d * 0.18, 0.7, rh + 0.4, 0.7);
    const dx = (rnd() < 0.5 ? 1 : -1) * Math.min(w * 0.22, 1.8);
    part(GE.box, pick(DOORS), dx, 1.05, d / 2 + 0.05, 1.0, 2.1, 0.12);
    part(GE.box, shade(roof, 0.9), dx, 2.4, d / 2 + 0.5, 1.6, 0.14, 1.0, 0.18);
    part(GE.box, '#c9c3b8', dx, 0.1, d / 2 + 0.55, 1.5, 0.2, 0.9);
    win(0, -dx, 1.5, w, d, 1.2, 1.1);
    for (let f = 1; f < fl; f++) winRow(0, w, d, 1.5 + f * 2.8, 1.0, 1.1, 2.6, true);
    for (let f = 0; f < fl; f++) { winRow(2, w, d, 1.5 + f * 2.8, 0.9, 1.0, 3.2, true); winRow(3, w, d, 1.5 + f * 2.8, 0.9, 1.0, 3.2, true); winRow(1, w, d, 1.5 + f * 2.8, 1.0, 1.0, 3, true); }
    return H + rh;
  }
  function shop(w, d) {
    const fl = rnd() < 0.5 ? 1 : 2, H = fl === 1 ? 4.4 : 7.4, wall = pick(rnd() < 0.5 ? WALLS : APTS), br = pick(BRIGHT);
    part(GE.box, wall, 0, H / 2, 0, w, H, d);
    part(GE.box, shade(wall, 0.75), 0, H + 0.2, 0, w + 0.35, 0.4, d + 0.35);
    part(GE.box, '#a19b94', 0, H + 0.42, 0, w - 0.3, 0.06, d - 0.3);
    part(GE.box, shade(wall, 0.6), 0, 0.2, 0, w + 0.1, 0.4, d + 0.1);
    part(GE.pl, GLASS, 0, 1.6, d / 2 + 0.04, w * 0.74, 2.1, 1, 0, 0, 0, true);
    part(GE.box, '#ffffff', 0, 2.72, d / 2 + 0.06, w * 0.78, 0.14, 0.1);
    const n = 6, aw = w * 0.88;
    for (let k = 0; k < n; k++) part(GE.box, k % 2 ? '#fdfbf6' : br, -aw / 2 + (k + 0.5) * aw / n, 3.0, d / 2 + 0.75, aw / n + 0.01, 0.1, 1.5, 0.38);
    part(GE.box, br, 0, 3.0 - 0.3, d / 2 + 1.42, aw, 0.32, 0.06);
    part(GE.box, shade(br, 0.85), 0, H - 0.75, d / 2 + 0.12, Math.min(w * 0.6, 6), 0.75, 0.16);
    part(GE.pl, '#fff7d0', 0, H - 0.75, d / 2 + 0.21, Math.min(w * 0.45, 4.5), 0.3, 1);
    if (fl === 2) winRow(0, w, d, 5.6, 1.1, 1.3, 2.4, true);
    for (let f = 0; f < fl; f++) { winRow(2, w, d, 2 + f * 3, 1.0, 1.2, 3, false); winRow(3, w, d, 2 + f * 3, 1.0, 1.2, 3, false); }
    roofProps(w, d, H + 0.45);
    return H + 1;
  }
  function apartment(w, d, fl) {
    const fh = 3.1, H = fl * fh + 0.6, wall = pick(APTS), trim = shade(wall, 0.72);
    part(GE.box, wall, 0, H / 2, 0, w, H, d);
    part(GE.box, trim, 0, 1.7, 0, w + 0.1, 3.4, d + 0.1);
    part(GE.box, trim, 0, H + 0.3, 0, w + 0.3, 0.6, d + 0.3);
    part(GE.box, '#a39e97', 0, H + 0.62, 0, w - 0.4, 0.05, d - 0.4);
    for (let f = 1; f < fl; f++) part(GE.box, trim, 0, f * fh + 0.35, 0, w + 0.12, 0.16, d + 0.12);
    // rez-de-chaussée : entrée + vitrine
    part(GE.box, '#3a3f48', 0, 1.2, d / 2 + 0.07, 1.6, 2.4, 0.12);
    part(GE.box, shade(wall, 0.55), 0, 2.6, d / 2 + 0.45, 2.4, 0.15, 0.9);
    part(GE.pl, GLASS, -w * 0.3, 1.5, d / 2 + 0.11, w * 0.28, 1.6, 1, 0, 0, 0, true); part(GE.pl, GLASS, w * 0.3, 1.5, d / 2 + 0.11, w * 0.28, 1.6, 1, 0, 0, 0, true);
    const balc = rnd() < 0.5, bc = rnd() < 0.5 ? '#f3f0ea' : pick(BRIGHT);
    for (let f = 1; f < fl; f++) {
      const y = f * fh + 1.8;
      for (const face of [0, 1, 2, 3]) {
        const fw = face < 2 ? w : d, n = Math.max(2, Math.floor((fw - 0.6) / 2.7));
        for (let k = 0; k < n; k++) {
          const u = -fw / 2 + (k + 0.5) * fw / n;
          win(face, u, y, w, d, 1.15, 1.5, false);
          if (balc && face === 0 && k % 2 === 0) { const [bx, bz] = facePos(0, u, w, d, 0.45); part(GE.box, '#d8d4cc', bx, y - 0.95, bz, 1.9, 0.14, 0.9); part(GE.box, bc, bx, y - 0.55, bz + 0.42, 1.9, 0.7, 0.07); }
        }
      }
    }
    roofProps(w, d, H + 0.6);
    if (rnd() < 0.5) part(GE.box, trim, w * 0.25, H + 1.6, -d * 0.2, 2.4, 2.0, 2.4);
    return H + 2;
  }
  function warehouse(w, d) {
    const H = 6.2, wall = pick(['#8a96a0', '#b49a7c', '#7f8f9f', '#b0a28a', '#9fb1a0']), roof = pick(['#7d858c', '#9a6b4f', '#5f6f7a']);
    part(GE.box, wall, 0, H / 2, 0, w, H, d);
    if (w >= d) part(GE.prism, roof, 0, H, 0, d + 0.6, 1.4, w + 0.6, 0, Math.PI / 2); else part(GE.prism, roof, 0, H, 0, w + 0.6, 1.4, d + 0.6);
    const n = Math.max(1, Math.floor(w / 5.5));
    for (let k = 0; k < n; k++) { const u = -w / 2 + (k + 0.5) * w / n; part(GE.box, '#d2d5d8', u, 1.9, d / 2 + 0.05, 3.4, 3.8, 0.1); part(GE.box, '#f2b632', u, 3.95, d / 2 + 0.08, 3.6, 0.25, 0.1); }
    winRow(2, w, d, 4.8, 1.4, 0.7, 3, false); winRow(3, w, d, 4.8, 1.4, 0.7, 3, false);
    return H + 1.4;
  }
  function gas(w, d) {
    const br = pick(BRIGHT);
    part(GE.box, '#f4f1ea', 0, 1.7, -d / 2 + 2.4, Math.min(8, w - 1), 3.4, 4.4);
    part(GE.pl, GLASS, 0, 1.6, -d / 2 + 4.63, Math.min(6, w - 3), 1.8, 1, 0, 0, 0, true);
    part(GE.box, br, 0, 3.6, -d / 2 + 2.4, Math.min(8, w - 1) + 0.3, 0.5, 4.7);
    const cw = w - 1.2, cd = d * 0.45, cz = d / 2 - cd / 2 - 0.4;
    part(GE.box, '#fbfbf8', 0, 4.9, cz, cw, 0.5, cd); part(GE.box, br, 0, 5.2, cz, cw + 0.1, 0.35, cd + 0.1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = sx * (cw / 2 - 0.8), pz = cz + sz * (cd / 2 - 0.8); part(GE.cyl, '#d9dde0', px, 2.4, pz, 0.45, 4.8, 0.45); solidCirc(wx(px, pz), wz(px, pz), 0.35); }
    for (const sx of [-1, 1]) { const px = sx * cw * 0.18; part(GE.box, '#e8e8e8', px, 0.15, cz, 1.2, 0.3, 3.2); part(GE.box, br, px, 0.95, cz, 0.6, 1.5, 0.8); solidLocal(px, cz, 1.2, 3.2); }
    part(GE.cyl6, '#9aa2a8', w / 2 - 0.6, 3.5, d / 2 - 0.6, 0.25, 7, 0.25); part(GE.box, br, w / 2 - 0.6, 7.2, d / 2 - 0.6, 1.8, 1.4, 0.3);
    solidLocal(0, -d / 2 + 2.4, Math.min(8, w - 1), 4.4);
    return 6;
  }
  function church(w, d) {
    const wall = '#f1ece2', roof = '#5a5f6e', H = 6;
    part(GE.box, wall, 0, H / 2, -1, w - 2, H, d - 4);
    part(GE.prism, roof, 0, H, -1, w - 1.2, 3.2, d - 3.2);
    part(GE.box, wall, 0, 5.5, d / 2 - 2.4, 3, 11, 3);
    part(GE.pyr, roof, 0, 13, d / 2 - 2.4, 3.4, 4, 3.4);
    part(GE.box, '#d9b23a', 0, 15.6, d / 2 - 2.4, 0.15, 1.4, 0.15); part(GE.box, '#d9b23a', 0, 15.8, d / 2 - 2.4, 0.8, 0.15, 0.15);
    part(GE.box, '#6b3f2a', 0, 1.3, d / 2 - 0.85, 1.4, 2.6, 0.12);
    part(GE.cyl, '#7fb0e0', 0, 8.2, d / 2 - 0.85, 1.3, 0.1, 1.3, Math.PI / 2, 0, 0, true);
    for (const face of [2, 3]) winRow(face, w - 2, d - 4, 3.2, 0.9, 2.4, 2.6, true);
    solidLocal(0, -1, w - 2, d - 4); solidLocal(0, d / 2 - 2.4, 3, 3);
    return 0;
  }
  // arbres low poly
  const LEAVES = ['#4f9a3f', '#3f8a4a', '#6aab3c', '#2f7a4a', '#7fb84a'];
  function tree(x, z, s = 1, kind = rnd() < 0.18 ? 'pine' : rnd() < 0.15 ? 'pink' : 'round', y = TOP) {
    frame(x, z, rnd() * 6, y);
    part(GE.cyl6, '#7a5236', 0, 1.2 * s, 0, 0.45 * s, 2.4 * s, 0.45 * s);
    if (kind === 'pine') { const c = pick(['#2f6b45', '#3a7a4a']); part(GE.cone, c, 0, 2.9 * s, 0, 3.2 * s, 2.6 * s, 3.2 * s); part(GE.cone, shade(c, 1.1), 0, 4.3 * s, 0, 2.4 * s, 2.2 * s, 2.4 * s); }
    else { const c = kind === 'pink' ? pick(['#f19bb8', '#e07aa0']) : pick(LEAVES); part(GE.dod, c, 0, 3.4 * s, 0, 3.6 * s, 3.2 * s, 3.6 * s); part(GE.ico, shade(c, 0.9), 0.8 * s, 2.9 * s, 0.6 * s, 2.2 * s, 2 * s, 2.2 * s); }
    solidCirc(x, z, 0.4 * s);
  }
  function palm(x, z, y = TOP) {
    frame(x, z, rnd() * 6, y);
    for (let k = 0; k < 5; k++) part(GE.cyl6, '#9a7650', k * 0.12, 0.8 + k * 1.5, 0, 0.42 - k * 0.04, 1.6, 0.42 - k * 0.04);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(GE.box, pick(['#3f9a3a', '#4fae44']), Math.cos(a) * 1.4 + 0.6, 7.6, Math.sin(a) * 1.4, 3.2, 0.1, 0.8, 0, -a, -0.35); }
    if (z > 0) solidCirc(x, z, 0.4);
  }
  function fence(lx0, lz0, lx1, lz1, col) { // clôture de jardin (repère courant)
    const L = Math.hypot(lx1 - lx0, lz1 - lz0), cx = (lx0 + lx1) / 2, cz = (lz0 + lz1) / 2, along = Math.abs(lx1 - lx0) > Math.abs(lz1 - lz0);
    part(GE.box, col, cx, 0.55, cz, along ? L : 0.12, 0.12, along ? 0.12 : L); part(GE.box, col, cx, 0.3, cz, along ? L : 0.12, 0.1, along ? 0.12 : L);
    const n = Math.floor(L / 0.6); for (let k = 0; k <= n; k++) { const t = k / Math.max(1, n); part(GE.box, col, lx0 + (lx1 - lx0) * t, 0.4, lz0 + (lz1 - lz0) * t, 0.12, 0.8, 0.12); }
    solidLocal(cx, cz, along ? L : 0.2, along ? 0.2 : L, 0.7);
  }

  // ----- découpage des pâtés en parcelles -----
  const benches = [], hydrants = [];
  const inner = LS - 6;
  const FACE = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (let i = 0; i < N; i++) {
    city.lots[i] = [];
    for (let j = 0; j < N; j++) {
      let d = district(i, j);
      if (d !== 'beach' && d !== 'port' && rnd() < (d === 'down' ? 0.05 : 0.08)) d = 'park';
      if (i === 7 && j === 8) d = 'park';
      city.lots[i][j] = d;
      const x0 = i * B + R / 2, z0 = j * B + R / 2, cx = x0 + LS / 2, cz = z0 + LS / 2;
      setM(lotMesh, i * N + j, cx, TOP / 2, cz, LS, TOP, LS);
      // bouches d'incendie
      if (rnd() < 0.7) { const t = 0.2 + rnd() * 0.6, s = rnd() * 4 | 0; hydrants.push([[x0 + LS * t, z0 + 1.2], [x0 + LS * t, z0 + LS - 1.2], [x0 + 1.2, z0 + LS * t], [x0 + LS - 1.2, z0 + LS * t]][s]); }
      if (d === 'park') {
        frame(cx, cz, 0); part(GE.box, '#7cc05a', 0, 0.04, 0, inner, 0.08, inner);
        part(GE.box, '#e3d6b8', 0, 0.06, 0, inner, 0.08, 2.4); part(GE.box, '#e3d6b8', 0, 0.06, 0, 2.4, 0.08, inner);
        part(GE.cyl, '#f2efe8', 0, 0.35, 0, 6.8, 0.7, 6.8); part(GE.cyl, '#4fb3e0', 0, 0.72, 0, 6.0, 0.06, 6.0); part(GE.cyl, '#f2efe8', 0, 1.5, 0, 0.8, 2, 0.8); part(GE.cyl, '#f2efe8', 0, 2.6, 0, 2.4, 0.3, 2.4); part(GE.cyl, '#8fd3f0', 0, 2.8, 0, 1.6, 0.08, 1.6);
        solidCirc(cx, cz, 3.4);
        for (let t = 0; t < 12; t++) { const a = rnd() * inner - inner / 2, b = rnd() * inner - inner / 2; if (Math.abs(a) < 2.5 || Math.abs(b) < 2.5 || Math.hypot(a, b) < 6) continue; tree(cx + a, cz + b, 0.8 + rnd() * 0.5, undefined, TOP + 0.08); }
        for (let t = 0; t < 4; t++) benches.push([cx + Math.cos(t * Math.PI / 2) * 6.5, cz + Math.sin(t * Math.PI / 2) * 6.5, t * Math.PI / 2 + Math.PI / 2]);
        continue;
      }
      if (d === 'port') {
        frame(cx - 4, cz + 1, Math.PI / 2); warehouse(inner - 3, inner - 12); solidBox(cx - 4, cz + 1, inner - 12, inner - 3);
        for (let k = 0; k < 4; k++) { const st = 1 + (rnd() * 2 | 0), x = cx + inner / 2 - 2, z = z0 + 5 + k * 6.4; frame(x, z, 0); for (let s = 0; s < st; s++) part(GE.box, pick(['#c0392b', '#2471a3', '#d68910', '#1e8449', '#7d3c98', '#5d6d7e']), 0, 1.3 + s * 2.6, 0, 2.4, 2.6, 5.8); solidBox(x, z, 2.4, 5.8); }
        continue;
      }
      // parcelles : grille n×m, chaque bâtiment regarde la rue la plus proche
      const grid = d === 'res' ? (rnd() < 0.5 ? [2, 2] : [3, 2]) : d === 'down' ? [2, 2] : d === 'beach' ? [3, 1] : [3, 3];
      if (rnd() < 0.5) grid.reverse();
      const [nx, nz] = grid, pw = inner / nx, pd = inner / nz;
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const pcx = x0 + 3 + pw * (a + 0.5), pcz = z0 + 3 + pd * (b + 0.5);
        const opts = [];
        if (b === 0) opts.push(0); if (b === nz - 1) opts.push(1); if (a === 0) opts.push(2); if (a === nx - 1) opts.push(3);
        if (!opts.length) { // parcelle centrale : cour, petit parking ou jardin
          frame(pcx, pcz, 0);
          if (rnd() < 0.5) { part(GE.box, '#6b6e75', 0, 0.03, 0, pw - 1, 0.06, pd - 1); for (let k = -1; k <= 1; k++) part(GE.box, '#f2f2f2', k * 2.6, 0.07, 0, 0.12, 0.02, pd - 3); }
          else { part(GE.box, '#86c46a', 0, 0.04, 0, pw - 1, 0.08, pd - 1); tree(pcx, pcz, 1.1, undefined, TOP + 0.08); }
          continue;
        }
        const f = FACE[pick(opts)];
        const ry = Math.atan2(f[0], f[1]);
        // dimensions de la parcelle dans le repère du bâtiment (largeur le long de la rue)
        const along = f[0] === 0 ? pw : pd, deep = f[0] === 0 ? pd : pw;
        frame(pcx, pcz, ry);
        let bw, bd, bz, kind;
        if (d === 'res') {
          if (rnd() < 0.03) { kind = 'church'; bw = along - 1; bd = deep - 1; bz = 0; }
          else { kind = 'house'; bw = Math.min(along - 3, 6 + rnd() * 3); bd = Math.min(deep - 4.5, 5.5 + rnd() * 2.5); bz = deep / 2 - bd / 2 - 2.2 - rnd() * 1.2; }
          part(GE.box, pick(['#86c46a', '#7dbb62', '#90c870']), 0, 0.04, 0, along - 0.5, 0.08, deep - 0.5);
        } else if (d === 'down') { kind = rnd() < 0.85 ? 'apt' : 'shop'; bw = along - 1.6 - rnd(); bd = deep - 1.6 - rnd(); bz = deep / 2 - bd / 2 - 0.5; }
        else if (d === 'beach') { kind = rnd() < 0.3 ? 'gas' : 'shop'; bw = along - 1.2; bd = Math.min(deep - 6, 9); bz = deep / 2 - bd / 2 - 1; if (kind === 'gas') { bd = deep - 2; bz = 0; } }
        else { const r = rnd(); kind = r < 0.45 ? 'shop' : r < 0.85 ? 'apt' : r < 0.93 ? 'gas' : 'house'; bw = along - 0.9; bd = deep - 1.4; bz = deep / 2 - bd / 2 - 0.4; if (kind === 'gas') { bw = along - 0.6; bd = deep - 0.6; bz = 0; } if (kind === 'house') { bw = along - 2.5; bd = deep - 3.5; bz = deep / 2 - bd / 2 - 1.6; } }
        frame(wx(0, bz), wz(0, bz), ry);
        if (kind === 'house') { house(bw, bd); solidLocal(0, 0, bw + 0.25, bd + 0.25); }
        else if (kind === 'shop') { shop(bw, bd); solidLocal(0, 0, bw, bd); }
        else if (kind === 'apt') { apartment(bw, bd, d === 'down' ? 4 + (rnd() * 3 | 0) : 2 + (rnd() * 3 | 0)); solidLocal(0, 0, bw, bd); }
        else if (kind === 'gas') gas(bw, bd);
        else if (kind === 'church') church(bw, bd);
        // jardins : arbres et clôtures
        frame(pcx, pcz, ry);
        if (d === 'res' && kind === 'house') {
          if (rnd() < 0.8) tree(wx((rnd() - 0.5) * (along - 4), -deep / 2 + 1.8), wz((rnd() - 0.5) * (along - 4), -deep / 2 + 1.8), 0.8 + rnd() * 0.4, undefined, TOP + 0.08);
          frame(pcx, pcz, ry);
          if (rnd() < 0.55) { const fc = pick(['#ffffff', '#f4efe2', '#c9a06a']); const e = deep / 2 - 0.4, h = along / 2 - 0.4; fence(-h, e, -1.6, e, fc); fence(1.6, e, h, e, fc); }
        }
        if (d === 'beach') palm(wx(along / 2 - 1.2, deep / 2 - 1.2), wz(along / 2 - 1.2, deep / 2 - 1.2));
      }
    }
  }
  lotMesh.count = N * N; lotMesh.receiveShadow = true; scene.add(lotMesh);
  // palmiers en bord de mer
  for (let i = 0; i <= N * 2; i++) palm(i * B / 2 + 6, -R / 2 - 4, 0);

  // ponts couverts au-dessus de la route : l'hélico ne vous voit plus dessous
  for (let k = 0; k < 10; k++) {
    const i = 2 + (rnd() * (N - 4) | 0), j = 2 + (rnd() * (N - 4) | 0), alongX = rnd() < 0.5;
    const cx = alongX ? i * B + B / 2 : i * B, cz = alongX ? j * B : j * B + B / 2;
    const len = 10, w = R + 6;
    frame(cx, cz, alongX ? 0 : Math.PI / 2, 0);
    // repère : x le long de la route, z en travers
    part(GE.box, '#8e98a6', 0, 6.4, 0, len, 0.8, w); part(GE.box, '#d9dde2', 0, 8.6, 0, len + 0.4, 0.5, w + 0.2);
    for (const sx of [-1, 1]) { part(GE.pl, GLASS, sx * (len / 2 + 0.02), 7.7, 0, w - 1, 1.5, 1, 0, sx * Math.PI / 2, 0, true); part(GE.box, '#b8c0ca', sx * (len / 2), 7.7, 0, 0.3, 2.2, w); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = sx * (len / 2 - 0.6), pz = sz * (w / 2 - 0.4); part(GE.box, '#7d8794', px, 3, pz, 0.7, 6, 0.7); solidCirc(wx(px, pz), wz(px, pz), 0.5); }
    const sx = alongX ? len : w, sz = alongX ? w : len;
    city.bridges.push({ x0: cx - sx / 2, x1: cx + sx / 2, z0: cz - sz / 2, z1: cz + sz / 2 });
  }

  // ----- maillages fusionnés des zones -----
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, metalness: 0.02 }); bodyMat.onBeforeCompile = cutaway;
  const litMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.25, metalness: 0.3, emissive: '#ffcf86', emissiveIntensity: 0 }); litMat.onBeforeCompile = cutaway;
  city.litMat = litMat;
  for (const zn of zones) {
    for (const [k, mat] of [['body', bodyMat], ['lit', litMat]]) {
      if (!zn[k].length) continue;
      const m = new THREE.Mesh(mergeGeometries(zn[k], false), mat); m.castShadow = k === 'body'; m.receiveShadow = true; scene.add(m);
      for (const g of zn[k]) g.dispose();
    }
  }

  const bk = new Kit(); bk.box('wood', 2, 0.1, 0.6, 0, 0.3, 0); bk.box('wood', 2, 0.5, 0.08, 0, 0.6, -0.3); bk.sbox('trim', 0.08, 0.6, 0.6, 0.9, 0.0, 0);

  // ----- lampadaires + flaques de lumière -----
  const lamps = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = i * B + R / 2, z0 = j * B + R / 2;
    const t = 0.5;
    lamps.push([x0 + LS * t, z0 + 0.6, 0]); lamps.push([x0 + LS * t, z0 + LS - 0.6, Math.PI]);
    lamps.push([x0 + 0.6, z0 + LS * t, Math.PI / 2]); lamps.push([x0 + LS - 0.6, z0 + LS * t, -Math.PI / 2]);
  }
  const poleK = new Kit(); poleK.add(new THREE.CylinderGeometry(0.1, 0.14, 7, 6), 'trim', 0, 3.5, 0); poleK.box('trim', 0.12, 0.12, 2.2, 0, 7, -1.0, 0, 0, 0, 0); poleK.box('trim', 0.5, 0.18, 0.9, 0, 6.95, -2.0, 0, 0, 0, 0);
  const poleG = poleK.build(false).children[0].geometry;
  const lampHeadMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffd59a', emissiveIntensity: 0.1 });
  const headG = new THREE.BoxGeometry(0.4, 0.06, 0.75); headG.translate(0, 6.86, -2.0);
  const poolTex = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,150,0.9)'); g.addColorStop(0.5, 'rgba(255,190,110,0.35)'); g.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  const poolGeo = new THREE.PlaneGeometry(11, 11); poolGeo.rotateX(-Math.PI / 2);
  const poolMesh = instFrom(poolGeo, poolMat, lamps, (mm, i, v) => setM(mm, i, v[0] - Math.sin(v[2]) * 2.6, 0.05, v[1] - Math.cos(v[2]) * 2.6, 1, 1, 1));
  city.lampHeadMat = lampHeadMat; city.poolMat = poolMat;

  // ----- feux tricolores (centre-ville) -----
  const tl = [];
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
    if (Math.max(Math.abs(i - mid), Math.abs(j - mid)) > 5) continue;
    const x = i * B, z = j * B, o = R / 2 + 0.4;
    tl.push([x + o, z + o, 'x'], [x - o, z - o, 'x'], [x - o, z + o, 'z'], [x + o, z - o, 'z']);
  }
  const tlK = new Kit(); tlK.add(new THREE.CylinderGeometry(0.1, 0.12, 4.2, 6), 'trim', 0, 2.1, 0); tlK.box('trim', 0.45, 1.3, 0.45, 0, 4.6, 0, 0, 0, 0, 0);
  const mk = (c) => new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: 0.1 });
  city.tlMats = { xr: mk('#ff2020'), xg: mk('#20ff60'), zr: mk('#ff2020'), zg: mk('#20ff60') };
  const redG = new THREE.SphereGeometry(0.17, 8, 6); redG.translate(0, 5.0, 0);
  const greenG = new THREE.SphereGeometry(0.17, 8, 6); greenG.translate(0, 4.25, 0);
  city.lightPhase = 0;
  city.green = (axis) => { const p = city.lightPhase % 18; return axis === 'x' ? p < 8 : (p >= 9 && p < 17); };
  city.hasLights = (i, j) => i > 0 && j > 0 && i < N && j < N && Math.max(Math.abs(i - mid), Math.abs(j - mid)) <= 5;

  // ----- tremplins -----
  const rampTex = canvasTex(256, 256, (x) => { x.fillStyle = '#ffcc00'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#111'; for (let i = -4; i < 8; i++) { x.beginPath(); x.moveTo(i * 48, 0); x.lineTo(i * 48 + 24, 0); x.lineTo(i * 48 + 24 + 256, 256); x.lineTo(i * 48 + 256, 256); x.fill(); } });
  rampTex.wrapS = rampTex.wrapT = THREE.RepeatWrapping; rampTex.repeat.set(0.25, 0.25);
  const rs = new THREE.Shape(); rs.moveTo(0, 0); rs.lineTo(8, 0); rs.lineTo(8, 1.7); rs.lineTo(7.6, 1.7); rs.lineTo(0, 0.02);
  const rampGeo = new THREE.ExtrudeGeometry(rs, { depth: 4.4, bevelEnabled: false }); rampGeo.translate(-4, 0, -2.2); rampGeo.rotateY(-Math.PI / 2);
  const rampMat = new THREE.MeshStandardMaterial({ map: rampTex, roughness: 0.6 });
  for (let k = 0; k < 18; k++) {
    const i = 1 + (rnd() * (N - 2) | 0), j = 1 + (rnd() * (N - 2) | 0), alongX = rnd() < 0.5, dir = rnd() < 0.5 ? 1 : -1;
    const lane = LANE[1] * (rnd() < 0.5 ? 1 : -1);
    const cx = alongX ? i * B + B / 2 : i * B + lane, cz = alongX ? j * B + lane : j * B + B / 2;
    if (city.bridges.some(b => cx > b.x0 - 6 && cx < b.x1 + 6 && cz > b.z0 - 6 && cz < b.z1 + 6)) continue;
    const m = new THREE.Mesh(rampGeo, rampMat);
    const h = alongX ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI);
    m.position.set(cx, 0, cz); m.rotation.y = h; m.castShadow = m.receiveShadow = true; scene.add(m);
    city.ramps.push({ x: cx, z: cz, h, fx: Math.sin(h), fz: Math.cos(h), len: 8, hw: 2.2, top: 1.7 });
  }

  // ----- objets cassables : cônes, barrières, poubelles, caisses -----
  const hydG = mergeGeometries([new THREE.CylinderGeometry(0.22, 0.26, 0.8, 7).translate(0, 0.4, 0), new THREE.SphereGeometry(0.22, 7, 4).translate(0, 0.8, 0), new THREE.CylinderGeometry(0.09, 0.09, 0.6, 6).rotateZ(Math.PI / 2).translate(0, 0.5, 0)].map(g => g.index ? g.toNonIndexed() : g));
  const partsOf = (kit) => kit.build(false).children.map(c => ({ geo: c.geometry, mat: c.material }));
  const poleParts = partsOf(poleK), tlParts = partsOf(tlK);
  city.props = buildProps(scene, rnd, city, [
    { n: 'lamp', parts: [...poleParts, { geo: headG, mat: lampHeadMat }], off: 0.22, r: 0.3, fall: true, list: lamps.map((v, i) => ({ x: v[0], z: v[1], ry: v[2], pool: i })) },
    { n: 'tlx', parts: [...tlParts, { geo: redG, mat: city.tlMats.xr }, { geo: greenG, mat: city.tlMats.xg }], off: 0.22, r: 0.35, fall: true, list: tl.filter(v => v[2] === 'x').map(v => ({ x: v[0], z: v[1], ry: 0 })) },
    { n: 'tlz', parts: [...tlParts, { geo: redG, mat: city.tlMats.zr }, { geo: greenG, mat: city.tlMats.zg }], off: 0.22, r: 0.35, fall: true, list: tl.filter(v => v[2] === 'z').map(v => ({ x: v[0], z: v[1], ry: 0 })) },
    { n: 'bench', parts: partsOf(bk), off: 0.3, r: 0.4, pts: [-0.75, 0, 0.75], mass: 1.2, list: benches.map(b => ({ x: b[0], z: b[1], ry: b[2] })) },
    { n: 'hydrant', parts: [{ geo: hydG, mat: new THREE.MeshStandardMaterial({ color: '#d8322f', roughness: 0.5, metalness: 0.2, flatShading: true }) }], off: 0.22, r: 0.35, mass: 0.7, list: hydrants.map(h => ({ x: h[0], z: h[1], ry: 0 })) },
  ], poolMesh);

  // ----- collisions -----
  // un véhicule = des cercles le long de sa carrosserie + ses quatre coins, testés contre murs, arbres, piliers
  const shape = (o) => {
    if (o.pts) return o.pts;
    const hw = o.hw || 0.95, hl = o.hl || 2.2, r = hw + 0.08, e = Math.max(0, hl - r * 0.95), n = e < 0.15 ? 1 : 1 + Math.ceil(2 * e / (1.6 * r)), l = [];
    for (let k = 0; k < n; k++) l.push([0, n === 1 ? 0 : -e + 2 * e * k / (n - 1), r]);
    if (hw > 0.6) for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.push([sx * (hw - 0.12), sz * (hl - 0.12), 0.2]);
    return (o.pts = l);
  };
  city.collide = (o) => {
    let hit = 0; const pts = shape(o), hl = o.hl || 2.2, reach = hl + 0.6, y = o.y || 0;
    const lo = -R / 2, hi = SIZE + R / 2;
    const push = (nx, nz, pen, rx, rz) => {
      o.x += nx * pen; o.z += nz * pen;
      // le choc sur un coin fait un peu pivoter la voiture : elle s'aligne sur le mur au lieu de rester bloquée
      o.h += Math.max(-0.05, Math.min(0.05, (rz * nx - rx * nz) * pen * 0.12));
      const vn = o.vx * nx + o.vz * nz;
      if (vn < 0) { const e = vn < -6 ? 1.3 : 1; o.vx -= vn * nx * e; o.vz -= vn * nz * e; hit = Math.max(hit, -vn); }
    };
    const i0 = Math.floor((o.x - reach) / B), i1 = Math.floor((o.x + reach) / B), j0 = Math.floor((o.z - reach) / B), j1 = Math.floor((o.z + reach) / B);
    for (const [lat, lon, r] of pts) {
      const fx = Math.sin(o.h || 0), fz = Math.cos(o.h || 0), rx = fx * lon + fz * lat, rz = fz * lon - fx * lat;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        if (i < 0 || j < 0 || i >= N || j >= N) continue;
        const lx = i * B + R / 2, lz = j * B + R / 2; if (o.x + rx < lx - r || o.x + rx > lx + LS + r || o.z + rz < lz - r || o.z + rz > lz + LS + r) continue;
        for (const so of solids[i * N + j]) {
          if (so.top < y + 0.05) continue; // sauté
          const px = o.x + rx, pz = o.z + rz;
          let nx, nz, pen;
          if (so.b) {
            if (px < so.x0 - r || px > so.x1 + r || pz < so.z0 - r || pz > so.z1 + r) continue;
            const qx = Math.max(so.x0, Math.min(px, so.x1)), qz = Math.max(so.z0, Math.min(pz, so.z1));
            const dx = px - qx, dz = pz - qz, d2 = dx * dx + dz * dz;
            if (d2 >= r * r) continue;
            if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = dx / d; nz = dz / d; pen = r - d; }
            else { // point dans le mur : ressortir du côté où se trouve la voiture
              let best = 1e9;
              for (const [q, ux, uz] of [[px - so.x0, -1, 0], [so.x1 - px, 1, 0], [pz - so.z0, 0, -1], [so.z1 - pz, 0, 1]]) { const c = q + (ux * rx + uz * rz > 0.05 ? 0.8 : 0); if (c < best) { best = c; nx = ux; nz = uz; pen = q + r; } }
            }
          } else {
            const dx = px - so.x, dz = pz - so.z, rr = r + so.r, d2 = dx * dx + dz * dz;
            if (d2 >= rr * rr) continue;
            const d = Math.sqrt(d2) || 1e-4; nx = dx / d; nz = dz / d; pen = rr - d;
          }
          push(nx, nz, pen, rx, rz);
        }
      }
      // bord du monde, testé avec toute la carrosserie
      const px = o.x + rx, pz = o.z + rz;
      if (px - r < lo) push(1, 0, lo - px + r, rx, rz); else if (px + r > hi) push(-1, 0, px + r - hi, rx, rz);
      if (pz - r < lo) push(0, 1, lo - pz + r, rx, rz); else if (pz + r > hi) push(0, -1, pz + r - hi, rx, rz);
    }
    return hit;
  };
  // un point est-il dans un mur ? (tirs)
  city.inWall = (x, z) => { const i = Math.floor(x / B), j = Math.floor(z / B); if (i < 0 || j < 0 || i >= N || j >= N) return false; return solids[i * N + j].some(so => so.b && so.top > 3 && x > so.x0 && x < so.x1 && z > so.z0 && z < so.z1); };
  // hauteur du sol : route 0, trottoir 0,22, pelouse des parcs 0,3
  city.groundAt = (x, z) => {
    if (city.onRoad(x, z)) return 0;
    const i = Math.floor(x / B), j = Math.floor(z / B);
    if (i < 0 || j < 0 || i >= N || j >= N) return 0;
    if (city.lots[i][j] === 'park') { const lx = x - (i * B + R / 2), lz = z - (j * B + R / 2); if (lx > 3 && lx < LS - 3 && lz > 3 && lz < LS - 3) return 0.3; }
    return 0.22;
  };
  city.underBridge = (x, z) => city.bridges.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
  city.onRoad = (x, z) => { const fx = ((x % B) + B) % B, fz = ((z % B) + B) % B; return fx < R / 2 || fx > B - R / 2 || fz < R / 2 || fz > B - R / 2; };

  city.update = (dt, night, px = 0, pz = 0) => {
    city.lightPhase += dt;
    const gx = city.green('x'), gz = city.green('z');
    city.tlMats.xg.emissiveIntensity = gx ? 3 : 0.05; city.tlMats.xr.emissiveIntensity = gx ? 0.05 : 3;
    city.tlMats.zg.emissiveIntensity = gz ? 3 : 0.05; city.tlMats.zr.emissiveIntensity = gz ? 0.05 : 3;
    NIGHTU.value = night;
    lampHeadMat.emissiveIntensity = 0.1 + night * 3; litMat.emissiveIntensity = night * 1.4;
    poolMat.opacity = night * 0.85;
    city.props.update(dt, px, pz);
  };
  return city;
}

function buildProps(scene, rnd, city, extra, poolMesh) {
  const types = [
    { n: 'cone', geo: new THREE.ConeGeometry(0.32, 0.9, 12), off: 0.45, r: 0.4, mass: 0.5,
      mat: new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (x) => { x.fillStyle = '#ff6a00'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.fillRect(0, 22, 64, 12); }), roughness: 0.6 }) },
    { n: 'barrier', geo: new THREE.BoxGeometry(2.4, 1.0, 0.35), off: 0.5, r: 1.2, mass: 1.5,
      mat: new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#e02020'; for (let i = -2; i < 8; i++) { x.beginPath(); x.moveTo(i * 24, 0); x.lineTo(i * 24 + 12, 0); x.lineTo(i * 24 + 44, 64); x.lineTo(i * 24 + 32, 64); x.fill(); } }), roughness: 0.6 }) },
    { n: 'bin', geo: new THREE.CylinderGeometry(0.4, 0.35, 1.1, 12), off: 0.55, r: 0.45, mass: 0.8, mat: new THREE.MeshStandardMaterial({ color: '#2f6b3a', roughness: 0.6, metalness: 0.3 }) },
    { n: 'crate', geo: new THREE.BoxGeometry(1.1, 1.1, 1.1), off: 0.55, r: 0.6, mass: 1,
      mat: new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (x) => { x.fillStyle = '#a0703c'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#6a4520'; x.lineWidth = 6; x.strokeRect(3, 3, 58, 58); x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.stroke(); }), roughness: 0.8 }) },
  ];
  for (const ty of types) ty.parts = [{ geo: ty.geo, mat: ty.mat }];
  types[1].pts = [-0.85, 0, 0.85]; types[1].r = 0.4;
  { // barrière de police bleue et blanche, posée par les barrages
    const plate = canvasTex(256, 64, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#1550c8'; for (const u of [0, 208]) for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(u + i * 24, 0); x.lineTo(u + i * 24 + 12, 0); x.lineTo(u + i * 24 + 36, 64); x.lineTo(u + i * 24 + 24, 64); x.fill(); } x.fillStyle = '#fff'; x.fillRect(50, 0, 156, 64); x.fillStyle = '#1550c8'; x.font = '900 44px Overpass, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', 128, 35); });
    const leg = mergeGeometries([[-1, 0], [1, 0]].map(([a]) => new THREE.BoxGeometry(0.1, 1.1, 0.1).translate(a, 0, 0)).concat([-1, 1].map(a => new THREE.BoxGeometry(0.12, 0.08, 0.8).translate(a, -0.5, 0))));
    types.push({ n: 'pbar', off: 0.55, r: 0.35, pts: [-0.9, 0, 0.9], mass: 1.1, free: 1, parts: [
      { geo: new THREE.BoxGeometry(2.5, 0.55, 0.1).translate(0, 0.22, 0), mat: new THREE.MeshStandardMaterial({ map: plate, roughness: 0.5 }) },
      { geo: leg, mat: new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.6 }) }] });
  }
  const base = types.length;
  for (const ex of extra) types.push(ex);
  const items = [];
  // chantiers sur la chaussée
  for (let k = 0; k < 40; k++) {
    const i = rnd() * (N + 1) | 0, j = rnd() * N | 0, alongZ = rnd() < 0.5, side = rnd() < 0.5 ? 1 : -1;
    const base = alongZ ? { x: i * B + side * (R / 2 - 1.6), z: j * B + R / 2 + 6 + rnd() * (B - R - 12) } : { x: j * B + R / 2 + 6 + rnd() * (B - R - 12), z: i * B + side * (R / 2 - 1.6) };
    if (base.x < 0 || base.z < 0 || base.x > SIZE || base.z > SIZE) continue;
    for (let c = 0; c < 5; c++) items.push({ t: 0, x: base.x + (alongZ ? 0 : c * 2.2), z: base.z + (alongZ ? c * 2.2 : 0), ry: 0 });
    items.push({ t: 1, x: base.x + (alongZ ? side * -0.8 : 4.4), z: base.z + (alongZ ? 4.4 : side * -0.8), ry: alongZ ? Math.PI / 2 : 0 });
    if (rnd() < 0.5) items.push({ t: 3, x: base.x + (alongZ ? 0 : 9), z: base.z + (alongZ ? 9 : 0), ry: rnd() * 3 });
  }
  // poubelles au bord des trottoirs
  for (let k = 0; k < 160; k++) {
    const i = rnd() * N | 0, j = rnd() * N | 0, s = rnd() * 4 | 0, t = rnd();
    const x0 = i * B + R / 2, z0 = j * B + R / 2, LS = B - R;
    const p = [[x0 + LS * t, z0 - 0.5], [x0 + LS * t, z0 + LS + 0.5], [x0 - 0.5, z0 + LS * t], [x0 + LS + 0.5, z0 + LS * t]][s];
    items.push({ t: 2, x: p[0], z: p[1], ry: 0 });
  }
  extra.forEach((ex, k) => { for (const it of ex.list) items.push({ ...it, t: base + k }); });
  // réserve : objets rangés, posés et repris par les barrages de police
  const T = Object.fromEntries(types.map((ty, i) => [ty.n, i])), stock = {};
  for (const [n, c] of [['pbar', 80], ['cone', 90]]) { stock[n] = []; for (let k = 0; k < c; k++) { const it = { t: T[n], x: -400, z: -400, ry: 0, res: n }; items.push(it); stock[n].push(it); } }
  const _m = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const meshes = types.map((ty, ti) => {
    const list = items.filter(it => it.t === ti);
    const ms = ty.parts.map(pt => { const m = new THREE.InstancedMesh(pt.geo, pt.mat, Math.max(1, list.length)); m.castShadow = true; m.count = list.length; if (ty.free) m.frustumCulled = false; scene.add(m); return m; });
    list.forEach((it, i) => { it.i = i; it.x0 = it.x; it.z0 = it.z; it.ry0 = it.ry; it.y = ty.off; it.vx = it.vy = it.vz = 0; it.rx = 0; it.rz = 0; it.st = 0; it.a = 0; it.av = 0; it.fx = 0; it.fz = 1; it.tm = 0; });
    return { ms, list };
  });
  const grid = new Map(); const GS = 16; const key = (x, z) => (Math.floor(x / GS) * 1000 + Math.floor(z / GS));
  const gAdd = (it) => { it.gk = key(it.x, it.z); if (!grid.has(it.gk)) grid.set(it.gk, []); grid.get(it.gk).push(it); };
  const gDel = (it) => { const l = grid.get(it.gk); if (l) { const i = l.indexOf(it); if (i >= 0) l.splice(i, 1); } };
  for (const it of items) { if (it.res) it.st = 5; else gAdd(it); }
  const qq = new THREE.Quaternion(), qy = new THREE.Quaternion(), ee = new THREE.Euler(), pp = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), ax = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const write = (it) => {
    const ty = types[it.t];
    if (it.st === 5) { for (const m of meshes[it.t].ms) { m.setMatrixAt(it.i, ZERO); m.instanceMatrix.needsUpdate = true; } return; }
    if (ty.fall) { // pivote autour du pied
      qy.setFromAxisAngle(UP, it.ry); ax.set(it.fz, 0, -it.fx); qq.setFromAxisAngle(ax, it.a).multiply(qy);
    } else { ee.set(it.rx, it.ry, it.rz); qq.setFromEuler(ee); }
    _m.compose(pp.set(it.x, it.y, it.z), qq, one);
    for (const m of meshes[it.t].ms) { m.setMatrixAt(it.i, _m); m.instanceMatrix.needsUpdate = true; }
  };
  items.forEach(write);
  let poolSaved = null;
  const pool = (it, on) => {
    if (it.pool === undefined || !poolMesh) return;
    if (!poolSaved) { poolSaved = []; }
    if (!on) { const m = new THREE.Matrix4(); poolMesh.getMatrixAt(it.pool, m); poolSaved[it.pool] = m; poolMesh.setMatrixAt(it.pool, ZERO); }
    else if (poolSaved[it.pool]) poolMesh.setMatrixAt(it.pool, poolSaved[it.pool]);
    poolMesh.instanceMatrix.needsUpdate = true;
  };
  const active = new Set();
  const store = (it) => { it.st = 5; gDel(it); write(it); active.delete(it); stock[it.res].push(it); };
  return {
    place(n, x, z, ry = 0) {
      const it = stock[n].pop(); if (!it) return null;
      Object.assign(it, { x, z, x0: x, z0: z, ry, ry0: ry, y: types[it.t].off, rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, st: 0, tm: 0, press: 0 }); gAdd(it); write(it); return it;
    },
    take(it) { if (it.st === 0) store(it); }, // déjà renversé : il disparaît tout seul
    // enlève les cônes, barrières, poubelles et caisses d'un endroit (ils reviennent plus tard)
    clear(x, z, rad) { for (const it of items) if (!it.res && it.t < 4 && it.st === 0 && Math.hypot(it.x - x, it.z - z) < rad) { it.st = 5; it.tm = 40; write(it); active.add(it); } },
    // onde de choc : tout ce qui est autour part en l'air ou tombe
    blast(x, z, rad) {
      let n = 0;
      for (const it of items) {
        if (it.st !== 0) continue;
        const dx = it.x - x, dz = it.z - z, d = Math.hypot(dx, dz); if (d > rad || d < 0.01) continue;
        const ty = types[it.t], nx = dx / d, nz = dz / d, f = 1 - d / rad;
        if (ty.fall) { it.fx = nx; it.fz = nz; it.a = 0.05; it.av = 2 + f * 3; it.vx = nx * 3; it.vz = nz * 3; it.st = 2; pool(it, false); }
        else { it.vx = nx * (12 + 18 * f); it.vz = nz * (12 + 18 * f); it.vy = 5 + 8 * f; it.spin = (rnd() - 0.5) * 14; it.st = 1; it.tm = 0; }
        active.add(it); n++;
      }
      return n;
    },
    stats() { const c = {}; for (const it of items) { const k = types[it.t].n + ':' + it.st; c[k] = (c[k] || 0) + 1; } return Object.fromEntries(Object.entries(c).filter(([k]) => !k.endsWith(':0'))); },
    // renvoie le nombre d'objets renversés, testés contre le rectangle de la voiture ; à basse vitesse ils bloquent un instant puis cèdent
    hit(o) {
      let n = 0; const gx = Math.floor(o.x / GS), gz = Math.floor(o.z / GS), hw = o.hw, hl = o.hl, y = o.y || 0;
      const sp = Math.hypot(o.vx, o.vz), fx = Math.sin(o.h), fz = Math.cos(o.h);
      for (let a = gx - 1; a <= gx + 1; a++) for (let b = gz - 1; b <= gz + 1; b++) {
        const l = grid.get(a * 1000 + b); if (!l) continue;
        for (const it of l) {
          const ty = types[it.t];
          if (it.st !== 0 || y > (ty.fall ? 2.5 : 0.9)) continue;
          const cx = it.x - o.x, cz = it.z - o.z; if (cx * cx + cz * cz > (hl + 2.4) ** 2) continue;
          let best = 1e9, nx = 0, nz = 0, pen = 0;
          for (const t of ty.pts || [0]) { // point de l'objet le plus proche de la carrosserie
            const dx = cx + Math.cos(it.ry) * t, dz = cz - Math.sin(it.ry) * t, u = dx * fz - dz * fx, v = dx * fx + dz * fz;
            const eu = u - Math.max(-hw, Math.min(hw, u)), ev = v - Math.max(-hl, Math.min(hl, v)), d = Math.hypot(eu, ev);
            if (d >= ty.r || d >= best) continue; best = d;
            let nu, nv; if (d > 1e-4) { nu = eu / d; nv = ev / d; pen = ty.r - d; } else if (hw - Math.abs(u) < hl - Math.abs(v)) { nu = Math.sign(u) || 1; nv = 0; pen = hw - Math.abs(u) + ty.r; } else { nu = 0; nv = Math.sign(v) || 1; pen = hl - Math.abs(v) + ty.r; }
            nx = nu * fz + nv * fx; nz = -nu * fx + nv * fz;
          }
          if (best > 1e8) continue;
          if (sp < (ty.fall ? 5 : 1.5) && (it.press = (it.press || 0) + 1) < 40) {
            o.x -= nx * pen; o.z -= nz * pen;
            const vn = o.vx * nx + o.vz * nz; if (vn > 0) { o.vx -= vn * nx; o.vz -= vn * nz; }
            continue;
          }
          it.press = 0;
          if (ty.fall) {
            const s1 = Math.max(sp, 0.1), dx = sp > 1 ? o.vx / s1 : nx, dz = sp > 1 ? o.vz / s1 : nz;
            it.fx = dx; it.fz = dz; it.a = 0.05; it.av = 0.8 + sp * 0.07; it.vx = o.vx * 0.15; it.vz = o.vz * 0.15; it.st = 2;
            o.vx *= 0.9; o.vz *= 0.9; pool(it, false);
          } else {
            const m = ty.mass || 1;
            it.vx = o.vx * (1.1 - m * 0.2) + nx * 2; it.vz = o.vz * (1.1 - m * 0.2) + nz * 2; it.vy = 3 + sp * 0.25; it.spin = (rnd() - 0.5) * 12; it.st = 1; it.tm = 0;
            o.vx *= 1 - 0.03 * m; o.vz *= 1 - 0.03 * m;
          }
          active.add(it); n++;
        }
      }
      return n;
    },
    update(dt, px, pz) {
      for (const it of active) {
        const ty = types[it.t];
        if (it.st === 1) { // vole
          it.vy -= 22 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.z += it.vz * dt; it.rx += it.spin * dt; it.rz += it.spin * 0.6 * dt;
          it.tm += dt; if (it.tm > 3.5) { it.y = ty.off * 0.6; it.vy = 0; it.vx = it.vz = 0; }
          if (it.y < ty.off * 0.6) { it.y = ty.off * 0.6; it.vy *= -0.3; it.vx *= 0.6; it.vz *= 0.6; it.spin *= 0.5; if ((Math.abs(it.vy) < 1 && Math.hypot(it.vx, it.vz) < 1) || it.tm > 3.5) { it.rx = Math.PI / 2; it.rz = 0; it.st = 3; it.tm = 2.5; } }
        } else if (it.st === 2) { // tombe
          it.av += (4 + Math.sin(it.a) * 9) * dt; it.a += it.av * dt; it.x += it.vx * dt; it.z += it.vz * dt; it.vx *= Math.exp(-3 * dt); it.vz *= Math.exp(-3 * dt);
          if (it.a >= Math.PI / 2 - 0.03) { it.a = Math.PI / 2 - 0.03; it.av *= -0.25; if (Math.abs(it.av) < 0.6) { it.st = 3; it.tm = 2.5; } }
        } else if (it.st === 3) { // posé au sol
          it.tm -= dt; if (it.tm <= 0) { it.st = 4; it.tm = 1.2; }
        } else if (it.st === 4) { // s'enfonce et disparaît
          it.tm -= dt; it.y -= dt * 0.9; if (it.tm <= 0) { it.st = 5; it.tm = 40; }
        } else if (it.st === 5) { // revient plus tard, hors de vue
          if (it.res) { store(it); continue; }
          it.tm -= dt;
          if (it.tm <= 0 && Math.hypot(it.x0 - px, it.z0 - pz) > 110) {
            it.st = 0; it.x = it.x0; it.z = it.z0; it.ry = it.ry0; it.y = ty.off; it.rx = it.rz = 0; it.a = 0; it.vx = it.vy = it.vz = 0; pool(it, true); write(it); active.delete(it); continue;
          }
          continue;
        }
        write(it);
      }
    },
  };
}
