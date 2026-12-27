const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const press = (b, v) => b.setAttribute("aria-pressed", v), pressed = (b) => b.getAttribute("aria-pressed") === "true";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Motion and night view */
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let still = false;
const setStill = (v) => { still = v; root.classList.toggle("still", v); const m = $("#motion"); press(m, v); m.ariaLabel = m.title = v ? "Play animation" : "Pause animation"; };
$("#motion").onclick = () => setStill(!still);
reduced.addEventListener("change", (e) => setStill(e.matches)); setStill(reduced.matches);
const night = $("#night"), showNight = () => { const v = root.classList.contains("dark"); press(night, v); $('meta[name="theme-color"]').content = v ? "#060d33" : "#eaf0fe"; }; showNight();
night.onclick = () => { root.classList.toggle("dark"); showNight(); try { localStorage.theme = root.classList.contains("dark") ? "dark" : "light"; } catch {} };

/* Header */
const links = $$(".top nav a"), targets = links.map((a) => $(a.hash));
const read = () => { root.classList.toggle("scrolled", scrollY > 30); let now = -1; targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * 0.4) now = i; }); links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); };
addEventListener("scroll", read, { passive: true }); read();

/* Scenes only run while they are on screen */
const seen = new Set(), active = (el) => !still && seen.has(el) && !document.hidden;
const watch = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); e.target.classList.toggle("live", e.isIntersecting); }), { threshold: 0.1 });
const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("wait"); reveal.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
for (const el of $$(".panel,.card,.dig")) { watch.observe(el); if (!still && el.getBoundingClientRect().top > innerHeight) { el.classList.add("wait"); reveal.observe(el); } }
const every = (el, ms, fn) => { watch.observe(el); setInterval(() => active(el) && fn(), ms); };
const loop = (el, fn) => { watch.observe(el); let last = 0; requestAnimationFrame(function f(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (active(el)) fn(dt); requestAnimationFrame(f); }); };

/* Chat: messages take the tram across the Blue Wonder. Offline, they wait on the bank. */
{
  const el = $("#chat"), scene = $(".scene", el), A = $("#ma"), B = $("#mb"), ferry = $("#ferry"), tag = $("#tag"), both = [ferry, tag], load = $("#load"), net = $("#net"), cut = $("#cut");
  let online = true, busy = false, touched = false, queue = [];
  const reach = () => Math.min(scene.clientWidth * 0.5 - 60, 300);
  const add = (box, text, me, note) => { const d = document.createElement("div"); d.className = "m" + (me ? " me" : ""); d.textContent = text; if (note) d.append(Object.assign(document.createElement("small"), { textContent: note })); box.append(d); while (box.children.length > 5) box.firstChild.remove(); return d; };
  const note = (d, t) => (d.lastChild.textContent = t);
  const go = async (to, text) => { load.textContent = text; tag.classList.toggle("full", !!text); const ms = still ? 0 : 1900; both.forEach((f) => { f.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.4,1)`; f.style.setProperty("--fx", `${to * reach()}px`); }); await sleep(ms + 60); tag.classList.remove("full"); };
  const answers = { "Is it still available?": "Yes, it is.", "Can I see it today?": "Sure, 6 pm at the station?" };
  const run = async () => {
    if (busy) return; busy = true;
    while (online && queue.length) { const batch = queue.splice(0); batch.forEach((q) => note(q.d, "Sending")); await sleep(still ? 0 : 250); await go(1, batch.length > 1 ? `${batch.length} messages` : "1 message"); batch.forEach((q) => { add(B, q.text, false); note(q.d, "Delivered"); }); await sleep(still ? 0 : 800); const r = answers[batch.at(-1).text] ?? "See you there!"; const mine = add(B, r, true, "Sending"); await go(-1, "1 reply"); note(mine, "Delivered"); add(A, r, false); }
    busy = false;
  };
  const say = (text) => { queue.push({ text, d: add(A, text, true, online ? "Sending" : "Waiting, saved") }); run(); };
  const setNet = (v) => { online = v; net.textContent = v ? "Online" : "Offline"; net.className = v ? "" : "off"; press(cut, !v); cut.textContent = v ? "Cut the connection" : "Reconnect"; if (v) run(); };
  both.forEach((f) => f.style.setProperty("--fx", `${-reach()}px`)); add(A, "Hi! I like your bicycle.", true, "Delivered"); add(B, "Hi! I like your bicycle.", false);
  $$("[data-say]", el).forEach((b) => (b.onclick = () => { touched = true; say(b.dataset.say); })); cut.onclick = () => { touched = true; setNet(!online); };
  addEventListener("resize", () => { if (!busy) { both.forEach((f) => { f.style.transition = "none"; f.style.setProperty("--fx", `${-reach()}px`); }); } });
  const demo = [() => say("Is it still available?"), null, null, null, () => setNet(false), () => say("Can I see it today?"), () => say("I can pay in cash."), null, () => setNet(true), null, null, null, null, null]; let i = 0;
  every(scene, 1500, () => { if (!touched) { demo[i]?.(); i = (i + 1) % demo.length; } });
}

/* Porcelain tiles: a small design system */
{
  const box = $("#tiles"), tiles = $$(".tile", box), dk = $("#dk"), sr = $("#sr");
  const name = (e) => e.getAttribute("aria-label") ?? (e.matches("input") ? e.parentElement.firstChild.textContent : e.textContent);
  const tell = (e) => { const st = e.getAttribute("role"), p = e.getAttribute("aria-pressed"); sr.textContent = "“" + (e.type === "range" ? `Distance, slider, ${e.value} kilometres` : e.matches("input") ? `Search, edit text, ${e.value || "blank"}` : st ? `${name(e)}, ${st}, ${e.getAttribute("aria-checked") === "true" ? (st === "switch" ? "on" : "checked") : st === "switch" ? "off" : "not checked"}` : `${name(e)}, ${p === null ? "button" : `toggle button, ${p === "true" ? "pressed" : "not pressed"}`}`) + "”"; };
  for (const e of $$("button,input", box)) { for (const t of ["focus", "pointerenter", "input"]) e.addEventListener(t, () => tell(e)); e.addEventListener("click", () => { if (e.hasAttribute("aria-checked")) e.setAttribute("aria-checked", e.getAttribute("aria-checked") !== "true"); else if (e.closest(".c-seg")) $$(".c-seg button").forEach((b) => press(b, b === e)); else if (e.hasAttribute("aria-pressed")) press(e, !pressed(e)); tell(e); }); }
  dk.onclick = () => { const v = !pressed(dk); press(dk, v); tiles.forEach((t, i) => { if (still) return t.classList.toggle("dk", v); setTimeout(() => { t.classList.remove("flip"); void t.offsetWidth; t.classList.add("flip"); setTimeout(() => t.classList.toggle("dk", v), 250); }, ((i % 4) + Math.floor(i / 4)) * 70); }); };
}

/* Map routes */
{
  const el = $("#map"), puck = $("#puck"), eta = $("#eta"), mins = { church: 8, tu: 14, wonder: 17 }; let to = "church", path, len, t = 0;
  const draw = () => { const k = Math.min(1, t), at = (q) => path.getPointAtLength(Math.max(0, Math.min(len, q))), p = at(len * k), a = at(len * k - 7), b = at(len * k + 7); puck.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI})`); path.style.strokeDasharray = `${len} ${len}`; path.style.strokeDashoffset = -len * k; eta.textContent = k > 0.99 ? "You have arrived" : `${Math.max(1, Math.round(mins[to] * (1 - k)))} min`; };
  const pick = (v) => { to = v; el.dataset.to = v; path = $("#r-" + v); len = path.getTotalLength(); t = 0; $$("[data-to]", el).forEach((b) => press(b, b.dataset.to === v)); draw(); };
  $$(".dir [data-to]", el).forEach((b) => (b.onclick = () => pick(b.dataset.to))); pick("church"); loop(el, (dt) => { t += (dt * 78) / len; if (t > 1.250) t = 0; draw(); });
}

/* House: book a job, watch it get done */
{
  const el = $("#house"), rooms = $$(".room", el), rows = $$("#jobs li"), worker = $("#worker"), spots = [[152, 220], [400, 220], [214, 354], [412, 354]]; let run = 0, next = 1, touched = false;
  const set = (i, s) => { rooms[i].classList.toggle("on", s === "on"); rooms[i].classList.toggle("done", s === "ok"); rows[i].className = s; $("em", rows[i]).textContent = { "": "Booked", on: "In progress", ok: "Done" }[s]; };
  const stand = (i) => { worker.style.transform = `translate(${spots[i][0]}px,${spots[i][1]}px)`; };
  const job = async (i) => { const me = ++run; rows.forEach((r, k) => r.className === "on" && set(k, "ok")); stand(i); set(i, "on"); await sleep(2600); if (me === run) { set(i, "ok"); if (rows.every((r) => r.className === "ok")) { await sleep(1800); if (me === run) rows.forEach((_, k) => k !== i && set(k, "")); } } };
  stand(0); set(0, "ok"); $$("[data-job]", el).forEach((b) => (b.onclick = () => { touched = true; job(+b.dataset.job); })); every(el, 3800, () => { if (!touched) { job(next); next = (next + 1) % 4; } });
}

/* Knowledge graph under the Bastei */
{
  const el = $("#dig"), bs = $$("[data-t]", $(".find", el)); let touched = false, i = 0; const pick = (b) => { el.dataset.on = b.dataset.t; bs.forEach((o) => press(o, o === b)); };
  bs.forEach((b) => (b.onclick = () => { touched = true; pick(b); })); every(el, 3600, () => touched || pick(bs[(i = (i + 1) % 4)]));
}

/* Projects */
{
  const p = $$("#team .att span"), n = $("#att"); let i = 5; const draw = () => { p.forEach((e, k) => e.classList.toggle("in", k < i)); n.textContent = i; }; draw(); every($("#team"), 900, () => { i = i >= 8 ? 2 : i + 1; draw(); });
  const g = $("#crates"), P = [1, 2, 3, 4].map((k) => $("#g" + k)), L = P.map((q) => q.getTotalLength()), board = $("#board"), teams = ["Elbe", "Saxony", "Loschwitz"].map((name, k) => { const li = document.createElement("li"); li.innerHTML = `<b>${name}</b><span></span>`; board.append(li); return { li, v: 420 - k * 35 }; });
  const rank = () => [...teams].sort((a, b) => b.v - a.v).forEach((t, k) => { t.li.style.transform = `translateY(${k * 32}px)`; t.li.lastChild.textContent = t.v; }); rank();
  const crates = Array.from({ length: 9 }, (_, k) => { const e = document.createElementNS("http://www.w3.org/2000/svg", "rect"); for (const [a, v] of [["width", 14], ["height", 14], ["rx", 3], ["x", -7], ["y", -7]]) e.setAttribute(a, v); g.append(e); return { e, t: k / 9, a: k % 2, b: 2 + ((k * 7) % 2) }; });
  const step = (dt) => { for (const c of crates) { c.t = (c.t + dt / 5) % 1; const first = c.t < 0.5, k = first ? c.a : c.b, q = P[k].getPointAtLength(L[k] * (first ? c.t * 2 : c.t * 2 - 1)); c.e.setAttribute("transform", `translate(${q.x} ${q.y})`); } }; step(0); loop($("#game"), step); every($("#game"), 900, () => { teams[(Math.random() * 3) | 0].v += 10 + ((Math.random() * 40) | 0); rank(); });
  const el = $("#sort"); let a, x, y; const reset = () => { a = [62, 28, 91, 45, 12, 78, 36, 100, 54, 20, 70, 84]; x = y = 1; }, show = () => [...el.children].forEach((b, k) => { b.style.height = `${a[k] * 1.450}px`; b.className = k === y ? "hot" : ""; }); reset(); a.forEach(() => el.append(document.createElement("i"))); show();
  every(el, 230, () => { if (x >= a.length) { if (++x > a.length + 7) reset(); else y = -1; } else if (y > 0 && a[y - 1] > a[y]) { [a[y - 1], a[y]] = [a[y], a[y - 1]]; y--; } else y = ++x; show(); });
}
