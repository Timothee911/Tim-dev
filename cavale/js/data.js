// ===== Données : catalogue, missions, Couronne, cadeaux, sauvegarde =====

export const RARITY = {
  c: { name: 'Commune', color: '#9aa4b2' },
  r: { name: 'Rare', color: '#3fa7ff' },
  e: { name: 'Épique', color: '#b765ff' },
  l: { name: 'Légendaire', color: '#ffc531' },
};

// stats : spd (vitesse max m/s), acc, turn, grip, hp, nitro (secondes)
// look : paramètres de construction 3D (voir cars.js)
export const CARS = [
  { id: 'pouce', name: 'Pouce', rar: 'c', price: 0, desc: 'Petite citadine nerveuse. Parfaite pour débuter.',
    s: { spd: 34, acc: 15, turn: 2.6, grip: 7.5, hp: 100, nitro: 3 },
    look: { kind: 'hatch', L: 3.6, W: 1.75, belt: 0.55, nose: 0.42, tail: 0.62, hood: 0.85, deck: 0.35, cab: 0.55, rakeF: 0.6, rakeR: 0.15, wr: 0.32, color: '#3ec7a4', rim: 1, lights: 'round', spoiler: 1 } },
  { id: 'taxi', name: 'Taxi Jaune', rar: 'c', price: 600, desc: 'Berline robuste avec son enseigne lumineuse.',
    s: { spd: 37, acc: 15, turn: 2.4, grip: 7.5, hp: 125, nitro: 3.5 },
    look: { kind: 'sedan', L: 4.5, W: 1.9, color: '#ffc21a', rim: 0, lights: 'slim', taxi: 1, sideStripe: '#191919' } },
  { id: 'gt', name: 'Bolide GT', rar: 'r', price: 1500, desc: 'Coupé sportif équilibré, très agile.',
    s: { spd: 43, acc: 19, turn: 2.6, grip: 8.5, hp: 105, nitro: 4 },
    look: { kind: 'coupe', L: 4.4, W: 1.95, belt: 0.5, cab: 0.42, rakeF: 0.85, rakeR: 0.75, hood: 1.6, deck: 0.8, color: '#e8323c', rim: 2, lights: 'slim', spoiler: 2, exhaust: 2 } },
  { id: 'ranch', name: 'Pick-up Ranch', rar: 'r', price: 1200, desc: 'Costaud et lourd : il pousse tout sur son passage.',
    s: { spd: 36, acc: 14, turn: 2.2, grip: 7, hp: 170, nitro: 3.5 },
    look: { kind: 'pickup', L: 4.9, W: 2.0, clr: 0.42, wr: 0.44, belt: 0.65, color: '#3b6fd8', rim: 3, lights: 'square', bullbar: 1, roofLights: 1 } },
  { id: 'buggy', name: 'Buggy Sable', rar: 'r', price: 2000, desc: 'Cage tubulaire et suspensions longues. Saute très loin.',
    s: { spd: 39, acc: 20, turn: 2.9, grip: 7, hp: 95, nitro: 4.5 },
    look: { kind: 'buggy', L: 3.6, W: 1.9, clr: 0.45, wr: 0.46, belt: 0.32, nose: 0.3, tail: 0.35, color: '#ff8a1f', rim: 3, lights: 'round' } },
  { id: 'muscle', name: 'Muscle 69', rar: 'e', price: 3000, desc: 'V8 rugissant, prise d’air et bandes de course.',
    s: { spd: 46, acc: 20, turn: 2.3, grip: 7.6, hp: 135, nitro: 5 },
    look: { kind: 'coupe', L: 4.8, W: 2.0, belt: 0.58, cab: 0.45, rakeF: 0.7, rakeR: 0.9, hood: 1.9, deck: 0.7, color: '#1f2b4d', stripes: '#f4f4f4', scoop: 1, rim: 0, lights: 'round', exhaust: 2, spoiler: 1 } },
  { id: 'rally', name: 'Rallye Turbo', rar: 'e', price: 4500, desc: 'Préparée pour le rallye : grip énorme et gros aileron.',
    s: { spd: 44, acc: 22, turn: 3.0, grip: 9.5, hp: 120, nitro: 5 },
    look: { kind: 'hatch', L: 4.1, W: 1.95, belt: 0.55, cab: 0.55, hood: 1.05, deck: 0.35, rakeF: 0.7, rakeR: 0.25, color: '#f2f2f2', sideStripe: '#1c6dff', rim: 1, rimColor: '#ffd23a', lights: 'square', spoiler: 3, roofLights: 1, scoop: 1, mud: 1 } },
  { id: 'van', name: 'Van Graffiti', rar: 'r', price: 2500, desc: 'Gros volume, gros blindage. Lent mais increvable.',
    s: { spd: 35, acc: 13, turn: 2.1, grip: 7, hp: 200, nitro: 3 },
    look: { kind: 'van', L: 4.9, W: 2.05, clr: 0.35, wr: 0.38, belt: 0.78, nose: 0.6, tail: 0.75, hood: 0.75, deck: 0.1, cab: 0.95, rakeF: 0.55, rakeR: 0.05, color: '#8a4fff', sideStripe: '#3fffc3', rim: 0, lights: 'square', roofRack: 1 } },
  { id: 'limo', name: 'Limousine', rar: 'e', price: 5000, desc: 'Le grand luxe, chromes partout. Difficile à arrêter.',
    s: { spd: 42, acc: 16, turn: 2.0, grip: 7.8, hp: 190, nitro: 4 },
    look: { kind: 'sedan', L: 6.6, W: 2.0, wb: 4.6, color: '#121214', rim: 0, rimColor: '#e6e6e6', lights: 'slim', chromeTrim: 1, hood: 1.6, deck: 1.0, cab: 0.48 } },
  { id: 'hotrod', name: 'Hot Rod', rar: 'e', price: 6000, desc: 'Moteur à l’air, compresseur chromé, flammes.',
    s: { spd: 45, acc: 24, turn: 2.4, grip: 7.2, hp: 115, nitro: 6 },
    look: { kind: 'hotrod', L: 4.2, W: 1.85, clr: 0.3, wr: 0.4, belt: 0.55, nose: 0.5, tail: 0.6, hood: 1.6, deck: 0.6, cab: 0.48, rakeF: 0.2, rakeR: 0.2, color: '#1f7a52', rim: 0, rimColor: '#e6e6e6', lights: 'round', blower: 1, exhaust: 4, sideExhaust: 1, bigRear: 1 } },
  { id: 'classic', name: 'Classique 59', rar: 'e', price: 7000, desc: 'Ailerons de requin, chromes et phares ronds.',
    s: { spd: 41, acc: 17, turn: 2.3, grip: 7.5, hp: 150, nitro: 4.5 },
    look: { kind: 'sedan', L: 5.2, W: 2.0, belt: 0.6, cab: 0.45, hood: 1.6, deck: 1.3, rakeF: 0.6, rakeR: 0.5, color: '#f4a3c4', roofColor: '#f2f0e6', rim: 4, rimColor: '#e8e8e8', lights: 'round', fins: 1, chromeTrim: 1, whitewall: 1 } },
  { id: 'drift', name: 'Drift King', rar: 'l', price: 9000, desc: 'Châssis de drift, néons sous caisse. Glisse comme personne.',
    s: { spd: 47, acc: 22, turn: 3.2, grip: 7.0, hp: 120, nitro: 6 },
    look: { kind: 'coupe', L: 4.4, W: 1.98, belt: 0.5, cab: 0.44, rakeF: 0.8, rakeR: 0.65, hood: 1.55, deck: 0.8, color: '#5c6676', sideStripe: '#ff2fa8', rim: 2, rimColor: '#ff2fa8', lights: 'slim', spoiler: 3, neon: '#ff2fa8', exhaust: 1, scoop: 1 } },
  { id: 'vipere', name: 'Vipère', rar: 'l', price: 15000, desc: 'Supercar basse et large. Une flèche.',
    s: { spd: 55, acc: 26, turn: 2.8, grip: 9.2, hp: 110, nitro: 6 },
    look: { kind: 'super', L: 4.6, W: 2.1, clr: 0.18, belt: 0.45, nose: 0.28, tail: 0.55, hood: 1.5, deck: 1.25, cab: 0.4, rakeF: 1.1, rakeR: 0.9, wr: 0.36, color: '#7cff3a', rim: 2, rimColor: '#1a1a1a', lights: 'slim', spoiler: 2, exhaust: 2, vents: 1 } },
  { id: 'neon', name: 'Hyper Néon', rar: 'l', price: 22000, desc: 'Venue du futur : barres de lumière et carénages.',
    s: { spd: 58, acc: 28, turn: 2.9, grip: 9.5, hp: 125, nitro: 7 },
    look: { kind: 'super', L: 4.8, W: 2.15, clr: 0.16, belt: 0.42, nose: 0.25, tail: 0.5, hood: 1.6, deck: 1.3, cab: 0.42, rakeF: 1.3, rakeR: 1.1, wr: 0.36, color: '#00b8f0', sideStripe: '#0b0f18', rim: 2, rimColor: '#0b0f18', lights: 'bar', neon: '#00e5ff', spoiler: 2, vents: 1, covers: 1 } },
  { id: 'tank', name: 'Tank Urbain', rar: 'l', price: 18000, desc: 'SUV blindé. Les policiers rebondissent dessus.',
    s: { spd: 42, acc: 18, turn: 2.2, grip: 8, hp: 280, nitro: 5 },
    look: { kind: 'suv', L: 4.9, W: 2.1, clr: 0.45, wr: 0.46, belt: 0.72, nose: 0.65, tail: 0.75, hood: 1.2, deck: 0.25, cab: 0.65, rakeF: 0.5, rakeR: 0.15, color: '#4a5a3a', rim: 3, lights: 'square', bullbar: 1, roofRack: 1, roofLights: 1, armor: 1 } },
  { id: 'phantom', name: 'Phantom d’Or', rar: 'l', price: 40000, desc: 'La légende. Carrosserie or massif et chromes noirs.',
    s: { spd: 60, acc: 30, turn: 3.0, grip: 9.8, hp: 160, nitro: 8 },
    look: { kind: 'super', L: 4.9, W: 2.15, clr: 0.18, belt: 0.46, nose: 0.3, tail: 0.55, hood: 1.6, deck: 1.2, cab: 0.42, rakeF: 1.15, rakeR: 1.0, wr: 0.37, color: '#e7b53a', metal: 1, rim: 2, rimColor: '#141414', lights: 'bar', spoiler: 3, neon: '#ffcc33', exhaust: 4, vents: 1 } },
];


export const UPGRADES = [
  { k: 'engine', name: 'Moteur', desc: '+ vitesse et accélération' },
  { k: 'tires', name: 'Pneus', desc: '+ adhérence et virage' },
  { k: 'armor', name: 'Blindage', desc: '+ points de vie' },
  { k: 'nitro', name: 'Nitro', desc: '+ réserve de nitro' },
];
export const upgradeCost = (car, lvl) => Math.round((300 + car.price * 0.12) * (lvl + 1) / 50) * 50;

export function carStats(car, up = {}) {
  const e = up.engine || 0, t = up.tires || 0, a = up.armor || 0, n = up.nitro || 0;
  const s = car.s;
  return { spd: s.spd * (1 + e * 0.04), acc: s.acc * (1 + e * 0.06), turn: s.turn * (1 + t * 0.03), grip: s.grip * (1 + t * 0.05), hp: s.hp * (1 + a * 0.12), nitro: s.nitro * (1 + n * 0.15) };
}

// ===== Missions du jour =====
const MISSIONS = [
  { t: 'survive', mode: 'run', ns: [90, 150, 240], txt: n => `Survivre ${n >= 60 ? Math.floor(n / 60) + ' min' + (n % 60 ? ' ' + (n % 60) + ' s' : '') : n + ' s'} en une partie`, rw: [150, 300, 550] },
  { t: 'drift', mode: 'sum', ns: [5, 10, 20], txt: n => `Faire ${n} drifts`, rw: [150, 250, 450] },
  { t: 'coins', mode: 'sum', ns: [60, 120, 250], txt: n => `Ramasser ${n} pièces`, rw: [150, 250, 450] },
  { t: 'moto', mode: 'sum', ns: [2, 3, 5], txt: n => `Neutraliser ${n} motos de police`, rw: [200, 300, 500] },
  { t: 'takedown', mode: 'sum', ns: [4, 8, 15], txt: n => `Neutraliser ${n} policiers`, rw: [200, 350, 600] },
  { t: 'stars', mode: 'run', ns: [3, 4, 5], txt: n => `Atteindre ${n} étoiles de recherche`, rw: [150, 300, 550] },
  { t: 'near', mode: 'sum', ns: [15, 30, 50], txt: n => `Frôler ${n} véhicules`, rw: [150, 250, 450] },
  { t: 'dist', mode: 'sum', ns: [3, 6, 10], txt: n => `Parcourir ${n} km`, rw: [150, 250, 450] },
  { t: 'nitro', mode: 'sum', ns: [20, 40, 60], txt: n => `Utiliser la nitro pendant ${n} s`, rw: [150, 250, 400] },
  { t: 'jump', mode: 'sum', ns: [3, 6, 10], txt: n => `Faire ${n} sauts sur des tremplins`, rw: [150, 250, 400] },
];
export const MISSION_BONUS = 500;

export function todayKey(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rngFrom(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function dailyMissions(key) {
  const r = rngFrom(hash('missions' + key));
  const pool = MISSIONS.slice(); const out = [];
  for (let i = 0; i < 3; i++) {
    const m = pool.splice(Math.floor(r() * pool.length), 1)[0];
    const lv = Math.min(2, Math.floor(r() * 3));
    out.push({ t: m.t, mode: m.mode, n: m.ns[lv], text: m.txt(m.ns[lv]), rw: m.rw[lv] });
  }
  return out;
}

// ===== Couronne : maîtrise qui multiplie l'or =====
export const CROWN = [
  { name: 'Couronne de bronze', mult: 1.5, color: '#d08a4a', goal: 'Survivre 4 minutes en une seule partie.', check: r => r.bestSurvive >= 240, prog: r => [r.bestSurvive, 240, 's'] },
  { name: 'Couronne d’argent', mult: 2, color: '#cfd6e0', goal: 'Tenir 90 secondes au niveau 5 étoiles.', check: r => r.best5 >= 90, prog: r => [r.best5, 90, 's'] },
  { name: 'Couronne d’or', mult: 3, color: '#ffc531', goal: 'Tenir 3 minutes à 5 étoiles sans toucher un seul policier.', check: r => r.best5Clean >= 180, prog: r => [r.best5Clean, 180, 's'] },
];

// ===== Cadeau du jour (série de 7 jours) =====
export const GIFTS = [
  { gold: 150 }, { gold: 250 }, { gold: 200, boost: 'nitro' }, { gold: 400 },
  { gold: 500, boost: 'shield' }, { gold: 800 }, { gold: 2000, boost: 'shield' },
];

export const ACHIEVEMENTS = [
  { id: 'first', name: 'Premier casse', txt: 'Terminer une première partie' },
  { id: 'td1', name: 'Pare-chocs', txt: 'Neutraliser un policier' },
  { id: 'td10', name: 'Chasseur de sirènes', txt: 'Neutraliser 10 policiers en une partie' },
  { id: 'drift5', name: 'Maître du drift', txt: 'Faire un drift de 5 secondes' },
  { id: 'air', name: 'Cascadeur', txt: 'Rester 1,5 s en l’air' },
  { id: 'rich', name: 'Jackpot', txt: 'Gagner 1 000 or en une partie' },
  { id: 'near50', name: 'Fil du rasoir', txt: 'Frôler 50 véhicules en une partie' },
  { id: 'garage5', name: 'Collectionneur', txt: 'Posséder 5 voitures' },
  { id: 'boss', name: 'Tueur de géant', txt: 'Neutraliser le Mastodonte' },
  { id: 'crown', name: 'Couronné', txt: 'Obtenir une Couronne' },
];

// ===== Sauvegarde =====
const KEY = 'chase-escape-save-v1';
export function defaultSave() {
  return {
    gold: 300, owned: ['pouce'], sel: 'pouce', paint: {}, up: {},
    daily: { key: '', missions: [], prog: [0, 0, 0], done: [false, false, false], bonus: false },
    gift: { last: '', streak: 0 },
    rec: { bestSurvive: 0, best5: 0, best5Clean: 0 }, crown: 0,
    boosts: { nitro: 0, shield: 0 }, ach: {}, scores: [],
    set: { quality: '', sound: true, music: true, cam: 'chase', steer: 'swipe', autoGas: true, vibe: true }, tuto: false,
  };
}
export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = defaultSave(); const s = JSON.parse(raw); return { ...d, ...s, set: { ...d.set, ...(s.set || {}) }, rec: { ...d.rec, ...(s.rec || {}) }, boosts: { ...d.boosts, ...(s.boosts || {}) } }; }
  } catch (e) { /* pas de stockage */ }
  return defaultSave();
}
export function writeSave(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignoré */ } }
