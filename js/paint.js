// Small drawing kit: every building, bridge and vehicle in the scene is painted from code.
// Coordinates are in scene units, y grows downwards, and 0 is the ground line of a sprite.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const shade = (h, f) => {
  const c = rgb(h).map((v) => (f <= 1 ? v * f : v + (255 - v) * (f - 1)));
  return `rgb(${c.map(Math.round)})`;
};
export const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = canvas(128, 128);
  const x = grainTile.getContext("2d"), d = x.createImageData(128, 128), r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = r() > 0.5 ? 255 : 0;
    d.data.set([v, v, v, r() * 20], i);
  }
  x.putImageData(d, 0, 0);
  return grainTile;
}

/** Paint once, reuse every frame. `day` holds the surfaces, `lit` the lamps, `flood` the warm floodlighting. */
export function sprite(w, up, down, res, draw, { flood = 0, texture = true, seed = 5 } = {}) {
  const make = () => {
    const c = canvas(w * res, (up + down) * res), x = c.getContext("2d");
    x.scale(res, res);
    x.translate(w / 2, up);
    return [c, x];
  };
  const [day, D] = make(), [lit, L] = make();
  draw(new Painter(D, L, seed), D, L);
  if (texture) {
    D.setTransform(1, 0, 0, 1, 0, 0);
    D.globalCompositeOperation = "source-atop";
    D.fillStyle = D.createPattern(grain(), "repeat");
    D.fillRect(0, 0, day.width, day.height);
  }
  const out = { w, up, down, day, lit };
  if (flood) {
    const [f, F] = make();
    F.setTransform(1, 0, 0, 1, 0, 0);
    F.drawImage(day, 0, 0);
    F.globalCompositeOperation = "multiply";
    F.fillStyle = "#ffbf74";
    F.fillRect(0, 0, f.width, f.height);
    F.globalCompositeOperation = "destination-in";
    F.drawImage(day, 0, 0);
    const g = F.createLinearGradient(0, up * res, 0, 0);
    g.addColorStop(0, `rgba(0,0,0,${flood})`);
    g.addColorStop(0.55, `rgba(0,0,0,${flood * 0.72})`);
    g.addColorStop(1, `rgba(0,0,0,${flood * 0.6})`);
    F.fillStyle = g;
    F.fillRect(0, 0, f.width, f.height);
    out.flood = f;
  }
  // A cheap blur: shrink the lights, then let the browser scale them back up.
  const q = Math.max(6, 7 * res), glow = canvas(lit.width / q, lit.height / q), G = glow.getContext("2d");
  G.imageSmoothingQuality = "high";
  G.drawImage(lit, 0, 0, glow.width, glow.height);
  out.glow = glow;
  return out;
}

export class Painter {
  constructor(D, L, seed) { this.D = D; this.L = L; this.r = rng(seed); }

  side(x, w, col, round) {
    const g = this.D.createLinearGradient(x, 0, x + w, 0);
    const stops = round ? [[0, 0.42], [0.3, 0.72], [0.72, 1.2], [1, 0.86]] : [[0, 0.8], [1, 1.1]];
    for (const [o, f] of stops) g.addColorStop(o, shade(col, f));
    return g;
  }
  rect(x, y, w, h, fill) { this.D.fillStyle = fill; this.D.fillRect(x, y, w, h); }
  poly(pts, fill) {
    const d = this.D;
    d.beginPath();
    pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y)));
    d.closePath();
    d.fillStyle = fill;
    d.fill();
  }
  /** A wall standing on y, h high. */
  wall(x, y, w, h, col, round) {
    this.rect(x, y - h, w, h, this.side(x, w, col, round));
    const g = this.D.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, "rgba(20,16,20,.34)");
    g.addColorStop(0.35, "rgba(20,16,20,0)");
    this.rect(x, y - h, w, h, g);
  }
  cornice(x, y, w, col, t = 3) {
    this.rect(x, y, w, t * 0.9, "rgba(15,12,18,.38)");
    this.rect(x - 1.5, y - t, w + 3, t, shade(col, 1.28));
    this.rect(x - 1.5, y - t * 0.35, w + 3, t * 0.35, shade(col, 0.72));
  }
  /** Solid of revolution seen from the side: profile is [radius, height] from bottom to top. */
  turned(cx, y, prof, col, smooth) {
    const d = this.D, R = Math.max(...prof.map((p) => p[0]));
    const pts = [...prof.map(([r, h]) => [cx - r, y - h]), ...[...prof].reverse().map(([r, h]) => [cx + r, y - h])];
    d.beginPath();
    d.moveTo(...pts[0]);
    const half = prof.length;
    const run = (a) => {
      if (!smooth) return a.forEach((p) => d.lineTo(...p));
      d.lineTo(...a[0]);
      for (let i = 1; i < a.length - 1; i++) d.quadraticCurveTo(...a[i], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2);
      d.lineTo(...a[a.length - 1]);
    };
    run(pts.slice(0, half));
    run(pts.slice(half));
    d.closePath();
    d.fillStyle = this.side(cx - R, R * 2, col, true);
    d.fill();
  }
  shape(c, x, y, w, h, arch) {
    c.beginPath();
    if (arch) {
      const r = w / 2;
      c.moveTo(x, y);
      c.lineTo(x, y - h + r);
      c.arc(x + r, y - h + r, r, Math.PI, 0);
      c.lineTo(x + w, y);
    } else c.rect(x, y - h, w, h);
    c.closePath();
    c.fill();
  }
  /** A window sitting on y. lit is the chance that somebody is still up. */
  win(x, y, w, h, { arch = false, lit = 0.45, frame = "rgba(255,240,214,.5)", glass = "#262c38", sill = true } = {}) {
    const { D, L } = this;
    D.fillStyle = frame;
    this.shape(D, x - 0.9, y + 0.6, w + 1.8, h + 1.8, arch);
    D.fillStyle = glass;
    this.shape(D, x, y, w, h, arch);
    D.fillStyle = "rgba(178,202,226,.28)";
    D.fillRect(x + w * 0.55, y - h * 0.8, w * 0.35, h * 0.62);
    if (w > 4) {
      D.fillStyle = "rgba(240,228,206,.55)";
      D.fillRect(x + w / 2 - 0.35, y - h * 0.95, 0.7, h * 0.95);
      D.fillRect(x, y - h * 0.58, w, 0.6);
    }
    if (sill) { D.fillStyle = "rgba(15,12,18,.3)"; D.fillRect(x - 1.2, y + 0.8, w + 2.4, 1); }
    if (this.r() < lit) {
      L.fillStyle = `rgba(255,${190 + this.r() * 40 | 0},${110 + this.r() * 60 | 0},${0.55 + this.r() * 0.45})`;
      this.shape(L, x, y, w, h, arch);
      if (w > 4) { L.globalCompositeOperation = "destination-out"; L.fillStyle = "rgba(0,0,0,.6)"; L.fillRect(x + w / 2 - 0.35, y - h, 0.7, h); L.globalCompositeOperation = "source-over"; }
    }
  }
  row(x, w, n, y, ww, wh, o) { for (let i = 0; i < n; i++) this.win(x + (w * (i + 0.5)) / n - ww / 2, y, ww, wh, o); }
  pilasters(x, w, n, y, h, t, col) {
    for (let i = 0; i <= n; i++) {
      const px = x + (w * i) / n - t / 2;
      this.rect(px, y - h, t, h, shade(col, 1.16));
      this.rect(px, y - h, t * 0.3, h, "rgba(20,15,20,.3)");
      this.rect(px - 0.8, y - h, t + 1.6, 2, shade(col, 1.3));
      this.rect(px - 0.8, y - 2, t + 1.6, 2, shade(col, 0.9));
    }
  }
  statue(x, y, s = 1, col = "#857865") {
    const d = this.D;
    d.fillStyle = shade(col, 0.95);
    d.fillRect(x - 1.7 * s, y - 2 * s, 3.4 * s, 2 * s);
    d.beginPath();
    d.moveTo(x - 1.6 * s, y - 2 * s);
    d.quadraticCurveTo(x - 2.1 * s, y - 7 * s, x - 0.7 * s, y - 8.4 * s);
    d.lineTo(x + 0.8 * s, y - 8.4 * s);
    d.quadraticCurveTo(x + 2.4 * s, y - 6 * s, x + 1.4 * s, y - 2 * s);
    d.fill();
    d.beginPath();
    d.arc(x, y - 9.4 * s, 1.1 * s, 0, 7);
    d.fill();
  }
  rail(x, w, y, h, col) {
    this.rect(x, y - h, w, 1.2, shade(col, 1.25));
    this.rect(x, y - 1, w, 1, shade(col, 0.9));
    this.D.fillStyle = shade(col, 1.02);
    for (let i = 0; i < w; i += 2.4) this.D.fillRect(x + i, y - h, 1.1, h);
  }
  roof(x, y, w, h, inset, col, dormers = 0) {
    const g = this.D.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, shade(col, 1.18));
    g.addColorStop(1, shade(col, 0.74));
    this.poly([[x, y], [x + inset, y - h], [x + w - inset, y - h], [x + w, y]], g);
    this.D.strokeStyle = "rgba(15,12,18,.16)";
    this.D.lineWidth = 0.5;
    for (let i = 1; i < h / 3; i++) { this.D.beginPath(); this.D.moveTo(x + (inset * i * 3) / h, y - i * 3); this.D.lineTo(x + w - (inset * i * 3) / h, y - i * 3); this.D.stroke(); }
    this.rect(x + inset, y - h - 1, w - 2 * inset, 1.6, shade(col, 0.6));
    for (let i = 0; i < dormers; i++) {
      const dx = x + inset + ((w - 2 * inset) * (i + 0.5)) / dormers;
      this.rect(dx - 4, y - h * 0.62, 8, h * 0.42, shade(col, 1.1));
      this.poly([[dx - 5.4, y - h * 0.6], [dx, y - h * 0.86], [dx + 5.4, y - h * 0.6]], shade(col, 0.66));
      this.win(dx - 2, y - h * 0.24, 4, h * 0.3, { lit: 0.35, sill: false });
    }
  }
  tree(x, y, r, col = "#4f6242") {
    const d = this.D;
    d.fillStyle = "#3b3028";
    d.fillRect(x - r * 0.07, y - r * 0.9, r * 0.14, r * 0.9);
    for (let i = 0; i < 46; i++) {
      const a = this.r() * 7, q = Math.sqrt(this.r()) * r * 0.78, cx = x + Math.cos(a) * q, cy = y - r * 1.25 + Math.sin(a) * q * 0.85;
      const light = 0.62 + ((cx - x) / r + (y - r * 1.25 - cy) / r + 1.2) * 0.26 + this.r() * 0.14;
      d.fillStyle = shade(col, clamp(light, 0.45, 1.35));
      d.beginPath();
      d.arc(cx, cy, r * (0.13 + this.r() * 0.15), 0, 7);
      d.fill();
    }
  }
  lamp(x, y, r = 2, power = 1) {
    this.D.fillStyle = "#e9dcc0";
    this.D.beginPath(); this.D.arc(x, y, r, 0, 7); this.D.fill();
    const g = this.L.createRadialGradient(x, y, 0, x, y, r * 9);
    g.addColorStop(0, `rgba(255,236,190,${power})`);
    g.addColorStop(0.14, `rgba(255,205,120,${0.75 * power})`);
    g.addColorStop(0.4, `rgba(255,170,80,${0.16 * power})`);
    g.addColorStop(1, "rgba(255,160,70,0)");
    this.L.fillStyle = g;
    this.L.fillRect(x - r * 9, y - r * 9, r * 18, r * 18);
  }
}
