// The people of a settlement say something when one comes near: they turn, a line stands below, and its recording is heard.
// What they say stands in data/street.json, the recordings are made by tools/make_speech.py.

const NEAR = 2.7, HEARS = 6.5, AGAIN = 40, PAUSE = 1.6, KEEPS = new Set(["sit", "huddle", "eat"]);

export class Street {
  /** lines: assets/speech/index.json; me: {x, y, z}; show(name, text) or show(null). */
  constructor(lines, me, show) { this.lines = lines; this.me = me; this.show = show; this.one = null; this.rest = 0; this.told = new Map(); this.last = null; }

  /** The nearest one who has something to say. fresh: and has not just said it. */
  near(world, reach, fresh = false) {
    let best = null, least = reach;
    for (const u of world.live) if (Math.hypot(u.x - this.me.x, u.z - this.me.z) < u.r + 8) for (const p of u.who) {
      if (p.out || p.operator || !this.lines[p.who] || fresh && this.now - (this.told.get(p.who)?.t ?? -1e9) < AGAIN) continue;
      const d = Math.hypot(p.at.x - this.me.x, p.at.z - this.me.z); if (d < least && Math.abs(p.at.y - this.me.y) < 1.2) { least = d; best = p; }
    }
    return best;
  }

  /** The next line of somebody: all in turn, beginning anywhere. */
  next(p) { const { lines } = this.lines[p.who], n = this.told.has(p.who) ? (this.told.get(p.who).n + 1) % lines.length : Math.random() * lines.length | 0; return { n, line: lines[n] }; }

  /** asked: somebody was spoken to with E and answers at once. */
  async say(p, t, sound) {
    this.stop(sound); const { n, line } = this.next(p), { name } = this.lines[p.who], reads = 1.6 + line.text.length * 0.06, one = this.one = { p, until: t + reads + 60, turn: p.facing ??= p.body.rotation.y, before: p.now };
    this.told.set(p.who, { n, t }); this.last = p;
    if (!KEEPS.has(p.now)) p.play("talk");
    const lasts = await (sound?.speak(line.file, p.at) ?? 0); if (this.one !== one) { if (sound?.talk?.place === p.at) sound.talk.stop(); return; }
    this.show(name, line.text); one.until = this.now + Math.max(lasts + 0.5, lasts ? 0 : reads);
  }

  stop(sound) {
    const { one } = this; if (!one) return; this.one = null; this.show(null); sound?.talk?.stop();
    if (one.p.kit?.group.parent) { if (one.p.now === "talk") one.p.play(one.before); this.turns = [...(this.turns ?? []), { p: one.p, to: one.turn }]; }
    this.rest = this.now + PAUSE;
  }

  /** busy: one talks, reads or swims, and nobody speaks in between. */
  update(dt, t, world, eye, sound, busy) {
    this.now = t; const { me, one } = this;
    if (one) {
      const { p } = one, dx = p.at.x - me.x, dz = p.at.z - me.z, far = Math.hypot(dx, dz);
      if (busy || far > HEARS || t > one.until || !p.kit.group.parent) this.stop(sound);
      else {
        // whoever stands turns round to one, whoever sits or lies stays as he is
        if (!KEEPS.has(p.now)) turn(p, Math.atan2(dx, dz) - p.body.parent.rotation.y, dt * 3.5);
        sound?.hear(far, -Math.sin(Math.atan2(dx, dz) - eye.yaw));
      }
    } else if (!busy && t > this.rest) {
      const p = this.near(world, NEAR, true); if (p) this.say(p, t, sound);
    }
    this.turns = this.turns?.filter((q) => q.p !== this.one?.p && q.p.kit.group.parent && !turn(q.p, q.to, dt * 2));
  }
}

/** Turns somebody a little, the short way. Returns whether it is done. */
function turn(p, to, most) { const off = Math.atan2(Math.sin(to - p.body.rotation.y), Math.cos(to - p.body.rotation.y)); p.body.rotation.y += Math.max(-most, Math.min(most, off)); return Math.abs(off) <= most; }
