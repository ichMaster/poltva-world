// The settlements above Dry Ford: the First Water, the Iron Water, the Mushroom Beds and the Academy.

import { BED_Y, PATH_Y } from "./river.js";
import { boat, bellows, cells, climb, hearth, kettle, lamps, leaf, plan, R, sign, station, tier, vat, waterWheel, skyMaterial } from "./parts.js";
import { zaliznaDeep } from "./deepA.js";
import { barrel, bed, bench, bookHeap, books, bottle, bowl, bucket, CLOTHS, crate, cup, gauge, heap, home, jar, jug, openBook, pipe, plank, pot, sack, shelf, stack, stool, stove, table, tools, washing, wheel } from "./things.js";
import { bridge } from "./tunnel.js";

const Y = PATH_Y, WHITE = ["cloth:0.62,0.6,0.53", "cloth:0.5,0.52,0.5", "cloth:0.36,0.42,0.46", "cloth:0.55,0.48,0.38"];

/** A wooden gutter from one place to another with water in it. */
const gutter = (k, x0, y0, z0, x1, y1, z1, colour = "glass_blue") => { const l = Math.hypot(x1 - x0, z1 - z0), t = Math.atan2(x1 - x0, z1 - z0), lean = Math.atan2(y0 - y1, l); k.tilt((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, t, 0, () => k.tilt(0, 0, 0, lean, 0, 0, () => { k.box("wood_dark", 0.3, 0.03, l, 0, 0, 0); for (const e of [-1, 1]) k.box("wood", 0.03, 0.16, l, e * 0.15, 0.07, 0); k.box(colour, 0.26, 0.01, l, 0, 0.07, 0); })); };

/** A basin of stone with clear water. */
function basin(k, x0, x1, z0, z1, h, { m = "whitewash", water = 0x5d8f96 } = {}) {
  const t = 0.22;
  for (const [a, b, c, d] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) { k.box(m, b - a, h, d - c, (a + b) / 2, Y + h / 2, (c + d) / 2, { solid: true }); k.box("stone", b - a + 0.04, 0.06, d - c + 0.04, (a + b) / 2, Y + h + 0.03, (c + d) / 2); }
  k.box("lime", x1 - x0 - t * 2, 0.04, z1 - z0 - t * 2, (x0 + x1) / 2, Y + 0.12, (z0 + z1) / 2); k.water(x0 + t, x1 - t, z0 + t, z1 - t, Y + h - 0.14, { colour: water, speed: 0.15, bed: null });
}
const foot = (k, x, z, turn, y = Y) => k.sub(x, y + 0.004, z, turn, () => { const m = "paint:0.24,0.25,0.24"; k.cyl(m, 0.043, 0.043, 0.004, 0, 0, 0.055, { seg: 10 }); k.cyl(m, 0.032, 0.032, 0.004, 0.008, 0, -0.07, { seg: 9 }); k.box(m, 0.035, 0.004, 0.09, 0.018, 0, -0.01); for (let n = 0; n < 5; n++) k.cyl(m, 0.012, 0.012, 0.004, -0.03 + n * 0.017, 0, 0.115 - n * 0.006, { seg: 6 }); });

// ---- the First Water: springs, basins, filters, bottles ----

export function* pershaVoda(k, room, about) {
  const { L, x1 } = room;
  k.shell(); sign(k, room, "ПЕРША ВОДА", 19, 2.35, 0.45);
  // the springs: three mouths in the wall at the end
  for (const [x, y] of [[-2.6, 1.9], [-0.6, 2.5], [1.0, 1.7]]) { k.sub(x, y, -L, 0, () => { k.cyl("zone_1_slabs", 0.5, 0.5, 0.24, 0, 0, 0.05, { along: "z", seg: 20 }); k.cyl("darkness", 0.34, 0.34, 0.02, 0, 0, 0.18, { along: "z", seg: 20 }); }); k.fall(0.5, y - 0.2, about.level, x, -L + 0.2, { out: 0.35 }); }
  k.sound("ambience_trickle", -1, 1, -L, 0.6, 26);
  // the upper grating over the springs, with a ladder and a landing under it
  const gx = 4.4, gz = -L + 2.2, top = room.spring + room.rise * 0.98;
  k.deck(gx - 1.4, gx + 1.4, -L + 0.1, gz + 1.0, 4.6, { inset: 0.08 }); k.rail(gx - 1.34, gz + 0.96, gx + 0.35, gz + 0.96, 4.6); k.rail(gx - 1.36, -L + 0.2, gx - 1.36, gz + 0.9, 4.6); k.rail(gx + 1.36, -L + 0.2, gx + 1.36, gz + 0.9, 4.6);
  for (const e of [-1.2, 1.2]) k.box("wood_dark", 0.14, 4.3, 0.14, gx + e, 2.45, gz + 0.85, { solid: true });
  climb(k, gx + 0.85, gz + 0.98 + 1.6, -1, Y, 4.6, { w: 0.8, run: 1.75 });
  k.cut("whitewash", gx - 0.8, gx + 0.8, gz - 0.8, gz + 0.8, room.spring + 0.5);
  for (const [w, d, x, z] of [[0.2, 1.8, -0.9, 0], [0.2, 1.8, 0.9, 0], [2, 0.2, 0, -0.9], [2, 0.2, 0, 0.9]]) k.box("whitewash", w, 3.4, d, gx + x, top + 1.35, gz + z);
  for (let n = -4; n <= 4; n++) k.box("rust", 0.05, 0.06, 1.7, gx + n * 0.18, top - 0.3, gz);
  k.box("iron", 1.7, 0.06, 0.06, gx, top - 0.26, gz); sky(k, gx, top + 3, gz, 1.8, about.day);
  k.light(gx, 6.2, gz, 1.5 + about.day * 14, 13, 0xa9c0d6, false);
  // the bare wet feet: from under the grating to the springs and back
  for (let n = 0; n < 5; n++) foot(k, gx - 1.0 + n * 0.36, gz + 0.3 + (n % 2) * 0.2, R, 4.6); for (let n = 0; n < 9; n++) foot(k, gx + 0.2 - n * 0.32, gz + 3.4 + (n % 2) * 0.2 - n * 0.22, -2.1 + Math.PI); for (let n = 0; n < 8; n++) foot(k, 1.6 + n * 0.34, gz + 1.7 + (n % 2) * 0.2 + n * 0.16, 1.1);
  k.read("persha_slidy", gx - 0.5, 5.5, gz, 1.6); yield;
  // water runs over three basins, each lower than the last
  gutter(k, 1.0, 1.75, -L + 0.5, 3.2, 1.62, -13.6); for (const z of [-18, -15]) k.box("wood_dark", 0.1, 1.4, 0.1, 1.0 + (z + 21.5) * 0.27, 0.95, z);
  for (const [n, h] of [[0, 1.2], [1, 1.0], [2, 0.8]]) { const z = -14 + n * 3.5; basin(k, 3.2, 6.2, z, z + 3.1, h); if (n) k.box("wood", 0.5, 0.5, 0.05, 4.7, Y + h + 0.15, z - 0.2, { rx: 0.1 }); k.text(["НІЧ", "ДЕНЬ", "ЧИСТА"][n], 3.19, Y + h * 0.55, z + 1.55, { ry: -R, height: 0.3, colour: "#55615e" }); }
  k.box("paint:0.8,0.78,0.7", 0.05, 1.3, 0.12, 3.1, 1.1, -3.6); for (let n = 0; n < 10; n++) k.box("darkness", 0.055, 0.01, n % 5 ? 0.06 : 0.12, 3.098, 0.6 + n * 0.1, -3.6);
  // sand and charcoal: tall vats, one with a window of glass
  for (const [z, fill, words] of [[-1.6, "sand", "ПІСОК"], [0.4, "charcoal", "ВУГІЛЛЯ"], [2.4, "sand", "ПІСОК"]]) { k.box("wood_dark", 1.7, 0.45, 1.7, 5.0, Y + 0.22, z, { solid: true }); vat(k, 5.0, z, 0.72, 1.5, { y: Y + 0.45, fill, at: 0.9, hoops: 4 }); k.box("oak", 0.03, 0.2, 0.62, 4.25, Y + 1.3, z); k.text(words, 4.23, Y + 1.3, z, { ry: -R, height: 0.15, colour: "#2a2118" }); k.cyl("brass", 0.025, 0.025, 0.2, 4.2, Y + 0.62, z, { along: "x" }); bucket(k, 4.05, Y, z + 0.1, { full: "glass_blue" }); }
  gutter(k, 4.7, 1.15, -4.1, 4.9, 2.35, -2.2); gutter(k, 5.0, 2.33, -2, 5.0, 2.3, 2.6);
  heap(k, "sand", 7.6, -2.2, 0.8, 0.5, { y: Y }); heap(k, "charcoal", 9.4, -2.1, 0.7, 0.45, { y: Y }); sack(k, 8.6, Y, -1.0, {}); sack(k, 9.3, Y, -0.8, {}); yield;
  // filling and sealing
  table(k, 4.8, 6.4, 1.0, 3.6, { y: Y }); for (let n = 0; n < 7; n++) jug(k, 4.55 + (n % 2) * 0.35, Y + 0.78, 4.9 + n * 0.42, { s: 0.72 }); k.lathe("tin", [[0.02, 0], [0.02, 0.1], [0.12, 0.22], [0.115, 0.22]], 4.55, Y + 1.12, 4.9, { seg: 12 });
  pot(k, 4.9, Y + 0.78, 7.95, 0.7); k.candle(4.6, Y + 0.78, 7.8, { light: true }); k.box("paint:0.5,0.12,0.08", 0.1, 0.05, 0.08, 4.7, Y + 0.8, 8.05);
  // bottles in straw, ready for the boat
  for (const [x, z] of [[3.6, 10.2], [3.6, 11.4], [3.6, 12.6], [5.0, 10.2], [5.0, 11.4], [5.0, 12.6]]) { crate(k, x, Y, z, { w: 1.1, h: 0.42, d: 0.9 }); k.box("straw", 1.0, 0.1, 0.8, x, Y + 0.34, z); for (const a of [-0.28, 0.28]) for (const b of [-0.2, 0.2]) jug(k, x + a, Y + 0.3, z + b, { s: 0.95 }); }
  for (const z of [10.8, 12.4]) shelf(k, x1 - 0.25, z, 1.5, 2.1, 4, { ry: -R, y: Y, d: 0.42, fill: (q, a, b, y) => { for (let x = a + 0.14; x < b; x += 0.32) if (q.chance(0.85)) jug(q, x, y, 0, { s: 0.75, m: q.pick(["glass_blue", "glass", "glass_green"]) }); } });
  k.box("wood", 0.08, 0.06, 1.5, 6.6, Y + 1.0, 11.4, { rx: 0.1 }); for (const e of [-0.6, 0.6]) for (const o of [-0.13, 0.13]) { k.rope(6.6, Y + 1.0, 11.4 + e, 6.6 + o, Y + 0.45, 11.4 + e, 0); jug(k, 6.6 + o, Y, 11.4 + e, { s: 0.8 }); }
  boat(k, 0.35, about.level - 0.12, 11, 4.4, {}); for (let n = 0; n < 6; n++) jug(k, 0.2 + (n % 2) * 0.35, about.level + 0.0, 9.9 + n * 0.4, { s: 0.8 }); k.rope(1.0, about.level + 0.4, 12.6, 1.4, Y + 0.45, 13.2, 0.1); k.box("wood_dark", 0.12, 0.6, 0.12, 1.45, Y + 0.3, 13.2, { solid: true });
  // the far bank: lime
  k.sub(0, 0, 6.2, R, () => bridge(k, 0, -room.far - 0.4, room.edge + 0.4, 1.3));
  k.box("whitewash", 1.5, 0.5, 3.0, -3.6, Y + 0.25, 1.4, { solid: true }); k.box("lime", 1.2, 0.02, 2.7, -3.6, Y + 0.5, 1.4); heap(k, "lime", -3.7, 4.4, 0.6, 0.5, { y: Y }); heap(k, "lime", -3.8, -1.4, 0.7, 0.6, { y: Y }); for (const z of [8.6, 9.3]) bucket(k, -3.4, Y, z, { full: "lime" }); k.sub(-room.x0 + 0.04, Y + 1.7, 9, R, () => tools(k, 0, 0, 0, 1.4, { kinds: ["brush", "brush", "hook"] }));
  yield;
  // chambers of brick, white with lime, on one tier
  tier(k, { x0: 7.7, x1, z0: -15.6, z1: 20.5, y: 3.05, stairs: [{ z: 14.6, dir: 1 }, { z: -9.4, dir: -1 }], ends: [true, false], homes: cells(-15.4, 13.6, 7, { d: 2.25, walls: "boards", wood: "wood", cloths: WHITE, light: 0.3 }).map((c, n) => ({ ...c, kids: n === 5 || n === 2 })) });
  for (let n = 0; n <= 7; n++) k.box("whitewash", 2.3, 2.3, 0.22, x1 - 1.2, 4.2, -15.4 + 29 * n / 7, { solid: true });
  washing(k, 10.7, 5.0, 14.2, 10.7, 18.4, { n: 6 }); table(k, 9.6, 17, 1.0, 2.2, { y: 3.05 }); for (const z of [16.3, 17.7]) { stool(k, 8.8, z, { y: 3.05 }); bowl(k, 9.4, 3.83, z); } stove(k, 10.5, 19.6, { y: 3.05, ry: -R, pipe: 3 });
  k.board("ПЕРША ВОДА\n2029\nпила тут Ганна Криниця,\nдалі дивіться самі", x1 - 0.04, 1.75, 8.2, { ry: -R, height: 0.14 }); k.read("persha_voda", x1 - 0.3, 1.6, 8.2, 2);
  station(k, x1 - 0.02, 3.6, -R, { id: "persha_voda", name: "Параска", person: ["Teofila", "idle", { coat: [0.34, 0.36, 0.38], hair: "grey", look: 0.35 }] });
  k.person("Porter", "work_low", 3.2, Y, 14.3, 0.3, { coat: [0.3, 0.33, 0.25], hair: "fair", look: 0.2 }); k.person("Apron", "work_table", 5.75, Y, 6.2, R, { coat: [0.45, 0.42, 0.36], look: 0.45 }); k.person("Apron", "reach_out", -3.7, Y, 8.1, R, { coat: [0.6, 0.58, 0.52], look: 0.8, hair: "brown" });
  k.person("Teofila", "sit", 10.3, Y, 17.6, R, { coat: [0.25, 0.22, 0.25], hair: "grey", look: 0.6 }); bench(k, 10.35, 17.6, 1.4, { y: Y, ry: R });
  k.person("Yurchyk", "idle", 8.3, 3.05, 7.2, R, { size: 0.72, hair: "fair", look: 0.3, coat: [0.3, 0.2, 0.16], free: true }); k.person("Yurchyk", "look", 8.35, 3.05, 8.0, R, { size: 0.72, hair: "fair", look: 0.7, coat: [0.17, 0.24, 0.3], free: true });
  lamps(k, room, [[3, -10, 3.4], [2.6, 1, 3.4], [3, 9, 3.4], [3.2, 18, 3.4], [-3, 4, 3]], { power: 12 }); for (const z of [-11, -2, 7, 16]) k.lamp(8.2, 5.35, z, { rope: 0.1, power: 7, range: 9 }); for (const z of [-7, 12]) k.lamp(9.4, 2.85, z, { rope: 0.05, power: 6, range: 8 });
}

/** The day at the upper end of a shaft. */
export function sky(k, x, y, z, w, day) { const c = [0.5, 0.56, 0.62].map((v) => v * (0.05 + day * 1.5)); k.box(skyMaterial(c), w, 0.02, w, x, y, z); }
import { MeshBasicMaterial, Color } from "./vendor/three.module.js";

// ---- the Iron Water: two forges, a hammer that the water lifts, nails and hooks ----

const IRONS = ["rust", "iron", "old_sluice_rust"];
export function* zaliznaVoda(k, room, about) {
  const { L, x1 } = room;
  k.shell(); sign(k, room, "ЗАЛІЗНА ВОДА", -20.4, 2.4, 0.42);
  // scrap from the old cellars, sorted
  for (const [x, z, r] of [[5.2, -19.5, 1.3], [8.6, -20.4, 1.2], [5.6, -16.2, 1.0]]) {
    heap(k, "rust", x, z, r, 0.6, { y: Y });
    for (let n = 0; n < 34; n++) { const a = k.rnd() * 6.28, q = k.rnd() * r, h = Y + 0.25 + (1 - q / r) * 0.55; k.pick([() => k.cyl(k.pick(IRONS), 0.03, 0.03, k.between(0.5, 1.5), x + Math.cos(a) * q, h, z + Math.sin(a) * q, { rx: k.between(1.2, 1.9), ry: k.rnd() * 3, seg: 7 }), () => k.box(k.pick(IRONS), k.between(0.2, 0.7), 0.03, k.between(0.1, 0.4), x + Math.cos(a) * q, h, z + Math.sin(a) * q, { rx: k.between(-0.6, 0.6), ry: k.rnd() * 3, rz: k.between(-0.5, 0.5) }), () => wheel(k, x + Math.cos(a) * q, h + 0.05, z + Math.sin(a) * q, k.between(0.15, 0.3), { ry: k.rnd() * 3 })])(); }
  }
  for (let n = 0; n < 7; n++) k.box("rust", 0.16, 0.5, 0.09, 7.2 + n * 0.1, Y + 0.3, -17.6, { rz: 0.12 });                                                         // a radiator
  table(k, 8.6, -15.6, 1.0, 2.2, { y: Y }); for (let n = 0; n < 16; n++) k.box(k.pick(IRONS), k.between(0.06, 0.25), 0.03, 0.05, 8.6 + k.between(-0.4, 0.4), Y + 0.8, -15.6 + k.between(-0.95, 0.95), { ry: k.rnd() * 3 });
  // the bin for coal is swept clean
  for (const [w, d, x, z] of [[0.1, 2.6, 10.0, -12.3], [2.4, 0.1, 11.2, -11.0], [2.4, 0.1, 11.2, -13.6]]) k.box("wood_dark", w, 1.1, d, x, Y + 0.55, z, { solid: true }); k.box("charcoal", 2.2, 0.03, 2.4, 11.2, Y + 0.02, -12.3); for (let n = 0; n < 9; n++) k.ball("charcoal", k.between(0.03, 0.07), 10.4 + k.rnd() * 1.6, Y + 0.05, -13 + k.rnd() * 1.6, { seg: 6 }); k.text("ВУГІЛЛЯ", 9.94, Y + 0.75, -12.3, { ry: -R, height: 0.26 }); k.text("ДЕ?", 9.94, Y + 0.38, -12.3, { ry: -R, height: 0.2, hand: true });
  k.box("wood", 0.5, 0.03, 0.3, 10.6, Y + 0.12, -11.8, { rx: 0.4 }); k.box("wood", 0.035, 1.3, 0.035, 10.5, Y + 0.7, -11.4, { rz: 0.3 }); yield;
  // the wheel in the red water, its shaft and the hammer
  waterWheel(k, -0.9, 0.75, -4.5, 1.75, 1.5, { shaft: 4.4, speed: 0.7 }); k.fall(1.3, 2.3, about.level, -0.9, -6.6, { out: 0.5 }); k.box("wood_dark", 1.5, 0.08, 5.0, -0.9, 2.42, -9.0); for (const e of [-0.72, 0.72]) k.box("wood", 0.05, 0.3, 5, -0.9 + e, 2.58, -9.0); for (const z of [-11, -7.5]) for (const e of [-0.7, 0.7]) k.box("wood_dark", 0.12, 3.8, 0.12, -0.9 + e, 0.5, z);
  for (const x of [1.35, 3.7]) { k.box("wood_dark", 0.3, 0.9, 0.5, x, Y + 0.2, -4.5, { solid: true }); }
  const cam = k.part(3.0, 0.75, -4.5, () => { k.cyl("wood_dark", 0.32, 0.32, 0.4, 0, 0, 0, { along: "x", seg: 12 }); for (let n = 0; n < 3; n++) k.box("iron", 0.3, 0.2, 0.1, 0, Math.sin(n * 2.094) * 0.38, Math.cos(n * 2.094) * 0.38, { rx: -n * 2.094 + R }); });
  const beam = k.part(3.0, Y + 1.0, -2.6, () => { k.box("wood_dark", 0.22, 0.24, 3.0, 0, 0, 0.5); k.box("iron", 0.34, 0.62, 0.36, 0, -0.18, 1.85); for (const z of [-0.6, 0.4, 1.3]) k.box("iron", 0.25, 0.27, 0.05, 0, 0, z); });
  for (const e of [-0.3, 0.3]) k.box("wood_dark", 0.16, 1.4, 0.2, 3.0 + e, Y + 0.7, -2.6, { solid: true }); k.box("wood_dark", 0.5, 0.45, 0.5, 3.0, Y + 0.22, -0.75, { solid: true }); k.box("iron", 0.36, 0.2, 0.36, 3.0, Y + 0.5, -0.75);
  let turn = 0; k.update((dt, t, now) => { const v = 0.7 * { low: 0.45, normal: 1, high: 1.7 }[now.water.state]; turn += dt * v; cam.rotation.x += dt * v; const f = (turn * 3 / 6.283) % 1, up = f < 0.72 ? f / 0.72 : Math.max(0, 1 - (f - 0.72) * 14); beam.rotation.x = -0.03 - up * 0.24; });
  k.sound("ambience_hammer_", 3, 1, -0.7, 0.55, 45, [2.4, 3.4]);
  bellows(k, 6.4, Y + 0.55, -6.6, { ry: Math.PI, speed: 1.2 });
  // two cold hearths and a small one that burns with old boards
  hearth(k, 7.7, -9.4, { ry: 0, lit: false, up: 7 }); hearth(k, 7.7, -5.2, { ry: 0, lit: false, up: 7 });
  k.sub(7.6, Y, 0.6, 0, () => { k.box("soot_brick", 1.0, 0.75, 0.9, 0, 0.37, 0, { solid: true }); for (let n = 0; n < 6; n++) k.box("charcoal", 0.5, 0.05, 0.08, k.between(-0.15, 0.15), 0.8, k.between(-0.2, 0.2), { ry: k.rnd() * 3 }); k.ball("fire", 0.1, 0, 0.82, 0, { sy: 0.7 }); for (let n = 0; n < 8; n++) k.ball("ember", 0.05, k.between(-0.2, 0.2), 0.8, k.between(-0.2, 0.2), { seg: 6 }); k.halo(0, 0.95, 0, 1.8, 0.45, 0xff6a20); k.light(0, 1.5, 0.2, 10, 10, 0xff7a30, false); }); k.sub(9.2, Y, 0.7, 0.3, () => { for (let n = 0; n < 9; n++) plank(k, k.between(-0.2, 0.2), 0.05 + n * 0.045, k.between(-0.2, 0.2), 1.2, { ry: k.between(-0.3, 0.3), m: "rotten", w: 0.14 }); }); yield;
  // anvils on stumps, tongs, the trough in which red water cools the iron
  for (const [x, z, t] of [[5.4, -8.0, 0.4], [5.5, -2.4, -0.3], [5.4, 2.2, 0.2]]) { k.sub(x, Y, z, t, () => { k.cyl("wood_dark", 0.3, 0.27, 0.55, 0, 0.27, 0, { seg: 12, solid: true }); k.box("iron", 0.24, 0.06, 0.34, 0, 0.58, 0); k.box("iron", 0.12, 0.1, 0.24, 0, 0.65, 0); k.box("small_things_steel", 0.2, 0.12, 0.46, 0, 0.76, 0); k.cyl("small_things_steel", 0.02, 0.09, 0.26, 0, 0.77, -0.35, { rx: R, seg: 10 }); k.box("wood", 0.03, 0.03, 0.34, 0.05, 0.85, 0.05, { ry: 0.6 }); k.box("iron", 0.06, 0.06, 0.13, 0.12, 0.86, 0.16, { ry: 0.6 }); }); }
  for (const z of [-6.6, 3.9]) { k.sub(4.2, Y, z, 0, () => { for (const e of [-1, 1]) { k.box("wood", 0.06, 0.45, 1.8, e * 0.3, 0.3, 0); k.box("wood", 0.6, 0.45, 0.06, 0, 0.3, e * 0.88); } k.box("wood_dark", 0.6, 0.06, 1.8, 0, 0.1, 0); k.water(-0.27, 0.27, -0.85, 0.85, 0.44, { colour: 0x4a1505, speed: 0.2, bed: null }); k.sub(0, 0.3, 0, 0, () => k.ground.solid(k.m, 0.66, 0.5, 1.8)); }); }
  k.sub(x1 - 0.04, Y + 1.75, -7.4, -R, () => tools(k, 0, 0, 0, 2.6, { kinds: ["tongs", "hammer", "tongs", "chisel", "hammer"] }));
  const stone = k.part(6.0, Y + 0.72, 5.8, () => { k.cyl("zone_7_stone", 0.42, 0.42, 0.12, 0, 0, 0, { along: "x", seg: 22 }); k.cyl("iron", 0.02, 0.02, 0.5, 0, 0, 0, { along: "x", seg: 6 }); }); k.update((dt) => { stone.rotation.x += dt * 3; }); for (const e of [-0.2, 0.2]) k.box("wood_dark", 0.06, 0.8, 0.5, 6.0 + e, Y + 0.4, 5.8, { solid: true });
  // nails and hooks by their length
  table(k, 5.6, 10.0, 1.1, 5.0, { y: Y }); for (let n = 0; n < 8; n++) { const z = 7.8 + n * 0.62; for (const e of [-1, 1]) { k.box("wood_dark", 0.5, 0.1, 0.02, 5.6, Y + 0.83, z + e * 0.27); k.box("wood_dark", 0.02, 0.1, 0.54, 5.6 + e * 0.25, Y + 0.83, z); } const l = 0.05 + n * 0.022; for (let q = 0; q < 26; q++) k.box("iron", 0.007 + n * 0.0012, 0.007 + n * 0.0012, l, 5.6 + k.between(-0.2, 0.2), Y + 0.79 + k.rnd() * 0.05, z + k.between(-0.2, 0.2), { ry: k.rnd() * 3, rx: k.between(-0.2, 0.2) }); k.text(String(30 + n * 20), 5.3, Y + 0.83, z, { ry: -R, height: 0.075 }); }
  k.box("wood", 0.05, 1.7, 4.6, x1 - 0.05, Y + 1.5, 9.8); for (let n = 0; n < 22; n++) { const z = 7.7 + (n % 11) * 0.42, y = Y + 2.0 - Math.floor(n / 11) * 0.75, s = 0.6 + (n % 11) * 0.09; k.box("iron", 0.014, 0.22 * s, 0.014, x1 - 0.11, y, z); k.cyl("iron", 0.07 * s, 0.07 * s, 0.014, x1 - 0.11, y - 0.14 * s, z, { along: "x", seg: 10, open: true, arc: 0.7 }); } k.text("ГАКИ", x1 - 0.08, Y + 2.25, 12.4, { ry: -R, height: 0.18, colour: "#241b13" });
  for (const [x, z, w] of [[8.4, 12.4, "ЦВЯХИ 60"], [8.4, 13.4, "ЦВЯХИ 100"], [9.6, 12.9, "СКОБИ"], [8.4, 14.6, "ПЕРЕВІЗ 200 шт."]]) { crate(k, x, Y, z, { w: 0.8, h: 0.5, d: 0.6, m: "wood" }); k.text(w, x - 0.42, Y + 0.27, z, { ry: -R, height: 0.1, colour: "#241b13" }); }
  for (const [x, z] of [[9.8, 6.3], [10.6, 6.0], [10.3, 5.2]]) { barrel(k, x, z, { y: Y, s: 0.75 }); k.cyl("iron", 0.18, 0.18, 0.02, x, Y + 0.6, z, { seg: 12 }); } yield;
  // galleries of iron with the homes
  const cloths = ["cloth:0.27,0.17,0.13", "cloth:0.2,0.2,0.2", "cloth:0.4,0.33,0.24", "cloth:0.33,0.13,0.09", "cloth:0.24,0.26,0.22"], style = { d: 2.2, cloths, wood: "wood_dark", walls: "boards" };
  tier(k, { x0: 9.1, x1, z0: -14.4, z1: 21.6, y: 3.25, iron: true, under: "rust", m: "wood", stairs: [{ z: 16.4, dir: 1 }], homes: cells(-14.2, 14.6, 8, style), aprons: [[-10.9, -9.2]] });
  tier(k, { x0: 9.3, x1, z0: -14.4, z1: 15.6, y: 6.0, base: 3.25, iron: true, under: "rust", m: "wood", stairs: [{ z: -10.2, dir: -1, from: 3.25, w: 0.8 }], posts: false, homes: cells(-9.8, 15.4, 7, style) });
  for (const z of [-14, -7, 0, 7, 14]) k.cyl("rust", 0.05, 0.05, room.spring + 1.2 - 3.25, 9.35, (3.25 + room.spring + 1.2) / 2, z, { seg: 8 });
  // the second stairs start on the first gallery, which is wider there
  table(k, 11.4, 18.4, 0.9, 1.8, { y: 3.25, m: "wood" }); for (const z of [17.8, 19]) { stool(k, 10.6, z, { y: 3.25 }); bowl(k, 11.3, 4.03, z); } stove(k, 12.0, 20.6, { y: 3.25, ry: -R, pipe: 5, lit: true }); washing(k, 9.3, 5.4, 15.4, 9.3, 21, { n: 6 });
  k.board("КУЗНЯ ОКАЛИНИ\nз 2031\nЦВЯХ ТРИМАЄ, ЯКЩО Є У ЩО", x1 - 0.04, 1.9, 16.2, { ry: -R, height: 0.17 }); k.read("zalizna_voda", x1 - 0.3, 1.6, 16.2, 2);
  station(k, x1 - 0.02, 18.6, -R, { id: "zalizna_voda", name: "Гордій", m: "wood_dark", person: ["Ostap", "idle", { coat: [0.2, 0.15, 0.12], hair: "dark", look: 0.4, size: 1.06 }] });
  k.person("Porter", "work_low", 6.5, Y, -7.7, R + 0.4, { coat: [0.18, 0.15, 0.13], look: 0.3 }); k.person("Greatcoat", "work_low", 4.4, Y, 2.3, -R, { coat: [0.24, 0.17, 0.12], look: 0.75, hair: "brown" }); k.person("Apron", "work_table", 6.6, Y, 9.2, R, { coat: [0.35, 0.18, 0.14], look: 0.2 }); k.person("Apron", "work_table", 6.6, Y, 11.2, R, { coat: [0.25, 0.25, 0.2], look: 0.85, hair: "red" }); k.person("Yurchyk", "look", 6.3, Y, 4.9, 0.2, { coat: [0.22, 0.18, 0.15], look: 0.5, size: 0.95 }); k.person("Porter", "talk", 9.7, 3.25, 13.9, R, { coat: [0.2, 0.2, 0.22], look: 0.6, hair: "grey", free: true });
  lamps(k, room, [[4, -17, 3.6], [3.4, -6, 3.8], [3.8, 2, 3.6], [4.2, 10, 3.4], [4, 19, 3.6]]); for (const z of [-11, -2, 6, 13]) k.lamp(9.8, 5.85, z, { rope: 0.05, power: 6, range: 8 }); for (const z of [-6, 3, 11]) k.lamp(9.9, 8.6, z, { rope: 0.2, power: 7, range: 9 }); for (const z of [-3, 12]) k.lamp(10.4, 3.0, z, { rope: 0.05, power: 6, range: 8 });
  // the passages behind the path
  yield* zaliznaDeep(k, room);
}

// ---- the Mushroom Beds ----

const MUSH = ["oyster", "paint:0.56,0.5,0.45", "paint:0.47,0.45,0.45"];
export function mushrooms(k, x, y, z, s = 1, kind = null) {
  if (kind ?? k.chance(0.6)) { const m = k.pick(MUSH); for (let n = 0; n < 4; n++) k.ball(m, k.between(0.05, 0.1) * s, x + k.between(-0.09, 0.09) * s, y + 0.05 * s + n * 0.03 * s, z + k.between(-0.09, 0.09) * s, { sy: 0.35, seg: 7 }); }
  else for (let n = 0; n < 4; n++) { const a = x + k.between(-0.1, 0.1) * s, b = z + k.between(-0.1, 0.1) * s, r = k.between(0.022, 0.045) * s; k.cyl("paint:0.72,0.69,0.6", r * 0.45, r * 0.4, 0.05 * s, a, y + 0.025 * s, b, { seg: 6 }); k.ball("paint:0.76,0.72,0.63", r, a, y + 0.055 * s, b, { sy: 0.7, seg: 7 }); }
}
/** Beds in three tiers, l long along z. */
function rack(k, x, z, l, { ry = 0, w = 0.95, levels = 3, fill = 0.75, y = Y, bare = false } = {}) {
  k.sub(x, y, z, ry, () => {
    const n = Math.round(l / 2.2);
    for (let q = 0; q <= n; q++) for (const e of [-1, 1]) k.box("wood_dark", 0.08, 0.3 + levels * 0.72, 0.08, e * w / 2, (0.3 + levels * 0.72) / 2, -l / 2 + l * q / n);
    for (let v = 0; v < levels; v++) { const h = 0.3 + v * 0.72; k.box("wood", w, 0.04, l, 0, h, 0); for (const e of [-1, 1]) k.box("wood", 0.03, 0.2, l, e * w / 2, h + 0.1, 0); k.box(bare ? "straw" : "compost", w - 0.05, bare ? 0.05 : 0.16, l - 0.05, 0, h + (bare ? 0.04 : 0.09), 0); if (bare) continue; for (let a = -l / 2 + 0.2; a < l / 2 - 0.1; a += 0.27) for (const b of [-0.28, 0, 0.28]) if (k.chance(fill)) mushrooms(k, b + k.between(-0.05, 0.05), h + 0.17, a, 1.15, v !== 1); }
    k.sub(0, 1.2, 0, 0, () => k.ground.solid(k.m, w, 2.2, l));
  });
}
export function* hrybnytsia(k, room, about) {
  const { L, x1, x0 } = room;
  k.shell(); sign(k, room, "ГРИБНИЦЯ", -19.8, 2.3, 0.5); k.text("ЗАЧИНЯЙ ЗА СОБОЮ", x1 - 0.03, 1.75, -19.8, { ry: -R, height: 0.18, hand: true });
  // straw, compost, the kettle that steams the straw
  for (const [x, z] of [[8.2, -21.6], [9.2, -21.6], [10.3, -21.6], [8.7, -20.7]]) for (const h of x === 8.7 ? [0] : [0, 0.52]) k.box("straw", 0.95, 0.5, 0.75, x, Y + 0.26 + h, z, { solid: true, ry: k.between(-0.06, 0.06) });
  heap(k, "compost", 5.3, -20.6, 1.2, 0.85, { y: Y }); k.box("wood", 0.035, 1.5, 0.035, 5.9, Y + 1.1, -20.2, { rz: 0.35 }); kettle(k, 5.2, -16.8, 0.62, { y: Y, ry: 0, m: "iron", pipe: 0 }); k.sub(8.6, 0, -17.0, 0, () => { table(k, 0, 0, 2.2, 1.0, { y: Y }); k.box("straw", 1.6, 0.14, 0.7, -0.1, Y + 0.85, 0); });
  // jars with the seed, white with threads
  shelf(k, x1 - 0.25, -14.2, 3.0, 2.2, 5, { ry: -R, y: Y, fill: (q, a, b, y) => { for (let x = a + 0.06; x < b; x += 0.15) if (q.chance(0.92)) jar(q, x, y, q.between(-0.03, 0.05), { fill: q.pick(["lime", "straw", "compost", "lime"]), s: 1.05 }); } });
  k.board("НАСІННЯ\nне трясти", x1 - 0.42, Y + 2.38, -14.2, { ry: -R, height: 0.12 }); yield;
  // the beds
  rack(k, 3.9, -6.6, 13.2); rack(k, 6.4, -6.6, 13.2); yield; rack(k, 3.9, 8.2, 11); rack(k, 6.4, 8.2, 11, { fill: 0.45 }); yield;
  for (const z of [-3.2, 4.4]) bucket(k, 5.15, Y, z, {}); k.model("basket", null, 5.15, Y, -9.4); for (let n = 0; n < 7; n++) mushrooms(k, 5.15 + k.between(-0.12, 0.12), Y + 0.25, -9.4 + k.between(-0.1, 0.1), 1.1, true);
  // the warm vault behind the wall: beds in the dark
  k.sub(x1, 0, -8.2, R, () => {
    plan(k, [{ x0: -2.6, x1: 2.6, z0: 0.3, z1: 7.0, h: 1.7, arch: 1.3 }], [{ x: 0, z: 0.15, along: "x", w: 1.1, h: 2.0 }], { wall: "brick_wall", floor: "zone_1_paving" }); rack(k, -1.9, 3.9, 5.6, { w: 0.9 }); rack(k, 1.9, 3.9, 5.6, { w: 0.9 });
    k.cloth("cloth:0.35,0.33,0.26", 0.6, 1.95, -0.3, Y + 2.0, 0.05, { wave: 0.05 }); k.lantern(0, Y, 6.4, { power: 4, range: 7 }); k.person("Apron", "work_low", 0.2, Y, 5.4, R + 0.3, { coat: [0.32, 0.3, 0.2], look: 0.15, hair: "fair" });
  });
  k.text("ТЕПЛО. НЕ СТІЙ У ДВЕРЯХ", x1 - 0.03, 2.55, -8.2, { ry: -R, height: 0.14, hand: true });
  // the healer
  for (const [z, ry] of [[9.8, 0]]) shelf(k, x1 - 0.25, z, 3.4, 2.3, 5, { ry: -R, y: Y, fill: (q, a, b, y, r) => { for (let x = a + 0.06; x < b; x += 0.13) if (q.chance(0.85)) r % 2 ? jar(q, x, y, 0, { fill: q.pick(["paint:0.32,0.2,0.08", "moss", "ochre", "paint:0.45,0.1,0.07"]), s: 0.9 }) : bottle(q, x, y, 0, { m: q.pick(["glass_brown", "glass_green", "glass_brown", "glass_blue"]), s: 0.85 }); } });
  table(k, 9.6, 9.8, 0.8, 1.9, { y: Y }); k.lathe("zone_7_stone", [[0.05, 0], [0.09, 0.03], [0.11, 0.12], [0.09, 0.12], [0, 0.04]], 9.6, Y + 0.78, 9.4, {}); k.cyl("zone_7_stone", 0.02, 0.028, 0.17, 9.64, Y + 0.9, 9.42, { rz: 0.4, seg: 8 }); bottle(k, 9.5, Y + 0.78, 10.1, { m: "glass_brown" }); openBook(k, 9.6, Y + 0.78, 10.45, R); k.candle(9.4, Y + 0.78, 9.0, { light: true });
  bed(k, 11.2, 13.2, { y: Y, ry: R, cloth: "cloth:0.6,0.58,0.5" }); k.cloth("cloth:0.58,0.55,0.47", 2.4, 2.0, 10.1, Y + 2.1, 13.2, { ry: R, solid: true }); k.box("paint:0.75,0.72,0.64", 0.04, 0.4, 0.4, x1 - 0.03, 2.6, 12.0); k.box("paint:0.3,0.42,0.2", 0.05, 0.3, 0.09, x1 - 0.04, 2.6, 12.0); k.box("paint:0.3,0.42,0.2", 0.05, 0.09, 0.3, x1 - 0.04, 2.6, 12.0); yield;
  // strings of mushrooms that dry, and the scales
  for (let n = 0; n < 9; n++) { const z = 15.4 + n * 0.6; k.rope(3.0, 2.75, z, 7.6, 2.75, z, 0.12, { r: 0.006 }); for (let q = 0; q < 20; q++) { const t = (q + 0.5) / 20; k.ball(k.pick(["oyster", "paint:0.4,0.33,0.25", "paint:0.5,0.44,0.36"]), k.between(0.035, 0.055), 3.0 + 4.6 * t, 2.72 - 0.48 * t * (1 - t), z, { sy: 0.5, seg: 6 }); } } for (const x of [3.0, 7.6]) { k.box("wood_dark", 0.08, 0.08, 5.2, x, 2.78, 17.8); for (const z of [15.3, 20.3]) k.box("wood_dark", 0.1, 2.5, 0.1, x, 1.5, z, { solid: true }); }
  table(k, 5.2, 21.4, 2.4, 0.8, { y: Y }); for (const e of [-1, 1]) { k.cyl("brass", 0.13, 0.13, 0.02, 5.2 + e * 0.28, Y + 0.95, 21.4, { seg: 16 }); k.rope(5.2 + e * 0.28, Y + 1.25, 21.4, 5.2 + e * 0.28, Y + 0.96, 21.4, 0, { r: 0.004 }); } k.box("brass", 0.6, 0.02, 0.02, 5.2, Y + 1.26, 21.4); k.box("brass", 0.03, 0.5, 0.03, 5.2, Y + 1.02, 21.4); for (const x of [4.3, 6.1]) sack(k, x, Y + 0.0, 20.7, { s: 0.9 }); for (const [x, z] of [[10.6, 18.6], [11.2, 19.6], [10.4, 20]]) sack(k, x, Y, z);
  // homes: over the healer and along the far bank
  const style = { d: 2.2, cloths: ["cloth:0.4,0.38,0.28", "cloth:0.3,0.34,0.22", "cloth:0.5,0.44,0.32", "cloth:0.24,0.22,0.17"], wood: "wood", light: 0.6 };
  tier(k, { x0: 8.9, x1, z0: -13.6, z1: 22.4, y: 3.15, rope: true, stairs: [{ z: 5.6, dir: -1 }, { z: 12.0, dir: 1, w: 0.9 }], homes: cells(-13.2, 21.4, 9, style) });
  k.text("ПРОТЯГ!", x1 - 0.03, 4.9, 2.2, { ry: -R, height: 0.24, hand: true, colour: "#d8b070" });
  k.sub(0, 0, 0, Math.PI, () => tier(k, { x0: 2.6, x1: x0, z0: -16, z1: 14, y: 2.7, rope: true, posts: true, base: BED_Y, stairs: [], homes: cells(-15.6, 4.2, 5, { ...style, d: 1.7, w: 3.4 }), ends: [true, true], open: [[8.6, 9.9]] }));
  // over the water to the homes on the other side: a bridge that rises
  k.sub(1.3, 0, -9.25, -R, () => { k.stairs(0, 0, Y, 2.7, { w: 1.1, run: 3.75 }); }); k.floor(-3.4, -2.3, -9.7, -8.8, 2.7);
  k.board("Перша грядка — 2034\nдід Панько Тихий\nпосіяв і забув", x1 - 0.04, 1.85, 7.2, { ry: -R, height: 0.13, hand: true }); k.read("hrybnytsia", x1 - 0.3, 1.6, 7.2, 1.9);
  station(k, x1 - 0.02, -3.6, -R, { id: "hrybnytsia", name: "Настя", person: ["Apron", "idle", { coat: [0.28, 0.33, 0.22], hair: "brown", look: 0.55 }] });
  k.person("Cloak", "work_table", 5.15, Y, -2.0, R, { coat: [0.38, 0.33, 0.25], look: 0.25, hair: "brown" }); k.person("Apron", "work_low", 5.15, Y, 9.2, -R, { coat: [0.3, 0.26, 0.2], look: 0.9 }); k.person("Apron", "trade", 5.2, Y, 22.1, 0, { coat: [0.4, 0.2, 0.14], look: 0.4, hair: "red" }); k.person("Ostap", "idle", 9.4, 3.15, 2.2, R, { coat: [0.3, 0.28, 0.24], hair: "grey", look: 0.7, free: true }); k.person("Yurchyk", "work_low", 2.3, Y, 14.2, 0.6, { size: 0.7, look: 0.3, hair: "fair", coat: [0.24, 0.3, 0.2] });
  k.person("Apron", "idle", 9.5, 3.15, 15.6, R + 0.4, { coat: [0.45, 0.36, 0.28], look: 0.35, hair: "fair", free: true });
  lamps(k, room, [[2.2, -18, 3], [2.4, -6, 3], [2.4, 4, 3], [2.4, 14, 3.1], [5.2, -11, 3], [5.2, 1.6, 2.9], [5.2, 12, 3]], { power: 10 }); for (const z of [-9, 0, 9, 18]) k.lamp(9.4, 5.5, z, { rope: 0.05, power: 6, range: 8 }); for (const z of [-10, 8.6, 16]) k.lamp(10.2, 2.95, z, { rope: 0.05, power: 6, range: 8 });
}
