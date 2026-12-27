// Sounds of the game: the river, drops, steps, voices of a settlement, all with the echo of the tunnel. What is needed
// only somewhere is loaded when one comes near.

export class Sound {
  async start() {
    const c = this.context = new AudioContext();
    this.dry = c.createGain(); this.dry.connect(c.destination);
    // the echo: noise that dies away, darker the later it is
    const length = c.sampleRate * 2.6 | 0, echo = c.createBuffer(2, length, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = echo.getChannelData(ch); let low = 0; for (let n = 0; n < length; n++) { const t = n / length; low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t); d[n] = low * (1 - t) ** 3.2; } }
    const room = c.createConvolver(); room.buffer = echo;
    this.wet = c.createGain(); this.wet.gain.value = 0.55; this.wet.connect(room).connect(c.destination);
    this.loops = {}; this.once = {}; this.files = {};
    await Promise.all(["step_stone_", "step_wood_", "ambience_drop_water_", "ambience_creak_"].map((n) => this.kind(n)));
    this.next = 0; this.ready = true;
  }

  load(name) { return this.files[name] ??= fetch(`assets/${name}.wav`).then((r) => r.arrayBuffer()).then((b) => this.context.decodeAudioData(b)); }
  async kind(n) { const many = COUNT[n] ?? 1; this.once[n] ??= []; if (!this.once[n].length) this.once[n] = await Promise.all(Array.from({ length: many }, (_, i) => this.load(n.endsWith("_") ? `${n}${i + 1}` : n))); }

  loop(n) {
    if (this.loops[n]) return this.loops[n];
    const c = this.context, g = this.loops[n] = c.createGain(); g.gain.value = 0; g.connect(this.dry); g.connect(this.wet);
    if (MADE[n]) MADE[n](c, g);
    else this.load(n).then((b) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(0, Math.random() * b.duration); });
    return g;
  }

  play(kind, volume = 0.5, pan = 0, pitch = 1) {
    if (!this.ready) return;
    const list = this.once[kind];
    if (!list?.length) { this.kind(kind); return; }
    const c = this.context, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = list[Math.random() * list.length | 0]; s.playbackRate.value = pitch * (0.94 + Math.random() * 0.12); g.gain.value = volume; p.pan.value = pan;
    s.connect(g).connect(p); p.connect(this.dry); p.connect(this.wet); s.start();
  }

  /** The bells of a telephone: two of them, struck twenty-five times a second. */
  ring(volume = 0.3, seconds = 1.6) {
    if (!this.ready) return;
    const c = this.context, t = c.currentTime, g = c.createGain(), beat = c.createOscillator(), depth = c.createGain(); g.gain.value = 0; g.connect(this.dry); g.connect(this.wet);
    beat.type = "square"; beat.frequency.value = 25; depth.gain.value = volume / 2; beat.connect(depth).connect(g.gain); g.gain.setValueAtTime(volume / 2, t); g.gain.setValueAtTime(volume / 2, t + seconds); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.5);
    for (const f of [1180, 1487, 2890]) { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.value = f > 2000 ? 0.15 : 0.4; o.connect(v).connect(g); o.start(t); o.stop(t + seconds + 0.6); }
    beat.start(t); beat.stop(t + seconds);
  }

  /** One key of a piano that stands in the damp. */
  note(f, volume = 0.4) { this.strike([[1, 0.6, 1.9], [2.003, 0.28, 1.2], [3.01, 0.12, 0.8], [4.02, 0.07, 0.5]].map(([a, v, l]) => [f * a, v, l]), volume); }
  /** A bell that lies in water: low, and it is soon over. */
  bell(volume = 0.5) { this.strike([[98, 0.6, 5], [196, 0.4, 3.6], [235, 0.34, 3], [294, 0.2, 2.2], [392, 0.16, 1.6], [523, 0.1, 0.9]], volume); }
  strike(parts, volume) { if (!this.ready) return; const c = this.context, t = c.currentTime; for (const [f, v, l] of parts) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * volume, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g); g.connect(this.dry); g.connect(this.wet); o.start(t); o.stop(t + l + 0.05); } }

  /** levels: how loud each loop is now. */
  update(levels) {
    if (!this.ready) return;
    const t = this.context.currentTime;
    for (const [n, v] of Object.entries(levels)) if (v > 0.004) this.loop(n);
    for (const [n, g] of Object.entries(this.loops)) g.gain.setTargetAtTime(levels[n] ?? 0, t, 0.5);
    if (t > this.next) { this.next = t + 0.6 + Math.random() * 3; this.play("ambience_drop_water_", 0.05 + Math.random() * 0.2, Math.random() * 1.6 - 0.8); }
  }
}

const COUNT = { step_stone_: 5, step_wood_: 5, step_metal_: 5, step_water_: 5, ambience_drop_water_: 5, ambience_drop_stone_: 4, ambience_creak_: 4, ambience_hammer_: 2, ambience_chain_: 3, ambience_gurgle_: 3, ambience_pot_: 3, ambience_paddle_: 3, ambience_cough_: 3, ambience_shuffle_: 3 };

/** Sounds that are made here and not recorded. */
const MADE = {
  hum(c, out) { for (const [f, v] of [[50, 0.5], [100, 0.32], [150, 0.1], [201, 0.06]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = f === 50 ? "triangle" : "sine"; g.gain.value = v; o.connect(g).connect(out); o.start(); } },
  tick(c, out) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (const [at, f] of [[0, 2600], [0.5, 2050]]) for (let n = 0; n < 900; n++) d[(at * c.sampleRate | 0) + n] += Math.sin(n / c.sampleRate * f * 6.28) * Math.exp(-n / 130) * 0.6;
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(out); s.start();
  },
  pipes(c, out) { for (const f of [73.4, 110, 164.8]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), d = c.createGain(); o.frequency.value = f; g.gain.value = 0.16; l.frequency.value = 0.07 + f / 2000; d.gain.value = 0.14; l.connect(d).connect(g.gain); o.connect(g).connect(out); o.start(); l.start(); } },
};
