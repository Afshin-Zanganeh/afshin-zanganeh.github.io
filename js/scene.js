import { canvas, clamp, lerp, rgb, rng, shade, sprite } from "./paint.js";
import * as A from "./dresden.js";

// Skyline positions, east to west. Every stop of the ride looks at one of them.
const CITY = [
  [A.academy, 0, 350, 200], [A.houses(150, 3), 238, 150, 110], [A.frauenkirche, 400, 190, 345], [A.houses(120, 11), 545, 122, 110],
  [A.secundogenitur, 660, 140, 84], [A.staendehaus, 860, 244, 200], [A.palace, 1120, 262, 322], [A.hofkirche, 1330, 344, 322],
  [A.houses(110, 29, 0.6), 1560, 112, 100], [A.semperoper, 1810, 360, 170], [A.houses(90, 41, 0.6), 2045, 92, 100], [A.zwinger, 2310, 410, 212],
  [A.houses(230, 17), 2640, 232, 120], [A.yenidze, 2920, 310, 240], [A.houses(330, 23), 3250, 332, 120], [A.houses(330, 31), 3580, 332, 120], [A.houses(330, 37), 3910, 332, 120],
  [A.houses(330, 43), -345, 332, 120], [A.houses(330, 47), -675, 332, 120], [A.houses(330, 53), -1005, 332, 120], [A.houses(330, 59), -1335, 332, 120],
];
const VIEW = [200, 400, 860, 1300, 1810, 2310, 2920];
const GAP = A.SPAN * 4;

// The ride starts at sunset, crosses the night and arrives in the morning.
const TIMES = [
  { p: -1, top: "#26375f", mid: "#8b6a8c", low: "#ffb066", tint: "#6b4a5c", ta: 0.24, fa: 0.2, lit: 0.62, water: "#4a4a68", wa: 0.34, cloud: "#ffb287", ca: 0.85, star: 0, sun: 0.1 },
  { p: 0.6, top: "#1a2850", mid: "#5f5a88", low: "#e88f6c", tint: "#33365c", ta: 0.44, fa: 0.42, lit: 0.9, water: "#2c3558", wa: 0.4, cloud: "#c97f86", ca: 0.7, star: 0.25, sun: -0.05 },
  { p: 1.9, top: "#0b1430", mid: "#1e2f5c", low: "#55608c", tint: "#131d3e", ta: 0.7, fa: 0.72, lit: 1, water: "#121c3a", wa: 0.45, cloud: "#33406c", ca: 0.55, star: 0.9, sun: -0.3 },
  { p: 3.9, top: "#070d22", mid: "#14224a", low: "#33426e", tint: "#0d1631", ta: 0.76, fa: 0.8, lit: 1, water: "#0c1530", wa: 0.45, cloud: "#26335c", ca: 0.5, star: 1, sun: -0.3 },
  { p: 5, top: "#1d3160", mid: "#6a6c9c", low: "#f0a183", tint: "#3a4168", ta: 0.5, fa: 0.4, lit: 0.8, water: "#37456c", wa: 0.38, cloud: "#e79c95", ca: 0.7, star: 0.25, sun: -0.04 },
  { p: 6, top: "#3f76ab", mid: "#9dbdd0", low: "#ffd9a0", tint: "#c08e78", ta: 0.16, fa: 0, lit: 0.1, water: "#5c87a0", wa: 0.3, cloud: "#fff0dc", ca: 0.9, star: 0, sun: 0.17 },
];
const HEX = ["top", "mid", "low", "tint", "water", "cloud"];
function timeAt(p) {
  let i = 0;
  while (i < TIMES.length - 2 && p > TIMES[i + 1].p) i++;
  const a = TIMES[i], b = TIMES[i + 1], t = clamp((p - a.p) / (b.p - a.p)), o = {};
  for (const k in a) o[k] = HEX.includes(k) ? rgb(a[k]).map((v, n) => Math.round(lerp(v, rgb(b[k])[n], t))) : lerp(a[k], b[k], t);
  return o;
}
const css = (c, a = 1) => `rgba(${c},${a})`;
const mod = (v, m) => ((v % m) + m) % m;

function cloudSprite(seed) {
  const c = canvas(520, 150), x = c.getContext("2d"), r = rng(seed);
  // Wispy evening bands: many small puffs along a few thin, drifting lines
  for (let j = 0; j < 5; j++) {
    const x0 = 30 + r() * 150, len = 170 + r() * 180, y0 = 40 + j * 17 + r() * 8;
    for (let i = 0; i < 70; i++) {
      const t = r(), body = Math.sin(t * Math.PI), cx = x0 + t * len, cy = y0 - body * r() * 15 + Math.sin(t * 9 + j) * 3, q = 3 + r() * 17 * body;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, q);
      g.addColorStop(0, `rgba(255,255,255,${0.1 + r() * 0.16})`); g.addColorStop(1, "rgba(255,255,255,0)");
      x.save(); x.translate(cx, cy); x.scale(2.3, 1); x.translate(-cx, -cy); x.fillStyle = g; x.fillRect(cx - q, cy - q, q * 2, q * 2); x.restore();
    }
  }
  return c;
}

export class Scene {
  constructor(el, stops) {
    this.el = el; this.x = el.getContext("2d", { alpha: false }); this.stops = stops;
    this.quality = 1; this.pos = -0.6; this.doors = 0; this.enter = 1;
    this.clouds = [3, 8, 21, 34].map(cloudSprite);
    const r = rng(77);
    this.stars = Array.from({ length: 190 }, () => [r(), r() ** 1.4 * 0.62, 0.4 + r() * 1.1, r() * 7]);
    this.resize();
  }
  resize() {
    const w = innerWidth, h = this.el.clientHeight || innerHeight;
    if (w === this.w && h === this.h && this.quality === this.drawn) return;
    this.w = w; this.h = h; this.drawn = this.quality;
    const dpr = this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h))) * this.quality;
    this.el.width = w * dpr; this.el.height = h * dpr;
    this.layer = canvas(w * dpr, h * dpr); this.X = this.layer.getContext("2d");
    this.mirror = canvas((w * dpr) / 2, (h * dpr) / 2); this.M = this.mirror.getContext("2d", { alpha: false });
    this.narrow = w < 760;
    const k = this.k = clamp(Math.min(w / 1330, h / 840), 0.56, 1.5), ks = this.ks = k * (this.narrow ? 1 : 1.12);
    this.deck = Math.round(h - (this.narrow ? 214 : 232) * k);
    this.shore = Math.round(this.deck - (this.narrow ? 40 : 52) * k);
    this.tramX = this.narrow ? w * 0.5 : w * (w < 1100 ? 0.62 : 0.655);
    this.viewX = this.narrow ? w * 0.5 : w * 0.7;
    const full = dpr / this.quality, res = ks * full, near = k * full;
    if (res === this.res) return;
    this.res = res;
    this.city = CITY.map(([draw, x, sw, up], i) => ({ x, ...sprite(sw + 24, up, 4, res, draw, { flood: i === 0 || up > 125 ? 1 : 0.55, seed: 5 + i * 13 }) }));
    this.quay = sprite(1056, 62, 10, res, A.quay(1056), { flood: 0.8, seed: 9 });
    this.boat = sprite(310, 84, 8, res, A.steamer, { flood: 0.5 });
    this.bridge = sprite(A.SPAN * 2, 26, 172, near, A.bridge, { flood: 0.85 });
    this.lantern = sprite(110, 150, 40, near, A.lantern, { texture: false });
    this.tram = sprite(A.TRAM + 70, 104, 8, near, A.tram, { flood: 0.35, texture: false, seed: 12 });
    this.panto = sprite(60, 44, 6, near, A.pantograph, { texture: false });
    this.people = [["#8c2f2b", "#e8dcc0", 1], ["#2f4a63", "#d9a441"], ["#4d5a3c", "#b9482f", 1], ["#5d4a63", "#cfd8dc"], ["#7a5a3a", "#2c5d6b"]].map((a) => sprite(26, 50, 2, near, A.person(...a), { texture: false }));
    this.hills = this.paintHills(res);
  }
  paintHills(res) {
    const W = 1700;
    return sprite(W, 150, 4, Math.min(res, 1.4), (p) => {
      const d = p.D, f = (x, a) => a + 15 * Math.sin((x / W) * 6.283 * 2 + a) + 8 * Math.sin((x / W) * 6.283 * 5 + 1);
      for (const [a, c, n] of [[88, "#7384a0", 500], [58, "#5f7285", 900]]) {
        d.fillStyle = c; d.beginPath(); d.moveTo(-W / 2, 4);
        for (let x = -W / 2; x <= W / 2; x += 6) d.lineTo(x, -f(x, a));
        d.lineTo(W / 2, 4); d.fill();
        for (let i = 0; i < n; i++) { const x = (p.r() - 0.5) * W, y = p.r() ** 2; d.fillStyle = shade(c, 0.86 + p.r() * 0.3); d.beginPath(); d.arc(x, -f(x, a) * (1 - y * 0.7) + 2, 2 + p.r() * 3, 0, 7); d.fill(); if (p.r() > 0.86) { p.L.fillStyle = `rgba(255,210,140,${0.3 + p.r() * 0.6})`; p.L.fillRect(x, -f(x, a) * (1 - y) + 5, 1.5, 1.5); } }
      }
      // Television tower on the Wachwitz slope
      p.turned(-330, -92, [[2.6, 0], [1.7, 26]], "#c8ccd0"); p.turned(-330, -117, [[2, 0], [6, 5], [6, 10], [2.4, 13], [0.7, 15], [0.4, 32]], "#dde0e2");
      p.L.fillStyle = "rgba(255,70,50,.95)"; p.L.beginPath(); p.L.arc(-330, -148, 1.4, 0, 7); p.L.fill();
    }, { texture: false, seed: 19 });
  }

  put(ctx, s, img, x, y, k, a = 1) {
    const w = s.w * k;
    if (x + w / 2 < 0 || x - w / 2 > this.w) return;
    if (a !== 1) ctx.globalAlpha = a;
    ctx.drawImage(img, x - w / 2, y - s.up * k, w, (s.up + s.down) * k);
    if (a !== 1) ctx.globalAlpha = 1;
  }
  /** Draw a list of sprites as one depth layer: surfaces, daylight tint, then lamps. */
  depth(items, k, t, tint, [top, bottom], haze = 0, extra) {
    const { X, x, w, dpr } = this, y0 = Math.max(0, Math.floor(top)), y1 = Math.min(this.h, Math.ceil(bottom)), h = y1 - y0;
    X.setTransform(dpr, 0, 0, dpr, 0, 0); X.clearRect(0, y0 - 1, w, h + 2);
    for (const [s, sx, sy, a] of items) this.put(X, s, s.day, sx, sy, k, a ?? 1);
    X.globalCompositeOperation = "source-atop";
    X.fillStyle = css(t.tint, tint); X.fillRect(0, y0, w, h);
    if (haze) { const g = X.createLinearGradient(0, this.shore - 330 * k, 0, this.shore); g.addColorStop(0, css(t.mid, haze * 0.5)); g.addColorStop(1, css(t.low, haze)); X.fillStyle = g; X.fillRect(0, y0, w, h); }
    X.globalCompositeOperation = "source-over";
    if (t.fa > 0.01) for (const [s, sx, sy, a] of items) if (s.flood) this.put(X, s, s.flood, sx, sy, k, t.fa * (a ?? 1));
    if (t.lit > 0.01) for (const [s, sx, sy, a] of items) this.put(X, s, s.lit, sx, sy, k, t.lit * (a ?? 1));
    extra?.(X);
    x.drawImage(this.layer, 0, y0 * dpr, w * dpr, h * dpr, 0, y0, w, h);
    x.globalCompositeOperation = "lighter";
    for (const [s, sx, sy, a] of items) this.put(x, s, s.glow, sx, sy, k, t.lit * 0.5 * (a ?? 1));
    x.globalCompositeOperation = "source-over";
  }

  viewAt(p) {
    if (p <= 0) return VIEW[0] + p * 40;
    const i = Math.min(VIEW.length - 2, Math.floor(p));
    return lerp(VIEW[i], VIEW[i + 1], p - i);
  }

  draw(now) {
    const { x, w, h, k, ks, dpr, pos, deck, shore } = this, t = timeAt(pos), s = now / 1000;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Sky
    const g = x.createLinearGradient(0, 0, 0, shore);
    g.addColorStop(0, css(t.top)); g.addColorStop(0.56, css(t.mid)); g.addColorStop(0.96, css(t.low));
    x.fillStyle = g; x.fillRect(0, 0, w, shore + 2);
    if (t.star > 0.02) for (const [sx, sy, r, o] of this.stars) { x.globalAlpha = t.star * (0.45 + 0.4 * Math.sin(s * 0.9 + o)); x.fillStyle = "#fff6e0"; x.beginPath(); x.arc(sx * w, sy * h, r * 0.8, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    const sx = w * (pos < 3 ? 0.9 : 0.42), sy = shore - t.sun * h * 0.9, R = h * 0.62;
    if (t.sun > -0.2) {
      const q = x.createRadialGradient(sx, sy, 0, sx, sy, R), a = clamp((t.sun + 0.2) * 4);
      q.addColorStop(0, `rgba(255,244,214,${a})`); q.addColorStop(0.045, `rgba(255,232,176,${a})`); q.addColorStop(0.07, `rgba(255,196,120,${0.55 * a})`); q.addColorStop(0.4, `rgba(255,160,100,${0.18 * a})`); q.addColorStop(1, "rgba(255,150,90,0)");
      x.fillStyle = q; x.fillRect(0, 0, w, shore);
    }
    const moon = clamp((pos - 1.2) * 1.4) * clamp((5 - pos) * 1.2);
    if (moon > 0) {
      const mx = w * (0.93 - pos * 0.035), my = h * (0.3 - Math.sin((pos / 5) * 3.1) * 0.17), mr = 19 * k;
      const q = x.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 8);
      q.addColorStop(0, `rgba(214,226,255,${0.34 * moon})`); q.addColorStop(1, "rgba(200,215,255,0)");
      x.fillStyle = q; x.fillRect(mx - mr * 8, my - mr * 8, mr * 16, mr * 16);
      x.globalAlpha = moon; x.fillStyle = "#f3eedd"; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
      x.fillStyle = "rgba(170,168,170,.4)"; for (const [a, b, c] of [[-0.3, -0.2, 0.26], [0.3, 0.12, 0.2], [-0.1, 0.42, 0.16], [0.18, -0.48, 0.12]]) { x.beginPath(); x.arc(mx + a * mr, my + b * mr, c * mr, 0, 7); x.fill(); }
      x.globalAlpha = 1;
    }
    this.drawClouds(t, s);
    // Hills and city
    const view = this.viewAt(pos), hk = ks * 1.15, hw = 1700 * hk, hx = mod(this.viewX - view * ks * 0.22, hw);
    this.depth([[this.hills, hx - hw / 2, shore + 2], [this.hills, hx + hw / 2, shore + 2], [this.hills, hx - hw * 1.5, shore + 2]], hk, t, t.ta * 0.9, [shore - 160 * hk, shore + 8 * hk], 0.5);
    const cityY = shore - 18 * ks, at = (u) => this.viewX + (u - view) * ks, qw = 1056 * ks, items = this.city.map((c) => [c, at(c.x), cityY]);
    for (let q = mod(at(0), qw) - qw; q < w + qw; q += qw) items.push([this.quay, q, shore - 8 * ks]);
    this.depth(items, ks, t, t.ta, [shore - 372 * ks, shore + 4 * ks], 0.13);
    this.drawWater(t, s, view);
    this.drawBridge(t, s);
  }

  drawClouds(t, s) {
    const { x, w, h, k } = this;
    for (const c of this.clouds) {
      if (c.tone === String(t.cloud)) continue;
      const y = c.getContext("2d");
      y.globalCompositeOperation = "source-in"; y.fillStyle = css(t.cloud); y.fillRect(0, 0, c.width, c.height);
      c.tone = String(t.cloud);
    }
    x.globalAlpha = t.ca;
    [[0.1, 0.36, 1.2, 3.4], [0.62, 0.1, 1.6, 2.4], [0.4, 0.27, 0.9, 4.2], [0.92, 0.42, 1.5, 3], [0.24, 0.05, 1.3, 2]].forEach(([u, v, z, sp], i) => {
      const c = this.clouds[i % 4], cw = 520 * z * k, full = w + cw * 2;
      x.drawImage(c, mod(u * w + s * sp - this.pos * 34 + cw, full) - cw, v * h, cw, 92 * z * k);
    });
    x.globalAlpha = 1;
  }

  drawWater(t, s, view) {
    const { x, w, h, k, ks, dpr, shore } = this, depth = h - shore, step = Math.max(2.4, 3 * k);
    x.fillStyle = css(t.water); x.fillRect(0, shore, w, depth);
    // Mirror the picture painted so far, one rippling strip at a time
    const m = dpr / 2, from = Math.max(0, shore - depth * 1.25 - 8);
    this.M.drawImage(this.el, 0, from * dpr, w * dpr, (shore - from) * dpr, 0, from * m, w * m, (shore - from) * m);
    for (let y = 0; y < depth; y += step) {
      const src = shore - 1 - y * 1.22 - step, near = y / depth;
      if (src < 0) break;
      const wave = Math.sin(y * 0.33 - s * 1.7) * (0.6 + near * 5) * k + Math.sin(y * 0.11 + s * 0.8) * (0.4 + near * 6) * k;
      x.drawImage(this.mirror, 0, src * m, w * m, step * m, wave - 10 * near, shore + y, w + 20 * near, step + 0.6);
    }
    const g = x.createLinearGradient(0, shore, 0, h);
    g.addColorStop(0, css(t.water, t.wa * 0.8)); g.addColorStop(1, css(t.water.map((v) => v * 0.55 | 0), Math.min(0.92, t.wa + 0.36)));
    x.fillStyle = g; x.fillRect(0, shore, w, depth);
    x.fillStyle = css(t.low);
    for (let i = 0; i < 150; i++) {
      const y = ((i * 37) % 101) / 101, px = mod(i * 197.3 - view * ks * (1 + y), w + 80) - 40, a = Math.sin(s * 1.3 + i * 1.9);
      if (a < 0.2) continue;
      x.globalAlpha = a * 0.24; x.fillRect(px, shore + 3 + y * depth, (8 + ((i * 13) % 30)) * k * (0.4 + y), Math.max(0.8, 1.1 * k));
    }
    x.globalAlpha = 1;
    // Shadow line under the quay, then a steamer on its way downstream
    x.fillStyle = "rgba(10,12,24,.35)"; x.fillRect(0, shore, w, 2.5 * k);
    const loop = 2600, bx = this.viewX + (mod(s * 7 + 330 - view * 1.08, loop) - loop / 2 + 420) * ks;
    const by = shore + 15 * k;
    x.save(); x.translate(0, by * 2); x.scale(1, -1); this.put(x, this.boat, this.boat.day, bx, by, ks * 0.94, 0.16); x.restore();
    this.depth([[this.boat, bx, by]], ks * 0.94, t, t.ta * 0.9, [by - 84 * ks, by + 8 * ks]);
  }

  drawBridge(t, s) {
    const { x, w, h, k, deck, pos } = this, u = (v) => this.tramX + v * k - pos * GAP * k, bw = A.SPAN * 2 * k, items = [];
    const first = Math.floor((-this.tramX / k + pos * GAP) / (A.SPAN * 2)) - 1, last = first + Math.ceil(w / bw) + 3;
    // Piers mirrored in the Elbe
    x.save(); x.translate(0, (deck + 172 * k) * 2 - 2 * k); x.scale(1, -1);
    for (let i = first; i < last; i++) this.put(x, this.bridge, this.bridge.day, u((i + 0.5) * A.SPAN * 2), deck, k, 0.2);
    x.restore();
    // Overhead wire
    const wire = deck - 142 * k;
    const wires = (c) => {
      c.strokeStyle = "rgba(18,20,30,.8)"; c.lineWidth = Math.max(0.8, 1.2 * k);
      for (let i = first * 2; i < last * 2; i++) {
        const a = u(i * A.SPAN + 178), b = u((i + 1) * A.SPAN + 178);
        c.beginPath(); c.moveTo(a, wire); c.lineTo(b, wire); c.moveTo(a, wire - 20 * k); c.quadraticCurveTo((a + b) / 2, wire + 2 * k, b, wire - 20 * k); c.stroke();
        c.fillStyle = "#30373d"; c.fillRect(a - 2 * k, wire - 34 * k, 4 * k, deck - wire + 34 * k); c.fillRect(a - 2 * k, wire - 22 * k, 26 * k, 1.8 * k);
      }
    };
    const n = this.stops.length, hold = this.narrow ? 0 : 392;
    const signs = (c) => { for (let i = 0; i < n; i++) this.drawStop(c, u(i * GAP + (this.narrow ? 0 : hold)), i, t); };
    for (let i = 0; i < n; i++) [[-150, 0], [58, 1], [84, 2], [176, 3], [-60, 4]].forEach(([o, j]) => items.push([this.people[(j + i) % 5], u(i * GAP + hold + o + ((i * 31) % 40)), deck - 4 * k]));
    this.depth(items, k, t, t.ta * 0.85, [deck - 270 * k, deck + 4 * k], 0, (c) => { wires(c); signs(c); });
    // Tram: it rolls in once when the page opens
    const tx = this.tramX - this.enter ** 3 * (w * 0.9 + 400 * k), ty = deck - 1 * k + Math.sin(pos * 90) * 0.4 * k;
    this.depth([[this.panto, tx + 40 * k, ty - 98 * k], [this.tram, tx, ty]], k, t, t.ta * 0.62, [deck - 150 * k, deck + 10 * k], 0, (c) => this.drawTram(c, tx, ty, t));
    if (t.lit > 0.3) {
      const hx = tx + 338 * k, hy = ty - 26 * k, b = x.createLinearGradient(hx, 0, hx + 330 * k, 0);
      b.addColorStop(0, `rgba(255,240,196,${0.3 * t.lit})`); b.addColorStop(1, "rgba(255,240,196,0)");
      x.globalCompositeOperation = "lighter"; x.fillStyle = b; x.beginPath(); x.moveTo(hx, hy - 3 * k); x.lineTo(hx + 330 * k, hy - 40 * k); x.lineTo(hx + 330 * k, hy + 24 * k); x.lineTo(hx, hy + 3 * k); x.fill(); x.globalCompositeOperation = "source-over";
    }
    const front = [];
    for (let i = first; i < last; i++) front.push([this.bridge, u((i + 0.5) * A.SPAN * 2), deck]);
    for (let i = first * 2; i <= last * 2; i++) front.push([this.lantern, u(i * A.SPAN), deck - 22 * k]);
    this.depth(front, k, { ...t, fa: t.fa * 0.62 }, t.ta * 0.9, [deck - 175 * k, deck + 174 * k]);
  }

  drawTram(c, tx, ty, t) {
    const { k, doors } = this;
    c.save(); c.translate(tx, ty); c.scale(k, k);
    for (const a of A.DOORS) {
      const dx = a - A.TRAM / 2, open = doors * 15;
      c.fillStyle = t.lit > 0.3 ? "#ffe3a8" : "#6b6a62"; c.fillRect(dx, -80, 34, 70);
      c.fillStyle = "rgba(40,34,30,.5)"; c.fillRect(dx + 16, -80, 1.6, 70);
      for (const s of [-1, 1]) {
        const lx = s < 0 ? dx - open : dx + 17 + open;
        c.fillStyle = `rgba(${t.lit > 0.3 ? "190,136,0" : "236,176,0"},1)`; c.fillRect(lx, -81, 17, 72);
        const g = c.createLinearGradient(0, -78, 0, -16); g.addColorStop(0, t.lit > 0.3 ? "#f3d797" : "#52657a"); g.addColorStop(1, t.lit > 0.3 ? "#8a7448" : "#232b36");
        c.fillStyle = g; c.fillRect(lx + 2.4, -77, 12.2, 61);
        c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(lx + 3.4, -76, 3, 59);
        c.strokeStyle = "rgba(40,28,0,.65)"; c.lineWidth = 0.8; c.strokeRect(lx, -81, 17, 72);
      }
    }
    // Destination display shows the next stop
    const i = clamp(Math.round(this.pos + 0.3), 0, this.stops.length - 1);
    c.fillStyle = "#0b0d10"; c.fillRect(158, -78, 54, 11);
    c.fillStyle = "#ffb52e"; c.font = "600 8.4px 'Barlow Condensed', sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(this.stops[i].short, 185, -69.6, 50);
    c.restore();
  }

  drawStop(c, x, i, t) {
    if (x < -300 || x > this.w + 300) return;
    const { k, deck } = this, name = this.stops[i].name, H = 176;
    c.save(); c.translate(x, deck); c.scale(k, k);
    const z = this.narrow ? 1.5 : 1;
    c.fillStyle = "#3a4249"; c.fillRect(-2.2, -H, 4.4, H);
    c.translate(0, -H); c.scale(z, z);
    c.fillStyle = "#f7c600"; c.strokeStyle = "#0a7a45"; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -15, 15, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#0a7a45"; c.font = "700 21px Barlow, sans-serif"; c.textAlign = "center"; c.fillText("H", 0, -7.6);
    c.font = "600 15px Barlow, sans-serif";
    const tw = c.measureText(name).width + 22;
    // Long names slide along the pole instead of leaving the screen
    const over = (tw / 2) * k * z - Math.max(0, this.w - 10 - x), room = (tw / 2 - 8) * k * z;
    if (over > 0) c.translate(-Math.min(over, room) / (k * z), 0);
    c.fillStyle = "#fbfaf5"; c.fillRect(-tw / 2, 5, tw, 24); c.fillStyle = "#f7c600"; c.fillRect(-tw / 2, 5, tw, 3.4);
    c.textAlign = "center"; c.fillStyle = "#14212b"; c.fillText(name, 0, 23);
    c.restore();
  }
}
