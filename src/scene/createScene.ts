import * as THREE from 'three';

const AMBER = 0xe9a13b;
const NIGHT = 0x07070b;

// Where the camera sits (z) when each section is centred in the viewport.
// The scene objects below are placed ~8 units in front of these anchors.
const ANCHORS: [id: string, z: number][] = [
  ['top', 8],
  ['work', -6],
  ['services', -17],
  ['process', -27],
  ['pricing', -36],
  ['about', -42],
  ['faq', -47],
  ['contact', -56],
];

interface Floater {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  spin: THREE.Vector3; // radians/sec, used when sway is 0
  sway: number; // radians; gentle y-rotation back and forth instead of spinning
  rot0: THREE.Euler;
  bob: number;
  phase: number;
  scale: number;
  hover: number;
}

// Small seeded RNG so the scene looks the same on every load.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function createScene(canvas: HTMLCanvasElement): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 700px)').matches;
  const rand = rng(7);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !small,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(NIGHT, 9, 40);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
  camera.position.set(0, 0, 8);

  // ─── Lights ───
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(4, 6, 6);
  scene.add(sun);
  const glow = new THREE.PointLight(AMBER, 120, 0, 2);
  scene.add(glow);
  const cool = new THREE.PointLight(0x6aa5ff, 60, 0, 2);
  scene.add(cool);

  // ─── Materials ───
  const wire = (color = AMBER, opacity = 0.85) =>
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
  const dark = () => new THREE.MeshStandardMaterial({ color: 0x181822, metalness: 0.7, roughness: 0.3 });
  const gold = () =>
    new THREE.MeshStandardMaterial({
      color: AMBER,
      metalness: 0.85,
      roughness: 0.28,
      emissive: AMBER,
      emissiveIntensity: 0.1,
    });

  const floaters: Floater[] = [];
  function add(
    obj: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    opts: { spin?: [number, number, number]; sway?: number; bob?: number; scale?: number } = {}
  ) {
    obj.position.set(x, y, z);
    obj.scale.setScalar(opts.scale ?? 1);
    scene.add(obj);
    floaters.push({
      obj,
      base: new THREE.Vector3(x, y, z),
      spin: new THREE.Vector3(...(opts.spin ?? [0.1, 0.15, 0])),
      sway: opts.sway ?? 0,
      rot0: obj.rotation.clone(),
      bob: opts.bob ?? 0.25,
      phase: rand() * Math.PI * 2,
      scale: opts.scale ?? 1,
      hover: 0,
    });
    return obj;
  }

  // ─── Hero: wireframe shell around a gold core ───
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 1), wire()));
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), gold()));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.025, 12, 120), wire(0xffffff, 0.35));
    ring.rotation.x = Math.PI / 2.4;
    g.add(ring);
    add(g, 3.6, 0.5, -1, { spin: [0.05, 0.2, 0.02], scale: 1.1 });
    add(new THREE.Mesh(new THREE.OctahedronGeometry(0.45), gold()), -4.2, -2.2, 2, { spin: [0.5, 0.6, 0] });
    add(new THREE.Mesh(new THREE.TetrahedronGeometry(0.4), wire(0xffffff, 0.5)), -3.2, 2.6, 0, { spin: [0.4, 0.3, 0] });
  }

  // ─── Work: floating browser windows ───
  function makeWindow(accent: number): THREE.Group {
    const g = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(3.4, 2.2, 0.08);
    g.add(new THREE.Mesh(bodyGeo, dark()));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), new THREE.LineBasicMaterial({ color: accent })));

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.3, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x242432, metalness: 0.5, roughness: 0.4 })
    );
    bar.position.y = 0.95;
    g.add(bar);

    [accent, 0x8a8a96, 0x8a8a96].forEach((c, i) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), new THREE.MeshBasicMaterial({ color: c }));
      dot.position.set(-1.5 + i * 0.15, 0.95, 0.07);
      g.add(dot);
    });

    [2.4, 1.9, 2.9, 1.3].forEach((w, i) => {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.1, 0.06),
        new THREE.MeshBasicMaterial({ color: i === 0 ? accent : 0x4a4a58 })
      );
      line.position.set(-1.5 + w / 2, 0.5 - i * 0.3, 0.06);
      g.add(line);
    });

    const button = new THREE.Mesh(new THREE.BoxGeometry(1, 0.34, 0.08), new THREE.MeshBasicMaterial({ color: accent }));
    button.position.set(0.95, -0.78, 0.06);
    g.add(button);
    return g;
  }
  add(makeWindow(AMBER), -4.4, 1.1, -14, { sway: 0.28, bob: 0.2 }).rotation.y = 0.35;
  add(makeWindow(0xf3f3f1), 4.6, -1.2, -17, { sway: 0.25, bob: 0.25 }).rotation.y = -0.4;
  add(makeWindow(0xffc66d), -3.8, -2.2, -21, { sway: 0.3, bob: 0.3, scale: 0.8 }).rotation.y = 0.25;

  // ─── Services: a small gallery of solids ───
  {
    const octa = new THREE.Group();
    octa.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.2), dark()));
    octa.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.25), wire()));
    add(octa, -4.2, 0.8, -25, { spin: [0.15, 0.3, 0] });

    add(new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.26, 120, 14), gold()), 4.3, 1.4, -26, { spin: [0.2, 0.35, 0] });
    add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.9), wire(0xffffff, 0.6)), 3.6, -2, -29, { spin: [0.3, 0.2, 0.1] });
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), dark()), -3.4, -2.4, -28, { spin: [0.35, 0.25, 0] });
  }

  // ─── Process: four spheres on a winding line ───
  {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector3(-2.4, -1.2, 0),
      new THREE.Vector3(-0.8, 0.9, -1.4),
      new THREE.Vector3(0.9, -0.7, -2.8),
      new THREE.Vector3(2.5, 1.1, -4.2),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)),
        new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.7 })
      )
    );
    pts.forEach((p, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.28 + i * 0.1, 32, 24), i === 3 ? gold() : dark());
      s.position.copy(p);
      g.add(s);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.36 + i * 0.1, 16, 12), wire(AMBER, 0.45));
      halo.position.copy(p);
      g.add(halo);
    });
    g.rotation.y = -0.5;
    add(g, 4.2, -0.2, -33, { sway: 0.2, bob: 0.15 });
    add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 12, 48), gold()), -4.4, 1.4, -35, { spin: [0.6, 0.3, 0] });
  }

  // ─── Pricing: a stack of coins ───
  {
    const coin = (r: number) => {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16, 56), gold());
      disc.rotation.x = Math.PI / 2;
      g.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, 0.025, 8, 56), new THREE.MeshBasicMaterial({ color: 0x2a1a05 }));
      rim.position.z = 0.09;
      g.add(rim);
      return g;
    };
    add(coin(1.2), -4.2, 0.2, -43, { spin: [0, 0.8, 0], bob: 0.3 });
    add(coin(0.7), -2.6, -2.1, -41, { spin: [0, -1.1, 0], bob: 0.35 });
    add(coin(0.5), -5.6, 2.6, -45, { spin: [0, 1.4, 0], bob: 0.3 });
  }

  // ─── About / FAQ: a drifting cluster of small shards ───
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const geo = i % 3 === 0 ? new THREE.IcosahedronGeometry(0.4, 0) : i % 3 === 1 ? new THREE.OctahedronGeometry(0.4) : new THREE.TetrahedronGeometry(0.45);
    add(
      new THREE.Mesh(geo, i % 2 ? wire(AMBER, 0.8) : dark()),
      side * (3.4 + rand() * 2.4),
      (rand() - 0.5) * 5,
      -47 - rand() * 7,
      { spin: [rand() * 0.6, rand() * 0.6, rand() * 0.3], bob: 0.35, scale: 0.7 + rand() * 0.9 }
    );
  }

  // ─── Contact: a portal ring ───
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.07, 16, 140), new THREE.MeshBasicMaterial({ color: AMBER })));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.03, 12, 120), wire(0xffffff, 0.5));
    inner.name = 'inner';
    g.add(inner);
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), gold()));
    add(g, 0, 0, -66, { spin: [0, 0, 0.12], bob: 0.1 });
  }

  // ─── Particles ───
  const N = small ? 450 : 1400;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rand() - 0.5) * 36;
    pos[i * 3 + 1] = (rand() - 0.5) * 20;
    pos[i * 3 + 2] = 14 - rand() * 86;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false })
  );
  scene.add(dust);

  // ─── Scroll → camera depth, anchored to the real section positions ───
  let keys: { y: number; z: number }[] = [];
  function measure() {
    keys = [];
    for (const [id, z] of ANCHORS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      keys.push({ y: r.top + window.scrollY + r.height / 2, z });
    }
    keys.sort((a, b) => a.y - b.y);
    const endY = document.documentElement.scrollHeight - window.innerHeight / 2;
    if (keys.length && endY > keys[keys.length - 1].y) keys.push({ y: endY, z: ANCHORS[ANCHORS.length - 1][1] - 2 });
  }
  function zAt(y: number) {
    if (!keys.length) return ANCHORS[0][1];
    if (y <= keys[0].y) return keys[0].z;
    for (let i = 1; i < keys.length; i++) {
      if (y <= keys[i].y) {
        const a = keys[i - 1];
        const b = keys[i];
        return a.z + (b.z - a.z) * smooth((y - a.y) / (b.y - a.y));
      }
    }
    return keys[keys.length - 1].z;
  }

  // ─── Input ───
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, ndc: new THREE.Vector2(9, 9) };
  const raycaster = new THREE.Raycaster();
  let hovered: Floater | null = null;
  function onPointerMove(e: PointerEvent) {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    mouse.ndc.set(mouse.tx, -mouse.ty);
    if (reduced) return;
    raycaster.setFromCamera(mouse.ndc, camera);
    const hits = raycaster.intersectObjects(floaters.map((f) => f.obj), true);
    hovered = null;
    if (hits.length) {
      let o: THREE.Object3D | null = hits[0].object;
      while (o && !hovered) {
        const cur: THREE.Object3D = o;
        hovered = floaters.find((f) => f.obj === cur) ?? null;
        o = o.parent;
      }
    }
  }

  // ─── Size ───
  let xScale = 1;
  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Mobile browser bars change innerHeight a little while scrolling; ignore that.
    if (w !== lastW || Math.abs(h - lastH) > 150) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      lastW = w;
      lastH = h;
    }
    xScale = clamp(camera.aspect / 1.7, 0.35, 1.15);
    measure();
    if (reduced) renderFrame(0, 0);
  }

  // ─── Frame ───
  let camZ = zAt(window.scrollY + window.innerHeight / 2);
  function renderFrame(dt: number, t: number) {
    const targetZ = reduced ? ANCHORS[0][1] : zAt(window.scrollY + window.innerHeight / 2);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5);
    camZ += (targetZ - camZ) * k;

    const m = 1 - Math.exp(-dt * 3);
    mouse.x += (mouse.tx - mouse.x) * m;
    mouse.y += (mouse.ty - mouse.y) * m;

    const cx = Math.sin(camZ * 0.12) * 0.7 + mouse.x * 0.7;
    const cy = Math.cos(camZ * 0.09) * 0.35 - mouse.y * 0.45;
    camera.position.set(cx, cy, camZ);
    camera.lookAt(cx * 0.4, cy * 0.4, camZ - 10);

    glow.position.set(cx + 2, cy + 2, camZ - 3);
    cool.position.set(cx - 4, cy - 2, camZ - 6);

    for (const f of floaters) {
      f.hover += ((f === hovered ? 1 : 0) - f.hover) * (1 - Math.exp(-dt * 8));
      const o = f.obj;
      o.position.set(f.base.x * xScale, f.base.y + Math.sin(t * 0.7 + f.phase) * f.bob, f.base.z);
      o.scale.setScalar(f.scale * (1 + 0.14 * f.hover) * (small ? 0.8 : 1));
      if (f.sway) {
        o.rotation.y = f.rot0.y + Math.sin(t * 0.45 + f.phase) * f.sway + f.hover * 0.4;
      } else {
        const boost = 1 + 3 * f.hover;
        o.rotation.x += f.spin.x * dt * boost;
        o.rotation.y += f.spin.y * dt * boost;
        o.rotation.z += f.spin.z * dt * boost;
      }
    }
    dust.rotation.y = t * 0.01;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);

  const clock = new THREE.Clock();
  if (reduced) {
    renderFrame(0, 0);
  } else {
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      renderFrame(dt, clock.elapsedTime);
    });
  }
  canvas.classList.add('ready');

  return () => {
    renderer.setAnimationLoop(null);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    ro.disconnect();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    renderer.dispose();
    canvas.classList.remove('ready');
  };
}
