// Narrow passages behind the wall of a room: crossings in rows and columns, joined at random but always the same way, so
// that every crossing can be reached. Some of the crossings are rooms. The frame is that of `plan`: z leads away from the
// wall, x runs against the water.

import { PATH_Y } from "./river.js";
import { plan } from "./parts.js";

/** cols, rows: how many crossings; step: metres between them; first: metres from the wall to the first row; mid: the column
 *  (it may be a half) that lies at x = 0. rooms: {"i,j": {x, z, h, arch, wall, floor}} with half the width and the length of a
 *  room in place of a crossing. entrances: columns with a passage to the front wall. loops: how many more ways there are than
 *  needed, 0 to 1. gates: more openings, as the doors of `plan`, for a passage of one's own from outside. Returns {at(i, j) -> [x, z], links, far, size, dead, route(i, j)}: far is the number of crossings to the
 *  nearest entrance, dead the crossings that lead nowhere, route the crossings on the shortest way out. */
export function* maze(k, { cols, rows, step = 5, first = 3.5, mid = (cols - 1) / 2, rooms = {}, entrances = [0], loops = 0.2, narrow = 0.68, h = 2.2, walls = ["brick_wall"], floor = "stone", lining = "zone_1_slabs", gates = [] }) {
  const at = (i, j) => [(i - mid) * step, first + j * step], size = (i, j) => { const r = rooms[`${i},${j}`]; return r ? [r.x, r.z] : [narrow + 0.04, narrow + 0.04]; }, links = new Map(), all = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { links.set(`${i},${j}`, []); all.push([i, j]); }
  const join = (a, b) => { links.get(`${a}`).push(b); links.get(`${b}`).push(a); }, joined = (a, b) => links.get(`${a}`).some((q) => `${q}` === `${b}`), beside = ([i, j]) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter((q) => links.has(`${q}`));
  // a tree through all of them, then some ways more
  const seen = new Set([`${entrances[0]},0`]), path = [[entrances[0], 0]];
  while (path.length) { const here = path.at(-1), next = beside(here).filter((q) => !seen.has(`${q}`)); if (!next.length) { path.pop(); continue; } const q = k.pick(next); seen.add(`${q}`); join(here, q); path.push(q); }
  for (const a of all) for (const b of beside(a)) if ((b[0] > a[0] || b[1] > a[1]) && !joined(a, b) && k.chance(loops)) join(a, b);
  const far = new Map(entrances.map((i) => [`${i},0`, 0])), queue = entrances.map((i) => [i, 0]);
  while (queue.length) { const p = queue.shift(); for (const q of links.get(`${p}`)) if (!far.has(`${q}`)) { far.set(`${q}`, far.get(`${p}`) + 1); queue.push(q); } }
  const parts = [], doors = [...gates];
  for (const [i, j] of all) {
    const [x, z] = at(i, j), [sx, sz] = size(i, j), r = rooms[`${i},${j}`], wall = r?.wall ?? walls[(i * 2 + j) % walls.length];
    parts.push({ x0: x - sx, x1: x + sx, z0: z - sz, z1: z + sz, h: r?.h ?? 1.95, arch: r ? r.arch ?? 0 : 0.45, wall, floor: r?.floor, over: r?.over });
    for (const [a, b] of links.get(`${i},${j}`)) {
      if (a < i || b < j) continue;
      const [u, v] = at(a, b), [tx, tz] = size(a, b), along = a > i, gap = along ? u - tx - x - sx : v - tz - z - sz;
      if (gap < 1.2) throw new Error(`no room for the passage between ${i},${j} and ${a},${b}`);
      if (along) { parts.push({ x0: x + sx + 0.3, x1: u - tx - 0.3, z0: z - narrow, z1: z + narrow, h, wall }); for (const d of [x + sx + 0.15, u - tx - 0.15]) doors.push({ x: d, z, along: "z", w: 1.1, h: 1.9 }); }
      else { parts.push({ x0: x - narrow, x1: x + narrow, z0: z + sz + 0.3, z1: v - tz - 0.3, h, wall }); for (const d of [z + sz + 0.15, v - tz - 0.15]) doors.push({ x, z: d, along: "x", w: 1.1, h: 1.9 }); }
    }
  }
  for (const i of entrances) { const [x, z] = at(i, 0), [, sz] = size(i, 0); parts.push({ x0: x - narrow, x1: x + narrow, z0: 0.3, z1: z - sz - 0.3, h, wall: walls[0] }); doors.push({ x, z: 0.15, along: "x", w: 1.1, h: 1.95 }, { x, z: z - sz - 0.15, along: "x", w: 1.1, h: 1.9 }); }
  for (let n = 0; n < parts.length; n += 12) { plan(k, parts.slice(n, n + 12), [], { wall: walls[0], floor, holes: doors }); yield; }
  plan(k, [], doors, { wall: lining, floor });
  const edge = parts.reduce((b, p) => [Math.min(b[0], p.x0), Math.max(b[1], p.x1), Math.max(b[2], p.z1)], [0, 0, 0]);
  k.gloom(edge[0] - 0.4, edge[1] + 0.4, 0.25, edge[2] + 0.4, PATH_Y - 1, PATH_Y + 4);
  const route = (i, j) => { const way = [[i, j]]; while (far.get(`${way.at(-1)}`) > 0) way.push(links.get(`${way.at(-1)}`).find((q) => far.get(`${q}`) < far.get(`${way.at(-1)}`))); return way; };
  return { at, links, far, size, route, dead: all.filter((p) => links.get(`${p}`).length === 1 && far.get(`${p}`) > 0 && !rooms[`${p}`]) };
}
