/* Monstres Malins: the album backgrounds (décors), 4 per category, won in the ladder (D0..D3; D3 since 4.16).
   Each is [name, svg] drawn for viewBox 0 0 400 300 (the 4:3 album page), soft enough that stickers stand out.
   window.DECOR = {maths:[...], dictee:[...], geo:[...], science:[...]}; DECOR_BLANK = the white page she starts with. */
(function () {
  const W = 400, H = 300;
  const svg = (body, defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  const grad = (id, a, b, vertical = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const star = (x, y, r, c, o = 1) => { r = +r; return `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${c}" opacity="${o}"/>`; };
  const cloud = (x, y, s, c = '#fff', o = .9) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="0" rx="26" ry="13" fill="${c}"/><circle cx="-12" cy="-7" r="12" fill="${c}"/><circle cx="8" cy="-11" r="15" fill="${c}"/><circle cx="22" cy="-3" r="10" fill="${c}"/></g>`;
  const bird = (x, y, s = 1) => `<path d="M${x - 7 * s} ${y} q${3.5 * s} ${-4 * s} ${7 * s} 0 q${3.5 * s} ${-4 * s} ${7 * s} 0" stroke="#334155" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const pine = (x, y, s, c = '#166534', snow) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="10" fill="#7C4A1E"/><path d="M0 -46 L-16 -14 L-8 -14 L-20 4 L20 4 L8 -14 L16 -14 Z" fill="${c}"/>${snow ? '<path d="M0 -46 L-7 -32 Q0 -28 7 -32 Z M-8 -14 L-12 -6 Q0 -2 12 -6 L8 -14 Z" fill="#fff"/>' : ''}</g>`;
  const palm = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0 Q6 -40 2 -78" stroke="#8B5A2B" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#22A05A"><path d="M2 -78 Q-30 -92 -46 -70 Q-24 -82 2 -76Z"/><path d="M2 -78 Q34 -96 50 -72 Q26 -84 2 -76Z"/><path d="M2 -78 Q-14 -104 -34 -104 Q-12 -96 2 -78Z"/><path d="M2 -78 Q22 -108 40 -100 Q18 -96 2 -78Z"/><path d="M2 -78 Q4 -60 -18 -46 Q-4 -64 2 -78Z"/></g><circle cx="-2" cy="-74" r="4" fill="#7C4A1E"/><circle cx="6" cy="-73" r="4" fill="#7C4A1E"/></g>`;
  const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V18" stroke="#3F9142" stroke-width="2"/><g fill="${c}">${rep(5, i => `<circle cx="${(6 * Math.cos(i * 1.2566)).toFixed(1)}" cy="${(6 * Math.sin(i * 1.2566)).toFixed(1)}" r="4.5"/>`)}</g><circle r="3.5" fill="#FDE047"/></g>`;
  const fish = (x, y, s, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-14 0 Q0 -12 14 0 Q0 12 -14 0Z" fill="${c}"/><path d="M-14 0 L-24 -8 L-24 8Z" fill="${c}"/><circle cx="7" cy="-2" r="2" fill="#1F2937"/><path d="M-2 -6 Q2 0 -2 6" stroke="#fff" stroke-width="1.5" fill="none" opacity=".6"/></g>`;
  const balloon = (x, y, c) => `<g><path d="M${x} ${y + 18} q4 14 -2 30" stroke="#64748B" stroke-width="1" fill="none"/><ellipse cx="${x}" cy="${y}" rx="12" ry="15" fill="${c}"/><path d="M${x - 2} ${y + 15} l2 4 l2 -4z" fill="${c}"/><ellipse cx="${x - 4}" cy="${y - 6}" rx="3" ry="5" fill="#fff" opacity=".45"/></g>`;
  const mush = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-14" width="10" height="16" rx="4" fill="#FEF3C7"/><path d="M-18 -12 Q0 -34 18 -12 Z" fill="${c}"/><circle cx="-7" cy="-19" r="3" fill="#fff"/><circle cx="5" cy="-22" r="2.5" fill="#fff"/><circle cx="10" cy="-15" r="2" fill="#fff"/></g>`;
  const fern = (x, y, s, c = '#15803D', flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0 Q10 -40 40 -60" stroke="${c}" stroke-width="3" fill="none"/>${rep(7, i => { const t = (i + 1) / 8, px = 40 * t * t + 10 * t * (1 - t) * 2, py = -60 * t * t - 40 * 2 * t * (1 - t); return `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="9" ry="3.5" fill="${c}" transform="rotate(${-40 + i * 4} ${px.toFixed(1)} ${py.toFixed(1)})"/><ellipse cx="${(px + 3).toFixed(1)}" cy="${(py + 6).toFixed(1)}" rx="8" ry="3" fill="${c}" transform="rotate(${30 + i * 4} ${(px + 3).toFixed(1)} ${(py + 6).toFixed(1)})"/>`; })}</g>`;

  /* ---------- maths: magic ---------- */
  const nuit = svg(`<rect width="400" height="300" fill="url(#sky)"/>
    ${rep(46, () => star(Math.round(rnd() * 400), Math.round(rnd() * 170), (1.5 + rnd() * 3).toFixed(1), '#FEF9C3', (.5 + rnd() * .5).toFixed(2)))}
    <circle cx="320" cy="62" r="30" fill="#FEF3C7"/><circle cx="332" cy="54" r="27" fill="url(#sky2)"/>
    <path d="M0 230 Q60 196 130 214 T260 206 T400 214 V300 H0Z" fill="#3B2A78"/>
    <g fill="#4C1D95"><rect x="150" y="130" width="100" height="90"/><rect x="132" y="104" width="26" height="116"/><rect x="242" y="104" width="26" height="116"/><rect x="186" y="84" width="28" height="60"/></g>
    <g fill="#6D28D9"><path d="M128 104 L145 70 L162 104Z"/><path d="M238 104 L255 70 L272 104Z"/><path d="M182 84 L200 44 L218 84Z"/></g>
    <g fill="#FDE68A"><rect x="140" y="124" width="10" height="14" rx="5"/><rect x="250" y="124" width="10" height="14" rx="5"/><rect x="195" y="100" width="10" height="14" rx="5"/><rect x="168" y="150" width="12" height="16" rx="6"/><rect x="220" y="150" width="12" height="16" rx="6"/><path d="M188 220 V190 Q200 176 212 190 V220Z"/></g>
    <path d="M200 44 V30" stroke="#FDE68A" stroke-width="2"/><path d="M200 30 L214 35 L200 40Z" fill="#F472B6"/>
    <path d="M0 252 Q100 228 200 246 T400 240 V300 H0Z" fill="#2E1065"/>
    ${rep(9, i => `<circle cx="${30 + i * 44}" cy="${262 + (i % 3) * 9}" r="2.2" fill="#FDE047" opacity=".85"/>`)}
    <path d="M40 60 q30 -10 50 10" stroke="#FEF9C3" stroke-width="1.4" fill="none" opacity=".7" stroke-dasharray="2 4"/>`,
    grad('sky', '#1E1B4B', '#6D28D9') + `<radialGradient id="sky2"><stop offset="0" stop-color="#2E2470"/><stop offset="1" stop-color="#2A2068"/></radialGradient>`);
  const foret = svg(`<rect width="400" height="300" fill="url(#fs)"/>
    ${rep(5, i => `<path d="M${-20 + i * 95} 300 V120 Q${10 + i * 95} 60 ${40 + i * 95} 120 V300Z" fill="#14532D" opacity=".5"/>`)}
    ${rep(6, i => `<g transform="translate(${20 + i * 74} 0)"><rect x="-8" y="90" width="16" height="190" fill="#5B3A1E"/><circle cx="0" cy="80" r="44" fill="${['#166534', '#15803D', '#14532D'][i % 3]}"/><circle cx="-26" cy="104" r="26" fill="${['#15803D', '#166534', '#22863A'][i % 3]}"/><circle cx="26" cy="100" r="28" fill="${['#22863A', '#14532D', '#15803D'][i % 3]}"/></g>`)}
    <path d="M0 240 Q100 222 200 236 T400 232 V300 H0Z" fill="#4D7C0F"/>
    <path d="M170 300 Q200 260 190 240 Q210 236 230 240 Q218 262 250 300Z" fill="#D6B98C" opacity=".8"/>
    ${mush(70, 262, 1.1, '#E11D48')}${mush(110, 270, .8, '#A855F7')}${mush(320, 268, 1.2, '#E11D48')}${mush(355, 276, .7, '#F59E0B')}
    ${rep(14, () => `<circle cx="${Math.round(rnd() * 400)}" cy="${Math.round(120 + rnd() * 120)}" r="${(1.5 + rnd() * 2).toFixed(1)}" fill="#FEF08A" opacity=".9"/>`)}
    ${flower(150, 270, '#F9A8D4', .8)}${flower(270, 276, '#C4B5FD', .8)}`,
    grad('fs', '#A7F3D0', '#65A30D'));
  const licornes = svg(`<rect width="400" height="300" fill="url(#lab)"/>
    ${rep(6, i => `<path d="M-20 260 A220 220 0 0 1 420 260" stroke="${['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#60A5FA', '#A78BFA'][i]}" stroke-width="12" fill="none" transform="translate(0 ${i * 12}) scale(1 ${1 - i * .02})"/>`)}
    ${cloud(40, 250, 1.6)}${cloud(360, 246, 1.8)}${cloud(120, 70, 1.1)}${cloud(300, 90, .9)}
    ${rep(18, () => star(Math.round(rnd() * 400), Math.round(rnd() * 140), (2 + rnd() * 3).toFixed(1), '#fff', .9))}
    <path d="M0 280 Q100 262 200 276 T400 272 V300 H0Z" fill="#FBCFE8"/>
    ${cloud(200, 292, 2.2, '#fff', 1)}`,
    grad('lab', '#FBCFE8', '#C4B5FD'));

  /* ---------- dictée: the city, the stage, the fair ---------- */
  const ville = svg(`<rect width="400" height="300" fill="url(#vs)"/>
    <circle cx="300" cy="150" r="42" fill="#FDBA74" opacity=".9"/>
    ${cloud(70, 60, 1.2, '#FED7AA', .9)}${cloud(250, 46, 1, '#FECDD3', .9)}${cloud(360, 90, .8, '#FED7AA', .8)}
    ${bird(150, 70)}${bird(168, 80, .8)}${bird(186, 66, .9)}
    ${rep(9, i => { const x = i * 46 - 6, h = 70 + ((i * 37) % 60); return `<rect x="${x}" y="${230 - h}" width="40" height="${h}" fill="#7C3AED" opacity=".35"/>`; })}
    ${[[0, 110, 50, '#FB7185'], [52, 140, 44, '#F59E0B'], [98, 96, 56, '#818CF8'], [156, 150, 40, '#34D399'], [198, 120, 52, '#F472B6'], [252, 160, 44, '#FBBF24'], [298, 104, 50, '#60A5FA'], [350, 136, 50, '#F87171']].map(([x, h, w, c]) => `<rect x="${x}" y="${250 - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x}" y="${250 - h}" width="${w}" height="6" fill="#1F2937" opacity=".15"/>${rep(Math.floor(h / 26), r => rep(Math.floor(w / 18), cI => `<rect x="${x + 6 + cI * 16}" y="${250 - h + 14 + r * 24}" width="9" height="12" rx="1.5" fill="${(r + cI) % 3 ? '#FEF3C7' : '#FDE68A'}"/>`))}`).join('')}
    <rect x="0" y="250" width="400" height="16" fill="#CBD5E1"/><rect x="0" y="266" width="400" height="34" fill="#475569"/>
    ${rep(10, i => `<rect x="${i * 44 + 8}" y="282" width="22" height="4" rx="2" fill="#FDE047"/>`)}
    ${[40, 160, 280, 380].map(x => `<rect x="${x - 2}" y="206" width="4" height="46" fill="#334155"/><path d="M${x - 2} 208 q8 -10 16 0" stroke="#334155" stroke-width="4" fill="none"/><circle cx="${x + 14}" cy="212" r="5" fill="#FEF08A"/><circle cx="${x + 14}" cy="212" r="11" fill="#FEF08A" opacity=".3"/>`).join('')}`,
    grad('vs', '#FDA4AF', '#FDE68A'));
  const scene = svg(`<rect width="400" height="300" fill="#3B0764"/>
    ${[[60, '#FDE047'], [200, '#F0ABFC'], [340, '#67E8F9']].map(([x, c]) => `<path d="M${x} 0 L${x - 60} 230 L${x + 60} 230Z" fill="${c}" opacity=".18"/><rect x="${x - 10}" y="0" width="20" height="10" fill="#1F2937"/>`).join('')}
    <path d="M0 0 H400 V24 Q300 40 200 24 Q100 40 0 24Z" fill="#B91C1C"/>
    <path d="M0 0 H70 Q60 120 80 240 H0Z" fill="#DC2626"/><path d="M400 0 H330 Q340 120 320 240 H400Z" fill="#DC2626"/>
    ${rep(4, i => `<path d="M${12 + i * 16} 10 Q${8 + i * 16} 120 ${18 + i * 16} 236" stroke="#991B1B" stroke-width="3" fill="none"/><path d="M${388 - i * 16} 10 Q${392 - i * 16} 120 ${382 - i * 16} 236" stroke="#991B1B" stroke-width="3" fill="none"/>`)}
    <path d="M0 230 H400 V300 H0Z" fill="#92400E"/>${rep(8, i => `<path d="M${i * 50} 230 L${i * 50 - 30} 300" stroke="#78350F" stroke-width="2"/>`)}
    <rect x="0" y="226" width="400" height="8" fill="#FBBF24"/>
    ${rep(12, () => star(Math.round(60 + rnd() * 280), Math.round(40 + rnd() * 150), (3 + rnd() * 4).toFixed(1), ['#FDE047', '#F0ABFC', '#67E8F9'][Math.floor(rnd() * 3)], .8))}
    ${rep(14, () => `<rect x="${Math.round(rnd() * 400)}" y="${Math.round(rnd() * 200)}" width="5" height="8" fill="${['#F472B6', '#FDE047', '#60A5FA', '#4ADE80'][Math.floor(rnd() * 4)]}" transform="rotate(${Math.round(rnd() * 90)})" opacity=".8"/>`)}`);
  const foire = svg(`<rect width="400" height="300" fill="url(#fo)"/>
    ${cloud(60, 50, 1)}${cloud(330, 40, 1.2)}
    <g transform="translate(110 150)"><circle r="92" fill="none" stroke="#7C3AED" stroke-width="5"/><circle r="10" fill="#7C3AED"/>${rep(12, i => { const a = i * Math.PI / 6, x = (92 * Math.cos(a)).toFixed(1), y = (92 * Math.sin(a)).toFixed(1); return `<path d="M0 0 L${x} ${y}" stroke="#A78BFA" stroke-width="3"/><g transform="translate(${x} ${y})"><path d="M-7 0 V12" stroke="#475569" stroke-width="2"/><rect x="-12" y="10" width="24" height="14" rx="4" fill="${['#F472B6', '#FBBF24', '#34D399', '#60A5FA'][i % 4]}"/></g>`; })}<path d="M-30 150 L0 0 L30 150" stroke="#6D28D9" stroke-width="6" fill="none"/></g>
    <g transform="translate(300 160)"><path d="M-70 0 L0 -60 L70 0Z" fill="#F43F5E"/>${rep(7, i => `<path d="M0 -60 L${-70 + i * 20} 0" stroke="#fff" stroke-width="6" opacity=".9"/>`)}<rect x="-62" y="0" width="124" height="80" fill="#FDE68A"/>${rep(6, i => `<path d="M${-62 + i * 21} 0 q10 14 21 0" fill="#F43F5E"/>`)}<rect x="-22" y="30" width="44" height="50" rx="4" fill="#7C2D12"/></g>
    ${balloon(220, 90, '#F472B6')}${balloon(240, 74, '#60A5FA')}${balloon(256, 94, '#FDE047')}
    <path d="M0 260 H400 V300 H0Z" fill="#86EFAC"/>${rep(16, i => `<path d="M${i * 26} 260 l6 -8 l6 8" fill="#4ADE80"/>`)}`,
    grad('fo', '#7DD3FC', '#E0F2FE'));

  /* ---------- géographie: island, sea floor, snowy mountain ---------- */
  const ile = svg(`<rect width="400" height="300" fill="url(#is)"/>
    ${cloud(80, 50, 1.1)}${cloud(300, 36, .9)}${bird(220, 60)}${bird(238, 52, .8)}
    <circle cx="340" cy="70" r="26" fill="#FDE047"/>
    <rect x="0" y="150" width="400" height="150" fill="url(#mer)"/>
    ${rep(16, () => `<path d="M${Math.round(rnd() * 400)} ${Math.round(165 + rnd() * 110)} q8 -5 16 0 t16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/>`)}
    <path d="M70 250 Q90 200 180 196 Q270 194 300 250Z" fill="#FCD34D"/><path d="M80 250 Q100 214 180 212 Q260 212 290 250Z" fill="#FDE68A"/>
    ${palm(140, 220, .95)}${palm(230, 214, .8, true)}
    <g transform="translate(196 236)"><rect x="-14" y="-10" width="28" height="18" rx="3" fill="#92400E"/><rect x="-14" y="-16" width="28" height="8" rx="3" fill="#B45309"/><rect x="-3" y="-12" width="6" height="7" fill="#FDE047"/></g>
    <g transform="translate(330 178)"><path d="M-36 0 H36 L26 16 H-26Z" fill="#7C2D12"/><path d="M0 0 V-52" stroke="#451A03" stroke-width="3"/><path d="M2 -50 L30 -8 H2Z" fill="#fff"/><path d="M-2 -46 L-24 -10 H-2Z" fill="#F8FAFC"/><path d="M0 -52 L14 -48 L0 -44Z" fill="#DC2626"/></g>`,
    grad('is', '#7DD3FC', '#BAE6FD') + grad('mer', '#22D3EE', '#0E7490'));
  const fond = svg(`<rect width="400" height="300" fill="url(#fm)"/>
    ${rep(6, i => `<path d="M${i * 80 - 20} 0 L${i * 80 + 20} 0 L${i * 80 - 30} 220 L${i * 80 - 60} 220Z" fill="#fff" opacity=".06"/>`)}
    <path d="M0 250 Q80 230 160 248 T320 244 T400 250 V300 H0Z" fill="#FDE68A"/><path d="M0 268 Q120 256 240 270 T400 266 V300 H0Z" fill="#FCD34D"/>
    ${[[30, '#F472B6'], [92, '#FB923C'], [300, '#F472B6'], [360, '#A78BFA']].map(([x, c]) => `<g transform="translate(${x} 256)" fill="${c}"><rect x="-4" y="-50" width="8" height="52" rx="4"/><rect x="-18" y="-36" width="7" height="28" rx="3.5"/><rect x="11" y="-42" width="7" height="30" rx="3.5"/><rect x="-18" y="-12" width="36" height="6" rx="3"/></g>`).join('')}
    ${[150, 210, 250].map((x, i) => `<path d="M${x} 262 Q${x - 14} 220 ${x + 4} 180 Q${x + 16} 150 ${x + 4} 120" stroke="#16A34A" stroke-width="6" fill="none" stroke-linecap="round" opacity="${.8 - i * .1}"/>`).join('')}
    ${fish(80, 110, 1.1, '#FB923C')}${fish(130, 150, .8, '#FDE047', true)}${fish(300, 90, 1, '#F472B6', true)}${fish(330, 160, .7, '#60A5FA')}${fish(220, 70, .7, '#34D399')}
    <g transform="translate(200 236)"><path d="M-20 0 Q-20 -20 0 -22 Q20 -20 20 0Z" fill="#FBCFE8"/><path d="M-14 -2 V-16 M-7 -2 V-20 M0 -2 V-22 M7 -2 V-20 M14 -2 V-16" stroke="#F9A8D4" stroke-width="2"/></g>
    <g transform="translate(340 270)"><path d="M0 -12 L3 -3 12 -3 5 2 8 11 0 6 -8 11 -5 2 -12 -3 -3 -3Z" fill="#F97316"/></g>
    ${rep(18, () => `<circle cx="${Math.round(rnd() * 400)}" cy="${Math.round(rnd() * 230)}" r="${(1.5 + rnd() * 3.5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>`)}`,
    grad('fm', '#38BDF8', '#1E3A8A'));
  const neige = svg(`<rect width="400" height="300" fill="url(#ns)"/>
    ${cloud(300, 40, 1, '#fff', .8)}
    <path d="M-20 230 L90 70 L200 230Z" fill="#94A3B8"/><path d="M90 70 L62 112 L78 106 L90 120 L104 104 L118 112Z" fill="#fff"/>
    <path d="M120 230 L250 40 L380 230Z" fill="#64748B"/><path d="M250 40 L214 94 L234 86 L250 102 L268 84 L288 96Z" fill="#fff"/>
    <path d="M300 230 L380 110 L460 230Z" fill="#94A3B8"/><path d="M380 110 L362 138 L380 132 L396 140Z" fill="#fff"/>
    <path d="M0 220 Q100 200 200 218 T400 212 V300 H0Z" fill="#F8FAFC"/><path d="M0 256 Q120 240 240 258 T400 252 V300 H0Z" fill="#E2E8F0"/>
    ${pine(40, 236, 1, '#166534', 1)}${pine(80, 246, .8, '#15803D', 1)}${pine(330, 240, 1.1, '#166534', 1)}${pine(370, 250, .8, '#15803D', 1)}
    <g transform="translate(210 250)"><rect x="-30" y="-30" width="60" height="34" fill="#92400E"/><path d="M-38 -28 L0 -58 L38 -28Z" fill="#7C2D12"/><path d="M-38 -28 L0 -58 L38 -28 L30 -24 L0 -48 L-30 -24Z" fill="#fff"/><rect x="-8" y="-16" width="16" height="20" fill="#451A03"/><rect x="14" y="-22" width="10" height="10" fill="#FDE68A"/><rect x="-24" y="-22" width="10" height="10" fill="#FDE68A"/><rect x="16" y="-62" width="8" height="18" fill="#57534E"/></g>
    ${rep(40, () => `<circle cx="${Math.round(rnd() * 400)}" cy="${Math.round(rnd() * 300)}" r="${(1 + rnd() * 2).toFixed(1)}" fill="#fff" opacity=".9"/>`)}`,
    grad('ns', '#BFDBFE', '#EFF6FF'));

  /* ---------- science: garden, space, dinosaurs ---------- */
  const jardin = svg(`<rect width="400" height="300" fill="url(#js)"/>
    <circle cx="60" cy="56" r="28" fill="#FDE047"/>${cloud(170, 50, 1)}${cloud(330, 70, .8)}
    <path d="M0 210 Q100 186 200 204 T400 196 V300 H0Z" fill="#86EFAC"/>
    ${[[50, 1], [360, 1.15]].map(([x, s]) => `<g transform="translate(${x} 214) scale(${s})"><rect x="-6" y="-40" width="12" height="44" fill="#7C4A1E"/><circle cx="0" cy="-56" r="30" fill="#22A05A"/><circle cx="-20" cy="-42" r="18" fill="#16A34A"/><circle cx="20" cy="-44" r="18" fill="#16A34A"/>${rep(4, i => `<circle cx="${-14 + i * 9}" cy="${-60 + (i % 2) * 14}" r="4" fill="#EF4444"/>`)}</g>`).join('')}
    <g transform="translate(250 222)"><path d="M-56 0 V-46 Q0 -86 56 -46 V0Z" fill="#E0F2FE" stroke="#0EA5E9" stroke-width="3" opacity=".9"/><path d="M-28 0 V-66 M0 0 V-72 M28 0 V-66 M-56 -30 H56" stroke="#0EA5E9" stroke-width="2"/>${rep(5, i => `<circle cx="${-40 + i * 20}" cy="-8" r="6" fill="#22C55E"/>`)}</g>
    <path d="M0 250 Q140 236 280 252 T400 248 V300 H0Z" fill="#4ADE80"/>
    ${rep(12, i => flower(14 + i * 34, 258 + (i % 3) * 8, ['#F472B6', '#FDE047', '#A78BFA', '#FB923C'][i % 4], .9))}
    <g transform="translate(150 140)"><path d="M0 0 C-12 -14 -24 -4 -14 6 C-24 14 -10 22 0 10 C10 22 24 14 14 6 C24 -4 12 -14 0 0Z" fill="#F472B6"/><path d="M0 -6 V14" stroke="#1F2937" stroke-width="2"/></g>`,
    grad('js', '#BAE6FD', '#F0FDF4'));
  const espace = svg(`<rect width="400" height="300" fill="url(#es)"/>
    ${rep(70, () => `<circle cx="${Math.round(rnd() * 400)}" cy="${Math.round(rnd() * 300)}" r="${(.6 + rnd() * 1.6).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd() * .6).toFixed(2)}"/>`)}
    <ellipse cx="200" cy="150" rx="190" ry="60" fill="#A78BFA" opacity=".12" transform="rotate(-20 200 150)"/>
    <circle cx="320" cy="80" r="36" fill="#F59E0B"/><ellipse cx="320" cy="80" rx="60" ry="12" fill="none" stroke="#FDE68A" stroke-width="5" transform="rotate(-18 320 80)"/><path d="M290 70 q30 -8 60 4" stroke="#B45309" stroke-width="4" fill="none" opacity=".5"/>
    <circle cx="70" cy="230" r="44" fill="#3B82F6"/><path d="M40 210 q20 -10 30 8 t30 4 M44 246 q14 -12 34 0" stroke="#22C55E" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="70" r="14" fill="#E5E7EB"/><circle cx="106" cy="66" r="3" fill="#CBD5E1"/><circle cx="116" cy="76" r="2" fill="#CBD5E1"/>
    <g transform="translate(240 210) rotate(35)"><path d="M0 -40 Q14 -22 12 14 H-12 Q-14 -22 0 -40Z" fill="#F8FAFC"/><circle cy="-12" r="6" fill="#38BDF8" stroke="#64748B" stroke-width="2"/><path d="M-12 4 L-22 18 L-12 14Z M12 4 L22 18 L12 14Z" fill="#EF4444"/><path d="M-8 14 Q0 40 8 14Z" fill="#FB923C"/><path d="M-4 14 Q0 30 4 14Z" fill="#FDE047"/></g>
    ${star(170, 40, 6, '#FDE68A')}${star(360, 220, 5, '#FDE68A')}${star(40, 120, 4, '#FDE68A')}`,
    `<radialGradient id="es" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#312E81"/><stop offset="1" stop-color="#0F172A"/></radialGradient>`);
  const dinos = svg(`<rect width="400" height="300" fill="url(#ds)"/>
    <path d="M220 200 L280 90 L300 90 L360 200Z" fill="#78716C"/><path d="M280 90 Q290 76 300 90 L294 110 L286 100Z" fill="#EF4444"/>
    ${rep(3, i => `<circle cx="${286 + i * 6}" cy="${70 - i * 16}" r="${8 + i * 4}" fill="#A8A29E" opacity=".7"/>`)}
    <path d="M276 96 Q270 130 262 150 M300 96 Q306 124 316 146" stroke="#F97316" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M0 210 Q100 190 200 206 T400 200 V300 H0Z" fill="#A3E635"/>
    ${fern(20, 260, 1.1)}${fern(390, 266, 1.2, '#166534', true)}${fern(120, 270, .8, '#15803D')}
    <g transform="translate(150 236)"><path d="M-70 -10 Q-40 -50 10 -44 Q40 -42 52 -78 Q58 -92 70 -86 Q78 -80 70 -68 Q60 -40 50 -20 Q40 0 0 2 Q-40 4 -70 -10Z" fill="#4ADE80"/><path d="M-40 -2 V20 M-20 0 V22 M10 0 V22 M28 -4 V18" stroke="#22C55E" stroke-width="8" stroke-linecap="round"/><circle cx="66" cy="-80" r="2.2" fill="#1F2937"/>${rep(5, i => `<path d="M${-38 + i * 14} ${-40 + Math.abs(i - 2) * 3} l6 -10 l6 10" fill="#16A34A"/>`)}</g>
    <path d="M0 262 Q140 250 280 266 T400 260 V300 H0Z" fill="#65A30D"/>
    <g transform="translate(330 262)"><ellipse rx="12" ry="15" fill="#FEF3C7" stroke="#D6D3D1" stroke-width="1.5"/><circle cx="-4" cy="-4" r="2" fill="#86EFAC"/><circle cx="4" cy="4" r="2.5" fill="#86EFAC"/></g>
    ${cloud(80, 50, 1)}`,
    grad('ds', '#FDE68A', '#FED7AA'));

  // 4.16: a 4th décor per category (D3), the reward of the 48th victory
  const chateau = svg(`<rect width="400" height="300" fill="url(#cs)"/>
    ${rep(40, () => `<circle cx="${Math.round(rnd() * 400)}" cy="${Math.round(rnd() * 160)}" r="${(.6 + rnd() * 1.4).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd() * .6).toFixed(2)}"/>`)}
    <circle cx="330" cy="60" r="26" fill="#FDE68A"/><circle cx="342" cy="52" r="24" fill="#2E1065"/>
    <path d="M0 236 Q100 214 200 228 T400 222 V300 H0Z" fill="#6D28D9" opacity=".55"/>
    <g fill="#C4B5FD"><rect x="120" y="120" width="160" height="120"/><rect x="100" y="90" width="40" height="150"/><rect x="260" y="90" width="40" height="150"/><rect x="175" y="70" width="50" height="80"/></g>
    <g fill="#7C3AED"><path d="M96 92 L120 44 L144 92Z"/><path d="M256 92 L280 44 L304 92Z"/><path d="M171 72 L200 20 L229 72Z"/></g>
    <path d="M180 240 V200 Q200 178 220 200 V240Z" fill="#4C1D95"/>
    <g fill="#FDE047"><rect x="112" y="130" width="16" height="22" rx="8"/><rect x="272" y="130" width="16" height="22" rx="8"/><circle cx="200" cy="104" r="10"/></g>
    <g font-family="sans-serif" font-weight="900" fill="#FDE68A" opacity=".85"><text x="40" y="110" font-size="26">3</text><text x="345" y="150" font-size="22">7</text><text x="60" y="190" font-size="20">+</text><text x="330" y="210" font-size="24">&#215;</text></g>
    <path d="M200 20 L200 4 L218 10 L200 16" fill="#F472B6"/>
    <path d="M0 262 Q120 250 240 262 T400 256 V300 H0Z" fill="#4C1D95"/>
    ${star(60, 40, 7, '#FDE68A')}${star(250, 30, 5, '#FDE68A')}${star(380, 110, 5, '#FDE68A')}`,
    grad('cs', '#1E1B4B', '#7C3AED'));
  const biblio = svg(`<rect width="400" height="300" fill="url(#bs)"/>
    ${rep(3, r => `<rect x="20" y="${70 + r * 70}" width="360" height="10" fill="#92400E"/>` + rep(16, i => { const h = 40 + (i * 7 + r * 5) % 18, w = 14 + (i * 3 + r) % 8; const c = ['#E5484D', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7', '#14B8A6', '#F472B6'][(i + r * 2) % 7]; return `<rect x="${28 + i * 22}" y="${70 + r * 70 - h}" width="${w}" height="${h}" rx="2" fill="${c}" opacity=".85"/><rect x="${28 + i * 22}" y="${70 + r * 70 - h + 8}" width="${w}" height="3" fill="#fff" opacity=".5"/>`; }))}
    <path d="M0 250 H400 V300 H0Z" fill="#B45309" opacity=".5"/>
    <ellipse cx="200" cy="272" rx="150" ry="16" fill="#E5484D" opacity=".45"/>
    <g transform="translate(330 236)"><rect x="-4" y="0" width="8" height="30" fill="#78350F"/><path d="M-22 0 L22 0 L12 -30 L-12 -30Z" fill="#FDE68A"/></g>
    <g transform="translate(70 252)"><path d="M0 0 Q30 -14 60 0 Q90 -14 120 0 V20 Q90 6 60 20 Q30 6 0 20Z" fill="#F8FAFC" opacity=".95"/><path d="M60 0 V20" stroke="#CBD5E1" stroke-width="2"/></g>`,
    grad('bs', '#FEF3C7', '#FCD9A8'));
  const desert = svg(`<rect width="400" height="300" fill="url(#dss)"/>
    <circle cx="300" cy="70" r="34" fill="#FDE047"/><circle cx="300" cy="70" r="48" fill="#FDE047" opacity=".25"/>
    <path d="M60 200 L110 110 L160 200Z" fill="#F59E0B"/><path d="M110 110 L160 200 L128 200Z" fill="#D97706"/>
    <path d="M150 200 L185 140 L220 200Z" fill="#FBBF24"/><path d="M185 140 L220 200 L198 200Z" fill="#D97706"/>
    <path d="M0 210 Q80 180 170 204 T340 196 T400 200 V300 H0Z" fill="#FCD34D"/>
    <path d="M0 250 Q120 222 230 248 T400 238 V300 H0Z" fill="#FBBF24"/>
    <g transform="translate(330 228)"><ellipse cx="0" cy="10" rx="46" ry="12" fill="#38BDF8"/><ellipse cx="0" cy="8" rx="34" ry="7" fill="#7DD3FC"/></g>
    ${palm(300, 236, .8)}${palm(362, 240, .65, true)}
    <g transform="translate(70 262)" fill="#22C55E"><rect x="-6" y="-36" width="12" height="36" rx="6"/><path d="M-6 -16 H-14 Q-18 -16 -18 -20 V-28 Q-18 -31 -15 -31 Q-12 -31 -12 -28 V-22 H-6Z"/><path d="M6 -22 H14 Q18 -22 18 -26 V-32 Q18 -35 15 -35 Q12 -35 12 -32 V-28 H6Z"/></g>
    ${cloud(80, 50, .8, '#fff', .7)}`,
    grad('dss', '#7DD3FC', '#FDE68A'));
  const labo = svg(`<rect width="400" height="300" fill="url(#lab)"/>
    ${rep(9, i => `<rect x="0" y="${i * 25}" width="400" height="1.5" fill="#94A3B8" opacity=".25"/>`)}${rep(9, i => `<rect x="${i * 50}" y="0" width="1.5" height="200" fill="#94A3B8" opacity=".25"/>`)}
    <rect x="0" y="200" width="400" height="100" fill="#64748B"/><rect x="0" y="196" width="400" height="10" fill="#94A3B8"/>
    <g transform="translate(70 196)"><path d="M-10 -60 V-30 L-30 0 H30 L10 -30 V-60Z" fill="#E0F2FE" opacity=".9"/><path d="M-22 -10 L-30 0 H30 L22 -10Z" fill="#22C55E"/><rect x="-12" y="-66" width="24" height="7" rx="2" fill="#B45309"/>${rep(3, i => `<circle cx="${-4 + i * 6}" cy="${-76 - i * 12}" r="${3 + i}" fill="#86EFAC" opacity=".8"/>`)}</g>
    <g transform="translate(150 196)"><rect x="-8" y="-70" width="16" height="70" rx="8" fill="#E0F2FE" opacity=".9"/><rect x="-8" y="-32" width="16" height="32" rx="8" fill="#F472B6"/></g>
    <g transform="translate(180 196)"><rect x="-8" y="-56" width="16" height="56" rx="8" fill="#E0F2FE" opacity=".9"/><rect x="-8" y="-24" width="16" height="24" rx="8" fill="#60A5FA"/></g>
    <g transform="translate(290 196)"><rect x="-40" y="-8" width="80" height="8" rx="3" fill="#334155"/><path d="M-6 -8 L-16 -70 L4 -76 L12 -8Z" fill="#475569"/><rect x="-24" y="-96" width="18" height="34" rx="4" fill="#334155" transform="rotate(-18 -15 -79)"/><circle cx="20" cy="-40" r="10" fill="#94A3B8"/></g>
    <g transform="translate(340 70)"><circle r="18" fill="none" stroke="#7C3AED" stroke-width="3"/><ellipse rx="34" ry="12" fill="none" stroke="#7C3AED" stroke-width="2.5" transform="rotate(30)"/><ellipse rx="34" ry="12" fill="none" stroke="#7C3AED" stroke-width="2.5" transform="rotate(-30)"/><circle r="6" fill="#F472B6"/></g>
    <rect x="30" y="30" width="110" height="70" rx="6" fill="#F8FAFC" opacity=".9"/><path d="M44 80 Q70 40 90 70 T130 50" stroke="#E5484D" stroke-width="3" fill="none"/>`,
    grad('lab', '#E0F2FE', '#F1F5F9'));
  window.DECOR = {
    maths: [['la nuit magique', nuit], ['la forêt enchantée', foret], ['l\'arc-en-ciel des licornes', licornes], ['le château des nombres', chateau]],
    dictee: [['la ville au coucher du soleil', ville], ['la scène de concert', scene], ['la fête foraine', foire], ['la bibliothèque', biblio]],
    geo: [['l\'île au trésor', ile], ['le fond marin', fond], ['la montagne enneigée', neige], ['le désert et l\'oasis', desert]],
    science: [['le jardin', jardin], ['l\'espace', espace], ['la vallée des dinosaures', dinos], ['le laboratoire', labo]]
  };
  window.DECOR_BLANK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/></svg>';
})();
