// The walk through the tunnels of the Poltva, from one settlement to the next.

import * as THREE from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";
import { EffectComposer } from "./vendor/postprocessing/EffectComposer.js";
import { OutputPass } from "./vendor/postprocessing/OutputPass.js";
import { RenderPass } from "./vendor/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./vendor/postprocessing/UnrealBloomPass.js";
import { BUILDERS } from "./settlements.js";
import { dressModel } from "./hall.js";
import { People } from "./people.js";
import { COLOURS, NAMES, PLAN } from "./plan.js";
import { Net, PATH_Y } from "./river.js";
import { Sound } from "./sound.js";
import { loadTextures, setMaterials, shared } from "./surfaces.js";
import { TEXTS } from "./texts.js";
import { World } from "./world.js";

const $ = (id) => document.getElementById(id);
const EYE = 1.62, WALK = 2.9, RUN = 6.2, REACH = 3.4, LIGHTS = 8, HOME = "sukhyi_brid";
const json = async (path, body) => {
  const r = await fetch(path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

// ---- the picture ----

const canvas = $("view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 1, 0.06, 95);
scene.background = new THREE.Color(0x020201);
scene.fog = new THREE.FogExp2(0x0d0b08, 0.026);
const air = new THREE.HemisphereLight(0x6f6552, 0x2a2219, 0.5);
// everything lies in a root that is moved so that the walker is never far from the middle: big numbers are coarse
const root = new THREE.Group(); scene.add(root); root.add(air, camera);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.6, 1.0);
composer.addPass(bloom); composer.addPass(new OutputPass());
function fit() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
  bloom.setSize(w * renderer.getPixelRatio() / 2, h * renderer.getPixelRatio() / 2);  // the glow is soft anyway
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener("resize", fit); fit();

// ---- the world ----

const loader = new GLTFLoader();
let net, world, people, hand = null, state = { water: { cm: 45, state: "normal", rain: false } };
const MODELS = ["hall_structure", "hall_tiers", "hall_props", "hall_boards", "lamp", "oil_lantern", "sych_things", "basket", "hanging_loads", "small_things", "zone_4_supper",
  "sluice_works_gates", "left_behind", "figure"];

async function build() {
  const [route, colours, now] = await Promise.all([json("assets/route.json"), json("assets/materials.json"), json("/api/state").catch(() => null),
    loadTextures(["brick_relief", "slab_relief", "wood_grain", "wall_stains", "wall_runs", "surface_noise", "surface_relief", "cloth_weave"])]);
  if (now) state = now;
  setMaterials(colours);
  const loaded = Object.fromEntries(await Promise.all(MODELS.map(async (n) => [n, await loader.loadAsync(`assets/${n}.glb`)])));
  // the water stands in the tunnels as the rain in Lviv has it
  const level = THREE.MathUtils.clamp((state.water.cm - 60) / 90, -0.55, 0.16);
  shared.uWater.value = level;
  const models = {};
  for (const n of MODELS) if (n !== "figure") { models[n] = dressModel(loaded[n].scene); models[n].updateMatrixWorld(true); }
  people = new People(loaded.figure);
  net = new Net(route, PLAN, COLOURS);
  const hour = new Date().getHours() + new Date().getMinutes() / 60, day = THREE.MathUtils.clamp(Math.sin((hour - 7.5) / 9 * Math.PI) * 1.6, 0, 1);
  world = new World(root, net, { models, people, lamps: route.lamps }, BUILDERS, { level, day, rain: state.water.rain });
  // the lantern in the hand
  const l = loaded.oil_lantern.scene.clone(true); l.scale.setScalar(0.27); l.position.set(0.36, -0.4, -0.62); l.rotation.y = 0.4; camera.add(l); hand = l;
  l.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = true; o.material = new THREE.MeshBasicMaterial({ color: o.material.isMeshBasicMaterial ? 0xffb765 : 0x130c07 }); } });
}

// ---- light: the nearest lamps of all ----

const pool = Array.from({ length: LIGHTS }, () => { const l = new THREE.PointLight(0xffffff, 0, 12, 1.7); root.add(l); return { l, of: null, share: 0 }; });
const lantern = new THREE.PointLight(0xffb56b, 6, 24, 1.15); lantern.position.set(0.3, -0.3, -0.25); camera.add(lantern);
let lit = true, lastPick = 0;

function light(dt, t) {
  const eye = camera.position;
  if (t - lastPick > 0.25) {
    lastPick = t;
    const all = [];
    for (const u of world.live) if (Math.hypot(u.x - eye.x, u.z - eye.z) < u.r + 45) for (const x of u.kit.lights) if (!x.off) all.push([x, x.pos.distanceTo(eye) / Math.sqrt(x.power)]);
    const near = all.sort((a, b) => a[1] - b[1]).slice(0, LIGHTS).map((x) => x[0]);
    for (const p of pool) p.keep = near.includes(p.of);
    for (const x of near) if (!pool.some((p) => p.of === x)) { const free = pool.find((p) => !p.keep && p.share < 0.02) ?? pool.find((p) => !p.of); if (free) { free.of = x; free.keep = true; free.share = 0; } }
  }
  const wheel = { low: 0.72, normal: 1, high: 1.2 }[state.water.state];
  for (const p of pool) {
    p.share += ((p.keep ? 1 : 0) - p.share) * Math.min(1, dt * 5);
    if (!p.of) continue;
    const x = p.of, low = x.wheel && state.water.state === "low";
    const flicker = x.still ? 1 : 1 + Math.sin(t * 9 + x.phase) * 0.025 + Math.sin(t * 23.7 + x.phase * 3) * 0.02 - (low && Math.sin(t * 1.3 + x.phase) > 0.93 ? 0.3 : 0);
    p.l.position.copy(x.pos); p.l.color.copy(x.color); p.l.distance = x.range; p.l.intensity = x.power * p.share * flicker * (x.wheel ? wheel : 1);
  }
  lantern.intensity = lit ? 8.5 * (1 + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 17.1) * 0.025) : 0;
  if (hand) hand.visible = lit;
}

// ---- walking ----

const keys = new Set(), eye = { yaw: 0, pitch: 0, y: PATH_Y };
const me = { x: 3.9, y: PATH_Y, z: 12.6, step: 0, bob: 0 };
let going = false, talking = null, reading = null, sound = null, here = null;

/** To another place at once, with everything round it built. */
function put(x, z, y = PATH_Y) {
  me.x = x; me.z = z; me.y = eye.y = y;
  centre(true); world.tend(x, z, { all: true }); here = world.whereIs(x, z); lastPick = -1;
}
function centre(now) {
  const far = Math.hypot(me.x + root.position.x, me.z + root.position.z), home = Math.hypot(me.x, me.z) < 400;
  if (home && root.position.lengthSq() || !home && (now || far > 700)) root.position.set(home ? 0 : -Math.round(me.x / 64) * 64, 0, home ? 0 : -Math.round(me.z / 64) * 64);
}

const TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35];
function walk(dt) {
  const f = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
  const r = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
  const run = keys.has("ShiftLeft") || keys.has("ShiftRight");
  let moved = 0;
  if ((f || r) && !talking && !reading) {
    const n = Math.hypot(f, r), way = Math.atan2(-Math.sin(eye.yaw) * f + Math.cos(eye.yaw) * r, -Math.cos(eye.yaw) * f - Math.sin(eye.yaw) * r);
    let left = Math.min(0.6, (run ? RUN : WALK) * dt) * Math.min(1, n);
    while (left > 1e-4) {
      const part = Math.min(0.07, left); left -= part;
      let went = false;
      for (const turn of TURNS) {               // straight on, or along whatever stands in the way
        const l = part * Math.cos(turn), x = me.x + Math.sin(way + turn) * l, z = me.z + Math.cos(way + turn) * l, y = world.stand(x, z, me.y);
        if (y === null) continue;
        me.x = x; me.z = z; left -= Math.abs(y - me.y) * 0.9; me.y = y; moved += l; went = true; break;
      }
      if (!went) break;
    }
  }
  eye.y += (me.y - eye.y) * Math.min(1, dt * 14);
  me.bob += moved; me.step += moved;
  if (me.step > (run ? 1.05 : 0.74)) {
    me.step = 0;
    sound?.play(me.y > PATH_Y + 0.03 && !here?.room?.stony ? here?.room?.metal ? "step_metal_" : "step_wood_" : "step_stone_", 0.3);
  }
  camera.position.set(me.x, eye.y + EYE + Math.sin(me.bob * 4.3) * 0.022, me.z);
  camera.rotation.set(eye.pitch, eye.yaw, Math.sin(me.bob * 2.15) * 0.0025, "YXZ");
  if (hand) hand.position.y = -0.4 + Math.sin(me.bob * 4.3 + 0.6) * 0.008;
}

const look = (dx, dy) => { eye.yaw -= dx * 0.0021; eye.pitch = THREE.MathUtils.clamp(eye.pitch - dy * 0.0021, -1.4, 1.4); };
document.addEventListener("mousemove", (e) => { if (document.pointerLockElement === canvas) look(e.movementX, e.movementY); });
let drag = null;  // where the browser does not give the mouse away one drags
canvas.addEventListener("pointerdown", (e) => { if (going && !talking && !reading) { drag = e.pointerId; canvas.requestPointerLock?.()?.catch?.(() => {}); canvas.focus(); } });
canvas.addEventListener("pointermove", (e) => { if (drag === e.pointerId && document.pointerLockElement !== canvas) look(e.movementX * 1.6, e.movementY * 1.6); });
addEventListener("pointerup", () => { drag = null; });
addEventListener("blur", () => keys.clear());
addEventListener("keydown", (e) => {
  if (!going || e.target.closest?.("textarea, input") || e.metaKey || e.ctrlKey) return;
  if (reading) { if (e.code === "KeyE" || e.code === "Escape") { e.preventDefault(); closeRead(); } return; }
  keys.add(e.code);
  if (e.code === "KeyL") lit = !lit;
  if (e.code === "KeyE" && !talking && !e.repeat && atHand) { e.preventDefault(); if (atHand.person) openTalk(atHand.person); else if (atHand.read) openRead(atHand.read); else atHand.act.does({ sound, act: atHand.act, state }); }
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.code));

// ---- where one is, and who is there ----

let atHand = null, whereText = "", promptText = "";
const known = (r) => r.id in NAMES && NAMES[r.id].kind !== "find", metres = (n) => `${Math.max(0, Math.round(n / 5) * 5)} м`;
/** The next known place each way: up and down this water, and into what leaves it. */
function around(h) {
  const list = [], from = { river: h.river, s: h.s };
  const next = (river, s, way) => {
    const rooms = river.rooms.filter((r) => known(r) && r !== h.room && (r.s - s) * way > 0).sort((a, b) => (a.s - b.s) * way);
    if (rooms.length) return rooms[0];
    if (way < 0 && river.leaves) { const { river: up, room } = river.leaves, best = [-1, 1].map((w) => next(up, room.s, w)).filter(Boolean).sort((a, b) => Math.abs(a.s - room.s) - Math.abs(b.s - room.s)); return best[0]; }
    return null;
  };
  for (const way of [1, -1]) { const r = next(h.river, h.s, way); if (r) list.push(r); }
  if (h.room?.gives) { const r = next(net.rivers[h.room.gives], 0, 1); if (r) list.push(r); }
  return list.map((r) => [NAMES[r.id].name, net.way(from, { river: r.river, s: r.s })]).sort((a, b) => a[1] - b[1]);
}
function lookAround() {
  here = world.whereIs(me.x, me.z) ?? here;
  if (here) {
    const name = here.room && NAMES[here.room.id]?.name, more = around(here).map(([n, m]) => `${n} ${metres(m)}`).join(", ");
    const text = `${name ?? "У тунелі"}${more ? `. ${name ? "Далі" : "До оселень"}: ${more}` : ""}`;
    if (text !== whereText) $("where").textContent = whereText = text;
  }
  atHand = null;
  let absent = null, best = REACH;
  const near = (p, reach) => { const d = Math.hypot(p.x - me.x, p.z - me.z); return Math.abs(p.y - me.y - 0.9) < 1.7 && d < reach ? d : Infinity; };
  for (const u of world.live) {
    for (const p of u.who) if (p.operator) { const d = near({ x: p.at.x, y: p.at.y + 0.9, z: p.at.z }, REACH); if (d < best) { if (p.out) absent = p; else { best = d; atHand = { person: p }; } } }
    for (const x of u.kit.reads) { const d = near(x.pos, x.reach); if (d < Math.min(best, x.reach)) { best = d; atHand = { read: x.id }; } }
    for (const x of u.kit.acts) { const d = near(x.pos, x.reach); if (!x.off && d < Math.min(best, x.reach)) { best = d; atHand = { act: x }; } }
  }
  if (going) for (const u of world.live) for (const w of u.kit.whens) if (!w.done && Math.hypot(w.pos.x - me.x, w.pos.z - me.z) < w.reach && Math.abs(w.pos.y - me.y - 0.9) < 1.7) { w.done = true; w.does({ sound, state }); }
  let text = "";
  if (atHand?.person) text = `E, ${atHand.person.asleep ? "розбудити" : "заговорити"}: ${atHand.person.name}`;
  else if (atHand?.read) text = `E, читати: ${TEXTS[atHand.read]?.title ?? ""}`;
  else if (atHand) text = `E, ${typeof atHand.act.words === "function" ? atHand.act.words() : atHand.act.words}`;
  else if (absent) text = `${absent.name} зараз не тут, а в дорозі або в гостях.`;
  if (text !== promptText) $("prompt").textContent = promptText = text;
  $("prompt").hidden = !text || Boolean(talking || reading) || !going;
}

/** Whoever is out does not stand at the table; one sees it on the way there. */
const about = new Map();
async function whoIsHere() {
  for (const u of world.live) for (const p of u.who) {
    if (!p.operator || p.operator === "home") continue;
    Object.assign(p, about.get(p.operator));
    try { const got = await json(`/api/place?id=${p.operator}`), now = { out: !got.here, asleep: !got.awake }; about.set(p.operator, now); Object.assign(p, now); } catch { /* the world is not running: the figures stay */ }
  }
}

function openRead(id) {
  const t = TEXTS[id]; if (!t) return;
  reading = id; keys.clear(); document.exitPointerLock?.();
  $("read-title").textContent = t.title; $("read-text").replaceChildren(...t.lines.map((l) => { const p = document.createElement("p"); p.textContent = l; return p; }));
  $("read").hidden = false; $("prompt").hidden = true; $("read-close").focus();
}
function closeRead() { reading = null; $("read").hidden = true; canvas.focus(); canvas.requestPointerLock?.()?.catch?.(() => {}); }
$("read-close").onclick = closeRead;

function drawTalk(lines, wait) {
  $("talk-lines").replaceChildren(...lines.map((r) => { const li = document.createElement("li"); li.textContent = r.text; if (r.mine) li.className = "mine"; return li; }));
  $("talk-wait").hidden = !wait; $("talk-wait").textContent = `${talking.name} думає…`;
  $("talk-lines").scrollTop = 1e9;
}
async function readTalk() {
  if (!talking) return;
  const w = talking;
  try {
    if (w.operator !== "home") { const got = await json(`/api/place?id=${w.operator}`); if (talking === w) { drawTalk(got.talk, got.talking); w.play(got.talking ? "look" : got.talk.at(-1) && !got.talk.at(-1).mine ? "talk" : "idle"); } }
    else { const [s, room] = await Promise.all([json("/api/state"), json("/api/room")]); if (talking === w) drawTalk(room.filter((r) => r.kind !== "event").slice(-12), s.talking); }
  } catch { $("talk-wait").hidden = false; $("talk-wait").textContent = "Світ не запущено, відповіді не буде."; }
}
async function openTalk(w) {
  talking = w; keys.clear(); document.exitPointerLock?.();
  $("talk").hidden = false; $("prompt").hidden = true; $("talk-who").textContent = w.name;
  w.before = w.now; w.turnBefore = w.body.rotation.y;
  w.body.rotation.y = Math.atan2(w.at.x - me.x, w.at.z - me.z) - w.body.parent.rotation.y; w.play("talk");
  drawTalk([], false); $("talk-text").focus();
  if (w.operator !== "home") await json("/api/arrive", { place: w.operator }).catch(() => {});
  readTalk();
}
function closeTalk() {
  if (!talking) return;
  talking.play(talking.before); talking.body.rotation.y = talking.turnBefore; talking = null;
  $("talk").hidden = true; canvas.focus(); canvas.requestPointerLock?.()?.catch?.(() => {});
}
$("talk-close").onclick = closeTalk;
$("talk").addEventListener("keydown", (e) => { if (e.key === "Escape") closeTalk(); });
$("talk-text").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("talk-form").requestSubmit(); } };
$("talk-form").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("talk-text").value.trim();
  if (!text || !talking) return;
  $("talk-text").value = "";
  try { await json("/api/say", talking.operator === "home" ? { text } : { text, place: talking.operator }); await readTalk(); }
  catch { $("talk-text").value = text; $("talk-wait").hidden = false; $("talk-wait").textContent = "Не вдалося сказати. Текст лишився в полі."; }
};

// ---- together ----

let slow = 0; const mood = { lived: 0, bright: 0 };
const smooth = THREE.MathUtils.smoothstep;
export function frame(dt, t) {
  shared.uTime.value = t;
  walk(dt); centre(false); world.tend(me.x, me.z); light(dt, t); people.update(dt, camera);
  let lived = 0, bright = 0;
  for (const u of world.live) {
    const far = Math.hypot(u.x - me.x, u.z - me.z) - u.r;
    if (far < 70) for (const does of u.kit.updates) does(dt, t, state, far);
    if (u.kind === "room" && far < 14) { const near = 1 - smooth(far, -2, 14), l = u.room.lived ?? 0; lived = Math.max(lived, near * l); bright = Math.max(bright, near * (u.room.bright ?? (NAMES[u.room.id]?.kind === "find" ? 0.75 : l))); }
    // what is hidden by a hundred metres of bends need not be drawn
    u.kit.group.visible = far < 95;
  }
  mood.lived += (lived - mood.lived) * Math.min(1, dt * 3); mood.bright += (bright - mood.bright) * Math.min(1, dt * 3);
  air.intensity = 0.95 + mood.bright * 3.4; scene.fog.density = 0.032 - mood.lived * 0.018;
  if ((slow += dt) > 0.2) { slow = 0; lookAround(); if (sound?.ready) sound.update(levels(t)); if (going) remember(t); }
  dimGlows(); renderer.info.reset(); composer.render(dt);
}
/** The glow round a lamp gets smaller as one comes close, or it would fill the picture. */
const glowAt = new THREE.Vector3(), eyeAt = new THREE.Vector3();
function dimGlows() {
  camera.getWorldPosition(eyeAt);
  for (const u of world.live) if (u.kit.halos && Math.hypot(u.x - me.x, u.z - me.z) < u.r + 4) for (const s of u.kit.halos) { const d = s.getWorldPosition(glowAt).distanceTo(eyeAt); s.scale.setScalar(s.userData.wide * Math.min(1, Math.max(0.08, (d - 0.2) / 2.6))); }
}
/** How loud everything is from here. */
function levels(t) {
  const l = { ambience_canal: 0.22, ambience_trickle: 0.1 * (1 - mood.lived), ambience_wind: 0.1 * (1 - mood.lived) };
  for (const u of world.live) for (const s of u.kit.sounds) {
    const d = Math.hypot(s.pos.x - me.x, s.pos.y - me.y - 1.5, s.pos.z - me.z); if (d > s.reach) continue;
    const v = s.volume * (1 - d / s.reach) ** 1.4;
    if (!s.every) { l[s.name] = Math.max(l[s.name] ?? 0, v); continue; }
    s.next ??= t + Math.random() * s.every[1];
    if (t > s.next) { s.next = t + s.every[0] + Math.random() * (s.every[1] - s.every[0]); const side = Math.sin(Math.atan2(s.pos.x - me.x, s.pos.z - me.z) - eye.yaw); sound.play(s.name, v, -side * 0.7, s.pitch ?? 1); }
  }
  return l;
}
/** Where one stood last, for the next time. */
let kept = 0;
function remember(t) {
  if (t - kept < 3 || !here) return;
  kept = t;
  try { localStorage.setItem("poltva-walk", JSON.stringify({ x: +me.x.toFixed(2), y: +me.y.toFixed(2), z: +me.z.toFixed(2), yaw: +eye.yaw.toFixed(2), river: here.river.id, s: Math.round(here.s) })); } catch { /* it is only a comfort */ }
}
/** The picture gets coarser when the computer does not keep up, and finer again when it does. */
const best = Math.min(devicePixelRatio, 1.5), pace = { sum: 0, count: 0, good: 0, top: best };
function keepPace(ms) {
  if (ms > 200) return;                       // the tab was hidden
  pace.sum += ms;
  if (++pace.count < 45) return;
  const mean = pace.sum / pace.count, now = renderer.getPixelRatio(); pace.sum = pace.count = 0;
  let next = now;
  if (mean > 19.5 && now > 0.7) { next = Math.max(0.7, now * 0.88); if (pace.good < 6) pace.top = Math.max(0.7, next); pace.good = 0; }
  else if (mean < 18 && ++pace.good > 14 && now < pace.top) { next = Math.min(pace.top, now * 1.1); pace.good = 0; }
  if (next !== now) { renderer.setPixelRatio(next); fit(); }
}
let before = 0;
function loop(now) { keepPace(now - before); frame(Math.min(0.05, (now - before) / 1000), now / 1000); before = now; requestAnimationFrame(loop); }


/** For checks: stand at a place of a water and look at another. */
window.walkTo = (river, s, side, s2, side2, y2 = 1.7, y = PATH_Y) => {
  const r = net.rivers[river], p = r.at(s, side), q = r.at(s2, side2); put(p[0], p[1], y); eye.yaw = Math.atan2(p[0] - q[0], p[1] - q[1]); eye.pitch = Math.atan2(y2 - y - EYE, Math.hypot(p[0] - q[0], p[1] - q[1])); keys.clear();
};
window.walkState = () => ({ x: me.x, y: me.y, z: me.z, where: whereText, prompt: promptText, stands: world.stand(me.x, me.z, me.y), info: { ...renderer.info.render }, units: world.live.length });
window.walk = { keys, me, eye, world: () => world, net: () => net, scene, root, pool, renderer, state: () => state, put, frame, openRead, closeRead, hand: () => atHand };
window.walkCost = () => { const gl = renderer.getContext(), t = performance.now(), px = new Uint8Array(4); for (let n = 0; n < 40; n++) { frame(0.016, n / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return (performance.now() - t) / 40; };

// ---- the beginning ----

/** Where one begins in a place: on the path, looking into it. */
function begin(id) {
  for (const river of Object.values(net.rivers)) for (const r of river.rooms) if (r.id === id) {
    const s = r.hall ? 12.6 : r.s + (r.closed === -1 ? 1 : -1) * (r.L - 1.6), side = r.hall ? 3.9 : null, st = river.stretches.find((q) => (r.closed === -1 ? q.a : q.b) === r);
    const p = river.section(s, st.look), at = river.at(s, side ?? Math.min(p.half - 0.6, p.edge + 0.75)), to = river.at(r.hall ? 10 : r.s, r.hall ? 7 : r.x1 * 0.45);
    let [x, z] = at;
    for (let n = 0; world.stand(x, z, PATH_Y) === null && n < 400; n++) { x = at[0] + Math.cos(n * 2.4) * n * 0.012; z = at[1] + Math.sin(n * 2.4) * n * 0.012; if (!n) world.tend(x, z, { all: true }); }
    put(x, z); eye.yaw = Math.atan2(at[0] - to[0], at[1] - to[1]); eye.pitch = 0; return;
  }
}
let last = null;
try { last = JSON.parse(localStorage.getItem("poltva-walk")); } catch { /* nothing kept */ }

function offer() {
  const make = (id) => { const b = document.createElement("button"); b.type = "button"; b.textContent = NAMES[id].name; b.onclick = () => go(() => begin(id)); const li = document.createElement("li"); li.append(b); return li; };
  const of = (kind) => Object.keys(NAMES).filter((id) => NAMES[id].kind === kind && id !== HOME);
  $("lived").replaceChildren(...of("settlement").map(make)); $("left").replaceChildren(...of("ruin").map(make));
  if (last && net.rivers[last.river] && !(last.river === "trunk" && Math.abs(last.s) < 30)) {
    const near = net.rivers[last.river].rooms.filter(known).sort((a, b) => Math.abs(a.s - last.s) - Math.abs(b.s - last.s))[0];
    $("again").hidden = false; $("again").textContent = near && Math.abs(near.s - last.s) <= near.L ? `Далі, де стояли: ${NAMES[near.id].name}` : `Далі, де стояли: тунель${near ? `, ${NAMES[near.id].name} за ${metres(Math.abs(near.s - last.s))}` : ""}`;
    $("again").onclick = () => go(() => { put(last.x, last.z, last.y); if (world.stand(last.x, last.z, last.y) === null) begin(near?.id ?? HOME); else eye.yaw = last.yaw; });
  }
}
function go(where) {
  $("start").hidden = true; where(); going = true; canvas.focus(); canvas.requestPointerLock?.()?.catch?.(() => {}); whoIsHere();
  sound = new Sound(); sound.start().catch((e) => console.warn("без звуку:", e.name));
}

try {
  await build(); begin(HOME); await whoIsHere(); renderer.compile(scene, camera); offer();
  world.changed = (u) => { if (u.kit && u.who.some((p) => p.operator)) whoIsHere(); };
  $("loading").hidden = true; $("ready").hidden = false; $("go").focus();
  requestAnimationFrame(loop);
  window.walkReady = true;
} catch (e) {
  $("loading").textContent = "Не вдалося підготувати тунелі. Деталі в консолі браузера.";
  throw e;
}
$("go").onclick = () => go(() => begin(HOME));
const events = new EventSource("/api/events");
events.onmessage = async () => { readTalk(); try { state = await json("/api/state"); } catch { /* it keeps the last */ } };
setInterval(whoIsHere, 60000);
