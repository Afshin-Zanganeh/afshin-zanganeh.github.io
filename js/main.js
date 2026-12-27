import { World, SHOTS } from "./world.js";
import { start, setStill as stillVisuals } from "./visuals.js";

const $ = (s) => document.querySelector(s), root = document.documentElement, clamp = (v) => Math.max(0, Math.min(1, v));
root.classList.add("js");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let still = reduced.matches;
start(still);

const beats = [...document.querySelectorAll(".beat")], paper = $(".paper"), links = [...document.querySelectorAll(".top nav a")], targets = links.map((a) => $(a.getAttribute("href")));
let covered = false, dirty = true, goal = { p: 0, mood: 0 };
function read() {
  const h = innerHeight, b = paper.getBoundingClientRect();
  covered = b.top <= 0 && b.bottom >= h;
  root.classList.toggle("on-paper", b.top < 40 && b.bottom > 60); root.classList.toggle("at-end", b.bottom <= 60); root.classList.toggle("scrolled", scrollY > h * 0.5);
  root.style.setProperty("--go", clamp(-b.top / (b.height - h)).toFixed(4));
  let now = -1; targets.forEach((t, i) => { if (t.getBoundingClientRect().top < h * 0.45) now = i; }); links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  if (b.bottom < h * 1.6) goal = { p: SHOTS.length - 1, mood: 2 };
  else { let p = 0; for (const e of beats) { const r = e.getBoundingClientRect(); e.style.setProperty("--o", clamp((r.bottom - h * 0.62) / (h * 0.22)).toFixed(3)); p += clamp((h - r.top) / h); } goal = { p, mood: (p / beats.length) * 1.1 }; }
  dirty = true;
}
addEventListener("scroll", read, { passive: true });

let world;
// The page is readable at once; the city is built right after the first paint.
requestAnimationFrame(() => setTimeout(() => {
  try { world = new World($("#city")); } catch { return; } // No WebGL: the still picture stays
  let last = performance.now(), slow = 0, wasCovered = false;
  const frame = (now) => {
    const gap = now - last, dt = Math.min(0.05, gap / 1000); last = now;
    if (!covered && !document.hidden) {
      if (wasCovered) { world.p = goal.p; world.mood = goal.mood; }
      slow = gap < 200 ? slow * 0.96 + gap * 0.04 : 0;
      if (!still && slow > 23 && world.quality > 0.55) { world.quality -= 0.15; slow = 0; world.resize(); }
      if (!still || dirty) { world.render(dt, { ...goal, still }); dirty = false; }
    }
    wasCovered = covered; requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}, 30));
addEventListener("resize", () => { world?.resize(); read(); });
addEventListener("pointermove", (e) => { if (world && e.pointerType === "mouse") world.pointer = [world.pointer[0] * 0.9 + (e.clientX / innerWidth - 0.5) * 0.1, world.pointer[1] * 0.9 + (e.clientY / innerHeight - 0.5) * 0.1]; }, { passive: true });
read();

const motion = $("#motion"), setStill = (v) => { still = v; dirty = true; stillVisuals(v); motion.ariaLabel = v ? "Play animation" : "Pause animation"; };
motion.onclick = () => setStill(!still);
reduced.addEventListener("change", (e) => setStill(e.matches));
if (still) setStill(true);
