// Colour styles inspired by St Petersburg. Each palette becomes CSS variables for day, distance and night.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, "0")).join("");
export const styles = {
  fairytale: { name: "Fairy tale", dark: true, sky: "#2b2a80", sky2: "#e98bab", bg: "#1c2566", ink: "#2a1a5c", soft: "#64567f", p: "#5a48c4", p2: "#ef8fb2", p3: "#8fdccf", pale: "#efe4fb", yel: "#ffcf5a", wa: "#5c56b0", wv: "#ffd3e2", t: "#3b7f86", n: ["#1c2566", "#181b57", "#10123f"], hi: "#fff3dc", g: "#ffcb52", w: "#f6d08a", w2: "#f0a39c", h3: "#93d3c4", h4: "#a9c8f0", r: "#d15b62", steel: "#6fb7e0", roof: "#a34d7e",
    b: { frauenkirche: ["#f9d48c", "#2f9c88"], academy: ["#f0a095", "#b04a6c", "#f6b93b", "#fff0c4"], staendehaus: ["#9ec6e8", "#5b7fc0"], schloss: ["#fbe8c8", "#d15b52"], hofkirche: ["#84d2bd", "#d9678f"], semperoper: ["#f7bd5c", "#2f9c88"], yenidze: ["#f0b3bd", "#d15b52"], kronentor: ["#f9dc9a", "#2f9c88"] },
    c: [["#ffa3c4", "#efe4fb"], ["#92e2d4", "#efe4fb"], ["#ffcf5a", "#efe4fb"], ["#cbb9ff", "#efe4fb"]], s: ["#b04a7c", "#7a4aa8", "#3b6fa6", "#1f3f86"] },
};
const out = (sel, o) => `${sel}{${Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(";")}}\n`;
const wall = (s, w, r, d1, d2) => ({ w, w2: mix(w, "#d08a5c", 0.2), r, r2: mix(r, s.hi, 0.3), ln: mix(w, s.ink, 0.62), rc: mix(r, s.hi, 0.6), st: mix(r, s.ink, 0.15), d1: d1 ?? mix(r, s.hi, 0.2), d2: d2 ?? mix(r, s.hi, 0.75) });
const dim = (o, to, k) => Object.fromEntries(Object.entries(o).map(([a, v]) => [a, mix(v, to, k)]));
export const css = (id) => {
  const s = styles[id], q = `[data-style=${id}]`, [n1, n2, n3] = s.n, N = `${q} .night,${q}.dark`;
  const base = { ...wall(s, s.w, s.r), w2: s.w2, h3: s.h3, h4: s.h4, hi: s.hi, g: s.g, g2: "#e8894a", l: mix(s.g, s.hi, 0.35), au: s.yel, t: s.t, tl: mix(s.t, s.hi, 0.45), ik: s.ink, st1: s.steel, st2: mix(s.steel, s.hi, 0.35), qw: mix(s.w, "#d9a679", 0.3) };
  const k = s.dark ? 0.24 : 0.5, lit = { l: "#ffd76a", lp: "#fff0b0", tw: "#fff3c4", g: s.g, g2: "#e8894a", au: "#ffcf5a", ik: n3 };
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
