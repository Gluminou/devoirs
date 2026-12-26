/* Geography questions that are not « find this place on the map » (4.53, Glums: geography follows the
   programme of cycle 2, BO n°22 of 28 May 2026). Two themes:
   - monde: the Earth (globe and planisphère, land and sea, France, where people live, the oceans between
     the continents);
   - ecole: around school (left and right seen from behind, the plan of the classroom, the plan of the
     neighbourhood and a walk on it).
   Each item builds one question with Math.random (index.html seeds it, so a question can be rebuilt):
   {say, a, fix, choices:[id], labels:{id: text}, pics:{id: svg}, pic: svg, map: {view, mode, hi, tap, oceans}, v}
   v tells two drawings of the same item apart (a Test never asks the same question twice).
   Choices that are places (eu, atl, fr...) take their name from geo.js. No text and no digit in the drawings. */
window.GEOQ = (() => {
  const S = 'stroke="#2A2340" stroke-linejoin="round" stroke-linecap="round"';
  const rnd = n => Math.floor(Math.random() * n);
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const svg = (vb, body, cls = 'gscene') => `<svg class="${cls}" viewBox="${vb}" role="img" aria-label="dessin">${body}</svg>`;
  // texts: tt() with the written French text where a question is built; names kept in tables carry an i18n mark and are shown through tn() (tc of
  // index.html: the language is only known once the page runs, not when this file loads)
  const tn = x => (typeof tc === 'function' ? tc(x) : x), cap1 = x => x.replace(/^./, c => c.toUpperCase());
  const at = (x, y, z, body) => `<g transform="translate(${x} ${y}) scale(${z})">${body}</g>`;

  /* ---------- the art direction (backlog ART-29, doc « Monstres Malins : direction artistique »): dark violet outline, flat
     colours, one darker shade of the same hue at the bottom right, one white highlight at the top left ---------- */
  const INK = 'stroke="#2B1E3F" stroke-linejoin="round" stroke-linecap="round"';
  const dark = c => '#' + [1, 3, 5].map(i => Math.round(255 * Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 1.8)).toString(16).padStart(2, '0')).join('');
  // a block and a disc seen from above; k: width of the shade, w: outline
  const block = (x, y, w, h, r, c, k = 2.6, o = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${dark(c)}"/><rect x="${x}" y="${y}" width="${w - k}" height="${h - k}" rx="${r}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" ${INK} stroke-width="${o}"/>`;
  const disc = (x, y, r, c, o = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark(c)}"/><circle cx="${x - r * .14}" cy="${y - r * .14}" r="${r * .84}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${INK} stroke-width="${o}"/>`;
  const shine = (d, w = 1.8) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`;

  /* ---------- things standing on (0,0), about 50 high ---------- */
  const OBJ = {
    ballon: [/*i18n*/'le ballon', `<circle cy="-15" r="15" fill="#E8505B" ${S} stroke-width="2"/><path d="M-14 -20 Q0 -10 14 -20 M-10 -4 Q0 -16 10 -4" fill="none" stroke="#fff" stroke-width="2.5"/>`],
    arbre: [/*i18n*/'l\'arbre', `<path d="M-5 0 V-24 H5 V0 Z" fill="#8B5A2B" ${S} stroke-width="2"/><circle cy="-38" r="17" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="-12" cy="-28" r="11" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="12" cy="-28" r="11" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="-5" cy="-43" r="4" fill="#7ED09A"/>`],
    chat: [/*i18n*/'le chat', `<path d="M14 -4 Q26 -6 22 -24" fill="none" stroke="#F0A43A" stroke-width="5" stroke-linecap="round"/><path d="M14 -4 Q26 -6 22 -24" fill="none" ${S} stroke-width="1" opacity=".4"/><ellipse cy="-12" rx="14" ry="13" fill="#F0A43A" ${S} stroke-width="2"/><circle cy="-32" r="11" fill="#F0A43A" ${S} stroke-width="2"/><path d="M-10 -37 L-9 -48 L-2 -41 M10 -37 L9 -48 L2 -41" fill="#F0A43A" ${S} stroke-width="2"/><circle cx="-4" cy="-33" r="1.8" fill="#2A2340"/><circle cx="4" cy="-33" r="1.8" fill="#2A2340"/><path d="M-2 -28 L0 -26 L2 -28" fill="none" ${S} stroke-width="1.4"/>`],
    fleur: [/*i18n*/'la fleur', `<path d="M0 0 V-26" stroke="#3F8F4A" stroke-width="4" stroke-linecap="round"/><path d="M0 -10 Q10 -16 12 -8 Q4 -4 0 -10 Z" fill="#4CB87A" ${S} stroke-width="1.5"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-41" rx="6" ry="9" transform="rotate(${a} 0 -32)" fill="#F07AA8" ${S} stroke-width="1.5"/>`).join('')}<circle cy="-32" r="5.5" fill="#F5C542" ${S} stroke-width="1.5"/>`],
    banc: [/*i18n*/'le banc', `<path d="M-24 -14 H24 M-24 -22 H24" stroke="#B7894A" stroke-width="6" stroke-linecap="round"/><path d="M-24 -14 H24 M-24 -22 H24" fill="none" ${S} stroke-width="1" opacity=".35"/><path d="M-18 -14 V0 M18 -14 V0 M-20 -22 V-34 H20 V-22" fill="none" ${S} stroke-width="3"/><path d="M-20 -30 H20" stroke="#B7894A" stroke-width="5"/>`],
    lampe: [/*i18n*/'le lampadaire', `<path d="M0 0 V-52" ${S} stroke-width="4"/><path d="M-6 0 H6" ${S} stroke-width="4"/><path d="M-9 -52 H9 L5 -62 H-5 Z" fill="#5E6B7A" ${S} stroke-width="2"/><circle cy="-49" r="4" fill="#F5C542"/>`]
  };
  const FRONT = {
    maison: [/*i18n*/'la maison', `<path d="M-40 0 V-38 H40 V0 Z" fill="#FFF1D6" ${S} stroke-width="2.4"/><path d="M-48 -36 L0 -70 L48 -36 Z" fill="#D6455D" ${S} stroke-width="2.4"/><path d="M-9 0 V-22 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/><path d="M-32 -28 H-18 V-16 H-32 Z M18 -28 H32 V-16 H18 Z" fill="#A9DAF3" ${S} stroke-width="2"/>`],
    ecole: [/*i18n*/'l\'école', `<path d="M-46 0 V-44 H46 V0 Z" fill="#F7E2A8" ${S} stroke-width="2.4"/><path d="M-52 -42 H52 L46 -54 H-46 Z" fill="#5B8DEF" ${S} stroke-width="2.4"/><path d="M-12 -54 V-70 H12 V-54" fill="#F7E2A8" ${S} stroke-width="2"/><circle cy="-62" r="4" fill="#F5C542" ${S} stroke-width="1.4"/><path d="M-9 0 V-24 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/><path d="M-38 -34 H-24 V-20 H-38 Z M24 -34 H38 V-20 H24 Z" fill="#A9DAF3" ${S} stroke-width="2"/>`]
  };
  const pic = (o, vb = '-36 -74 72 78') => svg(vb, o[1], 'gpic');

  /* ---------- a child seen from behind (so her right is on our right), feet on (0,0) ---------- */
  const KIDS = [{ n: 'Lou', il: 'elle', hair: '#6B3E26', shirt: '#8E6BE8', girl: 1 }, { n: 'Tom', il: 'il', hair: '#2A2340', shirt: '#4CB87A', girl: 0 },
    { n: 'Lina', il: 'elle', hair: '#E3B25A', shirt: '#F0A43A', girl: 1 }, { n: 'Sami', il: 'il', hair: '#8B5A2B', shirt: '#5B8DEF', girl: 0 }];
  function kid(k, hold) { // hold: {side: 1 right / -1 left, body: svg drawn at the hand}
    const skin = '#F2C9A5', arm = s => { const up = hold && hold.side === s;
      const hx = s * (up ? 30 : 24), hy = up ? -40 : -30;
      return `<path d="M${s * 14} -56 Q${s * 22} -50 ${hx} ${hy}" fill="none" stroke="${k.shirt}" stroke-width="9" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="5" fill="${skin}" ${S} stroke-width="1.4"/>${up ? at(hx, hy, 1, hold.body) : ''}`; };
    return `<ellipse cy="2" rx="22" ry="4" fill="#000" opacity=".15"/>
     <path d="M-7 -2 V-28 M7 -2 V-28" stroke="#3D5A99" stroke-width="10" stroke-linecap="round"/><ellipse cx="-8" cy="-1" rx="7" ry="4" fill="#2A2340"/><ellipse cx="8" cy="-1" rx="7" ry="4" fill="#2A2340"/>
     ${arm(-1)}${arm(1)}<path d="M-17 -26 Q-19 -60 0 -62 Q19 -60 17 -26 Z" fill="${k.shirt}" ${S} stroke-width="2"/>
     <path d="M-11 -56 H11 Q13 -56 13 -50 V-34 Q13 -30 9 -30 H-9 Q-13 -30 -13 -34 V-50 Q-13 -56 -11 -56 Z" fill="#D6455D" ${S} stroke-width="2"/><path d="M-9 -44 H9" stroke="#2A2340" stroke-width="1.4"/>
     <rect x="-4" y="-66" width="8" height="6" fill="${skin}"/><circle cx="-15" cy="-77" r="4" fill="${skin}" ${S} stroke-width="1.4"/><circle cx="15" cy="-77" r="4" fill="${skin}" ${S} stroke-width="1.4"/>
     <circle cy="-79" r="16" fill="${k.hair}" ${S} stroke-width="2"/>${k.girl ? `<path d="M-4 -68 Q0 -50 4 -68" fill="${k.hair}" ${S} stroke-width="1.6"/><circle cy="-67" r="3.5" fill="#F07AA8"/>` : `<path d="M-8 -90 Q0 -96 8 -90" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>`}`;
  }
  // a walk toward the house or the school, one thing on each side of her
  function sideScene(k, L, R, F, U) { // U: on the roof, so neither on her left nor on her right
    const body = `<rect width="300" height="200" fill="#EAF6FF"/><rect y="104" width="300" height="96" fill="#CFE8B0"/>
     <path d="M130 104 L170 104 L215 200 L85 200 Z" fill="#EBD9B4"/>${at(150, 106, 1, FRONT[F][1])}${at(150, 40, .7, OBJ[U][1])}
     ${at(56, 182, 1.25, OBJ[L][1])}${at(244, 182, 1.25, OBJ[R][1])}${at(150, 190, 1.1, kid(k))}`;
    return svg('0 0 300 200', body);
  }
  function sideQ(right) {
    const k = KIDS[rnd(KIDS.length)], U = ['chat', 'ballon'][rnd(2)], [L, R] = shuf(Object.keys(OBJ).filter(x => x !== U)).slice(0, 2), F = rnd(2) ? 'maison' : 'ecole', a = right ? R : L;
    const labels = { [L]: tn(OBJ[L][0]), [R]: tn(OBJ[R][0]), [U]: tn(OBJ[U][0]), [F]: tn(FRONT[F][0]) }, pics = { [L]: pic(OBJ[L]), [R]: pic(OBJ[R]), [U]: pic(OBJ[U]), [F]: pic(FRONT[F], '-54 -74 108 78') };
    const n = k.n, x = labels[a], f = cap1(labels[F]);
    return { say: right ? (k.girl ? tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa droite ?|elle', { n }) : tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa droite ?|il', { n }))
      : (k.girl ? tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa gauche ?|elle', { n }) : tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa gauche ?|il', { n })), pic: sideScene(k, L, R, F, U),
      choices: shuf([L, R, F, U]), labels, pics, a,
      fix: right ? (k.girl ? tt('À sa droite, du côté de sa main droite, il y a {x}. {f} est devant elle.', { x, f }) : tt('À sa droite, du côté de sa main droite, il y a {x}. {f} est devant lui.', { x, f }))
        : (k.girl ? tt('À sa gauche, du côté de sa main gauche, il y a {x}. {f} est devant elle.', { x, f }) : tt('À sa gauche, du côté de sa main gauche, il y a {x}. {f} est devant lui.', { x, f })),
      v: k.n + L + R + F + U };
  }
  function handQ() {
    const k = KIDS[rnd(KIDS.length)], side = rnd(2) ? 1 : -1, col = ['#E8505B', '#5B8DEF', '#F5C542', '#4CB87A'][rnd(4)];
    const balloon = `<path d="M0 0 Q${side * 8} -30 ${side * 4} -58" fill="none" ${S} stroke-width="1.4"/><ellipse cx="${side * 4}" cy="-74" rx="13" ry="16" fill="${col}" ${S} stroke-width="2"/><path d="M${side * 4 - 2} -58 L${side * 4} -55 L${side * 4 + 2} -58" fill="${col}" ${S} stroke-width="1.2"/><ellipse cx="${side * 4 - 5}" cy="-80" rx="3" ry="5" fill="#fff" opacity=".5"/>`;
    const body = `<rect width="300" height="200" fill="#EAF6FF"/><rect y="150" width="300" height="50" fill="#CFE8B0"/>${at(150, 188, 1.55, kid(k, { side, body: balloon }))}`;
    const n = k.n, g = k.girl;
    return { say: g ? tt('{n} nous tourne le dos. Dans quelle main tient-elle le ballon ?', { n }) : tt('{n} nous tourne le dos. Dans quelle main tient-il le ballon ?', { n }), pic: svg('0 0 300 200', body),
      choices: ['g', 'd'], labels: g ? { g: tt('Sa main gauche|elle'), d: tt('Sa main droite|elle') } : { g: tt('Sa main gauche|il'), d: tt('Sa main droite|il') }, a: side > 0 ? 'd' : 'g',
      fix: side > 0 ? (g ? tt('{n} tient le ballon dans sa main droite. Comme elle nous tourne le dos, sa droite est aussi de notre côté droit.', { n }) : tt('{n} tient le ballon dans sa main droite. Comme il nous tourne le dos, sa droite est aussi de notre côté droit.', { n }))
        : (g ? tt('{n} tient le ballon dans sa main gauche. Comme elle nous tourne le dos, sa droite est aussi de notre côté droit.', { n }) : tt('{n} tient le ballon dans sa main gauche. Comme il nous tourne le dos, sa droite est aussi de notre côté droit.', { n })), v: k.n + side + col };
  }

  /* ---------- the plan of the classroom, seen from above ----------
     The light never turns: the plan is mirrored by its positions, never by a flip. */
  // a chair: the seat, and its back on the side away from the table (b: 1 below, -1 above)
  const chair = (x, y, c, b) => block(x - 5, y - 5, 10, 10, 3, c, 2, 1.6) + block(x - 6, b > 0 ? y + 3.4 : y - 7, 12, 3.6, 1.8, c, 1, 1.6);
  const cushion = (x, y, a, c) => { const p = 'M-7 -7 Q0 -5 7 -7 Q5 0 7 7 Q0 5 -7 7 Q-5 0 -7 -7 Z'; return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${p}" fill="${c}"/><path d="M7 -7 Q5 0 7 7 Q0 5 -7 7 Q-6.5 5.5 -6 3.6 Q0 2.5 3.2 3.4 Q2.6 -2 3.8 -6.3 Z" fill="${dark(c)}"/><path d="${p}" fill="none" ${INK} stroke-width="1.7"/><path d="M-4 -1.5 V-3.8 H-1.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
  const TOP = { // top views, centred on (0,0); [name, drawing(s)], s: 1, or -1 on the mirrored plan
    tableau: [/*i18n*/'le tableau', () => block(-38, -6, 76, 12, 2.5, '#B9793A', 2.4) + `<rect x="-34.5" y="-3.6" width="69" height="5.6" rx="1" fill="#22A35A"/>${shine('M-31 -1.6 H-21')}<path d="M8 3.8 H13" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M17 3.8 H21" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/><path d="M25 3.8 H29" stroke="#F472B6" stroke-width="2" stroke-linecap="round"/>`],
    bureau: [/*i18n*/'le bureau de la maîtresse', () => chair(0, -13, '#E5484D', -1) + block(-26, -9, 52, 25, 4, '#D9944A', 3.2) + shine('M-21 -4.5 H-13')
      + `<rect x="-9" y="-3" width="9" height="12" rx="1" fill="#fff" ${INK} stroke-width="1.4"/><rect x="0" y="-3" width="9" height="12" rx="1" fill="#E3E8F5" ${INK} stroke-width="1.4"/><path d="M-6.5 1 H-2.5 M-6.5 4.5 H-2.5 M2.5 1 H6.5 M2.5 4.5 H6.5" stroke="#8FA0C8" stroke-width="1.2" stroke-linecap="round"/>${disc(17, 3, 4.6, '#E5484D', 1.5)}<path d="M17 1.5 Q17.5 -3 21.5 -3.5 Q21 0.5 17 1.5 Z" fill="#22C55E" ${INK} stroke-width="1.2"/>`],
    lavabo: [/*i18n*/'le lavabo', s => block(-11, -16, 22, 32, 5, '#EEF2FA', 2.6) + `<ellipse cx="${2 * s}" rx="6.5" ry="10.5" fill="#7DD3FC" ${INK} stroke-width="1.6"/>${shine(`M${2 * s - 3} -3.5 Q${2 * s - 2.6} -6 ${2 * s - .6} -7.2`)}<circle cx="${3 * s}" cy="2.5" r="1.5" fill="#2B1E3F"/><path d="M${-10 * s} 0 H${-3 * s}" ${INK} stroke-width="5.6"/><path d="M${-9.6 * s} 0 H${-3.2 * s}" stroke="#A9B4C6" stroke-width="2.8" stroke-linecap="round"/>`],
    lecture: [/*i18n*/'le coin lecture', () => { const B = [['#E5484D', 5], ['#FDE047', 4], ['#3D8BF2', 6], ['#22C55E', 4.5], ['#F472B6', 5], ['#F97316', 4], ['#C4B5FD', 5.5]]; let x = -19.5;
      return block(-23, -26, 46, 37, 9, '#F9A8D4', 3) + `<rect x="-18.5" y="-21.5" width="36" height="27" rx="6" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3.5 3"/>`
        + cushion(-9.5, -11.5, -8, '#FDE047') + cushion(9.5, -5, 12, '#7DD3FC')
        + `<g transform="rotate(-14 -7 2)"><path d="M-13 -1.5 Q-10 -3 -7 -1.5 Q-4 -3 -1 -1.5 V5.5 Q-4 4 -7 5.5 Q-10 4 -13 5.5 Z" fill="#fff" ${INK} stroke-width="1.5"/><path d="M-7 -1.5 V5.5" ${INK} stroke-width="1.3"/></g>`
        + block(-23, 13, 46, 13, 2, '#A9672F', 2.4) + B.map(([c, w]) => { const r = `<rect x="${x}" y="16" width="${w}" height="6.5" fill="${c}" ${INK} stroke-width="1.1"/>`; x += w + .9; return r; }).join(''); }],
    poubelle: [/*i18n*/'la poubelle', () => disc(0, 0, 10, '#A9B4C6') + shine('M-7.3 -2.2 Q-6.3 -5.6 -3.4 -7', 1.4) + `<circle r="6.6" fill="#4B4468" ${INK} stroke-width="1.5"/><path d="M.6 1.6 L3.6 -.4 L6 1.4 L5 4.6 L1.8 5 Z" fill="#FDE047" ${INK} stroke-width="1.1"/><path d="M-5 -.6 L-3.2 -4.2 L.4 -4.6 L2.2 -1.6 L.6 2 L-3 2.6 Z" fill="#fff" ${INK} stroke-width="1.2"/><path d="M-2.6 -1.8 L-.6 -.8 L-1.4 1" fill="none" stroke="#8FA0C8" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`],
    // s = 1: the hinge is on the left of the gap
    porte: [/*i18n*/'la porte', s => `<path d="M${-15 * s} -33 A34 34 0 0 ${s > 0 ? 1 : 0} ${17 * s} -4" fill="none" stroke="#2B1E3F" stroke-width="1.8" stroke-dasharray=".1 4.2" stroke-linecap="round"/>${block(-17 * s - 2.6, -35, 5.2, 37, 1.5, '#D9944A', 1.6, 1.8)}<circle cx="${-12.8 * s}" cy="-29" r="1.9" fill="#FDE047" ${INK} stroke-width="1.2"/>`],
    fenetre: [/*i18n*/'les fenêtres', () => block(-5.5, -18, 11, 36, 2, '#FFFFFF', 0) + `<rect x="-2.7" y="-15" width="5.4" height="13.5" fill="#7DD3FC"/><rect x="-2.7" y="1.5" width="5.4" height="13.5" fill="#7DD3FC"/>${shine('M-1 -8.5 L1 -12.5', 1.4)}${shine('M-1 8 L1 4', 1.4)}`]
  };
  function classPlan(m) { // m: mirrored left-right (windows and reading corner on the left)
    const s = m ? -1 : 1, X = x => m ? 300 - x : x, put = (id, x, y) => at(X(x), y, 1, TOP[id][1](s));
    const desk = (x, y) => chair(x - 7.5, y + 14, '#3D8BF2', 1) + chair(x + 7.5, y + 14, '#3D8BF2', 1) + block(x - 16, y - 9, 32, 18, 3, '#FFD98A', 2.6) + shine(`M${x - 12.5} ${y - 5.5} H${x - 8}`, 1.6)
      + `<rect x="${x - 9.5}" y="${y - 2.5}" width="6.5" height="7" rx=".8" fill="#fff" ${INK} stroke-width="1.2"/><rect x="${x + 4}" y="${y - 2.5}" width="6.5" height="7" rx=".8" fill="#fff" ${INK} stroke-width="1.2"/><path d="M${x - 7.6} ${y + 1} h2.7 M${x + 5.9} ${y + 1} h2.7" stroke="#8FA0C8" stroke-width="1.2" stroke-linecap="round"/>`;
    // the walls, then the floor; the gap of the door is in the bottom wall
    const walls = `<rect x="16" y="10" width="268" height="180" rx="4" fill="#C98F55"/><rect x="16" y="10" width="268" height="180" rx="4" fill="none" ${INK} stroke-width="2.4"/><rect x="25" y="19" width="250" height="162" fill="#FFF4DC" ${INK} stroke-width="2"/>
     <rect x="${X(66) - 17}" y="179" width="34" height="12.3" fill="#FFF4DC"/><path d="M${X(66) - 17} 181 V190 M${X(66) + 17} 181 V190" ${INK} stroke-width="2.2"/>`;
    return svg('0 0 300 200', `<rect width="300" height="200" fill="#EDE9FE"/>${walls}
     ${put('tableau', 150, 22)}${put('bureau', 150, 51)}${put('lavabo', 37, 58)}${put('fenetre', 279.5, 52)}${put('fenetre', 279.5, 96)}
     ${[96, 150, 204].map(x => desk(x, 91) + desk(x, 131)).join('')}${put('lecture', 250.5, 152.5)}${put('porte', 66, 184)}${put('poubelle', 100, 168)}`);
  }
  const topPic = id => { const r = { poubelle: 13, lavabo: 20 }[id] || 30; return svg(`${-r} ${-r} ${2 * r} ${2 * r}`, TOP[id][1](1), 'gpic'); };
  function planQ() {
    const m = rnd(2), t = rnd(4), base = { pic: classPlan(m), v: t + '' + m };
    const four = (a, others, say, fix) => Object.assign(base, { say, a, choices: shuf([a, ...others]), labels: Object.fromEntries([a, ...others].map(x => [x, tn(TOP[x][0])])), pics: Object.fromEntries([a, ...others].map(x => [x, topPic(x)])), fix });
    if (t === 0) return four('bureau', ['lavabo', 'lecture', 'poubelle'], tt('Sur le plan de la classe, qu\'y a-t-il juste devant le tableau ?'), tt('Juste devant le tableau, il y a le bureau de la maîtresse.'));
    if (t === 1) return four('poubelle', ['bureau', 'lecture', 'lavabo'], tt('Sur le plan de la classe, qu\'est-ce qui est tout près de la porte ?'), tt('Tout près de la porte, il y a la poubelle.'));
    const win = t === 2, right = !m; // windows and reading corner are on the right of the plan, on the left when mirrored
    return Object.assign(base, { say: win ? tt('Sur le plan de la classe, de quel côté sont les fenêtres ?') : tt('Sur le plan de la classe, où est le coin lecture ?'),
      choices: ['hg', 'hd', 'g', 'd'], labels: win ? { hg: tt('En haut'), hd: tt('En bas'), g: tt('À gauche'), d: tt('À droite') } : { hg: tt('En haut à gauche'), hd: tt('En haut à droite'), g: tt('En bas à gauche'), d: tt('En bas à droite') }, a: right ? 'd' : 'g',
      fix: win ? (right ? tt('Les fenêtres sont à droite du plan.') : tt('Les fenêtres sont à gauche du plan.')) : (right ? tt('Le coin lecture est en bas à droite du plan.') : tt('Le coin lecture est en bas à gauche du plan.')) });
  }
  const aboveQ = () => ({ say: tt('Voici le plan de la classe. Sur un plan, on voit la classe comment ?'), pic: classPlan(0),
    choices: ['dessus', 'face', 'rue', 'cote'], labels: { dessus: tt('D\'en haut, comme un oiseau'), face: tt('De face, comme sur une photo'), rue: tt('De loin, depuis la rue'), cote: tt('De côté, depuis la porte') }, a: 'dessus',
    fix: tt('Un plan montre les choses vues d\'en haut, comme si on volait au-dessus de la classe.') });

  /* ---------- the plan of the neighbourhood: six places on both sides of a street ---------- */
  const PLACE = {
    maison: [/*i18n*/'la maison de Tom', FRONT.maison[1]],
    ecole: [/*i18n*/'l\'école', FRONT.ecole[1]],
    boulangerie: [/*i18n*/'la boulangerie', `<path d="M-40 0 V-40 H40 V0 Z" fill="#FFE3C2" ${S} stroke-width="2.4"/><path d="M-44 -40 H44 L38 -52 H-38 Z" fill="#F0A43A" ${S} stroke-width="2.2"/><path d="M-24 -26 Q0 -44 24 -26 Q0 -18 -24 -26 Z" fill="#D9A04A" ${S} stroke-width="2"/><path d="M-12 -32 L-8 -24 M0 -34 L2 -25 M12 -32 L10 -24" ${S} stroke-width="1.4"/><path d="M-9 0 V-16 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/>`],
    parc: [/*i18n*/'le parc', `${at(-20, 0, .9, OBJ.arbre[1])}${at(20, 0, .75, OBJ.arbre[1])}${at(0, 2, .6, OBJ.fleur[1])}`],
    piscine: [/*i18n*/'la piscine', `<rect x="-42" y="-34" width="84" height="34" rx="6" fill="#5BC0EB" ${S} stroke-width="2.4"/><path d="M-36 -23 H36 M-36 -12 H36" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><path d="M30 -34 V-48 M38 -34 V-48 M30 -44 H38 M30 -39 H38" ${S} stroke-width="2"/>`],
    pharmacie: [/*i18n*/'la pharmacie', `<path d="M-40 0 V-40 H40 V0 Z" fill="#EAF6EA" ${S} stroke-width="2.4"/><path d="M-44 -40 H44 L38 -50 H-38 Z" fill="#4CB87A" ${S} stroke-width="2.2"/><path d="M-6 -36 H6 V-30 H12 V-18 H6 V-12 H-6 V-18 H-12 V-30 H-6 Z" fill="#2FA84F" ${S} stroke-width="1.6"/><path d="M20 0 V-16 H32 V0" fill="#8B5A2B" ${S} stroke-width="2"/>`]
  };
  const SLOT = [[55, 0], [150, 0], [245, 0], [55, 1], [150, 1], [245, 1]]; // [x, row]: row 0 above the street, 1 below
  function town(ids, path) { // ids: place in each slot; path: [from slot, to slot]
    let body = `<rect width="300" height="210" fill="#DDEFC7"/><rect y="92" width="300" height="28" fill="#C9C3B6"/><path d="M0 106 H300" stroke="#fff" stroke-width="2.4" stroke-dasharray="12 9"/>`;
    SLOT.forEach(([x, r], j) => { body += `<rect x="${x - 44}" y="${r ? 128 : 12}" width="88" height="72" rx="10" fill="#EEF7E4" stroke="#B9D99F" stroke-width="2"/>`;
      body += at(x, r ? 190 : 80, .82, PLACE[ids[j]][1]); body += `<path d="M${x - 5} ${r ? 120 : 80} V${r ? 128 : 92}" stroke="#C9C3B6" stroke-width="7"/>`; });
    if (path) { const [f, t] = path.map(j => SLOT[j]), y0 = f[1] ? 124 : 88, y1 = t[1] ? 124 : 88;
      const d = `M${f[0] - 5} ${y0} V${f[1] ? 112 : 100} H${t[0] - 5} V${y1}`, dir = t[1] ? 1 : -1;
      body += `<circle cx="${f[0] - 5}" cy="${y0}" r="5" fill="#D6455D" ${S} stroke-width="1.4"/><path d="${d}" fill="none" stroke="#D6455D" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>
       <path d="M${t[0] - 13} ${y1 - dir * 4} L${t[0] - 5} ${y1 + dir * 8} L${t[0] + 3} ${y1 - dir * 4} Z" fill="#D6455D" ${S} stroke-width="1.4"/>`; }
    return svg('0 0 300 210', body);
  }
  const placePic = id => svg('-50 -74 100 78', PLACE[id][1], 'gpic');
  const placeQ = (ids, a, say, fix, pathTo, avoid) => { const others = shuf(ids.filter(x => x !== a && !avoid.includes(x))).slice(0, 3), ch = [a, ...others];
    return { say, pic: town(ids, pathTo), a, choices: shuf(ch.slice()), labels: Object.fromEntries(ch.map(x => [x, tn(PLACE[x][0])])), pics: Object.fromEntries(ch.map(x => [x, placePic(x)])), fix, v: ids.join('') + (pathTo || '') }; };
  function walkQ() {
    const ids = shuf(Object.keys(PLACE)), h = ids.indexOf('maison');
    let t; do t = rnd(6); while (t === h);
    // French: « arrive à le parc » is « arrive au parc »
    return placeQ(ids, ids[t], tt('Tom part de sa maison et suit les pointillés. Où arrive-t-il ?'), tt('En suivant les pointillés, Tom arrive à {x}.', { x: tn(PLACE[ids[t]][0]) }).replace(' à le ', ' au '), [h, t], ['maison']);
  }
  function acrossQ() {
    const ids = shuf(Object.keys(PLACE)), e = ids.indexOf('ecole'), o = (e + 3) % 6;
    return placeQ(ids, ids[o], tt('Sur le plan du quartier, qu\'y a-t-il en face de l\'école, de l\'autre côté de la rue ?'), tt('En face de l\'école, de l\'autre côté de la rue, il y a {x}.', { x: tn(PLACE[ids[o]][0]) }), null, ['ecole']);
  }

  /* ---------- the Earth ---------- */
  const GLOBE = svg('0 0 200 200', `<rect width="200" height="200" fill="#F4ECD8"/><path d="M70 184 H130 L120 172 H80 Z" fill="#8B5A2B" ${S} stroke-width="2.4"/><path d="M100 172 V160" ${S} stroke-width="5"/>
    <path d="M38 40 A80 80 0 0 0 100 160" fill="none" stroke="#B7894A" stroke-width="6"/><circle cx="100" cy="92" r="64" fill="#5BC0EB" ${S} stroke-width="2.6"/>
    <path d="M62 62 Q78 48 96 58 Q104 72 92 82 Q96 98 84 112 Q70 104 72 88 Q58 80 62 62 Z M112 50 Q134 46 148 66 Q140 74 128 70 Q120 82 126 94 Q114 100 108 86 Q104 66 112 50 Z M110 116 Q130 108 142 122 Q134 140 116 138 Q106 128 110 116 Z" fill="#4CB87A" ${S} stroke-width="2"/>
    <ellipse cx="76" cy="66" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-30 76 66)"/>`);
  const WORLD = { view: 'world', mode: 'cont' };
  const OCEANS = ['atl', 'pac', 'ind'];
  const OCN = { atl: /*i18n*/'l\'océan Atlantique', pac: /*i18n*/'l\'océan Pacifique', ind: /*i18n*/'l\'océan Indien' };
  // never the Arctic here: it does lie between America and Asia, and between America and Europe
  const between = (a, say) => () => ({ say: tn(say), map: Object.assign({ oceans: true }, WORLD), choices: shuf([...OCEANS, 'med']), labels: { med: tt('La mer Méditerranée') }, a, fix: tt('C\'est {o}.', { o: tn(OCN[a]) }) });
  const monde = {
    globe: () => ({ say: tt('Comment s\'appelle cet objet qui montre la Terre en boule ?'), pic: GLOBE, choices: shuf(['globe', 'planis', 'plan', 'bouss']),
      labels: { globe: tt('Un globe'), planis: tt('Un planisphère'), plan: tt('Un plan'), bouss: tt('Une boussole') }, a: 'globe', fix: tt('C\'est un globe : la Terre en boule, ronde comme elle est vraiment.') }),
    planis: () => ({ say: tt('Comment s\'appelle cette carte qui montre toute la Terre à plat ?'), map: WORLD, choices: shuf(['globe', 'planis', 'plan', 'bouss']),
      labels: { globe: tt('Un globe'), planis: tt('Un planisphère'), plan: tt('Un plan'), bouss: tt('Une boussole') }, a: 'planis', fix: tt('C\'est un planisphère : toute la Terre dessinée à plat, pour la voir d\'un seul coup.') }),
    ronde: () => ({ say: tt('Quelle est la vraie forme de la Terre ?'), choices: shuf(['boule', 'assiette', 'cube', 'pyra']),
      labels: { boule: tt('Une boule'), assiette: tt('Une assiette plate'), cube: tt('Un cube'), pyra: tt('Une pyramide') }, a: 'boule', fix: tt('La Terre est ronde comme une boule. Le planisphère la montre à plat pour qu\'on voie tout.') }),
    // CON-141: four answers (was water or land)
    eau: () => ({ say: tt('Sur la Terre, qu\'y a-t-il le plus ?'), map: WORLD, choices: shuf(['eau', 'terre', 'glace', 'sable']),
      labels: { eau: tt('De l\'eau, les océans'), terre: tt('De la terre, les continents'), glace: tt('De la glace, la banquise'), sable: tt('Du sable, les déserts') }, a: 'eau', fix: tt('Il y a beaucoup plus d\'eau : les océans couvrent presque toute la Terre.') }),
    'tap-fr': () => ({ say: tt('Touche la France.'), map: { view: 'europe', mode: 'plain', tap: true }, a: 'fr', fix: tt('C\'est ici : la France.') }),
    'france-eu': () => ({ say: tt('La France est en orange. Sur quel continent est-elle ?'), map: { view: 'world', mode: 'plain', hi: 'fr' }, choices: shuf(['eu', 'am', 'af', 'as']), a: 'eu', fix: tt('La France est en Europe.') }),
    'france-oc': () => ({ say: tt('Quel océan touche les côtes de la France métropolitaine ?'), map: { view: 'europe', mode: 'plain', hi: 'fr', oceans: true }, choices: shuf([...OCEANS, 'arc']), a: 'atl', fix: tt('C\'est l\'océan Atlantique, à l\'ouest de la France.') }),
    peuple: () => ({ say: tt('Sur quel continent vivent le plus de personnes ?'), map: WORLD, choices: shuf(['as', 'eu', 'oc', 'af']), a: 'as', fix: tt('C\'est en Asie : plus de la moitié des habitants de la Terre y vivent.') }),
    vide: () => ({ say: tt('Sur quel continent presque personne ne vit, parce qu\'il y fait trop froid ?'), map: WORLD, choices: shuf(['an', 'eu', 'af', 'am']), a: 'an', fix: tt('En Antarctique : il y fait si froid que seuls quelques savants y vivent un moment.') }),
    // CON-141: four continents (was Europe or Oceania); « peuple » already asks where the most people live (Asia)
    'eu-oc': () => ({ say: tt('Parmi ces quatre continents, sur lequel vivent le moins de personnes ?'), map: WORLD, choices: shuf(['oc', 'eu', 'as', 'af']), a: 'oc', fix: tt('En Océanie : elle est grande, mais peu de personnes y vivent.') }),
    'entre-atl': between('atl', /*i18n*/'Quel océan est entre l\'Amérique et l\'Europe ?'),
    'entre-pac': between('pac', /*i18n*/'Quel océan est entre l\'Amérique et l\'Asie ?'),
    'entre-ind': between('ind', /*i18n*/'Quel océan est entre l\'Afrique et l\'Océanie ?'),
    grand: () => ({ say: tt('Quel est le plus grand océan de la Terre ?'), map: Object.assign({ oceans: true }, WORLD), choices: shuf([...OCEANS, 'arc']), a: 'pac', fix: tt('C\'est l\'océan Pacifique, le plus grand de tous.') })
  };
  /* ---------- CE1: the world (4.57) ---------- */
  const T = (say, choices, a, fix, labels, map) => () => ({ say: tn(say), choices: shuf(choices.slice()), a, fix: tn(fix),
    labels: labels && Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, tn(v)])), map });
  Object.assign(monde, {
    'fleuve-mer': T(/*i18n*/"Un fleuve, c'est un cours d'eau qui se jette…", ['mer', 'riv', 'lac'], 'mer', /*i18n*/"Un fleuve se jette dans la mer ou dans l'océan.",
      { mer: /*i18n*/"Dans la mer ou l'océan", riv: /*i18n*/'Dans une rivière', lac: /*i18n*/'Dans une flaque' }),
    riviere: T(/*i18n*/"Une rivière, c'est un cours d'eau qui se jette…", ['fl', 'mer', 'des'], 'fl', /*i18n*/"Une rivière se jette dans un fleuve ou dans une autre rivière. Le fleuve, lui, va jusqu'à la mer.",
      { fl: /*i18n*/'Dans un fleuve ou une autre rivière', mer: /*i18n*/"Toujours dans l'océan", des: /*i18n*/'Dans le désert' }),
    'nil-desert': T(/*i18n*/'Quel grand fleuve traverse le désert du Sahara ?', ['nil', 'amazone', 'mississippi'], 'nil', /*i18n*/"C'est le Nil : il apporte l'eau au milieu du désert, en Égypte."),
    'amazone-foret': T(/*i18n*/"L'Amazone traverse une immense forêt où il fait chaud et humide. Dans quelle zone de climat ?", ['chaude', 'temperee', 'froide'], 'chaude', /*i18n*/"L'Amazone coule dans la zone chaude, près de l'équateur."),
    'foyer-as': T(/*i18n*/'Où vivent le plus de personnes sur la Terre ?', ['asie', 'sahara', 'antarc'], 'asie', /*i18n*/"En Asie de l'Est et du Sud, en Chine et en Inde : c'est le plus grand foyer de peuplement.",
      { asie: /*i18n*/"En Asie de l'Est et du Sud", sahara: /*i18n*/'Dans le Sahara', antarc: /*i18n*/'En Antarctique' }),
    'peu-montagne': T(/*i18n*/'Pourquoi vit-on peu en haute montagne ?', ['dur', 'air', 'chaud'], 'dur', /*i18n*/"En haute montagne il fait froid, et c'est difficile de construire et de cultiver.",
      { dur: /*i18n*/"Il fait froid, c'est difficile d'y cultiver", air: /*i18n*/"Il n'y a pas d'air du tout", chaud: /*i18n*/'Il y fait trop chaud' }),
    'peu-desert': T(/*i18n*/'Pourquoi le Sahara a-t-il très peu d\'habitants ?', ['eau', 'froid', 'mer'], 'eau', /*i18n*/"Il y a très peu d'eau : on vit surtout près des oasis et du Nil.",
      { eau: /*i18n*/"Il y a très peu d'eau", froid: /*i18n*/'Il y fait trop froid', mer: /*i18n*/'La mer le recouvre' }),
    'antarc-desert': T(/*i18n*/"Pourquoi dit-on que l'Antarctique est un désert ?", ['sec', 'sable', 'chaud'], 'sec', /*i18n*/"Un désert, c'est un endroit où il tombe très peu de pluie ou de neige. Il peut être chaud ou froid.",
      { sec: /*i18n*/'Il y tombe très peu de neige ou de pluie', sable: /*i18n*/'Il est couvert de sable', chaud: /*i18n*/'Il y fait très chaud' }),
    'chaude-ou': T(/*i18n*/'Où se trouve la zone chaude ?', ['equ', 'pol', 'fr'], 'equ', /*i18n*/"La zone chaude entoure l'équateur, au milieu de la Terre.",
      { equ: /*i18n*/"Au milieu de la Terre, autour de l'équateur", pol: /*i18n*/'Autour des pôles', fr: /*i18n*/'Seulement en France' }),
    'froide-ou': T(/*i18n*/'Où se trouvent les zones froides ?', ['pol', 'equ', 'af'], 'pol', /*i18n*/'Les zones froides sont autour des deux pôles, tout en haut et tout en bas de la Terre.',
      { pol: /*i18n*/'Autour des pôles', equ: /*i18n*/"Autour de l'équateur", af: /*i18n*/"Au milieu de l'Afrique" }),
    'france-zone': T(/*i18n*/'Dans quelle zone de climat se trouve la France ?', ['temperee', 'chaude', 'froide'], 'temperee', /*i18n*/"La France est dans la zone tempérée : ni trop chaud, ni trop froid, avec quatre saisons."),
    'andes-ou': T(/*i18n*/'Les Andes sont des montagnes de quel continent ?', ['am', 'as', 'af'], 'am', /*i18n*/"Les Andes longent l'ouest de l'Amérique du Sud."),
    'himalaya-ou': T(/*i18n*/"L'Himalaya, les plus hautes montagnes du monde, est sur quel continent ?", ['as', 'eu', 'am'], 'as', /*i18n*/"L'Himalaya est en Asie. Le mont Everest y est le plus haut sommet du monde."),
    'ville-hk': T(/*i18n*/'Hong Kong est une très grande ville de quel continent ?', ['as', 'oc', 'eu'], 'as', /*i18n*/'Hong Kong est en Asie, au sud de la Chine.')
  });

  /* ---------- CP: the cardinal points on the planisphère (backlog CON-26, programme of cycle 2, BO n°22 of 28 May 2026:
     « se repérer sur un planisphère »). The compass rose in the corner of the map shows the North. ---------- */
  const DIRL = { haut: /*i18n*/'En haut', bas: /*i18n*/'En bas', gauche: /*i18n*/'À gauche', droite: /*i18n*/'À droite' };
  const DIRS = ['haut', 'bas', 'gauche', 'droite'];
  const WROSE = Object.assign({ rose: 1 }, WORLD);
  const NS = { nord: /*i18n*/'Au nord', sud: /*i18n*/'Au sud', est: /*i18n*/'À l\'est', ouest: /*i18n*/'À l\'ouest' };
  Object.assign(monde, {
    'ou-nord': T(/*i18n*/'La rose des vents, dans le coin de la carte, montre le Nord. Où est le Nord sur la carte ?', DIRS, 'haut',
      /*i18n*/"Le Nord est en haut de la carte. Le Sud est en bas, l'Est à droite et l'Ouest à gauche.", DIRL, WROSE),
    'ou-sud': T(/*i18n*/'Où est le Sud sur la carte ?', DIRS, 'bas', /*i18n*/'Le Sud est en bas de la carte, à l\'opposé du Nord.', DIRL, WROSE),
    'ou-est': T(/*i18n*/"Où est l'Est sur la carte ?", DIRS, 'droite', /*i18n*/"L'Est est à droite de la carte, du côté où le Soleil se lève.", DIRL, WROSE),
    'ou-ouest': T(/*i18n*/"Où est l'Ouest sur la carte ?", DIRS, 'gauche', /*i18n*/"L'Ouest est à gauche de la carte, du côté où le Soleil se couche.", DIRL, WROSE),
    'eu-nord-af': T(/*i18n*/"Sur la carte, où est l'Europe par rapport à l'Afrique ?", ['nord', 'sud', 'est', 'ouest'], 'nord',
      /*i18n*/"L'Europe est au nord de l'Afrique : au-dessus, sur la carte.", NS, WROSE),
    'an-sud': T(/*i18n*/'Quel continent est tout au sud de la Terre ?', ['an', 'eu', 'as', 'oc'], 'an',
      /*i18n*/"C'est l'Antarctique, tout en bas de la carte, autour du pôle Sud.", null, WROSE),
    'as-est': T(/*i18n*/"Quel continent est à l'est de l'Europe ?", ['as', 'am', 'af', 'an'], 'as',
      /*i18n*/"C'est l'Asie, à droite de l'Europe sur la carte.", null, WROSE),
    'am-ouest': T(/*i18n*/"Quel continent est à l'ouest de l'Europe, de l'autre côté de l'océan Atlantique ?", ['am', 'as', 'oc', 'af'], 'am',
      /*i18n*/"C'est l'Amérique, à gauche de l'Europe sur la carte.", null, WROSE)
  });

  /* ---------- CE2: France (4.57) ---------- */
  const FR = (feats, fhi) => ({ view: 'france', mode: 'plain', feats, fhi });
  const france = {
    guyane: () => ({ say: tt('La Guyane est un morceau de la France. Elle est en orange. Sur quel continent est-elle ?'), map: { view: 'world', mode: 'plain', hi: 'gf' },
      choices: shuf(['am', 'eu', 'af']), a: 'am', fix: tt("La Guyane est en Amérique du Sud. C'est un département français d'outre-mer.") }),
    maroni: T(/*i18n*/'Quel fleuve coule en Guyane, en Amérique du Sud ?', ['maroni', 'seine', 'rhin'], 'maroni', /*i18n*/'Le Maroni sépare la Guyane du Suriname.', { maroni: /*i18n*/'Le Maroni', seine: /*i18n*/'La Seine', rhin: /*i18n*/'Le Rhin' }),
    reunion: T(/*i18n*/"La Réunion est une île française de l'océan Indien, avec de hautes montagnes. Comment s'appelle son plus haut sommet ?", ['piton', 'blanc', 'puy'], 'piton',
      /*i18n*/'Le Piton des Neiges, un ancien volcan, est le plus haut sommet de la Réunion.', { piton: /*i18n*/'Le Piton des Neiges', blanc: /*i18n*/'Le mont Blanc', puy: /*i18n*/'Le puy de Dôme' }),
    densite: T(/*i18n*/'En France, où vivent le plus de personnes ?', ['villes', 'mont', 'foret'], 'villes', /*i18n*/'Les Français vivent surtout dans les grandes villes et autour.',
      { villes: /*i18n*/'Dans les grandes villes et autour', mont: /*i18n*/'En haute montagne', foret: /*i18n*/'Au milieu des forêts' }),
    'peu-hab': () => ({ say: tt('Sur cette carte de France, où y a-t-il le moins d\'habitants ?'), map: FR(['falpes', 'pyrenees', 'fparis', 'lyon', 'marseille']),
      choices: shuf(['mont', 'paris', 'lyon']), a: 'mont', labels: { mont: tt('Dans les hautes montagnes'), paris: tt('À Paris'), lyon: tt('À Lyon') }, fix: tt('En haute montagne, il y a peu de villages et peu d\'habitants.') }),
    'seine-paris': () => ({ say: tt('Quel fleuve traverse Paris ?'), map: FR(['seine', 'loire', 'rhone', 'fparis']), choices: shuf(['seine', 'loire', 'rhone']), a: 'seine', fix: tt('La Seine traverse Paris, puis va jusqu\'à la Manche.') }),
    'rhone-lyon': () => ({ say: tt('Quel fleuve traverse Lyon ?'), map: FR(['seine', 'garonne', 'rhone', 'lyon']), choices: shuf(['rhone', 'seine', 'garonne']), a: 'rhone', fix: tt('Le Rhône traverse Lyon, puis descend jusqu\'à la mer Méditerranée.') }),
    'garonne-tlse': () => ({ say: tt('Quel fleuve traverse Toulouse ?'), map: FR(['garonne', 'loire', 'rhin', 'toulouse']), choices: shuf(['garonne', 'loire', 'rhin']), a: 'garonne', fix: tt('La Garonne traverse Toulouse puis Bordeaux, avant l\'océan Atlantique.') }),
    'pyr-esp': T(/*i18n*/"Quelles montagnes séparent la France et l'Espagne ?", ['pyrenees', 'vosges', 'falpes'], 'pyrenees', /*i18n*/"Les Pyrénées font la frontière avec l'Espagne."),
    'alpes-it': T(/*i18n*/"Quelles montagnes séparent la France et l'Italie ?", ['falpes', 'pyrenees', 'jura'], 'falpes', /*i18n*/"Les Alpes font la frontière avec l'Italie et la Suisse."),
    'loire-long': T(/*i18n*/'Quel est le plus long fleuve de France ?', ['loire', 'seine', 'garonne'], 'loire', /*i18n*/'La Loire est le plus long fleuve de France. Elle se jette dans l\'océan Atlantique.'),
    'rhin-front': T(/*i18n*/"Quel fleuve fait une partie de la frontière entre la France et l'Allemagne ?", ['rhin', 'rhone', 'seine'], 'rhin', /*i18n*/"C'est le Rhin, près de Strasbourg."),
    montblanc: T(/*i18n*/'Le mont Blanc, le plus haut sommet de France, est dans…', ['falpes', 'pyrenees', 'mcentral'], 'falpes', /*i18n*/'Le mont Blanc est dans les Alpes.')
  };

  /* ---------- CE2: landscapes (where people live, where they work), drawn ---------- */
  const sky = (c = '#EAF6FF') => `<rect width="300" height="200" fill="${c}"/>`;
  const win = (x, y, w, h, c = '#A9DAF3') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${S} stroke-width="1"/>`;
  const house = (x, y, z, wall, roof) => at(x, y, z, `<path d="M-20 0 V-24 H20 V0 Z" fill="${wall}" ${S} stroke-width="1.6"/><path d="M-25 -22 L0 -42 L25 -22 Z" fill="${roof}" ${S} stroke-width="1.6"/><path d="M-5 0 V-12 H5 V0" fill="#8B5A2B" ${S} stroke-width="1.2"/>${win(-16, -19, 7, 6)}${win(9, -19, 7, 6)}`);
  const tree = (x, y, z) => at(x, y, z, OBJ.arbre[1]);
  const car = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="-9" y="-5" width="18" height="7" rx="2" fill="${c}" ${S} stroke-width="1"/><rect x="-5" y="-9" width="10" height="5" rx="1.5" fill="${c}" ${S} stroke-width="1"/><circle cx="-5" cy="2.5" r="2" fill="#2A2340"/><circle cx="5" cy="2.5" r="2" fill="#2A2340"/></g>`;
  const tower = (x, w, h, c, base = 170) => { let s = `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${c}" ${S} stroke-width="1.6"/>`;
    for (let yy = base - h + 6; yy < base - 8; yy += 10) for (let xx = x + 4; xx < x + w - 6; xx += 9) s += win(xx, yy, 5, 6); return s; };
  const SCENE = {
    village: () => sky() + `<rect y="120" width="300" height="80" fill="#B9DD8A"/><path d="M0 150 Q80 135 150 150 T300 145 V200 H0 Z" fill="#E7D77A"/><path d="M0 172 H300" stroke="#C9B96A" stroke-width="2" stroke-dasharray="8 6"/>
      ${at(150, 140, 1, `<path d="M-14 0 V-40 H14 V0 Z" fill="#E9DCC0" ${S} stroke-width="1.6"/><path d="M-8 -40 L0 -70 L8 -40 Z" fill="#8D7B68" ${S} stroke-width="1.6"/><path d="M-4 0 V-14 Q0 -20 4 -14 V0" fill="#8B5A2B"/><circle cy="-30" r="4" fill="#F5C542" ${S} stroke-width="1"/>`)}
      ${house(95, 142, 1, '#FFF1D6', '#D6455D')}${house(205, 140, 1.05, '#F7E2A8', '#C0563A')}${house(60, 128, .7, '#FFF1D6', '#C0563A')}${house(245, 126, .7, '#FFF1D6', '#D6455D')}${tree(28, 140, .7)}${tree(275, 150, .8)}${tree(180, 128, .5)}`,
    centre: () => sky('#F4ECD8') + `<rect y="150" width="300" height="50" fill="#CFC4B0"/>${Array.from({ length: 8 }, (_, j) => `<path d="M${j * 30} 200 L${j * 30 + 20} 150" stroke="#B5A98F" stroke-width="1"/>`).join('')}
      ${[[0, 70, '#E9C9A0'], [42, 90, '#F2DDBE'], [84, 80, '#E3B88E']].map(([x, h, c]) => `<rect x="${x}" y="${150 - h}" width="42" height="${h}" fill="${c}" ${S} stroke-width="1.6"/><path d="M${x} ${150 - h} L${x + 21} ${140 - h} L${x + 42} ${150 - h}" fill="#7A5A44" ${S} stroke-width="1.4"/>${[0, 1, 2].map(r => win(x + 7, 150 - h + 10 + r * 22, 9, 13) + win(x + 26, 150 - h + 10 + r * 22, 9, 13)).join('')}`).join('')}
      ${at(190, 150, 1, `<path d="M-34 0 V-70 H34 V0 Z" fill="#D9CDB4" ${S} stroke-width="1.8"/><path d="M-20 -70 V-110 L-14 -122 L-8 -110 V-70 M8 -70 V-110 L14 -122 L20 -110 V-70" fill="#C9BB9E" ${S} stroke-width="1.6"/><circle cy="-48" r="12" fill="#8FB8E0" ${S} stroke-width="1.6"/><path d="M-10 0 V-24 Q0 -36 10 -24 V0" fill="#6B4A1E" ${S} stroke-width="1.4"/>`)}
      <rect x="236" y="85" width="64" height="65" fill="#EFD3AE" ${S} stroke-width="1.6"/>${[0, 1].map(r => win(244, 95 + r * 24, 10, 14) + win(266, 95 + r * 24, 10, 14) + win(286, 95 + r * 24, 8, 14)).join('')}`,
    grandens: () => sky() + `<rect y="160" width="300" height="40" fill="#B9DD8A"/>${tower(14, 120, 70, '#E6EAEF')}${tower(150, 46, 130, '#F2DDBE')}${tower(208, 80, 95, '#DCE7F5')}${tree(140, 186, .55)}${tree(292, 190, .5)}${car(60, 188, '#5B8DEF')}${car(250, 190, '#E8505B')}`,
    pavillon: () => sky() + `<rect y="110" width="300" height="90" fill="#B9DD8A"/><path d="M0 160 Q150 140 300 165" stroke="#CFC4B0" stroke-width="12" fill="none"/>
      ${[[40, 140], [110, 138], [180, 140], [250, 143], [70, 192], [150, 188], [230, 194]].map(([x, y], j) => `<rect x="${x - 30}" y="${y - 4}" width="60" height="10" fill="#9ACD6A"/><path d="M${x - 30} ${y + 6} H${x + 30}" stroke="#FFF8E6" stroke-width="1.5" stroke-dasharray="3 2"/>` + house(x, y, .85, '#FFF1D6', j % 2 ? '#C0563A' : '#D6455D')).join('')}`,
    industrie: () => sky('#E3E8EE') + `<rect y="160" width="300" height="40" fill="#C9C3B6"/>
      <path d="M20 160 V110 L50 125 V110 L80 125 V110 L110 125 V160 Z" fill="#9AA6B2" ${S} stroke-width="1.8"/><rect x="120" y="60" width="16" height="100" fill="#B7894A" ${S} stroke-width="1.6"/><rect x="146" y="80" width="14" height="80" fill="#B7894A" ${S} stroke-width="1.6"/>
      <circle cx="132" cy="48" r="10" fill="#fff" opacity=".8"/><circle cx="144" cy="36" r="13" fill="#fff" opacity=".7"/><circle cx="156" cy="70" r="8" fill="#fff" opacity=".8"/>
      <rect x="175" y="118" width="110" height="42" fill="#C7CED6" ${S} stroke-width="1.8"/><path d="M175 118 L230 100 L285 118" fill="#AEB7C1" ${S} stroke-width="1.6"/><rect x="190" y="132" width="26" height="28" fill="#5E6B7A"/><rect x="240" y="132" width="26" height="28" fill="#5E6B7A"/>
      <g transform="translate(80 186)"><rect x="-30" y="-14" width="40" height="18" fill="#E8505B" ${S} stroke-width="1.2"/><rect x="10" y="-10" width="14" height="14" fill="#F5C542" ${S} stroke-width="1.2"/><circle cx="-20" cy="5" r="4" fill="#2A2340"/><circle cx="16" cy="5" r="4" fill="#2A2340"/></g>`,
    agricole: () => sky() + `<rect y="95" width="300" height="105" fill="#E7D77A"/>${[0, 1, 2, 3, 4].map(j => `<path d="M${-40 + j * 80} 200 L${70 + j * 40} 95" stroke="${j % 2 ? '#C9B96A' : '#9ACD6A'}" stroke-width="30"/>`).join('')}
      <rect x="200" y="62" width="60" height="40" fill="#C0563A" ${S} stroke-width="1.8"/><path d="M195 64 L230 40 L265 64 Z" fill="#8B5A2B" ${S} stroke-width="1.6"/><rect x="222" y="78" width="16" height="24" fill="#FFF1D6" ${S} stroke-width="1.2"/><rect x="268" y="48" width="16" height="54" rx="8" fill="#9AA6B2" ${S} stroke-width="1.6"/>
      <g transform="translate(95 170)"><rect x="-18" y="-22" width="22" height="16" fill="#4CB87A" ${S} stroke-width="1.4"/><rect x="-6" y="-34" width="14" height="14" fill="#A9DAF3" ${S} stroke-width="1.4"/><circle cx="-12" cy="0" r="10" fill="#2A2340"/><circle cx="-12" cy="0" r="4" fill="#9AA6B2"/><circle cx="12" cy="3" r="6" fill="#2A2340"/></g>`,
    commerce: () => sky() + `<rect y="120" width="300" height="80" fill="#C9C3B6"/><rect x="40" y="60" width="220" height="62" fill="#F7E2A8" ${S} stroke-width="1.8"/><rect x="40" y="60" width="220" height="12" fill="#E8505B" ${S} stroke-width="1.6"/>
      <rect x="130" y="92" width="40" height="30" fill="#A9DAF3" ${S} stroke-width="1.4"/><g transform="translate(150 82)"><path d="M-9 -4 H-6 L-3 5 H7 L9 -1 H-5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="-2" cy="8" r="1.6" fill="#fff"/><circle cx="6" cy="8" r="1.6" fill="#fff"/></g>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(j => `<path d="M${20 + j * 36} 140 V196" stroke="#fff" stroke-width="1.5"/>`).join('')}${[[38, 150, '#5B8DEF'], [74, 186, '#E8505B'], [110, 152, '#4CB87A'], [182, 184, '#F5C542'], [218, 152, '#8E6BE8'], [254, 186, '#5B8DEF'], [146, 184, '#9AA6B2']].map(([x, y, c]) => car(x, y, c)).join('')}`,
    affaires: () => sky('#DCEBFA') + `<rect y="175" width="300" height="25" fill="#C9C3B6"/>
      ${[[10, 50, 120, '#8FB8E0'], [66, 40, 160, '#6FA1D6'], [112, 56, 135, '#A9C8EA'], [174, 38, 170, '#5E8FC9'], [218, 60, 110, '#8FB8E0'], [282, 18, 80, '#A9C8EA']].map(([x, w, h, c]) => `<rect x="${x}" y="${175 - h}" width="${w}" height="${h}" fill="${c}" ${S} stroke-width="1.6"/>${Array.from({ length: Math.floor(h / 12) }, (_, r) => `<path d="M${x + 3} ${175 - h + 8 + r * 12} H${x + w - 3}" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>`).join('')}`).join('')}`,
    station: () => sky() + `<path d="M0 170 L70 50 L120 120 L180 30 L250 110 L300 70 V200 H0 Z" fill="#9AA6B2" ${S} stroke-width="1.8"/><path d="M52 80 L70 50 L88 76 L78 72 L70 80 Z M160 64 L180 30 L200 60 L188 56 L180 66 Z M280 86 L300 70 V96 Z" fill="#fff"/>
      <path d="M0 150 Q100 110 300 140 V200 H0 Z" fill="#fff" ${S} stroke-width="1.4"/><path d="M60 180 L200 70" stroke="#2A2340" stroke-width="1.4"/>${[0.3, 0.55, 0.8].map(t => `<g transform="translate(${60 + 140 * t} ${180 - 110 * t})"><path d="M0 0 V8" stroke="#2A2340" stroke-width="1.2"/><rect x="-6" y="8" width="12" height="7" rx="2" fill="#E8505B" ${S} stroke-width="1"/></g>`).join('')}
      ${house(230, 172, .8, '#C97B3C', '#6B4A1E')}${house(268, 178, .7, '#C97B3C', '#6B4A1E')}<path d="M120 160 l10 8 M126 156 l10 8" stroke="#5B8DEF" stroke-width="2.4" stroke-linecap="round"/>`
  };
  const PL = { village: /*i18n*/'Un village', centre: /*i18n*/'Un centre-ville ancien', grandens: /*i18n*/'Un grand ensemble', pavillon: /*i18n*/'Un lotissement de maisons',
    industrie: /*i18n*/'Une zone industrielle', agricole: /*i18n*/'Un paysage agricole', commerce: /*i18n*/'Une zone commerciale', affaires: /*i18n*/"Un quartier d'affaires", station: /*i18n*/'Une station de ski' };
  const PFIX = { village: /*i18n*/'Un village : quelques maisons et une église au milieu des champs.', centre: /*i18n*/'Un centre-ville ancien : de vieux immeubles serrés, une cathédrale, des rues pavées.',
    grandens: /*i18n*/'Un grand ensemble : de grands immeubles avec beaucoup de logements.', pavillon: /*i18n*/'Un lotissement : des maisons qui se ressemblent, chacune avec son jardin.',
    industrie: /*i18n*/'Une zone industrielle : des usines et des entrepôts où l\'on fabrique des choses.', agricole: /*i18n*/'Un paysage agricole : des champs, une ferme et un tracteur.',
    commerce: /*i18n*/'Une zone commerciale : de grands magasins entourés de parkings.', affaires: /*i18n*/'Un quartier d\'affaires : de grandes tours de bureaux.',
    station: /*i18n*/'Une station de ski : des pistes, des remontées et des chalets.' };
  const HOME = ['village', 'centre', 'grandens', 'pavillon'], WORK = ['industrie', 'agricole', 'commerce', 'affaires', 'station'];
  const paysages = Object.fromEntries(Object.keys(SCENE).map(id => [id, () => { const grp = HOME.includes(id) ? HOME : WORK, ch = [id, ...shuf(grp.filter(x => x !== id)).slice(0, 3)];
    return { say: HOME.includes(id) ? tt('Ici, des gens habitent. Comment s\'appelle ce paysage ?') : tt('Ici, des gens travaillent. Comment s\'appelle ce paysage ?'), pic: svg('0 0 300 200', SCENE[id]()),
      choices: shuf(ch), labels: Object.fromEntries(ch.map(x => [x, tn(PL[x])])), a: id, fix: tn(PFIX[id]) }; }]));

  /* ---------- CP: the places of the school and of the neighbourhood, drawn pictures (CON-27, 4.111) ---------- */
  // [name, question about what is done there, correction]; pictures art/lieux/<id>.webp (no text in them)
  const LIEU = {
    classe: [/*i18n*/'la classe', /*i18n*/'Où apprend-on à lire, à écrire et à compter avec la maîtresse ?', /*i18n*/'Dans la classe, on apprend à lire, à écrire et à compter.'],
    cour: [/*i18n*/'la cour de récréation', /*i18n*/'Où joue-t-on pendant la récréation ?', /*i18n*/'Pendant la récréation, on joue dans la cour.'],
    preau: [/*i18n*/'le préau', /*i18n*/'Il pleut pendant la récréation. Où peut-on rester dehors sans se mouiller ?', /*i18n*/'Sous le préau : c\'est un abri avec un toit, ouvert sur les côtés.'],
    refectoire: [/*i18n*/'la cantine', /*i18n*/'Où mange-t-on à midi, à l\'école ?', /*i18n*/'À midi, on mange à la cantine.'],
    bibliotheque: [/*i18n*/'la bibliothèque', /*i18n*/'Où peut-on lire et emprunter des livres ?', /*i18n*/'À la bibliothèque, on lit et on emprunte des livres.'],
    boulangerie: [/*i18n*/'la boulangerie', /*i18n*/'Où achète-t-on du pain et des croissants ?', /*i18n*/'On achète le pain et les croissants à la boulangerie.'],
    pharmacie: [/*i18n*/'la pharmacie', /*i18n*/'Où achète-t-on des médicaments ?', /*i18n*/'On achète les médicaments à la pharmacie : on la reconnaît à sa croix verte.'],
    mairie: [/*i18n*/'la mairie', /*i18n*/'Où travaille le maire de la ville ?', /*i18n*/'Le maire travaille à la mairie. On y fête aussi les mariages.'],
    parc: [/*i18n*/'le parc', /*i18n*/'Où peut-on se promener sur l\'herbe, faire de la balançoire et voir des canards ?', /*i18n*/'Au parc, on se promène, on joue et on peut voir des canards.'],
    carrefour: [/*i18n*/'le carrefour', /*i18n*/'Comment s\'appelle l\'endroit où deux rues se croisent ?', /*i18n*/'C\'est un carrefour. On traverse sur le passage piéton, quand le petit bonhomme est vert.']
  };
  const L_ECOLE = ['classe', 'cour', 'preau', 'refectoire', 'bibliotheque'], L_QUARTIER = ['boulangerie', 'pharmacie', 'mairie', 'parc', 'carrefour'];
  const lieuImg = (id, cls, w, h) => svg(`0 0 ${w} ${h}`, `<image href="art/lieux/${id}.webp?v=1" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`, cls);
  const lieuPics = ids => Object.fromEntries(ids.map(x => [x, lieuImg(x, 'gpic gphoto', 400, 300)]));
  // CON-82: the covered part of the playground is a playground too, so the two are never offered together to « where do we play? »
  const lieuCh = (grp, a) => [a, ...shuf(grp.filter(x => x !== a && !(a === 'cour' && x === 'preau'))).slice(0, 3)];
  const lieuLabels = ids => Object.fromEntries(ids.map(x => [x, tn(LIEU[x][0])]));
  function lieuQ(grp, say) { // a picture: which place is it?
    const a = grp[rnd(grp.length)], ch = lieuCh(grp, a);
    return { say, pic: lieuImg(a, 'gscene', 400, 300), a, choices: shuf(ch), labels: lieuLabels(ch), fix: tt('C\'est {x}.', { x: tn(LIEU[a][0]) }) + ' ' + tn(LIEU[a][2]), v: a };
  }
  function roleQ(grp) { // what is done there: pick the picture
    const a = grp[rnd(grp.length)], ch = lieuCh(grp, a);
    return { say: tn(LIEU[a][1]), a, choices: shuf(ch), labels: lieuLabels(ch), pics: lieuPics(ch), fix: tn(LIEU[a][2]), v: a };
  }
  const ecole = { droite: () => sideQ(true), gauche: () => sideQ(false), main: handQ, plan: planQ, dessus: aboveQ, trajet: walkQ, face: acrossQ,
    'lieu-ecole': () => lieuQ(L_ECOLE, tt('Dans quel lieu de l\'école sommes-nous ?')), 'role-ecole': () => roleQ(L_ECOLE),
    'lieu-quartier': () => lieuQ(L_QUARTIER, tt('Quel est ce lieu du quartier ?')), 'role-quartier': () => roleQ(L_QUARTIER) };
  /* ---------- CE2 in English: the United Kingdom (backlog LOC-07, England's National Curriculum, Year 2 geography:
     the four countries and capital cities of the UK and its surrounding seas, seasonal and daily weather patterns in the UK) ---------- */
  const UK = (feats, fhi) => ({ view: 'uk', mode: 'plain', feats, fhi });
  const NATL = { eng: /*i18n*/"En Angleterre", sct: /*i18n*/"En Écosse", wls: /*i18n*/'Au pays de Galles', nir: /*i18n*/"En Irlande du Nord" };
  const uk = {
    'uk-eu': () => ({ say: tt('Le Royaume-Uni est en orange. Sur quel continent est-il ?'), map: { view: 'world', mode: 'plain', hi: 'gb' }, choices: shuf(['eu', 'am', 'as']), a: 'eu',
      fix: tt("Le Royaume-Uni est en Europe, au nord-ouest, sur des îles de l'océan Atlantique.") }),
    'uk-zone': T(/*i18n*/'Dans quelle zone de climat se trouve le Royaume-Uni ?', ['temperee', 'chaude', 'froide'], 'temperee',
      /*i18n*/"Le Royaume-Uni est dans la zone tempérée : ni très chaud, ni très froid, avec quatre saisons."),
    'uk-hiver': T(/*i18n*/'Au Royaume-Uni, quelle est la saison la plus froide ?', ['hiver', 'ete', 'printemps'], 'hiver',
      /*i18n*/"C'est l'hiver : les jours sont courts, il fait froid, et il neige parfois.", { hiver: /*i18n*/"L'hiver", ete: /*i18n*/"L'été", printemps: /*i18n*/'Le printemps' }),
    'uk-pluie': () => ({ say: tt('Au Royaume-Uni, de quel côté tombe-t-il le plus de pluie ?'), map: UK(['highlands', 'galles']), choices: shuf(['ouest', 'est']), a: 'ouest',
      labels: { ouest: tt("À l'ouest, du côté de l'océan"), est: tt("À l'est, du côté de la mer du Nord") },
      fix: tt("À l'ouest : les nuages arrivent de l'océan Atlantique et pleuvent sur les montagnes.") }),
    'uk-froid': () => ({ say: tt('En hiver, où fait-il le plus froid au Royaume-Uni ?'), map: UK(['highlands', 'london', 'cardiff']), choices: shuf(['ecosse', 'london', 'cardiff']), a: 'ecosse',
      labels: { ecosse: tt("Dans les montagnes d'Écosse"), london: tt('À Londres'), cardiff: tt('À Cardiff') }, fix: tt("Dans les montagnes d'Écosse, au nord : il y neige souvent.") }),
    'thames-london': () => ({ say: tt('Quel fleuve traverse Londres ?'), map: UK(['thames', 'severn', 'trent', 'london']), choices: shuf(['thames', 'severn', 'trent']), a: 'thames',
      fix: tt("La Tamise traverse Londres, puis se jette dans la mer du Nord.") }),
    'uk-capitale': () => ({ say: tt('Quelle est la capitale du Royaume-Uni ?'), map: UK(['london', 'edinburgh', 'cardiff']), choices: shuf(['london', 'edinburgh', 'cardiff']), a: 'london',
      fix: tt("C'est Londres, la capitale de l'Angleterre et de tout le Royaume-Uni.") }),
    'cap-sct': T(/*i18n*/"Édimbourg est la capitale de quel pays du Royaume-Uni ?", ['sct', 'eng', 'wls'], 'sct', /*i18n*/"Édimbourg est la capitale de l'Écosse.", null, { view: 'uk', mode: 'plain', hi: 'sct' }),
    'cap-wls': T(/*i18n*/'Cardiff est la capitale de quel pays du Royaume-Uni ?', ['wls', 'nir', 'eng'], 'wls', /*i18n*/'Cardiff est la capitale du pays de Galles.', null, { view: 'uk', mode: 'plain', hi: 'wls' }),
    'cap-nir': T(/*i18n*/'Belfast est la capitale de quel pays du Royaume-Uni ?', ['nir', 'sct', 'wls'], 'nir', /*i18n*/"Belfast est la capitale de l'Irlande du Nord.", null, { view: 'uk', mode: 'plain', hi: 'nir' }),
    'ben-nevis': T(/*i18n*/'Le Ben Nevis, le plus haut sommet du Royaume-Uni, est dans…', ['highlands', 'pennines', 'galles'], 'highlands',
      /*i18n*/"Le Ben Nevis est dans les Highlands, les montagnes de l'Écosse.", null, UK(['highlands', 'pennines', 'galles'])),
    'manche-fr': T(/*i18n*/"Quelle mer sépare l'Angleterre et la France ?", ['manche', 'mernord', 'merirl'], 'manche',
      /*i18n*/"C'est la Manche. Des trains passent dessous, dans un long tunnel.", null, UK(['manche', 'mernord', 'merirl'])),
    'mer-irl': T(/*i18n*/"Quelle mer sépare la Grande-Bretagne et l'Irlande ?", ['merirl', 'manche', 'mernord'], 'merirl',
      /*i18n*/"C'est la mer d'Irlande, entre la Grande-Bretagne et l'île d'Irlande.", null, UK(['merirl', 'manche', 'mernord'])),
    'nat-snow': T(/*i18n*/'Le Snowdon, une haute montagne, est dans quel pays du Royaume-Uni ?', Object.keys(NATL).slice(0, 3), 'wls',
      /*i18n*/'Le Snowdon est au pays de Galles, au nord-ouest.', NATL)
  };

  /* ---------- CE2 in Mandarin: China (backlog LOC-07). The map is drawn without borders (Glums' choice, 22/12):
     only cities, rivers, mountains and seas. ---------- */
  const CN = (feats, fhi) => ({ view: 'chine', mode: 'plain', feats, fhi });
  const chine = {
    'cn-capitale': () => ({ say: tt('Quelle est la capitale de la Chine ?'), map: CN(['pekin', 'shanghai', 'hongkong']), choices: shuf(['pekin', 'shanghai', 'hongkong']), a: 'pekin',
      fix: tt('Pékin est la capitale de la Chine, au nord-est du pays.') }),
    'cn-long': T(/*i18n*/'Quel est le plus long fleuve de Chine ?', ['yangtse', 'huanghe', 'zhujiang'], 'yangtse',
      /*i18n*/"Le Yangtsé est le plus long fleuve de Chine et de toute l'Asie.", null, CN(['yangtse', 'huanghe', 'zhujiang'])),
    'cn-densite': T(/*i18n*/'En Chine, où vivent le plus de personnes ?', ['est', 'ouest', 'desert'], 'est',
      /*i18n*/"À l'est, près de la mer et des grands fleuves : le climat est doux et il y a beaucoup de grandes villes.",
      { est: /*i18n*/"À l'est, près de la mer", ouest: /*i18n*/"Dans les hautes montagnes de l'ouest", desert: /*i18n*/'Dans les déserts du nord' }),
    'cn-froid': T(/*i18n*/'En hiver, où fait-il le plus froid en Chine ?', ['nord', 'sud'], 'nord',
      /*i18n*/"Au nord : l'hiver y est très froid et neigeux. Au sud, comme à Hong Kong, l'hiver est doux.", { nord: /*i18n*/'Au nord', sud: /*i18n*/'Au sud' }),
    'cn-everest': T(/*i18n*/'Dans quelles montagnes se trouve le plus haut sommet du monde ?', ['himalaya', 'tianshan', 'qinling'], 'himalaya',
      /*i18n*/"Dans l'Himalaya, au sud-ouest de la Chine : c'est le mont Everest.", null, CN(['himalaya', 'tianshan', 'qinling'])),
    'yangtse-sh': T(/*i18n*/'Quel fleuve arrive à la mer près de Shanghai ?', ['yangtse', 'huanghe', 'zhujiang'], 'yangtse',
      /*i18n*/"C'est le Yangtsé : il traverse toute la Chine d'ouest en est.", null, CN(['yangtse', 'huanghe', 'zhujiang', 'shanghai'])),
    'huanghe-mere': T(/*i18n*/'Quel fleuve appelle-t-on le « fleuve mère » des Chinois ?', ['huanghe', 'yangtse', 'zhujiang'], 'huanghe',
      /*i18n*/"Le fleuve Jaune : les premières villes chinoises sont nées sur ses bords, il y a très longtemps."),
    'zhujiang-hk': T(/*i18n*/'Quel fleuve arrive à la mer près de Hong Kong ?', ['zhujiang', 'yangtse', 'huanghe'], 'zhujiang',
      /*i18n*/'La rivière des Perles arrive à la mer entre Canton et Hong Kong.', null, CN(['zhujiang', 'yangtse', 'huanghe', 'hongkong'])),
    'cn-gobi': T(/*i18n*/'Quel grand désert est au nord de la Chine ?', ['gobi', 'sahara', 'arabie'], 'gobi', /*i18n*/"C'est le désert de Gobi : l'été y est chaud et l'hiver glacé."),
    'cn-bohai': T(/*i18n*/'Quelle petite mer est tout près de Pékin ?', ['bohai', 'mersud', 'merest'], 'bohai',
      /*i18n*/"C'est la mer de Bohai, au nord-est.", null, CN(['bohai', 'mersud', 'merest', 'pekin'])),
    'cn-sud': T(/*i18n*/'Quelle mer est la plus au sud ?', ['mersud', 'merjaune', 'bohai'], 'mersud',
      /*i18n*/'La mer de Chine méridionale, devant Hong Kong, où il fait chaud toute l\'année.', null, CN(['mersud', 'merjaune', 'bohai'])),
    'qinling-ns': T(/*i18n*/'Quelles montagnes séparent le nord et le sud de la Chine ?', ['qinling', 'tianshan', 'kunlun'], 'qinling',
      /*i18n*/"Les monts Qinling : au nord, il fait plus froid et plus sec ; au sud, plus chaud et plus humide.", null, CN(['qinling', 'tianshan', 'kunlun'])),
    'cn-asie': T(/*i18n*/'La Chine est sur quel continent ?', ['as', 'eu', 'af'], 'as', /*i18n*/"La Chine est en Asie, à l'est.")
  };
  /* ---------- Year 2 in English (backlog CON-36, National Curriculum, key stage 1): words for landscapes and places,
     weather and seasons in the UK, hot and cold areas from the Equator and the Poles, a village in Kenya compared with
     the UK. English app only (content.json geo.debut.en), so it is written in English, with no tt(). ---------- */
  // [question, right answer, two or three wrong ones, picture, reason]
  const Y2 = {
    cote: [
      ['The place where the land meets the sea is…', 'the coast', ['the forest', 'the valley', 'the desert'], '🌊', 'The coast is the edge of the land, next to the sea.'],
      ['Sand or pebbles beside the sea: this is…', 'a beach', ['a cliff', 'a field', 'a forest'], '🐚', 'A beach is at the edge of the sea. You can build sandcastles there.'],
      ['A very steep wall of rock beside the sea is…', 'a cliff', ['a beach', 'a river', 'a valley'], '⛵', 'The White Cliffs of Dover are famous cliffs in the south of England.'],
      ['Land with water all around it is…', 'an island', ['a hill', 'a town', 'a lake'], '🚤', 'An island has water on every side. Great Britain is an island.']],
    relief: [
      ['Very high, steep land, with snow at the top: this is…', 'a mountain', ['a beach', 'a field', 'a hill'], '❄️', 'A mountain is much higher than a hill. Ben Nevis is the highest mountain in the UK.'],
      ['High ground, but smaller than a mountain: this is…', 'a hill', ['a lake', 'an ocean', 'a valley'], '🚲', 'You can walk up a hill. A mountain is higher and steeper.'],
      ['The low land between two hills is…', 'a valley', ['a cliff', 'an island', 'a mountain'], '🐑', 'A valley is low land between hills. A river often runs through it.']],
    eaux: [
      ['Water that runs across the land all the way to the sea is…', 'a river', ['a hill', 'a road', 'a beach'], '🦆', 'A river starts in the hills and runs down to the sea. The Thames is a river.'],
      ['Which one is the biggest?', 'an ocean', ['a pond', 'a river', 'a lake'], '🐋', 'An ocean is huge. There are five oceans on Earth.'],
      ['Water with land all around it is…', 'a lake', ['an island', 'a beach', 'a river'], '🦢', 'A lake is the opposite of an island. Loch Ness is a lake in Scotland.']],
    foret: [
      ['A place covered with lots of trees is…', 'a forest', ['a desert', 'a beach', 'a lake'], '🐿️', 'A forest is full of trees. Sherwood Forest is in England.'],
      ['What do we call the trees and plants that grow in a place?', 'vegetation', ['weather', 'soil', 'sand'], '🌿', 'Vegetation means all the plants of a place. A desert has very little.'],
      ['The earth that plants grow in is called…', 'soil', ['sand', 'snow', 'grass'], '🌱', 'Roots go down into the soil to find water.']],
    humain: [
      ['Which one was built by people?', 'a bridge', ['a mountain', 'a river', 'a beach'], '🚗', 'A bridge is a human feature: people built it. Mountains, rivers and beaches are physical features: nature made them.'],
      ['Which one was made by nature?', 'a hill', ['a farm', 'a shop', 'a road'], '🌍', 'A hill is a physical feature. Farms, shops and roads are human features.'],
      ['A place with cows, fields and tractors is…', 'a farm', ['an office', 'a harbour', 'a factory'], '🚜', 'On a farm, people grow food and look after animals.'],
      ['A place where boats and ships are safe from the waves is…', 'a harbour', ['a factory', 'a farm', 'a castle'], '⛵', 'Boats stay in the harbour. A big harbour for ships is called a port.'],
      ['A big building where people make things with machines is…', 'a factory', ['a house', 'a castle', 'a harbour'], '⚙️', 'Cars, toys and biscuits are made in factories.'],
      ['Which one is the biggest?', 'a city', ['a village', 'a town', 'a farm'], '🏠', 'A village is small, a town is bigger, and a city is the biggest. London is a city.']],
    meteo: [
      ['In the UK, which season is the coldest?', 'winter', ['summer', 'spring', 'autumn'], '🧤', 'Winter is the coldest season in the UK: December, January and February.'],
      ['In the UK, in which season are the days the longest?', 'summer', ['winter', 'autumn', 'spring'], '☀️', 'In summer the Sun rises early and sets late.'],
      ['In the UK, in which season do most leaves fall?', 'autumn', ['spring', 'summer', 'winter'], '🌳', 'In autumn the leaves turn brown and red, and they fall.'],
      ['You see dark grey clouds. What may come soon?', 'rain', ['a rainbow at night', 'the summer', 'a full moon'], '☁️', 'Dark clouds carry a lot of water. Take your raincoat!'],
      ['Which part of the UK gets the most rain?', 'the west', ['the east', 'the middle of the city', 'the south'], '☂️', 'Wet winds come from the Atlantic Ocean, in the west, so it rains more there.'],
      ['Every day, a class writes « sunny », « cloudy » or « rainy ». What are they studying?', 'the weather', ['the seasons of the Moon', 'the soil', 'the animals'], '📝', 'The weather changes from day to day. We can write it down every day and compare.']],
    pole: [
      ['The North Pole and the South Pole are…', 'very cold', ['very hot', 'full of trees', 'full of cities'], '🧊', 'The Poles are at the top and the bottom of the Earth. There is ice all year.'],
      ['Which animal lives near the South Pole?', 'a penguin', ['a polar bear', 'a camel', 'a lion'], '❄️', 'Penguins live in the south, in Antarctica. Polar bears live in the north, in the Arctic.'],
      ['Which animal lives near the North Pole?', 'a polar bear', ['a penguin', 'a lion', 'a camel'], '❄️', 'Polar bears live in the Arctic. They never meet penguins!'],
      ['You are going to Antarctica. What do you pack?', 'a very warm coat', ['a swimsuit', 'sandals', 'a beach towel'], '🧳', 'Antarctica is the coldest place on Earth.']],
    equateur: [
      ['The line around the middle of the Earth is called…', 'the Equator', ['the North Pole', 'the coast', 'the South Pole'], '🌍', 'The Equator is an imaginary line. It is the same distance from the two Poles.'],
      ['Near the Equator, the weather is…', 'hot all year', ['cold all year', 'snowy all year', 'cold in summer'], '🌴', 'The Sun is high in the sky near the Equator, so it is always hot.'],
      ['Going from the Equator to the North Pole, it gets…', 'colder', ['hotter', 'wetter and wetter', 'just as hot'], '🐻‍❄️', 'It is hot at the Equator and very cold at the Poles.']],
    kenya: [
      ['Kenya is a country crossed by the Equator. Which continent is it in?', 'Africa', ['Europe', 'Asia', 'South America'], '🦁', 'Kenya is in the east of Africa. Its capital city is Nairobi.'],
      ['In a village in Kenya, the weather is hot in December. In a village in the UK, it is…', 'cold', ['hot too', 'hotter', 'as hot as in summer'], '🗓️', 'Kenya is on the Equator, so it is hot all year. The UK is much further north.'],
      ['Which wild animals can you see near a village in Kenya?', 'elephants and giraffes', ['polar bears and seals', 'red deer and badgers', 'penguins and whales'], '🌾', 'They live in the savanna, a big area of dry grass. In the UK, you could see red deer and badgers.'],
      ['A village in Kenya and a village in the UK both have…', 'homes and a school', ['snow in winter', 'lions in the fields', 'elephants in the fields'], '🏡', 'Everywhere, people need homes, food, water and schools. The weather and the animals are different.'],
      ['In Kenya, there are not four seasons. There are…', 'rainy seasons and dry seasons', ['two winters', 'only snowy days', 'two autumns'], '🌧️', 'Near the Equator it is always hot: only the rain changes.']],
    carte: [
      ['Which one is round, like the Earth?', 'a globe', ['a map', 'an atlas', 'a ruler'], '🌍', 'A globe is a ball with the map of the Earth on it. An atlas is a book of maps.'],
      ['What do we call a book full of maps?', 'an atlas', ['a globe', 'a compass', 'a dictionary'], '📖', 'In an atlas you can find every country and every ocean.'],
      ['What does the key of a map tell you?', 'what the little pictures mean', ['how to open a door', 'who drew the map', 'how old the map is'], '🗺️', 'A small tent on a map means a campsite: the key tells you so.'],
      ['The Sun rises in the…', 'east', ['west', 'north', 'south'], '🌅', 'The Sun rises in the east and sets in the west.'],
      ['Which tool always points to the north?', 'a compass', ['a ruler', 'a clock', 'a globe'], '🥾', 'The needle of a compass points north, so you do not get lost.']]
  };
  const year2 = Object.fromEntries(Object.entries(Y2).map(([id, l]) => [id, () => { const n = rnd(l.length), [say, good, wrong, pic, fix] = l[n], ids = ['r', 'w1', 'w2', 'w3'].slice(0, wrong.length + 1);
    return { say, choices: shuf(ids.slice()), labels: Object.fromEntries(ids.map((x, i) => [x, cap1(i ? wrong[i - 1] : good)])), a: 'r', fix: cap1(good) + '. ' + fix, pic, v: n }; }]));

  return { monde, ecole, france, paysages, uk, chine, year2 };
})();
