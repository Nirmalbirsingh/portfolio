import * as THREE from 'three';

// Each 3D browser window shows one of the real projects. Double Green uses its
// actual preview image; the concept sites are drawn from their real headline,
// colours and type, since they are type-led designs without photos.

export interface SiteSpec {
  id: string;
  url: string; // shown in the address bar
  href: string; // opened when the window is clicked
  image?: string; // a real screenshot/preview, drawn under the browser bar
  bg?: string;
  text?: string;
  accent?: string;
  accentText?: string;
  logo?: string;
  kicker?: string;
  headline?: string;
  cta?: string;
  displayFont?: string; // CSS font shorthand pieces, e.g. "300 {px}px Outfit"
  serif?: boolean;
  deco?: 'mandala' | 'rings' | 'tiles';
}

export const SITES: SiteSpec[] = [
  {
    id: 'doublegreen',
    url: 'doublegreen.ca',
    href: 'https://doublegreen.ca/',
    image: '/work/doublegreen.jpg',
    bg: '#1a3d2b',
  },
  {
    id: 'barfi',
    url: 'barfi-psi.vercel.app',
    href: 'https://barfi-psi.vercel.app/',
    bg: '#0C3B2A',
    text: '#F7F2E9',
    accent: '#C7A34F',
    accentText: '#082B1F',
    logo: 'BARFI',
    kicker: 'SURREY, BRITISH COLUMBIA',
    headline: 'Indian sweets, chai & bites',
    cta: 'View the menu',
    serif: true,
    deco: 'mandala',
  },
  {
    id: 'macrodabba',
    url: 'macrodabba.vercel.app',
    href: 'https://macrodabba.vercel.app/',
    bg: '#0F0F0F',
    text: '#FFFFFF',
    accent: '#E9A13B',
    accentText: '#0F0F0F',
    logo: 'MacroDabba',
    kicker: 'VEGETARIAN · HIGH-PROTEIN · SURREY',
    headline: 'Cooked for the way you train.',
    cta: 'See the plans',
    deco: 'rings',
  },
  {
    id: 'allens',
    url: 'allens-roofing.vercel.app',
    href: 'https://allens-roofing.vercel.app/',
    bg: '#F3F3F0',
    text: '#2E353C',
    accent: '#3E7F72',
    accentText: '#FFFFFF',
    logo: 'Allen’s Roofing',
    kicker: 'SLATE & TILE · KNOXVILLE, TN',
    headline: 'Slate and tile roofs, laid to outlast us.',
    cta: 'Free estimate',
    deco: 'tiles',
  },
];

export const SCREEN_W = 1024;
export const SCREEN_H = 652;
const BAR = 58;

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > max && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const gr = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * gr + 0.114 * b < 140;
}

function spaced(g: CanvasRenderingContext2D, px: string) {
  // letterSpacing is supported in modern browsers; harmless where it isn't.
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = px;
}

function drawChrome(g: CanvasRenderingContext2D, s: SiteSpec) {
  const dark = isDark(s.bg ?? '#000000');
  g.fillStyle = dark ? '#1c1c22' : '#e4e3df';
  g.fillRect(0, 0, SCREEN_W, BAR);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(30 + i * 24, BAR / 2, 7, 0, Math.PI * 2);
    g.fill();
  });
  const pillW = 380;
  roundRect(g, (SCREEN_W - pillW) / 2, 13, pillW, 32, 16);
  g.fillStyle = dark ? '#2a2a32' : '#f7f6f3';
  g.fill();
  g.fillStyle = dark ? '#a8a8b2' : '#55555e';
  g.font = '500 17px Manrope, system-ui, sans-serif';
  spaced(g, '0px');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(s.url, SCREEN_W / 2, BAR / 2 + 1);
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
}

function drawDeco(g: CanvasRenderingContext2D, s: SiteSpec) {
  const cx = 820;
  const cy = BAR + 330;
  g.save();
  if (s.deco === 'mandala') {
    g.strokeStyle = s.accent!;
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.9 - i * 0.12;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, 40 + i * 30, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 0.85;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120, 22, 9, a, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = s.accent!;
    g.beginPath();
    g.arc(cx, cy, 16, 0, Math.PI * 2);
    g.fill();
  } else if (s.deco === 'rings') {
    // Macro "progress rings": protein, carbs, fats
    const colors = [s.accent!, '#C8452B', '#FFFFFF'];
    const fills = [0.82, 0.6, 0.38];
    colors.forEach((c, i) => {
      const r = 150 - i * 42;
      g.lineCap = 'round';
      g.lineWidth = 26;
      g.strokeStyle = 'rgba(255,255,255,0.08)';
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = c;
      g.beginPath();
      g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fills[i]);
      g.stroke();
    });
  } else if (s.deco === 'tiles') {
    // Overlapping slate tiles
    const tones = ['#2E353C', '#5C676E', '#3E7F72', '#9AA68C'];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 680 + col * 76 + (row % 2) * 38;
        const y = BAR + 140 + row * 62;
        roundRect(g, x, y, 70, 88, 10);
        g.fillStyle = tones[(row + col) % tones.length];
        g.globalAlpha = 0.92;
        g.fill();
        g.globalAlpha = 1;
        g.strokeStyle = '#F3F3F0';
        g.lineWidth = 3;
        g.stroke();
      }
    }
  }
  g.restore();
}

function drawSite(g: CanvasRenderingContext2D, s: SiteSpec, image?: HTMLImageElement) {
  g.clearRect(0, 0, SCREEN_W, SCREEN_H);
  g.save();
  roundRect(g, 0, 0, SCREEN_W, SCREEN_H, 22);
  g.clip();

  g.fillStyle = s.bg ?? '#111';
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);

  if (s.image) {
    if (image) {
      // cover-fit under the browser bar
      const areaW = SCREEN_W;
      const areaH = SCREEN_H - BAR;
      const scale = Math.max(areaW / image.width, areaH / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      g.drawImage(image, (areaW - w) / 2, BAR + (areaH - h) / 2, w, h);
    }
  } else {
    const display = s.serif ? 'Georgia, "Times New Roman", serif' : 'Outfit, system-ui, sans-serif';

    // Site nav
    g.fillStyle = s.text!;
    g.font = s.serif ? `600 26px ${display}` : `500 26px ${display}`;
    spaced(g, s.serif ? '6px' : '-0.5px');
    g.fillText(s.logo!, 56, BAR + 58);
    spaced(g, '0px');
    g.globalAlpha = 0.45;
    [0, 1, 2].forEach((i) => {
      roundRect(g, 640 + i * 96, BAR + 44, 70, 10, 5);
      g.fill();
    });
    g.globalAlpha = 1;

    // Kicker
    g.fillStyle = s.accent!;
    g.font = '600 17px Manrope, system-ui, sans-serif';
    spaced(g, '3px');
    g.fillText(s.kicker!, 56, BAR + 178);
    spaced(g, s.serif ? '0px' : '-1.5px');

    // Headline
    g.fillStyle = s.text!;
    const size = s.serif ? 62 : 66;
    g.font = s.serif ? `500 ${size}px ${display}` : `300 ${size}px ${display}`;
    const lines = wrap(g, s.headline!, 560);
    lines.forEach((l, i) => g.fillText(l, 52, BAR + 252 + i * (size * 1.08)));
    spaced(g, '0px');

    // Body copy placeholder + CTA
    const afterHead = BAR + 252 + lines.length * size * 1.08;
    g.globalAlpha = 0.35;
    [460, 380].forEach((w, i) => {
      roundRect(g, 56, afterHead + i * 26, w, 11, 5.5);
      g.fill();
    });
    g.globalAlpha = 1;
    const ctaY = afterHead + 74;
    g.font = '600 20px Manrope, system-ui, sans-serif';
    const ctaW = g.measureText(s.cta!).width + 60;
    roundRect(g, 56, ctaY, ctaW, 54, 27);
    g.fillStyle = s.accent!;
    g.fill();
    g.fillStyle = s.accentText!;
    g.textBaseline = 'middle';
    g.fillText(s.cta!, 86, ctaY + 28);
    g.textBaseline = 'alphabetic';

    drawDeco(g, s);
  }

  drawChrome(g, s);
  g.restore();
}

/** Canvas texture of a site's hero; redraws once fonts and images are ready. */
export function makeSiteTexture(s: SiteSpec, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = SCREEN_W;
  c.height = SCREEN_H;
  const g = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  drawSite(g, s);

  const redraw = (img?: HTMLImageElement) => {
    drawSite(g, s, img);
    tex.needsUpdate = true;
  };

  if (s.image) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => redraw(img);
    img.src = s.image;
  } else if (document.fonts) {
    Promise.all([
      document.fonts.load('300 66px Outfit'),
      document.fonts.load('500 26px Outfit'),
      document.fonts.load('600 20px Manrope'),
    ])
      .then(() => redraw())
      .catch(() => {});
  }
  return tex;
}
