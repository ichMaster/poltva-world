// The passages behind the walls of the Academy, the Opera and the Brewery: three labyrinths with rooms of machines and
// tools. Each has a seed of its own, so that its ways stay the same whatever is built before it.

import { PATH_Y, R, belt, plan, vat } from "./parts.js";
import { maze } from "./maze.js";
import { barrel, bed, bench, bookHeap, bottle, bucket, chain, crate, cup, heap, jar, openBook, pipe, shelf, stool, table, tools, wheel } from "./things.js";

const Y = PATH_Y, CHALK = "paint:0.5,0.5,0.47", PAPER = "#241b13";
const BACK = { "z-": [0, 0, -1], "z+": [Math.PI, 0, 1], "x-": [R, -1, 0], "x+": [-R, 1, 0] };

/** Draws in a room of the labyrinth, y = 0 on its floor. back: the wall without a way that lies at -z of the drawing;
 *  the drawing gets half the width and half the depth. */
function inside(k, m, i, j, back, draw) {
  const [x, z] = m.at(i, j), [sx, sz] = m.size(i, j), [ry, a, b] = BACK[back];
  if (m.links.get(`${i},${j}`).some((q) => q[0] === i + a && q[1] === j + b)) throw new Error(`a way leads through the back wall of ${i},${j}`);
  k.sub(x, Y, z, ry, () => draw(b ? sx : sz, b ? sz : sx));
}
/** The same where the way ends: the back is the wall one comes to. */
function end(k, m, i, j, draw) { const [q] = m.links.get(`${i},${j}`), key = q[0] !== i ? (q[0] < i ? "x+" : "x-") : q[1] < j ? "z+" : "z-"; inside(k, m, i, j, key, draw); }
/** Words or things on a closed side of every crossing that has one. */
function corners(k, m, cols, rows, rooms, draw) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (rooms[`${i},${j}`]) continue; const ways = m.links.get(`${i},${j}`), back = Object.keys(BACK).find((b) => !ways.some((q) => q[0] === i + BACK[b][1] && q[1] === j + BACK[b][2])), next = ways.find((q) => m.far.get(`${q}`) < m.far.get(`${i},${j}`));
    draw({ i, j, n: j * cols + i, far: m.far.get(`${i},${j}`), ways, next, back, at: m.at(i, j) });
  }
}
/** An arrow on the floor from a crossing towards the next one on the way out. */
const arrow = (k, [x, z], [dx, dz], m = CHALK) => k.sub(x, Y + 0.012, z, Math.atan2(dx, dz), () => { k.box(m, 0.035, 0.003, 0.5, 0, 0, 0); for (const e of [-1, 1]) k.box(m, 0.03, 0.003, 0.2, e * 0.06, 0, 0.19, { ry: -e * 0.7 }); });
/** Something that can be done again only after a while. */
const once = (ms, does) => { let t = 0; return (o) => { if (performance.now() < t) return; t = performance.now() + ms; does(o); }; };
/** Several sounds one after another: [ms, kind, volume, pitch]. */
const play = (sound, list) => { for (const [ms, kind, v, pitch = 1] of list) setTimeout(() => sound?.play(kind, v, 0, pitch), ms); };
/** What is heard at once when a thing is used has to be there before. */
const ready = (k, x, z, ...kinds) => k.when(x, 1, z, 6, ({ sound }) => { if (sound?.ready) for (const n of kinds) sound.kind(n); });
/** A sound that a machine makes while it runs: its volume is set by the machine. */
const running = (k, name, x, y, z, reach = 9) => { k.sound(name, x, y, z, 0, reach); return k.sounds.at(-1); };
const lampAt = (k, x, h, z, o = {}) => k.lamp(x, h, z, { rope: 0.15, power: 7, range: 7.5, halo: 1.7, ...o });
/** A sheet of paper on a wall that faces +z. */
const paper = (k, words, x, y, z, w = 0.3, h = 0.4, height = 0.05) => { k.box("paper", w, h, 0.006, x, y, z, { rz: k.between(-0.03, 0.03) }); k.text(words, x, y, z + 0.006, { height, colour: PAPER, worn: 0.3 }); };
/** The board in the first passage: x is the side of the passage it hangs on. */
const notice = (k, id, words, side, z, x = 0) => { k.sub(x + side * 0.655, Y + 1.35, z, -side * R, () => { k.box("wood", 0.8, 0.5, 0.025, 0, 0, 0); k.text(words, 0, 0, 0.016, { height: 0.12, colour: PAPER, worn: 0.4 }); }); k.read(id, x + side * 0.4, Y + 1.2, z, 1.3); };

// ---- the Academy ----

const AK = { "1,1": { x: 2.1, z: 2.1, h: 2.35, arch: 0.6, wall: "yellow_brick", floor: "wood" }, "3,2": { x: 2.6, z: 2.6, h: 4.9, arch: 0.9, wall: "whitewash" }, "5,1": { x: 1.9, z: 1.9, h: 2.2, arch: 0.4, wall: "stone" }, "2,3": { x: 2.5, z: 1.9, h: 2.4, arch: 0.6, wall: "yellow_brick", floor: "wood" }, "0,2": { x: 2.2, z: 2.2, h: 2.4, arch: 0.5, wall: "plaster", floor: "wood" }, "5,3": { x: 2.2, z: 2.2, h: 2.5, arch: 0.8, wall: "zone_1_brick_dark" } };

/** A clock on a wall that faces +z. Returns its hands and how it goes: rate 1 is a true minute in a minute. */
function clock(k, x, y, z, r, { m = "wood_dark", face = "paint:0.8,0.77,0.66", rate = 1, at = 0, square = false } = {}) {
  const c = { at, rate };
  k.sub(x, y, z, 0, () => {
    if (square) k.box(m, r * 2.3, r * 2.3, 0.07, 0, 0, 0.035); else k.cyl(m, r * 1.13, r * 1.13, 0.07, 0, 0, 0.035, { along: "z", seg: 24 });
    k.cyl(face, r, r, 0.01, 0, 0, 0.074, { along: "z", seg: 24 }); for (let n = 0; n < 12; n++) { const a = n * Math.PI / 6; k.box("darkness", n % 3 ? 0.008 : 0.014, r * 0.14, 0.003, Math.sin(a) * r * 0.85, Math.cos(a) * r * 0.85, 0.08, { rz: -a }); }
    c.minute = k.part(0, 0, 0.09, () => k.box("darkness", 0.012, r * 0.8, 0.004, 0, r * 0.32, 0)); c.hour = k.part(0, 0, 0.085, () => k.box("darkness", 0.018, r * 0.55, 0.004, 0, r * 0.2, 0)); k.cyl("brass", 0.014, 0.014, 0.02, 0, 0, 0.09, { along: "z", seg: 8 });
  });
  c.show = () => { c.minute.rotation.z = -c.at / 60 * Math.PI * 2; c.hour.rotation.z = -c.at / 720 * Math.PI * 2; }; c.show();
  return c;
}

function clocks(k, W, D) {
  const all = [], add = (...a) => all.push(clock(k, ...a));
  // ten of them, each with its own hour
  add(-1.45, 1.75, -D + 0.01, 0.2, { rate: 1, at: 471 }); add(-0.75, 2.05, -D + 0.01, 0.16, { m: "brass", rate: 1.4, at: 95 }); add(-0.05, 1.7, -D + 0.01, 0.34, { rate: 0.8, at: 288, m: "iron" }); add(0.75, 2.1, -D + 0.01, 0.15, { square: true, rate: 2.2, at: 610 }); add(0.72, 1.55, -D + 0.01, 0.14, { m: "oak", rate: -1, at: 333 });
  for (const [e, list] of [[-1, [[-1.35, 1.75, 0.22, { rate: 0.6, at: 40, square: true }], [1.4, 1.95, 0.18, { rate: 3, at: 505, m: "brass" }]]], [1, [[-1.4, 2.0, 0.17, { rate: 1.1, at: 700 }], [1.35, 1.7, 0.24, { rate: 0, at: 192, m: "iron" }]]]]) k.sub(e * (W - 0.01), 0, 0, -e * R, () => { for (const [x, y, r, o] of list) add(x, y, 0, r, o); });
  // the tall one in the corner, with its pendulum
  k.sub(1.55, 0, -D + 0.2, 0, () => { k.box("oak", 0.5, 0.3, 0.36, 0, 0.15, 0); for (const e of [-1, 1]) k.box("oak", 0.05, 1.0, 0.3, e * 0.19, 0.8, 0); k.box("oak_black", 0.36, 1.0, 0.02, 0, 0.8, -0.14); k.box("oak", 0.5, 0.52, 0.36, 0, 1.56, 0); k.box("oak_black", 0.6, 0.06, 0.42, 0, 1.85, 0); k.sub(0, 0.95, 0, 0, () => k.ground.solid(k.m, 0.5, 1.9, 0.4)); add(0, 1.56, 0.14, 0.19, { m: "brass", rate: 1, at: 224 }); const p = k.part(0, 1.28, 0.02, () => { k.box("brass", 0.012, 0.72, 0.006, 0, -0.36, 0); k.cyl("brass", 0.08, 0.08, 0.02, 0, -0.74, 0, { along: "z", seg: 18 }); }); k.update((dt, t) => { p.rotation.z = Math.sin(t * 3.14) * 0.11; }); });
  let set = 0; k.update((dt) => { if (set > 0) { set -= dt; for (const c of all) { const d = ((720 - c.at % 720) % 720 + 720) % 720, way = d > 360 ? d - 720 : d; c.at += way * Math.min(1, dt * 2.6); } } else for (const c of all) c.at += c.rate * dt / 60 * 6; for (const c of all) c.show(); });
  k.act("звірити всі", 0, 1.2, -D + 0.5, once(9000, ({ sound }) => { set = 3.2; play(sound, [[0, "lamp_click_", 0.4], [500, "lamp_click_", 0.4, 1.2], [1000, "lamp_click_", 0.4], [1500, "lamp_click_", 0.4, 0.8]]); [2600, 2720, 2790, 3300, 3380, 4100, 4900].forEach((ms, n) => setTimeout(() => sound?.note([523, 659, 440, 587, 392, 698, 330][n], 0.16), ms)); }), 1.3);
  table(k, -1.5, 1.5, 0.6, 0.8, { m: "oak" }); openBook(k, -1.5, 0.78, 1.4, R); k.lantern(-1.55, 0.78, 1.75, { power: 5, range: 6.5 }); k.read("akad_hodynnyky", -1.4, 1.1, 1.4, 1.2);
  // what is left of an eleventh
  k.box("oak", 0.5, 0.05, 0.36, 1.5, 0.62, 1.6, { solid: true }); for (const e of [-1, 1]) k.box("wood_dark", 0.05, 0.6, 0.3, 1.5 + e * 0.2, 0.3, 1.6); for (const [x, z, r] of [[1.38, 1.55, 0.06], [1.52, 1.66, 0.045], [1.62, 1.54, 0.03], [1.46, 1.7, 0.025]]) k.cyl("brass", r, r, 0.012, x, 0.655, z, { seg: 14 }); k.box("brass", 0.1, 0.03, 0.08, 1.63, 0.66, 1.68);
  k.sound("tick", 0, 1.6, -D, 0.42, 6); k.sound("lamp_click_", -W, 1.7, 0, 0.12, 5, [0.9, 1.7]); k.sound("lamp_click_", W, 1.7, 0, 0.1, 5, [0.6, 1.3]); ready(k, 0, 0, "lamp_click_");
}

function pendulum(k, W, D) {
  // the wire hangs from the top of the vault, the weight goes over a bed of sand
  const top = 5.7, l = 5.28; k.cyl("sand", 1.22, 1.22, 0.16, 0, 0.08, 0, { seg: 30 }); k.cyl("wood_dark", 1.27, 1.27, 0.22, 0, 0.11, 0, { seg: 30, open: true }); k.cyl("wood_dark", 1.3, 1.3, 0.04, 0, 0.2, 0, { seg: 30, open: true });
  for (let n = 0; n < 24; n++) { const a = n * Math.PI / 12, up = n === 16 || n > 20, c = Math.cos(a), s = Math.sin(a); if (up) k.cyl("wood", 0.014, 0.018, 0.16, c * 1.0, 0.24, s * 1.0, { seg: 6 }); else k.cyl("wood", 0.014, 0.018, 0.16, c * 1.08, 0.178, s * 1.08, { seg: 6, rz: R, ry: k.between(-1, 1) - a }); }
  const plane = 21 * Math.PI / 12 - 0.06; for (let n = 0; n < 9; n++) k.box("paint:0.44,0.37,0.26", 1.7, 0.004, 0.012, 0, 0.162, 0, { ry: -(plane - n * 0.05) });
  k.cyl("iron", 0.09, 0.14, 0.14, 0, top + 0.03, 0, { seg: 12 }); const g = k.part(0, top, 0, () => { k.cyl("iron", 0.005, 0.005, l - 0.3, 0, -(l - 0.3) / 2, 0, { seg: 4 }); k.lathe("brass", [[0, -0.2], [0.012, -0.16], [0.02, -0.12], [0.1, -0.09], [0.145, 0], [0.12, 0.09], [0.03, 0.14], [0.02, 0.2], [0, 0.2]], 0, -l + 0.2, 0, { seg: 22 }); }), s = { a: 0.75, t: 0, grab: 0 };
  k.update((dt) => { s.t += dt; if (s.grab > 0) { s.grab -= dt; s.a += (0.98 - s.a) * Math.min(1, dt * 1.5); if (s.grab <= 0) s.t = 0; } else s.a = Math.max(0.3, s.a - dt * 0.0015); const f = s.a / l * (s.grab > 0 ? 1 : Math.cos(s.t * 1.36)); g.rotation.x = -f * Math.sin(plane); g.rotation.z = f * Math.cos(plane); });
  // a rope round it, on eight posts
  for (let n = 0; n < 8; n++) { const a = (n + 0.5) * Math.PI / 4, b = a + Math.PI / 4; k.cyl("iron", 0.02, 0.02, 0.85, Math.cos(a) * 1.5, 0.42, Math.sin(a) * 1.5, { seg: 7 }); k.cyl("iron", 0.09, 0.09, 0.02, Math.cos(a) * 1.5, 0.01, Math.sin(a) * 1.5, { seg: 10 }); k.rope(Math.cos(a) * 1.5, 0.82, Math.sin(a) * 1.5, Math.cos(b) * 1.5, 0.82, Math.sin(b) * 1.5, 0.1, { m: "paint:0.4,0.1,0.1" }); k.sub(0, 0.5, 0, n * Math.PI / 8, () => k.ground.solid(k.m, 2.9, 1, 0.6)); }
  k.act("відвести гирю і пустити", 0, 0.9, 0, once(6000, ({ sound }) => { s.grab = 2.2; play(sound, [[0, "rope_creak_", 0.4], [2200, "ambience_creak_", 0.18, 0.6]]); }), 2.15); ready(k, 0, 0, "rope_creak_");
  // the desk of the one who counts the pegs
  table(k, -W + 0.45, -D + 0.6, 0.6, 0.8, { m: "oak" }); openBook(k, -W + 0.45, 0.78, -D + 0.5, R); k.candle(-W + 0.35, 0.78, -D + 0.85, { light: true }); k.read("akad_maiatnyk", -W + 0.6, 1.1, -D + 0.7, 1.2); for (let n = 0; n < 9; n++) k.cyl("wood", 0.014, 0.018, 0.16, -W + 0.6 + (n % 3) * 0.03, 0.8, -D + 0.75 + n * 0.012, { seg: 6, along: "x" });
  lampAt(k, 1.5, 3.9, -1.5, { rope: 0.05, power: 11, range: 8 }); k.box("wood_dark", 0.1, 0.1, 2.4, 1.5, 3.98, -1.5); k.text("11° НА ГОДИНУ", 0, 2.3, -D + 0.02, { height: 0.2 }); for (const [x, z] of [[2.2, 2.2], [2.25, 1.85]]) crate(k, x, 0, z, { w: 0.4, h: 0.3, d: 0.3 });
}

function seismograph(k, W, D) {
  // a pillar that stands on the rock, not on the floor
  k.box("darkness", 1.9, 0.012, 0.95, 0, 0.006, -D + 0.55); k.box("stone", 1.7, 0.8, 0.75, 0, 0.4, -D + 0.55, { solid: true }); k.box("whitewash", 1.8, 0.05, 0.85, 0, 0.825, -D + 0.55);
  k.sub(0, 0.85, -D + 0.55, 0, () => {
    for (const e of [-1, 1]) k.box("iron", 0.05, 0.75, 0.05, -0.5 + e * 0.22, 0.37, -0.1); k.box("iron", 0.5, 0.05, 0.05, -0.5, 0.75, -0.1); k.cyl("iron", 0.006, 0.006, 0.36, -0.5, 0.56, -0.08, { seg: 5, rx: 0.1 }); k.ball("iron", 0.17, -0.5, 0.24, -0.04, { seg: 14 });
    const drum = k.part(0.48, 0.24, 0.0, () => { k.cyl("paint:0.09,0.085,0.08", 0.17, 0.17, 0.36, 0, 0, 0, { along: "x", seg: 26 }); for (let n = 0; n < 9; n++) k.cyl("paint:0.55,0.52,0.46", 0.1705, 0.1705, 0.003, -0.15 + n * 0.022, 0, 0, { along: "x", seg: 26, open: true }); for (const e of [-1, 1]) k.cyl("brass", 0.175, 0.175, 0.012, e * 0.185, 0, 0, { along: "x", seg: 26 }); k.box("brass", 0.01, 0.3, 0.02, 0.2, 0, 0); });
    for (const e of [-1, 1]) k.box("brass", 0.02, 0.26, 0.1, 0.48 + e * 0.23, 0.13, 0); k.box("brass", 0.14, 0.2, 0.16, 0.78, 0.1, 0); k.cyl("brass", 0.06, 0.06, 0.02, 0.78, 0.22, 0, { seg: 12 });
    const needle = k.part(-0.34, 0.42, 0, () => { k.cyl("brass", 0.005, 0.003, 0.72, 0.36, 0, 0, { along: "x", seg: 5 }); k.box("small_things_steel", 0.004, 0.06, 0.004, 0.72, -0.02, 0); }), s = { v: 0 };
    k.update((dt, t) => { drum.rotation.x += dt * 0.12; s.v *= Math.exp(-dt * 0.9); needle.rotation.y = 0.02 * Math.sin(t * 3.1) * 0.12 + s.v * Math.sin(t * 21) * 0.12; needle.rotation.z = -0.02 + s.v * Math.sin(t * 17) * 0.02; });
    k.act("тупнути", 0, 0.4, 0.75, once(1500, ({ sound }) => { s.v = 1; play(sound, [[0, "ambience_drop_stone_", 0.5, 0.5], [180, "lamp_click_", 0.3, 1.5], [330, "lamp_click_", 0.24, 1.4], [520, "lamp_click_", 0.2, 1.5], [800, "lamp_click_", 0.12, 1.3]]); }), 1.35);
  }); ready(k, 0, 0, "ambience_drop_stone_", "lamp_click_");
  // the strips: rolled up, and the one that is not to be rolled up
  shelf(k, W - 0.2, 0.95 + 0.25, 1.1, 1.9, 5, { ry: -R, d: 0.32, m: "wood", fill: (q, a, b, y) => { for (let x = a + 0.06; x < b; x += 0.13) if (q.chance(0.85)) q.cyl(q.pick(["paper", "paint:0.6,0.55,0.44"]), 0.055, 0.055, 0.24, x, y + 0.06, 0, { along: "z", seg: 10 }); } });
  k.sub(-W + 0.012, 1.5, 0, R, () => { k.box("paper", 3.3, 0.26, 0.004, 0, 0.35, 0); let y = 0; for (let n = 0; n < 130; n++) { const x = -1.6 + n * 0.0246, wild = Math.exp(-(((n - 78) / 9) ** 2)), to = k.between(-1, 1) * (0.008 + wild * 0.14); k.box("darkness", 0.006, Math.abs(to - y) + 0.005, 0.002, x, 0.35 + (to + y) / 2, 0.004); y = to; } k.text("ЛИСТОПАД 2077", 0.4, 0.12, 0.004, { height: 0.08, hand: true }); });
  crate(k, -W + 0.4, 0, 1.4, { w: 0.6, h: 0.5, d: 0.6, m: "oak" }); k.box("paper", 0.3, 0.004, 0.22, -W + 0.4, 0.51, 1.4, { ry: 0.3 }); k.candle(-W + 0.22, 0.5, 1.62, { dead: true, h: 0.07 }); k.read("akad_holka", -W + 0.5, 0.9, 1.35, 1.2);
  k.sound("tick", 0.4, 1.0, -D + 0.5, 0.2, 4.5); k.text("НЕ СПИРАТИСЯ", 0, 1.98, -D + 0.02, { height: 0.12 });
}

function riverModel(k, W, D, about) {
  const L = 2.05, z0 = -D + 0.12, z1 = -0.62, mid = (z0 + z1) / 2, c = (x) => mid + 0.22 * Math.sin(x * 1.75 + 0.6) + 0.08 * Math.sin(x * 4.1); table(k, 0, mid, 2 * L + 0.1, z1 - z0 + 0.06, { h: 0.74, m: "oak" });
  for (const e of [-1, 1]) { k.box("oak", 0.04, 0.24, z1 - z0, e * L, 0.84, mid); k.box("oak", 2 * L, 0.24, 0.04, 0, 0.84, e < 0 ? z0 : z1); }
  k.box("silt", 2 * L - 0.04, 0.02, z1 - z0 - 0.04, 0, 0.75, mid);
  // the banks: the land on both sides of the river, a step for every pace of the water
  for (let n = 0; n < 82; n++) { const x = -L + 0.045 + n * 0.0496, v = c(x), w = 0.075 + n * 0.0006, y = 0.14 + 0.025 * Math.sin(n * 0.16); for (const [a, b, h] of [[z0 + 0.02, v - w, y + 0.02 * Math.sin(n * 0.23 + 1)], [v + w, z1 - 0.02, y * 0.8]]) { k.box(["paint:0.36,0.31,0.21", "paint:0.34,0.295,0.2", "paint:0.35,0.31,0.22"][n % 3], 0.0502, h, b - a, x, 0.76 + h / 2, (a + b) / 2); if ((n * 7) % 11 < 4) k.ball("moss", 0.022 + (n % 3) * 0.008, x, 0.76 + h, a + (b - a) * ((n * 5) % 9 + 0.5) / 9, { sy: 0.7, seg: 9 }); } }
  const river = k.water(-L + 0.02, L - 0.02, z0 + 0.02, z1 - 0.02, 0.82, { colour: 0x3a5a5c, speed: 0.35, along: "x", bed: null }), base = river.position.y, s = { y: 0.4, want: 0 };
  // where people live there is a light; where nobody lives there is none
  const names = [["Перша Вода", -1.86, 1], ["Академія", -1.42, 1], ["Острів", -1.02, 0], ["Сухий Брід", -0.62, 1], ["Опера", -0.2, 1], ["Дубова Стеля", 0.22, 0], ["Перевіз", 0.72, 1], ["Старі Млини", 1.24, 1], ["Нижні Млини", 1.5, 0], ["Край", 1.86, 0]];
  names.forEach(([name, x, on], n) => { const e = n % 2 ? 1 : -1, z = c(x) + e * 0.17, h = 0.9; k.box("wood", 0.07, 0.05, 0.05, x, h + 0.02, z); k.box("rust", 0.08, 0.012, 0.06, x, h + 0.05, z); if (on) { k.ball("lamp_glass", 0.012, x, h + 0.075, z, { seg: 6 }); k.halo(x, h + 0.08, z, 0.22, 0.4); } k.cyl("iron", 0.003, 0.003, 0.16, x + 0.05, h + 0.08, z + e * 0.05, { seg: 4 }); k.box("paper", name.length * 0.019 + 0.03, 0.055, 0.003, x + 0.05, h + 0.17, z + e * 0.05); k.text(name, x + 0.05, h + 0.17, z + e * 0.05 + 0.003, { height: 0.042, colour: PAPER, worn: 0 }); });
  // the water comes from a can on the wall and goes into a bucket
  k.cyl("tin", 0.16, 0.16, 0.36, -L + 0.12, 1.62, z0 - 0.02, { seg: 16 }); k.box("wood_dark", 0.4, 0.04, 0.3, -L + 0.12, 1.42, z0); pipe(k, [[-L + 0.12, 1.42, z0 + 0.06], [-L + 0.12, 1.1, z0 + 0.06], [-L + 0.1, 1.05, c(-L)]], 0.015, "copper"); k.fall(0.05, 1.05, 0.86, -L + 0.1, c(-L), { out: 0.01 }); pipe(k, [[L, 0.8, c(L)], [L + 0.12, 0.76, c(L)], [L + 0.12, 0.34, c(L)]], 0.02, "copper"); bucket(k, L + 0.12, 0, c(L), { full: "paint:0.12,0.2,0.2" });
  const rush = running(k, "ambience_trickle", -L, 1, mid, 6); k.update((dt, t, now) => { const real = Math.max(0, Math.min(1, ((now?.water?.cm ?? 45) - 10) / 130)); if (s.want > 0) s.want -= dt; const to = s.want > 0 ? 0.98 : 0.18 + real * 0.5; s.y += (to - s.y) * Math.min(1, dt * 0.5); river.position.y = base - 0.02 + s.y * 0.075; rush.volume = 0.12 + (s.want > 0 ? 0.3 : 0); });
  k.act(() => (s.want > 0 ? "прикрутити краник" : "відкрутити краник: велика вода"), -L + 0.4, 1.1, z1 + 0.3, ({ sound }) => { s.want = s.want > 0 ? 0 : 26; play(sound, [[0, "lamp_click_", 0.4, 0.7], [250, "ambience_gurgle_", 0.35, 1.3]]); }, 1.2); ready(k, 0, 0, "lamp_click_", "ambience_gurgle_");
  k.board("РІЧКА", 0, 1.95, -D + 0.02, { height: 0.18, m: "oak" }); k.read("akad_richka", 0.6, 1.2, z1 + 0.25, 1.1); lampAt(k, 0, 2.95, mid + 0.35, { rope: 0.35, power: 6 });
  k.person("Cloak", "work_table", 1.55, 0, -0.32, 0, { coat: [0.2, 0.3, 0.33], hair: "dark", look: 0.6, is: { who: "ak_richka" } });
  k.sub(-W + 0.3, 0, D - 0.35, 0, () => { crate(k, 0, 0, 0, { w: 0.5, h: 0.42, d: 0.4 }); for (let n = 0; n < 7; n++) k.cyl("paper", 0.025, 0.025, 0.6, -0.15 + n * 0.05, 0.5, (n % 2) * 0.08 - 0.04, { rx: 0.15, rz: k.between(-0.2, 0.2), seg: 8 }); }); stool(k, 1.9, 1.35);
}

function printing(k, W, D) {
  // the hand press: two posts, a screw between them, a bed that slides out
  const s = { t: 9, n: 0 }; let bar, plate;
  k.sub(0.15, 0, -D + 0.85, 0, () => {
    for (const e of [-1, 1]) { k.box("iron", 0.14, 1.75, 0.18, e * 0.48, 0.88, 0); k.lathe("brass", [[0, 0], [0.07, 0], [0.05, 0.05], [0.07, 0.1], [0, 0.18]], e * 0.48, 1.87, 0, { seg: 12 }); k.box("iron", 0.24, 0.1, 0.5, e * 0.48, 0.05, 0); } k.box("iron", 1.15, 0.2, 0.22, 0, 1.76, 0); k.box("brass", 0.5, 0.1, 0.012, 0, 1.76, 0.116); k.box("iron", 0.95, 0.12, 0.3, 0, 0.62, 0);
    for (const e of [-1, 1]) k.box("small_things_steel", 0.03, 0.03, 1.7, e * 0.26, 0.7, 0.3); for (const e of [-1, 1]) k.box("iron", 0.05, 0.68, 0.05, e * 0.26, 0.34, 1.05); k.box("iron", 0.66, 0.05, 0.86, 0, 0.74, 0.62); k.box("darkness", 0.44, 0.03, 0.58, 0, 0.78, 0.62); k.box("paper", 0.4, 0.004, 0.52, 0, 0.798, 0.62); k.tilt(0, 1.06, 1.2, -0.7, 0, 0, () => { k.box("wood_dark", 0.6, 0.03, 0.04, 0, 0.3, 0); k.box("wood_dark", 0.6, 0.03, 0.04, 0, -0.35, 0); for (const e of [-1, 1]) k.box("wood_dark", 0.03, 0.68, 0.04, e * 0.29, -0.02, 0); k.box("paper", 0.42, 0.55, 0.004, 0, -0.02, 0.01); });
    plate = k.part(0, 0.98, 0, () => { k.box("iron", 0.62, 0.07, 0.5, 0, 0, 0); k.cyl("small_things_steel", 0.05, 0.05, 0.7, 0, 0.36, 0, { seg: 12 }); }); bar = k.part(0, 1.4, 0.06, () => { k.cyl("iron", 0.09, 0.09, 0.1, 0, 0, 0, { seg: 14 }); k.box("iron", 0.75, 0.035, 0.035, 0.4, 0, 0.1, { ry: -0.25 }); k.cyl("wood", 0.028, 0.028, 0.2, 0.84, 0, 0.21, { along: "x", seg: 8, ry: -0.25 }); });
    k.sub(0, 0.6, 0.35, 0, () => k.ground.solid(k.m, 1.1, 1.2, 1.6));
    k.act("потягнути за важіль", 0.75, 1.0, 0.75, once(3200, ({ sound }) => { s.t = 0; play(sound, [[0, "ambience_creak_", 0.4, 0.8], [700, "ambience_chain_", 0.3, 0.6], [1500, "ambience_creak_", 0.25, 1.1], [2300, "ambience_shuffle_", 0.4, 1.4]]); }), 1.3);
  }); ready(k, 0, 0, "ambience_creak_", "ambience_chain_", "ambience_shuffle_");
  // what is printed goes on the pile
  const pile = []; k.sub(1.55, 0, 1.5, 0, () => { table(k, 0, 0, 0.7, 0.8); for (let n = 0; n < 12; n++) k.box("paper", 0.42, 0.012, 0.54, k.between(-0.015, 0.015), 0.79 + n * 0.0125, 0, { ry: k.between(-0.05, 0.05) }); for (let n = 0; n < 6; n++) { const p = k.part(k.between(-0.02, 0.02), 0.945 + n * 0.012, 0, () => { k.box("paper", 0.42, 0.01, 0.54, 0, 0, 0); for (let r = 0; r < 9; r++) k.box("darkness", r ? 0.3 : 0.18, 0.001, 0.012, 0, 0.006, -0.2 + r * 0.045); }, k.between(-0.08, 0.08)); p.visible = false; pile.push(p); } });
  k.update((dt) => { if (s.t > 4) return; const was = s.t; s.t += dt; const f = s.t < 0.8 ? s.t / 0.8 : s.t < 1.3 ? 1 : Math.max(0, 1 - (s.t - 1.3) / 0.9); bar.rotation.y = -f * 1.1; plate.position.y = -f * 0.13; if (was < 2.3 && s.t >= 2.3) { s.n = (s.n + 1) % 7; pile.forEach((p, n) => { p.visible = n < s.n; }); } });
  // the letters in their cases
  k.sub(-1.45, 0, -D + 0.42, 0, () => { for (const e of [-1, 1]) k.box("wood_dark", 0.06, 1.0, 0.5, e * 0.5, 0.5, 0); for (const y of [0.25, 0.42, 0.59, 0.76]) { k.box("oak", 0.94, 0.12, 0.46, 0, y, 0); k.box("brass", 0.1, 0.02, 0.02, 0, y, 0.24); } k.tilt(0, 1.08, 0, 0.45, 0, 0, () => { k.box("oak", 1.05, 0.04, 0.6, 0, 0, 0); for (let a = 0; a <= 9; a++) k.box("wood_dark", 0.012, 0.05, 0.58, -0.51 + a * 0.113, 0.04, 0); for (let b = 0; b <= 5; b++) k.box("wood_dark", 1.03, 0.05, 0.012, 0, 0.04, -0.29 + b * 0.116); for (let n = 0; n < 45; n++) if (k.chance(0.8)) k.box("small_things_steel", 0.07, 0.03, 0.07, -0.453 + (n % 9) * 0.113, 0.03, -0.232 + Math.floor(n / 9) * 0.116); }); k.sub(0, 0.6, 0, 0, () => k.ground.solid(k.m, 1.05, 1.2, 0.55)); });
  paper(k, "КНИГА РІВНІВ\n47\n47\n47", -1.45, 1.75, -D + 0.012, 0.36, 0.44, 0.07); k.read("akad_druk", -1.0, 1.3, -D + 0.75, 1.1); k.person("Greatcoat", "work_table", -1.5, 0, -D + 1.05, 0, { coat: [0.18, 0.2, 0.22], hair: "grey", look: 0.3, is: { who: "ak_drukar" } });
  // ink, and what dries on a line
  table(k, -1.6, 1.6, 0.8, 0.7); k.box("stone", 0.4, 0.03, 0.4, -1.7, 0.795, 1.6); k.cyl("darkness", 0.12, 0.12, 0.004, -1.7, 0.813, 1.6, { seg: 14 }); k.cyl("wood", 0.045, 0.045, 0.3, -1.45, 0.86, 1.55, { along: "x", seg: 12, ry: 0.4 }); jar(k, -1.35, 0.78, 1.8, { fill: "darkness" }); for (const z of [0.95, 1.8]) { k.rope(-W, 2.42, z, W, 2.42, z, 0.05); for (let x = -1.7; x < 1.9; x += 0.44) if (k.chance(0.8)) { k.cloth("paper", 0.28, 0.36, x, 2.4, z, { wave: 0.012 }); for (let r = 0; r < 6; r++) k.box("darkness", r ? 0.2 : 0.12, 0.008, 0.001, x, 2.33 - r * 0.045, z + 0.022); } }
  lampAt(k, 0.1, 2.85, 0.1, { rope: 0.2, power: 7 }); k.candle(-0.95, 1.22, -D + 0.3, { light: true, h: 0.08 });
}

function orrery(k, W, D) {
  // the sun and the planets on their arms, all moved by one crank
  k.cyl("oak_black", 0.5, 0.42, 0.1, 0, 0.05, 0, { seg: 8 }); k.lathe("oak", [[0, 0.1], [0.3, 0.1], [0.12, 0.25], [0.1, 0.6], [0.2, 0.78], [0.34, 0.84], [0.34, 0.9], [0, 0.9]], 0, 0, 0, { seg: 20 }); k.cyl("brass", 0.42, 0.42, 0.03, 0, 0.92, 0, { seg: 28 }); k.cyl("brass", 0.03, 0.03, 0.32, 0, 1.08, 0, { seg: 10 }); k.ball("brass", 0.02, 0, 1.4, 0, {});
  const sun = k.part(0, 1.3, 0, () => { k.ball("lamp_glass", 0.1, 0, 0, 0, { seg: 16 }); }), glow = k.halo(0, 1.3, 0, 0.1, 0.55, 0xffc070), light = k.light(0, 1.42, 0, 0.1, 7, 0xffb868, false), s = { v: 0, a: 2.3 };
  const list = [[0.2, 0.016, "tin", 8], [0.3, 0.028, "paint:0.72,0.6,0.4", 5], [0.42, 0.03, "glass_blue", 3.2], [0.53, 0.022, "rust", 2.1], [0.7, 0.07, "ochre", 1.0], [0.88, 0.06, "paint:0.6,0.52,0.34", 0.62], [1.02, 0.042, "paint:0.4,0.55,0.55", 0.38], [1.14, 0.026, "darkness", -0.23]].map(([r, b, m, w], n) => { const y = 0.96 + n * 0.022, g = k.part(0, y, 0, () => { k.box(n === 7 ? "tin" : "brass", r, 0.008, 0.014, r / 2, 0, 0); k.cyl("brass", 0.006, 0.006, 1.3 - y, r, (1.3 - y) / 2, 0, { seg: 5 }); k.ball(m, b, r, 1.3 - y, 0, { seg: 14 }); if (n === 5) k.cyl("brass", 0.1, 0.1, 0.004, r, 1.3 - y, 0, { seg: 20, open: true, rz: 0.4 }); if (n === 2) k.ball("paint:0.7,0.7,0.68", 0.009, r + 0.05, 1.32 - y, 0, { seg: 6 }); k.cyl("brass", 0.05, 0.05, 0.016, 0, 0, 0, { seg: 12 }); }); g.rotation.y = n * 2.1; return [g, w]; });
  const crank = k.part(0.5, 0.72, 0.3, () => { k.cyl("iron", 0.015, 0.015, 0.4, -0.18, 0, 0, { along: "x", seg: 7 }); k.box("iron", 0.02, 0.2, 0.025, 0.02, -0.09, 0); k.cyl("wood", 0.018, 0.018, 0.1, 0.08, -0.18, 0, { along: "x", seg: 8 }); }), whirr = running(k, "wheel_rattle", 0, 1, 0, 6);
  k.update((dt) => { s.v *= Math.exp(-dt * 0.16); if (s.v < 0.01) s.v = 0; s.a += s.v * dt; for (const [g, w] of list) g.rotation.y += w * s.v * dt * 0.22; crank.rotation.x += s.v * dt * 1.2; const on = Math.min(1, s.v * 0.8); light.power = 0.1 + on * 6; glow.userData.wide = 0.1 + on * 1.3; whirr.volume = on * 0.16; sun.scale.setScalar(0.8 + on * 0.25); });
  k.sub(0, 0.6, 0, 0, () => k.ground.solid(k.m, 1.3, 1.2, 1.3)); k.sub(0, 0.6, 0, R / 2, () => k.ground.solid(k.m, 1.3, 1.2, 1.3));
  k.act("крутити корбу", 0.35, 1.0, 0.35, ({ sound }) => { s.v = Math.min(3.2, s.v + 1.3); sound?.play("ambience_chain_", 0.18, 0, 1.6); }, 1.9); ready(k, 0, 0, "ambience_chain_");
  // on the wall: stars that somebody pricked into tin, and what they are called
  k.box("paint:0.05,0.06,0.1", 2.6, 1.3, 0.01, 0, 1.7, -D + 0.01); for (let n = 0; n < 70; n++) k.ball("paint:0.75,0.75,0.68", k.between(0.004, 0.011), k.between(-1.25, 1.25), k.between(1.1, 2.3), -D + 0.02, { seg: 5, sz: 0.4 }); for (const [x, y] of [[-0.75, 1.9], [-0.5, 1.98], [-0.28, 1.93], [-0.05, 1.85], [0.0, 1.62], [0.3, 1.6], [0.34, 1.84]]) k.ball("paint:0.85,0.84,0.74", 0.018, x, y, -D + 0.02, { seg: 7, sz: 0.4 }); k.text("ВІЗ  (зі слів)", 0.2, 1.42, -D + 0.022, { height: 0.08, hand: true });
  bench(k, 0, -D + 0.35, 1.5, { h: 0.4 }); k.sub(W - 0.012, 1.4, -1.35, -R, () => paper(k, "СОНЦЕ\nдалі сім\nдалі не певні", 0, 0, 0, 0.4, 0.42, 0.075)); k.read("akad_nebo", W - 0.4, 1.2, -1.35, 1.2); shelf(k, -W + 0.18, 1.45, 1.1, 1.3, 3, { ry: R, d: 0.28, fill: (q, a, b, y) => { for (let x = a + 0.1; x < b; x += 0.2) if (q.chance(0.7)) q.pick([() => q.ball(q.pick(["paint:0.4,0.35,0.25", "tin", "glass_blue"]), 0.06, x, y + 0.06, 0, { seg: 12 }), () => wheel(q, x, y + 0.09, 0, 0.07, { m: "brass", thick: 0.01, along: "z", spokes: 4 }), () => bookHeap(q, x, y, 0, 2)])(); } });
}

export function* akademiiaDeep(k, room, about) {
  const seed = k.seed, D = 0.72; k.seed = 15; k.sub(room.x1, 0, 5.2, R);
  const m = yield* maze(k, { cols: 6, rows: 4, step: 4.6, mid: 2, entrances: [2, 4], loops: 0.22, rooms: AK, walls: ["yellow_brick", "brick_wall", "zone_1_slabs"] }); yield;
  // the numbers of the corners and the metres to the door: in paint, and again in chalk
  corners(k, m, 6, 4, AK, ({ i, j, n, far, next, back, at }) => {
    const metres = Math.round(far * 4.6 + 3), wrong = metres + [3, -2, 5, 1, -4][n % 5];
    if (back && m.dead.every((d) => `${d}` !== `${i},${j}`)) inside(k, m, i, j, back, () => { k.text(`ріг ${n + 1}\nдо дверей ${wrong} м`, 0, 1.62, -D + 0.015, { height: 0.12 }); if (n % 2) k.text(`${metres}`, 0.38, 1.4, -D + 0.015, { height: 0.15, hand: true, colour: "#f2f0e6" }); });
    if (next && n % 3 !== 1) arrow(k, at, [next[0] - i, next[1] - j]);
  }); yield;
  notice(k, "akad_khody", "ХОДИ\nномери рогів\nна стіні", 1, 1.6); k.candle(-0.5, Y, 2.0, { light: true }); k.lantern(9.2 - 0.5, Y, 1.4, { power: 4, range: 6 });
  inside(k, m, 1, 1, "x+", (W, H) => clocks(k, W, H)); yield; inside(k, m, 3, 2, "z-", (W, H) => pendulum(k, W, H)); yield; inside(k, m, 5, 1, "z-", (W, H) => seismograph(k, W, H)); yield; inside(k, m, 2, 3, "z+", (W, H) => riverModel(k, W, H, about)); yield; inside(k, m, 0, 2, "x-", (W, H) => printing(k, W, H)); yield; inside(k, m, 5, 3, "z+", (W, H) => orrery(k, W, H)); yield;
  { const [x, z] = m.at(3, 2); k.gloom(x - 2.6, x + 2.6, z - 2.6, z + 2.6, Y - 1, Y + 7); }
  // where the ways end
  end(k, m, 0, 0, () => { shelf(k, 0, -D + 0.17, 1.2, 1.7, 4, { d: 0.28, m: "rotten", fill: (q, a, b, y) => { for (let x = a; x < b - 0.12;) { const w = q.between(0.1, 0.19); q.box(q.pick(["paint:0.2,0.19,0.13", "paint:0.26,0.22,0.15", "paint:0.17,0.2,0.18"]), w * 0.9, q.between(0.2, 0.27), 0.22, x + w / 2, y + 0.13, 0.01, { rz: q.between(-0.06, 0.06) }); x += w; } } }); for (const [x, z] of [[-0.3, -0.05], [0.25, 0.05], [0.02, 0.18]]) k.cyl("paint:0.03,0.035,0.035", 0.17, 0.17, 0.004, x, 0.004, z, { seg: 14 }); bucket(k, 0.5, 0, 0.05, { full: "paint:0.05,0.06,0.06" }); k.read("akad_mokri", 0, 1.2, -0.3, 1.3); k.sound("ambience_drop_water_", 0, 1, -0.4, 0.5, 9, [1.2, 3.4]); });
  end(k, m, 5, 0, () => { k.board("ТУТ НІЧОГО НЕМА\nперевірено: 2044, 2058, 2071", 0, 1.55, -D + 0.02, { height: 0.075 }); k.box("wood", 0.03, 1.3, 0.03, 0.5, 0.65, -0.55, { rz: 0.12 }); k.lathe("straw", [[0.02, 0.34], [0.05, 0.3], [0.11, 0], [0, 0]], 0.43, 0, -0.53, { seg: 9, rz: 0.1 }); });
  end(k, m, 4, 3, () => { k.box("straw", 1.2, 0.12, 0.62, 0, 0.06, -0.38); k.box("cloth:0.3,0.33,0.36", 0.9, 0.05, 0.6, 0.12, 0.14, -0.38, { ry: 0.05 }); k.box("cloth:0.6,0.56,0.47", 0.3, 0.09, 0.42, -0.44, 0.16, -0.38, { rz: 0.1 }); for (let n = 0; n < 11; n++) k.box(n === 10 ? "paint:0.42,0.38,0.3" : "darkness", 0.014, 0.2, 0.004, -0.42 + n * 0.084, 1.4, -D + 0.012, { rz: k.between(-0.08, 0.08) }); clock(k, 0, 1.85, -D + 0.01, 0.15, { at: 492, rate: 0 }); k.candle(0.55, 0, 0.35, { dead: true, h: 0.05 }); k.read("akad_prospaly", 0, 1.2, -0.3, 1.3); });
  // left on the way: what was carried out of the archive and set down for a minute
  for (const [i, j, e] of [[2, 1, 1], [1, 2, -1], [4, 2, 1], [3, 0, -1]]) { const [x, z] = m.at(i, j), side = m.links.get(`${i},${j}`).some((q) => q[0] === i + e) ? null : e; if (side) bookHeap(k, x + side * 0.5, Y, z + 0.48, 3 + i); } k.sound("ambience_wind", 6, 1.5, 12, 0.18, 14); k.sound("ambience_shuffle_", 0, 1.5, 10, 0.12, 12, [9, 26]);
  k.m.copy(k.kept.pop()); k.seed = seed;
  // the two doors as they are seen from the hall
  for (const z of [5.2, -4]) k.text("ХОДИ", room.x1 - 0.03, 2.42, z, { ry: -R, height: 0.17 });
}

// ---- the Opera ----

const OP = { "2,1": { x: 2.7, z: 2.6, h: 3.9, wall: "soot_brick", floor: "wood", over: "wood_dark" }, "4,2": { x: 2.5, z: 2.4, h: 2.9, arch: 0.4, wall: "brick_wall", floor: "wood" }, "0,3": { x: 2.4, z: 2.4, h: 2.5, arch: 0.5, wall: "plaster" }, "2,3": { x: 2.8, z: 2.6, h: 2.9, wall: "zone_1_brick_dark", floor: "wood", over: "wood_dark" }, "0,1": { x: 1.95, z: 1.95, h: 2.3, arch: 0.4, wall: "plaster", floor: "wood" } };
const FACES = ["paint:0.7,0.62,0.45", "paint:0.62,0.42,0.3", "paint:0.58,0.5,0.4", "paint:0.68,0.5,0.35", "paint:0.45,0.35,0.28"];

/** A head of paper and glue, it looks along +z: king, goat, death or one of the people. */
function head(k, x, y, z, { kind = "folk", s = 1, ry = 0 } = {}) {
  k.sub(x, y, z, ry, () => {
    const m = kind === "death" ? "paint:0.74,0.72,0.66" : kind === "goat" ? "paint:0.3,0.24,0.2" : k.pick(FACES); k.cyl(m, 0.06 * s, 0.07 * s, 0.06 * s, 0, 0.03 * s, 0, { seg: 10 }); k.ball(m, 0.13 * s, 0, 0.19 * s, 0, { sy: 1.2, sz: 0.95, seg: 12 });
    for (const e of [-1, 1]) { k.ball("darkness", (kind === "death" ? 0.034 : 0.021) * s, e * 0.047 * s, 0.215 * s, 0.108 * s, { sz: 0.6, seg: 7 }); if (kind === "folk" || kind === "king") k.box("paint:0.12,0.08,0.06", 0.05 * s, 0.012 * s, 0.012 * s, e * 0.048 * s, 0.25 * s, 0.115 * s, { rz: e * k.between(-0.35, 0.35) }); }
    if (kind === "goat") { k.ball(m, 0.07 * s, 0, 0.13 * s, 0.13 * s, { sz: 1.5, seg: 9 }); k.lathe("straw", [[0.03, 0], [0.012, -0.12], [0, -0.14]], 0, 0.08 * s, 0.17 * s, { seg: 7, s }); for (const e of [-1, 1]) k.cyl("paint:0.6,0.54,0.4", 0.028 * s, 0.006 * s, 0.26 * s, e * 0.08 * s, 0.42 * s, -0.03 * s, { rx: -0.35, rz: -e * 0.25, seg: 7 }); }
    else if (kind === "death") { k.box("darkness", 0.09 * s, 0.008 * s, 0.01, 0, 0.1 * s, 0.112 * s); for (let n = 0; n < 6; n++) k.box("darkness", 0.005 * s, 0.03 * s, 0.01, (-0.035 + n * 0.014) * s, 0.1 * s, 0.112 * s); }
    else { k.lathe(m, [[0.022, 0], [0.026, 0.02], [0.008, 0.07], [0, 0.07]], 0, 0.17 * s, 0.14 * s, { seg: 7, s }); k.box(k.chance(0.5) ? "paint:0.4,0.1,0.08" : "darkness", k.between(0.04, 0.09) * s, 0.016 * s, 0.012, 0, 0.115 * s, 0.112 * s); if (k.chance(0.5)) k.box("straw", 0.13 * s, 0.03 * s, 0.02 * s, 0, 0.14 * s, 0.13 * s); k.ball(k.pick(["straw", "paint:0.14,0.1,0.08", "paint:0.4,0.38,0.36", "paint:0.35,0.15,0.08"]), 0.138 * s, 0, 0.23 * s, -0.025 * s, { sy: 1.0, seg: 11 }); }
    if (kind === "king") { k.cyl("brass", 0.12 * s, 0.135 * s, 0.07 * s, 0, 0.34 * s, 0, { open: true, seg: 14 }); for (let n = 0; n < 7; n++) { const a = n / 7 * 6.283; k.cyl("brass", 0.02 * s, 0.002, 0.07 * s, Math.cos(a) * 0.13 * s, 0.4 * s, Math.sin(a) * 0.13 * s, { seg: 5 }); } }
  });
}

function trap(k, W, D) {
  // the lift: a square of the stage that goes up and down between four posts
  const X = -1.55, Z = -D + 0.85, s = { y: 0, want: 0, v: 0 }; for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.1, 3.9, 0.1, X + a * 0.66, 1.95, Z + b * 0.66); for (const y of [0.05, 3.75]) for (const e of [-1, 1]) { k.box("wood_dark", 1.42, 0.09, 0.07, X, y, Z + e * 0.66); k.box("wood_dark", 0.07, 0.09, 1.42, X + e * 0.66, y, Z); }
  k.box("darkness", 1.2, 0.02, 1.2, X, 3.885, Z); k.box("fire", 1.16, 0.004, 0.012, X, 3.873, Z + 0.59); k.sub(X, 0.8, Z, 0, () => k.ground.solid(k.m, 1.4, 1.6, 1.4));
  const lift = k.part(X, 0.2, Z, () => { for (let n = 0; n < 5; n++) k.box("wood", 1.16, 0.05, 0.225, 0, 0, -0.464 + n * 0.232); k.box("wood_dark", 0.12, 0.1, 1.16, -0.4, -0.07, 0); k.box("wood_dark", 0.12, 0.1, 1.16, 0.4, -0.07, 0); k.cyl("iron", 0.5, 0.5, 0.025, 0, 0.85, 0, { open: true, seg: 22 }); for (const a of [0.8, 2.4, 3.9, 5.5]) k.cyl("iron", 0.014, 0.014, 0.85, Math.cos(a) * 0.5, 0.43, Math.sin(a) * 0.5, { seg: 6 }); k.cyl("wood_dark", 0.03, 0.03, 1.1, 0, 0.55, 0, { seg: 7 }); k.lathe("cloth:0.36,0.07,0.1", [[0.34, 0.05], [0.26, 0.5], [0.16, 0.85], [0.22, 1.0], [0.2, 1.15], [0.05, 1.24]], 0, 0, 0, { seg: 14 }); head(k, 0, 1.2, 0, { kind: "king", ry: 0 }); });
  // the windlass: a drum between two wheels, ropes over blocks to the lift
  const wx = 0.95, wz = -D + 0.95, wy = 1.15; for (const e of [-1, 1]) { k.box("wood_dark", 0.12, 1.35, 0.14, wx + e * 0.62, 0.62, wz - 0.3, { rx: 0.24 }); k.box("wood_dark", 0.12, 1.35, 0.14, wx + e * 0.62, 0.62, wz + 0.3, { rx: -0.24 }); k.box("wood_dark", 0.14, 0.16, 1.2, wx + e * 0.62, 0.08, wz); }
  const drum = k.part(wx, wy, wz, () => { k.cyl("oak", 0.2, 0.2, 1.05, 0, 0, 0, { along: "x", seg: 16 }); k.cyl("iron", 0.035, 0.035, 1.9, 0, 0, 0, { along: "x", seg: 8 }); for (let n = 0; n < 9; n++) k.cyl("rope", 0.213, 0.213, 0.03, -0.32 + n * 0.034, 0, 0, { along: "x", seg: 16 }); for (const e of [-1, 1]) { wheel(k, e * 0.82, 0, 0, 0.78, { m: "wood", thick: 0.07, spokes: 8, along: "x" }); for (let n = 0; n < 8; n++) { const a = (n + 0.5) / 8 * 6.283; k.cyl("wood", 0.02, 0.02, 0.24, e * 0.82, Math.cos(a) * 0.9, Math.sin(a) * 0.9, { seg: 6, rx: a }); } } });
  k.sub(wx, 0.8, wz, 0, () => k.ground.solid(k.m, 1.85, 1.6, 1.5)); k.rope(wx - 0.18, wy + 0.2, wz, wx - 0.18, 3.62, wz - 0.1, 0, { r: 0.018 }); k.rope(wx - 0.18, 3.66, wz - 0.1, X, 3.66, Z, 0.02, { r: 0.018 }); for (const [x, z] of [[wx - 0.18, wz - 0.1], [X, Z]]) { k.cyl("wood", 0.1, 0.1, 0.07, x, 3.66, z, { along: "z", seg: 14 }); k.box("iron", 0.04, 0.22, 0.12, x, 3.78, z); }
  const line = k.part(X, 3.6, Z, () => k.cyl("rope", 0.014, 0.014, 1, 0, -0.5, 0, { seg: 5 })); const rattle = running(k, "winch", wx, 1.2, wz, 10);
  k.update((dt) => { const d = s.want - s.y; s.v += ((Math.abs(d) < 0.02 ? 0 : Math.sign(d) * Math.min(0.42, Math.abs(d) * 1.5)) - s.v) * Math.min(1, dt * 3); s.y += s.v * dt; lift.position.y = s.y; drum.rotation.x += s.v * dt * 4.6; line.scale.y = Math.max(0.05, 3.6 - 0.2 - s.y); rattle.volume = Math.min(1, Math.abs(s.v) * 2.6) * 0.5; });
  k.act(() => (s.want ? "пустити донизу" : "крутити колесо: угору"), wx, 1.0, wz + 0.8, once(1200, ({ sound }) => { s.want = s.want ? 0 : 2.05; play(sound, [[0, "ambience_creak_", 0.5, 0.7], [600, "rope_creak_", 0.4], [2600, "ambience_creak_", 0.3, 0.8], [5600, "ambience_drop_stone_", s.want ? 0.12 : 0.4, 0.6]]); }), 1.5); ready(k, 0, 0, "ambience_creak_", "rope_creak_", "ambience_drop_stone_");
  // bags of sand that hold the scenes in balance
  for (let n = 0; n < 5; n++) { const x = W - 0.35, z = 0.95 + n * 0.3, y = 0.9 + ((n * 7) % 4) * 0.32; k.cyl("rope", 0.01, 0.01, 3.9 - y - 0.25, x, (3.9 + y + 0.25) / 2, z, { seg: 5 }); k.ball("sluice_works_sacking", 0.13, x, y, z, { sy: 1.5, seg: 10 }); k.cyl("rope", 0.045, 0.045, 0.05, x, y + 0.19, z, { seg: 8 }); } k.box("wood_dark", 0.08, 0.08, 1.7, W - 0.35, 3.6, 1.55); k.sub(W - 0.35, 1, 1.55, 0, () => k.ground.solid(k.m, 0.3, 1.8, 1.5));
  k.board("ЛЮК  угору 22", 0.95, 2.35, -D + 0.02, { height: 0.15 }); k.sub(-W + 0.02, 1.5, 1.3, R, () => paper(k, "Ірод\nСмерть\nперерва\nАнгел\nстілець", 0, 0, 0, 0.36, 0.46, 0.065)); k.read("op_liuk", -W + 0.5, 1.1, 1.3, 1.3); crate(k, -W + 0.45, 0, 2.05, { w: 0.6, h: 0.45, d: 0.5 }); cup(k, -W + 0.4, 0.45, 2.0);
  k.person("Porter", "look", 0.35, 0, 0.75, 2.6, { coat: [0.22, 0.17, 0.13], hair: "dark", look: 0.7, size: 1.02, is: { who: "op_mashynist" } }); lampAt(k, 0.2, 3.85, 0.4, { rope: 0.7, power: 10, range: 8.5 });
}

function weather(k, W, D) {
  // wind: slats of a drum under a stretched cloth
  const wind = { v: 0 }, thunder = { v: 0 }, rain = { v: 0 }; let drum, tin, tube;
  k.sub(-1.45, 0, -D + 0.75, 0, () => { for (const e of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.07, 1.15, 0.08, e * 0.55, 0.55, b * 0.28, { rx: -b * 0.3 }); drum = k.part(0, 1.05, 0, () => { for (const e of [-1, 1]) k.cyl("wood", 0.45, 0.45, 0.04, e * 0.42, 0, 0, { along: "x", seg: 22 }); for (let n = 0; n < 14; n++) { const a = n / 14 * 6.283; k.box("wood", 0.84, 0.045, 0.03, 0, Math.cos(a) * 0.46, Math.sin(a) * 0.46, { rx: a }); } k.cyl("iron", 0.025, 0.025, 1.4, 0, 0, 0, { along: "x", seg: 8 }); k.box("iron", 0.025, 0.24, 0.03, 0.7, -0.11, 0); k.cyl("wood", 0.02, 0.02, 0.14, 0.77, -0.22, 0, { along: "x", seg: 8 }); }); k.strip("cloth:0.5,0.46,0.37", [-0.36, 0.36].map((x) => Array.from({ length: 13 }, (_, n) => { const a = -2.0 + n * 0.29; return [x, 1.05 + Math.cos(a) * 0.5, Math.sin(a) * 0.5, x, n * 0.14]; }))); k.strip("cloth:0.5,0.46,0.37", [-0.36, 0.36].map((x) => Array.from({ length: 13 }, (_, n) => { const a = -2.0 + n * 0.29; return [x, 1.05 + Math.cos(a) * 0.5, Math.sin(a) * 0.5, x, n * 0.14]; })), { flip: true }); k.sub(0, 0.75, 0, 0, () => k.ground.solid(k.m, 1.3, 1.5, 1.0)); k.act("крутити вітер", 0.35, 1.0, 0.65, ({ sound }) => { wind.v = Math.min(9, wind.v + 4); sound?.play("ambience_creak_", 0.3, 0, 1.3); }, 1.25); });
  // thunder: a sheet of tin on two ropes
  k.box("wood_dark", 1.3, 0.08, 0.08, 0.75, 2.75, -D + 0.4); for (const e of [-1, 1]) k.cyl("rope", 0.01, 0.01, 0.3, 0.75 + e * 0.4, 2.56, -D + 0.4, { seg: 5 }); tin = k.part(0.75, 2.42, -D + 0.4, () => { for (let n = 0; n < 9; n++) k.box("tin", 0.95, 0.205, 0.008, 0, -0.1 - n * 0.2, Math.sin(n * 0.9) * 0.02, { rx: Math.cos(n * 0.9) * 0.1 }); for (const e of [-1, 1]) k.cyl("wood", 0.02, 0.02, 0.16, e * 0.3, -1.85, 0.0, { along: "x", seg: 8 }); }); k.sub(0.75, 1.2, -D + 0.35, 0, () => k.ground.solid(k.m, 1.0, 1.6, 0.4));
  k.act("трусонути бляхою", 0.75, 1.0, -D + 0.85, once(2600, ({ sound }) => { thunder.v = 1; play(sound, [[0, "ambience_drop_stone_", 0.8, 0.32], [160, "sluice_groan", 0.5, 0.8], [420, "ambience_drop_stone_", 0.6, 0.26], [900, "ambience_drop_stone_", 0.5, 0.3], [1500, "ambience_drop_stone_", 0.3, 0.24]]); }), 1.05);
  // rain: peas in a long drum of tin
  k.sub(1.62, 0, 1.55, 0, () => { for (const e of [-1, 1]) { k.box("wood_dark", 0.07, 0.95, 0.07, e * 0.62, 0.47, 0); k.box("wood_dark", 0.08, 0.06, 0.55, e * 0.62, 0.03, 0); } tube = k.part(0, 0.98, 0, () => { k.cyl("tin", 0.27, 0.27, 1.1, 0, 0, 0, { along: "x", seg: 20 }); for (const x of [-0.45, 0, 0.45]) k.cyl("rust", 0.278, 0.278, 0.04, x, 0, 0, { along: "x", seg: 20, open: true }); for (let n = 0; n < 26; n++) k.ball("iron", 0.012, k.between(-0.5, 0.5), Math.cos(n * 1.7) * 0.27, Math.sin(n * 1.7) * 0.27, { seg: 5 }); k.box("wood", 0.05, 0.5, 0.05, -0.6, 0, 0); k.box("wood", 0.05, 0.05, 0.5, -0.6, 0, 0); }); k.sub(0, 0.7, 0, 0, () => k.ground.solid(k.m, 1.3, 1.4, 0.55)); k.act("перевернути дощ", -0.1, 1.0, -0.5, ({ sound }) => { rain.v = Math.min(4, rain.v + 2.4); sound?.play("ambience_shuffle_", 0.4, 0, 1.5); }, 1.2); });
  const gale = running(k, "ambience_wind", -1.45, 1, -D + 0.7, 12), pour = running(k, "ambience_rain", 1.6, 1, 1.5, 11); ready(k, 0, 0, "sluice_groan", "ambience_drop_stone_", "ambience_creak_", "ambience_shuffle_");
  k.update((dt, t) => { wind.v *= Math.exp(-dt * 0.28); rain.v *= Math.exp(-dt * 0.35); thunder.v *= Math.exp(-dt * 1.3); drum.rotation.x += wind.v * dt; tube.rotation.x += rain.v * dt; tin.rotation.x = thunder.v * Math.sin(t * 24) * 0.09; tin.rotation.y = thunder.v * Math.sin(t * 17) * 0.05; gale.volume = Math.min(1, wind.v / 5); pour.volume = Math.min(0.9, rain.v / 2.2); });
  // the rest of the weather: snow in a box, a moon, lightning cut of tin
  crate(k, -W + 0.45, 0, 1.75, { w: 0.7, h: 0.5, d: 0.6 }); for (let n = 0; n < 40; n++) k.box("paper", 0.04, 0.004, 0.04, -W + 0.45 + k.between(-0.3, 0.3), 0.46 + k.between(0, 0.05), 1.75 + k.between(-0.24, 0.24), { ry: k.rnd() * 3, rx: k.between(-0.3, 0.3) }); k.sub(-W + 0.02, 0, 1.75, R, () => { k.text("СНІГ", 0, 0.95, 0.0, { height: 0.12, hand: true }); k.cyl("tin", 0.26, 0.26, 0.02, 0.55, 1.75, 0.02, { along: "z", seg: 24 }); for (const [x, y, a] of [[-0.3, 1.95, 0.5], [-0.24, 1.72, -0.6], [-0.28, 1.5, 0.5]]) k.box("tin", 0.06, 0.32, 0.01, x, y, 0.02, { rz: a }); }); for (let n = 0; n < 14; n++) k.box("paper", 0.04, 0.003, 0.04, -W + 0.6 + k.between(-0.1, 0.9), 0.005, 1.4 + k.between(-0.6, 0.4), { ry: k.rnd() * 3 });
  k.board("БУРЯ\n1 вітер   2 бляха   3 дощ", -0.32, 2.3, -D + 0.02, { height: 0.09 }); k.read("op_pohoda", -0.3, 1.2, -D + 0.45, 1.05); k.candle(-0.3, 1.0, -D + 0.08, { light: true, h: 0.1 }); k.box("wood", 0.3, 0.03, 0.16, -0.3, 0.985, -D + 0.08);
  k.person("Yurchyk", "reach_out", -0.55, 0, 0.75, 0.8, { coat: [0.42, 0.3, 0.16], hair: "fair", look: 0.8, size: 0.84, is: { who: "op_viter" } }); lampAt(k, 0.2, 3.2, 0.3, { rope: 0.35, power: 6 });
}

function heads(k, W, D) {
  // twenty-six by the list; one more in the row at the bottom turns, very slowly
  const kinds = ["king", "folk", "folk", "goat", "folk", "king", "folk", "folk", "death", "folk", "folk", "folk", "king"]; let n = 0;
  const row = (q, a, b, y, r) => { if (r === 0) { for (let x = a + 0.25; x < b; x += 0.5) q.box(q.pick(["cloth:0.36,0.07,0.1", "cloth:0.24,0.2,0.26", "cloth:0.42,0.36,0.2"]), 0.42, q.between(0.1, 0.26), 0.28, x, y + 0.09, 0, { ry: q.between(-0.1, 0.1) }); return; } for (let x = a + 0.12; x < b - 0.05; x += 0.36) { const kind = kinds[n % 13]; if (n < 27 && n !== 10) head(q, x, y, 0.0, { kind: n === 13 || n === 18 || n > 24 ? "folk" : kind === "goat" && n > 13 ? "folk" : kind, s: n === 21 ? 0.6 : 1, ry: q.between(-0.4, 0.4) }); else if (n === 10) one = [q.spot(x, y, 0), q.part(x, y, 0, () => head(q, 0, 0, 0, {}))]; n++; } }; let one;
  shelf(k, 0, -D + 0.22, 3.4, 2.1, 4, { d: 0.38, fill: row });
  k.update((dt, t) => { if (!one) return; one[1].rotation.y += (Math.sin(t * 0.13) * 1.15 - one[1].rotation.y) * Math.min(1, dt * 0.4); });
  // wings: three pairs and one that is alone
  const wing = (x, y, z, e, ry) => k.sub(x, y, z, ry, () => { k.cyl("wood", 0.014, 0.014, 0.75, e * 0.3, 0.12, 0, { along: "x", seg: 6, rz: e * 0.35 }); for (let q = 0; q < 11; q++) { const l = 0.2 + 0.32 * Math.sin((q + 2) / 12 * 2.6); k.box(q % 2 ? "paint:0.4,0.385,0.34" : "paint:0.33,0.315,0.28", 0.085, l, 0.008, e * (0.03 + q * 0.062), 0.08 + q * 0.018 - l / 2, q * 0.002, { rz: e * (0.1 + q * 0.035) }); } });
  for (const [x, z, ry] of [[-1.35, 0.75, 0.5], [0.05, 1.5, -0.2], [1.4, 0.6, 0.8]]) { for (const e of [-1, 1]) if (!(x > 1 && e < 0)) wing(x + e * 0.05 * Math.cos(ry), 2.5, z - e * 0.05 * Math.sin(ry), e, ry); k.cyl("rope", 0.006, 0.006, 0.5, x, 2.75, z, { seg: 4 }); } k.sub(-W + 0.05, 0, -0.95, R, () => { wing(-0.1, 1.55, 0.03, -1, 0); wing(0.1, 1.55, 0.03, 1, 0); });
  // scythes, a star on a pole, a bear's skin on its stand
  for (const [x, s] of [[1.95, 1], [2.1, 0.62]]) { k.cyl("wood", 0.018, 0.018, 1.7 * s, x, 0.85 * s, 1.95, { seg: 6, rx: 0.1, rz: -0.06 }); k.box("tin", 0.5 * s, 0.05, 0.008, x - 0.25 * s, 1.7 * s, 2.04, { rz: 0.25 }); } k.sub(-1.75, 0, 1.8, 0, () => { k.cyl("wood_dark", 0.025, 0.025, 1.3, 0, 0.65, 0, { seg: 7 }); k.lathe("paint:0.17,0.11,0.07", [[0.36, 0.12], [0.33, 0.6], [0.26, 1.05], [0.17, 1.3], [0.05, 1.36]], 0, 0, 0, { seg: 12 }); k.ball("paint:0.17,0.11,0.07", 0.17, 0, 1.45, 0, { seg: 11 }); k.ball("paint:0.25,0.17,0.1", 0.08, 0, 1.4, -0.15, { sz: 1.3 }); for (const e of [-1, 1]) { k.ball("paint:0.17,0.11,0.07", 0.05, e * 0.12, 1.58, 0, {}); k.ball("darkness", 0.018, e * 0.06, 1.49, -0.15, { seg: 6 }); } k.sub(0, 0.7, 0, 0, () => k.ground.solid(k.m, 0.6, 1.4, 0.6)); });
  for (let q = 0; q < 8; q++) k.box("brass", 0.06, 0.4, 0.01, 2.36, 1.75 + Math.cos(q * 0.785) * 0.2, 1.1 + Math.sin(q * 0.785) * 0.2, { ry: R, rz: q * 0.785 });
  k.sub(W - 0.015, 1.35, -1.55, -R, () => paper(k, "ГОЛОВИ 26\nКРИЛА 4 пари\nбез одного", 0, 0, 0, 0.44, 0.4, 0.075)); k.read("op_holovy", W - 0.45, 1.2, -1.4, 1.3); k.text("НЕ МІРЯТИ", 0, 2.42, -D + 0.02, { height: 0.15, hand: true }); k.candle(1.3, 0, 1.9, { dead: true, h: 0.06 });
}

/** A painted tunnel on a flat of canvas that faces +z: arches one in another, each darker than the last. */
function flat(k, x, z, w, h, { ry = 0, deep = 7, blind = false } = {}) {
  k.sub(x, 0, z, ry, () => {
    k.box("cloth:0.42,0.39,0.33", w, h, 0.03, 0, h / 2, 0); k.sub(0, h / 2, 0, 0, () => k.ground.solid(k.m, w, h, 0.12));
    for (const e of [-1, 1]) k.box("wood", 0.07, h, 0.04, e * (w / 2 - 0.05), h / 2, -0.035); for (const y of [0.1, h * 0.5, h - 0.06]) k.box("wood", w - 0.1, 0.07, 0.04, 0, y, -0.035); k.box("wood", 0.06, 1.9, 0.05, w * 0.2, 0.85, -0.42, { rx: 0.42 });
    const eye = 1.35; k.box("paint:0.3,0.2,0.15", w, h, 0.004, 0, h / 2, 0.017);
    for (let n = 0; n < deep; n++) {
      const f = 0.86 * 0.74 ** n, d = 1 / (1 + n * 0.42), hw = w / 2 * f, y0 = eye - eye * f, top = eye + (h - eye) * f, arch = (tw, th) => [[tw, 0], ...Array.from({ length: 13 }, (_, q) => { const a = Math.PI * q / 12; return [Math.cos(a) * tw, th - tw * 0.7 + Math.sin(a) * tw * 0.7]; }), [-tw, 0]], at = 0.021 + n * 0.0035, c = n % 2 ? [0.34, 0.2, 0.14] : [0.27, 0.16, 0.11];
      k.sheet(`paint:${c.map((v) => (v * d).toFixed(2))}`, arch(hw, top - y0), [], (u, v) => [u, v + y0, at], [0, 0, 1]);
      if (n === deep - 1) k.sheet("paint:0.02,0.02,0.02", arch(hw * 0.8, (top - y0) * 0.8), [], (u, v) => [u, v + y0, at + 0.002], [0, 0, 1]);
      // the path on the right, the water on the left, a lamp at every second arch
      k.sheet(`paint:${[0.36 * d, 0.33 * d, 0.26 * d].map((v) => v.toFixed(2))}`, [[hw * 0.1, 0], [hw, 0], [hw * 0.74, eye * f * 0.26], [hw * 0.074, eye * f * 0.26]], [], (u, v) => [u, v + y0, at + 0.0015], [0, 0, 1]); k.sheet(`paint:${[0.1 * d, 0.17 * d, 0.17 * d].map((v) => v.toFixed(2))}`, [[-hw, 0], [hw * 0.1, 0], [hw * 0.074, eye * f * 0.26], [-hw * 0.74, eye * f * 0.26]], [], (u, v) => [u, v + y0, at + 0.0015], [0, 0, 1]);
      if (n % 2 === 0 && n < deep - 1) k.ball("paint:0.85,0.62,0.25", 0.05 * f, hw * 0.35, eye + (h - eye) * f * 0.62, at + 0.002, { sz: 0.05, seg: 10 });
    }
    if (blind) { k.box("cloth:0.42,0.39,0.33", w * 0.5, h * 0.62, 0.003, -w * 0.12, h * 0.42, 0.05, { rz: 0.02 }); }
  });
}

function painted(k, W, D) {
  // one goes round each of them: the first by the right, the second by the left
  flat(k, -0.75, 0.95, 3.9, 2.6); flat(k, 0.75, -0.75, 3.9, 2.6, { deep: 6 }); flat(k, 0, -D + 0.12, 3.6, 2.7, { deep: 4, blind: true });
  k.text("Гнат малював\nГнат і ходив", 1.1, 1.75, -0.8, { ry: Math.PI, height: 0.13, hand: true, colour: "#3a2a1c" }); k.read("op_lashtunky", -0.9, 1.2, 0.55, 1.2); k.sub(-0.9, 1.5, 0.92, Math.PI, () => { k.box("paper", 0.34, 0.26, 0.004, 0, 0, 0.06); for (let r = 0; r < 5; r++) k.box("darkness", 0.24, 0.008, 0.001, 0, 0.08 - r * 0.04, 0.063); });
  // his paints, still open
  for (const [x, c] of [[0, "paint:0.34,0.2,0.14"], [0.2, "paint:0.1,0.17,0.17"], [0.4, "paint:0.85,0.62,0.25"]]) bucket(k, -1.9 + x, 0, -D + 0.75, { s: 0.55, full: c }); for (let n = 0; n < 3; n++) k.cyl("wood", 0.01, 0.01, 0.32, -1.86 + n * 0.2, 0.2, -D + 0.75, { seg: 5, rx: 0.4 }); k.sub(W - 0.4, 0, -D + 0.7, 0, () => { for (const e of [-1, 1]) for (const b of [-1, 1]) k.box("wood", 0.05, 1.3, 0.05, e * 0.24, 0.65, b * 0.2, { rx: -b * 0.14 }); for (let n = 1; n < 5; n++) k.box("wood", 0.5, 0.03, 0.1, 0, n * 0.26, 0.22 - n * 0.035); k.sub(0, 0.6, 0, 0, () => k.ground.solid(k.m, 0.55, 1.2, 0.5)); }); k.halo(0, 0.42, -D + 0.75, 0.6, 0.35); k.candle(0, 0, -D + 0.75, { h: 0.2, light: true });
}

const SHCHEDRYK = [466.2, 440, 466.2, 392];
function cribBox(k, W, D) {
  // the box with two floors: above the shepherds and the star, below the palace
  table(k, 0, -D + 0.55, 1.7, 0.8, { h: 0.7, m: "oak" }); const s = { v: 0, n: 0, wait: 0 }; let low, high, star;
  k.sub(0, 0.7, -D + 0.5, 0, () => {
    k.box("oak_black", 1.4, 0.05, 0.6, 0, 0.025, 0); k.box("oak_black", 1.4, 0.05, 0.6, 0, 0.6, 0); k.box("oak_black", 1.3, 0.04, 0.55, 0, 1.12, 0); for (const e of [-1, 1]) { k.box("oak", 0.05, 1.12, 0.6, e * 0.7, 0.56, 0); k.box("paint:0.42,0.09,0.08", 0.1, 0.5, 0.02, e * 0.62, 0.32, 0.3); k.box("paint:0.16,0.25,0.4", 0.1, 0.46, 0.02, e * 0.62, 0.86, 0.3); k.tilt(e * 0.36, 1.32, 0, 0, 0, -e * 0.5, () => k.box("paint:0.42,0.09,0.08", 0.86, 0.03, 0.66, 0, 0, 0)); } k.box("paint:0.2,0.16,0.24", 1.36, 0.52, 0.02, 0, 0.32, -0.28); k.box("paint:0.08,0.12,0.24", 1.36, 0.48, 0.02, 0, 0.86, -0.28); for (let n = 0; n < 18; n++) k.box("brass", 0.02, 0.02, 0.004, k.between(-0.6, 0.6), k.between(0.72, 1.06), -0.265, { rz: 0.785 });
    const doll = (a, r, c, tall, crown) => { const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.55; k.lathe(c, [[0.05, 0], [0.035, 0.1], [0.025, tall * 0.6], [0, tall * 0.62]], x, 0.02, z, { seg: 9 }); k.ball("paint:0.7,0.58,0.42", 0.028, x, tall * 0.62 + 0.04, z, { seg: 8 }); if (crown) k.cyl("brass", 0.024, 0.03, 0.025, x, tall * 0.62 + 0.075, z, { seg: 7, open: true }); else k.cyl("straw", 0.045, 0.01, 0.03, x, tall * 0.62 + 0.07, z, { seg: 8 }); };
    low = k.part(0, 0.05, 0, () => { k.cyl("oak", 0.42, 0.42, 0.02, 0, 0.01, 0, { seg: 24 }); [[0, "paint:0.45,0.1,0.1", 1], [2.1, "paint:0.5,0.42,0.14", 1], [3.4, "paint:0.12,0.1,0.1", 0], [5, "paint:0.2,0.3,0.2", 0]].forEach(([a, c, crown]) => doll(a, 0.33, c, 0.36, crown)); }); high = k.part(0, 0.625, 0, () => { k.cyl("oak", 0.42, 0.42, 0.02, 0, 0.01, 0, { seg: 24 }); [[0.4, "paint:0.4,0.34,0.24"], [2.4, "paint:0.3,0.26,0.2"], [4.4, "paint:0.72,0.7,0.62"]].forEach(([a, c]) => doll(a, 0.3, c, 0.3)); });
    star = k.part(0, 1.72, 0.05, () => { for (let n = 0; n < 8; n++) k.box("brass", 0.04, 0.2, 0.006, Math.sin(n * 0.785) * 0.1, Math.cos(n * 0.785) * 0.1, 0, { rz: -n * 0.785 }); }); k.cyl("wood", 0.012, 0.012, 0.24, 0, 1.56, 0.05, { seg: 6 });
    k.cyl("iron", 0.012, 0.012, 0.14, 0.77, 0.3, 0.1, { along: "x", seg: 6 }); k.candle(-0.52, 0.05, 0.22, { h: 0.08, light: true }); k.sub(0, 0.6, 0, 0, () => k.ground.solid(k.m, 1.5, 1.2, 0.7));
  });
  const crank = k.part(0.86, 1.0, -D + 0.6, () => { k.box("iron", 0.015, 0.16, 0.02, 0, -0.07, 0); k.cyl("wood", 0.015, 0.015, 0.09, 0.05, -0.15, 0, { along: "x", seg: 7 }); }), whirr = running(k, "crank", 0.8, 1, -D + 0.6, 5); let voice = null;
  k.update((dt) => { s.v *= Math.exp(-dt * 0.12); if (s.v < 0.12) s.v = 0; low.rotation.y += dt * s.v * 0.5; high.rotation.y -= dt * s.v * 0.35; star.rotation.z += dt * s.v * 0.4; crank.rotation.x += dt * s.v * 2; whirr.volume = Math.min(0.2, s.v * 0.12); if (s.v && voice && (s.wait -= dt) < 0) { const i = s.n++ % 4; voice.note(SHCHEDRYK[i] * (Math.floor((s.n - 1) / 16) % 2 ? 0.75 : 1), 0.22); s.wait = [0.46, 0.23, 0.23, 0.46][i] / Math.max(0.55, Math.min(1.2, s.v * 0.75)); } });
  k.act("крутити ручку", 0.55, 1.0, -D + 1.05, ({ sound }) => { voice = sound; s.v = Math.min(1.7, s.v + 1.2); }, 1.35);
  // twelve places, as they stood
  const seats = [[-1.5, 0.95], [-1.05, 0.95], [1.05, 0.95], [1.5, 0.95], [-1.55, 1.35], [-1.05, 1.4], [1.05, 1.35], [1.55, 1.4], [-1.5, 1.75], [-1.0, 1.78], [1.0, 1.75], [1.5, 1.78]], names = ["Ольга", "тітка Рузя", "Лев", "хлопець з Перевозу", "Марко", "дві малі", "Гнат", "пан у капелюсі", "Настя", "Йосип", "Параска", "?"];
  seats.forEach(([x, z], n) => { const top = [() => { k.box("wood", 0.3, 0.32, 0.26, x, 0.16, z, { ry: k.between(-0.2, 0.2) }); return 0.325; }, () => { stool(k, x, z, { h: 0.36 }); return 0.385; }, () => { k.lathe("tin", [[0, 0.3], [0.16, 0.3], [0.12, 0]], x, 0, z, { seg: 14 }); return 0.305; }][n % 3](); k.box("paper", 0.17, 0.003, 0.07, x, top, z, { ry: k.between(-0.3, 0.3) }); if (n % 4 === 3 || n === 0) k.text(names[n], x, top + 0.006, z, { rx: -R, height: 0.035, colour: PAPER, worn: 0 }); }); for (const e of [-1, 1]) k.sub(e * 1.28, 0.6, 1.36, 0, () => k.ground.solid(k.m, 0.75, 1.0, 1.05));
  k.board("6 СІЧНЯ 2033\nглядачів 12, свічка 1", -1.3, 1.6, -D + 0.02, { height: 0.075 }); k.read("op_skrynka", -0.75, 1.2, -D + 0.8, 1.2);
}

export function* operaDeep(k, room, about) {
  const seed = k.seed, D = 0.72; k.seed = 10; k.sub(room.x1, 0, 8, R);
  const m = yield* maze(k, { cols: 6, rows: 4, step: 5, mid: 1, entrances: [1, 4], loops: 0.2, rooms: OP, walls: ["soot_brick", "brick_wall", "zone_1_brick_dark"] }); yield;
  // a red ribbon on a nail at the side of the way out
  corners(k, m, 6, 4, OP, ({ i, j, n, far, next, back, at }) => {
    if (next && far) { const dx = next[0] - i, dz = next[1] - j, x = at[0] + dx * 0.55 + (dz ? 0.69 : 0), z = at[1] + dz * 0.55 + (dx ? 0.69 : 0), g = k.part(x, Y + 1.62, z, () => { k.box("cloth:0.5,0.08,0.07", 0.05, 0.34, 0.006, 0, -0.17, 0, { rx: 0.05 }); k.box("cloth:0.5,0.08,0.07", 0.05, 0.24, 0.006, 0.02, -0.13, 0.01, { rz: 0.25 }); }, dz ? R : 0); k.cyl("iron", 0.008, 0.008, 0.06, x, Y + 1.63, z, { along: dz ? "x" : "z", seg: 5 }); k.update((dt, t) => { g.rotation.z = Math.sin(t * 1.7 + n) * 0.07; }); }
    if (back && n % 4 === 2) inside(k, m, i, j, back, () => k.text(["тихо, йде дія", "не звідси", "вихід був тут", "Іроде, голову нижче", "ще раз і з почуттям"][(n >> 2) % 5], 0, 1.55, -D + 0.015, { height: 0.11, hand: true }));
  }); yield;
  notice(k, "op_khody", "ПІД СЦЕНУ\nтільки своїм\nі тим, хто з ними", -1, 1.6); k.lantern(0.5, Y, 2.0, { power: 4, range: 6 }); k.lantern(15 - 0.5, Y, 1.6, { power: 4, range: 6 });
  inside(k, m, 2, 1, "z-", (W, H) => trap(k, W, H)); yield; inside(k, m, 4, 2, "z-", (W, H) => weather(k, W, H)); yield; inside(k, m, 0, 3, "z+", (W, H) => heads(k, W, H)); yield; inside(k, m, 2, 3, "z+", (W, H) => painted(k, W, H)); yield; inside(k, m, 0, 1, "x-", (W, H) => cribBox(k, W, H)); yield;
  // where the ways end
  end(k, m, 0, 0, () => { for (let n = 0; n < 16; n++) { const a = n * 0.9, l = k.between(0.5, 0.8); k.cyl("iron", 0.006, 0.006, l, -0.1 + Math.cos(a) * 0.2, 0.18 + (n % 5) * 0.06, -0.36 + Math.sin(a) * 0.12, { seg: 4, rz: R + k.between(-0.5, 0.5), ry: a }); } for (let n = 0; n < 5; n++) k.lathe("wood", [[0.012, 0], [0.012, 0.6], [0.03, 0.64], [0.03, 0.7], [0, 0.72]], 0.4 + n * 0.05, 0, -0.6 + n * 0.02, { seg: 7, rz: -0.12, rx: -0.05 }); k.text("ребра від завіси\nколись знадобляться", 0, 1.5, -D + 0.015, { height: 0.11, hand: true }); });
  end(k, m, 1, 2, () => { stool(k, -0.35, -0.4); stool(k, 0.3, -0.42); k.box("paper", 0.22, 0.02, 0.3, 0.3, 0.485, -0.42, { ry: 0.2 }); k.box("paper", 0.22, 0.02, 0.3, 0.31, 0.505, -0.41, { ry: 0.05 }); k.cloth("cloth:0.2,0.16,0.24", 0.4, 0.5, -0.35, 0.5, -0.24, { wave: 0.03 }); k.candle(0.55, 0, -0.2, { h: 0.09, light: true }); k.text("ш-ш", 0, 1.6, -D + 0.015, { height: 0.24, hand: true }); k.read("op_sheptalna", 0.15, 1.1, -0.35, 1.3); k.sound("ambience_whispers", 0, 1.3, -0.5, 0.35, 5); });
  end(k, m, 3, 3, () => { k.box("wood", 1.0, 2.0, 0.04, 0, 1.0, -D + 0.03); for (const y of [0.3, 1.1, 1.7]) k.box("wood_dark", 0.84, 0.05, 0.02, 0, y, -D + 0.06); k.ball("brass", 0.03, 0.4, 1.0, -D + 0.09, { seg: 8 }); k.text("двері з дії другої.\nне ведуть", 0, 1.42, -D + 0.075, { height: 0.09, hand: true, colour: "#e8dcc0" }); k.box("cloth:0.36,0.07,0.1", 0.7, 0.015, 0.5, 0.05, 0.01, -0.35, { ry: 0.2 }); });
  // what lies on the way plays tonight
  { const [x, z] = m.at(3, 1); k.sub(x + 0.45, Y, z + 0.45, 0.4, () => { k.cyl("brass", 0.11, 0.13, 0.07, 0, 0.04, 0, { open: true, seg: 14 }); }); const [a, b] = m.at(1, 1); k.sub(a - 0.4, Y, b + 0.5, 0.6, () => { k.box("wood", 0.03, 0.02, 0.7, 0, 0.012, 0); k.box("wood", 0.16, 0.02, 0.03, 0, 0.012, -0.22); }); }
  k.sound("ambience_creak_", 5, 3, 8, 0.25, 14, [6, 17]); k.sound("ambience_wind", 8, 1.5, 14, 0.15, 13);
  k.m.copy(k.kept.pop()); k.seed = seed;
  k.text("ПІД СЦЕНУ", room.x1 - 0.03, 2.42, 8, { ry: -R, height: 0.17 }); k.text("ПІД СЦЕНУ", room.x1 - 0.03, 2.42, -7, { ry: -R, height: 0.17 });
}

// ---- the Brewery ----

const BR = { "1,1": { x: 2.5, z: 2.5, h: 2.5, arch: 0.6, wall: "brick_wall", floor: "wood" }, "3,1": { x: 2.8, z: 2.5, h: 2.9, arch: 0.5, wall: "whitewash" }, "1,3": { x: 2.7, z: 2.3, h: 2.5, arch: 0.5, wall: "tiles" }, "4,2": { x: 2.5, z: 2.4, h: 2.9, arch: 0.6, wall: "soot_brick" }, "3,3": { x: 2.3, z: 2.9, h: 2.8, arch: 0.8, wall: "stone" }, "0,2": { x: 1.7, z: 1.7, h: 2.1, arch: 0.4, wall: "brick_wall" } };

function cooperage(k, W, D) {
  // a barrel that is being bent over the fire
  k.sub(-1.45, 0, -1.45, 0, () => { k.cyl("iron", 0.16, 0.2, 0.3, 0, 0.27, 0, { open: true, seg: 12 }); for (let n = 0; n < 3; n++) k.cyl("iron", 0.012, 0.012, 0.2, Math.cos(n * 2.1) * 0.16, 0.08, Math.sin(n * 2.1) * 0.16, { seg: 5 }); for (let n = 0; n < 14; n++) k.ball(n % 3 ? "ember" : "charcoal", k.between(0.035, 0.06), k.between(-0.11, 0.11), 0.4, k.between(-0.11, 0.11), { seg: 6 }); k.halo(0, 0.5, 0, 1.5, 0.5, 0xff7a30); k.light(0, 1.1, 0.25, 6, 7, 0xff8038, false); for (let n = 0; n < 22; n++) { const a = n / 22 * 6.283; k.sub(0, 0, 0, -a, () => k.tilt(0.4, 0.55, 0, 0, 0, -0.13, () => k.box("oak", 0.03, 1.0, 0.115, 0, 0, 0))); } for (const [h, r] of [[0.92, 0.375], [0.72, 0.4]]) k.cyl("rust", r + 0.01, r - 0.005, 0.045, 0, h, 0, { open: true, seg: 24 }); k.rope(0.45, 0.2, 0, 0.32, 0.15, 0.4, 0, { r: 0.012 }); k.sub(0, 0.6, 0, 0, () => k.ground.solid(k.m, 0.95, 1.2, 0.95)); });
  // the bench, and what hangs over it
  table(k, 1.05, -D + 0.42, 2.1, 0.62, { m: "oak", h: 0.84 }); k.sub(1.05, 1.95, -D + 0.02, 0, () => tools(k, 0, 0, 0, 2.0, { kinds: ["saw", "axe", "hammer", "chisel", "hook", "tongs"] })); k.box("wood", 0.5, 0.09, 0.08, 0.6, 0.9, -D + 0.42, { ry: 0.2 }); k.box("small_things_steel", 0.07, 0.1, 0.02, 0.6, 0.94, -D + 0.42, { ry: 0.2 }); for (let n = 0; n < 16; n++) k.cyl("straw", 0.025, 0.025, 0.05, 1.3 + k.between(-0.35, 0.5), 0.86, -D + 0.4 + k.between(-0.2, 0.2), { open: true, seg: 7, along: "x", ry: k.rnd() * 3 }); k.read("br_bondarnia", 1.7, 1.2, -D + 0.7, 1.15);
  k.person("Apron", "work_table", 0.75, 0, -D + 1.02, 0, { coat: [0.34, 0.24, 0.16], hair: "fair", look: 0.5, is: { who: "br_bondarka" } });
  // the long plane one pushes the staves over, and the horse one sits on to shave them
  k.tilt(-1.5, 0.52, 1.75, 0, 0, 0.2, () => { k.box("oak", 1.5, 0.12, 0.2, 0, 0, 0); k.box("small_things_steel", 0.05, 0.01, 0.16, 0.1, 0.063, 0); }); k.box("wood_dark", 0.06, 0.7, 0.2, -0.95, 0.3, 1.75); k.sub(-1.5, 0.4, 1.75, 0, () => k.ground.solid(k.m, 1.4, 0.8, 0.25)); k.sub(-1.5, 0, 1.15, 0, () => { k.box("wood", 1.2, 0.06, 0.22, 0, 0.45, 0); for (const e of [-1, 1]) k.box("wood_dark", 0.05, 0.46, 0.2, e * 0.45, 0.22, 0); k.tilt(0.35, 0.65, 0, 0, 0, 0.25, () => { k.box("wood_dark", 0.05, 0.75, 0.05, 0, 0, 0); k.box("wood_dark", 0.12, 0.12, 0.2, 0, 0.38, 0); }); k.sub(0, 0.4, 0, 0, () => k.ground.solid(k.m, 1.2, 0.8, 0.25)); });
  // a barrel on its block: three strokes and the hoop sits
  const s = { n: 0, y: 0 }; let hoop; k.sub(1.55, 0, 1.55, 0, () => { k.cyl("wood_dark", 0.4, 0.42, 0.22, 0, 0.11, 0, { seg: 16 }); barrel(k, 0, 0, { y: 0.22, s: 1.05, m: "oak" }); hoop = k.part(0, 1.12, 0, () => k.cyl("small_things_steel", 0.285, 0.3, 0.05, 0, 0, 0, { open: true, seg: 26 })); k.box("wood", 0.03, 0.3, 0.03, 0.42, 1.0, 0.1, { rz: -0.9 }); k.box("iron", 0.12, 0.07, 0.07, 0.32, 1.13, 0.1, { rz: 0.6 }); });
  k.update((dt) => { hoop.position.y += (-s.n * 0.055 - hoop.position.y) * Math.min(1, dt * 14); }); k.act(() => ["ударити по обручу", "ударити вдруге", "ударити втретє", "зняти обруч"][s.n], 1.55, 1.0, 1.55, once(450, ({ sound }) => { if (s.n === 3) { s.n = 0; sound?.play("ambience_chain_", 0.3, 0, 1.3); return; } s.n++; sound?.play("ambience_hammer_", 0.45, 0, 0.75 + s.n * 0.1); sound?.play("step_wood_", 0.4, 0, 0.6); }), 1.5); ready(k, 0, 0, "ambience_hammer_", "step_wood_", "ambience_chain_");
  for (let n = 0; n < 9; n++) k.box("oak", 0.1, 1.15, 0.03, W - 0.2 - n * 0.02, 0.57, -1.0 + n * 0.03 - 0.1, { rz: -0.14, ry: k.between(-0.1, 0.1) }); for (let n = 0; n < 7; n++) k.cyl("rust", 0.33 - n * 0.02, 0.33 - n * 0.02, 0.035, -W + 0.06, 1.55, 1.3 + n * 0.012, { along: "x", open: true, seg: 22 }); k.cyl("iron", 0.015, 0.015, 0.2, -W + 0.08, 1.87, 1.33, { along: "x", seg: 6 });
  lampAt(k, 0.7, 2.95, -0.7, { rope: 0.35, power: 6 }); k.sound("stove", -1.45, 0.5, -1.45, 0.4, 7);
}

function iceMachine(k, W, D) {
  const cx = -1.35, cy = 1.3, cz = -D + 0.75, r = 0.33, L = 1.0, s = { a: 0, v: 0.5, want: 0.5 };
  // the flywheel in its pit, on two bearings
  k.box("darkness", 2.1, 0.012, 0.44, cx, 0.006, cz); for (const e of [-1, 1]) { k.box("stone", 0.5, 0.95, 0.26, cx, 0.475, cz + e * 0.42); k.box("iron", 0.34, 0.36, 0.2, cx, 1.12, cz + e * 0.42); }
  const fly = k.part(cx, cy, cz, () => { for (let n = 0; n < 28; n++) { const a = (n + 0.5) / 28 * 6.283; k.box("army_green", 0.27, 0.14, 0.2, Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0, { rz: a + R }); } for (let n = 0; n < 6; n++) { const a = n / 6 * 6.283; k.box("army_green", 1.0, 0.1, 0.07, Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0, { rz: a }); } k.cyl("iron", 0.16, 0.16, 0.26, 0, 0, 0, { along: "z", seg: 16 }); k.cyl("small_things_steel", 0.05, 0.05, 1.3, 0, 0, 0, { along: "z", seg: 10 }); k.box("iron", r + 0.18, 0.13, 0.06, r / 2, 0, 0.62); k.cyl("small_things_steel", 0.035, 0.035, 0.16, r, 0, 0.7, { along: "z", seg: 10 }); });
  k.sub(cx, 0.9, cz, 0, () => k.ground.solid(k.m, 2.5, 1.8, 1.5));
  // rod, slide and cylinder
  const rod = k.part(cx, cy, cz + 0.72, () => { k.box("small_things_steel", L, 0.05, 0.03, L / 2, 0, 0); for (const x of [0, L]) k.cyl("brass", 0.06, 0.06, 0.05, x, 0, 0, { along: "z", seg: 12 }); }), slide = k.part(cx, cy, cz + 0.72, () => { k.box("iron", 0.16, 0.16, 0.1, 0, 0, 0); k.cyl("small_things_steel", 0.022, 0.022, 0.7, 0.4, 0, 0, { along: "x", seg: 8 }); });
  k.sub(0.62, 0, cz + 0.72, 0, () => { k.cyl("iron", 0.2, 0.2, 0.75, 0, cy, 0, { along: "x", seg: 20 }); for (const e of [-1, 1]) { k.cyl("brass", 0.23, 0.23, 0.05, e * 0.37, cy, 0, { along: "x", seg: 20 }); for (let n = 0; n < 8; n++) k.ball("iron", 0.02, e * 0.4, cy + Math.cos(n * 0.785) * 0.19, Math.sin(n * 0.785) * 0.19, { seg: 5 }); } k.box("stone", 0.7, 1.08, 0.36, 0, 0.54, 0); k.sub(0, 0.8, 0, 0, () => k.ground.solid(k.m, 0.8, 1.6, 0.45)); }); k.box("iron", 0.8, 0.06, 0.14, -0.15, cy - 0.12, cz + 0.72); k.box("iron", 0.08, 1.15, 0.12, -0.45, 0.58, cz + 0.72);
  // the cold side: pipes white with frost, a tub of brine, blocks in their moulds
  for (let n = 0; n < 9; n++) { k.cyl("paint:0.72,0.76,0.78", 0.045, 0.045, 1.45, 1.9, 1.15 + n * 0.16, -D + 0.14, { along: "x", seg: 10 }); if (n < 8) k.cyl("paint:0.72,0.76,0.78", 0.045, 0.045, 0.16, 1.9 + (n % 2 ? -0.72 : 0.72), 1.23 + n * 0.16, -D + 0.14, { seg: 8 }); for (let q = 0; q < 7; q++) k.ball("paint:0.82,0.85,0.86", k.between(0.03, 0.07), k.between(1.2, 2.6), 1.15 + n * 0.16 + 0.03, -D + 0.16, { sy: 0.6, seg: 6 }); } pipe(k, [[0.62, cy + 0.2, cz + 0.72], [0.62, 2.5, cz + 0.72], [0.62, 2.5, -D + 0.14], [1.2, 2.45, -D + 0.14]], 0.04, "copper"); k.box("paint:0.66,0.7,0.72", 1.6, 0.03, 0.8, 1.9, 0.86, -D + 0.5); k.box("wood_dark", 1.6, 0.84, 0.8, 1.9, 0.42, -D + 0.5, { solid: true }); for (let n = 0; n < 4; n++) { k.box("tin", 0.3, 0.12, 0.6, 1.32 + n * 0.385, 0.92, -D + 0.5); k.box("glass_blue", 0.26, 0.03, 0.56, 1.32 + n * 0.385, 0.985, -D + 0.5); }
  const hum = running(k, "hum", 0.5, 1.2, cz, 8), beat = running(k, "wheel_rattle", cx, 1.2, cz, 9);
  k.update((dt) => { s.v += (s.want - s.v) * Math.min(1, dt * 0.55); s.a -= s.v * dt; fly.rotation.z = s.a; const px = Math.cos(s.a) * r, py = Math.sin(s.a) * r, d = Math.asin(py / L); rod.position.set(px, py, 0); rod.rotation.z = -d; slide.position.x = px + Math.cos(d) * L; hum.volume = 0.1 + s.v * 0.05; beat.volume = Math.min(0.5, s.v * 0.11); });
  k.act(() => (s.want > 1 ? "прикрити воду" : "пустити воду на колесо"), 0.15, 1.1, cz + 1.25, once(900, ({ sound }) => { s.want = s.want > 1 ? 0.5 : 4.2; play(sound, [[0, "ambience_chain_", 0.4, 0.8], [400, "ambience_gurgle_", 0.5, 0.8]]); }), 1.35); ready(k, 0, 0, "ambience_chain_", "ambience_gurgle_"); wheel(k, 0.15, 1.75, -D + 0.12, 0.15, { along: "z", m: "rust", thick: 0.02 }); k.cyl("iron", 0.02, 0.02, 1.7, 0.15, 0.9, -D + 0.08, { seg: 6 });
  // what is ready: blocks in straw, tongs, a saw, mittens
  k.sub(-1.95, 0, 1.65, 0, () => { k.box("straw", 1.3, 0.06, 0.9, 0, 0.03, 0); [[-0.35, 0.21, 0], [0.12, 0.21, 0.05], [-0.15, 0.51, 0.02], [0.45, 0.21, -0.1]].forEach(([x, y, z], n) => { k.box("glass_blue", 0.4, 0.29, 0.62, x, y, z, { ry: n * 0.06 }); k.box("paint:0.5,0.58,0.62", 0.33, 0.22, 0.55, x, y, z, { ry: n * 0.06 }); }); k.sub(0, 0.4, 0, 0, () => k.ground.solid(k.m, 1.2, 0.9, 0.7)); }); k.sub(-W + 0.02, 1.8, 1.6, R, () => tools(k, 0, 0, 0, 1.0, { kinds: ["saw", "tongs", "hook"] })); k.sub(W - 0.02, 1.5, 1.5, -R, () => { k.box("wood", 0.7, 0.05, 0.04, 0, 0.2, 0); for (const e of [-0.2, -0.05, 0.15, 0.28]) { k.ball("cloth:0.36,0.2,0.12", 0.065, e, 0.05, 0.05, { sy: 1.9, sz: 0.5 }); k.ball("cloth:0.36,0.2,0.12", 0.028, e + 0.06, 0.08, 0.05, { sy: 1.6 }); } });
  k.board("ХОЛОД", 1.9, 2.72, -D + 0.02, { height: 0.14 }); k.read("br_lid", W - 0.7, 1.2, -D + 1.15, 1.25); paper(k, "1898", W - 0.35, 0.6, -D + 0.905, 0.24, 0.12, 0.08); lampAt(k, 0.9, 3.35, 0.1, { rope: 0.35, power: 8, range: 8 }); k.sub(1.7, 0, 0.98, 0, () => k.cyl("paint:0.03,0.035,0.035", 0.3, 0.3, 0.004, 0, 0.004, 0, { seg: 16 }));
}

function bottling(k, W, D) {
  const s = { v: 1, move: 0, cap: 9, n: 0 }, line = -D + 0.62, turnX = -1.75, turnZ = -D + 0.85; let round, row, cap;
  // a round table with bottles under a tank, and the belt that takes them along the wall
  k.cyl("iron", 0.09, 0.14, 0.86, turnX, 0.43, turnZ, { seg: 12 }); round = k.part(turnX, 0.9, turnZ, () => { k.cyl("tin", 0.56, 0.56, 0.04, 0, 0, 0, { seg: 26 }); k.cyl("brass", 0.12, 0.14, 0.5, 0, 0.27, 0, { seg: 14 }); for (let n = 0; n < 10; n++) { const a = n / 10 * 6.283; bottle(k, Math.cos(a) * 0.45, 0.02, Math.sin(a) * 0.45, { m: n % 3 ? "glass_brown" : "glass_green" }); k.cyl("brass", 0.01, 0.01, 0.2, Math.cos(a) * 0.45, 0.42, Math.sin(a) * 0.45, { seg: 5 }); k.box("brass", 0.38, 0.015, 0.015, Math.cos(a) * 0.27, 0.51, Math.sin(a) * 0.27, { ry: -a }); } }); k.sub(turnX, 0.6, turnZ, 0, () => k.ground.solid(k.m, 1.15, 1.2, 1.1));
  k.lathe("copper", [[0.05, 0], [0.3, 0.12], [0.34, 0.3], [0.34, 0.62], [0.28, 0.72], [0, 0.76]], turnX, 1.62, turnZ, { seg: 22 }); k.cyl("copper", 0.05, 0.05, 0.24, turnX, 1.52, turnZ, { seg: 10 }); for (const e of [-1, 1]) k.box("iron", 0.04, 0.9, 0.04, turnX + e * 0.33, 2.35, turnZ); pipe(k, [[turnX, 2.36, turnZ], [turnX, 2.6, turnZ], [turnX, 2.6, -D + 0.05]], 0.035, "copper");
  k.sub(0.35, 0, line, 0, () => { k.box("wood_dark", 3.0, 0.1, 0.3, 0, 0.8, 0); k.box("paint:0.12,0.1,0.09", 3.0, 0.012, 0.22, 0, 0.862, 0); for (const e of [-1, 1]) { k.box("iron", 3.0, 0.02, 0.015, 0, 0.98, e * 0.07); k.cyl("wood", 0.07, 0.07, 0.26, e * 1.5, 0.8, 0, { along: "z", seg: 12 }); for (const x of [-1.2, 0, 1.2]) k.box("wood_dark", 0.07, 0.78, 0.07, x, 0.39, e * 0.1); } k.sub(0, 0.5, 0, 0, () => k.ground.solid(k.m, 3.1, 1.0, 0.32)); }); row = k.part(0.35, 0.87, line, () => { for (let n = 0; n < 11; n++) bottle(k, -1.4 + n * 0.26, 0, 0, { m: n % 3 ? "glass_brown" : "glass_green" }); });
  // the lever that presses the cork
  k.sub(0.62, 0, line, 0, () => { for (const e of [-1, 1]) k.box("iron", 0.05, 1.0, 0.05, e * 0.12, 1.35, -0.18); k.box("iron", 0.34, 0.06, 0.1, 0, 1.85, -0.15); cap = k.part(0, 1.72, -0.15, () => { k.box("iron", 0.04, 0.05, 0.75, 0, 0, 0.36); k.cyl("wood", 0.025, 0.025, 0.2, 0, 0, 0.75, { along: "x", seg: 8 }); k.cyl("small_things_steel", 0.018, 0.018, 0.3, 0, -0.16, 0.15, { seg: 8 }); k.cyl("brass", 0.035, 0.035, 0.05, 0, -0.32, 0.15, { seg: 10 }); }); });
  k.act("притиснути корок", 0.62, 1.2, line + 0.75, once(1100, ({ sound }) => { s.cap = 0; s.n++; play(sound, [[250, "step_wood_", 0.5, 1.7], [620, "ambience_pot_", 0.2, 1.6]]); }), 1.0); ready(k, 0, 0, "step_wood_", "ambience_pot_");
  const rattle = running(k, "wheel_rattle", turnX, 1, turnZ, 6); k.update((dt) => { const still = s.cap < 1; s.v += ((still ? 0 : 1) - s.v) * Math.min(1, dt * 8); s.cap += dt; s.move = (s.move + dt * 0.11 * s.v) % 0.78; row.position.x = s.move % 0.26; round.rotation.y -= dt * 0.11 * s.v / 0.45; const f = s.cap < 0.3 ? s.cap / 0.3 : s.cap < 0.5 ? 1 : Math.max(0, 1 - (s.cap - 0.5) / 0.4); cap.rotation.x = f * 0.36; rattle.volume = 0.08 * s.v; });
  for (let n = 0; n < 3; n++) crate(k, 2.25, n * 0.36, line - 0.05, { w: 0.62, h: 0.34, d: 0.46, solid: n === 0 }); for (let n = 0; n < 8; n++) bottle(k, 2.05 + (n % 4) * 0.13, 0.8, line - 0.14 + Math.floor(n / 4) * 0.16, { m: "glass_brown" }); bowl2(k, 1.25, line);
  // he washes them: a tub, a brush, bottles with their necks in a rack
  vat(k, -1.75, 1.2, 0.5, 0.72, { m: "wood", hoops: 2 }); k.water(-2.1, -1.4, 0.85, 1.55, 0.62, { colour: 0x3c4f4c, speed: 0.3, bed: null }); for (let n = 0; n < 4; n++) bottle(k, -1.9 + n * 0.1, 0.56, 1.1 + (n % 2) * 0.2, { m: "glass_green" }); shelf(k, -0.95, D - 0.2, 0.75, 1.5, 4, { ry: Math.PI, d: 0.26, fill: (q, a, b, y) => { for (let x = a + 0.07; x < b; x += 0.13) if (q.chance(0.85)) q.lathe(q.pick(["glass_brown", "glass_green"]), [[0, 0], [0.045, 0], [0.048, 0.02], [0.048, 0.17], [0.018, 0.23], [0.016, 0.28]], x, y + 0.005, 0, { seg: 9 }); } });
  k.person("Ostap", "work_low", -1.05, 0, 1.0, R, { coat: [0.26, 0.24, 0.2], hair: "grey", look: 0.2, is: { who: "br_myika" } });
  for (const [x, z, h] of [[2.2, 1.75, 0], [2.2, 1.75, 0.36], [1.55, 1.8, 0], [2.2, 1.2, 0]]) { crate(k, x, h, z, { w: 0.6, h: 0.34, d: 0.44, solid: h === 0 }); if (h || x < 2 || z < 1.5) for (let n = 0; n < 8; n++) bottle(k, x - 0.2 + (n % 4) * 0.13, h + 0.08, z - 0.1 + Math.floor(n / 4) * 0.19, { m: k.pick(["glass_brown", "glass_green"]) }); }
  k.board("ПЛЯШКИ\nналито 604   ходить 604", 0.6, 2.25, -D + 0.02, { height: 0.09 }); k.read("br_pliashky", 1.35, 1.2, line + 0.45, 1.0); lampAt(k, 0.2, 2.95, 0.0, { rope: 0.3, power: 7 });
}
/** A bowl with corks at the end of the belt. */
const bowl2 = (k, x, z) => { k.lathe("clay", [[0.03, 0], [0.12, 0.03], [0.15, 0.09], [0.14, 0.09], [0.1, 0.04], [0, 0.03]], x, 0.87, z + 0.02, { seg: 14 }); for (let n = 0; n < 12; n++) k.cyl("straw", 0.014, 0.014, 0.035, x + k.between(-0.07, 0.07), 0.93 + k.between(0, 0.03), z + 0.02 + k.between(-0.07, 0.07), { along: k.pick(["x", "z", "y"]), seg: 7 }); };

function boiler(k, W, D) {
  const z = -D + 1.0, s = { p: 6.2, out: 0 }; let hand, small;
  // a boiler of a ship on a bed of brick
  k.box("soot_brick", 3.3, 0.8, 1.35, 0.55, 0.4, z, { solid: true }); k.box("stone", 3.4, 0.07, 1.45, 0.55, 0.83, z); k.cyl("rust", 0.72, 0.72, 3.0, 0.55, 1.5, z, { along: "x", seg: 28 }); k.ball("rust", 0.72, -0.95, 1.5, z, { sx: 0.35, seg: 20 }); k.ball("rust", 0.72, 2.05, 1.5, z, { sx: 0.35, seg: 20 }); for (const x of [-0.9, 0.05, 1.05, 2.0]) { k.cyl("iron", 0.735, 0.735, 0.1, x, 1.5, z, { along: "x", seg: 28, open: true }); for (let n = 0; n < 22; n++) { const a = n / 22 * 6.283; k.ball("iron", 0.018, x + (n % 2 ? 0.025 : -0.025), 1.5 + Math.cos(a) * 0.74, z + Math.sin(a) * 0.74, { seg: 5 }); } } k.sub(0.55, 1.5, z, 0, () => k.ground.solid(k.m, 3.2, 1.4, 1.3));
  // the fire under it
  k.sub(0.2, 0, z + 0.68, 0, () => { k.box("iron", 0.7, 0.55, 0.04, 0, 0.42, 0); k.box("fire", 0.5, 0.32, 0.01, 0, 0.42, 0.024); for (let n = 0; n < 6; n++) k.box("iron", 0.03, 0.34, 0.03, -0.22 + n * 0.09, 0.42, 0.04); k.box("iron", 0.03, 0.5, 0.5, 0.42, 0.42, 0.22, { ry: 0.3 }); k.halo(0, 0.45, 0.15, 1.9, 0.5, 0xff7028); k.light(0, 0.75, 0.75, 9, 8, 0xff7a34, false); for (let n = 0; n < 9; n++) k.ball(n % 2 ? "ember" : "charcoal", k.between(0.03, 0.05), k.between(-0.35, 0.35), 0.03, k.between(0.12, 0.35), { seg: 6 }); });
  // two gauges, a valve on a weighted lever, the chimney
  pipe(k, [[-0.45, 1.6, z + 0.7], [-0.45, 1.6, z + 0.86]], 0.025, "copper"); const dial = (x, y, r) => { k.sub(x, y, z + 0.9, 0, () => { k.cyl("brass", r, r, 0.05, 0, 0, 0, { along: "z", seg: 22 }); k.cyl("paint:0.78,0.76,0.66", r * 0.88, r * 0.88, 0.01, 0, 0, 0.024, { along: "z", seg: 22 }); for (let n = 0; n <= 10; n++) { const a = 2.36 - n * 0.4712; k.box(n > 7 ? "paint:0.6,0.1,0.08" : "darkness", 0.007, r * 0.2, 0.003, Math.sin(-a) * r * 0.72, Math.cos(a) * r * 0.72, 0.031, { rz: a }); } }); const h = k.part(x, y, z + 0.94, () => { k.box("darkness", 0.01, r * 0.8, 0.004, 0, r * 0.28, 0); }); return h; }; hand = dial(-0.45, 1.62, 0.17); small = dial(1.5, 1.7, 0.1); k.box("copper", 0.05, 0.05, 0.25, 1.5, 1.7, z + 0.78);
  k.cyl("brass", 0.07, 0.09, 0.3, 0.8, 2.3, z, { seg: 12 }); const lever = k.part(0.8, 2.46, z, () => { k.box("iron", 0.75, 0.03, 0.04, 0.32, 0, 0); k.cyl("iron", 0.08, 0.08, 0.12, 0.62, -0.09, 0, { seg: 12 }); }); k.rope(0.62 + 0.75, 2.4, z + 0.05, 1.05, 1.25, z + 0.86, 0, { r: 0.007 }); k.box("wood", 0.12, 0.03, 0.03, 1.05, 1.24, z + 0.86); k.cyl("rust", 0.15, 0.15, 1.1, 1.75, 2.75, z, { seg: 14 }); k.cyl("iron", 0.2, 0.22, 0.12, 1.75, 2.22, z, { seg: 14 });
  const steam = Array.from({ length: 7 }, (_, n) => { const g = k.part(0.8, 2.5, z, () => {}), h = k.halo(0.8, 2.5, z, 0.01, 0.16, 0xc8c8c0); return { h, x: h.position.x, y: h.position.y, z: h.position.z, a: n / 7, d: n * 2.4 }; }), hiss = running(k, "ambience_rain", 0.8, 2.2, z, 10), roar = running(k, "stove", 0.2, 0.6, z + 0.7, 9);
  k.update((dt) => { if (s.out > 0) { s.out -= dt; s.p = Math.max(2.4, s.p - dt * 1.3); } else s.p = Math.min(8.6, s.p + dt * 0.06); for (const [h, m] of [[hand, 1], [small, 0.8]]) h.rotation.z = 2.36 - s.p * m * 0.4712 + Math.sin(performance.now() / 90) * 0.012; lever.rotation.z = s.out > 0 ? 0.2 : 0; for (const q of steam) { q.a += dt * 0.75; if (q.a > 1) { q.a -= 1; q.on = s.out > 0; } q.h.position.set(q.x + Math.cos(q.d) * q.a * 0.55, q.y + q.a * 0.75, q.z + Math.sin(q.d) * q.a * 0.55); q.h.userData.wide = q.on ? 0.25 + q.a * 1.7 * (1 - q.a * 0.35) : 0.01; } hiss.volume = s.out > 0 ? 0.9 : 0; roar.volume = 0.45; });
  k.act("потягнути за мотузку: спустити пару", 1.05, 1.1, z + 1.15, once(5200, ({ sound }) => { s.out = 3.2; play(sound, [[0, "ambience_chain_", 0.35, 1.1], [3300, "lamp_click_", 0.5, 0.5]]); }), 1.25); ready(k, 0, 0, "ambience_chain_", "lamp_click_");
  k.read("br_kotel", -0.75, 1.3, z + 1.1, 1.1); k.box("brass", 0.4, 0.16, 0.012, 0.55, 1.62, z + 0.725, { rx: -0.16 }); k.text("СВ. МИКОЛАЙ", 0.55, 1.62, z + 0.736, { rx: -0.16, height: 0.06, colour: PAPER, worn: 0.5 });
  // coal, a shovel, a stool that is too near
  heap(k, "charcoal", 1.75, 1.6, 0.65, 0.55); k.sub(1.1, 0, 1.75, 0, () => { k.cyl("wood", 0.018, 0.018, 1.15, 0, 0.62, 0, { seg: 6, rx: -0.2 }); k.box("iron", 0.24, 0.3, 0.02, 0, 0.12, 0.13, { rx: -0.2 }); }); stool(k, -1.3, 1.35); cup(k, -1.3, 0.47, 1.35); k.text("8 — ВІДІЙТИ\n10 — ВІДІЙТИ ДАЛІ", 0.1, 2.75, -D + 0.02, { height: 0.12, hand: true }); k.sub(-W + 0.03, 1.7, 1.4, R, () => tools(k, 0, 0, 0, 0.9, { kinds: ["tongs", "hook", "hammer"] }));
}

function greatTun(k, W, D) {
  // a barrel one can stand in: its open head looks into the room
  const r = 1.55, cy = 1.55, a0 = -D + 0.18, a1 = -0.42, ring = (rad, x0, x1) => [x0, x1].map((z) => Array.from({ length: 33 }, (_, n) => { const a = n / 32 * 6.283; return [Math.cos(a) * rad, cy + Math.sin(a) * rad, z, z, 4 + a * rad]; }));
  k.strip("wood_dark", ring(r, a0, a1), { flip: true }); k.strip("wood_dark", ring(r, a0, a1)); k.strip("oak_black", ring(r - 0.06, a0, a1)); k.strip("oak_black", ring(r - 0.06, a0, a1), { flip: true }); for (const z of [a0 + 0.1, a0 + 0.75, a1 - 0.75, a1 - 0.1]) k.strip("rust", ring(r + 0.012, z - 0.05, z + 0.05)), k.strip("rust", ring(r + 0.012, z - 0.05, z + 0.05), { flip: true });
  const disc = (rad, z, face, hole) => k.sheet("oak", Array.from({ length: 33 }, (_, n) => { const a = n / 32 * 6.283; return [Math.cos(a) * rad, cy + Math.sin(a) * rad]; }).slice(0, 32), hole ? [[[-0.46, 0.42], [0.46, 0.42], [0.46, 2.25], [0.3, 2.45], [-0.3, 2.45], [-0.46, 2.25]]] : [], (u, v) => [u, v, z], [0, 0, face]); disc(r - 0.02, a1 - 0.06, 1, true); disc(r - 0.06, a1 - 0.1, -1, true); disc(r - 0.06, a0 + 0.08, 1, false);
  for (const [x, y, w, h] of [[-0.48, 1.33, 0.05, 1.86], [0.48, 1.33, 0.05, 1.86], [0, 2.46, 0.64, 0.05]]) k.box("iron", w, h, 0.1, x, y, a1 - 0.07); for (let n = -7; n <= 7; n++) if (Math.abs(n) > 2) k.box("darkness", 0.006, 2 * Math.sqrt(1.5 ** 2 - (n * 0.2) ** 2) - 0.05, 0.004, n * 0.2, cy, a1 - 0.055);
  // the floor in it, a step to it, the cradle under it
  k.box("wood", 1.86, 0.04, a1 - a0 - 0.2, 0, 0.4, (a0 + a1) / 2); k.floor(-0.62, 0.62, a0 + 0.35, a1 + 0.1, 0.42); k.box("wood", 0.95, 0.2, 0.3, 0, 0.1, a1 + 0.17); k.floor(-0.4, 0.4, a1 - 0.05, a1 + 0.35, 0.2); for (const e of [-1, 1]) { k.sub(e * 1.17, 1.3, (a0 + a1) / 2, 0, () => k.ground.solid(k.m, 0.76, 2.6, a1 - a0)); for (const z of [a0 + 0.5, a1 - 0.5]) k.box("wood_dark", 0.55, 0.35, 0.22, e * 0.95, 0.17, z, { rz: -e * 0.35 }); }
  k.box("wood", 1.5, 0.05, 0.34, 0, 0.8, a0 + 0.3); for (const e of [-1, 1]) k.box("wood_dark", 0.07, 0.4, 0.3, e * 0.6, 0.6, a0 + 0.3); k.sub(0, 0.9, a0 + 0.25, 0, () => k.ground.solid(k.m, 1.6, 0.9, 0.34)); k.candle(0.55, 0.825, a0 + 0.28, { light: true }); cup(k, 0.3, 0.825, a0 + 0.3); cup(k, 0.18, 0.825, a0 + 0.24); k.text("Марта + Юрко\n1 травня 2059", 0, 1.95, a0 + 0.09, { height: 0.13, hand: true, colour: "#d9c69a" }); for (let n = 0; n < 9; n++) k.text(k.pick(["був", "Лесь", "гу-у", "17", "О. і Т.", "смачно", "2064"]), (n % 2 ? 1 : -1) * k.between(0.5, 1.1), k.between(1.3, 1.7), a0 + 0.09, { height: 0.075, hand: true, colour: "#c9b586" }); k.read("br_velyka", 0, 1.5, a0 + 0.7, 1.1);
  k.act("загудіти", 0, 1.4, -1.05, once(4200, ({ sound }) => { sound?.strike([[98, 0.5, 2.6], [146.8, 0.3, 2.2], [196, 0.18, 1.8]], 0.5); setTimeout(() => sound?.strike([[92.5, 0.5, 3.6], [138.6, 0.26, 3], [185, 0.12, 2.2]], 0.34), 1500); }), 0.85); k.sound("ambience_whispers", 0, 1.4, a0 + 0.6, 0.1, 3);
  // small ones round it, and the one that is just now being emptied
  for (const [x, z] of [[-1.85, 1.0], [-1.85, 1.75], [1.85, 1.1]]) barrel(k, x, z, { s: 1.0 }); barrel(k, -1.85, 1.4, { y: 0.84, s: 0.85, solid: false }); barrel(k, 1.7, 2.3, { lying: true, ry: 0.4 }); k.sub(-0.4, 0, D - 0.32, 0, () => { for (let n = 0; n < 5; n++) k.box("oak", 0.09, 1.2, 0.03, n * 0.14, 0.58, 0.1, { rx: 0.16 }); }); k.text("ВЕЛИКА", 0, 2.75, a1 - 0.052, { height: 0.24, colour: "#e2cf9e" }); chain(k, 1.62, 2.0, 3.0, 1.4); k.box("iron", 0.14, 0.05, 0.05, 1.62, 1.98, 1.4);
}

function yeast(k, W, D) {
  // a jar for each year they have brewed
  let live; const years = [2036, 2037, 2038, 2041, 2043, 2044, 2049, 2050, 2051, 2055, 2059, 2060, 2064, 2066, 2068, 2071, 2074, 2077, 2080, 2083, 2086, 2088, 2090, 2091]; let n = 0;
  shelf(k, 0, -D + 0.2, 2.9, 1.85, 4, { d: 0.32, m: "oak", fill: (q, a, b, y, r) => { for (let c = 0; c < 6; c++) { const x = a + 0.24 + c * 0.45, year = years[n++], dead = year === 2077, draw = () => { q.cyl(dead ? "paint:0.3,0.28,0.24" : "paint:0.62,0.52,0.34", 0.085, 0.085, 0.13, 0, 0.07, 0, { seg: 14 }); if (!dead) for (let i = 0; i < 9; i++) q.ball("paint:0.72,0.66,0.5", q.between(0.012, 0.028), q.between(-0.055, 0.055), 0.14, q.between(-0.055, 0.055), { seg: 6 }); q.cyl("glass", 0.095, 0.095, 0.24, 0, 0.12, 0, { seg: 14, open: true }); q.lathe(q.pick(["cloth:0.5,0.46,0.37", "cloth:0.36,0.16,0.12", "cloth:0.24,0.29,0.27"]), [[0.125, -0.05], [0.1, 0], [0.06, 0.02], [0, 0.022]], 0, 0.24, 0, { seg: 14 }); }; if (year === 2036) live = q.part(x, y, 0.02, draw); else q.sub(x, y, 0.02, 0, draw); q.box("paper", 0.15, 0.045, 0.003, x, y - 0.012, 0.166); q.text(`${year}`, x, y - 0.012, 0.169, { height: 0.042, colour: PAPER, worn: 0 }); } } });
  k.update((dt, t) => { live.scale.y = 1 + Math.max(0, Math.sin(t * 0.9)) * 0.05; }); k.act("прикласти вухо до банки 2036", -1.0, 1.0, -D + 0.6, once(4000, ({ sound }) => play(sound, [[0, "ambience_gurgle_", 0.3, 1.8], [900, "ambience_gurgle_", 0.2, 2.1], [2300, "ambience_gurgle_", 0.24, 1.6]])), 0.95); ready(k, 0, 0, "ambience_gurgle_"); k.sound("ambience_gurgle_", 0, 1, -D + 0.2, 0.14, 4, [2, 5]);
  k.box("oak", 0.5, 0.03, 0.26, 0.9, 2.02, -D + 0.14); for (const e of [-1, 1]) k.box("oak", 0.03, 0.14, 0.2, 0.9 + e * 0.2, 1.94, -D + 0.11); k.box("paper", 0.15, 0.045, 0.003, 0.9, 2.02, -D + 0.272); k.text("2092", 0.9, 2.02, -D + 0.275, { height: 0.042, colour: PAPER, worn: 0 }); k.read("br_drizhdzhi", 0.95, 1.2, -D + 0.6, 1.0);
  table(k, W - 0.42, 1.2, 0.55, 0.6); bucket(k, W - 0.45, 0.78, 1.15, { s: 0.6, full: "paint:0.5,0.4,0.25" }); k.cyl("wood", 0.012, 0.012, 0.34, W - 0.4, 0.95, 1.18, { seg: 6, rx: 0.3 }); k.candle(W - 0.6, 0.78, 1.38, { dead: true, h: 0.09 }); k.sub(-W + 0.02, 1.45, 1.2, R, () => k.text("тихо,\nростуть", 0, 0, 0, { height: 0.13, hand: true }));
}

export function* brovarniaDeep(k, room, about) {
  const seed = k.seed, D = 0.72, G = -16.1; k.seed = 25; k.sub(room.x1, 0, -10.9, R);
  const m = yield* maze(k, { cols: 5, rows: 4, step: 5, mid: 2, entrances: [2], loops: 0.22, rooms: BR, walls: ["brick_wall", "zone_1_brick_dark", "stone"], gates: [{ x: -11.85, z: 13.5, along: "z", w: 1.1, h: 1.85 }] }); yield;
  // from the old cellar: through its far wall, round a corner, into the room of the jars
  const holes = [{ x: G, z: 12.63, along: "x", w: 1.1, h: 1.9 }, { x: G + 0.87, z: 13.5, along: "z", w: 1.1, h: 1.9 }]; plan(k, [{ x0: G - 0.68, x1: G + 0.68, z0: 11.3, z1: 12.48, h: 2.2 }, { x0: G - 0.72, x1: G + 0.72, z0: 12.78, z1: 14.22, h: 1.95, arch: 0.45 }, { x0: G + 1.02, x1: -12, z0: 12.82, z1: 14.18, h: 2.2 }], holes, { wall: "brick_wall", floor: "stone", holes: [{ x: G, z: 11.15, along: "x", w: 1.1, h: 1.9 }, { x: -11.85, z: 13.5, along: "z", w: 1.1, h: 1.85 }] }); k.gloom(G - 1, -11.7, 11.2, 14.5, Y - 1, Y + 4); barrel(k, G - 0.35, 13.9, { y: Y, s: 0.8 });
  // strokes of chalk: so many corners to the door
  corners(k, m, 5, 4, BR, ({ i, j, far, next, back, at }) => {
    if (back && far) inside(k, m, i, j, back, () => { for (let n = 0; n < far; n++) k.box(CHALK, 0.018, 0.2, 0.003, -0.4 + n * 0.075 + Math.floor(n / 5) * 0.04, 1.5, -D + 0.01, { rz: k.between(-0.12, 0.12) }); });
    if (next && (i + j) % 2) arrow(k, at, [next[0] - i, next[1] - j]);
  }); yield;
  notice(k, "br_khody", "ДАЛІ ЛЬОХИ\nі не кажіть, що\nне попереджали", 1, 1.6); k.lantern(-0.5, Y, 2.0, { power: 4, range: 6 });
  inside(k, m, 1, 1, "z-", (W, H) => cooperage(k, W, H)); yield; inside(k, m, 3, 1, "z-", (W, H) => iceMachine(k, W, H)); yield; inside(k, m, 1, 3, "z+", (W, H) => bottling(k, W, H)); yield; inside(k, m, 4, 2, "z-", (W, H) => boiler(k, W, H)); yield; inside(k, m, 3, 3, "z+", (W, H) => greatTun(k, W, H)); yield; inside(k, m, 0, 2, "x+", (W, H) => yeast(k, W, H)); yield;
  // where the ways end
  end(k, m, 1, 0, () => { k.box("wood_dark", 0.8, 0.4, 0.5, 0, 0.2, -0.42); barrel(k, 0, -0.42, { y: 0.4, lying: true, s: 0.75, solid: false }); k.cyl("brass", 0.016, 0.016, 0.12, 0, 0.56, -0.08, { along: "z", seg: 7 }); k.cyl("wood", 0.05, 0.055, 0.13, 0, 0.065, -0.03, { seg: 10 }); k.sub(0, 0.6, -0.42, 0, () => k.ground.solid(k.m, 0.85, 1.2, 0.5)); k.text("по краплі на добу\nне рухати кухоль", 0, 1.6, -D + 0.015, { height: 0.1, hand: true }); k.sound("ambience_drop_water_", 0, 0.3, 0, 0.5, 7, [5, 9]); });
  end(k, m, 2, 3, () => { k.box("straw", 1.34, 0.14, 0.6, 0, 0.07, -0.4); k.box("cloth:0.36,0.2,0.12", 0.95, 0.06, 0.6, 0.18, 0.16, -0.4, { ry: 0.04 }); k.box("cloth:0.6,0.56,0.47", 0.32, 0.1, 0.44, -0.48, 0.19, -0.4, { rz: 0.1 }); k.box("paper", 0.12, 0.004, 0.16, -0.48, 0.245, -0.38, { ry: 0.3 }); k.cloth("cloth:0.24,0.22,0.2", 0.42, 0.85, 0.42, 1.75, -D + 0.06, { wave: 0.05 }); k.cyl("iron", 0.012, 0.012, 0.09, 0.42, 1.76, -D + 0.04, { along: "z", seg: 5 }); for (const e of [-0.05, 0.05]) k.box("darkness", 0.08, 0.07, 0.24, 0.5 + e * 1.1, 0.035, 0.1 + e, { ry: 0.2 }); k.candle(-0.6, 0, 0.08, { h: 0.1, light: true }); for (let n = 0; n < 6; n++) k.box(CHALK, 0.015, 0.14, 0.003, -0.5 + n * 0.07, 1.3, -D + 0.01, { rz: k.between(-0.1, 0.1) }); k.text("рік", 0.02, 1.3, -D + 0.012, { height: 0.09, hand: true }); k.read("br_lesko", -0.4, 0.9, -0.2, 1.3); });
  // left on the way
  { const [x, z] = m.at(2, 1); for (let n = 0; n < 4; n++) bottle(k, x + 0.5, Y, z + 0.35 + n * 0.09, { m: "glass_brown" }); const [a, b] = m.at(3, 2); barrel(k, a + 0.42, b + 0.42, { y: Y, s: 0.6 }); }
  k.sound("ambience_hammer_", -5, 1.5, 6, 0.2, 14, [5, 12]); k.sound("ambience_gurgle_", 0, 1.5, 12, 0.25, 14, [4, 12]);
  k.m.copy(k.kept.pop()); k.seed = seed;
  k.text("ЛЬОХИ", room.x1 - 0.03, 2.42, -10.9, { ry: -R, height: 0.17 });
}
