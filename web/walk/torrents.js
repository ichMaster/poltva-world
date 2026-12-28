// Where much water arrives at once: a stream out of a wide arch, mains that shoot across the river, a spillway, a burst
// main under the vault, two streams that meet head on. Each is heard long before it is seen. Nobody lives beside them.

import { boil, dripping, foam, force, mist, slide, spray, stream, thunder, wet } from "./cascade.js";
import { BED_Y, PATH_Y } from "./river.js";
import { R, shaft } from "./parts.js";
import { lip } from "./plan.js";
import { barrel, bench, bottle, bucket, crate, cup, gauge, heap, pipe, post, stool, table, tools, wheel } from "./things.js";
import { ring, waterOf } from "./tunnel.js";

const Y = PATH_Y, wall = (k, room, words, z, y, height = 0.13, o = {}) => k.text(words, room.x1 - 0.03, y, z, { ry: -R, height, hand: true, ...o });
const plate = (k, words, x, y, z, ry, { height = 0.2, m = "paint:0.12,0.2,0.32", colour = "#d8d6c6" } = {}) => k.sub(x, y, z, ry, () => { const n = words.split("\n"); k.box(m, Math.max(...n.map((l) => l.length)) * height * 0.52 + 0.16, n.length * height * 1.35 + 0.08, 0.02, 0, 0, 0); k.text(words, 0, 0, 0.014, { height, colour, worn: 0.5 }); });
/** The channel behind an arch, `long` metres into the dark; z leads out of the wall. */
function channel(k, half, y, spring, rise, long, water, m = "brick_arch") {
  const rows = [0.05, -long / 2, -long].map((z) => { let v = 0, last = null; return lip(0, half, y, spring, rise).map(([a, b]) => { if (last) v += Math.hypot(a - last[0], b - last[1]); last = [a, b]; return [a, b, z, z, v]; }); });
  k.strip(m, rows, { flip: true }); k.box("silt", half * 2, 0.1, long, 0, y - 0.05, -long / 2); k.box("darkness", half * 2.2, spring + rise - y + 0.4, 0.05, 0, (spring + rise + y) / 2, -long);
  k.water(-half, half, -long, 0.06, water, { colour: 0x141d19, way: 1, speed: 7, bed: null });
}
/** The river pulls here: x and z of the room, metres a second down the river. */
const pull = (k, room, x0, x1, z0, z1, away, along) => k.current(x0, x1, z0, z1, away, along * waterOf(room.river).way);

// ---- the arch five metres wide ----
export function* velyka_arka(k, room, about) {
  const { x0, x1, L } = room, low = about.level, f = force(about); k.shell();
  k.sub(-x0, 0, 0, R, () => channel(k, 2.5, 2.45, 3.3, 1.75, 9, 2.45 + 0.34 * f)); yield;
  const v = 4.3, deep = 0.42 * f, far = stream(k, -x0 - 0.05, 2.45 + deep / 2, 0, R, { w: 4.85, h: deep, v, to: low - 0.25, spread: 0.12, lumps: 0.16, parts: 20 }), hit = -x0 + far - 0.1;
  boil(k, hit + 0.35, low, 0, 2.3, 3.5, 0.55 * f, { restless: 1.15 * f }); foam(k, room, about, 0, { long: 70, dense: 1.1, speed: 1.7, back: 4 }); yield;
  spray(k, hit + 0.2, low + 0.2, 0, { n: 260, wide: 0.5, deep: 2.5, up: 3.6 * f, out: 1.6, vx: 0.8, size: 0.022 }); mist(k, hit + 0.6, low + 0.6, 0, { n: 26, wide: 1.4, deep: 3, up: 0.55, vx: 0.45, size: 1.7, strength: 0.12 });
  mist(k, 1.5, 0.7, 2, { n: 10, wide: 2, deep: 5, up: 0.2, vx: 0.15, size: 1.8, strength: 0.045, life: 7 });
  for (const e of [-1, 1]) { wet(k, 2.4, 5.4, -x0 + 0.03, 1.3, e * 3.75, { ry: R }); stream(k, -x0 + 0.02, 2.85, e * 2.62, R, { w: 0.12, h: 0.08, v: 0.7, to: Y - 0.02, spread: 1.2, lumps: 0.03, parts: 8 }); }
  wet(k, x1 - 1, 2 * L - 1, (x1 + 1) / 2, Y + 0.008, 0, { flat: true }); wet(k, 2 * L - 2, 3.4, x1 - 0.03, 1.5, 0, { ry: -R, strength: 0.6 }); wet(k, 1.6, 2 * L - 1, -x0 + 0.85, Y + 0.008, 0, { flat: true });
  // two bridges, and between them the ledge that passes behind the falling water
  for (const z of [-8, 8]) k.sub(0, 0, z, R, () => { k.deck(-0.75, 0.75, room.far * -1 - 0.4, 1.35, Y + 0.07, { m: "wood_dark", under: "oak_black", inset: 0.08 }); for (const e of [-1, 1]) k.rail(e * 0.71, room.far * -1 - 0.1, e * 0.71, 1.1, Y + 0.07); });
  k.rail(-room.far - 0.06, -7.1, -room.far - 0.06, -3.2, Y, { m: "rust", iron: true }); k.rail(-room.far - 0.06, 3.2, -room.far - 0.06, 7.1, Y, { m: "rust", iron: true }); k.rope(-x0 + 0.1, 1.25, -3.6, -x0 + 0.1, 1.25, 0, 0.12, { r: 0.018 }); k.rope(-x0 + 0.1, 1.25, 0, -x0 + 0.1, 1.25, 3.6, 0.12, { r: 0.018 }); for (const z of [-3.6, 0, 3.6]) k.cyl("iron", 0.03, 0.03, 0.16, -x0 + 0.06, 1.27, z, { along: "x", seg: 8 });
  yield;
  // somebody put a small wheel under the edge of the fall, and it lights one lamp
  const turn = k.part(-5.3, 0.9, 3.15, () => { for (let n = 0; n < 8; n++) k.box("tin", 0.3, 0.34, 0.02, 0, Math.sin(n * 0.785) * 0.26, Math.cos(n * 0.785) * 0.26, { rx: -n * 0.785 + R }); k.cyl("iron", 0.03, 0.03, 0.7, 0, 0, 0, { along: "x", seg: 8 }); k.cyl("rust", 0.1, 0.1, 0.3, 0, 0, 0, { along: "x", seg: 10 }); }); k.update((dt, t, now) => { turn.rotation.x += dt * 9 * { low: 0.6, normal: 1, high: 1.4 }[now.water.state]; });
  for (const e of [-0.36, 0.36]) k.box("iron", 0.04, 2.5, 0.05, -5.3 + e, -0.3, 3.15); k.cyl("iron", 0.09, 0.09, 0.22, -4.86, 0.98, 3.15, { along: "x", seg: 12 }); k.rope(-4.8, 1.05, 3.15, -4.6, 2.4, 6.4, 0.2, { m: "iron", r: 0.006 }); k.rope(-4.6, 2.4, 6.4, 1.7, 3.0, 8.0, 0.3, { m: "iron", r: 0.006 }); post(k, 1.75, 8.95, 3.0, { y: Y, m: "oak_black", w: 0.12 }); k.box("oak_black", 0.08, 0.08, 1.3, 1.75, Y + 2.95, 8.4); k.lamp(1.75, Y + 2.9, 7.95, { rope: 0.25, power: 15, range: 16, halo: 2.4 });
  plate(k, "ГОЛОВНИЙ ЗБІР № 2\nПРИ ЗЛИВІ НЕ СТОЯТИ", x1 - 0.02, 2.25, -4.6, -R, { height: 0.22 }); wall(k, room, "за водою є дорога.\nтриматись мотузки", 5.2, 1.75, 0.16); bench(k, x1 - 0.45, 0.6, 1.9, { y: Y, ry: R }); crate(k, x1 - 0.55, Y, 2.5, { w: 0.7, h: 0.5, d: 0.5 }); k.box("paper", 0.24, 0.02, 0.32, x1 - 0.55, Y + 0.52, 2.5, { ry: 0.3 }); bottle(k, x1 - 0.4, Y + 0.5, 2.3); k.read("velyka_arka", x1 - 0.7, 1.1, 2.5);
  for (const [n, z] of [-2.4, -2.0, -1.55].entries()) k.box("cloth:0.2,0.22,0.2", 0.12, 0.8, 0.34, x1 - 0.12, 1.25 - n * 0.02, z, { rz: 0.04 }); k.box("oak_black", 0.06, 0.08, 1.5, x1 - 0.05, 1.72, -2);   // oilskins on pegs
  pull(k, room, -x0, 1, -5, 5, 0.7, 1.4); pull(k, room, -x0, 1, waterOf(room.river).way > 0 ? 5 : -L, waterOf(room.river).way > 0 ? L : -5, 0, 1.6);
  thunder(k, hit, 0.6, 0, { roar: 1.05, spray: 0.9, boom: 0.35, about }); k.sound("dam_flood", hit, 0, 0, 1.6, 40); shaft(k, room, 1.6, -3.4, about.day, { w: 1.5, power: 1.3 }); shaft(k, room, -3.6, 5.2, about.day, { w: 1.3, power: 1.0 }); yield;
}

// ---- five mains over the head ----
export function* zalp(k, room, about) {
  const { x0, x1, L } = room, low = about.level, f = force(about), v = 8.4 + 3.9 * f, Z = [-7.2, -3.6, 0, 3.6, 7.2], shut = 3; k.shell();
  Z.forEach((z, n) => k.sub(x1, 3.4, z, -R, () => {
    k.cyl("zone_1_slabs", 0.72, 0.72, 0.16, 0, 0, 0.04, { along: "z", seg: 26 }); k.cyl("rust", 0.44, 0.44, 0.7, 0, 0, 0.3, { along: "z", seg: 22, open: true }); k.cyl("iron", 0.53, 0.53, 0.09, 0, 0, 0.62, { along: "z", seg: 22 }); for (let b = 0; b < 10; b++) k.cyl("iron", 0.03, 0.03, 0.14, Math.cos(b * 0.628) * 0.48, Math.sin(b * 0.628) * 0.48, 0.63, { along: "z", seg: 6 }); k.cyl("darkness", 0.38, 0.38, 0.03, 0, 0, 0.665, { along: "z", seg: 22 });
    k.text(String(n + 1), 0, 0.86, 0.02, { height: 0.34, colour: "#cfcab4" });
    if (n === shut) { k.cyl("oak", 0.37, 0.4, 0.5, 0, 0, 0.86, { along: "z", seg: 14 }); for (const e of [-0.2, 0.2]) k.box("iron", 1.3, 0.09, 0.05, 0, e, 1.12); for (const e of [-1, 1]) k.box("iron", 0.05, 0.05, 1.1, e * 0.6, 0, 0.6); for (let j = 0; j < 7; j++) stream(k, k.between(-0.36, 0.36), k.between(-0.36, 0.3), 0.68, k.between(-0.9, 0.9), { w: 0.022, h: 0.022, v: k.between(2, 5), up: k.between(-1, 1), to: -3.2, e: 2, around: 6, parts: 10, spread: 1.2, lumps: 0.006, foam: 0.5 }); }
  })); yield;
  const far = v * Math.sqrt(2 * (3.4 - low) / 9.81), hit = Math.max(-x0 + 0.9, x1 - 0.7 - far);
  for (const [n, z] of Z.entries()) if (n !== shut) {
    stream(k, x1 - 0.66, 3.4, z, -R, { w: 0.74, h: 0.74, v: v * (1 - n * 0.012), to: low - 0.3, e: 2, around: 14, parts: 24, spread: 1.0, lumps: 0.13, foam: 1.05 });
    boil(k, hit, low, z, 1.9, 1.5, 0.75 * f, { restless: 1.2 * f }); spray(k, hit + 0.2, low + 0.25, z, { n: 70, wide: 0.6, deep: 0.7, up: 4.2 * f, out: 1.6, vx: -1.0, size: 0.022 }); dripping(k, 1.4, x1 - 1, 2.75, Y, z - 0.4, z + 0.4, 26);
    wet(k, 2.6, 4.2, -x0 + 0.03, 1.6, z, { ry: R }); wet(k, 1.2, 3.0, x1 - 0.03, 1.8, z, { ry: -R }); yield;
  }
  mist(k, hit + 0.8, low + 0.7, 0, { n: 34, wide: 1.6, deep: 8, up: 0.5, vx: 0.5, size: 1.8, strength: 0.12 }); mist(k, 0, 1.2, 0, { n: 14, wide: 3, deep: 8, up: 0.15, vx: 0.2, size: 1.9, strength: 0.045, life: 7 }); foam(k, room, about, waterOf(room.river).way * -7.5, { long: 80, dense: 1.05, speed: 1.6, back: 2.5 }); wet(k, x1 - 1, 2 * L - 1, (x1 + 1) / 2, Y + 0.008, 0, { flat: true });
  // the main behind the wall shows in one place, with its gauge; and a roof of tin over the bench of the one who counted
  pipe(k, [[x1 - 0.24, 1.0, -L + 0.3], [x1 - 0.24, 1.0, -5.6]], 0.13); gauge(k, x1 - 0.3, 1.42, -5.8, { ry: -R, r: 0.16, hand: 2.2 }); wheel(k, x1 - 0.42, 1.0, -6.6, 0.24, { m: "iron", along: "x" }); pipe(k, [[x1 - 0.24, 1.0, -5.8], [x1 - 0.24, 1.3, -5.8]], 0.05);
  for (let n = 0; n < 7; n++) k.box("tin", 2.5, 0.02, 0.68, x1 - 1.25, 2.52 + (n % 2) * 0.012, 0.9 + n * 0.62, { rz: 0.09 }); for (const z of [0.75, 2.8, 4.85]) { post(k, x1 - 2.4, z, 2.1, { y: Y, m: "oak_black", w: 0.1 }); k.box("oak_black", 2.5, 0.08, 0.08, x1 - 1.25, 2.46, z, { rz: 0.09 }); }
  bench(k, x1 - 0.5, 2.7, 2.2, { y: Y, ry: R }); table(k, x1 - 0.55, 4.4, 0.6, 0.7, { y: Y }); k.box("paper", 0.24, 0.02, 0.32, x1 - 0.55, Y + 0.79, 4.4, { ry: -0.2 }); cup(k, x1 - 0.4, Y + 0.78, 4.15); k.read("zalp", x1 - 0.75, 1.1, 4.4); bucket(k, x1 - 0.45, Y, 1.2, { full: "glass_blue" });
  for (const [n, z] of [1.7, 2.05, 2.4, 2.75, 3.1].entries()) wall(k, room, ["1 — реве", "2 — реве", "3 — реве", "4 — МОВЧИТЬ", "5 — свистить"][n], 2.6, 2.2 - n * 0.17, 0.12);
  k.lantern(x1 - 0.55, Y + 0.78, 4.68, { power: 7, range: 10 }); plate(k, "НАПІРНІ СКИДИ 1–5\nВІДКРИВАЄ АВТОМАТ", x1 - 0.02, 2.2, -2.0, -R, { height: 0.2 });
  pull(k, room, -x0, -2.5, -L, L, -0.5, 1.5); pull(k, room, -2.5, 1, -L, L, -0.9, 1.2);
  thunder(k, hit, 0.8, 0, { roar: 1.05, spray: 1.0, boom: 0.2, about }); k.sound("ambience_rush@1.15", 1, 2.6, 0, 1.3, 30); k.sound("overflow", hit, 0, 5, 1.6, 40); shaft(k, room, -0.6, -5.4, about.day, { w: 1.5, power: 1.3 }); shaft(k, room, -0.8, 5.4, about.day, { w: 1.3, power: 1 }); yield;
}

// ---- the spillway ----
export function* vodozlyv(k, room, about) {
  const { x0, x1, L } = room, low = about.level, f = force(about), crest = -9.0, top = 2.85, toe = -4.2, M = "zone_1_slabs", W = 5.3, up = 4.05; k.shell();
  // the back of stone: over the crest, down in a curve and out along the bed
  const back = Array.from({ length: 19 }, (_, n) => { const t = n / 18; return [crest + (toe - crest) * t, BED_Y + 0.3 + (top - BED_Y - 0.3) * (0.5 + 0.5 * Math.cos(Math.PI * t))]; }), spans = [[-L, -W - 0.8], [-W + 0.8, W - 0.8], [W + 0.8, L]], basin = top + 0.14 + 0.24 * f;
  k.strip(M, [-L, L].map((z) => { let v = 0; return back.map(([x, y], n) => { if (n) v += Math.hypot(x - back[n - 1][0], y - back[n - 1][1]); return [x, y, z, z, v]; }); })); k.box(M, 0.7, top - BED_Y, 2 * L, crest - 0.35, (top + BED_Y) / 2, 0);
  k.water(-x0, crest + 0.12, -L, L, basin, { colour: 0x131b18, speed: 1.2, bed: null }); for (const d of room.doors) k.sub(-x0, 0, d.at, R, () => channel(k, d.half, 2.3, 3.9, 1.3, 5, basin - 0.01, "zone_1_brick_dark")); yield;
  const over = back.map(([x, y]) => [x, y + 0.05 + 0.1 * f]).filter(([, y]) => y > low - 0.5);
  for (const [a, b] of spans) {
    const z = (a + b) / 2, w = b - a; slide(k, 0, z, R, [[crest - 0.5, over[0][1] + 0.03], ...over], { w: w + 0.05, h: 0.34 * f, v: 1.8, foam: 1.05 });
    boil(k, -4.75, low, z, 2.1, w / 2 + 0.25, 0.7 * f, { square: 5, restless: 1.15 * f, seg: 44 }); spray(k, -4.9, low + 0.3, z, { n: 26 * w | 0, wide: 0.5, deep: w / 2 - 0.2, up: 3.0 * f, out: 1.1, vx: 1.1, size: 0.02 }); mist(k, -4.4, low + 0.6, z, { n: 2.4 * w | 0, wide: 1.1, deep: w / 2, up: 0.45, vx: 0.35, size: 1.7, strength: 0.1 }); yield;
  }
  foam(k, room, about, waterOf(room.river).way * -L * 0.8, { long: 85, dense: 1.1, speed: 1.6, back: 2 });
  // two piers divide it. On one of them stairs lead up, and over the crest goes a walk
  for (const e of [-1, 1]) { k.box(M, 2.0, up - 0.25 - BED_Y, 1.6, crest, (up - 0.25 + BED_Y) / 2, e * W); if (e > 0) for (let n = 0; n < 5; n++) k.box(M, 1.0, (up - 0.6) * (1 - n * 0.2) - BED_Y, 1.6, crest + 1.45 + n * 0.94, ((up - 0.6) * (1 - n * 0.2) + BED_Y) / 2, W); }
  const s0 = -4.3, s1 = -8.1, steps = 17; for (let n = 0; n < steps; n++) { const y = Y + 0.07 + (up - Y - 0.07) * (n + 1) / steps; k.box(M, (s0 - s1) / steps + 0.01, y - BED_Y, 1.6, s0 + (s1 - s0) * (n + 0.5) / steps, (y + BED_Y) / 2, -W); } k.box(M, 1.5, Y + 0.07 - BED_Y, 1.6, s0 + 0.74, (Y + 0.07 + BED_Y) / 2, -W);
  k.sub(0, 0, -W, -R, () => k.floor(-0.55, 0.55, -s0 - 0.1, -s1 + 0.1, Y + 0.02, { to: up + 0.03 })); k.floor(s0 - 0.1, s0 + 1.45, -W - 0.62, -W + 0.62, Y + 0.07); for (const e of [-0.72, 0.72]) k.sub((s0 + s1) / 2, 0, -W + e, 0, () => { k.box("rust", Math.hypot(s0 - s1, up - Y), 0.04, 0.04, 0, (up + Y) / 2 + 0.95, 0, { rz: -Math.atan2(up - Y - 0.07, s0 - s1) }); for (const t of [0.02, 0.35, 0.68, 0.98]) k.cyl("rust", 0.018, 0.018, 0.95, (s0 - s1) * (0.5 - t), Y + 0.07 + (up - Y) * t + 0.48, 0, { seg: 6 }); });
  k.sub(0, 0, -W, R, () => { k.deck(-0.68, 0.68, s0 + 1.3, 1.35, Y + 0.07, { m: "wood_dark", under: "oak_black", inset: 0.06 }); for (const e of [-1, 1]) k.rail(e * 0.64, s0 + 1.4, e * 0.64, 1.1, Y + 0.07); }); yield;
  k.box("zone_1_paving", 1.5, 0.22, 2 * L - 1.6, crest, up - 0.11, 0); k.floor(crest - 0.6, crest + 0.6, -L + 1.0, L - 1.0, up); k.floor(s1 - 0.3, crest + 0.9, -W - 0.55, -W + 0.55, up); for (const z of [-9.6, -1.6, 1.6, 9.6]) k.box(M, 0.8, up - 0.2 - top, 0.5, crest, (up - 0.2 + top) / 2, z);
  k.rail(crest - 0.7, -L + 0.9, crest - 0.7, L - 0.9, up, { iron: true, m: "rust" }); k.rail(crest + 0.7, -L + 0.9, crest + 0.7, -W - 0.8, up, { iron: true, m: "rust" }); k.rail(crest + 0.7, -W + 0.8, crest + 0.7, L - 0.9, up, { iron: true, m: "rust" }); for (const e of [-1, 1]) k.rail(crest - 0.7, e * (L - 0.9), crest + 0.7, e * (L - 0.9), up, { iron: true, m: "rust" });
  // somebody fishes up there, over the still water
  stool(k, crest + 0.3, 8.6, { y: up }); bucket(k, crest + 0.35, up, 9.3, { full: "glass_blue" }); k.tilt(crest - 0.55, up + 0.5, 8.7, 0, 0, 0.95, () => k.cyl("wood", 0.016, 0.006, 2.8, 0, 1.4, 0, { seg: 6 })); k.rope(crest - 2.8, up + 2.1, 8.7, crest - 2.75, basin, 8.8, 0.02, { r: 0.003, m: "paper" }); k.lantern(crest + 0.45, up, 7.9, { power: 8, range: 12 }); crate(k, crest + 0.35, up, 10.4, { w: 0.5, h: 0.34, d: 0.5, solid: false }); k.box("paper", 0.24, 0.02, 0.32, crest + 0.35, up + 0.36, 10.4, { ry: 0.3 }); k.read("vodozlyv", crest + 0.3, up + 0.6, 10.3, 1.7); cup(k, crest + 0.5, up + 0.34, 10.2);
  k.text("1 8 8 8", crest + 1.02, up - 0.62, W, { ry: R, height: 0.3, colour: "#b8a67c" }); for (let n = 0; n < 12; n++) { k.box(n % 2 ? "paint:0.6,0.1,0.08" : "paint:0.8,0.78,0.7", 0.02, 0.25, 0.16, x1 - 0.02, Y + 0.13 + n * 0.25, -L + 1.6); if (n % 2) k.text(String(n * 25), x1 - 0.035, Y + 0.13 + n * 0.25, -L + 1.9, { ry: -R, height: 0.12 }); }
  bench(k, x1 - 0.45, 0, 2.4, { y: Y, ry: R }); wall(k, room, "звідси добре дивитись.\nслухати не вийде", 0, 1.75, 0.17); plate(k, "ВОДОЗЛИВ. ГРЕБІНЬ 214,60", x1 - 0.02, 2.4, -5.2, -R, { height: 0.24 }); wet(k, x1 - 1, 2 * L - 1, (x1 + 1) / 2, Y + 0.008, 0, { flat: true, strength: 0.7 });
  const lamp = room.spring + room.rise * 0.8; k.lamp(-0.2, lamp, -L + 3.2, { rope: 3.6, power: 12, range: 15 });
  pull(k, room, -x0 + 3, -2.4, -L, L, 1.1, 0.7); pull(k, room, -2.4, 1, -L, L, 0.3, 1.5);
  thunder(k, -4.8, 0.6, 0, { roar: 1.05, spray: 0.8, boom: 0.25, about }); k.sound("dam_flood", -5, 0, 7, 1.5, 40); k.sound("dam_flood@0.86", -5, 0, -7, 1.5, 40); shaft(k, room, -2.6, 1.5, about.day, { w: 1.9, power: 1.6 }); shaft(k, room, -7.0, -9.2, about.day, { w: 1.3, power: 1.1 }); shaft(k, room, -7.0, 9.4, about.day, { w: 1.3, power: 1.1 }); yield;
}

// ---- the burst main ----
export function* proryv(k, room, about) {
  const { x0, x1, L } = room, low = about.level, f = force(about), X = -1.5, H = 4.75, r = 0.62; k.shell();
  // a main as thick as a man is tall hangs along the vault; its seam has opened
  k.cyl("rust", r, r, L - 0.75, X, H, -(L + 0.75) / 2, { along: "z", seg: 24 }); k.cyl("rust", r, r, L - 0.95, X, H, (L + 0.95) / 2, { along: "z", seg: 24 }); k.cyl("rust", r, r, 1.75, X, H, 0.1, { along: "z", seg: 24, open: true, arc: 0.62, ry: 0, rz: 0 });
  for (const z of [-L + 0.4, -5.6, -2.6, 3.2, 6.2, L - 0.4]) { k.cyl("iron", r + 0.13, r + 0.13, 0.12, X, H, z, { along: "z", seg: 24 }); for (let b = 0; b < 12; b++) k.cyl("iron", 0.035, 0.035, 0.18, X + Math.cos(b * 0.5236) * (r + 0.065), H + Math.sin(b * 0.5236) * (r + 0.065), z, { along: "z", seg: 6 }); }
  for (const z of [-7.2, -4.0, 4.6, 7.6]) { for (const e of [-1, 1]) k.box("iron", 0.09, 1.6, 0.03, X + e * (r + 0.02), H + 0.8, z); k.cyl("iron", r + 0.03, r + 0.03, 0.09, X, H, z, { along: "z", seg: 24 }); }
  k.ball("darkness", 0.62, X, H - 0.1, 0.1, { sz: 1.9, sy: 0.72 }); for (let n = 0; n < 11; n++) { const a = n / 11 * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a); k.box("rust", 0.42, 0.03, 0.52, X + c * 0.72, H - 0.36 - 0.3 * Math.abs(s), 0.1 + s * 1.12, { ry: -a, rz: -0.5 + k.between(-0.35, 0.35), rx: k.between(-0.3, 0.3) }); } yield;
  // it comes down as one mass, thicker than the main itself, and breaks apart on the way
  const burst = (x, z, ry, o) => stream(k, X + x, H - 0.3, 0.1 + z, ry, { to: low - 0.3, e: 2.3, around: 20, parts: 22, spread: 0.8, lumps: 0.3, foam: 1.35, ...o });
  burst(0, -0.75, 0, { w: 1.0, h: 1.7, v: 0.55, up: -5.5 }); burst(0.15, 0.7, 0.9, { w: 0.9, h: 0.6, v: 1.9, up: -3.6, spread: 1.3 }); burst(-0.15, 0.6, -0.8, { w: 0.9, h: 0.6, v: 2.0, up: -3.4, spread: 1.3 }); burst(-0.1, -0.7, 3.8, { w: 0.9, h: 0.6, v: 2.1, up: -3.2, spread: 1.4 }); burst(0.1, -0.6, 2.3, { w: 0.8, h: 0.55, v: 1.9, up: -3.4, spread: 1.4 });
  boil(k, X, low, 0.1, 2.4, 3.4, 0.9 * f, { restless: 1.5 * f }); foam(k, room, about, 0, { long: 70, dense: 1.15, speed: 1.6, back: 5 }); yield;
  spray(k, X, low + 0.3, 0.1, { n: 330, wide: 1.1, deep: 1.6, up: 4.6 * f, out: 2.4, size: 0.022 }); spray(k, X, H - 0.6, 0.1, { n: 200, wide: 0.5, deep: 1.0, up: 0.9, out: 3.4, size: 0.018, below: 4.4 }); mist(k, X, low + 0.8, 0.1, { n: 30, wide: 1.6, deep: 2.2, up: 0.6, vx: 0.2, size: 1.8, strength: 0.13 }); mist(k, 1.5, 1.4, 0, { n: 12, wide: 2, deep: 6, up: 0.15, vx: 0.15, size: 1.9, strength: 0.045, life: 7 });
  // the flange beyond it has gone too: thin jets over the path
  for (const [a, up, v] of [[1.35, 1.4, 5.2], [1.7, 0.6, 4.6], [1.05, 2.3, 4.4], [-1.5, 0.5, 4.8], [2.2, -0.4, 3.6], [1.52, 1.9, 5.0]]) { const from = [X + Math.sin(a) * 0.72, H + 0.1, 3.2 + Math.cos(a) * 0.2]; stream(k, ...from, a, { w: 0.032, h: 0.032, v, up, to: a > 0 ? Y : low, e: 2, around: 6, parts: 16, spread: 1.2, lumps: 0.01, foam: 0.6 }); spray(k, ...from, { n: 26, wide: 0.02, deep: 0.04, up: Math.max(0.6, up), out: 0.5, vx: Math.sin(a) * v, vz: Math.cos(a) * v, size: 0.013, below: H - Y }); } dripping(k, X - 0.7, X + 0.7, H - 0.6, low, -L + 1, L - 1, 90); yield;
  // a roof of doors and tin over the path, on props
  for (let n = 0; n < 9; n++) k.box(["tin", "rust", "wood_dark", "tin", "army_green", "tin", "wood", "rust", "tin"][n], 3.1, 0.03, 0.78, x1 - 1.75, 2.68 + (n % 3) * 0.02, -2.7 + n * 0.74, { rz: 0.13, ry: k.between(-0.03, 0.03) }); for (const z of [-2.8, 0.2, 3.2]) { post(k, x1 - 3.15, z, 2.05, { y: Y, m: "oak_black", w: 0.13 }); k.box("oak_black", 3.1, 0.1, 0.1, x1 - 1.75, 2.6, z, { rz: 0.13 }); } dripping(k, x1 - 3.35, x1 - 3.25, 2.42, Y, -3, 3.6, 60);
  k.deck(1.55, 2.95, -5.4, 5.6, Y + 0.16, { m: "wood", under: "oak_black", gap: 0.04, inset: 0.04 }); wet(k, x1 - 1, 2 * L - 1, (x1 + 1) / 2, Y + 0.008, 0, { flat: true, strength: 1.2 }); wet(k, 2 * L - 1, 3.4, x1 - 0.03, 1.6, 0, { ry: -R }); wet(k, 2 * L - 1, 4.4, -x0 + 0.03, 1.4, 0, { ry: R });
  // the clamp that did not fit, and the spanner for it
  for (const e of [-1, 1]) k.sub(x1 - 0.5, Y + 0.62, -5.9 + e * 0.12, R, () => { k.cyl("iron", 0.62, 0.62, 0.2, 0, 0, 0, { along: "z", seg: 20, open: true, arc: 0.5, ry: 0 }); }); k.box("iron", 0.06, 2.3, 0.14, x1 - 0.14, Y + 1.15, -4.6, { rx: 0.1 }); k.box("iron", 0.07, 0.3, 0.34, x1 - 0.14, Y + 2.3, -4.48, { rx: 0.1 }); k.ladder(x1 - 0.7, 6.6, Y, 3.6, { walk: false }); tools(k, x1 - 0.06, 1.6, 6.0, 0.9, { ry: -R }); for (const [n, z] of [4.2, 4.65, 5.1].entries()) bucket(k, x1 - 0.42, Y, z, { full: "glass_blue", s: 1 - n * 0.08 }); heap(k, "cloth:0.3,0.28,0.24", x1 - 0.6, -7.3, 0.45, 0.35, { y: Y });
  table(k, x1 - 0.5, -0.9, 0.6, 0.8, { y: Y }); k.box("paper", 0.24, 0.02, 0.32, x1 - 0.5, Y + 0.79, -0.9, { ry: 0.3 }); k.lantern(x1 - 0.42, Y + 0.78, -0.6, { power: 8, range: 11 }); k.read("proryv", x1 - 0.7, 1.1, -0.9); stool(k, x1 - 0.7, 0.1, { y: Y }); wall(k, room, "нагору не дивитись:\nв очі ллє", 2.0, 1.7, 0.14); plate(k, "МАГІСТРАЛЬ Ø 1200\nЛЕВАНДІВКА — ЦЕНТР", x1 - 0.02, 2.55, -6.6, -R, { height: 0.18 });
  k.when(2.2, Y, 0, 3.4, ({ sound }) => sound?.play("sluice_groan", 0.7, -0.4, 0.8));
  pull(k, room, -x0, 1, -3, 3, 0.8, 1.2); pull(k, room, -x0, 1, waterOf(room.river).way > 0 ? 3 : -L, waterOf(room.river).way > 0 ? L : -3, 0, 1.7);
  thunder(k, X, 1.0, 0, { roar: 1.0, spray: 0.8, boom: 0.3, about }); k.sound("roar@1.32", X, H, 0, 0.35, 45, null, { half: 8 }); k.sound("ambience_rain@0.8", x1 - 1.7, 2.6, 0.4, 1.8, 14); k.sound("ambience_rush", X, H, 3.2, 1.0, 26); shaft(k, room, 1.2, -6.3, about.day, { w: 1.3, power: 1.2 }); k.lamp(0.9, room.spring + room.rise * 0.85, 6.6, { rope: 1.6, power: 12, range: 14 }); yield;
}

// ---- two waters that meet ----
export function* zustrich(k, room, about) {
  const { x0, x1, L } = room, low = about.level, f = force(about), M = "zone_1_slabs", X = -9.4, half = 1.9, end = 3.0, high = 2.5, foot = 1.15, v = 5.6; k.shell();
  for (const e of [-1, 1]) {
    // each comes out of the end wall and down a chute of stone
    k.sub(X, 0, e * (L - 0.02), e > 0 ? Math.PI : 0, () => {
      const mouth = lip(0, half, high - 0.05, 3.3, 1.35), back = lip(0, half, high - 0.05, 3.3, 1.35); k.sheet("darkness", back, [], (a, b) => [a, b, 0.012], [0, 0, 1]); ring(k, mouth, (a, b, out) => [a, b, out], 0);
      const long = L - end, bed = (z) => high + (foot - high) * (z / long) ** 0.8, rows = Array.from({ length: 11 }, (_, n) => n / 10 * long); k.strip(M, rows.map((z) => [[-half, bed(z), z, 0, z], [half, bed(z), z, 2 * half, z]]), { flip: true });
      for (const s of [-1, 1]) for (let n = 0; n < 10; n++) { const z = (n + 0.5) / 10 * long; k.box(M, 0.34, bed(z) + 0.4 - BED_Y, long / 10 + 0.01, s * (half + 0.17), (bed(z) + 0.4 + BED_Y) / 2, z); } k.box(M, 2 * half, foot - BED_Y, 0.3, 0, (foot + BED_Y) / 2 - 0.01, long - 0.15);
      slide(k, 0, 0, 0, rows.map((z) => [z, bed(z) + 0.06 + 0.12 * f]), { w: 2 * half + 0.04, h: 0.42 * f, v: 3.4, foam: 0.85 });
      stream(k, 0, foot + 0.05 + 0.12 * f, long - 0.03, 0, { w: 2 * half, h: 0.36 * f, v, up: -0.6, to: foot - 1.05, spread: 0.06, lumps: 0.14, parts: 10, foam: 1.3 });
    }); yield;
    // where they strike each other the water stands up like a wall and falls back on both sides
    stream(k, X, 0.35, e * 0.12, e > 0 ? 0 : Math.PI, { w: 3.7, h: 0.55, v: 0.75, up: 5.4 + 1.3 * f, to: low - 0.2, spread: 0.3, lumps: 0.3, parts: 26, foam: 1.5 }); stream(k, X + 1.75, 0.4, e * 0.1, e > 0 ? 0.9 : Math.PI - 0.9, { w: 1.1, h: 0.5, v: 0.95, up: 4.4 + f, to: low - 0.2, e: 2.6, spread: 0.6, lumps: 0.24, parts: 22, foam: 1.5 });
  }
  boil(k, X + 0.6, low, 0, 3.6, 3.4, 1.0 * f, { restless: 1.6 * f, rings: 15, seg: 40 }); boil(k, -4.4, low, 0, 2.6, 4.6, 0.22 * f, { restless: 0.8 * f }); foam(k, room, about, 0, { long: 80, dense: 1.15, speed: 1.6, back: 7 }); yield;
  spray(k, X, 1.6, 0, { n: 300, wide: 1.7, deep: 0.35, up: 4.6 * f, out: 2.4, size: 0.024, below: 1.8 }); spray(k, X + 1.6, low + 0.4, 0, { n: 140, wide: 0.8, deep: 1.8, up: 3.6 * f, out: 1.4, vx: 1.5, size: 0.022 }); mist(k, X + 0.6, 1.2, 0, { n: 38, wide: 2.2, deep: 2.6, up: 0.6, vx: 0.35, size: 1.9, strength: 0.085 }); mist(k, -2, 0.8, 0, { n: 14, wide: 3, deep: 6, up: 0.2, vx: 0.25, size: 1.9, strength: 0.045, life: 7 });
  // boards over the river to a stage in front of it
  k.sub(0, 0, 6.6, R, () => { k.deck(-0.7, 0.7, -6.2, 1.35, Y + 0.07, { m: "wood", under: "oak_black", inset: 0.06 }); k.rail(0.66, -6.1, 0.66, 1.1, Y + 0.07); }); k.rail(-4.7, 5.94, 1.1, 5.94, Y + 0.07); k.deck(-6.2, -4.8, -1.6, 5.9, Y + 0.07, { m: "wood", under: "oak_black", inset: 0.06 }); k.floor(-6.05, -4.95, 5.6, 6.2, Y + 0.07);
  k.rail(-6.16, -1.55, -6.16, 7.25, Y + 0.07); k.rail(-4.84, -1.55, -4.84, 5.9, Y + 0.07); k.rail(-6.16, -1.56, -4.84, -1.56, Y + 0.07); for (const [x, z] of [[-6.05, -1.4], [-4.95, -1.4], [-6.05, 2.2], [-4.95, 2.2], [-6.05, 6.0], [-4.95, 6.0], [-2, 6.05], [-2, 7.15]]) k.cyl("oak_black", 0.09, 0.1, Y - BED_Y, x, (Y + BED_Y) / 2, z, { seg: 8 });
  for (const e of [-1, 1]) plate(k, e < 0 ? "I" : "II", X + 2.6, 3.4, e * (L - 0.02), e > 0 ? Math.PI : 0, { height: 0.6, m: "zone_1_slabs", colour: "#e6dcc2" });
  // somebody keeps the score of them
  k.sub(-5.5, Y + 0.07, -1.35, 0, () => { post(k, -0.5, 0, 1.55, { m: "oak_black", w: 0.08 }); post(k, 0.5, 0, 1.55, { m: "oak_black", w: 0.08 }); k.box("paint:0.07,0.08,0.08", 1.15, 0.75, 0.04, 0, 1.25, 0.02); k.text("I             II\n||||  ||||     ||||  |||\n||||  ||       ||||  ||||\n|||            ||||  ||", 0, 1.27, 0.045, { height: 0.12, colour: "#d9d6c8", hand: true, worn: 0.2 }); }); k.read("zustrich", -5.5, 1.5, -1.1, 1.8);
  bench(k, x1 - 0.45, 0, 2.2, { y: Y, ry: R }); barrel(k, x1 - 0.55, 3.4, { y: Y }); k.lantern(x1 - 0.55, Y + 0.92, 3.4, { power: 8, range: 11 }); wall(k, room, "ставлю на другу. — С.", 1.9, 1.7, 0.15); wall(k, room, "програв. — С.", -2.0, 1.45, 0.13); wet(k, x1 - 1, 2 * L - 1, (x1 + 1) / 2, Y + 0.008, 0, { flat: true, strength: 0.7 }); wet(k, 2 * L - 1, 4.8, -x0 + 0.03, 1.6, 0, { ry: R }); k.lamp(-3.4, room.spring + room.rise * 0.97, 6.6, { rope: 4.4, power: 14, range: 16 });
  pull(k, room, -x0, -5, -L, L, 1.4, 0.2); pull(k, room, -5, 1, -L, L, 0.5, 1.4);
  thunder(k, X, 0.8, 0, { roar: 1.05, spray: 0.7, boom: 0.42, about }); k.sound("dam_flood@0.9", X, 1, 0, 1.3, 42); k.sound("overflow@0.8", X, 2, -7, 1.6, 40); shaft(k, room, -8.8, 0, about.day, { w: 1.9, power: 1.6 }); shaft(k, room, 1.8, -5.2, about.day, { w: 1.3, power: 1.1 }); yield;
}
