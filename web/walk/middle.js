// The Academy, the Island, the Opera, the Oak Ceiling and the Brewery.

import * as THREE from "./vendor/three.module.js";
import { PATH_Y } from "./river.js";
import { boat, cells, climb, kettle, lamps, leaf, plan, R, sign, station, tier, vat } from "./parts.js";
import { barrel, bed, bench, bookHeap, books, bottle, bowl, bucket, CLOTHS, crate, cup, gauge, heap, jar, openBook, pipe, plank, pot, sack, shelf, stack, stool, stove, table, tools, washing, wheel } from "./things.js";
import { akademiiaDeep, brovarniaDeep, operaDeep } from "./deepB.js";

const Y = PATH_Y;

// ---- the Academy: sixty years of water in books ----

const bookShelf = (k, x, z, w, h, y, rows = Math.round(h / 0.45)) => shelf(k, x, z, w, h, rows, { ry: -R, y, d: 0.36, m: "wood_dark", fill: (q, a, b, sy) => books(q, a, b, sy) });
/** Leaves of paper that hang to dry. */
function papers(k, x0, x1, y, z) { k.rope(x0, y, z, x1, y, z, 0.1, { r: 0.006 }); for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.36) if (k.chance(0.88)) { const t = (x - x0) / (x1 - x0); k.box(k.pick(["paper", "paint:0.74,0.68,0.54", "paint:0.66,0.6,0.46"]), 0.3, 0.42, 0.004, x, y - 0.4 * t * (1 - t) - 0.22, z, { rx: k.between(-0.12, 0.12), ry: k.between(-0.15, 0.15) }); } }

export function* akademiia(k, room, about) {
  const { L, x1, edge } = room;
  k.shell(); sign(k, room, "АКАДЕМІЯ", 1.6, 2.55, 0.6); yield;
  // the staff in the river and the marks of the high waters
  k.sub(edge - 0.14, -1.4, -15.5, 0, () => { k.box("paint:0.8,0.77,0.68", 0.05, 3.4, 0.24, 0, 1.7, 0); for (let n = 0; n < 33; n++) k.box("darkness", 0.055, 0.012, n % 5 ? 0.1 : 0.22, 0.002, 0.1 + n * 0.1, n % 5 ? 0.06 : 0); });
  for (const [year, y, z] of [["2058", 2.0, -18.2], ["2071", 2.35, -17], ["2090", 2.75, -15.8], ["2063", 1.6, -17.6], ["2044", 1.2, -16.4], ["2082", 1.85, -15.2]]) k.text(`— ${year}`, x1 - 0.03, y, z, { ry: -R, height: 0.18, colour: "#dfe6dc" });
  // instruments: what measures water, air and time
  table(k, 4.0, -14.8, 0.9, 3.4, { y: Y, m: "oak" }); for (const [z, h] of [[-16, 0.7], [-15.6, 2.0], [-15.2, 1.3]]) { k.box("wood_dark", 0.12, 0.28, 0.24, 4.1, Y + 0.92, z); gauge(k, 4.03, Y + 0.95, z, { ry: -R, r: 0.095, hand: h }); }
  k.cyl("glass", 0.05, 0.05, 0.5, 4.05, Y + 1.03, -14.6, { open: true, seg: 12 }); k.cyl("glass_blue", 0.042, 0.042, 0.3, 4.05, Y + 0.95, -14.6, { seg: 12 }); wheel(k, 4.05, Y + 1.0, -14.1, 0.16, { m: "brass", thick: 0.012, along: "x" }); k.box("brass", 0.03, 0.22, 0.03, 4.05, Y + 0.88, -14.1); openBook(k, 3.85, Y + 0.78, -13.6, R); for (let n = 0; n < 5; n++) k.cyl("paper", 0.025, 0.025, 0.5, 4.2, Y + 0.81 + (n % 2) * 0.04, -13.5 + n * 0.05, { along: "x", seg: 8 });
  k.rope(2.4, Y + 0.02, -14.2, 2.7, Y + 0.02, -13.6, 0, {}); for (let n = 0; n < 4; n++) k.cyl("rope", 0.24 - n * 0.02, 0.24 - n * 0.02, 0.03, 2.5, Y + 0.02 + n * 0.025, -13.2, { open: true, seg: 16 }); k.lathe("iron", [[0, 0], [0.07, 0.04], [0.08, 0.16], [0.03, 0.22]], 2.85, Y, -13.0, {});
  // the archive under the first tier, shelf by shelf
  for (let n = 0; n < 4; n++) bookShelf(k, x1 - 0.24, -13.4 + n * 2.4, 2.3, 2.6, Y); for (let n = 0; n < 5; n++) bookShelf(k, x1 - 0.24, 7.0 + n * 2.4, 2.3, 2.6, Y); yield;
  // the big table with the open books
  table(k, 5.4, -7.2, 1.6, 4.4, { y: Y, m: "oak" }); for (const [x, z, r] of [[5.1, -8.5, 0.2], [5.7, -7.2, -0.3], [5.2, -6.0, 0.1]]) openBook(k, x, Y + 0.78, z, r); bookHeap(k, 5.8, Y + 0.78, -8.3, 5); bookHeap(k, 5.0, Y + 0.78, -7.2, 3); k.candle(5.4, Y + 0.78, -7.9, { light: true }); k.candle(5.4, Y + 0.78, -5.6); for (const z of [-8.4, -6.2]) { stool(k, 4.3, z, { y: Y }); stool(k, 6.5, z + 0.6, { y: Y }); }
  k.ball("paint:0.42,0.42,0.41", 0.2, 5.95, Y + 0.87, -5.5, { sx: 1.25, sy: 0.5 }); k.ball("paint:0.42,0.42,0.41", 0.085, 6.16, Y + 0.89, -5.4, {}); for (const e of [-0.03, 0.04]) k.box("paint:0.36,0.36,0.35", 0.02, 0.05, 0.03, 6.16, Y + 0.98, -5.4 + e, { rx: 0.3 });   // the cat Null
  // copying: slanted desks, each with its candle
  for (const x of [4.2, 6.2]) for (const z of [-1.6, 0.6, 2.8]) { k.sub(x, Y, z, R, () => { for (const e of [-0.45, 0.45]) k.box("wood_dark", 0.06, 1.0, 0.5, e, 0.5, 0); k.box("oak", 1.05, 0.035, 0.62, 0, 1.03, 0, { rx: 0.42 }); k.box("paper", 0.3, 0.006, 0.4, -0.18, 1.06, 0.0, { rx: 0.42 }); k.box("paint:0.3,0.24,0.16", 0.3, 0.03, 0.4, 0.22, 1.065, 0, { rx: 0.42 }); k.box("oak", 1.05, 0.03, 0.14, 0, 1.15, -0.34); k.candle(0.42, 1.165, -0.34); k.cyl("glass_blue", 0.025, 0.03, 0.05, -0.4, 1.19, -0.34, { seg: 8 }); k.sub(0, 0.5, 0, 0, () => k.ground.solid(k.m, 1.05, 1, 0.55)); }); }
  k.light(5.2, 1.9, 0.6, 5, 8, 0xffa552, false);
  // binding: the frame for sewing, the press, glue on its little fire
  table(k, 5.4, 7.2, 1.3, 3.2, { y: Y }); k.sub(5.4, Y + 0.78, 6.2, R, () => { k.box("oak", 0.7, 0.04, 0.4, 0, 0.02, 0); for (const e of [-0.32, 0.32]) k.cyl("oak", 0.022, 0.022, 0.5, e, 0.27, 0.14, { seg: 8 }); k.box("oak", 0.72, 0.04, 0.05, 0, 0.5, 0.14); for (const e of [-0.15, 0, 0.15]) k.rope(e, 0.05, 0.14, e, 0.5, 0.14, 0, { r: 0.005 }); k.box("paper", 0.42, 0.07, 0.26, 0, 0.075, -0.02); });
  bookHeap(k, 5.5, Y + 0.78, 7.3, 4); pot(k, 5.2, Y + 0.78, 8.3, 0.6); k.candle(5.6, Y + 0.78, 8.4); k.box("paint:0.4,0.2,0.12", 0.5, 0.012, 0.36, 5.4, Y + 0.79, 7.8, { ry: 0.3 });
  k.sub(4.0, Y, 9.8, 0.2, () => { k.box("oak", 0.9, 0.3, 0.7, 0, 0.45, 0, { solid: true }); for (const e of [-0.4, 0.4]) { k.box("oak", 0.12, 1.7, 0.16, e, 0.85, 0); } k.box("oak", 0.95, 0.2, 0.2, 0, 1.62, 0); k.cyl("iron", 0.05, 0.05, 0.75, 0, 1.35, 0, { seg: 10 }); k.box("oak", 0.62, 0.08, 0.5, 0, 0.93, 0); for (let n = 0; n < 4; n++) k.box(k.pick(["paint:0.34,0.13,0.1", "paint:0.16,0.2,0.15"]), 0.4, 0.06, 0.32, 0, 0.64 + n * 0.065, 0); k.box("iron", 1.1, 0.04, 0.04, 0, 1.85, 0); });
  // paper from the drowned archives, washed and hung up
  for (let n = 0; n < 8; n++) papers(k, 2.4, 8.6, 2.75, 12.6 + n * 0.8); for (const x of [2.4, 8.6]) { k.box("wood_dark", 0.08, 0.08, 6.2, x, 2.8, 15.4); for (const z of [12.5, 18.4]) k.box("wood_dark", 0.1, 2.5, 0.1, x, 1.5, z, { solid: true }); }
  k.sub(4.8, Y, 11.2, 0, () => { k.box("wood", 1.5, 0.3, 0.9, 0, 0.55, 0, { solid: true }); k.water(-0.68, 0.68, -0.4, 0.4, 0.71, { colour: 0x4b5248, speed: 0.2, bed: null }); for (let n = 0; n < 5; n++) k.box("paper", 0.3, 0.004, 0.4, k.between(-0.4, 0.4), 0.715, k.between(-0.15, 0.15), { ry: k.rnd() * 3 }); for (const e of [-0.6, 0.6]) k.box("wood_dark", 0.08, 0.4, 0.8, e, 0.2, 0); }); for (let n = 0; n < 12; n++) k.box("paper", 0.34, 0.03, 0.44, 7.2 + k.between(-0.02, 0.02), Y + 0.02 + n * 0.031, 11.3, { ry: k.between(-0.05, 0.05) });
  // the school below the tier
  k.box("oak_black", 0.05, 1.3, 2.6, x1 - 0.05, 1.75, -1.6); k.text("48 + 5 = 53\nВОДА ПАМ'ЯТАЄ\nА МИ ЗАПИСУЄМО", x1 - 0.09, 1.8, -1.6, { ry: -R, height: 0.24, hand: true, colour: "#e8e6dc", worn: 0.3 });
  for (const x of [8.4, 9.5, 10.6]) bench(k, x, -1.6, 2.4, { ry: R, y: Y, h: 0.36 }); yield;
  // homes among the books
  const style = { d: 2.15, cloths: ["cloth:0.24,0.3,0.36", "cloth:0.5,0.46,0.36", "cloth:0.3,0.24,0.2", "cloth:0.42,0.4,0.36"], wood: "oak", walls: "boards", light: 0.7, extra: (q, w, d, s) => { bookHeap(q, -s * (w / 2 - 0.35), 0, d - 0.3, 3 + Math.floor(q.rnd() * 6)); } };
  tier(k, { x0: 9.6, x1, z0: -19.5, z1: 19.5, y: 3.2, stairs: [{ z: 15.4, dir: 1 }, { z: -8.2, dir: -1 }], aprons: [[2.6, 4.4]], m: "wood", homes: cells(-19.2, -4.8, 4, style) }); for (let n = 0; n < 9; n++) if (n !== 3) bookShelf(k, x1 - 0.24, -3.4 + n * 2.45, 2.35, 2.2, 3.2);
  tier(k, { x0: 9.8, x1, z0: -9.4, z1: 19.5, y: 5.95, base: 3.2, stairs: [{ z: 3.4, dir: -1, from: 3.2, w: 0.85 }], posts: false, homes: cells(4.4, 19.2, 4, style) }); for (let n = 0; n < 5; n++) bookShelf(k, x1 - 0.24, -8 + n * 2.45, 2.35, 2.2, 5.95); for (const z of [-9, -1.4, 6.4, 12.8, 19]) k.box("wood_dark", 0.14, 5.0, 0.14, 9.86, 5.75, z, { solid: true });
  table(k, 11.4, 7.6, 0.8, 1.8, { y: 3.2 }); openBook(k, 11.4, 3.98, 7.3, R); k.candle(11.3, 3.98, 8.2, { light: true });
  k.board("КНИГА РІВНІВ\nпочато 17 листопада 2031\nзаписувати щодня, о восьмій\nне прикрашати", x1 - 0.04, 1.8, 3.6, { ry: -R, height: 0.15 }); k.read("akademiia", x1 - 0.3, 1.6, 3.6, 2);
  station(k, 7.6, -10.6, -R, { id: "akademiia", name: "Уляна", m: "oak", lamp: null, person: ["Apron", "idle", { coat: [0.2, 0.26, 0.32], hair: "brown", look: 0.7 }] }); k.box("wood_dark", 0.12, 2.9, 0.12, 7.6, 1.7, -11.7, { solid: true }); k.box("wood_dark", 0.12, 2.9, 0.12, 7.6, 1.7, -9.5, { solid: true });
  k.person("Teofila", "work_table", 6.65, Y, -7.2, R, { coat: [0.25, 0.22, 0.2], hair: "grey", look: 0.4 }); k.person("Yurchyk", "work_table", 5.0, Y, 0.6, R - Math.PI, { coat: [0.3, 0.27, 0.2], look: 0.6, size: 0.93 }); k.person("Apron", "work_table", 6.5, Y, 7.6, R, { coat: [0.3, 0.2, 0.18], look: 0.2 }); k.person("Porter", "reach_out", 5.4, Y, 14.0, 0, { coat: [0.22, 0.24, 0.26], look: 0.8, hair: "brown" });
  k.person("Cloak", "talk", 11.8, Y, -2.6, R, { coat: [0.34, 0.2, 0.24], look: 0.1, hair: "brown" }); for (const [x, z, look] of [[9.5, -2.2, 0.1], [9.5, -1.0, 0.8], [10.6, -1.4, 0.5], [8.4, -1.8, 0.35]]) k.person("Yurchyk", "sit", x, Y, z, -R, { coat: [0.3 * look + 0.1, 0.2, 0.25], look, size: 0.76, hair: look > 0.6 ? "fair" : "brown" });
  k.person("Greatcoat", "look", 10.2, 3.2, 1.0, -R, { coat: [0.25, 0.22, 0.2], look: 0.4, hair: "grey", free: true });
  lamps(k, room, [[2.6, -16, 3.4], [4.2, -10, 3.4], [4.4, -4, 3.6], [4.2, 4.6, 3.6], [5, 10.4, 3.5], [3, 18.6, 3.4]]); for (const z of [-15, -6, 4, 13]) k.lamp(10.2, 5.8, z, { rope: 0.05, power: 6, range: 8 }); for (const z of [-3, 9]) k.lamp(10.4, 8.4, z, { rope: 0.3, power: 7, range: 9 }); for (const z of [-11, -1.4, 12]) k.lamp(10.8, 3.0, z, { rope: 0.05, power: 6, range: 8 }); yield;
  yield* akademiiaDeep(k, room, about);
}

// ---- the Island: a chapel in the river, where nobody lives ----

export function* ostriv(k, room) {
  const { x1 } = room;
  k.shell(); k.text("ОСТРІВ", x1 - 0.03, 2.0, -6, { ry: -R, height: 0.42 });
  k.sub(-3.0, PATH_Y, 0, 0, () => {
    k.box("stone", 5.1, 1.9, 8.4, 0.35, -0.95, 0); k.box("stone", 4.8, 0.16, 8.0, 0.35, 0.06, 0);
    k.box("brick_wall", 0.35, 2.5, 4.4, -1.4, 1.35, 0); k.box("brick_wall", 2.8, 2.5, 0.35, 0, 1.35, -2.05); k.box("brick_wall", 2.8, 2.5, 0.35, 0, 1.35, 2.05);
    k.box("brick_wall", 0.35, 2.5, 1.45, 1.4, 1.35, -1.5, { solid: true }); k.box("brick_wall", 0.35, 2.5, 1.45, 1.4, 1.35, 1.5, { solid: true }); k.box("brick_wall", 0.35, 0.4, 1.6, 1.4, 2.4, 0);
    k.box("rust", 2.15, 0.07, 4.9, -0.82, 3.05, 0, { rz: 0.72 }); k.box("rust", 2.15, 0.07, 4.9, 0.82, 3.05, 0, { rz: -0.72 });
    for (const [z, f] of [[-2.2, -1], [-1.88, 1], [1.88, -1], [2.2, 1]]) k.sheet("brick_wall", [[-1.58, 2.6], [1.58, 2.6], [0, 3.96]], [], (u, v) => [u, v, z], [0, 0, f]);
    for (const e of [-1, 1]) { k.box("fire", 0.26, 0.7, 0.02, 0, 1.7, e * 2.235); k.box("iron", 0.03, 0.7, 0.03, 0, 1.7, e * 2.25); k.box("iron", 0.26, 0.03, 0.03, 0, 1.75, e * 2.25); k.halo(0, 1.7, e * 2.4, 1.1, 0.4, 0xffa552); }
    k.box("iron", 0.05, 0.75, 0.05, 0, 4.25, 0); k.box("iron", 0.05, 0.05, 0.42, 0, 4.36, 0);
    k.box("stone", 0.6, 0.85, 1.5, -0.85, 0.5, 0, { solid: true }); k.box("laundry", 0.62, 0.03, 1.2, -0.85, 0.94, 0);
    for (const [z, h] of [[-0.35, 0.16], [0, 0.24], [0.28, 0.11]]) k.candle(-0.8, 0.95, z, { h, dead: z !== 0, light: true });
    k.light(-0.6, 1.5, 0, 5, 10, 0xffa552, false);
    k.floor(-0.4, 1.95, -0.6, 0.6, 0.14); k.floor(1.75, 2.72, -3.8, 3.8, 0.14); k.read("ostriv", -0.7, 1.0, 0.1, 1.6);
    k.box("paint:0.2,0.15,0.1", 0.25, 0.05, 0.34, -0.75, 0.97, 0.48, { ry: 0.3 });
  });
  // planks for whoever keeps the candle
  k.sub(-0.05, 0, 2.6, R, () => k.deck(-0.42, 0.42, -1.2, 1.7, PATH_Y + 0.1, { inset: 0.04 }));
  // where the pilgrims slept
  tier(k, { x0: 3.9, x1, z0: -9, z1: 9, y: 2.75, stairs: [{ z: -1.5, dir: 1 }], homes: [], rope: true }); for (const z of [-7.6, -5.4, 5.2, 7.4]) bed(k, x1 - 0.6, z, { ry: R, y: 2.75 }); for (const z of [-3.2, 3.2]) k.candle(5.9, 2.75, z, { dead: true }); bench(k, 5.4, 6, 3.2, { y: Y, ry: 0 }); bench(k, 5.4, -4.4, 3.2, { y: Y, ry: 0 });
  k.lantern(6.5, 2.75, 0.2, { power: 4, range: 8 });
  yield;
}

// ---- the Opera ----

const REDS = ["cloth:0.42,0.09,0.08", "cloth:0.36,0.07,0.1", "cloth:0.46,0.14,0.08", "cloth:0.3,0.08,0.12"];
export function* opera(k, room, about) {
  const { L, x1 } = room;
  k.shell(); sign(k, room, "ОПЕРА", -19.6, 2.45, 0.62); k.text("НЕ СТУКАТИ ПІД ЧАС ДІЇ", x1 - 0.03, 1.85, -19.6, { ry: -R, height: 0.15, weight: 400 }); yield;
  // the stage: old doors that lie on barrels
  k.sub(4.2, Y, 10.5, 0, () => {
    for (const x of [-3, -1, 1, 3]) for (const z of [-1.7, 0, 1.7]) barrel(k, x, z, { s: 0.82, solid: false });
    const paints = ["paint:0.42,0.36,0.26", "paint:0.2,0.27,0.25", "paint:0.45,0.24,0.17", "paint:0.3,0.27,0.22", "paint:0.5,0.45,0.35"];
    for (let n = 0; n < 8; n++) for (const z of [-1.08, 1.08]) k.sub(-3.5 + n, 0.72, z, k.between(-0.012, 0.012), () => { const m = k.pick(paints); k.box(m, 0.96, 0.055, 2.12, 0, 0, 0); for (const pz of [-0.6, 0.45]) k.box(m, 0.62, 0.02, 0.72, 0, 0.03, pz); k.ball("brass", 0.03, 0.38, 0.05, 0.05, { seg: 8 }); });
    k.floor(-4.2, 3.85, -2.05, 2.0, 0.76); k.sub(0, 0.35, 0, 0, () => k.ground.solid(k.m, 7.7, 0.55, 4.0));
    k.box("wood_dark", 8.1, 0.62, 0.05, 0, 0.36, -2.2); k.sub(-5.1, 0, 0.6, R, () => k.stairs(0, 0, 0, 0.76, { w: 1.0, run: 1.05, rail: false }));
    // the curtain, sewn of umbrellas
    const cloths = ["cloth:0.42,0.09,0.08", "cloth:0.1,0.17,0.24", "cloth:0.13,0.22,0.14", "cloth:0.52,0.36,0.12", "cloth:0.24,0.12,0.24", "cloth:0.1,0.1,0.1", "cloth:0.55,0.5,0.42"], cone = new THREE.ConeGeometry(0.66, 0.2, 8, 1, true); k.own.push(cone);
    for (let row = 0; row < 4; row++) for (let n = 0; n < 9; n++) { const x = -4.2 + n * 1.04 + (row % 2) * 0.5, y = 1.15 + row * 0.86, z = 2.55 + k.between(-0.07, 0.07); k.put(cone, k.pick(cloths), x, y, z, { rx: -R + k.between(-0.12, 0.12), ry: k.between(0, 0.8), rz: k.between(-0.1, 0.1) }); k.box("iron", 0.015, 0.015, 0.4, x, y, z - 0.1); }
    for (const x of [-4.6, 5.0]) k.box("wood_dark", 0.16, 4.6, 0.16, x, 2.3, 2.45, { solid: true }); k.box("wood_dark", 9.8, 0.14, 0.14, 0.2, 4.55, 2.45); k.sub(0.2, 1.8, 2.55, 0, () => k.ground.solid(k.m, 9.4, 3.4, 0.2));
    for (let n = 0; n < 6; n++) { k.cyl("rust", 0.05, 0.06, 0.09, -3.2 + n * 1.3, 0.8, -2.0, { seg: 12 }); k.candle(-3.2 + n * 1.3, 0.82, -2.0, { h: 0.06, light: n % 2 === 1 }); }
    k.person("Greatcoat", "talk", -1.2, 0.76, 0.2, 0, { coat: [0.35, 0.12, 0.1], look: 0.2, free: true, hair: "dark", size: 1.05 }); k.person("Porter", "reach_out", 1.6, 0.76, 0.3, 0.3, { coat: [0.2, 0.2, 0.3], look: 0.8, hair: "fair", free: true });
    // the star of the crib on its pole, and a moon of tin
    k.box("wood", 0.03, 2.6, 0.03, 3.4, 2.0, 1.6, { rz: 0.1 }); for (let n = 0; n < 8; n++) k.box("brass", 0.09, 0.55, 0.01, 3.27 + Math.sin(n * 0.785) * 0.3, 3.3 + Math.cos(n * 0.785) * 0.3, 1.6, { rz: -n * 0.785 }); k.cyl("tin", 0.42, 0.42, 0.02, -2.6, 3.5, 2.2, { along: "z", seg: 26 });
  }); yield;
  // the listeners
  for (let row = 0; row < 4; row++) bench(k, 4.4, 6.6 - row * 1.35, 5.6, { y: Y });
  for (const [row, x, b, look] of [[0, 2.4, "Porter", 0.1], [0, 4.8, "Apron", 0.4], [1, 3.3, "Cloak", 0.9], [1, 6.0, "Teofila", 0.5], [2, 4.2, "Greatcoat", 0.66], [3, 2.6, "Apron", 0.15]]) k.person(b, "sit", x, Y, 6.6 - row * 1.35, Math.PI, { coat: [0.18 + look * 0.2, 0.2, 0.17 + 0.1 * (1 - look)], look, hair: look > 0.5 ? "grey" : "brown" });
  k.box("wood_dark", 0.7, 0.5, 0.7, 0.0, Y + 0.25, 7.8, { solid: true }); k.person("Teofila", "talk", 0.0, Y + 0.5, 7.8, Math.PI, { coat: [0.2, 0.16, 0.24], hair: "grey", look: 0.2, free: true });   // the prompter
  // the shop where costumes and masks are made
  table(k, 5.0, -11.4, 1.3, 4.2, { y: Y }); for (let n = 0; n < 7; n++) k.box(k.pick([...REDS, ...CLOTHS]), k.between(0.4, 0.9), 0.02, k.between(0.4, 0.8), 5.0 + k.between(-0.15, 0.15), Y + 0.8 + n * 0.006, -13.1 + n * 0.55, { ry: k.between(-0.5, 0.5) }); for (let n = 0; n < 9; n++) k.cyl(k.pick(["paint:0.5,0.1,0.1", "paint:0.12,0.2,0.4", "paint:0.6,0.5,0.2"]), 0.025, 0.025, 0.06, 4.6 + (n % 3) * 0.08, Y + 0.84, -9.7 + Math.floor(n / 3) * 0.08, { seg: 8 });
  k.sub(5.3, Y + 0.78, -12.6, -R, () => { k.box("iron", 0.36, 0.05, 0.16, 0, 0.025, 0); k.box("iron", 0.05, 0.24, 0.07, 0.13, 0.15, 0); k.box("iron", 0.3, 0.06, 0.06, 0, 0.27, 0); k.box("iron", 0.04, 0.16, 0.04, -0.13, 0.17, 0); wheel(k, 0.2, 0.25, 0, 0.09, { thick: 0.015 }); });
  for (const [z, c, w] of [[-8.0, REDS[0], 0.3], [-7.0, "cloth:0.5,0.4,0.16", 0.34], [-6.0, "cloth:0.13,0.18,0.3", 0.28]]) { const x = 7.2; k.cyl("wood_dark", 0.02, 0.02, 0.8, x, Y + 0.4, z, { seg: 6 }); for (const t of [0, 2.1, 4.2]) k.box("wood_dark", 0.4, 0.03, 0.04, x + Math.cos(t) * 0.18, Y + 0.03, z + Math.sin(t) * 0.18, { ry: -t }); k.lathe(c, [[w * 1.1, 0], [w * 0.7, 0.35], [w * 0.5, 0.62], [w * 0.66, 0.85], [w * 0.6, 1.05], [0.06, 1.16], [0.05, 1.22]], x, Y + 0.35, z, { seg: 14 }); k.ball("straw", 0.1, x, Y + 1.66, z, { sy: 1.2 }); }   // dummies in costume
  k.box("wood", 0.04, 1.4, 3.6, x1 - 0.05, 1.7, -14.6); for (let n = 0; n < 12; n++) { const z = -16.1 + (n % 6) * 0.6, y = 2.05 - Math.floor(n / 6) * 0.62, c = k.pick(["paint:0.7,0.62,0.45", "paint:0.55,0.12,0.1", "paint:0.25,0.35,0.3", "paint:0.68,0.5,0.15", "paint:0.2,0.18,0.2"]); k.ball(c, 0.15, x1 - 0.1, y, z, { sx: 0.45, sy: 1.25 }); for (const e of [-0.055, 0.055]) k.ball("darkness", 0.026, x1 - 0.165, y + 0.03, z + e, { seg: 6 }); k.box("darkness", 0.02, 0.02, 0.08, x1 - 0.165, y - 0.07, z); k.cyl(c, 0.03, 0.005, 0.09, x1 - 0.2, y - 0.01, z, { along: "x", seg: 6 }); if (n % 3 === 0) for (const e of [-0.08, 0.08]) k.cyl("paint:0.7,0.65,0.5", 0.025, 0.004, 0.16, x1 - 0.1, y + 0.24, z + e, { seg: 6 }); }
  // instruments
  k.sub(x1 - 0.1, Y, -10.2, -R, () => { k.box("wood_dark", 2.6, 0.06, 0.05, 0, 1.75, 0); for (const [x, s, m] of [[-0.9, 0.75, "oak"], [-0.35, 0.75, "wood"], [0.2, 1, "oak"]]) { k.tilt(x, 1.2, 0.1, 0.05, 0, 0, () => { k.cyl(m, 0.17 * s, 0.17 * s, 0.1, 0, -0.25 * s, 0, { along: "z", seg: 16 }); k.cyl(m, 0.13 * s, 0.13 * s, 0.1, 0, -0.02 * s, 0, { along: "z", seg: 16 }); k.box("oak_black", 0.045 * s, 0.6 * s, 0.03, 0, 0.32 * s, 0.03); k.cyl("darkness", 0.04 * s, 0.04 * s, 0.01, 0, -0.12 * s, 0.055, { along: "z", seg: 10 }); }); }
    k.cyl("wood", 0.33, 0.33, 0.5, 0.95, 0.32, 0.45, { seg: 18 }); k.cyl("paint:0.72,0.66,0.52", 0.33, 0.33, 0.015, 0.95, 0.58, 0.45, { seg: 18 }); k.cyl("brass", 0.05, 0.05, 0.02, 0.95, 1.55, 0.05, { along: "z" }); k.lathe("brass", [[0.02, 0], [0.025, 0.35], [0.05, 0.5], [0.13, 0.6]], 0.9, 1.0, 0.1, { seg: 14 }); });
  // painted cloths: the sea, a street with trees
  const flats = [["paint:0.16,0.3,0.42", "paint:0.55,0.6,0.62", "paint:0.1,0.2,0.3"], ["paint:0.6,0.45,0.25", "paint:0.25,0.35,0.16", "paint:0.45,0.3,0.2"]];
  flats.forEach(([sky, a, b], n) => k.tilt(10.6 - n * 0.35, Y + 1.32, 16.4 + n * 0.8, 0, -R, 0, () => k.tilt(0, 0, 0, -0.12, 0, 0, () => { k.box(sky, 3.4, 2.6, 0.04, 0, 0, 0, { solid: true }); if (n === 0) for (let q = 0; q < 9; q++) k.box(q % 2 ? a : b, 3.3, 0.07, 0.01, 0, -0.2 - q * 0.12, 0.026 + q * 0.001, { rz: k.between(-0.02, 0.02) }); else for (let q = 0; q < 4; q++) { k.box(b, 0.12, 1.3, 0.01, -1.2 + q * 0.8, -0.5, 0.027); k.ball(a, 0.42, -1.2 + q * 0.8, 0.4, 0.03, { sz: 0.06 }); } if (n === 0) k.cyl("paint:0.85,0.72,0.35", 0.24, 0.24, 0.01, 0.9, 0.7, 0.03, { along: "z", seg: 20 }); })));
  table(k, 6.4, 18.8, 1.8, 0.8, { y: Y }); for (let n = 0; n < 6; n++) jar(k, 5.7 + n * 0.26, Y + 0.78, 18.7, { fill: k.pick(["paint:0.5,0.1,0.08", "paint:0.12,0.25,0.45", "paint:0.65,0.55,0.12", "paint:0.2,0.35,0.15"]) }); k.cyl("glass", 0.24, 0.24, 0.02, 6.6, Y + 1.25, 19.15, { along: "z", seg: 20 }); for (const [x, z] of [[2.6, 17.5], [3.3, 18.2], [9.4, 14.3]]) barrel(k, x, z, { y: Y }); yield;
  // boxes over the hall: homes with red curtains
  const style = { d: 2.1, cloths: [...REDS, "cloth:0.5,0.44,0.3"], wood: "wood", light: 0.7, open: 0.5 };
  tier(k, { x0: 9.8, x1, z0: -18.6, z1: 13.4, y: 3.2, stairs: [{ z: -0.6, dir: -1 }], aprons: [[-16.6, -14.9]], homes: cells(-14.6, 13.2, 8, style) });
  tier(k, { x0: 9.9, x1, z0: -18.6, z1: 13.4, y: 5.95, base: 3.2, stairs: [{ z: -15.4, dir: 1, from: 3.2, w: 0.85 }], posts: false, homes: cells(-18.4, 13.2, 9, style) });
  for (const z of [-18, -9.6, -2, 6, 13]) k.box("wood_dark", 0.14, 5.0, 0.14, 9.88, 5.75, z, { solid: true }); for (let n = 0; n < 10; n++) k.cloth(k.pick(REDS), 2.9, 0.42, 9.75, 3.16, -17 + n * 3.25, { ry: R, wave: 0.05 });
  k.board("ОПЕРА\nперша вистава 6 січня 2033\nглядачів дванадцять, свічка одна", x1 - 0.04, 1.85, -4.2, { ry: -R, height: 0.15 }); k.read("opera", x1 - 0.3, 1.6, -4.2, 2);
  station(k, x1 - 0.02, -1.0, -R, { id: "opera", name: "Зеня", lamp: 2.9, person: ["Cloak", "idle", { coat: [0.42, 0.13, 0.12], hair: "red", look: 0.3 }] });
  k.person("Apron", "work_table", 6.1, Y, -11.6, R, { coat: [0.36, 0.2, 0.3], look: 0.6, hair: "brown" }); k.person("Porter", "look", 8.3, Y, 4.2, Math.PI, { coat: [0.16, 0.14, 0.16], look: 0.3, hair: "grey" }); k.person("Yurchyk", "reach_out", 9.4, Y, 17.0, -R, { coat: [0.35, 0.3, 0.2], look: 0.4 }); k.person("Apron", "idle", 10.3, 3.2, 4.6, R, { coat: [0.4, 0.3, 0.2], look: 0.8, free: true });
  lamps(k, room, [[2, -19, 3.5], [4, -12.6, 3.3], [4.6, -7, 3.4], [2, -1.6, 3.8], [6, 3.2, 3.9], [0, 5, 3.6], [6.4, 17.4, 3.4]]); lamps(k, room, [[2.4, 9.6, 4.5], [6.2, 9.6, 4.5]], { power: 17, range: 14 }); for (const z of [-12, -4, 5]) k.lamp(10.4, 5.8, z, { rope: 0.05, power: 6, range: 8 }); for (const z of [-10, 1, 10]) k.lamp(10.5, 8.5, z, { rope: 0.3, power: 7, range: 9 }); for (const z of [-15, 8]) k.lamp(11, 3.0, z, { rope: 0.05, power: 6, range: 8 }); yield;
  yield* operaDeep(k, room, about);
}

// ---- the Oak Ceiling: planks over the river, laid before there were vaults ----

export function* dubovaStelia(k, room) {
  const { L, x0, x1, spring } = room;
  k.shell(); k.text("ДУБОВА СТЕЛЯ", x1 - 0.03, 2.2, -11.6, { ry: -R, height: 0.36 });
  // the planks and the beams under them
  for (let z = -L + 0.12; z < L; z += 0.3) { if (k.chance(0.04) && Math.abs(z) < L - 3) continue; const cut = k.chance(0.12) ? k.between(1, 4) : 0; k.box("oak_black", x0 + x1 - cut, 0.09, 0.285, (x1 - x0 + cut) / 2, spring - 0.06 - k.between(0, 0.03), z, { rx: k.between(-0.015, 0.015) }); }
  for (let z = -L + 1; z < L; z += 2.5) { k.box("oak_black", x0 + x1, 0.4, 0.36, (x1 - x0) / 2, spring - 0.34, z); for (const [x, e] of [[x1 - 0.2, -1], [-x0 + 0.2, 1]]) { k.box("oak_black", 0.28, spring + (e > 0 ? 1.4 : -0.6), 0.28, x, (spring - 0.5 + (e > 0 ? -1.45 : Y)) / 2, z, { solid: true }); k.box("oak_black", 0.18, 1.5, 0.18, x + e * 0.5, spring - 0.95, z, { rz: e * 0.8 }); } }
  for (let z = -L + 0.5; z < L; z += 1.7) k.box("oak_black", 0.3, 2.0, 0.24, room.edge - 0.12, -0.6, z);
  for (let n = 0; n < 40; n++) k.cyl("zone_7_calcite", 0.02, 0.003, k.between(0.08, 0.3), k.between(-x0 + 0.5, x1 - 0.5), spring - 0.2, k.between(-L, L), { seg: 5, rx: Math.PI }); yield;
  // those who come from Pereviz for the oak: a saw pit, what they have cut, their loft
  k.sub(4.6, Y, 3.0, 0, () => { for (const z of [-1.6, 1.6]) { for (const e of [-0.5, 0.5]) k.box("wood_dark", 0.1, 1.1, 0.1, e, 0.5, z, { rz: e * 0.4 }); k.box("wood_dark", 1.3, 0.12, 0.12, 0, 0.98, z); } k.box("oak_black", 0.42, 0.34, 4.6, 0, 1.2, 0); k.box("oak", 0.4, 0.32, 0.015, 0, 1.2, 2.31); k.box("small_things_steel", 0.16, 1.5, 0.01, 0, 1.25, 0.8, { rx: 0 }); for (const y of [0.45, 2.05]) k.box("wood", 0.5, 0.05, 0.05, 0, y, 0.8); heap(k, "sand", 0, 0.8, 0.7, 0.16, { solid: false }); k.sub(0, 0.9, 0, 0, () => k.ground.solid(k.m, 0.7, 1.4, 4.6)); });
  stack(k, 6.6, -3.0, 3.6, 9, { ry: R, m: "oak_black", y: Y }); stack(k, 6.6, -7.4, 3.4, 5, { ry: R, m: "oak", y: Y, w: 0.7 }); k.text("ПЕРЕВІЗ\n40 дощок", x1 - 0.33, 1.6, -3, { ry: -R, height: 0.16, hand: true });
  tier(k, { x0: 5.1, x1, z0: 5.4, z1: L - 0.3, y: 2.75, m: "oak_black", under: "oak_black", stairs: [{ z: 9.0, dir: -1 }], homes: [], ends: [true, false] });
  for (const z of [7, 9.4, 11.8]) bed(k, x1 - 0.55, z, { ry: R, y: 2.75 }); table(k, 6.0, 13.2, 0.8, 0.7, { y: 2.75, h: 0.6, m: "oak" }); bottle(k, 6.0, 3.35, 13.2, {}); cup(k, 6.2, 3.35, 13.1); k.lantern(5.9, 3.35, 13.4, { dead: true });
  k.board("цю стелю клали теслі\nв р. Б. 1778\nне рубати над водою\n— Катря В.", x1 - 0.05, 1.75, -9.6, { ry: -R, height: 0.14, m: "oak", hand: true }); k.read("dubova_stelia", x1 - 0.3, 1.6, -9.6, 2);
  k.lantern(6.6, 1.1, -3, { power: 5, range: 9 }); k.lamp(3.2, spring - 0.5, -8, { rope: 0.5, power: 7, range: 11 }); k.lamp(3.2, spring - 0.5, 8, { rope: 0.5, power: 5, range: 11 }); k.lamp(-1.5, spring - 0.5, 0, { rope: 0.5, dead: true });
  k.sound("ambience_creak_", 2, 4, 0, 0.4, 18, [5, 14]);
}

// ---- the Brewery ----

export function* brovarnia(k, room, about) {
  const { L, x1 } = room, py = 3.4;
  k.shell(); sign(k, room, "БРОВАРНЯ", -21, 2.45, 0.5); k.text("ЗАХОДЬ, ЯК УЖЕ ПРИЙШОВ", x1 - 0.03, 1.9, -21, { ry: -R, height: 0.14, hand: true });
  // crusts and mushrooms, ground and steeped
  for (const [x, z] of [[9.8, -17.6], [10.6, -17], [9.9, -16.4], [11.3, -17.8]]) sack(k, x, Y, z); for (const [x, z] of [[8.2, -20.6], [8.2, -19.8]]) { crate(k, x, Y, z, { w: 0.8, h: 0.5 }); for (let n = 0; n < 12; n++) k.box("paint:0.42,0.27,0.13", 0.12, 0.06, 0.09, x + k.between(-0.3, 0.3), Y + 0.45, z + k.between(-0.13, 0.13), { ry: k.rnd() * 3, rz: k.rnd() }); }
  k.text("СУХАРІ", 7.78, Y + 0.28, -20.2, { ry: -R, height: 0.14, colour: "#241b13" });
  vat(k, 5.2, -17.4, 1.15, 1.35, { y: Y, m: "wood", fill: "paint:0.36,0.25,0.13", hoops: 3 }); const stir = k.part(5.2, Y + 1.7, -17.4, () => { k.cyl("wood_dark", 0.05, 0.05, 1.6, 0, 0, 0, { seg: 8 }); for (let n = 0; n < 4; n++) k.box("wood", 1.9, 0.09, 0.04, 0, -0.5 - n * 0.02, 0, { ry: n * 0.785 }); k.box("wood", 1.5, 0.06, 0.06, 0, 0.75, 0); }); k.update((dt) => { stir.rotation.y += dt * 0.7; }); for (const e of [-1.35, 1.35]) k.box("wood_dark", 0.12, 2.6, 0.12, 5.2 + e, Y + 1.3, -17.4, { solid: true }); k.box("wood_dark", 2.8, 0.14, 0.16, 5.2, Y + 2.62, -17.4);
  // three kettles of copper over the fire
  for (const [n, z] of [[0, -12.6], [1, -9.4], [2, -6.2]]) { kettle(k, 7.4, z, 0.95, { y: Y, ry: -R, lit: n !== 1, pipe: 0 }); pipe(k, [[7.4, Y + 2.05, z], [7.4, Y + 2.55, z], [8.6, Y + 2.55, z]], 0.08, "copper"); } pipe(k, [[8.6, Y + 2.55, -12.6], [8.6, Y + 2.55, -4.0], [8.6, Y + 1.2, -4.0]], 0.08, "copper"); heap(k, "charcoal", 9.9, -8, 0.6, 0.4, { y: Y }); stack(k, 9.9, -11.4, 1.6, 7, { ry: R, m: "rotten", y: Y, w: 0.7 }); yield;
  // the cooling trough: long, shallow, of copper
  k.sub(7.4, Y, -1.4, 0, () => { for (const [w, d, x, z] of [[0.05, 4.6, -0.75, 0], [0.05, 4.6, 0.75, 0], [1.5, 0.05, 0, -2.3], [1.5, 0.05, 0, 2.3]]) k.box("copper", w, 0.3, d, x, 0.85, z); k.box("copper", 1.5, 0.04, 4.6, 0, 0.72, 0); k.water(-0.72, 0.72, -2.27, 2.27, 0.92, { colour: 0x4a2608, speed: 0.3, bed: null }); for (const x of [-0.6, 0.6]) for (const z of [-2, 0, 2]) k.box("wood_dark", 0.1, 0.72, 0.1, x, 0.36, z); k.sub(0, 0.5, 0, 0, () => k.ground.solid(k.m, 1.5, 1, 4.6)); });
  // where it ferments, under a skin of foam
  for (const z of [2.8, 5.2]) for (const x of [6.4, 8.6]) { vat(k, x, z, 0.92, 1.5, { y: Y, fill: "paint:0.68,0.6,0.42", at: 0.93, hoops: 4 }); for (let n = 0; n < 16; n++) k.ball("paint:0.74,0.68,0.52", k.between(0.04, 0.13), x + k.between(-0.6, 0.6), Y + 1.42, z + k.between(-0.6, 0.6), { sy: 0.4, seg: 7 }); } k.sound("ambience_gurgle_", 7.5, 1, 4, 0.35, 12, [2, 6]);
  // the shop of the cooper
  k.sub(4.2, Y, 9.4, 0, () => { for (let n = 0; n < 14; n++) { const a = n / 22 * 6.283; k.box("oak", 0.1, 0.95, 0.03, Math.cos(a) * 0.36, 0.48, Math.sin(a) * 0.36, { ry: -a + R, rx: 0.06 }); } for (const h of [0.15, 0.8]) k.cyl("rust", 0.39, 0.39, 0.04, 0, h, 0, { open: true, seg: 22 }); k.ground.solid(k.m, 0.8, 1.6, 0.8); });
  table(k, 5.4, 11.2, 0.6, 2.2, { y: Y, m: "oak" }); for (let n = 0; n < 5; n++) k.box("oak", 0.1, 0.02, 0.9, 5.4 + k.between(-0.15, 0.15), Y + 0.79 + n * 0.01, 11.0 + k.between(-0.3, 0.3), { ry: k.between(-0.15, 0.15) }); for (let n = 0; n < 6; n++) k.cyl("rust", 0.3 - n * 0.01, 0.3 - n * 0.01, 0.035, 3.1, Y + 0.03 + n * 0.04, 10.8, { open: true, seg: 20 }); k.sub(6.9, Y, 11.4, R, () => { for (let r = 0; r < 6; r++) for (let n = 0; n < 6; n++) k.box("oak", 0.95, 0.03, 0.1, (r % 2) * 0.05, 0.03 + r * 0.045, -0.35 + n * 0.13); }); k.text("НЕ СТУКАТИ\nПО БОЧКАХ!", x1 - 0.03, 1.95, 9.8, { ry: -R, height: 0.2, hand: true }); k.sub(x1 - 0.04, 1.95, 12.2, -R, () => tools(k, 0, 0, 0, 1.6, { kinds: ["hammer", "axe", "saw", "chisel"] })); yield;
  // the tap room: whoever comes sits here
  k.sub(4.8, Y, 17.2, 0, () => { for (const [x, z] of [[0, -1.6], [0, 1.6], [3.2, -1.6], [3.2, 1.6]]) { table(k, x, z, 1.8, 0.85); bench(k, x, z - 0.75, 1.7); bench(k, x, z + 0.75, 1.7); for (let n = 0; n < 4; n++) k.cyl("wood", 0.05, 0.055, 0.13, x + k.between(-0.7, 0.7), 0.845, z + k.between(-0.25, 0.25), { seg: 10 }); k.candle(x, 0.78, z, { light: x === 0 }); } });
  table(k, 11.2, 17.2, 0.7, 4.0, { y: Y, h: 1.05, m: "oak" }); for (const z of [16.0, 17.2, 18.4]) { k.sub(12.4, Y + 0.85, z, 0, () => { barrel(k, 0, 0, { lying: true, ry: R, s: 1.0, solid: false }); k.cyl("brass", 0.02, 0.02, 0.16, -0.5, 0.1, 0, { along: "x", seg: 7 }); }); k.box("wood_dark", 0.9, 0.12, 0.7, 12.4, Y + 0.78, z); k.box("wood_dark", 0.7, 0.75, 0.1, 12.4, Y + 0.36, z); } for (let n = 0; n < 8; n++) k.cyl("wood", 0.05, 0.055, 0.13, 11.1, Y + 1.115, 15.6 + n * 0.42, { seg: 10 }); k.text("СЬОГОДНІ В БОРГ НЕ НАЛИВАЄМО\nВЧОРА ТЕЖ", x1 - 0.03, 2.35, 17.2, { ry: -R, height: 0.15, hand: true });
  // the cellar: rows of barrels in the cool
  k.sub(x1, 0, 6.4, R, () => {
    plan(k, [{ x0: -3.2, x1: 3.2, z0: 0.3, z1: 11, h: 1.6, arch: 1.5 }], [{ x: 0, z: 0.15, along: "x", w: 1.3, h: 2.1 }, { x: 1.2, z: 11.15, along: "x", w: 1.1, h: 1.9 }], { wall: "brick_wall", floor: "stone" });
    for (const x of [-2.35, 2.35]) for (let n = 0; n < 7; n++) { const z = 1.5 + n * 1.35; barrel(k, x, z, { y: Y + 0.12, lying: true, ry: R, s: 1.25 }); if (n % 3 !== 1) barrel(k, x, z + 0.4, { y: Y + 0.98, lying: true, ry: R, s: 1.0, solid: false }); } for (const x of [-2.75, -1.95, 1.95, 2.75]) k.box("wood_dark", 0.12, 0.12, 10, x, Y + 0.06, 5.8);
    k.text("НОВОРІЧНА\nне чіпати — Г.", -1.6, Y + 0.7, 6.95, { ry: R, height: 0.12, hand: true }); k.lantern(0.0, Y, 10.4, { power: 5, range: 9 }); k.lamp(0, Y + 3.0, 4.2, { rope: 0.5, power: 6, range: 9 });
  });
  for (const z of [-15, -4.4, 7.6, 14]) { k.box("brick_wall", 0.8, 6.4, 0.8, 3.0, Y + 3.2, z, { solid: true }); k.box("stone", 0.95, 0.25, 0.95, 3.0, Y + 0.12, z); k.box("stone", 1.0, 0.2, 1.0, 3.0, Y + 6.4, z); } yield;
  const style = { d: 2.05, cloths: ["cloth:0.5,0.38,0.2", "cloth:0.36,0.2,0.12", "cloth:0.44,0.4,0.28", "cloth:0.3,0.26,0.16"], wood: "wood", light: 0.7 };
  tier(k, { x0: 9.7, x1, z0: -16.4, z1: 13.8, y: py, stairs: [{ z: 9.8, dir: -1 }], aprons: [[-14.4, -12.6]], homes: cells(-12.2, 13.6, 7, style) });
  tier(k, { x0: 9.9, x1, z0: -16.4, z1: 13.8, y: 6.15, base: py, stairs: [{ z: -13.2, dir: 1, from: py, w: 0.85 }], posts: false, homes: cells(-16.2, 13.6, 8, style) }); for (const z of [-16, -8, 0, 8, 13.4]) k.box("wood_dark", 0.14, 5.0, 0.14, 9.8, 5.95, z, { solid: true }); washing(k, 9.5, 5.6, -12.4, 9.5, -7, { n: 6 });
  k.board("БРОВАРНЯ\nварить з 2036\nперший казан — з міської лазні", x1 - 0.04, 1.85, -14.4, { ry: -R, height: 0.15, m: "oak" }); k.read("brovarnia", x1 - 0.3, 1.6, -14.4, 2);
  station(k, x1 - 0.02, 0.8, -R, { id: "brovarnia", name: "Тадзьо", m: "oak", person: ["Porter", "idle", { coat: [0.42, 0.3, 0.14], hair: "brown", look: 0.5, size: 1.03 }] });
  k.person("Apron", "work_table", 5.9, Y, -12.4, -R, { coat: [0.45, 0.28, 0.2], look: 0.3, hair: "brown" }); k.person("Greatcoat", "work_low", 4.9, Y, 9.2, R, { coat: [0.3, 0.22, 0.14], look: 0.6, hair: "dark" }); k.person("Ostap", "sit", 4.6, Y, 14.85, Math.PI, { coat: [0.2, 0.2, 0.22], hair: "grey", look: 0.4 }); k.person("Porter", "eat", 5.2, Y, 16.35, 0, { coat: [0.3, 0.16, 0.12], look: 0.15, hair: "fair" }); k.person("Cloak", "sit", 8.2, Y, 18.05, Math.PI, { coat: [0.24, 0.3, 0.2], look: 0.8 }); k.person("Sych", "sit", 7.6, Y, 19.55, 0, { coat: [0.2, 0.16, 0.12], look: 0.5, hair: "grey" }); k.person("Apron", "trade", 11.9, Y, 16.6, R, { coat: [0.48, 0.36, 0.2], look: 0.9, hair: "red" });
  lamps(k, room, [[3.6, -20, 3.4], [4.6, -13, 3.6], [4.6, -7, 3.6], [4.4, 0, 3.4], [4, 6, 3.4], [4.6, 12.6, 3.4], [6.4, 17.2, 3.2]]); for (const z of [-10, -2, 6]) k.lamp(10.2, 6.0, z, { rope: 0.05, power: 6, range: 8 }); for (const z of [-11, -1, 9]) k.lamp(10.5, 8.7, z, { rope: 0.2, power: 7, range: 9 }); for (const z of [-15.6, 3.6]) k.lamp(11, 3.2, z, { rope: 0.05, power: 6, range: 8 }); yield;
  yield* brovarniaDeep(k, room, about);
}
