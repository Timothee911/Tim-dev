/*  Tim-dev : compte unique + sauvegarde en ligne pour tous les jeux
 *  Utilisation, dans la page d'un jeu (tout en haut du <head>, avant les autres scripts) :
 *    <script src="https://timothee911.github.io/Tim-dev/tim-account.js?v=1"
 *            data-game="nfs-game" data-prefix="nfs" data-pos="br"></script>
 *  - data-game   : nom du jeu (identifiant de sa sauvegarde)
 *  - data-prefix : début des clés localStorage à sauvegarder (séparées par des virgules)
 *  - data-keys   : clés exactes en plus (séparées par des virgules)
 *  - data-exclude: clés à ne PAS sauvegarder
 *  - data-pos    : coin du bouton : tl, tr, bl, br
 *  La session (clé « tim_sb ») est partagée par tous les jeux, car ils sont sur le même site.
 */
(function () {
  'use strict';
  if (window.__timAccount) return; window.__timAccount = true;
  var cur = document.currentScript, D = (cur && cur.dataset) || {};
  var GAME = D.game || (location.pathname.split('/')[1] || 'site').toLowerCase();
  var split = function (s) { return (s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); };
  var PREFIX = split(D.prefix), KEYS = split(D.keys), EXCL = split(D.exclude), POS = D.pos || 'br';
  var SB = { url: 'https://gpeuehflunscjwowkyma.supabase.co', key: 'sb_publishable_u4Y9s0iCAMyfa_wTuZyexw_JxS9OLNa' };
  var SITE = 'https://timothee911.github.io/Tim-dev/';
  var LS = window.localStorage, _set = Storage.prototype.setItem, _rem = Storage.prototype.removeItem;

  /* ---------- Quelles clés sont sauvegardées ---------- */
  function watched(k) {
    if (k.indexOf('tim_') === 0 || EXCL.indexOf(k) >= 0) return false;
    if (KEYS.indexOf(k) >= 0) return true;
    for (var i = 0; i < PREFIX.length; i++) if (k.indexOf(PREFIX[i]) === 0) return true;
    return false;
  }
  function snapshot() {
    var o = {};
    try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (watched(k)) o[k] = LS.getItem(k); } } catch (e) {}
    return o;
  }
  function hash(o) {
    var ks = Object.keys(o).sort(), s = ks.map(function (k) { return k + '\u0001' + o[k]; }).join('\u0002'), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h + ':' + s.length;
  }
  var MK = 'tim_sync_' + GAME;
  var readMarker = function () { try { return JSON.parse(LS.getItem(MK) || 'null'); } catch (e) { return null; } };
  var writeMarker = function (h) { try { _set.call(LS, MK, JSON.stringify({ hash: h, ts: Date.now() })); } catch (e) {} };

  /* ---------- Session (même format que le site Tim-dev) ---------- */
  var sess = null;
  var loadSess = function () { try { sess = JSON.parse(LS.getItem('tim_sb') || 'null'); } catch (e) { sess = null; } };
  var saveSess = function (v) { sess = v; try { v ? _set.call(LS, 'tim_sb', JSON.stringify(v)) : _rem.call(LS, 'tim_sb'); } catch (e) {} };
  function keepSession(j, pseudo) {
    var u = j.user || {};
    saveSess({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 30000, uid: u.id || (sess && sess.uid), email: u.email || (sess && sess.email),
      pseudo: pseudo || (u.user_metadata && u.user_metadata.pseudo) || (sess && sess.pseudo) || '' });
  }
  function api(path, opt, auth) {
    opt = opt || {};
    var go = function () {
      var h = { apikey: SB.key, 'Content-Type': 'application/json' };
      for (var k in (opt.headers || {})) h[k] = opt.headers[k];
      if (auth !== false && sess) h.Authorization = 'Bearer ' + sess.at;
      return fetch(SB.url + path, { method: opt.method || 'GET', headers: h, body: opt.body, keepalive: !!opt.keepalive }).then(function (r) {
        return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} return { ok: r.ok, status: r.status, j: j }; });
      });
    };
    if (auth !== false && sess && Date.now() > sess.exp && sess.rt) {
      return fetch(SB.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: sess.rt }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) { if (r.ok && r.j.access_token) keepSession(r.j); else { saveSess(null); render(); } return go(); })
        .catch(function () { return go(); });
    }
    return go();
  }
  function frErr(r, def) {
    var m = String((r.j && (r.j.msg || r.j.error_description || r.j.message || r.j.error)) || '').toLowerCase();
    if (m.indexOf('invalid login') >= 0) return 'E-mail ou mot de passe incorrect.';
    if (m.indexOf('already') >= 0 && m.indexOf('registered') >= 0) return 'Cette adresse e-mail a déjà un compte.';
    if (m.indexOf('not confirmed') >= 0) return "Confirme d'abord ton e-mail (regarde aussi les spams).";
    if (m.indexOf('password') >= 0) return 'Mot de passe trop court (8 caractères minimum).';
    if (r.status === 429) return 'Trop d’essais, réessaie dans quelques minutes.';
    return def + (r.status ? ' (erreur ' + r.status + ')' : ' (réseau injoignable)');
  }

  /* ---------- Synchronisation des sauvegardes ---------- */
  var status = 'off', ready = false, timer = null, pushing = false, dirty = false;
  function setStatus(s) { status = s; render(); }

  function apply(data) {
    try {
      var keep = {};
      Object.keys(data || {}).forEach(function (k) { if (watched(k)) { keep[k] = 1; _set.call(LS, k, String(data[k])); } });
      var rm = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (watched(k) && !keep[k]) rm.push(k); }
      rm.forEach(function (k) { _rem.call(LS, k); });
    } catch (e) {}
  }
  function reloadOnce() {
    var f = 'tim_reload_' + GAME, last = 0;
    try { last = +sessionStorage.getItem(f) || 0; } catch (e) {}
    if (Date.now() - last < 15000) return false;
    try { sessionStorage.setItem(f, String(Date.now())); } catch (e) {}
    location.reload(); return true;
  }
  function push(keepalive, force) {
    if (!sess || !ready || pushing) { dirty = true; return Promise.resolve(); }
    var snap0 = snapshot(), mk0 = readMarker();
    if (!force && mk0 && mk0.hash === hash(snap0)) { dirty = false; return Promise.resolve(); }   // rien de nouveau à envoyer
    pushing = true; dirty = false;
    var snap = snap0, body = JSON.stringify({ game: GAME, data: snap, updated_at: new Date().toISOString() });
    if (body.length > 900000) { pushing = false; setStatus('big'); return Promise.resolve(); }
    setStatus('sync');
    return api('/rest/v1/saves?on_conflict=user_id,game', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: body, keepalive: !!keepalive && body.length < 60000 })
      .then(function (r) { pushing = false; if (r.ok) { writeMarker(hash(snap)); setStatus('ok'); if (dirty) schedule(); } else setStatus(r.status === 404 ? 'nodb' : 'err'); })
      .catch(function () { pushing = false; setStatus('err'); });
  }
  function schedule() { if (!sess || !ready) return; clearTimeout(timer); timer = setTimeout(function () { push(false); }, 4000); }
  function flush() { if (sess && ready && (timer || dirty)) { clearTimeout(timer); timer = null; push(true); } }

  function initialSync() {
    if (!sess) { setStatus('off'); return Promise.resolve(); }
    setStatus('sync'); ready = false;
    return api('/rest/v1/saves?select=data,updated_at&game=eq.' + encodeURIComponent(GAME)).then(function (r) {
      if (!r.ok) { setStatus(r.status === 404 ? 'nodb' : 'err'); return; }
      var cloud = r.j && r.j[0], local = snapshot(), lh = hash(local), mk = readMarker(), localEmpty = !Object.keys(local).length;
      if (!cloud) { ready = true; return (localEmpty ? Promise.resolve(setStatus('ok')) : push(false)); }
      var ch = hash(cloud.data || {});
      if (ch === lh) { writeMarker(lh); ready = true; setStatus('ok'); return; }
      if (localEmpty || (mk && mk.hash === lh)) { apply(cloud.data); writeMarker(ch); ready = true; setStatus('ok'); if (reloadOnce()) return; return; }
      if (mk && mk.hash === ch) { ready = true; return push(false); }
      return askConflict(cloud.updated_at).then(function (c) {
        if (c === 'cloud') { apply(cloud.data); writeMarker(ch); ready = true; setStatus('ok'); reloadOnce(); }
        else { ready = true; return push(false); }
      });
    }).catch(function () { setStatus('err'); });
  }

  // Intercepte toutes les écritures du jeu dans le stockage pour déclencher la sauvegarde
  Storage.prototype.setItem = function (k, v) {
    var r = _set.apply(this, arguments);
    try { if (this === LS && watched(String(k))) schedule(); } catch (e) {}
    return r;
  };
  Storage.prototype.removeItem = function (k) {
    var r = _rem.apply(this, arguments);
    try { if (this === LS && watched(String(k))) schedule(); } catch (e) {}
    return r;
  };
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('storage', function (e) {
    if (e.key === 'tim_sb') { var had = !!sess; loadSess(); render(); if (sess && !had) initialSync(); if (!sess) { ready = false; setStatus('off'); } }
  });

  /* ---------- Interface : bouton + fenêtre ---------- */
  var root, panel, btn, ui = false, mode = 'login';
  var CSS = '#tim-acc{position:fixed;z-index:2147483000;font:600 13px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#f2f3ff}' +
    '#tim-acc *{box-sizing:border-box}' +
    '#tim-acc .b{display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(10,11,30,.78);backdrop-filter:blur(6px);color:inherit;font:inherit;cursor:pointer;opacity:.85;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#tim-acc .b:hover{opacity:1}' +
    '#tim-acc .d{width:8px;height:8px;border-radius:50%;background:#888;flex:none}#tim-acc .d.ok{background:#3dff9a}#tim-acc .d.sync{background:#ffd23f}#tim-acc .d.err,#tim-acc .d.nodb,#tim-acc .d.big{background:#ff5d73}' +
    '#tim-acc .p{position:absolute;width:290px;max-width:calc(100vw - 20px);max-height:80vh;overflow:auto;padding:16px;border-radius:16px;background:#12142a;border:1px solid rgba(255,255,255,.18);box-shadow:0 12px 40px rgba(0,0,0,.6)}' +
    '#tim-acc h4{margin:0 0 10px;font-size:16px}#tim-acc p{margin:6px 0;color:#9aa0c3;font-weight:500}' +
    '#tim-acc input{width:100%;margin:5px 0;padding:9px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:#0a0b17;color:#fff;font:500 14px system-ui,sans-serif}' +
    '#tim-acc .a{width:100%;margin-top:8px;padding:9px;border-radius:9px;border:0;background:#22e4ff;color:#05060d;font:700 14px system-ui,sans-serif;cursor:pointer}' +
    '#tim-acc .a.s{background:transparent;color:#f2f3ff;border:1px solid rgba(255,255,255,.2)}' +
    '#tim-acc .t{display:flex;gap:6px;margin-bottom:8px}#tim-acc .t button{flex:1;padding:7px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer}#tim-acc .t .on{background:#22e4ff;color:#05060d;border-color:#22e4ff}' +
    '#tim-acc .m{min-height:1.2em;font-size:12px;margin-top:8px}.ok2{color:#3dff9a}.er{color:#ff7a8c}' +
    '@media(max-width:640px){#tim-acc .b span.n{display:none}#tim-acc .b{padding:8px 10px}}';
  var STAT = { off: 'Pas connecté', sync: 'Sauvegarde…', ok: 'Sauvegardé en ligne', err: 'Sauvegarde impossible (réseau ?)', nodb: 'Base de données pas encore créée', big: 'Sauvegarde trop volumineuse' };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function place() {
    var s = root.style; s.top = s.bottom = s.left = s.right = 'auto';
    s[POS.charAt(0) === 't' ? 'top' : 'bottom'] = 'max(8px, env(safe-area-inset-' + (POS.charAt(0) === 't' ? 'top' : 'bottom') + '))';
    s[POS.charAt(1) === 'l' ? 'left' : 'right'] = 'max(8px, env(safe-area-inset-' + (POS.charAt(1) === 'l' ? 'left' : 'right') + '))';
    panel.style.top = panel.style.bottom = panel.style.left = panel.style.right = 'auto';
    panel.style[POS.charAt(0) === 't' ? 'top' : 'bottom'] = '40px';
    panel.style[POS.charAt(1) === 'l' ? 'left' : 'right'] = '0';
  }
  function build() {
    if (ui || !document.body) return; ui = true;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'tim-acc';
    root.innerHTML = '<button class="b" type="button"></button><div class="p" hidden></div>';
    btn = root.firstChild; panel = root.lastChild;
    document.body.appendChild(root); place();
    btn.onclick = function () { panel.hidden = !panel.hidden; if (!panel.hidden) renderPanel(); };
    document.addEventListener('pointerdown', function (e) { if (!panel.hidden && !root.contains(e.target)) panel.hidden = true; }, true);
    render();
  }
  function render() {
    if (!ui) return;
    var who = sess ? esc(sess.pseudo || (sess.email || '').split('@')[0]) : '';
    btn.innerHTML = sess ? '<i class="d ' + status + '"></i>☁️ <span class="n">' + who + '</span>' : '🔐 <span class="n">Connexion</span>';
    btn.title = sess ? STAT[status] || '' : 'Connexion Tim-dev : sauvegarde en ligne de ta progression';
    if (!panel.hidden) renderPanel();
  }
  var msgBox = function () { return panel.querySelector('.m'); };
  function say(t, c) { var m = msgBox(); if (m) { m.textContent = t || ''; m.className = 'm ' + (c || ''); } }
  function renderPanel() {
    if (sess) {
      panel.innerHTML = '<h4>👤 ' + esc(sess.pseudo || 'Mon compte') + '</h4><p>' + esc(sess.email || '') + '</p><p><i class="d ' + status + '" style="display:inline-block;margin-right:6px"></i>' + (STAT[status] || '') + '</p>' +
        '<button class="a" data-a="sync">↻ Sauvegarder maintenant</button><button class="a s" data-a="site">Mon compte sur Tim-dev</button><button class="a s" data-a="out">Se déconnecter</button><div class="m"></div>';
    } else {
      panel.innerHTML = '<h4>Connexion Tim-dev</h4><p>Un seul compte pour tous mes jeux : ta progression est sauvegardée en ligne.</p>' +
        '<div class="t"><button type="button" data-m="login" class="' + (mode === 'login' ? 'on' : '') + '">Connexion</button><button type="button" data-m="signup" class="' + (mode === 'signup' ? 'on' : '') + '">Créer un compte</button></div>' +
        '<form>' + (mode === 'signup' ? '<input name="pseudo" placeholder="Pseudo" maxlength="24" autocomplete="nickname">' : '') +
        '<input name="email" type="email" placeholder="E-mail" required autocomplete="email"><input name="pass" type="password" placeholder="Mot de passe (8 caractères min.)" required minlength="8" autocomplete="' + (mode === 'signup' ? 'new-password' : 'current-password') + '">' +
        '<button class="a" type="submit">' + (mode === 'signup' ? 'Créer mon compte' : 'Se connecter') + '</button></form><div class="m"></div>';
    }
    place();
  }
  function onPanel(e) {
    var t = e.target; if (!t.dataset) return;
    if (t.dataset.m) { mode = t.dataset.m; renderPanel(); }
    if (t.dataset.a === 'out') { api('/auth/v1/logout', { method: 'POST' }).catch(function () {}); saveSess(null); ready = false; setStatus('off'); panel.hidden = true; }
    if (t.dataset.a === 'site') location.href = SITE;
    if (t.dataset.a === 'sync') { ready = true; push(false, true); say('Envoi…'); }
  }
  function submitPanel(e) {
    e.preventDefault(); var el = e.target.elements, email = el.email.value.trim(), pass = el.pass.value, pseudo = el.pseudo ? el.pseudo.value.trim() : '';
    if (pseudo && (pseudo.length < 2 || pseudo.length > 24)) return say('Pseudo : 2 à 24 caractères.', 'er');
    say('Un instant…');
    var req = mode === 'signup'
      ? api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: email, password: pass, data: { pseudo: pseudo } }) }, false)
      : api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: pass }) }, false);
    req.then(function (r) {
      if (!r.ok) return say(frErr(r, 'Impossible de continuer'), 'er');
      if (r.j && r.j.access_token) {
        keepSession(r.j, pseudo);
        api('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: sess.uid, pseudo: pseudo || sess.pseudo || null }) }).catch(function () {});
        render(); initialSync();
      } else say('Compte créé ! Vérifie ta boîte mail (et les spams) pour confirmer, puis connecte-toi.', 'ok2');
    }).catch(function () { say('Réseau injoignable.', 'er'); });
  }
  function askConflict(when) {
    return new Promise(function (res) {
      if (!document.body) { document.addEventListener('DOMContentLoaded', function () { askConflict(when).then(res); }); return; }
      build();
      var d = when ? new Date(when).toLocaleString('fr-FR') : '?';
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;background:rgba(3,3,10,.8);padding:16px;font:500 14px system-ui,sans-serif;color:#f2f3ff';
      ov.innerHTML = '<div style="max-width:340px;background:#12142a;border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:20px"><h4 style="margin:0 0 8px;font-size:17px">Quelle sauvegarde garder ?</h4>' +
        '<p style="margin:6px 0;color:#9aa0c3">Ta progression de cet appareil est différente de celle enregistrée en ligne (' + esc(d) + ').</p>' +
        '<button data-c="cloud" style="width:100%;margin-top:10px;padding:10px;border:0;border-radius:9px;background:#22e4ff;font:700 14px system-ui;cursor:pointer">☁️ Prendre celle en ligne</button>' +
        '<button data-c="local" style="width:100%;margin-top:8px;padding:10px;border:1px solid rgba(255,255,255,.25);border-radius:9px;background:transparent;color:#fff;font:700 14px system-ui;cursor:pointer">📱 Garder celle de cet appareil</button></div>';
      ov.onclick = function (e) { var c = e.target.dataset && e.target.dataset.c; if (c) { ov.remove(); res(c); } };
      document.body.appendChild(ov);
    });
  }

  function start() {
    build();
    panel.addEventListener('click', onPanel); panel.addEventListener('submit', submitPanel);
    render();
  }
  loadSess();
  if (sess) initialSync();      // démarre tout de suite : la sauvegarde en ligne est appliquée avant que le jeu ne charge sa progression
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.TimAccount = { session: function () { return sess; }, saveNow: function () { ready = true; return push(false, true); }, game: GAME };
})();
