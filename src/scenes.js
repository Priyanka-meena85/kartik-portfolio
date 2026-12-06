import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Color, Vector3, Vector2, Raycaster,
  IcosahedronGeometry, EdgesGeometry, LineSegments, LineBasicMaterial, MeshBasicMaterial, Mesh,
  TorusGeometry, CircleGeometry, SphereGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute,
  TorusKnotGeometry, Object3D, Line, Points, ShaderMaterial, DoubleSide, AdditiveBlending, NormalBlending, DynamicDrawUsage, MathUtils,
} from 'three';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const rnd = (a, b) => a + Math.random() * (b - a);
const isDark = () => root.dataset.theme === 'dark';
const palette = () => ({
  accent: new Color(css('--accent')), accent2: new Color(css('--accent-2')), ok: new Color(css('--ok')),
  warn: new Color(css('--warn')), bad: new Color(css('--bad')), muted: new Color(css('--muted')), line: new Color(isDark() ? css('--muted') : '#8a6a55'),
});

function makeRenderer(canvas) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2));
  r.setClearColor(0x000000, 0);
  return r;
}

function loop(el, tick) {
  let visible = true, raf = 0, last = performance.now();
  const frame = t => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    tick(dt, t / 1000);
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '120px' }).observe(el);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  const redraw = () => tick(0.016, performance.now() / 1000);
  if (reduce) redraw(); else start();
  return { redraw };
}

const pointMaterial = () => new ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uScale: { value: Math.min(window.devicePixelRatio || 1, 2) } },
  vertexShader: `
    attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
    varying float vA; varying vec3 vC; uniform float uScale;
    void main(){ vA=aAlpha; vC=aColor; vec4 mv=modelViewMatrix*vec4(position,1.0);
      gl_PointSize=aSize*uScale*(10.0/-mv.z); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `
    varying float vA; varying vec3 vC;
    void main(){ vec2 p=gl_PointCoord-0.5; float d=length(p); if(d>0.5) discard;
      float core=smoothstep(0.5,0.12,d); gl_FragColor=vec4(vC, vA*core); }`,
});

/* ───────────────────────── hero: sentinel core ───────────────────────── */
function initHero(stage, canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 10.5);
  const g = new Group(); scene.add(g);
  let P = palette();

  const edges = new LineSegments(new EdgesGeometry(new IcosahedronGeometry(1.45, 1)), new LineBasicMaterial({ transparent: true, opacity: 0.8 }));
  const solid = new Mesh(new IcosahedronGeometry(1.32, 1), new MeshBasicMaterial({ transparent: true, opacity: 0.09, depthWrite: false, side: DoubleSide }));
  const inner = new LineSegments(new EdgesGeometry(new IcosahedronGeometry(0.62, 0)), new LineBasicMaterial({ transparent: true, opacity: 0.95 }));
  g.add(edges, solid, inner);
  const rings = [2.0, 2.65].map((r, i) => {
    const m = new Mesh(new TorusGeometry(r, 0.014, 6, 160), new MeshBasicMaterial({ transparent: true, opacity: 0.55 }));
    m.rotation.set(i ? 1.1 : 1.45, i ? 0.5 : -0.3, 0); g.add(m); return m;
  });

  // shell of asset nodes
  const SH = 2.35, SN = 150, shellPos = new Float32Array(SN * 3), shellCol = new Float32Array(SN * 3);
  const shellSize = new Float32Array(SN).fill(6), shellA = new Float32Array(SN).fill(0.55);
  for (let i = 0; i < SN; i++) {
    const y = 1 - (i + 0.5) * 2 / SN, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    shellPos.set([Math.cos(a) * r * SH, y * SH, Math.sin(a) * r * SH], i * 3);
  }
  const shellGeo = new BufferGeometry();
  shellGeo.setAttribute('position', new Float32BufferAttribute(shellPos, 3));
  shellGeo.setAttribute('aColor', new Float32BufferAttribute(shellCol, 3));
  shellGeo.setAttribute('aSize', new Float32BufferAttribute(shellSize, 1));
  shellGeo.setAttribute('aAlpha', new Float32BufferAttribute(shellA, 1));
  const shell = new Points(shellGeo, pointMaterial()); shell.frustumCulled = false; g.add(shell);

  // alerts
  const CAP = 64;
  const aPos = new Float32Array(CAP * 3), aCol = new Float32Array(CAP * 3), aSize = new Float32Array(CAP), aAlpha = new Float32Array(CAP);
  const aGeo = new BufferGeometry();
  const attrs = {
    position: new Float32BufferAttribute(aPos, 3), aColor: new Float32BufferAttribute(aCol, 3),
    aSize: new Float32BufferAttribute(aSize, 1), aAlpha: new Float32BufferAttribute(aAlpha, 1),
  };
  Object.entries(attrs).forEach(([k, a]) => { a.setUsage(DynamicDrawUsage); aGeo.setAttribute(k, a); });
  const aMat = pointMaterial(); const baseScale = aMat.uniforms.uScale.value;
  const alerts = new Points(aGeo, aMat); alerts.frustumCulled = false; g.add(alerts);
  const slots = Array.from({ length: CAP }, () => ({ on: false, p: new Vector3(), c: new Color(), target: new Vector3() }));
  const stats = { triaged: 0, closed: 0, esc: 0 };
  let energy = 0;

  function applyTheme() {
    P = palette();
    edges.material.color.copy(P.accent); solid.material.color.copy(P.accent);
    inner.material.color.copy(P.accent2);
    rings[0].material.color.copy(P.accent2); rings[1].material.color.copy(P.accent);
    for (let i = 0; i < SN; i++) shellCol.set([P.line.r, P.line.g, P.line.b], i * 3);
    rings.forEach(r => { r.material.opacity = isDark() ? 0.55 : 0.85; });
    aMat.uniforms.uScale.value = baseScale * (isDark() ? 1 : 1.3); shell.material.uniforms.uScale.value = baseScale * (isDark() ? 1 : 1.25);
    shellGeo.attributes.aColor.needsUpdate = true;
    const blend = isDark() ? AdditiveBlending : NormalBlending;
    aMat.blending = blend; shell.material.blending = blend;
  }
  applyTheme();
  window.addEventListener('themechange', () => { applyTheme(); if (reduce) ctl.redraw(); });

  function spawn(dir, injected) {
    const s = slots.find(x => !x.on); if (!s) return;
    const d = dir ? dir.clone().normalize() : new Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
    s.on = true; s.st = 'in'; s.p.copy(d).multiplyScalar(rnd(4.6, 5.6)); s.real = Math.random() < 0.28;
    s.speed = rnd(1.0, 1.7); s.t = 0; s.a = 0; s.size = injected ? 24 : 15; s.inj = injected;
    s.c.copy(s.real ? P.bad : P.accent2);
  }

  const tmp = new Vector3();
  function update(dt) {
    for (let i = 0; i < CAP; i++) {
      const s = slots[i];
      if (!s.on) { aAlpha[i] = 0; continue; }
      s.t += dt;
      if (s.st === 'in') {
        tmp.copy(s.p).normalize().multiplyScalar(-s.speed * dt); s.p.add(tmp);
        s.a = Math.min(1, s.a + dt * 3);
        if (s.p.length() < 1.6) { s.st = 'verdict'; s.t = 0; stats.triaged++; energy = Math.min(1, energy + 0.35); }
      } else if (s.st === 'verdict') {
        s.size += dt * 40; s.c.lerp(s.real ? P.accent : P.ok, Math.min(1, dt * 12));
        if (s.t > 0.28) {
          s.t = 0;
          if (!s.real) { s.st = 'out'; stats.closed++; }
          else {
            s.st = 'esc'; stats.esc++;
            const y = rnd(-1, 1), r = Math.sqrt(1 - y * y), a = rnd(0, Math.PI * 2);
            s.target.set(Math.cos(a) * r * SH, y * SH, Math.sin(a) * r * SH); s.size = 14;
          }
        }
      } else if (s.st === 'out') {
        s.a = Math.max(0, 1 - s.t / 0.45); s.size *= 1 - dt * 2; if (s.t > 0.45) s.on = false;
      } else if (s.st === 'esc') {
        s.p.lerp(s.target, Math.min(1, dt * 2.4));
        if (s.p.distanceTo(s.target) < 0.08) { s.st = 'hold'; s.t = 0; }
      } else if (s.st === 'hold') {
        s.a = Math.max(0, 1 - s.t / 2.4); if (s.t > 2.4) s.on = false;
      }
      aPos.set([s.p.x, s.p.y, s.p.z], i * 3);
      aCol.set([s.c.r, s.c.g, s.c.b], i * 3);
      aSize[i] = s.size; aAlpha[i] = s.on ? s.a : 0;
    }
    Object.values(attrs).forEach(a => { a.needsUpdate = true; });
  }

  // interaction
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ptr.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = 0; });
  const ray = new Raycaster(), ndc = new Vector2();
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction, b = o.dot(d), c = o.lengthSq() - 25;
    const disc = b * b - c; if (disc < 0) return;
    const t = -b + Math.sqrt(disc);
    g.updateMatrixWorld(true);
    const local = g.worldToLocal(o.clone().addScaledVector(d, t));
    for (let i = 0; i < 7; i++) spawn(local.clone().add(new Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(1.1)), true);
    energy = Math.min(1, energy + 0.5);
    if (reduce) ctl.redraw();
  });

  // layout
  let layout = { shift: 0, scale: 1 };
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const overlay = innerWidth > 980 ? (stage.querySelector('.term')?.offsetHeight || 0) * 0.82 : 0;
    const availH = h - overlay;
    const pxPerUnit = h / (2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2)));
    const radiusPx = Math.min(w, availH) * 0.47;
    layout.scale = Math.min(1.1, radiusPx / (pxPerUnit * SH));
    layout.shift = (h / 2 - availH / 2) / pxPerUnit;
    g.scale.setScalar(layout.scale); g.position.y = layout.shift;
  }
  new ResizeObserver(() => { resize(); if (reduce) ctl.redraw(); }).observe(stage);
  resize();

  let acc = 0, hudT = 0;
  const hud = ['triaged', 'closed', 'esc'].map(k => [k, stage.querySelector(`[data-hud="${k}"]`)]);
  const ctl = loop(stage, (dt, t) => {
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);
    const sp = Math.min(1, scrollY / Math.max(1, innerHeight));
    g.rotation.y = t * 0.18 + ptr.x * 0.55; g.rotation.x = 0.25 + ptr.y * 0.3 + sp * 0.9;
    rings[0].rotation.z += dt * 0.35; rings[1].rotation.z -= dt * 0.25;
    inner.rotation.x += dt * 0.6; inner.rotation.y -= dt * 0.8;
    energy = Math.max(0, energy - dt * 1.4);
    const k = 1 + energy * 0.14; edges.scale.setScalar(k); solid.scale.setScalar(k);
    const dk = isDark(); edges.material.opacity = Math.min(1, (dk ? 0.7 : 0.95) + energy * 0.3); solid.material.opacity = (dk ? 0.08 : 0.17) + energy * 0.14;
    acc += dt; if (acc > 0.3) { acc = 0; if (slots.filter(s => s.on).length < CAP - 12) spawn(); }
    update(dt);
    renderer.render(scene, camera);
    hudT += dt; if (hudT > 0.4) { hudT = 0; hud.forEach(([k, el]) => { if (el) el.textContent = stats[k]; }); }
  });
  if (reduce) { for (let i = 0; i < 10; i++) { spawn(); update(0.5); } ctl.redraw(); }
}

/* ───────────────────────── lifecycle: five gates ───────────────────────── */
function initPipe(wrap, canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  let P = palette();
  const GX = [-6, -3, 0, 3, 6];
  let sel = 0;
  const gates = GX.map((x, i) => {
    const grp = new Group(); grp.position.x = x;
    const spin = new Group(); grp.add(spin);
    const ring = new Mesh(new TorusGeometry(1.2, 0.05, 8, 6), new MeshBasicMaterial({ transparent: true }));
    const halo = new Mesh(new TorusGeometry(1.55, 0.016, 6, 6), new MeshBasicMaterial({ transparent: true, opacity: 0.5 }));
    ring.rotation.y = halo.rotation.y = Math.PI / 2;
    spin.add(ring, halo);
    const disc = new Mesh(new CircleGeometry(1.2, 6), new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide }));
    disc.rotation.y = Math.PI / 2; disc.userData.i = i; grp.add(disc);
    scene.add(grp);
    return { grp, spin, ring, halo, disc, flash: 0 };
  });
  const trackPts = [];
  [-0.8, 0, 0.8].forEach(z => trackPts.push(-9, -1.5, z, 9, -1.5, z));
  const trackGeo = new BufferGeometry(); trackGeo.setAttribute('position', new Float32BufferAttribute(trackPts, 3));
  const track = new LineSegments(trackGeo, new LineBasicMaterial({ transparent: true, opacity: 0.4 })); scene.add(track);

  const sphereG = new SphereGeometry(0.14, 14, 14), boxG = new BoxGeometry(0.26, 0.26, 0.26);
  const POOL = 14;
  let spawned = 0;
  const pk = Array.from({ length: POOL }, () => {
    const m = new Mesh(sphereG, new MeshBasicMaterial({ transparent: true })); m.visible = false; scene.add(m);
    return { m, on: false };
  });
  const stats = { closed: 0, stored: 0 };

  function applyTheme() {
    P = palette();
    track.material.color.copy(P.line); track.material.opacity = isDark() ? 0.4 : 0.65;
    gates.forEach(g => { g.halo.material.color.copy(P.line); });
  }
  applyTheme();
  window.addEventListener('themechange', () => { applyTheme(); if (reduce) ctl.redraw(); });

  function spawn(x0) {
    const p = pk.find(q => !q.on); if (!p) return;
    p.on = true; p.x = x0 ?? -8.8; p.y = 0; p.z = rnd(-0.5, 0.5); p.real = (++spawned % 5) === 0; p.v = rnd(1.3, 1.9);
    p.g = 0; p.dead = false; p.t = 0; p.box = false; p.m.geometry = sphereG; p.m.scale.setScalar(1);
    p.m.material.color.copy(p.real ? P.warn : P.accent2); p.m.material.opacity = 1; p.m.visible = true;
  }

  function step(dt) {
    pk.forEach(p => {
      if (!p.on) return;
      if (p.dead) {
        p.t += dt; p.m.material.opacity = Math.max(0, 1 - p.t / 0.55); p.m.scale.setScalar(1 + p.t * 1.1);
        if (p.t > 0.55) { p.on = false; p.m.visible = false; }
        return;
      }
      p.x += p.v * dt;
      const ty = p.x < GX[1] - 0.2 ? 0 : (p.real ? 0.6 : -0.55);
      p.y += (ty - p.y) * Math.min(1, dt * 4);
      for (let i = p.g; i < GX.length; i++) {
        if (p.x >= GX[i]) {
          p.g = i + 1; gates[i].flash = 1;
          if (i === 2) { p.box = true; p.m.geometry = boxG; if (p.real) p.m.material.color.copy(P.accent); }
          if (i === 3 && !p.real) { p.dead = true; p.t = 0; p.m.material.color.copy(P.ok); stats.closed++; }
          if (i === 4) { p.dead = true; p.t = 0; p.m.material.color.copy(P.ok); stats.stored++; }
        }
      }
      p.m.position.set(p.x, p.y, p.z);
      if (p.box) { p.m.rotation.x += dt * 2; p.m.rotation.y += dt * 1.6; }
    });
  }

  // labels
  const labels = [...wrap.querySelectorAll('.gl')];
  const v = new Vector3();
  function placeLabels(w, h) {
    gates.forEach((g, i) => {
      v.set(GX[i], -1.95, 0).project(camera);
      const el = labels[i]; if (!el) return;
      el.style.left = ((v.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
      el.style.top = ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
      el.classList.add('ready'); el.classList.toggle('on', i === sel);
    });
  }

  // camera
  const cam = { lx: 0, w: 1, h: 1, dist: 14 };
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    cam.w = w; cam.h = h;
    const need = camera.aspect < 1.7 ? 10 : 15.5;
    cam.dist = Math.max(9, (need / 2) / (Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
  }
  new ResizeObserver(() => { resize(); if (reduce) ctl.redraw(); }).observe(wrap);
  resize();

  // interaction
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  wrap.addEventListener('pointermove', e => {
    const r = wrap.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ptr.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    hover(e);
  });
  wrap.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = 0; canvas.style.cursor = 'default'; });
  const ray = new Raycaster(), ndc = new Vector2();
  const hit = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(gates.map(g => g.disc), false)[0];
    return h ? h.object.userData.i : -1;
  };
  function hover(e) { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'default'; }
  canvas.addEventListener('click', e => {
    const i = hit(e); if (i < 0) return;
    sel = i; window.dispatchEvent(new CustomEvent('pipe:pick', { detail: i })); if (reduce) ctl.redraw();
  });
  window.addEventListener('pipe:select', e => { sel = e.detail; if (reduce) ctl.redraw(); });

  let acc = 0;
  const ctl = loop(wrap, (dt, t) => {
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);
    cam.lx += (GX[sel] * 0.55 - cam.lx) * Math.min(1, dt * 3);
    camera.position.set(cam.lx * 0.9 + ptr.x * 1.4, 2.1 - ptr.y * 0.7, cam.dist);
    camera.lookAt(cam.lx, -0.1, 0);
    acc += dt; if (acc > 1.1) { acc = 0; spawn(); }
    step(dt);
    gates.forEach((g, i) => {
      const on = i === sel;
      g.flash = Math.max(0, g.flash - dt * 2.2);
      g.spin.rotation.x += dt * (on ? 0.9 : 0.35) * (i % 2 ? -1 : 1);
      const s = 1 + (on ? 0.07 + Math.sin(t * 3) * 0.015 : 0) + g.flash * 0.16;
      g.ring.scale.setScalar(s); g.halo.scale.setScalar(s);
      g.ring.material.color.copy(on || g.flash > 0.05 ? P.accent : P.line);
      const dk = isDark(); g.ring.material.opacity = on ? 1 : (dk ? 0.55 : 0.9) + g.flash * 0.4;
      g.disc.material.color.copy(P.accent);
      g.disc.material.opacity = on ? (dk ? 0.16 : 0.26) : (dk ? 0.03 : 0.08) + g.flash * 0.12;
    });
    renderer.render(scene, camera);
    placeLabels(cam.w, cam.h);
  });
  if (reduce) { for (let i = 0; i < 5; i++) { spawn(-7 + i * 2.6); step(0.1); } ctl.redraw(); }
}


/* ───────────────────────── toolbox: three orbits ───────────────────────── */
function initOrbit(wrap, canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);
  const world = new Group(); scene.add(world);
  let P = palette();
  const CFG = {
    sec: { r: 5.0, tilt: [0.5, 0.0, 0.1], speed: 0.10, col: 'accent' },
    eng: { r: 3.7, tilt: [0.98, 0.0, -0.4], speed: -0.14, col: 'accent2' },
    ai:  { r: 2.45, tilt: [1.38, 0.0, 0.55], speed: 0.19, col: 'warn' },
  };
  const chips = [...wrap.querySelectorAll('.tool')];
  const rings = {};
  Object.entries(CFG).forEach(([k, c]) => {
    const tilt = new Group(); tilt.rotation.set(c.tilt[0], c.tilt[1], c.tilt[2]);
    const spin = new Group(); tilt.add(spin);
    const ring = new Mesh(new TorusGeometry(c.r, 0.014, 6, 160), new MeshBasicMaterial({ transparent: true }));
    ring.rotation.x = Math.PI / 2; spin.add(ring);
    const bead = new Mesh(new SphereGeometry(0.075, 12, 12), new MeshBasicMaterial({ transparent: true }));
    spin.add(bead);
    world.add(tilt);
    rings[k] = { ...c, tilt, spin, ring, bead, a: Math.random() * 6.28, fade: 1, members: [] };
  });
  const byKind = {};
  chips.forEach(el => { (byKind[el.dataset.k] ||= []).push(el); });
  const items = [];
  Object.entries(byKind).forEach(([k, els]) => {
    const R = rings[k]; if (!R) return;
    els.forEach((el, j) => {
      const a = (j / els.length) * Math.PI * 2 + (k === 'eng' ? 0.3 : 0);
      const m = new Object3D(); m.position.set(Math.cos(a) * R.r, 0, Math.sin(a) * R.r); R.spin.add(m);
      items.push({ el, m, k, vis: 1 });
    });
  });

  // centre: the knot
  const knot = new Mesh(new TorusKnotGeometry(0.62, 0.17, 120, 8, 3, 5), new MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.55 }));
  world.add(knot);
  const core = new Mesh(new SphereGeometry(0.34, 20, 20), new MeshBasicMaterial({ transparent: true, opacity: 0.18 }));
  world.add(core);

  // dust
  const N = 260, pos = new Float32Array(N * 3), sz = new Float32Array(N), al = new Float32Array(N), cl = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = rnd(2.2, 7.5), th = rnd(0, 6.283), ph = Math.acos(rnd(-1, 1));
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)], i * 3);
    sz[i] = rnd(0.8, 2.2); al[i] = rnd(0.2, 0.6);
  }
  const dg = new BufferGeometry();
  dg.setAttribute('position', new Float32BufferAttribute(pos, 3)); dg.setAttribute('aSize', new Float32BufferAttribute(sz, 1));
  dg.setAttribute('aAlpha', new Float32BufferAttribute(al, 1)); dg.setAttribute('aColor', new Float32BufferAttribute(cl, 3));
  const dust = new Points(dg, pointMaterial()); world.add(dust);

  // spoke to the hovered tool
  const spokeGeo = new BufferGeometry(); spokeGeo.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  spokeGeo.attributes.position.usage = DynamicDrawUsage;
  const spoke = new Line(spokeGeo, new LineBasicMaterial({ transparent: true, opacity: 0 })); world.add(spoke);

  function applyTheme() {
    P = palette(); const dk = isDark();
    Object.values(rings).forEach(R => { R.ring.material.color.copy(P[R.col]); R.bead.material.color.copy(P[R.col]); R.base = dk ? 0.5 : 0.7; });
    knot.material.color.copy(P.accent); core.material.color.copy(P.accent); spoke.material.color.copy(P.accent);
    const c = dust.geometry.attributes.aColor, col = dk ? P.muted : P.accent2;
    for (let i = 0; i < N; i++) c.setXYZ(i, col.r, col.g, col.b);
    c.needsUpdate = true;
  }
  applyTheme();
  window.addEventListener('themechange', () => { applyTheme(); if (reduce) ctl.redraw(); });

  // readout + state
  const read = document.getElementById('orbitRead');
  const rCat = read.querySelector('.orbit__cat'), rB = read.querySelector('b'), rS = read.querySelector('small');
  const idle = [rCat.textContent, rB.textContent, rS.textContent];
  const CAT = { sec: 'Detection, IR and VAPT', eng: 'IT/OT and network', ai: 'Code and tooling' };
  let hovered = null, pinned = null, filter = 'all', on = false, drag = false, lx = 0, ly = 0;
  const view = { yaw: 0, pitch: -0.18, vy: 0, vp: 0 };
  function showRead() {
    const it = hovered || pinned;
    if (!it) { [rCat.textContent, rB.textContent, rS.textContent] = idle; read.dataset.k = ''; return; }
    rCat.textContent = CAT[it.k]; rB.textContent = it.el.querySelector('b').textContent; rS.textContent = it.el.querySelector('small').textContent; read.dataset.k = it.k;
  }
  items.forEach(it => {
    it.el.addEventListener('pointerenter', () => { if (on) { hovered = it; showRead(); } });
    it.el.addEventListener('pointerleave', () => { if (hovered === it) { hovered = null; showRead(); } });
    it.el.addEventListener('focus', () => { if (on) { hovered = it; showRead(); } });
    it.el.addEventListener('blur', () => { if (hovered === it) { hovered = null; showRead(); } });
    it.el.addEventListener('click', () => { if (!on) return; pinned = pinned === it ? null : it; showRead(); });
    it.el.addEventListener('keydown', e => { if (on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); it.el.click(); } });
  });
  const bar = document.querySelector('.tb__bar');
  bar && bar.addEventListener('click', () => { const b = bar.querySelector('.is-on'); filter = b ? b.dataset.f : 'all'; if (pinned && filter !== 'all' && pinned.k !== filter) { pinned = null; showRead(); } if (reduce) ctl.redraw(); });

  // drag to turn
  wrap.addEventListener('pointerdown', e => { if (!on) return; drag = true; lx = e.clientX; ly = e.clientY; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    view.yaw += dx * 0.006; view.pitch = MathUtils.clamp(view.pitch + dy * 0.004, -0.7, 0.45); view.vy = dx * 0.0006; if (reduce) ctl.redraw();
  });
  const up = () => { drag = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  wrap.addEventListener('pointermove', e => { const r = wrap.getBoundingClientRect(); ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ptr.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; });
  wrap.addEventListener('pointerleave', () => { ptr.tx = ptr.ty = 0; });

  // mode (3D on wide screens, card grid otherwise)
  const mq = matchMedia('(min-width: 761px)');
  const wrapEl = wrap;
  function setMode() {
    on = mq.matches && !reduce;
    wrapEl.classList.toggle('orbit-on', on);
    chips.forEach(c => { if (on) c.tabIndex = 0; else { c.removeAttribute('tabindex'); c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; } });
    if (!on) { hovered = null; pinned = null; showRead(); }
    resize();
  }
  mq.addEventListener('change', setMode);

  let W = 1, H = 1, camD = 15;
  function resize() {
    W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const need = camera.aspect < 1.5 ? 12 : 13.8;
    camD = Math.max(12, (need / 2) / (Math.tan(MathUtils.degToRad(camera.fov / 2)) * Math.min(camera.aspect, 1.9)));
  }
  new ResizeObserver(() => { resize(); if (reduce) ctl.redraw(); }).observe(wrap);

  const v = new Vector3(), tmp = new Vector3();
  const ctl = loop(wrap, (dt, t) => {
    if (!on) return;
    const calm = hovered || drag ? 0 : 1;
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3);
    if (!drag) { view.yaw += view.vy; view.vy *= 0.94; }
    world.rotation.y = view.yaw + Math.sin(t * 0.18) * 0.12 + ptr.x * 0.12;
    world.rotation.x = view.pitch + ptr.y * 0.06;
    camera.position.set(0, 0, camD); camera.lookAt(0, 0, 0);
    knot.rotation.y += dt * 0.35; knot.rotation.x += dt * 0.12;
    const pulse = 1 + Math.sin(t * 2.2) * 0.05; core.scale.setScalar(pulse);
    dust.rotation.y += dt * 0.02;
    Object.entries(rings).forEach(([k, R]) => {
      R.spin.rotation.y += dt * R.speed * calm; R.a += dt * 1.3;
      R.bead.position.set(Math.cos(R.a * (R.speed > 0 ? 1 : -1)) * R.r, 0, Math.sin(R.a * (R.speed > 0 ? 1 : -1)) * R.r);
      const live = filter === 'all' || filter === k;
      R.fade += ((live ? 1 : 0.18) - R.fade) * Math.min(1, dt * 6);
      R.ring.material.opacity = R.base * R.fade; R.bead.material.opacity = R.fade;
    });
    scene.updateMatrixWorld(true);
    const h = hovered || pinned;
    let spokeOn = 0;
    items.forEach(it => {
      it.m.getWorldPosition(v);
      const dist = camera.position.distanceTo(v), d = MathUtils.clamp(1 - (dist - (camD - 5.2)) / 10.4, 0, 1);
      const want = filter === 'all' || filter === it.k ? 1 : 0.1;
      it.vis += (want - it.vis) * Math.min(1, dt * 7);
      const isH = it === h;
      tmp.copy(v).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
      const s = (0.72 + 0.4 * d) * (isH ? 1.18 : 1);
      it.el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      it.el.style.opacity = ((0.38 + 0.62 * d) * it.vis).toFixed(2);
      it.el.style.zIndex = isH ? 300 : Math.round(d * 100);
      it.el.classList.toggle('is-on', isH);
      it.el.style.pointerEvents = it.vis < 0.5 ? 'none' : '';
      if (isH) { const a = spoke.geometry.attributes.position; world.worldToLocal(tmp.copy(v)); a.setXYZ(1, tmp.x, tmp.y, tmp.z); a.needsUpdate = true; spokeOn = 1; }
    });
    spoke.material.opacity += ((spokeOn * (isDark() ? 0.7 : 0.85)) - spoke.material.opacity) * Math.min(1, dt * 10);
    renderer.render(scene, camera);
  });
  setMode();
  if (reduce) ctl.redraw();
}

/* ───────────────────────── boot ───────────────────────── */
function boot() {
  try {
    const stage = document.getElementById('stage'), hc = document.getElementById('heroCanvas');
    const pw = document.getElementById('pipe3d'), pc = document.getElementById('pipeCanvas');
    if (pw && pc) initPipe(pw, pc);
    const ow = document.getElementById('orbit'), oc = document.getElementById('orbitCanvas');
    if (ow && oc) initOrbit(ow, oc);
    root.classList.add('webgl');
  } catch (err) {
    console.warn('3D scenes unavailable, using static layout.', err);
    root.classList.add('no-webgl');
  }
}
boot();
