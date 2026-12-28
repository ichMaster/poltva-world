// In the water: from the quay into it, on foot where it is shallow, swimming where it is deep, and for how long. Whoever
// swims longer than a few seconds goes under, and whoever goes under is pulled out in Dry Ford.

import { FLOAT } from "./world.js";

export const SWIMS = 4.5, SINKS = 3.5;
const TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35], REACH_UP = 1.2;

export class Wade {
  /** me: {x, y, z}; world; drowned: called once when it is over. */
  constructor(me, world, drowned) { this.me = me; this.world = world; this.drowned = drowned; this.clear(); }

  clear() { this.in = null; this.time = 0; this.push = 0; this.stroke = 0; this.gasp = 0; this.over = false; }
  get swims() { return Boolean(this.in) && this.in.level - this.in.bed > FLOAT; }
  /** 0 while one keeps up, 1 when it is over. */
  get sinking() { return Math.min(1, Math.max(0, (this.time - SWIMS) / SINKS)); }

  /** From the quay into the water ahead, if there is any within a step. way: the direction one walks in. */
  enter(way, sound) {
    const { me, world } = this;
    for (let d = 0.3; d < 1.15; d += 0.1) {
      const x = me.x + Math.sin(way) * d, z = me.z + Math.cos(way) * d;
      if (world.blocked(x, z, me.y)) return false;
      const w = world.water(x, z); if (!w || me.y - w.level > 1.7 || me.y < w.level - 0.3) continue;
      me.x = x; me.z = z; me.y = w.feet; this.in = w; this.push = 0;
      if (w.level - w.bed > 0.75) sound?.play("load_splash", 0.4); else sound?.play("step_water_", 0.6);
      return true;
    }
    return false;
  }

  /** Out of the water on to what is ahead, if one can reach it. */
  leave(way, sound) {
    const { me, world } = this, level = this.in.level;
    for (let d = 0.2; d < 1.15; d += 0.1) {
      const x = me.x + Math.sin(way) * d, z = me.z + Math.cos(way) * d;
      for (let y = Math.max(level, me.y) + REACH_UP - 0.4; y > Math.min(level, me.y) - 0.3; y -= 0.4) {
        const h = world.stand(x, z, y); if (h === null || h > Math.max(level, me.y + 0.6) + REACH_UP || h < me.y - 0.1) continue;
        me.x = x; me.z = z; me.y = h; this.in = null; this.push = 0; sound?.play("step_water_", 0.5); return true;
      }
    }
    return false;
  }

  /** One step of the time in the water. way: the direction one swims in or null. jump: the key that gets one out at once. */
  move(dt, way, fast, jump, sound) {
    const { me, world } = this, swims = this.swims, depth = this.in.level - this.in.bed;
    const go = (x, z) => { const w = world.water(x, z); if (!w || w.feet > me.y + 0.75) return false; me.x = x; me.z = z; this.in = w; return true; };
    // the river takes along whoever has no ground under the feet, and pulls a little at the others
    const [vx, vz] = world.pull(me.x, me.z), hold = swims ? 1 : 0.35 * Math.min(1, depth); go(me.x + vx * hold * dt, me.z + vz * hold * dt) || go(me.x + vx * hold * dt, me.z) || go(me.x, me.z + vz * hold * dt);
    let moved = 0, turned = 0;
    if (way !== null) {
      const step = dt * (swims ? 1.35 * (fast ? 1.2 : 1) * (1 - this.sinking * 0.5) : (fast ? 3.4 : 2.3) * (1 - 0.5 * Math.min(1, depth / 1.3)));
      turned = 9;
      for (const turn of TURNS) { const l = step * Math.cos(turn); if (go(me.x + Math.sin(way + turn) * l, me.z + Math.cos(way + turn) * l)) { moved = l; turned = Math.abs(turn); break; } }
      this.push = turned > 0.6 ? this.push + dt : 0;
      if ((this.push > 0.15 || jump) && this.leave(way, sound)) return moved;
    } else if (jump) for (let n = 0; n < 8; n++) if (this.leave(n * Math.PI / 4, sound)) return moved;
    me.y += (this.in.feet - me.y) * Math.min(1, dt * 7);
    this.time = this.swims ? this.time + dt : Math.max(0, this.time - dt * 2.5);
    this.stroke += moved + (this.swims ? dt * 0.35 : 0);
    if (this.stroke > (this.swims ? 1.25 : 0.7)) { this.stroke = 0; if (this.sinking < 0.5) sound?.play(this.swims ? "swim_" : "step_water_", this.swims ? 0.4 : 0.45); }
    if (this.time > SWIMS - 1 && (this.gasp -= dt) < 0) { this.gasp = 1.5; sound?.play(this.sinking > 0.35 ? "ambience_gurgle_" : "breath_gasp_", 0.5); }
    if (this.time >= SWIMS + SINKS && !this.over) { this.over = true; this.drowned(); }
    return moved;
  }

  /** On land again after a time in the water, the breath comes back. */
  rest(dt) { this.time = Math.max(0, this.time - dt * 2.5); }
}
