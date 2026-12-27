// What one meets in the tunnel itself: the wire on its hooks, boards with distances, lamps, gratings to the street, drains,
// pipes, stains, chalk, and things left behind. Everything keeps off the path or lies flat on it.

import { BED_Y, PATH_Y } from "./river.js";
import { NAMES, WIRED } from "./plan.js";
import { R, skyMaterial } from "./parts.js";
import { barrel, bucket, chain, crate, heap, pipe, plank, sack } from "./things.js";

const Y = PATH_Y;
const CHALK = ["НЕ СПІШИ", "вода +2\n12.X.88", "тут сухо", "Михась ніс 4", "Лесь був тут\nОлесь теж", "далі слизько", "ХТО ЧИТАЄ — ТОЙ ІДЕ", "ще трохи", "грійся", "Яринка → 41 лист", "не співати,\nпадає тиньк", "половина", "?", "стій і слухай", "риба пішла вниз\n3.IV.79", "Левко + Марта", "Дмитро йшов\nі вчив роль", "сірника нема",
  "лічив кроки: 1204", "|||| |||| ||", "ґрати, дощ", "МИЛО В СУХОМУ БРОДІ", "вертепу сюди", "обережно, цегла", "тут губиться луна", "дріт міняли\n2086", "дріт міняли\n2071", "назад 300, вперед 300"];

/** Where the wire runs: s between two places of a river. */
const wired = (river, s) => (WIRED[river.id] ?? []).some(([a, b]) => s > a && s < b);
const torn = (river, s) => (WIRED[river.id] ?? []).some(([a, b]) => (s >= b && s < b + 26) || (s <= a && s > a - 26));
/** The next places of a river on both sides of s, with the metres to them. */
function nextPlaces(river, s) {
  const known = (r) => NAMES[r.id] && NAMES[r.id].kind !== "find", up = river.rooms.filter((r) => known(r) && r.s > s).sort((a, b) => a.s - b.s)[0], down = river.rooms.filter((r) => known(r) && r.s < s).sort((a, b) => b.s - a.s)[0];
  let low = down && [NAMES[down.id].name, s - down.s];
  if (!low && river.leaves) { const j = river.leaves.room, o = river.leaves.river.rooms.filter((r) => known(r) && r.id !== j.id).sort((a, b) => Math.abs(a.s - j.s) - Math.abs(b.s - j.s))[0]; if (o) low = [NAMES[o.id].name, s + Math.abs(o.s - j.s)]; }
  return [low, up && [NAMES[up.id].name, up.s - s]];
}
const round = (m) => String(Math.max(5, Math.round(m / 5) * 5));

export function dress(k, u, about) {
  const { river, stretch, a, b } = u, look = stretch.look, len = b - a, mid = (a + b) / 2, sec = (s) => river.section(s, look), home = Math.min(...river.rooms.filter((r) => NAMES[r.id]?.kind === "settlement").map((r) => Math.max(0, Math.abs(r.s - mid) - r.L)), 9999);
  const at = (s, side, y, draw, turn = 0) => k.along(river, s, side, y, turn, draw), wallAt = (s, y, e = 1) => e * river.wall(s, y, look), inner = (s) => { const p = sec(s); return [p.edge, p.half]; };
  // ---- the wire ----
  const h = Math.min(2.25, sec(mid).spring + sec(mid).rise * 0.55), point = (s) => { const [x, z] = river.at(s, wallAt(s, h) - 0.12); return [x - k.x, h, z - k.z]; };
  if (wired(river, mid)) {
    const n = Math.max(1, Math.round(len / 6));
    for (let i = 0; i < n; i++) { const s = a + len * i / n, p = point(s), q = point(a + len * (i + 1) / n); k.rope(...p, ...q, 0.13, { m: "cable", r: 0.009 }); at(s, wallAt(s, h) - 0.06, h, () => { k.box("iron", 0.14, 0.02, 0.02, 0, -0.02, 0); k.cyl("oyster", 0.028, 0.034, 0.06, -0.06, 0.0, 0, { seg: 8 }); }); }
  } else if (torn(river, mid)) { const s = river.rooms.some((r) => Math.abs(r.to - a) < 1) ? a : b, e = s === a ? 1 : -1, p = point(s), q = point(s + e * 5); k.rope(...p, ...q, 0.2, { m: "cable", r: 0.009 }); const [x, z] = river.at(s + e * 6.4, sec(s).half - 0.5); k.rope(...q, x - k.x, Y + 0.03, z - k.z, 0.3, { m: "cable", r: 0.009 }); }
  // ---- boards and marks ----
  const room = [u.stretch.a, u.stretch.b].map((r) => r && Math.min(Math.abs(r.from - mid), Math.abs(r.to - mid))), number = Math.floor(mid / 240) !== Math.floor((mid - len) / 240);
  if (number || room.some((d) => d !== null && d < 14)) {
    const [low, high] = nextPlaces(river, mid), words = [low && `← ${low[0].toUpperCase()} ${round(low[1])}`, high && `${high[0].toUpperCase()} ${round(high[1])} →`].filter(Boolean).join("\n"), y = Math.min(1.75, sec(mid).spring + 0.5);
    if (words) at(mid, wallAt(mid, y + 0.15) - 0.07, y, () => k.board(words, 0, 0, 0, { ry: -R, height: 0.15, m: "wood" }));
  } else if (k.chance(0.42)) { const s = mid + k.between(-8, 8), y = k.between(1.1, 1.6); at(s, wallAt(s, y + 0.2) - 0.05, y, () => k.text(k.pick(CHALK), 0, 0, 0, { ry: -R, height: k.between(0.11, 0.2), hand: true, worn: 0.9, colour: k.pick(["#d9d8cc", "#d9d8cc", "#c7a56a", "#a9bcc4"]) })); }
  // ---- light ----
  if (home < 80) { const s = mid, top = sec(s).spring + sec(s).rise; at(s, 1.0, 0, () => k.lamp(0, top - 0.12, 0, { rope: Math.max(0.15, top - 3), power: 9, range: 13 })); }
  else if (k.chance(0.16)) { const s = mid + k.between(-6, 6), top = sec(s).spring + sec(s).rise; at(s, 0.9, 0, () => k.lamp(0, top - 0.12, 0, { rope: Math.max(0.15, top - 2.9), dead: true })); }
  // a grating to the street, every two hundred metres or so
  if (Math.floor((mid + 90) / 190) !== Math.floor((mid + 90 - len) / 190) && look !== "pipe") {
    const s = mid - 5, p = sec(s), w = 1.1, top = p.spring + p.rise * Math.sqrt(1 - ((0.9 + w / 2) / p.half) ** 2) - 0.1;
    at(s, 0.9, 0, () => { for (const [c, d, x, z] of [[w + 0.3, 0.15, 0, -w / 2 - 0.07], [w + 0.3, 0.15, 0, w / 2 + 0.07], [0.15, w, -w / 2 - 0.07, 0], [0.15, w, w / 2 + 0.07, 0]]) k.box("zone_1_slabs", c, 2, d, x, top + 1, z); for (let n = 0; n < 6; n++) k.box("rust", 0.035, 0.05, w, -w / 2 + (n + 0.5) * w / 6, top + 0.1, 0); k.box("rust", w, 0.04, 0.04, 0, top + 0.14, 0); k.box(skyMaterial([0.5, 0.56, 0.62].map((v) => v * (0.08 + about.day * 1.5))), w, 0.02, w, 0, top + 1.95, 0);
      k.halo(0, top - 0.1, 0, 2.8, 0.08 + about.day * 0.22, 0xa9c0d6); k.light(0, top - 0.8, 0, 2.5 + about.day * 11, 12, 0xb4c8da, false); heap(k, "compost", 0.3, 0.2, 0.5, 0.06, { y: Y, solid: false }); for (let n = 0; n < 9; n++) k.box(k.pick(["paper", "zone_7_ochre", "wood"]), 0.1, 0.006, 0.07, k.between(-0.5, 0.9), Y + 0.01, k.between(-0.8, 0.8), { ry: k.rnd() * 3 }); });
    if (about.rain) k.sound("ambience_rain", ...local(k, river, s, 0.9), 0.35, 12);
  }
  // ---- what the wall lets in, and what lies about ----
  const things = Math.floor(k.between(1, 4)), far = -1;
  for (let n = 0; n < things; n++) {
    const s = a + len * (n + k.between(0.2, 0.8)) / things, p = sec(s), [edge, half] = inner(s);
    k.pick([
      () => { const y = k.between(0.6, 1.1), r = k.between(0.22, 0.5); at(s, wallAt(s, y, far) + 0.03, y, () => { k.sub(0, 0, 0, R, () => { k.cyl("zone_1_slabs", r + 0.12, r + 0.12, 0.16, 0, 0, 0, { along: "z", seg: 18 }); k.cyl("darkness", r, r, 0.17, 0, 0, 0.01, { along: "z", seg: 18 }); k.fall(r * 1.1, 0, about.level - y, 0, 0.1, { out: 0.25 }); }); }); if (k.chance(0.4)) k.sound("ambience_trickle", ...local(k, river, s, -half + 0.3), 0.4, 11); },
      () => { const e = k.pick([1, -1]); for (let q = 0; q < 6; q++) { const y = k.between(0.5, p.spring + p.rise * 0.6), z = k.between(-0.9, 0.9); at(s + z, wallAt(s + z, y, e) - e * 0.015, y, () => k.box(k.pick(["zone_1_calcite", "moss", "moss", "zone_7_calcite"]), 0.03, k.between(0.3, 0.9), k.between(0.1, 0.45), 0, 0, 0, { rx: k.between(-0.2, 0.2) })); } },
      () => at(s, half - 0.22, Y, () => { heap(k, k.pick(["silt", "sluice_works_rubble", "compost"]), 0, 0, k.between(0.25, 0.4), k.between(0.08, 0.2), { solid: false }); }),
      () => at(s, half - 0.2, Y, () => { for (let q = 0; q < 3; q++) k.box("rotten", 0.05, k.between(1.0, 1.5), 0.2, -0.06 * q, 0.55, q * 0.24, { rz: -0.14 }); }),
      () => at(s, 0, BED_Y, () => { for (let q = 0; q < 4; q++) k.box(k.pick(["brick_wall", "zone_1_slabs", "stone"]), k.between(0.4, 1.0), k.between(0.3, 0.7), k.between(0.3, 0.8), k.between(-half + 0.6, edge - 0.7), k.between(0.5, 1.15), k.between(-1.2, 1.2), { ry: k.rnd() * 3, rx: k.between(-0.3, 0.3), rz: k.between(-0.3, 0.3) }); }),
      () => at(s, -half * 0.5, about.level, () => k.pick([() => barrel(k, 0, 0, { y: -0.35, lying: true, s: 0.9, m: "rotten", solid: false, ry: k.rnd() * 3 }), () => crate(k, 0, -0.25, 0, { m: "rotten", solid: false, ry: k.rnd() }), () => plank(k, 0, 0.02, 0, 2.2, { ry: k.rnd() * 3, m: "rotten" }), () => { for (let q = 0; q < 3; q++) k.cyl("wood_dark", 0.05, 0.03, k.between(1, 2.2), k.between(-0.5, 0.5), 0.03, q * 0.2, { along: "z", ry: k.between(-0.8, 0.8), seg: 6 }); }])()),
      () => { const y = Math.min(p.spring + p.rise * 0.72, 3.4); at(s, 0, 0, () => { for (let q = 0; q < 5; q++) k.rope(k.between(-1, 1), y + p.rise * 0.22, k.between(-1, 1), k.between(-1.2, 1.2), y - k.between(0, 0.7), k.between(-1, 1), -0.08, { r: 0.01, m: "wood_dark" }); }); },
      () => at(s, edge + 0.1, Y, () => { k.cyl("iron", 0.09, 0.12, 0.22, 0, 0.1, 0, { seg: 10 }); k.cyl("rust", 0.16, 0.16, 0.03, -0.12, -0.2, 0, { along: "x", open: true, seg: 12 }); }),
      () => at(s, half - 0.26, Y, () => k.pick([() => bucket(k, 0, 0, 0, {}), () => sack(k, 0, 0, 0, { s: 0.7 }), () => crate(k, 0, 0, 0, { w: 0.4, h: 0.3, d: 0.4, solid: false, m: "rotten" }), () => { for (let q = 0; q < 4; q++) k.box("brick_wall", 0.24, 0.07, 0.12, k.between(-0.1, 0.1), 0.035 + (q > 2 ? 0.07 : 0), q * 0.15 - 0.2, { ry: k.between(-0.5, 0.5) }); }])()),
    ])();
  }
  // pipes that follow the wall in the newer pieces
  if (["slab", "pipe", "dark"].includes(look) && Math.sin(Math.round(a / 96) * 2.4) > -0.1) { const y = Math.min(2.6, p0(sec(mid))), n = 4; for (let i = 0; i < n; i++) for (const [o, r, m] of [[0, 0.09, "rust"], [0.24, 0.05, "iron_painted"]]) { const s0 = a + len * i / n, s1 = a + len * (i + 1) / n, f = (s) => { const [x, z] = river.at(s, wallAt(s, y - o, -1) + 0.2); return [x - k.x, y - o, z - k.z]; }; const c = f(s0), d = f(s1); k.rope(...c, ...d, 0, { m, r, seg: 7 }); if (!o) at(s0, wallAt(s0, y, -1) + 0.1, y, () => k.box("iron", 0.26, 0.05, 0.06, 0, -0.11, 0)); } }
}
const p0 = (p) => p.spring + p.rise * 0.45;
const local = (k, river, s, side) => { const [x, z] = river.at(s, side); return [x - k.x, 0.8, z - k.z]; };
