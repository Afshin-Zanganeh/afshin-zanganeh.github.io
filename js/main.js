import { clamp } from "./paint.js";
import { Scene } from "./scene.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
root.classList.add("js");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let still = reduced.matches;

// ---- The ride: scrolling drives the tram
const ride = $("#ride"), cards = $$(".cards > li"), contact = $("#contact"), solid = $(".solid");
const stops = cards.map((li) => { const { stop, short } = li.firstElementChild.dataset; return { name: stop, short }; });
const LAST = stops.length - 1;
root.style.setProperty("--stops", stops.length);

const dots = stops.map(({ name }, i) => {
  const li = document.createElement("li"), b = document.createElement("button");
  b.type = "button"; b.textContent = name; b.dataset.name = name;
  b.onclick = () => goTo(i);
  li.append(b); $(".line ol").append(li);
  return li;
});
const span = () => ride.offsetHeight - innerHeight;
const goTo = (i) => scrollTo({ top: ride.offsetTop + (span() * i) / LAST + (i ? 0 : 2), behavior: still ? "auto" : "smooth" });

// The tram waits around each stop, so there is time to read, then pulls away smoothly.
const dwell = (q) => { const i = Math.floor(q), f = clamp((q - i - 0.24) / 0.52); return i + f * f * (3 - 2 * f); };
function target() {
  const y = scrollY - ride.offsetTop;
  if (y < 0) return -0.6 * clamp(-y / ride.offsetTop);
  return dwell(clamp(y / span()) * LAST);
}
let shown = -1;
function show(i) {
  if (i === shown) return;
  shown = i;
  cards.forEach((c, n) => c.classList.toggle("on", n === i));
  dots.forEach((d, n) => (n === i ? d.firstChild.setAttribute("aria-current", "step") : d.firstChild.removeAttribute("aria-current")));
}
// Keyboard users land on the right stop when a link inside a card gets focus.
cards.forEach((c, i) => c.addEventListener("focusin", () => { if (i !== shown) goTo(i); }));
addEventListener("keydown", (e) => {
  if (!root.classList.contains("in-ride") || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); goTo(clamp(shown + d, 0, LAST)); }
});

const scene = new Scene($("#city"), stops);
scene.enter = still ? 0 : 1;
let covered = false;
function onScroll() {
  const s = solid.getBoundingClientRect(), r = ride.getBoundingClientRect();
  covered = s.top <= 0 && s.bottom >= innerHeight;
  root.classList.toggle("on-paper", s.top < 50 && s.bottom > 50);
  root.classList.toggle("in-ride", r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.9);
  root.classList.toggle("scrolled", scrollY > innerHeight * 0.4);
  const q = clamp(-r.top / span()) * LAST;
  show(Math.round(q));
  dots.forEach((d, i) => d.style.setProperty("--fill", clamp(target() - i)));
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => { scene.resize(); onScroll(); dirty = true; });
onScroll();

let last = performance.now(), clock = 0, dirty = true, first = true, slow = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  // Slower devices get a slightly softer picture instead of a stuttering one.
  slow = now - last < 200 ? slow * 0.97 + (now - last) * 0.03 : 0;
  if (slow > 24 && scene.quality > 0.6) { scene.quality -= 0.2; slow = 0; scene.resize(); dirty = true; }
  last = now;
  if (!covered) {
    const to = target(), gap = to - scene.pos, before = scene.pos;
    scene.pos = still || first || Math.abs(gap) < 0.0004 ? to : scene.pos + gap * (1 - Math.exp(-dt * 6));
    first = false;
    if (!still) { clock += dt * 1000; scene.enter = Math.max(0, scene.enter - dt / 2.6); }
    const near = Math.abs(scene.pos - Math.round(scene.pos)) < 0.004 && scene.pos > -0.1 && Math.abs(gap) < 0.004;
    const door = near ? 1 : 0, doors = still ? door : scene.doors + clamp(door - scene.doors, -dt * 2.4, dt * 1.6);
    if (!still || dirty || scene.pos !== before || doors !== scene.doors) { scene.doors = doors; scene.draw(clock); dirty = false; }
  }
  requestAnimationFrame(frame);
}
document.fonts.ready.then(() => { dirty = true; });
Promise.all(["600 15px Barlow", "700 21px Barlow", "600 9px 'Barlow Condensed'"].map((f) => document.fonts.load(f))).then(() => { dirty = true; });
requestAnimationFrame(frame);

const motion = $("#motion");
function setStill(v) {
  still = v; scene.enter = 0; dirty = true;
  motion.textContent = v ? "Play animation" : "Pause animation";
  setDemo(!v);
}
motion.removeAttribute("aria-pressed");
motion.onclick = () => setStill(!still);
reduced.addEventListener("change", (e) => setStill(e.matches));

// ---- Demo: frame replication and elimination
const NS = "http://www.w3.org/2000/svg", layer = $("#packets"), cut = { a: false, b: false }, time = { a: 2.1, b: 2.9 };
const paths = { a: $("#path-a"), b: $("#path-b") }, size = { a: paths.a.getTotalLength(), b: paths.b.getTotalLength() };
let packets = [], pending = new Map(), seq = 0, wait = 0, playing = true, visible = false, tick = 0;
const count = { ok: 0, dup: 0, lost: 0 };
function settle(p, arrived) {
  p.el.remove();
  const s = pending.get(p.seq);
  s.left--;
  if (arrived) { count[s.seen ? "dup" : "ok"]++; s.seen = true; }
  if (!s.left) { if (!s.seen) count.lost++; pending.delete(p.seq); }
  for (const k in count) $(`#n-${k}`).textContent = count[k];
}
function send() {
  seq++;
  pending.set(seq, { left: 2, seen: false });
  for (const path of ["a", "b"]) {
    const el = document.createElementNS(NS, "g");
    el.innerHTML = `<circle r="13"/><text y="5">${seq % 100}</text>`;
    layer.append(el);
    packets.push({ el, path, seq, t: 0 });
  }
}
function step(now) {
  if (!playing || !visible) { tick = 0; return; }
  const dt = tick ? Math.min(0.05, (now - tick) / 1000) : 0;
  tick = now;
  if ((wait -= dt) <= 0) { send(); wait = 0.8; }
  packets = packets.filter((p) => {
    const before = p.t;
    p.t += dt / time[p.path];
    if (cut[p.path] && before < 0.46 && p.t >= 0.46) return settle(p, false), false;
    if (p.t >= 0.93) return settle(p, true), false;
    const at = paths[p.path].getPointAtLength((0.07 + p.t * 0.93) * size[p.path]);
    p.el.setAttribute("transform", `translate(${at.x} ${at.y})`);
    return true;
  });
  requestAnimationFrame(step);
}
function setDemo(on) {
  const was = playing && visible;
  playing = on;
  $("#demo-play").textContent = on ? "Pause" : "Play";
  if (on && visible && !was) requestAnimationFrame(step);
}
$("#demo-play").onclick = () => setDemo(!playing);
$$("[data-cut]").forEach((b) => (b.onclick = () => {
  const k = b.dataset.cut, off = (cut[k] = !cut[k]);
  b.setAttribute("aria-pressed", off);
  $(`#cut-${k}`).classList.toggle("on", off);
  paths[k].classList.toggle("off", off);
}));
new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && playing) requestAnimationFrame(step); }).observe($("#demo"));
if (still) setStill(true);
