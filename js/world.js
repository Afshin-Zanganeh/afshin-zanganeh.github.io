// The living part of the scene: trams, boats, light, and a camera that follows the page.
import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { buildCity, GROUND } from "./city.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const smooth = (t) => t * t * (3 - 2 * t);

function buildTram() {
  const mat = {
    yellow: new THREE.MeshPhysicalMaterial({ color: 0xf7b200, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1d2a31, roughness: 0.08, metalness: 0.2, clearcoat: 1, emissive: 0xffd08a, emissiveIntensity: 0 }),
    screen: new THREE.MeshPhysicalMaterial({ color: 0x131c22, roughness: 0.06, metalness: 0.2, clearcoat: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2c3438, roughness: 0.7 }), grey: new THREE.MeshStandardMaterial({ color: 0xb9c0c0, roughness: 0.6 }),
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1cf, emissiveIntensity: 1.4 }), tail: new THREE.MeshStandardMaterial({ color: 0xb3261b, emissive: 0xff2a18, emissiveIntensity: 0.7 }),
  };
  const W = 4.3, half = 7.6, put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const slab = (g, pts, m, w, bevel = 0.22) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); put(g, new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 }).translate(0, 0, -(w - bevel * 2) / 2), m); };
  const doors = [];
  const car = (end) => {
    const g = new THREE.Group(), b = -half + 0.5, f = end ? half + 2.1 : half - 0.5;
    slab(g, [[b, 0.85], [f - 0.35, 0.85], [f, 1.5], [f - 0.3, 2.35], [b, 2.35]], mat.yellow, W);
    slab(g, [[b, 2.3], [f - 0.5, 2.3], [f - (end ? 1.8 : 0.5), 4.6], [b, 4.6]], mat.glass, W - 0.16);
    if (end) { slab(g, [[f - 3.2, 2.42], [f - 0.36, 2.42], [f - 1.6, 4.5], [f - 3.2, 4.5]], mat.screen, W - 0.06, 0.2); slab(g, [[f - 3.75, 2.2], [f - 3.25, 2.2], [f - 3.85, 4.8], [f - 4.35, 4.8]], mat.yellow, W + 0.02, 0.16); }
    slab(g, [[b, 4.55], [f - (end ? 1.9 : 0.4), 4.55], [f - (end ? 2.7 : 0.5), 5.15], [b, 5.15]], mat.yellow, W, 0.2);
    put(g, new RoundedBoxGeometry(half * 1.1, 0.5, 2.7, 2, 0.14), mat.grey, -0.6, 5.5, 0); put(g, new RoundedBoxGeometry(2.4, 0.36, 2.2, 2, 0.1), mat.dark, end ? 4.6 : 5, 5.42, 0);
    put(g, new THREE.BoxGeometry(half * 1.7, 0.7, 3.4), mat.dark, 0, 0.55, 0);
    for (const x of end ? [-4.6, 1.9] : [-3.4, 3.4]) for (const z of [-1, 1]) for (const k of [-1, 1]) { const d = put(g, new RoundedBoxGeometry(1.06, 3.3, 0.1, 2, 0.04), mat.yellow, x + k * 0.54, 2.75, z * (W / 2 + 0.02)); const q = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.7, 0.06), mat.glass); q.position.z = z * 0.04; d.add(q); doors.push([d, x + k * 0.54, k]); }
    for (let x = b + 0.6; x < f - 4; x += 2.05) for (const z of [-1, 1]) put(g, new THREE.BoxGeometry(0.1, 2.1, 0.06), mat.dark, x, 3.45, z * (W / 2 - 0.04)).castShadow = false;
    for (const x of [-4, 4]) for (const z of [-1.05, 1.05]) for (const k of [-0.9, 0.9]) put(g, new THREE.CylinderGeometry(0.46, 0.46, 0.25, 16).rotateX(Math.PI / 2), mat.dark, x + k, 0.48, z);
    if (end) for (const z of [-1.45, 1.45]) put(g, new THREE.SphereGeometry(0.24, 12, 8).scale(0.6, 0.8, 1.5), end > 0 ? mat.head : mat.tail, f + 0.08, 1.75, z);
    return g;
  };
  const cars = [car(1), car(0), car(-1)], group = new THREE.Group();
  cars.forEach((c) => group.add(c));
  const p = new THREE.Group(), rod = (a, c) => { const d = c.clone().sub(a), o = put(p, new THREE.CylinderGeometry(0.06, 0.06, d.length(), 6), mat.dark); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  for (const z of [-0.5, 0.5]) { rod(V(-1, 0, z), V(1, 1.3, z)); rod(V(1, 1.3, z), V(-0.6, 2.6, z)); } rod(V(-0.6, 2.6, -1.3), V(-0.6, 2.6, 1.3)); p.position.set(-3, 5.7, 0); cars[1].add(p);
  const joints = [0, 1].map(() => put(group, new RoundedBoxGeometry(2, 4, W - 0.5, 2, 0.2), mat.dark));
  return { group, cars, joints, doors, mat };
}

function buildSteamer() {
  const g = new THREE.Group(), m = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), white = m(0xf7f4ea), green = m(0x2f6e58), black = m(0x2b2f31), yellow = m(0xe9b53a), glass = m(0x4d5f68, 0.2);
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  const hull = (l, w) => { const s = new THREE.Shape(); s.moveTo(-l, -w * 0.7); s.quadraticCurveTo(-l * 1.1, 0, -l, w * 0.7); s.lineTo(l * 0.6, w); s.quadraticCurveTo(l * 0.95, w * 0.7, l * 1.15, 0); s.quadraticCurveTo(l * 0.95, -w * 0.7, l * 0.6, -w); s.closePath(); return s; };
  add(new THREE.ExtrudeGeometry(hull(22, 3.4), { depth: 1.9, bevelEnabled: false }).rotateX(-Math.PI / 2), white, 0, 0.2); add(new THREE.ExtrudeGeometry(hull(22.1, 3.5), { depth: 0.4, bevelEnabled: false }).rotateX(-Math.PI / 2), green, 0, 0.1);
  add(new THREE.BoxGeometry(32, 2.2, 5), white, -2, 3.2); add(new THREE.BoxGeometry(30.5, 1.1, 5.1), glass, -2, 3.4); add(new THREE.BoxGeometry(35, 0.2, 6.6), white, -2, 4.4); add(new THREE.BoxGeometry(13, 2, 4), white, -1, 5.5); add(new THREE.BoxGeometry(12, 0.9, 4.1), glass, -1, 5.7); add(new THREE.BoxGeometry(27, 0.18, 5.6), white, -2, 7);
  for (let x = -14; x < 11; x += 3) for (const z of [-2.6, 2.6]) add(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 5), white, x, 5.7, z);
  for (const z of [-4.2, 4.2]) { add(new THREE.CylinderGeometry(3, 3, 1.6, 24, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), white, 1, 2, z); add(new THREE.CylinderGeometry(2.1, 2.1, 1.7, 24, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), green, 1, 2, z); }
  add(new THREE.CylinderGeometry(0.6, 0.7, 5.6, 14), black, 5, 9.4); add(new THREE.CylinderGeometry(0.68, 0.68, 0.9, 14), yellow, 5, 10.6);
  return g;
}

// Morning haze, warm afternoon, blue hour. The page picks a point between them.
const MOODS = [
  { top: 0x9fc0cf, low: 0xe9eee9, sun: 0xfff0d2, si: 3.3, dir: [170, 150, 190], hemi: 1.35, ground: 0xcbbf9f, env: 0.5, exp: 0.98, lit: 0, water: 0x5f8d92, fog: 0.00125 },
  { top: 0x7fa6c0, low: 0xf6dcb8, sun: 0xffc98a, si: 3.6, dir: [250, 92, 130], hemi: 1.0, ground: 0xc9a77c, env: 0.45, exp: 1, lit: 0.18, water: 0x4d7c86, fog: 0.0014 },
  { top: 0x24507c, low: 0xe9b48c, sun: 0xffa870, si: 0.8, dir: [300, 46, 40], hemi: 1.15, ground: 0x4c5a6a, env: 0.24, exp: 1.02, lit: 1, water: 0x1c3a4a, fog: 0.0011 },
];

// Camera positions for each chapter: where it stands, what it looks at, how far along the line the tram is.
export const SHOTS = [
  { s: 0.066, pos: V(118, 21, 74), look: V(-62, 30, -92), fov: 33, tall: { pos: V(150, 40, 128), look: V(-54, 34, -92), fov: 40 } },
  { s: 0.099, pos: V(44, 17, -8), look: V(-34, 21, -92), fov: 46, tall: { pos: V(62, 26, 24), look: V(-20, 24, -96), fov: 56 } },
  { s: 0.19, pos: V(128, 17, -48), look: V(58, 25, -118), fov: 48, tall: { pos: V(142, 26, -20), look: V(70, 27, -112), fov: 58 } },
  { s: 0.262, pos: V(108, 30, -168), look: V(196, 20, -126), fov: 50, tall: { pos: V(96, 44, -186), look: V(190, 20, -128), fov: 58 } },
  { s: 0.56, pos: V(300, 36, 32), look: V(424, 24, -96), fov: 46, tall: { pos: V(296, 56, 74), look: V(426, 26, -100), fov: 54 } },
  { s: 0.615, pos: V(210, 78, 236), look: V(30, 22, -120), fov: 40, tall: { pos: V(150, 120, 330), look: V(20, 26, -110), fov: 50 } },
];

export class World {
  constructor(el) {
    this.el = el;
    const r = this.r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.FogExp2(0xffffff, 0.0013);
    this.cam = new THREE.PerspectiveCamera(40, 1, 1, 3000);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: V(0, 1, 0) } },
      vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform vec3 top,low,sun,dir;varying vec3 d;void main(){vec3 n=normalize(d);float h=clamp(n.y*4.2,0.,1.);vec3 c=mix(low,top,pow(h,.62));float g=max(dot(n,normalize(dir)),0.);c+=sun*(pow(g,7.)*.16+pow(g,90.)*.3);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
    s.add(this.sky);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); s.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 3), small = innerWidth < 760;
    sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.35; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -210, right: 210, top: 210, bottom: -210, near: 10, far: 900 }); s.add(sun, sun.target);
    // Soft reflections come from a tiny painted sky
    const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;void main(){float h=normalize(d).y;vec3 c=h>0.?mix(vec3(1.,.95,.86),vec3(.5,.68,.8),pow(h,.5)):vec3(.52,.48,.4);c+=vec3(2.2,1.9,1.4)*smoothstep(.93,.97,dot(normalize(d),normalize(vec3(.6,.6,.5))));gl_FragColor=vec4(c,1.);}" })));
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(env, 0.02).texture; pm.dispose();

    Object.assign(this, buildCity()); s.add(this.group);
    this.len = this.curve.getLength();
    // Water
    const n = 256, px = new Uint8Array(n * n * 4), waves = Array.from({ length: 34 }, (_, i) => { const f = 2 + i * 0.85, a = i * 2.399; return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), 1 / (1 + f * 0.32), i * 1.7]; }), H = (x, y) => waves.reduce((v, [a, b, w, o]) => v + Math.sin(((a * x + b * y) / n) * 6.28319 + o) * w, 0);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * 0.9, dy = (H(x, y + 1) - H(x, y - 1)) * 0.9, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4; px[i] = 127 * (1 - dx / l); px[i + 1] = 127 * (1 - dy / l); px[i + 2] = 127 * (1 + 1 / l); px[i + 3] = 255; }
    const tex = new THREE.DataTexture(px, n, n); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
    this.water = new Water(new THREE.PlaneGeometry(2400, 124), { textureWidth: small ? 384 : 768, textureHeight: small ? 384 : 768, waterNormals: tex, sunDirection: V(0, 1, 0), sunColor: 0xffffff, waterColor: 0x5f8d92, distortionScale: 0.55, fog: true, alpha: 1 });
    this.water.rotation.x = -Math.PI / 2; this.water.position.set(100, 1.6, -4); this.water.material.uniforms.size.value = 3.4; s.add(this.water);
    // Vehicles
    this.main = buildTram(); this.others = [0.3, 0.8].map((o) => Object.assign(buildTram(), { o })); s.add(this.main.group, ...this.others.map((t) => t.group));
    this.boats = [[-160, 1, 24], [250, -1, -24]].map(([x, d, z]) => { const g = buildSteamer(); g.position.set(x, 1.5, z); g.rotation.y = d < 0 ? Math.PI : 0; g.userData = { d }; s.add(g); return g; });
    // Lamp light at dusk
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,225,170,1)"); g.addColorStop(0.2, "rgba(255,190,110,.45)"); g.addColorStop(1, "rgba(255,170,80,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.halo = new THREE.Points(new THREE.BufferGeometry().setFromPoints(this.lamps), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); s.add(this.halo);

    this.t = 0; this.p = 0; this.mood = 0; this.enter = 0; this.pointer = [0, 0]; this.eye = V(0, 0, 0); this.aim = V(0, 0, 0); this.quality = 1; this.door = 0;
    this.resize();
  }
  resize() {
    const w = innerWidth, h = this.el.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h))) * this.quality;
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.tall = clamp((1.35 - w / h) / 0.75, 0, 1);
    // On wide screens the text sits on the left, so the view shifts right
    const shift = this.tall > 0.6 ? 0 : 0.13 * w; this.cam.setViewOffset(w, h, -shift, this.tall > 0.6 ? -h * 0.1 : 0, w, h); this.cam.updateProjectionMatrix();
  }
  place(tram, s, side) {
    const at = (d) => { const u = (((s - d / this.len) % 1) + 1) % 1, p = this.curve.getPointAt(u), t = this.curve.getTangentAt(u); return [p.x - t.z * side, p.z + t.x * side]; };
    const gap = 16.4, dir = side > 0 ? 1 : -1, pts = [];
    tram.cars.forEach((c, i) => {
      const k = i * gap * dir, [ax, az] = at(k - 4.5 * dir), [bx, bz] = at(k + 4.5 * dir);
      c.position.set((ax + bx) / 2, GROUND + 0.12, (az + bz) / 2); c.rotation.y = Math.atan2(-(az - bz), ax - bx) + (i === 2 ? Math.PI : 0); pts.push([ax, az, bx, bz]);
    });
    tram.joints.forEach((j, i) => { const [x, z] = at((i + 0.5) * gap * dir), [x2, z2] = at((i + 0.5) * gap * dir + 0.5 * dir); j.position.set(x, GROUND + 2.9, z); j.rotation.y = Math.atan2(-(z - z2), x - x2); });
  }
  shot(p) {
    const i = Math.min(SHOTS.length - 2, Math.floor(p)), f = smooth(clamp((p - i - 0.12) / 0.76, 0, 1)), a = SHOTS[i], b = SHOTS[i + 1], k = this.tall, mix = (key, o) => { const A = a[key], B = b[key]; return key === "fov" ? lerp(lerp(A, a.tall[key], k), lerp(B, b.tall[key], k), f) : o.copy(A).lerp(a.tall[key], k).lerp(new THREE.Vector3().copy(B).lerp(b.tall[key], k), f); };
    mix("pos", this.eye); mix("look", this.aim); this.eye.y += Math.sin(f * Math.PI) * (i === 3 ? 48 : i === 4 ? 14 : 7);
    this.cam.fov = mix("fov"); return lerp(a.s, b.s, f);
  }
  light(m) {
    const i = Math.min(MOODS.length - 2, Math.floor(m)), f = m - i, a = MOODS[i], b = MOODS[i + 1], c = (k) => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), f), n = (k) => lerp(a[k], b[k], f), u = this.sky.material.uniforms;
    u.top.value = c("top"); u.low.value = c("low"); u.sun.value = c("sun"); this.scene.fog.color = c("low").lerp(c("top"), 0.14 + 0.42 * clamp(m - 1, 0, 1)); this.scene.fog.density = n("fog");
    this.sun.color = c("sun"); this.sun.intensity = n("si"); this.dir = V(...a.dir).lerp(V(...b.dir), f); u.dir.value.copy(this.dir);
    this.hemi.color = c("top").lerp(new THREE.Color(0xffffff), 0.45); this.hemi.groundColor = c("ground"); this.hemi.intensity = n("hemi"); this.scene.environmentIntensity = n("env"); this.r.toneMappingExposure = n("exp");
    const L = n("lit"); this.mats.lit.emissiveIntensity = L * L * 2.4; this.mats.lamp.emissiveIntensity = L * 3; this.halo.material.opacity = L ** 2 * 0.85;
    for (const t of [this.main, ...this.others]) t.mat.glass.emissiveIntensity = 0.04 + L * L * 1.1;
    const w = this.water.material.uniforms; w.waterColor.value = c("water"); w.sunColor.value = c("sun").multiplyScalar(0.45); w.sunDirection.value.copy(this.dir).normalize();
  }
  /** p is the chapter on the route, mood the time of day (0 morning, 1 afternoon, 2 blue hour). */
  render(dt, { p, mood, still }) {
    const k = still ? 1 : 1 - Math.exp(-dt * 3.4);
    this.p += (p - this.p) * k; this.mood += (mood - this.mood) * k;
    if (!still) { this.t += dt; this.enter = Math.min(1, this.enter + dt / 5.5); } else this.enter = 1;
    const { t, cam } = this, idle = still ? 0 : 1, s = this.shot(clamp(this.p, 0, SHOTS.length - 1)), e = 1 - (1 - this.enter) ** 3;
    this.place(this.main, s - (1 - e) * 0.045, 3);
    const rest = Math.abs(this.p - Math.round(this.p)) < 0.1 && this.enter > 0.98; this.door += ((rest ? 1 : 0) - this.door) * (still ? 1 : Math.min(1, dt * 3)); for (const [d, x, q] of this.main.doors) d.position.x = x + q * this.door * 0.82;
    for (const o of this.others) this.place(o, o.o - (t * 11) / this.len, -3);
    for (const g of this.boats) { g.position.x += g.userData.d * dt * 3.2 * idle; if (Math.abs(g.position.x - 60) > 460) g.position.x = 60 - g.userData.d * 450; g.position.y = 1.5 + Math.sin(t * 0.9 + g.position.z) * 0.08; }
    this.light(this.mood);
    const intro = still ? 0 : (1 - e) * 1;
    cam.position.copy(this.eye).add(V(Math.sin(t * 0.13) * 2.4 * idle - intro * 46 + this.pointer[0] * 3, Math.sin(t * 0.17) * 1 * idle + intro * 20 - this.pointer[1] * 1.6, intro * 46));
    cam.lookAt(this.aim); cam.updateProjectionMatrix();
    // Keep the detailed shadow area where the camera is looking
    const c = cam.position.clone().lerp(this.aim, 0.62); c.x = Math.round(c.x / 8) * 8; c.z = Math.round(c.z / 8) * 8; this.sun.target.position.set(c.x, 0, c.z); this.sun.position.copy(this.dir).add(this.sun.target.position);
    this.water.material.uniforms.time.value = t * 0.32; this.sky.position.copy(cam.position);
    this.r.render(this.scene, cam);
  }
}
