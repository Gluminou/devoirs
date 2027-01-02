/* « Un bug ? » (backlog BIZ-60, Glums, 2 janvier 2027) : dans la version des familles, et dans l'app de tous les jours
   (BIZ-61, même jour). On signale un bug sans quitter le jeu :
   1. le bouton, toujours là, prend aussitôt une photo de l'écran et note les 5 dernières actions ;
   2. l'enfant continue à jouer (la photo reste 7 jours sur l'appareil, 3 au plus) ou donne l'appareil à un parent ;
   3. le parent passe la porte parentale, voit tout ce qui partira, peut retirer la photo, décrit, envoie ;
   4. sans réseau, le bug attend sur l'appareil et part tout seul plus tard.
   Rien ne part jamais sans ce geste d'un parent. L'adresse est MM_BUGS.url (src/index.html) ; vide, il n'y a pas de bouton.
   Le serveur (serveur-bugs/) ne fait que recevoir : ni clé ni donnée à lire d'ici. La famille est reconnue par l'empreinte de
   son code ; l'app de tous les jours, par celle d'un code rangé dans son contenu privé (C.bugs, devoirs-data) : sans clé, ou
   dans l'espace de test, pas de contenu avec ce code, donc pas de bouton. Ce que l'enfant écrit n'est jamais noté ; son surnom est remplacé par « l'enfant » dans les actions.
   Vérifié par tools/check-bugs.mjs. */
(function () {
  if (typeof MM_BUGS === 'undefined' || !MM_BUGS.url) return;
  var D = document, IMG = 'art/i6-test-coccinelle.webp', GARDE = 3, JOURS = 7, ATTENTE_J = 30;
  var moi = function () { try { return JSON.parse(localStorage.getItem('mm.familles')); } catch (e) { return null; } };
  var ESSAI = typeof MM_FAMILLES !== 'undefined';
  var code = function () { return String((ESSAI ? (moi() || {}).code : typeof C !== 'undefined' && C && C.bugs) || ''); };
  if (!code() || localStorage.getItem('devoirs-content') == null) return; // l'écran du code ou de la clé est là : personne encore

  /* ---------- la photo : l'app redessine sa page dans une image (un site ne peut pas photographier l'écran d'un iPad) ---------- */
  function photo(max, q) {
    var W = innerWidth, H = innerHeight, jobs = [], memo = new Map(), moving = new Set();
    var uri = lecteur(memo);
    var css = async function (s) { // les images et les polices citées dans un style
      var l = [], m, re = /url\(\s*(['"]?)(?!data:|#|%23)([^'")]+)\1\s*\)/g; while ((m = re.exec(s))) if (l.indexOf(m[2]) < 0) l.push(m[2]);
      for (var i = 0; i < l.length; i++) s = s.split(l[i]).join(await uri(l[i])); return s;
    };
    try { D.getAnimations({ subtree: true }).forEach(function (a) { var t = a.effect && a.effect.target; if (t && !a.effect.pseudoElement) moving.add(t); }); } catch (e) {}
    var loin = function (r) { return r.bottom < -40 || r.top > H + 40 || r.right < -40 || r.left > W + 40; };
    function copie(n) {
      if (n.nodeType === 3) return D.createTextNode(n.nodeValue.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''));
      if (n.nodeType !== 1 || /^(script|noscript|audio|video|iframe|template|meta|link|title|base)$/i.test(n.localName) || n.id === 'bugb' || n.id === 'bugw') return null;
      var c, svg = n.namespaceURI !== 'http://www.w3.org/1999/xhtml', s;
      if (n.localName === 'canvas') {
        c = D.createElement('img'); for (var i = 0; i < n.attributes.length; i++) if (!/^(width|height)$/.test(n.attributes[i].name)) c.setAttribute(n.attributes[i].name, n.attributes[i].value);
        try { c.src = n.toDataURL(); } catch (e) {} s = getComputedStyle(n); c.style.width = s.width; c.style.height = s.height;
      } else c = n.cloneNode(false);
      if (svg && /^(g|image)$/.test(n.localName) && getComputedStyle(n).display === 'none') return c; // les autres humeurs du personnage
      // un attribut mal formé ferait refuser toute l'image
      Array.from(c.attributes).forEach(function (a) { if (!/^[A-Za-z_][\w:.-]*$/.test(a.name) || /^on/i.test(a.name)) c.removeAttribute(a.name); });
      if (!svg && n !== D.body && n.localName !== 'style') { // hors de l'écran : la boîte garde sa place, vide
        var r = n.getBoundingClientRect(); s = s || getComputedStyle(n);
        if (s.display === 'none') return c;
        if (r.width && r.height && loin(r) && s.display !== 'contents' && s.display !== 'inline') {
          c.style.width = n.offsetWidth + 'px'; c.style.height = n.offsetHeight + 'px'; c.style.boxSizing = 'border-box'; c.style.minWidth = '0'; return c; }
      }
      if (moving.has(n)) { // un mouvement est figé là où il en est
        s = getComputedStyle(n); ['transform', 'opacity', 'filter', 'visibility', 'translate', 'scale', 'rotate', 'clip-path'].forEach(function (p) { c.style.setProperty(p, s.getPropertyValue(p), 'important'); });
        c.style.setProperty('animation', 'none', 'important');
      }
      if (n.localName === 'img') {
        var u = n.currentSrc || n.src; c.removeAttribute('srcset'); c.removeAttribute('loading');
        s = s || getComputedStyle(n); var vu = /^data:/.test(u || '') ? '' : deja(n, s);
        if (vu) { c.setAttribute('src', vu); c.style.width = s.width; c.style.height = s.height; }
        else if (u) jobs.push(uri(u).then(function (d) { d ? c.setAttribute('src', d) : c.removeAttribute('src'); }));
      }
      if (n.localName === 'image') {
        var h = n.getAttribute('href') || n.getAttributeNS(XL, 'href');
        if (h && h[0] !== '#') jobs.push(reduit(h, n, uri).then(function (d) { c.removeAttributeNS(XL, 'href'); c.setAttribute('href', d); }));
      }
      if (n.localName === 'input') { if (n.type === 'checkbox' || n.type === 'radio') n.checked ? c.setAttribute('checked', '') : c.removeAttribute('checked'); else if (n.type !== 'file') c.setAttribute('value', n.value); }
      if (n.localName === 'textarea') { c.textContent = n.value; return c; }
      var st = c.getAttribute('style'); if (st && /url\(/.test(st)) jobs.push(css(st).then(function (x) { c.setAttribute('style', x); }));
      n.childNodes.forEach(function (k) { var x = copie(k); if (x) c.appendChild(x); });
      if (!svg && n !== D.body && (n.scrollTop || n.scrollLeft)) Array.from(c.children).forEach(function (k) { if (k.style) k.style.translate = -n.scrollLeft + 'px ' + -n.scrollTop + 'px'; });
      return c;
    }
    // tout ce qui dépend de l'écran est lu ici, d'un coup : la fenêtre peut s'ouvrir juste après
    var body = copie(D.body), html = D.createElement('html'), E = D.documentElement, sx = scrollX, sy = scrollY;
    Array.from(E.attributes).forEach(function (a) { html.setAttribute(a.name, a.value); });
    var rem = getComputedStyle(E).fontSize, fond = [getComputedStyle(D.body).backgroundColor, getComputedStyle(E).backgroundColor].find(function (x) { return x && !/, 0\)$|transparent/.test(x); }) || '#fff';
    if (sx || sy) { var vrais = Array.from(D.body.children), i = 0; // la page a défilé : ce qui n'est pas fixe remonte
      Array.from(body.children).forEach(function (k) { while (i < vrais.length && vrais[i].localName !== k.localName && !(vrais[i].localName === 'canvas' && k.localName === 'img')) i++;
        var v = vrais[i++]; if (v && k.style && getComputedStyle(v).position !== 'fixed') k.style.translate = -sx + 'px ' + -sy + 'px'; }); }
    var polices = new Set(); try { D.fonts.forEach(function (f) { if (f.status === 'loaded') polices.add(f.family.replace(/['"]/g, '')); }); } catch (e) {}
    var feuille = Array.from(D.querySelectorAll('style')).map(function (s) { return s.textContent; }).join('\n')
      .replace(/@font-face\s*\{[^}]*\}/g, function (b) { var f = (b.match(/font-family:\s*['"]?([^;'"}]+)/) || [])[1]; return /latin-ext/.test(b) || !polices.has(f) ? '' : b; });
    html.style.cssText += ';display:block;width:' + W + 'px;height:' + H + 'px;overflow:hidden;position:relative';
    body.style.cssText += ';min-height:' + H + 'px;width:' + W + 'px;box-sizing:border-box;margin:0';
    return (async function () {
      var style = D.createElement('style'); style.textContent = await css(feuille) + '\n*,*::before,*::after{animation-delay:-60s!important;transition:none!important}';
      await Promise.all(jobs); html.appendChild(style); html.appendChild(body);
      // dans l'image, « :root » est ce <svg> : il porte aussi les classes de la page (le thème : couleurs, décor du haut et du bas)
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" class="' + esc(E.getAttribute('class') || '') + '" style="' + esc(E.getAttribute('style') || '') + ';font-size:' + rem + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' + new XMLSerializer().serializeToString(html) + '</foreignObject></svg>';
      svg = svg.replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, function (m) { return m.length === 2 ? m : ''; }).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ''); // un seul signe interdit ferait refuser l'image
      var img = new Image(); img.width = W; img.height = H;
      await new Promise(function (r, j) { img.onload = r; img.onerror = function () { j(new Error('image')); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
      try { await img.decode(); } catch (e) {}
      var k = Math.min(1, max / Math.max(W, H)), grand = D.createElement('canvas'), petit = D.createElement('canvas');
      grand.width = W; grand.height = H; petit.width = Math.round(W * k); petit.height = Math.round(H * k);
      var g = grand.getContext('2d'), p = petit.getContext('2d'), trace = function () { g.fillStyle = fond; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H); p.imageSmoothingQuality = 'high'; p.drawImage(grand, 0, 0, petit.width, petit.height); };
      for (var z = 0; z < 3; z++) { trace(); if (z < 2) await new Promise(function (r) { setTimeout(r, z ? 450 : 150); }); } // Safari dessine les images de l'image un peu après
      var t = p.getImageData(0, 0, petit.width, petit.height).data, uni = true; for (var y = 0; y < t.length && uni; y += 404) for (var v = 0; v < 3; v++) if (Math.abs(t[y + v] - t[v]) > 12) uni = false;
      if (uni) throw new Error('photo vide');
      var d = petit.toDataURL('image/jpeg', q); if (d.length > 380000) d = petit.toDataURL('image/jpeg', .5);
      if (!/^data:image\/jpeg/.test(d) || d.length > 380000) throw new Error('image'); return d;
    })();
  }

  var XL = 'http://www.w3.org/1999/xlink';
  // une image ou une police citée par la page, en données : la copie de l'app d'abord (sw.js), puis le réseau, 3 secondes au plus. Sans
  // réponse elle manque sur la photo, rien de plus (2 janvier 2027 : sur l'iPad de Glums, une seule attente faisait perdre la photo)
  function lecteur(memo) {
    return function (u) {
      var k = new URL(u, location.href).href; if (/^data:/.test(k)) return Promise.resolve(u);
      if (!memo.has(k)) memo.set(k, Promise.race([
        (/^http/.test(k) && window.caches ? caches.match(k.split(/[?#]/)[0]).catch(function () {}) : Promise.resolve()).then(function (r) { return r && r.ok ? r : fetch(k); }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
          return new Promise(function (r) { var f = new FileReader(); f.onload = function () { r(f.result); }; f.onerror = function () { r(''); }; f.readAsDataURL(b); }); }).catch(function () { return ''; }),
        new Promise(function (r) { setTimeout(function () { r(''); }, 3000); })]));
      return memo.get(k);
    };
  }
  // un dessin déjà affiché est relu tel quel, à sa taille à l'écran : ni réseau, ni image de plusieurs Mo
  function deja(n, s) {
    try {
      if (!n.complete || !n.naturalWidth) return ''; var w = parseFloat(s.width), h = parseFloat(s.height); if (!(w > 0 && h > 0)) return '';
      var k = Math.min(1, 1.3 * Math.max(w / n.naturalWidth, h / n.naturalHeight)), c = D.createElement('canvas'); c.width = Math.max(1, Math.round(n.naturalWidth * k)); c.height = Math.max(1, Math.round(n.naturalHeight * k));
      c.getContext('2d').drawImage(n, 0, 0, c.width, c.height); var d = c.toDataURL('image/webp', .9); return /^data:image\/(webp|png)/.test(d) ? d : '';
    } catch (e) { return ''; }
  }
  // un dessin cité dans un <svg> (le personnage habillé : un PNG de plus de 1 Mo fait sur l'appareil) : réduit à sa taille à l'écran
  function reduit(h, n, uri) {
    var b = n.getBoundingClientRect(); if (/^data:/.test(h) || !b.width || !n.getAttribute('width')) return uri(h);
    if (!/^blob:/.test(h)) return uri(h);
    return new Promise(function (r, j) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = j; setTimeout(j, 2500); i.src = h; }).then(function (i) { var d = deja(i, { width: b.width, height: b.height }); return d || uri(h); }, function () { return uri(h); });
  }
  /* La photo de secours : la page repeinte morceau par morceau (fonds, dessins, textes), sans la faire redessiner par le navigateur. Moins
     fidèle, mais elle ne demande rien que tous les appareils ne sachent faire. Tout est relevé d'un coup ; rend une fonction qui peint. */
  function secours(max, q) {
    var W = innerWidth, H = innerHeight, ops = [], uri = lecteur(new Map()), net = function (c) { return c && !/, 0\)$|transparent/.test(c) ? c : ''; };
    (function va(n, op, cl) {
      if (/^(script|style|noscript|audio|video|iframe|template)$/i.test(n.localName) || n.id === 'bugb' || n.id === 'bugw') return;
      var s = getComputedStyle(n); if (s.display === 'none') return; op *= +s.opacity; if (op < .02) return;
      var b = n.getBoundingClientRect(), vu = s.visibility !== 'hidden' && b.width > 0 && b.height > 0 && b.bottom > 0 && b.right > 0 && b.top < H && b.left < W, L = n.localName, o = { x: b.left, y: b.top, w: b.width, h: b.height, a: op, cl: cl };
      if (vu && L !== 'svg') {
        var f = net(s.backgroundColor) || (/gradient/.test(s.backgroundImage) && (s.backgroundImage.match(/rgba?\([^)]*\)/) || [])[0]) || '', e = parseFloat(s.borderTopWidth) || 0, r = parseFloat(s.borderTopLeftRadius) || 0; if (/%/.test(s.borderTopLeftRadius)) r = b.width * r / 100;
        if (f || (e && net(s.borderTopColor))) ops.push(Object.assign({ k: 'boite', f: f, e: e, c: net(s.borderTopColor), r: r }, o));
      }
      if (L === 'svg') { if (vu) { var z = n.cloneNode(true); z.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); z.setAttribute('width', b.width); z.setAttribute('height', b.height); z.style.width = b.width + 'px'; z.style.height = b.height + 'px'; z.style.position = 'static'; z.style.transform = z.style.animation = 'none'; z.style.margin = 0; z.style.color = s.color; var A = n.querySelectorAll('*'), Z = z.querySelectorAll('*'), im = []; for (var i = Z.length - 1; i >= 0; i--) { var t = getComputedStyle(A[i]); if (t.display === 'none' && !A[i].closest('defs,symbol,clipPath,mask')) { Z[i].remove(); continue; } Z[i].style.opacity = t.opacity; Z[i].style.visibility = t.visibility; if (A[i].localName === 'image') im.push([Z[i], A[i]]); else { Z[i].style.fill = t.fill; Z[i].style.stroke = t.stroke; } }
        // ce qui dépasse du cadre (le familier à côté du personnage) : le cadre est agrandi, moitié de sa taille au plus de chaque côté
        var M = n.getScreenCTM && n.getScreenCTM(); if (s.overflowX === 'visible' && M && M.a > 0 && M.d > 0 && !M.b && !M.c) {
          var g = b.left, h = b.top, d = b.right, p = b.bottom; A.forEach(function (y) { if (!/^(image|path|circle|ellipse|rect|svg)$/.test(y.localName) || y.closest('defs,symbol,clipPath,mask')) return; var r = y.getBoundingClientRect(); if (r.width && r.height) { g = Math.min(g, r.left); h = Math.min(h, r.top); d = Math.max(d, r.right); p = Math.max(p, r.bottom); } });
          g = Math.max(g, b.left - b.width / 2); h = Math.max(h, b.top - b.height / 2); d = Math.min(d, b.right + b.width / 2); p = Math.min(p, b.bottom + b.height / 2);
          z.setAttribute('viewBox', [(g - M.e) / M.a, (h - M.f) / M.d, (d - g) / M.a, (p - h) / M.d].join(' ')); z.setAttribute('preserveAspectRatio', 'none'); z.setAttribute('width', d - g); z.setAttribute('height', p - h); z.style.width = d - g + 'px'; z.style.height = p - h + 'px'; o.x = g; o.y = h; o.w = d - g; o.h = p - h; }
        im = im.map(function (y) { var h = y[1].getAttribute('href') || y[1].getAttributeNS(XL, 'href'); return h && h[0] !== '#' ? [y[0], reduit(h, y[1], uri)] : null; }).filter(Boolean); ops.push(Object.assign({ k: 'svg', n: z, im: im }, o)); } return; }
      if (L === 'img' || L === 'canvas') { if (vu) ops.push(Object.assign({ k: 'img', n: n, fit: L === 'img' ? s.objectFit : 'fill' }, o)); return; }
      if (/^(input|textarea)$/.test(L) && vu && n.value && !/checkbox|radio|file/.test(n.type)) ops.push(Object.assign({ k: 'mot', t: n.value, p: s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily, c: s.color }, o, { x: b.left + 8 }));
      var c2 = /hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY) && n !== D.body && n !== D.documentElement && s.display !== 'contents' ? [Math.max(b.left, cl[0]), Math.max(b.top, cl[1]), Math.min(b.right, cl[2]), Math.min(b.bottom, cl[3])] : cl;
      Array.from(n.childNodes).map(function (k, i) { var z = 0; if (k.nodeType === 1) { var t = getComputedStyle(k); z = t.position !== 'static' ? parseInt(t.zIndex, 10) || 0 : 0; } return [z, i, k]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).forEach(function (t) {
        var k = t[2]; if (k.nodeType === 1) return va(k, op, c2); if (k.nodeType !== 3 || s.visibility === 'hidden' || !k.nodeValue.trim() || b.top > H || (b.bottom < 0 && s.display !== 'contents')) return;
        var re = /\S+/g, m, g = D.createRange(); while ((m = re.exec(k.nodeValue))) { g.setStart(k, m.index); g.setEnd(k, m.index + m[0].length); var w = g.getClientRects()[0]; if (!w || !w.width || w.bottom < 0 || w.top > H) continue;
          ops.push({ k: 'mot', t: s.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], p: s.fontStyle + ' ' + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily, c: s.color, x: w.left, y: w.top, w: w.width, h: w.height, a: op, cl: c2 }); } });
    })(D.body, 1, [0, 0, W, H]);
    var fond = net(getComputedStyle(D.body).backgroundColor) || net(getComputedStyle(D.documentElement).backgroundColor) || '#fff';
    return async function () {
      var k = Math.min(1, max / Math.max(W, H));
      await Promise.all(ops.map(async function (o) { if (o.k !== 'svg') return; try {
        await Promise.all(o.im.map(async function (y) { var d = await y[1]; y[0].removeAttributeNS(XL, 'href'); y[0].setAttribute('href', d); }));
        var i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(o.n)); await Promise.race([new Promise(function (r, j) { i.onload = r; i.onerror = j; }), new Promise(function (r, j) { setTimeout(j, 2000); })]); o.i = i; } catch (e) {} }));
      function peint(sans) {
      var c = D.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); var g = c.getContext('2d');
      g.scale(k, k); g.fillStyle = fond; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
      ops.forEach(function (o) { if (o.k === sans) return; g.save(); try {
        g.beginPath(); g.rect(o.cl[0], o.cl[1], Math.max(0, o.cl[2] - o.cl[0]), Math.max(0, o.cl[3] - o.cl[1])); g.clip(); g.globalAlpha = o.a;
        if (o.k === 'boite') { g.beginPath(); var d = o.e / 2, r = Math.max(0, Math.min(o.r, o.w / 2, o.h / 2) - d); if (g.roundRect) g.roundRect(o.x + d, o.y + d, Math.max(0, o.w - o.e), Math.max(0, o.h - o.e), r); else g.rect(o.x + d, o.y + d, o.w - o.e, o.h - o.e);
          if (o.f) { g.fillStyle = o.f; g.fill(); } if (o.e && o.c) { g.lineWidth = o.e; g.strokeStyle = o.c; g.stroke(); } }
        else if (o.k === 'mot') { g.font = o.p; g.fillStyle = o.c; var m = g.measureText(o.t), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent; g.fillText(o.t, o.x, a ? o.y + (o.h - a - b) / 2 + a : o.y + o.h * .78, Math.max(1, o.w)); }
        else { var n = o.i || o.n, nw = n.naturalWidth || n.width, nh = n.naturalHeight || n.height, x = o.x, y = o.y, w = o.w, h = o.h; if (o.k === 'svg' && !o.i) return;
          if (o.fit === 'contain' && nw && nh) { var z = Math.min(w / nw, h / nh); x += (w - nw * z) / 2; y += (h - nh * z) / 2; w = nw * z; h = nh * z; } g.drawImage(n, x, y, w, h); }
      } catch (e) {} finally { g.restore(); } });
      var u = c.toDataURL('image/jpeg', q); if (!/^data:image\/jpeg/.test(u) || u.length > 380000) throw new Error('secours'); return u;
      }
      try { return peint(''); } catch (e) { return peint('svg'); } // un dessin refusé par l'appareil ne fait pas perdre le reste
    };
  }

  /* ---------- les 5 dernières actions ---------- */
  var K_ACT = 'mm.bugs.act', act = []; try { act = JSON.parse(sessionStorage.getItem(K_ACT)) || []; } catch (e) {}
  var court = function (s) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 40 ? s.slice(0, 39) + '…' : s; };
  var sansNom = function (s) { // le surnom ne sort pas dans les actions
    var l = []; try { l.push(childName(), String((C || {}).child || '')); } catch (e) {} for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^devoirs\.(@[^.]+\.)?(name|child)$/.test(k)) try { l.push(String(JSON.parse(localStorage.getItem(k)) || '').trim()); } catch (e) {} }
    l.filter(function (x) { return x.length > 1; }).sort(function (a, b) { return b.length - a.length; }).forEach(function (x) { s = s.split(x).join(tt("l'enfant")); }); return s;
  };
  function note(genre, mot) {
    var d = act[act.length - 1], t = Date.now();
    if (d && d.g === genre && d.h === location.hash && (genre === 'clavier' || genre === 'jeu' || d.m === mot)) { d.n++; d.t = t; if (genre === 'clavier') d.m = (d.m + ' ' + mot).slice(-40); }
    else act.push({ g: genre, m: mot, h: location.hash, n: 1, t: t });
    act = act.slice(-5); try { sessionStorage.setItem(K_ACT, JSON.stringify(act)); } catch (e) {}
  }
  addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || t.closest('#bugb,#bugw')) return;
    if (t.closest('canvas')) return; // un jeu sur canvas : vu au doigt posé, ci-dessous
    if (t.closest('textarea,input:not([type=checkbox]):not([type=radio])')) return note('champ', '');
    var b = t.closest('button,a,[role=button],[data-go],label,summary,select');
    if (!b) return note('vide', '');
    var m = court(sansNom(b.getAttribute('aria-label') || b.innerText || (b.querySelector('img') || {}).alt || ''));
    note(/^[0-9]$/.test(m) ? 'clavier' : 'bouton', m);
  }, true);
  addEventListener('pointerdown', function (e) { if (e.target && e.target.localName === 'canvas' && !e.target.closest('#bugw')) note('jeu', Math.round(e.clientX / innerWidth * 100) + ' %, ' + Math.round(e.clientY / innerHeight * 100) + ' %'); }, true);
  addEventListener('hashchange', function () { var d = act[act.length - 1]; if (!d || Date.now() - d.t > 1500) note('page', nomPage()); });
  function nomPage() { var c = location.hash.slice(1).split('/')[0]; try { return !c ? tt('Accueil') : CATS[c] ? CATS[c].name : ''; } catch (e) { return ''; } }
  function dit(a) {
    var x = a.n > 1 && a.g !== 'clavier' ? ' ' + tt('({n} fois)', { n: a.n }) : '';
    return ({ clavier: tt('Tape {m}', { m: a.m }), jeu: tt('Touche le jeu'), vide: tt("Touche un endroit sans bouton"), champ: tt('Écrit dans une case'), page: a.m ? tt('Ouvre « {m} »', { m: a.m }) : tt('Change de page') }[a.g] ||
      (a.m ? tt('Touche « {m} »', { m: a.m }) : tt('Touche un bouton sans nom'))) + x;
  }
  var erreurs = [];
  addEventListener('error', function (e) { if (e.message) erreurs.push((e.message + ' ' + String(e.filename || '').split('/').pop().split('?')[0] + ':' + e.lineno).slice(0, 160)); erreurs = erreurs.slice(-3); });
  addEventListener('unhandledrejection', function (e) { erreurs.push(('promesse : ' + (e.reason && e.reason.message || e.reason || '')).slice(0, 160)); erreurs = erreurs.slice(-3); });
  function contexte() {
    var c = { page: location.hash || '#', ecran: innerWidth + 'x' + innerHeight, densite: devicePixelRatio || 1, appareil: navigator.userAgent.slice(0, 220), installee: !!navigator.standalone || matchMedia('(display-mode: standalone)').matches, reseau: navigator.onLine !== false, erreurs: erreurs.slice() };
    try { c.langue = UIL; c.classe = gradeNow(); } catch (e) {}
    try { var m = (location.hash.slice(1).split('/')[0]); if (CATS[m]) { c.matiere = m; c.niveau = level(m); } } catch (e) {}
    return c;
  }

  /* ---------- ce qui attend, sur l'appareil (IndexedDB : les photos sont trop lourdes pour le rangement de la progression) ---------- */
  var base = null, memoire = new Map();
  function db() { return base || (base = new Promise(function (r) { try { var q = indexedDB.open('mm-bugs', 1); q.onupgradeneeded = function () { q.result.createObjectStore('b', { keyPath: 'cle' }); }; q.onsuccess = function () { r(q.result); }; q.onerror = q.onblocked = function () { r(null); }; } catch (e) { r(null); } })); }
  function fait(mode, f) { return db().then(function (d) { if (!d) return null; return new Promise(function (r) { try { var t = d.transaction('b', mode), q = f(t.objectStore('b')); t.oncomplete = function () { r(q && q.result !== undefined ? q.result : true); }; t.onerror = t.onabort = function () { r(null); }; } catch (e) { r(null); } }); }); }
  var ranger = function (x) { memoire.set(x.cle, x); return fait('readwrite', function (s) { return s.put(x); }); };
  var oter = function (c) { memoire.delete(c); return fait('readwrite', function (s) { return s.delete(c); }); };
  var tous = function () { return fait('readonly', function (s) { return s.getAll(); }).then(function (l) { (Array.isArray(l) ? l : []).forEach(function (x) { if (!memoire.has(x.cle)) memoire.set(x.cle, x); }); return Array.from(memoire.values()).sort(function (a, b) { return b.at - a.at; }); }); };
  function menage() { return tous().then(function (l) { var g = 0; return Promise.all(l.filter(function (x) { var j = (Date.now() - x.at) / 864e5; return x.etat === 'garde' ? ++g > GARDE || j > JOURS : j > ATTENTE_J; }).map(function (x) { return oter(x.cle); })); }); }
  window.mmBugsEffacer = function () { memoire.clear(); try { localStorage.removeItem('mm.bugs.accord'); } catch (e) {} return db().then(function (d) { if (d) d.close(); base = null; return new Promise(function (r) { try { var q = indexedDB.deleteDatabase('mm-bugs'); q.onsuccess = q.onerror = q.onblocked = function () { r(); }; } catch (e) { r(); } }); }); };

  /* ---------- l'envoi ---------- */
  function empreinte() { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('mm-bug|' + code())).then(function (b) { return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
  // -> 'oui', 'reseau' (rien n'a répondu), 'tard' (le serveur ne peut pas maintenant), 'non' (refusé pour de bon)
  function poster(x) {
    return empreinte().then(function (f) {
      var c = new AbortController(), m = setTimeout(function () { c.abort(); }, 25000);
      // texte simple, sans en-tête ajouté ni cookie : le navigateur n'a rien à demander avant
      return fetch(MM_BUGS.url, { method: 'POST', body: JSON.stringify({ v: 1, genre: 'bug', cle: x.cle, famille: f, at: x.at, version: x.version, texte: x.texte, actions: x.actions, contexte: x.contexte, photo: x.photo || null }), headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: c.signal })
        .then(function (r) { return r.ok ? 'oui' : r.status === 400 || r.status === 403 || r.status === 413 ? 'non' : 'tard'; }, function () { return 'reseau'; }).finally(function () { clearTimeout(m); });
    }).catch(function () { return 'tard'; });
  }
  var enCours = false;
  function vider() { // ce qu'un parent a déjà décidé d'envoyer
    if (enCours || navigator.onLine === false) return Promise.resolve(); enCours = true;
    return tous().then(async function (l) { l = l.filter(function (x) { return x.etat === 'envoi'; }).reverse(); for (var i = 0; i < l.length; i++) { var r = await poster(l[i]); if (r === 'oui' || r === 'non') await oter(l[i].cle); else break; } }).catch(function () {}).then(function () { enCours = false; });
  }
  addEventListener('online', function () { setTimeout(vider, 1500); });
  D.addEventListener('visibilitychange', function () { if (!D.hidden) setTimeout(vider, 1500); });
  setTimeout(function () { menage().then(vider); }, 6000); setInterval(vider, 300000);

  /* ---------- les écrans (maquette validée par Glums le 2 janvier 2027) ---------- */
  var CSS = '#bugb{position:fixed;z-index:2147482000;right:max(8px,env(safe-area-inset-right,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:6px;min-height:44px;padding:4px 12px 4px 7px;border:2.5px solid #2B1E3F;border-bottom-width:5px;border-radius:16px;background:#FFF8E1;color:#2B1E3F;font:600 16px/1 var(--display);cursor:pointer;touch-action:manipulation}' +
    '#bugb:active{transform:translateY(2px)}#bugb img{width:30px;height:30px;object-fit:contain}body:has(>#bugw) #bugb,body:has(>#pgate) #bugb,body:has(>#mmfam) #bugb{display:none}#bugb .p{display:none}' +
    '#bugw{position:fixed;inset:0;z-index:2147482001;background:rgba(15,20,40,.55);display:flex;padding:14px;overflow:auto}#bugw *{box-sizing:border-box}' +
    '#bugw .k{margin:auto;background:var(--bg);color:var(--ink);border-radius:24px;padding:20px;width:100%;max-width:440px;box-shadow:0 12px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:12px;text-align:center}' +
    '#bugw h2{margin:0;font:600 25px/1.2 var(--display);display:flex;gap:8px;align-items:center;justify-content:center}#bugw h2 img{width:38px;height:38px;object-fit:contain}#bugw p{margin:0;font-size:17px;line-height:1.4}' +
    '#bugw .ph{display:block;max-width:100%;max-height:34vh;margin:0 auto;border:3px solid #2B1E3F;border-radius:14px}#bugw .ph.vide{width:220px;height:130px;background:var(--paper)}#bugw .ph.non{opacity:.25;filter:grayscale(1)}' +
    '#bugw .r{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#bugw .r .btn{flex:1 1 150px}' +
    '#bugw .k.par{max-width:860px;text-align:left}#bugw .k.par h2{justify-content:flex-start}#bugw .cols{display:grid;grid-template-columns:1.1fr 1fr;gap:18px;align-items:start}' +
    '#bugw .t{display:block;font:600 17px/1.3 var(--display);margin:0 0 6px}#bugw .t+ol{margin:0;padding-left:22px;font-size:15px;line-height:1.5}#bugw div>b.t{margin-top:12px}' +
    '#bugw textarea{width:100%;min-height:120px;border:2px solid var(--line);border-radius:14px;padding:10px 12px;font:600 17px/1.4 var(--body);background:var(--paper);color:var(--ink);resize:none}#bugw textarea:focus{outline:3px solid var(--accent);outline-offset:1px}' +
    '#bugw .n{font-size:14px;color:var(--muted)}#bugw .er{color:var(--bad);font-weight:800;font-size:15px}#bugw .er:empty{display:none}#bugw .sw{display:flex;gap:8px;align-items:center;font-size:15px;font-weight:700;margin-top:8px;min-height:44px;cursor:pointer}#bugw .sw input{width:24px;height:24px}' +
    '#bugw .k.acc{max-width:620px;text-align:left}#bugw .acc h2{justify-content:flex-start;font-size:24px}#bugw .ac{display:grid;gap:16px;background:var(--paper);border:2px solid var(--line);border-radius:18px;padding:16px 18px}#bugw .ac>div{display:flex;gap:16px;align-items:center}#bugw .ac img{width:50px;height:50px;object-fit:contain;flex:none}#bugw .ac b{display:block;font:600 19px/1.25 var(--display)}#bugw .ac p{font-size:16px;line-height:1.35}#bugw .ok{font-weight:800}' +
    '#bugw .gs{display:flex;gap:8px;flex-wrap:wrap}#bugw .gs button{padding:0;border:3px solid var(--line);border-radius:10px;background:none;cursor:pointer;height:60px;overflow:hidden}#bugw .gs button[aria-pressed=true]{border-color:var(--accent)}#bugw .gs img{height:100%;display:block}' +
    '@media(max-width:700px){#bugw .k.acc{padding:16px;gap:10px}#bugw .acc h2{font-size:21px}#bugw .ac{gap:11px;padding:12px}#bugw .ac>div{gap:12px}#bugw .ac img{width:40px;height:40px}#bugw .ac b{font-size:17px}#bugw .ac p{font-size:15px}#bugb{flex-direction:column;gap:1px;padding:4px 2px 3px;width:50px;font-size:13px;border-radius:14px;right:6px;bottom:calc(6px + env(safe-area-inset-bottom,0px))}#bugb img{width:26px;height:26px}#bugb .g{display:none}#bugb .p{display:inline}' +
      // téléphone : la page descend un peu plus bas, pour que rien ne reste sous le bouton ; sur l'affiche d'un mini-jeu, il monte
      'body.inside::after{content:"";display:block;height:62px}body:has(.afplay) #bugb{bottom:auto;top:calc(6px + env(safe-area-inset-top,0px))}' +
      '#bugw .k:not(.par) .r{flex-direction:column-reverse}#bugw .k:not(.par) .r .btn{flex:none}#bugw .cols{grid-template-columns:1fr;gap:12px}#bugw .k.par{padding:16px}#bugw .k.par .ph{max-height:26vh}#bugw textarea{min-height:84px}#bugw .n{font-size:13px}}';
  var st = D.createElement('style'); st.textContent = CSS; D.head.appendChild(st);
  var TITRE = function (t) { return '<h2 id="bugh"><img src="' + IMG + '" alt="">' + esc(t) + '</h2>'; };
  var b = D.createElement('button'); b.id = 'bugb'; b.type = 'button';
  b.innerHTML = '<img src="' + IMG + '" alt="" draggable="false"><span class="g">' + esc(tt('Un bug ?')) + '</span><span class="p">' + esc(tt('Bug ?')) + '</span>';
  D.body.appendChild(b);
  var w = null, dernier = null;
  function fenetre(html, large) {
    if (w) w.remove(); w = D.createElement('div'); w.id = 'bugw'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'bugh');
    w.innerHTML = '<div class="k' + (large ? ' par' : '') + '">' + html + '</div>'; D.body.appendChild(w); window.mmBugOuvert = true; return w;
  }
  function fermer() { if (w) w.remove(); w = null; window.mmBugOuvert = false; }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && w && dernier) { e.stopPropagation(); e.preventDefault(); dernier(); } }, true);
  var vue = function (x) { return x.photo ? '<img class="ph" src="' + x.photo + '" alt="' + esc(tt("Photo de l'écran")) + '">' : '<div class="ph vide"></div>'; };

  b.onclick = function () {
    if (w) return; try { hush(); } catch (e) {}
    var x = { cle: crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }), etat: 'garde', at: Date.now(), version: typeof APP_RELEASE !== 'undefined' ? APP_RELEASE : '', texte: '', photo: '', contexte: contexte(),
      actions: act.map(function (a) { return { t: dit(a), h: a.h, s: Math.round((Date.now() - a.t) / 1000) }; }) };
    // la photo fidèle, 7 secondes au plus ; sinon celle de secours. Ce qui s'est passé part avec le bug, pour le savoir sans l'appareil
    var t0 = Date.now(), peint = null, rate = function (e) { x.contexte.photo = 'secours'; x.contexte.photoErreur = String(e && (e.name + ' ' + e.message) || e).slice(0, 160); x.contexte.photoDuree = Date.now() - t0; };
    try { peint = secours(1000, .72); } catch (e) { x.contexte.secoursErreur = String(e && e.message || e).slice(0, 160); }
    var prise = new Promise(function (r, j) { setTimeout(function () { j(new Error('7 secondes')); }, 7000); photo(1000, .72).then(r, j); })
      .then(function (d) { x.photo = d; x.contexte.photo = 'fidele'; x.contexte.photoDuree = Date.now() - t0; }, function (e) { rate(e); return peint && peint().then(function (d) { x.photo = d; }); })
      .catch(function (e) { x.contexte.photo = 'aucune'; x.contexte.secoursErreur = String(e && e.message || e).slice(0, 160); });
    enfant(x, prise);
  };
  function enfant(x, prise) {
    fenetre(TITRE(tt('Un bug ?')) + vue(x) + '<p>' + esc(tt("La photo est prise. Va chercher un parent pour l'envoyer.")) + '</p><div class="r"><button class="btn big" id="bugnon">' + esc(tt('Continuer à jouer')) + '</button><button class="btn main big" id="bugoui">' + esc(tt('Je suis un parent')) + '</button></div>');
    var la = w; prise.then(function () { if (w === la && x.photo) { var d = D.createElement('div'); d.innerHTML = vue(x); w.querySelector('.ph').replaceWith(d.firstChild); } });
    w.querySelector('#bugnon').onclick = dernier = function () { fermer(); prise.then(function () { return x.photo ? ranger(x) : null; }).then(menage); };
    w.querySelector('#bugoui').onclick = function () { fermer(); window.mmBugOuvert = true;
      pgateAsk(function () { prise.then(function () { return tous(); }).then(function (l) { parent(x, l.filter(function (y) { return y.etat === 'garde' && y.cle !== x.cle; }).slice(0, GARDE)); }); },
        function () { window.mmBugOuvert = false; prise.then(function () { return x.photo ? ranger(x) : null; }).then(menage); }); };
  }
  // avant le premier envoi sur cet appareil : ce qui part et combien de temps c'est gardé (texte de Glums, 2 janvier 2027, BIZ-63)
  var K_ACC = 'mm.bugs.accord';
  function accord(retour, oui) {
    fenetre(TITRE(tt("Vous êtes sur le point d'envoyer un bug")) + '<div class="ac"><div><img src="art/bord/lw/2764.webp" alt=""><p><b>' + esc(tt("Merci pour vos retours, ils nous sont vraiment utiles.")) + '</b></p></div><div><img src="art/bord/lw/2709.webp" alt=""><p><b>' + esc(tt("Qu'est-ce qui est envoyé ?").replace(/ \?/g, '\u00a0?')) + '</b>' + esc(tt("Votre message, la capture d'écran (le surnom peut s'y voir), les 5 dernières actions, votre numéro de famille, l'appareil utilisé, la version, le niveau actuel et quelques détails techniques (page, heure, erreurs). Rien d'autre.")) + '</p></div><div><img src="art/bord/lw/23f0.webp" alt=""><p><b>' + esc(tt("Combien de temps est-ce gardé ?").replace(/ \?/g, '\u00a0?')) + '</b>' + esc(tt("L'image est conservée sur un serveur à Paris et effacée après 90 jours. Le reste est effacé après un an, ou avant si vous le demandez.")) + '</p></div></div><p class="ok">' + esc(tt("En touchant « Envoyer », vous êtes d'accord.").replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»')) + '</p><div class="r"><button class="btn big" id="bugnon">' + esc(tt('Retour')) + '</button><button class="btn main big" id="bugoui">' + esc(tt('Envoyer')) + '</button></div>');
    w.firstChild.classList.add('acc'); w.querySelector('#bugnon').onclick = dernier = retour;
    w.querySelector('#bugoui').onclick = function () { try { localStorage.setItem(K_ACC, String(Date.now())); } catch (e) {} oui(); };
  }
  function parent(x, gardes) {
    var tousx = [x].concat(gardes), choisi = x, texte = '', joindre = true;
    function dessine() {
      fenetre(TITRE(tt("J'ai trouvé un bug")) + '<div class="cols"><div>' + vue(choisi) + (choisi.photo ? '<label class="sw"><input type="checkbox" id="bugph"' + (joindre ? ' checked' : '') + '>' + esc(tt('Joindre cette photo')) + '</label>' : '<p class="n">' + esc(tt("La photo n'a pas pu être prise.")) + '</p>') +
        (gardes.length ? '<b class="t">' + esc(tt("Photos gardées par l'enfant")) + '</b><div class="gs">' + tousx.map(function (y, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (y === choisi) + '" aria-label="' + esc(quand(y)) + '">' + (y.photo ? '<img src="' + y.photo + '" alt="">' : '') + '</button>'; }).join('') + '</div><p class="n">' + esc(quand(choisi)) + '</p>' : '') + '</div>' +
        '<div><label class="t" for="bugt">' + esc(tt("Que s'est-il passé ?")) + '</label><textarea id="bugt" maxlength="2000" placeholder="' + esc(tt('Exemple : le bouton vert ne répond pas.')) + '"></textarea>' +
        (choisi.actions.length ? '<b class="t">' + esc(tt('Les dernières actions')) + '</b><ol>' + choisi.actions.map(function (a) { return '<li>' + esc(a.t) + '</li>'; }).join('') + '</ol>' : '') + '</div></div>' +
        '<p class="n">' + esc(tt("Part aussi : le numéro de votre famille, la version du jeu, le modèle d'appareil et le niveau. Ni nom, ni voix. Le surnom peut se voir sur la photo.")) + '</p><p class="er" role="alert"></p>' +
        '<div class="r"><button class="btn big" id="bugnon">' + esc(tt('Annuler')) + '</button><button class="btn main big" id="bugoui">' + esc(tt('Envoyer')) + '</button></div>', true);
      var q = function (s) { return w.querySelector(s); }, z = q('#bugt'); z.value = texte; z.oninput = function () { texte = z.value; q('.er').textContent = ''; };
      var c = q('#bugph'), coche = function () { joindre = !c || c.checked; q('.ph').classList.toggle('non', !joindre); }; if (c) { c.onchange = coche; coche(); }
      w.querySelectorAll('[data-i]').forEach(function (y) { y.onclick = function () { choisi = tousx[+y.dataset.i]; joindre = true; dessine(); }; });
      // « Annuler » : ce bug n'est pas gardé, un parent l'a vu ; les autres photos restent
      q('#bugnon').onclick = dernier = function () { oter(choisi.cle); fermer(); };
      q('#bugoui').onclick = function () {
        if (!texte.trim()) { q('.er').textContent = tt('Écrivez quelques mots pour nous aider.'); z.focus(); return; }
        var vu = !ESSAI; try { vu = vu || !!localStorage.getItem(K_ACC); } catch (e) {} // les familles de l'essai seulement
        if (vu) part(); else accord(dessine, part);
      };
      function part() {
        var o = w.querySelector('#bugoui'); o.disabled = true; o.textContent = tt('Envoi…'); w.querySelector('#bugnon').disabled = true; dernier = null;
        choisi.texte = texte.trim(); if (!joindre) choisi.photo = ''; choisi.etat = 'envoi';
        ranger(choisi).then(function () { return navigator.onLine === false ? 'reseau' : poster(choisi); }).then(function (r) { if (r === 'oui' || r === 'non') oter(choisi.cle); fin(r); });
      }
    }
    dessine();
  }
  var quand = function (y) { return new Date(y.at).toLocaleString(typeof UI_LOC !== 'undefined' ? UI_LOC : undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' }); };
  function fin(r) {
    var T = { oui: [tt('Merci !'), tt('Le bug est envoyé. Nous allons le regarder.')], reseau: [tt('Bug gardé'), tt("Il n'y a pas de réseau. Le bug partira tout seul dès que l'appareil sera connecté.")],
      tard: [tt('Bug gardé'), tt("L'envoi n'a pas marché cette fois. Le bug partira tout seul un peu plus tard.")], non: [tt("Le bug n'est pas parti"), tt("L'envoi a été refusé. Écrivez-nous plutôt par message.")] }[r];
    fenetre('<h2 id="bugh">' + esc(T[0]) + '</h2><p>' + esc(T[1]) + '</p><div class="r"><button class="btn main big" id="bugoui">' + esc(tt('Revenir au jeu')) + '</button></div>');
    w.querySelector('#bugoui').onclick = dernier = fermer;
  }
})();
