// What stands near the walker is built, what lies far behind is taken away again: the tunnel in pieces of 24 metres and
// the rooms whole. Here is also the answer to where one can walk.

import * as THREE from "./vendor/three.module.js";
import { Kit, within } from "./kit.js";
import { PATH_Y } from "./river.js";
import { shell, tunnel } from "./tunnel.js";
import { dress } from "./dress.js";
import { noise } from "./noise.js";

/** So deep the feet of a swimmer hang; where the water is deeper than this one cannot stand. */
export const FLOAT = 1.36;
const PIECE = 24, NEAR = 100, FAR = 150, STEP_UP = 0.45, STEP_DOWN = 0.45;
const PROBES = [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2], [0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]];

export class World {
  /** assets: {models, people}; builders: how each room is furnished, by its id; about: water level, daylight and the like. */
  constructor(root, net, assets, builders, about) {
    this.root = root; this.net = net; this.assets = assets; this.builders = builders; this.about = about; this.units = []; this.queue = null; this.live = [];
    for (const river of Object.values(net.rivers)) {
      river.net = net;
      river.stretches.forEach((st) => {
        const n = Math.max(1, Math.round((st.to - st.from) / PIECE));
        for (let k = 0; k < n; k++) this.units.push(this.unit({ kind: "tunnel", stretch: st, a: st.from + (st.to - st.from) * k / n, b: st.from + (st.to - st.from) * (k + 1) / n, river }));
      });
      for (const room of river.rooms) this.units.push(this.unit({ kind: "room", room, a: room.from, b: room.to, river }));
    }
  }

  unit(u) {
    const s = (u.a + u.b) / 2, [x, z] = u.river.at(s, 0);
    return Object.assign(u, { x, z, r: (u.b - u.a) / 2 + (u.room?.deep ?? 0), seed: (u.river.id.charCodeAt(0) * 31 + u.river.id.length * 7) * 1000 + Math.round(s) + 5000 });
  }

  *make(u) {
    if (u.kind === "tunnel") {
      const [x, z] = u.river.at(u.a, 0), kit = new Kit(this.assets, x, z, 0, u.seed);
      tunnel(kit, u.stretch, u.a, u.b, this.about.level); yield;
      dress(kit, u, this.about); yield;
      return kit;
    }
    const { room } = u, [x, z] = u.river.at(room.s, 0), kit = new Kit(this.assets, x, z, Math.atan2(room.way[0], room.way[1]), u.seed);
    kit.room = room; kit.about = this.about; kit.lived = (room.lived ?? 0) === 1 || room.hall; kit.shell = () => shell(kit, room, this.about.level);
    const build = this.builders[room.id] ?? this.builders.empty, going = build(kit, room, this.about);
    if (going?.next) yield* going;
    if (kit.lived) noise(kit, room);
    return kit;
  }

  finish(u, kit) {
    u.kit = kit; kit.finish(); this.root.add(kit.group);
    let number = -1; for (const p of kit.people) p.who ??= `${u.room?.id}_${++number}`;  // the names under which data/street.json knows them
    u.who = kit.people.map((p) => { const made = this.assets.people.add(p.build, p.clip, p.near, p.turn, p.look, kit.group); if (p.operator) { made.operator = p.operator; made.name = p.name; } made.at = p.pos; made.who = p.who; made.kit = kit; if (p.up) made.body.position.y += p.up; return made; });
    this.live.push(u); this.changed?.(u);
  }

  drop(u) {
    for (const p of u.who) this.assets.people.remove(p);
    u.kit.dispose(); u.kit = null; this.live.splice(this.live.indexOf(u), 1); this.changed?.(u);
  }

  /** Builds and drops round a place. all: at once, else only for the milliseconds given. */
  tend(x, z, { all = false, ms = 4 } = {}) {
    const far = (u) => Math.hypot(u.x - x, u.z - z) - u.r;
    for (const u of this.live.slice()) if (far(u) > FAR) this.drop(u);
    const end = performance.now() + ms;
    for (;;) {
      if (!this.queue) {
        let best = null, least = NEAR;
        for (const u of this.units) if (!u.kit) { const d = far(u); if (d < least) { least = d; best = u; } }
        if (!best) return true;
        this.queue = { u: best, going: this.make(best) };
      }
      const got = this.queue.going.next();
      if (got.done) { this.finish(this.queue.u, got.value); this.queue = null; }
      if (!all && performance.now() > end) return false;
    }
  }

  /** The height at which one stands at a place, coming from the height y, or null where one cannot. */
  stand(x, z, y, slim = false) {
    let best = null;
    const take = (h) => { if (h <= y + STEP_UP && h >= y - STEP_DOWN && (best === null || h > best)) best = h; };
    for (const { river, s: from } of this.net.near(x, z, 6)) {
      const { s, side } = river.locate(x, z, from), st = river.stretches.find((q) => s >= q.from - 0.05 && s <= q.to + 0.05);
      if (!st) continue;
      const p = river.section(s, st.look);
      // under a low vault one keeps to the middle of the path
      if (side > p.edge + 0.22 && side < Math.min(p.half - 0.34, river.wall(s, PATH_Y + 1.72, st.look) - 0.12)) take(PATH_Y);
    }
    const here = [];
    for (const u of this.live) {
      const [ux, uz] = u.kit.inside(x, z), b = u.kit.ground.box;
      if (ux > b[0] - 1 && ux < b[1] + 1 && uz > b[2] - 1 && uz < b[3] + 1) { here.push([u.kit, ux, uz]); for (const h of u.kit.ground.heights(ux, uz)) take(h); }
      else if (u.kind === "tunnel" && Math.hypot(u.x - x, u.z - z) < u.r + 6) here.push([u.kit, ux, uz]);
    }
    if (best === null) return null;
    for (const [kit, ux, uz] of here) for (const [dx, dz] of slim ? PROBES.slice(0, 1) : PROBES) if (kit.ground.full(ux + dx, uz + dz, best + 0.36, best + 1.6)) return null;
    return best;
  }

  /** Does something stand in the way of a body at a place whose feet are at y? */
  blocked(x, z, y) { return this.live.some((u) => Math.hypot(u.x - x, u.z - z) < u.r + 12 && u.kit.ground.full(...u.kit.inside(x, z), y + 0.36, y + 1.5)); }

  /** The water over a place: {level, bed}, or null where there is none or something stands in it. y: how high the feet of
   *  the one who is in it would be, found here when it is not given. */
  water(x, z) {
    let best = null;
    const take = (level, bed) => { if (level > bed + 0.05 && (!best || level > best.level)) best = { level, bed }; };
    for (const { river, s: from } of this.net.near(x, z, 7)) {
      const { s, side } = river.locate(x, z, from), st = river.stretches.find((q) => s >= q.from && s <= q.to); if (!st) continue;
      const p = river.section(s, st.look); if (side < p.edge - 0.2 && side > -p.half + 0.3) take(this.about.level, river.bed(s));
    }
    const here = [];
    for (const u of this.live) {
      if (Math.hypot(u.x - x, u.z - z) > u.r + 12) continue;
      const [ux, uz] = u.kit.inside(x, z); here.push([u.kit, ux, uz]);
      for (const w of u.kit.waters) if (within(w, ux, uz, -0.25)) take(w.mesh.position.y, w.bed);
    }
    if (!best) return null;
    const feet = best.feet = Math.max(best.bed, best.level - FLOAT);
    for (const [kit, ux, uz] of here) {
      if (kit.ground.masses.some((m) => m.y1 > feet + 0.45 && m.y0 < feet + 1.3 && within(m, ux, uz, 0.2))) return null;
      for (const [dx, dz] of PROBES.slice(0, 5)) if (kit.ground.full(ux + dx, uz + dz, feet + 0.5, feet + 1.4)) return null;
    }
    return best;
  }

  /** Where the water pulls whoever is in it, in metres a second. */
  pull(x, z) {
    const v = [0, 0];
    for (const { river, s: from } of this.net.near(x, z, 7).slice(0, 1)) { const f = river.frame(river.locate(x, z, from).s), way = (river.leaves ? -1 : 1) * 0.22; v[0] += f.dx * way; v[1] += f.dz * way; }
    for (const u of this.live) if (u.kit.currents.length) { const [ux, uz] = u.kit.inside(x, z); for (const c of u.kit.currents) if (within(c, ux, uz)) { v[0] += c.vx * u.kit.cos + c.vz * u.kit.sin; v[1] += -c.vx * u.kit.sin + c.vz * u.kit.cos; } }
    return v;
  }

  /** Is a place in a part that no light of its room reaches? */
  inGloom(x, z, y) {
    for (const u of this.live) if (u.kit.glooms.length) { const [ux, uz] = u.kit.inside(x, z); if (u.kit.glooms.some((g) => y > g.y0 && y < g.y1 && within(g, ux, uz))) return true; }
    return false;
  }

  /** Where one is: {river, s, room, stretch}. */
  whereIs(x, z) {
    for (const u of this.live) if (u.kind === "room") {
      const [ux, uz] = u.kit.inside(x, z), r = u.room;
      if (Math.abs(uz) < r.L && ux > -r.x0 - (r.deep ?? 0) && ux < r.x1 + (r.deep ?? 0)) return { river: u.river, s: r.s + uz, room: r, x: ux };
    }
    const n = this.net.near(x, z, 40)[0];
    if (!n) return null;
    const s = n.river.locate(x, z, n.s).s;
    return { river: n.river, s, stretch: n.river.stretches.find((q) => s >= q.from && s <= q.to) };
  }
}
