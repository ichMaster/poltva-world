// Larger things that several settlements share: tiers with homes, stairs, water wheels, hearths, kettles, the place of
// the one who sits at the telephone.

import * as THREE from "./vendor/three.module.js";
import { BED_Y, PATH_Y } from "./river.js";
import { cup, home, phone, stool, table } from "./things.js";

const R = Math.PI / 2;

/** Stairs along z that rise the way of dir. */
export function climb(k, x, z, dir, y0, y1, o = {}) { k.sub(x, 0, z, dir > 0 ? 0 : Math.PI, () => k.stairs(0, 0, y0, y1, o)); }

/** A tier along the wall of the path: a deck from x0 (its open edge) to x1 (the wall). stairs: [{z, dir, from}] in front
 *  of the edge, their foot at z. homes: [{z, w, d, ...}] with their backs to the wall. */
export function tier(k, { x0, x1, z0, z1, y, base = PATH_Y, stairs = [], m = "wood", under = "wood_dark", rope = false, iron = false, hang = null, homes = [], ends = [true, true], open = [], posts = true, gap = 0, holes = [], walk = true, aprons = [] }) {
  k.deck(x0, x1, z0, z1, y, { m, under, inset: 0.05, gap, holes, walk });
  const cuts = [...open, ...aprons];
  for (const [a, b] of aprons) {  // the deck is wider where the stairs to the next tier begin
    k.deck(x0 - 1.1, x0, a, b, y, { m, under, inset: 0.05, walk: false }); k.floor(x0 - 1.05, x0 + 0.3, a + 0.05, b - 0.05, y);
    k.rail(x0 - 1.06, a, x0 - 1.06, b, y, { rope, iron }); for (const z of [a, b]) k.box(under, 0.1, 0.1, 1.5, x0 - 0.45, y - 0.62, z, { rx: 0, ry: R, rz: -0.8 });
  }
  for (const s of stairs) {
    const w = s.w ?? 0.95, from = s.from ?? base, run = (y - from) * (s.steep ?? 0.95), head = s.z + s.dir * run, end = head + s.dir * 1.1, a = Math.min(head, end), b = Math.max(head, end), out = x0 - w - 0.1;
    climb(k, x0 - w / 2 - 0.06, s.z, s.dir, from, y, { w, run, m, side: under });
    k.deck(out, x0, a, b, y, { m, under, inset: 0.05, walk: false }); k.floor(out + 0.1, x0 + 0.3, a - (s.dir > 0 ? 0.1 : -0.1), b - (s.dir > 0 ? 0.1 : -0.1), y);
    k.rail(out + 0.04, a, out + 0.04, b, y, { rope, iron }); k.rail(out + 0.04, end - s.dir * 0.04, x0, end - s.dir * 0.04, y, { rope, iron });
    if (posts && !hang) { k.box(under, 0.12, y - from - 0.1, 0.12, out + 0.1, (y + from - 0.1) / 2, end - s.dir * 0.1, { solid: true }); }
    cuts.push([Math.min(head, end) - 0.02, Math.max(head, end)]);
  }
  let from = z0;
  for (const [a, b] of [...cuts.sort((p, q) => p[0] - q[0]), [z1, z1]]) { if (a - from > 0.3) k.rail(x0 + 0.06, from + 0.03, x0 + 0.06, a - 0.03, y, { rope, iron }); from = Math.max(from, b); }
  if (ends[0]) k.rail(x0 + 0.06, z0 + 0.05, x1, z0 + 0.05, y, { rope, iron }); if (ends[1]) k.rail(x0 + 0.06, z1 - 0.05, x1, z1 - 0.05, y, { rope, iron });
  const n = Math.max(1, Math.round((z1 - z0) / 3.4));
  for (let q = 0; q <= n; q++) {
    const z = z0 + 0.1 + (z1 - z0 - 0.2) * q / n;
    if (hang) { for (let h = y; h < hang(z); h += 0.09) k.box("chain", 0.045, 0.1, 0.014, x0 + 0.1, h + 0.05, z, { ry: (Math.round((h - y) / 0.09) % 2) * R }); }
    else if (posts) { k.box(iron ? "iron" : under, iron ? 0.1 : 0.16, y - base - 0.05, iron ? 0.1 : 0.16, x0 + 0.12, (y + base - 0.05) / 2, z, { solid: true }); if (!iron) for (const e of [-1, 1]) k.box(under, 0.07, 0.7, 0.07, x0 + 0.12, y - 0.42, z + e * 0.24, { rx: e * 0.75 }); }
  }
  for (const h of homes) home(k, x1 - 0.08, h.z, h.w ?? 2.6, h.d ?? 2.1, { ry: -R, y, ...h });
}

/** Even cells between two places. */
export const cells = (z0, z1, n, more = {}) => Array.from({ length: n }, (_, i) => ({ z: z0 + (z1 - z0) * (i + 0.5) / n, w: (z1 - z0) / n - 0.06, ...more }));

/** The place of the telephone: its back is a wall at z = 0, one comes to it along -z. */
export function station(k, x, z, ry, { id, name, person, w = 1.7, m = "wood", y = PATH_Y, wall = true, lamp = 2.9, side = 1, more = null }) {
  k.sub(x, y, z, ry, () => {
    if (wall) k.box(m, w + 0.3, 1.1, 0.04, 0, 1.35, 0.03);
    phone(k, -0.25 * side, 1.12, 0.14); table(k, 0.25 * side, 0.36, w - 0.5, 0.55, { m }); k.box("paper", 0.24, 0.012, 0.32, 0.1 * side, 0.787, 0.4, { ry: 0.2 }); k.box("paint:0.28,0.22,0.14", 0.25, 0.035, 0.34, 0.5 * side, 0.8, 0.36, { ry: -0.15 }); cup(k, 0.35 * side, 0.78, 0.5); k.candle(0.7 * side, 0.78, 0.25);
    stool(k, 0.65 * side, 0.95); more?.(k);
    k.rope(-0.25 * side, 1.62, 0.1, -0.25 * side, lamp, 0.05, 0.02, { r: 0.006 });
    const [build, clip, look] = person; k.person(build, clip, -0.35 * side, 0, 0.95, Math.PI, { ...look, free: true, is: { operator: id, name } });
    if (lamp) k.lamp(0, lamp, 0.95, { rope: 0.35, power: 8, range: 9, halo: 1.8 });
  });
}

/** A wheel in the water with its shaft along x. r: to the end of the paddles. */
export function waterWheel(k, x, y, z, r, w, { speed = 0.6, n = 12, m = "wood_dark", paddle = "wood", broken = 0, shaft = 0, turn = 0 } = {}) {
  const g = k.part(x, y, z, () => {
    for (const e of [-1, 1]) {
      for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * Math.PI * 2; if (broken && k.rnd() < broken) continue; k.box(m, 0.08, 0.2, 2 * Math.PI * (r - 0.25) / 18 + 0.04, e * w / 2, Math.sin(a) * (r - 0.25), Math.cos(a) * (r - 0.25), { rx: -a + R + R }); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.2; if (broken && k.rnd() < broken * 0.6) continue; k.box(m, 0.07, 0.12, r - 0.2, e * w / 2, Math.sin(a) * r / 2, Math.cos(a) * r / 2, { rx: -a }); }
    }
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (broken && k.rnd() < broken) continue; k.box(paddle, w + 0.1, 0.05, 0.46, 0, Math.sin(a) * (r - 0.2), Math.cos(a) * (r - 0.2), { rx: -a }); }
    k.cyl(m, 0.14, 0.14, w + 0.5, 0, 0, 0, { along: "x", seg: 10 });
    if (shaft) k.cyl(m, 0.1, 0.1, shaft, w / 2 + shaft / 2, 0, 0, { along: "x", seg: 10 });
  });
  g.rotation.x = turn;
  if (speed) k.update((dt, t, now) => { g.rotation.x += dt * speed * { low: 0.45, normal: 1, high: 1.7 }[now.water.state]; });
  return g;
}

/** A pulley that turns, its shaft along x or z. */
export function pulley(k, x, y, z, r, { w = 0.14, speed = 1, along = "x", m = "wood", spokes = 5 } = {}) {
  const g = k.part(x, y, z, () => k.sub(0, 0, 0, along === "x" ? R : 0, () => {
    k.cyl(m, r, r, w, 0, 0, 0, { along: "z", seg: 18, open: true }); k.cyl(m, r * 0.9, r * 0.9, w, 0, 0, 0, { along: "z", seg: 18, open: true });
    for (let n = 0; n < spokes; n++) { const a = n / spokes * Math.PI * 2; k.box(m, r * 0.95, 0.06, w * 0.5, Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0, { rz: a }); } k.cyl("iron", 0.07, 0.07, w + 0.1, 0, 0, 0, { along: "z", seg: 8 });
  }));
  k.update((dt, t, now) => { g.rotation[along] += dt * speed * { low: 0.45, normal: 1, high: 1.7 }[now.water.state]; });
  return g;
}
/** A belt between two pulleys that lie in one plane across x. */
export function belt(k, x, y0, z0, r0, y1, z1, r1, w = 0.11) {
  const l = Math.hypot(y1 - y0, z1 - z0), a = Math.atan2(y1 - y0, z1 - z0), s = Math.asin((r0 - r1) / l);
  for (const e of [-1, 1]) { const ny = Math.cos(a) * e, nz = -Math.sin(a) * e; k.box("paint:0.2,0.13,0.08", w, 0.012, l, x, (y0 + y1) / 2 + ny * (r0 + r1) / 2, (z0 + z1) / 2 + nz * (r0 + r1) / 2, { rx: -a + e * s }); }
}

/** An open tub or a tall vat of staves. */
export function vat(k, x, z, r, h, { y = 0, m = "wood", fill = null, at = 0.86, hoops = 3, lid = false, solid = true } = {}) {
  k.cyl(m, r * 0.96, r, h, x, y + h / 2, z, { open: true, seg: 22 }); k.cyl(m, r * 0.9, r * 0.93, h, x, y + h / 2, z, { open: true, seg: 22 });
  for (let n = 0; n < 22; n++) { const a = n / 22 * Math.PI * 2; k.box(m, 0.07, 0.02, r * 0.29, x + Math.cos(a) * r * 0.965, y + h, z + Math.sin(a) * r * 0.965, { ry: -a }); }
  for (let n = 0; n < hoops; n++) k.cyl("rust", r * 1.012, r * 1.014, 0.05, x, y + h * (0.14 + n * 0.72 / Math.max(1, hoops - 1)), z, { open: true, seg: 22 });
  if (fill) k.cyl(fill, r * 0.92, r * 0.92, 0.02, x, y + h * at, z, { seg: 22 });
  if (lid) k.cyl(m, r * 0.97, r * 0.97, 0.05, x, y + h + 0.01, z, { seg: 22 });
  if (solid && !k.hold) k.sub(x, y + h / 2, z, 0, () => { k.ground.solid(k.m, r * 1.9, h, r * 1.2); k.ground.solid(k.m, r * 1.2, h, r * 1.9); });
}

/** A copper kettle walled in over its fire, which one sees on the side of +z. */
export function kettle(k, x, z, r, { ry = 0, y = 0, lit = true, m = "copper", wall = "brick_wall", pipe = 0, h = 0.95 } = {}) {
  k.sub(x, y, z, ry, () => {
    k.cyl(wall, r * 1.2, r * 1.16, h, 0, h / 2, 0, { seg: 18 }); k.cyl("stone", r * 1.24, r * 1.24, 0.09, 0, h + 0.03, 0, { seg: 18 });
    k.lathe(m, [[r * 1.02, 0], [r * 1.08, 0.1], [r * 1.05, r * 0.4], [r * 0.8, r * 0.75], [r * 0.45, r * 0.95], [r * 0.4, r * 1.05], [r * 0.46, r * 1.1], [r * 0.2, r * 1.2], [0, r * 1.22]], 0, h + 0.06, 0, { seg: 24 });
    for (let n = 0; n < 12; n++) { const a = n / 12 * Math.PI * 2; k.ball("brass", 0.022, Math.cos(a) * r * 1.075, h + 0.18, Math.sin(a) * r * 1.075, { seg: 6 }); }
    k.box("iron", 0.55, 0.45, 0.1, 0, 0.38, r * 1.16); k.box(lit ? "fire" : "darkness", 0.4, 0.26, 0.02, 0, 0.36, r * 1.16 + 0.055);
    for (let n = 0; n < 4; n++) k.box("iron", 0.02, 0.28, 0.02, -0.15 + n * 0.1, 0.36, r * 1.16 + 0.07);
    if (lit) { k.halo(0, 0.4, r * 1.16 + 0.15, 1.6, 0.4, 0xff7a30); k.light(0, 0.6, r * 1.16 + 0.7, 7, 8, 0xff8a40, false); }
    if (pipe) { k.cyl(m, 0.09, 0.09, pipe, 0, h + 0.06 + r * 1.2 + pipe / 2, 0, { seg: 10 }); }
    if (!k.hold) k.sub(0, 1, 0, 0, () => { k.ground.solid(k.m, r * 2.3, 2, r * 1.6); k.ground.solid(k.m, r * 1.6, 2, r * 2.3); });
  });
}

/** The hearth of a smith under its hood: one stands before it on the side of +z. */
export function hearth(k, x, z, { ry = 0, y = 0, lit = true, up = 4 } = {}) {
  k.sub(x, y, z, ry, () => {
    k.box("soot_brick", 1.9, 0.8, 1.2, 0, 0.4, 0, { solid: true }); k.box("soot_brick", 1.9, 1.9, 0.2, 0, 1.6, -0.55); for (const e of [-1, 1]) k.box("soot_brick", 0.2, 1.1, 1.0, e * 0.85, 1.3, -0.05);
    k.box("charcoal", 1.4, 0.12, 0.8, 0, 0.84, 0); for (let n = 0; n < 26; n++) k.ball("charcoal", k.between(0.05, 0.1), k.between(-0.6, 0.6), 0.9, k.between(-0.35, 0.35), { seg: 6 });
    if (lit) { for (let n = 0; n < 16; n++) k.ball("ember", k.between(0.04, 0.08), k.between(-0.3, 0.3), 0.93, k.between(-0.22, 0.2), { seg: 6 }); k.ball("fire", 0.12, 0, 0.93, 0, { sy: 0.6 }); k.halo(0, 1.05, 0.1, 2.2, 0.5, 0xff6a20); k.light(0, 1.5, 0.7, 13, 11, 0xff7a30, false); }
    k.put(hoodShape(), "rust", 0, 1.85, 0); k.cyl("rust", 0.2, 0.2, up - 2.7, 0, 2.7 + (up - 2.7) / 2, -0.1, { seg: 12 });
    for (let n = 0; n < 4; n++) k.box("iron", 0.02, 0.03, 0.9, -0.45 + n * 0.12, 0.96, 0.35, { rx: 0.05 });
  });
}
let hood = null;

const hoodShape = () => hood ??= (() => { const g = new THREE.CylinderGeometry(0.28, 1.28, 0.9, 4, 1, true, Math.PI / 4); g.translate(0, 0.45, 0); g.scale(1, 1, 0.66); return g.toNonIndexed(); })();

/** Bellows as long as a man, moved by a rod from above. */
export function bellows(k, x, y, z, { ry = 0, speed = 1.4, still = false } = {}) {
  k.sub(x, y, z, ry, () => {
    k.box("wood_dark", 1.3, 0.05, 0.75, 0, 0.3, 0); k.cyl("iron", 0.05, 0.03, 0.6, 0.9, 0.32, 0, { along: "x", seg: 8 }); for (const e of [-1, 1]) k.box("wood_dark", 0.08, 0.6, 0.08, e * 0.5, 0, 0.3), k.box("wood_dark", 0.08, 0.6, 0.08, e * 0.5, 0, -0.3);
    const top = k.part(0.62, 0.34, 0, () => { k.box("wood_dark", 1.3, 0.05, 0.75, -0.65, 0.3, 0); for (let n = 1; n < 5; n++) k.box("paint:0.24,0.15,0.09", 1.22, 0.05, 0.7 - (n % 2) * 0.1, -0.62, n * 0.055, 0); k.box("iron", 0.03, 1.2, 0.03, -1.15, 0.9, 0); });
    top.rotation.z = -0.1; if (!still) k.update((dt, t, now) => { top.rotation.z = -0.13 + Math.sin(t * speed * { low: 0.6, normal: 1, high: 1.4 }[now.water.state]) * 0.13; });
  });
}

/** A millstone in its wooden drum with the hopper above; flour runs into a sack on the side of +z. */
export function millstone(k, x, z, { y = 0, r = 0.75, speed = 1.6, ry = 0, run = true } = {}) {
  k.sub(x, y, z, ry, () => {
    k.box("wood_dark", r * 2.5, 0.7, r * 2.5, 0, 0.35, 0, { solid: true }); k.cyl("zone_7_stone", r, r, 0.24, 0, 0.82, 0, { seg: 24 });
    const s = k.part(0, 1.06, 0, () => { k.cyl("zone_7_stone", r, r, 0.22, 0, 0, 0, { seg: 24 }); for (let n = 0; n < 8; n++) k.box("paint:0.2,0.19,0.17", r * 0.8, 0.012, 0.03, Math.cos(n * 0.785) * r * 0.5, 0.112, Math.sin(n * 0.785) * r * 0.5, { ry: -n * 0.785 }); k.cyl("iron", 0.05, 0.05, 0.2, 0, 0.15, 0); });
    if (run) k.update((dt, t, now) => { s.rotation.y += dt * speed * { low: 0.45, normal: 1, high: 1.7 }[now.water.state]; });
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.08, 1.5, 0.08, a * r * 0.95, 1.4, b * r * 0.95); for (const a of [-1, 1]) k.box("wood_dark", r * 2, 0.07, 0.07, 0, 1.75, a * r * 0.4);
    k.put(funnel(), "wood", 0, 1.55, 0, { s: 0.55 }); k.box("compost", 0.6, 0.05, 0.6, 0, 1.95, 0);
    k.box("wood", 0.22, 0.04, 0.6, 0, 0.62, r * 1.25 + 0.2, { rx: 0.5 });
  });
}
let cone = null; const funnel = () => cone ??= (() => { const g = new THREE.CylinderGeometry(1, 0.2, 1, 4, 1, true, Math.PI / 4); g.translate(0, 0.5, 0); return g.toNonIndexed(); })();

/** A boat of planks, l long, along z. */
export function boat(k, x, y, z, l = 4.2, { ry = 0, rz = 0, m = "wood", w = 1.15, seats = true, ribs = false, solid = false, rx = 0, hold = 1 } = {}) {
  k.tilt(x, y, z, rx, ry, rz, () => {
    const at = (t, u) => { const p = 1 - Math.abs(t) ** 2.6, h = 0.16 * Math.abs(t) ** 3; return [u * (0.12 + p * (w / 2 - 0.12)), h, t * l / 2]; }, rows = [];
    const sides = [[-1, 0.44], [-0.94, 0.24], [-0.72, 0.03], [0, 0], [0.72, 0.03], [0.94, 0.24], [1, 0.44]];
    for (let n = 0; n <= 14; n++) { const t = -1 + n / 7; let v = 0; rows.push(sides.slice(0, Math.ceil(7 * hold)).map(([u, h], i) => { const [px, py, pz] = at(t, u); if (i) v += 0.24; return [px, py + h * (0.85 + 0.25 * Math.abs(t) ** 3), pz, pz, 4 + v * 0.98]; })); }
    k.strip(m, rows); k.strip(m, rows.map((r) => r.map(([a, b, c, d, e]) => [a * 0.95, b + 0.03, c, d, e])), { flip: true });
    for (const e of [-1, 1]) for (let n = 0; n < 14; n++) { const [ax, ay, az] = at(-1 + n / 7, e), [bx, by, bz] = at(-1 + (n + 1) / 7, e); k.box("wood_dark", 0.07, 0.05, Math.hypot(bx - ax, bz - az) + 0.03, (ax + bx) / 2, (ay + by) / 2 + 0.46, (az + bz) / 2, { ry: Math.atan2(bx - ax, bz - az) }); }
    if (seats) for (const t of [-0.45, 0.05, 0.5]) k.box("wood", (at(t, 1)[0]) * 2 - 0.04, 0.04, 0.24, 0, 0.3, t * l / 2);
    if (ribs) for (let n = 1; n < 12; n++) { const t = -1 + n / 6, q = at(t, 1)[0]; k.box("wood_dark", q * 1.7, 0.05, 0.05, 0, 0.05, t * l / 2); for (const e of [-1, 1]) k.box("wood_dark", 0.05, 0.42, 0.05, e * q * 0.95, 0.25, t * l / 2, { rz: e * -0.12 }); }
    if (solid && !k.hold) k.sub(0, 0.25, 0, 0, () => k.ground.solid(k.m, w, 0.6, l * 0.9));
  });
}

/** Lamps over the quay, by [x, z, height of the lamp]. top: where the ceiling is. */
export function lamps(k, room, list, o = {}) {
  const mid = (room.x1 - room.x0) / 2, half = (room.x1 + room.x0) / 2;
  for (const [x, z, h] of list) { const top = (room.roof ?? "vault") === "vault" ? room.spring + room.rise * Math.sqrt(Math.max(0, 1 - ((x - mid) / half) ** 2)) : room.spring; k.lamp(x, top, z, { rope: Math.max(0.1, top - h - 0.4), power: 12, range: 13, ...o }); }
}
export const sign = (k, room, words, z, y, height = 0.7) => k.text(words, room.x1 - 0.03, y, z, { ry: -R, height });
export { BED_Y, PATH_Y, R };

/** An open hatch to the street in the vault over x, z: the vault is cut there, over it stands a shaft of brick with a
 *  grating, and above that is the sky. What light comes down is that of the hour. */
export function shaft(k, room, x, z, day, { w = 1.5, power = 1, bars = "rust", wall = room.wall ?? "brick" } = {}) {
  const mid = (room.x1 - room.x0) / 2, half = (room.x1 + room.x0) / 2, roof = room.roof ?? "vault", height = (a) => room.spring + (roof === "vault" ? room.rise * Math.sqrt(Math.max(0, 1 - ((a - mid) / half) ** 2)) : 0);
  hatch(k, [room.over ?? wall], x, z, Math.min(height(x - w / 2), height(x + w / 2)), Math.max(height(x - w / 2), height(x + w / 2), Math.abs(x - mid) < w / 2 ? height(mid) : 0), day, { w, power, bars, wall });
}
/** The hatch itself. through: the materials it is cut into; low, high: where the vault is over its two edges. */
export function hatch(k, through, x, z, low, high, day, { w = 1.5, power = 1, bars = "rust", wall = "brick", range = 17, up = 2.4 } = {}) {
  const foot = low - 0.1, top = high + up, h = top - foot;
  for (const m of through) k.cut(m, x - w / 2, x + w / 2, z - w / 2, z + w / 2, low - 0.4, high + 0.4);
  for (const [a, b, c, d] of [[w + 0.4, 0.2, 0, -w / 2 - 0.1], [w + 0.4, 0.2, 0, w / 2 + 0.1], [0.2, w, -w / 2 - 0.1, 0], [0.2, w, w / 2 + 0.1, 0]]) k.box(wall, a, h, b, x + c, foot + h / 2, z + d);
  for (let n = 0; n < 7; n++) k.box(bars, 0.04, 0.06, w, x - w / 2 + (n + 0.5) * w / 7, top - 0.7, z); k.box(bars, w, 0.05, 0.05, x, top - 0.65, z);
  for (let y = foot + 0.35; y < top - 0.8; y += 0.32) k.box("iron", 0.34, 0.03, 0.03, x, y, z - w / 2 + 0.09);   // the rungs of the one who cleans it
  k.box(skyMaterial([0.5, 0.56, 0.62].map((v) => v * (0.035 + day * 2.4))), w, 0.02, w, x, top - 0.02, z);
  if (day > 0.04) { beam(k, x, z, w * 0.94, foot + h * 0.8, PATH_Y, day * 0.085 * Math.min(1.3, power)); k.halo(x, foot + 0.1, z, w * 2, day * 0.16, 0xa9c0d6); }
  k.light(x, foot - 0.9, z, (1.6 + day * 27) * power, range, 0xb4c8da, false).day = true;
}
/** Daylight that stands in the damp air under a hatch. */
export function beam(k, x, z, w, y1, y0, strength) {
  const g = new THREE.CylinderGeometry(w * 0.5, w * 0.8, y1 - y0, 28, 1, true); g.translate(0, (y0 + y1) / 2, 0);
  k.mesh(g, beamMaterial(strength), x, 0, z).renderOrder = 3;
}
const beams = new Map();
function beamMaterial(strength) {
  const id = strength.toFixed(3);
  if (!beams.has(id)) beams.set(id, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uStrength: { value: strength } },
    vertexShader: "varying vec2 vAt; varying vec3 vSee, vFace; void main() { vAt = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vSee = -p.xyz; vFace = normalMatrix * normal; gl_Position = projectionMatrix * p; }",
    // its edges are soft: thin where one looks along a side of it, and gone at the floor
    fragmentShader: "varying vec2 vAt; varying vec3 vSee, vFace; uniform float uStrength; void main() { float edge = abs(dot(normalize(vFace), normalize(vSee))); gl_FragColor = vec4(vec3(0.62, 0.74, 0.86) * uStrength * pow(edge, 2.5) * smoothstep(0.0, 0.75, vAt.y) * smoothstep(0.0, 1.2, length(vSee)), 1.0); }" }));
  return beams.get(id);
}
const skies = new Map(); export const skyMaterial = (c) => { const id = c.map((v) => v.toFixed(2)).join(); if (!skies.has(id)) skies.set(id, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); return skies.get(id); };

/** Rooms behind a wall, by their plan. The frame lies on the threshold: z leads away from the path. rooms: [{x0, x1, z0, z1,
 *  h, arch}]; doors between them or to the front: [{x, z, along: "x"|"z", w, h}] on the shared wall. Walls are `thick`. */
export function plan(k, rooms, doors, { wall = "concrete", floor = "concrete", over = null, y = PATH_Y, thick = 0.3, holes: more = [] } = {}) {
  const cuts = [...doors, ...more];
  for (const r of rooms) {
    const w = r.wall ?? wall, h = r.h ?? 2.5, arch = r.arch ?? 0, mid = (r.x0 + r.x1) / 2, half = (r.x1 - r.x0) / 2;
    // the inner face of each wall with its doors
    const side = (fixed, a, b, axis, face) => {
      const holes = cuts.filter((d) => (axis === "z" ? d.along === "x" && Math.abs(d.z - fixed) < thick + 0.02 && d.x > a && d.x < b : d.along === "z" && Math.abs(d.x - fixed) < thick + 0.02 && d.z > a && d.z < b)).map((d) => { const c = axis === "z" ? d.x : d.z; return [c - d.w / 2, c + d.w / 2, y + d.h]; }).sort((p, q) => p[0] - q[0]);
      const top = arch && axis === "z" ? Array.from({ length: 13 }, (_, n) => { const t = Math.PI * n / 12; return [mid + Math.cos(t) * half, y + h + Math.sin(t) * arch]; }) : [[b, y + h], [a, y + h]], line = [...top, [a, y]];
      for (const [p, q, t] of holes) line.push([p, y], [p, t], [q, t], [q, y]);
      line.push([b, y]);
      k.sheet(w, line, [], axis === "z" ? (u, v) => [u, v, fixed] : (u, v) => [fixed, v, u], axis === "z" ? [0, 0, face] : [face, 0, 0]);
    };
    side(r.z0, r.x0, r.x1, "z", 1); side(r.z1, r.x0, r.x1, "z", -1); side(r.x0, r.z0, r.z1, "x", 1); side(r.x1, r.z0, r.z1, "x", -1);
    if (arch) { const n = 12, rows = []; for (const z of [r.z0, r.z1]) { let v = 0, last = null; rows.push(Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n), p = [mid + Math.cos(t) * half, y + h + Math.sin(t) * arch]; if (last) v += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; return [p[0], p[1], z, z, v]; })); } k.strip(r.over ?? over ?? w, rows); }
    else k.box(r.over ?? over ?? w, r.x1 - r.x0 + 0.1, 0.1, r.z1 - r.z0 + 0.1, mid, y + h + 0.05, (r.z0 + r.z1) / 2);
    k.box(r.floor ?? floor, r.x1 - r.x0 + 0.1, 0.1, r.z1 - r.z0 + 0.1, mid, y - 0.05, (r.z0 + r.z1) / 2);
    k.floor(r.x0 + 0.27, r.x1 - 0.27, r.z0 + 0.27, r.z1 - 0.27, y);
  }
  for (const d of doors) {
    // the lining of the opening
    const t = d.thick ?? thick, m = d.m ?? wall;
    k.sub(d.x, y, d.z, d.along === "x" ? 0 : R, () => { for (const e of [-1, 1]) k.box(m, 0.02, d.h, t + 0.04, e * (d.w / 2 + 0.01), d.h / 2, 0); k.box(m, d.w, 0.02, t + 0.04, 0, d.h + 0.01, 0); k.box(d.floor ?? floor, d.w, 0.1, t + 0.04, 0, -0.051, 0); k.floor(-d.w / 2 + 0.2, d.w / 2 - 0.2, -t / 2 - 0.45, t / 2 + 0.45, 0); });
  }
}

/** A leaf of a door that stands open: hinged at x, z, turned by open. */
export function leaf(k, x, z, w, h, open, { m = "army_green", y = PATH_Y, steel = true, solid = true } = {}) {
  k.sub(x, y, z, open, () => {
    k.box(m, w, h, steel ? 0.07 : 0.05, w / 2, h / 2, 0, { solid });
    if (steel) { for (const v of [0.2, 0.5, 0.8]) k.box(m, w - 0.08, 0.07, 0.03, w / 2, h * v, 0.05); for (const v of [0.15, 0.85]) k.cyl("iron", 0.03, 0.03, 0.2, 0, h * v, 0, { seg: 8 }); k.cyl("iron", 0.13, 0.13, 0.025, w * 0.62, h * 0.52, 0.12, { along: "z", seg: 14, open: true }); k.box("iron", 0.24, 0.02, 0.02, w * 0.62, h * 0.52, 0.12); k.box("iron", 0.02, 0.24, 0.02, w * 0.62, h * 0.52, 0.12); k.cyl("iron", 0.02, 0.02, 0.12, w * 0.62, h * 0.52, 0.07, { along: "z", seg: 8 }); }
    else { for (const v of [0.18, 0.82]) k.box("wood_dark", w - 0.1, 0.1, 0.03, w / 2, h * v, 0.04); k.box("iron", 0.03, 0.12, 0.05, w - 0.1, h * 0.5, 0.05); }
  });
}
