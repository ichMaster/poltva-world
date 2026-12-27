// Furniture and tools of the people of the river. Each function takes the kit first and draws in its present frame, with
// y = 0 on the floor unless a height is given.

export const CLOTHS = ["cloth:0.5,0.46,0.37", "cloth:0.36,0.16,0.12", "cloth:0.24,0.29,0.27", "cloth:0.5,0.42,0.26", "cloth:0.18,0.22,0.3", "cloth:0.42,0.38,0.33", "cloth:0.29,0.2,0.24", "cloth:0.33,0.36,0.24", "cloth:0.56,0.52,0.45"];
const PAINTS = ["paint:0.42,0.36,0.26", "paint:0.2,0.27,0.25", "paint:0.45,0.24,0.17", "paint:0.3,0.27,0.22", "paint:0.5,0.45,0.35"];

export function barrel(k, x, z, { y = 0, s = 1, lying = false, ry = 0, m = "wood_dark", solid = true } = {}) {
  k.sub(x, y, z, ry, () => k.tilt(0, lying ? 0.32 * s : 0, lying ? -0.42 * s : 0, lying ? Math.PI / 2 : 0, 0, 0, () => {
    k.lathe(m, [[0, 0], [0.25, 0], [0.3, 0.2], [0.32, 0.42], [0.3, 0.64], [0.25, 0.84], [0.25, 0.82], [0, 0.82]], 0, 0, 0, { s, seg: 14 });
    for (const [h, r] of [[0.1, 0.281], [0.28, 0.312], [0.56, 0.312], [0.74, 0.281]]) k.cyl("rust", r * s, r * s, 0.035 * s, 0, h * s, 0, { open: true, seg: 14 });
  }));
  if (solid && !k.hold) k.sub(x, y + 0.42 * s, z, ry, () => k.ground.solid(k.m, 0.56 * s, 0.84 * s, lying ? 0.84 * s : 0.56 * s));
}

export function crate(k, x, y, z, { w = 0.6, h = 0.4, d = 0.42, ry = 0, m = "wood", solid = true } = {}) {
  k.sub(x, y, z, ry, () => {
    for (const e of [-1, 1]) for (let n = 0; n < 3; n++) { k.box(m, w, h / 3 - 0.012, 0.02, 0, h * (n + 0.5) / 3, e * (d / 2 - 0.01)); k.box(m, 0.02, h / 3 - 0.012, d - 0.04, e * (w / 2 - 0.01), h * (n + 0.5) / 3, 0); }
    k.box(m, w - 0.04, 0.02, d - 0.04, 0, 0.02, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.04, h, 0.04, a * (w / 2 - 0.04), h / 2, b * (d / 2 - 0.04));
    if (solid && !k.hold) k.sub(0, h / 2, 0, 0, () => k.ground.solid(k.m, w, h, d));
  });
}

export function table(k, x, z, w, d, { h = 0.78, m = "wood", legs = "wood_dark", ry = 0, solid = true, y = 0 } = {}) {
  k.sub(x, y, z, ry, () => {
    const n = Math.max(1, Math.round(d / 0.24)); for (let i = 0; i < n; i++) k.box(m, w, 0.045, d / n - 0.006, 0, h - 0.022, -d / 2 + (i + 0.5) * d / n);
    for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(legs, 0.07, h - 0.045, 0.07, a * (w / 2 - 0.08), (h - 0.045) / 2, b * (d / 2 - 0.08)); k.box(legs, 0.04, 0.09, d - 0.2, a * (w / 2 - 0.08), h - 0.1, 0); }
    if (solid && !k.hold) k.sub(0, h / 2, 0, 0, () => k.ground.solid(k.m, w, h, d));
  });
}

export const stool = (k, x, z, { h = 0.45, y = 0 } = {}) => { k.box("wood", 0.32, 0.04, 0.32, x, y + h, z, { ry: k.between(-0.5, 0.5) }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.04, h, 0.04, x + a * 0.11, y + h / 2, z + b * 0.11); };
export const bench = (k, x, z, l, { ry = 0, h = 0.44, m = "wood", y = 0 } = {}) => k.sub(x, y, z, ry, () => { k.box(m, l, 0.05, 0.32, 0, h, 0, { solid: true }); for (const e of [-1, 1]) k.box("wood_dark", 0.08, h, 0.28, e * (l / 2 - 0.2), h / 2, 0); });

/** A bed along x, its head at -x. */
export function bed(k, x, z, { ry = 0, w = 0.8, l = 1.85, y = 0, cloth, high = false, solid = true, child = false } = {}) {
  if (child) { w = 0.6; l = 1.2; }
  k.sub(x, y, z, ry, () => {
    const low = 0.34, floors = high ? [low, 1.35] : [low];
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("wood_dark", 0.06, high ? 1.9 : 0.55, 0.06, a * l / 2, high ? 0.95 : 0.275, b * w / 2);
    for (const h of floors) {
      for (const b of [-1, 1]) k.box("wood", l, 0.12, 0.04, 0, h, b * w / 2);
      k.box("straw", l - 0.08, 0.12, w - 0.06, 0, h + 0.06, 0); k.box("cloth:0.6,0.56,0.47", 0.36, 0.09, w * 0.75, -l / 2 + 0.24, h + 0.16, 0, { rz: 0.12 });
      k.box(cloth ?? k.pick(CLOTHS), l * 0.68, 0.075, w + 0.02, l * 0.13, h + 0.14, 0, { rz: k.between(-0.015, 0.015) });
      k.box(k.pick(CLOTHS), 0.3, 0.05, w * 0.98, l * 0.34, h + 0.19, 0);
    }
    if (solid && !k.hold) k.sub(0, high ? 0.9 : 0.3, 0, 0, () => k.ground.solid(k.m, l, high ? 1.7 : 0.6, w));
  });
}

export const cup = (k, x, y, z, m = "tin") => k.cyl(m, 0.032, 0.04, 0.09, x, y + 0.045, z, { seg: 9 });
export const bowl = (k, x, y, z, m = "clay") => k.lathe(m, [[0.03, 0], [0.09, 0.03], [0.12, 0.075], [0.11, 0.075], [0.08, 0.04], [0, 0.02]], x, y, z, { seg: 12 });
export const pot = (k, x, y, z, s = 1, m = "iron") => { k.lathe(m, [[0, 0], [0.13, 0], [0.17, 0.08], [0.17, 0.22], [0.15, 0.24], [0.14, 0.22], [0, 0.2]], x, y, z, { s, seg: 14 }); for (const e of [-1, 1]) k.box(m, 0.05 * s, 0.02 * s, 0.05 * s, x + e * 0.19 * s, y + 0.19 * s, z); };
export const bucket = (k, x, y, z, { m = "tin", s = 1, full = null } = {}) => { k.lathe(m, [[0, 0], [0.12, 0], [0.16, 0.3], [0.15, 0.3], [0.115, 0.02], [0, 0.02]], x, y, z, { s, seg: 14 }); if (full) k.cyl(full, 0.148 * s, 0.148 * s, 0.01, x, y + 0.26 * s, z, { seg: 14 }); };
export const bottle = (k, x, y, z, { m = "glass_green", s = 1 } = {}) => k.lathe(m, [[0, 0], [0.045, 0], [0.048, 0.02], [0.048, 0.17], [0.018, 0.23], [0.016, 0.3], [0.02, 0.305]], x, y, z, { s, seg: 10 });
export const jug = (k, x, y, z, { m = "glass_blue", s = 1 } = {}) => { k.lathe(m, [[0, 0], [0.13, 0], [0.15, 0.05], [0.15, 0.3], [0.06, 0.42], [0.05, 0.5]], x, y, z, { s, seg: 14 }); k.cyl("wood", 0.045 * s, 0.05 * s, 0.07 * s, x, y + 0.52 * s, z, { seg: 8 }); };
export const jar = (k, x, y, z, { fill = "compost", s = 1, lid = "tin" } = {}) => { k.cyl(fill, 0.05 * s, 0.05 * s, 0.13 * s, x, y + 0.07 * s, z, { seg: 10 }); k.cyl("glass", 0.058 * s, 0.058 * s, 0.18 * s, x, y + 0.09 * s, z, { seg: 10, open: true }); k.cyl(lid, 0.05 * s, 0.05 * s, 0.03 * s, x, y + 0.19 * s, z, { seg: 10 }); };
export const sack = (k, x, y, z, { s = 1, m = "sluice_works_sacking", ry = 0, lying = false } = {}) => { if (lying) k.ball(m, 0.36 * s, x, y + 0.13 * s, z, { sx: 1, sy: 0.38, sz: 0.62 }); else { k.ball(m, 0.3 * s, x, y + 0.27 * s, z, { sx: 0.85, sy: 1, sz: 0.7 }); k.cyl(m, 0.06 * s, 0.1 * s, 0.14 * s, x, y + 0.58 * s, z, { seg: 8 }); } if (!k.hold && !lying) k.sub(x, y + 0.3 * s, z, ry, () => k.ground.solid(k.m, 0.4 * s, 0.6 * s, 0.35 * s)); };
export const heap = (k, m, x, z, r, h, { y = 0, solid = true } = {}) => { k.lathe(m, [[r, 0], [r * 0.8, h * 0.3], [r * 0.5, h * 0.68], [r * 0.18, h * 0.95], [0, h]], x, y, z, { seg: 13 }); if (solid && !k.hold) k.sub(x, y + h / 2, z, 0, () => k.ground.solid(k.m, r * 1.2, h, r * 1.2)); };
export const plank = (k, x, y, z, l, { ry = 0, rx = 0, rz = 0, m = "wood", w = 0.2 } = {}) => k.box(m, l, 0.035, w, x, y, z, { ry, rx, rz });

/** Planks stacked with laths between them. */
export const stack = (k, x, z, l, rows, { ry = 0, m = "wood", w = 0.9, y = 0 } = {}) => k.sub(x, y, z, ry, () => { for (let r = 0; r < rows; r++) { for (let n = 0; n < Math.round(w / 0.24); n++) k.box(m, l + k.between(-0.1, 0.1), 0.05, 0.21, k.between(-0.05, 0.05), 0.09 + r * 0.085, -w / 2 + 0.12 + n * 0.24); for (const e of [-0.35, 0.35]) k.box("wood_dark", 0.05, 0.035, w, e * l, 0.045 + r * 0.085, 0); } if (!k.hold) k.sub(0, rows * 0.045, 0, 0, () => k.ground.solid(k.m, l, rows * 0.09, w)); });

/** Shelves along x, their back at -z. fill(k, x0, x1, y, row): what stands on each. */
export function shelf(k, x, z, w, h, rows, { ry = 0, d = 0.34, m = "wood", y = 0, fill, back = true, solid = true } = {}) {
  k.sub(x, y, z, ry, () => {
    for (const e of [-1, 1]) k.box("wood_dark", 0.05, h, d, e * w / 2, h / 2, 0);
    if (back) k.box(m, w, h, 0.02, 0, h / 2, -d / 2);
    for (let r = 0; r < rows; r++) { const sy = 0.1 + r * (h - 0.15) / Math.max(1, rows - (back ? 0 : 0.001)); k.box(m, w - 0.05, 0.03, d - 0.02, 0, sy, 0); fill?.(k, -w / 2 + 0.06, w / 2 - 0.06, sy + 0.015, r); }
    if (solid && !k.hold) k.sub(0, h / 2, 0, 0, () => k.ground.solid(k.m, w, h, d));
  });
}

const SPINES = ["paint:0.34,0.13,0.1", "paint:0.16,0.2,0.15", "paint:0.28,0.22,0.14", "paint:0.13,0.15,0.2", "paint:0.42,0.34,0.2", "paint:0.2,0.12,0.09"];
export function books(k, x0, x1, y, { h = 0.33, gaps = 0.06 } = {}) {
  for (let x = x0; x < x1;) { if (k.chance(gaps)) { x += k.between(0.08, 0.3); continue; } const w = k.between(0.035, 0.085), t = k.between(h * 0.8, h * 1.1); k.box(k.pick(SPINES), w, t, k.between(0.2, 0.27), x + w / 2, y + t / 2, 0, { rz: k.chance(0.05) ? 0.15 : 0 }); x += w + 0.003; }
}
export const bookHeap = (k, x, y, z, n) => { for (let i = 0; i < n; i++) k.box(k.pick(SPINES), 0.28, 0.06, 0.38, x + k.between(-0.02, 0.02), y + 0.03 + i * 0.061, z, { ry: k.between(-0.2, 0.2) }); };
export const openBook = (k, x, y, z, ry = 0) => k.sub(x, y, z, ry, () => { for (const e of [-1, 1]) k.box("paper", 0.24, 0.025, 0.33, e * 0.12, 0.02, 0, { rz: e * 0.07 }); });

/** A little stove with its pipe; it burns. */
export function stove(k, x, z, { pipe = 2.4, lit = true, light = true, y = 0, ry = 0 } = {}) {
  k.sub(x, y, z, ry, () => {
    k.box("iron", 0.5, 0.52, 0.42, 0, 0.4, 0, { solid: true }); k.box("rust", 0.56, 0.04, 0.48, 0, 0.68, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("iron", 0.04, 0.16, 0.04, a * 0.2, 0.08, b * 0.16);
    k.box("rust", 0.26, 0.2, 0.02, 0, 0.42, 0.22); if (lit) { k.box("fire", 0.18, 0.05, 0.01, 0, 0.34, 0.235); k.halo(0, 0.36, 0.3, 0.9, 0.4, 0xff8a3a); if (light) k.light(0, 0.6, 0.6, 3.5, 6, 0xff8a40, false); }
    k.cyl("rust", 0.055, 0.055, pipe - 0.7, 0.12, 0.7 + (pipe - 0.7) / 2, -0.1, { seg: 9 }); pot(k, -0.1, 0.7, 0.02, 0.8);
  });
}

/** A line with washing between two places. */
export function washing(k, x0, y, z0, x1, z1, { n, sag = 0.16, small = false } = {}) {
  const l = Math.hypot(x1 - x0, z1 - z0), turn = Math.atan2(-(z1 - z0), x1 - x0), many = n ?? Math.max(2, Math.floor(l / 0.62));
  k.rope(x0, y, z0, x1, y, z1, sag);
  for (let i = 0; i < many; i++) {
    const t = (i + 0.5) / many + k.between(-0.02, 0.02), w = small ? k.between(0.18, 0.3) : k.between(0.3, 0.55), h = small ? k.between(0.2, 0.4) : k.between(0.4, 0.95);
    k.cloth(k.pick(CLOTHS), w, h, x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t, { ry: turn, wave: 0.03 });
  }
}

/** Where people live: a cell w wide along x with its back at z = 0 and its open side at z = d. */
export function home(k, x, z, w, d, { ry = 0, y = 0, h = 2.05, wood = "wood", cloths = CLOTHS, walls = "cloth", open = null, light = 0.5, kids = null, extra = null, front = true, life = true, back = null } = {}) {
  k.sub(x, y, z, ry, () => {
    const c = k.pick(cloths), a = k.pick(cloths), side = k.chance(0.5) ? 1 : -1, child = kids ?? k.chance(0.35);
    for (const e of [-1, 1]) { k.box("wood_dark", 0.08, h, 0.08, e * (w / 2 - 0.04), h / 2, d - 0.05, { solid: true }); k.box("wood_dark", 0.06, 0.07, d, e * (w / 2 - 0.04), h - 0.04, d / 2); }
    k.box("wood_dark", w, 0.08, 0.07, 0, h - 0.04, d - 0.05);
    if (back) k.box(back, w, h, 0.03, 0, h / 2, 0.02);
    for (const e of [-1, 1]) if (walls === "boards") { for (let n = 0; n < Math.round(d / 0.24); n++) k.box(wood, 0.025, h - 0.1 - k.between(0, 0.12), 0.225, e * (w / 2 - 0.03), h / 2 - 0.04, 0.12 + n * 0.24); if (!k.hold) k.sub(e * (w / 2 - 0.03), h / 2, d / 2, 0, () => k.ground.solid(k.m, 0.06, h - 0.2, d - 0.1)); }
    else if (walls === "cloth") k.cloth(a, d - 0.15, h - 0.12, e * (w / 2 - 0.04), h - 0.06, d / 2, { ry: Math.PI / 2, solid: true });
    if (front) { const part = open ?? k.between(0.35, 0.6), cw = w * (1 - part) - 0.1; k.cloth(c, cw, h - 0.1, side * (w / 2 - 0.05 - cw / 2), h - 0.05, d - 0.05, { solid: true, wave: 0.09 }); }
    // the bed along the back or along the side
    const high = k.chance(0.3) && h > 1.95;
    if (w > 2.05 && k.chance(0.6)) bed(k, side * (w / 2 - 1.02), 0.48, { ry: side > 0 ? Math.PI : 0, high, cloth: k.pick(cloths) }); else bed(k, side * (w / 2 - 0.5), d / 2 - 0.12, { ry: Math.PI / 2, high, l: Math.min(1.85, d - 0.35), cloth: k.pick(cloths) });
    const o = -side * (w / 2 - 0.42);
    table(k, o, 0.4, 0.62, 0.5, { h: 0.66, m: wood }); cup(k, o - 0.12, 0.66, 0.42); bowl(k, o + 0.1, 0.66, 0.32); if (life) k.candle(o + 0.2, 0.66, 0.5, { light: k.chance(light) }); else k.candle(o + 0.2, 0.66, 0.5, { dead: true });
    k.box(wood, 0.95, 0.03, 0.2, o * 0.7, 1.42, 0.13); for (let n = 0; n < 5; n++) { const sx = o * 0.7 - 0.38 + n * 0.18; k.pick([() => bottle(k, sx, 1.435, 0.13, { s: 0.7 }), () => cup(k, sx, 1.435, 0.13), () => bookHeap(k, sx, 1.435, 0.13, 1), () => jar(k, sx, 1.435, 0.13, { s: 0.8 }), () => {}])(); }
    for (let n = 0; n < 2; n++) k.cloth(k.pick(cloths), 0.42, k.between(0.7, 1.05), -side * (w / 2 - 0.09), 1.75, d * 0.55 + n * 0.45, { ry: Math.PI / 2, wave: 0.03 });
    if (child) { bed(k, side * (w / 2 - 0.95), d - 0.62, { child: true, ry: 0, solid: w > 2.6 }); k.ball("paint:0.5,0.16,0.12", 0.07, o * 0.5, 0.07, d * 0.6); k.box("paint:0.2,0.3,0.4", 0.1, 0.1, 0.1, o * 0.5 + 0.2, 0.05, d * 0.7, { ry: 0.5 }); }
    if (!child && k.chance(0.5)) crate(k, o, 0, d - 0.55, { ry: k.between(-0.2, 0.2) });
    k.box(k.pick(cloths), w * 0.45, 0.012, 0.75, 0, 0.012, d * 0.62, { ry: k.between(-0.1, 0.1) });
    extra?.(k, w, d, side);
  });
}

/** The telephone of a station: a box with a crank, two bells and the hand piece on its rest. It hangs on a wall, facing +z. */
export function phone(k, x, y, z, { ry = 0, desk = false, m = "oak" } = {}) {
  k.sub(x, y, z, ry, () => {
    if (desk) k.box(m, 0.4, 0.02, 0.3, 0, 0.01, 0.05);
    const up = desk ? 0.02 : 0;
    k.box(m, 0.27, 0.36, 0.15, 0, up + 0.18, 0); k.box("wood_dark", 0.31, 0.025, 0.19, 0, up + 0.37, 0); k.box("wood_dark", 0.31, 0.025, 0.19, 0, up + 0.012, 0);
    for (const e of [-1, 1]) { k.ball("brass", 0.05, e * 0.062, up + 0.44, 0.03, { sy: 0.62 }); k.cyl("iron", 0.006, 0.006, 0.05, e * 0.062, up + 0.4, 0.03, { seg: 5 }); }
    k.ball("brass", 0.013, 0, up + 0.43, 0.04);                                       // the clapper
    k.cyl("brass", 0.008, 0.008, 0.07, 0.165, up + 0.16, 0, { along: "x", seg: 6 }); k.box("brass", 0.012, 0.1, 0.014, 0.198, up + 0.12, 0); k.cyl("wood_dark", 0.013, 0.013, 0.06, 0.225, up + 0.075, 0, { along: "x", seg: 8 });
    k.lathe("iron", [[0.022, 0], [0.026, 0.03], [0.045, 0.06], [0.04, 0.062], [0.018, 0.03]], 0, up + 0.2, 0.075, { rx: Math.PI / 2, seg: 14 });  // what one speaks into
    // the rest and the hand piece
    k.box("brass", 0.05, 0.014, 0.014, -0.155, up + 0.28, 0); for (const e of [-1, 1]) k.box("brass", 0.012, 0.012, 0.06, -0.182, up + 0.285, e * 0.022);
    k.cyl("darkness", 0.017, 0.015, 0.17, -0.18, up + 0.2, 0.01, { seg: 9 }); k.lathe("iron", [[0.018, 0], [0.034, 0.03], [0.03, 0.034], [0, 0.03]], -0.18, up + 0.285, 0.01, { seg: 12 });
    k.rope(-0.18, up + 0.115, 0.01, -0.1, up + 0.03, 0.06, 0.05, { m: "darkness", r: 0.005 });
    k.box("paper", 0.12, 0.07, 0.002, 0, up + 0.29, 0.077);
  });
}

/** What keeps the calls: a tin roller on a spindle, a needle arm and a clockwork with its horn. */
export function recorder(k, x, y, z, ry = 0) {
  k.sub(x, y, z, ry, () => {
    k.box("wood_dark", 0.46, 0.09, 0.3, 0, 0.045, 0); k.box("oak", 0.42, 0.012, 0.26, 0, 0.096, 0);
    for (const e of [-1, 1]) k.box("brass", 0.016, 0.13, 0.06, e * 0.15, 0.165, 0);
    k.update(turning(k.part(0, 0.2, 0, () => { k.cyl("copper", 0.055, 0.055, 0.22, 0, 0, 0, { along: "x", seg: 20 }); for (let n = 0; n < 8; n++) k.cyl("wood_dark", 0.0565, 0.0565, 0.004, -0.09 + n * 0.026, 0, 0, { along: "x", seg: 20, open: true }); k.cyl("iron", 0.01, 0.01, 0.4, 0, 0, 0, { along: "x", seg: 6 }); k.box("brass", 0.012, 0.09, 0.012, 0.2, 0.03, 0); }), "x", 1.6));
    k.box("brass", 0.012, 0.012, 0.13, -0.02, 0.265, -0.07, { rx: 0.35 }); k.lathe("brass", [[0.012, 0], [0.02, 0.1], [0.05, 0.2], [0.11, 0.27], [0.1, 0.268]], -0.02, 0.25, -0.12, { rx: -0.7, seg: 18 });
    for (let n = 0; n < 3; n++) { k.cyl("copper", 0.05, 0.05, 0.2, 0.36, 0.05 + n * 0.0, -0.1 + n * 0.11, { along: "x", seg: 14 }); }
    k.box("paper", 0.16, 0.006, 0.22, -0.36, 0.005, 0.02, { ry: 0.2 });
  });
}
export const turning = (part, axis, speed) => (dt) => { part.rotation[axis] += dt * speed; };

export function wheel(k, x, y, z, r, { m = "rust", spokes = 5, thick = 0.03, along = "x", ry = 0 } = {}) {
  k.sub(x, y, z, ry + (along === "x" ? Math.PI / 2 : 0), () => {
    for (let n = 0; n < 16; n++) { const a = (n + 0.5) / 16 * Math.PI * 2; k.box(m, 2 * Math.PI * r / 16 + thick * 0.5, thick, thick, Math.cos(a) * r, Math.sin(a) * r, 0, { rz: a + Math.PI / 2 }); }
    for (let n = 0; n < spokes; n++) k.box(m, r, thick * 0.8, thick * 0.6, Math.cos(n / spokes * 6.283) * r / 2, Math.sin(n / spokes * 6.283) * r / 2, 0, { rz: n / spokes * 6.283 }); k.cyl(m, 0.05, 0.05, 0.12, 0, 0, 0, { along: "z", seg: 10 });
  });
}
export const gauge = (k, x, y, z, { ry = 0, r = 0.11, hand = 0.8, glow = false } = {}) => k.sub(x, y, z, ry, () => { k.cyl("brass", r, r, 0.05, 0, 0, 0, { along: "z", seg: 20 }); k.cyl(glow ? "dial" : "paint:0.78,0.76,0.66", r * 0.86, r * 0.86, 0.012, 0, 0, 0.024, { along: "z", seg: 20 }); for (let n = 0; n < 9; n++) { const a = -0.7 + n * 0.57; k.box("darkness", 0.004, 0.018, 0.003, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, 0.031, { rz: a - Math.PI / 2 }); } k.box("paint:0.5,0.08,0.06", 0.006, r * 0.75, 0.004, Math.cos(hand) * r * 0.3, Math.sin(hand) * r * 0.3, 0.033, { rz: hand - Math.PI / 2 }); });
export const pipe = (k, pts, r = 0.1, m = "rust") => { for (let n = 1; n < pts.length; n++) { const [a, b] = [pts[n - 1], pts[n]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), way = Math.abs(d[0]) > 0.7 * l ? "x" : Math.abs(d[1]) > 0.7 * l ? "y" : "z"; k.cyl(m, r, r, l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { along: way, seg: 12, open: true }); k.ball(m, r * 1.12, ...b); for (let j = 1; j < l / 2.4; j++) { const t = j * 2.4 / l; k.cyl(m, r * 1.25, r * 1.25, 0.05, a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t, { along: way, seg: 12 }); } } };
export const post = (k, x, z, h, { m = "wood_dark", w = 0.16, y = 0 } = {}) => k.box(m, w, h, w, x, y + h / 2, z, { solid: true });
export const chain = (k, x, y0, y1, z) => { for (let y = y0; y < y1; y += 0.09) k.box("chain", 0.045, 0.1, 0.014, x, y, z, { ry: (Math.round((y - y0) / 0.09) % 2) * Math.PI / 2 }); };

/** Tools that hang side by side on a wall: facing +z. */
export function tools(k, x, y, z, w, { ry = 0, kinds = ["hammer", "saw", "tongs", "axe", "chisel"] } = {}) {
  k.sub(x, y, z, ry, () => {
    k.box("wood", w, 0.08, 0.03, 0, 0, 0);
    for (let u = -w / 2 + 0.12, n = 0; u < w / 2 - 0.05; u += 0.2, n++) ({
      hammer: () => { k.box("wood", 0.03, 0.32, 0.025, u, -0.2, 0.03); k.box("iron", 0.13, 0.05, 0.05, u, -0.04, 0.035); }, saw: () => { k.box("small_things_steel", 0.09, 0.42, 0.006, u, -0.25, 0.03, { rz: 0.06 }); k.box("wood", 0.1, 0.12, 0.025, u, -0.02, 0.03); },
      tongs: () => { for (const e of [-1, 1]) k.box("iron", 0.016, 0.5, 0.016, u + e * 0.02, -0.26, 0.03, { rz: e * 0.07 }); }, axe: () => { k.box("wood", 0.03, 0.48, 0.025, u, -0.24, 0.03); k.box("iron", 0.14, 0.12, 0.02, u + 0.05, -0.08, 0.035); },
      chisel: () => { k.box("wood", 0.03, 0.12, 0.03, u, -0.07, 0.03); k.box("small_things_steel", 0.022, 0.2, 0.01, u, -0.22, 0.03); }, ladle: () => { k.box("iron", 0.014, 0.4, 0.014, u, -0.2, 0.03); k.ball("iron", 0.05, u, -0.42, 0.05, { sy: 0.7 }); }, brush: () => { k.box("wood", 0.03, 0.2, 0.02, u, -0.1, 0.03); k.box("straw", 0.09, 0.12, 0.03, u, -0.24, 0.03); },
      hook: () => { k.box("iron", 0.012, 0.2, 0.012, u, -0.12, 0.03); k.cyl("iron", 0.04, 0.04, 0.012, u, -0.24, 0.03, { along: "z", seg: 9, open: true }); }, rope: () => { for (let r = 0; r < 3; r++) k.cyl("rope", 0.1 - r * 0.012, 0.1 - r * 0.012, 0.03, u, -0.14, 0.03 + r * 0.02, { along: "z", seg: 14, open: true }); },
    })[kinds[n % kinds.length]]();
  });
}
export { PAINTS };
