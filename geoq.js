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
  const at = (x, y, z, body) => `<g transform="translate(${x} ${y}) scale(${z})">${body}</g>`;

  /* ---------- things standing on (0,0), about 50 high ---------- */
  const OBJ = {
    ballon: ['le ballon', `<circle cy="-15" r="15" fill="#E8505B" ${S} stroke-width="2"/><path d="M-14 -20 Q0 -10 14 -20 M-10 -4 Q0 -16 10 -4" fill="none" stroke="#fff" stroke-width="2.5"/>`],
    arbre: ['l\'arbre', `<path d="M-5 0 V-24 H5 V0 Z" fill="#8B5A2B" ${S} stroke-width="2"/><circle cy="-38" r="17" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="-12" cy="-28" r="11" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="12" cy="-28" r="11" fill="#4CB87A" ${S} stroke-width="2"/><circle cx="-5" cy="-43" r="4" fill="#7ED09A"/>`],
    chat: ['le chat', `<path d="M14 -4 Q26 -6 22 -24" fill="none" stroke="#F0A43A" stroke-width="5" stroke-linecap="round"/><path d="M14 -4 Q26 -6 22 -24" fill="none" ${S} stroke-width="1" opacity=".4"/><ellipse cy="-12" rx="14" ry="13" fill="#F0A43A" ${S} stroke-width="2"/><circle cy="-32" r="11" fill="#F0A43A" ${S} stroke-width="2"/><path d="M-10 -37 L-9 -48 L-2 -41 M10 -37 L9 -48 L2 -41" fill="#F0A43A" ${S} stroke-width="2"/><circle cx="-4" cy="-33" r="1.8" fill="#2A2340"/><circle cx="4" cy="-33" r="1.8" fill="#2A2340"/><path d="M-2 -28 L0 -26 L2 -28" fill="none" ${S} stroke-width="1.4"/>`],
    fleur: ['la fleur', `<path d="M0 0 V-26" stroke="#3F8F4A" stroke-width="4" stroke-linecap="round"/><path d="M0 -10 Q10 -16 12 -8 Q4 -4 0 -10 Z" fill="#4CB87A" ${S} stroke-width="1.5"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-41" rx="6" ry="9" transform="rotate(${a} 0 -32)" fill="#F07AA8" ${S} stroke-width="1.5"/>`).join('')}<circle cy="-32" r="5.5" fill="#F5C542" ${S} stroke-width="1.5"/>`],
    banc: ['le banc', `<path d="M-24 -14 H24 M-24 -22 H24" stroke="#B7894A" stroke-width="6" stroke-linecap="round"/><path d="M-24 -14 H24 M-24 -22 H24" fill="none" ${S} stroke-width="1" opacity=".35"/><path d="M-18 -14 V0 M18 -14 V0 M-20 -22 V-34 H20 V-22" fill="none" ${S} stroke-width="3"/><path d="M-20 -30 H20" stroke="#B7894A" stroke-width="5"/>`],
    lampe: ['le lampadaire', `<path d="M0 0 V-52" ${S} stroke-width="4"/><path d="M-6 0 H6" ${S} stroke-width="4"/><path d="M-9 -52 H9 L5 -62 H-5 Z" fill="#5E6B7A" ${S} stroke-width="2"/><circle cy="-49" r="4" fill="#F5C542"/>`]
  };
  const FRONT = {
    maison: ['la maison', `<path d="M-40 0 V-38 H40 V0 Z" fill="#FFF1D6" ${S} stroke-width="2.4"/><path d="M-48 -36 L0 -70 L48 -36 Z" fill="#D6455D" ${S} stroke-width="2.4"/><path d="M-9 0 V-22 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/><path d="M-32 -28 H-18 V-16 H-32 Z M18 -28 H32 V-16 H18 Z" fill="#A9DAF3" ${S} stroke-width="2"/>`],
    ecole: ['l\'école', `<path d="M-46 0 V-44 H46 V0 Z" fill="#F7E2A8" ${S} stroke-width="2.4"/><path d="M-52 -42 H52 L46 -54 H-46 Z" fill="#5B8DEF" ${S} stroke-width="2.4"/><path d="M-12 -54 V-70 H12 V-54" fill="#F7E2A8" ${S} stroke-width="2"/><circle cy="-62" r="4" fill="#F5C542" ${S} stroke-width="1.4"/><path d="M-9 0 V-24 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/><path d="M-38 -34 H-24 V-20 H-38 Z M24 -34 H38 V-20 H24 Z" fill="#A9DAF3" ${S} stroke-width="2"/>`]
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
  function sideScene(k, L, R, F) {
    const body = `<rect width="300" height="200" fill="#EAF6FF"/><rect y="104" width="300" height="96" fill="#CFE8B0"/>
     <path d="M130 104 L170 104 L215 200 L85 200 Z" fill="#EBD9B4"/>${at(150, 106, 1, FRONT[F][1])}
     ${at(56, 182, 1.25, OBJ[L][1])}${at(244, 182, 1.25, OBJ[R][1])}${at(150, 190, 1.1, kid(k))}`;
    return svg('0 0 300 200', body);
  }
  function sideQ(right) {
    const k = KIDS[rnd(KIDS.length)], [L, R] = shuf(Object.keys(OBJ)).slice(0, 2), F = rnd(2) ? 'maison' : 'ecole', a = right ? R : L;
    const labels = { [L]: OBJ[L][0], [R]: OBJ[R][0], [F]: FRONT[F][0] }, pics = { [L]: pic(OBJ[L]), [R]: pic(OBJ[R]), [F]: pic(FRONT[F], '-54 -74 108 78') };
    return { say: `${k.n} nous tourne le dos. Qu'est-ce qui est à sa ${right ? 'droite' : 'gauche'} ?`, pic: sideScene(k, L, R, F),
      choices: shuf([L, R, F]), labels, pics, a,
      fix: `À sa ${right ? 'droite' : 'gauche'}, du côté de sa main ${right ? 'droite' : 'gauche'}, il y a ${labels[a]}. ${labels[F].replace(/^./, c => c.toUpperCase())} est devant ${k.il === 'il' ? 'lui' : 'elle'}.`,
      v: k.n + L + R + F };
  }
  function handQ() {
    const k = KIDS[rnd(KIDS.length)], side = rnd(2) ? 1 : -1, col = ['#E8505B', '#5B8DEF', '#F5C542', '#4CB87A'][rnd(4)];
    const balloon = `<path d="M0 0 Q${side * 8} -30 ${side * 4} -58" fill="none" ${S} stroke-width="1.4"/><ellipse cx="${side * 4}" cy="-74" rx="13" ry="16" fill="${col}" ${S} stroke-width="2"/><path d="M${side * 4 - 2} -58 L${side * 4} -55 L${side * 4 + 2} -58" fill="${col}" ${S} stroke-width="1.2"/><ellipse cx="${side * 4 - 5}" cy="-80" rx="3" ry="5" fill="#fff" opacity=".5"/>`;
    const body = `<rect width="300" height="200" fill="#EAF6FF"/><rect y="150" width="300" height="50" fill="#CFE8B0"/>${at(150, 188, 1.55, kid(k, { side, body: balloon }))}`;
    return { say: `${k.n} nous tourne le dos. Dans quelle main tient-${k.il} le ballon ?`, pic: svg('0 0 300 200', body),
      choices: ['g', 'd'], labels: { g: 'Sa main gauche', d: 'Sa main droite' }, a: side > 0 ? 'd' : 'g',
      fix: `${k.n} tient le ballon dans sa main ${side > 0 ? 'droite' : 'gauche'}. Comme ${k.il} nous tourne le dos, sa droite est aussi de notre côté droit.`, v: k.n + side + col };
  }

  /* ---------- the plan of the classroom, seen from above ---------- */
  const TOP = { // top views, centred on (0,0)
    tableau: ['le tableau', `<rect x="-34" y="-5" width="68" height="10" rx="2" fill="#2F6B4F" ${S} stroke-width="2"/>`],
    bureau: ['le bureau de la maîtresse', `<rect x="-24" y="-11" width="48" height="22" rx="3" fill="#B7894A" ${S} stroke-width="2"/><circle cy="20" r="7" fill="#D6455D" ${S} stroke-width="1.6"/>`],
    lavabo: ['le lavabo', `<rect x="-10" y="-14" width="20" height="28" rx="4" fill="#E6EAEF" ${S} stroke-width="2"/><ellipse cx="2" cy="0" rx="5" ry="8" fill="#A9DAF3" ${S} stroke-width="1.4"/>`],
    lecture: ['le coin lecture', `<rect x="-26" y="-20" width="52" height="40" rx="8" fill="#F5C542" fill-opacity=".55" ${S} stroke-width="1.6" stroke-dasharray="4 3"/><rect x="-26" y="14" width="52" height="8" fill="#8B5A2B" ${S} stroke-width="1.6"/><path d="M-20 14 V22 M-12 14 V22 M-4 14 V22 M6 14 V22 M14 14 V22" stroke="#fff" stroke-width="2"/><rect x="-12" y="-8" width="14" height="10" fill="#F07AA8" ${S} stroke-width="1.4"/>`],
    poubelle: ['la poubelle', `<circle r="8" fill="#9AA6B2" ${S} stroke-width="2"/><circle r="4" fill="#5E6B7A"/>`],
    porte: ['la porte', `<path d="M-18 0 H18" stroke="#FFF8E6" stroke-width="8"/><path d="M-18 0 L-18 -34" ${S} stroke-width="3"/><path d="M-18 -34 A34 34 0 0 1 16 0" fill="none" stroke="#2A2340" stroke-width="1.4" stroke-dasharray="3 3"/>`],
    fenetre: ['les fenêtres', `<rect x="-5" y="-16" width="10" height="32" fill="#A9DAF3" ${S} stroke-width="2"/>`]
  };
  function classPlan(m) { // m: mirrored left-right
    const desk = (x, y) => `<rect x="${x - 14}" y="${y - 8}" width="28" height="16" rx="2" fill="#F7E2A8" ${S} stroke-width="1.6"/><circle cx="${x - 6}" cy="${y + 13}" r="4.5" fill="#5B8DEF" ${S} stroke-width="1.2"/><circle cx="${x + 6}" cy="${y + 13}" r="4.5" fill="#5B8DEF" ${S} stroke-width="1.2"/>`;
    const room = `<rect x="22" y="16" width="256" height="168" fill="#FFF8E6" stroke="#6B4A1E" stroke-width="6"/>
     ${at(150, 22, 1, TOP.tableau[1])}${at(150, 48, 1, TOP.bureau[1])}${at(34, 52, 1, TOP.lavabo[1])}
     ${at(275, 52, 1, TOP.fenetre[1])}${at(275, 96, 1, TOP.fenetre[1])}${at(236, 150, 1, TOP.lecture[1])}
     ${at(66, 184, 1, TOP.porte[1])}${at(98, 170, 1, TOP.poubelle[1])}
     ${[95, 150, 205].map(x => desk(x, 92) + desk(x, 132)).join('')}`;
    return svg('0 0 300 200', `<rect width="300" height="200" fill="#E9E1CF"/>${m ? `<g transform="translate(300 0) scale(-1 1)">${room}</g>` : room}`);
  }
  const topPic = id => svg('-30 -26 60 52', TOP[id][1], 'gpic');
  function planQ() {
    const m = rnd(2), t = rnd(4), base = { pic: classPlan(m), v: t + '' + m };
    const three = (a, others, say, fix) => Object.assign(base, { say, a, choices: shuf([a, ...others]), labels: Object.fromEntries([a, ...others].map(x => [x, TOP[x][0]])), pics: Object.fromEntries([a, ...others].map(x => [x, topPic(x)])), fix });
    if (t === 0) return three('bureau', ['lavabo', 'lecture'], 'Sur le plan de la classe, qu\'y a-t-il juste devant le tableau ?', 'Juste devant le tableau, il y a le bureau de la maîtresse.');
    if (t === 1) return three('poubelle', ['bureau', 'lecture'], 'Sur le plan de la classe, qu\'est-ce qui est tout près de la porte ?', 'Tout près de la porte, il y a la poubelle.');
    const win = t === 2, right = !m; // windows and reading corner are on the right of the plan, on the left when mirrored
    return Object.assign(base, { say: win ? 'Sur le plan de la classe, de quel côté sont les fenêtres ?' : 'Sur le plan de la classe, où est le coin lecture : en bas à gauche ou en bas à droite ?',
      choices: ['g', 'd'], labels: { g: win ? 'À gauche' : 'En bas à gauche', d: win ? 'À droite' : 'En bas à droite' }, a: right ? 'd' : 'g',
      fix: `${win ? 'Les fenêtres sont' : 'Le coin lecture est'} ${win ? '' : 'en bas '}à ${right ? 'droite' : 'gauche'} du plan.` });
  }
  const aboveQ = () => ({ say: 'Voici le plan de la classe. Sur un plan, on voit la classe comment ?', pic: classPlan(0),
    choices: ['dessus', 'face', 'rue'], labels: { dessus: 'D\'en haut, comme un oiseau', face: 'De face, comme sur une photo', rue: 'De loin, depuis la rue' }, a: 'dessus',
    fix: 'Un plan montre les choses vues d\'en haut, comme si on volait au-dessus de la classe.' });

  /* ---------- the plan of the neighbourhood: six places on both sides of a street ---------- */
  const PLACE = {
    maison: ['la maison de Tom', FRONT.maison[1]],
    ecole: ['l\'école', FRONT.ecole[1]],
    boulangerie: ['la boulangerie', `<path d="M-40 0 V-40 H40 V0 Z" fill="#FFE3C2" ${S} stroke-width="2.4"/><path d="M-44 -40 H44 L38 -52 H-38 Z" fill="#F0A43A" ${S} stroke-width="2.2"/><path d="M-24 -26 Q0 -44 24 -26 Q0 -18 -24 -26 Z" fill="#D9A04A" ${S} stroke-width="2"/><path d="M-12 -32 L-8 -24 M0 -34 L2 -25 M12 -32 L10 -24" ${S} stroke-width="1.4"/><path d="M-9 0 V-16 H9 V0" fill="#8B5A2B" ${S} stroke-width="2"/>`],
    parc: ['le parc', `${at(-20, 0, .9, OBJ.arbre[1])}${at(20, 0, .75, OBJ.arbre[1])}${at(0, 2, .6, OBJ.fleur[1])}`],
    piscine: ['la piscine', `<rect x="-42" y="-34" width="84" height="34" rx="6" fill="#5BC0EB" ${S} stroke-width="2.4"/><path d="M-36 -23 H36 M-36 -12 H36" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><path d="M30 -34 V-48 M38 -34 V-48 M30 -44 H38 M30 -39 H38" ${S} stroke-width="2"/>`],
    pharmacie: ['la pharmacie', `<path d="M-40 0 V-40 H40 V0 Z" fill="#EAF6EA" ${S} stroke-width="2.4"/><path d="M-44 -40 H44 L38 -50 H-38 Z" fill="#4CB87A" ${S} stroke-width="2.2"/><path d="M-6 -36 H6 V-30 H12 V-18 H6 V-12 H-6 V-18 H-12 V-30 H-6 Z" fill="#2FA84F" ${S} stroke-width="1.6"/><path d="M20 0 V-16 H32 V0" fill="#8B5A2B" ${S} stroke-width="2"/>`]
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
  const placeQ = (ids, a, say, fix, pathTo, avoid) => { const others = shuf(ids.filter(x => x !== a && !avoid.includes(x))).slice(0, 2), ch = [a, ...others];
    return { say, pic: town(ids, pathTo), a, choices: shuf(ch.slice()), labels: Object.fromEntries(ch.map(x => [x, PLACE[x][0]])), pics: Object.fromEntries(ch.map(x => [x, placePic(x)])), fix, v: ids.join('') + (pathTo || '') }; };
  function walkQ() {
    const ids = shuf(Object.keys(PLACE)), h = ids.indexOf('maison');
    let t; do t = rnd(6); while (t === h);
    return placeQ(ids, ids[t], 'Tom part de sa maison et suit les pointillés. Où arrive-t-il ?', `En suivant les pointillés, Tom arrive à ${PLACE[ids[t]][0].replace(/^la maison de Tom$/, 'sa maison')}.`, [h, t], ['maison']);
  }
  function acrossQ() {
    const ids = shuf(Object.keys(PLACE)), e = ids.indexOf('ecole'), o = (e + 3) % 6;
    return placeQ(ids, ids[o], 'Sur le plan du quartier, qu\'y a-t-il en face de l\'école, de l\'autre côté de la rue ?', `En face de l'école, de l'autre côté de la rue, il y a ${PLACE[ids[o]][0]}.`, null, ['ecole']);
  }

  /* ---------- the Earth ---------- */
  const GLOBE = svg('0 0 200 200', `<rect width="200" height="200" fill="#F4ECD8"/><path d="M70 184 H130 L120 172 H80 Z" fill="#8B5A2B" ${S} stroke-width="2.4"/><path d="M100 172 V160" ${S} stroke-width="5"/>
    <path d="M38 40 A80 80 0 0 0 100 160" fill="none" stroke="#B7894A" stroke-width="6"/><circle cx="100" cy="92" r="64" fill="#5BC0EB" ${S} stroke-width="2.6"/>
    <path d="M62 62 Q78 48 96 58 Q104 72 92 82 Q96 98 84 112 Q70 104 72 88 Q58 80 62 62 Z M112 50 Q134 46 148 66 Q140 74 128 70 Q120 82 126 94 Q114 100 108 86 Q104 66 112 50 Z M110 116 Q130 108 142 122 Q134 140 116 138 Q106 128 110 116 Z" fill="#4CB87A" ${S} stroke-width="2"/>
    <ellipse cx="76" cy="66" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-30 76 66)"/>`);
  const WORLD = { view: 'world', mode: 'cont' };
  const OCEANS = ['atl', 'pac', 'ind'];
  const OCN = { atl: 'l\'océan Atlantique', pac: 'l\'océan Pacifique', ind: 'l\'océan Indien' };
  const between = (a, say) => () => ({ say, map: Object.assign({ oceans: true }, WORLD), choices: shuf(OCEANS.slice()), a, fix: `C'est ${OCN[a]}.` });
  const monde = {
    globe: () => ({ say: 'Comment s\'appelle cet objet qui montre la Terre en boule ?', pic: GLOBE, choices: shuf(['globe', 'planis', 'plan']),
      labels: { globe: 'Un globe', planis: 'Un planisphère', plan: 'Un plan' }, a: 'globe', fix: 'C\'est un globe : la Terre en boule, ronde comme elle est vraiment.' }),
    planis: () => ({ say: 'Comment s\'appelle cette carte qui montre toute la Terre à plat ?', map: WORLD, choices: shuf(['globe', 'planis', 'plan']),
      labels: { globe: 'Un globe', planis: 'Un planisphère', plan: 'Un plan' }, a: 'planis', fix: 'C\'est un planisphère : toute la Terre dessinée à plat, pour la voir d\'un seul coup.' }),
    ronde: () => ({ say: 'Quelle est la vraie forme de la Terre ?', choices: shuf(['boule', 'assiette', 'cube']),
      labels: { boule: 'Une boule', assiette: 'Une assiette plate', cube: 'Un cube' }, a: 'boule', fix: 'La Terre est ronde comme une boule. Le planisphère la montre à plat pour qu\'on voie tout.' }),
    eau: () => ({ say: 'Sur la Terre, qu\'y a-t-il le plus : de l\'eau ou de la terre ?', map: WORLD, choices: ['eau', 'terre'],
      labels: { eau: 'De l\'eau, les océans', terre: 'De la terre, les continents' }, a: 'eau', fix: 'Il y a beaucoup plus d\'eau : les océans couvrent presque toute la Terre.' }),
    'tap-fr': () => ({ say: 'Touche la France.', map: { view: 'europe', mode: 'plain', tap: true }, a: 'fr', fix: 'C\'est ici : la France.' }),
    'france-eu': () => ({ say: 'La France est en orange. Sur quel continent est-elle ?', map: { view: 'world', mode: 'plain', hi: 'fr' }, choices: shuf(['eu', 'am', 'af']), a: 'eu', fix: 'La France est en Europe.' }),
    'france-oc': () => ({ say: 'Quel océan touche les côtes de la France ?', map: { view: 'europe', mode: 'plain', hi: 'fr', oceans: true }, choices: shuf(OCEANS.slice()), a: 'atl', fix: 'C\'est l\'océan Atlantique, à l\'ouest de la France.' }),
    peuple: () => ({ say: 'Sur quel continent vivent le plus de personnes ?', map: WORLD, choices: shuf(['as', 'eu', 'oc']), a: 'as', fix: 'C\'est en Asie : plus de la moitié des habitants de la Terre y vivent.' }),
    vide: () => ({ say: 'Sur quel continent presque personne ne vit, parce qu\'il y fait trop froid ?', map: WORLD, choices: shuf(['an', 'eu', 'af']), a: 'an', fix: 'En Antarctique : il y fait si froid que seuls quelques savants y vivent un moment.' }),
    'eu-oc': () => ({ say: 'Où vivent le plus de personnes : en Europe ou en Océanie ?', map: WORLD, choices: shuf(['eu', 'oc']), a: 'eu', fix: 'En Europe. L\'Océanie est grande, mais peu de personnes y vivent.' }),
    'entre-atl': between('atl', 'Quel océan est entre l\'Amérique et l\'Europe ?'),
    'entre-pac': between('pac', 'Quel océan est entre l\'Amérique et l\'Asie ?'),
    'entre-ind': between('ind', 'Quel océan est entre l\'Afrique et l\'Océanie ?'),
    grand: () => ({ say: 'Quel est le plus grand océan de la Terre ?', map: Object.assign({ oceans: true }, WORLD), choices: shuf(OCEANS.slice()), a: 'pac', fix: 'C\'est l\'océan Pacifique, le plus grand de tous.' })
  };
  const ecole = { droite: () => sideQ(true), gauche: () => sideQ(false), main: handQ, plan: planQ, dessus: aboveQ, trajet: walkQ, face: acrossQ };
  return { monde, ecole };
})();
