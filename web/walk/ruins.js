// Places where nobody lives any more: the Lower Mills under water, the school of Horobyna, the Old Glassworks, the Toll
// Gate, the first forge at the Red Spring, and the End. One floor of each can still be climbed.

import { boil, foam, mist, spray, stream, thunder } from "./cascade.js";
import { BED_Y, PATH_Y } from "./river.js";
import { boat, cells, climb, hearth, lamps, millstone, R, shaft, skyMaterial, tier, waterWheel } from "./parts.js";
import { barrel, bed, bench, bookHeap, books, bottle, bowl, bucket, chain, crate, cup, heap, home, jar, jug, openBook, pipe, plank, post, pot, sack, shelf, stack, stool, stove, table, tools, wheel } from "./things.js";

const Y = PATH_Y, OLD = ["cloth:0.2,0.2,0.16", "cloth:0.24,0.21,0.17", "cloth:0.17,0.2,0.2", "cloth:0.26,0.16,0.13"];
const EMPTY = { d: 2.1, cloths: OLD, wood: "rotten", light: 0, life: false, kids: false, open: 0.7 };

/** Boards that hang from the edge of a broken floor, and what lies below it. */
function broken(k, x, y, z, w, base = Y, side = -1) {
  for (let n = 0; n < Math.round(w / 0.3); n++) { const l = k.between(0.6, 1.5); k.box("rotten", l, 0.04, 0.2, x + side * l * 0.3, y - l * 0.35, z - w / 2 + n * 0.3, { rz: -side * k.between(0.7, 1.35), ry: k.between(-0.15, 0.15) }); }
  for (let n = 0; n < Math.round(w * 2.5); n++) plank(k, x + side * k.between(-0.6, 1.3), base + k.between(0.02, 0.25), z + k.between(-w / 2, w / 2), k.between(0.7, 2.2), { ry: k.rnd() * 3, rx: k.between(-0.1, 0.1), rz: k.between(-0.15, 0.15), m: "rotten" });
}
/** Silt and dust in the corners. */
const dust = (k, room, n = 14) => { for (let i = 0; i < n; i++) heap(k, k.pick(["silt", "sluice_works_rubble", "compost"]), room.x1 - k.between(0.1, 0.9), k.between(-room.L + 1, room.L - 1), k.between(0.4, 1.1), k.between(0.08, 0.3), { y: Y, solid: false }); };
const roots = (k, room, n = 16) => { for (let i = 0; i < n; i++) { const x = k.between(-room.x0 + 0.6, room.x1 - 0.6), mid = (room.x1 - room.x0) / 2, half = (room.x1 + room.x0) / 2, top = room.spring + room.rise * Math.sqrt(1 - ((x - mid) / half) ** 2), z = k.between(-room.L, room.L); k.rope(x, top, z, x + k.between(-0.3, 0.3), top - k.between(0.5, 2.2), z + k.between(-0.3, 0.3), -0.1, { r: 0.012, m: "wood_dark" }); } };

// ---- the Lower Mills: the part of the Old Mills that the great water kept ----

export function* nyzhniMlyny(k, room, about) {
  const { L, x0, x1 } = room, low = about.level, W = Y + 0.05;
  k.shell(); k.text("НИЖНІ МЛИНИ", x1 - 0.03, 4.4, -13, { ry: -R, height: 0.6, worn: 1.6, colour: "#a9a48f" });
  // the way over the water, laid by those who came to look for their own
  for (const [a, b, c, d] of [[0.9, 2.7, -L + 0.05, -12], [2.1, 3.6, -13, 0.2], [0.9, 2.7, -0.8, 10], [1.0, 2.6, 9.2, L - 0.05], [3.4, 5.7, -7.6, -4.4]]) { k.deck(a, b, c, d, W, { m: "wood", under: "wood_dark", inset: 0.05, gap: 0.02 }); for (let z = c + 0.5; z < d; z += 3) for (const x of [a + 0.1, b - 0.1]) k.cyl("wood_dark", 0.08, 0.1, W - BED_Y + 0.2, x, (W + BED_Y) / 2 + 0.08, z, { seg: 7 }); }
  for (const [x, a, b] of [[0.95, -L + 0.5, -16], [3.55, -3.8, -0.2], [2.65, 1, 6]]) k.rope(x, W + 0.75, a, x, W + 0.75, b, 0.12); yield;
  // roofs, chimneys and door posts that stand out of the water
  const roof = (x, z, ry, y, w = 2.6, l = 3.4) => k.tilt(x, y, z, 0.07, ry, 0.05, () => { for (const e of [-1, 1]) k.box("rotten", w * 0.62, 0.05, l, e * w * 0.26, 0.28, 0, { rz: -e * 0.55 }); for (let n = 0; n < 6; n++) k.box("wood_dark", 0.06, 0.06, l * 0.9, -w * 0.5 + n * w * 0.2, 0.3 - Math.abs(n - 2.5) * 0.12 + 0.24, 0); });
  roof(6.8, -17, 0.2, low + 0.1); roof(-4.4, -11, -0.4, low - 0.05); roof(6.9, 14.6, -0.3, low + 0.25, 3, 4); roof(-4.2, 15.6, 0.6, low - 0.15);
  k.cyl("rust", 0.13, 0.13, 2.6, 7.2, low + 0.8, -16.2, { seg: 10, rz: 0.12 }); k.cyl("rust", 0.13, 0.13, 2.0, 7.4, low + 0.6, 15.4, { seg: 10, rz: -0.2 }); for (const [x, z] of [[5.0, 11.2], [6.0, 11.2], [-2.6, 4], [-3.6, 4]]) k.box("rotten", 0.14, 2.6, 0.14, x, low + 0.4, z, { rz: 0.03 }); k.box("rotten", 1.3, 0.14, 0.14, 5.5, low + 1.72, 11.2);
  // the wheel that the water took from its bearings
  k.tilt(-3.6, 0.5, -2.5, 0.35, 0.3, 0.75, () => waterWheel(k, 0, 0, 0, 3.0, 1.2, { speed: 0, broken: 0.22, m: "rotten", paddle: "rotten", n: 16 })); k.cyl("rotten", 0.16, 0.16, 6, -2.6, 0.4, 3.0, { along: "x", ry: 0.5, rz: 0.2, seg: 9 });
  k.tilt(4.7, low + 0.12, 2.8, 0.5, 0.4, 0.2, () => { k.cyl("zone_7_stone", 0.75, 0.75, 0.24, 0, 0, 0, { seg: 24 }); k.cyl("darkness", 0.12, 0.12, 0.25, 0, 0, 0, { seg: 10 }); }); k.tilt(4.2, low - 0.02, 4.7, -0.3, 0, 0.5, () => k.cyl("zone_7_stone", 0.75, 0.75, 0.22, 0, 0, 0, { seg: 24 }));
  // what still swims
  for (const [x, z, what, p] of [[-1.2, -15, "barrel", 0], [0.0, 3.6, "door", 1], [5.0, -13.4, "chair", 2], [-1.6, 12, "crate", 3], [4.4, 18, "cradle", 4]]) { const g = k.part(x, low, z, () => ({ barrel: () => barrel(k, 0, 0, { y: -0.2, lying: true, solid: false, m: "rotten" }), door: () => { k.box("rotten", 0.9, 0.05, 1.9, 0, 0.03, 0); k.box("iron", 0.03, 0.06, 0.14, 0.35, 0.08, 0); }, chair: () => k.tilt(0, 0, 0, 1.2, 0.4, 0, () => { k.box("rotten", 0.4, 0.04, 0.4, 0, 0.1, 0); k.box("rotten", 0.4, 0.5, 0.04, 0, 0.4, -0.2); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) k.box("rotten", 0.04, 0.4, 0.04, a, -0.1, b); }), crate: () => crate(k, 0, -0.18, 0, { m: "rotten", solid: false }), cradle: () => { k.box("rotten", 0.42, 0.03, 0.8, 0, -0.06, 0); for (const e of [-0.21, 0.21]) k.box("rotten", 0.03, 0.26, 0.8, e, 0.06, 0); for (const e of [-0.4, 0.4]) k.box("rotten", 0.42, 0.34, 0.03, 0, 0.1, e); k.box("cloth:0.4,0.36,0.3", 0.36, 0.05, 0.7, 0, 0.0, 0); } })[what]()); k.update((dt, t) => { g.position.y = Math.sin(t * 0.8 + p) * 0.03; g.rotation.y = Math.sin(t * 0.17 + p) * 0.25; g.rotation.z = Math.sin(t * 0.6 + p * 2) * 0.03; }); } yield;
  // the floor above, that stood under water one night
  tier(k, { x0: 5.8, x1, z0: -14, z1: 8, y: 3.0, base: W, m: "rotten", under: "rotten", stairs: [{ z: -4.7, dir: 1 }], holes: [[7.3, 10, 0.4, 3.2], [5.8, 10, 5.4, 8]], open: [[4.6, 8], [-12.4, -10.6]], ends: [true, false], homes: [{ ...EMPTY, z: -12, w: 3 }, { ...EMPTY, z: -8.6, w: 3, cloths: ["cloth:0.36,0.3,0.2"] }, { ...EMPTY, z: -5.4, w: 2.8 }] }); broken(k, 5.9, 3.0, 6.8, 2.4, low + 0.05); broken(k, 8.4, 3.0, 1.8, 2.2, low + 0.05);
  k.box("paint:0.6,0.62,0.58", 0.02, 0.05, 40, x1 - 0.012, 4.0, 0); k.text("вода стояла тут одну ніч", x1 - 0.03, 4.13, -2, { ry: -R, height: 0.12, hand: true });
  table(k, 8.6, -2.2, 0.8, 1.4, { y: 3.0, m: "rotten" }); for (let n = 0; n < 4; n++) bowl(k, 8.6 + (n % 2 ? 0.2 : -0.2), 3.78, -2.7 + n * 0.3); k.candle(8.6, 3.78, -1.8, { dead: true }); k.read("nyzhni_mlyny", 8.6, 3.9, -2.2, 1.9);
  // a lantern that somebody fills with oil
  k.lantern(1.3, W, 8.7, { power: 5, range: 10 }); k.lamp(3, room.spring + 2.4, -9, { rope: 2.2, dead: true }); k.lamp(3.4, room.spring + 2.4, 6, { rope: 2.6, dead: true }); shaft(k, room, 1.6, -7, about.day, { power: 1.1 }); shaft(k, room, -1, 12, about.day); k.light(-3, 3, 1, 12, 14, 0x9fb4b0, false); k.light(5, 4.2, -14, 11, 13, 0xb0a890, false); k.sound("ambience_creak_", 6, 3, -4, 0.45, 20, [4, 11]); k.sound("ambience_canal", 0, 0, 0, 0.35, 24); roots(k, room, 10);
}

// ---- Horobyna: the school that went down in 2028 ----

export function* horobyna(k, room, about) {
  const { L, x1 } = room;
  k.shell(); k.text("УКРИТТЯ № 17\nШКОЛА № 34", x1 - 0.03, 2.5, -15.4, { ry: -R, height: 0.32, colour: "#c9b23a", worn: 1.2 }); k.text("ВОДА ГІРКА. НЕ ПИТИ", x1 - 0.03, 1.7, -15.4, { ry: -R, height: 0.2, hand: true }); dust(k, room, 9);
  // bunks in three floors, with the numbers of the pupils
  for (let n = 0; n < 7; n++) { const z = -11.4 + n * 2.05; k.sub(x1 - 0.55, Y, z, R, () => { for (const a of [-0.92, 0.92]) for (const b of [-0.4, 0.4]) k.box("iron_painted", 0.05, 2.3, 0.05, a, 1.15, b, { solid: b < 0 }); for (const h of [0.4, 1.12, 1.84]) { k.box("wood", 1.84, 0.04, 0.8, 0, h, 0); if (k.chance(0.75)) k.box(k.pick(OLD), 1.7, 0.06, 0.7, k.between(-0.05, 0.05), h + 0.05, 0); if (k.chance(0.5)) k.box("cloth:0.34,0.33,0.29", 0.36, 0.09, 0.5, 0.68, h + 0.1, 0); } k.sub(0, 1, 0, 0, () => k.ground.solid(k.m, 1.9, 2, 0.8)); }); for (const [q, h] of [0.4, 1.12, 1.84].entries()) k.text(String(n * 3 + q + 1), x1 - 1.0, Y + h + 0.02, z - 0.7, { ry: -R, height: 0.12, colour: "#e8e4d4", back: "#33402e" }); } yield;
  // the class: desks, the board, the lesson
  for (const x of [4.6, 6.4, 8.2]) for (const z of [6.4, 8.2, 10]) { if (x > 8 && z > 9) continue; k.sub(x, Y, z, k.between(-0.05, 0.05), () => { k.box("wood", 1.1, 0.03, 0.48, 0, 0.7, 0, { solid: true, rx: 0.08 }); k.box("wood", 1.1, 0.03, 0.26, 0, 0.42, -0.52, { solid: true }); for (const e of [-0.5, 0.5]) { k.box("iron_painted", 0.04, 0.7, 0.04, e, 0.35, 0.16); k.box("iron_painted", 0.04, 0.04, 0.8, e, 0.08, -0.2); k.box("iron_painted", 0.04, 0.42, 0.04, e, 0.21, -0.52); } if (k.chance(0.6)) k.box("paper", 0.2, 0.012, 0.28, k.between(-0.3, 0.3), 0.73, 0, { rx: 0.08, ry: k.between(-0.3, 0.3) }); }); }
  k.sub(6.2, Y, 13.4, 0, () => { k.box("wood_dark", 3.4, 1.5, 0.05, 0, 1.45, 0, { solid: true }); k.box("paint:0.09,0.13,0.1", 3.2, 1.3, 0.02, 0, 1.45, -0.03); for (const e of [-1.6, 1.6]) k.box("wood_dark", 0.08, 2.2, 0.08, e, 1.1, 0.04); k.box("wood", 3.2, 0.03, 0.1, 0, 0.78, -0.08); for (let n = 0; n < 3; n++) k.cyl("paint:0.8,0.8,0.78", 0.01, 0.01, 0.07, -0.9 + n * 0.3, 0.81, -0.08, { along: "x", seg: 6 }); k.text("14 травня 2028 року\nКласна робота\nРічка, яка під нами", -0.5, 1.6, -0.05, { ry: Math.PI, height: 0.19, hand: true, colour: "#cfd2c4", worn: 1.4 }); k.text("26 грудня. Читаємо далі.", 0.4, 0.98, -0.05, { ry: Math.PI, height: 0.15, hand: true, colour: "#f2f2ea", worn: 0.02 }); });
  k.read("horobyna", 6.2, 1.5, 13.0, 2.2);
  // drawings of the children: houses, a sun, people by the hand
  for (let n = 0; n < 14; n++) { const z = 5.2 + (n % 7) * 0.62, y = 2.3 - Math.floor(n / 7) * 0.52; k.sub(x1 - 0.03, y, z, -R, () => { k.box("paper", 0.42, 0.32, 0.006, 0, 0, 0, { rz: k.between(-0.06, 0.06) }); k.box(k.pick(["paint:0.5,0.2,0.15", "paint:0.2,0.35,0.5", "paint:0.55,0.45,0.15"]), 0.13, 0.1, 0.004, -0.07, -0.06, 0.004); k.box("paint:0.35,0.2,0.12", 0.15, 0.03, 0.004, -0.07, 0.005, 0.004, { rz: 0.2 }); k.cyl("paint:0.75,0.6,0.1", 0.035, 0.035, 0.004, 0.12, 0.09, 0.003, { along: "z", seg: 10 }); for (let q = 0; q < 3; q++) { k.box("darkness", 0.01, 0.07, 0.004, 0.04 + q * 0.045, -0.07, 0.004); k.cyl("darkness", 0.012, 0.012, 0.004, 0.04 + q * 0.045, -0.025, 0.004, { along: "z", seg: 7 }); } }); }
  k.box("wood_dark", 0.05, 0.12, 5, x1 - 0.05, 1.45, 14.6); for (let n = 0; n < 16; n++) { const z = 12.3 + n * 0.3; k.box("iron", 0.09, 0.03, 0.02, x1 - 0.1, 1.42, z); if (n % 4 !== 2) k.cloth(k.pick(OLD), 0.26, 0.55, x1 - 0.14, 1.4, z, { ry: R, wave: 0.03 }); k.text(String(n + 1), x1 - 0.08, 1.5, z, { ry: -R, height: 0.06 }); }
  // a tank, gas cocks, a clock that stands
  k.cyl("army_green", 0.7, 0.7, 1.7, 4.0, Y + 0.95, -13.2, { seg: 20, solid: true }); k.cyl("army_green", 0.74, 0.74, 0.06, 4.0, Y + 1.82, -13.2, { seg: 20 }); k.text("ПИТНА", 3.28, Y + 1.1, -13.2, { ry: -R, height: 0.2, worn: 1.2 }); k.cyl("brass", 0.03, 0.03, 0.14, 3.24, Y + 0.45, -13.2, { along: "x" }); cup(k, 3.2, Y, -13.0); k.sub(x1 - 0.04, 3.0, 2.8, -R, () => { k.cyl("tin", 0.3, 0.3, 0.06, 0, 0, 0, { along: "z", seg: 24 }); k.cyl("paint:0.78,0.77,0.7", 0.27, 0.27, 0.02, 0, 0, 0.03, { along: "z", seg: 24 }); k.box("darkness", 0.02, 0.2, 0.01, 0.04, 0.08, 0.045, { rz: -0.4 }); k.box("darkness", 0.025, 0.14, 0.01, -0.05, 0.03, 0.045, { rz: 1.1 }); });
  crate(k, 3.6, Y, -9.8, { w: 0.9 }); crate(k, 3.6, Y, -8.8, { w: 0.7, ry: 0.3 }); crate(k, 3.5, Y + 0.4, -9.7, { w: 0.6 }); for (let n = 0; n < 4; n++) k.cyl("tin", 0.05, 0.05, 0.1, 3.4 + n * 0.12, Y + 0.85, -9.7, { seg: 10 }); yield;
  // the floor they built later, when they had grown up
  tier(k, { x0: 8.2, x1, z0: -13.4, z1: 3.6, y: 3.15, m: "rotten", under: "rotten", stairs: [{ z: 0.2, dir: -1 }], holes: [[8.2, 11, -13.4, -11.2], [9.8, 11, -6.2, -4.6]], open: [[-13.4, -10.9]], ends: [false, true], homes: [{ ...EMPTY, z: -9.2, w: 3 }, { ...EMPTY, z: 1.4, w: 3 }] }); broken(k, 8.3, 3.15, -12.4, 2.2); bookHeap(k, 9.0, 3.15, -7.0, 7); bookHeap(k, 9.4, 3.15, -7.1, 4); for (let n = 0; n < 6; n++) { const h = 1.05 + n * 0.09; k.box("paint:0.75,0.72,0.62", 0.01, 0.012, 0.25, x1 - 0.02, 3.15 + h, -3 + (n % 2) * 0.3); k.text(["Лев", "Дарка", "Ганна К.", "Юрко", "Ніна", "Орест"][n], x1 - 0.03, 3.19 + h, -2.7 + (n % 2) * 0.3, { ry: -R, height: 0.07, hand: true }); }
  // the spring at the end, in its bowl of stone
  k.sub(0.6, 0, L - 0.05, Math.PI, () => { k.box("stone", 2.2, 2.4, 0.25, 0, 1.2, 0.05); k.cyl("darkness", 0.24, 0.24, 0.05, 0, 1.5, 0.19, { along: "z", seg: 16 }); k.fall(0.3, 1.35, 0.55, 0, 0.25, { out: 0.2 }); k.lathe("stone", [[0.2, 0], [0.5, 0.15], [0.62, 0.4], [0.55, 0.4], [0.4, 0.2], [0, 0.15]], 0, 0.15, 0.55, { seg: 18 }); k.box("zone_7_ochre", 0.5, 1.4, 0.03, 0, 0.7, 0.19); chain(k, 0.5, 0.7, 1.4, 0.2); cup(k, 0.5, 0.6, 0.22); }); k.sound("ambience_trickle", 0.6, 1, L, 0.5, 18);
  for (const [x, z, h] of [[4, -11, 3.4], [6, 1, 3.4], [6, 9.6, 3.2]]) lamps(k, room, [[x, z, h]], { dead: true }); shaft(k, room, 5, -8, about.day); shaft(k, room, 5.4, 8.4, about.day); k.light(6, 3, 1, 9, 12, 0xc9bfa0, false); roots(k, room, 8);
}

// ---- the Old Glassworks ----

export function* staraHuta(k, room, about) {
  const { L, x1 } = room, glass = ["glass_green", "glass_brown", "glass", "glass_blue", "glass_green"];
  k.shell(); k.text("СТАРА ГУТА", x1 - 0.03, 2.5, -14.6, { ry: -R, height: 0.5, worn: 1.4 }); dust(k, room, 10);
  // the furnace: a dome with six mouths, cold
  k.sub(6.4, Y, -2.4, 0, () => {
    k.cyl("soot_brick", 1.95, 2.05, 1.1, 0, 0.55, 0, { seg: 20 }); k.lathe("brick_wall", [[1.9, 1.1], [1.86, 1.7], [1.6, 2.3], [1.1, 2.8], [0.55, 3.1], [0.45, 3.4]], 0, 0, 0, { seg: 20 }); k.cyl("soot_brick", 0.42, 0.45, 3.6, 0, 5.1, 0, { seg: 14 });
    for (let n = 0; n < 6; n++) k.sub(0, 0, 0, n * Math.PI / 3 + 0.3, () => { k.box("zone_1_slabs", 0.76, 0.76, 0.2, 0, 1.52, 1.8); k.box("darkness", 0.46, 0.46, 0.05, 0, 1.52, 1.9); k.box("stone", 0.9, 0.08, 0.4, 0, 1.1, 1.98); if (n % 2) k.ball("glass_green", 0.12, 0.12, 1.2, 2.0, { sy: 0.5 }); for (let q = 0; q < 3; q++) k.cyl(k.pick(glass), 0.02, 0.005, k.between(0.2, 0.6), -0.2 + q * 0.2, 1.0, 1.95, { seg: 6, rx: Math.PI }); });
    k.sub(0, 1, 0, 0, () => { k.ground.solid(k.m, 4.0, 2, 2.4); k.ground.solid(k.m, 2.4, 2, 4.0); k.ground.solid(k.m, 3.2, 2, 3.2); }); heap(k, "charcoal", -2.2, 1.3, 0.6, 0.2, {}); }); yield;
  // the wall of bottles: every bad one went into it
  k.sub(8.4, Y, 5.6, 0, () => { const w = 5.4, n = 41; for (let r = 0; r < 17; r++) for (let q = 0; q < n; q++) { const x = -w / 2 + (q + (r % 2) * 0.5 + 0.5) * w / (n + 0.5), y = 0.09 + r * 0.118; if (r > 13 && Math.abs(x + 1.2) < (r - 12) * 0.35) continue; k.cyl(k.pick(glass), 0.056, 0.056, 0.3, x, y, 0, { along: "z", seg: 8 }); k.cyl("darkness", 0.02, 0.02, 0.012, x, y, -0.153, { along: "z", seg: 6 }); } k.sub(0, 1, 0, 0, () => k.ground.solid(k.m, w, 2, 0.35)); for (const e of [-2.8, 2.8]) k.box("wood_dark", 0.16, 2.3, 0.36, e, 1.15, 0, { solid: true }); });
  k.light(8.4, 1.6, 6.9, 7, 7, 0xbfe0c4, false); k.sound("pipes", 8.4, 1.4, 5.6, 0.3, 12);
  // blow pipes, moulds, the bench of the master, sand that ran out
  k.sub(x1 - 0.08, Y, 0.4, -R, () => { k.box("wood_dark", 2.6, 0.08, 0.1, 0, 1.5, 0.05); k.box("wood_dark", 2.6, 0.08, 0.1, 0, 0.5, 0.05); for (let n = 0; n < 9; n++) k.cyl("iron", 0.012, 0.012, 1.7, -1.15 + n * 0.28, 0.9, 0.14, { seg: 6, rx: -0.06 }); }); bench(k, 3.4, -5.4, 1.6, { y: Y }); for (const e of [-0.75, 0.75]) k.box("wood", 0.05, 0.35, 0.8, 3.4 + e, Y + 0.6, -5.4); k.cyl("iron", 0.014, 0.014, 1.6, 3.4, Y + 0.8, -5.2, { along: "x", seg: 6 }); k.ball("glass_green", 0.13, 4.3, Y + 0.8, -5.2, { sx: 1.3 });
  for (const [x, z, w] of [[4.0, -11.4, "ПІСОК"], [6.0, -11.4, "ПОТАШ"], [8.0, -11.4, "БИТЕ СКЛО"]]) { for (const [a, b, c, d] of [[0, -0.7, 1.6, 0.06], [0, 0.7, 1.6, 0.06], [-0.8, 0, 0.06, 1.4], [0.8, 0, 0.06, 1.4]]) k.box("rotten", c, 0.8, d, x + a, Y + 0.4, z + b, { solid: true }); k.text(w, x, Y + 0.5, z - 0.74, { ry: Math.PI, height: 0.17 }); if (w === "ПІСОК") k.box("sand", 1.5, 0.02, 1.3, x, Y + 0.02, z); else if (w === "ПОТАШ") heap(k, "oyster", x, z, 0.5, 0.2, { y: Y, solid: false }); else for (let n = 0; n < 60; n++) k.box(k.pick(glass), 0.12, 0.02, 0.09, x + k.between(-0.7, 0.7), Y + k.between(0.05, 0.4), z + k.between(-0.6, 0.6), { rx: k.rnd() * 3, rz: k.rnd() * 3 }); }
  for (const [x, z] of [[3.4, 0.2], [3.4, 1.2], [3.7, 2.2]]) k.sub(x, Y, z, 0.2, () => { for (const e of [-0.13, 0.13]) k.box("wood_dark", 0.2, 0.45, 0.34, e * 1.4, 0.22, 0, { ry: e }); k.cyl("darkness", 0.09, 0.09, 0.02, 0, 0.44, 0, { seg: 10 }); });
  shelf(k, x1 - 0.24, 10.6, 3.6, 2.2, 5, { ry: -R, y: Y, d: 0.4, m: "rotten", fill: (q, a, b, y) => { for (let x = a + 0.1; x < b; x += 0.2) if (q.chance(0.5)) q.pick([() => bottle(q, x, y, 0, { m: q.pick(glass) }), () => jug(q, x, y, 0, { s: 0.6, m: q.pick(glass) }), () => q.lathe("glass", [[0.02, 0], [0.05, 0.02], [0.06, 0.1], [0.045, 0.16], [0.03, 0.2]], x, y, 0, { seg: 10 })])(); } }); for (let n = 0; n < 26; n++) k.box(k.pick(glass), 0.07, 0.008, 0.05, x1 - k.between(0.5, 1.6), Y + 0.006, 10.6 + k.between(-1.8, 1.8), { ry: k.rnd() * 3 });
  table(k, 5.0, 11.8, 1.6, 0.8, { y: Y, m: "rotten" }); openBook(k, 5.0, Y + 0.78, 11.8, 0.2); k.candle(5.5, Y + 0.78, 11.7, { dead: true }); k.read("stara_huta", 5.0, 1.2, 11.8, 1.9); for (let n = 0; n < 3; n++) k.cyl("glass", 0.036, 0.028, 0.1, 4.5 + n * 0.13, Y + 0.83, 11.9, { open: true, seg: 10 }); yield;
  tier(k, { x0: 9.0, x1, z0: -9.6, z1: 15.4, y: 3.4, m: "rotten", under: "wood_dark", stairs: [{ z: 9.4, dir: -1 }], holes: [[9.0, 12, -9.6, -6.2], [10.6, 12, 2.6, 4.4]], open: [[-9.6, -6]], ends: [false, true], homes: [{ ...EMPTY, z: -4.4, w: 3 }, { ...EMPTY, z: -0.6, w: 3 }, { ...EMPTY, z: 7.0, w: 3 }, { ...EMPTY, z: 13.4, w: 3 }] }); broken(k, 9.1, 3.4, -7.8, 3);
  // a lamp of theirs: balls of coloured glass on wires over the quay
  for (let n = 0; n < 15; n++) { const x = k.between(2, 8), z = k.between(6.5, 16), y = k.between(3.4, 5.4); k.ball(k.pick(glass), k.between(0.09, 0.17), x, y, z, {}); k.rope(x, y + 0.1, z, x, 8.4, z, 0, { r: 0.004 }); } k.text("У НАС СВІТИТЬСЯ І БЕЗ ЛАМП", x1 - 0.03, 2.75, 5.6, { ry: -R, height: 0.18, hand: true });
  shaft(k, room, 4.4, 12, about.day, { power: 1.2 }); shaft(k, room, 3.4, -7.6, about.day, { power: 1.3 }); k.light(9.6, 2.6, 1.6, 9, 11, 0xc4b48c, false); lamps(k, room, [[4, -6, 4], [4, 9, 4.4]], { dead: true }); roots(k, room, 8);
}

// ---- the Toll Gate ----

export function* rohatka(k, room, about) {
  const { L, x1 } = room;
  k.shell(); k.text("РОГАТКА", x1 - 0.03, 2.5, -11.6, { ry: -R, height: 0.55, worn: 1.3 }); dust(k, room, 9);
  // the bar that is up, and its counterweight
  k.sub(1.5, Y, -6.8, 0, () => { k.box("wood_dark", 0.24, 1.3, 0.24, 0, 0.65, 0, { solid: true }); k.tilt(0, 1.15, 0, 0, 0, 1.05, () => { for (let n = 0; n < 9; n++) k.box(n % 2 ? "paint:0.55,0.12,0.09" : "paint:0.72,0.7,0.62", 0.5, 0.11, 0.11, 0.3 + n * 0.5, 0, 0); k.box("zone_1_slabs", 0.5, 0.5, 0.4, -0.55, 0, 0); }); chain(k, 0.4, 0.2, 1.4, 0.18); });
  post(k, 6.4, -6.8, 1.2, { y: Y, w: 0.24 }); k.board("СТІЙ. НАЗВИСЯ. ПОКЛАДИ СІРНИК.", 6.4, Y + 1.55, -6.92, { ry: Math.PI, height: 0.17 });
  // the hut of the guard
  k.sub(8.0, Y, -3.4, 0, () => { for (const [a, b, c, d] of [[1.1, 0, 0.08, 2.6], [0, 1.3, 2.2, 0.08], [-1.1, -0.85, 0.08, 0.9], [-1.1, 0.9, 0.08, 0.8], [0, -1.3, 2.2, 0.08]]) k.box("wood", c, d === 2.6 ? 2.3 : 2.3, d, a, 1.15, b, { solid: true }); k.box("rust", 2.6, 0.05, 3.0, 0, 2.4, 0, { rz: 0.08 }); k.box("wood", 0.4, 0.05, 1.6, 0.85, 0.85, 0); stool(k, 0.3, 0.3); k.lantern(0.85, 0.88, 0.5, { dead: true }); k.box("paint:0.3,0.22,0.14", 0.3, 0.05, 0.4, 0.85, 0.9, -0.2); k.cloth("cloth:0.2,0.24,0.18", 0.6, 1.2, 1.0, 2.0, -0.8, { ry: R }); });
  k.read("rohatka", 8.7, 1.3, -3.6, 1.9);
  // the tariff, the scales, the chest for the matches
  k.board("ЗА ПРОХІД — 1 СІРНИК\nЗА БОЧКУ — 3\nЗА КОЗУ — 5 (КІЗ НЕМА)\nДІТЯМ І ТИМ, ХТО НЕСЕ ВІСТКУ, — ДАРОМ\nхто не має сірника, хай розкаже щось", x1 - 0.05, 1.9, 1.4, { ry: -R, height: 0.17 });
  table(k, 8.8, 1.4, 0.7, 1.8, { y: Y, m: "oak" }); k.sub(8.8, Y + 0.78, 1.2, R, () => { k.cyl("brass", 0.02, 0.05, 0.4, 0, 0.2, 0, { seg: 8 }); k.box("brass", 0.5, 0.015, 0.02, 0, 0.4, 0); for (const e of [-0.24, 0.24]) { for (const f of [-0.05, 0.05]) k.box("brass", 0.004, 0.24, 0.004, e + f * 0.5, 0.28, 0, { rz: f * 4 }); k.cyl("brass", 0.08, 0.05, 0.015, e, 0.16, 0, { seg: 14 }); } k.box("wood", 0.05, 0.004, 0.004, -0.24, 0.175, 0); k.ball("paint:0.5,0.1,0.08", 0.005, -0.214, 0.176, 0, { seg: 5 }); });
  k.sub(9.2, Y, 4.0, -R, () => { k.box("oak", 1.1, 0.5, 0.6, 0, 0.25, 0, { solid: true }); k.tilt(0, 0.52, -0.3, -1.1, 0, 0, () => k.box("oak", 1.1, 0.06, 0.6, 0, 0, 0.3)); for (const e of [-0.4, 0.4]) k.box("iron", 0.05, 0.52, 0.62, e, 0.26, 0); k.box("darkness", 0.98, 0.01, 0.5, 0, 0.505, 0); k.text("П'ЯТНАДЦЯТЬ ТИСЯЧ\nДВІСТІ ОДИН", 0, 0.3, 0.31, { height: 0.09 }); }); yield;
  // the inn: a long table, benches turned over, pegs with the names of those who came through
  table(k, 5.2, 8.4, 1.0, 4.6, { y: Y, m: "rotten" }); bench(k, 4.3, 8.4, 4.4, { y: Y, ry: R, m: "rotten" }); k.tilt(6.4, Y + 0.16, 8.6, 0, 0.2, R, () => { k.box("rotten", 0.05, 0.32, 4.0, 0, 0, 0); }); for (let n = 0; n < 6; n++) k.pick([() => bowl(k, 5.2, Y + 0.78, 6.6 + n * 0.7), () => cup(k, 5.3, Y + 0.78, 6.6 + n * 0.7), () => bottle(k, 5.0, Y + 0.78, 6.6 + n * 0.7, { m: "glass_brown" })])(); stove(k, 9.0, 11.6, { y: Y, pipe: 2.6, lit: false, light: false }); barrel(k, 8.8, 9.6, { y: Y, m: "rotten" }); barrel(k, 9.3, 8.8, { y: Y, m: "rotten" });
  for (let n = 0; n < 24; n++) k.text(k.pick(["Гриць з Броварні", "Левко", "Пінка", "Настя", "двоє з козою (неправда)", "Том", "Марта й малий", "Весло", "Зеник", "Микола", "іду назад", "Стефа"]), x1 - 0.03, 0.9 + (n % 6) * 0.28 + k.between(-0.04, 0.04), 6.2 + Math.floor(n / 6) * 1.3 + k.between(-0.1, 0.1), { ry: -R, height: 0.11, hand: true, worn: 1.1 });
  tier(k, { x0: 7.2, x1, z0: -10.2, z1: 12.8, y: 3.15, m: "rotten", under: "wood_dark", stairs: [{ z: 4.4, dir: -1 }], holes: [[7.2, 10, 8.6, 12.8], [8.8, 10, -7.6, -5.8]], open: [[8.8, 12.8]], ends: [true, false], homes: [{ ...EMPTY, z: -1.8, w: 2.9, d: 1.9 }, { ...EMPTY, z: 1.4, w: 2.9, d: 1.9 }, { ...EMPTY, z: 6.4, w: 2.9, d: 1.9 }] }); broken(k, 7.3, 3.15, 10.4, 3.6); for (const z of [-9.4, -4.6]) bed(k, x1 - 0.55, z, { y: 3.15, ry: R, cloth: OLD[1] });
  // beyond it the way is walled up
  k.sub(2.4, 0, L - 0.08, Math.PI, () => { k.sheet("sluice_works_loose_brick", [[-1.5, -1.4], [1.5, -1.4], [1.5, 1.7], [1.1, 2.4], [0, 2.7], [-1.1, 2.4], [-1.5, 1.7]], [], (u, v) => [u, v, 0.05], [0, 0, 1]); k.text("ДАЛІ СТЕЛЯ ВПАЛА\n3 листопада 2077", 0, 1.7, 0.08, { height: 0.18, hand: true }); }); for (let n = 0; n < 40; n++) k.box("brick_wall", 0.24, 0.07, 0.12, k.between(0.9, 5), Y + k.between(0.03, 0.2), L - k.between(0.3, 1.6), { ry: k.rnd() * 3, rx: k.rnd() });
  shaft(k, room, 3.2, -5.4, about.day, { power: 1.1 }); shaft(k, room, 3.4, 8, about.day); k.light(7, 2.6, 1.6, 9, 11, 0xc9b48c, false); lamps(k, room, [[3.6, -4, 3.4], [4.6, 8, 3.2]], { dead: true }); k.sound("ambience_wind", 2, 1.5, L, 0.3, 18); roots(k, room, 8);
}

// ---- the Red Spring: the end of the water of iron ----

export function* rudyiKlyuch(k, room, about) {
  const { L, x1 } = room, low = about.level;
  k.shell(); for (let n = 0; n < 26; n++) k.ball("ochre", k.between(0.2, 0.6), k.between(-3.4, 1.2), k.between(-0.6, 0.4), L - k.between(0, 1.6), { sy: 0.6 }); for (let n = 0; n < 5; n++) k.cyl("zone_7_ochre", 0.3, 0.05, k.between(1.2, 2.4), -2.6 + n * 0.8, k.between(2.2, 3), L - 0.15, { seg: 9 });
  const far = stream(k, -1.4, 2.45, L - 0.1, Math.PI, { w: 1.05, h: 0.75, v: 2.2, to: low - 0.2, e: 2.6, spread: 0.4, lumps: 0.16 }); boil(k, -1.4, low, L - far, 1.5, 1.3, 0.45); spray(k, -1.4, low + 0.2, L - far, { n: 80, wide: 0.5, deep: 0.5, up: 2.8 }); mist(k, -1.4, low + 0.5, L - far, { n: 10, wide: 1, deep: 1, vz: -0.3 }); foam(k, room, about, L - far, { long: 40, dense: 0.9, speed: 1, back: 1.5 });
  k.current(-4, 1, -L, L, 0, -0.8); thunder(k, -1.4, 0.8, L - far, { roar: 0.34, spray: 0.5, about }); k.sound("ambience_rush", -1.4, 1, L, 1.6, 36); k.cyl("darkness", 0.6, 0.6, 0.1, -1.4, 2.6, L - 0.06, { along: "z", seg: 18 });
  hearth(k, x1 - 0.7, 0.4, { y: Y, ry: -R, lit: false, up: 4.6 }); k.cyl("wood_dark", 0.28, 0.32, 0.6, 3.2, Y + 0.3, 0.4, { seg: 12, solid: true }); k.box("iron", 0.55, 0.14, 0.2, 3.2, Y + 0.68, 0.4); k.box("rust", 0.2, 0.1, 0.13, 3.55, Y + 0.7, 0.4); for (let n = 0; n < 18; n++) k.box("rust", 0.012, 0.012, 0.12, 2.6 + k.between(-0.4, 0.4), Y + 0.008, 1.4 + k.between(-0.4, 0.4), { ry: k.rnd() * 3 });
  k.text("перший цвях — 9 березня 2031\nкривий", x1 - 0.03, 1.9, -3.4, { ry: -R, height: 0.17, hand: true }); k.sub(x1 - 0.05, 1.3, -3.4, -R, () => { k.box("oak", 0.5, 0.3, 0.03, 0, 0, 0); k.box("rust", 0.02, 0.17, 0.02, 0, 0, 0.03, { rz: 0.5 }); k.box("rust", 0.05, 0.02, 0.05, -0.045, 0.08, 0.03); }); k.read("rudyi_klyuch", x1 - 0.3, 1.5, -3.4, 1.9);
  tier(k, { x0: 4.1, x1, z0: -6.4, z1: -1.2, y: 2.75, m: "rotten", under: "wood_dark", stairs: [{ z: 1.6, dir: -1, w: 0.8 }], homes: [], holes: [[4.1, 5.2, -6.4, -5.4]], open: [[-6.4, -5.2]] }); bed(k, x1 - 0.5, -2.6, { y: 2.75, ry: R, cloth: OLD[0] }); k.lantern(4.6, 2.75, -4.4, { dead: true });
  k.light(-0.6, 2.6, 3.4, 20, 13, 0xff9a60, false); k.light(3, 3.4, -3, 9, 11, 0xffa870, false); k.lantern(3.5, Y, 4.8, { power: 4, range: 8 });
}

// ---- the End: here the tunnel opens, and the light is white ----

export function* krai(k, room, about) {
  const { L, x0, x1, spring, rise } = room, day = about.day, white = [0.62, 0.68, 0.74].map((v) => v * (0.16 + day * 1.6));
  k.shell();
  // the mouth in the end wall: a grating, and behind it nothing but light
  const cx = 1, w = 7.6, h = 6.2;
  k.box(skyMaterial(white), w, h, 0.02, cx, 2.1, L - 0.06);
  for (let n = 0; n <= 19; n++) k.box("rust", 0.06, h + 0.2, 0.08, cx - w / 2 + n * w / 19, 2.1, L - 0.3); for (const y of [0.6, 2.4, 4.2]) k.box("rust", w + 0.2, 0.09, 0.12, cx, y, L - 0.34); for (const e of [-1, 1]) k.box("concrete", 0.6, h + 1, 0.7, cx + e * (w / 2 + 0.25), 2.2, L - 0.3); k.box("concrete", w + 1.6, 0.6, 0.8, cx, 5.4, L - 0.35); k.sub(cx, 1.5, L - 0.4, 0, () => k.ground.solid(k.m, w, 3, 0.4));
  for (const z of [L - 2, L - 6, L - 11]) k.light(cx, 3, z, (9 + day * 30) * (z > L - 3 ? 1 : 0.7), 18, 0xc4d4e4, false);
  // drift wood against the bars; the bench of those who came to look, and their names
  for (let n = 0; n < 24; n++) k.cyl(k.pick(["rotten", "wood_dark"]), 0.05, 0.03, k.between(0.8, 2.4), k.between(-2.6, 0.8), about.level + k.between(0, 0.5), L - k.between(0.6, 1.5), { along: "x", ry: k.between(-0.5, 0.5), rz: k.between(-0.3, 0.3), seg: 6 });
  bench(k, 3.8, L - 5.6, 2.6, { y: Y }); k.lantern(5.1, Y, L - 5.6, { dead: true }); for (const [n, w2] of ["КРАЙ", "Далі світло, і більш нічого.  2039", "Дивилася до вечора. Нічого не рухалось.  Г. К., 2046", "Повернули назад усі четверо.  2060", "Тут добре мовчати.  Зеня", "Яринка. Листа сюди не було."].entries()) k.text(w2, x1 - 0.03, 2.5 - n * 0.3 - (n ? 0.25 : 0), n ? -1 + (n % 2) * 1.4 : -5, { ry: -R, height: n ? 0.15 : 0.7, hand: n > 0, worn: n ? 0.8 : 1.4 });
  k.read("krai", 3.8, 1.0, L - 5.6, 1.9);
  // the lookout of the first watchmen
  tier(k, { x0: 4.4, x1, z0: -8.4, z1: 0.4, y: 2.9, m: "rotten", under: "wood_dark", stairs: [{ z: 2.8, dir: -1, w: 0.85 }], homes: [], holes: [[4.4, 5.6, -8.4, -6.4]], open: [[-8.4, -6.2]] }); stool(k, 5.4, 0.0, { y: 2.9 }); bed(k, x1 - 0.55, -4, { y: 2.9, ry: R, cloth: OLD[2] }); k.sub(x1 - 0.04, 4.2, -1.6, -R, () => { for (let n = 0; n < 70; n++) k.box("paint:0.75,0.74,0.68", 0.008, 0.09, 0.004, -0.9 + (n % 24) * 0.075, 0.3 - Math.floor(n / 24) * 0.16, 0, { rz: n % 5 === 4 ? 0.9 : 0 }); });
  k.sound("ambience_wind", cx, 2, L, 0.7, 40); if (about.rain) k.sound("ambience_rain", cx, 2, L, 0.5, 30); roots(k, room, 14);
}
