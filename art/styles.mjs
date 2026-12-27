// Colour styles inspired by St Petersburg. Each palette becomes CSS variables for day, distance and night.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, "0")).join("");
// Colours measured from photos of Dresden in the evening: sandstone, copper green, brick, slate, the Elbe.
export const styles = {
  evening: { name: "Evening on the Elbe", dark: true, sky: "#1f4663", sky2: "#d9b07e", bg: "#16303f", ink: "#1b2a33", soft: "#54616a", p: "#2b5f82", p2: "#d08a6a", p3: "#93b8a6", pale: "#e3e4dc", yel: "#fdc300", wa: "#35627a", wv: "#c9d6d4", t: "#4f7054", n: ["#16303f", "#112733", "#0c1c27"], hi: "#fbf2df", g: "#f4c566", w: "#e6cd9c", w2: "#d6a182", h3: "#b7c3a6", h4: "#bccad0", r: "#b0573e", steel: "#86b4cb", roof: "#5f7d76",
    b: { frauenkirche: ["#e8c891", "#a88c63"], academy: ["#dfc9a2", "#75888f", "#a9c0c6", "#eef3f2"], staendehaus: ["#dcc092", "#7fa08f"], schloss: ["#efe4cb", "#5f7d76"], hofkirche: ["#dac59b", "#7ba391"], semperoper: ["#e2c28a", "#6f9c8b"], yenidze: ["#e3c4a0", "#b0573e"], kronentor: ["#e4c98f", "#6f9c8b"] },
    c: [["#f0b094", "#e9e6dc"], ["#a5cdb9", "#e9e6dc"], ["#fdc300", "#e9e6dc"], ["#a9cbe0", "#e9e6dc"]], s: ["#a8764f", "#8a6a4c", "#5d6f62", "#2f5566"] },
};
const out = (sel, o) => `${sel}{${Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(";")}}\n`;
const wall = (s, w, r, d1, d2) => ({ w, w2: mix(w, "#d08a5c", 0.2), r, r2: mix(r, s.hi, 0.3), ln: mix(w, s.ink, 0.62), rc: mix(r, s.hi, 0.6), st: mix(r, s.ink, 0.15), d1: d1 ?? mix(r, s.hi, 0.2), d2: d2 ?? mix(r, s.hi, 0.75) });
const dim = (o, to, k) => Object.fromEntries(Object.entries(o).map(([a, v]) => [a, mix(v, to, k)]));
export const css = (id) => {
  const s = styles[id], q = `[data-style=${id}]`, [n1, n2, n3] = s.n, N = `${q} .night,${q}.dark`;
  const base = { ...wall(s, s.w, s.r), w2: s.w2, h3: s.h3, h4: s.h4, hi: s.hi, g: s.g, g2: "#a9692f", l: mix(s.g, s.hi, 0.35), au: s.yel, t: s.t, tl: mix(s.t, s.hi, 0.45), ik: s.ink, st1: s.steel, st2: mix(s.steel, s.hi, 0.35), qw: mix(s.w, "#d9a679", 0.3) };
  const k = s.dark ? 0.24 : 0.5, lit = { l: "#f9d98f", lp: "#fff0c4", tw: "#fff1c9", g: s.g, g2: "#a9692f", au: "#f0bb3c", ik: n3 };
  const shade = mix(s.ink, "#9a4f2c", 0.62);
  let c = out(q, { shade, p: s.p, p2: s.p2, p3: s.p3, pale: s.pale, d: s.ink, yel: s.yel, n1, n2, n3, park: mix(s.t, "#ffffff", 0.62), ...Object.fromEntries(s.s.map((v, i) => [`s${i}`, mix(v, n2, 0.28)])), sky: s.sky, sky2: s.sky2, bg: s.bg, card: "#ffffff", ink: s.ink, soft: s.soft, rule: mix(s.pale, s.ink, 0.1), tint: s.pale, blue: s.p, on: "#ffffff", wa: s.wa, wv: s.wv, cl: "#ffffff", hill: mix(s.t, s.sky2, 0.62), ...base, lp: "#fff3c4", tw: "#eef6f2" });
  const page = { sky: n3, sky2: s.dark ? s.sky2 : mix(s.sky, n2, 0.62), bg: n1, card: mix(n1, "#ffffff", 0.07), ink: "#fff8ec", soft: mix("#fff8ec", n1, 0.27), rule: mix(n1, "#ffffff", 0.2), tint: mix(n1, "#ffffff", 0.12), blue: s.yel, on: s.ink, wa: mix(s.wa, n2, s.dark ? 0.35 : 0.62), wv: mix(s.wv, n2, 0.55), cl: mix(n1, s.sky2, 0.25), hill: mix(s.t, n2, 0.72), park: mix(s.t, n1, 0.55) };
  c += out(N, { ...page, ...dim(base, n2, k), ...lit });
  const far = (o, to, z) => dim(o, to, z), fd = far(base, mix(s.sky, s.sky2, 0.6), 0.6);
  c += out(`${q} .far`, { ...fd }) + out(`${q} .night .far,${q}.dark .far`, { ...far(base, n2, 0.72), l: "#c9a35c", g: mix(s.g, n2, 0.8) });
  for (const [b, [w, r, d1, d2]] of Object.entries(s.b)) { const o = wall(s, w, r, d1, d2); if (d1) o.r2 = mix(r, s.hi, 0.3); c += out(`${q} .b-${b}`, o) + out(`${q} .night .b-${b},${q}.dark .b-${b}`, { ...dim(o, n2, k), ...(d1 ? { d1: mix(d1, n2, 0.15), d2: "#ffe9a8" } : {}) }); }
  const ids = ["divar", "balad", "ostadkar", "projects"];
  s.c.forEach(([a, t], i) => { const sel = `${q}${s.dark ? "" : ":not(.dark)"} #${ids[i]}`; c += out(sel, { blue: a, tint: t, on: s.dark ? s.ink : "#ffffff" }); });
  return c;
};
