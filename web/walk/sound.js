// Sounds of the game: the river, drops, steps, voices of a settlement, all with the echo of the tunnel. What is needed
// only somewhere is loaded when one comes near.

export class Sound {
  async start() {
    const c = this.context = new AudioContext();
    this.out = c.createBiquadFilter(); this.out.type = "lowpass"; this.out.frequency.value = 20000; this.out.connect(c.destination);
    this.dry = c.createGain(); this.dry.connect(this.out);
    // the echo: noise that dies away, darker the later it is
    const length = c.sampleRate * 2.6 | 0, echo = c.createBuffer(2, length, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = echo.getChannelData(ch); let low = 0; for (let n = 0; n < length; n++) { const t = n / length; low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t); d[n] = low * (1 - t) ** 3.2; } }
    const room = c.createConvolver(); room.buffer = echo;
    this.wet = c.createGain(); this.wet.gain.value = 0.55; this.wet.connect(room).connect(this.out);
    this.loops = {}; this.once = {}; this.files = {};
    await Promise.all(["step_stone_", "step_wood_", "ambience_drop_water_", "ambience_creak_"].map((n) => this.kind(n)));
    this.next = 0; this.ready = true;
  }

  load(name) { return this.files[name] ??= fetch(`assets/${name}.wav`).then((r) => r.arrayBuffer()).then((b) => this.context.decodeAudioData(b)); }
  async kind(n) { const many = COUNT[n] ?? 1; this.once[n] ??= SHORT[n]?.(this.context) ?? []; if (!this.once[n].length) this.once[n] = await Promise.all(Array.from({ length: many }, (_, i) => this.load(n.endsWith("_") ? `${n}${i + 1}` : n))); }

  /** A sound that goes on. "name@0.9" is the same one at another pitch, beside the first. */
  loop(n) {
    if (this.loops[n]) return this.loops[n];
    const [file, rate = 1] = n.split("@");
    const c = this.context, g = this.loops[n] = c.createGain(); g.gain.value = 0; g.connect(this.dry); g.connect(this.wet);
    if (MADE[file]) MADE[file](c, g, Number(rate));
    else this.load(file).then((b) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = Number(rate); s.connect(g); s.start(0, Math.random() * b.duration); });
    return g;
  }

  /** after: so many seconds from now. */
  play(kind, volume = 0.5, pan = 0, pitch = 1, after = 0) {
    if (!this.ready) return;
    const list = this.once[kind];
    if (!list?.length) { this.kind(kind); return; }
    const c = this.context, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = list[Math.random() * list.length | 0]; s.playbackRate.value = pitch * (0.94 + Math.random() * 0.12); g.gain.value = volume; p.pan.value = pan;
    s.connect(g).connect(p); p.connect(this.dry); p.connect(this.wet); s.start(c.currentTime + after);
  }

  /** What somebody says beside one. Returns its length in seconds, or 0 when it cannot be heard. */
  async speak(file, place) {
    if (!this.ready) return 0;
    try {
      const b = await (this.files[file] ??= fetch(`assets/speech/${file}`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((q) => this.context.decodeAudioData(q)));
      const c = this.context, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), far = c.createGain(), d = b.getChannelData(0);
      // all are made equally loud, then the distance does the rest
      if (!b.loud) { let sum = 0, n = 0; for (let i = 0; i < d.length; i += 3) if (Math.abs(d[i]) > 0.01) { sum += d[i] * d[i]; n++; } b.loud = Math.sqrt(sum / Math.max(1, n)) || 0.1; }
      s.buffer = b; g.gain.value = Math.min(4, 0.15 / b.loud); far.gain.value = 0.35; s.connect(g).connect(p); p.connect(this.dry); p.connect(far).connect(this.wet);
      const talk = this.talk = { place, gain: g, pan: p, base: g.gain.value, stop: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.08); s.stop(c.currentTime + 0.4); } };
      s.onended = () => { if (this.talk === talk) this.talk = null; }; s.start(); return b.duration;
    } catch (e) { console.warn("не чути:", file, e); return 0; }
  }
  /** Where the one who speaks is now: how far, and on which side, -1 to 1. */
  hear(far, side) { const t = this.talk; if (!t) return; t.gain.gain.setTargetAtTime(t.base * Math.min(1, 2.2 / Math.max(1, far)) ** 1.2, this.context.currentTime, 0.08); t.pan.pan.setTargetAtTime(side * 0.6, this.context.currentTime, 0.08); }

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

  /** Under water everything is dull. depth: 0 above, 1 below. */
  muffle(depth) { if (this.ready) this.out.frequency.setTargetAtTime(20000 * (380 / 20000) ** depth, this.context.currentTime, 0.05); }

  /** levels: how loud each loop is now. */
  update(levels) {
    if (!this.ready) return;
    const t = this.context.currentTime;
    for (const [n, v] of Object.entries(levels)) if (v > 0.004) this.loop(n);
    for (const [n, g] of Object.entries(this.loops)) g.gain.setTargetAtTime((levels[n] ?? 0) * (this.talk ? 0.55 : 1), t, this.talk ? 0.2 : 0.5);  // whoever speaks is to be understood
    if (t > this.next) { this.next = t + 0.6 + Math.random() * 3; this.play("ambience_drop_water_", 0.05 + Math.random() * 0.2, Math.random() * 1.6 - 0.8); }
  }
}

const COUNT = { step_stone_: 5, step_wood_: 5, step_metal_: 5, step_water_: 5, ambience_drop_water_: 5, ambience_drop_stone_: 4, ambience_creak_: 4, ambience_hammer_: 2, ambience_chain_: 3, ambience_gurgle_: 3, ambience_pot_: 3, ambience_paddle_: 3, ambience_cough_: 3, ambience_shuffle_: 3, ambience_call_: 4, lamp_click_: 2, swim_: 3, breath_gasp_: 2, rope_creak_: 2 };

/** Sounds that are made here and not recorded. */
const MADE = {
  hum(c, out) { for (const [f, v] of [[50, 0.5], [100, 0.32], [150, 0.1], [201, 0.06]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = f === 50 ? "triangle" : "sine"; g.gain.value = v; o.connect(g).connect(out); o.start(); } },
  tick(c, out) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (const [at, f] of [[0, 2600], [0.5, 2050]]) for (let n = 0; n < 900; n++) d[(at * c.sampleRate | 0) + n] += Math.sin(n / c.sampleRate * f * 6.28) * Math.exp(-n / 130) * 0.6;
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(out); s.start();
  },
  pipes(c, out) { for (const f of [73.4, 110, 164.8]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), d = c.createGain(); o.frequency.value = f; g.gain.value = 0.16; l.frequency.value = 0.07 + f / 2000; d.gain.value = 0.14; l.connect(d).connect(g.gain); o.connect(g).connect(out); o.start(); l.start(); } },
  // much water: a deep rumble, the broad roar over it and the hiss of drops, each of them noise that swells and sinks
  roar: noise(7, (r) => { r.a += (r.n - r.a) * 0.018; r.b += (r.n - r.b) * 0.065; r.c += (r.b - r.c) * 0.022; r.d += (r.n - r.d) * 0.34; return r.a * r.low + (r.b - r.c) * r.mid + (r.d - r.b) * r.high; }, 0.2,
    (r, t) => { r.low = 1.6 * (0.8 + 0.35 * swell(t, 0.9, 0)); r.mid = 1.9 * (0.8 + 0.3 * swell(t, 2.3, 2)); r.high = 0.34 * (0.75 + 0.35 * swell(t, 3.7, 4)); }),
  spray: noise(5, (r) => { r.a += (r.n - r.a) * 0.42; r.b += (r.a - r.b) * 0.13; return (r.a - r.b) * r.high; }, 0.12, (r, t) => { r.high = 0.7 + 0.45 * swell(t, 5.3, 1); }),
  // blows of water that falls together
  boom: noise(8, (r, t) => { r.a += (r.n - r.a) * 0.02; r.b += (r.a - r.b) * 0.05; if (r.next === undefined || t > r.next) { r.next = t + 0.25 + Math.random() * 0.9; r.hit = 0.4 + Math.random() * 0.6; r.at = t; } const q = t - r.at; return r.b * r.hit * Math.min(1, q * 30) * Math.exp(-q * 3.4); }, 0.16),
};
/** Slow waves of loudness. */
const swell = (t, f, p) => Math.sin(t * f * 6.283 + p) * 0.6 + Math.sin(t * (f * 2 + 1) * 6.283 + p * 3) * 0.4;
/** A loop of noise: `sample` gives each value from white noise in r.n and what it keeps in r; loud: its middle
 *  loudness; slow: sets what changes slowly. It is made once, in pieces, so that no picture waits for it. */
function noise(seconds, sample, loud, slow = () => {}) {
  const make = async (c) => {
    const rate = c.sampleRate, n = seconds * rate | 0, over = rate * 0.5 | 0, all = new Float32Array(n + over), r = { a: 0, b: 0, c: 0, d: 0, n: 0 };
    slow(r, 0); for (let i = 0; i < 9000; i++) { r.n = Math.random() * 2 - 1; sample(r, 0); } r.next = undefined;
    for (let i = 0; i < n + over; i++) { if (i % 16384 === 0) await new Promise((go) => setTimeout(go)); if (i % 256 === 0) slow(r, i / rate); r.n = Math.random() * 2 - 1; all[i] = sample(r, i / rate); }
    const b = c.createBuffer(1, n, rate), d = b.getChannelData(0); let sum = 0;
    for (let i = 0; i < n; i++) { d[i] = i < over ? all[i] * Math.sqrt(i / over) + all[n + i] * Math.sqrt(1 - i / over) : all[i]; sum += d[i] * d[i]; }
    const k = loud / Math.sqrt(sum / n); for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * k * 1.1) / 1.1;
    return b;
  };
  let kept = null;
  return async (c, out, rate = 1) => { const b = await (kept ??= make(c)), s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(out); s.start(0, Math.random() * seconds); };
}

/** Short sounds that are made here: a few of each kind, no two alike. */
const several = (many, seconds, draw) => (c) => Array.from({ length: many }, () => { const n = seconds * c.sampleRate | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), r = { a: 0, b: 0, c: 0, one: Math.random(), two: Math.random() }; for (let i = 0; i < n; i++) d[i] = draw(r, i / c.sampleRate, i / n, Math.random() * 2 - 1); return b; });
const SHORT = {
  // one stroke of a saw through a board: its teeth strike some hundred times a second
  saw: several(3, 0.42, (r, t, p, n) => { r.a += (n - r.a) * 0.45; r.b += (r.a - r.b) * 0.12; const teeth = 0.45 + 0.55 * Math.abs(Math.sin(t * (260 + r.one * 90) * (0.8 + 0.4 * Math.sin(p * 3.14)))); return (r.a - r.b) * teeth * Math.sin(p * 3.14159) ** 0.7 * 0.22; }),
  // a page of a book that is turned
  page: several(4, 0.5, (r, t, p, n) => { r.a += (n - r.a) * 0.6; r.b += (r.a - r.b) * 0.3; if (Math.random() < 0.004) r.c = 1; r.c *= 0.996; return (r.a - r.b) * (0.10 * Math.sin(p * 3.14159) ** 2 + 0.16 * r.c * Math.exp(-((p - 0.45 - r.one * 0.2) ** 2) * 16)); }),
  // wood on wood: the shoe of a millstone, a mallet, a crate that is set down
  knock: several(4, 0.16, (r, t, p, n) => { r.a += (n - r.a) * 0.2; const f = 290 + r.one * 130; return (Math.sin(t * f * 6.283) * 0.5 + Math.sin(t * f * 2.71 * 6.283) * 0.24 + r.a * 0.5 * Math.exp(-t * 400)) * Math.exp(-t * (46 + r.two * 26)) * 0.34; }),
  // a cork, a bubble that bursts
  pop: several(4, 0.09, (r, t) => Math.sin(6.283 * (240 + r.one * 200) * t * (1 + t * 9)) * Math.exp(-t * 60) * 0.26),
};
