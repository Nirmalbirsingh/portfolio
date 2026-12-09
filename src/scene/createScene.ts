import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SCREEN_H, SCREEN_W, SITES, makeSiteTexture, type SiteSpec } from './siteTextures';

const AMBER = 0xe9a13b;

// ─── Themes: the scene follows the device's light/dark setting ───
interface Theme {
  bg: number; // matches the page background so fog melts into it
  exposure: number;
  env: number; // strength of the reflections on metal
  ambient: number;
  sun: number;
  glow: number; // amber light that follows the camera
  cool: number;
  amber: number;
  ink: number; // line work and small details
  ceramic: number;
  ceramicMetal: number;
  ceramicRough: number;
  dust: number;
  dustOpacity: number;
  additive: boolean; // glowing light on dark, soft tint on light
  halo: number;
}

const DARK: Theme = {
  bg: 0x07070b,
  exposure: 1,
  env: 0.6,
  ambient: 0.3,
  sun: 1.4,
  glow: 110,
  cool: 50,
  amber: AMBER,
  ink: 0xffffff,
  ceramic: 0x1b1b26,
  ceramicMetal: 0.7,
  ceramicRough: 0.28,
  dust: 0xffe2b0,
  dustOpacity: 0.85,
  additive: true,
  halo: 0.5,
};

const LIGHT: Theme = {
  bg: 0xf5f3ef,
  exposure: 1.05,
  env: 1,
  ambient: 0.8,
  sun: 1.1,
  glow: 60,
  cool: 20,
  amber: 0xb8700f,
  ink: 0x1a1a22,
  ceramic: 0xeee9df,
  ceramicMetal: 0.05,
  ceramicRough: 0.4,
  dust: 0xa9690c,
  dustOpacity: 0.55,
  additive: false,
  halo: 0.3,
};

// Where the camera sits (z) when each section is centred in the viewport.
// The objects below are placed ~8 units in front of these anchors.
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
  tick?: (t: number) => void;
  href?: string; // clicking the object opens this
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

// Soft round sprite used for the dust and the glows.
function softDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScene(canvas: HTMLCanvasElement): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A phone in either orientation: judge by the short side, not the width,
  // so landscape phones are not treated like desktops. Updated on resize.
  const isPhone = () => Math.min(window.innerWidth, window.innerHeight) < 520;
  let phone = isPhone();
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const rand = rng(7);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(DARK.bg, 9, 40);

  // Image-based lighting: gives the metal something to reflect.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room, 0.04);
  room.dispose();
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
  camera.position.set(0, 0, 8);

  // ─── Lights ───
  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(4, 6, 6);
  const glow = new THREE.PointLight(AMBER, 110, 0, 2);
  const cool = new THREE.PointLight(0x6aa5ff, 50, 0, 2);
  scene.add(ambient, sun, glow, cool);

  // ─── Themed materials: every colour that changes between light and dark ───
  const themeFns: Array<(t: Theme) => void> = [];
  const pick = (t: Theme, kind: 'amber' | 'ink') => (kind === 'amber' ? t.amber : t.ink);

  const basic = (kind: 'amber' | 'ink', opacity = 1) => {
    const m = new THREE.MeshBasicMaterial({ transparent: opacity < 1, opacity, toneMapped: false });
    themeFns.push((t) => m.color.setHex(pick(t, kind)));
    return m;
  };
  const wire = (kind: 'amber' | 'ink', opacity: number) => {
    const m = basic(kind, opacity);
    m.wireframe = true;
    m.transparent = true;
    return m;
  };
  const edge = (kind: 'amber' | 'ink') => {
    const m = new THREE.LineBasicMaterial({ toneMapped: false });
    themeFns.push((t) => m.color.setHex(pick(t, kind)));
    return m;
  };
  const ceramic = (flat = false) => {
    const m = new THREE.MeshPhysicalMaterial({ clearcoat: 0.5, clearcoatRoughness: 0.25, flatShading: flat });
    themeFns.push((t) => {
      m.color.setHex(t.ceramic);
      m.metalness = t.ceramicMetal;
      m.roughness = t.ceramicRough;
    });
    return m;
  };
  const gold = (flat = false) =>
    new THREE.MeshPhysicalMaterial({
      color: AMBER,
      metalness: 1,
      roughness: flat ? 0.2 : 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.25,
      flatShading: flat,
    });
  // Amber-tinted glass for shells.
  const glass = () =>
    new THREE.MeshPhysicalMaterial({
      color: 0xffd9a0,
      transparent: true,
      opacity: 0.15,
      roughness: 0.05,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.4,
      depthWrite: false,
    });

  const dotTex = softDot();
  function makeGlow(scale: number, strength: number) {
    const m = new THREE.SpriteMaterial({
      map: dotTex,
      color: AMBER,
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    themeFns.push((t) => {
      m.blending = t.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
      m.opacity = t.halo * strength;
      m.color.setHex(t.additive ? AMBER : 0xf0b25a);
      m.needsUpdate = true;
    });
    const s = new THREE.Sprite(m);
    s.scale.setScalar(scale);
    s.raycast = () => {}; // big soft sprites must not catch the pointer
    return s;
  }

  const floaters: Floater[] = [];
  function add(
    obj: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    opts: {
      spin?: [number, number, number];
      sway?: number;
      bob?: number;
      scale?: number;
      tick?: (t: number) => void;
      href?: string;
    } = {}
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
      tick: opts.tick,
      href: opts.href,
    });
    return obj;
  }

  // ─── Hero: a polished gold knot inside a glass sphere, with orbiting rings ───
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusKnotGeometry(0.85, 0.28, 300, 56, 2, 3), gold()));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1.95, 72, 56), glass()));
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.0, 2), wire('amber', 0.22)));

    const pivots: THREE.Group[] = [];
    [
      { r: 2.75, tilt: [1.2, 0.3], speed: 0.55 },
      { r: 3.2, tilt: [-0.7, 0.9], speed: -0.35 },
    ].forEach(({ r, tilt, speed }, i) => {
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.set(tilt[0], tilt[1], 0);
      const pivot = new THREE.Group();
      pivot.userData.speed = speed;
      pivot.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 160), basic('ink', 0.45)));
      const bead = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.06 : 0.09, 20, 16), gold());
      bead.position.x = r;
      pivot.add(bead);
      tiltGroup.add(pivot);
      g.add(tiltGroup);
      pivots.push(pivot);
    });

    const halo = makeGlow(12, 1);
    halo.position.z = -1.6;
    g.add(halo);

    add(g, 3.6, 0.5, -1, {
      spin: [0.04, 0.16, 0.015],
      scale: 1.1,
      tick: (t) => pivots.forEach((p) => (p.rotation.z = t * (p.userData.speed as number))),
    });

    add(new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), gold(true)), -4.2, -2.2, 2, { spin: [0.5, 0.6, 0] });
    add(new THREE.Mesh(new THREE.TetrahedronGeometry(0.4), ceramic(true)), -3.2, 2.6, 0, { spin: [0.4, 0.3, 0] });
  }

  // ─── Work: floating browser windows showing the real projects (click to open) ───
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const siteTextures: THREE.Texture[] = [];
  function makeWindow(site: SiteSpec, accent: 'amber' | 'ink'): THREE.Group {
    const g = new THREE.Group();
    const bodyGeo = new RoundedBoxGeometry(3.4, 2.2, 0.1, 5, 0.07);
    g.add(new THREE.Mesh(bodyGeo, ceramic()));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo, 40), edge(accent)));

    const tex = makeSiteTexture(site, anisotropy);
    siteTextures.push(tex);
    const screenW = 3.32;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, (screenW * SCREEN_H) / SCREEN_W),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })
    );
    screen.position.z = 0.056;
    g.add(screen);
    return g;
  }
  const [dg, barfi, macro, allens] = SITES;
  add(makeWindow(dg, 'amber'), -4.4, 1.1, -13, { sway: 0.26, bob: 0.2, href: dg.href }).rotation.y = 0.35;
  add(makeWindow(barfi, 'ink'), 4.6, -1.0, -15.5, { sway: 0.24, bob: 0.25, href: barfi.href }).rotation.y = -0.4;
  add(makeWindow(macro, 'amber'), -4.1, -1.9, -18.5, { sway: 0.28, bob: 0.3, scale: 0.9, href: macro.href }).rotation.y = 0.28;
  add(makeWindow(allens, 'ink'), 4.3, 1.5, -21, { sway: 0.26, bob: 0.25, scale: 0.85, href: allens.href }).rotation.y = -0.32;

  // ─── Services: a small gallery of solids ───
  {
    // A planet with a ring
    const planet = new THREE.Group();
    planet.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 64, 48), ceramic()));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 20, 140), gold());
    ring.rotation.x = Math.PI / 2.3;
    planet.add(ring);
    add(planet, -4.2, 0.8, -25, { spin: [0.04, 0.25, 0.02] });

    add(new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.24, 200, 24), gold()), 4.3, 1.4, -26, { spin: [0.2, 0.35, 0] });

    const crystal = new THREE.Group();
    crystal.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), gold(true)));
    crystal.add(new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), wire('ink', 0.35)));
    add(crystal, 3.6, -2, -29, { spin: [0.3, 0.2, 0.1] });

    add(new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.95, 6, 0.18), ceramic()), -3.4, -2.4, -28, {
      spin: [0.35, 0.25, 0],
    });
  }

  // ─── Process: four spheres on a winding line, with a light travelling along it ───
  {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector3(-2.4, -1.2, 0),
      new THREE.Vector3(-0.8, 0.9, -1.4),
      new THREE.Vector3(0.9, -0.7, -2.8),
      new THREE.Vector3(2.5, 1.1, -4.2),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 180, 0.02, 8, false), basic('amber', 0.8)));
    pts.forEach((p, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.28 + i * 0.1, 48, 36), i === 3 ? gold() : ceramic());
      s.position.copy(p);
      g.add(s);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.4 + i * 0.1, 0.008, 8, 64), basic('amber', 0.5));
      halo.position.copy(p);
      halo.rotation.x = Math.PI / 2;
      g.add(halo);
    });
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), basic('amber'));
    g.add(bead);
    g.rotation.y = -0.5;
    add(g, 4.2, -0.2, -33, {
      sway: 0.2,
      bob: 0.15,
      tick: (t) => bead.position.copy(curve.getPointAt((t * 0.07) % 1)),
    });
    add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 20, 64), gold()), -4.4, 1.4, -35, { spin: [0.6, 0.3, 0] });
  }

  // ─── Pricing: bevelled coins ───
  {
    const coin = (r: number) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 80), gold());
      body.rotation.x = Math.PI / 2;
      g.add(body);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 20, 100), gold()));
      [0.082, -0.082].forEach((z) => {
        const groove = new THREE.Mesh(new THREE.TorusGeometry(r * 0.74, 0.012, 8, 100), new THREE.MeshBasicMaterial({ color: 0x5c3806, toneMapped: false }));
        groove.position.z = z;
        g.add(groove);
        const emblem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.38, 0.02, 48), gold());
        emblem.rotation.x = Math.PI / 2;
        emblem.position.z = z;
        g.add(emblem);
      });
      return g;
    };
    add(coin(1.2), -4.2, 0.2, -43, { spin: [0, 0.8, 0], bob: 0.3 });
    add(coin(0.7), -2.6, -2.1, -41, { spin: [0, -1.1, 0], bob: 0.35 });
    add(coin(0.5), -5.6, 2.6, -45, { spin: [0, 1.4, 0], bob: 0.3 });
  }

  // ─── About / FAQ: a drifting cluster of faceted gems ───
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const geo =
      i % 3 === 0
        ? new THREE.IcosahedronGeometry(0.42, 0)
        : i % 3 === 1
          ? new THREE.OctahedronGeometry(0.42, 0)
          : new THREE.TetrahedronGeometry(0.48, 0);
    add(new THREE.Mesh(geo, i % 2 ? gold(true) : ceramic(true)), side * (3.4 + rand() * 2.4), (rand() - 0.5) * 5, -47 - rand() * 7, {
      spin: [rand() * 0.6, rand() * 0.6, rand() * 0.3],
      bob: 0.35,
      scale: 0.7 + rand() * 0.9,
    });
  }

  // ─── Contact: a glowing portal ring ───
  {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.08, 28, 180), gold()));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.02, 12, 160), basic('ink', 0.45));
    g.add(inner);
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 3), gold()));
    const halo = makeGlow(16, 1.1);
    halo.position.z = -1;
    g.add(halo);
    add(g, 0, 0, -66, { spin: [0, 0, 0.1], bob: 0.1, tick: (t) => (inner.rotation.z = -t * 0.25) });
  }

  // ─── Dust ───
  const N = phone ? 450 : 1400;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rand() - 0.5) * 36;
    pos[i * 3 + 1] = (rand() - 0.5) * 20;
    pos[i * 3 + 2] = 14 - rand() * 86;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: dotTex,
    size: 0.17,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  themeFns.push((t) => {
    dustMat.color.setHex(t.dust);
    dustMat.opacity = t.dustOpacity;
    dustMat.blending = t.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    dustMat.needsUpdate = true;
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // ─── Apply a theme (and re-apply when the device switches) ───
  function applyTheme(isDark: boolean) {
    const t = isDark ? DARK : LIGHT;
    (scene.fog as THREE.Fog).color.setHex(t.bg);
    renderer.toneMappingExposure = t.exposure;
    scene.environmentIntensity = t.env;
    ambient.intensity = t.ambient;
    sun.intensity = t.sun;
    glow.intensity = t.glow;
    cool.intensity = t.cool;
    themeFns.forEach((fn) => fn(t));
  }
  const onTheme = (e: MediaQueryListEvent) => {
    applyTheme(e.matches);
    if (reduced) renderFrame(0, 0);
  };
  applyTheme(dark.matches);
  dark.addEventListener('change', onTheme);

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
  const pickables = floaters.map((f) => f.obj);
  let hovered: Floater | null = null;
  let pointerDirty = false;
  let pointerOnBackground = false;
  let handCursor = false;

  // Clicks and the hand cursor only count on empty background: never on text,
  // panels or controls laid over the scene.
  const BLOCKERS =
    'a, button, input, textarea, select, label, [role="button"], p, h1, h2, h3, li, dl, .btn, .badge, .case, .rows, .grid-2, .price-card, .faq-list, .contact-list, .nav, .mobile-menu, .footer, .action-bar';
  const onBackground = (el: EventTarget | null) => el instanceof Element && !el.closest(BLOCKERS);

  function pickAt(ndc: THREE.Vector2): Floater | null {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickables, true);
    if (!hits.length) return null;
    let o: THREE.Object3D | null = hits[0].object;
    while (o) {
      const cur: THREE.Object3D = o;
      const f = floaters.find((x) => x.obj === cur);
      if (f) return f;
      o = o.parent;
    }
    return null;
  }

  // Raycast at most once per frame, not on every pointer event.
  function updatePointer() {
    if (!pointerDirty) return;
    pointerDirty = false;
    hovered = pickAt(mouse.ndc);
    const wantHand = !!hovered?.href && pointerOnBackground;
    if (wantHand !== handCursor) {
      document.body.style.cursor = wantHand ? 'pointer' : '';
      handCursor = wantHand;
    }
  }

  // Pointer positions are measured against the canvas (it starts at the top-left).
  function onPointerMove(e: PointerEvent) {
    mouse.tx = (e.clientX / W - 0.5) * 2;
    mouse.ty = (e.clientY / H - 0.5) * 2;
    mouse.ndc.set(mouse.tx, -mouse.ty);
    pointerOnBackground = onBackground(e.target);
    pointerDirty = true;
    if (reduced) updatePointer(); // no render loop to pick it up
  }

  // Click-to-open only with a mouse/trackpad: on touch screens the windows sit
  // faintly behind the text, and a stray tap shouldn't open a new tab.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  function onClick(e: MouseEvent) {
    if (!finePointer.matches) return;
    if (!onBackground(e.target) || window.getSelection()?.toString()) return;
    const ndc = new THREE.Vector2((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
    const f = pickAt(ndc);
    if (f?.href) window.open(f.href, '_blank', 'noopener');
  }

  // ─── Size ───
  // The canvas is sized in CSS to the *large* viewport (100lvh), so mobile
  // address bars sliding in and out don't change it. We always render at the
  // canvas's real size, so the picture can never be stretched.
  let xScale = 1;
  let W = 1;
  let H = 1;
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w !== W || h !== H) {
      W = w;
      H = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      xScale = clamp(camera.aspect / 1.7, 0.35, 1.15);
      phone = isPhone();
    }
    measure();
    if (reduced) renderFrame(0, 0);
  }

  // ─── Frame ───
  let camZ = zAt(window.scrollY + window.innerHeight / 2);
  let velocity = 0; // how fast the camera is travelling, smoothed
  function renderFrame(dt: number, t: number) {
    if (!reduced) updatePointer();
    const targetZ = reduced ? ANCHORS[0][1] : zAt(window.scrollY + window.innerHeight / 2);
    const dz = targetZ - camZ;
    camZ += dz * (reduced ? 1 : 1 - Math.exp(-dt * 5));
    velocity += (dz - velocity) * (1 - Math.exp(-dt * 6));

    const m = 1 - Math.exp(-dt * 3);
    mouse.x += (mouse.tx - mouse.x) * m;
    mouse.y += (mouse.ty - mouse.y) * m;

    const cx = Math.sin(camZ * 0.12) * 0.7 + mouse.x * 0.7;
    const cy = Math.cos(camZ * 0.09) * 0.35 - mouse.y * 0.45;
    camera.position.set(cx, cy, camZ);
    camera.lookAt(cx * 0.4, cy * 0.4, camZ - 10);

    // Fast scrolling stretches the view a little and banks the camera.
    if (!reduced) {
      camera.rotateZ(clamp(velocity * 0.004, -0.05, 0.05));
      const fov = 55 + clamp(Math.abs(velocity) * 0.35, 0, 6);
      camera.fov += (fov - camera.fov) * (1 - Math.exp(-dt * 5));
      camera.updateProjectionMatrix();
    }

    glow.position.set(cx + 2, cy + 2, camZ - 3);
    cool.position.set(cx - 4, cy - 2, camZ - 6);

    for (const f of floaters) {
      f.hover += ((f === hovered ? 1 : 0) - f.hover) * (1 - Math.exp(-dt * 8));
      const o = f.obj;
      o.position.set(f.base.x * xScale, f.base.y + Math.sin(t * 0.7 + f.phase) * f.bob, f.base.z);
      o.scale.setScalar(f.scale * (1 + 0.14 * f.hover) * (phone ? 0.8 : 1));
      if (f.sway) {
        o.rotation.y = f.rot0.y + Math.sin(t * 0.45 + f.phase) * f.sway + f.hover * 0.4;
      } else {
        const boost = 1 + 3 * f.hover;
        o.rotation.x += f.spin.x * dt * boost;
        o.rotation.y += f.spin.y * dt * boost;
        o.rotation.z += f.spin.z * dt * boost;
      }
      f.tick?.(t);
    }
    dust.rotation.y = t * 0.01;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('click', onClick);
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  // Fires after layout settles (e.g. after rotating), unlike `resize`, which
  // some phones send while still reporting the old size.
  const canvasRO = new ResizeObserver(() => resize());
  canvasRO.observe(canvas);

  // Adaptive quality: if the first couple of seconds run slow (older phones),
  // drop to 1x resolution and half the dust.
  let frames = 0;
  let sampled = 0;
  let tuned = false;
  function adapt(dt: number) {
    if (tuned) return;
    frames++;
    if (frames <= 30) return; // let textures and shaders settle first
    sampled += dt;
    if (frames === 120) {
      tuned = true;
      if (sampled / 90 > 1 / 40) {
        renderer.setPixelRatio(1);
        dustGeo.setDrawRange(0, Math.floor(N / 2));
      }
    }
  }

  // If the GPU drops the context, fade the scene out; the page works without it.
  const onContextLost = (e: Event) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
    canvas.classList.remove('ready');
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  let disposed = false;
  const clock = new THREE.Clock();
  const start = () => {
    if (disposed) return;
    if (reduced) {
      renderFrame(0, 0);
      // One more still frame once the window screens (fonts, image) have loaded.
      window.setTimeout(() => !disposed && renderFrame(0, 0), 1500);
    } else {
      renderer.setAnimationLoop(() => {
        const dt = Math.min(clock.getDelta(), 0.05);
        adapt(dt);
        renderFrame(dt, clock.elapsedTime);
      });
    }
    canvas.classList.add('ready');
  };
  // Compile every shader up front (in parallel where the GPU allows it) so the
  // first frames don't stutter or block the page.
  renderer.compileAsync(scene, camera).then(start, start);

  return () => {
    disposed = true;
    renderer.setAnimationLoop(null);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('click', onClick);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    dark.removeEventListener('change', onTheme);
    document.body.style.cursor = '';
    siteTextures.forEach((t) => t.dispose());
    ro.disconnect();
    canvasRO.disconnect();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    dotTex.dispose();
    envTarget.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.classList.remove('ready');
  };
}
