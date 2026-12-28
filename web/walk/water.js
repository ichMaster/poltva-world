// Where pipes meet and where the water was held back: collectors and sluices on the way between the settlements. Nobody
// keeps them. One gate can still be turned by hand; it moves the water of its own basin and not the river.

import { boil, foam, force, mist, spray, stream, thunder } from "./cascade.js";
import { BED_Y, PATH_Y } from "./river.js";
import { boat, climb, R, shaft, skyMaterial } from "./parts.js";
import { barrel, bed, bench, bottle, bucket, chain, crate, gauge, heap, pipe, plank, post, stool, table, tools, wheel } from "./things.js";

const Y = PATH_Y, V2 = (a, n) => Array.from({ length: n }, (_, i) => a + i);
/** The end of a pipe in the far wall, and what comes out of it. */
function mouth(k, room, y, z, r, level, { dry = false, m = "zone_1_slabs", drip = false, much = 1 } = {}) {
  let out = 0; k.sub(-room.x0, y, z, R, () => { k.cyl(m, r + 0.16, r + 0.16, 0.24, 0, 0, 0, { along: "z", seg: 26 }); k.cyl("darkness", r, r, 0.25, 0, 0, 0.004, { along: "z", seg: 26 }); if (dry) return; if (drip) k.fall(0.12, -r * 0.45, level - y, 0, 0.14, { out: 0.1 }); else out = stream(k, 0, -r * 0.3, 0.08, 0, { w: r * 1.8, h: r * 1.1 * much, v: 1.3 + r * 1.7 * much, to: level - y - 0.25, e: 2.8, spread: 0.35, lumps: 0.14, around: 18 }); });
  if (out) { const x = -room.x0 + 0.1 + out; boil(k, x, level, z, r * 1.7, r * 1.8, r * 0.55 * much); spray(k, x, level + 0.15, z, { n: 90 * r | 0, wide: r * 0.6, deep: r * 0.7, up: 2 + r * 1.6 * much, out: 1.2 }); }
}
const plate = (k, room, words, z, y, height = 0.2) => { const n = words.split("\n").length; k.box("paint:0.12,0.2,0.32", 0.02, n * height * 1.35 + 0.08, Math.max(...words.split("\n").map((l) => l.length)) * height * 0.52 + 0.16, room.x1 - 0.02, y, z); k.text(words, room.x1 - 0.035, y, z, { ry: -R, height, colour: "#d8d6c6", worn: 0.5 }); };
const chalk = (k, room, words, z, y, height = 0.13, o = {}) => k.text(words, room.x1 - 0.03, y, z, { ry: -R, height, hand: true, ...o });

// ---- five pipes ----
export function* kolektor_piat(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell();
  [[5.2, -5.6, 0.62], [2.0, -3.0, 0.95], [3.7, 0.2, 0.8], [1.6, 3.4, 0.7], [4.9, 5.8, 0.55]].forEach(([y, z, r], n) => { mouth(k, room, y, z, r, low, { dry: n === 4, much: force(about), m: n % 2 ? "zone_1_slabs" : "rust" }); k.text(String(n + 1), -x0 + 0.03, y + r + 0.42, z, { ry: R, height: 0.36, colour: "#cfcab4" }); });
  // an iron gallery along the pipes, with a ladder from the path
  k.box("rust", 0.9, 0.05, 2 * L - 1, x1 - 0.5, 3.1, 0); k.floor(x1 - 0.9, x1 - 0.1, -L + 0.8, L - 0.8, 3.13); k.rail(x1 - 0.95, -L + 0.6, x1 - 0.95, L - 2.2, 3.13, { m: "rust", iron: true }); k.ladder(x1 - 1.35, L - 2.2, Y, 3.13, { iron: true }); k.floor(x1 - 1.7, x1 - 0.6, L - 1.9, L - 1.1, 3.13); k.box("rust", 1.2, 0.05, 1.1, x1 - 1.4, 3.1, L - 1.55);
  for (let z = -L + 1; z < L; z += 2.4) k.box("rust", 0.9, 0.06, 0.06, x1 - 0.45, 2.85, z, { rz: 0.5 });
  table(k, x1 - 0.5, -2.4, 0.6, 1.2, { y: Y }); k.box("paper", 0.24, 0.02, 0.32, x1 - 0.5, Y + 0.79, -2.4, { ry: 0.3 }); k.read("kolektor_piat", x1 - 0.7, 1.2, -2.4); plate(k, room, "КОЛЕКТОР 5\nСКЛАВ «СХІД»", -5, 2.0, 0.24);
  shaft(k, room, 0.5, 0, about.day, { w: 1.6, power: 1.2 }); foam(k, room, about, -4, { long: 45, dense: 0.95, speed: 1.2 }); mist(k, -x0 + 2.4, low + 0.6, -0.5, { n: 18, wide: 1, deep: 4.5, up: 0.4, vx: 0.3, strength: 0.09 }); k.current(-x0, 1, -L, L, 0.3, 1.0);
  thunder(k, -x0 + 1.5, 0.8, -1, { roar: 0.5, spray: 0.6, about }); k.sound("ambience_rush", -x0 + 1, 1, 0, 2.2, 45); k.sound("ambience_gurgle_", -x0, 1, 3, 1.2, 20, [5, 14]); k.light(-x0 + 3, 4.4, 0, 9, 14, 0xa9c4c8, false); yield;
}

// ---- stop logs of oak ----
export function* shandory(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell();
  for (const z of [-2.2, 2.2]) {
    for (const x of [-x0 + 0.35, -1.2, 0.75]) { k.box("oak_black", 0.36, 4.4, 0.42, x, 0.75, z); k.box("darkness", 0.1, 3.8, 0.14, x + (x < -2 ? 0.17 : -0.17), 0.75, z); } k.box("oak_black", x0 + 1.4, 0.4, 0.46, (-x0 + 1.1) / 2, 3.1, z);
    for (let n = 0; n < (z < 0 ? 4 : 7); n++) k.box("oak_black", x0 - 1.7, 0.27, 0.2, (-x0 - 0.9) / 2, BED_Y + 0.2 + n * 0.28, z, { rz: z > 0 && n === 6 ? 0.07 : 0 }); if (z < 0) k.fall(x0 - 1.9, BED_Y + 1.25, low - 0.15, (-x0 - 0.9) / 2, z + 0.14, { out: 0.18 });
    k.cyl("oak", 0.16, 0.16, x0 - 0.6, (-x0 + 0.3) / 2, 2.6, z, { along: "x", seg: 14 }); for (const x of [-3.6, -2.0]) chain(k, x, z < 0 ? 0.4 : 1.2, 2.5, z);
  }
  k.deck(-x0 + 0.15, 1.6, -0.8, 0.8, Y + 0.05, { m: "oak", under: "oak_black", across: "z" }); for (const z of [-0.75, 0.75]) k.rail(-x0 + 0.3, z, 0.9, z, Y + 0.05, { m: "oak_black" }); wheel(k, -x0 + 0.75, 1.5, 0, 0.55, { m: "oak", along: "x", spokes: 6, thick: 0.05 });
  for (let r = 0; r < 4; r++) for (let n = 0; n < 4 - r; n++) k.box("oak_black", 0.27, 0.25, 3.4, x1 - 0.35 - n * 0.3 - r * 0.14, Y + 0.13 + r * 0.26, 4.2, { solid: r < 3 }); k.box("iron", 0.03, 1.3, 0.03, x1 - 0.3, Y + 0.6, 1.5, { rx: 0.15 });
  k.text("Р О К   Б О Ж И Й   1 8 9 1", -1.7, 3.12, -1.96, { height: 0.2, colour: "#b8a67c" }); chalk(k, room, "колода 8 зайва.\nхто приніс?", 4.2, 1.9, 0.15); k.read("shandory", x1 - 0.8, 1.0, 2.9, 1.8); k.sound("ambience_rush", -3, 0, -2, 0.5, 18); k.sound("ambience_creak_", -2, 2, 2, 0.35, 14, [6, 15]);
  shaft(k, room, 1.4, -4.6, about.day, { w: 1.1 }); k.light(-1.5, 2.6, 0, 5, 9, 0xd8c8a0, false); yield;
}

// ---- a round well of light ----
export function* svitlyi_kolodiaz(k, room, about) {
  const { x0, x1, L, spring } = room, c = [-3.2, 0], q = 3.4; k.shell();
  // a flat ceiling with a round hole in it, and over the hole rings of brick up to the sky
  k.sheet("yellow_brick", [[-x0, -L], [x1, -L], [x1, L], [-x0, L]], [V2(0, 28).map((n) => { const a = n / 28 * Math.PI * 2; return [c[0] + Math.cos(a) * q * 0.61, c[1] + Math.sin(a) * q * 0.61]; })], (u, v) => [u, spring, v], [0, -1, 0]);
  const rows = []; for (let r = 0; r <= 8; r++) { const y = spring - 0.05 + r * 1.2; rows.push(V2(0, 25).map((n) => { const a = -n / 24 * Math.PI * 2; return [c[0] + Math.cos(a) * q * 0.62, y, c[1] + Math.sin(a) * q * 0.62, n / 24 * 13, y]; })); } k.strip("yellow_brick", rows); k.strip("yellow_brick", rows, { flip: true });
  for (let n = 0; n < 28; n++) { const a = n / 28 * Math.PI * 2; k.box("zone_1_slabs", 0.5, 0.5, 0.42, c[0] + Math.cos(a) * q * 0.66, spring - 0.12, c[1] + Math.sin(a) * q * 0.66, { ry: -a }); } k.cyl(skyMaterial([0.5, 0.58, 0.66].map((v) => v * (0.35 + about.day * 1.9))), q * 0.62, q * 0.62, 0.05, c[0], 14.2, c[1], { seg: 28 }); for (let n = 0; n < 5; n++) k.box("rust", q * 1.2, 0.07, 0.07, c[0], 13.9, c[1] - 1.6 + n * 0.8);
  k.halo(c[0], 6.2, c[1], 7, 0.12 + about.day * 0.2, 0xb4cbe0); k.halo(c[0], 2.4, c[1], 5, 0.06 + about.day * 0.12, 0xb4cbe0); k.light(c[0], 5.2, c[1], 18 + about.day * 50, 22, 0xb4c8da, false);
  // under it an island of what came down in sixty years, and what grew there
  k.cyl("silt", 1.5, 2.3, 1.35, c[0], BED_Y + 0.75, c[1], { seg: 18 }); heap(k, "compost", c[0], c[1], 1.5, 0.35, { y: BED_Y + 1.4, solid: false }); for (let n = 0; n < 60; n++) { const a = k.rnd() * 7, r = k.between(0.1, 1.5); k.box("moss", 0.05, k.between(0.3, 0.9), 0.02, c[0] + Math.cos(a) * r, 0.25, c[1] + Math.sin(a) * r, { rx: k.between(-0.35, 0.35), rz: k.between(-0.35, 0.35), ry: a }); }
  k.sub(c[0], 0.1, c[1], 0.3, () => { k.cyl("wood_dark", 0.05, 0.1, 2.6, 0, 1.3, 0, { seg: 8, rz: 0.06 }); for (let n = 0; n < 60; n++) { const a = n * 2.4, y = k.between(1.4, 3.1), r = k.between(0.2, 0.9) * (3.4 - y) * 0.6; k.ball("moss", k.between(0.14, 0.3), Math.cos(a) * r, y, Math.sin(a) * r, { sy: 0.8, seg: 7 }); } });
  for (let n = 0; n < 9; n++) k.ball(["paint:0.6,0.1,0.08", "paint:0.55,0.3,0.1"][n % 2], 0.045, c[0] + k.between(-0.7, 0.7), k.between(1.5, 2.6), c[1] + k.between(-0.7, 0.7), { seg: 7 });
  bench(k, x1 - 0.5, 0, 2.4, { y: Y, ry: R }); k.text("ТУТ ВИДНО, ЯКА ПОГОДА", x1 - 0.03, 2.1, 0, { ry: -R, height: 0.24, hand: true }); chalk(k, room, "яблуня. ніхто не садив", -3.4, 1.6, 0.15); k.read("svitlyi_kolodiaz", x1 - 0.8, 1.0, 1.7); bucket(k, x1 - 0.5, Y, 2.6, {}); if (about.rain) k.sound("ambience_rain", c[0], 2, 0, 0.8, 20); k.sound("ambience_wind", c[0], 6, 0, 0.35, 18); yield;
}

// ---- the gate that still turns ----
const gates = new Map();
export function* zasuvka(k, room, about) {
  const { x0, x1, L } = room, low = about.level, dam = -4.3, bottom = 0.06, full = 1.22, top = 1.38; k.shell(); const s = gates.get(room.id) ?? { open: 0, want: 0, water: full }; gates.set(room.id, s);
  // the wall of the basin, and the slot of the gate
  for (const [a, b] of [[-L, -0.95], [0.95, L]]) k.box("zone_1_slabs", 0.6, top - BED_Y - 0.06, b - a, dam, (top + BED_Y) / 2 - 0.03, (a + b) / 2); k.box("zone_1_slabs", 0.6, bottom - BED_Y + 0.05, 1.9, dam, (bottom + BED_Y) / 2, 0); k.box("silt", x0 + dam - 0.25, 0.1, 2 * L, (-x0 + dam - 0.3) / 2, bottom - 0.05, 0);
  for (const e of [-0.95, 0.95]) k.box("iron", 0.3, 3.3, 0.14, dam, 1.6, e); k.box("iron", 0.3, 0.2, 2.1, dam, 3.3, 0); k.cyl("small_things_steel", 0.05, 0.05, 1.8, dam, 2.7, 0, { seg: 8 });
  const leaf = k.part(dam, 0.62, 0, () => { k.box("rust", 0.08, 1.25, 1.75, 0, 0, 0); for (const v of [-0.45, 0, 0.45]) k.box("iron", 0.16, 0.08, 1.75, 0, v, 0); k.cyl("small_things_steel", 0.04, 0.04, 2.0, 0, 1.4, 0, { seg: 8 }); }), hand = k.part(dam + 0.35, top + 1.0, -1.5, () => { wheel(k, 0, 0, 0, 0.42, { m: "iron", spokes: 6, thick: 0.045 }); k.cyl("iron", 0.03, 0.03, 0.18, 0.1, 0.36, 0, { along: "x", seg: 8 }); });
  k.box("iron", 0.16, 1.0, 0.16, dam, top + 0.5, -1.5); k.box("iron", 0.3, 0.3, 0.34, dam, top + 1.0, -1.5); k.cyl("iron", 0.04, 0.04, 1.5, dam, top + 1.05, -0.8, { along: "z", seg: 8 }); 
  const basin = k.water(-x0, dam - 0.28, -L, L, s.water, { colour: 0x16211f, speed: 0.15, bed: bottom }), spill = k.fall(1.7, bottom + 0.35, low, dam + 0.34, 0, { ry: R, out: 0.32 });
  // up from the path, across, and along the wall
  climb(k, 2.0, -5.0, 1, Y, top + 0.04, { w: 1.0 }); k.deck(1.35, 2.65, -4.1, -2.2, top + 0.04, { m: "wood", inset: 0.06 }); k.deck(dam - 0.55, 1.6, -3.4, -2.2, top + 0.04, { m: "wood", across: "z", inset: 0.06 }); k.deck(dam - 0.6, dam + 0.75, -3.4, 4.2, top + 0.04, { m: "wood", inset: 0.06 });
  k.rail(dam + 0.7, -3.4, 1.5, -3.4, top + 0.04); k.rail(dam + 0.75, -2.2, 1.4, -2.2, top + 0.04); k.rail(dam - 0.55, -3.3, dam - 0.55, 4.1, top + 0.04, { iron: true, m: "rust" }); k.rail(2.62, -4.0, 2.62, -2.25, top + 0.04); for (const [x, z] of [[1.45, -2.4], [2.55, -2.4], [-1.4, -2.8]]) k.cyl("wood_dark", 0.08, 0.09, top - BED_Y, x, (top + BED_Y) / 2 - 0.05, z, { seg: 8 });
  // what stands on the bottom
  bed(k, -9.2, -1.5, { ry: 0.05, y: bottom, cloth: "cloth:0.42,0.44,0.4", solid: false }); table(k, -7.9, -2.6, 0.5, 0.45, { h: 0.6, m: "oak_black", legs: "oak_black", y: bottom, solid: false }); k.sub(-7.9, bottom + 0.6, -2.6, 0, () => { k.cyl("brass", 0.07, 0.09, 0.03, 0, 0.02, 0); k.cyl("brass", 0.02, 0.02, 0.3, 0, 0.17, 0); k.cyl("cloth:0.5,0.42,0.26", 0.17, 0.08, 0.17, 0, 0.38, 0, { open: true, seg: 14 }); });
  k.box("oak_black", 1.1, 1.0, 0.5, -10.6, bottom + 0.5, 1.7, { ry: R }); k.box("darkness", 0.02, 0.86, 0.03, -10.33, bottom + 0.5, 1.7); for (const e of [-0.09, 0.09]) k.box("darkness", 0.09, 0.09, 0.26, -8.0 + e, bottom + 0.05, -0.7, { ry: 0.1 }); k.box("cloth:0.36,0.16,0.12", 2.2, 0.012, 1.5, -8.3, bottom + 0.012, 0.6, { ry: 0.05 }); stool(k, -7.0, 1.6, { y: bottom });
  k.act(() => (s.want ? "крутити назад: опустити засув" : "крутити колесо: підняти засув"), dam + 0.35, top + 1, -1.5, ({ sound }) => { s.want = s.want ? 0 : 1; s.said = 0; sound?.play("ambience_chain_", 0.6, 0, 0.8); }, 1.5);
  k.update((dt, t, state) => {
    const was = s.open; s.open += Math.sign(s.want - s.open) * Math.min(Math.abs(s.want - s.open), dt * 0.09); hand.rotation.x += (s.open - was) * 26;
    s.water += s.open > 0.05 ? -Math.min(dt * 0.055 * s.open, s.water - Math.max(bottom - 0.02, low + 0.02)) : Math.min(dt * 0.03, full - s.water); leaf.position.y = 0.62 + s.open * 1.1; basin.position.y = s.water; spill.visible = s.open > 0.05 && s.water > bottom + 0.03; spill.scale.x = 0.55 + s.open * 0.45;
  });
  plate(k, room, "ЗАСУВ № 12\nНЕ ВІДЧИНЯТИ БЕЗ ДОЗВОЛУ", 3.6, 2.2, 0.2); chalk(k, room, "дозволу спитати ні в кого", 3.6, 1.6, 0.15); k.read("zasuvka", x1 - 0.5, 1.3, 3.6, 2); gauge(k, dam + 0.2, top + 1.35, -1.5, { ry: R, r: 0.12, hand: 1.3 });
  shaft(k, room, -7.6, 0.5, about.day, { w: 1.8, power: 1.6 }); k.light(-8.2, 3.6, -1, 9, 11, 0xc8d4d8, false); k.lamp(2, room.spring + room.rise * 0.86, -7.4, { rope: 1.5 }); k.sound("ambience_rush", dam, 0.3, 0, 0.35, 16); yield;
}

// ---- the throat: a shaft into which the water goes, and nobody has heard it arrive ----
export function* horlo(k, room, about) {
  const { x1, L } = room; k.shell(); plate(k, room, "ГОРЛО", -4.6, 2.6, 0.5); chalk(k, room, "камінь: лічив до 19.\nплюскоту не було", 4.4, 1.7, 0.16);
  k.sub(x1, 0, 0, R, () => {
    const w = 3.6, z0 = 0.3, z1 = 7.7, h0 = 2.1, h1 = 5.9, half = 1.9;
    // walls above and below the floor
    for (const [a, b, c, d, y0, y1] of [[-w, w, z1, z1 + 0.3, -14, 6.5], [-w - 0.3, -w, z0, z1, 0, 6.5], [w, w + 0.3, z0, z1, 0, 6.5], [-w, -1.0, z0 - 0.28, z0, 0, 6.5], [1.0, w, z0 - 0.28, z0, 0, 6.5], [-1.0, 1.0, z0 - 0.28, z0, 2.75, 6.5]]) k.box("brick_wall", b - a, y1 - y0, d - c, (a + b) / 2, (y0 + y1) / 2, (c + d) / 2);
    k.box("brick_wall", 2 * w + 0.6, 0.2, z1 - z0 + 0.4, 0, 6.6, (z0 + z1) / 2); for (const [a, b, c, d] of [[-w, w, -0.3, h0], [-w, w, h1, z1], [-w, -half, h0, h1], [half, w, h0, h1]]) k.box("zone_1_paving", b - a, 0.35, d - c, (a + b) / 2, Y - 0.175, (c + d) / 2);
    k.holed(-w + 0.27, w - 0.27, z0 + 0.1, z1 - 0.27, Y, [[-half - 0.3, half + 0.3, h0 - 0.3, h1 + 0.3]]); k.floor(-0.75, 0.75, -0.5, z0 + 0.3, Y);
    for (const [a, b, c, d] of [[-half - 0.3, half + 0.3, h0 - 0.3, h0], [-half - 0.3, half + 0.3, h1, h1 + 0.3], [-half - 0.3, -half, h0, h1], [half, half + 0.3, h0, h1]]) k.box("brick_wall", b - a, 14, d - c, (a + b) / 2, -7.05, (c + d) / 2);
    for (const [a, b, c, d] of [[-half, h0 - 0.06, half, h0 - 0.06], [-half, h1 + 0.06, half, h1 + 0.06], [-half - 0.06, h0, -half - 0.06, h1], [half + 0.06, h0, half + 0.06, h1]]) k.rail(a, b, c, d, Y, { iron: true, m: "rust" });
    k.box("darkness", 2 * half, 0.1, h1 - h0, 0, -13.9, (h0 + h1) / 2); for (const y of [-3, -6, -9]) for (const e of [-1, 1]) k.box("rust", 0.05, 0.05, h1 - h0, e * (half - 0.05), y, (h0 + h1) / 2); for (let y = -11; y < 0; y += 0.33) k.box("rust", 0.4, 0.025, 0.12, 1.2, y, h1 - 0.08);
    for (const [x, y, z, ry, r] of [[0, 4.4, z1 - 0.05, Math.PI, 0.7], [-w + 0.05, 3.5, 4.1, R, 0.5], [w - 0.05, 3.9, 4.6, -R, 0.45]]) k.sub(x, y, z, ry, () => { k.cyl("zone_1_slabs", r + 0.14, r + 0.14, 0.2, 0, 0, 0, { along: "z", seg: 22 }); k.cyl("darkness", r, r, 0.21, 0, 0, 0.005, { along: "z", seg: 22 }); k.fall(r * 1.2, 0, -16, 0, 0.1, { out: ry === Math.PI ? 1.3 : 1.15 }); });
    k.halo(0, -5, 4, 4.5, 0.1, 0x9fb4b0); k.light(0, 4.9, 1.6, 9, 11, 0xffd9a0, false); k.lamp(2.6, 6.5, 1.2, { rope: 2.4, power: 5 }); k.light(0, -2.2, 4, 7, 9, 0x8fb0b0, false); bench(k, -w + 0.55, 5.6, 1.3, { y: Y, ry: R }); heap(k, "sluice_works_rubble", w - 0.7, 7.0, 0.5, 0.3, { y: Y, solid: false });
    k.sound("ambience_rush", 0, -2, 4, 1, 20); k.sound("ambience_wind", 0, -4, 4, 0.5, 14); k.read("horlo", -2.6, 1.0, 1.0, 1.5); k.box("wood", 0.5, 0.35, 0.03, -2.6, 1.55, 0.33); k.text("ГОРЛО.\nГЛИБИНА —", -2.6, 1.57, 0.36, { height: 0.11, colour: "#241b13", worn: 0.3 });
    let t = 0; k.act("кинути камінець", 0, 0.9, h0 - 0.5, ({ sound }) => { if (performance.now() < t) return; t = performance.now() + 4000; for (const [n, v] of [[500, 0.4], [1100, 0.22], [2000, 0.1], [3100, 0.04]]) setTimeout(() => sound?.play("ambience_drop_stone_", v, 0, 0.9), n); }, 1.3);
  });
  k.lamp(2.6, room.spring + room.rise * 0.86, 3.6, { rope: 1.6 }); yield;
}

// ---- gates that stuck half open, across the whole tunnel ----
export function* perekis(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell();
  for (const [x, a, w] of [[-x0 + 0.3, 0.75, 4.2], [x1 - 0.3, Math.PI - 0.42, 3.1]]) k.sub(x, 0, 0, a, () => { k.box("rust", w, 5.1, 0.12, w / 2, 1.1, 0); for (let v = -1.1; v < 3.7; v += 0.8) k.box("rust", w, 0.14, 0.3, w / 2, v, 0.12); for (const u of [0.1, w / 2, w - 0.1]) k.box("rust", 0.16, 5.1, 0.24, u, 1.1, 0.1); k.box("oak_black", 0.16, 5, 0.2, w + 0.06, 1.05, 0); k.cyl("iron", 0.13, 0.13, 5.6, 0, 1.3, 0, { seg: 12 }); if (w < 4) k.sub(w / 2 + 0.05, 1.2, 0.05, 0, () => k.ground.solid(k.m, w, 2, 0.35)); });
  // where the two should meet a beam is wedged between them
  k.box("oak_black", 3.9, 0.34, 0.34, -0.6, 2.9, 1.7, { rz: 0.14, ry: 0.2 }); k.cyl("iron", 0.14, 0.14, 4.6, -1.2, 4.6, 0.6, { along: "x", seg: 12 }); for (const x of [-2.6, 0.2]) { chain(k, x, 2.4, 4.6, 0.6); k.cyl("rust", 0.3, 0.3, 0.14, x, 4.6, 0.6, { along: "x", seg: 16 }); }
  for (let n = 0; n < 15; n++) plank(k, k.between(-3.6, -0.4), low + k.between(-0.05, 0.4), k.between(-0.8, 1.2), k.between(0.8, 2.4), { ry: k.rnd() * 3, rz: k.between(-0.4, 0.4), m: "rotten" }); barrel(k, -2.4, 0.4, { y: low - 0.2, lying: true, m: "rotten", solid: false }); k.fall(1.6, low + 0.45, low - 0.1, -1.6, 1.5, { out: 0.3 });
  k.box("iron", 0.5, 1.2, 0.5, x1 - 0.5, Y + 0.6, -4.2, { solid: true }); wheel(k, x1 - 0.95, 1.5, -4.2, 0.45, { m: "rust", spokes: 6, thick: 0.045 }); k.box("iron", 0.05, 0.05, 1.9, x1 - 1.05, 1.62, -4.0, { rx: 0.5 }); chalk(k, room, "удвох ніяк\nвтрьох ніяк\nвшістьох — скрип", -4.2, 2.4, 0.16); tools(k, x1 - 0.1, 1.6, 4.4, 1.2, { ry: -R, kinds: ["hammer", "tongs", "saw"] });
  k.read("perekis", x1 - 0.9, 1.3, -4.2, 1.7); plate(k, room, "ШЛЮЗ «ПЕТРО»\n1938", 5.6, 2.2, 0.22); k.sound("ambience_creak_", -1, 2.5, 1, 0.55, 16, [5, 12]); k.sound("ambience_rush", -1.6, 0, 1.6, 0.55, 18); shaft(k, room, 1.6, -5.4, about.day, { w: 1.2 }); k.lamp(3.4, room.spring + room.rise * 0.8, 5.4, { rope: 1.4 }); k.light(-2, 3, 3.2, 6, 9, 0xb8c4b8, false); yield;
}

// ---- a hall of columns, larger than anybody needs ----
export function* kolony(k, room, about) {
  const { x0, x1, L, spring } = room, low = about.level; k.shell();
  const xs = [-13, -9.8, -6.6, -3.4, 3.9, 7.3], zs = V2(0, 9).map((n) => -L + 2 + n * (2 * L - 4) / 8);
  for (const [i, x] of xs.entries()) { for (const [j, z] of zs.entries()) { const y0 = x > 1 ? Y : BED_Y, gone = i === 2 && j === 5; if (gone) { k.cyl("yellow_brick", 0.36, 0.38, 0.9, x, BED_Y + 0.45, z, { seg: 14 }); for (let n = 0; n < 8; n++) k.box("yellow_brick", 0.5, 0.3, 0.3, x + k.between(-1, 1), low - k.between(0, 0.3), z + k.between(-1, 1), { ry: n, rz: 0.4 }); continue; } k.cyl("yellow_brick", 0.33, 0.36, spring - y0 - 0.7, x, (spring - 0.7 + y0) / 2, z, { seg: 14, solid: x > 1 }); k.box("zone_1_slabs", 0.95, 0.25, 0.95, x, spring - 0.85, z); k.box("zone_1_slabs", 0.95, 0.3, 0.95, x, y0 + 0.15, z); } k.box("yellow_brick", 0.55, 0.7, 2 * L, x, spring - 0.35, 0); }
  for (const z of zs) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], m = (a + b) / 2, r = (b - a) / 2 - 0.28; for (let n = 0; n < 7; n++) { const t = Math.PI * (n + 0.5) / 7; k.box("brick_arch", r * 0.5, 0.3, 0.46, m + Math.cos(t) * r, spring - 0.75 + Math.sin(t) * 0.6, z, { rz: t + Math.PI / 2 }); } }
  // marks of the water on them, one lamp far off that burns over the water where nobody can stand
  for (const x of xs.slice(0, 4)) for (const z of zs) if (k.chance(0.8)) k.cyl("moss", 0.375, 0.375, 0.16, x, low + 0.12, z, { seg: 14, open: true }); k.lamp(-11.4, spring, zs[1] + 1.7, { rope: 1.8, power: 11, range: 13 }); k.sub(-11.4, low, zs[1] + 1.7, 0, () => { boat(k, 0, -0.12, 0, 3.4, { ry: 0.5 }); });
  shaft(k, room, 5.6, -L / 2, about.day, { w: 1.4 }); shaft(k, room, -5, L / 2, about.day, { w: 1.4 }); k.lamp(5.6, spring, 6, { rope: 1.0 }); for (const [z, w] of [[-6, "лічив: 54"], [1, "лічила: 53"], [8, "54. одної нема"]]) chalk(k, room, w, z, 1.7, 0.2);
  k.read("kolony", x1 - 0.7, 1.3, 1, 2); k.sound("ambience_canal", -4, 0, 0, 0.5, 26); k.sound("ambience_drop_water_", -8, 2, 3, 0.7, 26, [1.5, 5]); yield;
}

// ---- flaps that beat ----
export function* klapany(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell(); const flaps = [];
  for (let n = 0; n < 8; n++) { const z = -L + 1.5 + n * (2 * L - 3) / 7, y = 1.15 + (n % 2) * 1.35, r = 0.48; k.sub(-x0, y, z, R, () => { k.cyl("iron", r + 0.12, r + 0.12, 0.3, 0, 0, 0, { along: "z", seg: 20 }); k.cyl("darkness", r - 0.04, r - 0.04, 0.31, 0, 0, 0.005, { along: "z", seg: 20 }); k.cyl("iron", 0.04, 0.04, 1.1, 0, r + 0.12, 0.2, { along: "x", seg: 8 }); k.fall(r, -r * 0.6, low - y, 0, 0.2, { out: 0.14 }); }); const p = k.part(-x0 + 0.21, y + 0.58, z, () => { k.sub(0, 0, 0, R, () => { k.cyl("rust", r + 0.08, r + 0.08, 0.05, 0, -0.58, 0, { along: "z", seg: 20 }); k.box("rust", 0.12, 0.5, 0.05, 0, -0.2, 0.03); k.text(String(n + 1), 0, -0.6, 0.032, { height: 0.34, colour: "#c9c4ac" }); }); }); flaps.push([p, k.between(2.5, 6), k.rnd() * 6]); }
  k.update((dt, t) => { for (const [p, every, off] of flaps) { const u = ((t + off) % every) / every; p.rotation.z = u < 0.2 ? Math.sin(u / 0.2 * Math.PI) * 0.7 : Math.abs(Math.sin(u * 20)) * 0.04 * (1 - u); } });
  k.sound("ambience_hammer_", -x0, 1.6, -2, 0.35, 18, [1.6, 3.6]); k.sound("ambience_paddle_", -x0, 1.4, 3, 0.5, 16, [1, 3]); k.sound("ambience_trickle", -x0 + 1, 0, 0, 0.6, 16);
  for (let n = 0; n < 8; n++) k.box(n === 5 ? "paint:0.5,0.12,0.1" : "army_green", 0.05, 0.3, 0.2, x1 - 0.1, 1.5, -2.6 + n * 0.32, { rx: n === 5 ? 0.6 : 0 }); k.box("wood_dark", 0.05, 0.9, 3.0, x1 - 0.05, 1.5, -1.5); plate(k, room, "КЛАПАНИ 1–8", -1.5, 2.25, 0.2); k.read("klapany", x1 - 0.5, 1.4, -1.5, 1.8); chalk(k, room, "шостий б'є без води", 3.4, 1.7, 0.16); shaft(k, room, 0.6, 2.5, about.day, { w: 1.1 }); k.lamp(2.6, room.spring + room.rise * 0.86, -2.4, { rope: 1.1 }); yield;
}

// ---- a gate that hangs on its own weight ----
export function* protyvaha(k, room, about) {
  const { x0, x1, L, spring } = room, low = about.level; k.shell();
  // the drum over the water, the gate on one side of it, stones in a cage on the other
  for (const x of [-x0 + 0.4, 0.55]) { k.box("zone_1_slabs", 0.7, 7.4, 0.9, x, 2.2, 0); } k.box("iron", x0 + 1.2, 0.3, 0.3, -x0 / 2 + 0.4, 5.75, 0); k.box("iron", x1 + 0.2, 0.3, 0.3, x1 / 2 + 0.3, 5.75, 0); for (const x of [-2, 3.6]) { k.cyl("rust", 0.55, 0.55, 0.22, x, 5.2, 0, { along: "z", seg: 24 }); k.cyl("iron", 0.12, 0.12, 0.5, x, 5.2, 0, { along: "z", seg: 10 }); }
  const swing = [k.part(-2.0, 1.0, 0, () => { k.box("rust", x0 - 1.4, 2.6, 0.12, -0.15, 0, 0); for (const v of [-1, 0, 1]) k.box("iron", x0 - 1.4, 0.12, 0.24, -0.15, v, 0); for (let y = 1.3; y < 4; y += 0.12) k.box("chain", 0.06, 0.12, 0.02, 0.5, y, 0, { ry: (Math.round(y / 0.12) % 2) * R }); }), k.part(4.15, 2.4, 0, () => { k.box("iron", 1.1, 0.08, 1.1, 0, -0.6, 0); for (const a of [-0.52, 0.52]) for (const b of [-0.52, 0.52]) k.box("iron", 0.05, 1.3, 0.05, a, 0, b); for (let n = 0; n < 14; n++) k.box("zone_1_slabs", k.between(0.25, 0.5), 0.25, k.between(0.25, 0.5), k.between(-0.3, 0.3), -0.42 + Math.floor(n / 5) * 0.26, k.between(-0.3, 0.3), { ry: n }); for (let y = 0.6; y < 2.8; y += 0.12) k.box("chain", 0.06, 0.12, 0.02, 0, y, 0, { ry: (Math.round(y / 0.12) % 2) * R }); })];
  k.update((dt, t) => { const a = Math.sin(t * 0.35) * 0.09; swing[0].position.y = 1.35 + a; swing[1].position.y = 2.75 - a; swing[1].rotation.y = Math.sin(t * 0.22) * 0.12; }); k.box("paint:0.72,0.55,0.12", 1.6, 0.01, 1.6, 4.15, Y + 0.008, 0); k.text("НЕ СТІЙ", 4.15, Y + 0.02, 0, { rx: -R, ry: 0, height: 0.36, colour: "#241b13", worn: 0.5 });
  k.fall(2.8, low + 0.32, low - 0.1, -2, 0.5, { out: 0.3 }); k.read("protyvaha", x1 - 0.5, 1.3, 2.6); k.box("wood", 0.04, 0.6, 0.8, x1 - 0.04, 1.5, 2.6); k.text("ВАГА — ОДНА ДЕСЯТА\nВІД ВОРІТ", x1 - 0.07, 1.5, 2.6, { ry: -R, height: 0.1, colour: "#241b13" }); k.sound("ambience_chain_", 0, 4, 0, 0.45, 16, [4, 10]); k.sound("ambience_creak_", 3, 4, 0, 0.4, 14, [5, 11]); shaft(k, room, -1.5, -3.6, about.day, { w: 1.3 }); k.lamp(2.3, 7.4, 3.8, { rope: 3.6 }); yield;
}

// ---- three waters under three arches ----
export function* try_arky(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell();
  [[-6, 0x3a1206, "РУДА"], [0, 0x121b22, "ЧОРНА"], [6, 0x46483a, "БІЛА"]].forEach(([z, colour, words], n) => {
    k.sub(-x0, 0, z, R, () => {
      const r = 1.9, line = V2(0, 17).map((i) => { const a = Math.PI * (1 - i / 16); return [Math.cos(a) * r, 1.6 + Math.sin(a) * r]; }); for (const [i, [u, v]] of line.entries()) k.box("zone_1_slabs", 0.42, 0.42, 0.4, u * 1.1, 1.6 + (v - 1.6) * 1.1, 0.05, { rz: Math.PI * (0.5 - i / 16) }); for (const e of [-1, 1]) k.box("zone_1_slabs", 0.42, 3.2, 0.4, e * r * 1.1, 0.05, 0.05); k.put(archShape(k, r), "darkness", 0, 0, 0.02);
      for (let i = 0; i < 4; i++) k.box("zone_1_slabs", 2 * r, 0.3, 0.7, 0, low + 0.62 - i * 0.24, 0.35 + i * 0.55); k.text(words, 0, 4.25, 0.03, { height: 0.42, colour: "#b9b49c" }); });
    for (let i = 0; i < 4; i++) { const w = k.water(-x0 + 0.05 + i * 0.55, -x0 + 0.72 + i * 0.55, z - 1.85, z + 1.85, low + 0.8 - i * 0.24, { colour, along: "x", speed: 1.5, bed: null }); if (i < 3) k.fall(3.7, low + 0.8 - i * 0.24, low + 0.56 - i * 0.24, -x0 + 0.74 + i * 0.55, z, { ry: R, out: 0.05 }); }
  });
  for (let n = 0; n < 3; n++) { k.box("wood_dark", 0.3, 0.05, 0.7, x1 - 0.3, 1.3, -1 + n * 1.0); k.sub(x1 - 0.3, 1.33, -1 + n, 0, () => { k.cyl("glass", 0.09, 0.09, 0.26, 0, 0.13, 0, { seg: 14, open: true }); k.cyl(["paint:0.4,0.13,0.05", "paint:0.04,0.05,0.06", "paint:0.6,0.6,0.52"][n], 0.08, 0.08, 0.2, 0, 0.11, 0, { seg: 14 }); }); } k.read("try_arky", x1 - 0.5, 1.4, 0, 1.9); chalk(k, room, "пити середню.\nсередню не пити", 2.8, 1.7, 0.16);
  k.sound("ambience_rush", -x0 + 1, 0.4, 0, 0.6, 24); shaft(k, room, -1.5, -3, about.day, { w: 1.5, power: 1.3 }); shaft(k, room, -1.5, 4.6, about.day, { w: 1.5, power: 1.3 }); k.lamp(3, room.spring + room.rise * 0.85, 0, { rope: 1.8 }); for (const z of [-6, 0, 6]) k.light(-x0 + 2.6, 2.9, z, 12, 9, 0xd8dccc, false); yield;
}
function archShape(k, r) { const p = [], n = 16; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; p.push(0, 1.6, 0, Math.cos(a) * r, 1.6 + Math.sin(a) * r, 0, Math.cos(b) * r, 1.6 + Math.sin(b) * r, 0); } p.push(-r, -1.5, 0, r, -1.5, 0, r, 1.6, 0, -r, -1.5, 0, r, 1.6, 0, -r, 1.6, 0); return k.shapeOf(p); }

// ---- steps the water comes down ----
export function* skhody_vody(k, room, about) {
  const { x0, x1, L } = room, low = about.level, n = 9; k.shell();
  for (let i = 0; i < n; i++) { const y = low + 0.12 + (n - i) * 0.36, x = -x0 + i * 0.62; k.box("zone_1_slabs", 0.66, y - BED_Y, 2 * L - 1.4, x + 0.33, (y + BED_Y) / 2, 0); k.water(x, x + 0.64, -L + 0.8, L - 0.8, y + 0.03, { colour: 0x232b26, along: "x", speed: 1.4, bed: null }); k.fall(2 * L - 1.7, y + 0.03, y - 0.34, x + 0.67, 0, { ry: R, out: 0.05 }); }
  for (const e of [-1, 1]) { k.box("zone_1_slabs", n * 0.62, 5.4, 0.7, -x0 + n * 0.31, 1.2, e * (L - 0.4)); k.sub(-x0 + n * 0.62 - 0.4, 3.9, e * (L - 0.4), R, () => { k.lathe("zone_1_slabs", [[0, 0], [0.3, 0], [0.22, 0.15], [0.12, 0.3], [0.3, 0.55], [0.34, 0.8], [0.28, 0.82], [0, 0.7]], 0, 0, 0, { seg: 16 }); }); }
  // glasses left on the steps, right side up, each filled by the drops
  for (let i = 0; i < 7; i++) { const z = -2.4 + i * 0.7; k.cyl("glass", 0.04, 0.032, 0.11, 1.32, Y + 0.055, z, { seg: 10, open: true }); k.cyl("paint:0.3,0.36,0.34", 0.036, 0.03, 0.02 + i * 0.012, 1.32, Y + 0.015 + i * 0.006, z, { seg: 10 }); }
  bench(k, x1 - 0.5, 0, 2.2, { y: Y, ry: R }); chalk(k, room, "сім склянок.\nповертаєшся — вісім", 2.6, 1.7, 0.15); k.read("skhody_vody", x1 - 0.6, 1, 1.6, 1.8); k.sound("ambience_rush", -x0 + 3, 1, 0, 0.8, 22); k.sound("ambience_trickle", 0, 0, 0, 0.5, 14); shaft(k, room, -2.2, 0, about.day, { w: 1.9, power: 1.6 }); k.lamp(2.8, room.spring + room.rise * 0.84, -4, { rope: 1.6 }); yield;
}

// ---- valves and gauges ----
export function* ventyli(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell(); const hands = [];
  for (let n = 0; n < 7; n++) { const z = -L + 1.6 + n * (2 * L - 3.2) / 6, y = 0.9 + (n % 3) * 0.55, m = ["paint:0.4,0.1,0.08", "army_green", "rust", "paint:0.12,0.2,0.32"][n % 4]; pipe(k, [[-x0 + 0.5, BED_Y, z], [-x0 + 0.5, 4.6, z]], 0.16, m); k.cyl(m, 0.3, 0.3, 0.5, -x0 + 0.5, y, z, { seg: 14 }); wheel(k, -x0 + 0.95, y, z, 0.32, { m: "iron", along: "x" }); gauge(k, -x0 + 0.69, y + 0.75, z, { ry: R, r: 0.17, hand: k.between(0, 2.6), glow: n === 3 }); }
  for (const y of [3.3, 3.75]) pipe(k, [[-x0 + 0.5, y, -L + 0.4], [-x0 + 0.5, y, L - 0.4]], 0.12, "rust");
  // on the side of the path: a wall of dials; one still shows something, and it goes up
  k.box("army_green", 0.3, 1.7, 3.4, x1 - 0.15, 1.5, 0); for (let r = 0; r < 3; r++) for (let n = 0; n < 7; n++) if (r !== 1 || n !== 3) gauge(k, x1 - 0.32, 1.0 + r * 0.52, -1.4 + n * 0.46, { ry: -R, r: 0.16, hand: r * n * 0.13 }); k.sub(x1 - 0.32, 1.52, -0.02, -R, () => { k.cyl("brass", 0.2, 0.2, 0.05, 0, 0, 0, { along: "z", seg: 24 }); k.cyl("dial", 0.17, 0.17, 0.012, 0, 0, 0.024, { along: "z", seg: 24 }); }); const p = k.part(x1 - 0.36, 1.52, -0.02, () => k.box("darkness", 0.006, 0.13, 0.012, 0, 0.05, 0)); k.update((dt, t) => { p.rotation.x = 0.9 + Math.sin(t * 0.6) * 0.14 + Math.sin(t * 7) * 0.02; }); k.halo(x1 - 0.5, 1.52, 0, 0.9, 0.3, 0x80d8a0); k.light(x1 - 0.9, 1.5, 0, 2.2, 5, 0x9fe0b0, false);
  k.act("натиснути на скельце", x1 - 0.4, 1.5, 0, ({ sound }) => sound?.play("ambience_hammer_", 0.15, 0, 1.9), 1.4); k.read("ventyli", x1 - 0.4, 1.2, 2.4, 1.3); k.box("wood", 0.04, 0.5, 0.6, x1 - 0.03, 1.5, 2.4); k.text("ЖУРНАЛ\nТИСКУ", x1 - 0.06, 1.5, 2.4, { ry: -R, height: 0.12, colour: "#241b13" }); k.sound("ambience_gurgle_", -x0, 2, 0, 0.4, 14, [3, 9]); k.sound("hum", x1, 1.5, 0, 0.2, 8); k.lamp(2.4, room.spring + room.rise * 0.85, 2.8, { rope: 1.1, dead: true }); k.light(-1.4, 3, 0, 6, 9, 0xd0b898, false); shaft(k, room, 0.4, -2.8, about.day, { w: 1.0 }); yield;
}

// ---- curtains of iron crust ----
export function* zavisy(k, room, about) {
  const { x0, x1, L } = room, low = about.level; k.shell();
  for (let n = 0; n < 34; n++) { const z = k.between(-L + 0.4, L - 0.4), x = k.between(-x0 + 0.4, 0.4), h = k.between(0.8, 3.6), mid = (x1 - x0) / 2, half = (x1 + x0) / 2, top = room.spring + room.rise * Math.sqrt(Math.max(0, 1 - ((x - mid) / half) ** 2)); k.tilt(x, top, z, 0, k.rnd() * 3, 0, () => { for (let i = 0; i < 5; i++) k.box("ochre", 0.34 - i * 0.03, h * (1 - i * 0.13), 0.05, (i - 2) * 0.24, -h * (1 - i * 0.13) / 2, Math.sin(i * 1.7) * 0.12, { ry: Math.cos(i * 1.7) * 0.6 }); }); if (k.chance(0.4)) k.cyl("ochre", 0.4, 0.05, k.between(0.4, 1.2), x, low + 0.3, z, { seg: 9 }); }
  for (let n = 0; n < 40; n++) k.ball("ochre", k.between(0.1, 0.35), k.pick([-x0 + 0.1, x1 - 0.08]), k.between(-0.2, 3.4), k.between(-L, L), { sx: 0.4, sy: 1.3, seg: 8 });
  // somebody hung small things in the drip, and the water covered them
  k.rope(x1 - 0.5, 2.3, -2.4, x1 - 0.5, 2.3, 2.4, 0.12); for (let n = 0; n < 9; n++) { const z = -2.0 + n * 0.5, y = 1.95 - Math.sin((n + 0.8) / 9.6 * Math.PI) * 0.1; k.rope(x1 - 0.5, y + 0.25, z, x1 - 0.5, y + 0.08, z, 0); k.pick([() => k.sub(x1 - 0.5, y - 0.1, z, 0.5, () => { k.box("ochre", 0.06, 0.26, 0.09, 0, 0, 0); k.box("ochre", 0.06, 0.07, 0.2, 0, -0.12, 0.06); }), () => k.sub(x1 - 0.5, y - 0.06, z, 0, () => { k.ball("ochre", 0.09, 0, 0, 0); k.cyl("ochre", 0.03, 0.03, 0.14, 0, -0.14, 0); }), () => k.cyl("ochre", 0.07, 0.06, 0.13, x1 - 0.5, y - 0.04, z, { seg: 10 }), () => k.box("ochre", 0.02, 0.2, 0.05, x1 - 0.5, y - 0.05, z)])(); }
  k.read("zavisy", x1 - 0.7, 1.7, 0, 1.8); chalk(k, room, "рік — і камінь", 3, 1.4, 0.18, { colour: "#e2c8a0" }); k.sound("ambience_drop_water_", 0, 1, 0, 0.7, 18, [0.7, 2.2]); k.sound("ambience_trickle", -3, 0, 0, 0.4, 14); shaft(k, room, -0.6, 0.4, about.day, { w: 1.4, power: 1.5 }); k.light(1.4, 2.4, 3, 5, 8, 0xffb070, false); yield;
}

// ---- a bridge on chains over a deep place ----
export function* lantsiuhy(k, room, about) {
  const { x0, x1, L, spring } = room, low = about.level; k.shell();
  for (const z of [-5.6, 5.6]) { k.box("iron", x0 + x1 - 1, 0.3, 0.3, (x1 - x0) / 2, spring + 1.2, z); } for (let n = 0; n < 13; n++) { const z = -6 + n, y = 2.4; for (const x of [-x0 + 1.5, -x0 + 3.1]) if (n % 2 === 0) chain(k, x, y, spring + 1.1, z); }
  // a second way, over the water: up by steps, along on the chains, down again
  const h = 2.35; for (const e of [-1, 1]) { k.sub(1.6, 0, e * 5.2, e > 0 ? Math.PI : 0, () => k.stairs(0, 0, Y, h, { w: 0.95, m: "rust", side: "iron" })); k.deck(1.0, 2.2, Math.min(e * 3.45, e * 2.1), Math.max(e * 3.45, e * 2.1), h, { m: "rust", under: "iron", inset: 0.05 }); k.deck(-x0 + 1.6, 1.3, Math.min(e * 3.2, e * 2.1), Math.max(e * 3.2, e * 2.1), h, { m: "rust", under: "iron", across: "z", inset: 0.05 }); } k.deck(-x0 + 1.6, -x0 + 3.0, -3.1, 3.1, h, { m: "rotten", under: "iron", inset: 0.05, gap: 0.12 }); for (const x of [-x0 + 1.6, -x0 + 3.0]) k.rope(x, h + 0.9, -3, x, h + 0.9, 3, 0.2, { m: "iron", r: 0.018 }); for (const e of [-1, 1]) { k.rail(-x0 + 3.0, e * 2.1, 0.9, e * 2.1, h, { iron: true, m: "rust" }); k.rail(-x0 + 1.6, e * 3.2, 0.9, e * 3.2, h, { iron: true, m: "rust" }); }
  // padlocks, a whole wall of them on the rope of the bridge
  for (let n = 0; n < 46; n++) { const z = -2.9 + n * 0.128; k.box(k.pick(["brass", "iron", "rust", "copper"]), 0.03, 0.07, 0.055, -x0 + 3.0, h + 0.9 - Math.sin((z + 3) / 6 * Math.PI) * 0.2 - 0.07 - (n % 3) * 0.02, z, { rz: k.between(-0.3, 0.3) }); }
  k.read("lantsiuhy", -x0 + 2.4, h + 0.8, 0, 1.8); chalk(k, room, "замки без імен.\nключів у воді не знайшли", 0, 1.7, 0.15); k.sound("ambience_chain_", -3, 3, 0, 0.5, 16, [3, 8]); k.sound("ambience_wind", 0, 4, 0, 0.35, 18); shaft(k, room, -2.6, 0, about.day, { w: 1.5, power: 1.4 }); k.lamp(3.2, spring + room.rise * 0.75, -3.4, { rope: 2 }); k.lamp(3.2, spring + room.rise * 0.75, 4, { rope: 2, dead: true }); yield;
}
