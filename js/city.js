// A procedural model of Dresden's old town: Augustus Bridge, the Altstadt bank and the Marien Bridge.
// Metres, y up. The Elbe flows along x, east is -x, and the Altstadt lies at negative z.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const C = { sand: 0xe2cfa9, sand2: 0xd3bc90, soot: 0xa89a82, plaster: 0xeee2c8, stone: 0xc7b794, copper: 0x74a996, slate: 0x66757c, tile: 0xb5654a, gold: 0xe0a63a, green: 0x8fa765, leaf: 0x6f8f52, leaf2: 0x8aa35a, road: 0xb9b6ab, path: 0xd8d0bb, dark: 0x3b454a, bronze: 0x4d6f62, white: 0xeadfc6 };
export const GROUND = 8;
const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(4711);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

class Builder {
  constructor() { this.parts = { matte: [], dark: [], lit: [], gold: [], lamp: [] }; this.m = new THREE.Matrix4(); this.lamps = []; }
  at(x, y, z, ry, fn, s = 1) {
    const old = this.m.clone();
    this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s)));
    fn(this); this.m = old; return this;
  }
  add(geo, color = C.sand, bucket = "matte") {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    g.applyMatrix4(this.m);
    if (bucket === "matte") {
      const p = g.attributes.position, c = new THREE.Color(color), a = new Float32Array(p.count * 3), v = 0.95 + rnd() * 0.1;
      for (let i = 0; i < p.count; i++) { const f = v * (0.74 + 0.26 * Math.min(1, Math.max(0, (p.getY(i) - GROUND + 1) / 13))); a[i * 3] = c.r * f; a[i * 3 + 1] = c.g * f; a[i * 3 + 2] = c.b * f; }
      g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    }
    this.parts[bucket].push(g);
    return this;
  }
  /** Box standing on y. */
  box(x, y, z, w, h, d, c, b) { return this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, b); }
  cyl(x, y, z, r0, r1, h, c, n = 12, b) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n).translate(x, y + h / 2, z), c, b); }
  lathe(x, y, z, pts, c, n = 28, b) {
    const curve = pts.length > 3 ? new THREE.CatmullRomCurve3(pts.map(([r, h]) => V(r, h, 0)), false, "centripetal").getPoints(pts.length * 5) : pts.map(([r, h]) => V(r, h, 0));
    return this.add(new THREE.LatheGeometry(curve.map((p) => new THREE.Vector2(Math.max(0.01, p.x), p.y)), n).translate(x, y, z), c, b);
  }
  ball(x, y, z, r, c, b) { return this.add(new THREE.SphereGeometry(r, 10, 8).translate(x, y, z), c, b); }
  /** Hipped or mansard roof. */
  roof(x, y, z, w, d, h, ix, iz, c) {
    const a = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], t = [[-w / 2 + ix, -d / 2 + iz], [w / 2 - ix, -d / 2 + iz], [w / 2 - ix, d / 2 - iz], [-w / 2 + ix, d / 2 - iz]], p = [];
    const q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q([a[j][0], 0, a[j][1]], [a[i][0], 0, a[i][1]], [t[i][0], h, t[i][1]], [t[j][0], h, t[j][1]]); }
    q([t[0][0], h, t[0][1]], [t[3][0], h, t[3][1]], [t[2][0], h, t[2][1]], [t[1][0], h, t[1][1]]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    return this.add(g.translate(x, y, z), c);
  }
  static arch(w, h, arch, hole) {
    const s = new THREE.Shape(), r = w / 2;
    s.moveTo(-r, 0); s.lineTo(r, 0);
    if (arch) { s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); } else { s.lineTo(r, h); s.lineTo(-r, h); }
    s.lineTo(-r, 0);
    if (hole) { const k = new THREE.Path(), q = r - hole; k.moveTo(-q, hole); if (arch) { k.lineTo(-q, h - r); k.absarc(0, h - r, q, Math.PI, 0, true); } else { k.lineTo(-q, h - hole); k.lineTo(q, h - hole); } k.lineTo(q, hole); k.lineTo(-q, hole); s.holes.push(k); }
    return s;
  }
  /** Window in the plane facing +z, sill at y. */
  win(x, y, z, w, h, { arch = false, frame = 0.28, lit = 0.5, col = C.white } = {}) {
    this.cache ??= {};
    const k = [w.toFixed(2), h.toFixed(2), arch, frame].join();
    const c = (this.cache[k] ??= { pane: new THREE.ShapeGeometry(Builder.arch(w, h, arch), 5), frame: frame && new THREE.ExtrudeGeometry(Builder.arch(w + frame * 1.6, h + frame * 1.2, arch, frame), { depth: 0.42, bevelEnabled: false, curveSegments: 5 }) });
    this.add(c.pane.clone().translate(x, y, z + 0.06), 0, rnd() < lit ? "lit" : "dark");
    if (frame) this.add(c.frame.clone().translate(x, y - frame * 0.5, z), col);
    return this;
  }
  /** Rectangular block with rows of windows on all four sides. rows: [sill, w, h, arch] */
  block(x, y, z, w, h, d, c, rows, { bay = 5, cornice = 0.9, pil = 0, frame = 0.28, lit = 0.5, sides = 4 } = {}) {
    this.box(x, y, z, w, h, d, c);
    if (cornice) { this.box(x, y + h - 0.9, z, w + cornice * 2, 0.9, d + cornice * 2, C.white); this.box(x, y, z, w + 0.7, 1.1, d + 0.7, C.stone); }
    for (let s = 0; s < sides; s++) this.at(x, y, z, (s * Math.PI) / 2, (b) => {
      const len = s % 2 ? d : w, off = (s % 2 ? w : d) / 2, n = Math.max(1, Math.round(len / bay));
      for (let i = 0; i < n; i++) for (const [sy, ww, wh, arch] of rows) b.win(-len / 2 + ((i + 0.5) * len) / n, sy, off, ww, wh, { arch, frame, lit });
      if (pil) for (let i = 0; i <= n; i++) b.box(-len / 2 + (i * len) / n, 0.8, off + 0.1, pil, h - 1.4, 0.8, C.white);
    });
    return this;
  }
  statue(x, y, z, s = 1, c = C.stone) { this.box(x, y, z, 0.9 * s, 0.5 * s, 0.9 * s, c); this.cyl(x, y + 0.5 * s, z, 0.42 * s, 0.26 * s, 1.7 * s, c, 6); return this.ball(x, y + 2.5 * s, z, 0.26 * s, c); }
  rail(x, y, z, w, d, c = C.white) { for (const [dx, dz, ww, dd] of [[0, d / 2, w, 0.35], [0, -d / 2, w, 0.35], [w / 2, 0, 0.35, d], [-w / 2, 0, 0.35, d]]) { this.box(x + dx, y + 0.9, z + dz, ww, 0.25, dd, c); const n = Math.round(Math.max(ww, dd) / 1.4); for (let i = 0; i <= n; i++) this.box(x + dx + (ww > dd ? (i / n - 0.5) * ww : 0), y, z + dz + (dd > ww ? (i / n - 0.5) * dd : 0), 0.24, 0.9, 0.24, c); } return this; }
  tree(x, z, s = 1, y = GROUND) {
    this.cyl(x, y, z, 0.35 * s, 0.25 * s, 3 * s, 0x7a6a55, 5);
    const c = rnd() > 0.5 ? C.leaf : C.leaf2;
    for (let i = 0; i < 11; i++) {
      const g = new THREE.IcosahedronGeometry((0.95 + rnd() * 0.75) * s, 1), p = g.attributes.position, a = rnd() * 7, q = Math.sqrt(rnd()) * 1.9;
      for (let k = 0; k < p.count; k++) { const f = 0.84 + 0.32 * Math.abs(Math.sin(p.getX(k) * 9.1 + p.getY(k) * 7.3 + p.getZ(k) * 8.7 + i)); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * 0.9, p.getZ(k) * f); }
      g.computeVertexNormals(); this.add(g.translate(x + Math.cos(a) * q * s, y + (3.2 + rnd() * 3.6 * (1 - q / 3)) * s, z + Math.sin(a) * q * s), new THREE.Color(c).multiplyScalar(0.82 + rnd() * 0.34));
    }
    return this;
  }
  lamp(x, y, z) { this.cyl(x, y, z, 0.16, 0.1, 5.2, C.dark, 6); this.ball(x, y + 5.5, z, 0.5, 0, "lamp"); this.lamps.push(V(x, y + 5.5, z)); return this; }
}

// ---------------------------------------------------------------- Landmarks
function frauenkirche(b) {
  const c = C.sand;
  b.block(0, 0, 0, 40, 27, 40, c, [[3, 2.4, 4], [10, 3.6, 12.5, true]], { bay: 9, pil: 1.2, lit: 0.8 });
  for (let i = 0; i < 4; i++) b.at(0, 0, 0, (i * Math.PI) / 2 + Math.PI / 4, (q) => q.box(0, 0, 25, 13, 27, 9, c).win(0, 9, 29.5, 3, 12, { arch: true, lit: 1 }).box(0, 26, 25, 14.6, 1, 10.6, C.white));
  for (let i = 0; i < 4; i++) b.at(0, 27, 0, (i * Math.PI) / 2, (q) => { const s = new THREE.Shape(); s.moveTo(-10, 0); s.quadraticCurveTo(-7, 1, -5, 3.6); s.quadraticCurveTo(0, 6.6, 5, 3.6); s.quadraticCurveTo(7, 1, 10, 0); q.add(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }).translate(0, 0, 19), C.white); });
  b.cyl(0, 27, 0, 17, 15, 5, c, 32);
  b.cyl(0, 32, 0, 14.2, 13.8, 9, c, 40);
  for (let i = 0; i < 12; i++) b.at(0, 32, 0, (i / 12) * Math.PI * 2, (q) => q.win(0, 1.6, 14.05, 2.1, 6, { arch: true, lit: 0.9 }));
  b.cyl(0, 40.6, 0, 15, 15.2, 1, C.white, 40);
  // The stone bell
  b.lathe(0, 41.4, 0, [[15.4, 0], [14.4, 2], [13.4, 4.4], [13.2, 8], [12.4, 13], [10, 18], [7.2, 21.4], [4.6, 24]], c, 48);
  for (let i = 0; i < 8; i++) b.at(0, 41.4, 0, (i / 8) * Math.PI * 2, (q) => { for (const [r, y, w] of [[13.1, 6, 1.5], [12.2, 11.4, 1.2], [9.7, 16.6, 0.9]]) { q.box(0, y - 0.4, r - 0.5, w + 0.9, w * 1.7 + 0.8, 1.6, C.white); q.win(0, y, r + 0.32, w, w * 1.6, { arch: true, frame: 0, lit: 0.7 }); } });
  b.cyl(0, 65, 0, 5.2, 5.2, 1.2, C.white, 24);
  for (let i = 0; i < 8; i++) b.at(0, 66, 0, (i / 8) * Math.PI * 2, (q) => q.box(0, 0, 3.7, 0.9, 8.4, 0.9, c));
  b.cyl(0, 66, 0, 2.6, 2.6, 8, 0, 14, "lit"); b.cyl(0, 74, 0, 4.7, 4.7, 0.9, C.white, 24);
  b.lathe(0, 74.8, 0, [[4.4, 0], [3.7, 1.8], [2, 3.2], [1.3, 5.2], [0.8, 7.4]], c, 24);
  b.ball(0, 83, 0, 1, 0, "gold").box(0, 83.6, 0, 0.35, 5.4, 0.35, 0, "gold").box(0, 86.6, 0, 2.5, 0.35, 0.35, 0, "gold");
  for (let i = 0; i < 4; i++) b.at(0, 27, 0, (i * Math.PI) / 2 + Math.PI / 4, (q) => { q.box(0, 0, 24, 7, 15, 7, c); for (let k = 0; k < 4; k++) q.at(0, 0, 24, (k * Math.PI) / 2, (r) => r.win(0, 3, 3.5, 2.2, 9, { arch: true, lit: 0.9 })); q.box(0, 14.6, 24, 8.4, 0.9, 8.4, C.white); q.lathe(0, 15.5, 24, [[3.6, 0], [3.4, 2], [1.7, 3.6], [1.4, 6], [1.7, 6.6], [0.4, 9]], c, 16); q.ball(0, 24.9, 24, 0.5, 0, "gold"); });
}
function hofkirche(b) {
  const c = C.soot;
  // Aisles, clerestory, copper roof; statues all the way round
  b.block(14, 0, 0, 78, 19, 36, c, [[2, 1.8, 3], [7, 2.6, 8.4, true]], { bay: 6.2, pil: 0.9, lit: 0.7 }); b.rail(14, 19, 0, 77, 35);
  b.block(12, 19, 0, 66, 15, 19, c, [[3, 2.4, 9, true]], { bay: 6.2, pil: 0.8, lit: 0.8 }); b.rail(12, 34, 0, 65, 18);
  b.roof(12, 34, 0, 62, 15, 6, 6, 6, C.copper);
  for (let i = 0; i <= 12; i++) for (const z of [-17.5, 17.5]) b.statue(-24 + i * 6.35, 19.6, z, 1.25, C.stone);
  for (let i = 0; i <= 10; i++) for (const z of [-9, 9]) b.statue(-20.5 + i * 6.5, 34.6, z, 1.15, C.stone);
  // Tower
  const x = -31;
  b.block(x, 0, 0, 15, 28, 15, c, [[2.4, 3, 8, true], [15, 2.6, 8, true]], { bay: 15, pil: 1.3, lit: 0.9 });
  let y = 28;
  for (const [w, h] of [[12, 16], [9.4, 14], [6.8, 10]]) {
    b.box(x, y, 0, w * 0.6, h, w * 0.6, 0, "lit");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.box(x + sx * w * 0.36, y, sz * w * 0.36, w * 0.24, h, w * 0.24, c); b.cyl(x + sx * w * 0.5, y, sz * w * 0.5, 0.5, 0.45, h, C.stone, 8); b.statue(x + sx * w * 0.56, y + 0.2, sz * w * 0.56, 1.2, C.stone); }
    b.box(x, y + h - 2.6, 0, w * 0.94, 2.6, w * 0.94, c); b.box(x, y + h - 0.6, 0, w * 1.2, 0.8, w * 1.2, C.stone);
    y += h;
  }
  b.lathe(x, y, 0, [[3.7, 0], [4.1, 1.8], [3, 4], [1.5, 5.4], [1.3, 7.4], [1.8, 8.6], [0.9, 10.4], [0.35, 14]], C.copper, 20);
  b.ball(x, y + 14.4, 0, 0.6, 0, "gold").box(x, y + 14.6, 0, 0.25, 3.4, 0.25, 0, "gold").box(x, y + 16.8, 0, 1.5, 0.25, 0.25, 0, "gold");
}
function palace(b) {
  const c = C.plaster, rows = [[3, 1.7, 3.6], [9.5, 1.7, 3.6], [16, 1.7, 3.6]];
  for (const [x, z, w, d] of [[0, 27, 74, 14], [0, -27, 74, 14], [-30, 0, 14, 42], [30, 0, 14, 42]]) { b.block(x, 0, z, w, 22, d, c, rows, { bay: 5.4, lit: 0.45, frame: 0.2 }); b.roof(x, 22, z, w + 1, d + 1, 8, w > d ? 4 : 5, w > d ? 5 : 4, C.slate); }
  for (const x of [-26, 26]) { const s = new THREE.Shape([[-7, 0], [7, 0], [7, 3], [5, 4], [5, 7], [2.6, 8], [2.4, 11], [0, 13.5], [-2.4, 11], [-2.6, 8], [-5, 7], [-5, 4], [-7, 3]].map(([a, d]) => new THREE.Vector2(a, d))); b.add(new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }).translate(x, 21, 31.5), C.white); for (const k of [-3, 0, 3]) b.win(x + k, 23, 34.5, 1.4, 3, { lit: 0.6, frame: 0.2 }); }
  // Hausmannsturm
  const x = 4, z = 24;
  b.box(x, 0, z, 13, 47, 13, c);
  for (let i = 0; i < 4; i++) b.at(x, 0, z, (i * Math.PI) / 2, (q) => { for (const y of [29, 37]) for (const k of [-2.8, 2.8]) q.win(k, y, 6.5, 1.7, 4.4, { arch: true, lit: 0.7 }); });
  b.box(x, 46.4, z, 15, 1, 15, C.white); b.rail(x, 47.4, z, 14, 14);
  b.cyl(x, 47, z, 5.6, 5.3, 11, c, 8); for (let i = 0; i < 4; i++) b.at(x, 47, z, (i * Math.PI) / 2, (q) => q.add(new THREE.CylinderGeometry(2.5, 2.5, 0.5, 24).rotateX(Math.PI / 2).translate(0, 6, 5.3), C.white).add(new THREE.CylinderGeometry(2.1, 2.1, 0.6, 24).rotateX(Math.PI / 2).translate(0, 6, 5.4), 0, "lit"));
  b.cyl(x, 57.6, z, 6.4, 6.4, 0.8, C.white, 8);
  b.lathe(x, 58.4, z, [[6.2, 0], [6.2, 2.4], [4.4, 5.4], [2.8, 7], [2.7, 8]], C.copper, 8);
  b.cyl(x, 66, z, 1.7, 1.7, 5.4, 0, 8, "lit"); for (let i = 0; i < 8; i++) b.at(x, 66, z, (i * Math.PI) / 4, (q) => q.box(0, 0, 2.3, 0.6, 5.6, 0.6, C.copper));
  b.lathe(x, 71.4, z, [[3.4, 0], [2.8, 2.2], [1.3, 4.2], [1.2, 5.6], [1.6, 6.6], [0.6, 9], [0.18, 22]], C.copper, 12); b.ball(x, 93.4, z, 0.6, 0, "gold");
}
function semperoper(b) {
  const c = C.sand2, bays = 13;
  // Curved front faces +z
  const ring = (r, y, h, depth) => b.add(new THREE.CylinderGeometry(r, r, h, 48, 1, false, -1.25, 2.5).scale(1, 1, depth).translate(0, y + h / 2, 0), c);
  ring(42, 0, 23, 0.62); ring(36, 23, 7, 0.6);
  for (let i = 0; i < bays; i++) {
    const a = ((i + 0.5) / bays - 0.5) * 2.36, x = Math.sin(a) * 42, z = Math.cos(a) * 26, n = Math.atan2(Math.sin(a) / 42, Math.cos(a) / 26);
    b.at(x, 0, z, n, (q) => { for (const y of [1.2, 12.2]) { q.win(0, y, 0.2, 3.5, 8, { arch: true, lit: 0.95, frame: 0.4 }); q.cyl(-3, y - 0.4, 0.5, 0.45, 0.4, 9.4, C.white, 8); } q.box(0, 10, 0, 6.8, 0.9, 1.6, C.white); q.box(0, 21.4, 0, 6.8, 1.3, 2, C.white); q.statue(0, 22.8, 0.2, 0.95); });
    const X = Math.sin(a) * 36, Z = Math.cos(a) * 21.6; b.at(X, 23, Z, n, (q) => q.win(0, 1.8, 0.1, 2.4, 3.6, { lit: 0.7 }).box(0, 6.4, 0, 6, 0.8, 1.2, C.white));
  }
  // Entrance exedra with the quadriga
  b.box(0, 0, 27, 15, 31, 6, c); b.win(0, 1.2, 30, 5, 9, { arch: true, lit: 1, frame: 0.5 }); b.win(0, 12.4, 30, 7.4, 15.6, { arch: true, lit: 1, frame: 0.7 });
  for (const x of [-6.2, 6.2]) for (const y of [0.8, 11.8]) b.cyl(x, y, 30.6, 0.6, 0.5, 9.6, C.white, 8);
  b.box(0, 30.4, 27, 17, 1.4, 8, C.white); b.box(0, 31.8, 27, 8, 1.6, 5, C.sand);
  for (const x of [-2.7, -0.9, 0.9, 2.7]) { b.add(new THREE.CapsuleGeometry(0.55, 2, 3, 6).rotateX(Math.PI / 2).translate(x, 35, 28.6), C.bronze); b.cyl(x, 33.4, 29.4, 0.16, 0.16, 1.4, C.bronze, 4); b.cyl(x, 33.4, 27.8, 0.16, 0.16, 1.4, C.bronze, 4); b.ball(x, 36, 30, 0.45, C.bronze); }
  b.statue(-0.7, 33.4, 26.2, 1.4, C.bronze).statue(0.8, 33.4, 26.2, 1.2, C.bronze);
  // Foyer wings and stage house
  b.block(0, 0, -16, 86, 21, 34, c, [[2, 2.4, 6.4, true], [12, 2.4, 6, true]], { bay: 6.4, pil: 0.8, lit: 0.7 }); b.rail(0, 21, -16, 85, 33);
  b.block(0, 21, -20, 52, 19, 34, c, [[8, 2.2, 5, true]], { bay: 6, pil: 0.7, lit: 0.4 }); b.roof(0, 40, -20, 53, 35, 7, 7, 11, C.copper);
}
function zwinger(b) {
  const c = C.sand2;
  b.block(0, 0, 0, 118, 11, 9, c, [[1.2, 2.9, 7.6, true]], { bay: 4.9, pil: 0.6, lit: 0.9 }); b.rail(0, 11, 0, 117, 8);
  for (let i = 0; i <= 22; i++) for (const z of [-4, 4]) if (Math.abs(i - 11) > 1) b.statue(-58 + i * 5.27, 11.7, z, i % 2 ? 0.9 : 1.25);
  for (const x of [-55, 55]) { b.block(x, 0, 0, 20, 19, 18, c, [[1.4, 3.2, 8, true], [11.5, 2, 4]], { bay: 5, pil: 0.7, lit: 0.9 }); b.roof(x, 19, 0, 21, 19, 6, 6, 6, C.copper); for (const k of [-9, 9]) b.statue(x + k, 19, 9, 1.3); }
  // Crown Gate
  for (const x of [-6.4, 6.4]) b.box(x, 0, 0, 5.4, 19, 13, c);
  b.box(0, 13.4, 0, 9, 5.6, 12, c); for (const x of [-9, -4, 4, 9]) for (const z of [-6.8, 6.8]) { b.cyl(x, 0.6, z, 0.8, 0.65, 16.4, C.white, 10); b.statue(x, 19.4, z, 1.4); }
  b.box(0, 17.6, 0, 21, 1.6, 15, C.white);
  for (let i = 0; i < 4; i++) b.at(0, 19, 0, (i * Math.PI) / 2 + Math.PI / 4, (q) => q.box(0, 0, 6, 2.6, 11, 2.4, c).cyl(-2.1, 0, 6.3, 0.45, 0.4, 10.4, C.white, 8).cyl(2.1, 0, 6.3, 0.45, 0.4, 10.4, C.white, 8));
  b.cyl(0, 29.6, 0, 7.6, 7.6, 1.2, C.white, 24); b.lathe(0, 30.6, 0, [[7, 0], [8.2, 2.4], [8, 5], [5.8, 7.8], [3.2, 9.4], [2.4, 11.4]], 0x4b7568, 28);
  for (let i = 0; i < 8; i++) b.at(0, 30.6, 0, (i * Math.PI) / 4, (q) => q.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 7.2), V(0, 2.4, 8.4), V(0, 5, 8.2), V(0, 7.8, 6), V(0, 9.4, 3.4), V(0, 11.4, 2.6)]), 12, 0.22, 4), 0, "gold"));
  for (let i = 0; i < 4; i++) b.at(0, 42, 0, (i * Math.PI) / 2, (q) => q.add(new THREE.ConeGeometry(0.8, 3.6, 5).rotateX(0.5).translate(0, 1.4, 1.8), 0, "gold"));
  b.lathe(0, 44, 0, [[1, 0], [2.6, 1], [3.2, 2.4], [1.8, 4], [0.5, 4.8], [0.2, 6.8]], 0, 14, "gold");
}
function academy(b) {
  const c = C.sand;
  b.block(0, 0, 0, 92, 20, 26, c, [[2, 1.9, 4.6], [10, 2.5, 7.4, true]], { bay: 5.2, pil: 0.7, lit: 0.6 }); b.roof(0, 20, 0, 93, 27, 6, 6, 7, C.slate);
  for (const x of [-38, 0, 38]) { b.block(x, 0, 3, 17, 25, 26, c, [[2, 2.2, 5], [10.4, 2.8, 8.8, true]], { bay: 5.4, pil: 0.8, lit: 0.8 }); b.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-9, 0], [9, 0], [0, 4.6]].map(([p, q]) => new THREE.Vector2(p, q))), { depth: 27, bevelEnabled: false }).translate(x, 25, -10.6), C.white); b.statue(x, 29.4, 16, 1.4); }
  b.cyl(19, 20, 0, 9.4, 9.2, 10, c, 24); for (let i = 0; i < 10; i++) b.at(19, 20, 0, (i / 10) * Math.PI * 2, (q) => q.win(0, 2, 9.3, 2.2, 6, { arch: true, lit: 0.8 })); b.cyl(19, 29.6, 0, 10, 10, 1, C.white, 24);
  // Pleated glass dome, the lemon squeezer
  const g = new THREE.LatheGeometry(new THREE.CatmullRomCurve3([V(8.8, 0, 0), V(9.1, 2.6, 0), V(7.8, 7.4, 0), V(4.8, 11.6, 0), V(1.6, 14.4, 0), V(0.9, 16, 0)]).getPoints(16).map((p) => new THREE.Vector2(p.x, p.y)), 48).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 0.085 * Math.cos(a * 16); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
  g.computeVertexNormals(); b.add(g.translate(19, 30.6, 0), 0xb4cdd0);
  b.cyl(19, 46.4, 0, 0.9, 0.9, 1, C.gold, 8, "gold"); b.cyl(19, 47.4, 0, 0.6, 0.25, 3, 0, 6, "gold"); b.ball(19, 50.8, 0, 0.45, 0, "gold"); b.add(new THREE.ConeGeometry(0.6, 3.4, 4).rotateZ(0.9).translate(17.6, 50, 0), 0, "gold").add(new THREE.ConeGeometry(0.6, 3.4, 4).rotateZ(-0.9).translate(20.4, 50, 0), 0, "gold");
}
function staendehaus(b) {
  b.block(0, 0, 0, 58, 23, 44, C.sand2, [[2, 2, 5, true], [9.5, 2, 5, true], [16.6, 1.6, 3.8]], { bay: 5, pil: 0.5, lit: 0.5 }); b.roof(0, 23, 0, 59, 45, 9, 9, 9, C.slate);
  b.block(0, 0, 21, 17, 28, 5, C.sand, [[2, 2.2, 6, true], [11, 2.4, 10, true]], { bay: 4.4, pil: 0.8, lit: 0.9 }); b.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-9, 0], [9, 0], [0, 4.6]].map(([p, q]) => new THREE.Vector2(p, q))), { depth: 6, bevelEnabled: false }).translate(0, 28, 18), C.white);
  b.block(20, 23, 12, 9, 18, 9, C.sand2, [[8, 1.8, 6, true]], { bay: 4, lit: 0.8 }); b.lathe(20, 41, 12, [[4.6, 0], [4, 2.6], [2.2, 4.6], [2, 7], [0.8, 9]], C.copper, 16); b.statue(20, 50, 12, 1.5, C.gold);
}
function yenidze(b) {
  const c = 0xe0cba6;
  b.block(0, 0, 0, 64, 30, 36, c, [2, 7.6, 13.2, 18.8, 24.4].map((y, i) => [y, 2.1, 3.7, i === 4]), { bay: 3.9, lit: 0.55, frame: 0.2 });
  for (let i = 0; i < 5; i++) b.box(0, 6.5 + i * 5.6, 0, 64.5, 0.6, 36.5, 0xa5513b);
  for (const x of [-31, 31]) for (const z of [-17, 17]) { b.box(x, 0, z, 6.6, 34, 6.6, c); b.box(x, 33.6, z, 7.6, 0.8, 7.6, C.white); b.lathe(x, 34.4, z, [[2.8, 0], [3.5, 1.6], [2.4, 4], [0.7, 5.8], [0.2, 8.6]], 0xa5513b, 16); }
  b.cyl(0, 30, 0, 12.6, 12.2, 8, c, 24); for (let i = 0; i < 14; i++) b.at(0, 30, 0, (i / 14) * Math.PI * 2, (q) => q.win(0, 1.6, 12.4, 1.8, 4.8, { arch: true, lit: 0.9 })); b.cyl(0, 37.6, 0, 13.4, 13.4, 1, C.white, 24);
  const prof = new THREE.CatmullRomCurve3([V(10.6, 0, 0), V(12.2, 3.4, 0), V(11.8, 7.4, 0), V(8.6, 12.4, 0), V(4, 15.8, 0), V(1.4, 18, 0), V(0.4, 22, 0)]).getPoints(22).map((p) => new THREE.Vector2(p.x, p.y));
  for (let i = 0; i < 18; i++) b.add(new THREE.LatheGeometry(prof, 3, (i / 18) * Math.PI * 2, (Math.PI * 2) / 18).translate(0, 38.4, 0), [0xd99a45, 0xb0573f, 0x86a883][i % 3]);
  b.ball(0, 60.6, 0, 0.7, 0, "gold");
  b.cyl(19, 30, 4, 2.2, 1.7, 24, c, 14); for (const y of [36, 42, 48]) b.cyl(19, y, 4, 2.25, 2.2, 0.9, 0xa5513b, 14); b.cyl(19, 53.6, 4, 2.7, 2.7, 1, C.white, 14); b.cyl(19, 54.6, 4, 1.5, 1.4, 5, c, 12); b.lathe(19, 59.6, 4, [[1.9, 0], [2.1, 1.2], [0.9, 3.4], [0.15, 7]], 0xa5513b, 12);
}
function house(b, x, z, w, d, ry, floors = 3) {
  const h = 3.6 + floors * 4, c = [C.plaster, 0xe9d3ab, 0xe3d8c6, 0xead0b4, 0xd8cdb6][(rnd() * 5) | 0], r = rnd() > 0.28 ? C.tile : C.slate;
  b.at(x, GROUND, z, ry, (q) => {
    q.block(0, 0, 0, w, h, d, c, Array.from({ length: floors }, (_, i) => [1.8 + i * 4, 1.35, 2.3]), { bay: 3.6, cornice: 0.35, frame: 0, lit: 0.42 });
    q.roof(0, h, 0, w + 0.9, d + 0.9, 5 + rnd() * 2, 2 + rnd() * 2, d * 0.36, r);
    for (let i = 0; i < w / 6 - 1; i++) for (const s of [-1, 1]) q.at(-w / 2 + 5 + i * 6, h + 1.4, s * d * 0.38, s < 0 ? Math.PI : 0, (e) => e.box(0, 0, 0, 2, 2.2, 1.8, c).win(0, 0.4, 0.9, 1.1, 1.4, { frame: 0, lit: 0.3 }).roof(0, 2.2, 0, 2.6, 2.4, 0.9, 1.1, 0, r));
    q.box(w * 0.22, h + 3, 0, 1.2, 5, 1.2, 0xa06a52);
  });
}

// ---------------------------------------------------------------- Bridges and banks
function arches(b, x, z0, z1, w, n, top, col, pil = true) {
  const L = z1 - z0, span = L / n, s = new THREE.Shape();
  s.moveTo(0, -3); s.lineTo(0, top); s.lineTo(L, top); s.lineTo(L, -3);
  for (let i = n - 1; i >= 0; i--) { const c = (i + 0.5) * span, r = span / 2 - 2.2; s.lineTo(c + r, -3); s.lineTo(c + r, 0.6); s.absellipse(c, 0.6, r, top - 2.8, 0, Math.PI, false); s.lineTo(c - r, -3); }
  s.lineTo(0, -3);
  b.add(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 14 }).rotateY(-Math.PI / 2).translate(x + w / 2, 0, z0), col);
  for (const e of [-1, 1]) { b.box(x + e * (w / 2 - 0.1), top, (z0 + z1) / 2, 0.9, 1.25, L, col); b.box(x + e * (w / 2 - 0.1), top + 1.25, (z0 + z1) / 2, 1.3, 0.35, L, C.white); b.box(x + e * (w / 2 + 0.2), top - 0.7, (z0 + z1) / 2, 0.9, 0.7, L, C.white); }
  for (let i = 1; i < n; i++) for (const e of [-1, 1]) {
    const z = z0 + i * span, X = x + e * (w / 2);
    b.cyl(X, -3, z, 2.9, 2.5, top + 2, col, 14);
    if (pil) { b.cyl(X, top - 1.4, z, 2.7, 3.5, 1.4, C.white, 14); b.cyl(X, top, z, 3.3, 3.3, 1.25, col, 14); b.cyl(X, top + 1.25, z, 3.6, 3.6, 0.35, C.white, 14); b.lamp(X + e * 1.4, top + 1.4, z); }
  }
}

export const TRACK = [[0, 92], [0, 60], [0, 0], [0, -60], [2, -76], [14, -86], [50, -88], [104, -89], [130, -98], [146, -122], [150, -160], [160, -183], [186, -192], [260, -192], [330, -190], [366, -176], [380, -150], [382, -100], [382, -50], [382, 0], [382, 60], [380, 92], [366, 110], [338, 117], [200, 118], [44, 117], [14, 110]];

export function buildCity() {
  const b = new Builder(), G = GROUND;
  // Banks
  b.box(100, -6, -330, 2400, G + 6 - 0.02, 526, C.path); b.box(100, -6, 330, 2400, G + 4.2, 470, C.green);
  b.box(100, -6, 112, 2400, G + 5.9, 34, C.path); b.box(100, -6, 420, 2400, G + 6, 580, C.path);
  b.box(100, -6, 77, 2400, 9.2, 40, 0x9db274);
  for (let x = -640; x < 760; x += 40) { b.box(x, 0, -66.6, 40, G, 1.4, x % 80 ? C.stone : C.sand2); b.box(x, G, -66.8, 40, 0.5, 2, C.white); if (Math.abs(x) > 22 && Math.abs(x - 382) > 22) { b.win(x - 10, 0.6, -65.9, 5, 5, { arch: true, lit: 0, frame: 0.6, col: C.stone }); b.win(x + 10, 0.6, -65.9, 5, 5, { arch: true, lit: 0, frame: 0.6, col: C.stone }); b.lamp(x, G, -70); } }
  // Brühl's Terrace, raised above the quay
  b.box(-160, G, -99, 230, 4, 62, C.stone); b.box(-160, G + 4, -99, 231, 0.4, 63, C.white); b.rail(-160, G + 4.4, -99, 229, 61);
  for (let x = -268; x < -52; x += 11) b.tree(x, -74, 0.95 + rnd() * 0.3, G + 4.4);
  arches(b, 0, -68, 92, 15, 8, G, C.stone); arches(b, 382, -68, 92, 13, 7, G, 0xb9ad97, false);
  b.at(-218, G + 4, -105, 0, academy); b.at(-222, G, -196, 0, frauenkirche); b.at(-128, G + 4, -104, 0, (q) => { q.block(0, 0, 0, 36, 12, 18, C.plaster, [[1.4, 2.2, 7.4, true]], { bay: 4.4, lit: 0.9 }); q.roof(0, 12, 0, 37, 19, 6, 4, 5, C.copper); });
  b.at(-62, G, -128, 0, staendehaus); b.at(64, G, -122, 0, hofkirche); b.at(30, G, -204, 0, palace); b.at(214, G, -128, -Math.PI / 2, semperoper); b.at(236, G, -228, 0, zwinger); b.at(446, G, -128, -0.12, yenidze);
  // Zwinger garden wing, Theaterplatz with the equestrian statue
  b.at(300, G, -262, Math.PI / 2, (q) => { q.block(0, 0, 0, 62, 11, 9, C.sand2, [[1.2, 2.9, 7.6, true]], { bay: 4.9, pil: 0.6, lit: 0.8 }); q.rail(0, 11, 0, 61, 8); });
  b.box(170, G, -112, 5, 4.4, 9, C.stone); b.add(new THREE.CapsuleGeometry(1.1, 3.4, 3, 8).rotateX(Math.PI / 2).translate(170, G + 7.6, -112), C.bronze); b.statue(170, G + 8, -112, 1.5, C.bronze); for (const [x, z] of [[-0.6, 1.6], [0.6, 1.6], [-0.6, -1.6], [0.6, -1.6]]) b.cyl(170 + x, G + 4.4, -112 + z, 0.25, 0.25, 2.6, C.bronze, 5);
  // Town houses: Altstadt behind, Neustadt in front
  const free = (x, z, r) => ![[-222, -196, 46], [30, -204, 62], [236, -232, 78], [300, -262, 40], [214, -128, 62], [64, -122, 60], [-62, -128, 46], [446, -128, 52]].some(([a, c, q]) => Math.hypot(x - a, z - c) < q + r);
  for (let row = 0; row < 9; row++) for (let x = -620; x < 760; ) { const w = 15 + rnd() * 15, z = -160 - row * 34 - (row % 2) * 6; if (free(x + w / 2, z, 13) && !(row < 2 && x > 120 && x < 420) && rnd() > 0.06) house(b, x + w / 2, z, w, 14, 0, 2 + ((rnd() * 3) | 0)); x += w + (rnd() > 0.8 ? 8 : 0.4); }
  for (let row = 0; row < 3; row++) for (let x = -460; x < 720; ) { const w = 16 + rnd() * 14, z = 146 + row * 36; if (Math.abs(x + w / 2) > 24 || row) house(b, x + w / 2, z, w, 14, 0, 2 + ((rnd() * 2.4) | 0)); x += w + (rnd() > 0.8 ? 9 : 0.4); }
  for (let x = 70; x < 760; x += 13) if (Math.abs(x - 382) > 24 && Math.abs(x - 64) > 10) b.tree(x + rnd() * 5, -74 + rnd() * 3, 0.8 + rnd() * 0.4);
  for (let i = 0; i < 130; i++) { const x = -500 + rnd() * 1200, z = 70 + rnd() * 24; if (Math.abs(x) > 18 && Math.abs(x - 382) > 18 && !(x > -150 && x < 330)) b.tree(x, z, 0.8 + rnd() * 0.7, 3.2); }
  for (let i = 0; i < 26; i++) b.tree(196 + rnd() * 80, -250 - rnd() * 14, 0.7 + rnd() * 0.3);
  // Track bed and rails
  const curve = new THREE.CatmullRomCurve3(TRACK.map(([x, z]) => V(x, G, z)), true, "centripetal"); curve.arcLengthDivisions = 1200;
  const strip = (off, w, y, c, bucket) => { const n = 900, p = []; const e = (i, o) => { const u = (i % n) / n, q = curve.getPointAt(u), t = curve.getTangentAt(u); return [q.x - t.z * o, y, q.z + t.x * o]; }; for (let i = 0; i < n; i++) { const a = e(i, off - w / 2), d = e(i, off + w / 2), a2 = e(i + 1, off - w / 2), d2 = e(i + 1, off + w / 2); p.push(...a, ...d, ...d2, ...a, ...d2, ...a2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const s = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = s; } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); } b.add(g, c, bucket); };
  strip(0, 12.4, G + 0.06, C.road); for (const o of [-3, 3]) for (const r of [-1.05, 1.05]) strip(o + r, 0.24, G + 0.14, 0x5f6669);
  // Overhead line and people
  const wire = Array.from({ length: 500 }, (_, i) => curve.getPointAt(i / 500));
  for (const o of [-3, 3]) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire.map((q, i) => { const t = curve.getTangentAt(i / 500); return V(q.x - t.z * o, G + 8.55, q.z + t.x * o); }), true), 700, 0.05, 3, true), C.dark);
  for (let i = 0; i < 46; i++) { const u = i / 46, q = curve.getPointAt(u), t = curve.getTangentAt(u), side = -6.6; b.at(q.x - t.z * side, G, q.z + t.x * side, Math.atan2(-t.x, -t.z) + Math.PI / 2 * 0, (k) => k.cyl(0, 0, 0, 0.2, 0.13, 10, C.dark, 6)); const e = V(q.x - t.z * side, G + 9.3, q.z + t.x * side), f = V(q.x - t.z * 4, G + 9.3, q.z + t.x * 4); b.add(new THREE.TubeGeometry(new THREE.LineCurve3(e, f), 1, 0.08, 4), C.dark); }
  const coats = [0x8c3b34, 0x34506b, 0xd9a441, 0x4d5a3c, 0x2f3438, 0xe7dcc6, 0x6c4a63, 0x3d7a72];
  const walker = (x, z, y = G) => { const c = coats[(rnd() * 8) | 0], h = 0.92 + rnd() * 0.16; b.cyl(x, y, z, 0.26, 0.24, 0.95 * h, 0x30363a, 6).cyl(x, y + 0.9 * h, z, 0.36, 0.27, 0.8 * h, c, 7).ball(x, y + 1.95 * h, z, 0.2, 0xd8ab88); };
  for (let i = 0; i < 70; i++) walker(90 + rnd() * 90, -78 - rnd() * 4); for (let i = 0; i < 70; i++) walker(112 + rnd() * 62, -100 - rnd() * 60);
  for (let i = 0; i < 60; i++) for (const e of [-1, 1]) if (rnd() > 0.35) walker(e * (4.9 + rnd() * 1.6 + 0.6), -60 + rnd() * 148);
  for (let i = 0; i < 90; i++) walker(-270 + rnd() * 215, -78 - rnd() * 6, G + 4.4); for (let i = 0; i < 40; i++) walker(-30 + rnd() * 24, -84 - rnd() * 60);
  // Distant slopes
  for (const [z, h, c] of [[-760, 62, 0x9fb09a], [-640, 40, 0xa9b795]]) { const g = new THREE.PlaneGeometry(3400, h * 2, 120, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, h * (0.62 + 0.28 * Math.sin(p.getX(i) / 210 + z) + 0.14 * Math.sin(p.getX(i) / 67))); g.computeVertexNormals(); b.add(g.translate(100, G, z), c); }

  const mats = {
    matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: 0x6d7f88, roughness: 0.22, metalness: 0.15 }),
    lit: new THREE.MeshStandardMaterial({ color: 0x74868e, roughness: 0.22, metalness: 0.15, emissive: 0xffb45c, emissiveIntensity: 0 }),
    gold: new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.32, metalness: 0.75 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff6e2, roughness: 0.4, emissive: 0xffc777, emissiveIntensity: 0 }),
  };
  // Weathered ashlar on walls, courses on roofs and fine variation everywhere, straight from world space
  mats.matte.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;varying vec3 wn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=position;wn=normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 wp;varying vec3 wn;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
{vec3 n=abs(normalize(wn));float u=n.x>n.z?wp.z:wp.x;float far=1.-smoothstep(60.,240.,vViewPosition.z);
if(n.y<.35){vec2 q=vec2(u/1.9,wp.y/.82);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),c=floor(q);float t=h21(c);
float j=smoothstep(0.,.05,f.x)*smoothstep(0.,.1,f.y);diffuseColor.rgb*=mix(1.,(.9+.17*t)*mix(.84,1.,j),far*.85);
float w=vn(vec2(u*.11,wp.y*.05))*.6+vn(vec2(u*.6,wp.y*.16))*.4;diffuseColor.rgb*=mix(vec3(.8,.78,.77),vec3(1.06,1.05,1.02),smoothstep(.2,.75,w));}
else if(n.y<.97){float f=fract(wp.y/.42);diffuseColor.rgb*=mix(1.,.8+.3*f,far);diffuseColor.rgb*=.86+.26*vn(vec2(u*.8,wp.y*1.4));}
else{diffuseColor.rgb*=.93+.12*vn(wp.xz*.35);diffuseColor.rgb*=.97+.06*vn(wp.xz*3.);}}`);
  };
  const group = new THREE.Group();
  for (const k in b.parts) { const mesh = new THREE.Mesh(mergeGeometries(b.parts[k]), mats[k]); mesh.castShadow = k === "matte" || k === "gold"; mesh.receiveShadow = true; group.add(mesh); }
  return { group, mats, curve, lamps: b.lamps };
}
