/* Monstres Malins: the album backgrounds (décors), 4 per category, won in the ladder (D0..D3; D3 since 4.16).
   Each is [name, svg] drawn for viewBox 0 0 400 300 (the 4:3 album page).
   4.23 (Glums: "encore trop simplistes", then chose "bouger doucement"): every décor redrawn with depth
   (far, middle and near planes, light and shade) and many small things to find, and a few things that move
   slowly (stars, fish, wheels, leaves, snow) through the CSS animations in ANIM below. Nothing moves fast and
   nothing flashes, so the stickers she glues on stay the stars of the page; reduced motion stops everything.
   window.DECOR = {maths:[...], dictee:[...], geo:[...], science:[...]}; DECOR_BLANK = the white page she starts with.
   window.decorStill(svg) = the same drawing without movement (the small pictures in the décor list). */
(function () {
  const W = 400, H = 300;
  const ANIM = `<style>
.tw{animation:tw 2.8s ease-in-out infinite alternate}@keyframes tw{to{opacity:.2}}
.glo{animation:glo 3.5s ease-in-out infinite alternate}@keyframes glo{to{opacity:.4}}
.bob{animation:bob 4s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-6px)}}
.fly{animation:fly 7s ease-in-out infinite alternate}@keyframes fly{to{transform:translate(26px,-12px)}}
.sway{transform-box:fill-box;transform-origin:50% 100%;animation:sway 5s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.swayt{transform-box:fill-box;transform-origin:50% 0;animation:swayt 6s ease-in-out infinite alternate}@keyframes swayt{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
.spin{transform-box:fill-box;transform-origin:center;animation:spin 48s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.unspin{transform-box:fill-box;transform-origin:50% 0;animation:spin 48s linear infinite reverse}
.drift{animation:drift 34s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(34px)}}
.swimr{transform-box:fill-box;transform-origin:center;animation:swimr 22s linear infinite}@keyframes swimr{0%{transform:translateX(0)}48%{transform:translateX(80px)}50%{transform:translateX(80px) scaleX(-1)}98%{transform:translateX(0) scaleX(-1)}100%{transform:translateX(0)}}
.swiml{transform-box:fill-box;transform-origin:center;animation:swiml 22s linear infinite}@keyframes swiml{0%{transform:translateX(0)}48%{transform:translateX(-80px)}50%{transform:translateX(-80px) scaleX(-1)}98%{transform:translateX(0) scaleX(-1)}100%{transform:translateX(0)}}
.rise{animation:rise 6s linear infinite}@keyframes rise{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-150px);opacity:0}}
.puff{transform-box:fill-box;transform-origin:center;animation:puff 7s ease-out infinite}@keyframes puff{0%{transform:translate(0,0) scale(.5);opacity:0}20%{opacity:.8}100%{transform:translate(18px,-70px) scale(1.6);opacity:0}}
.fall{animation:fall 14s linear infinite}@keyframes fall{from{transform:translate(0,-30px)}to{transform:translate(18px,330px)}}
.shoot{animation:shoot 11s ease-in infinite}@keyframes shoot{0%,70%{transform:translate(0,0);opacity:0}72%{opacity:1}82%{transform:translate(-130px,65px);opacity:0}100%{opacity:0}}
.ride{animation:ride 26s ease-in-out infinite alternate}@keyframes ride{to{transform:translate(150px,-92px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;
  const svg = (body, defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${ANIM}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  // a = moving class, d = how far into its cycle it starts (seconds), t = its own duration
  const A = (a, d = 0, t) => ` class="${a}" style="animation-delay:-${(+d).toFixed(1)}s${t ? `;animation-duration:${t}s` : ''}"`;
  const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rg = (id, c, o = 1, o2 = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${o2}"/></radialGradient>`;
  const R = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const f1 = n => (+n).toFixed(1);
  // a soft line of hills through n points between y0 and y0 - amp, closed to the bottom of the page
  const ridge = (y0, amp, n, seed, fill, extra = '') => {
    const r = R(seed), p = [];
    for (let i = 0; i <= n; i++) p.push([i * W / n, y0 - r() * amp]);
    let d = `M-10 ${f1(p[0][1])} L0 ${f1(p[0][1])}`;
    for (let i = 0; i < n; i++) { const [x, y] = p[i], [x2, y2] = p[i + 1]; d += ` Q${f1(x + (x2 - x) / 2)} ${f1(Math.min(y, y2) - amp * .25)} ${f1(x2)} ${f1(y2)}`; }
    return `<path d="${d} L410 ${f1(p[n][1])} L410 310 L-10 310Z" fill="${fill}"${extra}/>`;
  };
  // a mountain range: peaks [[x, top]] on a base line, lit face then shaded face, snow caps if snow
  const peaks = (base, list, c, shade, snow) => list.map(([x, t, w = 90]) => `<path d="M${x - w} ${base} L${x} ${t} L${x + w} ${base}Z" fill="${c}"/><path d="M${x} ${t} L${x + w} ${base} L${x + w * .25} ${base}Z" fill="${shade}"/>${snow ? `<path d="M${x} ${t} L${f1(x - w * .32)} ${f1(t + (base - t) * .32)} L${f1(x - w * .14)} ${f1(t + (base - t) * .26)} L${f1(x - w * .02)} ${f1(t + (base - t) * .36)} L${f1(x + w * .12)} ${f1(t + (base - t) * .27)} L${f1(x + w * .32)} ${f1(t + (base - t) * .32)}Z" fill="${snow}"/>` : ''}`).join('');
  const star = (x, y, r, c, o = 1, cls = '') => `<path${cls} d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .28)} ${f1(y - r * .28)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .28)} ${f1(y + r * .28)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .28)} ${f1(y + r * .28)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .28)} ${f1(y - r * .28)}Z" fill="${c}" opacity="${o}"/>`;
  const sky = (n, seed, y1, c, tw = .35, rmax = 1.6) => { const r = R(seed); return rep(n, i => { const x = r() * W, y = r() * y1, s = .4 + r() * rmax, o = (.45 + r() * .55).toFixed(2); return r() < tw ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="${c}" opacity="${o}"${A('tw', r() * 6, (2 + r() * 3).toFixed(1))}/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="${c}" opacity="${o}"/>`; }); };
  const cloud = (x, y, s, c = '#fff', sh = '#DCE7F5', o = .95, cls = '') => `<g${cls}><g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="2" cy="4" rx="30" ry="10" fill="${sh}"/><ellipse cx="0" cy="0" rx="28" ry="12" fill="${c}"/><circle cx="-13" cy="-6" r="12" fill="${c}"/><circle cx="7" cy="-11" r="15" fill="${c}"/><circle cx="22" cy="-3" r="10" fill="${c}"/><ellipse cx="2" cy="-14" rx="6" ry="3" fill="#fff" opacity=".7"/></g></g>`;
  const bird = (x, y, s = 1, c = '#334155', d = 0) => `<g${A('fly', d, 9)}><path d="M${f1(x - 7 * s)} ${y} q${f1(3.5 * s)} ${f1(-4 * s)} ${f1(7 * s)} 0 q${f1(3.5 * s)} ${f1(-4 * s)} ${f1(7 * s)} 0" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const pine = (x, y, s, c = '#166534', snow, dark = '#0F4A2A') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-2" width="6" height="10" fill="#6B3F1D"/><path d="M0 -50 L-14 -26 L-8 -26 L-19 -10 L-11 -10 L-22 4 L22 4 L11 -10 L19 -10 L8 -26 L14 -26 Z" fill="${c}"/><path d="M0 -50 L14 -26 L8 -26 L19 -10 L11 -10 L22 4 L4 4Z" fill="${dark}" opacity=".45"/>${snow ? '<path d="M0 -50 L-7 -38 Q0 -35 7 -38 Z M-8 -26 L-12 -20 Q0 -17 12 -20 L8 -26 Z M-11 -10 L-16 -4 Q0 0 16 -4 L11 -10Z" fill="#fff"/>' : ''}</g>`;
  const palm = (x, y, s, flip, d = 0) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g${A('sway', d, 6)}><path d="M0 0 Q7 -40 2 -80" stroke="#8B5A2B" stroke-width="8" fill="none" stroke-linecap="round"/>${rep(7, i => `<path d="M${f1(1 + (i % 2) * 2)} ${-10 - i * 10} l6 -3" stroke="#6B4423" stroke-width="1.5"/>`)}<g fill="#22A05A"><path d="M2 -80 Q-30 -94 -48 -70 Q-26 -84 2 -78Z"/><path d="M2 -80 Q34 -98 52 -72 Q28 -86 2 -78Z"/><path d="M2 -80 Q-14 -106 -36 -106 Q-12 -98 2 -80Z"/><path d="M2 -80 Q22 -110 42 -102 Q18 -98 2 -80Z"/><path d="M2 -80 Q4 -60 -18 -46 Q-4 -66 2 -80Z"/><path d="M2 -80 Q14 -60 34 -52 Q12 -64 2 -80Z"/></g><g fill="#178A48"><path d="M2 -80 Q-30 -94 -48 -70 Q-30 -88 2 -80Z"/><path d="M2 -80 Q34 -98 52 -72 Q34 -92 2 -80Z"/></g><circle cx="-2" cy="-76" r="4.5" fill="#7C4A1E"/><circle cx="7" cy="-75" r="4.5" fill="#6B3F1D"/><circle cx="2" cy="-72" r="4.5" fill="#7C4A1E"/></g></g>`;
  const flower = (x, y, c, s = 1, d = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g${A('sway', d, 5)}><path d="M0 0 V18" stroke="#3F9142" stroke-width="2"/><path d="M0 12 q-7 -2 -8 -8 q6 0 8 8" fill="#4CAF50"/><g fill="${c}">${rep(5, i => `<circle cx="${f1(6 * Math.cos(i * 1.2566))}" cy="${f1(6 * Math.sin(i * 1.2566))}" r="4.5"/>`)}</g><circle r="3.5" fill="#FDE047"/></g></g>`;
  const fish = (x, y, s, c, c2, cls = '', d = 0) => `<g${cls ? A(cls, d, 18 + (d % 7)) : ''}><g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 Q0 -13 15 0 Q0 13 -14 0Z" fill="${c}"/><path d="M-13 0 L-25 -9 L-22 0 L-25 9Z" fill="${c}"/><path d="M-3 -9 Q1 0 -3 9" stroke="${c2}" stroke-width="3" fill="none"/><path d="M5 -10 Q8 0 5 10" stroke="${c2}" stroke-width="2.4" fill="none"/><path d="M-4 -10 L2 -15 L6 -9Z" fill="${c2}"/><circle cx="9" cy="-2" r="2.4" fill="#fff"/><circle cx="9.6" cy="-2" r="1.3" fill="#1F2937"/></g></g>`;
  const balloon = (x, y, c, d = 0) => `<g${A('bob', d, 5)}><path d="M${x} ${y + 18} q4 14 -2 30" stroke="#64748B" stroke-width="1" fill="none"/><ellipse cx="${x}" cy="${y}" rx="12" ry="15" fill="${c}"/><path d="M${x - 2} ${y + 15} l2 4 l2 -4z" fill="${c}"/><ellipse cx="${x - 4}" cy="${y - 6}" rx="3" ry="5" fill="#fff" opacity=".5"/></g>`;
  const mush = (x, y, s, c, glow) => `<g transform="translate(${x} ${y}) scale(${s})">${glow ? `<circle cx="0" cy="-14" r="24" fill="url(#${glow})"${A('glo', x % 5, 4)}/>` : ''}<path d="M-5 2 Q-6 -8 -4 -14 H4 Q6 -8 5 2Z" fill="#FEF3C7"/><path d="M-4 -14 H4 V-10 H-4Z" fill="#E7D7A8"/><path d="M-18 -12 Q0 -36 18 -12 Q0 -8 -18 -12Z" fill="${c}"/><path d="M-12 -16 Q-6 -28 4 -29" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/><circle cx="-7" cy="-20" r="3" fill="#fff"/><circle cx="5" cy="-24" r="2.5" fill="#fff"/><circle cx="11" cy="-16" r="2" fill="#fff"/></g>`;
  const fern = (x, y, s, c = '#15803D', flip, d = 0) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g${A('sway', d, 7)}><path d="M0 0 Q10 -40 40 -60" stroke="${c}" stroke-width="3" fill="none"/>${rep(8, i => { const t = (i + 1) / 9, px = 40 * t * t + 20 * t * (1 - t), py = -60 * t * t - 80 * t * (1 - t); return `<ellipse cx="${f1(px - 4)}" cy="${f1(py - 4)}" rx="${f1(10 - i * .7)}" ry="3.4" fill="${c}" transform="rotate(${-50 + i * 4} ${f1(px - 4)} ${f1(py - 4)})"/><ellipse cx="${f1(px + 5)}" cy="${f1(py + 4)}" rx="${f1(9 - i * .6)}" ry="3" fill="${c}" transform="rotate(${25 + i * 4} ${f1(px + 5)} ${f1(py + 4)})"/>`; })}</g></g>`;
  const tuft = (x, y, s, c) => `<path d="M${x - 6 * s} ${y} Q${x - 5 * s} ${y - 8 * s} ${x - 8 * s} ${y - 14 * s} Q${x - 2 * s} ${y - 8 * s} ${x} ${y - 16 * s} Q${x + 2 * s} ${y - 8 * s} ${x + 8 * s} ${y - 13 * s} Q${x + 4 * s} ${y - 7 * s} ${x + 6 * s} ${y}Z" fill="${c}"/>`;
  const butterfly = (x, y, c, s = 1, d = 0) => `<g${A('fly', d, 6)}><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-10 -12 -12 -2 Q-10 6 0 1Z M0 0 Q10 -12 12 -2 Q10 6 0 1Z" fill="${c}"/><path d="M0 1 Q-7 10 -2 9Z M0 1 Q7 10 2 9Z" fill="${c}" opacity=".8"/><circle cx="-7" cy="-3" r="1.8" fill="#fff" opacity=".8"/><circle cx="7" cy="-3" r="1.8" fill="#fff" opacity=".8"/><path d="M0 -4 V8" stroke="#1F2937" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -4 l-3 -5 M0 -4 l3 -5" stroke="#1F2937" stroke-width=".8"/></g></g>`;
  const firefly = (x, y, d) => `<g${A('fly', d, 6 + (d % 4))}><circle cx="${x}" cy="${y}" r="7" fill="url(#ff)"${A('glo', d, 2.4)}/><circle cx="${x}" cy="${y}" r="1.6" fill="#FFF7C2"/></g>`;
  const note = (x, y, c, s = 1, d = 0, two) => `<g${A('bob', d, 3.5)}><g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${two ? '<ellipse cx="-2" cy="12" rx="5" ry="3.6" transform="rotate(-20 -2 12)"/><ellipse cx="14" cy="8" rx="5" ry="3.6" transform="rotate(-20 14 8)"/><path d="M2 12 V-6 L18 -10 V8 H16 V-6 L4 -3 V12Z"/>' : '<ellipse cx="0" cy="12" rx="5.4" ry="4" transform="rotate(-20 0 12)"/><path d="M4 11 V-8 Q12 -4 12 4 Q10 -1 6 -2 V11Z"/>'}</g></g>`;
  const window_ = (x, y, w, h, lit, d) => lit ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#FFE08A"${A('glo', d, 5 + (d % 5))}/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#3B3363" opacity=".55"/>`;

  /* ---------- maths: magic ---------- */
  const nuit = (() => {
    const r = R(11);
    return svg(`<rect width="400" height="300" fill="url(#sky)"/>
    <ellipse cx="190" cy="80" rx="280" ry="34" fill="url(#mw)" transform="rotate(-16 190 80)"/>
    ${sky(90, 3, 210, '#FFF8DC', .35, 1.4)}
    ${star(70, 40, 5, '#FFF3B0', .9, A('tw', 1, 3))}${star(150, 22, 4, '#FFF3B0', .8, A('tw', 2, 4))}${star(240, 54, 3.5, '#fff', .9, A('tw', 0, 2.5))}${star(370, 130, 4, '#FFF3B0', .9, A('tw', 3, 3.5))}
    <g${A('shoot', 0)}><path d="M120 30 L190 -5" stroke="url(#tail)" stroke-width="2.4" stroke-linecap="round"/><circle cx="120" cy="30" r="2.6" fill="#fff"/></g>
    <circle cx="322" cy="60" r="62" fill="url(#mg)"${A('glo', 0, 6)}/>
    <g mask="url(#cm)"><circle cx="322" cy="60" r="27" fill="#FFF4C7"/><circle cx="312" cy="66" r="4" fill="#F2E3A6"/><circle cx="318" cy="50" r="2.6" fill="#F2E3A6"/><circle cx="305" cy="54" r="2" fill="#F2E3A6"/></g>
    ${peaks(214, [[40, 128, 80], [130, 146, 70], [330, 120, 90], [400, 140, 60]], '#3D2C86', '#33246F')}
    ${ridge(222, 22, 6, 5, '#2C1F6A')}
    <g transform="translate(250 0)">
      <rect x="-40" y="140" width="80" height="80" fill="#4E3BA3"/><rect x="0" y="140" width="40" height="80" fill="#42308F"/>
      ${rep(7, i => `<rect x="${-40 + i * 12}" y="133" width="7" height="8" fill="#4E3BA3"/>`)}
      <rect x="-62" y="104" width="26" height="116" fill="#5A46B5"/><rect x="-49" y="104" width="13" height="116" fill="#4A389C"/>
      <rect x="36" y="114" width="24" height="106" fill="#5A46B5"/><rect x="48" y="114" width="12" height="106" fill="#4A389C"/>
      <rect x="-13" y="72" width="26" height="70" fill="#5A46B5"/><rect x="0" y="72" width="13" height="70" fill="#4A389C"/>
      <path d="M-66 104 L-49 62 L-32 104Z" fill="#8B5CF6"/><path d="M-49 62 L-32 104 L-46 104Z" fill="#6D28D9"/>
      <path d="M32 114 L48 76 L64 114Z" fill="#8B5CF6"/><path d="M48 76 L64 114 L51 114Z" fill="#6D28D9"/>
      <path d="M-17 72 L0 24 L17 72Z" fill="#A78BFA"/><path d="M0 24 L17 72 L3 72Z" fill="#7C3AED"/>
      ${rep(4, i => `<circle cx="${-14 + i * 10}" cy="${66 - i * 10 + (i > 1 ? (i - 1) * 6 : 0)}" r="1.6" fill="#FDE68A"/>`)}
      <path d="M0 24 V10" stroke="#FDE68A" stroke-width="2"/><g${A('swayt', 0, 3)}><path d="M0 10 L16 15 L0 20Z" fill="#F472B6"/></g>
      <path d="M-49 62 V52" stroke="#FDE68A" stroke-width="1.6"/><g${A('swayt', 1, 3)}><path d="M-49 52 L-38 56 L-49 60Z" fill="#38BDF8"/></g>
      ${[[-55, 124], [-55, 160], [42, 134], [42, 170], [-6, 90], [-6, 112]].map(([x, y], i) => `<circle cx="${x + 6}" cy="${y + 7}" r="13" fill="url(#wg)"${A('glo', i, 4 + i % 3)}/><rect x="${x}" y="${y}" width="12" height="16" rx="6" fill="#FFE59A"/><path d="M${x + 6} ${y} V${y + 16} M${x} ${y + 8} H${x + 12}" stroke="#7C5BD1" stroke-width="1"/>`).join('')}
      <path d="M-14 220 V196 Q0 180 14 196 V220Z" fill="#2A1C5C"/><path d="M-10 220 V198 Q0 186 10 198 V220Z" fill="#FFD36E" opacity=".85"/>
      <path d="M17 -2 q-30 40 -12 70" stroke="#FDE68A" stroke-width="1.4" fill="none" stroke-dasharray="1 5" stroke-linecap="round"${A('tw', 0, 2)}/>
    </g>
    ${[['1', 60, 92, 22, 0], ['2', 108, 68, 18, 1.4], ['+', 176, 104, 20, 2.1], ['3', 362, 176, 20, .7], ['=', 340, 112, 18, 2.6], ['7', 30, 150, 16, 1.9], ['×', 212, 30, 15, 3.2]].map(([t, x, y, s, d]) => `<g${A('bob', d, 4)}><text x="${x}" y="${y}" font-family="Trebuchet MS,Arial Rounded MT Bold,sans-serif" font-weight="800" font-size="${s}" fill="#FDE68A" opacity=".85" text-anchor="middle">${t}</text><circle cx="${x}" cy="${y - s * .35}" r="${s * .9}" fill="url(#wg)" opacity=".5"/></g>`).join('')}
    ${ridge(250, 16, 5, 9, '#1F1550')}
    ${pine(14, 248, 1.4, '#170F3F', 0, '#0E0930')}${pine(42, 256, 1.1, '#170F3F', 0, '#0E0930')}${pine(384, 252, 1.5, '#170F3F', 0, '#0E0930')}${pine(358, 260, 1, '#170F3F', 0, '#0E0930')}
    <path d="M0 300 V272 Q80 258 170 270 T320 266 T400 270 V300Z" fill="#140C38"/>
    ${mush(92, 276, .9, '#22D3EE', 'mgl')}${mush(112, 282, .6, '#F472B6', 'mgl')}${mush(300, 280, .8, '#A78BFA', 'mgl')}${mush(322, 286, .55, '#22D3EE', 'mgl')}
    <path d="M0 196 Q34 192 62 200" stroke="#2A1A12" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 196 q10 -8 18 -6" stroke="#2A1A12" stroke-width="3" fill="none"/>
    <g transform="translate(36 180)"><g${A('bob', 1, 5)}><ellipse cx="0" cy="0" rx="12" ry="15" fill="#7A5A44"/><ellipse cx="0" cy="4" rx="8" ry="10" fill="#C9A27E"/>${rep(3, i => `<path d="M${-5 + i * 4} ${2 + i % 2 * 4} q2 2 4 0" stroke="#8C6A4F" stroke-width="1" fill="none"/>`)}<path d="M-11 -10 L-9 -20 L-4 -12Z M11 -10 L9 -20 L4 -12Z" fill="#7A5A44"/><circle cx="-5" cy="-6" r="5" fill="#FFE27A"/><circle cx="5" cy="-6" r="5" fill="#FFE27A"/><circle cx="-5" cy="-6" r="2.4" fill="#1F1235"/><circle cx="5" cy="-6" r="2.4" fill="#1F1235"/><circle cx="-4" cy="-7" r=".8" fill="#fff"/><circle cx="6" cy="-7" r=".8" fill="#fff"/><path d="M-2 -1 L0 3 L2 -1Z" fill="#F59E0B"/><path d="M-4 14 l-2 3 M0 15 v3 M4 14 l2 3" stroke="#F59E0B" stroke-width="1.4"/></g></g>
    ${rep(10, i => firefly(Math.round(20 + r() * 360), Math.round(200 + r() * 70), i * .9))}`,
      lg('sky', ['#0A0F2E', '#231A63', '#5B3596', '#8A4FB0']) + rg('mw', '#E9D5FF', .28) + rg('mg', '#FFF2B3', .55) + rg('wg', '#FFE08A', .7) + rg('mgl', '#B4F5FF', .6) + rg('ff', '#FFF3A0', .9)
      + lg('tail', ['#ffffff', 'rgba(255,255,255,0)'], 1, 0) + '<mask id="cm"><rect width="400" height="300" fill="#fff"/><circle cx="334" cy="52" r="25" fill="#000"/></mask>');
  })();

  const foret = (() => {
    const r = R(21);
    return svg(`<rect width="400" height="300" fill="url(#fs)"/>
    <g opacity=".5"${A('glo', 0, 7)}><path d="M260 -10 L330 -10 L200 300 L120 300Z" fill="url(#ray)"/><path d="M350 -10 L390 -10 L300 300 L250 300Z" fill="url(#ray)"/><path d="M180 -10 L210 -10 L90 300 L50 300Z" fill="url(#ray)"/></g>
    ${rep(12, i => `<rect x="${i * 36 + 4}" y="70" width="7" height="150" fill="#8DBE98"/>`)}
    ${ridge(110, 40, 14, 4, '#A9D8B2')}
    ${rep(8, i => { const x = 14 + i * 54 + (i % 2) * 10, c = ['#2F8F4E', '#3A9D5A', '#28804A'][i % 3]; return `<g transform="translate(${x} 0)"><path d="M-7 280 L-6 90 L6 90 L8 280Z" fill="#6E4B30"/><path d="M0 90 L6 90 L8 280 L2 280Z" fill="#5A3B24"/><path d="M-2 140 q-14 -10 -20 -24 M2 170 q12 -8 20 -22" stroke="#6E4B30" stroke-width="4" fill="none"/><circle cx="0" cy="70" r="44" fill="${c}"/><circle cx="-28" cy="96" r="26" fill="${c}"/><circle cx="28" cy="92" r="28" fill="${c}"/><circle cx="-12" cy="52" r="18" fill="#5CC27A" opacity=".55"/><circle cx="20" cy="76" r="12" fill="#5CC27A" opacity=".4"/><circle cx="18" cy="104" r="16" fill="#1F6E3B" opacity=".45"/></g>`; })}
    ${ridge(228, 14, 6, 8, '#6DBA5A')}
    <path d="M150 300 Q190 270 176 250 Q168 236 196 226 Q214 222 226 226 Q206 236 214 252 Q228 276 262 300Z" fill="#E8D3A2"/><path d="M176 250 Q168 236 196 226" stroke="#CDB27C" stroke-width="2" fill="none"/>
    ${[[188, 278, 6], [214, 262, 5], [196, 244, 4], [230, 290, 6], [208, 236, 3]].map(([x, y, s]) => `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * .6}" fill="#B9A27A"/>`).join('')}
    <path d="M0 300 V250 Q60 240 140 256 L150 300Z M262 300 Q300 250 400 246 V300Z" fill="#4E9A3E"/>
    ${rep(14, i => tuft(Math.round(r() * 400), Math.round(262 + r() * 36), .8 + r() * .5, ['#3E8A36', '#5DAE4A'][i % 2]))}
    <path d="M0 0 H34 Q30 120 38 220 Q46 262 70 276 L0 290Z" fill="#7A5236"/><path d="M0 0 H16 Q14 130 22 260 L0 270Z" fill="#5E3E27"/>
    ${rep(6, i => `<path d="M${8 + (i % 3) * 7} ${20 + i * 38} q4 12 0 24" stroke="#4E321F" stroke-width="1.6" fill="none"/>`)}
    <path d="M30 150 Q38 138 42 150 Q46 170 30 172Z" fill="#7FBF4D" opacity=".8"/><path d="M0 0 H40 Q42 20 32 30 Q20 18 0 22Z" fill="#3A8F4A"/>
    <g transform="translate(22 254)"><path d="M-12 0 V-22 Q0 -36 12 -22 V0Z" fill="#C2410C"/><path d="M-12 0 V-22 Q0 -36 12 -22 V0" stroke="#7C2D12" stroke-width="2" fill="none"/><path d="M0 -30 V0 M-11 -14 H11" stroke="#9A3412" stroke-width="1"/><circle cx="7" cy="-12" r="1.6" fill="#FDE047"/><circle cx="0" cy="-42" r="5" fill="#FFE08A"${A('glo', 1, 3)}/><path d="M-5 -42 H5 M0 -47 V-37" stroke="#7A5236" stroke-width="1.2"/><rect x="-16" y="0" width="32" height="4" rx="2" fill="#A8A29E"/></g>
    <path d="M400 0 H372 Q378 140 366 240 Q360 270 340 282 L400 292Z" fill="#7A5236"/><path d="M400 0 H388 Q390 150 384 270 L400 274Z" fill="#5E3E27"/>
    ${rep(5, i => `<g transform="translate(${372 + (i % 3) * 6} 0)"><g${A('swayt', i, 6 + i)}><path d="M0 0 Q${i % 2 ? 6 : -6} ${40 + i * 16} 0 ${70 + i * 22}" stroke="#4F9A3C" stroke-width="2" fill="none"/>${rep(5, k => `<ellipse cx="${k % 2 ? 3 : -3}" cy="${14 + k * (12 + i * 3)}" rx="4" ry="2.2" fill="#5DAE4A"/>`)}</g></g>`)}
    <path d="M0 0 H400 V20 Q340 40 300 16 Q250 36 200 14 Q150 34 100 12 Q60 30 0 18Z" fill="#256D3C" opacity=".85"/>
    ${mush(70, 270, 1.1, '#E11D48')}${mush(96, 280, .75, '#A855F7')}${mush(318, 272, 1.2, '#E11D48')}${mush(344, 282, .7, '#F59E0B')}${mush(132, 262, .5, '#E11D48')}
    ${flower(130, 276, '#F9A8D4', .8, 1)}${flower(286, 282, '#C4B5FD', .8, 2)}${flower(250, 268, '#FDE047', .6, 3)}${flower(110, 262, '#93C5FD', .6, 4)}
    ${fern(40, 300, 1, '#2E7D32', 0, 1)}${fern(360, 300, 1.1, '#2E7D32', 1, 2)}
    <g transform="translate(276 248)"><ellipse cx="0" cy="0" rx="12" ry="9" fill="#E7E2DA"/><circle cx="-10" cy="-8" r="7" fill="#EEE9E1"/><g${A('swayt', 0, 4)}><ellipse cx="-12" cy="-20" rx="2.5" ry="8" fill="#EEE9E1"/></g><ellipse cx="-7" cy="-20" rx="2.5" ry="8" fill="#EEE9E1"/><ellipse cx="-7" cy="-20" rx="1.2" ry="5.5" fill="#F9A8D4"/><circle cx="-13" cy="-9" r="1.3" fill="#1F2937"/><circle cx="-16" cy="-6" r="1.2" fill="#F472B6"/><circle cx="11" cy="-2" r="4" fill="#fff"/></g>
    ${butterfly(120, 180, '#F472B6', 1, 0)}${butterfly(300, 160, '#60A5FA', .8, 2)}${butterfly(230, 120, '#FBBF24', .7, 4)}
    ${rep(16, i => `<g${A('tw', i * .7, 2 + (i % 3))}>${star(Math.round(60 + r() * 290), Math.round(110 + r() * 150), 2 + r() * 2, '#FFF7C2', .95)}</g>`)}`,
      lg('fs', ['#E3F8E8', '#B8E7C1', '#8FD08A']) + lg('ray', ['rgba(255,255,230,.9)', 'rgba(255,255,230,0)']));
  })();

  const licornes = (() => {
    const r = R(31), rb = ['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#818CF8', '#C084FC'];
    const unicorn = (x, y, s, flip, d) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g${A('bob', d, 3)}>
      <path d="M26 -6 Q48 -10 46 10 Q40 4 34 4" fill="none" stroke="#F472B6" stroke-width="6" stroke-linecap="round"/><path d="M26 -2 Q44 0 42 18" fill="none" stroke="#A78BFA" stroke-width="4" stroke-linecap="round"/>
      <rect x="-20" y="2" width="7" height="24" rx="3.5" fill="#F3EEFA"/><rect x="14" y="2" width="7" height="24" rx="3.5" fill="#F3EEFA"/>
      <ellipse cx="0" cy="0" rx="30" ry="16" fill="#fff"/><rect x="-12" y="4" width="7" height="24" rx="3.5" fill="#fff"/><rect x="20" y="4" width="7" height="24" rx="3.5" fill="#fff"/>
      <path d="M-14 26 h9 M18 26 h9" stroke="#C4B5FD" stroke-width="4" stroke-linecap="round"/>
      <path d="M-22 -6 L-34 -32 L-22 -36 L-12 -10Z" fill="#fff"/><ellipse cx="-38" cy="-36" rx="14" ry="10" fill="#fff" transform="rotate(-20 -38 -36)"/>
      <path d="M-34 -44 L-30 -64 L-27 -45Z" fill="#FCD34D"/><path d="M-33 -50 l5 -2 M-32 -56 l4 -1.5" stroke="#F59E0B" stroke-width="1"/>
      <path d="M-24 -46 Q-12 -40 -16 -26 Q-8 -24 -12 -12 Q-2 -14 -4 -2" fill="none" stroke="#F472B6" stroke-width="7" stroke-linecap="round"/><path d="M-26 -42 Q-18 -34 -22 -24" fill="none" stroke="#FCD34D" stroke-width="5" stroke-linecap="round"/><path d="M-20 -30 Q-12 -22 -14 -14" fill="none" stroke="#818CF8" stroke-width="4" stroke-linecap="round"/>
      <path d="M-42 -38 q3 2 6 0" stroke="#1F2937" stroke-width="1.6" fill="none"/><circle cx="-46" cy="-30" r="3" fill="#FBCFE8"/><path d="M-28 -44 l4 -6 l2 7" fill="#fff"/></g></g>`;
    return svg(`<rect width="400" height="300" fill="url(#ls)"/>
    <g transform="translate(56 50)"><g${A('spin', 0, 60)}>${rep(12, i => `<path d="M0 -30 L5 -56 L-5 -56Z" fill="#FFE9A0" opacity=".7" transform="rotate(${i * 30})"/>`)}</g><circle r="26" fill="#FFE57A"/><circle r="20" fill="#FFF1A8"/></g>
    ${rep(7, i => `<path d="M${10 + i * 11} 262 A${190 - i * 11} ${172 - i * 10} 0 0 1 ${390 - i * 11} 262" stroke="${rb[i]}" stroke-width="12" fill="none"/>`)}
    <path d="M22 262 A178 162 0 0 1 378 262" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>
    <g transform="translate(316 86)"><g${A('bob', 0, 6)}>${cloud(0, 16, 1.5, '#fff', '#EBDDF7')}<rect x="-16" y="-20" width="32" height="26" fill="#FBCFE8"/><rect x="-24" y="-30" width="12" height="36" fill="#F9A8D4"/><rect x="12" y="-30" width="12" height="36" fill="#F9A8D4"/><path d="M-26 -30 L-18 -46 L-10 -30Z M10 -30 L18 -46 L26 -30Z" fill="#C084FC"/><rect x="-6" y="-34" width="12" height="16" fill="#FBCFE8"/><path d="M-8 -34 L0 -52 L8 -34Z" fill="#A78BFA"/><path d="M0 -52 V-60" stroke="#F59E0B" stroke-width="1.4"/><path d="M0 -60 L7 -57 L0 -54Z" fill="#F472B6"/><path d="M-4 6 V-4 Q0 -9 4 -4 V6Z" fill="#C084FC"/><circle cx="-18" cy="-18" r="2.4" fill="#FFF7C2"/><circle cx="18" cy="-18" r="2.4" fill="#FFF7C2"/></g></g>
    ${cloud(120, 54, 1.1, '#fff', '#EBDDF7', .95, A('drift', 0, 40))}${cloud(226, 30, .8, '#fff', '#EBDDF7', .9, A('drift', 12, 34))}
    ${rep(22, i => `<g${A('tw', i * .5, 2.5 + i % 3)}>${star(Math.round(r() * 400), Math.round(r() * 170), 2 + r() * 3, i % 3 ? '#fff' : '#FDE68A', .95)}</g>`)}
    ${ridge(236, 26, 4, 3, '#C7F0DB')}
    ${ridge(256, 20, 3, 7, '#F9C6E0')}
    ${[[40, 236, '#F472B6'], [150, 246, '#A78BFA'], [290, 238, '#38BDF8'], [366, 248, '#FB923C']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><g${A('sway', i, 5)}><rect x="-1.5" y="-4" width="3" height="26" fill="#fff"/><circle cy="-12" r="11" fill="${c}"/><path d="M0 -12 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -4 -4" fill="none" stroke="#fff" stroke-width="2"/></g></g>`).join('')}
    ${unicorn(116, 226, .8, 0, 0)}${unicorn(262, 240, .55, 1, 1.5)}
    <path d="M0 300 V268 Q100 252 200 266 T400 262 V300Z" fill="#FFF0F7"/>
    ${rep(18, i => `<circle cx="${Math.round(r() * 400)}" cy="${Math.round(272 + r() * 26)}" r="${f1(2 + r() * 2)}" fill="${['#F9A8D4', '#C4B5FD', '#FDE68A', '#99F6E4'][i % 4]}"/>`)}
    ${cloud(30, 272, 1.7, '#fff', '#EBDDF7', 1)}${cloud(370, 268, 1.9, '#fff', '#EBDDF7', 1)}
    ${balloon(196, 150, '#F472B6', 0)}${balloon(214, 160, '#A78BFA', 1.4)}${balloon(206, 138, '#FDE047', 2.6)}
    ${rep(6, i => `<g${A('bob', i, 4)}><path transform="translate(${Math.round(30 + r() * 340)} ${Math.round(110 + r() * 100)}) scale(.7)" d="M0 4 C-8 -4 -12 4 0 12 C12 4 8 -4 0 4Z" fill="#F472B6" opacity=".75"/></g>`)}`,
      lg('ls', ['#BFE3FF', '#E8DBFF', '#FBD3EC', '#FFE9F3']));
  })();

  const chateau = (() => {
    const r = R(41);
    return svg(`<rect width="400" height="300" fill="url(#cs)"/>
    ${cloud(60, 50, 1.2, '#fff', '#D6EBFA', .95, A('drift', 0, 38))}${cloud(320, 36, 1, '#fff', '#D6EBFA', .95, A('drift', 9, 44))}${cloud(196, 70, .7, '#fff', '#D6EBFA', .8, A('drift', 20, 30))}
    ${bird(110, 90, 1, '#475569', 0)}${bird(126, 98, .8, '#475569', 2)}${bird(290, 86, .9, '#475569', 4)}
    ${ridge(200, 30, 5, 2, '#A7D7C5')}${ridge(222, 24, 6, 6, '#7CC47F')}
    <path d="M0 300 V236 Q120 222 200 232 T400 230 V300Z" fill="#5DAE4A"/>
    <path d="M60 252 Q200 240 340 252 Q200 266 60 252Z" fill="#60A5FA"/><path d="M80 250 q20 -3 40 0 M180 246 q20 -3 40 0 M270 250 q20 -3 40 0" stroke="#DBEAFE" stroke-width="1.6" fill="none"${A('tw', 0, 3)}/>
    <g transform="translate(200 0)">
      <rect x="-70" y="150" width="140" height="96" fill="#EADFC9"/><rect x="10" y="150" width="60" height="96" fill="#D9CAAE"/>
      ${rep(6, k => rep(10, i => `<rect x="${-70 + i * 14 + (k % 2) * 7}" y="${152 + k * 15}" width="13" height="14" fill="none" stroke="#CDBB98" stroke-width=".8"/>`))}
      ${rep(10, i => `<rect x="${-70 + i * 14}" y="141" width="9" height="10" fill="#EADFC9"/>`)}
      ${[[-100, 104, 34, '1', '#3B82F6'], [66, 112, 34, '2', '#EC4899']].map(([x, y, w, n, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${246 - y}" fill="#EFE5D2"/><rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${246 - y}" fill="#DCCDB2"/><path d="M${x - 6} ${y} L${x + w / 2} ${y - 46} L${x + w + 6} ${y}Z" fill="${c}"/><path d="M${x + w / 2} ${y - 46} L${x + w + 6} ${y} L${x + w / 2 + 4} ${y}Z" fill="#000" opacity=".18"/><circle cx="${x + w / 2}" cy="${y + 26}" r="11" fill="#FFF8E7" stroke="${c}" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 32}" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="16" fill="${c}" text-anchor="middle">${n}</text><rect x="${x + 11}" y="${y + 50}" width="12" height="18" rx="6" fill="#4B5563"/><path d="M${x + w / 2} ${y - 46} V${y - 60}" stroke="#78350F" stroke-width="2"/>`).join('')}
      <g transform="translate(-83 44)"><g${A('swayt', 0, 3)}><path d="M0 0 H20 L14 7 L20 14 H0Z" fill="#FACC15"/><text x="8" y="11" font-family="sans-serif" font-weight="800" font-size="11" fill="#B45309" text-anchor="middle">+</text></g></g>
      <g transform="translate(83 52)"><g${A('swayt', 1.5, 3)}><path d="M0 0 H20 L14 7 L20 14 H0Z" fill="#22C55E"/><text x="8" y="11" font-family="sans-serif" font-weight="800" font-size="11" fill="#14532D" text-anchor="middle">×</text></g></g>
      <rect x="-24" y="76" width="48" height="76" fill="#EFE5D2"/><rect x="0" y="76" width="24" height="76" fill="#DCCDB2"/>
      <path d="M-30 76 L0 22 L30 76Z" fill="#8B5CF6"/><path d="M0 22 L30 76 L4 76Z" fill="#000" opacity=".18"/><path d="M0 22 V8" stroke="#78350F" stroke-width="2"/><g transform="translate(0 8)"><g${A('swayt', .7, 3)}><path d="M0 0 H22 L16 7 L22 14 H0Z" fill="#F97316"/><text x="9" y="11" font-family="sans-serif" font-weight="800" font-size="11" fill="#7C2D12" text-anchor="middle">=</text></g></g>
      <circle cx="0" cy="104" r="17" fill="#FFFBEB" stroke="#B45309" stroke-width="3"/>${rep(12, i => `<circle cx="${f1(13 * Math.sin(i * Math.PI / 6))}" cy="${f1(104 - 13 * Math.cos(i * Math.PI / 6))}" r="${i % 3 ? .9 : 1.6}" fill="#78350F"/>`)}<path d="M0 104 V94 M0 104 L7 108" stroke="#1F2937" stroke-width="2" stroke-linecap="round"/>
      <path d="M-24 246 V200 Q0 176 24 200 V246Z" fill="#7C4A1E"/><path d="M-16 246 V204 Q0 188 16 204 V246Z" fill="#9A6531"/>${rep(4, i => `<path d="M${-12 + i * 8} 196 V246" stroke="#7C4A1E" stroke-width="1"/>`)}
      <path d="M-24 196 Q0 178 24 196" stroke="#A8A29E" stroke-width="3" fill="none"/>
      <path d="M-36 180 Q0 168 36 180 L32 190 Q0 180 -32 190Z" fill="#EF4444"/><text x="0" y="186" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="9" fill="#fff" text-anchor="middle">1 2 3</text>
      ${[[-56, 168], [-56, 206], [40, 168], [40, 206]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="20" rx="7" fill="#4B5563"/><rect x="${x + 2}" y="${y + 3}" width="10" height="15" rx="5" fill="#93C5FD"/>`).join('')}
      <path d="M-18 246 L-30 276 H30 L18 246Z" fill="#A16207"/>${rep(5, i => `<path d="M${-20 - i * 2.4} ${252 + i * 5} H${20 + i * 2.4}" stroke="#78350F" stroke-width="1"/>`)}
    </g>
    <path d="M150 300 Q180 286 170 276 H230 Q220 286 250 300Z" fill="#E8D3A2"/>
    ${[[164, 290, '1', '#F87171'], [188, 281, '2', '#FB923C'], [212, 281, '3', '#FACC15'], [236, 290, '4', '#4ADE80']].map(([x, y, n, c]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${c}"/><text x="${x}" y="${y + 4}" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="10" fill="#fff" text-anchor="middle">${n}</text>`).join('')}
    ${[[22, 220], [80, 214], [330, 214], [384, 222]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g${A('sway', i, 6)}><rect x="-3" y="0" width="6" height="22" fill="#7C4A1E"/><circle cx="0" cy="-8" r="16" fill="#3F9142"/><circle cx="-6" cy="-14" r="8" fill="#5DBB63"/>${rep(3, k => `<circle cx="${-8 + k * 8}" cy="${-4 + (k % 2) * -8}" r="2.6" fill="#EF4444"/>`)}</g></g>`).join('')}
    <g transform="translate(0 268)">${rep(2, s => `<g transform="translate(${s ? 290 : 0} 0)"><rect x="0" y="0" width="110" height="5" rx="2" fill="#92400E"/><rect x="0" y="26" width="110" height="5" rx="2" fill="#92400E"/>${rep(3, k => `<path d="M0 ${8 + k * 7} H110" stroke="#78350F" stroke-width="1.4"/>${rep(10, i => `<circle cx="${8 + i * 10 + (i > 4 ? 6 : 0) - k * 3 * (s ? -1 : 1)}" cy="${8 + k * 7}" r="3.3" fill="${['#EF4444', '#FACC15', '#3B82F6'][k]}"/>`)}`)}<rect x="${s ? 104 : 0}" y="0" width="6" height="32" rx="2" fill="#92400E"/></g>`)}</g>
    ${flower(130, 278, '#F472B6', .7, 1)}${flower(270, 282, '#FDE047', .7, 2)}`,
      lg('cs', ['#7CC8F8', '#B8E2FB', '#E6F6FF']));
  })();

  /* ---------- dictée: the city, the stage, the fair, the library ---------- */
  const ville = (() => {
    const r = R(51);
    const bld = [[0, 112, 48, '#FB7185', 'BOULANGERIE'], [50, 140, 44, '#F59E0B'], [96, 96, 58, '#818CF8', 'LIVRES'], [156, 150, 42, '#34D399'], [200, 120, 54, '#F472B6', 'CAFÉ'], [256, 162, 42, '#FBBF24'], [300, 104, 52, '#60A5FA', 'ÉCOLE'], [354, 134, 50, '#F87171']];
    return svg(`<rect width="400" height="300" fill="url(#vs)"/>
    <circle cx="292" cy="182" r="90" fill="url(#sg)"/><circle cx="292" cy="182" r="40" fill="#FFD9A0"/><circle cx="292" cy="182" r="34" fill="#FFE7B8"/>
    ${[[60, 54, 70], [220, 40, 90], [330, 80, 60], [120, 100, 50]].map(([x, y, w], i) => `<g${A('drift', i * 7, 40)}><rect x="${x}" y="${y}" width="${w}" height="7" rx="3.5" fill="#FDBA9A" opacity=".8"/><rect x="${x + 14}" y="${y - 6}" width="${w * .6}" height="7" rx="3.5" fill="#FECDD3" opacity=".8"/></g>`).join('')}
    <g transform="translate(70 96)"><g${A('bob', 0, 6)}><path d="M-12 0 Q-14 -22 0 -24 Q14 -22 12 0 L5 10 H-5Z" fill="#F43F5E"/><path d="M-4 -23 Q-6 -10 -5 10 M4 -23 Q6 -10 5 10" stroke="#FDE047" stroke-width="3" fill="none"/><path d="M-5 10 L-3 16 H3 L5 10" stroke="#7C2D12" stroke-width=".8" fill="none"/><rect x="-3.5" y="16" width="7" height="5" fill="#92400E"/></g></g>
    ${bird(150, 66, 1, '#7C3A5A', 0)}${bird(170, 76, .8, '#7C3A5A', 2)}${bird(190, 62, .9, '#7C3A5A', 4)}
    <g fill="#B76E9F" opacity=".55">${rep(12, i => { const x = i * 34 - 4, h = 60 + ((i * 41) % 70); return `<rect x="${x}" y="${232 - h}" width="30" height="${h}"/>${i % 4 === 1 ? `<path d="M${x + 15} ${232 - h} V${212 - h}" stroke="#B76E9F" stroke-width="2"/>` : ''}`; })}<path d="M232 120 L240 58 L248 120Z M236 90 H244"/></g>
    ${bld.map(([x, h, w, c, sign], b) => { const top = 250 - h, cols = Math.floor((w - 8) / 12); return `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w - 8}" y="${top}" width="8" height="${h}" fill="#000" opacity=".12"/>
      ${b % 3 === 0 ? `<path d="M${x - 3} ${top} L${x + w / 2} ${top - 18} L${x + w + 3} ${top}Z" fill="#7C2D12" opacity=".85"/>` : `<rect x="${x - 2}" y="${top - 5}" width="${w + 4}" height="6" fill="#000" opacity=".22"/>`}
      ${b === 3 ? `<g transform="translate(${x + 20} ${top - 22})"><rect x="-8" y="0" width="16" height="16" rx="3" fill="#92400E"/><path d="M-6 16 L-8 22 M6 16 L8 22" stroke="#4B2E12" stroke-width="2"/></g>` : ''}
      ${b === 5 ? `<rect x="${x + 26}" y="${top - 14}" width="6" height="14" fill="#9A3412"/><circle cx="${x + 29}" cy="${top - 20}" r="4" fill="#E5E7EB"${A('puff', 0)}/><circle cx="${x + 29}" cy="${top - 20}" r="4" fill="#E5E7EB"${A('puff', 3.5)}/>` : ''}
      ${rep(Math.floor((h - 44) / 18), k => rep(cols, i => window_(x + 6 + i * 12, top + 10 + k * 18, 7, 10, (b * 7 + k * 3 + i * 5) % 4 === 0, (b + k + i) % 6)))}
      ${b % 2 ? `<rect x="${x + 4}" y="${top + 30}" width="${w - 12}" height="3" fill="#fff" opacity=".7"/>${rep(cols, i => `<circle cx="${x + 9 + i * 12}" cy="${top + 29}" r="2.4" fill="${['#EF4444', '#FDE047', '#F472B6'][i % 3]}"/>`)}` : ''}
      ${sign ? `<path d="M${x + 1} ${226} H${x + w - 1} L${x + w - 4} ${236} H${x + 4}Z" fill="#fff"/>${rep(Math.floor(w / 8), i => `<path d="M${x + 4 + i * 8} 226 h4 l-1 10 h-4Z" fill="${c}" opacity=".9"/>`)}<rect x="${x + 3}" y="214" width="${w - 6}" height="11" rx="2" fill="#1E293B"/><text x="${x + w / 2}" y="222.5" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="${sign.length > 7 ? 5.6 : 7}" fill="#FDE68A" text-anchor="middle">${sign}</text><rect x="${x + 6}" y="238" width="${w * .4}" height="12" fill="#FFE7A8" opacity=".9"/><rect x="${x + w * .6}" y="236" width="${w * .28}" height="14" fill="#7C2D12"/>` : `<rect x="${x + w / 2 - 6}" y="234" width="12" height="16" rx="2" fill="#4B2E12"/>`}`; }).join('')}
    <rect x="0" y="250" width="400" height="14" fill="#E2D6CF"/><path d="M0 250 H400" stroke="#BFB1A8" stroke-width="2"/>${rep(20, i => `<path d="M${i * 22} 250 V264" stroke="#CFC2B9" stroke-width="1"/>`)}
    <rect x="0" y="264" width="400" height="36" fill="#4B5563"/>${rep(10, i => `<rect x="${i * 44 + 8}" y="281" width="22" height="3.5" rx="1.75" fill="#FDE047"/>`)}
    ${[150, 166, 182, 198, 214].map(x => `<rect x="${x}" y="266" width="10" height="13" fill="#F3F4F6" opacity=".85"/>`).join('')}
    ${[49, 155, 255, 353].map((x, i) => `<rect x="${x - 2}" y="204" width="4" height="48" fill="#1F2937"/><path d="M${x - 2} 206 q9 -11 18 0" stroke="#1F2937" stroke-width="4" fill="none"/><circle cx="${x + 15}" cy="212" r="20" fill="url(#lamp)"${A('glo', i, 4)}/><path d="M${x + 10} 208 h10 l-2 6 h-6Z" fill="#FEF08A"/>`).join('')}
    ${[[84, 252], [188, 252], [288, 252]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-8" width="12" height="9" rx="2" fill="#92400E"/><g${A('sway', i, 6)}><rect x="-1.5" y="-26" width="3" height="18" fill="#6B3F1D"/><circle cx="0" cy="-32" r="11" fill="#3F9142"/><circle cx="-4" cy="-36" r="5" fill="#5DBB63"/></g></g>`).join('')}
    <g transform="translate(60 286)"><g${A('drift', 0, 16)}><path d="M-22 0 V-10 Q-20 -16 -12 -17 L-6 -24 H12 L18 -16 Q24 -15 24 -10 V0Z" fill="#38BDF8"/><path d="M-4 -22 H10 L14 -16 H-8Z" fill="#E0F2FE"/><rect x="18" y="-12" width="5" height="3" fill="#FEF08A"/><circle cx="-12" cy="0" r="5" fill="#1F2937"/><circle cx="12" cy="0" r="5" fill="#1F2937"/><circle cx="-12" cy="0" r="2" fill="#9CA3AF"/><circle cx="12" cy="0" r="2" fill="#9CA3AF"/></g></g>
    <g transform="translate(300 292)"><g${A('drift', 8, 20)}><circle cx="-12" cy="0" r="7" fill="none" stroke="#1F2937" stroke-width="2"/><circle cx="12" cy="0" r="7" fill="none" stroke="#1F2937" stroke-width="2"/><path d="M-12 0 L-2 -12 L10 -12 L12 0 M-2 -12 L0 0 H8 M-4 -15 H2 M10 -12 L8 -17 H13" stroke="#E11D48" stroke-width="2" fill="none"/><circle cx="2" cy="-26" r="4" fill="#F2C6A0"/><path d="M2 -22 L0 -12 M2 -19 L9 -15" stroke="#6366F1" stroke-width="3" stroke-linecap="round"/></g></g>`,
      lg('vs', ['#5B2A86', '#B4479C', '#F2797A', '#FDB46E', '#FFE0A3']) + rg('sg', '#FFD39A', .8) + rg('lamp', '#FFF3A0', .8));
  })();

  const scene = (() => {
    const r = R(61);
    return svg(`<rect width="400" height="300" fill="url(#bk)"/>
    ${sky(60, 13, 190, '#F5D0FE', .4, 1.2)}
    <g transform="translate(200 120)"><circle r="56" fill="url(#sg2)"${A('glo', 0, 3)}/>${star(0, 0, 36, '#FDE68A', 1)}${star(0, 0, 26, '#FEF3C7', 1)}${rep(14, i => `<circle cx="${f1(42 * Math.cos(i * .449))}" cy="${f1(42 * Math.sin(i * .449))}" r="2.4" fill="#FFF7C2"${A('tw', i * .3, 1.6)}/>`)}</g>
    <rect x="40" y="14" width="320" height="8" fill="#4B5563"/>${rep(8, i => `<path d="M${50 + i * 40} 22 V14" stroke="#6B7280" stroke-width="1"/>`)}
    ${[[70, '#F0ABFC', -26], [130, '#67E8F9', -10], [200, '#FDE047', 0], [270, '#67E8F9', 10], [330, '#F0ABFC', 26]].map(([x, c, rot], i) => `<g transform="translate(${x} 22) rotate(${rot})"><g${A('swayt', i * 1.3, 7)}><path d="M-6 6 L-48 240 L48 240 L6 6Z" fill="${c}" opacity=".22"/><rect x="-7" y="-2" width="14" height="12" rx="3" fill="#374151"/><circle cy="8" r="4" fill="${c}"/></g></g>`).join('')}
    <path d="M0 214 H400 V300 H0Z" fill="url(#wood)"/>${rep(14, i => `<path d="M${i * 30} 214 L${i * 30 - 30 + (i - 7) * 14} 300" stroke="#7A3E1D" stroke-width="1" opacity=".5"/>`)}
    <ellipse cx="200" cy="238" rx="150" ry="16" fill="#FFF3B0" opacity=".16"/>
    <g transform="translate(200 202)"><circle cx="0" cy="-6" r="24" fill="#E11D48"/><circle cx="0" cy="-6" r="20" fill="#FFF7ED"/>${star(0, -6, 11, '#E11D48', 1)}<ellipse cx="-38" cy="-22" rx="14" ry="5" fill="#9CA3AF"/><rect x="-46" y="-30" width="16" height="10" rx="2" fill="#E11D48"/><rect x="30" y="-30" width="16" height="10" rx="2" fill="#E11D48"/><path d="M-50 -48 V12 M54 -52 V12" stroke="#6B7280" stroke-width="2"/><g${A('tw', 0, 1.2)}><ellipse cx="-50" cy="-48" rx="16" ry="3.5" fill="#FBBF24"/></g><g${A('tw', .6, 1.2)}><ellipse cx="54" cy="-52" rx="16" ry="3.5" fill="#FBBF24"/></g><ellipse cx="0" cy="18" rx="30" ry="4" fill="#000" opacity=".25"/></g>
    <g transform="translate(110 216)"><path d="M0 0 L-6 -14 M0 0 L6 -14 M0 -14 V-20" stroke="#4B5563" stroke-width="2"/><g transform="rotate(-14)"><path d="M-6 -24 Q-18 -30 -14 -44 Q-8 -50 -2 -44 Q6 -52 12 -44 Q14 -30 4 -24Z" fill="#8B5CF6"/><rect x="-2" y="-84" width="5" height="44" fill="#7C2D12"/><rect x="-4" y="-92" width="9" height="10" rx="2" fill="#1F2937"/><circle cx="-1" cy="-36" r="4" fill="#1F2937"/>${rep(3, i => `<path d="M-1 ${-82 + i * 12} h5" stroke="#FDE68A" stroke-width=".8"/>`)}</g></g>
    <g transform="translate(298 214)"><path d="M-30 0 L-22 -26 M30 0 L22 -26" stroke="#4B5563" stroke-width="2"/><rect x="-36" y="-34" width="72" height="12" rx="3" fill="#1F2937"/>${rep(12, i => `<rect x="${-34 + i * 5.8}" y="-31" width="5" height="8" fill="#F9FAFB"/>`)}${rep(8, i => `<rect x="${-31 + i * 8.6}" y="-31" width="3" height="5" fill="#111827"/>`)}</g>
    ${[16, 352].map(x => `<rect x="${x}" y="166" width="32" height="50" rx="3" fill="#1F2937"/><circle cx="${x + 16}" cy="180" r="8" fill="#374151"/><circle cx="${x + 16}" cy="180" r="3" fill="#111827"/><circle cx="${x + 16}" cy="202" r="11" fill="#374151"/><circle cx="${x + 16}" cy="202" r="4" fill="#111827"/>`).join('')}
    <g transform="translate(200 214)"><path d="M0 0 V-46" stroke="#9CA3AF" stroke-width="2.4"/><path d="M-10 0 H10" stroke="#9CA3AF" stroke-width="3"/><rect x="-3.5" y="-60" width="7" height="14" rx="3.5" fill="#4B5563"/><circle cx="0" cy="-60" r="5" fill="#D1D5DB"/></g>
    ${rep(8, i => `<path d="M${10 + i * 54} 214 q12 -10 24 0" fill="#FDE68A"${A('glo', i * .4, 2)}/>`)}
    <path d="M0 0 H70 Q56 90 74 300 H0Z" fill="url(#cur)"/><path d="M400 0 H330 Q344 90 326 300 H400Z" fill="url(#cur2)"/>
    <path d="M70 0 Q60 120 74 300" stroke="#7F1D1D" stroke-width="3" fill="none"/><path d="M330 0 Q340 120 326 300" stroke="#7F1D1D" stroke-width="3" fill="none"/>
    <path d="M30 120 Q60 124 64 140 Q40 146 30 130Z M370 120 Q340 124 336 140 Q360 146 370 130Z" fill="#FBBF24"/>
    <path d="M0 0 H400 V20 ${rep(10, i => `Q${380 - i * 40} 40 ${360 - i * 40} 20`)} V0Z" fill="#B91C1C"/><path d="M0 22 ${rep(10, i => `Q${20 + i * 40} 42 ${40 + i * 40} 22`)}" stroke="#FBBF24" stroke-width="3" fill="none"/>
    ${note(108, 80, '#F0ABFC', 1, 0)}${note(286, 70, '#67E8F9', 1, 1.5, 1)}${note(150, 140, '#FDE047', .8, 2.5, 1)}${note(250, 150, '#F9A8D4', .8, 1)}
    ${rep(26, i => `<rect x="${Math.round(r() * 400)}" y="${Math.round(r() * 200)}" width="4" height="7" rx="1" fill="${['#F472B6', '#FDE047', '#67E8F9', '#A78BFA', '#4ADE80'][i % 5]}" transform="rotate(${Math.round(r() * 180)} ${Math.round(r() * 400)} 100)"${A('fall', r() * 14, 16)}/>`)}
    <path d="M0 300 V280 ${rep(16, i => `q12 -24 25 0`)} V300Z" fill="#1E1035"/>
    ${[[30, '#F472B6'], [94, '#67E8F9'], [168, '#FDE047'], [246, '#A78BFA'], [320, '#4ADE80'], [378, '#F472B6']].map(([x, c], i) => `<g transform="translate(${x} 276)"><g${A('sway', i * .8, 2.2)}><path d="M0 0 L4 -26" stroke="#1E1035" stroke-width="5" stroke-linecap="round"/><path d="M4 -26 L6 -40" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g></g>`).join('')}`,
      lg('bk', ['#1E0B3B', '#3B0F5C', '#5B1A7A']) + rg('sg2', '#FDE68A', .5) + lg('wood', ['#B8642E', '#8A4520']) + lg('cur', ['#7F1D1D', '#DC2626', '#991B1B', '#EF4444', '#B91C1C'], 1, 0) + lg('cur2', ['#B91C1C', '#EF4444', '#991B1B', '#DC2626', '#7F1D1D'], 1, 0));
  })();

  const foire = (() => {
    const r = R(71), cx = 112, cy = 140, R0 = 82, cab = ['#F87171', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6', '#FB923C', '#22D3EE'];
    return svg(`<rect width="400" height="300" fill="url(#fo)"/>
    ${sky(40, 17, 110, '#fff', .5, 1.1)}
    <path d="M330 30 a14 14 0 1 0 10 24 a11 11 0 1 1 -10 -24Z" fill="#FFF7D6"/>
    ${ridge(220, 26, 7, 12, '#4C3A7A')}
    <g transform="translate(244 210)"><path d="M-44 0 L0 -54 L44 0Z" fill="#F5F5F4"/>${rep(5, i => `<path d="M0 -54 L${-44 + i * 22} 0 L${-33 + i * 22} 0Z" fill="#E11D48"/>`)}<path d="M0 -54 V-66" stroke="#78350F" stroke-width="1.6"/><g${A('swayt', 0, 3)}><path d="M0 -66 L10 -62 L0 -58Z" fill="#FDE047"/></g><path d="M-8 0 V-16 Q0 -24 8 -16 V0Z" fill="#7C2D12"/></g>
    <path d="M${cx} ${cy} L${cx - 40} 248 M${cx} ${cy} L${cx + 40} 248" stroke="#7C3AED" stroke-width="7" stroke-linecap="round"/><path d="M${cx - 32} 226 H${cx + 32}" stroke="#6D28D9" stroke-width="4"/>
    <g${A('spin', 0, 50)}><g>
      <circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="#8B5CF6" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${R0 - 12}" fill="none" stroke="#A78BFA" stroke-width="2"/>
      ${rep(16, i => `<path d="M${cx} ${cy} L${f1(cx + R0 * Math.cos(i * Math.PI / 8))} ${f1(cy + R0 * Math.sin(i * Math.PI / 8))}" stroke="#C4B5FD" stroke-width="1.6"/>`)}
      ${rep(24, i => `<circle cx="${f1(cx + R0 * Math.cos(i * Math.PI / 12))}" cy="${f1(cy + R0 * Math.sin(i * Math.PI / 12))}" r="2.4" fill="${i % 2 ? '#FDE047' : '#FFF7C2'}"${A('tw', i % 2 * 1.2, 1.2)}/>`)}
      ${rep(8, i => { const a = i * Math.PI / 4, x = cx + R0 * Math.cos(a), y = cy + R0 * Math.sin(a); return `<g${A('unspin', 0, 50)}><path d="M${f1(x)} ${f1(y)} V${f1(y + 6)}" stroke="#6B7280" stroke-width="1.6"/><path d="M${f1(x - 11)} ${f1(y + 6)} H${f1(x + 11)} L${f1(x + 9)} ${f1(y + 22)} Q${f1(x)} ${f1(y + 26)} ${f1(x - 9)} ${f1(y + 22)}Z" fill="${cab[i]}"/><path d="M${f1(x - 12)} ${f1(y + 6)} Q${f1(x)} ${f1(y - 2)} ${f1(x + 12)} ${f1(y + 6)}Z" fill="#fff" opacity=".85"/><rect x="${f1(x - 7)}" y="${f1(y + 9)}" width="14" height="5" rx="1.5" fill="#FFF7D6" opacity=".7"/></g>`; })}
    </g></g>
    <circle cx="${cx}" cy="${cy}" r="9" fill="#FDE047"/><circle cx="${cx}" cy="${cy}" r="4" fill="#F59E0B"/>
    <g transform="translate(320 0)">
      <rect x="-56" y="226" width="112" height="12" rx="4" fill="#B45309"/><rect x="-60" y="236" width="120" height="8" rx="3" fill="#92400E"/>
      ${rep(5, i => `<path d="M${-44 + i * 22} 150 V228" stroke="#FCD34D" stroke-width="2.5"/>`)}
      ${rep(5, i => `<g transform="translate(${-44 + i * 22} 0)"><g${A('bob', i * .8, 1.6)}><g transform="translate(0 ${196 + (i % 2) * 8})"><ellipse cx="0" cy="0" rx="9" ry="5" fill="${['#fff', '#FBCFE8', '#E0E7FF', '#FEF3C7', '#CCFBF1'][i]}"/><path d="M${i % 2 ? -7 : 7} -2 L${i % 2 ? -11 : 11} -10 L${i % 2 ? -7 : 7} -11Z" fill="${['#fff', '#FBCFE8', '#E0E7FF', '#FEF3C7', '#CCFBF1'][i]}"/><path d="M-5 4 v6 M5 4 v6" stroke="#9CA3AF" stroke-width="2"/><path d="M${i % 2 ? 6 : -6} -3 q${i % 2 ? 5 : -5} 0 ${i % 2 ? 6 : -6} 6" stroke="#F472B6" stroke-width="2" fill="none"/></g></g></g>`)}
      <path d="M-64 150 L0 104 L64 150Z" fill="#fff"/>${rep(8, i => `<path d="M0 104 L${-64 + i * 16} 150 L${-56 + i * 16} 150Z" fill="${i % 2 ? '#3B82F6' : '#EF4444'}"/>`)}
      <path d="M-64 150 ${rep(8, i => `q8 10 16 0`)}" fill="#FCD34D" stroke="#F59E0B" stroke-width="1"/>
      ${rep(9, i => `<circle cx="${-64 + i * 16}" cy="152" r="2.4" fill="#FFF7C2"${A('tw', i % 2, 1.4)}/>`)}
      <path d="M0 104 V92" stroke="#78350F" stroke-width="2"/><g${A('swayt', 1, 3)}><path d="M0 92 L12 96 L0 100Z" fill="#F472B6"/></g>
    </g>
    <path d="M0 250 Q200 240 400 252 V300 H0Z" fill="#2F6B4F"/><path d="M110 300 Q190 262 300 258 L340 300Z" fill="#C9A77A" opacity=".55"/>
    <path d="M-10 30 Q100 74 210 40 Q300 12 410 52" stroke="#334155" stroke-width="1.2" fill="none"/>
    ${rep(16, i => { const t = i / 15, x = -10 + 420 * t, y = t < .52 ? 30 + 44 * Math.sin(t / .52 * Math.PI) * .9 - 8 * t : 40 + (12 - 40) * 0 + 14 * Math.sin((t - .52) / .48 * Math.PI) - 12 + 24 * (t - .52); return `<circle cx="${f1(x)}" cy="${f1(y + 4)}" r="3" fill="${['#FDE047', '#F472B6', '#67E8F9', '#4ADE80'][i % 4]}"${A('tw', i % 3, 1.8)}/>`; })}
    <g transform="translate(206 260)"><rect x="-26" y="-36" width="52" height="36" fill="#FDF2F8"/><path d="M-30 -36 L-24 -48 H24 L30 -36Z" fill="#F472B6"/>${rep(5, i => `<path d="M${-30 + i * 12} -36 l6 -12 h6 l-6 12Z" fill="#fff"/>`)}<rect x="-30" y="-36" width="60" height="5" fill="#EC4899"/><text x="0" y="-16" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="7.5" fill="#BE185D" text-anchor="middle">BARBE</text><text x="0" y="-7" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="7.5" fill="#BE185D" text-anchor="middle">À PAPA</text>
      <g transform="translate(34 -30)"><path d="M0 0 V24" stroke="#fff" stroke-width="1.6"/><circle cx="0" cy="-4" r="9" fill="#F9A8D4"/><circle cx="-4" cy="-8" r="5" fill="#FBCFE8"/></g>
      ${balloon(-40, -62, '#F87171', 0)}${balloon(-30, -70, '#60A5FA', 1)}${balloon(-48, -76, '#FDE047', 2)}</g>
    <g transform="translate(26 266)"><rect x="-16" y="-30" width="32" height="30" rx="3" fill="#EF4444"/><rect x="-16" y="-30" width="32" height="6" fill="#fff"/><text x="0" y="-12" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="7" fill="#fff" text-anchor="middle">POP</text><text x="0" y="-4" font-family="Trebuchet MS,sans-serif" font-weight="800" font-size="7" fill="#fff" text-anchor="middle">CORN</text>${rep(7, i => `<circle cx="${-12 + i * 4}" cy="${-34 - (i % 2) * 3}" r="3" fill="#FEF9C3"/>`)}<circle cx="-10" cy="4" r="4" fill="#1F2937"/><circle cx="10" cy="4" r="4" fill="#1F2937"/></g>
    ${rep(8, i => tuft(Math.round(r() * 400), Math.round(270 + r() * 28), .8, '#3F7F5F'))}`,
      lg('fo', ['#26307A', '#5B44A6', '#B46BC2', '#F7A3B4', '#FFD3A6']));
  })();

  const biblio = (() => {
    const r = R(81), bc = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7', '#14B8A6', '#EC4899', '#6366F1', '#84CC16', '#F97316'];
    const shelf = (x0, w) => rep(4, k => { const y = 38 + k * 52; let x = x0 + 4, s = ''; while (x < x0 + w - 10) { const bw = 6 + Math.floor(r() * 7), bh = 30 + Math.floor(r() * 14), c = bc[Math.floor(r() * bc.length)]; if (r() < .07 && x < x0 + w - 26) { s += `<g transform="translate(${x + 2} ${y + 44}) rotate(-18)"><rect x="0" y="-${bh}" width="${bw}" height="${bh}" fill="${c}"/><rect x="0" y="-${bh - 6}" width="${bw}" height="2" fill="#FEF3C7"/></g>`; x += bw + 12; continue; } s += `<rect x="${x}" y="${y + 44 - bh}" width="${bw}" height="${bh}" fill="${c}"/><rect x="${x}" y="${y + 50 - bh}" width="${bw}" height="2" fill="#FEF3C7" opacity=".85"/><rect x="${x}" y="${y + 38}" width="${bw}" height="1.6" fill="#FEF3C7" opacity=".7"/><rect x="${x + bw - 2}" y="${y + 44 - bh}" width="2" height="${bh}" fill="#000" opacity=".15"/>`; x += bw + 1; } return `<rect x="${x0}" y="${y + 44}" width="${w}" height="7" fill="#8B5A2B"/><rect x="${x0}" y="${y + 50}" width="${w}" height="2" fill="#5E3A1A"/>${s}`; });
    return svg(`<rect width="400" height="300" fill="#F3D9B1"/>
    ${rep(20, i => `<rect x="${i * 20}" y="0" width="10" height="240" fill="#EACB9C" opacity=".5"/>`)}
    <g transform="translate(200 0)"><path d="M-56 210 V70 Q0 6 56 70 V210Z" fill="url(#win)"/>${sky(26, 5, 1, '#fff', .5, 1) .replace(/cx="([\d.]+)" cy="([\d.]+)"/g, (m, a, b) => `cx="${f1(-46 + a * .23)}" cy="${f1(60 + b * 120)}"`)}<path d="M20 60 a14 14 0 1 0 10 24 a11 11 0 1 1 -10 -24Z" fill="#FFF7D6"/><path d="M0 22 V210 M-56 120 H56" stroke="#8B5A2B" stroke-width="5"/><path d="M-56 210 V70 Q0 6 56 70 V210Z" fill="none" stroke="#8B5A2B" stroke-width="8"/><rect x="-66" y="208" width="132" height="8" rx="2" fill="#A16207"/>
      <g transform="translate(-40 208)"><rect x="-6" y="-14" width="12" height="14" fill="#C2410C"/><g${A('sway', 0, 5)}><path d="M0 -14 Q-10 -28 -4 -36 M0 -14 Q8 -30 4 -40 M0 -14 Q2 -26 12 -30" stroke="#3F9142" stroke-width="3" fill="none"/></g></g>
      <path d="M-74 4 Q-60 120 -68 214 H-56 V70 Q-50 30 -30 16Z" fill="#B91C1C"/><path d="M74 4 Q60 120 68 214 H56 V70 Q50 30 30 16Z" fill="#B91C1C"/><path d="M-80 2 H80" stroke="#78350F" stroke-width="4" stroke-linecap="round"/></g>
    <rect x="0" y="20" width="128" height="230" fill="#7A4A26"/><rect x="6" y="30" width="116" height="212" fill="#5A3519"/>${shelf(6, 116)}
    <rect x="272" y="20" width="128" height="230" fill="#7A4A26"/><rect x="278" y="30" width="122" height="212" fill="#5A3519"/>${shelf(278, 122)}
    <g transform="translate(336 76)"><circle r="12" fill="#60A5FA"/><path d="M-8 -6 q6 2 4 8 q-6 2 -6 -4Z M3 -9 q6 4 6 10 q-6 0 -7 -6Z M-2 5 q6 -2 8 4 q-6 3 -8 -4Z" fill="#4ADE80"/><path d="M0 12 V18 M-8 19 H8" stroke="#B45309" stroke-width="2.4"/></g>
    <g transform="translate(60 182)"><path d="M-16 0 Q-18 -16 0 -18 Q18 -16 16 0Z" fill="#9CA3AF"/><path d="M-12 -14 l-2 -10 l8 6 M12 -14 l2 -10 l-8 6" fill="#9CA3AF"/><path d="M-6 -10 q2 2 4 0 M2 -10 q2 2 4 0" stroke="#374151" stroke-width="1" fill="none"/><path d="M16 -2 q10 4 4 -10" stroke="#9CA3AF" stroke-width="3" fill="none"/></g>
    <g transform="translate(94 252) rotate(8)"><rect x="-6" y="-210" width="5" height="210" fill="#B45309"/><rect x="18" y="-210" width="5" height="210" fill="#B45309"/>${rep(9, i => `<rect x="-6" y="${-196 + i * 22}" width="29" height="4" rx="1" fill="#D97706"/>`)}<circle cx="-4" cy="2" r="3.5" fill="#374151"/><circle cx="20" cy="2" r="3.5" fill="#374151"/></g>
    <rect x="0" y="246" width="400" height="54" fill="url(#floor)"/>${rep(9, i => `<path d="M${i * 50} 246 V300" stroke="#8B5A2B" stroke-width="1" opacity=".4"/>`)}
    <ellipse cx="200" cy="278" rx="130" ry="18" fill="#B91C1C"/><ellipse cx="200" cy="278" rx="116" ry="13" fill="none" stroke="#FBBF24" stroke-width="2" stroke-dasharray="6 4"/><ellipse cx="200" cy="278" rx="80" ry="8" fill="#DC2626"/>
    <g transform="translate(344 250)"><path d="M-30 0 V-40 Q-30 -60 -10 -60 H18 Q30 -60 30 -40 V0Z" fill="#0F766E"/><path d="M-36 0 V-26 Q-36 -32 -30 -32 H-22 V0Z M36 0 V-26 Q36 -32 30 -32 H22 V0Z" fill="#115E59"/><rect x="-24" y="-20" width="48" height="12" rx="4" fill="#14B8A6"/><path d="M-30 0 v8 M30 0 v8" stroke="#4B2E12" stroke-width="3"/><rect x="-12" y="-36" width="18" height="14" rx="4" fill="#FDE68A" transform="rotate(-12)"/></g>
    <g transform="translate(296 250)"><path d="M0 0 V-108" stroke="#374151" stroke-width="3"/><ellipse cx="0" cy="0" rx="10" ry="3" fill="#374151"/><circle cx="12" cy="-110" r="46" fill="url(#lamp2)"${A('glo', 0, 5)}/><path d="M-4 -108 Q4 -122 18 -118 L28 -100 H6Z" fill="#F59E0B"/></g>
    <g transform="translate(200 248)"><rect x="-34" y="-10" width="68" height="8" rx="3" fill="#8B5A2B"/><path d="M-28 -2 V22 M28 -2 V22" stroke="#6B3F1D" stroke-width="4"/>
      <path d="M-30 -10 Q-16 -18 0 -12 Q16 -18 30 -10 L30 -14 Q16 -22 0 -16 Q-16 -22 -30 -14Z" fill="#FFFBEB"/><path d="M0 -16 V-12" stroke="#D6C7A1"/>${rep(3, i => `<path d="M${-26 + i * 3} ${-14 - i} h18 M${6 + i * 3} ${-15 - i} h18" stroke="#D6C7A1" stroke-width=".8"/>`)}
      <circle cx="0" cy="-30" r="26" fill="url(#bookg)"${A('glo', 0, 3)}/></g>
    ${[['A', 170, 200, '#EF4444'], ['b', 186, 176, '#3B82F6'], ['C', 210, 152, '#22C55E'], ['é', 236, 170, '#A855F7'], ['ç', 222, 196, '#F59E0B'], ['M', 196, 132, '#EC4899'], ['?', 258, 140, '#14B8A6']].map(([t, x, y, c], i) => `<g${A('bob', i * .6, 3.5)}><text x="${x}" y="${y}" font-family="Georgia,serif" font-weight="700" font-size="${18 - i}" fill="${c}" text-anchor="middle" stroke="#fff" stroke-width="2.5" paint-order="stroke">${t}</text></g>`).join('')}
    ${rep(10, i => `<g${A('tw', i * .4, 2)}>${star(Math.round(160 + r() * 110), Math.round(120 + r() * 110), 2 + r() * 2, '#FDE68A', 1)}</g>`)}
    <g transform="translate(124 272)"><ellipse cx="0" cy="8" rx="22" ry="5" fill="#000" opacity=".15"/><g${A('bob', 0, 3)}><path d="M-20 6 Q-22 -12 -2 -12 Q18 -12 20 4 Q8 10 -20 6Z" fill="#F59E0B"/><path d="M-6 -10 q4 6 0 14 M4 -10 q4 6 0 14" stroke="#D97706" stroke-width="2" fill="none"/><circle cx="16" cy="-4" r="8" fill="#F59E0B"/><path d="M11 -10 l1 -7 l5 5 M18 -11 l3 -6 l2 7" fill="#F59E0B"/><path d="M12 -4 q2 1.5 4 0 M18 -4 q2 1.5 4 0" stroke="#78350F" stroke-width="1" fill="none"/><path d="M-20 6 q-10 2 -6 -8" stroke="#F59E0B" stroke-width="4" fill="none" stroke-linecap="round"/></g><text x="26" y="-20" font-family="Trebuchet MS,sans-serif" font-size="8" fill="#78350F"${A('tw', 0, 2)}>z</text><text x="32" y="-28" font-family="Trebuchet MS,sans-serif" font-size="10" fill="#78350F"${A('tw', 1, 2)}>z</text></g>
    ${[[30, 268], [370, 280]].map(([x, y]) => rep(4, i => `<rect x="${x - 14 + (i % 2) * 3}" y="${y - i * 6}" width="${28 - i * 2}" height="6" rx="1" fill="${bc[(x + i * 3) % bc.length]}"/>`)).join('')}`,
      lg('win', ['#1E1B4B', '#4338CA', '#7C3AED']) + lg('floor', ['#B07A47', '#94612F']) + rg('lamp2', '#FFE7A0', .85) + rg('bookg', '#FFF3B0', .8));
  })();

  /* ---------- géographie: the island, the sea, the mountains, the desert ---------- */
  const ile = (() => {
    const r = R(91);
    return svg(`<rect width="400" height="300" fill="url(#is)"/>
    <circle cx="330" cy="54" r="60" fill="url(#sun)"/><circle cx="330" cy="54" r="22" fill="#FFE066"/>
    ${cloud(70, 46, 1.2, '#fff', '#D6EBFA', .95, A('drift', 0, 40))}${cloud(220, 30, .9, '#fff', '#D6EBFA', .9, A('drift', 14, 36))}
    ${bird(160, 70, 1, '#475569', 0)}${bird(178, 80, .8, '#475569', 2.5)}${bird(250, 96, .9, '#475569', 5)}
    <path d="M0 152 Q20 140 50 146 Q70 136 92 150Z M280 150 Q300 138 330 144 Q350 132 372 150Z" fill="#5BAE9E" opacity=".7"/>
    <rect x="0" y="150" width="400" height="150" fill="url(#sea)"/>
    ${rep(18, i => `<path d="M${Math.round(r() * 380)} ${Math.round(160 + r() * 130)} q8 -4 16 0" stroke="#E0F7FF" stroke-width="1.6" fill="none" opacity=".75"${A('tw', r() * 4, 3 + r() * 2)}/>`)}
    <ellipse cx="150" cy="238" rx="140" ry="40" fill="#A5F3FC" opacity=".55"/>
    <path d="M20 240 Q60 186 150 184 Q240 182 282 236 Q150 262 20 240Z" fill="url(#sand)"/>
    <path d="M70 196 Q120 144 170 150 Q210 158 230 196 Q150 206 70 196Z" fill="#4CAF63"/><path d="M150 150 Q210 158 230 196 Q190 200 160 198Z" fill="#3E9654"/>
    <path d="M18 240 Q150 266 284 236" stroke="#fff" stroke-width="3" fill="none" opacity=".8"${A('tw', 0, 3)}/>
    ${palm(104, 210, .95, 0, 0)}${palm(184, 196, .8, 1, 2)}${palm(232, 222, .6, 0, 4)}
    <g transform="translate(150 230)"><path d="M-9 -4 l18 8 M9 -4 l-18 8" stroke="#DC2626" stroke-width="3" stroke-linecap="round"/></g>
    <g transform="translate(130 222)"><circle cx="8" cy="-6" r="22" fill="url(#gold)"${A('glo', 0, 2.5)}/><rect x="-14" y="-10" width="30" height="16" rx="2" fill="#92400E"/><rect x="-14" y="-10" width="30" height="4" fill="#B45309"/><path d="M-14 -10 L-10 -26 H20 L16 -10Z" fill="#B45309"/><rect x="-4" y="-6" width="10" height="6" fill="#FCD34D"/>${rep(6, i => `<circle cx="${-10 + i * 5}" cy="${-11 - (i % 2) * 2}" r="2.6" fill="#FDE047"/>`)}${star(8, -20, 4, '#fff', 1, A('tw', 0, 1.5))}</g>
    <g transform="translate(176 224) rotate(16)"><rect x="-1.5" y="-26" width="3" height="22" fill="#8B5A2B"/><path d="M-6 -4 H6 L4 6 H-4Z" fill="#9CA3AF"/></g>
    ${rep(6, i => `<ellipse cx="${200 + i * 10}" cy="${226 + (i % 2) * 4}" rx="2" ry="3" fill="#D6A85A" transform="rotate(30 ${200 + i * 10} ${226 + (i % 2) * 4})"/>`)}
    <g transform="translate(60 236)"><g${A('swiml', 0, 16)}><ellipse cx="0" cy="0" rx="8" ry="5" fill="#EF4444"/><path d="M-8 -2 q-6 -6 -4 -10 q4 2 4 6 M8 -2 q6 -6 4 -10 q-4 2 -4 6" fill="#EF4444"/><path d="M-6 3 l-4 5 M-2 4 l-2 5 M2 4 l2 5 M6 3 l4 5" stroke="#EF4444" stroke-width="1.6"/><circle cx="-2" cy="-4" r="1.4" fill="#111"/><circle cx="2" cy="-4" r="1.4" fill="#111"/></g></g>
    <g transform="translate(100 118)"><g${A('bob', 1, 2.5)}><ellipse cx="0" cy="0" rx="5" ry="8" fill="#EF4444"/><path d="M-3 4 Q-10 14 -6 20 Q-2 12 1 7Z" fill="#3B82F6"/><path d="M1 4 Q6 14 2 20" stroke="#FDE047" stroke-width="2.5" fill="none"/><circle cx="1" cy="-8" r="4.5" fill="#EF4444"/><path d="M4 -8 q5 1 3 5 q-2 -2 -3 -2Z" fill="#FDE047"/><circle cx="2" cy="-9" r="1" fill="#111"/></g></g>
    <g transform="translate(344 240) scale(.88)"><g${A('bob', 0, 4)}>
      <path d="M-56 0 H56 L46 24 H-44Z" fill="#7C3E1A"/><path d="M-56 0 H56 L54 6 H-54Z" fill="#A0522D"/>${rep(5, i => `<circle cx="${-34 + i * 16}" cy="12" r="3" fill="#FDE68A" stroke="#4B2E12" stroke-width="1"/>`)}<path d="M-44 24 H46" stroke="#4B2E12" stroke-width="2"/>
      <path d="M-14 0 V-96 M20 0 V-76" stroke="#5B3A1E" stroke-width="3.5"/>
      <path d="M-14 -92 Q14 -70 -12 -44 Z" fill="#FFF8E7"/><path d="M-14 -40 Q20 -22 -12 -6Z" fill="#FFF8E7"/><path d="M20 -72 Q42 -56 22 -34Z" fill="#FFF8E7"/><path d="M-14 -92 Q14 -70 -12 -44" stroke="#E5D3B3" fill="none"/>
      <g transform="translate(-14 -96)"><g${A('swayt', 0, 2.5)}><path d="M0 0 H-22 V-14 H0Z" fill="#1F2937"/><circle cx="-11" cy="-8" r="3.4" fill="#fff"/><path d="M-14 -3 L-8 -3" stroke="#fff" stroke-width="1.4"/></g></g>
      <path d="M-56 0 L-74 -10" stroke="#5B3A1E" stroke-width="2.5"/><path d="M-74 -10 L-14 -96 M20 -76 L56 0" stroke="#5B3A1E" stroke-width=".8"/>
    </g></g>
    <path d="M280 262 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#fff" stroke-width="2.4" fill="none"${A('drift', 0, 6)}/>
    <g transform="translate(34 176)"><g${A('bob', 0, 2)}><path d="M-14 6 Q-4 -12 14 -4 Q6 -2 4 6 Q-4 2 -14 6Z" fill="#64748B"/><path d="M14 -4 l6 -2 l-4 5Z M-2 -6 l-2 -6 l6 4Z" fill="#64748B"/><circle cx="8" cy="-3" r=".9" fill="#fff"/></g></g>
    <g transform="translate(40 280)"><g${A('bob', 1, 3)}><path d="M-5 0 H5 V-12 Q5 -16 2 -18 V-22 H-2 V-18 Q-5 -16 -5 -12Z" fill="#A7F3D0" opacity=".8" stroke="#6EE7B7"/><rect x="-2" y="-25" width="4" height="4" fill="#92400E"/><rect x="-3" y="-12" width="6" height="7" fill="#FFF8E7"/></g></g>
    <path d="M0 290 ${rep(10, i => `q20 -10 40 0`)} V300 H0Z" fill="#0E7490" opacity=".6"/>`,
      lg('is', ['#5CBDF5', '#A8DDFB', '#E4F6FF']) + rg('sun', '#FFF1A6', .7) + lg('sea', ['#38C3E0', '#1497BE', '#0B6E99']) + lg('sand', ['#FDE68A', '#F4C566']) + rg('gold', '#FFE58A', .9));
  })();

  const fond = (() => {
    const r = R(101);
    const coral = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-26 M0 -14 Q-10 -18 -12 -32 M0 -20 Q10 -24 10 -38 M-12 -32 Q-16 -36 -18 -42 M10 -30 Q16 -32 18 -40" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
    return svg(`<rect width="400" height="300" fill="url(#fm)"/>
    <path d="M0 0 H400 V10 ${rep(10, i => `Q${390 - i * 40} 16 ${380 - i * 40} 10`)} H0Z" fill="#BAE6FD" opacity=".6"/>
    <g${A('glo', 0, 6)}>${[[60, 40], [150, 30], [250, 50], [340, 36]].map(([x, w]) => `<path d="M${x} 0 L${x + w} 0 L${x + w * 2.4} 300 L${x + w * .6} 300Z" fill="url(#ray2)"/>`).join('')}</g>
    <g transform="translate(300 70)" opacity=".28"><g${A('swiml', 0, 60)}><path d="M-60 0 Q-40 -24 20 -18 Q50 -14 60 4 Q40 22 -10 18 Q-46 14 -60 0Z" fill="#0C4A6E"/><path d="M58 2 L80 -14 L74 4 L80 20Z" fill="#0C4A6E"/><path d="M-50 6 Q-10 12 40 8" stroke="#BAE6FD" stroke-width="2" fill="none"/></g></g>
    ${fish(80, 90, .7, '#FBBF24', '#fff', 'swimr', 0)}${fish(96, 98, .6, '#FBBF24', '#fff', 'swimr', .4)}${fish(86, 106, .65, '#FBBF24', '#fff', 'swimr', .8)}${fish(104, 112, .55, '#FBBF24', '#fff', 'swimr', 1.2)}
    ${fish(250, 120, 1.1, '#F472B6', '#FCE7F3', 'swiml', 3)}${fish(330, 180, .9, '#60A5FA', '#FDE047', 'swiml', 8)}${fish(170, 160, .7, '#A78BFA', '#fff', 'swimr', 11)}
    <g transform="translate(60 150)"><g${A('bob', 0, 3)}><path d="M-16 0 Q-16 -18 0 -18 Q16 -18 16 0 Q8 4 0 0 Q-8 4 -16 0Z" fill="#F9A8D4" opacity=".75"/>${rep(5, i => `<path d="M${-12 + i * 6} 0 q${i % 2 ? 4 : -4} 12 0 24 q${i % 2 ? -4 : 4} 8 0 14" stroke="#F9A8D4" stroke-width="1.6" fill="none" opacity=".7"/>`)}<circle cx="-5" cy="-8" r="1.4" fill="#831843"/><circle cx="5" cy="-8" r="1.4" fill="#831843"/></g></g>
    <g transform="translate(200 120)"><g${A('fly', 2, 18)}><ellipse cx="0" cy="0" rx="22" ry="16" fill="#65A30D"/><path d="M-14 -8 L0 -14 L14 -8 L14 6 L0 12 L-14 6Z" fill="#4D7C0F" stroke="#A3E635" stroke-width="1"/><ellipse cx="28" cy="-2" rx="9" ry="7" fill="#84CC16"/><circle cx="31" cy="-4" r="1.5" fill="#1F2937"/><path d="M-14 -12 Q-24 -26 -6 -16 M-14 12 Q-26 24 -6 16 M14 -12 Q30 -26 18 -10 M14 12 Q28 24 18 10" fill="#84CC16" stroke="#84CC16" stroke-width="6" stroke-linecap="round"/></g></g>
    <path d="M0 236 Q60 220 120 232 Q200 216 280 230 Q340 220 400 228 V300 H0Z" fill="url(#sd)"/>
    ${rep(12, i => `<path d="M${Math.round(r() * 380)} ${Math.round(250 + r() * 44)} q10 -4 20 0" stroke="#D4B26A" stroke-width="1.4" fill="none"/>`)}
    <path d="M-10 300 L-10 210 Q20 190 50 204 Q80 190 96 220 L110 300Z" fill="#7C6E9C"/><path d="M290 300 Q300 214 340 206 Q370 196 410 214 V300Z" fill="#7C6E9C"/><path d="M-10 210 Q20 190 50 204" stroke="#9D8FBF" stroke-width="4" fill="none"/>
    ${coral(30, 210, 1, '#F472B6')}${coral(72, 214, .8, '#FB923C')}${coral(330, 212, 1.1, '#F472B6')}${coral(380, 214, .7, '#FDE047')}
    <g transform="translate(360 206)"><path d="M0 0 Q-26 -12 -22 -42 Q0 -56 22 -42 Q26 -12 0 0Z" fill="#FB923C" opacity=".9"/>${rep(7, i => `<path d="M0 0 L${f1(-20 + i * 6.6)} ${f1(-40 - Math.sin(i / 6 * Math.PI) * 10)}" stroke="#C2410C" stroke-width="1"/>`)}</g>
    <g transform="translate(54 226)"><path d="M-22 0 Q-22 -26 0 -26 Q22 -26 22 0Z" fill="#4ADE80"/><path d="M-16 -4 q4 -12 8 0 q4 -16 8 0 q4 -14 8 0" stroke="#15803D" stroke-width="1.6" fill="none"/><path d="M-18 -14 q8 -8 16 -2 q8 -8 16 2" stroke="#15803D" stroke-width="1.6" fill="none"/></g>
    ${[[110, 250, '#A855F7'], [124, 252, '#C084FC'], [282, 246, '#A855F7']].map(([x, y, c]) => `<rect x="${x - 5}" y="${y - 36}" width="10" height="36" rx="5" fill="${c}"/><ellipse cx="${x}" cy="${y - 36}" rx="5" ry="2.4" fill="#581C87"/>`).join('')}
    <g transform="translate(160 252)">${rep(14, i => `<g transform="rotate(${-70 + i * 10})"><g${A('sway', i * .3, 3)}><path d="M0 0 V-22" stroke="#F0ABFC" stroke-width="3.2" stroke-linecap="round"/><circle cy="-22" r="2" fill="#FBCFE8"/></g></g>`)}<ellipse cx="0" cy="0" rx="12" ry="4" fill="#C026D3"/>
      <g transform="translate(4 -14)"><g${A('bob', 0, 2)}><ellipse rx="9" ry="6" fill="#F97316"/><path d="M-3 -6 Q-1 0 -3 6 M3 -6 Q5 0 3 6" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M-9 0 L-14 -4 V4Z" fill="#F97316"/><circle cx="6" cy="-1" r="1.2" fill="#111"/></g></g></g>
    ${[[150, 1, '#22C55E'], [178, 2, '#16A34A'], [240, 0, '#22C55E'], [258, 3, '#15803D'], [300, 1.5, '#16A34A']].map(([x, d, c]) => `<g transform="translate(${x} 250)"><g${A('sway', d, 5)}><path d="M0 0 Q-10 -30 0 -60 Q10 -90 0 -120" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>${rep(5, i => `<ellipse cx="${i % 2 ? 6 : -6}" cy="${-14 - i * 22}" rx="7" ry="3" fill="${c}" transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 6 : -6} ${-14 - i * 22})"/>`)}</g></g>`).join('')}
    <g transform="translate(232 270)"><path d="M0 -26 V0 M-12 -2 Q0 10 12 -2 M-14 -4 L-10 2 M14 -4 L10 2 M-8 -20 H8" stroke="#64748B" stroke-width="4" fill="none" stroke-linecap="round"/><circle cy="-30" r="4" fill="none" stroke="#64748B" stroke-width="3"/></g>
    ${star(204, 288, 9, '#FB7185', 1)}${star(350, 280, 7, '#FDBA74', 1)}<g transform="translate(90 286)"><path d="M-8 0 Q0 -14 8 0Z" fill="#FBCFE8"/><path d="M0 -12 V0 M-4 -9 L-2 0 M4 -9 L2 0" stroke="#F472B6" stroke-width=".8"/></g>
    <g transform="translate(300 230)"><g${A('bob', 1, 4)}><ellipse cx="0" cy="-8" rx="12" ry="11" fill="#FB923C"/>${rep(6, i => `<path d="M${-10 + i * 4} 0 q${i % 2 ? 3 : -3} 8 ${i % 2 ? -2 : 2} 14" stroke="#FB923C" stroke-width="3.4" fill="none" stroke-linecap="round"/>`)}<circle cx="-4" cy="-8" r="2.6" fill="#fff"/><circle cx="4" cy="-8" r="2.6" fill="#fff"/><circle cx="-4" cy="-8" r="1.3" fill="#111"/><circle cx="4" cy="-8" r="1.3" fill="#111"/><circle cx="-6" cy="-14" r="1.6" fill="#FDBA74"/></g></g>
    ${rep(18, i => `<circle cx="${Math.round(30 + r() * 340)}" cy="${Math.round(200 + r() * 80)}" r="${f1(1.5 + r() * 3)}" fill="none" stroke="#E0F2FE" stroke-width="1"${A('rise', r() * 6, 5 + r() * 4)}/>`)}`,
      lg('fm', ['#5ACAF5', '#1E88C8', '#0B5B94', '#0A4777']) + lg('ray2', ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)']) + lg('sd', ['#F2D48A', '#E2B865']));
  })();

  const neige = (() => {
    const r = R(111);
    return svg(`<rect width="400" height="300" fill="url(#ns)"/>
    <circle cx="70" cy="56" r="44" fill="url(#ws)"/><circle cx="70" cy="56" r="16" fill="#FFF8DC"/>
    ${cloud(170, 42, 1, '#fff', '#DCE7F5', .9, A('drift', 0, 40))}${cloud(330, 30, .8, '#fff', '#DCE7F5', .85, A('drift', 10, 36))}
    ${peaks(190, [[30, 92, 90], [140, 70, 100], [280, 60, 110], [390, 86, 80]], '#A7B8D6', '#8496B8', '#F8FAFC')}
    ${peaks(210, [[90, 118, 80], [220, 84, 110], [340, 112, 90]], '#7F92B6', '#677A9F', '#fff')}
    <path d="M224 90 Q240 130 214 160 Q246 176 230 210" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>${rep(5, i => `<path d="M${226 - i * 3} ${120 + i * 18} l6 6 l-6 6" stroke="#CBD5E1" stroke-width="1" fill="none"/>`)}
    ${rep(14, i => pine(10 + i * 30 + (i % 2) * 6, 214 + (i % 3) * 4, .55 + (i % 3) * .08, '#3E6B5A', 1, '#2D5245'))}
    <path d="M0 300 V222 Q100 208 200 222 T400 218 V300Z" fill="#EEF4FB"/>
    <path d="M14 242 L232 108" stroke="#334155" stroke-width="1.2"/><rect x="228" y="100" width="10" height="12" fill="#475569"/><rect x="8" y="238" width="10" height="14" fill="#475569"/>
    <g${A('ride', 0, 26)}><g transform="translate(34 230)"><path d="M0 0 V10" stroke="#334155" stroke-width="1.4"/><rect x="-9" y="10" width="18" height="14" rx="3" fill="#EF4444"/><rect x="-6" y="13" width="12" height="5" rx="1" fill="#BFDBFE"/></g></g>
    <ellipse cx="96" cy="256" rx="76" ry="16" fill="url(#ice)"/><path d="M50 252 q20 -2 30 2 M110 258 q14 -2 26 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>
    <g transform="translate(92 250)"><g${A('drift', 0, 10)}><circle cx="0" cy="-22" r="4" fill="#F2C6A0"/><path d="M-4 -26 Q0 -32 4 -26Z" fill="#EF4444"/><path d="M0 -18 V-8 M0 -14 L-7 -18 M0 -14 L7 -11 M0 -8 L-5 0 M0 -8 L5 -1" stroke="#7C3AED" stroke-width="3" stroke-linecap="round"/><path d="M-8 1 H-2 M2 0 H8" stroke="#94A3B8" stroke-width="1.6"/></g></g>
    <g transform="translate(250 230)"><rect x="-34" y="-30" width="68" height="34" fill="#92400E"/>${rep(5, i => `<path d="M-34 ${-24 + i * 6} H34" stroke="#78350F" stroke-width="1"/>`)}<path d="M-44 -28 L0 -62 L44 -28Z" fill="#7C2D12"/><path d="M-46 -26 L0 -64 L46 -26 L40 -24 L0 -56 L-40 -24Z" fill="#fff"/><path d="M-40 -24 q4 6 8 0 q4 7 8 0 q4 5 8 0" fill="#fff"/>${rep(6, i => `<path d="M${-30 + i * 12} -24 l1.5 ${5 + i % 3} l1.5 ${-5 - i % 3}" fill="#E0F2FE"/>`)}<rect x="14" y="-70" width="9" height="22" fill="#57534E"/><rect x="12" y="-72" width="13" height="5" fill="#fff"/>
      ${rep(3, i => `<circle cx="19" cy="-78" r="6" fill="#E2E8F0"${A('puff', i * 2.3, 7)}/>`)}
      <rect x="-26" y="-20" width="14" height="12" fill="#FFE08A"${A('glo', 0, 4)}/><rect x="12" y="-20" width="14" height="12" fill="#FFE08A"${A('glo', 1.5, 4)}/><path d="M-19 -20 V-8 M-26 -14 H-12 M19 -20 V-8 M12 -14 H26" stroke="#78350F" stroke-width="1.4"/><path d="M-6 4 V-14 H6 V4Z" fill="#451A03"/><circle cx="3" cy="-5" r="1" fill="#FDE047"/>
      <g transform="translate(-48 4)">${rep(3, i => `<circle cx="${i * 6}" cy="-3" r="3" fill="#B45309" stroke="#78350F"/><circle cx="${3 + i * 6}" cy="-8" r="3" fill="#B45309" stroke="#78350F"/>`)}</g></g>
    <g transform="translate(350 262)"><ellipse cx="0" cy="8" rx="20" ry="4" fill="#CBD5E1"/><circle cx="0" cy="-4" r="16" fill="#fff"/><circle cx="0" cy="-28" r="11" fill="#fff"/><circle cx="0" cy="-46" r="8" fill="#fff"/><path d="M0 -44 L12 -42 L0 -40Z" fill="#F97316"/><circle cx="-3" cy="-49" r="1.3" fill="#1F2937"/><circle cx="3" cy="-49" r="1.3" fill="#1F2937"/><path d="M-8 -38 Q0 -33 8 -38 L10 -34 Q0 -29 -10 -34Z" fill="#EF4444"/><g${A('swayt', 0, 3)}><path d="M6 -36 L10 -20 L4 -20Z" fill="#EF4444"/></g><rect x="-8" y="-60" width="16" height="6" fill="#1F2937"/><rect x="-6" y="-70" width="12" height="11" fill="#1F2937"/>${rep(3, i => `<circle cx="0" cy="${-26 + i * 9}" r="1.6" fill="#1F2937"/>`)}<path d="M-10 -26 L-24 -36 M10 -26 L24 -38" stroke="#78350F" stroke-width="2"/></g>
    <g transform="translate(176 282)"><path d="M-18 0 H14 Q22 0 22 -8" stroke="#B91C1C" stroke-width="3" fill="none"/><rect x="-16" y="-8" width="30" height="6" rx="2" fill="#DC2626"/><path d="M22 -8 q10 -10 24 -6" stroke="#78350F" stroke-width="1" fill="none"/></g>
    ${rep(3, i => pine(20 + i * 22, 300, .9 + (i % 2) * .2, '#2F5D4C', 1, '#204236'))}${pine(386, 300, 1.2, '#2F5D4C', 1, '#204236')}
    <path d="M0 300 V286 Q60 276 130 290 Q200 280 270 292 Q340 280 400 288 V300Z" fill="#fff"/>
    ${rep(50, i => `<circle cx="${Math.round(r() * 400)}" cy="${Math.round(r() * 20)}" r="${f1(1.2 + r() * 2.2)}" fill="#fff" opacity=".9"${A('fall', r() * 14, 10 + r() * 10)}/>`)}`,
      lg('ns', ['#86C9F2', '#BFE3FA', '#EAF6FF']) + rg('ws', '#FFFBE6', .8) + lg('ice', ['#CFF2FF', '#93D6F5']));
  })();

  const desert = (() => {
    const r = R(121);
    const camel = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -10 Q-12 -22 -4 -20 Q0 -26 6 -18 Q12 -18 14 -10 L18 -20 Q20 -26 26 -24 L24 -20 L18 -8 Q16 -4 12 -4 H-10 Q-16 -4 -14 -10Z" fill="#7A4E2A"/><path d="M-10 -4 V8 M-6 -4 V8 M8 -4 V8 M12 -4 V8" stroke="#7A4E2A" stroke-width="2.4"/><path d="M-4 -20 L-2 -30 L4 -28 L4 -19Z" fill="#2563EB"/><circle cx="1" cy="-32" r="3" fill="#7A4E2A"/></g>`;
    return svg(`<rect width="400" height="300" fill="url(#dss)"/>
    <circle cx="300" cy="66" r="80" fill="url(#hs)"${A('glo', 0, 6)}/><circle cx="300" cy="66" r="28" fill="#FFE27A"/><circle cx="300" cy="66" r="22" fill="#FFF0B3"/>
    ${bird(110, 70, 1.3, '#7C5A3A', 0)}${bird(140, 58, 1, '#7C5A3A', 3)}
    ${ridge(176, 20, 4, 3, '#F8DDA8')}
    <g transform="translate(118 176)"><path d="M-70 0 L0 -86 L70 0Z" fill="#F3C46B"/><path d="M0 -86 L70 0 L18 0Z" fill="#C98A2E"/>${rep(7, i => `<path d="M${f1(-70 + i * 10)} ${f1(-i * 12.3)} H${f1(i < 6 ? 6 + (70 - i * 10) * .25 : 0)}" stroke="#D9A24A" stroke-width=".9"/>`)}<path d="M-6 0 V-12 Q0 -18 6 -12 V0Z" fill="#7C4A1E"/></g>
    <g transform="translate(206 178)"><path d="M-44 0 L0 -54 L44 0Z" fill="#F3C46B"/><path d="M0 -54 L44 0 L12 0Z" fill="#C98A2E"/>${rep(4, i => `<path d="M${-44 + i * 11} ${-i * 13.5} H${2 + (44 - i * 11) * .2}" stroke="#D9A24A" stroke-width=".8"/>`)}</g>
    <g transform="translate(40 180)"><path d="M-24 0 L0 -30 L24 0Z" fill="#EFC170"/><path d="M0 -30 L24 0 L8 0Z" fill="#C98A2E"/></g>
    <path d="M0 214 Q80 170 190 196 Q260 210 400 182 V300 H0Z" fill="url(#dune1)"/><path d="M190 196 Q260 210 400 182 V214 Q300 224 190 196Z" fill="#E2A541" opacity=".6"/>
    <g${A('drift', 0, 60)}>${camel(30, 204, .9)}${camel(62, 200, .8)}${camel(92, 197, .7)}</g>
    <path d="M0 250 Q120 214 230 244 Q300 262 400 236 V300 H0Z" fill="url(#dune2)"/><path d="M0 250 Q120 214 230 244" stroke="#FCE3A6" stroke-width="2" fill="none"/>
    <g transform="translate(300 262)"><ellipse cx="0" cy="0" rx="70" ry="16" fill="#7BC47F"/><ellipse cx="0" cy="0" rx="56" ry="11" fill="url(#oas)"/><path d="M-30 -2 q10 -3 20 0 M8 2 q10 -3 20 0" stroke="#E0F7FF" stroke-width="1.4" fill="none"${A('tw', 0, 3)}/>
      ${rep(5, i => `<path d="M${-62 + i * 4} 2 q-2 -14 ${i % 2 ? 4 : -2} -22" stroke="#4D7C0F" stroke-width="1.8" fill="none"/>`)}${rep(4, i => `<path d="M${52 + i * 4} 4 q2 -12 ${i % 2 ? -4 : 2} -18" stroke="#4D7C0F" stroke-width="1.8" fill="none"/>`)}</g>
    ${palm(250, 260, .95, 0, 0)}${palm(352, 258, 1.05, 1, 2)}${palm(320, 266, .7, 0, 4)}
    <g transform="translate(96 252)"><path d="M-36 0 L-28 -26 L0 -34 L28 -26 L36 0Z" fill="#B45309"/>${rep(4, i => `<path d="M${-30 + i * 2} ${-22 + i * 7} L${30 - i * 2} ${-22 + i * 7}" stroke="#F5F5F4" stroke-width="2.4"/>`)}<path d="M-8 0 L0 -20 L8 0Z" fill="#451A03"/><path d="M0 -34 V-42" stroke="#78350F" stroke-width="1.6"/><g${A('swayt', 0, 2.5)}><path d="M0 -42 L8 -40 L0 -37Z" fill="#DC2626"/></g></g>
    <path d="M0 300 V270 Q90 260 180 276 Q240 288 300 282 Q360 276 400 284 V300Z" fill="#F7C873"/>
    ${[[30, 284], [150, 290], [210, 286]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="#C08A4A"/><ellipse cx="${x - 3}" cy="${y - 2}" rx="6" ry="3" fill="#D9A866"/>`).join('')}
    <g transform="translate(176 280)"><g${A('drift', 0, 12)}><ellipse cx="0" cy="0" rx="9" ry="3.4" fill="#65A30D"/><circle cx="9" cy="-1" r="3" fill="#65A30D"/><path d="M-9 0 q-10 2 -14 -4" stroke="#65A30D" stroke-width="2" fill="none"/><path d="M-5 2 l-3 3 M5 2 l3 3 M-5 -2 l-3 -3 M5 -2 l3 -3" stroke="#65A30D" stroke-width="1.4"/><circle cx="10" cy="-2" r=".8" fill="#111"/></g></g>
    ${[[54, 278], [384, 282]].map(([x, y]) => `<g transform="translate(${x} ${y})">${rep(6, i => `<path d="M0 0 q${-10 + i * 4} -8 ${-12 + i * 5} -14" stroke="#8A9A3A" stroke-width="1.8" fill="none"/>`)}</g>`).join('')}
    ${rep(8, i => `<path d="M${Math.round(r() * 400)} ${Math.round(230 + r() * 60)} q6 -2 12 0" stroke="#E9B45C" stroke-width="1.2" fill="none"/>`)}`,
      lg('dss', ['#6CC3F2', '#B9E2F6', '#FCE7B6']) + rg('hs', '#FFF3B0', .8) + lg('dune1', ['#F7D28A', '#EFB858']) + lg('dune2', ['#F9D47C', '#F0B44E']) + lg('oas', ['#38BDF8', '#0EA5E9']));
  })();

  /* ---------- science: the garden, space, the dinosaurs, the lab ---------- */
  const jardin = (() => {
    const r = R(131);
    return svg(`<rect width="400" height="300" fill="url(#js)"/>
    <g transform="translate(60 52)"><g${A('spin', 0, 70)}>${rep(12, i => `<path d="M0 -30 L5 -50 L-5 -50Z" fill="#FFE58A" transform="rotate(${i * 30})"/>`)}</g><circle r="26" fill="#FFE066"/><circle r="20" fill="#FFF09E"/></g>
    ${cloud(180, 44, 1.1, '#fff', '#D6EBFA', .95, A('drift', 0, 40))}${cloud(320, 60, .9, '#fff', '#D6EBFA', .9, A('drift', 15, 34))}
    ${ridge(170, 30, 5, 4, '#A6DDA0')}
    <g transform="translate(330 150)"><rect x="-6" y="-40" width="12" height="44" fill="#F5F5F4"/><path d="M-8 -40 L0 -50 L8 -40Z" fill="#DC2626"/><g transform="translate(0 -40)"><g${A('spin', 0, 14)}><g fill="#fff" stroke="#9CA3AF" stroke-width=".8">${rep(4, i => `<path d="M0 0 L-3 -26 L3 -26Z" transform="rotate(${i * 90})"/>`)}</g><circle r="2.4" fill="#78350F"/></g></g></g>
    ${rep(5, i => `<g transform="translate(${30 + i * 64} ${150 + (i % 2) * 8})"><rect x="-1.5" y="-2" width="3" height="10" fill="#7C4A1E"/><circle cx="0" cy="-8" r="9" fill="#5DAE4A"/></g>`)}
    ${ridge(196, 18, 4, 9, '#86CF73')}
    <g transform="translate(78 196)"><path d="M-46 0 V-40 L-30 -62 H30 L46 -40 V0Z" fill="#E0F2FE" opacity=".85"/><path d="M-46 -40 L-30 -62 H30 L46 -40Z" fill="#BAE6FD" opacity=".9"/><path d="M-46 0 V-40 L-30 -62 H30 L46 -40 V0 M-15 0 V-62 M15 0 V-62 M-46 -20 H46 M-46 -40 H46" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M-30 -56 L-20 -46 M10 -58 L20 -48" stroke="#fff" stroke-width="3" opacity=".9"/>${rep(6, i => `<g transform="translate(${-36 + i * 14} 0)"><rect x="-4" y="-6" width="8" height="6" fill="#C2410C"/><circle cx="0" cy="-10" r="5" fill="${i % 2 ? '#22C55E' : '#16A34A'}"/>${i % 3 === 0 ? '<circle cx="2" cy="-12" r="1.8" fill="#EF4444"/>' : ''}</g>`)}</g>
    <path d="M0 206 H400" stroke="#fff" stroke-width="2"/>
    ${rep(21, i => `<path d="M${i * 20 - 2} 230 V200 L${i * 20 + 3} 194 L${i * 20 + 8} 200 V230Z" fill="#fff" stroke="#D6D3D1" stroke-width=".6"/>`)}<rect x="0" y="206" width="400" height="4" fill="#E7E5E4"/><rect x="0" y="220" width="400" height="4" fill="#E7E5E4"/>
    <g transform="translate(150 208)"><g${A('drift', 0, 40)}><path d="M0 0 q4 -8 10 -4 q6 4 0 8 q-4 2 -10 0Z" fill="#D6A85A"/><path d="M2 -2 q3 -4 6 -2 q2 3 -2 4" stroke="#92400E" stroke-width=".8" fill="none"/><path d="M-6 3 H0" stroke="#A8A29E" stroke-width="3" stroke-linecap="round"/><path d="M-6 0 l-2 -5 M-4 0 l0 -5" stroke="#A8A29E" stroke-width=".8"/></g></g>
    <path d="M0 300 V226 H400 V300Z" fill="#6DBB5A"/>
    <path d="M130 236 H300 L320 270 H110Z" fill="#8B5A2B"/>${rep(3, k => `<path d="M${124 - k * 5} ${246 + k * 10} H${306 + k * 5}" stroke="#6B3F1D" stroke-width="3"/>`)}
    ${rep(8, i => `<g transform="translate(${140 + i * 20} 244)"><path d="M0 0 l-3 -10 M0 0 l3 -10 M0 0 v-12" stroke="#22C55E" stroke-width="2.4"/><path d="M-2 1 L0 6 L2 1Z" fill="#F97316"/></g>`)}
    ${rep(7, i => `<g transform="translate(${142 + i * 23} 256)"><circle r="7" fill="#86EFAC"/><circle r="4.5" fill="#4ADE80"/><path d="M-5 -2 q5 -4 10 0" stroke="#16A34A" fill="none"/></g>`)}
    ${rep(6, i => `<g transform="translate(${130 + i * 32} 266)"><path d="M0 0 V-22" stroke="#A16207" stroke-width="1.6"/><circle cx="-4" cy="-10" r="3.6" fill="#EF4444"/><circle cx="4" cy="-16" r="3.2" fill="#EF4444"/><path d="M0 -6 q-6 -4 -8 -10 M0 -14 q6 -2 8 -8" stroke="#16A34A" stroke-width="1.6" fill="none"/></g>`)}
    <g transform="translate(350 230)"><rect x="-5" y="-40" width="10" height="44" fill="#7C4A1E"/><path d="M-5 -24 q-12 -4 -18 -14" stroke="#7C4A1E" stroke-width="4" fill="none"/><circle cx="0" cy="-70" r="38" fill="#3F9142"/><circle cx="-24" cy="-50" r="22" fill="#3F9142"/><circle cx="24" cy="-48" r="22" fill="#358A3C"/><circle cx="-10" cy="-84" r="18" fill="#5DBB63"/>${rep(9, i => `<circle cx="${Math.round(-30 + r() * 60)}" cy="${Math.round(-90 + r() * 50)}" r="4" fill="#EF4444"/>`)}
      <g transform="translate(-22 -36)"><g${A('swayt', 0, 4)}><path d="M0 0 V40 M18 0 V40" stroke="#A8A29E" stroke-width="1"/><rect x="-3" y="40" width="24" height="4" rx="1" fill="#B45309"/></g></g>
      <g transform="translate(16 -10)"><rect x="-8" y="-8" width="16" height="14" fill="#F59E0B"/><path d="M-10 -8 L0 -16 L10 -8Z" fill="#DC2626"/><circle cx="0" cy="-1" r="3" fill="#451A03"/><path d="M0 6 V30" stroke="#7C4A1E" stroke-width="2"/></g></g>
    <g transform="translate(34 230)"><path d="M-12 0 Q-16 -14 -8 -24 Q0 -30 8 -24 Q16 -14 12 0Z" fill="#F59E0B"/>${rep(4, i => `<path d="M${-13 + i} ${-5 - i * 5} H${13 - i}" stroke="#B45309" stroke-width="1.4"/>`)}<path d="M-4 0 Q0 -8 4 0Z" fill="#451A03"/><rect x="-14" y="0" width="28" height="4" fill="#92400E"/>
      ${rep(4, i => `<g${A('fly', i * 1.7, 4 + i)}><g transform="translate(${-14 + i * 12} ${-36 - (i % 2) * 10})"><ellipse rx="4" ry="3" fill="#FDE047"/><path d="M-1.5 -3 V3 M1.5 -3 V3" stroke="#1F2937" stroke-width="1"/><ellipse cx="-1" cy="-4" rx="2.4" ry="1.6" fill="#E0F2FE" opacity=".9"/><ellipse cx="2" cy="-4" rx="2.4" ry="1.6" fill="#E0F2FE" opacity=".9"/></g></g>`)}</g>
    ${[[100, 240], [116, 246]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g${A('sway', i, 6)}><path d="M0 40 V-30" stroke="#3F9142" stroke-width="3"/><path d="M0 10 q-12 -4 -14 -12 q10 0 14 8 M0 -6 q12 -4 14 -12 q-10 0 -14 8" fill="#4CAF50"/><g transform="translate(0 -36)">${rep(12, k => `<ellipse cx="0" cy="-11" rx="4" ry="8" fill="#FACC15" transform="rotate(${k * 30})"/>`)}<circle r="8" fill="#78350F"/><circle r="5" fill="#92400E"/></g></g></g>`).join('')}
    <g transform="translate(70 284)"><path d="M-14 0 L-10 -18 H10 L14 0Z" fill="#60A5FA"/><path d="M10 -14 Q24 -18 26 -26" stroke="#60A5FA" stroke-width="4" fill="none"/><path d="M-10 -14 q-10 -4 -10 6" stroke="#60A5FA" stroke-width="2.6" fill="none"/><ellipse cx="28" cy="-27" rx="4" ry="2" fill="#93C5FD"/></g>
    <g transform="translate(250 276)"><ellipse rx="34" ry="9" fill="#38BDF8"/><ellipse cx="-12" cy="-1" rx="8" ry="3" fill="#22C55E"/><ellipse cx="10" cy="2" rx="7" ry="2.6" fill="#22C55E"/><g${A('bob', 0, 1.8)}><g transform="translate(-12 -6)"><ellipse rx="7" ry="5" fill="#65A30D"/><circle cx="-3" cy="-4" r="2.6" fill="#84CC16"/><circle cx="3" cy="-4" r="2.6" fill="#84CC16"/><circle cx="-3" cy="-4" r="1.2" fill="#111"/><circle cx="3" cy="-4" r="1.2" fill="#111"/><path d="M-3 0 q3 2 6 0" stroke="#365314" fill="none"/></g></g></g>
    <path d="M0 300 V286 Q100 280 200 290 T400 286 V300Z" fill="#4E9A3E"/>
    ${rep(12, i => flower(Math.round(14 + i * 34 + r() * 8), 286, ['#F472B6', '#FDE047', '#A78BFA', '#FB923C', '#F87171'][i % 5], .7, i))}
    ${butterfly(200, 160, '#F472B6', 1, 0)}${butterfly(280, 140, '#FB923C', .8, 3)}
    <g transform="translate(302 226)"><ellipse rx="5" ry="4" fill="#DC2626"/><path d="M0 -4 V4" stroke="#111" stroke-width=".8"/><circle cx="-2" cy="-1" r="1" fill="#111"/><circle cx="2" cy="1.5" r="1" fill="#111"/><circle cx="0" cy="-4.5" r="2" fill="#111"/></g>`,
      lg('js', ['#79C8F7', '#BDE5FB', '#EAF8FF']));
  })();

  const espace = (() => {
    const r = R(141);
    return svg(`<rect width="400" height="300" fill="url(#es)"/>
    <g${A('glo', 0, 8)}><ellipse cx="110" cy="90" rx="150" ry="70" fill="url(#neb1)" transform="rotate(-20 110 90)"/><ellipse cx="300" cy="200" rx="140" ry="60" fill="url(#neb2)" transform="rotate(15 300 200)"/></g><ellipse cx="220" cy="120" rx="120" ry="40" fill="url(#neb3)" transform="rotate(-30 220 120)"/>
    ${sky(150, 7, 300, '#fff', .3, 1.3)}
    ${[[40, 40], [350, 30], [200, 70], [380, 240], [150, 270], [20, 180]].map(([x, y], i) => `<g${A('tw', i * .7, 2.4)}>${star(x, y, 5, '#FFF7D6', 1)}</g>`).join('')}
    <g transform="translate(60 60) rotate(28)"><path d="M0 0 L90 -8 L90 8Z" fill="url(#comet)"/><circle r="6" fill="#E0F2FE"/><circle r="3.5" fill="#fff"/></g>
    <g transform="translate(316 70)"><circle r="34" fill="url(#sat)"/><path d="M-34 -6 Q0 -2 34 -10 M-33 8 Q0 12 33 4 M-28 -18 Q0 -14 28 -22" stroke="#C2410C" stroke-width="2.4" fill="none" opacity=".45"/><path d="M-62 10 A64 16 0 0 1 62 -10" stroke="#FDE68A" stroke-width="6" fill="none" transform="rotate(-10)" opacity=".5"/><path d="M-62 10 A64 16 0 0 0 62 -10" stroke="#FCD34D" stroke-width="6" fill="none" transform="rotate(-10)"/><path d="M-56 12 A58 13 0 0 0 56 -8" stroke="#FEF3C7" stroke-width="1.4" fill="none" transform="rotate(-10)"/></g>
    <g transform="translate(200 40)"><circle r="9" fill="#F87171"/><circle cx="-3" cy="-2" r="2" fill="#DC2626"/><circle cx="3" cy="3" r="1.6" fill="#DC2626"/></g>
    <g transform="translate(26 236)"><circle r="12" fill="#93C5FD"/><path d="M-12 0 Q0 4 12 -2" stroke="#DBEAFE" stroke-width="2" fill="none"/></g>
    <g transform="translate(70 290)"><circle r="96" fill="url(#atm)"/><circle r="80" fill="#2563EB"/><path d="M-60 -50 Q-30 -66 -10 -50 Q0 -30 -30 -26 Q-50 -10 -66 -24Z M10 -72 Q40 -70 50 -50 Q40 -36 20 -44 Q6 -56 10 -72Z M40 -20 Q70 -30 76 -8 Q60 4 44 -6Z" fill="#22C55E"/><g${A('drift', 0, 50)}><path d="M-70 -30 q20 -6 34 0 M-10 -64 q20 -8 40 -2 M20 -26 q14 -4 30 2" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M-80 0 A80 80 0 0 1 0 -80" stroke="#BFDBFE" stroke-width="3" fill="none" opacity=".7"/></g>
    <g transform="translate(176 230)"><circle r="16" fill="#D1D5DB"/><circle cx="-5" cy="-4" r="4" fill="#9CA3AF"/><circle cx="6" cy="5" r="3" fill="#9CA3AF"/><circle cx="4" cy="-8" r="2" fill="#9CA3AF"/><path d="M-16 0 A16 16 0 0 0 16 0" fill="#000" opacity=".12"/></g>
    <g transform="translate(270 160) rotate(40)"><g${A('bob', 0, 3)}><path d="M-10 20 Q0 54 10 20Z" fill="url(#flame)"${A('tw', 0, .5)}/><path d="M-6 20 Q0 40 6 20Z" fill="#FEF08A"/><path d="M-12 18 V-18 Q-12 -40 0 -54 Q12 -40 12 -18 V18Z" fill="#F8FAFC"/><path d="M0 -54 Q12 -40 12 -18 V18 H4 V-18 Q4 -40 0 -54Z" fill="#CBD5E1"/><path d="M-12 -30 Q0 -40 12 -30 Q12 -42 0 -54 Q-12 -42 -12 -30Z" fill="#EF4444"/><circle cy="-10" r="6" fill="#38BDF8" stroke="#64748B" stroke-width="2"/><path d="M-12 6 L-22 22 L-12 18Z M12 6 L22 22 L12 18Z" fill="#EF4444"/><path d="M-12 10 H12" stroke="#EF4444" stroke-width="3"/></g></g>
    ${rep(5, i => `<circle cx="${244 - i * 8}" cy="${190 + i * 6}" r="${2 + i}" fill="#E5E7EB" opacity="${.5 - i * .08}"/>`)}
    <g transform="translate(110 150)"><g${A('bob', 1, 5)}><g transform="rotate(-14)"><path d="M-30 -10 Q-60 -30 -80 -16" stroke="#F8FAFC" stroke-width="1.6" fill="none" stroke-dasharray="3 3"/><rect x="-16" y="-14" width="10" height="24" rx="3" fill="#E2E8F0"/><rect x="-10" y="-12" width="22" height="26" rx="9" fill="#F8FAFC"/><path d="M-6 12 L-10 28 M6 12 L10 28" stroke="#F8FAFC" stroke-width="8" stroke-linecap="round"/><path d="M-10 28 H-4 M10 28 H16" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/><path d="M-8 -2 L-22 -14 M12 -2 L24 6" stroke="#F8FAFC" stroke-width="7" stroke-linecap="round"/><circle cx="1" cy="-22" r="13" fill="#F8FAFC"/><ellipse cx="4" cy="-22" rx="9" ry="7" fill="#1E3A8A"/><path d="M0 -26 q4 -3 8 0" stroke="#93C5FD" stroke-width="2" fill="none"/><rect x="-4" y="0" width="10" height="7" rx="1.5" fill="#60A5FA"/><circle cx="-1" cy="3.5" r="1.2" fill="#EF4444"/><circle cx="3" cy="3.5" r="1.2" fill="#FDE047"/></g></g></g>
    <g transform="translate(350 150)"><g${A('spin', 0, 40)}><rect x="-6" y="-6" width="12" height="12" fill="#FCD34D"/><rect x="-34" y="-4" width="24" height="8" fill="#3B82F6" stroke="#93C5FD" stroke-width=".8"/><rect x="10" y="-4" width="24" height="8" fill="#3B82F6" stroke="#93C5FD" stroke-width=".8"/><path d="M-22 -4 V4 M22 -4 V4 M0 -6 V-14" stroke="#93C5FD" stroke-width=".8"/><circle cy="-15" r="2" fill="#E5E7EB"/></g></g>
    <g transform="translate(330 250)"><g${A('fly', 0, 8)}><ellipse cx="0" cy="-6" rx="10" ry="9" fill="#A7F3D0" opacity=".7"/><circle cx="0" cy="-6" r="5" fill="#4ADE80"/><circle cx="-2" cy="-7" r="1.6" fill="#111"/><circle cx="2" cy="-7" r="1.6" fill="#111"/><path d="M-2 -11 l-2 -5 M2 -11 l2 -5" stroke="#4ADE80" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="24" ry="7" fill="#94A3B8"/><ellipse cx="0" cy="-1" rx="24" ry="4" fill="#CBD5E1"/>${rep(5, i => `<circle cx="${-16 + i * 8}" cy="3" r="1.8" fill="${['#FDE047', '#F472B6', '#67E8F9'][i % 3]}"${A('tw', i * .4, 1)}/>`)}</g></g>
    ${[[240, 270, 7], [380, 100, 5], [150, 30, 4], [30, 120, 6]].map(([x, y, s]) => `<path d="M${x - s} ${y} L${x - s * .4} ${y - s} L${x + s * .8} ${y - s * .7} L${x + s} ${y + s * .3} L${x} ${y + s}Z" fill="#78716C"/><circle cx="${x}" cy="${y - s * .2}" r="${s * .25}" fill="#57534E"/>`).join('')}`,
      lg('es', ['#05071E', '#141246', '#1D1556']) + rg('neb1', '#EC4899', .35) + rg('neb2', '#3B82F6', .4) + rg('neb3', '#A855F7', .3) + lg('comet', ['#BAE6FD', 'rgba(186,230,253,0)'], 1, 0) + `<radialGradient id="sat" cx=".35" cy=".35"><stop offset="0" stop-color="#FDE68A"/><stop offset="1" stop-color="#F59E0B"/></radialGradient>` + rg('atm', '#60A5FA', .55) + lg('flame', ['#F97316', '#FDE047']));
  })();

  const dinos = (() => {
    const r = R(151);
    const cycad = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 Q-6 -16 -3 -30 H3 Q6 -16 5 0Z" fill="#8B5A2B"/>${rep(4, i => `<path d="M-4 ${-6 - i * 7} H4" stroke="#6B3F1D" stroke-width="1.6"/>`)}<g${A('sway', d, 6)}>${rep(7, i => `<path d="M0 -30 Q${-30 + i * 10} ${-60 + Math.abs(i - 3) * 8} ${-44 + i * 14.6} ${-28 + Math.abs(i - 3) * 2}" stroke="#2F8F4E" stroke-width="4.5" fill="none" stroke-linecap="round"/>`)}</g></g>`;
    return svg(`<rect width="400" height="300" fill="url(#ds)"/>
    ${cloud(80, 50, 1.2, '#FFE7C2', '#F7C99A', .9, A('drift', 0, 40))}${cloud(210, 34, .9, '#FFE7C2', '#F7C99A', .85, A('drift', 12, 36))}
    ${peaks(190, [[50, 110, 90], [150, 126, 80]], '#B3869E', '#9A6F87')}
    <g transform="translate(300 0)">${rep(4, i => `<circle cx="${-6 + i * 4}" cy="60" r="${12 + i * 3}" fill="#8B8B95"${A('puff', i * 1.7, 7)}/>`)}<path d="M-110 200 L-24 68 Q0 58 24 68 L110 200Z" fill="#7C5A4E"/><path d="M0 62 Q24 58 24 68 L110 200 L30 200Z" fill="#664A40"/><ellipse cx="0" cy="66" rx="24" ry="7" fill="#F97316"/><ellipse cx="0" cy="66" rx="40" ry="18" fill="url(#lava)"${A('glo', 0, 2.5)}/><path d="M-8 68 Q-18 100 -10 130 Q-4 150 -16 180 M10 68 Q20 110 28 140" stroke="#F97316" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-8 68 Q-18 100 -10 130 M10 68 Q20 110 28 140" stroke="#FDE047" stroke-width="2" fill="none"/></g>
    ${ridge(200, 26, 9, 5, '#6FA36A')}
    ${rep(9, i => `<g transform="translate(${10 + i * 48 + (i % 3) * 9} ${196 + (i % 2) * 4}) scale(${[1, .7, 1.25, .85, 1.1][i % 5]})"><path d="M0 0 V-24" stroke="#5B3A1E" stroke-width="3"/>${rep(5, k => `<path d="M0 -24 q${-18 + k * 9} -10 ${-22 + k * 11} ${-2 + Math.abs(k - 2) * 3}" stroke="#3E7D45" stroke-width="3" fill="none"/>`)}</g>`)}
    <g transform="translate(36 90)"><g${A('fly', 0, 10)}><path d="M0 0 L-18 -8 L-30 4 L-12 0 L0 6 L12 0 L30 4 L18 -8Z" fill="#7C3F5A"/><path d="M0 0 L6 -4 L14 -2 L6 0Z" fill="#7C3F5A"/><path d="M6 -4 L2 -10" stroke="#7C3F5A" stroke-width="2"/></g></g>
    <g transform="translate(180 70) scale(.7)"><g${A('fly', 3, 12)}><path d="M0 0 L-18 -8 L-30 4 L-12 0 L0 6 L12 0 L30 4 L18 -8Z" fill="#7C3F5A"/><path d="M0 0 L6 -4 L14 -2 L6 0Z" fill="#7C3F5A"/></g></g>
    <path d="M0 226 Q120 212 220 228 Q320 240 400 222 V300 H0Z" fill="#86B95C"/>
    <path d="M120 240 Q200 226 300 238 Q260 256 150 254Z" fill="#5FB3D6"/><path d="M150 242 q14 -3 28 0 M220 240 q14 -3 28 0" stroke="#D5F1FF" stroke-width="1.4" fill="none"${A('tw', 0, 3)}/>
    <g transform="translate(236 236)"><g${A('bob', 0, 5)}><path d="M-40 0 Q-36 -30 0 -32 Q30 -30 36 -6 L60 -2 Q36 4 30 4 Z" fill="#4FB39A"/><path d="M-26 -26 Q-44 -60 -36 -104 Q-34 -118 -22 -116 Q-12 -114 -18 -104 Q-28 -60 -8 -30Z" fill="#4FB39A"/><ellipse cx="-24" cy="-114" rx="12" ry="7" fill="#4FB39A"/><circle cx="-28" cy="-116" r="1.6" fill="#1F2937"/><path d="M-34 -110 q4 2 8 0" stroke="#2F7D6A" fill="none"/>${rep(5, i => `<circle cx="${-20 + i * 10}" cy="${-22 + (i % 2) * 4}" r="3" fill="#3B9884"/>`)}<path d="M-30 -2 V8 M-14 2 V10 M12 2 V10 M24 -2 V8" stroke="#3B9884" stroke-width="8" stroke-linecap="round"/></g></g>
    <g transform="translate(118 264)"><g${A('bob', 1, 3)}><ellipse cx="0" cy="0" rx="26" ry="15" fill="#E58E4A"/><path d="M22 -4 Q36 -2 42 -10 Q40 2 24 6Z" fill="#E58E4A"/><path d="M-20 -6 Q-34 -34 -12 -26 Q-6 -16 -14 -6Z" fill="#F7B27A"/><ellipse cx="-30" cy="-2" rx="12" ry="9" fill="#E58E4A"/><path d="M-34 -6 L-50 -12 L-36 -2Z M-26 -10 L-30 -24 L-22 -12Z M-22 -8 L-18 -22 L-16 -8Z" fill="#FFF7ED"/><circle cx="-28" cy="-4" r="1.6" fill="#1F2937"/><path d="M-36 2 q4 2 8 0" stroke="#9A3412" fill="none"/>${rep(4, i => `<circle cx="${-10 + i * 8}" cy="${-6 + (i % 2) * 4}" r="2.2" fill="#C2410C"/>`)}<path d="M-14 12 V20 M-4 14 V20 M10 14 V20 M18 12 V20" stroke="#C2410C" stroke-width="6" stroke-linecap="round"/></g></g>
    <path d="M0 300 V276 Q100 266 200 280 T400 274 V300Z" fill="#6AA845"/>
    <g transform="translate(330 282)"><ellipse cx="0" cy="0" rx="30" ry="9" fill="#A16207"/><path d="M-30 -2 q30 -10 60 0" stroke="#CA8A04" stroke-width="3" fill="none"/>${[[-12, -8, 0], [2, -10, 1], [14, -8, 0]].map(([x, y, c]) => c ? `<g transform="translate(${x} ${y})"><path d="M-7 0 Q-8 -16 0 -16 Q8 -16 7 0Z" fill="#FFF7ED"/><path d="M-7 -6 l3 -3 l3 3 l3 -3 l3 3 l2 -2" stroke="#D6C7A1" fill="none"/><g${A('bob', 0, 2)}><circle cx="0" cy="-12" r="5" fill="#86EFAC"/><circle cx="2" cy="-13" r="1" fill="#111"/></g></g>` : `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="8" fill="#FFF7ED"/><circle cx="${x - 2}" cy="${y - 2}" r="1.4" fill="#A3E635"/><circle cx="${x + 2}" cy="${y + 3}" r="1.2" fill="#A3E635"/>`).join('')}</g>
    ${cycad(380, 270, 1, 0)}${cycad(186, 288, .6, 2)}
    ${fern(10, 300, 1.2, '#2E7D32', 0, 1)}${fern(400, 300, 1.1, '#2E7D32', 1, 3)}${fern(220, 300, .7, '#3E8E41', 0, 2)}
    ${rep(5, i => `<path d="M${190 + i * 22} ${290 + (i % 2) * 4} l-4 -6 m4 6 l0 -7 m0 7 l4 -6" stroke="#4B5E2A" stroke-width="1.6" fill="none"/>`)}
    ${rep(6, i => `<g${A('sway', i, 4)}><path d="M${Math.round(100 + r() * 220)} 300 V${Math.round(280 - r() * 10)}" stroke="#4D7C0F" stroke-width="2.4"/></g>`)}`,
      lg('ds', ['#FFB98A', '#FFD8A8', '#FFF1D0']) + rg('lava', '#FDBA74', .9));
  })();

  const labo = (() => {
    const r = R(161), el = ['#F87171', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6'];
    return svg(`<rect width="400" height="300" fill="#EAF2FB"/>
    ${rep(21, i => `<path d="M${i * 20} 0 V200" stroke="#D6E2F0" stroke-width="1"/>`)}${rep(10, i => `<path d="M0 ${i * 20} H400" stroke="#D6E2F0" stroke-width="1"/>`)}
    <g transform="translate(14 26)"><rect width="90" height="80" rx="4" fill="#8B5A2B"/><rect x="5" y="5" width="80" height="70" fill="url(#lw)"/><path d="M45 5 V75 M5 40 H85" stroke="#8B5A2B" stroke-width="3"/>${cloud(30, 26, .5, '#fff', '#D6EBFA', .95)}<circle cx="70" cy="20" r="7" fill="#FFE066"/><path d="M5 62 Q30 52 60 60 Q74 56 85 60 V75 H5Z" fill="#86CF73"/><rect x="-4" y="78" width="98" height="6" rx="2" fill="#A16207"/>
      <g transform="translate(70 78)"><rect x="-7" y="-12" width="14" height="12" fill="#C2410C"/><g${A('sway', 0, 6)}><path d="M0 -12 Q-8 -26 -2 -36 M0 -12 Q8 -24 6 -34" stroke="#22C55E" stroke-width="3" fill="none"/><circle cx="-2" cy="-38" r="4" fill="#F472B6"/></g></g></g>
    <g transform="translate(130 22)"><rect width="96" height="66" rx="3" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>${rep(6, k => rep(12, i => (k === 0 && i > 0 && i < 11) || (k > 0 && k < 3 && i > 1 && i < 10) ? '' : `<rect x="${4 + i * 7.4}" y="${6 + k * 9.6}" width="6.6" height="8.6" rx="1" fill="${el[(i + k * 2) % 6]}" opacity=".85"/>`))}</g>
    <g transform="translate(270 56)"><circle r="30" fill="#fff" stroke="#CBD5E1" stroke-width="2"/><g${A('spin', 0, 20)}><ellipse rx="24" ry="8" fill="none" stroke="#7C3AED" stroke-width="2"/><ellipse rx="24" ry="8" fill="none" stroke="#7C3AED" stroke-width="2" transform="rotate(60)"/><ellipse rx="24" ry="8" fill="none" stroke="#7C3AED" stroke-width="2" transform="rotate(-60)"/><circle cx="24" r="2.6" fill="#38BDF8"/><circle cx="-12" cy="-20.8" r="2.6" fill="#38BDF8"/></g><circle r="5" fill="#F472B6"/></g>
    <g transform="translate(350 20)"><circle cx="0" cy="22" r="18" fill="#fff" stroke="#475569" stroke-width="3"/>${rep(12, i => `<path d="M${f1(14 * Math.sin(i * Math.PI / 6))} ${f1(22 - 14 * Math.cos(i * Math.PI / 6))} L${f1(16 * Math.sin(i * Math.PI / 6))} ${f1(22 - 16 * Math.cos(i * Math.PI / 6))}" stroke="#475569" stroke-width="1.4"/>`)}<path d="M0 22 V12 M0 22 L8 24" stroke="#1F2937" stroke-width="2" stroke-linecap="round"/><g transform="translate(0 22)"><path d="M0 0 V-14" stroke="#EF4444" stroke-width="1"${A('spin', 0, 60)}/></g></g>
    <rect x="236" y="104" width="160" height="6" rx="2" fill="#A16207"/>${[[250, '#F87171', 26], [272, '#60A5FA', 20], [292, '#FBBF24', 30], [314, '#34D399', 22], [336, '#A78BFA', 26], [358, '#F472B6', 18], [378, '#38BDF8', 24]].map(([x, c, h]) => `<rect x="${x - 7}" y="${104 - h}" width="14" height="${h}" rx="3" fill="#F8FAFC" stroke="#94A3B8"/><rect x="${x - 6}" y="${104 - h * .6}" width="12" height="${h * .6 - 1}" rx="2" fill="${c}" opacity=".8"/><rect x="${x - 8}" y="${102 - h}" width="16" height="4" rx="1" fill="#64748B"/><rect x="${x - 5}" y="${110 - h * .9}" width="10" height="5" fill="#fff" opacity=".9"/>`).join('')}
    <g transform="translate(196 150)"><rect x="-36" y="-50" width="72" height="56" rx="4" fill="#fff" stroke="#CBD5E1" stroke-width="2"/><path d="M-20 -40 Q-10 -26 0 -40 Q10 -54 20 -40 M-20 -4 Q-10 -18 0 -4 Q10 10 20 -4" stroke="#3B82F6" stroke-width="2.4" fill="none"/><path d="M-20 -40 Q-10 -54 0 -40 Q10 -26 20 -40 M-20 -4 Q-10 10 0 -4 Q10 -18 20 -4" stroke="#EF4444" stroke-width="2.4" fill="none"/>${rep(6, i => `<path d="M${-16 + i * 6.6} ${-34 + (i % 2) * 2} V${-10 - (i % 2) * 2}" stroke="${el[i]}" stroke-width="2"/>`)}</g>
    <rect x="0" y="196" width="400" height="104" fill="#E2E8F0"/>${rep(9, i => `<rect x="${i * 50 - (i % 2) * 25}" y="270" width="25" height="30" fill="#CBD5E1"/>`)}
    <rect x="0" y="196" width="400" height="12" fill="#475569"/><rect x="0" y="208" width="400" height="62" fill="#8B5A2B"/>${rep(5, i => `<rect x="${12 + i * 80}" y="216" width="68" height="46" rx="3" fill="#A16207"/><rect x="${40 + i * 80}" y="236" width="12" height="4" rx="2" fill="#FDE68A"/>`)}
    <g transform="translate(60 196)"><path d="M-6 0 V-40 L-22 -12 Q-26 0 -16 0Z" fill="none"/><path d="M-6 -52 V-30 L-24 -6 Q-28 0 -20 0 H20 Q28 0 24 -6 L6 -30 V-52Z" fill="#F8FAFC" opacity=".9" stroke="#94A3B8" stroke-width="1.6"/><path d="M-16 -14 L-24 -6 Q-28 0 -20 0 H20 Q28 0 24 -6 L16 -14Z" fill="#4ADE80"/><rect x="-8" y="-56" width="16" height="5" rx="2" fill="#64748B"/>${rep(5, i => `<circle cx="${-8 + i * 4}" cy="-10" r="${1.2 + (i % 3) * .6}" fill="#DCFCE7"${A('rise', i * 1.1, 3 + i % 2)}/>`)}</g>
    <g transform="translate(120 196)"><circle cy="-20" r="18" fill="#F8FAFC" opacity=".9" stroke="#94A3B8" stroke-width="1.6"/><rect x="-5" y="-50" width="10" height="16" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.6"/><path d="M-17 -16 A17 17 0 0 0 17 -16Z" fill="#F472B6"/><path d="M-17 -16 Q0 -12 17 -16" stroke="#FBCFE8" stroke-width="2" fill="none"/>${rep(3, i => `<circle cx="${-2 + i * 2}" cy="-56" r="4" fill="#FBCFE8"${A('puff', i * 2.3, 7)}/>`)}<path d="M-14 0 L-18 6 M14 0 L18 6 M-18 6 H18" stroke="#64748B" stroke-width="2"/><path d="M-6 10 Q0 2 6 10 Q0 16 -6 10Z" fill="#3B82F6"${A('tw', 0, .6)}/><rect x="-4" y="10" width="8" height="8" fill="#64748B"/></g>
    <g transform="translate(188 196)"><rect x="-26" y="-4" width="52" height="4" fill="#B45309"/><rect x="-26" y="-20" width="52" height="4" fill="#B45309"/><path d="M-24 0 V-24 M24 0 V-24" stroke="#B45309" stroke-width="3"/>${rep(4, i => `<rect x="${-19 + i * 12}" y="-38" width="7" height="34" rx="3.5" fill="#F8FAFC" stroke="#94A3B8"/><rect x="${-18 + i * 12}" y="${-24 + (i % 2) * 6}" width="5" height="${18 - (i % 2) * 6}" rx="2.5" fill="${['#F87171', '#FBBF24', '#60A5FA', '#A78BFA'][i]}"/>`)}</g>
    <g transform="translate(260 196)"><rect x="-22" y="-6" width="40" height="6" rx="2" fill="#334155"/><path d="M8 -6 Q14 -30 0 -50" stroke="#475569" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-14" y="-74" width="12" height="34" rx="3" fill="#334155" transform="rotate(-20 -8 -57)"/><rect x="-22" y="-30" width="22" height="4" rx="1" fill="#64748B"/><circle cx="12" cy="-30" r="5" fill="#94A3B8"/><circle cx="-6" cy="-36" r="2.6" fill="#38BDF8"/></g>
    <g transform="translate(316 196)"><path d="M-12 0 V-30 A12 12 0 0 1 12 -30 V0 H4 V-30 A4 4 0 0 0 -4 -30 V0Z" fill="#EF4444"/><rect x="-12" y="-6" width="8" height="6" fill="#CBD5E1"/><rect x="4" y="-6" width="8" height="6" fill="#CBD5E1"/>${rep(4, i => `<circle cx="${-24 + i * 4}" cy="${-4 - i * 3}" r="1.4" fill="#475569"/>`)}</g>
    <g transform="translate(370 168)"><circle r="40" fill="url(#bulb)"${A('glo', 0, 3)}/><path d="M-10 6 Q-18 -4 -14 -14 Q-8 -26 0 -26 Q8 -26 14 -14 Q18 -4 10 6Z" fill="#FEF9C3" stroke="#F59E0B" stroke-width="1.6"/><rect x="-8" y="6" width="16" height="10" rx="2" fill="#94A3B8"/><path d="M-4 0 L-2 -12 L2 -6 L4 -12 L6 0" stroke="#F59E0B" stroke-width="1.2" fill="none"/><path d="M0 16 V28" stroke="#475569" stroke-width="3"/><ellipse cx="0" cy="28" rx="10" ry="3" fill="#475569"/></g>
    <g transform="translate(30 290)"><g${A('drift', 0, 14)}><rect x="-14" y="-28" width="28" height="22" rx="6" fill="#CBD5E1"/><rect x="-8" y="-22" width="16" height="8" rx="3" fill="#1E293B"/><circle cx="-4" cy="-18" r="2" fill="#38BDF8"${A('tw', 0, 1)}/><circle cx="4" cy="-18" r="2" fill="#38BDF8"${A('tw', 0, 1)}/><path d="M0 -28 V-34" stroke="#94A3B8" stroke-width="1.6"/><circle cy="-35" r="2.4" fill="#EF4444"/><rect x="-10" y="-6" width="20" height="5" rx="2" fill="#94A3B8"/><circle cx="-8" cy="0" r="3.4" fill="#475569"/><circle cx="8" cy="0" r="3.4" fill="#475569"/></g></g>`,
      lg('lw', ['#7DD3FC', '#E0F2FE']) + rg('bulb', '#FEF08A', .7));
  })();

  function contes(sky, hill, e) {
    return svg(`<rect width="400" height="300" fill="${sky}"/><path d="M0 220 Q100 170 200 210 T400 200 V300 H0Z" fill="${hill}"/><text x="300" y="190" font-size="90" text-anchor="middle">${e}</text>`);
  }
  window.DECOR = {
    maths: [[/*i18n*/'la nuit magique', nuit], [/*i18n*/'la forêt enchantée', foret], [/*i18n*/'l\'arc-en-ciel des licornes', licornes], [/*i18n*/'le château des nombres', chateau]],
    dictee: [[/*i18n*/'la ville au coucher du soleil', ville], [/*i18n*/'la scène de concert', scene], [/*i18n*/'la fête foraine', foire], [/*i18n*/'la bibliothèque', biblio]],
    geo: [[/*i18n*/'l\'île au trésor', ile], [/*i18n*/'le fond marin', fond], [/*i18n*/'la montagne enneigée', neige], [/*i18n*/'le désert et l\'oasis', desert]],
    science: [[/*i18n*/'le jardin', jardin], [/*i18n*/'l\'espace', espace], [/*i18n*/'la vallée des dinosaures', dinos], [/*i18n*/'le laboratoire', labo]],
    // 4.80 Lecture: drawn by AI (newlook.js DEC); a simple sky and hills as the fallback
    lecture: [[/*i18n*/'le pays des contes', contes('#BFE3FF', '#86C26B', '🏰')], [/*i18n*/'la chambre des histoires du soir', contes('#3B2F6B', '#6D5BA8', '🌙')],
      [/*i18n*/'le village des contes', contes('#FDE7C8', '#A3C46B', '🏡')], [/*i18n*/'le royaume dans les nuages', contes('#E0F2FE', '#FFFFFF', '☁️')]],
    // Histoire (backlog CON-09): AI drawings to come (newlook.js DEC); the same simple sky and hills as the fallback
    histoire: [[/*i18n*/'la grotte ornée', contes('#5B3A29', '#8B5E3C', '🔥')], [/*i18n*/'le forum romain', contes('#FDE7C8', '#D6C3A0', '🏛️')],
      [/*i18n*/'la cour du château fort', contes('#BFDBFE', '#94A3B8', '🏰')], [/*i18n*/'le musée d\'histoire', contes('#F5F5F4', '#D6D3D1', '🏺')]],
    // Orthographe (backlog CON-07): AI drawings to come
    orthographe: [[/*i18n*/'la salle d\'écriture', contes('#EDE9FE', '#C4B5FD', '✍️')], [/*i18n*/'la grande bibliothèque', contes('#FDE7C8', '#B45309', '📚')],
      [/*i18n*/'l\'atelier de calligraphie', contes('#FFF7ED', '#FDBA74', '🖋️')], [/*i18n*/'la forêt des plumes', contes('#E0F2FE', '#86C26B', '🪶')]],
    // Grammaire (backlog CON-44): AI drawings to come
    grammaire: [[/*i18n*/'le bureau de l\'inspecteur', contes('#CCFBF1', '#C2A878', '🔍')], [/*i18n*/'la rue des enquêtes', contes('#E0E7FF', '#94A3B8', '🏙️')],
      [/*i18n*/'la bibliothèque aux secrets', contes('#FDE7C8', '#8A5A2B', '📚')], [/*i18n*/'le grenier mystérieux', contes('#F5F5F4', '#A8A29E', '🕯️')]]
  };
  window.decorStill = s => String(s).replace(ANIM, '');
  window.DECOR_BLANK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/></svg>';
})();
