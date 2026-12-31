/* Tim-dev : l'écran de sélection, le CV et les réglages de data.json. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const BASE = 'https://timothee911.github.io/', DEPOT = 'https://github.com/Timothee911/';
// Protège le texte venant de data.json (évite de casser la page avec des < ou des ")
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lueur = g => /^\d{1,3}, ?\d{1,3}, ?\d{1,3}$/.test(String(g)) ? g : '143, 211, 238';
const dossier = u => /^[\w-]+(\/[\w-]+)*\/?$/.test(String(u || '')) ? String(u) : '';
const depot = r => String(r || '').replace(/[^\w.-]/g, '');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, petit = matchMedia('(max-width: 760px)');

/* Grande illustration de chaque jeu : [fichier, endroit intéressant de l'image en %, vidéo]. Un nouveau jeu sans ligne ici utilise l'image de data.json. */
const ART = {
  stormdrop: ['stormdrop', 66, 'stormdrop'], 'nfs-game': ['nfs', 39, 'nfs'], 'survival-battle': ['survival', 73, 'survival'], 'galactic-casino': ['casino', 50], 'echecs-a-trois-dimensions': ['echecs', 65, 'echecs'],
  'crown-and-stone': ['crown', 55, 'crown'], 'defense-de-base': ['defense', 69, 'defense'], cavale: ['cavale', 33, 'cavale'], 'head-clash': ['headclash', 47, 'headclash'], 'nuit-sans-fin': ['nuit', 64, 'nuit'], 'hill-rush': ['hillrush', 57, 'hillrush'], 'petit-roi': ['petit-roi', 50, 'petit-roi'], gravolt: ['gravolt', 62, 'gravolt']
};
/* Night Ghost Games est toujours en premier, et ne dépend pas de data.json. */
const PLATEFORME = { nom: 'Night Ghost Games', art: 'img/g/nightghost.webp', x: 82, glow: '255, 122, 60', tags: ['Plateforme de jeux', 'Comptes', 'Notes et avis'], nouveau: true, jouer: 'https://nightghost-games.pages.dev/', bouton: 'Découvrir',
  texte: 'Le nouveau site avec tous mes jeux au même endroit : une vraie boutique, une page pour chaque jeu, un compte pour sauvegarder ta progression, des notes et des commentaires.' };
const prepare = j => { const a = ART[String(j.lien).toLowerCase()]; return { ...j, art: a ? `img/g/${a[0]}.webp` : j.image, x: a ? a[1] : 50, video: a && a[2] ? BASE + `Vortex-Games/video/${a[2]}.mp4` : '', glow: lueur(j.glow), tags: Array.isArray(j.tags) ? j.tags : [], jouer: dossier(j.url) || BASE + depot(j.lien) + '/', code: dossier(j.url) ? DEPOT + 'Tim-dev/tree/main/' + dossier(j.url) : DEPOT + depot(j.lien), bouton: 'Jouer' }; };
let jeux = [], choix = -1, tire = false;
const bandes = $('#bandes'), fiche = $('#fiche');

/* ---------- la couleur du jeu, assez claire pour que le texte noir reste lisible ---------- */
function clair(g) { let c = g.split(',').map(Number); const lum = c => { const f = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }; while (lum(c) < .42) c = c.map(v => v + (255 - v) * .1); return `rgb(${c.map(Math.round).join(',')})`; }
let tour = 0, finFond = 0;
function fond(coul) {
  const l = $$('#fond i'), i = l[tour ^= 1], avant = document.documentElement.style.getPropertyValue('--fond'); clearTimeout(finFond); if (avant === coul) return;
  l.forEach(x => { x.className = ''; }); $('#fond').style.background = avant || ''; i.style.background = coul; void i.offsetWidth; i.className = 'passe'; document.documentElement.style.setProperty('--fond', coul); $('meta[name=theme-color]').content = coul;
}

/* ---------- les bandes ---------- */
function mesure() { const n = jeux.length, l = innerWidth - 60 - 8 * (n - 1), f = Math.max(30, Math.min(86, l * .5 / n)); bandes.style.setProperty('--ferme', f + 'px'); bandes.style.setProperty('--ouvre', Math.max(270, l - f * (n - 1)) + 'px'); }
function monte() {
  fiche.remove(); $('#jeux').append(fiche);
  bandes.innerHTML = jeux.map((j, i) => `<article class="bande arrive" role="listitem" data-i="${i}" style="--g:${j.glow};--x:${j.x / 100};--p:${j.x}% 50%;--i:${i};--s:${i % 2 ? 1 : -1}">
    <div class="image"><img src="${esc(j.art)}" alt=""></div>
    <button type="button" class="choisir" aria-label="${esc(j.nom)}"><span>${esc(j.nom)}</span></button>
    <div class="cartel"><div>${j.nouveau ? '<span class="neuf">Nouveau</span>' : ''}<h2>${esc(j.nom)}</h2></div><p>${j.tags.map(esc).join(', ')}</p>
      <div class="rang"><a class="btn jouer" href="${esc(j.jouer)}" target="_blank" rel="noopener">${j.bouton}</a>${j.code ? `<a class="btn" href="${esc(j.code)}" target="_blank" rel="noopener" title="Voir le code sur GitHub">Code</a>` : ''}</div></div></article>`).join('');
  $$('.bande').forEach(b => b.addEventListener('animationend', e => { if (e.animationName === 'tombe') b.classList.remove('arrive'); }));
  $('#nb').textContent = jeux.length - 1 + ' jeux'; mesure(); choix = -1; ouvre(0);
}
let video = 0;
function ouvre(i, defile) {
  if (i === choix || !jeux[i]) return; const l = $$('.bande'), j = jeux[i]; choix = i;
  l.forEach((b, k) => { b.classList.toggle('ouverte', k === i); const v = $('video', b); if (v && k !== i) v.remove(); });
  fiche.innerHTML = `<p>${esc(j.texte)}</p>`; fond(clair(j.glow));
  if (petit.matches) l[i].after(fiche); else if (fiche.parentElement !== $('#jeux')) $('#jeux').append(fiche);
  if (petit.matches && defile) setTimeout(() => { const y = l[i].getBoundingClientRect().top; scrollTo({ top: scrollY + y - 40, behavior: calme ? 'auto' : 'smooth' }); }, 480);
  clearTimeout(video); if (j.video && !calme && !navigator.connection?.saveData) video = setTimeout(() => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src: j.video }); v.onplaying = () => v.classList.add('joue'); v.onerror = () => v.remove(); $('.image', l[i]).append(v); v.play().catch(() => {}); }, 900);
}
bandes.addEventListener('click', e => { const b = e.target.closest('.choisir'); if (!b || tire) return; const i = +b.parentElement.dataset.i; ouvre(i, true); $('.jouer', b.parentElement).focus({ preventScroll: true }); });
let survol = 0; bandes.addEventListener('pointerover', e => { clearTimeout(survol); if (e.pointerType !== 'mouse' || petit.matches || tire) return; const b = e.target.closest('.bande'); if (b && !b.classList.contains('ouverte')) survol = setTimeout(() => ouvre(+b.dataset.i), 170); }); bandes.addEventListener('pointerleave', () => clearTimeout(survol));
addEventListener('keydown', e => { if (document.body.dataset.page !== 'jeux' || tire || e.ctrlKey || e.metaKey || e.altKey || petit.matches) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); ouvre((choix + d + jeux.length) % jeux.length); $('.ouverte .jouer').focus({ preventScroll: true }); });
let rl = 0; addEventListener('resize', () => { cancelAnimationFrame(rl); rl = requestAnimationFrame(() => { mesure(); if (choix >= 0) { if (petit.matches) $$('.bande')[choix].after(fiche); else $('#jeux').append(fiche); } }); });

/* ---------- « Choisis pour moi » : la lumière court sur les bandes, ralentit et s'arrête sur un jeu ---------- */
$('#hasard').onclick = () => {
  if (tire || jeux.length < 3) return; let but; do but = 1 + Math.floor(Math.random() * (jeux.length - 1)); while (but === choix);
  if (calme) { ouvre(but, true); return; } tire = true; const l = $$('.bande'), n = jeux.length, pas = n + ((but - Math.max(0, choix)) % n + n) % n; let k = 0, p = Math.max(0, choix);
  const suite = () => { l.forEach(b => b.classList.remove('vise')); if (k === pas) { tire = false; ouvre(but, true); return; } p = (p + 1) % n; k++; l[p].classList.add('vise'); if (petit.matches) { const r = l[p].getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) scrollBy({ top: r.top - innerHeight / 2 }); } setTimeout(suite, 45 + 330 * (k / pas) ** 4); }; suite();
};

/* ---------- pages : #jeux, #cv ---------- */
function page() {
  const p = location.hash === '#cv' ? 'cv' : 'jeux'; document.body.dataset.page = p; scrollTo(0, 0);
}
addEventListener('hashchange', page);

/* ---------- data.json : jeux, annonce, maintenance, GoatCounter ---------- */
fetch('data.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  jeux = [PLATEFORME, ...d.games.filter(j => j.visible !== false).map(prepare)]; monte();
  const b = d.banner || {}, m = d.maintenance || {};
  if (b.on && b.text) { $('#banner').hidden = false; $('#banner').textContent = b.text; }
  if (m.on) { $('#maint').hidden = false; $('#maint-text').textContent = m.text || 'Le site revient très bientôt !'; }
  if (/^[a-z0-9-]{2,40}$/.test(d.gc || '') && !/^(localhost|127\.)/.test(location.hostname)) { const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = 'https://' + d.gc + '.goatcounter.com/count'; document.head.append(s); }
}).catch(() => { if (!jeux.length) { jeux = [PLATEFORME]; monte(); $('#nb').textContent = 'plusieurs jeux'; fiche.innerHTML = '<p>La liste des jeux n\'a pas pu se charger. Recharge la page.</p>'; } });

// Le bouton de l'application ne sert à rien dans l'application elle-même, ni sur iPhone
if (window.Appli || /iPhone|iPad|iPod/.test(navigator.userAgent)) $('#appli').hidden = true;
$('#year').textContent = new Date().getFullYear();
page();
