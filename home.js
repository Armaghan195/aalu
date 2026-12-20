{
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const eo = t => 1 - (1 - t) ** 3;
const eob = t => { const c = 1.70158, c3 = c + 1; return t <= 0 ? 0 : 1 + c3 * (t - 1) ** 3 + c * (t - 1) ** 2; };
const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
const heroEl = $('#top'), howEl = $('#how');

/* ================= section colours + nav ================= */
document.body.dataset.sec = 'butter';
const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.body.dataset.sec = e.target.dataset.bg; }), { rootMargin: '-50% 0px -50% 0px' });
$$('[data-bg]').forEach(s => secIO.observe(s));

/* ================= story steps (works without 3D too) ================= */
let stepOn = 0;
const storyP = () => { const r = howEl.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
function onScroll() {
  $('#nav').classList.toggle('solid', scrollY > 30);
  const p = storyP(), i = p < .22 ? 0 : p < .47 ? 1 : p < .73 ? 2 : 3;
  if (i !== stepOn) {
    stepOn = i;
    $$('#steps li').forEach((l, k) => l.classList.toggle('on', k === i));
    $$('#pills b').forEach((b, k) => b.classList.toggle('on', k === i));
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ================= hero carousel ================= */
let slide = 0, slideTimer = 0;
const slides = $$('#slides .slide'), dots = $$('#dots i');
function go(n, dir = 1) {
  n = (n + slides.length) % slides.length;
  if (n === slide) return;
  slides[slide].classList.remove('on');
  slides[n].classList.add('on');
  dots.forEach((d, i) => d.classList.toggle('on', i === n));
  slide = n;
  const s = slides[n];
  if (!reduce && s.animate) {
    $('.mega', s).animate([{ transform: `translateX(${dir * 60}px) rotate(${dir * 3}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    $('p', s).animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: 120, easing: 'ease-out', fill: 'backwards' });
  }
  dispatchEvent(new CustomEvent('aalu:slide', { detail: { n, dir } }));
  restart();
}
function restart() {
  clearInterval(slideTimer);
  if (!reduce) slideTimer = setInterval(() => { if (scrollY < innerHeight * .5 && !document.hidden && entered) go(slide + 1, 1); }, 5500);
}
$('#prev').addEventListener('click', () => go(slide - 1, -1));
$('#next').addEventListener('click', () => go(slide + 1, 1));
let tx = null, ty = 0;
heroEl.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
heroEl.addEventListener('touchend', e => {
  if (tx == null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(slide + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  tx = null;
}, { passive: true });

/* ================= gate ================= */
let entered = false, ready = false;
const gate = $('#gate'), enterBtn = $('#enter');
document.body.classList.add('locked');
enterBtn.disabled = true;
if (!reduce && gate.animate) {
  $('.gate-logo').animate([{ clipPath: 'inset(0 100% 0 0)', transform: 'translateY(16px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none', offset: .65 }, { clipPath: 'inset(0 0 0 0)', transform: 'translateY(-10px) scale(.98,1.03)', offset: .82 }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 1300, easing: 'ease-out', fill: 'backwards' });
  enterBtn.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: 900, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
}
function setReady() {
  if (ready) return;
  ready = true;
  enterBtn.disabled = false;
  $('#gate-load').textContent = 'Fryer’s hot. Tap to come in.';
  let seen = false;
  try { seen = sessionStorage.getItem('aalu-in') === '1'; } catch (e) {}
  if (seen) enter();
}
function enter() {
  if (entered || !ready) return;
  entered = true;
  try { sessionStorage.setItem('aalu-in', '1'); } catch (e) {}
  document.body.classList.remove('locked');
  gate.classList.add('gone');
  const done = () => gate.remove();
  if (reduce || !gate.animate) done();
  else gate.animate([{ clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 850, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).finished.then(done);
  if (!reduce) {
    const s = slides[slide];
    $('.mega', s).animate([{ transform: 'translateY(50px) rotate(4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 350, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    $$('p, .hero-ctrl, .burst', heroEl).forEach((el, i) => el.animate([{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: 500 + i * 90, easing: 'ease-out', fill: 'backwards' }));
  }
  dispatchEvent(new Event('aalu:enter'));
  restart();
}
enterBtn.addEventListener('click', enter);
addEventListener('keydown', e => { if (!entered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enter(); } });
setTimeout(setReady, 4000);

/* ================= 3D ================= */
function init3d() {
  const T = window.THREE;
  if (!T) return false;
  const canvas = $('#gl');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return false; }
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, .1, 200);
  scene.add(new T.AmbientLight(0xffffff, .6));
  const sun = new T.DirectionalLight(0xffffff, .55);
  sun.position.set(4, 7, 6);
  scene.add(sun);

  /* toon shading: 3 hard bands + inked outlines */
  const gm = new T.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, T.LuminanceFormat);
  gm.minFilter = gm.magFilter = T.NearestFilter;
  gm.generateMipmaps = false;
  gm.unpackAlignment = 1;
  gm.needsUpdate = true;
  const C = { blue: 0x29a9e1, fry: 0xf9cf4f, pot: 0x8f6f4e, cheese: 0xf5b335, white: 0xf7f3ea, pink: 0xf4a08f, mustard: 0xf2b632, green: 0x3d9a4a, chick: 0xd38f4e, beef: 0x6a3621, pickle: 0x8bb04a, stick: 0xe9a842, hot: 0xd85a2c, ring: 0xe0a040, mush: 0x8a6447, ink: 0x0e2a47, potInk: 0x2a1d13, cheek: 0xc98f80 };
  const toon = {}, tm = c => toon[c] || (toon[c] = new T.MeshToonMaterial({ color: c, gradientMap: gm }));
  const olMats = {}, om = (t, c) => { const k = t + '_' + c; return olMats[k] || (olMats[k] = new T.ShaderMaterial({ uniforms: { t: { value: t }, c: { value: new T.Color(c) } }, vertexShader: 'uniform float t;void main(){vec3 p=position+normal*t;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}', side: T.BackSide })); };
  const smoothCache = new Map();
  function smooth(geo) {
    if (smoothCache.has(geo)) return smoothCache.get(geo);
    const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal, m = new Map();
    const key = i => p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
    for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); m.set(k, v); }
    for (let i = 0; i < p.count; i++) { const v = m.get(key(i)), l = Math.hypot(v[0], v[1], v[2]) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
    smoothCache.set(geo, g);
    return g;
  }
  function M(geo, color, ol = .03, olc = C.ink) {
    const g = new T.Group();
    g.add(new T.Mesh(geo, tm(color)));
    if (ol) g.add(new T.Mesh(smooth(geo), om(ol, olc)));
    return g;
  }
  const basic = {}, bm = c => basic[c] || (basic[c] = new T.MeshBasicMaterial({ color: c }));

  /* real Aalu logo as a decal */
  let texReady = false;
  const tex = new T.TextureLoader().load('assets/aalu-logo.png', () => { texReady = true; decalMat.needsUpdate = true; setReady(); }, undefined, () => setReady());
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const decalMat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const decal = w => { const m = new T.Mesh(new T.PlaneGeometry(w, w * 316 / 937), decalMat); m.renderOrder = 2; return m; };

  const G = {
    fry: new T.BoxGeometry(.15, 1.1, .15),
    carton: new T.CylinderGeometry(.95, .68, 1.15, 4, 1).rotateY(Math.PI / 4),
    tray: new T.CylinderGeometry(1.25, .95, .5, 4, 1).rotateY(Math.PI / 4).scale(1.5, 1, 1),
    plat: new T.CylinderGeometry(2.3, 2.3, .28, 56),
    paper: new T.CylinderGeometry(1.95, 1.95, .03, 56),
    eye: new T.SphereGeometry(.075, 12, 8),
    limb: new T.CylinderGeometry(.045, .045, 1, 8),
    cup: new T.CylinderGeometry(.34, .27, .46, 24),
    disc: new T.CylinderGeometry(.3, .3, .04, 24),
    tiny: new T.CylinderGeometry(.06, .06, .01, 10),
    stick: new T.CylinderGeometry(.13, .13, 1.05, 14),
    ring: new T.TorusGeometry(.32, .12, 12, 28),
    cube: new T.BoxGeometry(.2, .17, .2),
    blob: new T.SphereGeometry(.5, 28, 18),
    dot: new T.SphereGeometry(.055, 8, 6),
    crumb: new T.SphereGeometry(.11, 10, 8),
    cap: new T.SphereGeometry(.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)
  };

  /* ---------- models ---------- */
  function cartonWith(fill) {
    const g = new T.Group();
    g.add(M(G.carton, C.blue, .035));
    const d = decal(.92); d.position.set(0, -.06, .587); d.rotation.x = .165; g.add(d);
    fill(g);
    return g;
  }
  function friesFill(g) {
    const r = rng(3);
    for (let i = 0; i < 13; i++) {
      const f = M(G.fry, C.fry, .022), col = i % 4, row = Math.floor(i / 4);
      f.position.set(-.42 + col * .28 + (r() - .5) * .08, .55 + r() * .32, -.28 + row * .19 + (r() - .5) * .05);
      f.rotation.set((r() - .5) * .25, (r() - .5) * .6, f.position.x * .35 + (r() - .5) * .15);
      g.add(f);
    }
  }
  function sticksFill(g) {
    const r = rng(5);
    for (let i = 0; i < 7; i++) {
      const s = M(G.stick, i % 2 ? C.stick : C.hot, .022);
      s.position.set(-.36 + (i % 4) * .24 + (r() - .5) * .06, .5 + r() * .25, -.18 + Math.floor(i / 4) * .32);
      s.rotation.set((r() - .5) * .3, 0, s.position.x * .4);
      g.add(s);
    }
  }
  function dip(color) {
    const g = new T.Group();
    g.add(M(G.cup, C.white, .03));
    const s = new T.Mesh(G.disc, tm(color)); s.position.y = .222; g.add(s);
    return g;
  }
  function trayWith(kind, withFries) {
    const g = new T.Group(), tops = [];
    g.add(M(G.tray, C.blue, .035));
    const d = decal(.95); d.position.set(0, -.03, .79); d.rotation.x = .401; g.add(d);
    const r = rng(11);
    if (withFries) for (let i = 0; i < 16; i++) {
      const f = M(G.fry, C.fry, .02);
      f.rotation.order = 'YXZ';
      f.position.set(-1.05 + r() * 2.1, .3 + r() * .14, -.55 + r() * 1.1);
      f.rotation.set(Math.PI / 2 * (.85 + r() * .3), r() * Math.PI, 0);
      g.add(f);
    }
    const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); tops.push(m); return m; };
    const cheese = add(M(G.blob, C.cheese, .02), 0, .5, 0); cheese.scale.set(2.1, .3, 1.15);
    const rr = rng(17);
    if (kind === 'beef') {
      for (let i = 0; i < 9; i++) add(M(G.crumb, C.beef, .015), -.9 + rr() * 1.8, .6, -.4 + rr() * .8);
      for (let i = 0; i < 4; i++) { const p = add(new T.Mesh(G.disc, tm(C.pickle)), -.7 + rr() * 1.4, .62, -.35 + rr() * .7); p.scale.setScalar(.35); }
    } else {
      for (let i = 0; i < 8; i++) { const c = add(M(G.cube, C.chick, .015), -.9 + rr() * 1.8, .6, -.4 + rr() * .8); c.rotation.y = rr() * 3; }
      for (let i = 0; i < 3; i++) { const m = add(M(G.cap, C.mush, .015), -.6 + rr() * 1.2, .58, -.3 + rr() * .6); m.scale.setScalar(.9); }
    }
    for (let i = 0; i < 14; i++) add(new T.Mesh(G.dot, tm(C.green)), -1 + rr() * 2, .64, -.45 + rr() * .9);
    const pts = []; for (let i = 0; i <= 10; i++) pts.push(new T.Vector3(-1.05 + i * .21, .66, (i % 2 ? .22 : -.22)));
    add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, .035, 6), tm(kind === 'beef' ? C.pink : C.white)), 0, 0, 0);
    return { g, tops };
  }
  function potatoGeo() {
    const geo = new T.SphereGeometry(1, 48, 32), p = geo.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(1 + .045 * Math.sin(v.x * 4.3 + v.y * 2.1) + .035 * Math.sin(v.z * 5.2 - v.y * 3.3) + .03 * Math.cos(v.x * 6.1 + v.z * 2.7));
      v.x *= .78; v.z *= .7; v.y *= 1.06;
      if (v.y < 0) { v.x *= 1 - v.y * .08; v.z *= 1 - v.y * .06; }
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const potGeo = potatoGeo();
  const up = new T.Vector3(0, 1, 0);
  function limb(a, b) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), m = new T.Mesh(G.limb, bm(C.potInk));
    m.position.copy(A).add(B).multiplyScalar(.5);
    m.scale.y = A.distanceTo(B);
    m.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize());
    return m;
  }
  function mascot(face) {
    const g = new T.Group(), o = { g };
    g.add(M(potGeo, C.pot, .055, C.potInk));
    if (!face) return o;
    const eyes = new T.Group();
    [-.15, .15].forEach(x => { const e = new T.Mesh(G.eye, bm(C.potInk)); e.position.set(x, .42, .67); eyes.add(e); });
    eyes.position.z = .0; g.add(eyes); o.eyes = eyes;
    const mouth = new T.Mesh(new T.TorusGeometry(.075, .02, 6, 14, Math.PI), bm(C.potInk));
    mouth.position.set(0, .25, .7); mouth.rotation.z = Math.PI; g.add(mouth);
    [-.34, .34].forEach(x => { const c = new T.Mesh(new T.CircleGeometry(.09, 18), new T.MeshBasicMaterial({ color: C.cheek, transparent: true, opacity: .75 })); c.position.set(x, .31, .64); c.rotation.y = x * .9; g.add(c); });
    g.add(limb([-.25, -.95, .1], [-.32, -1.45, .15]), limb([.25, -.95, .1], [.32, -1.45, .15]), limb([-.32, -1.45, .15], [-.5, -1.47, .3]), limb([.32, -1.45, .15], [.5, -1.47, .3]));
    g.add(limb([-.72, -.12, .1], [-1.02, -.5, .2]));
    const arm = new T.Group(); arm.position.set(.72, -.08, .1); arm.add(limb([0, 0, 0], [.32, .4, .05])); g.add(arm); o.arm = arm;
    return o;
  }

  /* ---------- hero act ---------- */
  const hero = new T.Group(); scene.add(hero);
  const heroRig = new T.Group(); hero.add(heroRig);
  const plat = M(G.plat, C.blue, .045); plat.position.y = -.75; heroRig.add(plat);
  const paper = new T.Mesh(G.paper, tm(C.white)); paper.position.y = -.6; heroRig.add(paper);
  { const r = rng(9), cols = [0xf2a93b, 0xe8584a, 0x1e7fb0, 0x29a9e1, 0xfce27a];
    for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.8, m = new T.Mesh(G.tiny, bm(cols[i % 5])); m.position.set(Math.cos(a) * d, -.58, Math.sin(a) * d); heroRig.add(m); } }
  const stage = new T.Group(); heroRig.add(stage);
  const products = [];
  { const g = new T.Group(); g.add(cartonWith(friesFill)); const d = dip(C.pink); d.position.set(1.0, -.36, .55); g.add(d); products.push(g); }
  { const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(.95);
    const bun = 0xf2b545, lay = (geo, col, y, ol = .03) => { const m = M(geo, col, ol); m.position.y = y; b.add(m); return m; };
    lay(new T.CylinderGeometry(.95, .86, .34, 40), bun, -.42);
    const patty = lay(new T.CylinderGeometry(1.1, 1.08, .24, 14), C.beef, -.13); patty.rotation.y = .2;
    const ch = lay(new T.BoxGeometry(1.62, .05, 1.62), C.cheese, .01, .02); ch.rotation.y = Math.PI / 4;
    for (let i = 0; i < 7; i++) { const o = new T.Mesh(new T.TorusGeometry(.2 + (i % 3) * .06, .035, 6, 16, Math.PI * 1.3), tm(0xc98a4b)); const a = i * .9; o.position.set(Math.cos(a) * .62, .05, Math.sin(a) * .62); o.rotation.set(Math.PI / 2, 0, a); b.add(o); }
    const top = lay(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), bun, .06); top.scale.set(1, .95, 1);
    const d = dip(C.white); d.position.set(1.15, -.36, .5); g.add(d); products.push(g); }
  { const g = new T.Group(); const t = trayWith('beef', true); t.g.scale.setScalar(.82); t.g.position.y = -.39; g.add(t.g); products.push(g); }
  { const g = new T.Group(); g.add(cartonWith(sticksFill)); for (let i = 0; i < 3; i++) { const rg = M(G.ring, C.ring, .025); rg.position.set(1.08 + i * .05, -.47 + i * .22, .35 - i * .04); rg.rotation.x = Math.PI / 2 + (i - 1) * .12; g.add(rg); } const d = dip(C.mustard); d.position.set(-1.05, -.36, .5); g.add(d); products.push(g); }
  products.forEach((p, i) => { p.visible = i === 0; stage.add(p); });
  const hm = mascot(true); hm.g.scale.setScalar(.5); hm.g.position.set(1.6, .15, .7); hm.g.rotation.y = -.55; heroRig.add(hm.g);
  let sw = null, cur = 0;
  addEventListener('aalu:slide', e => { sw = { from: cur, to: e.detail.n, dir: e.detail.dir, t: 0 }; cur = e.detail.n; products[sw.to].visible = true; hmJump = 0; });

  /* ---------- story act ---------- */
  const story = new T.Group(); scene.add(story);
  const rig = new T.Group(); story.add(rig);
  const raw = mascot(false); rig.add(raw.g);
  const contents = new T.Group(); rig.add(contents);
  const sTray = trayWith('chicken', false); sTray.g.position.y = -.6; contents.add(sTray.g);
  const topFinal = sTray.tops.map(m => m.position.y);
  const SF = [], N = 22, r3 = rng(21);
  for (let i = 0; i < N; i++) {
    const m = M(G.fry, C.fry, .022); m.rotation.order = 'YXZ'; m.visible = false; contents.add(m);
    const y = 1 - 2 * (i + .5) / N, rad = Math.sqrt(1 - y * y), th = i * 2.39996;
    const fx = (i / (N - 1) - .5) * 3.6;
    SF.push({
      m,
      burst: [Math.cos(th) * rad * 1.8, y * 1.6 + .1, Math.sin(th) * rad * 1.8], br: [r3() * 6, r3() * 6, r3() * 6],
      fan: [fx, .15 + Math.sin(i * 1.7) * .14, -Math.abs(fx) * .25 + (i % 2) * .18], fr: [0, 0, -fx * .16],
      lie: [-1.05 + r3() * 2.1, -.3 + r3() * .14, -.55 + r3() * 1.1], lr: [Math.PI / 2 * (.85 + r3() * .3), r3() * Math.PI, 0]
    });
  }
  const box = new T.Group(); rig.add(box);
  const BW = 3.3, BD = 2.25, BH = .85, BY = -1.0, TH = .07;
  const bottom = M(new T.BoxGeometry(BW, TH, BD), C.blue, .03); bottom.position.y = BY; box.add(bottom);
  function wall(geo, pos, flat) { const p = new T.Group(); p.position.set(...pos); p.add(M(geo, C.blue, .03)); p.userData.flat = flat; box.add(p); return p; }
  const fw = wall(new T.BoxGeometry(BW, BH, TH).translate(0, BH / 2, 0), [0, BY, BD / 2], ['x', Math.PI / 2]);
  const bw = wall(new T.BoxGeometry(BW, BH, TH).translate(0, BH / 2, 0), [0, BY, -BD / 2], ['x', -Math.PI / 2]);
  const lw = wall(new T.BoxGeometry(TH, BH, BD).translate(0, BH / 2, 0), [-BW / 2, BY, 0], ['z', Math.PI / 2]);
  const rw = wall(new T.BoxGeometry(TH, BH, BD).translate(0, BH / 2, 0), [BW / 2, BY, 0], ['z', -Math.PI / 2]);
  const walls = [fw, lw, rw, bw];
  { const d = decal(1.7); d.position.set(0, BH / 2, TH / 2 + .012); fw.add(d); }
  const lid = new T.Group(); lid.position.set(0, BY + BH, -BD / 2); box.add(lid);
  lid.add(M(new T.BoxGeometry(BW + .08, .2, BD + .08).translate(0, .1, (BD + .08) / 2), C.blue, .03));
  { const d = decal(2.1); d.rotation.x = -Math.PI / 2; d.position.set(0, .212, (BD + .08) / 2); lid.add(d); }
  const sm = mascot(true); sm.g.scale.setScalar(.45); sm.g.position.set(2.35, -.35, .4); sm.g.rotation.y = -.6; rig.add(sm.g);

  /* ---------- layout ---------- */
  let W = 0, H = 0, wpp = .01, L = { hx: 0, hy: 0, sx: 0, sy: 0, s: 1 };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === W && Math.abs(h - H) < 2)) return;
    W = w; H = h;
    const mob = w < 760, asp = w / h, k = 2 * Math.tan(cam.fov * Math.PI / 360);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mob ? 1.75 : 2));
    renderer.setSize(w, h, false);
    cam.aspect = asp;
    const d = Math.max(mob ? 5.2 / (k * asp) : 9.6 / (k * asp), mob ? 7 / k : 5.6 / k);
    cam.position.set(0, 0, d);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    const vh = d * k, vw = vh * asp;
    wpp = vh / h;
    L = mob ? { hx: 0, hy: vh * .17, sx: -.15, sy: vh * .05, s: 1 } : { hx: vw * .2, hy: vh * .03, sx: vw * .17, sy: -.2, s: 1 };
  }
  addEventListener('resize', resize);
  resize();

  /* ---------- pointer ---------- */
  const ptr = { x: 0, y: 0 }, ps = { x: 0, y: 0 };
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  /* ---------- loop ---------- */
  let last = performance.now(), t = 0, intro = entered ? 1 : 0, sp = 0, hmJump = 1, blinkAt = 2, hidden = false;
  addEventListener('aalu:enter', () => { intro = 0; });
  const setV = (o, on) => { o.visible = on; };
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    resize();
    const vh = innerHeight, hr = heroEl.getBoundingClientRect(), sr = howEl.getBoundingClientRect();
    const heroVis = hr.bottom > -40, storyVis = sr.top < vh && sr.bottom > 0;
    if (!heroVis && !storyVis) { if (!hidden) { hidden = true; canvas.style.visibility = 'hidden'; } return; }
    if (hidden) { hidden = false; canvas.style.visibility = ''; }
    t += reduce ? 0 : dt;
    ps.x += (ptr.x - ps.x) * Math.min(1, dt * 4); ps.y += (ptr.y - ps.y) * Math.min(1, dt * 4);

    /* hero */
    hero.visible = heroVis;
    if (heroVis) {
      if (entered && intro < 1) intro = Math.min(1, intro + dt / 1.3);
      const ii = reduce ? 1 : intro;
      hero.position.set(L.hx, L.hy - hr.top * wpp, 0);
      heroRig.scale.setScalar(Math.max(.001, eob(seg(ii, 0, .6))));
      heroRig.rotation.set(.42 + ps.y * .08, -.25 + Math.sin(t * .4) * .25 + ps.x * .3, 0);
      stage.position.y = (1 - eo(seg(ii, .25, .9))) * 3;
      stage.rotation.y = t * .35;
      if (sw) {
        sw.t = Math.min(1, sw.t + dt / .8);
        const a = products[sw.from], b = products[sw.to];
        if (a !== b) { const k = eio(seg(sw.t, 0, .45)); a.scale.setScalar(Math.max(.001, 1 - k)); a.rotation.y = sw.dir * k * 2.5; }
        const k2 = eob(seg(sw.t, .3, 1)); b.scale.setScalar(Math.max(.001, k2)); b.rotation.y = -sw.dir * (1 - k2) * 3;
        if (sw.t >= 1) { products.forEach((p, i) => { p.visible = i === sw.to; p.rotation.y = 0; p.scale.setScalar(1); }); sw = null; }
      }
      hmJump = Math.min(1, hmJump + dt / .7);
      const jump = Math.sin(hmJump * Math.PI) * .45;
      hm.g.position.y = .15 + jump + (reduce ? 0 : Math.sin(t * 2.2) * .03);
      hm.g.scale.setScalar(.5 * Math.max(.001, eob(seg(ii, .45, 1))));
      hm.g.rotation.y = -.55 + ps.x * .45;
      hm.arm.rotation.z = reduce ? .3 : .25 + Math.max(0, Math.sin(t * 1.3)) * Math.sin(t * 9) * .5;
    }

    /* story */
    story.visible = storyVis;
    if (storyVis) {
      const target = storyP();
      sp += (target - sp) * Math.min(1, dt * (reduce ? 60 : 7));
      const p = sp;
      const off = sr.top > 0 ? -sr.top * wpp : (sr.bottom < vh ? (vh - sr.bottom) * wpp : 0);
      story.position.set(L.sx, L.sy + off, 0);
      rig.rotation.set(.36 + ps.y * .06, lerp(-.55, .45, eio(p)) + ps.x * .2, 0);

      const rawS = .9 * eob(seg(p, .02, .16)) * (1 - eio(seg(p, .24, .32)));
      setV(raw.g, rawS > .002);
      raw.g.scale.setScalar(Math.max(.001, rawS));
      raw.g.rotation.set(Math.sin(t * .9) * .15, t * .7 + p * 8, 0);
      raw.g.position.y = .15 + Math.sin(t * 1.6) * .06;

      const burst = eo(seg(p, .24, .33)), fan = eio(seg(p, .33, .44)), drop = eio(seg(p, .5, .63));
      const ck = seg(p, .36, .46), thick = 1 + .75 * Math.sin(ck * Math.PI);
      SF.forEach((f, i) => {
        const on = burst > .001;
        setV(f.m, on);
        if (!on) return;
        const k = eio(clamp(drop * 1.25 - i * .012)), P = [0, 1, 2].map(j => { const a = lerp(lerp(0, f.burst[j], burst), f.fan[j], fan); return lerp(a, f.lie[j], k); });
        f.m.position.set(P[0], P[1] + (k > 0 && k < 1 ? Math.sin(k * Math.PI) * .9 : 0), P[2]);
        const R = [0, 1, 2].map(j => lerp(lerp(f.br[j] * (1 - burst), f.fr[j], fan), f.lr[j], k));
        f.m.rotation.set(R[0], R[1], R[2]);
        const s = burst * (k > 0 ? 1 : 1), th = k > 0 ? lerp(thick, 1, k) : thick;
        f.m.scale.set(s * th, s, s * th);
      });

      const trayIn = eob(seg(p, .46, .55));
      setV(sTray.g, trayIn > .001);
      sTray.g.position.y = lerp(-4.5, -.6, trayIn);
      sTray.tops.forEach((m, i) => {
        const k = seg(p, .6 + i * .006, .68 + i * .006);
        setV(m, k > 0);
        m.position.y = topFinal[i] + (1 - eob(k)) * 3.2;
      });

      const pk = eio(seg(p, .74, .82));
      contents.scale.setScalar(1 - .2 * pk);
      contents.position.y = -.3 * pk;
      const bIn = eob(seg(p, .73, .78));
      setV(box, bIn > .001);
      bottom.scale.set(Math.max(.001, bIn), 1, Math.max(.001, bIn));
      walls.forEach((w, i) => {
        const k = eob(seg(p, .76 + i * .025, .84 + i * .025)), [ax, ang] = w.userData.flat;
        w.visible = bIn > .5;
        w.rotation[ax] = ang * (1 - k);
      });
      const lk = eio(seg(p, .86, .95));
      lid.visible = seg(p, .8, .84) > 0;
      lid.scale.setScalar(Math.max(.001, eob(seg(p, .8, .86))));
      lid.rotation.x = lerp(-1.95, 0, lk);

      const mk = eob(seg(p, .93, .99));
      setV(sm.g, mk > .002);
      sm.g.scale.setScalar(.45 * Math.max(.001, mk));
      sm.arm.rotation.z = .25 + Math.sin(t * 9) * .5;
    }

    /* blink both mascots */
    if (t > blinkAt) { [hm, sm].forEach(m => m.eyes.scale.y = .1); if (t > blinkAt + .12) { [hm, sm].forEach(m => m.eyes.scale.y = 1); blinkAt = t + 2.5 + Math.random() * 2.5; } }

    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  if (!texReady) setTimeout(setReady, 1500);
  return true;
}

let ok = false;
try { ok = init3d(); } catch (e) { console.error(e); ok = false; }
if (!ok) { document.body.classList.add('no3d'); setReady(); }
}
