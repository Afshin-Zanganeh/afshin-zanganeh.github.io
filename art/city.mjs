import { P, G, R, n, range, spread, rnd, arch, wall, round, ledge, joints, rail, wins, pil, gable, roof, dormer, statue, statues, turned, orb, lantern, tree, lamp, person } from "./draw.mjs";
const both = (f) => f(-1) + f(1);

/** Dark old stones reused in the rebuilt church. */
const oldStones = (x, y, w, h, k, seed, half) => { const r = rnd(seed); let d = ""; for (let i = 0; i < k; i++) { const b = y + Math.floor((r() * h) / 4.5) * 4.5, q = half ? half(b) : w / 2, a = x + w / 2 - q + r() * (2 * q - 7); d += `M${n(a)} ${n(b)}h${n(4 + r() * 5)}v3.700h${n(-4 - r() * 3)}z`; } return P("old", d); };
export const frauenkirche = () => {
  let s = "";
  // Drum and stone bell
  s += round(-60, 100, 120, 26) + wins(spread(-52, 52, 7), 103, 7, 15, { a: 1 }) + ledge(-60, 126, 120, 3);
  s += turned([[63, 129], [56, 140], [52, 156], [51, 176], [48, 198], [41, 219], [30, 236], [20, 246]], "w2", 14, "fine") + oldStones(-60, 136, 120, 96, 26, 19, (y) => 50 - Math.max(0, y - 176) * 0.38);
  s += range(5).map((i) => { const a = (i - 2) * 0.52, x = 53 * Math.sin(a), w = 8 * Math.cos(a); return arch("hi", x, 146, w + 3, 17) + arch("ln", x, 146, w + 3, 17) + arch("g", x, 147, w, 13); }).join("");
  s += range(4).map((i) => { const a = (i - 1.5) * 0.55, x = 44 * Math.sin(a), w = 5 * Math.cos(a); return arch("hi", x, 200, w + 2, 10) + arch("g", x, 201, w, 7); }).join("");
  s += ledge(-22, 246, 44, 3, 3) + rail(-23, 249, 46, 6, 4) + G(0, 252, lantern(0, 25, 40, 3)) + turned([[15, 294], [13, 302], [8, 309], [6, 316], [6, 322], [3, 328], [1, 334]], "r", 5) + orb(333, 3, 18);
  // Corner stair towers
  s += both((k) => G(k * 66, 0, wall(-17, 88, 34, 52) + pil([-14, 14], 92, 4, 46) + wins([0], 97, 9, 30, { a: 1, p: "r" }) + ledge(-17, 140, 34, 4, 3) + turned([[19, 144], [16, 150], [14, 160], [9, 170], [7, 174]], "w2", 5, "fine") + G(0, 174, lantern(0, 13, 19, 3)) + turned([[8, 195], [7, 200], [3, 206], [1, 212]], "r", 4) + orb(211, 1.8, 8)));
  // Body: side bays, then the projecting centre
  s += wall(-86, 0, 172, 98) + joints(-86, 0, 172, 14, 4.5) + oldStones(-86, 0, 172, 90, 46, 7) + ledge(-86, 14, 172, 2);
  s += pil([-83, -61, -39, 39, 61, 83], 16, 5, 76);
  s += wins([-72, -50, 50, 72], 22, 10, 26, { a: 1, p: "t" }) + wins([-72, -50, 50, 72], 62, 9, 22, { a: 1, p: "r" });
  s += ledge(-86, 92, 172, 5, 4) + rail(-86, 97, 172, 6, 10);
  s += wall(-33, 0, 66, 110, "hi") + joints(-33, 0, 66, 14, 4.5) + ledge(-33, 14, 66, 2) + pil([-30, -21, 21, 30], 16, 5, 78);
  s += arch("hi", 0, 0, 25, 40) + arch("ln", 0, 0, 25, 40) + arch("g2", 0, 0, 14, 28) + wins([0], 47, 17, 42, { a: 1, bars: 5 }) + ledge(-33, 94, 66, 5, 4);
  s += P("hi", "M-37 99h74q-6 5-13 7q-8 16-24 17q-16-1-24-17q-7-2-13-7z") + P("ln", "M-37 99h74q-6 5-13 7q-8 16-24 17q-16-1-24-17q-7-2-13-7z") + `<ellipse class="g" cx="0" cy="109" rx="6.500" ry="7.500"/>` + both((k) => statue(k * 34, 100, 12));
  return s;
};

export const hofkirche = () => {
  let s = "";
  // Nave: high clerestory behind, lower aisle in front, saints on both balustrades
  s += wall(6, 60, 206, 52) + pil(spread(24, 212, 9).map((x) => x - 10), 62, 4, 46) + wins(spread(24, 212, 9), 70, 9, 26, { a: 1, p: "r" }) + ledge(6, 110, 206, 4, 3) + rail(6, 114, 206, 6, 9) + statues(spread(24, 212, 9).map((x) => x - 10), 120, 14);
  s += roof(20, 114, 184, 15, 10).replace(/$/, "") + rail(6, 114, 206, 6, 9) + statues(spread(24, 212, 9).map((x) => x - 10), 120, 14);
  s += wall(6, 0, 226, 62) + joints(6, 0, 226, 10, 3.4) + pil(spread(22, 232, 10).map((x) => x - 10.5).concat(229), 10, 5, 46) + wins(spread(22, 232, 10), 17, 10, 30, { a: 1, p: "t" }) + ledge(6, 56, 226, 5, 4) + rail(6, 61, 226, 6, 10) + statues(spread(22, 232, 10).map((x) => x - 10.5).concat(229), 67, 15);
  // Openwork tower
  s += wall(-30, 0, 60, 122) + joints(-30, 0, 60, 12, 4) + pil([-26, -17, 17, 26], 12, 5, 46) + arch("hi", 0, 0, 24, 42) + arch("ln", 0, 0, 24, 42) + arch("g2", 0, 0, 15, 32) + ledge(-30, 58, 60, 5, 4) + pil([-26, -17, 17, 26], 63, 5, 48) + wins([0], 70, 15, 30, { a: 1, p: "t" }) + ledge(-30, 112, 60, 5, 5) + rail(-31, 117, 62, 6, 2) + statues([-27, 27], 123, 15);
  s += round(-23, 121, 46, 58) + arch("g2", 0, 126, 16, 44) + both((k) => arch("g2", k * 16, 126, 5, 40)) + pil([-21, -11, 11, 21], 123, 4.5, 52) + ledge(-23, 177, 46, 5, 4) + rail(-25, 182, 50, 5, 2) + statues([-21, 21], 187, 11);
  s += round(-17, 186, 34, 48) + arch("g2", 0, 190, 12, 36) + both((k) => arch("g2", k * 11.5, 190, 4, 32)) + pil([-15.500, -8, 8, 15.500], 187, 3.6, 42) + ledge(-17, 231, 34, 5, 3) + `<circle class="hi" cx="0" cy="238" r="6"/><circle class="ln" cx="0" cy="238" r="6"/><circle class="g" cx="0" cy="238" r="4.300"/><path class="aul" d="M0 238v3M0 238h2.500"/>`;
  s += turned([[18, 236], [19, 244], [15, 254], [9, 261], [7.5, 266]], "r", 7) + `<circle class="hi" cx="0" cy="243" r="6"/><circle class="g" cx="0" cy="243" r="4.300"/>` + G(0, 266, lantern(0, 13, 24, 3)) + turned([[8, 292], [8.500, 298], [5, 306], [2.500, 314], [1, 326]], "r", 5) + orb(324, 2.200, 13);
  return s;
};

export const semperoper = () => {
  let s = "";
  s += wall(-78, 90, 156, 62) + pil(spread(-78, 78, 9), 92, 3.500, 52) + wins(spread(-70, 70, 8), 106, 8, 24, { a: 1 }) + ledge(-78, 148, 156, 4, 3) + gable(0, 152, 158, 25, "r") + both((k) => statues([k * 76], 153, 12)) + statues([0], 178, 12);
  s += round(-116, 88, 232, 38) + pil(spread(-116, 116, 15), 90, 3, 30) + wins(spread(-108, 108, 14), 96, 7, 17, { a: 1 }) + ledge(-116, 120, 232, 4, 3) + rail(-116, 124, 232, 6, 14);
  s += round(-152, 0, 304, 90);
  const c = spread(-148, 148, 17), e = c.concat(c.at(-1) + 17.4).map((x) => x - 8.7);
  s += joints(-152, 0, 304, 40, 4) + wins(c, 3, 10, 27, { a: 1, t: 2, lit: 0.8 }) + ledge(-152, 40, 304, 4, 3);
  s += e.map((x) => pil([x - 1.8, x + 1.8], 45, 2.8, 34)).join("") + wins(c, 47, 9, 24, { a: 1, t: 1.4, lit: 0.8 }) + ledge(-152, 78, 304, 5, 4) + rail(-152, 83, 304, 6, 17) + statues(e.filter((_, i) => i % 2 === 0), 89, 10);
  // Exedra with the panther chariot
  s += wall(-27, 0, 54, 118, "hi") + joints(-27, 0, 54, 40, 4) + arch("g2", 0, 0, 20, 32) + ledge(-27, 40, 54, 4, 3) + pil([-23, -16, 16, 23], 45, 4, 58) + arch("w2", 0, 46, 25, 60) + arch("ln", 0, 46, 25, 60) + wins([0], 48, 10, 26, { a: 1, lit: 1 }) + range(7).map((i) => { const a = (Math.PI * (i + 1)) / 8; return P("fine", `M0 94L${n(12 * Math.cos(a))} ${n(94 + 12 * Math.sin(a))}`); }).join("") + ledge(-27, 104, 54, 6, 4) + wall(-22, 110, 44, 8, "hi") + ledge(-22, 118, 44, 2);
  s += P("st", "M-20 120l1 9q1 6 6 6l3-1-2-3-1-11zM-10 120l1 10q1 6 6 6l3-1-2-4-1-11zM2 120l1 10q1 6 6 6l3-1-2-4-1-11zM12 120l1 9q1 6 6 6l3-1-2-3-1-11z") + G(0, 131, statue(-3, 0, 16) + statue(4, 0, 14));
  return s;
};

export const schloss = () => {
  let s = "";
  // Renaissance wings with scrolled gables
  const scroll = (x, y, w, h) => { const q = `M${n(x - w / 2)} ${y}h${w}q0 ${n(h * 0.16)} ${n(-w * 0.14)} ${n(h * 0.2)}v${n(h * 0.14)}q${n(-w * 0.12)} ${n(h * 0.03)} ${n(-w * 0.13)} ${n(h * 0.18)}v${n(h * 0.14)}q${n(-w * 0.12)} ${n(h * 0.04)} ${n(-w * 0.23)} ${n(h * 0.3)}q${n(-w * 0.11)} ${n(-h * 0.26)} ${n(-w * 0.23)} ${n(-h * 0.3)}v${n(-h * 0.14)}q${n(-w * 0.01)} ${n(-h * 0.15)} ${n(-w * 0.13)} ${n(-h * 0.18)}v${n(-h * 0.14)}q${n(-w * 0.14)} ${n(-h * 0.04)} ${n(-w * 0.14)} ${n(-h * 0.2)}z`; return P("hi", q) + P("side", q) + P("ln", q) + wins([x - w * 0.16, x + w * 0.16], y + h * 0.06, 6, 11, { p: "f" }) + wins([x], y + h * 0.45, 6, 9) + ledge(x - w * 0.36, y + h * 0.36, w * 0.72, 1.6, 1) + statue(x, y + h * 0.95, 9); };
  s += roof(-160, 84, 140, 34, 8) + spread(-150, -30, 7).map((x) => dormer(x, 90, 8, 10)).join("");
  s += wall(-160, 0, 144, 84) + joints(-160, 0, 144, 16, 4) + wins(spread(-156, -20, 12), 24, 6.500, 15, { p: "f" }) + wins(spread(-156, -20, 12), 54, 6.500, 16, { p: "t" }) + wins(spread(-156, -20, 12), 6, 5, 7, { a: 1 }) + ledge(-160, 46, 144, 2.500) + ledge(-160, 82, 144, 4, 3) + scroll(-134, 86, 48, 52) + scroll(-66, 86, 48, 52);
  // Hausmannsturm
  s += wall(-22, 0, 44, 196) + joints(-22, 0, 44, 60, 4.500) + pil([-20, 20], 60, 3, 130) + wins([-7, 7], 70, 5, 12, { a: 1 }) + wins([-7, 7], 104, 5, 12, { a: 1 }) + wins([-7, 7], 138, 5, 12, { a: 1 }) + wins([0], 168, 7, 14, { a: 1, p: "r" }) + ledge(-22, 60, 44, 3) + ledge(-22, 128, 44, 3) + ledge(-22, 192, 44, 5, 5) + rail(-27, 197, 54, 7, 6);
  s += round(-17, 197, 34, 54) + `<circle class="hi" cx="0" cy="233" r="9"/><circle class="ln" cx="0" cy="233" r="9"/><circle class="l" cx="0" cy="233" r="7"/><path class="mul" d="M0 233v5M0 233h-4"/>` + wins([-9, 0, 9], 203, 4.500, 14, { a: 1 }) + ledge(-17, 249, 34, 4, 3);
  s += turned([[20, 253], [19, 262], [13, 272], [9, 280], [8, 286]], "r", 7) + G(0, 286, lantern(0, 14, 22, 3)) + turned([[9, 310], [9, 316], [5, 324], [4, 330]], "r", 5) + G(0, 330, lantern(0, 7, 12, 2)) + turned([[5, 343], [4, 349], [1.500, 362], [0.700, 388]], "r", 4) + orb(386, 2, 10);
  return s;
};

export const academy = () => {
  let s = "";
  s += roof(-138, 70, 276, 12, 8);
  s += wall(-140, 0, 280, 70) + joints(-140, 0, 280, 22, 4) + wins(spread(-134, 134, 22), 5, 6, 11) + ledge(-140, 22, 280, 3) + pil(spread(-140, 140, 23), 25, 3.200, 38) + wins(spread(-134, 134, 22), 30, 6.500, 24, { a: 1, p: "f" }) + ledge(-140, 64, 280, 5, 3) + rail(-140, 69, 280, 5, 22);
  s += both((k) => wall(k * 118 - 24, 0, 48, 84, "hi") + joints(k * 118 - 24, 0, 48, 22, 4) + pil([-20, -8, 8, 20].map((x) => x + k * 118), 25, 4, 46) + wins([k * 118], 30, 9, 30, { a: 1, p: "r" }) + wins([-14, 14].map((x) => x + k * 118), 30, 5, 22, { p: "f" }) + ledge(k * 118 - 24, 72, 48, 5, 3) + gable(k * 118, 77, 48, 14, "hi") + statues([k * 118], 92, 13));
  // The pleated glass dome everyone calls the lemon squeezer
  s += round(-34, 70, 68, 26) + wins(spread(-31, 31, 6), 75, 6, 14, { a: 1 }) + ledge(-34, 95, 68, 4, 3);
  const z = range(15).map((i) => 35 * Math.sin((i / 14 - 0.5) * Math.PI)); let f = "";
  for (let i = 0; i < 14; i++) f += P(i % 2 ? "d1" : "d2", `M${n(z[i])} 99Q${n(z[i] * 1.02)} 142 0 156Q${n(z[i + 1] * 1.02)} 142 ${n(z[i + 1])} 99z`);
  s += f + P("ln", "M-35 99Q-35.700 142 0 156Q35.700 142 35 99z") + wall(-4, 153, 8, 7, "hi") + `<g class="gold">${statue(0, 160, 24)}</g>` + P("aul", "M2 178l9 5M-3 176l-7 7");
  s += wall(-40, 0, 80, 72, "hi") + joints(-40, 0, 80, 22, 4) + arch("g2", 0, 0, 13, 20) + pil([-35, -24, -12, 12, 24, 35], 25, 5, 40) + wins([-18, 0, 18], 30, 8, 28, { a: 1, lit: 1 }) + ledge(-40, 66, 80, 5, 4) + gable(0, 71, 82, 20, "hi") + statues([-38, 38], 72, 13);
  return s;
};

export const staendehaus = () => {
  let s = roof(-80, 84, 160, 28, 14) + spread(-66, 66, 8).filter((x) => Math.abs(x) > 24).map((x) => dormer(x, 88, 9, 11)).join("");
  s += wall(-84, 0, 168, 84) + joints(-84, 0, 168, 26, 4) + wins(spread(-78, 78, 13), 6, 7, 14, { a: 1 }) + ledge(-84, 26, 168, 3) + pil(spread(-84, 84, 14), 29, 3.600, 48) + wins(spread(-78, 78, 13), 33, 6.500, 17, { p: "t" }) + wins(spread(-78, 78, 13), 59, 6, 11, { p: "f" }) + ledge(-84, 78, 168, 5, 4) + rail(-84, 83, 168, 5, 12);
  s += wall(-22, 78, 44, 76, "hi") + pil([-19, 19], 84, 5, 62) + wins([-8, 8], 92, 7, 26, { a: 1 }) + wins([0], 126, 12, 16, { a: 1, p: "r" }) + ledge(-22, 148, 44, 5, 4) + rail(-23, 153, 46, 6, 2) + statues([-22, 22], 159, 11) + round(-14, 153, 28, 22) + wins([-7, 0, 7], 157, 4, 12, { a: 1 }) + ledge(-14, 174, 28, 3) + turned([[16, 177], [15, 186], [9, 196], [6, 201]], "r", 6) + G(0, 201, lantern(0, 9, 10, 2)) + turned([[5, 213], [3, 218], [1, 224]], "r", 3) + `<g class="gold">${statue(0, 223, 18)}</g>`;
  s += gable(0, 88, 60, 14, "hi");
  return s;
};

export const yenidze = () => {
  let s = "";
  const band = (y) => { let d = ""; for (let x = -116; x < 116; x += 8) d += `M${x} ${y}h4v3h-4z`; return P("r2", d); };
  s += both((k) => G(k * 60, 104, round(-9, 0, 18, 18) + wins([-4, 4], 3, 3.500, 11, { a: 1 }) + ledge(-9, 18, 18, 2) + turned([[9, 20], [12, 28], [10, 37], [4, 44], [1, 54]], "r", 6) + orb(53, 1.300, 0.1)));
  // Chimney dressed as a minaret
  s += G(96, 98, round(-6, 0, 12, 92) + range(5).map((i) => R("r2", -6, 8 + i * 17, 12, 4)).join("") + ledge(-6, 66, 12, 4, 4) + rail(-10, 70, 20, 5) + ledge(-6, 92, 12, 3, 3) + turned([[6, 95], [8.500, 101], [6, 109], [1, 124]], "r", 5) + orb(123, 1.200, 0.1));
  s += wall(-116, 0, 232, 104) + band(24) + band(50) + band(76) + wins(spread(-110, 110, 19), 4, 7, 17, { a: 1 }) + wins(spread(-110, 110, 19), 30, 7, 16) + wins(spread(-110, 110, 19), 56, 7, 16) + wins(spread(-110, 110, 19), 82, 7, 16, { a: 1 }) + ledge(-116, 102, 232, 4, 3) + rail(-116, 106, 232, 6, 19);
  s += both((k) => wall(k * 108 - 14, 0, 28, 122, "hi") + range(6).map((i) => R("r2", k * 108 - 14, 10 + i * 18, 28, 4)).join("") + wins([k * 108], 60, 9, 34, { a: 1 }) + ledge(k * 108 - 14, 120, 28, 4, 3) + G(k * 108, 124, turned([[10, 0], [12, 8], [8, 18], [1, 30]], "r", 6) + orb(29, 1.200, 0.1)));
  s += round(-34, 104, 68, 40) + pil(spread(-34, 34, 8), 108, 2.500, 30) + wins(spread(-30, 30, 7), 110, 5, 22, { a: 1, lit: 1 }) + ledge(-34, 142, 68, 4, 4);
  const o = [[30, 146], [37, 162], [38, 182], [31, 202], [18, 218], [7, 228], [2, 246]]; s += turned(o, "r", 0);
  for (let i = 0; i < 12; i += 2) { const a = Math.cos((Math.PI * i) / 12), b = Math.cos((Math.PI * (i + 1)) / 12), ln = (k, q) => q.map(([x, y]) => `${n(x * k)} ${n(y)}`).join("L"); s += P("l", `M${ln(a, o)}L${ln(b, [...o].reverse())}z`); }
  s += turned(o, "none", 12) + orb(245, 2, 0.1);
  return s;
};

export const kronentor = () => {
  let s = "";
  // Long gallery of the Zwinger with the Crown Gate in the middle
  s += both((k) => { const a = k < 0 ? -230 : 30, xs = spread(a, a + 200, 11); return wall(a, 0, 200, 58) + pil(spread(a, a + 200, 12), 0, 3.600, 50) + wins(xs, 2, 11, 40, { a: 1, t: 1.600, bars: 4, lit: 0.7 }) + ledge(a, 50, 200, 5, 3) + rail(a, 55, 200, 7, 11) + spread(a, a + 200, 12).map((x, i) => (i % 2 ? statues([x], 62, 11) : P("hi", `M${n(x - 3)} 62h6l-1 3q3 5-2 8q-5-3-2-8z`))).join(""); });
  s += wall(-34, 0, 68, 74, "hi") + pil([-30, -21, 21, 30], 4, 5, 62) + arch("w2", 0, 0, 30, 56) + arch("ln", 0, 0, 30, 56) + arch("g2", 0, 0, 22, 48) + both((k) => statue(k * 25.500, 22, 16)) + ledge(-34, 68, 68, 6, 4) + both((k) => gable(k * 25, 74, 20, 8, "hi")) + statues([-34, 34], 76, 14);
  s += wall(-23, 74, 46, 56, "hi") + pil([-20, -13, 13, 20], 78, 4, 44) + arch("w2", 0, 76, 22, 44) + arch("ln", 0, 76, 22, 44) + arch("g2", 0, 76, 16, 38) + ledge(-23, 122, 46, 6, 4) + statues([-23, 23], 128, 14) + P("hi", "M-16 128h32q-4 9-16 11q-12-2-16-11z") + P("ln", "M-16 128h32q-4 9-16 11q-12-2-16-11z");
  s += turned([[25, 130], [27, 142], [26, 156], [19, 168], [12, 175], [11, 180]], "r", 12, "aul2") + range(5).map((i) => `<circle class="au" cx="${n(26 * Math.sin((i - 2) * 0.62))}" cy="137" r="1.700"/>`).join("") + G(0, 180, lantern(0, 16, 14, 3)) + turned([[10, 196], [12, 203], [9, 210], [6, 213]], "r", 6);
  s += `<g class="gold">${P("st", "M-11 213h22v4h-22zM-11 217l-3 12 7-6 3 9 4-9 4 9 3-9 7 6-3-12z")}</g>` + orb(230, 2, 7);
  return s;
};

/** Row of town houses with mansard roofs. */
export const houses = (w, s, o = {}) => {
  const r = rnd(s * 131 + 7); let x = 0, out = "";
  while (x < w) {
    const k = 3 + Math.floor(r() * 3), b = k * (13 + r() * 3) + 8, f = (o.floors ?? 3) + Math.floor(r() * 2), fh = 17 + r() * 3, h = f * fh + 8, xs = spread(x + 3, x + b - 3, k), rf = 18 + r() * 12;
    out += wall(x + b * 0.36, h + 2, 7, rf + 9, "r2") + ledge(x + b * 0.36, h + rf + 10, 7, 2, 1) + wall(x + b * 0.62, h + 2, 6, rf + 6, "r2") + ledge(x + b * 0.62, h + rf + 7, 6, 2, 1);
    out += roof(x, h, b, rf, rf * 0.3, r() > 0.45 ? "r" : "r2") + xs.filter((_, i) => k < 4 || i % 2 === 0).map((q) => dormer(q, h + 4, 7.500, 10)).join("");
    out += wall(x, 0, b, h, ["w", "w2", "h3", "h4", "hi"][Math.floor(r() * 5)]) + joints(x, 0, b, fh, 3.600) + ledge(x, fh, b, 2, 0.5);
    for (let i = 0; i < f; i++) out += wins(xs, i * fh + (i ? 5 : 3), i ? 6.200 : 7.500, i ? 10.500 : 12, { a: !i, p: i === 1 ? (r() > 0.5 ? "t" : "f") : "" });
    out += ledge(x, h - 2, b, 3, 1.200); x += b;
  }
  return out;
};

/** Augustus Bridge: broad arches between round piers. x0 is the first pier. */
export const bridge = (spans, L = 170) => {
  let s = ""; const w = spans * L, top = 74;
  let d = `M-30 ${top}V-6H0`, v = "", edge = "";
  for (const i of range(spans)) { const a = i * L + 22, b = (i + 1) * L - 22, m = (a + b) / 2, q = (b - a) / 2; d += `H${a}V8A${q} 44 0 0 0 ${b} 8V-6`; edge += `M${a} 8A${q} 44 0 0 0 ${b} 8`; v += P("vault", `M${a} -6V8A${q} 44 0 0 0 ${b} 8V-6H${b - 9}V6A${q - 9} 38 0 0 1 ${a + 9} 6V-6z`); const N = 19; for (let k = 1; k < N; k++) { const t = Math.PI - (Math.PI * k) / N, x = m + q * Math.cos(t), y = 8 + 44 * Math.sin(t); edge += `M${n(x)} ${n(y)}L${n(m + (q + 8) * Math.cos(t))} ${n(8 + 52 * Math.sin(t))}`; } edge += `M${a - 8} 8A${q + 8} 52 0 0 0 ${b + 8} 8`; }
  d += `H${w + 30}V${top}z`;
  s += v + P("qw", d) + P("bshade", d);
  let j = "", c = rnd(5); for (let y = 12; y < top; y += 7.500) for (let x = -30 + (y % 2) * 9; x < w + 30; x += 18 + c() * 12) { const i = Math.floor(x / L), m = (i + 0.5) * L, q = L / 2 - 14, inside = Math.abs(x - m) < q && ((x - m) / q) ** 2 + ((y - 8) / 52) ** 2 < 1.02; if (!inside) j += `M${n(x)} ${n(y)}h${n(8 + c() * 9)}`; }
  s += P("fine", j) + P("ln", edge) + ledge(-30, top, w + 60, 4, 0);
  for (const i of range(spans + 1)) { const x = i * L; s += round(x - 21, -10, 42, 20) + round(x - 17, 8, 34, top - 8) + joints(x - 17, 10, 34, top - 14, 7.500) + ledge(x - 17, top - 8, 34, 4, 3) + ledge(x - 21, 8, 42, 3); }
  s += R("hi", -30, top + 4, w + 60, 11) + P("ln", `M-30 ${top + 15}h${w + 60}`) + P("fine", range(Math.floor((w + 60) / 17)).map((i) => `M${-30 + i * 17} ${top + 4}v11`).join("")) + R("hi", -30, top + 15, w + 60, 2.500);
  for (const i of range(spans + 1)) s += round(i * L - 19, top + 2, 38, 15) + ledge(i * L - 19, top + 16, 38, 2.500, 1.500);
  return s;
};

/** Low-floor tram, five sections, facing right. 45 m long. */
export const tram = () => {
  const M = [[0, 40], [44, 27], [75, 36], [115, 27], [146, 40]], H = 15.5; let s = "";
  s += P("ik", "M4 1.500h178v1.800H4z");
  for (const [i, [x, w]] of M.entries()) {
    const f = i === 0, e = i === 4, body = f ? `M${x + 1.500} 2.200H${x + w}V${H}H${x + 8}Q${x + 3.500} ${H} ${x + 1.800} 8.500Q${x + 0.500} 4 ${x + 1.500} 2.200z` : e ? `M${x} 2.200H${x + w - 1.500}Q${x + w - 0.500} 4 ${x + w - 1.800} 8.500Q${x + w - 3.500} ${H} ${x + w - 8} ${H}H${x}z` : `M${x} 2.200h${w}V${H}h${-w}z`;
    s += P("ty", body) + P("tsh", body) + R("trf", x + (f ? 8 : 1), H, w - (f || e ? 9 : 2), 1.500) + R("trf", x + w * 0.3, H + 1.500, w * 0.42, 1.700);
    const g = f ? `M${x + 2.600} 8Q${x + 4.200} 13.700 ${x + 8} 13.700H${x + w - 1}V6.500H${x + 3}z` : e ? `M${x + 1} 13.700H${x + w - 8}Q${x + w - 4.200} 13.700 ${x + w - 2.600} 8L${x + w - 3} 6.500H${x + 1}z` : `M${x + 1} 6.500h${w - 2}v7.200h${-(w - 2)}z`;
    s += P("tg", g);
    const a = x + (f ? 9 : 2), b = x + w - (e ? 9 : 2); let k = 0;
    for (let q = a; q < b - 4; q += 6.800, k++) { const door = k % 3 === 1; if (door) s += R("ty2", q + 0.200, 2.600, 6.200, 11.700) + R("tw", q + 0.900, 3.600, 2.100, 9.600) + R("tw", q + 3.600, 3.600, 2.100, 9.600); else { s += R("tw", q + 0.400, 7.200, 5.700, 5.900); if ((k + i) % 2) s += `<circle class="tp" cx="${n(q + 2.300)}" cy="10.400" r="1"/>` + P("tp", `M${n(q + 0.900)} 7.200q0-2.200 1.400-2.200t1.400 2.200z`.replace("7.200q0-2.200 1.400-2.200t1.400 2.200", "7.200q0 2.300 1.400 2.300t1.400-2.300")); } }
    s += P("tln", body) + P("tln", `M${x + 1.500} 5.200H${x + w - 1.500}`);
    if (i % 2 === 0) for (const c of [x + w * 0.32, x + w * 0.62]) s += `<circle class="ik" cx="${n(c)}" cy="2" r="2"/><circle class="trf" cx="${n(c)}" cy="2" r=".8"/>`;
    if (i < 4) s += R("ik", x + w, 2.600, M[i + 1][0] - x - w, 12.600) + P("bel", range(3).map((z) => `M${n(x + w + 0.900 + z * 1.200)} 3v12`).join(""));
  }
  s += `<circle class="lp" cx="183.600" cy="5.600" r="1.200"/><circle class="tr" cx="2.600" cy="5.600" r=".9"/>` + P("aul3", "M88 18.700l7 6-7 5.500M84 30.200h9");
  return s;
};

/** Paddle steamer of the Saxon fleet. */
export const steamer = () => P("hi", "M-4 9Q30 4 120 5Q170 6 196 12L188 0H10Q0 2-4 9z") + P("side", "M-4 9Q30 4 120 5Q170 6 196 12L188 0H10Q0 2-4 9z") + P("ln", "M-4 9Q30 4 120 5Q170 6 196 12L188 0H10Q0 2-4 9z") + P("r", "M4 0H190l1.500 3H2z") + wall(26, 7, 128, 11, "hi") + wins(spread(28, 152, 22), 9.500, 3.200, 5, { plain: 1, t: 0.4 }) + R("hi", 12, 18, 156, 1.300) + rail(14, 19, 152, 4) + P("ik", spread(16, 164, 14).map((x) => `M${n(x)} 19h.6v10h-.6z`).join("")) + R("hi", 40, 29, 100, 1.500) + P("ln", "M40 29h100") + round(86, 30, 7, 20, "r") + R("ty", 86, 40, 7, 4) + wall(104, 30, 16, 8, "hi") + wins([108, 116], 32, 4, 4, { plain: 1, t: 0.4 }) + P("hi", "M64 3h36a18 17 0 0 1-36 0z") + P("ln", "M64 3h36a18 17 0 0 1-36 0zM82 3v17M82 3l12 12M82 3L70 15") + P("ik", "M8 12h.8v26H8zM176 13h.8v22h-.8z") + P("ty", "M8.800 38l12-3-12-4z");

/** Loschwitz Bridge, the "Blue Wonder": a steel cantilever truss. */
export const blueWonder = () => {
  const top = (x) => { const a = Math.abs(x); return a < 293 ? 52 + 96 * Math.pow(a / 293, 1.75) : 148 - 112 * Math.pow((a - 293) / 247, 0.78); };
  let c = "", v = "", x2 = ""; const st = 24.417;
  for (let x = -536; x <= 540; x += st) { const y = top(x), z = top(Math.min(538, x + st)); v += `M${n(x)} 34V${n(y)}`; if (x + st < 541) { x2 += Math.floor((x + 536) / st) % 2 ? `M${n(x)} 34L${n(x + st)} ${n(z)}` : `M${n(x)} ${n(y)}L${n(x + st)} 34`; if (y > 95) x2 += Math.floor((x + 536) / st) % 2 ? `M${n(x)} ${n(y)}L${n(x + st)} 34` : `M${n(x)} 34L${n(x + st)} ${n(z)}`; } }
  c = "M-540 36"; for (let x = -538; x <= 540; x += 6) c += `L${n(x)} ${n(top(x))}`;
  let s = P("tr1", c) + P("tr2", x2) + P("tr3", v) + P("tr1", "M-560 34H560") + P("tr3", "M-560 24H560") + P("tr2", range(93).map((i) => `M${-560 + i * 12} 24l6 10 6-10`).join("")) + R("deck", -620, 19, 1240, 5);
  s += both((k) => G(k * 293, 0, P("tr1", `M-9 34L-5 148h10L9 34`) + P("tr3", "M-8 60h16M-7 85h14M-6 110h12M-8 34L7 60M8 34L-7 60M-7 60L6 85M7 60L-6 85M-6 85L5 110M6 85L-5 110M-5 110L5 135M5 110L-5 135") + turned([[7, 148], [6, 153], [2, 158], [0.500, 172]], "r", 3) + wall(-22, -34, 44, 53) + joints(-22, -34, 44, 52, 6) + ledge(-22, 14, 44, 5, 3)));
  return s;
};

/** TV tower on the Loschwitz hills. */
export const tvTower = () => P("w", "M-9 0C-6 60-4.500 100-4 142H4C4.500 100 6 60 9 0z") + P("cyl", "M-9 0C-6 60-4.500 100-4 142H4C4.500 100 6 60 9 0z") + P("ln", "M-9 0C-6 60-4.500 100-4 142H4C4.500 100 6 60 9 0z") + turned([[4, 136], [13, 146], [15, 153], [15, 164], [11, 170], [5, 174]], "hi") + R("g", -14.500, 153, 29, 4) + R("l", -14.500, 159.500, 29, 3.500) + P("mul", spread(-14, 14, 10).map((x) => `M${n(x)} 153v10`).join("")) + round(-3, 174, 6, 24) + P("aul2", "M0 198v52") + ledge(-6, 182, 12, 2) + ledge(-5, 190, 10, 2);

export const terrace = (x, w, h = 34) => { const k = Math.round(w / 46); return wall(x, 0, w, h, "qw") + joints(x, 0, w, h, 4.500) + spread(x, x + w, k).map((c) => arch("hi", c, 0, 25, h - 7) + arch("ln", c, 0, 25, h - 7) + arch("g2", c, 0, 19, h - 11)).join("") + ledge(x, h, w, 3, 0) + rail(x, h + 3, w, 7, k * 2); };
export { tree, lamp, person, G, P, R, n, range, spread, rnd };
