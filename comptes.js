/* Comptes des familles : version vendue seulement (backlog BIZ-03, choix de Glums du 22/12/2026 : Supabase en Europe).
   La version de la famille (GitHub Pages) ne charge jamais ce fichier : elle garde sync.js et le dépôt privé.
   node tools/build.mjs --vente --comptes https://<projet>.supabase.co --cle <clé anon> écrit MM_COMPTES dans la page.

   - Un parent se connecte avec son e-mail : le serveur envoie un code (6 chiffres), le parent le tape ici. Pas de lien
     magique : sur l'iPad, un lien ouvrirait Safari, pas l'app installée sur l'écran d'accueil (stockage séparé).
   - Un compte = une famille. Les enfants n'ont pas de compte : leurs clés sont dans celles de la famille (PAR-02).
   - Progression : chaque clé « devoirs.… » de l'appareil est une ligne de la table kv (serveur-comptes/schema.sql).
     Les appareils demandent ce qui a changé depuis leur dernier passage. Fusion : celle de sync.js (appSyncMerge),
     clé par clé, à trois voies (dernière valeur commune, cet appareil, le serveur). Une clé retirée par l'app part
     comme v = null, et les autres appareils l'effacent.
   - Le contenu des matières (content.json) vient de la table contenu, lisible par les familles connectées.
   - Mêmes événements que sync.js (storage, appsync, appsyncstatus), donc l'app se redessine de la même façon.
   - Rien n'est fait sans MM_COMPTES.url : l'écran de connexion dit alors que la version n'est reliée à aucun serveur.
   Sans bibliothèque : l'API REST de Supabase (Auth et PostgREST) avec fetch. Testé par tools/test-comptes.mjs. */
(function (tt) {
  if (window.mmCompte || typeof MM_COMPTES === 'undefined') return;
  var CFG = MM_COMPTES, URL0 = String(CFG.url || '').replace(/\/+$/, ''), CLE = String(CFG.cle || '');
  var LS; try { LS = window.localStorage; LS.getItem('x'); } catch (e) { return; }
  var K_SES = 'mm.compte', K_ETAT = 'mm.compte.etat', K_CLASSES = 'mm.compte.classes', CONTENT = 'devoirs-content';
  var rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem, rawDel = Storage.prototype.removeItem;
  var get = function (k) { try { return rawGet.call(LS, k); } catch (e) { return null; } };
  var put = function (k, v) { try { rawSet.call(LS, k, v); } catch (e) {} };
  var del = function (k) { try { rawDel.call(LS, k); } catch (e) {} };
  var parse = function (s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tracked = function (k) { return typeof k === 'string' && k.indexOf('devoirs.') === 0; };
  var M = window.appSyncMerge; // sync.js chargé avec testOnly : seulement sa fusion

  /* ---------- état ---------- */
  var ses = parse(get(K_SES), null);           // {at, rt, exp, uid, email}
  var S = parse(get(K_ETAT), {});
  S.base = S.base || {}; S.t = S.t || {}; S.dirty = S.dirty || {};
  var saveState = function () { put(K_ETAT, JSON.stringify(S)); };
  var saveSes = function () { if (ses) put(K_SES, JSON.stringify(ses)); else del(K_SES); };
  var status = { state: 'idle', message: '' }, applying = false, busy = null, timer = 0, lastOk = 0;
  function setStatus(state, message) {
    status = { state: state, message: message || '' };
    try { window.dispatchEvent(new CustomEvent('appsyncstatus', { detail: info() })); } catch (e) {}
    paint();
  }
  function info() { return { connected: !!ses, state: status.state, pending: Object.keys(S.dirty).length, message: status.message, email: ses ? ses.email : '', last: lastOk }; }

  /* ---------- les enregistrements de l'app ---------- */
  function touched(k) {
    if (applying || !tracked(k)) return;
    S.t[k] = Date.now(); S.dirty[k] = 1; saveState(); schedule(1200);
  }
  Storage.prototype.setItem = function (k, v) {
    var mine = this === LS && tracked(String(k)), before = mine ? get(String(k)) : null;
    rawSet.apply(this, arguments);
    if (mine && before !== String(v)) touched(String(k));
  };
  Storage.prototype.removeItem = function (k) {
    var mine = this === LS && tracked(String(k)), before = mine ? get(String(k)) : null;
    rawDel.apply(this, arguments);
    if (mine && before !== null) touched(String(k));
  };

  // Ce que l'app a écrit avant que ce fichier se charge (ses scripts passent avant) part aussi. Une clé qui a disparu
  // sans que l'app l'ait retirée sous nos yeux revient (comme sync.js) : un stockage vidé ne doit pas effacer le serveur.
  if (ses && S.uid === ses.uid) {
    var snap0 = snapshot();
    Object.keys(snap0).forEach(function (k) { if (S.base[k] !== snap0[k]) { S.dirty[k] = 1; S.t[k] = S.t[k] || Date.now(); } });
    Object.keys(S.base).forEach(function (k) { if (!(k in snap0) && !S.dirty[k]) put(k, S.base[k]); });
    saveState();
  }

  /* ---------- serveur ---------- */
  function fail(kind, st, msg) { var e = new Error(msg || kind); e.kind = kind; e.status = st; return e; }
  function http(path, opt) {
    opt = opt || {};
    var h = { apikey: CLE, 'Content-Type': 'application/json' };
    if (opt.auth !== false) h.Authorization = 'Bearer ' + (ses ? ses.at : CLE);
    for (var k in opt.headers || {}) h[k] = opt.headers[k];
    return fetch(URL0 + path, { method: opt.method || 'GET', headers: h, body: opt.body == null ? undefined : JSON.stringify(opt.body), cache: 'no-store', keepalive: !!opt.keepalive })
      .catch(function () { throw fail('net'); })
      .then(function (r) {
        if (r.ok) return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
        return r.text().then(function (t) { var j = parse(t, {}); throw fail(r.status === 429 ? 'rate' : r.status === 401 || r.status === 403 ? 'auth' : 'other', r.status, j.msg || j.message || j.error_description || j.error || ''); });
      });
  }
  function fresh() { // un jeton valable, renouvelé une minute avant la fin
    if (!ses) return Promise.reject(fail('auth', 401));
    if (Date.now() < ses.exp - 60e3) return Promise.resolve();
    return http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: ses.rt } })
      .then(keepSession, function (e) { if (e.kind !== 'net') { ses = null; saveSes(); lock(); } throw e; });
  }
  function keepSession(j) {
    if (!j || !j.access_token || !j.user) throw fail('other', 0, 'session');
    ses = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000, uid: j.user.id, email: j.user.email || (ses && ses.email) || '' };
    saveSes();
  }
  // jeton refusé (expiré plus tôt que prévu) : on le renouvelle une fois, puis on réessaie
  var api = function (path, opt) { return fresh().then(function () { return http(path, opt); }).catch(function (e) {
    if (e.kind !== 'auth' || !ses || (opt && opt.retried)) throw e;
    ses.exp = 0; return fresh().then(function () { return http(path, Object.assign({ retried: true }, opt)); }); }); };

  /* ---------- une synchronisation ---------- */
  function snapshot() { var o = {}; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (tracked(k)) { var v = get(k); if (v != null) o[k] = v; } } return o; }
  function pull() {
    var rows = [], since = S.since ? new Date(new Date(S.since).getTime() - 2000).toISOString() : '';
    var page = function (off) {
      return api('/rest/v1/kv?select=k,v,t,updated_at&order=updated_at.asc,k.asc&limit=1000&offset=' + off + (since ? '&updated_at=gt.' + encodeURIComponent(since) : ''))
        .then(function (l) { rows = rows.concat(l || []); return l && l.length === 1000 ? page(off + 1000) : rows; });
    };
    return page(0).then(function (rows) {
      var changed = [], olds = {}, data = {};
      applying = true;
      try {
        rows.forEach(function (r) {
          var k = r.k; if (!tracked(k)) return;
          var b = S.base[k], l = get(k), rv = r.v == null ? undefined : r.v;
          l = l == null ? undefined : l;
          var one = function (x) { var o = {}; if (x !== undefined) o[k] = x; return o; }, tl = {}, tr = {};
          tl[k] = S.dirty[k] ? (S.t[k] || 0) : 0; tr[k] = +r.t || 0;
          var m = M.mergeStore(one(b), one(l), one(rv), tl, tr).data[k];
          if (m !== l) { olds[k] = l == null ? null : l; if (m === undefined) rawDel.call(LS, k); else rawSet.call(LS, k, m); changed.push(k); data[k] = m; }
          if (m !== rv) { S.dirty[k] = 1; S.t[k] = Math.max(S.t[k] || 0, +r.t || 0, Date.now()); } else delete S.dirty[k];
          if (m === undefined) delete S.base[k]; else S.base[k] = m;
          if (!S.since || r.updated_at > S.since) S.since = r.updated_at;
        });
      } finally { applying = false; }
      saveState();
      if (changed.length) {
        changed.forEach(function (k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, oldValue: olds[k], newValue: data[k] == null ? null : data[k], storageArea: LS, url: location.href })); } catch (e) {} });
        try { window.dispatchEvent(new CustomEvent('appsync', { detail: { keys: changed } })); } catch (e) {}
      }
      return changed;
    });
  }
  function push(keepalive) {
    var keys = Object.keys(S.dirty); if (!keys.length) return Promise.resolve();
    var chunk = keys.slice(0, keepalive ? 20 : 200), rows = chunk.map(function (k) { return { k: k, v: get(k), t: S.t[k] || Date.now() }; });
    return api('/rest/v1/kv?on_conflict=owner,k', { method: 'POST', body: rows, keepalive: keepalive, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } })
      .then(function () {
        rows.forEach(function (r) { if (get(r.k) === r.v) { delete S.dirty[r.k]; if (r.v == null) delete S.base[r.k]; else S.base[r.k] = r.v; } });
        saveState();
        if (!keepalive && Object.keys(S.dirty).length && keys.length > chunk.length) return push();
      });
  }
  function content() { // le contenu des matières : la page se recharge quand il arrive ou change
    var known = get(CONTENT) != null && S.contenuAt ? '&updated_at=gt.' + encodeURIComponent(S.contenuAt) : '';
    return api('/rest/v1/contenu?id=eq.' + CONTENT + '&select=v,updated_at' + known).then(function (l) {
      var r = l && l[0]; if (!r) return false;
      S.contenuAt = r.updated_at; saveState();
      if (r.v === get(CONTENT)) return false;
      put(CONTENT, r.v); return true;
    });
  }
  /* ---------- BIZ-21 : compte archivé après 2 ans sans connexion (choix de Glums du 27/12/2026), achats de la famille ---------- */
  // à la première synchronisation de la page, le serveur remet en place une progression archivée ; une erreur autre que
  // le réseau ne bloque pas la synchronisation (serveur pas encore mis à jour)
  var revived = false, gotClasses = false;
  function reveil() {
    if (revived) return Promise.resolve();
    return api('/rest/v1/rpc/reactiver_mon_compte', { method: 'POST', body: {} }).then(function () { revived = true; }, function (e) { if (e.kind === 'net') throw e; revived = true; });
  }
  // les classes ouvertes par les achats de la famille (un achat vaut pour tous ses enfants), gardées sur l'appareil
  function achats() {
    return api('/rest/v1/rpc/mes_classes', { method: 'POST', body: {} }).then(function (l) { l = Array.isArray(l) ? l : []; put(K_CLASSES, JSON.stringify(l)); gotClasses = true; return l; });
  }
  function classes() { return parse(get(K_CLASSES), []); }

  function sync(opt) {
    opt = opt || {};
    if (!URL0 || !ses) return Promise.resolve(info());
    if (busy) { if (opt.again !== false) busy.then(function () { schedule(200); }); return busy; }
    clearTimeout(timer);
    setStatus('busy');
    busy = (opt.keepalive ? push(true) : reveil().then(pull).then(function () { return push(); }).then(content).then(function (got) {
      if (got) { setTimeout(function () { location.reload(); }, 50); }
    })).then(function () { lastOk = Date.now(); setStatus('ok'); hideLock(); if (!gotClasses) achats().catch(function () {}); }, function (e) {
      setStatus('err', e.kind === 'net' ? tt('Hors ligne. Les changements partiront au retour du réseau.') : e.kind === 'rate' ? tt('Le serveur demande de patienter un peu.') : tt('Erreur du serveur {s}.', { s: e.status || '' }));
      if (!get(CONTENT)) lock();
    }).then(function () { busy = null; return info(); });
    return busy;
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(function () { sync(); }, ms); }

  /* ---------- l'écran de connexion (rien d'autre n'est utilisable tant qu'il est là) ---------- */
  var form = { step: 'mail', email: '', msg: '', at: 0 }, card = null;
  var CSS = '#mmlock{position:fixed;inset:0;z-index:2147483000;background:#FBF7EF;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;font:17px/1.45 Nunito,system-ui,sans-serif;color:#2A2340}' +
    '#mmlock .c{max-width:420px;width:100%;background:#fff;border-radius:22px;padding:26px 22px;box-shadow:0 10px 40px rgba(42,35,64,.15)}' +
    '#mmlock h1{font:700 26px/1.2 Fredoka,system-ui,sans-serif;margin:0 0 10px;text-align:center}#mmlock p{margin:8px 0}' +
    '#mmlock input[type=email],#mmlock input[inputmode]{width:100%;box-sizing:border-box;font:inherit;font-size:19px;padding:12px 14px;border:2px solid #D9D2C2;border-radius:14px;margin:8px 0}' +
    '#mmlock input[inputmode]{letter-spacing:.3em;text-align:center}#mmlock label.ok{display:flex;gap:10px;align-items:flex-start;font-size:15px;margin:10px 0}#mmlock label.ok input{width:22px;height:22px;flex:none;margin-top:2px}' +
    '#mmlock button{width:100%;min-height:50px;border:0;border-radius:16px;background:#6C4BD8;color:#fff;font:700 18px Fredoka,system-ui,sans-serif;margin-top:10px;cursor:pointer}#mmlock button:disabled{opacity:.5}' +
    '#mmlock .lnk{background:none;color:#6C4BD8;font:600 15px Nunito,system-ui,sans-serif;min-height:40px}#mmlock .msg{color:#B3261E;font-weight:700;min-height:1.2em}#mmlock small{color:#6B6078}';
  function lock() {
    if (!document.body) { document.addEventListener('DOMContentLoaded', lock); return; }
    if (!card) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      card = document.createElement('div'); card.id = 'mmlock'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
      document.body.appendChild(card);
    }
    card.hidden = false; drawLock();
  }
  function hideLock() { if (card && ses && get(CONTENT) != null) card.hidden = true; }
  function drawLock() {
    if (!card) return;
    var name = tt("Monstres Malins|nom de l'app"), f = form;
    if (!URL0) { card.innerHTML = '<div class="c"><h1>' + esc(name) + '</h1><p>' + esc(tt("Cette version n'est pas encore reliée à son serveur.")) + '</p></div>'; return; }
    if (ses) { card.innerHTML = '<div class="c"><h1>' + esc(name) + '</h1><p>' + esc(status.state === 'err' ? status.message : tt('Ouverture…')) + '</p>' +
      (status.state === 'err' ? '<button id="mmre">' + esc(tt('Réessayer')) + '</button>' : '') + '</div>';
      var re = card.querySelector('#mmre'); if (re) re.onclick = function () { sync(); drawLock(); };
      return; }
    var pol = CFG.confidentialite ? ' <a href="' + esc(CFG.confidentialite) + '" target="_blank" rel="noopener">' + esc(tt('Lire la politique de confidentialité')) + '</a>' : '';
    if (f.step === 'mail') {
      card.innerHTML = '<div class="c"><h1>' + esc(name) + '</h1><p>' + esc(tt("Pour commencer, un parent se connecte avec son adresse e-mail. Nous y envoyons un code, sans mot de passe à retenir.")) + '</p>' +
        '<input type="email" id="mmmail" autocomplete="email" placeholder="' + esc(tt('Adresse e-mail du parent')) + '" value="' + esc(f.email) + '">' +
        '<label class="ok"><input type="checkbox" id="mmok"><span>' + esc(tt("Je suis le parent ou le tuteur de l'enfant, et j'accepte la politique de confidentialité.")) + pol + '</span></label>' +
        '<p class="msg" role="alert">' + esc(f.msg) + '</p><button id="mmsend">' + esc(tt('Recevoir le code')) + '</button>' +
        '<p><small>' + esc(tt("Nous gardons seulement cette adresse et la progression du jeu. Le prénom de l'enfant peut être un pseudonyme.")) + '</small></p></div>';
      var go = function () {
        var m = card.querySelector('#mmmail').value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { f.msg = tt('Cette adresse e-mail ne semble pas complète.'); f.email = m; drawLock(); return; }
        if (!card.querySelector('#mmok').checked) { f.msg = tt("Cochez la case pour continuer."); f.email = m; drawLock(); return; }
        var b = card.querySelector('#mmsend'); b.disabled = true; b.textContent = tt('Envoi…');
        envoyerCode(m).then(function () { f.email = m; f.step = 'code'; f.msg = ''; f.at = Date.now(); drawLock(); },
          function (e) { f.email = m; f.msg = e.kind === 'rate' ? tt('Trop de demandes : réessayez dans une minute.') : e.kind === 'net' ? tt('Pas de réseau. Vérifiez la connexion.') : tt('Erreur du serveur {s}.', { s: e.status || '' }); drawLock(); });
      };
      card.querySelector('#mmsend').onclick = go;
      card.querySelector('#mmmail').onkeydown = function (e) { if (e.key === 'Enter') go(); };
      return;
    }
    card.innerHTML = '<div class="c"><h1>' + esc(name) + '</h1><p>' + esc(tt('Nous avons envoyé un code à {m}. Tapez-le ici.', { m: f.email })) + '</p>' +
      '<input id="mmcode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456">' +
      '<p class="msg" role="alert">' + esc(f.msg) + '</p><button id="mmok2">' + esc(tt('Valider')) + '</button>' +
      '<button class="lnk" id="mmagain">' + esc(tt('Renvoyer le code')) + '</button><button class="lnk" id="mmback">' + esc(tt("Changer d'adresse")) + '</button></div>';
    var code = card.querySelector('#mmcode'), ok = function () {
      var c = code.value.replace(/\D/g, ''); if (c.length < 6) { f.msg = tt('Le code a 6 chiffres.'); drawLock(); return; }
      var b = card.querySelector('#mmok2'); b.disabled = true; b.textContent = tt('Vérification…');
      verifier(f.email, c).then(function () { f.msg = ''; drawLock(); },
        function (e) { f.msg = e.kind === 'net' ? tt('Pas de réseau. Vérifiez la connexion.') : e.kind === 'rate' ? tt('Trop de demandes : réessayez dans une minute.') : tt('Code refusé ou expiré.'); drawLock(); });
    };
    card.querySelector('#mmok2').onclick = ok;
    code.onkeydown = function (e) { if (e.key === 'Enter') ok(); };
    code.focus();
    card.querySelector('#mmback').onclick = function () { f.step = 'mail'; f.msg = ''; drawLock(); };
    card.querySelector('#mmagain').onclick = function () {
      if (Date.now() - f.at < 60e3) { f.msg = tt('Attendez une minute avant de redemander un code.'); drawLock(); return; }
      envoyerCode(f.email).then(function () { f.at = Date.now(); f.msg = tt('Nouveau code envoyé.'); drawLock(); }, function () { f.msg = tt('Trop de demandes : réessayez dans une minute.'); drawLock(); });
    };
  }

  /* ---------- connexion, déconnexion, suppression ---------- */
  function envoyerCode(email) { return http('/auth/v1/otp', { method: 'POST', auth: false, body: { email: email, create_user: true } }); }
  function verifier(email, code) {
    return http('/auth/v1/verify', { method: 'POST', auth: false, body: { type: 'email', email: email, token: code } }).then(function (j) {
      keepSession(j);
      // une autre famille s'était connectée sur cet appareil : sa progression ne se mélange pas à celle-ci
      if (S.uid && S.uid !== ses.uid) { effacerIci(); }
      S.uid = ses.uid; saveState();
      return sync();
    });
  }
  function effacerIci() { // retire de cet appareil la progression, le contenu et l'état de synchronisation
    var keys = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (tracked(k) || k === CONTENT || (k && k.indexOf('devoirs-local.') === 0)) keys.push(k); }
    applying = true; try { keys.forEach(del); } finally { applying = false; }
    S = { base: {}, t: {}, dirty: {} }; saveState(); del(K_CLASSES);
  }
  function deconnecter() {
    var out = function () { ses = null; saveSes(); effacerIci(); del(K_ETAT); location.replace(location.pathname); };
    return (Object.keys(S.dirty).length ? sync() : Promise.resolve())
      .then(function () { return http('/auth/v1/logout', { method: 'POST' }).catch(function () {}); })
      .then(out, out);
  }
  function supprimer() {
    return api('/rest/v1/rpc/supprimer_mon_compte', { method: 'POST', body: {} }).then(function () { ses = null; saveSes(); effacerIci(); del(K_ETAT); location.replace(location.pathname); });
  }

  /* ---------- sauvegardes (Espace parents, et avant de retirer un enfant : 22-matieres-et-sauvegardes.js) ---------- */
  function bkTime(n) { var m = String(n).match(/^(\d{4})-(\d\d)-(\d\d)-(\d\d)(\d\d)(\d\d)?/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : 0; }
  var bk = {
    list: function () { return api('/rest/v1/sauvegardes?select=nom&order=nom.desc&limit=30').then(function (l) { return (l || []).map(function (r) { return { name: r.nom, path: r.nom, t: bkTime(r.nom) }; }); }); },
    save: function (name, text) { return api('/rest/v1/sauvegardes', { method: 'POST', body: { nom: name, v: text }, headers: { Prefer: 'return=minimal' } }); },
    read: function (name) { return api('/rest/v1/sauvegardes?select=v&nom=eq.' + encodeURIComponent(name)).then(function (l) { var f = l && l[0] && parse(l[0].v, null); if (!f || !f.data) throw new Error(tt('Sauvegarde introuvable.')); return f; }); }
  };

  /* ---------- Espace parents › Compte ---------- */
  function ecran(el) {
    var i = info(), when = i.last ? new Date(i.last).toLocaleTimeString(document.documentElement.lang || undefined, { hour: '2-digit', minute: '2-digit' }) : '';
    el.innerHTML = '<p class="note" style="text-align:left">' + esc(tt('Connecté avec {m}.', { m: i.email })) + '<br>' +
      esc(i.state === 'err' ? i.message : i.pending ? tt('Changements en attente d’envoi.') : when ? tt('Synchronisé à {h}.', { h: when }) : tt('Pas encore synchronisé.')) + '</p>' +
      '<div class="row"><button class="btn" id="mcsync">🔄 ' + esc(tt('Synchroniser maintenant')) + '</button></div>' +
      '<p class="note" style="text-align:left" id="mcbuy">' + esc(classes().length ? tt('Classes achetées : {c}.', { c: classes().join(', ') }) : tt('Aucun achat pour l’instant.')) + '<br>' +
      esc(tt('Un achat vaut pour toute la famille, sur chaque appareil connecté à ce compte.')) + '</p>' +
      '<div class="row"><button class="btn" id="mcbuyget">' + esc(tt('Retrouver mes achats')) + '</button></div>' +
      '<div class="row"><button class="btn" id="mcout">🚪 ' + esc(tt('Se déconnecter de cet appareil')) + '</button></div>' +
      '<p class="note" style="text-align:left">' + esc(tt('Supprimer le compte efface pour toujours la progression de tous les enfants, sur le serveur et sur cet appareil.')) + '</p>' +
      '<div class="row"><button class="btn del" id="mcdel">🗑️ ' + esc(tt('Supprimer le compte')) + '</button></div><p class="msg" id="mcmsg" role="alert"></p>';
    var q = function (s) { return el.querySelector(s); }, say = function (m) { q('#mcmsg').textContent = m; };
    q('#mcsync').onclick = function () { sync().then(function () { ecran(el); }); };
    q('#mcbuyget').onclick = function () { q('#mcbuyget').disabled = true; achats().then(function () { ecran(el); }, function (e) { q('#mcbuyget').disabled = false; say(e.kind === 'net' ? tt('Pas de réseau. Vérifiez la connexion.') : tt('Erreur du serveur {s}.', { s: e.status || '' })); }); };
    var o = false; q('#mcout').onclick = function () { if (!o) { o = true; q('#mcout').textContent = tt('Toucher encore pour se déconnecter'); return; } q('#mcout').disabled = true; deconnecter(); };
    var d = 0; q('#mcdel').onclick = function () {
      if (d === 0) { d = 1; q('#mcdel').textContent = tt('Toucher encore : tout sera effacé'); return; }
      q('#mcdel').disabled = true; supprimer().catch(function (e) { q('#mcdel').disabled = false; say(e.kind === 'net' ? tt('Pas de réseau. Vérifiez la connexion.') : tt('Erreur du serveur {s}.', { s: e.status || '' })); });
    };
  }
  function paint() { var l = document.querySelectorAll('[data-mc-line]'); for (var j = 0; j < l.length; j++) l[j].textContent = info().email; }

  window.mmCompte = { sync: sync, status: info, connecte: function () { return !!ses; }, ecran: ecran, deconnecter: deconnecter, supprimer: supprimer,
    bkList: bk.list, bkSave: bk.save, bkRead: bk.read, classes: classes, achats: achats };
  var prev = window.beforeAppUpdate; // updates.js attend ceci avant de recharger dans une nouvelle version
  window.beforeAppUpdate = function () { return Promise.resolve(typeof prev === 'function' ? prev() : 0).then(function () { return Object.keys(S.dirty).length ? sync() : 0; }); };

  if (!ses || get(CONTENT) == null) lock();
  if (ses) sync();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') sync();
    else if (Object.keys(S.dirty).length && ses && !busy) sync({ keepalive: true });
  });
  window.addEventListener('online', function () { sync(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
  setInterval(function () { if (document.visibilityState === 'visible') sync({ again: false }); }, 30000);
})((function () {
  // L'écran de connexion passe avant le choix de la langue du premier lancement : sans langue choisie, celle de
  // l'appareil (français, anglais ou mandarin ; anglais pour les autres). Traductions : i18n.js, comme tt().
  var L = null; try { L = JSON.parse(localStorage.getItem('devoirs.lang')); } catch (e) {}
  var nav = String(navigator.language || '').toLowerCase();
  if (['fr', 'en', 'zh'].indexOf(L) < 0) L = /^zh/.test(nav) ? 'zh' : /^fr/.test(nav) ? 'fr' : 'en';
  return function (s, v) {
    var d = L !== 'fr' && window.I18N && window.I18N[L], k = String(s), t = d && typeof d[k] === 'string' && d[k] ? d[k] : k.split('|')[0];
    return t.replace(/\{(\w+)\}/g, function (m, x) { return v && x in v ? v[x] : m; });
  };
})());
