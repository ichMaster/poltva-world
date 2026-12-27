// Behind steel doors in the wall: the shelters of an army that nobody remembers, and the labyrinth of narrow tunnels.
// The frame inside is the one of the threshold: z leads away from the path, x runs against the water.

import { PATH_Y } from "./river.js";
import { leaf, plan, R, shaft } from "./parts.js";
import { bed, bench, bookHeap, bottle, bowl, bucket, chain, crate, cup, gauge, heap, openBook, phone, pipe, plank, sack, shelf, stool, table, wheel } from "./things.js";

const Y = PATH_Y, OD = "cloth:0.17,0.2,0.13", GREY = "cloth:0.3,0.3,0.28";
const inside = (k, room, draw, d = room.doors[0]) => k.sub(room.x1, 0, d.z, R, draw);
const stencil = (k, words, x, y, z, ry = 0, height = 0.2, colour = "#b8b39a") => k.text(words, x, y, z, { ry, height, colour, worn: 0.9 });
/** A lamp behind glass and wire on a wall or under a ceiling. */
function cage(k, x, y, z, { lit = null, power = 5, range = 9 } = {}) {
  k.cyl("army_green", 0.1, 0.12, 0.05, x, y + 0.03, z, { seg: 12 }); k.ball(lit === "red" ? "red_glow" : lit ? "white_glow" : "glass", 0.07, x, y - 0.05, z, { sy: 1.2 }); for (const a of [0, R]) k.box("iron", 0.17, 0.012, 0.012, x, y - 0.15, z, { ry: a }); for (const [a, b] of [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) k.box("iron", 0.01, 0.16, 0.01, x + a, y - 0.07, z + b);
  if (lit) { const c = lit === "red" ? 0xff5038 : lit === "green" ? 0x9fe0a8 : 0xffe2b0; k.halo(x, y - 0.08, z, 1.1, 0.35, c); k.light(x, y - 0.25, z, power, range, c, false); }
}
const bunk = (k, x, z, ry = 0, made = true, y = Y) => k.sub(x, y, z, ry, () => { for (const a of [-0.93, 0.93]) for (const b of [-0.36, 0.36]) k.box("army_green", 0.045, 1.75, 0.045, a, 0.87, b); for (const h of [0.42, 1.3]) { k.box("army_green", 1.86, 0.04, 0.74, 0, h, 0); if (made) { k.box(GREY, 1.8, 0.09, 0.68, 0, h + 0.06, 0); k.box(OD, 1.2, 0.03, 0.72, -0.28, h + 0.115, 0); k.box("cloth:0.5,0.48,0.42", 0.36, 0.08, 0.5, 0.66, h + 0.14, 0); } } k.sub(0, 0.9, 0, 0, () => k.ground.solid(k.m, 1.9, 1.8, 0.75)); });
const lockers = (k, x, z, n, ry = 0) => k.sub(x, Y, z, ry, () => { for (let i = 0; i < n; i++) { k.box("army_green", 0.42, 1.8, 0.45, (i - (n - 1) / 2) * 0.44, 0.9, 0, { solid: true }); for (const h of [1.5, 1.56, 1.62]) k.box("darkness", 0.22, 0.015, 0.01, (i - (n - 1) / 2) * 0.44, h, 0.23); k.box("iron", 0.02, 0.1, 0.03, (i - (n - 1) / 2) * 0.44 + 0.14, 0.95, 0.24); k.text(String(i + 1), (i - (n - 1) / 2) * 0.44, 1.35, 0.23, { height: 0.09, colour: "#cfcab0" }); } });
const filters = (k, x, z, ry = 0) => k.sub(x, Y, z, ry, () => { for (let i = 0; i < 3; i++) { k.cyl("army_green", 0.3, 0.3, 0.62, -0.75 + i * 0.75, 0.45, 0, { seg: 18 }); k.cyl("army_green", 0.3, 0.3, 0.62, -0.75 + i * 0.75, 1.12, 0, { seg: 18 }); k.cyl("rust", 0.31, 0.31, 0.04, -0.75 + i * 0.75, 0.78, 0, { seg: 18 }); k.cyl("tin", 0.1, 0.1, 0.5, -0.75 + i * 0.75, 1.65, 0, { seg: 10 }); } k.cyl("tin", 0.13, 0.13, 2.4, 0, 1.95, 0, { along: "x", seg: 12 }); k.sub(0, 0.8, 0, 0, () => k.ground.solid(k.m, 2.2, 1.6, 0.65)); wheel(k, 1.35, 1.0, 0.1, 0.24, { along: "z" }); k.box("army_green", 0.3, 1.0, 0.3, 1.35, 0.5, -0.05); });
const diesel = (k, x, z, ry = 0) => k.sub(x, Y, z, ry, () => { k.box("concrete", 2.2, 0.25, 1.0, 0, 0.12, 0, { solid: true }); k.box("army_green", 1.2, 0.75, 0.6, -0.35, 0.65, 0, { solid: true }); for (let i = 0; i < 4; i++) k.cyl("army_green", 0.1, 0.1, 0.18, -0.8 + i * 0.3, 1.1, 0, { seg: 10 }); k.cyl("rust", 0.05, 0.05, 1.3, -0.35, 1.15, -0.25, { along: "x", seg: 8 }); k.cyl("rust", 0.06, 0.06, 1.4, -1.0, 1.8, -0.25, { seg: 8 }); k.cyl("iron", 0.33, 0.33, 0.1, 0.35, 0.65, 0, { along: "x", seg: 18 }); k.cyl("army_green", 0.27, 0.27, 0.6, 0.75, 0.65, 0, { along: "x", seg: 16 }); gauge(k, -0.1, 0.8, 0.32, { r: 0.07, hand: 0 }); gauge(k, -0.35, 0.8, 0.32, { r: 0.07, hand: 0 }); });
function radio(k, x, y, z, ry = 0, glow = false) {
  k.sub(x, y, z, ry, () => { for (const [a, w, h] of [[-0.42, 0.5, 0.42], [0.12, 0.46, 0.5], [0.55, 0.32, 0.36]]) { k.box("army_green", w, h, 0.32, a, h / 2, 0); for (let i = 0; i < 3; i++) k.cyl("darkness", 0.025, 0.025, 0.04, a - w * 0.3 + i * w * 0.3, h * 0.25, 0.17, { along: "z", seg: 10 }); k.cyl(glow && a === 0.12 ? "dial" : "paint:0.7,0.68,0.58", w * 0.2, w * 0.2, 0.01, a, h * 0.66, 0.165, { along: "z", seg: 18 }); } k.cyl("darkness", 0.05, 0.05, 0.03, -0.3, 0.02, 0.34, { seg: 12 }); k.cyl("darkness", 0.05, 0.05, 0.03, -0.12, 0.02, 0.36, { seg: 12 }); k.rope(-0.3, 0.03, 0.34, -0.12, 0.03, 0.36, -0.08, { m: "iron", r: 0.006 }); k.box("wood_dark", 0.1, 0.03, 0.14, 0.2, 0.015, 0.34); k.box("brass", 0.02, 0.015, 0.1, 0.2, 0.045, 0.34); });
}
const masks = (k, x, z, n, ry = 0) => k.sub(x, Y, z, ry, () => { k.box("wood_dark", n * 0.3, 0.05, 0.12, 0, 1.55, 0.05); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.3; if (k.chance(0.15)) continue; k.box(OD, 0.2, 0.24, 0.1, a, 1.32, 0.08); k.box("cloth:0.24,0.24,0.18", 0.02, 0.2, 0.02, a, 1.5, 0.08); } });
const chairs = (k, x, z, ry = 0, y = Y) => k.sub(x, y, z, ry, () => { k.box("wood_dark", 0.4, 0.035, 0.4, 0, 0.45, 0); for (const a of [-0.17, 0.17]) { for (const b of [-0.17, 0.17]) k.box("wood_dark", 0.035, 0.45, 0.035, a, 0.22, b); k.box("wood_dark", 0.035, 0.5, 0.035, a, 0.7, -0.17); } k.box("wood_dark", 0.38, 0.18, 0.02, 0, 0.82, -0.17); k.sub(0, 0.4, 0, 0, () => k.ground.solid(k.m, 0.38, 0.8, 0.38)); });
const print = (k, x, z, turn, left) => k.sub(x, Y + 0.006, z, turn, () => { const m = "paint:0.13,0.12,0.11", s = left ? -1 : 1; k.cyl(m, 0.048, 0.048, 0.003, s * 0.005, 0, 0.07, { seg: 10 }); k.box(m, 0.085, 0.003, 0.1, 0, 0, 0.02); k.cyl(m, 0.036, 0.036, 0.003, 0, 0, -0.085, { seg: 10 }); });
/** Boot prints in the dust from one place to another. */
const prints = (k, pts) => { let left = false; for (let n = 1; n < pts.length; n++) { const [a, b] = [pts[n - 1], pts[n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let d = 0.3; d < l; d += 0.62) { left = !left; print(k, a[0] + (b[0] - a[0]) * d / l + Math.cos(t) * (left ? -0.09 : 0.09), a[1] + (b[1] - a[1]) * d / l - Math.sin(t) * (left ? -0.09 : 0.09), t, left); } } };
const dusty = (k, x0, x1, z0, z1) => k.box("paint:0.4,0.38,0.34", x1 - x0, 0.006, z1 - z0, (x0 + x1) / 2, Y + 0.001, (z0 + z1) / 2);
const duct = (k, x, z0, z1, y = 2.62) => k.box("tin", 0.3, 0.22, z1 - z0, x, y, (z0 + z1) / 2);
/** What shows from the path that there is something behind the wall. */
function portal(k, room, { number, words, open = 2.35 }) {
  const d = room.doors[0]; for (const e of [-1, 1]) k.box("concrete", 0.5, d.h + 0.6, 0.45, room.x1 - 0.2, Y + (d.h + 0.6) / 2, d.z + e * (d.w / 2 + 0.22), { solid: true }); k.box("concrete", 0.5, 0.5, d.w + 0.9, room.x1 - 0.2, Y + d.h + 0.25, d.z);
  k.text(number, room.x1 - 0.46, Y + d.h + 0.26, d.z, { ry: -R, height: 0.3, colour: "#c9b23a", worn: 0.8 }); if (words) k.text(words, room.x1 - 0.03, 1.7, d.z + d.w / 2 + 1.5, { ry: -R, height: 0.15, colour: "#b8b39a", worn: 1.1 });
  inside(k, room, () => leaf(k, -d.w / 2 + 0.02, -0.48, d.w, d.h, open)); k.box("concrete", 0.8, 0.02, d.w, room.x1 - 0.1, Y + 0.004, d.z);
}
const HALLS = { wall: "concrete", floor: "zone_1_slabs" };

// ---- 1: the table that is laid ----
export function* bunker_stil(k, room) {
  k.shell(); portal(k, room, { number: "ОБ'ЄКТ 214", words: "СТОРОННІМ ВХІД\nЗАБОРОНЕНО" });
  inside(k, room, () => {
    plan(k, [{ x0: -0.9, x1: 0.9, z0: 0.3, z1: 9, h: 2.4 }, { x0: 1.2, x1: 4.2, z0: 1, z1: 4.4 }, { x0: -5.4, x1: -1.2, z0: 1, z1: 6.4 }, { x0: 1.2, x1: 4.6, z0: 5, z1: 9 }, { x0: -3.6, x1: 3.6, z0: 9.3, z1: 15.3, h: 2.8, wall: "tiles" }, { x0: 3.9, x1: 7.2, z0: 9.6, z1: 14 }],
      [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }, { x: 1.05, z: 2.6, along: "z", w: 0.9, h: 2 }, { x: -1.05, z: 3.4, along: "z", w: 0.9, h: 2 }, { x: 1.05, z: 7, along: "z", w: 0.9, h: 2 }, { x: 0, z: 9.15, along: "x", w: 1.1, h: 2 }, { x: 3.75, z: 11.8, along: "z", w: 0.9, h: 2 }], HALLS);
    stencil(k, "ЧЕРГОВИЙ →", -0.88, 1.7, 2.6, R); stencil(k, "ЇДАЛЬНЯ ↑", 0.88, 1.7, 5.2, -R); stencil(k, "ТИША", -0.88, 1.7, 5.6, R); duct(k, -0.65, 0.4, 9, 2.25); masks(k, 0.86, 5.4, 4, -R); cage(k, 0.3, 2.36, 4.6);
    table(k, 3.7, 2.7, 0.7, 1.5, { y: Y, m: "wood_dark" }); openBook(k, 3.65, Y + 0.78, 2.6, R); chairs(k, 3.0, 2.7, R); k.box("army_green", 0.22, 0.14, 0.2, 3.8, Y + 0.85, 3.2); lockers(k, 2.6, 1.25, 3); k.read("bunker_stil", 3.6, 1.2, 2.6, 1.6);
    for (const z of [1.5, 3.9 + 1.6]) bunk(k, -4.2, z); bunk(k, -2.2, 5.9, 0); bunk(k, -4.9, 3.5, R); for (let n = 0; n < 5; n++) k.box("darkness", 0.1, 0.22, 0.26, -3.6 + n * 0.32, Y + 0.11, 4.6, { ry: 0.1 });
    shelf(k, 4.4, 7, 3.2, 2.1, 4, { ry: -R, y: Y, d: 0.4, m: "army_green", fill: (q, a, b, y) => { for (let x = a + 0.1; x < b; x += 0.17) if (q.chance(0.7)) q.cyl(q.pick(["tin", "army_green"]), 0.055, 0.055, 0.13, x, y + 0.065, q.between(-0.06, 0.06), { seg: 10 }); } }); sack(k, 1.7, Y, 8.6, {}); crate(k, 2.6, Y, 8.6, { m: "army_green" }); crate(k, 2.6, Y + 0.4, 8.6, { m: "army_green" });
    // nine places, nine spoons; the lamp above burns
    table(k, 0, 12.3, 4.6, 1.1, { y: Y, m: "wood" }); k.box("cloth:0.62,0.6,0.54", 4.7, 0.012, 1.2, 0, Y + 0.787, 12.3); for (let n = 0; n < 9; n++) { const top = n === 8, a = top ? 2.05 : -1.6 + (n % 4) * 1.05, z = top ? 12.3 : 12.3 + (n < 4 ? -0.36 : 0.36); k.cyl("paint:0.78,0.77,0.72", 0.12, 0.08, 0.02, a, Y + 0.805, z, { seg: 18 }); k.cyl("paint:0.6,0.59,0.55", 0.075, 0.075, 0.004, a, Y + 0.816, z, { seg: 14 }); k.box("small_things_steel", 0.02, 0.006, 0.16, a + 0.17, Y + 0.797, z); cup(k, a - 0.18, Y + 0.793, z + (n < 4 ? 0.12 : -0.12), "small_things_tin"); if (!top) chairs(k, a, 12.3 + (n < 4 ? -0.95 : 0.95), n < 4 ? 0 : Math.PI); else chairs(k, 2.75, 12.3, -R); }
    k.lathe("small_things_tin", [[0, 0], [0.16, 0], [0.18, 0.18], [0.17, 0.18], [0, 0.16]], -0.6, Y + 0.79, 12.3, { seg: 18 }); k.box("paint:0.5,0.36,0.18", 0.26, 0.1, 0.12, 0.5, Y + 0.84, 12.3); cage(k, 0, 2.95, 12.3, { lit: "warm", power: 9, range: 10 }); stencil(k, "ДЯКУЄМО КУХАРЕВІ", 0, 2.3, 15.28, Math.PI, 0.24);
    filters(k, 5.6, 13.4); pipe(k, [[5.6, 2.3, 13.2], [5.6, 2.3, 9.7]], 0.12, "tin"); stencil(k, "ЗМІНА ФІЛЬТРІВ\n1.V  8.V  15.V", 7.18, 1.7, 11.2, -R, 0.16);
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- 2: the clock that goes ----
export function* bunker_hodynnyk(k, room) {
  k.shell(); portal(k, room, { number: "КП-3", words: "ЗАЧИНЯТИ\nЩІЛЬНО" });
  inside(k, room, () => {
    plan(k, [{ x0: -1.2, x1: 1.2, z0: 0.3, z1: 2.6 }, { x0: -8, x1: 8, z0: 2.9, z1: 4.8, arch: 0.7, h: 1.9 }, { x0: -8, x1: -3.4, z0: 5.1, z1: 9.4 }, { x0: -3.1, x1: 3.1, z0: 5.1, z1: 10.4, h: 2.9 }, { x0: 3.4, x1: 8, z0: 5.1, z1: 9.6 }, { x0: 8.3, x1: 12, z0: 2.4, z1: 7 }],
      [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }, { x: 0, z: 2.75, along: "x", w: 1.1, h: 2 }, { x: -5.6, z: 4.95, along: "x", w: 0.9, h: 1.85 }, { x: 0, z: 4.95, along: "x", w: 1.1, h: 1.85 }, { x: 5.6, z: 4.95, along: "x", w: 0.9, h: 1.85 }, { x: 8.15, z: 3.9, along: "z", w: 0.9, h: 1.85 }], HALLS);
    stencil(k, "← ЗВ'ЯЗОК      ЛАЗАРЕТ →", 0, 2.1, 2.92, 0, 0.15); lockers(k, -0.95, 1.5, 2, R); for (const x of [-6, 0, 6]) cage(k, x, 2.55, 3.85); pipe(k, [[-7.9, 1.9, 3.0], [7.9, 1.9, 3.0]], 0.06);
    dusty(k, -7.95, 7.95, 2.95, 4.75); dusty(k, -3.05, 3.05, 5.15, 10.35); prints(k, [[0.1, 3.2], [0.15, 5], [0.5, 7.2], [0.9, 9.3]]);
    // the clock of the watch: it is wound, and nobody winds it
    k.sub(0.9, 2.15, 10.32, Math.PI, () => { k.cyl("wood_dark", 0.36, 0.36, 0.1, 0, 0, 0, { along: "z", seg: 28 }); k.cyl("dial", 0.31, 0.31, 0.02, 0, 0, 0.055, { along: "z", seg: 28 }); for (let n = 0; n < 12; n++) k.box("darkness", 0.018, n % 3 ? 0.03 : 0.06, 0.005, Math.sin(n * 0.5236) * 0.26, Math.cos(n * 0.5236) * 0.26, 0.068, { rz: -n * 0.5236 }); const hands = [k.part(0, 0, 0.072, () => k.box("darkness", 0.022, 0.17, 0.006, 0, 0.075, 0)), k.part(0, 0, 0.078, () => k.box("darkness", 0.015, 0.25, 0.005, 0, 0.115, 0)), k.part(0, 0, 0.084, () => k.box("red_glow", 0.006, 0.27, 0.004, 0, 0.1, 0))]; k.update(() => { const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60; hands[0].rotation.z = -(d.getHours() % 12 + m / 60) * 0.5236; hands[1].rotation.z = -m * 0.10472; hands[2].rotation.z = -s * 0.10472; }); });
    k.sound("tick", 0.9, 2.1, 10.2, 0.5, 11); k.halo(0.9, 2.15, 10.0, 1.2, 0.25, 0xffe2b0); k.light(0.9, 2.1, 9.4, 3, 6, 0xffe2b0, false); table(k, 0, 7.6, 3.0, 1.2, { y: Y, m: "wood_dark" }); k.box("paper", 1.5, 0.006, 0.9, -0.3, Y + 0.785, 7.6, { ry: 0.1 }); k.box("paint:0.5,0.12,0.1", 0.02, 0.02, 0.18, 0.7, Y + 0.79, 7.4, { ry: 0.6 }); chairs(k, 0.0, 8.7, Math.PI); chairs(k, -1.9, 7.4, R); k.read("bunker_hodynnyk", 0.6, 1.5, 9.9, 1.9);
    for (let n = 0; n < 5; n++) k.box("paint:0.72,0.7,0.6", 0.32, 0.42, 0.01, -2.4 + n * 0.42, 1.8, 10.38, { rz: k.between(-0.03, 0.03) });
    table(k, -7.5, 7.2, 0.7, 3.0, { y: Y, m: "army_green" }); radio(k, -7.6, Y + 0.78, 6.6, R); radio(k, -7.6, Y + 0.78, 8.1, R); stool(k, -6.7, 6.6, { y: Y }); k.box("paper", 0.2, 0.3, 0.004, -5, 1.7, 9.38); stencil(k, "ГОВОРИ КОРОТКО", -5.6, 2.1, 9.38, Math.PI, 0.18);
    for (const x of [4.6, 6.8]) bunk(k, x, 9.1); k.box("paint:0.75,0.75,0.7", 0.9, 1.7, 0.35, 7.8, Y + 0.85, 6.6, { ry: -R, solid: true }); k.box("paint:0.6,0.1,0.08", 0.01, 0.3, 0.08, 7.61, 1.7, 6.6); k.box("paint:0.6,0.1,0.08", 0.01, 0.08, 0.3, 7.61, 1.7, 6.6); cage(k, 5.7, 2.45, 7.3);
    diesel(k, 10.3, 5.8); for (let n = 0; n < 4; n++) k.cyl("army_green", 0.17, 0.17, 0.5, 11.6, Y + 0.25, 2.8 + n * 0.42, { seg: 12, solid: true }); stencil(k, "ПАЛЬНЕ", 11.98, 1.5, 3.4, -R);
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- 3: the room that is locked from within ----
export function* bunker_zseredyny(k, room) {
  k.shell(); portal(k, room, { number: "СХОВИЩЕ 9", words: "НА 40 ОСІБ" });
  inside(k, room, () => {
    plan(k, [{ x0: -0.9, x1: 0.9, z0: 0.3, z1: 7, h: 1.8, arch: 0.6 }, { x0: 1.2, x1: 4.4, z0: 1.4, z1: 5.4 }, { x0: -5.6, x1: -1.2, z0: 1.2, z1: 6.8 }, { x0: -7.4, x1: 3.2, z0: 7.3, z1: 9.2, h: 1.8, arch: 0.6 }, { x0: -7.4, x1: -3.8, z0: 9.5, z1: 13.2 }],
      [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }, { x: 1.05, z: 3.4, along: "z", w: 0.9, h: 1.75 }, { x: -1.05, z: 4, along: "z", w: 0.9, h: 1.75 }, { x: 0, z: 7.15, along: "x", w: 1.1, h: 1.75 }, { x: -5.6, z: 9.35, along: "x", w: 0.9, h: 1.75 }], { wall: "brick_wall", floor: "stone" });
    for (const z of [1.7, 6.3]) bunk(k, -4.4, z, 0, z < 3); bunk(k, -5.1, 4, R); table(k, -2.2, 5.9, 1.0, 0.7, { y: Y }); k.candle(-2.2, Y + 0.78, 5.9, { dead: true }); for (let n = 0; n < 4; n++) k.box("paint:0.75,0.7,0.6", 0.07, 0.004, 0.1, -2.5 + n * 0.14, Y + 0.785, 5.8, { ry: k.rnd() });
    table(k, 3.8, 3.4, 0.7, 1.4, { y: Y, m: "wood_dark" }); radio(k, 3.95, Y + 0.78, 3.4, -R); chairs(k, 3.1, 3.4, R); lockers(k, 2.2, 5.15, 2, Math.PI); for (const z of [2, 5]) cage(k, 0, 2.38, z);
    shelf(k, -5.6, 12.95, 3.2, 2.0, 4, { ry: Math.PI, y: Y, d: 0.4, fill: (q, a, b, y) => { for (let x = a + 0.16; x < b; x += 0.34) if (q.chance(0.65)) q.box(q.pick(["army_green", "wood", "tin"]), 0.28, 0.24, 0.28, x, y + 0.12, 0); } }); sack(k, -4.4, Y, 11.4, {}); sack(k, -4.3, Y, 12, {}); bucket(k, -7, Y, 10.2, {});
    // the last door: shut, and there is light in its small window
    k.sub(1.2, Y, 9.18, 0, () => { k.box("concrete", 1.6, 2.1, 0.06, 0, 1.0, 0); k.box("army_green", 1.0, 1.85, 0.09, 0, 0.93, -0.05); for (const v of [0.3, 0.95, 1.6]) k.box("army_green", 0.94, 0.08, 0.04, 0, v, -0.11); for (const v of [0.35, 1.5]) k.cyl("iron", 0.035, 0.035, 0.2, -0.5, v, -0.08, { seg: 8 }); k.cyl("iron", 0.15, 0.15, 0.06, 0, 1.45, -0.1, { along: "z", seg: 18 }); k.cyl("white_glow", 0.11, 0.11, 0.065, 0, 1.45, -0.103, { along: "z", seg: 18 }); for (const a of [0, R]) k.box("iron", 0.22, 0.018, 0.02, 0, 1.45, -0.14, { rz: a }); k.box("white_glow", 0.9, 0.012, 0.03, 0, 0.008, -0.1); k.halo(0, 1.45, -0.25, 1.2, 0.35, 0xffe2b0); k.light(0, 1.4, -0.6, 3.2, 6, 0xffe2b0, false); k.light(0, 0.1, -0.4, 1, 2.5, 0xffe2b0, false); });
    stencil(k, "ручки з цього боку нема", 1.2, Y + 1.15, 9.06, Math.PI, 0.05); let t = 0;
    k.act("постукати", 1.2, 1.4, 8.9, ({ sound }) => { if (performance.now() < t) return; t = performance.now() + 9000; for (const [n, v] of [[0, 0.5], [350, 0.5], [700, 0.5], [4200, 0.22], [4550, 0.22], [4900, 0.22]]) setTimeout(() => sound?.play("ambience_drop_stone_", v, 0, n > 1000 ? 0.55 : 0.7), n); }, 1.5);
    k.read("bunker_zseredyny", 3.7, 1.2, 2.8, 1.4); k.text("Стукали. Відповіли.\nМи пішли.  1939? 2039?", 2.6, 1.6, 9.17, { ry: Math.PI, height: 0.11, hand: true });
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- 4: the map ----
export function* bunker_mapa(k, room, about) {
  k.shell(); portal(k, room, { number: "ШТАБ", words: "ПЕРЕПУСТКУ\nВ РОЗГОРНУТОМУ ВИГЛЯДІ" });
  inside(k, room, () => {
    plan(k, [{ x0: -1.1, x1: 1.1, z0: 0.3, z1: 5 }, { x0: -4.6, x1: 4.6, z0: 5.3, z1: 12, h: 3.2 }, { x0: 1.4, x1: 4.6, z0: 1, z1: 5 }, { x0: -5, x1: -1.4, z0: 1, z1: 5 }, { x0: 4.9, x1: 8.4, z0: 6, z1: 11.4 }],
      [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }, { x: 0, z: 5.15, along: "x", w: 1.2, h: 2.1 }, { x: 1.25, z: 3, along: "z", w: 0.9, h: 2 }, { x: -1.25, z: 3, along: "z", w: 0.9, h: 2 }, { x: 4.75, z: 8.6, along: "z", w: 0.9, h: 2 }], HALLS);
    cage(k, 0, 2.46, 2.8); stencil(k, "АРХІВ", 1.08, 2.2, 3, -R, 0.15); stencil(k, "НАЧАЛЬНИК", -1.08, 2.2, 3, R, 0.15);
    // on the wall: the river as it is, and what nobody has ever seen on it
    k.sub(0, 1.75, 11.94, Math.PI, () => {
      k.box("wood_dark", 6.4, 2.5, 0.05, 0, 0, 0); k.box("paint:0.68,0.63,0.48", 6.2, 2.3, 0.02, 0, 0, 0.03);
      const river = [[-0.55, -0.15], [-0.35, 0.05], [-0.62, 0.45], [-0.1, 0.75], [0.75, 0.82], [1.7, 0.8], [2.5, 0.86], [2.95, 0.84]], line = (p, m, w) => { for (let n = 1; n < p.length; n++) { const [a, b] = [p[n - 1], p[n]]; k.box(m, Math.hypot(b[0] - a[0], b[1] - a[1]) + w * 0.6, w, 0.006, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.043, { rz: Math.atan2(b[1] - a[1], b[0] - a[0]) }); } };
      line(river, "paint:0.15,0.3,0.42", 0.05); line([[-0.55, -0.15], [0.2, -0.3], [0.8, -0.62], [1.2, -1.0]], "paint:0.15,0.3,0.42", 0.03); line([[-0.55, -0.15], [-0.6, -0.5], [-1.4, -0.55]], "paint:0.15,0.3,0.42", 0.03); line([[-0.6, -0.5], [-0.2, -1.02]], "paint:0.15,0.3,0.42", 0.03); line([[-0.5, 0.55], [-1.2, 0.5]], "paint:0.15,0.3,0.42", 0.03);
      line([[-1.4, -0.55], [-2.1, -0.2], [-2.7, 0.3]], "paint:0.5,0.12,0.1", 0.022); line([[-1.2, 0.5], [-1.9, 0.75], [-2.8, 0.7]], "paint:0.5,0.12,0.1", 0.022); line([[0.75, 0.82], [1.0, 0.2], [1.9, 0.0], [2.6, -0.4]], "paint:0.5,0.12,0.1", 0.022); line([[1.2, -1.0], [2.0, -0.9], [2.6, -0.4]], "paint:0.5,0.12,0.1", 0.022);
      for (const [w, x, y, c] of [["Сухий Брід", -0.42, -0.02, 0], ["Перевіз", -0.1, 0.75, 0], ["Старі Млини", 1.7, 0.8, 0], ["Перша Вода", 1.2, -1.0, 0], ["НОВИЙ БРІД", -2.7, 0.3, 1], ["СКЛЯНЕ", -2.1, -0.2, 1], ["ТРЕТЯ ВОДА", 2.6, -0.4, 1], ["ТИХА ПРИСТАНЬ", 1.0, 0.2, 1], ["СОЛОНЕ", -2.8, 0.7, 1]]) { k.ball(c ? "paint:0.6,0.1,0.08" : "brass", 0.03, x, y, 0.055, { seg: 8 }); k.text(w, x + 0.02, y - 0.09, 0.047, { height: c ? 0.11 : 0.09, colour: c ? "#7c1a12" : "#2a2a22", worn: 0.2 }); }
      k.text("СХЕМА ВОДНИХ ШЛЯХІВ. ПРИМІРНИК № 2.  1987", 0, 1.03, 0.047, { height: 0.1, colour: "#2a2a22", worn: 0.2 });
    });
    k.light(0, 2.7, 10.2, 6, 8, 0xffe2b0, false); cage(k, 0, 3.15, 10, { lit: "warm", power: 5 }); k.read("bunker_mapa", 0.6, 1.6, 11.6, 2.2);
    table(k, 0, 8.2, 3.4, 1.7, { y: Y, m: "wood_dark" }); k.box("paint:0.68,0.63,0.48", 2.2, 0.006, 1.2, -0.2, Y + 0.785, 8.2, { ry: 0.06 }); for (let n = 0; n < 4; n++) k.cyl("paper", 0.03, 0.03, 0.9, 1.2 + n * 0.07, Y + 0.82, 8.2, { along: "z", seg: 8, ry: k.between(-0.1, 0.1) }); k.cyl("glass", 0.035, 0.03, 0.1, -1.4, Y + 0.83, 7.7, { open: true, seg: 10 }); k.cyl("paint:0.3,0.13,0.05", 0.03, 0.028, 0.07, -1.4, Y + 0.82, 7.7, { seg: 10 });
    for (const [x, z, a] of [[-1.2, 6.9, 0], [0.4, 6.9, 0.2], [-0.8, 9.5, Math.PI], [2.3, 8.2, -R]]) chairs(k, x, z, a);
    shelf(k, 4.38, 3, 3.2, 2.2, 5, { ry: -R, y: Y, d: 0.42, m: "army_green", fill: (q, a, b, y) => { for (let x = a + 0.06; x < b; x += 0.09) q.cyl(q.pick(["paper", "paint:0.62,0.57,0.43"]), 0.035, 0.035, 0.4, x, y + 0.04 + (q.chance(0.4) ? 0.06 : 0), 0, { along: "z", seg: 7 }); } }); crate(k, 2.2, Y, 1.5, { m: "army_green" });
    bed(k, -4.3, 2.0, { y: Y, cloth: OD }); table(k, -3.4, 4.5, 1.4, 0.7, { y: Y, m: "wood_dark" }); k.box("wood_dark", 0.5, 0.04, 0.04, -4.95, 1.9, 3.6, { ry: R }); k.cloth(OD, 0.6, 1.2, -4.85, 1.88, 3.6, { ry: R }); k.cyl("darkness", 0.13, 0.13, 0.08, -3.2, Y + 0.83, 4.5, { seg: 14 });
    diesel(k, 6.7, 10.4); filters(k, 6.6, 6.5); stencil(k, "НЕ ТОРКАТИСЯ", 8.38, 1.7, 8.6, -R, 0.18);
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- 5: the telephone of another line ----
export function* bunker_dzvinok(k, room) {
  k.shell(); portal(k, room, { number: "ВУЗОЛ «ВИШНЯ»", words: "ЛІНІЯ ЗАВЖДИ\nЗАЙНЯТА" });
  inside(k, room, () => {
    plan(k, [{ x0: -0.9, x1: 0.9, z0: 0.3, z1: 4.4 }, { x0: -3.4, x1: 3.4, z0: 4.7, z1: 10, h: 2.7 }, { x0: 1.2, x1: 4.2, z0: 0.8, z1: 4.4 }, { x0: -7, x1: -3.7, z0: 5.4, z1: 9.8 }],
      [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }, { x: 0, z: 4.55, along: "x", w: 1.1, h: 2 }, { x: 1.05, z: 2.6, along: "z", w: 0.9, h: 2 }, { x: -3.55, z: 7.4, along: "z", w: 0.9, h: 2 }], { wall: "tiles", floor: "zone_1_slabs" });
    // the exchange: rows of jacks and cords that hang where they were pulled out
    k.sub(0, Y, 9.7, Math.PI, () => { for (const a of [-1.7, 0, 1.7]) { k.box("wood_dark", 1.6, 1.9, 0.45, a, 0.95, 0, { solid: true }); k.box("darkness", 1.4, 0.75, 0.02, a, 1.4, 0.23); for (let r = 0; r < 6; r++) for (let n = 0; n < 12; n++) k.cyl(k.chance(0.04) ? "red_glow" : "brass", 0.011, 0.011, 0.02, a - 0.6 + n * 0.11, 1.12 + r * 0.11, 0.245, { along: "z", seg: 6 }); k.box("wood", 1.6, 0.04, 0.45, a, 0.8, 0.35); for (let n = 0; n < 7; n++) k.rope(a - 0.6 + n * 0.2, 0.83, 0.3, a - 0.6 + k.between(0, 1.2), k.chance(0.5) ? 1.12 + k.between(0, 0.5) : 0.1, 0.32, 0.1, { m: k.pick(["darkness", "cable", "paint:0.4,0.12,0.1"]), r: 0.006 }); } });
    for (const x of [-1.7, 0, 1.7]) chairs(k, x, 8.0 + k.between(-0.1, 0.2), k.between(-0.4, 0.4)); table(k, 2.6, 6.2, 0.8, 1.2, { y: Y, m: "wood_dark" });
    k.sub(2.6, Y + 0.78, 6.2, -R, () => { k.box("darkness", 0.24, 0.12, 0.2, 0, 0.06, 0); k.cyl("darkness", 0.085, 0.085, 0.02, 0, 0.13, 0.04, { seg: 18 }); k.cyl("darkness", 0.028, 0.028, 0.24, 0, 0.18, -0.04, { along: "x", seg: 10 }); for (const e of [-0.12, 0.12]) k.cyl("darkness", 0.036, 0.036, 0.05, e, 0.165, -0.04, { seg: 10 }); }); k.rope(2.75, Y + 0.8, 6.3, 3.3, Y + 0.02, 6.6, 0.1, { m: "darkness", r: 0.006 }); k.text("дріт обрізаний", 3.38, 0.75, 6.6, { ry: -R, height: 0.08, hand: true });
    k.read("bunker_dzvinok", 2.6, 1.2, 6.2, 1.6); k.when(0, 1, 6.6, 3.2, ({ sound }) => setTimeout(() => sound?.ring(0.4, 1.4), 1800)); cage(k, 0, 2.65, 7, { lit: "red", power: 4, range: 9 });
    lockers(k, 2.7, 1.05, 4); masks(k, 4.16, 2.8, 5, -R); for (let n = 0; n < 3; n++) shelf(k, -5.35 + (n - 1) * 0, 9.55 - n * 1.7, 2.6, 2.1, 5, { ry: Math.PI, y: Y, d: 0.35, m: "army_green", fill: (q, a, b, y) => { for (let x = a + 0.1; x < b; x += 0.2) if (q.chance(0.8)) q.box(q.pick(["glass", "army_green", "darkness"]), 0.15, 0.26, 0.24, x, y + 0.13, 0); } }); k.sound("hum", -5.3, 1.2, 7.4, 0.25, 7);
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- 6: a post of one room, and somebody's steps in it ----
export function* slidy(k, room) {
  k.shell(); portal(k, room, { number: "ПОСТ 31", open: 2.5 });
  inside(k, room, () => {
    plan(k, [{ x0: -1.8, x1: 1.8, z0: 0.3, z1: 6.2, h: 2.3 }], [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2 }], HALLS); dusty(k, -1.75, 1.75, 0.35, 6.15);
    prints(k, [[0.05, 0.2], [-0.1, 2.4], [0.25, 4.2], [0.2, 6.15]]); table(k, -1.4, 2.6, 0.6, 1.2, { y: Y, m: "wood_dark" }); cup(k, -1.4, Y + 0.78, 2.4); k.candle(-1.4, Y + 0.78, 2.9, { dead: true }); bunk(k, 1.35, 2.2, R, false); k.read("slidy", 0.2, 0.9, 5.6, 1.7); cage(k, 0, 2.26, 3);
  });
  k.light(2, 3.2, 0, 8, 12, 0xc8c8b0, false); yield;
}

// ---- the labyrinth: thirty-six crossings, two doors, three rooms ----
const H = ["11111", "00111", "10110", "10011", "10110", "11101"], V = ["111011", "010001", "101110", "110111", "011010"], STEP = 5;
const ROOMS = { "2,2": 1.85, "4,3": 2.3, "1,4": 1.7 };
export function* labirynt(k, room, about) {
  const { x1 } = room;
  k.shell(); k.text("НЕ ЗАХОДЬ БЕЗ КРЕЙДИ", x1 - 0.03, 2.35, 0, { ry: -R, height: 0.26, hand: true }); k.text("тридцять шість рогів, два виходи", x1 - 0.03, 1.95, 0, { ry: -R, height: 0.13, hand: true }); shelf(k, x1 - 0.17, 0, 1.0, 1.1, 2, { ry: -R, y: Y, d: 0.25, fill: (q, a, b, y) => { for (let x = a + 0.08; x < b; x += 0.12) if (q.chance(0.6)) q.cyl("paint:0.8,0.8,0.78", 0.012, 0.012, 0.08, x, y + 0.012, 0, { along: "x", seg: 6 }); } }); k.read("labirynt", x1 - 0.3, 1.4, 0, 1.6);
  const at = (i, j) => [(i - 2.5) * STEP, 3.5 + j * STEP], size = (i, j) => ROOMS[`${i},${j}`] ?? 0.72, links = new Map(), link = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) links.set(`${p}`, [...(links.get(`${p}`) ?? []), q]); };
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { if (i < 5 && H[j][i] === "1") link([i, j], [i + 1, j]); if (j < 5 && V[j][i] === "1") link([i, j], [i, j + 1]); }
  // how far it is to the nearest door, for the arrows
  const far = new Map([["0,0", 0], ["5,0", 0]]), queue = [[0, 0], [5, 0]]; while (queue.length) { const p = queue.shift(); for (const q of links.get(`${p}`) ?? []) if (!far.has(`${q}`)) { far.set(`${q}`, far.get(`${p}`) + 1); queue.push(q); } }
  const walls = ["brick_wall", "zone_1_brick_dark", "soot_brick", "brick_wall", "zone_1_slabs"], rooms = [], doors = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    const [x, z] = at(i, j), s = size(i, j), w = walls[(i * 2 + j) % 5]; rooms.push({ x0: x - s, x1: x + s, z0: z - s, z1: z + s, h: s > 1 ? 2.3 : 1.95, arch: s > 1 ? 0.8 : 0.45, wall: w });
    for (const [a, b] of links.get(`${[i, j]}`) ?? []) if (a > i || b > j) { const [u, v] = at(a, b), t = size(a, b); if (a > i) { rooms.push({ x0: x + s + 0.3, x1: u - t - 0.3, z0: z - 0.68, z1: z + 0.68, h: 2.2, wall: w }); doors.push({ x: x + s + 0.15, z, along: "z", w: 1.1, h: 1.9 }, { x: u - t - 0.15, z, along: "z", w: 1.1, h: 1.9 }); } else { rooms.push({ x0: x - 0.68, x1: x + 0.68, z0: z + s + 0.3, z1: v - t - 0.3, h: 2.2, wall: w }); doors.push({ x, z: z + s + 0.15, along: "x", w: 1.1, h: 1.9 }, { x, z: v - t - 0.15, along: "x", w: 1.1, h: 1.9 }); } }
  }
  for (const i of [0, 5]) { const [x, z] = at(i, 0); rooms.push({ x0: x - 0.68, x1: x + 0.68, z0: 0.3, z1: z - 0.72 - 0.3, h: 2.2, wall: "brick_wall" }); doors.push({ x, z: 0.15, along: "x", w: 1.1, h: 1.95 }, { x, z: z - 0.87, along: "x", w: 1.1, h: 1.9 }); }
  yield;
  const frame = (draw) => k.sub(x1, 0, 0, R, draw);
  for (let n = 0; n < rooms.length; n += 12) { frame(() => plan(k, rooms.slice(n, n + 12), [], { wall: "brick_wall", floor: "stone", holes: doors })); yield; }
  frame(() => plan(k, [], doors, { wall: "zone_1_slabs", floor: "stone" })); yield;
  frame(() => {
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
      const [x, z] = at(i, j), key = `${i},${j}`, d = far.get(key), next = (links.get(key) ?? []).find((q) => far.get(`${q}`) < d), dead = (links.get(key) ?? []).length === 1;
      if (d > 0 && next && (i * 7 + j * 3) % 5 !== 1) { const a = Math.atan2(next[0] - i, next[1] - j); k.sub(x, Y + 0.012, z, a, () => { const m = "paint:0.8,0.8,0.76"; k.box(m, 0.035, 0.003, 0.5, 0, 0, 0); for (const e of [-1, 1]) k.box(m, 0.03, 0.003, 0.2, e * 0.06, 0, 0.19, { ry: -e * 0.7 }); }); }
      // the draught: a strip of cloth on a thread leans towards the door it comes from
      if (d > 0 && next && (i + j) % 3 === 0 && size(i, j) < 1) { const g = k.part(x, 2.15, z, () => k.box("cloth:0.6,0.2,0.15", 0.05, 0.42, 0.006, 0, -0.21, 0)), dx = next[0] - i, dz = next[1] - j; k.update((dt, t) => { const s = 0.35 + Math.sin(t * 2.1 + i) * 0.12 + Math.sin(t * 5.3) * 0.05; g.rotation.x = dz * -s; g.rotation.z = dx * s; }); }
      if (dead) { k.pick([() => { heap(k, "silt", x + 0.3, z + 0.3, 0.4, 0.2, { y: Y, solid: false }); }, () => bucket(k, x + 0.4, Y, z + 0.35, {}), () => { const [q] = links.get(key), dx = q[0] - i, dz = q[1] - j; k.text("тут нічого", x - dx * 0.7, 1.55, z - dz * 0.7, { ry: Math.atan2(dx, dz), height: 0.14, hand: true }); }, () => k.candle(x + 0.45, Y, z - 0.45, { dead: true })])(); }
      const free = [-1, 1].find((e) => !(links.get(key) ?? []).some((q) => q[0] === i + e)); if ((i * 5 + j) % 3 === 2 && free) k.text(["наліво — мокро", "вже був", "тричі тут", "дихай", `ріг ${i * 6 + j + 1}`, "чуєш воду — добре"][(i + j) % 6], x + free * (size(i, j) - 0.02), 1.5, z, { ry: -free * R, height: 0.11, hand: true });
    }
    // the thread that somebody laid from the left door to the room in the middle, and did not wind up
    const way = [[2, 2]]; while (far.get(`${way.at(-1)}`) > 0) way.push(links.get(`${way.at(-1)}`).find((q) => far.get(`${q}`) < far.get(`${way.at(-1)}`))); for (let n = 1; n < way.length; n++) { const [a, b] = at(...way[n - 1]), [c, d] = at(...way[n]); k.rope(a + 0.2, Y + 0.02, b - 0.2, c + 0.2, Y + 0.02, d - 0.2, 0, { m: "paint:0.6,0.12,0.1", r: 0.008 }); } const [ex, ez] = at(...way.at(-1)); k.rope(ex + 0.2, Y + 0.02, ez - 0.2, ex + 0.2, Y + 0.02, 0.1, 0, { m: "paint:0.6,0.12,0.1", r: 0.008 });
    // the middle: light from a pipe that goes up to the street
    { const [x, z] = at(2, 2); k.cyl("darkness", 0.3, 0.3, 0.12, x, 3.08, z, { seg: 18 }); k.cyl("white_glow", 0.2 + about.day * 0.06, 0.2, 0.13, x, 3.07, z, { seg: 18 }); k.halo(x, 2.95, z, 1.5, 0.3, 0xb4c8da); k.light(x, 2.6, z, 5 + about.day * 8, 8, 0xb4c8da, false); k.box("stone", 0.7, 0.4, 0.7, x, Y + 0.2, z, { solid: true }); k.ball("paint:0.6,0.12,0.1", 0.1, x + 0.1, Y + 0.48, z); k.read("labirynt_seredyna", x, 1, z, 1.7); bench(k, x - 1.5, z, 1.9, { y: Y, ry: R }); for (let n = 0; n < 14; n++) k.text(k.pick(["був", "М.", "Лесь", "Олесь", "вийшла", "3 год.", "дійшли", "В. і К."]), x - 1.83, k.between(1.0, 2.1), z + k.between(-1.4, 1.4), { ry: R, height: 0.1, hand: true }); }
    { const [x, z] = at(4, 3); bed(k, x + 1.85, z + 1.42, { y: Y, ry: R, l: 1.65, w: 0.7, cloth: GREY }); table(k, x - 1.75, z + 1.75, 0.6, 0.6, { y: Y }); k.candle(x - 1.75, Y + 0.78, z + 1.75, { light: true }); bottle(k, x - 1.9, Y + 0.78, z + 1.9); k.read("labirynt_lizhko", x - 1.6, 1.2, z + 1.6, 1.4); k.cloth("cloth:0.24,0.29,0.27", 0.6, 1.1, x + 2.25, 1.9, z - 1.4, { ry: -R }); k.box("wood_dark", 0.05, 0.05, 1.0, x + 2.26, 1.9, z - 1.4); }
    { const [x, z] = at(1, 4); for (let n = 0; n < 11; n++) for (const e of [-0.06, 0.06]) k.box(["darkness", "paint:0.25,0.15,0.09", "paint:0.2,0.2,0.18"][n % 3], 0.27, 0.09 + (n % 3) * 0.06, 0.09, x + (n < 6 ? 1.4 : 1.02), Y + 0.05 + (n % 3) * 0.03, z - 1.3 + (n % 6) * 0.5 + e, { ry: k.between(-0.15, 0.15) }); k.text("ОДИНАДЦЯТЬ ПАР", x + 1.68, 1.6, z, { ry: -R, height: 0.17, hand: true }); }
  });
  k.sound("ambience_wind", x1 + 12, 1.5, 0, 0.25, 26); k.light(1.5, 3, 0, 9, 13, 0xc0b8a0, false); k.lamp(2.4, room.spring + room.rise * 0.85, 0, { rope: 0.8, dead: true });
}
