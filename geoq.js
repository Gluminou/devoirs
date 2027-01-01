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

  // a picture of the app (art/, drawn in the same style), standing on (0,0), w wide
  const art = (f, w, x = 0, y = 0) => `<image href="art/${f}.webp" x="${x - w / 2}" y="${y - w}" width="${w}" height="${w}"/>`;
  // a shape and its shade (a smaller piece of it, at the bottom right), then the outline
  const form = (d, c, shade, o = 2.2) => `<path d="${d}" fill="${c}"/>${shade ? `<path d="${shade}" fill="${dark(c)}"/>` : ''}<path d="${d}" fill="none" ${INK} stroke-width="${o}"/>`;
  // a limb: a thick line with its outline
  const limb = (d, c, w) => `<path d="${d}" fill="none" ${INK} stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* ---------- things standing on (0,0), about 50 high ---------- */
  const OBJ = {
    ballon: [/*i18n*/'le ballon', art('lw/26bd', 34)],
    arbre: [/*i18n*/'l\'arbre', art('lw/1f333', 58)],
    chat: [/*i18n*/'le chat', art('lw/1f431', 50)],
    fleur: [/*i18n*/'la fleur', art('lw/1f338', 50)],
    banc: [/*i18n*/'le banc', `${block(-22, -14, 5, 14, 1.5, '#7C6FA6', 1.4, 1.8)}${block(17, -14, 5, 14, 1.5, '#7C6FA6', 1.4, 1.8)}${block(-20, -40, 5, 26, 1.5, '#7C6FA6', 1.4, 1.8)}${block(15, -40, 5, 26, 1.5, '#7C6FA6', 1.4, 1.8)}
     ${block(-27, -39, 54, 8, 3, '#D9944A', 2.4)}${block(-27, -28, 54, 8, 3, '#D9944A', 2.4)}${block(-29, -17, 58, 8, 3, '#D9944A', 2.4)}${shine('M-22 -36 H-12')}${shine('M-22 -25 H-15')}${shine('M-24 -14 H-14')}`],
    lampe: [/*i18n*/'le lampadaire', `${block(-2.8, -42, 5.6, 40, 1, '#7C6FA6', 2)}${block(-9, -6, 18, 6, 2.5, '#7C6FA6', 2)}${block(-5.5, -12, 11, 6, 2, '#7C6FA6', 2)}
     ${form('M-9 -58 H9 L6 -41 H-6 Z', '#FDE047', 'M4 -58 H9 L6 -41 H1.5 Z')}${shine('M-4.5 -53.5 L-3.6 -47.5')}${form('M-12 -57 Q-8 -65 0 -66 Q8 -65 12 -57 Z', '#7C6FA6', 'M3 -65 Q9 -63.5 12 -57 H4 Z')}<circle cy="-68" r="2.4" fill="#FDE047" ${INK} stroke-width="1.6"/>`]
  };
  // a window with its white frame, a door with its knob
  const pane = (x, y, w = 15, h = 14) => `${block(x, y, w, h, 1.5, '#FFFFFF', 0, 1.8)}<path d="M${x + 2.4} ${y + 2.4} H${x + w - 2.4} V${y + h - 2.4} H${x + 2.4} Z" fill="#7DD3FC"/><path d="M${x + w / 2} ${y + 1} V${y + h - 1} M${x + 1} ${y + h / 2} H${x + w - 1}" stroke="#fff" stroke-width="1.8"/>`;
  const door = (x, w, h, c) => form(`M${x - w / 2} 0 V${4 - h} Q${x - w / 2} ${-h} ${x - w / 2 + 4} ${-h} H${x + w / 2 - 4} Q${x + w / 2} ${-h} ${x + w / 2} ${4 - h} V0 Z`, c, `M${x + w / 2 - 3} 0 V${.5 - h} Q${x + w / 2} ${-h} ${x + w / 2} ${4 - h} V0 Z`, 2) + `<circle cx="${x + w / 2 - 5.5}" cy="${-h * .45}" r="1.5" fill="#FDE047" ${INK} stroke-width="1"/>`;
  const tiles = (l, c) => `<path d="${l.map(([x, y]) => `M${x} ${y} q3 3.5 6 0`).join(' ')}" fill="none" stroke="${dark(c)}" stroke-width="1.8" stroke-linecap="round"/>`;
  const FRONT = {
    maison: [/*i18n*/'la maison', `${block(-37, -38, 74, 38, 1.5, '#FFE3A3', 4)}${pane(-31, -29)}${pane(15, -29)}${door(0, 19, 26, '#3D8BF2')}
     ${form('M-46 -35 L-3 -68 Q0 -70 3 -68 L46 -35 Q47 -32 43 -32 H-43 Q-47 -32 -46 -35 Z', '#E5484D', 'M3 -68 L46 -35 Q47 -32 43 -32 H31 L-1 -69 Q1 -69.5 3 -68 Z')}${tiles([[-28, -39], [-13, -39], [2, -39], [-19, -47], [-4, -47], [-10, -55]], '#E5484D')}${shine('M-32 -42 L-16 -54.5', 2.2)}`],
    ecole: [/*i18n*/'l\'école', `<path d="M-33 -52 V-70" ${INK} stroke-width="2.4"/>${form('M-33 -70 Q-27 -73 -22 -70 T-13 -70 V-61 Q-17 -58.5 -22 -61 T-33 -61 Z', '#22C55E', 'M-17 -71 Q-15 -71.5 -13 -70 V-61 Q-15 -60 -17 -60 Z', 1.8)}
     ${block(-46, -42, 92, 42, 1.5, '#FDBA74', 4)}${pane(-39, -31)}${pane(-20, -31, 9, 14)}${pane(11, -31, 9, 14)}${pane(24, -31)}
     ${form('M-51 -40 L-44 -53 Q-43 -54.5 -41 -54.5 H41 Q43 -54.5 44 -53 L51 -40 Q51.5 -38 49 -38 H-49 Q-51.5 -38 -51 -40 Z', '#3D8BF2', 'M41 -54.5 Q43 -54.5 44 -53 L51 -40 Q51.5 -38 49 -38 H-46 L-45 -41.5 H40 L35 -54.5 Z')}${shine('M-39 -50 H-24', 2.2)}
     ${block(-13, -63, 26, 28, 1.5, '#FDBA74', 3)}${form('M-17 -61 L-3 -69 Q0 -70.5 3 -69 L17 -61 Z', '#3D8BF2', 'M3 -69 L17 -61 H8 L-1 -69.8 Z')}<circle cy="-48" r="7.5" fill="#fff" ${INK} stroke-width="1.8"/><path d="M0 -52.5 V-48 L3.2 -46" fill="none" ${INK} stroke-width="1.7"/>
     ${block(-10, -25, 20, 25, 2, '#A9672F', 2.4)}<path d="M0 -25 V0" ${INK} stroke-width="1.6"/><circle cx="-2.8" cy="-12" r="1.3" fill="#FDE047"/><circle cx="2.8" cy="-12" r="1.3" fill="#FDE047"/>`]
  };
  const pic = (o, vb = '-35 -68 70 71') => svg(vb, o[1], 'gpic');

  /* ---------- a child seen from behind (so her right is on our right), feet on (0,0) ---------- */
  // hair of the girls: 1 two bunches, 2 long hair with a bow
  const KIDS = [{ n: 'Lou', il: 'elle', hair: '#9A5B32', shirt: '#F472B6', girl: 1 }, { n: 'Tom', il: 'il', hair: '#5A3B2E', shirt: '#22C55E', girl: 0 },
    { n: 'Lina', il: 'elle', hair: '#F2B84B', shirt: '#A78BFA', girl: 2 }, { n: 'Sami', il: 'il', hair: '#A8703A', shirt: '#3D8BF2', girl: 0 }];
  function kid(k, hold) { // hold: {side: 1 right / -1 left, body: svg drawn at the hand}
    const skin = '#FBCFA6', H = k.hair, arm = s => { const up = hold && hold.side === s, hx = s * (up ? 31 : 25), hy = up ? -44 : -30;
      return `${limb(`M${s * 14} -54 Q${s * 23} -50 ${hx} ${hy}`, k.shirt, 8)}${up ? at(hx, hy, 1, hold.body) : ''}${disc(hx, hy, 5, skin, 1.8)}`; };
    const bunch = s => form(`M${s * 14} -84 Q${s * 30} -90 ${s * 28} -72 Q${s * 27} -60 ${s * 20} -57 Q${s * 21} -68 ${s * 13} -74 Z`, H, s > 0 ? 'M25 -85 Q29 -82 28 -72 Q27 -60 20 -57 Q24 -68 25 -85 Z' : 'M-22 -72 Q-21 -64 -20 -57 Q-24 -59 -26 -65 Q-22 -66 -22 -72 Z', 2) + disc(s * 15, -80, 3.6, '#E5484D', 1.6);
    return `<ellipse cy="1" rx="24" ry="4" fill="#2B1E3F" opacity=".18"/>
     ${limb('M-7.5 -6 V-26', '#4C6FD1', 9)}${limb('M7.5 -6 V-26', '#4C6FD1', 9)}${form('M-16 0 Q-17 -8 -8 -8 Q-2 -8 -2 0 Z', '#E5484D', 'M-5 -7.5 Q-2 -6 -2 0 H-6 Q-4 -4 -5 -7.5 Z', 2)}${form('M2 0 Q2 -8 8 -8 Q17 -8 16 0 Z', '#E5484D', 'M12.5 -7 Q17 -6 16 0 H11.5 Q13.5 -4 12.5 -7 Z', 2)}
     ${arm(-1)}${arm(1)}${form('M-17 -25 Q-20 -60 -6 -62 H6 Q20 -60 17 -25 Q0 -21 -17 -25 Z', k.shirt, 'M12 -59 Q20 -55 17 -25 Q8 -22.5 0 -23 Q15 -30 12 -59 Z')}
     ${art('lw/1f392', 37, 0, -26)}<rect x="-4.5" y="-68" width="9" height="8" fill="${skin}" ${INK} stroke-width="1.8"/>${k.girl === 1 ? bunch(-1) + bunch(1) : disc(-17, -78, 4, skin, 1.8) + disc(17, -78, 4, skin, 1.8)}
     ${form('M-17 -80 Q-17 -97 0 -97 Q17 -97 17 -80 Q17 -68 9 -65 Q0 -62.5 -9 -65 Q-17 -68 -17 -80 Z', H, 'M11 -93.5 Q17 -89 17 -80 Q17 -68 9 -65 Q3 -63.2 -4 -64 Q12 -68 11 -93.5 Z')}${shine('M-11.5 -84 Q-10 -91 -4 -92.5', 2.4)}
     ${k.girl === 2 ? form('M-17 -80 Q-17 -97 0 -97 Q17 -97 17 -80 Q17 -66 19 -52 Q10 -46 0 -46 Q-10 -46 -19 -52 Q-17 -66 -17 -80 Z', H, 'M11 -93.5 Q17 -89 17 -80 Q17 -66 19 -52 Q10 -46 0 -46 Q12 -56 11 -93.5 Z') + shine('M-11.5 -82 Q-11 -90 -5 -92.5', 2.4) + `<path d="M-7 -64 Q-8 -56 -10 -51 M1 -62 V-51 M8 -62 Q9 -56 11 -52" fill="none" stroke="${dark(H)}" stroke-width="1.8" stroke-linecap="round"/>` + form('M0 -78 L-9 -83.5 V-72.5 Z M0 -78 L9 -83.5 V-72.5 Z', '#E5484D', 'M9 -83.5 V-72.5 L4 -75.5 Z', 1.8) + disc(0, -78, 2.8, '#E5484D', 1.6) : k.girl ? `<path d="M0 -95 V-65" stroke="${dark(H)}" stroke-width="1.8" stroke-linecap="round"/>` : `<path d="M-8 -67 l2.5 -4 M0 -66 V-71 M7.5 -67 l-2.5 -4" stroke="${dark(H)}" stroke-width="1.8" stroke-linecap="round"/>`}`;
  }
  const cloud = (x, y, z) => at(x, y, z, '<path d="M-20 8 Q-28 8 -28 1 Q-27 -6 -18 -5 Q-15 -15 -4 -14 Q6 -14 9 -6 Q22 -9 24 1 Q24 8 17 8 Z" fill="#fff"/>');
  const tuft = (x, y) => `<path d="M${x} ${y} l-3 -5 M${x + 3} ${y} V${y - 7} M${x + 6} ${y} l3 -5" stroke="${dark('#A7E08A')}" stroke-width="1.8" stroke-linecap="round"/>`;
  // a walk toward the house or the school, one thing on each side of her
  function sideScene(k, L, R, F, U) { // U: on the roof, so neither on her left nor on her right
    const body = `<rect width="300" height="200" fill="#CDEBFF"/>${cloud(48, 34, 1)}${cloud(246, 46, .85)}<rect y="104" width="300" height="96" fill="#A7E08A"/>
     <path d="M138 104 H162 L206 200 H94 Z" fill="#F6DDAA"/><path d="M138 104 L94 200 M162 104 L206 200" stroke="${dark('#F6DDAA')}" stroke-width="2.2"/>${[[20, 120], [98, 152], [198, 124], [272, 118], [104, 116]].map(p => tuft(...p)).join('')}
     ${at(150, 41, .68, OBJ[U][1])}${at(150, 108, 1, FRONT[F][1])}${at(54, 184, 1.25, OBJ[L][1])}${at(246, 184, 1.25, OBJ[R][1])}${at(150, 194, .92, kid(k))}`;
    return svg('0 0 300 200', body);
  }
  function sideQ(right) {
    const k = KIDS[rnd(KIDS.length)], U = ['chat', 'ballon'][rnd(2)], [L, R] = shuf(Object.keys(OBJ).filter(x => x !== U)).slice(0, 2), F = rnd(2) ? 'maison' : 'ecole', a = right ? R : L;
    const labels = { [L]: tn(OBJ[L][0]), [R]: tn(OBJ[R][0]), [U]: tn(OBJ[U][0]), [F]: tn(FRONT[F][0]) }, pics = { [L]: pic(OBJ[L]), [R]: pic(OBJ[R]), [U]: pic(OBJ[U]), [F]: pic(FRONT[F], '-54 -82 108 90') };
    const n = k.n, x = labels[a], f = cap1(labels[F]);
    return { say: right ? (k.girl ? tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa droite ?|elle', { n }) : tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa droite ?|il', { n }))
      : (k.girl ? tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa gauche ?|elle', { n }) : tt('{n} nous tourne le dos. Qu\'est-ce qui est à sa gauche ?|il', { n })), pic: sideScene(k, L, R, F, U),
      choices: shuf([L, R, F, U]), labels, pics, a,
      fix: right ? (k.girl ? tt('À sa droite, du côté de sa main droite, il y a {x}. {f} est devant elle.', { x, f }) : tt('À sa droite, du côté de sa main droite, il y a {x}. {f} est devant lui.', { x, f }))
        : (k.girl ? tt('À sa gauche, du côté de sa main gauche, il y a {x}. {f} est devant elle.', { x, f }) : tt('À sa gauche, du côté de sa main gauche, il y a {x}. {f} est devant lui.', { x, f })),
      v: k.n + L + R + F + U };
  }
  function handQ() {
    const k = KIDS[rnd(KIDS.length)], side = rnd(2) ? 1 : -1, col = ['#E5484D', '#3D8BF2', '#FDE047', '#22C55E'][rnd(4)];
    const balloon = `<path d="M0 0 Q${side * 7} -16 ${side * 4} -34" fill="none" ${INK} stroke-width="1.8"/>${at(side * 4, -53, 1, form('M-3 22 L0 16.5 L3 22 Z', col, '', 1.8) + form('M0 -19 Q15 -19 15 -2 Q14 10 0 18 Q-14 10 -15 -2 Q-15 -19 0 -19 Z', col, 'M8 -16.5 Q15 -13 15 -2 Q14 10 0 18 Q-3 16.5 -5 15 Q13 8 8 -16.5 Z') + shine('M-9 -4 Q-9 -11 -4 -13.5', 2.6))}`;
    const body = `<rect width="300" height="200" fill="#CDEBFF"/>${cloud(36, 40, .9)}${cloud(264, 58, .9)}<rect y="142" width="300" height="58" fill="#A7E08A"/>${[[30, 166], [84, 184], [214, 162], [262, 186]].map(p => tuft(...p)).join('')}${at(150, 190, 1.5, kid(k, { side, body: balloon }))}`;
    const n = k.n, g = k.girl;
    return { say: g ? tt('{n} nous tourne le dos. Dans quelle main tient-elle le ballon ?', { n }) : tt('{n} nous tourne le dos. Dans quelle main tient-il le ballon ?', { n }), pic: svg('0 0 300 200', body),
      choices: ['g', 'd'], labels: g ? { g: tt('Sa main gauche|elle'), d: tt('Sa main droite|elle') } : { g: tt('Sa main gauche|il'), d: tt('Sa main droite|il') }, a: side > 0 ? 'd' : 'g',
      fix: side > 0 ? (g ? tt('{n} tient le ballon dans sa main droite. Comme elle nous tourne le dos, sa droite est aussi de notre côté droit.', { n }) : tt('{n} tient le ballon dans sa main droite. Comme il nous tourne le dos, sa droite est aussi de notre côté droit.', { n }))
        : (g ? tt('{n} tient le ballon dans sa main gauche. Comme elle nous tourne le dos, sa gauche est aussi de notre côté gauche.', { n }) : tt('{n} tient le ballon dans sa main gauche. Comme il nous tourne le dos, sa gauche est aussi de notre côté gauche.', { n })), v: k.n + side + col };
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
    porte: [/*i18n*/'la porte', s => `<path d="M${-15 * s} -33 A34 34 0 0 ${s > 0 ? 1 : 0} ${17 * s} -4" fill="none" stroke="#2B1E3F" stroke-width="1.8" stroke-dasharray=".1 4.2" stroke-linecap="round"/>${block(-17 * s - 2.6, -35, 5.2, 37, 1.5, '#D9944A', 1.6, 1.8)}${shine(`M${-17 * s - .7} -31.5 V-25`, 1.3)}<circle cx="${-12.8 * s}" cy="-29" r="1.9" fill="#FDE047" ${INK} stroke-width="1.2"/>`],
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
    const four = (a, others, say, fix) => Object.assign(base, { say, a, choices: shuf([a, ...others]), labels: Object.fromEntries([a, ...others].map(x => [x, tn(TOP[x][0])])), pics: Object.fromEntries([a, ...others].map(x => [x, topPic(x)])), keepPics: 1, fix });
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
  // the striped blind of a shop
  const awning = c => { const w = 88 / 8, st = [...Array(8)].map((_, i) => { const x = -44 + i * w; return `<path d="M${x + 3 - i * .75} -46 H${x + 3 - i * .75 + w - .75} L${x + w} -34 Q${x + w / 2} -27 ${x} -34 Z" fill="${i % 2 ? '#fff' : c}" ${INK} stroke-width="1.6"/>`; }).join(''); return st + `<path d="M-41 -46 H41" ${INK} stroke-width="2.6"/>`; };
  const PLACE = {
    maison: [/*i18n*/'la maison de Tom', FRONT.maison[1]],
    ecole: [/*i18n*/'l\'école', FRONT.ecole[1]],
    boulangerie: [/*i18n*/'la boulangerie', `${block(-40, -46, 80, 46, 1.5, '#FFD3B0', 4)}${block(-34, -26, 38, 17, 1.5, '#FFFFFF', 0, 1.8)}<rect x="-31.5" y="-23.5" width="33" height="12" fill="#7DD3FC"/>${[-29, -19, -9].map(x => form(`M${x} -11.5 Q${x} -18 ${x + 4.5} -18 Q${x + 9} -18 ${x + 9} -11.5 Z`, '#D9944A', '', 1.4)).join('')}${door(21, 20, 27, '#A9672F')}${awning('#F472B6')}
     ${block(-19, -72, 38, 25, 4, '#FFF4DC', 2.8)}${art('lw/1f35e', 23, 0, -48)}`],
    parc: [/*i18n*/'le parc', `${art('lw/1f333', 68, -18)}${at(20, -9, .66, OBJ.banc[1])}${art('lw/1f338', 25, 38, 3)}${art('lw/1f338', 20, 8, 3)}`],
    piscine: [/*i18n*/'la piscine', `${block(-46, -40, 92, 40, 9, '#FFF4DC', 3.4)}<rect x="-39" y="-33.5" width="77" height="25.5" rx="5" fill="#38BDF8" ${INK} stroke-width="2"/><path d="M-32 -26 q3.5 -3.5 7 0 t7 0 M-30 -14 q3.5 -3.5 7 0 t7 0 M4 -13 q3.5 -3.5 7 0 t7 0 M-8 -21 q3.5 -3.5 7 0 t7 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>${disc(20, -20.5, 8.5, '#E5484D', 1.8)}<path d="M20 -29 V-12 M11.5 -20.5 H28.5" stroke="#fff" stroke-width="4"/><circle cx="20" cy="-20.5" r="8.5" fill="none" ${INK} stroke-width="1.8"/><circle cx="20" cy="-20.5" r="3.4" fill="#38BDF8" ${INK} stroke-width="1.6"/>
     ${limb('M-31 -26 V-47 Q-31 -52 -26.5 -52', '#C6CEDC', 2)}${limb('M-19 -26 V-47 Q-19 -52 -14.5 -52', '#C6CEDC', 2)}${limb('M-31 -38 H-19', '#C6CEDC', 2)}`],
    pharmacie: [/*i18n*/'la pharmacie', `${block(-40, -46, 80, 46, 1.5, '#D5F5E3', 4)}${block(-34, -26, 38, 17, 1.5, '#FFFFFF', 0, 1.8)}<rect x="-31.5" y="-23.5" width="33" height="12" fill="#7DD3FC"/>${block(-28, -18.5, 6, 7, 1, '#E5484D', 0, 1.4)}${block(-18, -20.5, 6, 9, 1, '#FDE047', 0, 1.4)}${block(-8, -17.5, 6, 6, 1, '#A78BFA', 0, 1.4)}${door(21, 20, 27, '#3D8BF2')}${awning('#22C55E')}
     ${disc(0, -60, 13, '#FFFFFF', 2.2)}${form('M-3 -69 H3 V-63 H9 V-57 H3 V-51 H-3 V-57 H-9 V-63 H-3 Z', '#22C55E', 'M1 -51 H3 V-57 H9 V-59 H1 Z', 1.8)}`]
  };
  const SLOT = [[55, 0], [150, 0], [245, 0], [55, 1], [150, 1], [245, 1]]; // [x, row]: row 0 above the street, 1 below
  function town(ids, path) { // ids: place in each slot; path: [from slot, to slot]
    const road = '#A9A3C4';
    let body = `<rect width="300" height="210" fill="#C9EFB2"/>`;
    SLOT.forEach(([x, r]) => { body += `<rect x="${x - 45}" y="${r ? 129 : 6}" width="90" height="75" rx="10" fill="#A7E08A"/><path d="M${x} ${r ? 118 : 78} V${r ? 134 : 94}" stroke="#F6DDAA" stroke-width="12"/>`; });
    body += `<rect y="91" width="300" height="29" fill="${road}"/><path d="M0 91 H300 M0 120 H300" ${INK} stroke-width="2.2"/><path d="M4 105.5 H300" stroke="#fff" stroke-width="2.6" stroke-dasharray="12 9"/>`;
    SLOT.forEach(([x, r], j) => { body += at(x, r ? 199 : 80, .8, PLACE[ids[j]][1]); });
    if (path) { const [f, t] = path.map(j => SLOT[j]), y0 = f[1] ? 127 : 85, y1 = t[1] ? 122 : 89;
      const d = `M${f[0]} ${y0} V${f[1] ? 113 : 98} H${t[0]} V${y1}`, dir = t[1] ? 1 : -1;
      body += `<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#E5484D" stroke-width="4.2" stroke-dasharray="6 7" stroke-linecap="round" stroke-linejoin="round"/>${disc(f[0], y0, 5.5, '#E5484D', 1.8)}
       <path d="M${t[0] - 9} ${y1 - dir * 3} L${t[0]} ${y1 + dir * 9} L${t[0] + 9} ${y1 - dir * 3} Z" fill="#E5484D" ${INK} stroke-width="1.8"/>`; }
    return svg('0 0 300 210', body);
  }
  const placePic = id => svg('-54 -80 108 86', PLACE[id][1], 'gpic');
  const placeQ = (ids, a, say, fix, pathTo, avoid) => { const others = shuf(ids.filter(x => x !== a && !avoid.includes(x))).slice(0, 3), ch = [a, ...others];
    return { say, pic: town(ids, pathTo), a, choices: shuf(ch.slice()), labels: Object.fromEntries(ch.map(x => [x, tn(PLACE[x][0])])), pics: Object.fromEntries(ch.map(x => [x, placePic(x)])), keepPics: 1, fix, v: ids.join('') + (pathTo || '') }; };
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
  // the lands seen from above the Atlantic (world-atlas land-110m, orthographic projection, simplified)
  const LANDS = 'M88 147L85 146L88 147L91 147ZM99 148L102 148L105 148L108 147L112 147L115 146L110 147L106 148L102 148ZM159 103L158 106L157 110L155 113L156 110L157 107L158 104ZM114 40L116 43L119 45L116 47L115 44L113 42ZM156 60L153 59L155 62L157 63L158 66L159 70L159 73L158 76L156 74L155 71L153 68L151 65L149 63L150 66L152 68L154 72L155 75L157 77L160 79L160 83L160 86L159 90L158 93L157 96L157 99L157 103L156 107L154 109L152 112L151 115L149 118L148 120L145 123L143 125L140 127L138 124L138 121L138 117L138 114L139 111L140 108L140 105L140 102L138 99L138 96L138 93L135 92L132 90L129 92L125 92L122 94L118 92L116 90L114 87L112 85L112 81L112 78L111 75L113 72L114 69L117 66L117 63L119 60L122 61L125 59L128 58L131 57L132 61L136 62L139 63L141 60L144 61L147 60L146 57L144 54L141 56L139 53L140 50L143 50L141 47L139 45L139 48L136 47L137 50L139 53L138 56L136 54L134 52L130 50L133 53L134 56L132 54L129 53L126 52L123 54L123 57L120 59L117 59L115 56L115 53L119 53L118 50L120 47L121 44L120 41L123 43L126 42L126 39L123 37L121 34L122 38L124 40L120 39L117 39L117 36L116 32L119 31L123 32L122 29L118 28L122 29L125 30L122 28L119 27L116 26L112 25L109 25L113 26L118 27L122 28L126 30L130 32L133 34L137 36L140 39L144 42L147 45L149 48L152 52L154 56L156 59ZM85 26L81 27L79 29L78 32L81 30L79 33L82 32L80 33L76 34L72 36L70 38L71 41L69 44L72 42L74 40L76 38L79 36L79 40L81 42L82 45L79 46L76 46L72 48L76 47L75 50L72 52L69 52L67 53L64 56L62 58L59 60L57 63L56 66L56 63L54 61L50 61L48 63L46 67L46 70L49 70L49 73L50 76L50 79L50 82L53 84L56 83L59 83L58 86L59 83L62 85L66 85L68 88L70 91L73 91L76 93L77 97L80 99L84 101L87 102L90 104L93 106L92 109L90 111L89 115L88 118L86 121L83 122L81 123L80 127L78 130L75 130L76 132L73 134L74 137L76 140L72 139L70 137L68 135L66 132L65 129L63 125L62 121L61 117L60 114L58 112L55 110L53 105L52 102L50 99L51 95L52 92L53 89L53 86L50 85L48 82L48 79L46 76L44 74L43 71L43 67L44 64L45 61L46 58L47 55L46 58L45 61L44 64L45 61L46 58L47 54L49 52L51 48L53 46L55 43L58 41L60 39L63 37L66 35L69 33L72 31L76 29L80 27L84 26ZM85 30L86 33L84 35L81 37L83 34L82 31L85 30ZM95 27L92 28L89 29L92 27L95 27ZM100 27L102 30L102 33L99 35L96 36L93 38L90 39L89 36L91 34L92 31L94 28L97 28Z';
  const GLOBE = svg('0 0 200 200', `<rect width="200" height="200" fill="#EDE9FE"/><clipPath id="gq-ball"><circle cx="100" cy="86" r="62"/></clipPath><clipPath id="gq-shade"><path d="M144 42 A62 62 0 0 1 56 130 A70 70 0 0 0 144 42 Z"/></clipPath>
    ${limb('M100 166 V178', '#D9944A', 8)}${form('M62 188 Q62 177 76 177 H124 Q138 177 138 188 Z', '#D9944A', 'M118 177 H124 Q138 177 138 188 H66 V185 H124 Q124 179 118 177 Z', 2.8)}${shine('M72 183 Q73 181 78 181', 2.4)}
    ${limb('M50 32 A73 73 0 1 0 154 134', '#D9944A', 6)}${limb('M50 32 L57 39 M143 129 L152 137', '#D9944A', 4)}
    <circle cx="100" cy="86" r="62" fill="#38BDF8"/><g clip-path="url(#gq-ball)"><path d="${LANDS}" fill="#22C55E" stroke="#22C55E" stroke-width="2" stroke-linejoin="round"/><g clip-path="url(#gq-shade)"><rect width="200" height="200" fill="${dark('#38BDF8')}"/><path d="${LANDS}" fill="${dark('#22C55E')}" stroke="${dark('#22C55E')}" stroke-width="2" stroke-linejoin="round"/></g></g>
    <circle cx="100" cy="86" r="62" fill="none" ${INK} stroke-width="3"/>${shine('M50 74 Q54 52 72 42', 4)}<circle cx="49" cy="84" r="2.2" fill="#fff"/>`);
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
      labels: { eau: tt('De l\'eau, les océans'), terre: tt('De la terre, les continents'), glace: tt('De la glace, la banquise'), sable: tt('Du sable, les déserts') }, a: 'eau', fix: tt('Il y a beaucoup plus d\'eau : les océans couvrent la plus grande partie de la Terre.') }),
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
      /*i18n*/"Sur cette carte, la rose des vents met le Nord en haut. Le Sud est donc en bas, l'Est à droite et l'Ouest à gauche.", DIRL, WROSE),
    'ou-sud': T(/*i18n*/'Où est le Sud sur la carte ?', DIRS, 'bas', /*i18n*/"Sur cette carte, le Nord est en haut : le Sud est donc en bas, à l'opposé du Nord.", DIRL, WROSE),
    'ou-est': T(/*i18n*/"Où est l'Est sur la carte ?", DIRS, 'droite', /*i18n*/"Sur cette carte, le Nord est en haut : l'Est est donc à droite, du côté où le Soleil se lève.", DIRL, WROSE),
    'ou-ouest': T(/*i18n*/"Où est l'Ouest sur la carte ?", DIRS, 'gauche', /*i18n*/"Sur cette carte, le Nord est en haut : l'Ouest est donc à gauche, du côté où le Soleil se couche.", DIRL, WROSE),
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
    preau: [/*i18n*/'le préau', /*i18n*/'Il pleut pendant la récréation. Où peut-on rester dehors sans se mouiller ?', /*i18n*/'C\'est un abri avec un toit, ouvert sur les côtés.'],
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
      ['Every day, a class writes “sunny”, “cloudy” or “rainy”. What are they studying?', 'the weather', ['the seasons of the Moon', 'the soil', 'the animals'], '📝', 'The weather changes from day to day. We can write it down every day and compare.']],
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
  /* CON-201 (1 January 2027): more of the same bank (countries, capitals and seas of the UK, continents and oceans in words, fieldwork),
     added after the first questions so that their numbers stay the same. Source: project files, anglais-etoffe/geo-en-2.txt. */
  const Y2_PLUS = {
    cote: [
      ['You walk on the beach and find shells. Where do they come from?', 'the sea', ['the forest', 'a mountain', 'a farm'], '🐚', 'Shells were the homes of sea animals. The waves bring them to the beach.'],
      ['Twice a day the sea comes up the beach and goes back. What is it called?', 'the tide', ['the wind', 'the coast', 'the river'], '🌊', 'At high tide the sea covers the beach. At low tide you can walk far out on the sand.']],
    relief: [
      ['Which one is the highest?', 'a mountain', ['a hill', 'a valley', 'a beach'], '🔎', 'Mountains are the highest land. A beach is as low as the sea.'],
      ['You walk from the top of a hill down to the river. Where are you now?', 'in a valley', ['on a mountain', 'on an island', 'on a cliff'], '🥾', 'Rivers run along the lowest land, at the bottom of a valley.']],
    eaux: [
      ['A river gets to the end of its journey. Where does it usually go?', 'into the sea', ['up a mountain', 'into a forest', 'into a cave'], '🏞️', 'Water runs downhill, so most rivers end in the sea.'],
      ['What is the big river that runs through London?', 'the Thames', ['the Severn', 'the Nile', 'the Amazon'], '🏙️', 'The Thames runs through London to the North Sea.']],
    foret: [
      ['Which place has very few plants?', 'a desert', ['a forest', 'a park', 'a garden'], '🔎', 'It hardly ever rains in a desert, so very few plants can grow there.'],
      ['What might you find on the ground in a wood in autumn?', 'leaves and acorns', ['shells and crabs', 'ice and penguins', 'sand and palm trees'], '🌳', 'Oak trees drop their leaves and their acorns in autumn.']],
    humain: [
      ['You need to send a parcel. Where do you go?', 'to the post office', ['to the library', 'to the swimming pool', 'to the farm'], '📦', 'The post office is a human feature: people built it to help other people.'],
      ['Which list has only things built by people?', 'a house, a road, a bridge', ['a river, a house, a hill', 'a beach, a road, a forest', 'a mountain, a lake, a shop'], '🔎', 'People built houses, roads and bridges. Rivers, hills and beaches are made by nature.'],
      ['There are a few houses, a church and fields all around. What is this place?', 'a village', ['a city', 'a port', 'an airport'], '🏡', 'A village is small, and the countryside starts close to the last houses.'],
      ['Big ships bring boxes of bananas and toys here. What is this place?', 'a port', ['a farm', 'a forest', 'a village'], '🚢', 'A port has big cranes to lift the boxes off the ships. Dover and Southampton are ports.']],
    meteo: [
      ['In the UK, in which season might you build a snowman?', 'winter', ['summer', 'spring', 'autumn'], '📅', 'Snow falls when it is very cold, most often in winter.'],
      ['What is the weather like when the trees bend and hats fly away?', 'windy', ['foggy', 'sunny', 'snowy'], '🌳', 'The wind is moving air. We cannot see it, but we see what it does.'],
      ['In which part of the UK does it snow the most?', 'the mountains of Scotland', ['the beaches of Cornwall', 'the centre of London', 'the coast of Wales'], '❄️', 'It is colder in the north and high up in the mountains. People even ski in Scotland.']],
    pole: [
      ['The sea around the North Pole is often covered with…', 'ice', ['sand', 'trees', 'houses'], '🧭', 'It is so cold that the top of the sea freezes.'],
      ['Which continent is at the South Pole?', 'Antarctica', ['Europe', 'Africa', 'Asia'], '❄️', 'Antarctica is a land covered with ice. No one lives there all their life, but scientists visit.']],
    equateur: [
      ['Which of these places is very hot?', 'a place near the Equator', ['a place near the North Pole', 'a place near the South Pole', 'the top of a high mountain'], '☀️', 'Near the Equator the Sun is high in the sky all year.'],
      ['The Equator cuts the Earth into two halves. Which half is the UK in?', 'the northern half', ['the southern half', 'both halves', 'neither half'], '🌍', 'The UK is north of the Equator. Australia is south of it.']],
    kenya: [
      ['What is the capital city of Kenya?', 'Nairobi', ['London', 'Cardiff', 'Paris'], '🏙️', 'Nairobi is a big city with tall buildings. Not everyone in Kenya lives in a village.'],
      ['In a dry village in Kenya, some children walk a long way in the morning. What do they fetch?', 'water', ['snow', 'seashells', 'ice'], '🌅', 'In some villages there is no tap at home. People get water from a well or a river.'],
      ['Which crop grows well in the hills of Kenya, where it is warm and rainy?', 'tea', ['seaweed', 'conkers', 'mistletoe'], '🌱', 'A lot of the tea that people drink in the UK comes from Kenya.']],
    carte: [
      ['On most maps, which direction is at the top?', 'north', ['south', 'east', 'west'], '🗺️', 'North is at the top, south is at the bottom, east is on the right and west is on the left.'],
      ['You are walking north. You turn around and walk back. Which way are you going?', 'south', ['north', 'east', 'west'], '🧭', 'South is the opposite of north.'],
      ['The Sun sets in the…', 'west', ['east', 'north', 'south'], '🌇', 'The Sun rises in the east and sets in the west.']],
    ukfaits: [
      ['How many countries make up the United Kingdom?', 'four', ['two', 'one', 'ten'], '🗺️', 'England, Scotland, Wales and Northern Ireland: that makes four countries.'],
      ['Which three countries are on the island of Great Britain?', 'England, Scotland and Wales', ['England, Wales and Northern Ireland', 'Scotland, Wales and France', 'England, Ireland and Spain'], '🚤', 'Northern Ireland is on another island, the island of Ireland.'],
      ['Which country of the UK is the biggest?', 'England', ['Wales', 'Scotland', 'Northern Ireland'], '🔎', 'England is the biggest, and it has the most people.'],
      ['Which country of the UK is the furthest north?', 'Scotland', ['England', 'Wales', 'Northern Ireland'], '🧭', 'Scotland is at the top of the map of the UK.'],
      ['Which continent is the United Kingdom in?', 'Europe', ['Asia', 'Africa', 'North America'], '🌍', 'The UK is a group of islands in the north-west of Europe.'],
      ['Which country of the UK is west of England?', 'Wales', ['France', 'Scotland', 'Norway'], '🗺️', 'Wales is on the left of England on the map, next to the Irish Sea.'],
      ['Which country of the UK shares an island with the Republic of Ireland?', 'Northern Ireland', ['Scotland', 'Wales', 'England'], '🚤', 'Northern Ireland is in the north-east of the island of Ireland.']],
    capuk: [
      ['What is the capital city of England?', 'London', ['Cardiff', 'Edinburgh', 'Belfast'], '🏙️', 'London is the capital city of England and of the whole United Kingdom.'],
      ['What is the capital city of Scotland?', 'Edinburgh', ['Glasgow', 'London', 'Belfast'], '🏙️', 'Edinburgh has a famous castle on a big rock. Glasgow is bigger, but it is not the capital.'],
      ['What is the capital city of Wales?', 'Cardiff', ['Belfast', 'London', 'Edinburgh'], '🏙️', 'Cardiff is on the south coast of Wales.'],
      ['What is the capital city of Northern Ireland?', 'Belfast', ['Dublin', 'Cardiff', 'Edinburgh'], '🚢', 'The Titanic was built in Belfast. Dublin is the capital of the Republic of Ireland.'],
      ['What is a capital city?', 'the city where the country is governed', ['the city with the tallest tower', 'the oldest city', 'any city by the sea'], '🏙️', 'The king or the president and the people who make the laws usually work there.'],
      ['You want to see Big Ben and Tower Bridge. Which city do you visit?', 'London', ['Edinburgh', 'Cardiff', 'Belfast'], '📸', 'They are both next to the River Thames, in London.']],
    mersfaits: [
      ['Which sea is between England and France?', 'the English Channel', ['the Irish Sea', 'the North Sea', 'the Mediterranean Sea'], '🚢', 'Ships cross it every day, and trains go through a tunnel under it.'],
      ['Which sea is between Great Britain and Ireland?', 'the Irish Sea', ['the North Sea', 'the English Channel', 'the Black Sea'], '⛵', 'You cross the Irish Sea by boat to go from Wales to Ireland.'],
      ['Which sea is on the east side of the UK?', 'the North Sea', ['the Irish Sea', 'the Atlantic Ocean', 'the Red Sea'], '🧭', 'The North Sea is between the UK, Norway, Denmark and the Netherlands.'],
      ['You sail west from Ireland for many days. Which ocean are you on?', 'the Atlantic Ocean', ['the Pacific Ocean', 'the Indian Ocean', 'the Southern Ocean'], '⛵', 'The Atlantic Ocean is between Europe and America.'],
      ['Why can you never go to France from England by walking along a road?', 'there is sea all around Great Britain', ['the road is too long', 'there are too many trees', 'the road is always closed'], '🗺️', 'Great Britain is an island. You need a boat, a plane or a train in the tunnel.']],
    mondefaits: [
      ['Which continent is the biggest?', 'Asia', ['Europe', 'Oceania', 'Africa'], '🔎', 'Asia is the biggest, and it has the most people too.'],
      ['Which ocean is the biggest?', 'the Pacific Ocean', ['the Atlantic Ocean', 'the Indian Ocean', 'the Arctic Ocean'], '🔎', 'The Pacific Ocean is bigger than all the continents put together.'],
      ['In which continent do kangaroos live in the wild?', 'Oceania', ['Africa', 'Europe', 'South America'], '🦘', 'Kangaroos live in Australia, and Australia is in Oceania.'],
      ['Which continent has the Sahara, the biggest hot desert in the world?', 'Africa', ['Europe', 'Asia', 'North America'], '☀️', 'The Sahara is in the north of Africa.'],
      ['Which ocean is around the North Pole?', 'the Arctic Ocean', ['the Indian Ocean', 'the Southern Ocean', 'the Pacific Ocean'], '🐻‍❄️', 'The Arctic Ocean is the smallest and the coldest. Ice covers a lot of it.'],
      ['Which continent is China in?', 'Asia', ['Africa', 'Europe', 'South America'], '🐼', 'China is a very big country in the east of Asia.'],
      ['The Amazon rainforest is in which continent?', 'South America', ['Africa', 'Europe', 'Antarctica'], '🌳', 'It is the biggest rainforest in the world, and the Amazon river runs through it.'],
      ['How many continents are there?', 'seven', ['five', 'three', 'ten'], '🌍', 'Europe, Asia, Africa, North America, South America, Oceania and Antarctica: that makes seven.'],
      ['How many oceans are there?', 'five', ['seven', 'three', 'one'], '🌊', 'The Pacific, the Atlantic, the Indian, the Southern and the Arctic: that makes five.']],
    terrain: [
      ['Your class draws a plan of the playground. Where do you stand to see it like the plan?', 'up high, looking down', ['lying on the grass', 'behind a tree', 'inside the classroom'], '🛝', 'A plan shows things from above, like a bird sees them.'],
      ['You want to know if your street is busy. What can you do?', 'count the cars that go past', ['count the clouds', 'ask the trees', 'draw a flower'], '🚗', 'Counting is a good way to study a place. You can make a tally chart.'],
      ['On your map, you draw a small tree for the wood. What is this little drawing?', 'a symbol', ['a photo', 'a compass', 'a story'], '🗺️', 'A symbol is a simple picture. The key tells you what each symbol means.'],
      ['The library is next to the school. The zoo is a long way away. Which one is near the school?', 'the library', ['the zoo', 'both', 'neither'], '🏫', 'Near means a short way. Far means a long way.'],
      ['You draw the way from your house to your school on a map. What do we call this line?', 'a route', ['a symbol', 'a key', 'a globe'], '🎒', 'A route shows which way to go. You can follow it with your finger.'],
      ['Which photo shows your school from above?', 'one taken from a plane', ['one taken at the gate', 'one taken in the hall', 'one taken under a table'], '📸', 'A photo taken from high in the sky is called an aerial photo.'],
      ['There is a lot of litter in the park. What could the class do to make it better?', 'ask for more bins', ['cut down the trees', 'close the school', 'paint the grass'], '🗑️', 'When we study a place, we can also think of ways to look after it.']]
  };
  for (const id in Y2_PLUS) Y2[id] = (Y2[id] || []).concat(Y2_PLUS[id]);
  /* end of CON-201 */
  const year2 = Object.fromEntries(Object.entries(Y2).map(([id, l]) => [id, () => { const n = rnd(l.length), [say, good, wrong, pic, fix] = l[n], ids = ['r', 'w1', 'w2', 'w3'].slice(0, wrong.length + 1);
    return { say, choices: shuf(ids.slice()), labels: Object.fromEntries(ids.map((x, i) => [x, cap1(i ? wrong[i - 1] : good)])), a: 'r', fix: cap1(good) + '. ' + fix, pic, v: n }; }]));

  /* CON-184 (31/12/2026), the National Curriculum again: « aerial photographs and plan perspectives », « a simple map; use and
     construct basic symbols in a key ». The things are drawn from above in code, the front views and the signs come from art/. */
  const ell = (x, y, a, b, c, o = 2) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${INK} stroke-width="${o}"/>`;
  const SKY = { // [word, picture from the front, drawing from above, why]
    house: ['1f3e0', () => `${block(-27, -34, 54, 68, 2, '#E5484D', 27, 0)}<rect x="-27" y="-34" width="54" height="68" rx="2" fill="none" ${INK} stroke-width="2.6"/><path d="M0 -34 V34" ${INK} stroke-width="2.6"/><path d="M-20 -8 H-8 M-20 6 H-8 M-20 20 H-8" stroke="${dark('#E5484D')}" stroke-width="2.4" stroke-linecap="round"/>${block(8, -24, 13, 13, 1.5, '#A9B4C6', 2.4)}<rect x="11.5" y="-20.5" width="6" height="6" fill="#2B1E3F"/>${shine('M-22.5 -19 V-29.5 H-14', 2.6)}`,
      'From above, you see the roof of the house, not the door or the windows.'],
    tree: ['1f333', () => { const P = [[0, -20], [18, -11], [22, 8], [8, 22], [-12, 20], [-23, 3], [-16, -15]]; return P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#22C55E" ${INK} stroke-width="5"/>`).join('') + P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="${i > 1 && i < 5 ? dark('#22C55E') : '#22C55E'}"/>`).join('') + `<circle r="19" fill="#22C55E"/>${shine('M-24 -8 Q-22 -20 -10 -24', 3)}<path d="M-4 -4 q5 -5 10 0 M2 9 q5 -5 10 0 M-14 7 q4 -4 8 0" fill="none" stroke="${dark('#22C55E')}" stroke-width="2.6" stroke-linecap="round"/>`; },
      'From above, you see the round top of the tree. The leaves hide the trunk.'],
    car: ['1f697', () => `${[[-22, -20], [17, -20], [-22, 12], [17, 12]].map(([x, y]) => block(x, y, 5, 12, 2, '#4B4468', 1, 1.6)).join('')}${block(-19, -35, 38, 70, 11, '#E5484D', 4, 2.6)}<path d="M-14 -13 Q0 -20 14 -13 L11 -4 H-11 Z M-11 18 H11 L13 25 Q0 29 -13 25 Z" fill="#7DD3FC" ${INK} stroke-width="1.8"/><rect x="-11" y="-3" width="22" height="20" rx="3" fill="#F07579"/><circle cx="-12" cy="-30" r="2.6" fill="#FDE047"/><circle cx="12" cy="-30" r="2.6" fill="#FDE047"/>${shine('M-14.5 -20 V-26 Q-14 -30 -10 -31', 2)}`,
      'From above, you see the roof, the front and the back of the car. The wheels are almost hidden.'],
    boat: ['26f5', () => `${form('M0 -40 Q18 -18 15 24 Q14 34 0 34 Q-14 34 -15 24 Q-18 -18 0 -40 Z', '#A9672F', 'M0 -40 Q18 -18 15 24 Q14 34 0 34 Q8 30 9 22 Q11 -14 0 -40 Z', 2.6)}<path d="M0 -29 Q11 -12 9.5 20 Q9 27 0 27 Q-9 27 -9.5 20 Q-11 -12 0 -29 Z" fill="#FFD98A" ${INK} stroke-width="1.8"/><path d="M-6 6 H6 M-6 15 H6" stroke="${dark('#FFD98A')}" stroke-width="2.4" stroke-linecap="round"/>${form('M0 -14 Q-9 8 -20 27 Q-4 14 0 -14 Z', '#FFFFFF', '', 2)}${disc(0, -14, 3.6, '#A9B4C6', 1.8)}${shine('M-10.4 -12 Q-8.5 -20 -5 -26', 2)}`,
      'From above, you see the inside of the boat. The sail looks very thin.'],
    cup: ['2615', () => `${disc(0, 0, 36, '#FFFFFF', 2.6)}<circle r="27" fill="none" stroke="#CBD5E8" stroke-width="2"/><path d="M16 -5 H29 Q33 0 29 5 H16 Z" fill="#fff" ${INK} stroke-width="2.4"/>${disc(0, 0, 20, '#FFFFFF', 2.6)}<circle r="14.5" fill="#8A4B22" ${INK} stroke-width="2"/>${shine('M-9 -4 Q-7 -9 -2 -10', 2.4)}`,
      'From above, a cup is a circle, and you can see the drink inside.'],
    hat: ['1f452', () => `${disc(0, 0, 37, '#FFD98A', 2.6)}<circle r="29" fill="none" stroke="${dark('#FFD98A')}" stroke-width="2" stroke-dasharray="5 4"/><circle r="20" fill="#F472B6" ${INK} stroke-width="2.4"/>${disc(0, 0, 15, '#FFD98A', 2.2)}${shine('M-30 -8 Q-27 -20 -17 -26', 2.6)}`,
      'From above, the hat looks like two circles, one inside the other.'],
    bed: ['1f6cf', () => `${block(-25, -36, 50, 72, 4, '#A9672F', 3, 2.6)}<rect x="-20.5" y="-30" width="41" height="61" rx="4" fill="#fff" ${INK} stroke-width="1.8"/>${block(-15, -26, 30, 14, 5, '#FFFFFF', 2.4, 1.8)}${block(-20.5, -6, 41, 37, 4, '#3D8BF2', 3.4, 2)}<path d="M-20.5 1.5 H20.5" stroke="#fff" stroke-width="3"/>${shine('M-15 9 V17', 2.4)}`,
      'From above, you see the pillow and the blanket. The legs of the bed are hidden.'],
    bus: ['1f68c', () => `${block(-17, -41, 34, 82, 7, '#FBBF24', 4, 2.6)}<path d="M-12 -36 Q0 -40 12 -36 V-30 H-12 Z" fill="#7DD3FC" ${INK} stroke-width="1.8"/>${block(-8, -19, 16, 13, 2, '#FFFFFF', 2, 1.8)}${block(-8, 13, 16, 13, 2, '#FFFFFF', 2, 1.8)}<path d="M-10 -1 H10 M-10 5 H10" stroke="${dark('#FBBF24')}" stroke-width="2.6" stroke-linecap="round"/>${shine('M-12.5 -12 V-24', 2.4)}`,
      'From above, you see the long roof of the bus.'] };
  const skyPic = (id, c = 'gsky') => svg('-56 -42 112 84', `<rect x="-56" y="-42" width="112" height="84" fill="#E8F7DC"/>${SKY[id][1]()}`, c), LET = ['A', 'B', 'C', 'D'];
  function skyQ() {
    const ids = Object.keys(SKY), a = ids[rnd(ids.length)], o = shuf(ids.filter(x => x !== a && !['car bus', 'cup hat'].some(t => t.split(' ').includes(a) && t.split(' ').includes(x)))).slice(0, 3), ch = shuf([a, ...o]);
    if (rnd(2)) return { say: 'This is a view from above. What is it?', pic: svg('-75 -50 150 100', `<rect x="-75" y="-50" width="150" height="100" fill="#E8F7DC"/>${at(0, 0, 1.1, SKY[a][1]())}`), choices: ch, labels: Object.fromEntries(ch.map(x => [x, cap1(x)])), a, fix: SKY[a][2], v: 'v' + a };
    return { say: 'Which picture shows the same thing from above?', pic: svg('-75 -50 150 100', `<rect x="-75" y="-50" width="150" height="100" fill="#EDE9FE"/>${art('lw/' + SKY[a][0], 92, 0, 46)}`), choices: ch, noHear: 1,
      labels: Object.fromEntries(ch.map((x, i) => [x, LET[i]])), pics: Object.fromEntries(ch.map(x => [x, skyPic(x)])), keepPics: 1, a, fix: SKY[a][2], v: 'f' + a };
  }
  // a map with its key: the signs of five places, one of them in each direction and one in the middle, a wood drawn 1 to 4 times
  const KSIGN = { campsite: '26fa', church: '26ea', station: '1f686', school: '1f3eb', farm: '1f69c', hospital: '1f3e5' };
  const WAYS = [['north', 'top', 150, 38], ['south', 'bottom', 150, 186], ['west', 'left', 42, 142], ['east', 'right', 258, 100]];
  const WOODS = [[70, 50], [236, 52], [88, 186], [232, 182]];
  function mapKey(ids, woods) { // ids: the places in the north, south, west and east
    const S = (f, w, x, y) => art('lw/' + f, w, x, y + w / 2), all = Object.keys(KSIGN), row = [...all, 'wood'];
    let b = `<rect width="404" height="220" fill="#FFF4DC"/><rect x="6" y="6" width="288" height="208" rx="8" fill="#CFEFB4"/><path d="M9 77 Q80 96 118 122 T224 134 Q262 141 291 150" fill="none" stroke="#2B1E3F" stroke-width="19"/><path d="M9 77 Q80 96 118 122 T224 134 Q262 141 291 150" fill="none" stroke="#38BDF8" stroke-width="15"/>
      <path d="M150 60 V164" fill="none" stroke="#2B1E3F" stroke-width="12" stroke-linecap="round"/><path d="M150 60 V164" fill="none" stroke="#F6DDAA" stroke-width="8" stroke-linecap="round"/><rect x="6" y="6" width="288" height="208" rx="8" fill="none" ${INK} stroke-width="2.6"/>`;
    woods.forEach(i => { b += S('1f333', 34, ...WOODS[i]); }); ids.forEach((id, i) => { b += S(KSIGN[id], 46, WAYS[i][2], WAYS[i][3]); });
    b += `<g transform="translate(275 27)"><circle r="14" fill="#fff" ${INK} stroke-width="2"/><path d="M0 -11 L5 2 L0 -1 L-5 2 Z" fill="#E5484D" ${INK} stroke-width="1.2"/><text y="11" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2B1E3F">N</text></g>`;
    row.forEach((id, i) => { const y = 9 + i * 29.5; b += S(id === 'wood' ? '1f333' : KSIGN[id], 28, 316, y + 13) + `<text x="334" y="${y + 18}" font-size="14" font-weight="700" fill="#2B1E3F">${id}</text>`; });
    return svg('0 0 404 220', b, 'gscene gkey');
  }
  function keyQ() {
    const all = shuf(Object.keys(KSIGN)), ids = all.slice(0, 4), n = 1 + rnd(4), woods = shuf([0, 1, 2, 3]).slice(0, n), pic = mapKey(ids, woods), v = ids.join('') + n, L = ch => Object.fromEntries(ch.map(x => [x, cap1(x)])), r = rnd(3);
    if (!r) { const ch = ['1', '2', '3', '4']; return { say: 'Use the key. How many woods are there on this map?', pic, choices: ch, labels: Object.fromEntries(ch.map(x => [x, x])), a: String(n), fix: 'Find the sign for a wood in the key, then count that sign on the map.', v: 'w' + v }; }
    if (r === 1) { const i = rnd(4), ch = shuf(ids.slice()); return { say: `Use the key. What is in the ${WAYS[i][0]} of this map?`, pic, choices: ch, labels: L(ch), a: ids[i], fix: `The ${WAYS[i][0]} is at the ${WAYS[i][1]} of this map.`.replace(/at the (left|right)/, 'on the $1'), v: 'd' + i + v }; }
    const off = all.slice(4), ch = shuf([off[0], ...shuf(ids.slice()).slice(0, 3)]);
    return { say: 'Use the key. Which place is not on this map?', pic, choices: ch, labels: L(ch), a: off[0], fix: 'Look for each sign of the key on the map. One sign is missing.', v: 'n' + off[0] + v };
  }
  year2.ciel = skyQ; year2.legende = keyQ;
  // the Poles and the Equator can also be asked with the Earth (level « monde » of the English app), so that the last level is not too full
  monde.pole = year2.pole; monde.equateur = year2.equateur;

  /* ---------- CP in French, second part (1 January 2027: Glums asked for more questions, « toujours du niveau CP »; programme of
     cycle 2, BO n°22 of 28 May 2026). Around school: in front of, behind, the plan of the school, things seen from above, words,
     road signs. The world: continent, ocean or country, the globe and the planisphère, where people live, the oceans around the
     continents. French app only (content.json geo.levels; English and Mandarin have their own first levels), so there is no tt(). ---------- */
  // four written answers, the right one first
  const W4 = (say, [good, ...wrong], fix, more) => () => ({ say, choices: shuf(['r', 'w1', 'w2', 'w3']), labels: { r: good, w1: wrong[0], w2: wrong[1], w3: wrong[2] }, a: 'r', fix, ...(typeof more === 'function' ? more() : more) });
  // four places of the map, the right one first
  const P4 = (say, ids, fix, map) => () => ({ say, choices: shuf(ids.slice()), a: ids[0], fix, map });

  // a child from behind, one thing on each side, one in front (farther) and one behind (nearer to us)
  const around = (k, L, R, F, B) => svg('0 0 300 226', `<rect width="300" height="226" fill="#CDEBFF"/>${cloud(48, 28, 1)}${cloud(246, 38, .85)}<rect y="84" width="300" height="142" fill="#A7E08A"/>
     <path d="M140 84 H160 L214 226 H86 Z" fill="#F6DDAA"/><path d="M140 84 L86 226 M160 84 L214 226" stroke="${dark('#F6DDAA')}" stroke-width="2.2"/>${[[16, 110], [92, 128], [204, 104], [274, 108], [22, 206], [262, 210]].map(p => tuft(...p)).join('')}
     ${at(150, 90, .98, FRONT[F][1])}${at(50, 168, 1.2, OBJ[L][1])}${at(250, 168, 1.2, OBJ[R][1])}${at(150, 164, .78, kid(k))}${at(150, 222, .9, OBJ[B][1])}`);
  function aroundQ(way) { // way: 'f' in front, 'b' behind, 'o' where is it?
    const k = KIDS[rnd(KIDS.length)], low = ['ballon', 'chat', 'fleur'], B = low[rnd(3)], [L, R] = shuf(Object.keys(OBJ).filter(x => x !== B)).slice(0, 2), F = rnd(2) ? 'maison' : 'ecole', n = k.n, lui = k.girl ? 'elle' : 'lui', v = way + n + L + R + F + B;
    const pic = around(k, L, R, F, B), nm = x => (x === F ? FRONT[F] : OBJ[x])[0], ids = [F, B, L, R];
    if (way === 'o') { const spot = { f: 'Devant ' + lui, b: 'Derrière ' + lui, g: 'À sa gauche', d: 'À sa droite' }, at4 = { f: F, b: B, g: L, d: R }, a = ['f', 'b', 'g', 'd'][rnd(4)], x = nm(at4[a]);
      return { say: `${n} nous tourne le dos. Où est ${x} ?`, pic, choices: shuf(Object.keys(spot)), labels: spot, a, v: v + a,
        fix: { f: `Devant ${lui}, c'est du côté où ${k.il} regarde.`, b: `Derrière ${lui}, c'est du côté de son dos.`, g: 'À sa gauche, c\'est du côté de sa main gauche.', d: 'À sa droite, c\'est du côté de sa main droite.' }[a] }; }
    const a = way === 'f' ? F : B;
    return { say: `${n} nous tourne le dos. Qu'est-ce qui est ${way === 'f' ? 'devant' : 'derrière'} ${lui} ?`, pic, a, v, choices: shuf(ids), labels: Object.fromEntries(ids.map(x => [x, nm(x)])),
      pics: Object.fromEntries(ids.map(x => [x, x === F ? pic2(F) : pic1(x)])),
      fix: way === 'f' ? `Devant ${lui}, du côté où ${k.il} regarde, il y a ${nm(F)}.` : `Derrière ${lui}, du côté de son dos, il y a ${nm(B)}.` };
  }
  const pic1 = x => svg('-35 -68 70 71', OBJ[x][1], 'gpic'), pic2 = f => svg('-54 -82 108 90', FRONT[f][1], 'gpic');

  /* the plan of the classroom again */
  const planP = (say, a, others, fix) => () => { const m = rnd(2), ids = [a, ...others]; return { say, pic: classPlan(m), a, v: '' + m, choices: shuf(ids.slice()), labels: Object.fromEntries(ids.map(x => [x, TOP[x][0]])), pics: Object.fromEntries(ids.map(x => [x, topPic(x)])), keepPics: 1, fix }; };
  const TOPFIX = { tableau: 'long et vert, avec des craies', bureau: 'une grande table, avec une seule chaise', lavabo: 'une cuvette bleue et un robinet', lecture: 'des coussins et une étagère de livres', poubelle: 'un rond, avec des papiers dedans', porte: 'une planche, et les points montrent comment elle s\'ouvre', fenetre: 'des vitres bleues dans le mur' };
  const WALLS = { // the piece of wall around the door or the windows, as on the plan (room on one side, outside on the other)
    porte: `<rect x="-60" y="1" width="120" height="40" fill="#EDE9FE"/><rect x="-17" y="-3" width="34" height="9.5" fill="#FFF4DC"/>${block(-70, -3, 53, 9.5, 0, '#C98F55', 2, 2)}${block(17, -3, 53, 9.5, 0, '#C98F55', 2, 2)}`,
    fenetre: `<rect x="0" y="-40" width="60" height="80" fill="#EDE9FE"/>${block(-4.7, -44, 9.4, 88, 0, '#C98F55', 2, 2)}` };
  function signQ() { // one drawing taken out of the plan
    const ids = Object.keys(TOP), a = ids[rnd(ids.length)], ch = [a, ...shuf(ids.filter(x => x !== a)).slice(0, 3)], r = a === 'tableau' ? 42 : a === 'poubelle' ? 16 : a === 'lavabo' || a === 'fenetre' ? 23 : a === 'porte' ? 30 : 32, cy = a === 'porte' ? -17 : a === 'bureau' ? -2 : 0;
    return { say: 'Ce dessin vient du plan de la classe. Que montre-t-il ?', pic: svg('-75 -50 150 100', `<rect x="-75" y="-50" width="150" height="100" fill="#FFF4DC"/>${at(0, -cy * 40 / r, 40 / r * (a === 'tableau' ? 1.5 : 1), (WALLS[a] || '') + TOP[a][1](1))}`), a, v: a, choices: shuf(ch), labels: Object.fromEntries(ch.map(x => [x, TOP[x][0]])), fix: `Vu d'en haut, c'est ${TOP[a][0]} : ${TOPFIX[a]}.`.replace("c'est les", 'ce sont les') };
  }

  /* things seen from the front and from above: the drawings of SKY */
  const SKYF = { house: ['la maison', 'D\'en haut, on voit le toit de la maison, pas la porte.'], tree: ['l\'arbre', 'D\'en haut, on voit les feuilles de l\'arbre : elles cachent le tronc.'], car: ['la voiture', 'D\'en haut, on voit le toit de la voiture. Les roues sont presque cachées.'],
    boat: ['le bateau', 'D\'en haut, on voit l\'intérieur du bateau.'], cup: ['la tasse', 'D\'en haut, la tasse est un rond, et on voit ce qu\'il y a dedans.'], hat: ['le chapeau', 'D\'en haut, le chapeau fait deux ronds, l\'un dans l\'autre.'],
    bed: ['le lit', 'D\'en haut, on voit l\'oreiller et la couverture. Les pieds du lit sont cachés.'], bus: ['le bus', 'D\'en haut, on voit le long toit du bus.'] };
  const skyBig = id => svg('-75 -50 150 100', `<rect x="-75" y="-50" width="150" height="100" fill="#E8F7DC"/>${at(0, 0, 1.1, SKY[id][1]())}`), frontBig = id => svg('-75 -50 150 100', `<rect x="-75" y="-50" width="150" height="100" fill="#EDE9FE"/>${art('lw/' + SKY[id][0], 92, 0, 46)}`);
  const skyFour = a => shuf([a, ...shuf(Object.keys(SKY).filter(x => x !== a && !['car bus', 'cup hat'].some(t => t.split(' ').includes(a) && t.split(' ').includes(x)))).slice(0, 3)]);
  function aboveWhat() { const ids = Object.keys(SKY), a = ids[rnd(ids.length)], ch = skyFour(a); return { say: 'Voici une chose vue d\'en haut. Qu\'est-ce que c\'est ?', pic: skyBig(a), choices: ch, labels: Object.fromEntries(ch.map(x => [x, SKYF[x][0]])), a, v: a, fix: `C'est ${SKYF[a][0]}. ${SKYF[a][1]}` }; }
  function aboveWhich() { const ids = Object.keys(SKY), a = ids[rnd(ids.length)], ch = skyFour(a); return { say: 'Quel dessin montre la même chose, vue d\'en haut ?', pic: frontBig(a), choices: ch, noHear: 1, labels: Object.fromEntries(ch.map((x, i) => [x, LET[i]])), pics: Object.fromEntries(ch.map(x => [x, skyPic(x)])), keepPics: 1, a, v: a, fix: SKYF[a][1] }; }
  function whereFrom() { const ids = ['house', 'car', 'bus', 'tree', 'bed'], id = ids[rnd(5)], top = rnd(2), x = SKYF[id][0];
    return { say: `Comment regarde-t-on ${x} sur ce dessin ?`, pic: top ? skyBig(id) : frontBig(id), choices: shuf(['haut', 'sol', 'sous', 'dans']), labels: { haut: 'D\'en haut, comme un oiseau', sol: 'Depuis le sol, debout devant', sous: 'D\'en bas, couché dessous', dans: 'De l\'intérieur' }, a: top ? 'haut' : 'sol', v: id + top,
      fix: top ? SKYF[id][1] : `On voit ${x} comme si on était debout, devant.` }; }

  /* the plan of the school: six rooms on both sides of a corridor, seen from above, [name, drawing centred on (0,0) in 84 x 70] */
  const ell2 = (x, y, a, b, c, o = 1.6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${INK} stroke-width="${o}"/>`;
  const desk2 = (x, y) => chair(x, y + 11, '#3D8BF2', 1) + block(x - 12, y - 7, 24, 13, 2.5, '#FFD98A', 2.2, 1.8) + `<rect x="${x - 4}" y="${y - 3.5}" width="8" height="5.5" rx=".8" fill="#fff" ${INK} stroke-width="1.1"/>${shine(`M${x - 9.2} ${y - 4.2} H${x - 6.4}`, 1.3)}`;
  // a place at the table: plate, fork, glass
  const meal = (x, y, c) => `<path d="M${x - 9.6} ${y - 1} V${y + 5} M${x - 11.2} ${y - 5} V${y - 2.4} Q${x - 9.6} ${y - .4} ${x - 8} ${y - 2.4} V${y - 5} M${x - 9.6} ${y - 5} V${y - 1}" fill="none" ${INK} stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="6.6" fill="#C9D4EA"/><circle cx="${x - .7}" cy="${y - .7}" r="5.8" fill="#fff"/><circle cx="${x}" cy="${y}" r="6.6" fill="none" ${INK} stroke-width="1.5"/>${c.map((f, i) => `<circle cx="${x + [-1.9, 2, .4][i]}" cy="${y + [-.9, -1, 2.3][i]}" r="2" fill="${f}" ${INK} stroke-width=".7"/>`).join('')}${disc(x + 8.3, y - 5.6, 2, '#7DD3FC', 1)}`;
  // a plant in its pot
  const plant = (x, y, z) => at(x, y, z, disc(0, 0, 10, '#B9793A', 1.8) + [0, 60, 120, 180, 240, 300].map((g, i) => `<path d="M0 1 Q6.5 -5 0 -13 Q-6.5 -5 0 1 Z" transform="rotate(${g})" fill="${i > 0 && i < 4 ? dark('#22C55E') : '#22C55E'}" ${INK} stroke-width="1.6"/>`).join('') + shine('M-8 -4.9 L-5.6 -3.6', 1.5));
  // a bowl seen from above, with its water
  const bowl = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#C9D4EA"/><ellipse cx="${x - .8}" cy="${y - .9}" rx="${a - 1}" ry="${b - 1.1}" fill="#fff"/>${ell2(x, y, a, b, 'none')}${ell2(x, y, a * .58, b * .62, '#7DD3FC', 1.2)}${shine(`M${x - a * .28} ${y - b * .05} Q${x - a * .26} ${y - b * .28} ${x - a * .02} ${y - b * .36}`, 1.2)}`;
  const shelf = (x, y, w) => { const C = ['#E5484D', '#FDE047', '#3D8BF2', '#22C55E', '#F472B6', '#F97316']; let u = x + 2.5, i = 0, b = block(x, y, w, 11, 1.5, '#A9672F', 2, 1.8); while (u < x + w - 7) { b += `<rect x="${u}" y="${y + 2.2}" width="5" height="6" fill="${C[i++ % 6]}" ${INK} stroke-width="1"/>`; u += 5.8; } return b; };
  const ROOM = {
    classe: ['la classe', () => block(-22, -32, 44, 7, 2, '#22A35A', 2, 1.8) + shine('M-18.5 -29.2 H-11', 1.4) + desk2(-22, -8) + desk2(22, -8) + desk2(-22, 19) + desk2(22, 19)],
    cantine: ['la cantine', () => block(-37, -32, 74, 12, 2, '#A9B4C6', 2.2, 1.8) + [['#F97316', -26], ['#22C55E', -9], ['#FDE047', 8], ['#E5484D', 25]].map(([c, x]) => block(x - 6.5, -29.5, 13, 6.5, 1.2, c, 1.4, 1.2)).join('')
      + [-22, 0, 22].map(x => chair(x, -6, '#3D8BF2', -1) + chair(x, 25, '#3D8BF2', 1)).join('') + block(-36, -1, 72, 21, 4, '#86EFAC', 2.6, 1.8) + shine('M-32 2.4 H-26', 1.5) + meal(-21, 10, ['#F97316', '#22C55E', '#FDE047']) + meal(1.5, 10, ['#E5484D', '#FDE047', '#A9672F']) + meal(24, 10, ['#22C55E', '#F97316', '#A9672F'])],
    biblio: ['la bibliothèque', () => shelf(-37, -31, 74) + shelf(-37, -10, 32) + cushion(-22, 18, -8, '#FDE047') + cushion(2, 20, 12, '#7DD3FC') + cushion(24, 2, 6, '#F9A8D4')],
    toilettes: ['les toilettes', () => [-27, 0, 27].map(x => block(x - 8.5, -32, 17, 9, 2.5, '#DCE5F5', 1.8, 1.8) + shine(`M${x - 5} -29 H${x - 1}`, 1.3) + bowl(x, -14, 7.5, 10)).join('') + [-13.5, 13.5].map(x => block(x - 2.2, -34, 4.4, 38, 1, '#7DD3FC', 1.5, 1.6)).join('') + [-22, 22].map(x => block(x - 13, 16, 26, 16, 4, '#DCE5F5', 2.2, 1.8) + bowl(x, 25, 8.5, 5) + `<path d="M${x} 17.5 V21.5" ${INK} stroke-width="3.6"/><path d="M${x} 17.8 V21.3" stroke="#A9B4C6" stroke-width="1.6" stroke-linecap="round"/>`).join('')],
    gym: ['la salle de sport', () => `${block(-37, -29, 74, 58, 1.5, '#FDBA74', 2.6, 1.8)}<path d="M0 -28 V26 M-36 -13 H-24 V13 H-36 M34.4 -13 H24 V13 H34.4" fill="none" stroke="#fff" stroke-width="2.4"/><circle r="10" fill="none" stroke="#fff" stroke-width="2.4"/>${disc(13, 17, 5.4, '#E5484D', 1.6)}${shine('M9.8 16 Q10.2 13.9 12 13.2', 1.4)}${[0, 1, 2].map(i => block(-34 + i * 1.5, 18 - i * 1.5, 18, 9, 1.5, '#3D8BF2', 1.6, 1.3)).join('')}${shine('M-28.5 17.8 H-24', 1.3)}`],
    bureau: ['le bureau de la directrice', () => at(0, 6, 1, TOP.bureau[1](1)) + shelf(-37, -31, 30) + plant(27, -22, .8)]
  };
  const roomPic = id => svg('-40 -36 80 72', `<rect x="-40" y="-36" width="80" height="72" fill="#FFF4DC"/>${ROOM[id][1]()}`, 'gpic');
  function school(ids, path, hi) { // ids: room in each slot; path: [from, to]; hi: the corridor is coloured
    let b = `<rect width="300" height="210" fill="#A7E08A"/><rect x="5" y="4" width="290" height="202" rx="5" fill="#C98F55" ${INK} stroke-width="2.4"/><rect x="10" y="88" width="280" height="34" fill="${hi ? '#F9A84B' : '#E4DCF5'}" ${INK} stroke-width="1.8"/>`;
    SLOT.forEach(([x, r], j) => { const X = 10 + [0, 95, 190][j % 3], Y = r ? 127 : 9; b += `<rect x="${X}" y="${Y}" width="90" height="74" fill="#FFF4DC" ${INK} stroke-width="1.8"/><rect x="${X + 36}" y="${r ? 119.5 : 81}" width="18" height="10" fill="#FFF4DC"/><path d="M${X + 36} ${r ? 121 : 82} V${r ? 128 : 89} M${X + 54} ${r ? 121 : 82} V${r ? 128 : 89}" ${INK} stroke-width="1.8"/>${at(X + 45, Y + 37, .93, ROOM[ids[j]][1]())}`; });
    if (path) { const [f, t] = path.map(j => [55 + 95 * (j % 3), j > 2]), d = `M${f[0]} ${f[1] ? 126 : 84} V${f[1] ? 110 : 100} H${t[0]} V${t[1] ? 118 : 92}`, s = t[1] ? 1 : -1, y = t[1] ? 118 : 92;
      b += `<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#E5484D" stroke-width="4.2" stroke-dasharray="6 7" stroke-linecap="round" stroke-linejoin="round"/>${disc(f[0], f[1] ? 126 : 84, 5.5, '#E5484D', 1.8)}<path d="M${t[0] - 9} ${y - s * 3} L${t[0]} ${y + s * 9} L${t[0] + 9} ${y - s * 3} Z" fill="#E5484D" ${INK} stroke-width="1.8"/>`; }
    return svg('0 0 300 210', b);
  }
  const roomQ = (ids, a, avoid, say, fix, path) => { const ch = [a, ...shuf(ids.filter(x => x !== a && !avoid.includes(x))).slice(0, 3)]; return { say, pic: school(ids, path), a, fix, v: ids.join('') + (path || ''), choices: shuf(ch.slice()), labels: Object.fromEntries(ch.map(x => [x, ROOM[x][0]])), pics: Object.fromEntries(ch.map(x => [x, roomPic(x)])), keepPics: 1 }; };
  const au = s => s.replace(/(^| )à le /, '$1au ').replace(/(^| )à les /, '$1aux ').replace(/(^| )de le /, '$1du ').replace(/(^| )de les /, '$1des ');
  function roomWalk() { const ids = shuf(Object.keys(ROOM)), f = ids.indexOf('classe'); let t; do t = rnd(6); while (t === f);
    return roomQ(ids, ids[t], ['classe'], 'Voici le plan de l\'école. Lou sort de la classe et suit les pointillés. Où arrive-t-elle ?', au(`En suivant les pointillés, Lou arrive à ${ROOM[ids[t]][0]}.`), [f, t]); }
  function roomFace() { const ids = shuf(Object.keys(ROOM)), e = ids.indexOf('cantine'), o = (e + 3) % 6;
    return roomQ(ids, ids[o], ['cantine'], 'Sur le plan de l\'école, qu\'y a-t-il en face de la cantine, de l\'autre côté du couloir ?', `En face de la cantine, de l'autre côté du couloir, il y a ${ROOM[ids[o]][0]}.`); }

  /* the plan of the neighbourhood: Tom leaves from the bottom row, facing the top of the plan, so his right is our right */
  const townAt = h => { const ids = shuf(Object.keys(PLACE)), i = ids.indexOf('maison'); [ids[i], ids[h]] = [ids[h], ids[i]]; return ids; };
  function turnQ() { const h = 3 + rnd(3), ids = townAt(h); let t; do t = rnd(6); while (t === h || (t === h - 3 && rnd(3))); const a = t === h - 3 ? 'tout' : t % 3 > h % 3 ? 'd' : 'g';
    return { say: 'Tom sort de sa maison et suit les pointillés. De quel côté part-il ?', pic: town(ids, [h, t]), choices: shuf(['g', 'd', 'tout', 'dos']), labels: { g: 'Il tourne à gauche', d: 'Il tourne à droite', tout: 'Il va tout droit', dos: 'Il part derrière sa maison' }, a, v: ids.join('') + h + t,
      fix: { g: 'Dans la rue, Tom tourne à gauche, du côté de sa main gauche.', d: 'Dans la rue, Tom tourne à droite, du côté de sa main droite.', tout: 'Tom va tout droit : il traverse la rue.' }[a] }; }
  function storyQ() { const right = rnd(2), h = right ? 3 + rnd(2) : 4 + rnd(2), ids = townAt(h), a = ids[h + (right ? 1 : -1)];
    return placeQ(ids, a, `Tom sort de sa maison et tourne à ${right ? 'droite' : 'gauche'}. Il s'arrête au premier endroit, du même côté de la rue. Où est-il ?`, au(`À ${right ? 'droite' : 'gauche'} de sa maison, du même côté de la rue, Tom arrive à ${PLACE[a][0]}.`), null, ['maison']); }
  function nextQ() { const right = rnd(2), e = [0, 3][rnd(2)] + (right ? rnd(2) : 1 + rnd(2)), ids = shuf(Object.keys(PLACE)), i = ids.indexOf('ecole'); [ids[i], ids[e]] = [ids[e], ids[i]]; const a = ids[e + (right ? 1 : -1)];
    return placeQ(ids, a, `Sur le plan du quartier, qu'y a-t-il juste à ${right ? 'droite' : 'gauche'} de l'école ?`, `Juste à ${right ? 'droite' : 'gauche'} de l'école, il y a ${PLACE[a][0]}.`, null, ['ecole']); }
  function midQ() { const o = shuf(Object.keys(PLACE).filter(x => x !== 'maison' && x !== 'ecole')), a = o[0], row = shuf(['maison', 'ecole']), up = rnd(2), ids = up ? [row[0], a, row[1], ...o.slice(1)] : [...o.slice(1), row[0], a, row[1]];
    return placeQ(ids, a, 'Sur le plan du quartier, qu\'y a-t-il entre la maison de Tom et l\'école ?', `Entre la maison de Tom et l'école, il y a ${PLACE[a][0]}.`, null, ['maison', 'ecole']); }
  function passQ() { const h = [3, 5][rnd(2)], ids = townAt(h), t = 8 - h, a = ids[4];
    return placeQ(ids, a, au(`Tom part de sa maison et va à ${PLACE[ids[t]][0]}. De son côté de la rue, devant quoi passe-t-il ?`), `Sur son trajet, Tom passe devant ${PLACE[a][0]}.`, [h, t], ['maison', ids[t]]); }

  /* road signs (the real ones of the French highway code, drawn without letters) */
  const bike = (c, w = 3.4) => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><circle cx="-15" cy="8" r="10"/><circle cx="15" cy="8" r="10"/><path d="M-15 8 L-7 -9 H9 L15 8 M-7 -9 L0 8 L9 -9 M-15 8 H0 M-11 -14 H-4 M-7 -9 L-8 -14 M9 -9 L7 -16 H13"/></g>`;
  const walker = (x, y, z, c) => at(x, y, z, `<circle cx="1" cy="-26" r="5" fill="${c}"/><path d="M0 -18 L-1 -4 M-1 -4 L-8 9 M-1 -4 L5 2 L7 10 M0 -17 L-8 -10 L-9 -4 M0 -17 L7 -11 L10 -6" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
  const SIGN = {
    pieton: `${block(-34, -34, 68, 68, 6, '#2563EB', 3, 2.6)}<path d="M0 -28 L28 25 H-28 Z" fill="#fff"/>${shine('M-28.5 -18 V-28.5 H-19', 3)}<path d="M-19 21 L-15 14 M-8 21 L-6 14 M3 21 L2 14 M14 21 L11 14" stroke="#2B1E3F" stroke-width="4.4"/>${walker(0, 6, .74, '#2B1E3F')}`,
    velo: `${disc(0, 0, 35, '#2563EB', 2.6)}<circle r="31" fill="none" stroke="#fff" stroke-width="2"/>${shine('M-21.5 -13 Q-18 -19.5 -11.5 -22.5', 3)}${bike('#fff')}`,
    enfants: `<path d="M0 -36 L39 31 H-39 Z" fill="#E5484D" ${INK} stroke-width="10"/><path d="M0 -36 L39 31 H-39 Z" fill="#E5484D" stroke="#E5484D" stroke-width="5" stroke-linejoin="round"/><path d="M1 -35 L39.5 31 L39 33 H-39 L-36.5 27.5 H29 L-3 -31 Z" fill="${dark('#E5484D')}"/>${shine('M-17.4 -2.4 L-10.4 -14.4', 2.8)}<path d="M0 -21 L26 24 H-26 Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>${walker(-7, 14, .72, '#2B1E3F')}${walker(9, 16, .56, '#2B1E3F')}`,
    interdit: `${disc(0, 0, 35, '#E5484D', 2.6)}<circle r="25" fill="#fff" ${INK} stroke-width="1.4"/>${shine('M-28.6 -8.5 Q-25 -19.5 -15.5 -25.5', 3)}${at(0, 0, .8, bike('#2B1E3F'))}` };
  const signPic = id => svg('-100 -56 200 130', `<rect x="-100" y="-56" width="200" height="130" fill="#CDEBFF"/>${cloud(-66, -30, .7)}${cloud(68, -18, .6)}<rect x="-100" y="52" width="200" height="22" fill="#A7E08A"/>${tuft(-60, 66)}${tuft(56, 68)}${block(-4, 30, 8, 32, 1, '#A9B4C6', 2.6, 2)}${shine('M-1.6 41 V49', 1.6)}${SIGN[id]}`);
  const signAsk = (id, ch, fix) => W4('Dans la rue, que veut dire ce panneau ?', ch, fix, () => ({ pic: signPic(id) }));

  Object.assign(ecole, {
    devant: () => aroundQ('f'), derriere: () => aroundQ('b'), place: () => aroundQ('o'),
    'plan-dessin': signQ,
    'plan-dos': planP('Sur le plan, la maîtresse est assise à son bureau, face aux élèves. Qu\'y a-t-il derrière elle ?', 'tableau', ['lavabo', 'lecture', 'poubelle'], 'Derrière la maîtresse, il y a le tableau.'),
    'plan-cote': planP('Sur le plan, qu\'est-ce qui est du même côté de la classe que les fenêtres ?', 'lecture', ['lavabo', 'porte', 'poubelle'], 'Le coin lecture et les fenêtres sont du même côté de la classe.'),
    'plan-sert': W4('À quoi sert le plan d\'une école ?', ['À trouver son chemin', 'À connaître le menu de la cantine', 'À savoir l\'heure de la récréation', 'À compter les élèves'], 'Un plan montre où sont les salles : il sert à trouver son chemin.'),
    'haut-quoi': aboveWhat, 'haut-lequel': aboveWhich, 'haut-dou': whereFrom,
    'salle-trajet': roomWalk, 'salle-face': roomFace,
    couloir: W4('Sur le plan de l\'école, le long passage en orange mène à toutes les salles. Comment s\'appelle-t-il ?', ['Le couloir', 'La rue', 'La cour', 'Le trottoir'], 'C\'est le couloir : on y passe pour aller d\'une salle à l\'autre.', () => { const ids = shuf(Object.keys(ROOM)); return { pic: school(ids, null, 1) }; }),
    tourne: turnQ, recit: storyQ, voisin: nextQ, entre: midQ, passe: passQ,
    'mot-quartier': W4('L\'école, les maisons et les magasins tout près de chez toi, c\'est…', ['Ton quartier', 'Ton continent', 'Ton trajet', 'Ton couloir'], 'C\'est ton quartier : les rues que tu connais bien, autour de chez toi.', () => ({ pic: town(shuf(Object.keys(PLACE))) })),
    'mot-trajet': W4('Le chemin que tu suis pour aller de la maison à l\'école, c\'est…', ['Un trajet', 'Un quartier', 'Un carrefour', 'Un pays'], 'C\'est un trajet : il a un départ et une arrivée.', () => { const ids = shuf(Object.keys(PLACE)); return { pic: town(ids, [ids.indexOf('maison'), ids.indexOf('ecole')]) }; }),
    'mot-route': W4('Une voie où roulent les voitures entre deux villes, au milieu des champs, c\'est…', ['Une route', 'Un trottoir', 'Un couloir', 'Une cour'], 'C\'est une route. Dans la ville, entre les maisons, on dit plutôt une rue.'),
    'panneau-pieton': signAsk('pieton', ['Ici, les piétons traversent', 'Ici, on joue au ballon', 'Ici, on gare les voitures', 'Ici, il est interdit de marcher'], 'Ce panneau montre un passage pour les piétons. On regarde bien des deux côtés avant de traverser.'),
    'panneau-velo': signAsk('velo', ['Cette piste est pour les vélos', 'Les vélos sont interdits', 'Ici, on répare les vélos', 'Cette piste est pour les voitures'], 'Ce rond bleu montre une piste pour les vélos.'),
    'panneau-enfants': signAsk('enfants', ['Attention, des enfants traversent', 'Ici, les enfants sont interdits', 'Ici, on vend des jouets', 'Attention, la route est glissante'], 'Ce triangle rouge dit aux voitures : attention, des enfants peuvent traverser. Il y en a souvent près des écoles.'),
    'panneau-interdit': signAsk('interdit', ['Les vélos sont interdits', 'Cette piste est pour les vélos', 'Ici, on gare les vélos', 'Attention, des vélos arrivent'], 'Un rond entouré de rouge interdit quelque chose. Ici, les vélos n\'ont pas le droit de passer.')
  });

  // the big homes of people: one dot for about a hundred million inhabitants (UN, 2024), placed inside the country
  const DOTS = [[755,162],[779,150],[787,110],[758,157],[741,137],[776,144],[758,119],[789,119],[782,174],[770,137],[777,179],[767,102],[760,114],[757,128],[681,185],[703,184],[694,198],[700,170],[681,173],[663,174],[668,146],[690,190],[711,181],[722,160],[684,216],[666,181],[676,159],[672,188],[789,255],[774,254],[791,247],[645,165],[649,161],[718,174],[711,173],[824,138],[800,202],[761,197],[633,168],[587,133],[736,193],[493,211],[494,227],[577,220],[565,175],[533,257],[528,354],[573,257],[239,142],[235,103],[245,146],[369,291],[363,271],[208,171],[285,237],[506,97],[489,109],[479,93],[509,118],[521,82],[609,44]];
  const KIND4 = { continent: 'Un continent', ocean: 'Un océan', pays: 'Un pays', ville: 'Une ville' };
  const kindQ = (a, ids, map, fix) => () => { const id = ids[rnd(ids.length)]; return { say: 'Sur cette carte, qu\'est-ce qui est en orange ?', map: map(id), choices: shuf(Object.keys(KIND4)), labels: KIND4, a, v: id, fix: fix(id) }; };
  const NOUN = { af: 'L\'Afrique', eu: 'L\'Europe', as: 'L\'Asie', oc: 'L\'Océanie', atl: 'L\'océan Atlantique', pac: 'L\'océan Pacifique', ind: 'L\'océan Indien', it: 'L\'Italie', es: 'L\'Espagne', cn: 'La Chine', br: 'Le Brésil', paris: 'Paris', lyon: 'Lyon', marseille: 'Marseille' };
  const whichKind = j => () => { const G = [['af', 'eu', 'as', 'oc'], ['atl', 'pac', 'ind'], ['it', 'es', 'cn', 'br'], ['paris', 'lyon', 'marseille']], ch = G.map(g => g[rnd(g.length)]), a = ch[j];
    return { say: ['Dans cette liste, quel nom est celui d\'un continent ?', 'Dans cette liste, quel nom est celui d\'un océan ?', 'Dans cette liste, quel nom est celui d\'un pays ?'][j], choices: shuf(ch.slice()), labels: Object.fromEntries(ch.map(x => [x, NOUN[x]])), a, v: a, fix: `${NOUN[a]} est un ${['continent : une très grande terre, avec beaucoup de pays', 'océan : une immense étendue d\'eau salée', 'pays'][j]}.` }; };
  const tapC = (say, a, fix, map) => () => ({ say, map: Object.assign({ tap: true }, WORLD, map), a, fix });
  const FRW = Object.assign({}, WROSE, { mode: 'plain', hi: 'fr' }), OCW = Object.assign({ oceans: true }, WROSE);
  Object.assign(monde, {
    'mot-continent': W4('Une très grande terre, avec beaucoup de pays, comme l\'Afrique ou l\'Asie, c\'est…', ['Un continent', 'Un océan', 'Une ville', 'Un quartier'], 'C\'est un continent. L\'Europe aussi est un continent.'),
    'mot-ocean': W4('Une immense étendue d\'eau salée, entre les continents, c\'est…', ['Un océan', 'Un lac', 'Une rivière', 'Une piscine'], 'C\'est un océan. Il est si grand qu\'il faut des jours pour le traverser en bateau.'),
    'mot-pays': W4('La France, la Chine et le Brésil, ce sont des…', ['Pays', 'Continents', 'Océans', 'Villes'], 'Ce sont des pays. Un continent contient beaucoup de pays.'),
    'planis-sert': W4('Pourquoi a-t-on dessiné la Terre à plat, sur un planisphère ?', ['Pour la voir tout entière d\'un seul coup', 'Parce que la Terre est plate', 'Pour voir les rues de son quartier', 'Pour montrer les étoiles'], 'La Terre est une boule : on ne voit jamais qu\'un côté à la fois. À plat, on la voit tout entière.', { map: WORLD }),
    'globe-tourne': W4('Sur ce globe, on ne voit qu\'un côté de la Terre. Comment voir l\'autre côté ?', ['On fait tourner le globe', 'On regarde de plus près', 'On s\'éloigne du globe', 'On ferme un œil'], 'On fait tourner le globe, comme la Terre tourne sur elle-même.', { pic: GLOBE }),
    'carte-bleu': W4('Sur ce planisphère, que montre le bleu ?', ['L\'eau des océans et des mers', 'Les continents', 'Le ciel', 'Les pays où il fait froid'], 'Le bleu montre l\'eau : les océans et les mers. Les terres ont d\'autres couleurs.', { map: WORLD }),
    'carte-couleurs': W4('Sur ce planisphère, pourquoi les terres ont-elles des couleurs différentes ?', ['Chaque couleur montre un continent', 'Chaque couleur montre un océan', 'Chaque couleur montre une ville', 'Chaque couleur montre une saison'], 'Ici, chaque couleur montre un continent : l\'Europe, l\'Asie, l\'Afrique, l\'Amérique, l\'Océanie et l\'Antarctique.', { map: WORLD }),
    'oceans-ouverts': W4('Un bateau peut-il passer d\'un océan à un autre ?', ['Oui, les océans se touchent', 'Non, la terre les sépare tous', 'Non, ils sont fermés comme des lacs', 'Oui, mais seulement en roulant'], 'Oui : les océans se touchent tous. Un bateau peut faire le tour de la Terre.', { map: OCW }),
    'orange-continent': kindQ('continent', ['af', 'am', 'oc'], id => ({ view: 'world', mode: 'plain', hi: id, hiCont: true }), id => `C'est un continent : ${{ af: 'l\'Afrique', am: 'l\'Amérique', oc: 'l\'Océanie' }[id]}.`),
    'orange-ocean': kindQ('ocean', OCEANS, id => ({ view: 'world', mode: 'plain', hi: id, oceans: true }), id => `C'est un océan : ${OCN[id]}.`),
    'orange-pays': kindQ('pays', ['fr', 'cn', 'br', 'in'], id => ({ view: 'world', mode: 'plain', hi: id }), id => `C'est un pays : ${{ fr: 'la France', cn: 'la Chine', br: 'le Brésil', in: 'l\'Inde' }[id]}.`),
    'nom-continent': whichKind(0), 'nom-ocean': whichKind(1), 'nom-pays': whichKind(2),
    // France in the world
    'france-quoi': W4('Sur cette carte, la France est en orange. Qu\'est-ce que la France ?', ['Un pays d\'Europe', 'Un continent', 'Un pays d\'Afrique', 'Un océan'], 'La France est un pays. Elle est en Europe.', { map: { view: 'europe', mode: 'plain', hi: 'fr' } }),
    'france-sud': P4('La France est en orange. Quel continent est au sud, de l\'autre côté de la mer Méditerranée ?', ['af', 'am', 'as', 'oc'], 'Au sud de la France, de l\'autre côté de la mer, il y a l\'Afrique.', FRW),
    'france-ouest': P4('La France est en orange. Un bateau part vers l\'ouest et traverse l\'océan Atlantique. Sur quel continent arrive-t-il ?', ['am', 'af', 'as', 'oc'], 'À l\'ouest de la France, de l\'autre côté de l\'océan Atlantique, il y a l\'Amérique.', FRW),
    'france-est': P4('La France est en orange. Un train roule très longtemps vers l\'est, sans traverser d\'océan. Sur quel continent arrive-t-il ?', ['as', 'am', 'oc', 'an'], 'À l\'est de l\'Europe, il y a l\'Asie. Aucun océan ne les sépare.', FRW),
    'qui-eu': tapC('Touche le continent où se trouve la France.', 'eu', 'La France est en Europe.'),
    'qui-af': tapC('Touche le continent des girafes et des zèbres.', 'af', 'C\'est l\'Afrique. Les girafes et les zèbres y vivent en liberté.'),
    'qui-as': tapC('Touche le continent des pandas.', 'as', 'C\'est l\'Asie. Les pandas vivent en Chine, dans les forêts de bambous.'),
    'qui-am': tapC('Touche le continent des lamas.', 'am', 'C\'est l\'Amérique. Les lamas vivent dans les montagnes de l\'Amérique du Sud.'),
    'qui-oc': tapC('Touche le continent des kangourous.', 'oc', 'C\'est l\'Océanie. Les kangourous vivent en Australie.'),
    'qui-an': tapC('Touche le continent couvert de glace, où vivent des manchots.', 'an', 'C\'est l\'Antarctique, tout au sud de la Terre.'),
    // where people live, the cardinal points again
    foyers: tapC('Plus il y a de points rouges, plus il y a d\'habitants. Touche le continent où vivent le plus de personnes.', 'as', 'C\'est l\'Asie. Beaucoup de gens vivent en Chine et en Inde.', { dots: DOTS }),
    'sans-ville': tapC('Touche le continent qui n\'a aucun pays ni aucune ville.', 'an', 'C\'est l\'Antarctique. Seuls quelques savants y vivent un moment, dans des bases.'),
    'af-sud-eu': T('Sur la carte, où est l\'Afrique par rapport à l\'Europe ?', ['nord', 'sud', 'est', 'ouest'], 'sud', 'L\'Afrique est au sud de l\'Europe : en dessous, sur la carte.', NS, WROSE),
    'am-ouest-eu': T('Sur la carte, où est l\'Amérique par rapport à l\'Europe ?', ['nord', 'sud', 'est', 'ouest'], 'ouest', 'L\'Amérique est à l\'ouest de l\'Europe : à gauche, sur la carte.', NS, WROSE),
    'as-est-eu': T('Sur la carte, où est l\'Asie par rapport à l\'Europe ?', ['nord', 'sud', 'est', 'ouest'], 'est', 'L\'Asie est à l\'est de l\'Europe : à droite, sur la carte.', NS, WROSE),
    cardinaux: W4('Nord, Sud, Est et Ouest : comment s\'appellent ces quatre directions ?', ['Les points cardinaux', 'Les continents', 'Les quatre saisons', 'Les océans'], 'Ce sont les points cardinaux. La rose des vents les montre sur la carte.', { map: WROSE }),
    // the oceans around the continents
    'af-o-atl': P4('Quel océan est à l\'ouest de l\'Afrique ?', ['atl', 'pac', 'ind', 'arc'], 'À l\'ouest de l\'Afrique, il y a l\'océan Atlantique.', OCW),
    'af-e-ind': P4('Quel océan est à l\'est de l\'Afrique ?', ['ind', 'atl', 'pac', 'arc'], 'À l\'est de l\'Afrique, il y a l\'océan Indien.', OCW),
    'am-e-atl': P4('Quel océan est à l\'est de l\'Amérique ?', ['atl', 'pac', 'ind', 'arc'], 'À l\'est de l\'Amérique, il y a l\'océan Atlantique.', OCW),
    'am-o-pac': P4('Quel océan est à l\'ouest de l\'Amérique ?', ['pac', 'atl', 'ind', 'arc'], 'À l\'ouest de l\'Amérique, il y a l\'océan Pacifique.', OCW),
    'as-e-pac': P4('Quel océan est à l\'est de l\'Asie ?', ['pac', 'atl', 'ind', 'arc'], 'À l\'est de l\'Asie, il y a l\'océan Pacifique.', OCW),
    'as-s-ind': P4('Quel océan est au sud de l\'Asie ?', ['ind', 'atl', 'pac', 'arc'], 'Au sud de l\'Asie, il y a l\'océan Indien.', OCW),
    'grand-cont': P4('Quel est le plus grand continent de la Terre ?', ['as', 'eu', 'af', 'oc'], 'C\'est l\'Asie, le plus grand de tous les continents.', WORLD),
    'iles-cont': P4('Quel continent est fait d\'une très grande île et de beaucoup de petites îles ?', ['oc', 'eu', 'af', 'as'], 'C\'est l\'Océanie : l\'Australie et beaucoup d\'îles, au milieu de l\'océan Pacifique.', WORLD)
  });

  return { monde, ecole, france, paysages, uk, chine, year2 };
})();
