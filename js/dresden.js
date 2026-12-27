// Dresden's Altstadt as seen from the Neustadt bank, east (left) to west (right).
import { shade } from "./paint.js";

const SAND = "#c2a97f", SOOT = "#85775f", COPPER = "#6fa08c", SLATE = "#59636e", TILE = "#a8593d", GOLD = "#e3b04b", CREAM = "#dccba4";

const cross = (p, x, y, h, col = GOLD) => { p.rect(x - 0.7, y - h, 1.4, h, col); p.rect(x - h * 0.24, y - h * 0.74, h * 0.48, 1.4, col); };
const ball = (p, x, y, r, col = GOLD) => p.turned(x, y, [[r * 0.4, 0], [r, r * 0.6], [r, r * 1.4], [r * 0.4, r * 2]], col, true);

export function frauenkirche(p) {
  const c = SAND;
  // Drum and the famous stone bell
  p.wall(-54, -112, 108, 40, c, true);
  for (const s of [-44, -30, -11, 11, 30, 44]) { const w = 8 * Math.cos(s / 50); p.win(s - w / 2, -122, w, 20, { arch: true, lit: 0.8 }); }
  p.cornice(-55, -150, 110, c, 3.5);
  p.turned(0, -150, [[60, 0], [57, 8], [52, 14], [50, 26], [48.5, 42], [44, 58], [35, 74], [24, 84], [17, 92]], shade2(c, 1.04), true);
  const d = p.D;
  d.strokeStyle = "rgba(60,44,30,.3)";
  d.lineWidth = 0.9;
  for (const s of [-0.92, -0.62, -0.22, 0.22, 0.62, 0.92]) {
    d.beginPath();
    d.moveTo(57 * s, -156); d.bezierCurveTo(50 * s, -170, 50 * s, -204, 17 * s, -240);
    d.stroke();
  }
  d.strokeStyle = "rgba(60,44,30,.13)";
  d.lineWidth = 0.5;
  for (let y = -166; y > -232; y -= 4.5) { const w = 51 * Math.sqrt(Math.max(0, 1 - ((-y - 166) / 84) ** 2.2)); d.beginPath(); d.moveTo(-w, y); d.quadraticCurveTo(0, y + 5, w, y); d.stroke(); }
  for (const [y, n, sp, w, h] of [[-172, 5, 21, 6, 10], [-198, 5, 17, 4.6, 7], [-219, 3, 15, 3.4, 5]])
    for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; p.win(o * sp * (1 - Math.abs(o) * 0.07) - w / 2, y, w * (1 - Math.abs(o) * 0.14), h, { arch: true, lit: 0.55 }); }
  // Lantern
  p.wall(-19, -240, 38, 5, c, true);
  p.wall(-14, -245, 28, 36, shade2(c, 0.95), true);
  for (const s of [-9.5, -0, 9.5]) { const w = s ? 4.4 : 7; p.win(s - w / 2, -249, w, 25, { arch: true, lit: 1, glass: "#5b5568" }); }
  p.cornice(-15, -280, 30, c, 3);
  p.turned(0, -283, [[15, 0], [13, 6], [7.5, 11], [5, 18], [3, 24]], c, true);
  ball(p, 0, -306, 3.4);
  cross(p, 0, -312, 17);
  // Four stair towers
  for (const s of [-1, 1]) for (const [x, k] of [[43, 0.86], [69, 1]]) {
    const X = s * x;
    p.wall(X - 12 * k, -100, 24 * k, 58 * k, c, true);
    p.win(X - 3 * k, -112, 6 * k, 30 * k, { arch: true, lit: 0.8 });
    p.cornice(X - 13 * k, -100 - 58 * k, 26 * k, c, 2.6);
    p.turned(X, -102 - 58 * k, [[12 * k, 0], [11 * k, 8 * k], [5 * k, 13 * k], [4.5 * k, 22 * k], [5.4 * k, 24 * k], [1.6 * k, 33 * k]], shade2(c, 0.96), true);
    ball(p, X, -134 - 58 * k, 1.8);
  }
  // Main body
  p.wall(-88, 0, 176, 106, c);
  p.wall(-88, 0, 22, 106, shade2(c, 0.82));
  p.wall(66, 0, 22, 106, shade2(c, 1.06));
  p.pilasters(-66, 132, 6, -10, 86, 5, c);
  p.pilasters(-32, 64, 2, -10, 90, 6, c);
  for (const x of [-49, 0, 49]) { p.win(x - 7.5, -40, 15, 48, { arch: true, lit: 0.95 }); p.win(x - 5, -13, 10, 17, { lit: 0.5 }); }
  for (const x of [-77, 77]) { p.win(x - 3.5, -52, 7, 32, { arch: true, lit: 0.7 }); p.win(x - 3, -16, 6, 16, { lit: 0.5 }); }
  p.cornice(-90, -100, 180, c, 5);
  p.poly([[-37, -105], [-30, -116], [0, -127], [30, -116], [37, -105]], shade2(c, 1.12));
  p.poly([[-28, -107], [0, -120], [28, -107]], shade2(c, 0.8));
  for (const x of [-60, -40, 40, 60]) p.statue(x, -105, 0.9, c);
}
const shade2 = (hex, f) => {
  const n = [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)));
  return "#" + n.map((v) => v.toString(16).padStart(2, "0")).join("");
};

export function hofkirche(p) {
  const c = SOOT;
  // Nave: high middle, low aisles, statues along both balustrades
  p.roof(-62, -118, 208, 16, 22, COPPER);
  p.wall(-62, 0, 208, 116, c);
  p.pilasters(-62, 208, 9, -70, 44, 4, c);
  p.row(-62, 208, 9, -76, 9, 27, { arch: true, lit: 0.85 });
  p.cornice(-63, -114, 210, c, 3.5);
  p.rail(-62, 208, -117, 6, c);
  for (let i = 0; i <= 9; i++) p.statue(-62 + (208 * i) / 9, -123, 1.25, c);
  p.wall(-84, 0, 252, 66, shade2(c, 1.08));
  p.pilasters(-84, 252, 12, -4, 56, 4.4, c);
  p.row(-84, 252, 12, -28, 8.5, 27, { arch: true, lit: 0.75 });
  p.row(-84, 252, 12, -8, 6, 11, { lit: 0.4 });
  p.cornice(-85, -64, 254, c, 4);
  p.rail(-84, 252, -68, 6, c);
  for (let i = 0; i <= 12; i++) p.statue(-84 + (252 * i) / 12, -74, 1.35, c);
  // Tower, open and lighter with every storey
  const x = -104;
  p.wall(x - 27, 0, 54, 92, c);
  p.pilasters(x - 24, 48, 3, -4, 80, 5, c);
  p.win(x - 6, -6, 12, 34, { arch: true, lit: 0.9 });
  p.win(x - 5, -56, 10, 24, { arch: true, lit: 0.7 });
  p.cornice(x - 28, -89, 56, c, 4);
  for (const s of [-22, 22]) p.statue(x + s, -93, 1.5, c);
  const tier = (y, w, h, open) => {
    p.wall(x - w, y, w * 2, h, c, true);
    p.win(x - open / 2, y - 5, open, h - 12, { arch: true, lit: 1, glass: "#6a6f86" });
    for (const s of [-1, 1]) { p.rect(x + s * (w - 3) - 1.7, y - h, 3.4, h, shade(c, s < 0 ? 0.85 : 1.25)); p.rect(x + s * (w - 9) - 1.2, y - h, 2.4, h, shade(c, 1.05)); }
    p.cornice(x - w - 2, y - h + 3, w * 2 + 4, c, 3.4);
  };
  tier(-92, 22, 56, 14);
  for (const s of [-20, 20]) p.statue(x + s, -149, 1.4, c);
  tier(-148, 17, 50, 11);
  for (const s of [-15, 15]) p.statue(x + s, -199, 1.2, c);
  tier(-198, 12, 34, 7.5);
  p.turned(x, -232, [[13, 0], [14, 7], [11, 14], [6, 19], [4.6, 26], [6, 30], [6.4, 35], [2.4, 42], [1.4, 60]], COPPER, true);
  ball(p, x, -291, 2.4);
  cross(p, x, -295, 13);
}

export function palace(p) {
  const c = CREAM;
  p.roof(-128, -84, 256, 30, 12, SLATE, 9);
  p.wall(-128, 0, 256, 84, c);
  for (const y of [-62, -36, -10]) p.row(-126, 252, 17, y, 6, 14, { lit: 0.4 });
  p.cornice(-129, -82, 258, c, 3);
  // Renaissance gables
  for (const x of [-86, 86]) {
    p.wall(x - 23, -82, 46, 14, c);
    p.poly([[x - 23, -96], [x - 16, -100], [x - 15, -110], [x - 8, -114], [x - 7, -122], [x, -132], [x + 7, -122], [x + 8, -114], [x + 15, -110], [x + 16, -100], [x + 23, -96]], shade(c, 1.1));
    p.row(x - 18, 36, 3, -86, 5, 11, { lit: 0.5 });
    p.win(x - 2.5, -102, 5, 10, { lit: 0.8 });
    p.statue(x, -131, 1, c);
  }
  // Hausmannsturm
  const x = 12;
  p.wall(x - 21, -70, 42, 92, c);
  for (const y of [-92, -122]) p.row(x - 16, 32, 2, y, 6, 14, { arch: true, lit: 0.6 });
  p.cornice(x - 23, -160, 46, c, 3.5);
  p.rail(x - 22, 44, -163, 6, c);
  p.wall(x - 16, -163, 32, 34, c, true);
  p.D.fillStyle = "#20242e"; p.D.beginPath(); p.D.arc(x, -181, 8.4, 0, 7); p.D.fill();
  p.D.strokeStyle = GOLD; p.D.lineWidth = 1.3; p.D.stroke();
  p.D.beginPath(); p.D.moveTo(x, -187); p.D.lineTo(x, -181); p.D.lineTo(x + 4, -178.5); p.D.stroke();
  p.L.fillStyle = "rgba(255,222,150,.55)"; p.L.beginPath(); p.L.arc(x, -181, 7.6, 0, 7); p.L.fill();
  p.cornice(x - 17, -196, 34, c, 3);
  p.turned(x, -198, [[18, 0], [19, 7], [14, 17], [9, 23], [8.6, 27]], COPPER, true);
  p.turned(x, -224, [[8, 0], [8, 18], [10, 19], [10, 22]], shade2(COPPER, 0.8));
  for (const s of [-4.5, 0, 4.5]) p.win(x + s - 1.3, -227, 2.6, 13, { arch: true, lit: 1, sill: false });
  p.turned(x, -245, [[10, 0], [9, 6], [5, 12], [3.4, 18], [4.6, 22], [2.4, 30], [0.8, 66]], COPPER, true);
  ball(p, x, -308, 1.8);
}

export function semperoper(p) {
  const c = SAND;
  // Stage house
  p.roof(-104, -132, 208, 25, 26, COPPER);
  p.wall(-104, 0, 208, 132, shade2(c, 0.9));
  p.row(-100, 200, 11, -104, 8, 15, { arch: true, lit: 0.5 });
  p.cornice(-106, -128, 212, c, 4);
  p.wall(-176, 0, 352, 62, shade2(c, 0.94));
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -174 : 134;
    p.row(x0, 40, 3, -34, 8, 19, { arch: true, lit: 0.7 }); p.row(x0, 40, 3, -6, 8, 19, { arch: true, lit: 0.7 });
    p.cornice(s < 0 ? -177 : 133, -59, 44, c, 3.5);
    p.rail(s < 0 ? -176 : 134, 42, -62, 6, c);
  }
  // Curved front: bays get narrower towards the edges
  const R = 132, n = 13;
  const at = (i) => R * Math.sin(((i / n) * 2 - 1) * 1.32) / Math.sin(1.32);
  p.wall(-R + 8, -90, R * 2 - 16, 24, c, true);
  for (let i = 1; i < n - 1; i++) { const a = at(i) * 0.93, b = at(i + 1) * 0.93, w = (b - a) * 0.36; p.win((a + b) / 2 - w / 2, -94, w, 12, { lit: 0.6 }); }
  p.cornice(-R + 6, -112, R * 2 - 12, c, 3);
  p.wall(-R, 0, R * 2, 92, c, true);
  for (const y of [0, -46]) {
    for (let i = 0; i < n; i++) {
      const a = at(i), b = at(i + 1), w = (b - a) * 0.52;
      p.win((a + b) / 2 - w / 2, y - 5, w, 31, { arch: true, lit: 1, glass: "#2d2a33" });
      const t = Math.max(1, (b - a) * 0.1);
      p.rect(a + t * 0.3, y - 42, t, 40, shade(c, 1.22)); p.rect(b - t * 1.3, y - 42, t, 40, shade(c, 0.82));
    }
    p.cornice(-R - 1, y - 42, R * 2 + 2, c, 4);
  }
  p.rail(-R, R * 2, -92, 5, c);
  // Entrance bay with the bronze panther quadriga
  p.wall(-25, 0, 50, 126, shade2(c, 1.08));
  p.pilasters(-20, 40, 1, -46, 38, 5, c); p.pilasters(-20, 40, 1, -4, 38, 5, c);
  p.win(-10, -5, 20, 33, { arch: true, lit: 1 }); p.win(-11, -50, 22, 62, { arch: true, lit: 1 });
  p.cornice(-27, -122, 54, c, 5);
  const B = "#4d6b5c", d = p.D;
  p.rect(-15, -132, 30, 5, shade(c, 1.1));
  d.fillStyle = B;
  for (const x of [-13, -5, 5, 13]) { d.beginPath(); d.ellipse(x, -138, 4.4, 2.5, x * 0.02, 0, 7); d.fill(); d.fillRect(x - 3, -138, 1.2, 6); d.fillRect(x + 2, -138, 1.2, 6); d.beginPath(); d.arc(x + Math.sign(x) * 4, -141, 1.9, 0, 7); d.fill(); }
  p.statue(-2.5, -138, 1.25, B); p.statue(3, -138, 1.05, B);
  for (const x of [-120, -98, -76, -54, 54, 76, 98, 120]) p.statue(x, -97, 1, c);
}

export function zwinger(p) {
  const c = SAND;
  p.wall(-190, 0, 380, 46, shade2(c, 0.95));
  p.pilasters(-190, 380, 24, -4, 36, 3, c);
  p.row(-190, 380, 24, -5, 9, 32, { arch: true, lit: 0.85 });
  p.cornice(-191, -43, 382, c, 3.5);
  p.rail(-190, 380, -46, 7, c);
  for (let i = 0; i <= 24; i++) if (Math.abs(i - 12) > 2) p.statue(-190 + (380 * i) / 24, -53, i % 2 ? 0.9 : 1.35, c);
  for (const s of [-1, 1]) { p.wall(s * 172 - 30, 0, 60, 74, c); p.row(s * 172 - 26, 52, 3, -8, 11, 34, { arch: true, lit: 0.9 }); p.row(s * 172 - 26, 52, 3, -51, 8, 14, { lit: 0.6 }); p.cornice(s * 172 - 31, -71, 62, c, 3.5); p.roof(s * 172 - 30, -74, 60, 20, 12, COPPER); p.statue(s * 172, -93, 1.2, c); }
  // Kronentor
  p.wall(-34, 0, 68, 78, c);
  p.win(-13, -2, 26, 58, { arch: true, lit: 1, glass: "#4b4656" });
  p.pilasters(-28, 56, 1, -4, 66, 7, c); p.pilasters(-18, 36, 1, -4, 66, 5, c);
  p.cornice(-37, -73, 74, c, 5);
  p.poly([[-33, -78], [-16, -90], [0, -84], [16, -90], [33, -78]], shade(c, 1.1));
  for (const x of [-32, -22, 22, 32]) p.statue(x, -78, 1.45, c);
  p.wall(-22, -78, 44, 44, c, true);
  p.win(-8, -82, 16, 36, { arch: true, lit: 1, glass: "#5d5a70" });
  for (const x of [-17, 17]) p.rect(x - 2, -120, 4, 40, shade(c, 1.2));
  p.cornice(-25, -119, 50, c, 4);
  for (const x of [-23, 23]) p.statue(x, -122, 1.1, c);
  p.turned(0, -122, [[24, 0], [28, 10], [27, 20], [19, 30], [10, 36], [8, 42]], "#53796d", true);
  const d = p.D;
  d.strokeStyle = GOLD; d.lineWidth = 1.5;
  for (const s of [-1, -0.45, 0.45, 1]) { d.beginPath(); d.moveTo(24 * s, -122); d.bezierCurveTo(32 * s, -138, 24 * s, -150, 8 * s, -162); d.stroke(); }
  p.rect(-25, -124, 50, 2.6, GOLD);
  // Four eagles carry the crown
  d.fillStyle = GOLD;
  for (const x of [-7, 7]) { d.beginPath(); d.moveTo(x, -164); d.quadraticCurveTo(x * 2.4, -176, x * 1.5, -180); d.quadraticCurveTo(x * 0.8, -174, x * 0.5, -164); d.fill(); }
  p.turned(0, -164, [[3, 0], [3, 14], [9, 16], [11, 22], [6, 27], [2, 29], [1, 36]], GOLD, true);
}

export function yenidze(p) {
  const c = "#cdb691", red = "#9c4a35";
  p.wall(-150, 0, 300, 104, c);
  for (let i = 0; i < 5; i++) p.rect(-150, -14 - i * 20, 300, 2.2, red);
  for (let j = 0; j < 5; j++) p.row(-146, 292, 21, -3 - j * 20, 7.4, 13, { lit: 0.42, arch: j === 4 });
  p.pilasters(-150, 300, 7, 0, 104, 3.4, c);
  p.cornice(-152, -101, 304, c, 4);
  for (let x = -148; x < 148; x += 7) p.rect(x, -110, 3.6, 6, shade(c, 1.12));
  for (const x of [-138, 138]) {
    p.wall(x - 13, 0, 26, 122, c); p.row(x - 9, 18, 2, -104, 5, 12, { arch: true, lit: 0.7 });
    p.cornice(x - 14, -119, 28, c, 3);
    p.turned(x, -122, [[11, 0], [13, 6], [9, 15], [3, 21], [0.8, 32]], red, true);
  }
  // Glass dome that glows from the inside
  p.wall(-46, -104, 92, 34, c); p.row(-42, 84, 7, -110, 7, 20, { arch: true, lit: 0.9 });
  p.cornice(-48, -135, 96, c, 4);
  p.turned(0, -138, [[38, 0], [43, 12], [42, 28], [31, 46], [14, 58], [5, 66], [1.4, 82]], "#7d8d77", true);
  const d = p.D, L = p.L;
  for (const [ctx, a] of [[d, 0.75], [L, 1]]) for (let i = 0; i < 9; i++) {
    const s = Math.sin(((i + 0.5) / 9 - 0.5) * 2.7);
    ctx.fillStyle = [`rgba(233,170,70,${a})`, `rgba(190,78,52,${a})`, `rgba(110,170,120,${a})`][i % 3];
    const w = 3.4 * Math.cos(Math.asin(s) * 0.9) + 0.6;
    ctx.beginPath(); ctx.moveTo(s * 39 - w, -142); ctx.bezierCurveTo(s * 46 - w, -160, s * 38 - w, -180, s * 14, -194); ctx.bezierCurveTo(s * 38 + w, -180, s * 46 + w, -160, s * 39 + w, -142); ctx.fill();
  }
  ball(p, 0, -218, 2.2);
  // The chimney, disguised as a minaret
  p.turned(92, -100, [[7.5, 0], [6, 82], [9, 84], [9, 89], [5.6, 90], [5.6, 104]], c);
  for (const y of [-120, -140, -160]) p.rect(85.6, y, 12.8, 3, red);
  p.turned(92, -204, [[7, 0], [8, 5], [4, 13], [0.8, 26]], red, true);
}

export function academy(p) {
  const c = "#c9b48c";
  p.roof(-170, -78, 340, 20, 16, SLATE, 10);
  p.wall(-170, 0, 340, 78, c);
  p.pilasters(-170, 340, 20, -30, 44, 3.4, c);
  p.row(-170, 340, 20, -36, 8.6, 29, { arch: true, lit: 0.55 });
  p.row(-170, 340, 20, -6, 7, 15, { lit: 0.35 });
  p.cornice(-171, -26, 342, c, 2.6); p.cornice(-171, -75, 342, c, 4);
  for (const x of [-140, 0, 140]) {
    p.wall(x - 28, 0, 56, 92, shade2(c, 1.06)); p.pilasters(x - 24, 48, 3, -30, 50, 4, c);
    p.row(x - 24, 48, 3, -36, 9, 33, { arch: true, lit: 0.8 }); p.row(x - 24, 48, 3, -6, 8, 16, { lit: 0.6 });
    p.cornice(x - 30, -88, 60, c, 4); p.poly([[x - 30, -92], [x, -108], [x + 30, -92]], shade(c, 1.12)); p.poly([[x - 21, -94], [x, -104], [x + 21, -94]], shade(c, 0.74));
    for (const s of [-28, 0, 28]) p.statue(x + s, s ? -92 : -107, 1.1, c);
  }
  // Locals call this pleated glass dome the lemon squeezer
  const x = 74;
  p.wall(x - 30, -78, 60, 36, c, true);
  for (const s of [-21, -8, 8, 21]) p.win(x + s - 3.6, -84, 7.2, 22, { arch: true, lit: 0.8 });
  p.cornice(x - 32, -111, 64, c, 4);
  p.turned(x, -114, [[30, 0], [31, 8], [27, 24], [17, 38], [6, 48], [4, 54]], "#8fa7ad", true);
  const d = p.D;
  for (let i = 0; i <= 12; i++) { const s = Math.sin((i / 12 - 0.5) * 3), e = Math.sin(((i + 0.55) / 12 - 0.5) * 3); d.fillStyle = i % 2 ? "rgba(235,246,248,.38)" : "rgba(38,58,70,.34)"; d.beginPath(); d.moveTo(x + s * 30, -114); d.quadraticCurveTo(x + s * 30, -144, x + s * 5, -162); d.quadraticCurveTo(x + e * 30, -144, x + e * 30, -114); d.fill(); }
  p.L.fillStyle = "rgba(190,225,225,.3)"; p.L.beginPath(); p.L.moveTo(x - 29, -114); p.L.quadraticCurveTo(x - 27, -148, x, -164); p.L.quadraticCurveTo(x + 27, -148, x + 29, -114); p.L.fill();
  p.statue(x, -167, 1.9, GOLD);
  d.fillStyle = GOLD; d.beginPath(); d.moveTo(x, -182); d.lineTo(x - 7, -188); d.lineTo(x - 2, -178); d.lineTo(x + 7, -188); d.fill();
}

export function staendehaus(p) {
  const c = "#bda47c";
  p.roof(-118, -88, 236, 30, 18, SLATE, 8);
  p.wall(-118, 0, 236, 88, c);
  p.row(-116, 232, 15, -62, 7, 18, { lit: 0.5 }); p.row(-116, 232, 15, -34, 8, 20, { arch: true, lit: 0.5 }); p.row(-116, 232, 15, -6, 8, 18, { arch: true, lit: 0.4 });
  p.cornice(-119, -28, 238, c, 2.6); p.cornice(-119, -85, 238, c, 4);
  p.wall(-34, 0, 68, 104, shade2(c, 1.06)); p.pilasters(-30, 60, 4, -32, 56, 4.5, c);
  p.row(-30, 60, 4, -40, 9, 34, { arch: true, lit: 0.85 }); p.row(-30, 60, 4, -5, 9, 20, { arch: true, lit: 0.7 });
  p.cornice(-36, -99, 72, c, 5); p.poly([[-36, -104], [0, -122], [36, -104]], shade(c, 1.12)); p.poly([[-26, -106], [0, -118], [26, -106]], shade(c, 0.76));
  const x = 84;
  p.wall(x - 16, -80, 32, 70, c); p.row(x - 12, 24, 2, -118, 6, 22, { arch: true, lit: 0.8 });
  p.cornice(x - 18, -146, 36, c, 4);
  p.turned(x, -150, [[16, 0], [14, 9], [8, 15], [7, 24], [8, 26], [3, 34]], COPPER, true);
  p.statue(x, -183, 1.7, GOLD);
}

export function secundogenitur(p) {
  p.roof(-66, -46, 132, 26, 12, COPPER, 5);
  p.wall(-66, 0, 132, 46, "#dcc79a");
  p.row(-64, 128, 9, -8, 8, 28, { arch: true, lit: 0.9 });
  p.cornice(-67, -43, 134, "#dcc79a", 3.5);
}

/** The ordinary town houses between the monuments. */
export function houses(w, seed, tall = 1) {
  return (p) => {
    let x = -w / 2;
    while (x < w / 2 - 20) {
      const hw = Math.min(38 + p.r() * 42, w / 2 - x), floors = 2 + (p.r() * 2.4 * tall | 0), h = 12 + floors * 17;
      const c = ["#d9c59b", "#cfae86", "#c9b8a0", "#d8b98f", "#b9a88e", "#cf9f7c"][p.r() * 6 | 0], roof = p.r() > 0.35 ? TILE : SLATE;
      const rh = 15 + p.r() * 11, n = Math.max(2, Math.round(hw / 13));
      if (p.r() > 0.4) p.rect(x + hw * (0.25 + p.r() * 0.4), -h - rh - 7, 5, 12, "#7d5442");
      p.roof(x - 1.5, -h, hw + 3, rh, 7 + p.r() * 5, roof, Math.max(1, Math.round(hw / 24)));
      p.wall(x, 0, hw, h, c);
      for (let f = 0; f < floors; f++) p.row(x + 2, hw - 4, n, -10 - f * 17 - 2, 5.4, 10.5, { lit: 0.42 });
      p.cornice(x, -h + 2, hw, c, 2.4);
      x += hw;
    }
  };
}

/** Quay below Brühl's Terrace: a long sandstone wall with blind arches, lime trees and lamps. */
export function quay(w) {
  return (p) => {
    const c = "#a8926f";
    for (let x = -w / 2 + 14; x < w / 2; x += 34 + p.r() * 22) if (p.r() > 0.3) p.tree(x, -24, 12 + p.r() * 7, p.r() > 0.35 ? "#66713f" : "#94713a");
    p.wall(-w / 2, 8, w, 32, c);
    const d = p.D;
    for (let y = -21; y < 8; y += 4.2) for (let x = -w / 2 + ((y * 7) % 6); x < w / 2; x += 9 + p.r() * 5) { d.fillStyle = `rgba(${p.r() > 0.5 ? "255,236,200" : "30,20,16"},${p.r() * 0.13})`; d.fillRect(x, y, 8, 3.7); }
    for (let x = -w / 2 + 22; x < w / 2; x += 44) { d.fillStyle = "rgba(24,18,20,.55)"; p.shape(d, x - 9, 8, 18, 19, true); }
    p.cornice(-w / 2 - 2, -23, w + 4, c, 2.6);
    p.rail(-w / 2, w, -25, 6, c);
    for (let x = -w / 2 + 44; x < w / 2; x += 88) { p.rect(x - 0.6, -44, 1.2, 19, "#23282d"); p.lamp(x, -45.5, 1.9, 0.9); }
  };
}

/** One of the historic paddle steamers. */
export function steamer(p) {
  const d = p.D, W = "#f1ede2";
  d.beginPath(); d.moveTo(-138, -13); d.quadraticCurveTo(-134, 0, -118, 3); d.lineTo(116, 3); d.quadraticCurveTo(136, -2, 146, -17); d.lineTo(118, -13); d.closePath();
  d.fillStyle = W; d.fill();
  p.rect(-124, -1, 244, 3.4, "#2f6b52");
  p.wall(-104, -12, 200, 13, W); p.row(-102, 196, 24, -14.5, 5, 7.5, { lit: 0.95 });
  p.rect(-112, -27, 218, 2.4, "#d9d2c0");
  p.rail(-110, 214, -27, 6, W);
  p.wall(-40, -27, 86, 12, W); p.row(-38, 82, 10, -29.5, 5, 7, { lit: 0.9 });
  p.rect(-96, -42, 186, 2.2, "#e8e2d2");
  for (let x = -94; x < 90; x += 15) p.rect(x, -40, 0.9, 14, "#8d8a80");
  p.turned(4, 2, [[25, 0], [25, 12], [21, 22], [12, 28], [0.5, 30]], W, true);
  d.strokeStyle = "#2f6b52"; d.lineWidth = 1.6;
  for (let i = 1; i < 6; i++) { const a = Math.PI * (i / 6); d.beginPath(); d.moveTo(4 + Math.cos(a) * 6, -4 - Math.sin(a) * 6); d.lineTo(4 + Math.cos(a) * 19, -4 - Math.sin(a) * 20); d.stroke(); }
  p.rect(-14, -72, 9, 32, p.side(-14, 9, "#2b2b2e", true)); p.rect(-14, -64, 9, 5, "#e2b33c");
  p.rect(100, -50, 1, 34, "#8d8a80"); p.rect(-122, -40, 1, 28, "#8d8a80");
  p.poly([[-122, -40], [-134, -38], [-122, -34]], "#e8c23a");
  for (let x = -86; x < 90; x += 22) p.lamp(x, -38.5, 0.9, 0.7);
}

// ---------------------------------------------------------------- Bridge and tram (closer, so drawn larger)

export const SPAN = 356;
/** Two arches of the Augustus Bridge with their pointed pier heads. */
export function bridge(p) {
  const d = p.D, c = "#a99270", W = SPAN * 2, H = 172;
  p.rect(-W / 2, -20, W, H + 20, c);
  // Ashlar: weathered blocks, some black with age
  for (let y = 6, j = 0; y < H; y += 10.5, j++) for (let x = -W / 2 - (j % 2) * 14; x < W / 2; ) {
    const w = 22 + p.r() * 16, v = p.r();
    d.fillStyle = v < 0.2 ? `rgba(42,32,28,${0.2 + p.r() * 0.26})` : v > 0.72 ? `rgba(255,232,190,${p.r() * 0.22})` : `rgba(60,44,34,${p.r() * 0.16})`;
    d.fillRect(x, y, w - 0.9, 9.6);
    d.fillStyle = "rgba(30,22,20,.32)"; d.fillRect(x, y + 9.5, w, 1); d.fillRect(x + w - 0.9, y, 0.9, 10);
    x += w;
  }
  for (const cx of [-SPAN / 2, SPAN / 2]) {
    const a = 146, b = 118, y0 = H - 14;
    // Wedge stones around the arch
    for (let i = 0; i < 37; i++) {
      const t0 = Math.PI * (1 + i / 37), t1 = Math.PI * (1 + (i + 1) / 37), q = (t, k) => [cx + Math.cos(t) * (a + k), y0 + Math.sin(t) * (b + k)];
      p.poly([q(t0, 0), q(t0, 19), q(t1, 19), q(t1, 0)], shade(c, 0.86 + p.r() * 0.34));
      d.strokeStyle = "rgba(35,25,22,.45)"; d.lineWidth = 0.8; d.stroke();
    }
    // Shaded vault, then the opening
    d.fillStyle = "#3d322b"; d.beginPath(); d.ellipse(cx, y0, a, b, 0, Math.PI, 0); d.rect(cx - a, y0, 2 * a, 20); d.fill();
    d.globalCompositeOperation = "destination-out";
    d.beginPath(); d.ellipse(cx + 9, y0 + 2, a - 9, b - 12, 0, Math.PI, 0); d.rect(cx - a + 18, y0 + 1, 2 * a - 18, 30); d.fill();
    d.globalCompositeOperation = "source-over";
    const g = d.createLinearGradient(cx - a, 0, cx - a + 40, 0);
    g.addColorStop(0, "rgba(255,190,110,.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
  }
  // Pier heads carry the round lookouts at street level
  for (const x of [-SPAN, 0, SPAN]) {
    p.wall(x - 33, H, 66, H - 44, c, true);
    for (let y = 48, j = 0; y < H; y += 10.5, j++) { d.fillStyle = "rgba(30,22,20,.36)"; d.fillRect(x - 33, y, 66, 1); for (let k = -1; k < 2; k++) d.fillRect(x + k * 20 + (j % 2) * 9 - 4, y - 10, 0.9, 10); if (p.r() > 0.5) { d.fillStyle = "rgba(30,24,22,.22)"; d.fillRect(x - 30 + p.r() * 36, y - 10, 22, 10); } }
    p.poly([[x - 33, 46], [x - 40, 22], [x + 40, 22], [x + 33, 46]], p.side(x - 40, 80, c, true));
    p.rect(x - 41, 16, 82, 7, p.side(x - 41, 82, "#c2ab86", true)); p.rect(x - 41, 23, 82, 2.5, "rgba(20,14,14,.45)");
    p.rect(x - 38, -20, 76, 36, p.side(x - 38, 76, c, true));
    p.rect(x - 36, H - 8, 72, 8, "#5f5745");
  }
  // Parapet
  for (let x = -W / 2; x < W / 2; x += 44.5) { p.rect(x, -14, 43, 17, `rgba(255,236,200,${0.05 + p.r() * 0.1})`); p.rect(x + 43, -16, 1.5, 20, "rgba(30,22,20,.4)"); }
  p.rect(-W / 2, 3, W, 4.5, shade(c, 1.2)); p.rect(-W / 2, 7.5, W, 3.5, "rgba(20,14,14,.42)");
  p.rect(-W / 2, -23, W, 5, shade(c, 1.32)); p.rect(-W / 2, -18, W, 2, "rgba(20,14,14,.42)");
  for (const x of [-SPAN, 0, SPAN]) { p.rect(x - 40, -24, 80, 6, p.side(x - 40, 80, "#cbb591", true)); p.rect(x - 39, -18, 78, 2, "rgba(20,14,14,.4)"); }
}
/** Lamp standard on every pier. */
export function lantern(p) {
  const I = "#262c31";
  p.turned(0, 0, [[7, 0], [6, 5], [3, 9], [2.3, 30], [3, 32], [1.7, 36], [1.5, 88], [3, 90], [1.2, 94]], I);
  for (const s of [-1, 1]) { p.D.strokeStyle = I; p.D.lineWidth = 1.7; p.D.beginPath(); p.D.moveTo(0, -78); p.D.quadraticCurveTo(s * 14, -76, s * 14, -87); p.D.stroke(); p.rect(s * 14 - 3.4, -89, 6.8, 2, I); p.lamp(s * 14, -94, 4.4, 0.85); p.rect(s * 14 - 2, -100.5, 4, 2, I); }
  p.lamp(0, -100, 5, 1); p.rect(-2.2, -107.5, 4.4, 2.5, I);
}

export const TRAM = 690;
export const DOORS = [92, 262, 398, 560];
/** Modern Dresden low-floor tram: three cars, big glass band, roof equipment. Front is on the right. */
export function tram(p) {
  const { D: d, L } = p, Y = "#f6b800", X = -TRAM / 2;
  const cars = [[0, 214], [224, 466], [476, TRAM]];
  const outline = (c, i) => {
    const [a, b] = cars[i].map((v) => v + X);
    c.beginPath();
    if (i === 0) { c.moveTo(b, -7); c.lineTo(b, -88); c.lineTo(a + 40, -88); c.bezierCurveTo(a + 20, -88, a + 14, -74, a + 7, -46); c.bezierCurveTo(a + 2, -30, a, -14, a + 5, -7); }
    else if (i === 2) { c.moveTo(a, -7); c.lineTo(a, -88); c.lineTo(b - 40, -88); c.bezierCurveTo(b - 20, -88, b - 14, -74, b - 7, -46); c.bezierCurveTo(b - 2, -30, b, -14, b - 5, -7); }
    else c.rect(a, -88, b - a, 81);
    c.closePath();
  };
  // Roof equipment
  for (const [a, w, h] of [[52, 58, 9], [120, 74, 7], [240, 66, 10], [386, 64, 10], [500, 78, 7], [590, 46, 9]]) {
    p.rect(X + a, -88 - h, w, h + 2, p.side(X + a, w, "#9aa1a4")); p.rect(X + a, -88 - h, w, 1.4, "#cfd4d5");
    for (let i = 5; i < w - 4; i += 5) p.rect(X + a + i, -85 - h, 2, h - 3, "rgba(20,24,28,.34)");
  }
  // Bellows
  for (const a of [212, 464]) { p.rect(X + a, -85, 14, 77, "#2b2e33"); for (let i = 1; i < 14; i += 2.6) p.rect(X + a + i, -85, 1, 77, "#51555c"); }
  for (let i = 0; i < 3; i++) {
    const [a, b] = cars[i].map((v) => v + X), w = b - a;
    d.save();
    outline(d, i);
    const g = d.createLinearGradient(0, -88, 0, -7);
    for (const [o, f] of [[0, 1.45], [0.06, 1.12], [0.16, 1], [0.62, 1], [0.7, 0.96], [0.86, 0.84], [1, 0.62]]) g.addColorStop(o, shade(Y, f));
    d.fillStyle = g; d.fill(); d.clip();
    p.rect(a, -89, w, 3, "#d8d6cd");
    // Window band
    const glass = d.createLinearGradient(0, -78, 0, -38);
    glass.addColorStop(0, "#55687a"); glass.addColorStop(0.35, "#2a3542"); glass.addColorStop(1, "#1a2029");
    p.rect(i ? a : a - 2, -78, i === 2 ? w + 2 : w, 41, glass);
    L.save(); outline(L, i); L.clip();
    const n = Math.round(w / 40);
    for (let k = 0; k < n; k++) {
      const wx = a + (k * w) / n + 2, ww = w / n - 4;
      const lg = L.createLinearGradient(0, -76, 0, -39);
      lg.addColorStop(0, "rgba(255,244,214,.95)"); lg.addColorStop(1, "rgba(255,212,140,.72)");
      L.fillStyle = lg; L.fillRect(wx, -76, ww, 37);
      // Passengers and seats
      const seat = (ctx, al) => { ctx.fillStyle = `rgba(24,28,36,${al})`; if (p.q > 0.42) { ctx.beginPath(); ctx.arc(wx + ww * 0.42, -57, 5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(wx + ww * 0.4, -41, 9, 11.5, 0, 0, 7); ctx.fill(); } ctx.fillRect(wx + ww * 0.72, -55, 3.4, 17); };
      p.q = p.r(); seat(L, 0.74); seat(d, 0.45);
      p.rect(wx + ww, -78, 4, 41, "rgba(12,15,20,.75)");
      d.fillStyle = "rgba(200,222,240,.17)"; d.beginPath(); d.moveTo(wx + ww * 0.35, -78); d.lineTo(wx + ww * 0.62, -78); d.lineTo(wx + ww * 0.3, -37); d.lineTo(wx + ww * 0.03, -37); d.fill();
    }
    L.restore();
    p.rect(a, -37, w, 1.3, "rgba(255,240,190,.6)"); p.rect(a, -79.4, w, 1.3, "rgba(90,60,0,.5)");
    p.rect(a, -13, w, 7, "#3a3d42"); p.rect(a, -14.4, w, 1.4, "rgba(80,50,0,.5)");
    for (let k = 1; k < 4; k++) p.rect(a + (w * k) / 4, -36, 0.8, 23, "rgba(100,68,0,.4)");
    d.restore();
  }
  // Cabs: one dark wraparound windscreen at each end
  for (const s of [-1, 1]) {
    d.save(); d.scale(s, 1); L.save(); L.scale(s, 1);
    const e = TRAM / 2;
    d.beginPath(); d.moveTo(e - 58, -78); d.lineTo(e - 27, -78); d.bezierCurveTo(e - 18, -70, e - 13, -56, e - 8, -37); d.lineTo(e - 52, -37); d.closePath();
    const g = d.createLinearGradient(e - 60, -80, e, -37); g.addColorStop(0, "#5d7182"); g.addColorStop(0.45, "#202a35"); g.addColorStop(1, "#11161d");
    d.fillStyle = g; d.fill();
    d.fillStyle = "rgba(215,232,245,.3)"; d.beginPath(); d.moveTo(e - 34, -78); d.lineTo(e - 27, -78); d.bezierCurveTo(e - 19, -70, e - 14, -56, e - 9, -39); d.lineTo(e - 15, -39); d.closePath(); d.fill();
    L.globalCompositeOperation = "destination-out"; L.beginPath(); L.moveTo(e - 58, -80); L.lineTo(e - 20, -80); L.lineTo(e, -34); L.lineTo(e - 52, -34); L.fill(); L.globalCompositeOperation = "source-over";
    if (s > 0) { d.fillStyle = "#0c1016"; d.beginPath(); d.arc(e - 36, -58, 5.5, 0, 7); d.fill(); d.beginPath(); d.ellipse(e - 38, -40, 10, 12, 0, Math.PI, 0); d.fill(); }
    d.fillStyle = s > 0 ? "#fff8e0" : "#b52a1c"; d.beginPath(); d.ellipse(e - 6, -27, 3, 5, -0.2, 0, 7); d.fill();
    const h = L.createRadialGradient(e - 5, -27, 0, e - 5, -27, 30); h.addColorStop(0, s > 0 ? "rgba(255,250,225,1)" : "rgba(255,60,40,1)"); h.addColorStop(0.2, s > 0 ? "rgba(255,240,190,.6)" : "rgba(255,50,30,.4)"); h.addColorStop(1, "rgba(255,200,120,0)");
    L.fillStyle = h; L.fillRect(e - 36, -58, 64, 62);
    d.restore(); L.restore();
  }
}
export function pantograph(p) {
  const d = p.D; d.strokeStyle = "#4b5258"; d.lineWidth = 2; d.lineJoin = "round";
  d.beginPath(); d.moveTo(-18, 0); d.lineTo(16, -17); d.lineTo(-6, -37); d.stroke();
  d.lineWidth = 2.6; d.beginPath(); d.moveTo(-18, -36); d.quadraticCurveTo(-6, -40, 8, -36); d.stroke();
  p.rect(-24, -3, 34, 4, "#7d858a");
}
/** Somebody waiting for the tram, on a coat-and-scarf evening. */
export function person(coat, scarf, bag) {
  return (p) => {
    const d = p.D;
    d.fillStyle = "#23262e"; d.fillRect(-4.2, -20, 3.6, 20); d.fillRect(0.7, -20, 3.6, 20);
    d.fillStyle = p.side(-7, 14, coat); d.beginPath(); d.moveTo(-5.6, -36); d.quadraticCurveTo(0, -40, 5.6, -36); d.lineTo(7, -15); d.lineTo(-7, -15); d.closePath(); d.fill();
    d.fillStyle = "#c99a78"; d.beginPath(); d.arc(0, -42, 4, 0, 7); d.fill();
    d.fillStyle = "#3a2a22"; d.beginPath(); d.arc(0, -43.2, 4.2, Math.PI * 0.95, 0.1); d.fill();
    p.rect(-4, -39, 8, 3, scarf);
    if (bag) p.rect(5, -26, 7, 10, "#5c3d2a");
  };
}
