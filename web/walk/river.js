// The course of the river and of its streams, and the shape of the tunnels along them. s: metres along a water, for the
// river from the hall and down the river, for a stream away from the water it leaves; side: metres to the left of that
// way, which is the side of the path. A room is a straight piece with walls of its own: a settlement, a junction, a find.

export const PATH_Y = 0.3, BED_Y = -1.45, HALL_END = 26.5, STEM = 34;

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

export class River {
  /** points: [x, z] of the map, in the frame of the hall. zero: [x, z] of the place where s is 0, the first point without it. */
  constructor(id, points, zero = null) {
    this.id = id; this.rooms = []; this.stretches = [];
    let line = points;
    for (let round = 0; round < 4; round++) {  // cuts the corners of the map until they are bends
      const next = [line[0]];
      for (let n = 0; n < line.length - 1; n++) for (const t of [0.25, 0.75]) next.push([mix(line[n][0], line[n + 1][0], t), mix(line[n][1], line[n + 1][1], t)]);
      line = [...next, line.at(-1)];
    }
    // one point for every metre
    const lengths = [0];
    for (let n = 1; n < line.length; n++) lengths.push(lengths[n - 1] + Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]));
    let k = 1;
    const at = (d) => {
      if (d < lengths[k - 1]) k = 1;
      while (k < line.length - 1 && lengths[k] < d) k++;
      const t = (d - lengths[k - 1]) / (lengths[k] - lengths[k - 1]);
      return [mix(line[k - 1][0], line[k][0], t), mix(line[k - 1][1], line[k][1], t)];
    };
    let start = 0;
    if (zero) {
      let best = Infinity;
      for (let d = 0; d < lengths.at(-1); d += 0.25) { const p = at(d), far = Math.hypot(p[0] - zero[0], p[1] - zero[1]); if (far < best) { best = far; start = d; } }
    }
    this.first = Math.ceil(-start); this.points = [];
    for (let s = this.first; s + start < lengths.at(-1); s++) this.points.push(at(s + start));
    this.last = this.first + this.points.length - 1;
    this.aim();
  }

  aim() {
    const p = this.points, last = p.length - 1;
    this.ways = p.map((_, n) => {
      const a = p[Math.max(0, n - 2)], b = p[Math.min(last, n + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
  }

  /** Lays the rooms along the water and straightens it there. */
  furnish(rooms) {
    this.rooms = rooms.slice().sort((a, b) => a.s - b.s);
    for (const r of this.rooms) {
      r.river = this; r.from = r.s - r.L; r.to = r.s + r.L;
      if (r.from < this.first || r.to > this.last) throw new Error(`${r.id} lies beyond the end of ${this.id}`);
      const a = this.points[r.from - this.first], b = this.points[r.to - this.first];
      for (let s = r.from; s <= r.to; s++) { const t = (s - r.from) / (r.to - r.from); this.points[s - this.first] = [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }
    }
    this.aim();
    for (const r of this.rooms) {
      const a = this.points[r.from - this.first], b = this.points[r.to - this.first], l = Math.hypot(b[0] - a[0], b[1] - a[1]), way = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      r.way = way;
      for (let s = Math.max(this.first, r.from - 6); s <= Math.min(this.last, r.to + 6); s++) {
        const t = smooth(6, 0, Math.max(r.from - s, s - r.to, 0)), w = this.ways[s - this.first], x = mix(w[0], way[0], t), z = mix(w[1], way[1], t), n = Math.hypot(x, z);
        this.ways[s - this.first] = [x / n, z / n];
      }
    }
    // the tunnel between the rooms, each piece built in its own way
    let look = "brick";
    const add = (from, to, a, b) => { if (to - from < 1) throw new Error(`${b.id} lies in ${a?.id}`); this.stretches.push({ river: this, from, to, look, a, b }); };
    if (this.leaves) { look = this.leaves.room.stream ?? "low"; add(this.leaves.side > 0 ? this.leaves.room.x1 : this.leaves.room.x0, this.rooms[0].from, null, this.rooms[0]); }
    for (let n = 1; n < this.rooms.length; n++) {
      const a = this.rooms[n - 1], b = this.rooms[n]; look = a.after ?? look;
      add(a.hall ? HALL_END : a.to, b.hall ? -HALL_END : b.from, a, b);
    }
  }

  room(s) { return this.rooms.find((r) => s >= r.from && s <= r.to); }

  /** Middle and direction of the water at s. */
  frame(s) {
    const i = Math.min(this.points.length - 1.001, Math.max(0, s - this.first)), n = Math.floor(i), f = i - n;
    const p = this.points[n], q = this.points[n + 1], v = this.ways[n], w = this.ways[n + 1];
    const dx = mix(v[0], w[0], f), dz = mix(v[1], w[1], f), l = Math.hypot(dx, dz);
    return { x: mix(p[0], q[0], f), z: mix(p[1], q[1], f), dx: dx / l, dz: dz / l };
  }

  /** The place in the world for a place on the water: [x, z]. */
  at(s, side) { const f = this.frame(s); return [f.x + f.dz * side, f.z - f.dx * side]; }

  /** Turn about the vertical so that z of a thing points along the water. */
  turn(s) { const f = this.frame(s); return Math.atan2(f.dx, f.dz); }

  /** And back: s and side of a place, looked for near the s given. */
  locate(x, z, from) {
    let s = from;
    for (let n = 0; n < 4; n++) { const f = this.frame(s); s += (x - f.x) * f.dx + (z - f.z) * f.dz; }
    const f = this.frame(s);
    return { s, side: (x - f.x) * f.dz - (z - f.z) * f.dx };
  }

  /** The section of the tunnel at s, between rooms. half: width to the wall, spring: where the vault begins, rise: how high
   *  it goes from there, edge: where the path ends and the water begins. */
  section(s, look = this.look(s)) {
    const k = LOOKS[look], old = Math.sin(s * 0.031) * 0.5 + Math.sin(s * 0.083 + 1) * 0.3;
    const p = { half: k.half + old * k.old, spring: k.spring + old * k.old * 0.5, rise: k.rise - old * k.old, edge: k.edge };
    if (this.id === "trunk") {  // the mouths of the hall are lower
      const t = 1 - smooth(HALL_END + 1, HALL_END + 11, Math.abs(s));
      if (t > 0) { const q = { half: 2.6, spring: 0.3, rise: 2.6, edge: 0.75 }; for (const n in p) p[n] = mix(p[n], q[n], t); }
    }
    return p;
  }

  /** How high the bed lies at s. The river has shallows and holes; in the rooms its bed is even. */
  bed(s) {
    const st = this.stretches.find((q) => s >= q.from && s <= q.to); if (!st) return BED_Y;
    const o = this.id.length, n = Math.sin(s * 0.021 + o) * 0.5 + Math.sin(s * 0.057 + 2 * o) * 0.35 + Math.sin(s * 0.13) * 0.15;
    return BED_Y - n * (n > 0 ? 1.3 : 0.65) * smooth(0, 7, Math.min(s - st.from, st.to - s));
  }

  look(s) { return (this.stretches.find((l) => s >= l.from && s <= l.to) ?? this.stretches[0])?.look ?? "brick"; }

  /** How far from the middle the wall is at a height. */
  wall(s, y, look) {
    const p = this.section(s, look);
    return y <= p.spring ? p.half : p.half * Math.sqrt(Math.max(0, 1 - ((y - p.spring) / p.rise) ** 2));
  }
}

/** How the tunnels are built. The people of the river say: brick, egg, stone, slab, low, white, soot. */
export const LOOKS = {
  brick: { half: 3.15, spring: 1.35, rise: 2.7, edge: 0.95, old: 0.35, wall: "brick", path: "stone", bed: "silt" },
  egg: { half: 2.75, spring: 1.3, rise: 4.1, edge: 0.7, old: 0.12, wall: "brick_arch", path: "stone", bed: "silt" },
  ashlar: { half: 3.0, spring: 1.75, rise: 2.3, edge: 0.85, old: 0.1, wall: "zone_1_slabs", path: "zone_1_paving", bed: "silt" },
  slab: { half: 3.5, spring: 2.95, rise: 0.75, edge: 1.0, old: 0.02, wall: "concrete", path: "concrete", bed: "silt" },
  pipe: { half: 2.9, spring: 1.05, rise: 2.9, edge: 0.6, old: 0.0, wall: "concrete", path: "concrete", bed: "silt" },
  low: { half: 2.6, spring: 1.15, rise: 1.9, edge: 0.65, old: 0.12, wall: "brick_wall", path: "stone", bed: "silt" },
  dark: { half: 2.8, spring: 1.4, rise: 2.4, edge: 0.75, old: 0.25, wall: "zone_1_brick_dark", path: "zone_1_paving", bed: "silt" },
  white: { half: 2.5, spring: 1.5, rise: 1.9, edge: 0.7, old: 0.08, wall: "whitewash", path: "stone", bed: "silt" },
  rust: { half: 2.7, spring: 1.3, rise: 2.2, edge: 0.7, old: 0.2, wall: "soot_brick", path: "zone_1_paving", bed: "ochre" },
};

/** All the waters one walks along, joined where they meet. */
export class Net {
  constructor(route, plan, colours = {}) {
    this.rivers = {};
    for (const r of route.rivers) {
      if (!r.leaves) { this.rivers[r.id] = new River(r.id, r.points, [0, 0]); }
      else {
        const [from, x, z] = r.leaves, parent = this.rivers[from], junction = parent.rooms.find((o) => o.gives === r.id);
        const f = parent.frame(junction.s), side = junction.side ?? 1, nx = f.dz * side, nz = -f.dx * side;
        const stem = [0, 11, 22, STEM].map((d) => [f.x + nx * d, f.z + nz * d]);
        // the stream of the map begins where it is far enough from the straight stem
        const rest = r.points.filter((p) => Math.hypot(p[0] - f.x, p[1] - f.z) > 85);
        this.rivers[r.id] = new River(r.id, [...stem, ...rest]);
        this.rivers[r.id].leaves = { river: parent, room: junction, side };
      }
      const river = this.rivers[r.id]; river.colour = colours[r.id]; river.furnish(plan[r.id]);
      river.ends = [river.stretches[0]?.from ?? river.first, river.rooms.at(-1).to]; if (!r.leaves) river.ends[0] = river.rooms[0].from;
    }
    // for finding the water near a place
    this.cells = new Map();
    for (const r of Object.values(this.rivers)) r.points.forEach((p, n) => {
      const s = r.first + n, [a, b] = r.ends ?? [r.first, r.last];
      if (s < a || s > b) return;
      const key = `${Math.floor(p[0] / 16)},${Math.floor(p[1] / 16)}`;
      if (!this.cells.has(key)) this.cells.set(key, []);
      this.cells.get(key).push([r, s, p[0], p[1]]);
    });
  }

  /** The waters near a place: the nearest s of each. */
  near(x, z, within = 16) {
    const found = new Map(), cx = Math.floor(x / 16), cz = Math.floor(z / 16);
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const [r, s, px, pz] of this.cells.get(`${cx + i},${cz + k}`) ?? []) {
      const d = Math.hypot(px - x, pz - z), old = found.get(r);
      if (d < within && (!old || d < old.d)) found.set(r, { river: r, s, d });
    }
    return [...found.values()].sort((a, b) => a.d - b.d);
  }

  /** The way along the waters from one place to another in metres. Places: {river, s}. */
  way(a, b) {
    const up = (p) => { const list = [p]; let r = p.river; while (r.leaves) { list.push({ river: r.leaves.river, s: r.leaves.room.s, more: r }); r = r.leaves.river; } return list; };
    const A = up(a), B = up(b);
    let sumA = 0;
    for (let n = 0; n < A.length; n++) {
      let sumB = 0;
      for (let m = 0; m < B.length; m++) {
        if (A[n].river === B[m].river) return sumA + sumB + Math.abs(A[n].s - B[m].s);
        sumB += B[m].s;
      }
      sumA += A[n].s;
    }
    return Infinity;
  }
}
