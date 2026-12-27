// Architectural drawing kit. Everything is drawn with y pointing up, 4 units to a metre.
// Colours are classes, so one drawing can be shown in daylight, at night or far away.
export const n = (v) => +v.toFixed(1);
export const P = (c, d) => `<path class="${c}" d="${d}"/>`;
export const G = (x, y, s, sx = 1, sy = sx) => `<g transform="translate(${n(x)} ${n(y)}) scale(${sx} ${sy})">${s}</g>`;
export const range = (k) => Array.from({ length: k }, (_, i) => i);
export const spread = (a, b, k) => range(k).map((i) => a + ((b - a) * (i + 0.5)) / k);
export const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const rd = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
export const R = (c, x, y, w, h) => P(c, rd(x, y, w, h));
const ad = (x, y, w, h, k = 1) => `M${n(x - w / 2)} ${n(y)}v${n(h - (w / 2) * k)}a${n(w / 2)} ${n((w / 2) * k)} 0 0 0 ${n(w)} 0v${n(-(h - (w / 2) * k))}z`;
export const arch = (c, x, y, w, h, k) => P(c, ad(x, y, w, h, k));

/** A block of wall: base tone, light from the left, thin outline. */
export const wall = (x, y, w, h, c = "w") => R(c, x, y, w, h) + R("side", x, y, w, h) + P("ln", rd(x, y, w, h));
export const round = (x, y, w, h, c = "w") => R(c, x, y, w, h) + R("cyl", x, y, w, h) + P("ln", rd(x, y, w, h));
/** Projecting ledge with its shadow on the wall below. */
export const ledge = (x, y, w, h = 3, o = 2) => R("sh", x, y - h * 1.1, w, h * 1.1) + R("hi", x - o, y, w + 2 * o, h) + P("ln", rd(x - o, y, w + 2 * o, h) + `M${n(x - o)} ${n(y + h * 0.45)}h${n(w + 2 * o)}`);
export const joints = (x, y, w, h, s = 4) => { let d = ""; for (let i = y + s; i < y + h - 0.5; i += s) d += `M${n(x)} ${n(i)}h${n(w)}`; return P("fine", d); };
export const rail = (x, y, w, h = 6, posts = 0) => {
  let s = `<path class="bal" style="stroke-width:${n(h * 0.62)}" d="M${n(x)} ${n(y + h * 0.48)}h${n(w)}"/>` + R("hi", x, y, w, h * 0.16) + R("hi", x - 0.5, y + h * 0.8, w + 1, h * 0.22) + P("ln", rd(x - 0.5, y + h * 0.8, w + 1, h * 0.22));
  if (posts) for (const i of range(posts + 1)) s += wall(x + (w * i) / posts - 1.6, y, 3.2, h * 1.1, "hi");
  return s;
};
/** Rows of windows, merged into few paths. o.a arched, o.p pediment ('t' triangle, 'r' round, 'f' flat), o.lit share of lit panes. */
let seed = rnd(7);
export const wins = (xs, y, w, h, o = {}) => {
  let f = "", g = "", l = "", m = "", sh = "", hi = "";
  const t = o.t ?? Math.max(0.8, w * 0.16);
  for (const x of xs) {
    const shape = (w, h, y) => (o.a ? ad(x, y, w, h) : rd(x - w / 2, y, w, h));
    f += shape(w + 2 * t, h + t, y); const pane = shape(w, h, y); if (seed() < (o.lit ?? 0.42)) l += pane; else g += pane;
    if (!o.plain) { m += `M${n(x)} ${n(y)}v${n(h)}`; const k = o.bars ?? Math.max(1, Math.round(h / w)); for (let i = 1; i <= k; i++) m += `M${n(x - w / 2)} ${n(y + (h * i) / (k + 1))}h${n(w)}`; }
    hi += rd(x - w / 2 - t * 1.5, y - t * 0.9, w + t * 3, t * 0.9); sh += rd(x - w / 2 - t, y - t * 1.7, w + t * 2, t * 0.8);
    const top = y + h + t + 0.8, e = w / 2 + t * 1.9;
    if (o.p === "t") { hi += `M${n(x - e)} ${n(top)}h${n(2 * e)}l${n(-e)} ${n(e * 0.55)}z`; sh += rd(x - w / 2 - t, top - 1.6, w + 2 * t, 1.2); }
    if (o.p === "r") { hi += `M${n(x - e)} ${n(top)}h${n(2 * e)}a${n(e)} ${n(e * 0.62)} 0 0 1 ${n(-2 * e)} 0z`; sh += rd(x - w / 2 - t, top - 1.6, w + 2 * t, 1.2); }
    if (o.p === "f") { hi += rd(x - e, top, 2 * e, 1.8); sh += rd(x - w / 2 - t, top - 1.6, w + 2 * t, 1.2); }
  }
  return P("sh", sh) + P("hi", f + hi) + P("ln", f + hi) + (g && P("g", g)) + (l && P("l", l)) + (m && P("mul", m));
};
export const pil = (xs, y, w, h) => xs.map((x) => R("hi", x - w / 2, y, w, h) + R("cyl", x - w / 2, y, w, h) + P("ln", rd(x - w / 2, y, w, h)) + R("hi", x - w * 0.75, y, w * 1.5, h * 0.035 + 0.8) + R("hi", x - w * 0.8, y + h - h * 0.05 - 1, w * 1.6, h * 0.05 + 1) + P("ln", rd(x - w * 0.8, y + h - h * 0.05 - 1, w * 1.6, h * 0.05 + 1))).join("");
export const gable = (x, y, w, h, c = "w") => P(c, `M${n(x - w / 2)} ${n(y)}h${n(w)}l${n(-w / 2)} ${n(h)}z`) + P("hi", `M${n(x - w / 2 - 2)} ${n(y)}l${n(w / 2 + 2)} ${n(h + 2)}l${n(w / 2 + 2)} ${n(-h - 2)}h-5l${n(-w / 2 + 3)} ${n(h - 2)}l${n(-w / 2 + 3)} ${n(-h + 2)}z`) + P("ln", `M${n(x - w / 2 - 2)} ${n(y)}h${n(w + 4)}l${n(-w / 2 - 2)} ${n(h + 2)}z`);
/** Pitched roof seen from the front, with courses. */
export const roof = (x, y, w, h, i = h * 0.7, c = "r") => { let d = ""; for (let k = 2.6; k < h; k += 2.6) d += `M${n(x + (i * k) / h)} ${n(y + k)}h${n(w - (2 * i * k) / h)}`; const o = `M${n(x)} ${n(y)}h${n(w)}l${n(-i)} ${n(h)}h${n(-(w - 2 * i))}z`; return P(c, o) + P("side", o) + P("rc", d) + P("ln", o) + R("hi", x + i - 1, y + h, w - 2 * i + 2, 1.4); };
export const dormer = (x, y, w, h) => R("w", x - w / 2 - 1, y, w + 2, h) + P("r2", `M${n(x - w / 2 - 2.5)} ${n(y + h)}h${n(w + 5)}q${n(-w / 2 - 2.5)} ${n(w * 0.8)} ${n(-w - 5)} 0z`) + wins([x], y + 1.5, w * 0.62, h - 3, { t: 0.6 });
export const statue = (x, y, h = 13) => P("st", `M${n(x - h * 0.13)} ${n(y)}h${n(h * 0.26)}l${n(-h * 0.03)} ${n(h * 0.12)}l${n(h * 0.05)} ${n(h * 0.3)}l${n(h * 0.1)} ${n(h * 0.26)}l${n(-h * 0.12)} ${n(h * 0.05)}a${n(h * 0.09)} ${n(h * 0.1)} 0 1 1 ${n(-h * 0.17)} 0l${n(-h * 0.1)} ${n(-h * 0.1)}l${n(h * 0.03)} ${n(-h * 0.5)}z`);
export const statues = (xs, y, h) => xs.map((x) => R("hi", x - 1.8, y, 3.6, 2.4) + statue(x, y + 2.4, h)).join("");
/** Body of revolution from a half profile [[r,y],...]; ribs follow the shape. */
export const turned = (pts, c = "r", ribs = 0, rc = "rc") => {
  const line = (k) => { let s = `M${n(pts[0][0] * k)} ${n(pts[0][1])}`; for (let i = 0; i < pts.length - 1; i++) { const p = pts, a = p[i - 1] ?? p[i], b = p[i], d = p[i + 1], e = p[i + 2] ?? d; s += `C${n((b[0] + (d[0] - a[0]) / 6) * k)} ${n(b[1] + (d[1] - a[1]) / 6)} ${n((d[0] - (e[0] - b[0]) / 6) * k)} ${n(d[1] - (e[1] - b[1]) / 6)} ${n(d[0] * k)} ${n(d[1])}`; } return s; };
  const back = [...pts].reverse(), save = pts, l = line(1); pts = back; const r = line(-1).replace(/^M/, "L"); pts = save;
  let rib = ""; for (let i = 1; i < ribs; i++) rib += line(Math.cos((Math.PI * i) / ribs));
  return P(c, l + r + "z") + P("cyl", l + r + "z") + (rib && P(rc, rib)) + P("ln", l + r + "z");
};
export const orb = (y, r = 2.4, h = 14) => `<circle class="au" cx="0" cy="${n(y + r)}" r="${r}"/>` + P("aul", `M0 ${n(y + 2 * r)}v${h}M${n(-h * 0.25)} ${n(y + 2 * r + h * 0.62)}h${n(h * 0.5)}`);
/** Open lantern with columns. */
export const lantern = (y, w, h, k = 3) => round(-w / 2, y, w, h) + range(k).map((i) => { const x = w * 0.5 * Math.sin(((i - (k - 1) / 2) / k) * 2.3), q = (w / k) * 0.62 * Math.cos(((i - (k - 1) / 2) / k) * 1.9); return arch("g2", x, y + h * 0.1, q, h * 0.78); }).join("") + ledge(-w / 2, y + h, w, 2.4) + ledge(-w / 2, y, w, 2);
export const tree = (x, y, h, s = 3) => { const r = rnd(s * 977 + 13); let a = "", b = ""; const q = h * 0.3; for (const i of range(13)) { const t = r() * 6.283, d = Math.sqrt(r()) * q, cx = x + Math.cos(t) * d, cy = y + h * 0.64 + Math.sin(t) * d * 0.95, z = q * (0.32 + r() * 0.22), o = `M${n(cx - z)} ${n(cy)}a${n(z)} ${n(z)} 0 1 0 ${n(2 * z)} 0a${n(z)} ${n(z)} 0 1 0 ${n(-2 * z)} 0z`; a += o; if (cx < x && cy > y + h * 0.6) b += `M${n(cx - z * 0.6)} ${n(cy)}a${n(z * 0.6)} ${n(z * 0.6)} 0 0 0 ${n(z * 1.1)} ${n(z * 0.4)}`; } return R("tk", x - h * 0.02, y, h * 0.04, h * 0.5) + P("t", a) + P("tl", b); };
export const lamp = (x, y, h = 30) => P("ik", `M${n(x - 0.7)} ${n(y)}h1.4v${h}h-1.4zM${n(x - 2)} ${n(y)}h4v3h-4zM${n(x - 5)} ${n(y + h * 0.8)}h10v.9h-10z`) + [-5, 5, 0].map((d) => `<circle class="lp" cx="${n(x + d)}" cy="${n(y + h * (d ? 0.87 : 1.04))}" r="1.9"/>`).join("");
export const person = (x, y, i = 0, h = 7) => P(i % 3 ? "pe" : "pe2", `M${n(x - 1)} ${n(y)}h2l.5 ${n(h * 0.65)}q-1.500 1.200-3 0z`) + `<circle class="pe" cx="${n(x)}" cy="${n(y + h * 0.84)}" r="${n(h * 0.13)}"/>`;
