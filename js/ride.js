// Scrolling drives the tram. One number, `pos`, places everything: 0 is the first stop, 1 the second, and so on.
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const root = document.documentElement, body = document.body;
const stops = $$(".stop"), last = stops.length - 1, track = $("#track"), tram = $("#tram"), map = $(".map ol");
const L = Object.fromEntries(["far", "mid", "bridge", "lamps", "moon", "sun", "dawn", "day", "stars", "river"].map((k) => [k, $("." + k)]));
const wheels = $$(".wh"), mapLinks = $$(".map a"), topLinks = $$("header nav a");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp = (v, a, b) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
let flat = false, u = 1, gap = 1, step = 1, H = 1, pos = 0, shown = -1, raf = 0, before = 0;

// A very low window, such as a phone held sideways, has no room for the scene: show the plain list there.
function measure() {
  H = innerHeight;
  flat = H < 325 || (H < 540 && innerWidth < 600);
  root.classList.toggle("js", !flat);
  if (flat) { track.style.transform = ""; $("#ruler").style.height = 0; return 0; }
  // Read the CSS lengths back in pixels, so the styles stay the only place that defines them.
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;width:calc(var(--u)*1000);height:var(--gap)";
  body.append(probe);
  const box = probe.getBoundingClientRect();
  u = box.width / 1000; gap = box.height;
  probe.remove();
  const k = Math.round(scrollY / step);
  step = Math.round(Math.max(520, H * 0.85));
  root.style.setProperty("--step", step + "px");
  $("#ruler").style.height = last * step + H + "px";
  return k;
}
// The tram rests a little at each stop and moves quickest halfway.
const place = () => { const t = clamp(scrollY / step, 0, last), i = Math.floor(t); return calm.matches ? Math.round(t) : i + ramp(t - i, 0.1, 0.9); };
const scrollToStop = (i, jump) => flat ? stops[clamp(i, 0, last)].scrollIntoView() : scrollTo({ top: clamp(i, 0, last) * step, behavior: jump || calm.matches ? "instant" : "smooth" });

function draw() {
  const x = pos * gap, p = pos / last, move = (el, v, y = 0) => { el.style.transform = `translate3d(${v}px,${y}px,0)`; };
  move(track, -x);
  move(L.mid, -x * 0.5);
  move(L.far, -((x * 0.16) % (1950 * u)));
  move(L.bridge, -(x % (260 * u)));
  move(L.lamps, -(x % (780 * u)));
  // One night: the moon goes down on the way, and the sun comes up at the end.
  move(L.moon, -x * 0.045, ramp(p, 0.12, 0.62) * 620 * u);
  move(L.sun, (1 - p) * 500 * u, (1 - ramp(p, 0.62, 1)) * 520 * u);
  L.dawn.style.opacity = ramp(p, 0.42, 0.72);
  L.day.style.opacity = ramp(p, 0.76, 1);
  L.stars.style.opacity = 1 - ramp(p, 0.38, 0.66);
  L.river.style.setProperty("--warm", (ramp(p, 0.45, 0.75) * 0.75).toFixed(3));
  tram.style.setProperty("--beam", (0.34 * (1 - ramp(p, 0.55, 0.85))).toFixed(3));
  map.style.setProperty("--done", p.toFixed(4));
  const turn = `rotate(${((x / u / 9) * 57.3) % 360}deg)`;
  for (const w of wheels) w.style.transform = turn;
  const near = Math.round(pos);
  tram.classList.toggle("open", Math.abs(pos - near) < 0.004);
  if (near !== shown) arrive(near);
}

function arrive(i) {
  shown = i;
  stops.forEach((s, k) => s.classList.toggle("on", k === i));
  mapLinks.forEach((a, k) => (k === i ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
  const id = stops[i].id, part = { projects: "projects", more: "projects", skills: "skills", contact: "contact" }[id] ?? (i && id !== "study" ? "divar" : "");
  topLinks.forEach((a) => (a.hash === "#" + part ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  body.classList.toggle("at-start", i === 0);
  $("#back").disabled = i === 0;
  $("#next").disabled = i === last;
}

// Follow the scroll position with a little inertia, and sleep when the tram stands still.
function frame(now) {
  const dt = clamp((now - before) / 1000, 0, 0.05), goal = place();
  before = now;
  pos += (goal - pos) * (calm.matches ? 1 : 1 - Math.exp(-dt * 9));
  const done = Math.abs(goal - pos) < 0.0004;
  if (done) pos = goal;
  draw();
  raf = done ? 0 : requestAnimationFrame(frame);
}
const wake = () => { if (!raf && !flat) { before = performance.now(); raf = requestAnimationFrame(frame); } };

// Snap points, one per stop.
$("#ruler").innerHTML = stops.map((_, i) => `<i style="--k:${i}"></i>`).join("");
const index = (hash) => stops.findIndex((s) => "#" + s.id === hash);
measure();
const landed = index(location.hash);
if (landed >= 0) scrollToStop(landed, true);
if (!flat) { pos = place(); draw(); }
addEventListener("scroll", wake, { passive: true });
addEventListener("resize", () => { const was = flat, i = shown, k = measure(); if (flat) return; scrollToStop(was ? Math.max(0, i) : k, true); wake(); });
addEventListener("hashchange", () => { const i = index(location.hash); if (i >= 0) scrollToStop(i); });

document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'), i = a ? index(a.hash) : -1;
  if (i < 0) return;
  e.preventDefault();
  history.replaceState(null, "", a.hash);
  scrollToStop(i);
  if (a.classList.contains("skip")) { stops[i].tabIndex = -1; stops[i].focus({ preventScroll: true }); }
});
const by = (d) => scrollToStop(Math.round(scrollY / step) + d);
$("#next").onclick = () => by(1);
$("#back").onclick = () => by(-1);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d && !flat) { e.preventDefault(); by(d); }
});
// Tabbing into a board brings its stop into view.
track.addEventListener("focusin", (e) => { const i = +e.target.closest(".stop").dataset.i; if (!flat && i !== Math.round(scrollY / step)) scrollToStop(i); });
// A sideways swipe works like the arrows.
let sx = null, sy = 0;
addEventListener("touchstart", (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (!flat && Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) by(dx < 0 ? 1 : -1); }, { passive: true });

const still = (on) => { root.classList.toggle("still", on); const b = $("#motion"); b.setAttribute("aria-pressed", on); b.title = on ? "Play animation" : "Pause animation"; b.setAttribute("aria-label", "Pause animation"); };
$("#motion").onclick = () => still(!root.classList.contains("still"));
if (calm.matches) still(true);

// Click the tram and it rings.
let audio;
tram.addEventListener("click", () => {
  audio ??= new AudioContext();
  for (const wait of [0, 0.18]) for (const [m, v] of [[1, 0.14], [2.76, 0.045]]) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + wait;
    o.frequency.value = 1318 * m; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1);
  }
});
