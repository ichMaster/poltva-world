// The walls, vaults and quays: the tunnel between two rooms, and the shell of a room.

import { BED_Y, HALL_END, LOOKS, PATH_Y } from "./river.js";

const ARC = 20, LAY = 2600;
const measured = (points) => { let v = 0; return points.map(([side, y], n) => { if (n) v += Math.hypot(side - points[n - 1][0], y - points[n - 1][1]); return [side, y, v]; }); };
export const waterOf = (river) => ({ colour: river.colour, way: river.leaves ? -1 : 1 });

/** Outline of a tunnel from the bed on one side over the vault to the bed on the other. */
export function profile(p, bottom = BED_Y, parts = ARC) {
  const row = [[-p.half, bottom]];
  for (let n = 0; n <= parts; n++) { const a = Math.PI * (1 - n / parts); row.push([Math.cos(a) * p.half, p.spring + Math.sin(a) * p.rise]); }
  row.push([p.half, bottom]);
  return row;
}

/** The tunnel from a to b. The kit stands at the beginning and is not turned. */
export function tunnel(kit, stretch, a, b, level) {
  const { river, look } = stretch, k = LOOKS[look], lay = LAY * Math.round(a / LAY), step = (b - a) / Math.max(1, Math.round((b - a) / 1.5));
  const ribbon = (row) => {
    const rows = [];
    for (let s = a; s < b + 1e-6; s += step) rows.push(row(river.section(s, look), s).map(([side, y, v]) => { const [x, z] = river.at(s, side); return [x - kit.x, y, z - kit.z, s - lay, v]; }));
    return rows;
  };
  kit.strip(k.wall, ribbon((p, s) => {
    const row = [[-p.half, river.bed(s) - 0.1], [-p.half, p.spring * 0.5]];
    for (let n = 0; n <= ARC; n++) { const t = Math.PI * (1 - n / ARC); row.push([Math.cos(t) * p.half, p.spring + Math.sin(t) * p.rise]); }
    row.push([p.half, PATH_Y - 0.05]);
    return measured(row);
  }));
  kit.strip(k.path, ribbon((p, s) => measured([[p.half, PATH_Y], [p.edge + 0.04, PATH_Y], [p.edge, PATH_Y - 0.05], [p.edge, river.bed(s)]])));
  kit.strip(k.bed, ribbon((p, s) => [[p.edge, river.bed(s), 0], [-p.half, river.bed(s), p.edge + p.half]]));
  const rows = ribbon((p) => [[p.edge, level, 0], [(p.edge - p.half) / 2, level, (p.edge + p.half) / 2], [-p.half, level, p.edge + p.half]]);
  kit.waterStrip(rows, waterOf(river));
}

/** Walls, vault, bed, water and quays of a room, in its own frame: x to the side of the path, z along the water. */
export function shell(kit, room, level) {
  const { x0, x1, L, spring, rise, river } = room, wall = room.wall ?? "brick", over = room.over ?? wall, half = (x0 + x1) / 2, mid = (x1 - x0) / 2, edge = room.edge ?? 1, far = room.far;
  const roof = room.roof ?? "vault", arc = roof === "vault" ? ARC : 0;
  // the outline of the room, seen along the water
  const top = (n) => { const t = Math.PI * (1 - n / arc); return [mid + Math.cos(t) * half, spring + Math.sin(t) * rise]; };
  const lid = roof === "vault" ? Array.from({ length: arc + 1 }, (_, n) => top(n)) : roof === "gable" ? [[-x0, spring], [mid, spring + rise], [x1, spring]] : [[-x0, spring], [x1, spring]];
  const outline = [[-x0, BED_Y - 0.1], ...lid, [x1, BED_Y - 0.1]];
  if (roof !== "none") {
    const across = measured(lid), rows = [], n = Math.ceil(L * 2 / 3);
    for (let k = 0; k <= n; k++) { const z = -L + 2 * L * k / n; rows.push(across.map(([x, y, v]) => [x, y, z, z, v])); }
    kit.strip(over, rows);
  }
  // side walls with their doors
  const doors = room.doors ?? [];
  if (room.gives) { const s = room.stream ?? "low", p = river.net.rivers[room.gives].section(room.side < 0 ? x0 : x1, s); doors.push({ side: room.side ?? 1, outline: profile(p).map(([a, y]) => [(room.side ?? 1) > 0 ? -a : a, y < 0 ? BED_Y - 0.1 : y]), stream: p }); }
  for (const side of [-1, 1]) {
    const x = side > 0 ? x1 : -x0, holes = doors.filter((d) => (d.side ?? 1) === side).map((d) => d.outline ?? doorway(d));
    // a hole that reaches the ground is a notch in the outline
    kit.sheet(wall, notched([-L, L, BED_Y - 0.1, spring], holes), holes.filter((h) => !low(h)), (u, v) => [x, v, u], [-side, 0, 0]);
  }
  for (const d of doors) if (d.outline) ring(kit, d.outline, (u, v, out) => [(d.side > 0 ? x1 : -x0) - d.side * out, v, u], Math.PI / 2, room.ring);
  // end walls with the mouths of the tunnel
  for (const end of [-1, 1]) {
    const closed = room.closed === end, s = room.s + end * L, st = river.stretches.find((q) => end > 0 ? q.a === room : q.b === room), p = !closed && st && river.section(s, st.look);
    if (!closed && !st) throw new Error(`${room.id}: no tunnel at ${end}`);
    const hole = closed ? [] : [profile(p, BED_Y - 0.1)];
    kit.sheet(room.ends ?? wall, closed ? outline : notchedOutline(outline, hole[0]), [], (u, v) => [u, v, end * L], [0, 0, -end]);
    if (!closed) {
      ring(kit, hole[0], (u, v, out) => [u, v, end * (L - out)], 0, room.ring);
      kit.floor(p.edge + 0.22, Math.min(p.half - 0.34, river.wall(s, PATH_Y + 1.72, st.look) - 0.12), end > 0 ? L - 0.45 : -L - 0.4, end > 0 ? L + 0.4 : -L + 0.45, PATH_Y);
    }
  }
  kit.box(room.bed ?? "silt", x0 + x1, 0.1, L * 2, mid, BED_Y - 0.05, 0);
  kit.water(-x0, x1, -L, L, level, { ...waterOf(river), s: room.s - LAY * Math.round(room.s / LAY) });
  if (room.quay !== false) {
    const cut = doors.filter((d) => d.stream), q = room.path ?? "stone";
    if (room.gives && far !== undefined) kit.sub(0, 0, L - 2.2, Math.PI / 2, () => bridge(kit, 0, -far - 0.4, edge + 0.4, 1.5));   // from the path to the stream over there
    for (const [a, b, side] of far === undefined ? [[edge, x1, 1]] : [[edge, x1, 1], [-x0, -far, -1]]) {
      const c = cut.find((d) => d.side === side), gap = c && (side > 0 ? [-c.stream.edge, c.stream.half] : [-c.stream.half, c.stream.edge]);
      const parts = gap ? [[-L, gap[0]], [gap[1], L]] : [[-L, L]];
      for (const [z0, z1] of parts) {
        if (z1 - z0 < 0.05) continue;
        kit.box(q, b - a, PATH_Y - BED_Y, z1 - z0, (a + b) / 2, (PATH_Y + BED_Y) / 2, (z0 + z1) / 2);
        kit.floor(side > 0 ? a + 0.18 : a + 0.3, side > 0 ? b - 0.3 : b - 0.18, z0 === -L ? z0 + 0.3 : z0 + 0.1, z1 === L ? z1 - 0.3 : z1 - 0.1, PATH_Y);
      }
      if (c) {
        // into the stream, and over its water
        const p = c.stream, zp = side > 0 ? [-p.half + 0.34, -p.edge - 0.22] : [p.edge + 0.22, p.half - 0.34], wallX = side > 0 ? x1 : -x0;
        kit.floor(wallX - 0.45, wallX + 0.45, zp[0], zp[1], PATH_Y);
        const [g0, g1] = gap, x = side > 0 ? Math.min(a + 1.5, b - 1) : b - 1.4;
        bridge(kit, x, g0 - 0.35, g1 + 0.35, 1.5);
        if (side > 0 && gap[0] - -L < 1.2) throw new Error(`${room.id} is too short for its stream`);
      }
    }
  }
}

/** Boards over the water, along z. */
export function bridge(kit, x, z0, z1, w = 1.4, { y = PATH_Y + 0.07, rails = true, m = "wood" } = {}) {
  kit.deck(x - w / 2, x + w / 2, z0, z1, y, { m, inset: 0.08 });
  if (rails) for (const e of [-1, 1]) kit.rail(x + e * (w / 2 - 0.04), z0 + 0.25, x + e * (w / 2 - 0.04), z1 - 0.25, y);
}

const doorway = ({ z, w, h, y = PATH_Y, arch = false }) => {
  if (!arch) return [[z - w / 2, y], [z - w / 2, y + h], [z + w / 2, y + h], [z + w / 2, y]];
  const r = w / 2, s = y + h - r * (arch === true ? 1 : arch), row = [[z - r, y]];
  for (let n = 0; n <= 12; n++) { const a = Math.PI * (1 - n / 12); row.push([z + Math.cos(a) * r, s + Math.sin(a) * (y + h - s)]); }
  return [...row, [z + r, y]];
};
const low = (h) => Math.min(...h.map((p) => p[1])) < -1;
function notched([u0, u1, v0, v1], holes) {
  const cuts = holes.filter(low).sort((a, b) => Math.min(...a.map((p) => p[0])) - Math.min(...b.map((p) => p[0]))), row = [[u0, v1], [u0, v0]];
  for (const c of cuts) row.push(...(c[0][0] < c.at(-1)[0] ? c : c.slice().reverse()).map(([u, v]) => [u, v]));
  row.push([u1, v0], [u1, v1]);
  return row;
}
const notchedOutline = (outline, hole) => { const a = outline[0], b = outline.at(-1); return [...outline.slice(0, -1), b, ...hole.slice().reverse().map(([u, v]) => [u, v])].filter((p, n, l) => n === 0 || Math.hypot(p[0] - l[n - 1][0], p[1] - l[n - 1][1]) > 1e-4 && p !== a); };

/** Cut stones round an opening. to(u, v, out): the place, `out` in front of the wall. */
export function ring(kit, outline, to, turned, m = "zone_1_slabs") {
  if (m === null) return;
  const top = outline.filter((p) => p[1] > -1), centre = [(top[0][0] + top.at(-1)[0]) / 2, Math.min(top[0][1], top.at(-1)[1])], w = 0.34, rows = [];
  let v = 0;
  top.forEach(([u, y], n) => {
    if (n) v += Math.hypot(u - top[n - 1][0], y - top[n - 1][1]);
    const l = Math.hypot(u - centre[0], (y - centre[1]) * 0.8 + 0.001), o = [u + (u - centre[0]) / l * w, y + Math.max(0, y - centre[1]) / l * w];
    rows.push([to(u, y, -0.02), to(u, y, 0.09), to(o[0], o[1], 0.09), to(o[0], o[1], 0)].map((p, k) => [...p, v, [0, 0.11, 0.11 + w, 0.2 + w][k]]));
  });
  const a = rows[0], b = rows.at(-1);
  rows.unshift(a.map((p) => [p[0], BED_Y, p[2], -1.5, p[4]])); rows.push(b.map((p) => [p[0], BED_Y, p[2], v + 1.5, p[4]]));
  // which way it faces depends on the wall: draw it from both sides
  kit.strip(m, rows); kit.strip(m, rows, { flip: true });
}

/** A steel or wooden door that stands open, on a door way in the side wall. */
export function frame(kit, x, z, w, h, { m = "concrete", deep = 0.35, y = PATH_Y, wide = 0.22, side = 1 } = {}) {
  for (const e of [-1, 1]) kit.box(m, deep, h + wide, wide, x, y + (h + wide) / 2, z + e * (w + wide) / 2);
  kit.box(m, deep, wide, w, x, y + h + wide / 2, z);
}
export { HALL_END };
