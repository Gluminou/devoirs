/* Version d'essai pour les familles (backlog TEC-54, Glums, 26 décembre 2026) : familles.html seulement.
   L'app de tous les jours (index.html) ne charge jamais ce fichier. Une famille n'a ni clé GitHub ni compte :
   - elle ouvre familles.html, l'installe, puis tape un code court. Le contenu des matières est dans familles.json, chiffré
     (AES-GCM) ; chaque code en ouvre la clé (PBKDF2). tools/familles.mjs écrit ce fichier ; les codes restent dans le dépôt
     privé devoirs-data (familles-codes.json). Le contenu n'a ni le prénom de l'enfant de la famille, ni les listes de sa classe ;
   - la progression reste dans ce navigateur (localStorage), jamais envoyée ; la seule adresse extérieure est celle où un parent envoie un bug (bugs.js, BIZ-60) ;
   - « Copie de la progression » (Espace parents › Réglages) : enregistrer un fichier, le reprendre, tout effacer. Les
     sauvegardes automatiques de l'app (window.mmCompte, même contrat que comptes.js) restent aussi ici, les 3 dernières ;
   - index.html et familles.html partagent le stockage du navigateur : voir les deux gardes en tête de src/index.html.
     mm.familles {code, h} est la marque : h est l'empreinte du contenu reçu, comparée à MM_FAMILLES.h de la page.
   Un code retiré n'ouvre plus rien de nouveau, mais une famille déjà entrée garde son jeu.
   Vérifié par tools/check-familles.mjs.
   TEC-78 (Glums, 2 janvier 2027) : sur le site, le programme lui-même est chiffré (tools/publier.mjs). Le code est alors demandé
   par la page d'entrée (src/coque.js), qui reprend d'ici l'écran du code : les passages entre « @coque » et « @fin ». */
(function (tt) {
  if (typeof MM_FAMILLES === 'undefined' || window.mmCompte) return;
  var K = 'mm.familles', K_BK = 'mm.familles.bk', CONTENT = 'devoirs-content', L = window.localStorage;
  var parse = function (s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  /* @coque */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var installee = function () { return !!navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); };
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // TEC-59 : sur un ordinateur, écran tactile compris, on joue dans la page : rien à installer, et une copie se range en fichier
  var pc = !ios && /Windows NT|Macintosh|CrOS|X11|Linux x86_64/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
  // le code se tape comme on veut : minuscules, espaces et tirets ne comptent pas
  var propre = function (c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  /* @fin */
  var moi = function () { return parse(L.getItem(K), null); };
  var ouvert = function () { return !!moi() && L.getItem(CONTENT) != null; };

  /* ---------- le contenu chiffré ---------- */
  var octets = function (b64) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  function lire(code) { // -> le texte du contenu ; erreur 'code' (refusé) ou 'net'
    var S = window.crypto && crypto.subtle;
    return fetch('familles.json?v=' + encodeURIComponent(MM_FAMILLES.h)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { throw new Error('net'); }).then(function (f) {
      return S.importKey('raw', new TextEncoder().encode(propre(code)), 'PBKDF2', false, ['deriveKey'])
        .then(function (k) { return S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: octets(f.s), iterations: f.n }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
        .then(function (k) {
          var essai = function (i) {
            if (i >= f.c.length) throw new Error('code');
            return S.decrypt({ name: 'AES-GCM', iv: octets(f.c[i].i) }, k, octets(f.c[i].k)).catch(function () { return essai(i + 1); });
          };
          return essai(0);
        })
        .then(function (brut) { return S.importKey('raw', brut, 'AES-GCM', false, ['decrypt']); })
        .then(function (k) { return S.decrypt({ name: 'AES-GCM', iv: octets(f.d.i) }, k, octets(f.d.x)); })
        .then(function (t) { return { texte: new TextDecoder().decode(t), h: f.h }; });
    });
  }
  function garder(code, r) { L.setItem(K, JSON.stringify({ code: propre(code), h: r.h })); L.setItem(CONTENT, r.texte); }

  /* ---------- l'écran du code : rien d'autre n'est utilisable tant qu'il est là ---------- */
  /* TEC-60 (Glums, 28/12) : cet écran suit la direction artistique, dans l'habillage des pages d'installation envoyées aux
     familles : le château du jeu, le titre en autocollant, Gribouille et un monstre, une carte blanche à onglet jaune. Tout
     vient de art/, rien n'est chargé d'ailleurs. Fenêtre large : la scène à gauche, la carte à droite, sans descendre. */
  /* @coque */
  var CSS = '#mmfam{--p:#2B1E3F;position:fixed;inset:0;z-index:2147483000;background:#7C4DDB;color:#1F2A44;overflow:auto;font:600 17px/1.4 var(--body,system-ui,sans-serif)}#mmfam *{box-sizing:border-box}' +
    '#mmfam .p{min-height:100%;display:flex;flex-direction:column}' +
    '#mmfam .s{position:relative;flex:1 0 auto;min-height:clamp(230px,36vh,470px);background:#9FDCF7 url(art/decor/maths-3.webp) 50% 62%/cover;overflow:hidden}' +
    '#mmfam h1{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 16px);margin:0;text-align:center;font:700 clamp(40px,11.5vw,84px)/1 var(--display,system-ui);color:#FDE047;-webkit-text-stroke:.16em var(--p);paint-order:stroke fill;filter:drop-shadow(0 4px 0 var(--p))}' +
    '#mmfam h1 i{display:inline-block;font-style:normal;transform:rotate(var(--r,0deg)) translateY(var(--y,0))}#mmfam h1 i:nth-child(odd){--r:-3deg;--y:3px}#mmfam h1 i:nth-child(even){--r:3deg;--y:-2px}#mmfam h1 span{white-space:nowrap}' +
    '#mmfam .g,#mmfam .o{position:absolute;bottom:14px;height:min(58%,46vw,400px);width:auto}#mmfam .g{left:max(4%,calc(50% - 330px))}#mmfam .o{right:max(5%,calc(50% - 320px));height:min(48%,38vw,330px)}' +
    '#mmfam .s svg{position:absolute;left:0;bottom:-1px;width:100%;height:34px}' +
    '#mmfam .d{flex:none;padding:14px 16px calc(26px + env(safe-area-inset-bottom,0px))}' +
    '#mmfam .c{position:relative;max-width:560px;margin:14px auto 0;background:#fff;border:4px solid var(--p);border-bottom-width:10px;border-radius:28px;padding:34px 20px 16px;text-align:center}' +
    '#mmfam .c+.c{margin-top:34px}#mmfam h2{position:absolute;left:18px;top:-22px;margin:0;background:#FDE047;border:4px solid var(--p);border-bottom-width:7px;border-radius:18px;padding:5px 16px;font:600 21px/1.15 var(--display,system-ui);color:var(--p)}#mmfam h2 label{cursor:inherit}' +
    '#mmfam ol{list-style:none;counter-reset:n;text-align:left;margin:0;padding:0}#mmfam li{counter-increment:n;position:relative;padding:9px 0 9px 50px;min-height:52px}#mmfam li+li{border-top:2px dotted #D7DCEB}' +
    '#mmfam li:before{content:counter(n);position:absolute;left:0;top:9px;width:36px;height:36px;box-sizing:border-box;display:grid;place-items:center;border-radius:50%;border:3px solid var(--p);color:#fff;font:600 19px/1 var(--display,system-ui);background:#C93A34}#mmfam li:nth-child(2):before{background:#2B5CC8}#mmfam li:nth-child(3):before{background:#2E9E62}#mmfam li svg{width:22px;height:22px;vertical-align:-4px}' +
    '#mmfam input{width:100%;font:600 30px/1.2 var(--display,system-ui);letter-spacing:.12em;text-align:center;text-transform:uppercase;padding:12px;border:3px solid #C9D2E6;border-radius:18px;background:#F2F5FC;color:#1F2A44}#mmfam input::placeholder{color:#8A93AD}#mmfam input:focus{outline:0;border-color:#2B5CC8}' +
    '#mmfam button{width:100%;min-height:62px;margin-top:12px;border:3px solid var(--p);border-bottom-width:7px;border-radius:20px;background:#2B5CC8;color:#fff;font:600 24px var(--display,system-ui);cursor:pointer}#mmfam button:active{transform:translateY(2px)}#mmfam button:disabled{opacity:.6}' +
    '#mmfam .m{margin:10px 0 0;font-weight:800;color:#B3261E}#mmfam .m:empty{display:none}#mmfam small{display:block;margin-top:10px;font-size:15px;color:#5E6886}' +
    '@media(min-width:900px) and (orientation:landscape){#mmfam .p{flex-direction:row}#mmfam .s{flex:1 1 56%;min-height:100vh;background-position:50% 40%}#mmfam .s svg{display:none}#mmfam .s{border-right:5px solid var(--p)}' +
      '#mmfam h1{top:5vh;font-size:clamp(52px,min(9vw,16vh),124px)}#mmfam h1 span{display:block}#mmfam .g,#mmfam .o{bottom:3vh;height:min(44%,23vw)}#mmfam .g{left:7%}#mmfam .o{right:8%;height:min(36%,19vw)}#mmfam .d{flex:0 0 clamp(400px,42%,600px);display:flex;flex-direction:column;justify-content:center;padding:24px}#mmfam .c{width:100%;margin-inline:auto}}';
  var PARTAGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  // ouvre(code) -> promesse ; erreur 'code' (refusé), 'net', ou autre. deja : un code déjà tapé, essayé tout de suite.
  function verrou(ouvre, deja) {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'mmfam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    // sur l'iPad, l'app installée a son propre stockage : ce qui est tapé dans Safari n'y arrive pas, donc on installe d'abord
    var pas = installee() || pc ? '' : '<section class="c"><h2>' + esc(tt("D'abord, installez l'app")) + '</h2><ol>' + (ios
      ? '<li>' + esc(tt('Dans Safari, touchez le bouton Partager')) + ' ' + PARTAGE + ' ' + esc(tt("(parfois rangé dans le menu à côté de l'adresse)")) + '</li><li>' + esc(tt("Choisissez « Sur l'écran d'accueil », puis « Ajouter »")) + '</li>'
      : '<li>' + esc(tt('Dans Chrome, ouvrez le menu ⋮ en haut à droite')) + '</li><li>' + esc(tt("Choisissez « Installer et créer un raccourci », puis « Installer » (ou « Ajouter à l'écran d'accueil »)")) + '</li>') +
      '<li>' + esc(tt("Ouvrez Monstres Malins depuis sa nouvelle icône, puis tapez votre code")) + '</li></ol></section>';
    pas = pas.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»'); // un guillemet ne reste pas seul en bout de ligne
    var titre = tt("Monstres Malins|nom de l'app").split(' ').map(function (m) { return '<span>' + Array.from(m).map(function (l) { return '<i>' + esc(l) + '</i>'; }).join('') + '</span>'; }).join(' ');
    el.innerHTML = '<div class="p"><div class="s"><h1 aria-label="' + esc(tt("Monstres Malins|nom de l'app")) + '">' + titre + '</h1><img class="g" src="art/guide/wave.webp" alt=""><img class="o" src="art/mon/science-1.webp" alt="">' +
      '<svg viewBox="0 0 1080 70" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 34Q130 4 270 26T540 30T810 24T1090 32V90H-10z" fill="#7C4DDB" stroke="#2B1E3F" stroke-width="8"/></svg></div><div class="d">' + pas +
      '<form class="c" autocomplete="off"><h2><label for="mmcode">' + esc(tt('Votre code')) + '</label></h2><input id="mmcode" maxlength="12" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX">' +
      '<button>' + esc(tt('Entrer')) + '</button><p class="m" role="alert"></p><small>' + esc(tt("La progression reste sur cet appareil. Rien n'est envoyé sans l'accord d'un parent.")) + '</small></form></div></div>';
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    var f = el.querySelector('form'), i = el.querySelector('input'), b = el.querySelector('button'), m = el.querySelector('.m');
    f.onsubmit = function (e) {
      e.preventDefault(); if (b.disabled) return;
      if (!propre(i.value)) { m.textContent = tt('Tapez le code reçu avec le lien.'); return; }
      b.disabled = true; b.textContent = tt('Ouverture…'); m.textContent = '';
      ouvre(i.value).catch(function (x) {
        b.disabled = false; b.textContent = tt('Entrer');
        m.textContent = x && x.message === 'code' ? tt("Ce code n'est pas le bon. Vérifiez chaque lettre.") : x && x.message === 'net' ? tt('Pas de réseau. Connectez-vous à Internet, puis réessayez.') : tt("L'app n'a pas pu s'ouvrir sur cet appareil.");
      });
    };
    if (deja) { i.value = deja; f.onsubmit({ preventDefault: function () {} }); }
  }
  /* @fin */
  function entrer(code) {
    return lire(code).then(function (r) {
      garder(code, r);
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (x) {}
      location.replace(location.pathname);
    }).catch(function (x) { if (x && x.name === 'QuotaExceededError') { L.removeItem(K); L.removeItem(CONTENT); } throw x; });
  }

  /* ---------- sauvegardes : sur cet appareil, et une copie dans un fichier ---------- */
  var GARDEES = 3, fichier = null;
  /* TEC-69 (ChatGPT MM1-02, 31/12) : deux sauvegardes de la même seconde portaient le même nom, et trois pressions sur
     « Sauvegarder maintenant » effaçaient toutes les autres, la sauvegarde de secours comprise. Le nom reçoit un numéro
     s'il est déjà pris, et la plus récente de chaque sorte (automatique, avant une restauration, avant de retirer un
     enfant) est gardée en plus des trois dernières. */
  function bkSorte(nom) { return String(nom).replace(/^\d{4}-\d\d-\d\d-\d{4}(\d\d)?-?/, '').replace(/(-\d+)?\.json$/, ''); }
  function bkSave(nom, corps) {
    var l = parse(L.getItem(K_BK), []), pris = function (n) { return l.some(function (y) { return y.name === n; }); };
    for (var i = 2; pris(nom); i++) nom = nom.replace(/(-\d+)?\.json$/, '-' + i + '.json');
    l.unshift({ name: nom, body: corps });
    var garder = function (l) { var vu = {}; return l.filter(function (y, j) { var s = bkSorte(y.name), ok = j < GARDEES || (s !== 'manuel' && !vu[s]); vu[s] = 1; return ok; }); };
    l = garder(l);
    for (;;) { try { L.setItem(K_BK, JSON.stringify(l)); return Promise.resolve(nom); } catch (e) { if (l.length < 2) return Promise.reject(new Error(tt("Il n'y a plus de place sur cet appareil."))); l.pop(); } }
  }
  function bkRead(chemin) {
    var x = chemin === 'fichier' ? fichier : parse((parse(L.getItem(K_BK), []).find(function (y) { return y.name === chemin; }) || {}).body, null);
    if (!(x && x.app === 'devoirs' && x.data && typeof x.data === 'object')) return Promise.reject(new Error(tt("Ce fichier n'est pas une copie de Monstres Malins.")));
    return Promise.resolve(x); // TEC-66 : bkRead de l'app (22-matieres-et-sauvegardes.js) refuse ensuite une copie vide ou abîmée
  }
  // TEC-55 : le journal d'usage (écrans, combats quittés, temps de réponse, erreurs ; ni nom ni texte tapé, voir TRACK dans
  // 01-socle.js) part dans le même fichier, pour le bilan de l'essai. « Reprendre une copie » ne lit que data : il n'y revient pas.
  function copie() { // un .txt : tous les appareils acceptent de le partager et de le ranger
    var j = new Date(), txt = JSON.stringify({ v: 1, app: 'devoirs', at: j.toISOString(), why: 'copie', release: typeof APP_RELEASE !== 'undefined' ? APP_RELEASE : '', data: bkSnap(), journal: parse(L.getItem('devoirs-local.track'), []) });
    var nom = 'monstres-malins-' + j.toISOString().slice(0, 10) + '.txt', f = null;
    try { f = new File([txt], nom, { type: 'text/plain' }); } catch (e) {}
    if (!pc && f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] });
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
    a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    return Promise.resolve();
  }
  function effacer() {
    var d = []; for (var i = 0; i < L.length; i++) { var k = L.key(i); if (/^(devoirs[.-]|mm\.familles)/.test(k)) d.push(k); }
    d.forEach(function (k) { L.removeItem(k); }); try { sessionStorage.clear(); } catch (e) {}
    (window.mmBugsEffacer ? window.mmBugsEffacer() : Promise.resolve()).then(function () { location.replace(location.pathname); }); // BIZ-60 : les photos de bugs aussi
  }
  function ecran(el) {
    el.innerHTML = '<p class="note" style="text-align:left;margin:0">' + esc(tt("La progression est seulement sur cet appareil. Si l'app est supprimée, elle est perdue : gardez une copie de temps en temps.")) + '</p>' +
      '<p class="note" style="text-align:left;margin:0">' + esc(tt("La copie contient le surnom, la progression et l'usage du jeu : écrans ouverts, temps de réponse, bugs. Vous seul décidez de l'envoyer.")) + '</p>' +
      '<div class="row"><button class="btn big main" id="fmsave">💾 ' + esc(tt('Enregistrer une copie')) + '</button></div>' +
      '<div class="row"><label class="btn">↩️ ' + esc(tt('Reprendre une copie')) + '<input type="file" id="fmfile" hidden></label></div>' +
      '<div class="fb" id="fmfb" role="alert"></div>' +
      '<div class="row"><button class="btn" id="fmbk">' + esc(tt('Sauvegardes automatiques')) + '</button></div>' +
      '<div class="row" style="margin-top:28px"><button class="btn del" id="fmdel">🗑️ ' + esc(tt("Arrêter l'essai et tout effacer")) + '</button></div>';
    var q = function (s) { return el.querySelector(s); }, dit = function (ok, t) { q('#fmfb').innerHTML = '<div class="say ' + (ok ? 'ok' : 'no') + '">' + esc(t) + '</div>'; };
    q('#fmbk').onclick = function () { location.hash = '#sauvegardes'; };
    q('#fmsave').onclick = function () { copie().then(function () { dit(true, pc ? tt('Copie enregistrée dans le dossier Téléchargements.') : tt('Copie enregistrée.')); }, function (e) { if (!e || e.name !== 'AbortError') dit(false, tt("La copie n'a pas pu être enregistrée.")); }); };
    q('#fmfile').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = ''; if (!f) return;
      f.text().then(function (t) { fichier = parse(t, null); return window.bkRead ? window.bkRead('fichier') : bkRead('fichier'); }).then(function (x) {
        q('#fmfb').innerHTML = '<div class="say">' + bkSummary(x.data) + '</div><div class="row"><button class="btn del" id="fmok">' + esc(tt('Remplacer la progression de cet appareil')) + '</button></div>';
        q('#fmok').onclick = function () { q('#fmok').disabled = true; bkRestore('fichier').catch(function (y) { dit(false, y.message); }); };
      }).catch(function (x) { dit(false, x.message); });
    };
    var sur = false; q('#fmdel').onclick = function () { if (!sur) { sur = true; q('#fmdel').textContent = tt('Toucher encore : tout sera effacé'); return; } effacer(); };
  }

  window.mmCompte = { local: true, connecte: function () { return true; }, ecran: ecran, bkSave: bkSave, bkRead: bkRead,
    bkList: function () { return Promise.resolve(parse(L.getItem(K_BK), []).map(function (x) { return { name: x.name, path: x.name, t: bkTime(x.name) }; })); } };

  if (!ouvert()) { verrou(entrer, (moi() || {}).code); return; } // TEC-78 : le code vient d'être tapé dans la page d'entrée
  // une version plus récente apporte son contenu : il se charge en arrière-plan ; l'accueil se redessine avec, un jeu en cours non
  var m = moi();
  if (MM_FAMILLES.h && m.h !== MM_FAMILLES.h) lire(m.code).then(function (r) { garder(m.code, r); if (!location.hash && !document.getElementById('ftue')) location.reload(); }).catch(function () {});
})((function () {
  // L'écran du code passe avant le choix de la langue : sans langue choisie, celle de l'appareil (comme comptes.js).
  var L = null; try { L = JSON.parse(localStorage.getItem('devoirs.lang')); } catch (e) {}
  var nav = String(navigator.language || '').toLowerCase();
  if (['fr', 'en', 'zh'].indexOf(L) < 0) L = /^zh/.test(nav) ? 'zh' : /^fr/.test(nav) ? 'fr' : 'en';
  return function (s, v) {
    var d = L !== 'fr' && window.I18N && window.I18N[L], k = String(s), t = d && typeof d[k] === 'string' && d[k] ? d[k] : k.split('|')[0];
    return t.replace(/\{(\w+)\}/g, function (m, x) { return v && x in v ? v[x] : m; });
  };
})());
