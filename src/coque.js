/* La page d'entrée du site publié (TEC-78, Glums, 2 janvier 2027 : « je ne veux qu'il y ait absolument aucun moyen pour copier
   le code de l'application »). Le programme de l'app n'est plus lisible en ligne : tools/publier.mjs le range, chiffré, dans
   p/<porte>-<version>.mm. Cette page, seule lisible, demande le code de la famille (familles.html) ou la clé GitHub (index.html),
   en tire la clé du programme, l'ouvre en mémoire, puis l'écrit à la place d'elle-même. Ensuite l'app est exactement la même.
   - la clé du programme (ECDH P-256) reste sur l'appareil : mm.familles.cle ou mm.cle, {id, k}. « Arrêter l'essai et tout
     effacer » enlève celle de la famille. Aucune n'est synchronisée ;
   - index.html : un appareil qui a déjà sa clé GitHub reçoit la clé du programme tout seul (app-cle.json, dépôt privé des
     données), une fois. Rien à retaper sur l'iPad ;
   - sans réseau : la dernière version ouverte est gardée, chiffrée, dans la réserve « mmprog » ;
   - ce que cela n'empêche pas : quelqu'un qui a un code et sait fouiller un navigateur peut en sortir le programme ; la
     marque de la famille y est (tools/marque.mjs).
   COQUE = {v, f: version des familles ?, s, n, c: portes des codes} ; écrit par tools/publier.mjs. */
(function () {
  var L = window.localStorage, S = window.crypto && crypto.subtle, F = COQUE.f, K = F ? 'mm.familles.cle' : 'mm.cle', RES = 'mmprog';
  var D = document, lang = (function () { var l = null; try { l = JSON.parse(L.getItem('devoirs.lang')); } catch (e) {} var n = String(navigator.language || '').toLowerCase(); return ['fr', 'en', 'zh'].indexOf(l) >= 0 ? l : /^zh/.test(n) ? 'zh' : /^fr/.test(n) ? 'fr' : 'en'; })();
  var tt = function (s) { var t = COQUE.t && COQUE.t[lang] && COQUE.t[lang][s]; return t || String(s).split('|')[0]; };
  var parse = function (s) { try { return JSON.parse(s); } catch (e) { return null; } };
  var octets = function (b64) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  var texte = function (b) { return new TextDecoder().decode(b); };
  var erreur = function (m) { return new Error(m); };

  /* ---------- ouvrir ---------- */
  // le programme est compressé avant d'être chiffré ; iPadOS 16.3 et avant n'ont pas DecompressionStream
  function degonfler(u) {
    if (window.DecompressionStream) return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    return Promise.resolve(inflate(u));
  }
  function inflate(d) {
    var p = 0, bb = 0, bn = 0, out = new Uint8Array(d.length * 5), o = 0;
    var bits = function (n) { while (bn < n) { bb |= d[p++] << bn; bn += 8; } var v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; };
    var place = function (n) { if (o + n > out.length) { var x = new Uint8Array(Math.max(out.length * 2, o + n)); x.set(out); out = x; } };
    var arbre = function (len) { var c = new Uint16Array(16), off = new Uint16Array(16), s = new Uint16Array(len.length), i; for (i = 0; i < len.length; i++) c[len[i]]++; c[0] = 0; for (i = 1; i < 16; i++) off[i] = off[i - 1] + c[i - 1]; for (i = 0; i < len.length; i++) if (len[i]) s[off[len[i]]++] = i; return { c: c, s: s }; };
    var lis = function (t) { var code = 0, first = 0, idx = 0; for (var l = 1; l < 16; l++) { code |= bits(1); var n = t.c[l]; if (code - n < first) return t.s[idx + code - first]; idx += n; first = (first + n) << 1; code <<= 1; } throw erreur('inflate'); };
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    var fin, t, i, n, lt, dt, len;
    do {
      fin = bits(1); t = bits(2);
      if (!t) { bb = bn = 0; n = d[p] | d[p + 1] << 8; p += 4; place(n); out.set(d.subarray(p, p + n), o); o += n; p += n; continue; }
      if (t === 1) { len = new Uint8Array(288); for (i = 0; i < 288; i++) len[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8; lt = arbre(len); dt = arbre(new Uint8Array(30).fill(5)); }
      else {
        var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; len = new Uint8Array(19);
        for (i = 0; i < hc; i++) len[O[i]] = bits(3);
        var ct = arbre(len); len = new Uint8Array(hl + hd);
        for (i = 0; i < hl + hd;) { var s = lis(ct), v = 0; if (s < 16) { len[i++] = s; continue; } if (s === 16) { v = len[i - 1]; n = 3 + bits(2); } else n = s === 17 ? 3 + bits(3) : 11 + bits(7); while (n--) len[i++] = v; }
        lt = arbre(len.subarray(0, hl)); dt = arbre(len.subarray(hl));
      }
      for (;;) {
        var y = lis(lt); if (y === 256) break;
        if (y < 256) { place(1); out[o++] = y; continue; }
        n = LB[y - 257] + bits(LX[y - 257]); var x = lis(dt), q = DB[x] + bits(DX[x]); place(n); while (n--) { out[o] = out[o - q]; o++; }
      }
    } while (!fin);
    return out.subarray(0, o);
  }
  // p/….mm : clé publique du jour (65 octets), iv (12), programme chiffré
  function dechiffrer(priv, u) {
    return Promise.all([S.importKey('pkcs8', octets(priv), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), S.importKey('raw', u.subarray(0, 65), { name: 'ECDH', namedCurve: 'P-256' }, false, [])])
      .then(function (k) { return S.deriveBits({ name: 'ECDH', public: k[1] }, k[0], 256); })
      .then(function (b) { return S.importKey('raw', b, 'HKDF', false, ['deriveKey']); })
      .then(function (k) { return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: u.slice(0, 65), info: new TextEncoder().encode('mm-programme') }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (k) { return S.decrypt({ name: 'AES-GCM', iv: u.subarray(65, 77) }, k, u.subarray(77)); })
      .then(function (b) { return degonfler(new Uint8Array(b)); }).then(texte);
  }
  var poser = function (k, v) { try { L.setItem(k, v); } catch (e) {} }; // appareil plein : l'app s'ouvre quand même, la clé sera redemandée
  var lu = function (r) { return r.arrayBuffer().then(function (b) { return new Uint8Array(b); }); };
  var reserve = function () { return window.caches ? caches.open(RES).catch(function () { return null; }) : Promise.resolve(null); };
  // la version de cette page, gardée ou du réseau ; sinon, sans réseau ou pendant une publication, la dernière ouverte
  function programme(cle) {
    var url = new URL('p/' + cle.id + '-' + COQUE.v + '.mm', location.href).href;
    return reserve().then(function (c) {
      var garde = function (u) { return c ? c.match(u).then(function (r) { return r ? lu(r).then(function (x) { return dechiffrer(cle.k, x); }) : null; }).catch(function () { return null; }) : Promise.resolve(null); };
      return garde(url).then(function (p) {
        if (p) return p;
        return fetch(url, { cache: 'no-store' }).catch(function () { throw erreur('net'); }).then(function (r) { if (!r.ok) throw erreur(r.status === 404 ? 'porte' : 'net'); return lu(r); }).then(function (x) {
          return dechiffrer(cle.k, x).catch(function () { throw erreur('porte'); }).then(function (p) {
            if (!c) return p;
            return c.put(url, new Response(x)).then(function () { return c.keys(); }).then(function (l) { return Promise.all(l.map(function (q) { return q.url !== url && c.delete(q); })); }).catch(function () {}).then(function () { return p; });
          });
        }).catch(function (e) {
          if (!c) throw e;
          return c.keys().then(function (l) { return l.reduce(function (a, q) { return a.then(function (p) { return p || garde(q.url); }); }, Promise.resolve(null)); }).then(function (p) { if (p) return p; throw e; });
        });
      });
    });
  }
  function lancer(p) {
    // l'ancienne app gardait ses fichiers en clair sur l'appareil : ils ne servent plus
    if (window.caches) caches.keys().then(function (n) { n.filter(function (x) { return /^mm-/.test(x); }).forEach(function (x) { caches.open(x).then(function (c) { c.keys().then(function (l) { l.forEach(function (q) { if (/\.js$|\/(hors-ligne|changelog|index)\.json$/.test(new URL(q.url).pathname)) c.delete(q); }); }); }); }); }).catch(function () {});
    try { sessionStorage.removeItem('mm.porte'); } catch (e) {}
    D.open(); D.write(p); D.close();
  }
  var ouvrir = function (cle) { return programme(cle).then(function (p) { lancer(p); }); };
  // une page d'entrée gardée par un relais du réseau peut demander une version déjà remplacée : une seule nouvelle demande
  function porteFermee() { try { if (sessionStorage.getItem('mm.porte')) return false; sessionStorage.setItem('mm.porte', '1'); } catch (e) { return false; } location.replace(location.pathname + '?v=' + Date.now() + location.hash); return true; }
  var ma = parse(L.getItem(K));

  /* ---------- la version des familles : un code ---------- */
  if (F) {
    /* @@ecran-du-code */
    var trouver = function (code) {
      return S.importKey('raw', new TextEncoder().encode(propre(code)), 'PBKDF2', false, ['deriveKey'])
        .then(function (k) { return S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: octets(COQUE.s), iterations: COQUE.n }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
        .then(function (k) { var essai = function (i) { if (i >= COQUE.c.length) throw erreur('code'); return S.decrypt({ name: 'AES-GCM', iv: octets(COQUE.c[i].i) }, k, octets(COQUE.c[i].k)).catch(function () { return essai(i + 1); }); }; return essai(0); })
        .then(function (b) { return JSON.parse(texte(b)); });
    };
    var moi = function () { return parse(L.getItem('mm.familles')) || {}; };
    var entrer = function (code) {
      return trouver(code).then(function (cle) {
        return programme(cle).then(function (p) {
          // le code tapé ouvre aussi le contenu des matières (familles.js) ; une progression déjà là ne bouge pas
          var m = moi(); if (propre(m.code) !== propre(code)) poser('mm.familles', JSON.stringify({ code: propre(code), h: m.h || '' }));
          poser(K, JSON.stringify(cle)); lancer(p);
        });
      });
    };
    var suite = ma && ma.k ? ouvrir(ma) : Promise.reject(erreur('porte'));
    suite.catch(function (e) {
      if (e.message === 'net') { verrou(entrer, moi().code); return; }
      if (ma && porteFermee()) return;
      verrou(entrer, moi().code);
    });
    return;
  }

  /* ---------- l'app de tous les jours : la clé GitHub, une fois (mêmes clés de stockage que sync.js) ---------- */
  var W = { fr: ['Cette app demande une clé', 'Collez la clé GitHub qu’on vous a donnée pour cette app. Il suffit de le faire une fois sur cet appareil.', 'Clé GitHub', 'Connecter', 'Ouverture…', 'Clé refusée ou expirée. Collez une nouvelle clé.', 'Cette clé n’a pas accès à cette app.', 'Connectez-vous à Internet pour l’ouvrir la première fois sur cet appareil.', 'Réessayer'],
    en: ['This app needs a key', 'Paste the GitHub key you were given for this app. You only do this once on this device.', 'GitHub key', 'Connect', 'Opening…', 'Key refused or expired. Paste a new key.', 'This key isn’t allowed on this app.', 'Connect to the internet to open it the first time on this device.', 'Try again'],
    zh: ['这个应用需要密钥', '请粘贴别人给你的这个应用的 GitHub 密钥。在本设备上只需要做一次。', 'GitHub 密钥', '连接', '正在打开…', '密钥被拒绝或已过期。请粘贴新的密钥。', '这个密钥无法打开这个应用。', '第一次在本设备上打开时，请先连接互联网。', '重试'] }[lang];
  var G = 'gsync.key', A = 'gsync.key.devoirs', O = 'gsync.off.devoirs';
  var jeton = function () { return L.getItem(O) ? '' : L.getItem(A) || L.getItem(G) || ''; };
  // la même règle que MM_ESSAI (src/index.html) : ?essai, sur un appareil sans clé, mène au dépôt de test
  var essai = L.getItem('mm.essai') === '1' || (/[?&]essai(=|&|$)/.test(location.search) && !L.getItem(A) && !L.getItem(G));
  function recevoir(j) {
    return fetch('https://api.github.com/repos/Gluminou/' + (essai ? 'devoirs-essai' : 'devoirs-data') + '/contents/app-cle.json', { cache: 'no-store', headers: { Authorization: 'Bearer ' + j, Accept: 'application/vnd.github.raw+json' } })
      .catch(function () { throw erreur('net'); }).then(function (r) { if (r.status === 401) throw erreur('cle'); if (r.status === 403 || r.status === 404) throw erreur('acces'); if (!r.ok) throw erreur('net'); return r.json(); })
      .then(function (c) { if (!c || !c.id || !c.k) throw erreur('acces'); return c; });
  }
  function demander(faute) {
    var i = { cle: 5, acces: 6, net: 7 }[faute], sans = faute === 'net' && jeton();
    D.body.innerHTML = '<form class="as-lock" autocomplete="off"><div><b>Monstres Malins</b>' + (sans ? '<h2>' + W[7] + '</h2><button>' + W[8] + '</button>' :
      '<h2>' + W[0] + '</h2><p>' + W[1] + '</p><label>' + W[2] + '<input name="k" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label><p class="e" role="alert">' + (i ? W[i] : '') + '</p><button>' + W[3] + '</button>') + '</div></form>';
    var f = D.querySelector('form'), b = f.querySelector('button');
    f.onsubmit = function (e) {
      e.preventDefault(); if (b.disabled) return; if (sans) { location.reload(); return; }
      var j = f.k.value.trim(); if (!j) { f.k.focus(); return; }
      b.disabled = true; b.textContent = W[4];
      recevoir(j).then(function (c) {
        return programme(c).then(function (p) { poser(A, j); if (!L.getItem(G)) poser(G, j); L.removeItem(O); if (essai) poser('mm.essai', '1'); poser(K, JSON.stringify(c)); lancer(p); });
      }).catch(function (x) { demander(x.message in { cle: 1, acces: 1 } ? x.message : 'net'); });
    };
  }
  (ma && ma.k ? ouvrir(ma) : Promise.reject(erreur('porte'))).catch(function (e) {
    if (e.message === 'net') { demander('net'); return; }
    if (!jeton()) { demander(); return; }
    // appareil déjà relié (l'iPad), ou clé du programme changée : elle arrive avec la clé GitHub de l'appareil
    return recevoir(jeton()).then(function (c) { return programme(c).then(function (p) { poser(K, JSON.stringify(c)); lancer(p); }); })
      .catch(function (x) { if (x.message === 'porte' && porteFermee()) return; demander(x.message === 'porte' ? 'net' : x.message); });
  });
})();
