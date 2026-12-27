// Small working illustrations for the case studies. Each runs only while it is on screen.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], NS = "http://www.w3.org/2000/svg";
const seen = new Set();
let still = false;
const active = (el) => !still && seen.has(el) && !document.hidden;
const watch = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); e.target.classList.toggle("live", e.isIntersecting); }), { threshold: 0.15 });
const every = (el, ms, fn) => { watch.observe(el); setInterval(() => active(el) && fn(), ms); };
const loop = (el, fn) => { watch.observe(el); let last = 0; requestAnimationFrame(function f(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (active(el)) fn(dt, t / 1000); requestAnimationFrame(f); }); };
export const setStill = (v) => { still = v; document.documentElement.classList.toggle("still", v); };

export function start(isStill) {
  setStill(isStill);
  chat(); kit(); map(); graph(); team(); game(); sort();
  for (const el of $$("#book,.probe,.wheel")) watch.observe(el);
}

function chat() {
  const box = $("#msgs"), state = $("#chat-state");
  const say = (text, me, note) => { const d = document.createElement("div"); d.className = "m" + (me ? " me" : ""); d.textContent = text; if (note) d.append(Object.assign(document.createElement("small"), { textContent: note })); box.append(d); while (box.children.length > 7) box.firstChild.remove(); return d; };
  const net = (on) => { state.textContent = on ? "Online" : "Reconnecting…"; state.className = on ? "" : "off"; };
  const note = (d, t) => { if (d) d.lastChild.textContent = t; };
  let typing, held = [];
  const steps = [
    () => { box.replaceChildren(); net(true); say("Hi! Is the bike still available?", false); }, () => say("Yes, it is.", true, "Read"),
    () => { typing = say("", false); typing.className += " dots"; typing.innerHTML = "<i></i><i></i><i></i>"; }, () => { typing?.remove(); say("Great. Can I see it today?", false); },
    () => net(false), () => { held = [say("Sure, 6 pm at the station?", true, "Waiting for connection")]; }, () => held.push(say("I’ll bring the lights too.", true, "Waiting for connection")),
    () => { net(true); held.forEach((d) => note(d, "Sent")); }, () => held.forEach((d) => note(d, "Read")), () => say("Perfect, see you there!", false), () => {}, () => {},
  ];
  let i = 0;
  for (; i < 4; i++) steps[i]();
  every($("#chat"), 1500, () => { steps[i](); i = (i + 1) % steps.length; });
}

function kit() {
  const root = $("#kit"), out = $("#speech"), reader = $("#reader"), theme = $("#theme");
  const on = (b) => b.getAttribute("aria-pressed") === "true", tell = (t) => { if (on(reader)) out.textContent = `“${t}”`; };
  const describe = (e) => {
    if (e.matches("input")) return `Price, edit text, ${e.value || "blank"}`;
    if (e.matches("[role=switch]")) return `Open to offers, switch, ${e.getAttribute("aria-checked") === "true" ? "on" : "off"}`;
    if (e.matches(".k-chips button")) return `Condition, group. ${e.textContent}, toggle button, ${on(e) ? "pressed" : "not pressed"}`;
    return `${e.textContent}, button${e.hasAttribute("aria-pressed") ? (on(e) ? ", pressed" : ", not pressed") : ""}`;
  };
  theme.onclick = () => { theme.setAttribute("aria-pressed", !on(theme)); root.classList.toggle("night", on(theme)); tell(describe(theme)); };
  reader.onclick = () => { reader.setAttribute("aria-pressed", !on(reader)); out.textContent = on(reader) ? "“Screen reader on.” Now try the controls above." : "Turn on the screen reader and use the controls."; };
  $("[role=switch]", root).onclick = (e) => { const b = e.currentTarget; b.setAttribute("aria-checked", b.getAttribute("aria-checked") !== "true"); tell(describe(b)); };
  $$(".k-chips button", root).forEach((b, _, all) => (b.onclick = () => { all.forEach((o) => o.setAttribute("aria-pressed", o === b)); tell(describe(b)); }));
  $(".k-main", root).onclick = () => tell(`Ad posted for ${$("#k-price").value || "no"} euros`);
  $("#k-price").oninput = (e) => tell(describe(e.target));
  for (const e of [...$$(".kit-body button,.kit-body input", root), theme]) { e.addEventListener("focus", () => tell(describe(e))); e.addEventListener("pointerenter", () => tell(describe(e))); }
}

function map() {
  const path = $("#route"), len = path.getTotalLength(), puck = $("#puck"), eta = $("#eta");
  const draw = (t) => { const p = path.getPointAtLength(len * t), q = path.getPointAtLength(Math.min(len, len * t + 14)), o = path.getPointAtLength(Math.max(0, len * t - 14)); puck.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(q.x - o.x, o.y - q.y) * 180) / Math.PI})`); path.style.strokeDasharray = `${len} ${len}`; path.style.strokeDashoffset = -len * t; eta.textContent = t > 0.985 ? "Arrived" : `${Math.max(1, Math.round(14 * (1 - t)))} min`; };
  let t = 0.12; draw(t);
  loop($("#map"), (dt) => { t += dt / 13; if (t > 1.12) t = 0; draw(Math.min(1, t)); });
}

function graph() {
  const c = $("#graph"), x = c.getContext("2d"), kinds = [["Dataset", "#7fb3a7"], ["Publication", "#f7b500"], ["Person", "#f2f7f5"], ["Organisation", "#e2805c"]];
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const N = Array.from({ length: 46 }, (_, i) => ({ x: r() - 0.5, y: r() - 0.5, vx: 0, vy: 0, k: i < 4 ? i : (r() * 4) | 0, big: i < 4 })), E = N.slice(1).map((_, i) => [i + 1, i < 3 ? 0 : (r() * Math.min(i, 9)) | 0]);
  for (let i = 0; i < 12; i++) E.push([(r() * 46) | 0, (r() * 46) | 0]);
  let mouse = null;
  c.onpointermove = (e) => { const b = c.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; }; c.onpointerleave = () => (mouse = null);
  const force = (dt, t) => {
    for (const a of N) { for (const b of N) { const dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy + 0.002; if (a !== b) { a.vx += (dx / d) * 0.0017 * dt; a.vy += (dy / d) * 0.0017 * dt * 1.0; } } a.vx -= a.x * 0.5 * dt; a.vy -= a.y * 0.62 * dt; a.vx += Math.sin(t * 0.6 + a.k * 2 + a.x * 9) * 0.012 * dt; a.vy += Math.cos(t * 0.5 + a.y * 9) * 0.012 * dt; }
    for (const [i, j] of E) { const a = N[i], b = N[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) + 1e-6, f = (d - 0.13) * 1.6 * dt; a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f; }
    for (const a of N) { a.vx *= 0.94; a.vy *= 0.94; a.x += a.vx * dt * 6; a.y += a.vy * dt * 6; }
  };
  const draw = () => {
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), at = (n) => [w / 2 + Math.max(-0.47, Math.min(0.47, n.x * 1.3)) * w, h / 2 + Math.max(-0.46, Math.min(0.46, n.y * 1.25)) * h];
    if (c.width !== Math.round(w * d)) { c.width = w * d; c.height = h * d; }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    let near = null; if (mouse) { let best = 50; for (const n of N) { const [a, b] = at(n), q = Math.hypot(a - mouse[0], b - mouse[1]); if (q < best) { best = q; near = n; } } }
    for (const [i, j] of E) { const hot = near && (N[i] === near || N[j] === near); x.strokeStyle = hot ? "#f7b500" : "#4a717a"; x.lineWidth = hot ? 2.5 : 1.3; x.beginPath(); x.moveTo(...at(N[i])); x.lineTo(...at(N[j])); x.stroke(); }
    for (const n of N) { x.fillStyle = kinds[n.k][1]; x.beginPath(); x.arc(...at(n), n.big ? 13 : n === near ? 9 : 6, 0, 7); x.fill(); }
    x.font = "600 16px Schibsted, sans-serif"; x.textAlign = "center";
    for (const n of N) if (n.big || n === near) { const [a, b] = at(n), t = kinds[n.k][0], tw = x.measureText(t).width; x.fillStyle = "#12313ad9"; x.fillRect(a - tw / 2 - 6, b + 16, tw + 12, 23); x.fillStyle = "#fff"; x.fillText(t, a, b + 33); }
  };
  for (let i = 0; i < 500; i++) force(0.03, i * 0.03);
  document.fonts.ready.then(draw); addEventListener("resize", draw);
  loop(c, (dt, t) => { force(dt, t); draw(); });
}

function team() {
  const p = $$("#team .att span"), n = $("#att"); let i = 5;
  const draw = () => { p.forEach((e, k) => e.classList.toggle("in", k < i)); n.textContent = i; }; draw();
  every($("#team"), 900, () => { i = i >= 8 ? 2 : i + 1; draw(); });
}

function game() {
  const g = $("#crates"), P = [1, 2, 3, 4].map((i) => $("#g" + i)), L = P.map((p) => p.getTotalLength()), board = $("#board");
  const teams = ["Elbe", "Saxony", "Loschwitz"].map((name, i) => { const li = document.createElement("li"); li.innerHTML = `<b>${name}</b><span></span>`; board.append(li); return { li, v: 420 - i * 35 }; });
  const rank = () => [...teams].sort((a, b) => b.v - a.v).forEach((t, i) => { t.li.style.transform = `translateY(${i * 32}px)`; t.li.lastChild.textContent = t.v; }); rank();
  const crates = Array.from({ length: 9 }, (_, i) => { const e = document.createElementNS(NS, "rect"); for (const [k, v] of [["width", 14], ["height", 14], ["rx", 3], ["x", -7], ["y", -7]]) e.setAttribute(k, v); g.append(e); return { e, t: i / 9, a: i % 2, b: 2 + ((i * 7) % 2) }; });
  const step = (dt) => { for (const c of crates) { c.t = (c.t + dt / 5) % 1; const first = c.t < 0.5, k = first ? c.a : c.b, q = P[k].getPointAtLength(L[k] * (first ? c.t * 2 : c.t * 2 - 1)); c.e.setAttribute("transform", `translate(${q.x} ${q.y})`); } }; step(0);
  loop($("#game"), step); setInterval(() => { if (active($("#game"))) { teams[(Math.random() * 3) | 0].v += 10 + ((Math.random() * 40) | 0); rank(); } }, 900);
}

function sort() {
  const el = $("#sort"); let a = [], i = 0, j = 0;
  const reset = () => { a = [62, 28, 91, 45, 12, 78, 36, 100, 54, 20, 70, 84]; i = 1; j = 1; }, draw = () => [...el.children].forEach((b, k) => { b.style.height = `${a[k] * 1.55}px`; b.className = k === j ? "hot" : ""; });
  reset(); a.forEach(() => el.append(document.createElement("i"))); draw();
  every(el, 230, () => { if (i >= a.length) { if (++i > a.length + 7) reset(); j = -1; } else if (j > 0 && a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; j--; } else j = ++i; draw(); });
}
