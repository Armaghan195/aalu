{
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOOP = { finished: Promise.resolve(), cancel() {} };
const anim = (el, k, o) => (!reduce && el && el.animate) ? el.animate(k, o) : NOOP;
const rs = n => 'Rs\u00a0' + Math.round(n).toLocaleString('en-PK');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

/* ================= art ================= */
const SHADOW = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="6" fill="#0e2a47" opacity=".18"/>`;
const LOGO = 'assets/aalu-logo.png', LOGO_R = 316 / 937;
const logo = (x, y, s) => { const w = s * 3.3, h = w * LOGO_R; return `<image href="${LOGO}" x="${(x - w / 2).toFixed(1)}" y="${(y - h * .78).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`; };

/* mascot drawn in the style of the Aalu logo potato: outlined, dot eyes, freckles, stick legs */
function spud(mood = 'happy', wave = false) {
  const INK = '#2a1d13';
  const mouths = {
    calm: `<path d="M55 61 L61 61" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
    happy: `<path d="M53 59 Q58 64.5 63 59" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    wow: `<ellipse cx="58" cy="62" rx="3" ry="3.8" fill="${INK}"/>`,
    love: `<path d="M51 58 Q58 68 65 58 Z" fill="${INK}"/>`
  };
  return `<g class="spud ${wave ? 'wave' : ''}">
  <ellipse cx="60" cy="145" rx="30" ry="4.5" fill="#0e2a47" opacity=".2"/>
  <g stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M47 128 L44 143 L36 144"/><path d="M73 128 L77 143 L85 144"/>
    <path d="M24 84 L12 96"/><path class="arm-r" d="M96 78 L109 62"/>
  </g>
  <path d="M57 9C79 7 91 29 95 54C99 81 105 106 90 122C76 136 45 135 31 121C17 107 19 83 25 59C31 34 38 11 57 9Z" fill="#8f6f4e" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M90 66C97 92 99 110 87 121C73 133 46 132 33 120C57 126 83 115 90 66Z" fill="#7a5b3d"/>
  <path d="M36 40C39 27 46 18 56 16" stroke="#a98763" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="#c98f80" opacity=".6"><circle cx="43" cy="55" r="5.5"/><circle cx="73" cy="54" r="5.5"/></g>
  <g fill="#6b4c33"><circle cx="41" cy="54" r="1"/><circle cx="44.5" cy="56.5" r="1"/><circle cx="45" cy="53" r="1"/><circle cx="71" cy="53" r="1"/><circle cx="74.5" cy="55.5" r="1"/><circle cx="75" cy="52" r="1"/></g>
  <g class="look"><g class="eyes"><circle cx="52.5" cy="45" r="3.4" fill="${INK}"/><circle cx="64" cy="44.5" r="3.4" fill="${INK}"/></g></g>
  ${mouths[mood] || mouths.happy}
  </g>`;
}
const mascot = (mood, wave) => `<svg viewBox="0 0 120 150" aria-hidden="true">${spud(mood, wave)}</svg>`;

function sticks(seed, o) {
  const r = rnd(seed);
  const { w = 9, fill = '#f9cf4f', edge = '#e3a72f', tip = '#fbe08a', top = 20, bottom = 96, spread = 36, count = 11, skin = false, crumbs = false, cx = 80 } = o;
  let g = '';
  for (let i = 0; i < count; i++) {
    const x = cx - spread + 2 * spread * (i / (count - 1)) + (r() - .5) * 8;
    const y = top + r() * 22;
    const rot = (x - cx) * .32 + (r() - .5) * 10;
    const h = bottom - y, L = (x - w / 2).toFixed(1);
    let c = '';
    if (crumbs) for (let k = 0; k < 5; k++) c += `<circle cx="${(x - w / 2 + 2 + r() * (w - 4)).toFixed(1)}" cy="${(y + 4 + r() * (h - 10)).toFixed(1)}" r="1.3" fill="${edge}"/>`;
    g += `<g transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${bottom})"><rect x="${L}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="3" fill="${fill}"/><rect x="${(x + w / 2 - 3).toFixed(1)}" y="${y.toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="1.5" fill="${edge}"/>${skin ? `<rect x="${L}" y="${y.toFixed(1)}" width="2.6" height="${h.toFixed(1)}" rx="1" fill="#9c6a3a"/>` : ''}<rect x="${L}" y="${y.toFixed(1)}" width="${w}" height="3.5" rx="1.75" fill="${tip}"/>${c}</g>`;
  }
  return g;
}
const FRIES = {
  house: { w: 9, count: 12 },
  belgian: { w: 14, count: 9, spread: 32 },
  skin: { w: 10, count: 11, skin: true, fill: '#f4c149' }
};
function carton(inner, mark = true) {
  return `${SHADOW(80, 151, 50)}${inner}
  <path d="M33 88 L127 88 L115 148 L45 148Z" fill="#29a9e1"/>
  <path d="M104 88 L127 88 L115 148 L97 148Z" fill="#1d8cc2"/>
  <path d="M33 88 L127 88 L125.6 95 L34.4 95Z" fill="#62c4ef"/>
  <circle cx="52" cy="104" r="2" fill="#fce27a" opacity=".8"/><circle cx="62" cy="140" r="2" fill="#f2a93b" opacity=".8"/><circle cx="106" cy="138" r="2" fill="#fce27a" opacity=".7"/>
  ${mark ? logo(78, 128, 19) : ''}`;
}
const TOP = {
  cheese: '<path d="M34 84 C44 70 58 78 68 72 C80 64 92 76 104 70 C116 66 126 76 128 88 C110 92 96 88 84 94 C70 90 50 96 34 88Z" fill="#f5b335"/><path d="M60 90 q2 6 0 9 M100 89 q2 6 0 8" stroke="#f5b335" stroke-width="5" stroke-linecap="round"/>',
  drizzle: c => `<path d="M38 79 q8 -9 16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`,
  parsley: pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#3d9a4a"/>`).join('')
};
const PARS = [[44, 76], [58, 70], [70, 80], [86, 72], [98, 82], [112, 74], [122, 84], [52, 86], [92, 88]];
function tray(v) {
  const r = rnd(v.length * 31 + 7);
  let fr = '';
  for (let i = 0; i < 22; i++) {
    const x = 34 + r() * 92, y = 72 + r() * 22, a = (r() - .5) * 80;
    fr += `<g transform="rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"><rect x="${(x - 16).toFixed(0)}" y="${(y - 4.5).toFixed(0)}" width="32" height="9" rx="3" fill="#f9cf4f"/><rect x="${(x - 16).toFixed(0)}" y="${(y + 1.5).toFixed(0)}" width="32" height="3" rx="1.5" fill="#e3a72f"/></g>`;
  }
  let top = '';
  if (v === 'garlic') top = [[46, 80], [64, 74], [82, 84], [104, 76], [118, 86]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="#ffe58a" opacity=".9"/>`).join('') + [[54, 78], [76, 72], [96, 86], [110, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#f6ecd0"/>`).join('') + TOP.parsley(PARS);
  if (v === 'mushroom') top = TOP.cheese + [[50, 78], [72, 72], [94, 80], [114, 76], [62, 88], [106, 88]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-3" y="-1" width="6" height="7" rx="2" fill="#efe1c8"/><path d="M-9 0 a9 7 0 0 1 18 0z" fill="#8a6447"/></g>`).join('') + TOP.parsley(PARS.slice(0, 6));
  if (v === 'chicken') top = TOP.cheese + [[46, 76], [66, 70], [88, 78], [108, 72], [58, 86], [98, 88], [120, 82]].map(([x, y], i) => `<g transform="rotate(${i * 23 % 40 - 20} ${x} ${y})"><rect x="${x - 6}" y="${y - 5}" width="12" height="10" rx="3" fill="#d38f4e"/><rect x="${x - 6}" y="${y - 5}" width="12" height="3" rx="1.5" fill="#e8b47c"/></g>`).join('') + TOP.drizzle('#fff7e6');
  if (v === 'beef') top = TOP.cheese + [[46, 78, 5], [60, 72, 4], [76, 80, 6], [92, 72, 5], [108, 80, 4], [120, 76, 5], [66, 88, 4], [100, 88, 5]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#6a3621"/><circle cx="${x - 1}" cy="${y - 1.5}" r="${s / 3}" fill="#8b4c31"/>`).join('') + [[54, 84], [86, 82], [114, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#8bb04a"/><circle cx="${x}" cy="${y}" r="2.4" fill="#c4dc84"/>`).join('') + TOP.drizzle('#f4a08f');
  return `${SHADOW(80, 149, 58)}
  <path d="M26 98 L134 98 L128 86 L32 86Z" fill="#167cb0"/>
  ${fr}${top}
  <path d="M16 96 L144 96 L132 144 L28 144Z" fill="#29a9e1"/>
  <path d="M112 96 L144 96 L132 144 L104 144Z" fill="#1d8cc2"/>
  <path d="M16 96 L144 96 L142.7 102 L17.3 102Z" fill="#62c4ef"/>
  ${logo(74, 131, 19)}`;
}
function kumpir() {
  const dots = (c, pts, r = 3) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  return `${SHADOW(80, 146, 56)}
  <ellipse cx="80" cy="90" rx="52" ry="28" fill="#8a5d34"/>
  <ellipse cx="80" cy="86" rx="44" ry="20" fill="#fbe29a"/>
  <path d="M44 84 Q80 64 116 84" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${dots('#f6c22e', [[56, 82], [64, 90], [98, 80], [104, 90], [84, 76], [72, 78]], 3)}
  ${dots('#e8584a', [[60, 76], [90, 88], [110, 84], [76, 92]], 3.4)}
  ${dots('#3d9a4a', [[68, 84], [94, 78], [52, 90], [100, 94]], 2.6)}
  ${[[82, 86], [62, 96], [108, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#1b1b1b" stroke-width="2.6"/>`).join('')}
  <path d="M48 80 q8 -8 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#f5b335" stroke-width="4" stroke-linecap="round"/>
  <path d="M18 92 Q80 156 142 92 Q138 122 80 134 Q22 122 18 92Z" fill="#d3dbe2"/>
  <path d="M110 112 Q132 104 142 92 Q138 122 96 132Z" fill="#b6c1ca"/>
  <path d="M26 104 Q52 124 80 126" stroke="#f1f5f8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function dipCup(color) {
  return `${SHADOW(80, 140, 40)}
  <g transform="rotate(-24 100 60)"><rect x="94" y="18" width="12" height="64" rx="3" fill="#f9cf4f"/><rect x="103" y="18" width="3" height="64" rx="1.5" fill="#e3a72f"/></g>
  <path d="M44 80 L116 80 L106 136 L54 136Z" fill="#eef4f8"/>
  <path d="M97 80 L116 80 L106 136 L91 136Z" fill="#d3dee6"/>
  <ellipse cx="80" cy="80" rx="36" ry="10" fill="#f6f9fb"/>
  <ellipse cx="80" cy="81" rx="31" ry="7.5" fill="${color}"/>
  <path d="M60 79 q10 -5 22 -2" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M50.6 100 L109.4 100 L106.2 118 L53.8 118Z" fill="#29a9e1"/>
  ${logo(79, 114, 14)}`;
}
function rings() {
  const pos = [[58, 82], [100, 80], [80, 62], [56, 50], [104, 48], [80, 30]];
  return carton(pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#cf8a35" stroke-width="11"/><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#f1bd5e" stroke-width="5"/><path d="M${x - 12} ${y - 8} a14 14 0 0 1 10 -7" stroke="#fde7a8" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join(''));
}
function burger(v = 'oklahoma') {
  const out = []; let y = 138;
  const add = (h, fn) => { y -= h; out.push(fn(y, h)); };
  const bun = '#f2b545', bunDk = '#d9952c';
  add(20, (y, h) => `<path d="M30 ${y} H130 Q131 ${y + h} 118 ${y + h} H42 Q29 ${y + h} 30 ${y}Z" fill="${bunDk}"/><rect x="30" y="${y}" width="100" height="6" rx="3" fill="${bun}"/>`);
  const patty = (y, h) => `<rect x="23" y="${y}" width="114" height="${h}" rx="${h / 2}" fill="#6a3621"/>${[30, 46, 62, 78, 94, 110, 126].map((x, i) => `<circle cx="${x}" cy="${y + (i % 2 ? 2 : h - 2)}" r="3.2" fill="#4a2414"/>`).join('')}<path d="M34 ${y + 4} H124" stroke="#8a4a2b" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="7 9"/>`;
  const cheese = (y) => `<path d="M24 ${y} H136 L130 ${y + 5} L121 ${y + 17} L112 ${y + 5} H60 L50 ${y + 19} L41 ${y + 5} L30 ${y + 5}Z" fill="#f7b733"/><path d="M28 ${y + 1.5} H132" stroke="#fbd77a" stroke-width="2" stroke-linecap="round"/>`;
  const onions = (y) => `<path d="M30 ${y + 3} q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#b8763b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M36 ${y + 1} q6 6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#e2b77d" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const mush = (y) => `<path d="M26 ${y + 3} Q80 ${y - 3} 134 ${y + 3} L132 ${y + 8} q-3 11 -6 0 L102 ${y + 8} q-3 15 -6 0 L66 ${y + 8} q-3 12 -6 0 L34 ${y + 8}Z" fill="#ecd9b0"/>${[[46, 1], [74, 0], [104, 1], [122, 0]].map(([x, k]) => `<path d="M${x - 6} ${y + 4 + k} a6 5 0 0 1 12 0Z" fill="#8a6447"/><rect x="${x - 2}" y="${y + 4 + k}" width="4" height="3" fill="#d6b48a"/>`).join('')}`;
  const special = (y) => `<path d="M30 ${y + 2} l10 5 l10 -5 l10 5 l10 -5 l10 5 l10 -5 l10 5 l10 -5 l10 5 l10 -5" stroke="#ef7f55" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (v === 'special') { add(13, patty); add(4, cheese); add(13, patty); add(4, cheese); add(6, mush); out.push(special(y - 1)); }
  else if (v === 'mushroom') { add(14, patty); add(4, cheese); add(10, y0 => mush(y0 + 3)); }
  else { add(14, patty); add(4, cheese); add(5, onions); }
  const b = y + 1, top = b - (v === 'special' ? 40 : 44);
  out.push(`<path d="M26 ${b} Q26 ${top} 80 ${top} Q134 ${top} 134 ${b}Z" fill="${bun}"/><path d="M106 ${top + 6} Q134 ${top + 16} 134 ${b} L114 ${b} Q118 ${top + 22} 106 ${top + 6}Z" fill="${bunDk}"/><path d="M42 ${b - 18} Q46 ${top + 10} 64 ${top + 6}" stroke="#fbe0a0" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  return `${SHADOW(80, 146, 56)}${out.join('')}`;
}
const svg = s => `<svg viewBox="0 0 160 160" aria-hidden="true">${s}</svg>`;
function art(key) {
  const [t, v] = key.split(':');
  if (t === 'fries') return svg(carton(sticks(v.length * 53, FRIES[v])));
  if (t === 'bowl') return svg(tray(v));
  if (t === 'kumpir') return svg(kumpir());
  if (t === 'sticks') return svg(carton(sticks(17, v === 'hot' ? { w: 15, count: 6, spread: 28, top: 14, fill: '#d85a2c', edge: '#a8381a', tip: '#f08a54', crumbs: true } : { w: 15, count: 6, spread: 28, top: 14, fill: '#e9a842', edge: '#c07d24', tip: '#f6cd7c', crumbs: true }) + '<path d="M88 22 q4 -10 -2 -18" stroke="#fff6dc" stroke-width="6" fill="none" stroke-linecap="round"/>'));
  if (t === 'rings') return svg(rings());
  if (t === 'dip') return svg(dipCup((DIPS.find(d => d.id === v) || DIPS[0]).color));
  if (t === 'burger') return svg(burger(v));
  return svg(burger());
}
function scene() {
  const r = rnd(42), cols = ['#f2a93b', '#e8584a', '#1e7fb0', '#29a9e1', '#fce27a'];
  let dots = '';
  for (let i = 0; i < 46; i++) dots += `<circle cx="${(84 + r() * 352).toFixed(0)}" cy="${(262 + r() * 148).toFixed(0)}" r="${(2.5 + r() * 2.5).toFixed(1)}" fill="${cols[i % 5]}"/>`;
  const fry = (x, y, a, cls) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="float ${cls}"><rect x="-6" y="-26" width="12" height="52" rx="3" fill="#f9cf4f"/><rect x="3" y="-26" width="3" height="52" rx="1.5" fill="#e3a72f"/><rect x="-6" y="-26" width="12" height="4" rx="2" fill="#fbe08a"/></g></g>`;
  return `<svg viewBox="0 0 520 460" role="img" aria-label="A cartoon potato waving next to a blue box of fries">
  <circle cx="270" cy="228" r="206" fill="var(--bg2)"/>
  <g transform="rotate(-7 260 330)"><rect x="70" y="252" width="380" height="168" rx="12" fill="#fdfcf7"/><rect x="70" y="252" width="380" height="14" rx="7" fill="#eef1ea"/>${dots}</g>
  <g class="steam" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"><path d="M214 96 q-16 -22 0 -44 t0 -44"/><path d="M258 84 q-16 -22 0 -44 t0 -44"/><path d="M300 98 q-16 -22 0 -44 t0 -44"/></g>
  <g transform="translate(92 54) scale(2.15)">${carton(sticks(4 * 53, FRIES.house))}</g>
  <g transform="translate(38 318) scale(.82)">${dipCup('#f4a08f')}</g>
  <g transform="translate(352 196) scale(1.3)"><g class="bob" id="hero-spud">${spud('happy', true)}</g></g>
  ${fry(70, 120, -30, 'f1')}${fry(462, 110, 24, 'f2')}${fry(46, 250, -14, 'f3')}
  </svg>`;
}

/* ================= data ================= */
const DIPS = [
  { id: 'garlic', label: 'Garlic mayo', price: 120, color: '#fbf1d6' },
  { id: 'pink', label: 'Pink sauce', price: 120, color: '#f4a08f' },
  { id: 'mustard', label: 'Honey mustard', price: 120, color: '#f2b632' },
  { id: 'bbq', label: 'Smoky BBQ', price: 120, color: '#7a2e1c' }
];
const G = {
  cut: { id: 'cut', label: 'Choose your cut', one: true, opts: [{ id: 'house', label: 'House special', price: 0 }, { id: 'belgian', label: 'Belgian thick cut', price: 40 }, { id: 'skin', label: 'Skin-on', price: 0 }] },
  size: { id: 'size', label: 'Size', one: true, opts: [{ id: 'reg', label: 'Regular', price: 0 }, { id: 'lg', label: 'Large', price: 200 }] },
  dips: { id: 'dips', label: 'Add dips', max: 3, opts: DIPS.map(({ id, label, price }) => ({ id, label, price })) },
  extra: { id: 'extra', label: 'Extras', opts: [{ id: 'cheese', label: 'Cheese sauce', price: 150 }, { id: 'jalapeno', label: 'Jalapeños', price: 80 }, { id: 'peri', label: 'Peri peri dust', price: 60 }] },
  load: { id: 'load', label: 'Load it up', opts: [{ id: 'xcheese', label: 'Extra cheese', price: 150 }, { id: 'corn', label: 'Sweet corn', price: 80 }, { id: 'jal', label: 'Jalapeños', price: 80 }, { id: 'olive', label: 'Olives', price: 100 }] },
  bx: { id: 'bx', label: 'Make it yours', opts: [{ id: 'patty', label: 'Extra patty', price: 400 }, { id: 'slice', label: 'Extra cheese slice', price: 100 }, { id: 'fries', label: 'Add house fries', price: 350 }] },
  pcs: { id: 'pcs', label: 'How many', one: true, opts: [{ id: '6', label: '6 pieces', price: 0 }, { id: '10', label: '10 pieces', price: 350 }] }
};
const DEFAULTS = ['reg', '6', 'house'];
const CATS = [
  { id: 'fries', name: 'Fries', sub: 'Three cuts, so you have variety.' },
  { id: 'burgers', name: 'Burgers', sub: 'Smashed patties in a pillowy potato bun. New on the menu.' },
  { id: 'bowls', name: 'Loaded bowls', sub: 'Four preset bowls and a loaded baked potato.' },
  { id: 'sides', name: 'Sides', sub: 'Crunchy things for the table.' },
  { id: 'dips', name: 'Dips', sub: 'Every aalu deserves a dip.' }
];
const FG = ['size', 'dips', 'extra'], BG = ['cut', 'size', 'dips', 'extra'];
const MENU = [
  { id: 'house', cat: 'fries', name: 'House special fries', d: 'Our signature cut, seasoned in-house. Crisp outside, fluffy inside.', p: 550, tag: 'Signature', art: 'fries:house', g: FG },
  { id: 'belgian', cat: 'fries', name: 'Belgian fries', d: 'Thick cut and double fried. Built for dipping.', p: 590, art: 'fries:belgian', g: FG },
  { id: 'skin', cat: 'fries', name: 'Skin-on fries', d: 'Rustic cut with the skin left on for extra crunch.', p: 550, art: 'fries:skin', g: FG },
  { id: 'garlicbowl', cat: 'bowls', name: 'Garlic butter parsley fries', d: 'Fries tossed in garlic butter and fresh parsley.', p: 750, art: 'bowl:garlic', g: BG },
  { id: 'mushroom', cat: 'bowls', name: 'Garlic mushroom cheese bowl', d: 'Garlic mushrooms and molten cheese sauce over fries.', p: 950, art: 'bowl:mushroom', g: BG },
  { id: 'chicken', cat: 'bowls', name: 'Chicken cheese loaded', d: 'Seasoned chicken, cheese sauce and a creamy drizzle.', p: 1050, art: 'bowl:chicken', g: BG },
  { id: 'beef', cat: 'bowls', name: 'Beef smash loaded', d: 'Smashed beef, cheese sauce, pickles and pink sauce.', p: 1150, art: 'bowl:beef', g: BG },
  { id: 'kumpir', cat: 'bowls', name: 'Kumpir loaded', d: 'A whole baked potato, butter-mashed and loaded to the top.', p: 990, art: 'kumpir', g: ['load', 'dips'] },
  { id: 'nashville', cat: 'sides', name: 'Nashville mozzarella sticks', d: 'Hot Nashville spice over a long cheese pull.', p: 790, tag: 'Spicy', hot: true, art: 'sticks:hot', g: ['pcs', 'dips'] },
  { id: 'mild', cat: 'sides', name: 'Mild mozzarella sticks', d: 'Golden crumb, gooey middle, no heat.', p: 750, art: 'sticks:mild', g: ['pcs', 'dips'] },
  { id: 'rings', cat: 'sides', name: 'Onion rings', d: 'Thick rings in a crisp golden batter.', p: 590, art: 'rings', g: ['dips'] },
  ...DIPS.map(x => ({ id: 'dip-' + x.id, cat: 'dips', name: x.label, d: 'A generous cup for dipping.', p: x.price, art: 'dip:' + x.id, g: [] })),
  { id: 'oklahoma', cat: 'burgers', name: 'Oklahoma Burger', d: 'Your classic beef burger: a smashed patty with grilled onions and cheese in a pillowy potato bun.', p: 990, tag: 'New', art: 'burger:oklahoma', g: ['bx', 'dips'] },
  { id: 'melt', cat: 'burgers', name: 'Mushroom Melt', d: 'Creamy mushroom sauce dripping over our smashed patty, with a slice of cheese and our potato bun.', p: 1150, art: 'burger:mushroom', g: ['bx', 'dips'] },
  { id: 'special', cat: 'burgers', name: 'The Special One', d: 'A double patty with cheese, mushroom sauce and our special sauce, packed into our potato bun.', p: 1590, tag: 'Double patty', art: 'burger:special', g: ['bx', 'dips'] }
];
const byId = Object.fromEntries(MENU.map(m => [m.id, m]));

/* ================= state ================= */
const FORM0 = { when: 'asap', how: 'counter', pay: 'applepay', name: '', phone: '', car: '', plate: '', party: '2' };
let S = { cart: [], mode: 'pickup', form: { ...FORM0 }, step: 0, order: null, wait: 20 };
let cur = null, lastFocus = null, trackTimer = 0;
const save = () => { try { localStorage.setItem('aalu-v1', JSON.stringify({ cart: S.cart, mode: S.mode, form: S.form, order: S.order })); } catch (e) {} };
const loadLocal = () => { try { return JSON.parse(localStorage.getItem('aalu-v1') || 'null'); } catch (e) { return null; } };
const count = () => S.cart.reduce((a, l) => a + l.qty, 0);
const total = () => S.cart.reduce((a, l) => a + l.qty * l.unit, 0);
const unit = (m, sel) => m.p + Object.entries(sel).reduce((s, [g, ids]) => s + ids.reduce((a, i) => a + (G[g].opts.find(o => o.id === i) || { price: 0 }).price, 0), 0);
const summary = l => {
  const parts = Object.entries(l.sel).flatMap(([g, ids]) => ids.filter(i => !DEFAULTS.includes(i)).map(i => (G[g].opts.find(o => o.id === i) || {}).label)).filter(Boolean);
  if (l.note) parts.push('“' + l.note + '”');
  return parts.join(', ');
};

/* ================= render: page ================= */
function renderPage() {
  $('#deliv-spud').innerHTML = mascot('wow');
  $('#toast-spud').innerHTML = mascot('love');
  $('#scene').innerHTML = scene();
  $('#tabs').innerHTML = CATS.map(c => `<button type="button" data-act="tab" data-id="${c.id}" id="t-${c.id}">${c.name}</button>`).join('') + '<span class="ind" id="ind" aria-hidden="true"></span>';
  $('#menu').innerHTML = '<p class="sample">Sample prices, descriptions and dip names until the final menu arrives.</p>' +
    CATS.map(c => `<section class="cat" id="c-${c.id}" data-cat="${c.id}"><h2>${c.name}</h2><p class="sub">${c.sub}</p><div class="grid">${MENU.filter(m => m.cat === c.id).map(card).join('')}</div></section>`).join('');
}
const card = m => m.soon
  ? `<article class="card soon"><div class="art">${art(m.art)}</div><div><span class="tag" style="position:static;display:inline-block">Coming soon</span><h3>${m.name}</h3><p class="d">${m.d}</p><button class="btn" type="button" data-act="waitlist" data-id="burgers">Notify me</button></div></article>`
  : `<article class="card" tabindex="0" data-act="open" data-id="${m.id}" aria-label="${esc(m.name)}, ${rs(m.p)}">
    ${m.tag ? `<span class="tag ${m.hot ? 'hot' : ''}">${m.tag}</span>` : ''}
    <div class="art">${art(m.art)}</div>
    <h3>${m.name}</h3><p class="d">${m.d}</p>
    <div class="row"><span class="price">${rs(m.p)}</span><button type="button" class="add" data-act="${m.g.length ? 'open' : 'quick'}" data-id="${m.id}" aria-label="Add ${esc(m.name)}">+</button></div>
  </article>`;

function placeThumb() {
  const b = $('#modes [aria-pressed="true"]'), th = $('#modes .thumb');
  if (!b) return;
  th.style.width = b.offsetWidth + 'px';
  th.style.transform = `translateX(${b.offsetLeft}px)`;
}
function setTab(id) {
  const b = $('#t-' + id), ind = $('#ind'), box = $('#tabs');
  if (!b) return;
  $$('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  ind.style.width = b.offsetWidth + 'px';
  ind.style.transform = `translateX(${b.offsetLeft - 6}px)`;
  box.scrollTo({ left: b.offsetLeft - 40, behavior: reduce ? 'auto' : 'smooth' });
}

/* ================= bag button ================= */
function updBag() {
  const n = count(), t = total();
  $('#count').textContent = n;
  $('#bagtotal').textContent = n ? rs(t) : '';
  $('#fabcount').textContent = n + (n === 1 ? ' item' : ' items');
  $('#fabtotal').textContent = rs(t);
  $('#fab').classList.toggle('on', n > 0 && !$('#bag').classList.contains('on'));
  if ($('#bag').classList.contains('on')) renderBag();
}
function pop() {
  anim($('#bagbtn'), [{ transform: 'scale(1)' }, { transform: 'scale(1.16,.84)' }, { transform: 'scale(.94,1.08)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' });
  anim($('#count'), [{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 480, easing: SPRING });
  anim($('.brand img'), [{ transform: 'none' }, { transform: 'translateY(-8px) rotate(-6deg)' }, { transform: 'translateY(0) scale(1.06,.94)' }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
}
function fly(src) {
  const target = $('#count');
  if (!src || reduce) { pop(); return; }
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const c = src.cloneNode(true);
  c.classList.add('flyer');
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(c);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  c.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)' },
    { transform: `translate(${dx * .35}px,${dy * .35 - 150}px) scale(.75) rotate(-18deg)`, offset: .45 },
    { transform: `translate(${dx}px,${dy}px) scale(.06) rotate(40deg)`, opacity: .7 }
  ], { duration: 820, easing: 'cubic-bezier(.45,0,.55,1)' }).finished.then(() => { c.remove(); pop(); });
}
let tt = 0;
function toast(msg) {
  $('#toast-msg').textContent = msg;
  $('#toast').classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => $('#toast').classList.remove('on'), 2300);
}
function burst(el, n = 44) {
  if (reduce || !el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cols = ['#f9cf4f', '#fce27a', '#f2a93b', '#ffffff', '#29a9e1', '#e8584a'];
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i');
    f.className = 'fry';
    f.style.left = cx + 'px'; f.style.top = cy + 'px'; f.style.background = cols[i % cols.length];
    document.body.append(f);
    const ang = Math.random() * Math.PI * 2, v = 120 + Math.random() * 240, dx = Math.cos(ang) * v, dy = Math.sin(ang) * v - 170;
    f.animate([
      { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${dx * 1.2}px,${dy + 300}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.then(() => f.remove());
  }
}
const shake = el => anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 380 });
const bump = el => anim(el, [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.1) rotate(-5deg)' }, { transform: 'scale(1)' }], { duration: 420, easing: SPRING });
function tween(el, to) {
  const from = el.dataset.v ? +el.dataset.v : to;
  el.dataset.v = to;
  if (reduce || from === to) { el.textContent = rs(to); return; }
  const t0 = performance.now(), d = 420;
  const step = now => { const k = Math.min(1, (now - t0) / d), e = 1 - (1 - k) ** 3; el.textContent = rs(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ================= overlays ================= */
function lock(on) { document.documentElement.style.overflow = on ? 'hidden' : ''; }
function openSheet() {
  lastFocus = document.activeElement;
  const sh = $('#sheet');
  sh.inert = false;
  $('#scrim').classList.add('on');
  requestAnimationFrame(() => sh.classList.add('on'));
  lock(true);
  setTimeout(() => { const f = $('.x', sh); f && f.focus({ preventScroll: true }); }, 60);
  const a = $('.sh-art svg', sh);
  anim(a, [{ transform: 'translateY(40px) scale(.6) rotate(-12deg)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 700, delay: 120, easing: 'ease-out', fill: 'backwards' });
}
function closeSheet() {
  const sh = $('#sheet');
  sh.classList.remove('on'); sh.inert = true;
  if (!$('#bag').classList.contains('on')) { $('#scrim').classList.remove('on'); lock(false); }
  lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
}
function closeAll() {
  if ($('#sheet').classList.contains('on')) { closeSheet(); return; }
  if ($('#bag').classList.contains('on')) closeBag();
}

/* ---- item sheet ---- */
const grp = (g, sel) => `<div class="grp" data-g="${g.id}"><h4>${g.label}<small>${g.one ? 'Pick 1' : g.max ? 'Up to ' + g.max : 'Optional'}</small></h4><div class="opts">${g.opts.map(o => `<button type="button" class="opt" data-act="opt" data-g="${g.id}" data-id="${o.id}" aria-pressed="${sel.includes(o.id)}">${o.label}${o.price ? `<small>+${rs(o.price)}</small>` : ''}</button>`).join('')}</div></div>`;
function openItem(id) {
  const m = byId[id];
  if (!m || m.soon) return;
  cur = { m, sel: {}, qty: 1 };
  m.g.forEach(g => { cur.sel[g] = G[g].one ? [G[g].opts[0].id] : []; });
  $('#sheet').innerHTML = `<button class="x" type="button" data-act="close" aria-label="Close">×</button>
  <div class="sh-body">
    <div class="sh-art">${art(m.art)}</div>
    <h2 id="sh-title">${m.name}</h2><p class="d">${m.d}</p>
    ${m.g.map(g => grp(G[g], cur.sel[g])).join('')}
    <div class="fld"><label for="note">Anything we should know?</label><input id="note" maxlength="60" placeholder="Extra crispy, no parsley…" autocomplete="off"></div>
  </div>
  <div class="sh-foot">
    <div class="stepper"><button type="button" data-act="sq" data-id="-1" aria-label="One less">−</button><span id="sq">1</span><button type="button" data-act="sq" data-id="1" aria-label="One more">+</button></div>
    <button class="btn grow" type="button" data-act="addsheet">Add · <span id="shp" data-v="${m.p}">${rs(m.p)}</span></button>
  </div>`;
  openSheet();
}
function updSheetPrice() { tween($('#shp'), unit(cur.m, cur.sel) * cur.qty); }

/* ---- waitlist sheet ---- */
function openWaitlist(kind) {
  const burg = kind === 'burgers';
  $('#sheet').innerHTML = `<button class="x" type="button" data-act="close" aria-label="Close">×</button>
  <div class="sh-body" style="padding-bottom:22px">
    <div class="sh-art">${burg ? art('burger') : mascot('wow')}</div>
    <h2 id="sh-title">${burg ? 'Burgers are almost here' : 'Aalu ghar tak abhi nahi aa sakta…'}</h2>
    <p class="d">${burg ? 'Leave your number and we’ll tell you the day they land.' : '…but you can come to Aalu. Delivery is coming soon, InshAllah. Leave your number and we’ll tell you when it starts.'}</p>
    <form id="wl-form" novalidate>
      <div class="fld" id="wl-f"><label for="wl-phone">Phone number</label><input id="wl-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="03xx xxxxxxx"><span class="msg">Please enter a valid phone number.</span></div>
      <button class="btn" type="submit" style="width:100%;margin-top:14px">Notify me</button>
    </form>
    <p class="fine">Demo: nothing is sent yet.</p>
  </div>`;
  openSheet();
}

/* ================= bag ================= */
function slots() {
  const d = new Date(); d.setSeconds(0, 0);
  d.setMinutes(Math.ceil((d.getMinutes() + S.wait + 10) / 15) * 15);
  return Array.from({ length: 8 }, (_, i) => { const t = d.getTime() + i * 900000; return { id: String(t), label: fmt(t) }; });
}
function openBag() {
  lastFocus = document.activeElement;
  if (S.step > 0 && !S.cart.length) S.step = 0;
  renderBag();
  const b = $('#bag');
  b.inert = false;
  $('#scrim').classList.add('on');
  b.classList.add('on');
  $('#fab').classList.remove('on');
  lock(true);
  setTimeout(() => { const f = $('#bag .bag-foot .btn') || $('#bag .iconbtn:last-child'); f && f.focus({ preventScroll: true }); }, 80);
  $$('#bag .line').forEach((el, i) => anim(el, [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 150 + i * 60, easing: SPRING, fill: 'backwards' }));
}
function closeBag() {
  const b = $('#bag');
  b.classList.remove('on'); b.inert = true;
  $('#scrim').classList.remove('on');
  lock(false);
  updBag();
  lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
}
const chip = (act, id, label, on, extra = '') => `<button type="button" class="opt" data-act="${act}" data-id="${id}" aria-pressed="${on}">${label}${extra}</button>`;
function renderBag(dir = 0) {
  const F = S.form, n = count();
  const titles = ['Your bag', S.mode === 'dine' ? 'Dine-in details' : 'Pickup details', 'Pay'];
  $('#bag-title').textContent = titles[S.step];
  $('#bag-dots').innerHTML = titles.map((_, i) => `<i class="${i <= S.step ? 'on' : ''}"></i>`).join('');
  $('#bag-back').classList.toggle('hide', S.step === 0);
  let body = '', foot = '';
  if (S.step === 0) {
    if (!n) {
      body = `<div class="empty"><div class="es">${mascot('wow')}</div><h3>Your bag is empty</h3><p class="muted">Pick some fries, a bowl or a side to get started.</p><button class="btn" type="button" data-act="close">Browse the menu</button></div>`;
    } else {
      body = S.cart.map((l, i) => { const m = byId[l.id]; return `<div class="line"><div class="th">${art(m.art)}</div><div><h4>${m.name}</h4>${summary(l) ? `<p class="o">${esc(summary(l))}</p>` : ''}<span class="lp">${rs(l.unit * l.qty)}</span></div><div class="stepper"><button type="button" data-act="lq" data-id="${i}:-1" aria-label="One less ${esc(m.name)}">−</button><span>${l.qty}</span><button type="button" data-act="lq" data-id="${i}:1" aria-label="One more ${esc(m.name)}">+</button></div></div>`; }).join('') +
        `<div class="upsell"><h4>Add a dip?</h4><div class="opts">${DIPS.map(d => chip('quickdip', 'dip-' + d.id, d.label, false, `<small>+${rs(d.price)}</small>`)).join('')}</div></div>`;
      foot = `<div class="sum"><span>${n} ${n === 1 ? 'item' : 'items'}</span><b>${rs(total())}</b></div><button class="btn" type="button" data-act="next">Continue</button>`;
    }
  } else if (S.step === 1) {
    const sl = slots();
    if (F.when !== 'asap' && !sl.some(s => s.id === F.when)) F.when = 'asap';
    body = `<div class="sec"><h4>How are you eating?</h4><div class="opts">${chip('bmode', 'pickup', 'Pickup', S.mode === 'pickup')}${chip('bmode', 'dine', 'Dine-in', S.mode === 'dine')}${chip('waitlist', 'delivery', 'Delivery', false, '<small>soon</small>')}</div></div>
    <div class="sec"><h4>When?</h4><div class="slots">${chip('when', 'asap', 'ASAP', F.when === 'asap', `<small>~${S.wait} min</small>`)}${sl.map(s => chip('when', s.id, s.label, F.when === s.id)).join('')}</div></div>
    ${S.mode === 'pickup'
      ? `<div class="sec"><h4>Where should we hand it over?</h4><div class="opts">${chip('how', 'counter', 'At the counter', F.how === 'counter')}${chip('how', 'car', 'Bring it to my car', F.how === 'car')}</div>
         ${F.how === 'car' ? `<div class="fld" id="fw-car"><label for="f-car">Car colour and model</label><input id="f-car" data-k="car" value="${esc(F.car)}" placeholder="White Civic" autocomplete="off"><span class="msg">Tell us which car to look for.</span></div><div class="fld" id="fw-plate"><label for="f-plate">Number plate</label><input id="f-plate" data-k="plate" value="${esc(F.plate)}" placeholder="ABC-123" autocomplete="off"><span class="msg">Add your number plate.</span></div>` : ''}</div>`
      : `<div class="sec"><h4>How many of you?</h4><div class="opts">${['1', '2', '3', '4', '5+'].map(p => chip('party', p, p, F.party === p)).join('')}</div><p class="note">Order now and grab a seat. We’ll call your name when it’s ready.</p></div>`}
    <div class="sec"><h4>Your details</h4>
      <div class="fld" id="fw-name"><label for="f-name">Name for the order</label><input id="f-name" data-k="name" value="${esc(F.name)}" autocomplete="given-name" placeholder="Your name"><span class="msg">We need a name to call out.</span></div>
      <div class="fld" id="fw-phone"><label for="f-phone">Phone</label><input id="f-phone" data-k="phone" type="tel" inputmode="tel" value="${esc(F.phone)}" autocomplete="tel" placeholder="03xx xxxxxxx"><span class="msg">Please enter a valid phone number.</span></div>
    </div>`;
    foot = `<div class="sum"><span>Total</span><b>${rs(total())}</b></div><button class="btn" type="button" data-act="next">Continue to pay</button>`;
  } else {
    const whenTxt = F.when === 'asap' ? `ASAP, about ${S.wait} min` : fmt(+F.when);
    const howTxt = S.mode === 'dine' ? `Dine-in, ${F.party} ${F.party === '1' ? 'person' : 'people'}` : F.how === 'car' ? `Car-side: ${F.car} (${F.plate})` : 'Pickup at the counter';
    body = `<div class="sec"><h4>Order summary</h4><ul class="mini">
      ${S.cart.map(l => `<li><span>${l.qty} × ${byId[l.id].name}</span><span>${rs(l.qty * l.unit)}</span></li>`).join('')}
      <li><span>When</span><span>${esc(whenTxt)}</span></li><li><span>How</span><span>${esc(howTxt)}</span></li><li><span>Name</span><span>${esc(F.name)}</span></li></ul></div>
    <div class="sec"><h4>Payment</h4><div class="pay">
      ${chip('pay', 'applepay', '<span><b>Apple Pay</b><small>Pay now on this device</small></span>', F.pay === 'applepay')}
      ${chip('pay', 'counter', '<span><b>Pay at the counter</b><small>Card or cash when you collect</small></span>', F.pay === 'counter')}
    </div><p class="note">Demo: no payment is taken and no order is sent.</p></div>`;
    foot = `<div class="sum"><span>Total</span><b>${rs(total())}</b></div><button class="btn" type="button" data-act="place" id="placebtn">${F.pay === 'applepay' ? 'Pay with Apple Pay' : 'Place order'}</button>`;
  }
  $('#bag-body').innerHTML = body;
  $('#bag-foot').innerHTML = foot;
  $('#bag-foot').style.display = foot ? '' : 'none';
  if (dir) anim($('#bag-body'), [{ transform: `translateX(${dir * 50}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: SPRING });
}
function validate() {
  const F = S.form, bad = [];
  if (!F.name.trim()) bad.push('name');
  if (!/^[0-9+\s-]{10,16}$/.test(F.phone.trim())) bad.push('phone');
  if (S.mode === 'pickup' && F.how === 'car') { if (!F.car.trim()) bad.push('car'); if (!F.plate.trim()) bad.push('plate'); }
  $$('#bag .fld').forEach(f => f.classList.remove('err'));
  bad.forEach(k => { const f = $('#fw-' + k); if (f) { f.classList.add('err'); shake(f); } });
  if (bad.length) { const f = $('#f-' + bad[0]); f && f.focus(); }
  return !bad.length;
}

/* ================= order + tracking ================= */
const STEP_MS = 6000;
function place(btn) {
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> Placing your order';
  setTimeout(() => {
    burst(btn);
    const F = S.form;
    S.order = {
      num: 'A-' + (100 + Math.floor(Math.random() * 900)), name: F.name.trim(), mode: S.mode, how: F.how,
      car: F.car, plate: F.plate, party: F.party, pay: F.pay,
      eta: F.when === 'asap' ? Date.now() + S.wait * 60000 : +F.when,
      items: count(), total: total(), start: Date.now()
    };
    S.cart = []; S.step = 0; save();
    setTimeout(() => { closeBag(); openTrack(); }, 650);
  }, 1100);
}
function readyLabel(o) { return o.mode === 'dine' ? 'Ready, we’ll call your name' : o.how === 'car' ? 'Bringing it to your car' : 'Ready at the counter'; }
function stages(o) {
  return [
    { t: 'Order received', d: 'The kitchen has your ticket.', mood: 'happy', short: 'Received' },
    { t: 'In the fryer', d: 'Your aalu is getting crispy.', mood: 'wow', short: 'Frying' },
    { t: 'Packing it up', d: 'Dips in, box closed, still hot.', mood: 'happy', short: 'Packing' },
    { t: readyLabel(o), d: o.how === 'car' && o.mode === 'pickup' ? `Look out for us at your ${o.car}.` : `Say “${o.num}” at the counter.`, mood: 'love', short: 'Ready' }
  ];
}
const PAPER = (() => { const r = rnd(9), c = ['#f2a93b', '#e8584a', '#1e7fb0', '#29a9e1', '#fce27a']; let s = ''; for (let i = 0; i < 30; i++) s += `<circle cx="${(34 + r() * 292).toFixed(0)}" cy="${(160 + r() * 60).toFixed(0)}" r="${(2 + r() * 2).toFixed(1)}" fill="${c[i % 5]}"/>`; return s; })();
function trackScene(i) {
  const st = stages(S.order)[i];
  const bub = [[90, 60], [110, 50], [130, 64], [150, 48], [170, 58], [120, 40], [160, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('');
  return `<svg viewBox="0 0 360 240" aria-hidden="true">
    <circle cx="180" cy="128" r="118" fill="var(--bg2)"/>
    <g transform="rotate(-5 180 196)"><rect x="22" y="150" width="316" height="78" rx="12" fill="#fdfcf7"/>${PAPER}</g>
    <g class="bubbles ${i === 1 ? 'on' : ''}">${bub}</g>
    <g transform="translate(26 26) scale(1.3)">${carton(sticks(4 * 53, FRIES.house))}</g>
    <g transform="translate(218 50) scale(1.15)"><g class="bob" id="tr-spud">${spud(st.mood, i === 3)}</g></g>
  </svg>`;
}
function openTrack() {
  const o = S.order;
  if (!o) return;
  const t = $('#track');
  const whereTxt = o.mode === 'dine' ? `Dine-in for ${o.party}` : o.how === 'car' ? `Car-side pickup · ${o.car} (${o.plate})` : 'Pickup at the counter';
  t.innerHTML = `<div class="tr-in">
    <div class="tr-top"><img class="tr-logo" src="${LOGO}" alt="Aalu"><button class="btn alt" type="button" data-act="home">Back to menu</button></div>
    <h1 id="tr-title"></h1><p class="tr-sub" id="tr-sub"></p>
    <div class="tr-scene" id="tr-scene"></div>
    <ol class="steps" id="tr-steps"><span class="bar" id="tr-bar"></span>${stages(o).map((s, i) => `<li><i>${i + 1}</i>${s.short}</li>`).join('')}</ol>
    <div class="tr-card">
      <div class="num"><b>Order ${esc(o.num)}</b><span class="muted">for ${esc(o.name)}</span></div>
      <ul class="mini" style="margin-top:8px">
        <li><span>Ready around</span><span>${fmt(o.eta)}</span></li>
        <li><span>How</span><span>${esc(whereTxt)}</span></li>
        <li><span>${o.items} ${o.items === 1 ? 'item' : 'items'}</span><span>${rs(o.total)}</span></li>
        <li><span>Payment</span><span>${o.pay === 'applepay' ? 'Apple Pay' : 'Pay at the counter'}</span></li>
      </ul>
      <div class="tr-actions">${o.mode === 'pickup' && o.how === 'car' ? '<button class="btn" type="button" data-act="here">I’m outside</button>' : ''}<button class="btn alt" type="button" data-act="home">Order more</button></div>
      <p class="fine">Demo: progress runs fast so you can see every step.</p>
    </div></div>`;
  t.inert = false;
  t.classList.add('on');
  lock(true);
  anim(t, [{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)' }], { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)' });
  let last = -1;
  const tick = () => {
    const i = Math.min(3, Math.floor((Date.now() - o.start) / STEP_MS));
    if (i === last) return;
    last = i;
    const st = stages(o)[i];
    $('#tr-title').textContent = st.t;
    $('#tr-sub').textContent = st.d;
    $('#tr-scene').innerHTML = trackScene(i);
    $('#tr-bar').style.width = (i / 3 * 75) + '%';
    $$('#tr-steps li').forEach((li, k) => { li.classList.toggle('done', k <= i); li.classList.toggle('now', k === i); });
    anim($('#tr-title'), [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: SPRING });
    anim($('#tr-spud'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-22px) scale(.96,1.05)' }, { transform: 'translateY(0) scale(1.06,.94)' }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
    if (i === 3) { burst($('#tr-scene'), 60); clearInterval(trackTimer); }
  };
  clearInterval(trackTimer);
  tick();
  trackTimer = setInterval(tick, 400);
}
function closeTrack() {
  clearInterval(trackTimer);
  const t = $('#track');
  const done = () => { t.classList.remove('on'); t.inert = true; lock(false); };
  anim(t, [{ clipPath: 'circle(150% at 50% 0%)' }, { clipPath: 'circle(0% at 50% 0%)' }], { duration: 600, easing: 'cubic-bezier(.65,0,.35,1)' }).finished.then(done);
  if (Date.now() - S.order.start > STEP_MS * 3) { S.order = null; save(); }
  updBag();
}

/* ================= actions ================= */
function addLine(id, sel, qty, src, note = '') {
  const m = byId[id], key = id + '|' + JSON.stringify(sel) + '|' + note;
  const ex = S.cart.find(l => l.key === key);
  if (ex) ex.qty += qty; else S.cart.push({ key, id, sel: JSON.parse(JSON.stringify(sel)), qty, note, unit: unit(m, sel) });
  save();
  fly(src);
  updBag();
  toast(`${m.name} added to your bag`);
}
const ACT = {
  tab: (t, id) => { const s = $('#c-' + id); if (s) s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTab(id); },
  open: (t, id) => openItem(id),
  quick: (t, id) => addLine(id, {}, 1, $('.art svg', t.closest('.card'))),
  quickdip: (t, id) => { addLine(id, {}, 1, null); },
  opt: t => {
    const g = G[t.dataset.g], id = t.dataset.id, s = cur.sel[g.id];
    if (g.one) cur.sel[g.id] = [id];
    else if (s.includes(id)) cur.sel[g.id] = s.filter(x => x !== id);
    else { if (g.max && s.length >= g.max) { shake(t.closest('.grp')); toast(`Up to ${g.max} dips per item`); return; } s.push(id); }
    $$(`.opt[data-g="${g.id}"]`, $('#sheet')).forEach(b => b.setAttribute('aria-pressed', cur.sel[g.id].includes(b.dataset.id)));
    anim(t, [{ transform: 'scale(.88)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    bump($('.sh-art svg'));
    updSheetPrice();
  },
  sq: (t, id) => { cur.qty = Math.max(1, Math.min(20, cur.qty + +id)); $('#sq').textContent = cur.qty; bump($('#sq')); updSheetPrice(); },
  addsheet: () => {
    const src = $('.sh-art svg'), note = ($('#note').value || '').trim().slice(0, 60);
    addLine(cur.m.id, cur.sel, cur.qty, src, note);
    closeSheet();
  },
  close: () => closeAll(),
  bag: () => openBag(),
  lq: (t, id) => {
    const [i, d] = id.split(':').map(Number), l = S.cart[i];
    if (!l) return;
    l.qty += d;
    if (l.qty < 1) {
      const row = t.closest('.line');
      anim(row, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-60px)', opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished.then(() => { S.cart.splice(i, 1); save(); updBag(); });
      return;
    }
    save(); updBag();
  },
  next: () => {
    if (S.step === 1 && !validate()) return;
    S.step = Math.min(2, S.step + 1); renderBag(1);
    $('#bag-body').scrollTop = 0;
  },
  back: () => { S.step = Math.max(0, S.step - 1); renderBag(-1); },
  mode: (t, id) => {
    if (id === 'delivery') { anim(t, [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 400 }); openWaitlist('delivery'); return; }
    S.mode = id; save();
    $$('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    placeThumb();
  },
  bmode: (t, id) => { S.mode = id; save(); $$('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); placeThumb(); renderBag(); },
  when: (t, id) => { S.form.when = id; save(); $$('#bag [data-act="when"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); bump(t); },
  how: (t, id) => { S.form.how = id; save(); renderBag(); },
  party: (t, id) => { S.form.party = id; save(); $$('#bag [data-act="party"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); bump(t); },
  pay: (t, id) => { S.form.pay = id; save(); renderBag(); },
  place: t => place(t),
  waitlist: (t, id) => openWaitlist(id),
  here: t => { burst(t, 20); toast('We’ve told the kitchen you’re outside'); t.disabled = true; t.textContent = 'Kitchen notified'; },
  home: () => closeTrack(),
  theme: t => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', t)
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const fn = ACT[t.dataset.act];
  if (fn) { e.preventDefault(); fn(t, t.dataset.id, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[data-act]')) { e.preventDefault(); openItem(e.target.dataset.id); }
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.k;
  if (k && k in S.form) { S.form[k] = e.target.value; e.target.closest('.fld')?.classList.remove('err'); save(); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'wl-form') return;
  e.preventDefault();
  const v = $('#wl-phone').value.trim();
  if (!/^[0-9+\s-]{10,16}$/.test(v)) { $('#wl-f').classList.add('err'); shake($('#wl-f')); return; }
  const body = $('#sheet .sh-body');
  body.innerHTML = `<div class="empty"><div class="es">${mascot('love', true)}</div><h3 id="sh-title">You’re on the list</h3><p class="muted">We’ll message ${esc(v)} as soon as it’s ready. Until then, see you at the counter :)</p><button class="btn" type="button" data-act="close">Back to the menu</button></div>`;
  burst($('.es', body), 30);
});

/* ================= live bits ================= */
function setTheme(next, btn) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('aalu-theme', next); } catch (e) {}
    $('#themebtn').setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };
  if (reduce || !document.startViewTransition || !btn) { apply(); return; }
  const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
  });
}
function eyes(e) {
  const g = $('#hero-spud .look');
  if (!g) return;
  const r = g.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
  g.setAttribute('transform', `translate(${(dx / d * 3.2).toFixed(2)} ${(dy / d * 3.2).toFixed(2)})`);
}
function intro() {
  const h = $('#h1');
  $$('span', h).forEach((s, i) => anim(s, [{ transform: 'translateY(40px) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 150 + i * 120, easing: SPRING, fill: 'backwards' }));
  anim($('#scene svg'), [{ transform: 'scale(.85) rotate(-4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 100, easing: SPRING, fill: 'backwards' });
  $$('.cat .card').slice(0, 8).forEach((c, i) => anim(c, [{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: 350 + i * 70, easing: SPRING, fill: 'backwards' }));
}
function splash(done) {
  let seen = false;
  try { seen = sessionStorage.getItem('aalu-splash') === '1'; sessionStorage.setItem('aalu-splash', '1'); } catch (e) {}
  if (reduce || seen) { done(); return; }
  const s = document.createElement('div');
  s.id = 'splash';
  s.innerHTML = `<img src="${LOGO}" alt="Aalu">`;
  document.body.append(s);
  const img = $('img', s);
  /* the logo "writes" itself left to right, then lands with a squash */
  img.animate([
    { clipPath: 'inset(0 100% 0 0)', transform: 'translateY(20px) scale(.9)' },
    { clipPath: 'inset(0 0 0 0)', transform: 'translateY(0) scale(1)', offset: .6 },
    { clipPath: 'inset(0 0 0 0)', transform: 'translateY(-14px) scale(.97,1.04)', offset: .78 },
    { clipPath: 'inset(0 0 0 0)', transform: 'translateY(0) scale(1.04,.96)', offset: .9 },
    { clipPath: 'inset(0 0 0 0)', transform: 'none' }
  ], { duration: 1200, delay: 100, easing: 'ease-out', fill: 'backwards' });
  setTimeout(() => {
    done();
    s.animate([{ clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished.then(() => s.remove());
  }, 1650);
  s.addEventListener('click', () => s.remove());
}

/* ================= boot ================= */
function start(data) {
  const d = (data && data.cart) ? data : loadLocal();
  if (d) {
    if (Array.isArray(d.cart)) S.cart = d.cart.filter(l => byId[l.id]);
    if (d.mode === 'pickup' || d.mode === 'dine') S.mode = d.mode;
    if (d.form) S.form = { ...FORM0, ...d.form };
    if (d.order && Date.now() - d.order.start < 15 * 60000) S.order = d.order;
  }
  renderPage();
  $$('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === S.mode));
  updBag();
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setTab(e.target.dataset.cat); }), { rootMargin: '-150px 0px -55% 0px' });
  $$('.cat').forEach(s => spy.observe(s));
  const layout = () => { placeThumb(); const on = $('#tabs button.on'); setTab(on ? on.dataset.id : 'fries'); };
  layout();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
  const ro = new ResizeObserver(layout);
  ro.observe(document.body);
  addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 10), { passive: true });
  if (!reduce) addEventListener('pointermove', eyes, { passive: true });
  splash(intro);
  if (S.order) setTimeout(openTrack, 400);
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ cart: S.cart, mode: S.mode, form: S.form, order: S.order }));
}
const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
}
