// The two maps: a small round one in the corner, turned the way one looks, with what lies round the walker, and the big
// one of all the waters with north up. In the dark passages only what one has walked is drawn.

import { within } from "./kit.js";

const KEEP = "poltva-walk-map", PIECE = 10;
const C = { ground: "#17120e", water: "#2b6468", quay: "#7d6d53", floor: "#a78e66", stairs: "#d8c08d", other: "#5a4d3b", dark: "#8f7a57", me: "#ffcf6b", who: "#f0a848", light: "#efe2c2", dim: "#a59680", line: "#35767a", walked: "#8fd8cf", ruin: "#9d9486" };

export class Chart {
  /** small, big: the canvases; look: {me, eye}; world, net; north: [x, z] of the way to the north; names: of plan.js. */
  constructor({ small, big, me, eye, world, net, north, names }) {
    Object.assign(this, { small, big, me, eye, world, net, north, names }); this.wide = 40; this.wait = 0; this.view = null; this.dirty = false;
    let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { /* nothing kept */ }
    this.walked = new Map(Object.entries(kept.walked ?? {}).map(([id, l]) => [id, new Set(l)])); this.seen = new Map(Object.entries(kept.seen ?? {}).map(([id, l]) => [id, new Set(l)])); this.finds = new Set(kept.finds ?? []);
    addEventListener("pagehide", () => this.keep()); this.hands();
  }

  keep() {
    if (!this.dirty) return; this.dirty = false;
    const plain = (m) => Object.fromEntries([...m].map(([id, s]) => [id, [...s]]));
    try { localStorage.setItem(KEEP, JSON.stringify({ walked: plain(this.walked), seen: plain(this.seen), finds: [...this.finds] })); } catch { /* it is only a comfort */ }
  }

  /** Remembers where one is. here: what World.whereIs says. */
  mark(here) {
    if (!here) return; const { me } = this, put = (m, id, v) => { if (!m.has(id)) m.set(id, new Set()); const s = m.get(id); if (!s.has(v)) { s.add(v); this.dirty = true; } };
    put(this.walked, here.river.id, Math.floor(here.s / PIECE)); const room = here.room; if (!room) return;
    if (this.names[room.id] && !this.finds.has(room.id)) { this.finds.add(room.id); this.dirty = true; }
    const u = this.world.live.find((q) => q.room === room); if (!u) return;
    const [x, z] = u.kit.inside(me.x, me.z); for (const f of this.drawn(u).dark) if (Math.abs(f.y - me.y) < 0.6 && within(f, x, z)) put(this.seen, room.id, f.n);
  }

  // ---- what a unit looks like from above, in the frame of the world ----

  drawn(u) {
    if (u.kit.chart) return u.kit.chart;
    const { kit, river } = u, out = u.kit.chart = { water: new Path2D(), quay: new Path2D(), bands: new Map(), dark: [] }, step = u.kind === "room" ? u.b - u.a : 3, n = Math.max(1, Math.ceil((u.b - u.a) / step));
    const edge = (s) => { const r = u.room; if (r) return { half: r.hall ? 3 : r.x0, wall: r.hall ? 9 : r.x1, edge: r.hall ? 3 : r.edge }; const p = river.section(s, u.stretch.look); return { half: p.half, wall: p.half, edge: p.edge }; };
    const strip = (path, from, to) => { const a = [], b = []; for (let k = 0; k <= n; k++) { const s = u.a + (u.b - u.a) * k / n, e = edge(s); a.push(river.at(s, from(e))); b.push(river.at(s, to(e))); } [...a, ...b.reverse()].forEach(([x, z], k) => (k ? path.lineTo(x, z) : path.moveTo(x, z))); path.closePath(); };
    strip(out.water, (e) => -e.half, (e) => e.edge); if (!u.room || !u.room.hall && u.room.quay !== false) strip(out.quay, (e) => e.edge, (e) => e.wall);
    const to = (x, z) => [kit.x + x * kit.cos + z * kit.sin, kit.z - x * kit.sin + z * kit.cos];
    kit.ground.floors.forEach((f, k) => {
      const y = (f.y + f.to) / 2, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, mx = f.tx + f.cos * cx + f.sin * cz, mz = f.tz - f.sin * cx + f.cos * cz;
      let path; const dark = kit.glooms.some((g) => y >= g.y0 && y <= g.y1 && within(g, mx, mz));
      if (dark) { path = new Path2D(); out.dark.push({ ...f, y, n: k, path }); }
      else { const band = Math.round(y * 2) / 2; if (!out.bands.has(band)) out.bands.set(band, { flat: new Path2D(), stairs: new Path2D() }); path = out.bands.get(band)[Math.abs(f.to - f.y) > 0.3 ? "stairs" : "flat"]; }
      [[f.x0, f.z0], [f.x1, f.z0], [f.x1, f.z1], [f.x0, f.z1]].forEach(([a, b], n_) => { const [x, z] = to(f.tx + f.cos * a + f.sin * b, f.tz - f.sin * a + f.cos * b); if (n_) path.lineTo(x, z); else path.moveTo(x, z); }); path.closePath();
    });
    return out;
  }

  /** Does somebody stand in a dark passage where one has not been? */
  hidden(u, at) { const [x, z] = u.kit.inside(at.x, at.z), f = this.drawn(u).dark.find((q) => Math.abs(q.y - at.y) < 0.6 && within(q, x, z)); return Boolean(f) && !this.seen.get(u.room?.id)?.has(f.n); }

  /** Draws the units near the walker into a canvas whose transform already leads from the world to the picture. */
  units(c, far, k) {
    const { me } = this, near = this.world.live.filter((u) => Math.hypot(u.x - me.x, u.z - me.z) < u.r + far), list = near.map((u) => [u, this.drawn(u)]);
    for (const [, d] of list) { c.fillStyle = C.quay; c.fill(d.quay); } for (const [, d] of list) { c.fillStyle = C.water; c.fill(d.water); }
    // what lies on other storeys is dim, what lies at one's own height is bright
    for (const level of [0, 1]) for (const [, d] of list) for (const [y, b] of d.bands) {
      const off = Math.abs(y - me.y); if (level ? off > 0.95 : off <= 0.95 || off > 7) continue;
      c.globalAlpha = level ? 1 : 0.4; c.fillStyle = level ? C.floor : C.other; c.fill(b.flat); c.globalAlpha = level ? 1 : 0.6; c.fillStyle = C.stairs; c.fill(b.stairs);
    }
    c.globalAlpha = 1;
    for (const [u, d] of list) { const seen = this.seen.get(u.room?.id); if (!seen) continue; for (const f of d.dark) if (seen.has(f.n)) { c.globalAlpha = Math.abs(f.y - me.y) < 1.2 ? 1 : 0.4; c.fillStyle = c.strokeStyle = C.floor; c.lineWidth = 0.5; c.fill(f.path); c.stroke(f.path); } }
    c.globalAlpha = 1; c.fillStyle = C.who;
    for (const u of near) for (const p of u.who) if (!p.out && Math.abs(p.at.y - me.y) < 1.6 && (Math.hypot(p.at.x - me.x, p.at.z - me.z) < 6 || !this.hidden(u, p.at))) { c.beginPath(); c.arc(p.at.x, p.at.z, (p.operator ? 3.6 : 2.4) / k, 0, 7); c.fill(); }
  }

  // ---- the small one ----

  /** wide: how many metres it shows from the walker to its rim. */
  drawSmall(dt, wide) {
    if ((this.wait += dt) < 0.04) return; this.wait = 0;
    const { small, me, eye } = this, size = small.clientWidth, dpr = Math.min(2, devicePixelRatio); if (!size) return;
    if (small.width !== Math.round(size * dpr)) small.width = small.height = Math.round(size * dpr);
    this.wide += (wide - this.wide) * 0.08;
    const c = small.getContext("2d"), r = small.width / 2, k = r / this.wide, cos = Math.cos(eye.yaw), sin = Math.sin(eye.yaw);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, r * 2, r * 2); c.save(); c.beginPath(); c.arc(r, r, r - dpr, 0, 7); c.clip(); c.fillStyle = `${C.ground}e6`; c.fillRect(0, 0, r * 2, r * 2);
    c.setTransform(k * cos, k * sin, -k * sin, k * cos, r, r); c.translate(-me.x, -me.z); this.units(c, this.wide, k / dpr); c.setTransform(1, 0, 0, 1, 0, 0);
    c.restore(); arrow(c, r, r, 0, 7 * dpr);
    c.strokeStyle = "#6b5a45"; c.lineWidth = dpr * 1.5; c.beginPath(); c.arc(r, r, r - dpr, 0, 7); c.stroke();
    const [nx, nz] = this.north, right = nx * cos - nz * sin, ahead = -nx * sin - nz * cos; words(c, "Пн", r + right * (r - 13 * dpr), r - ahead * (r - 13 * dpr), 12 * dpr, C.light, "center");
  }

  // ---- the big one ----

  /** From the world to metres on the map: to the east and to the south. */
  flat(x, z) { const [a, b] = this.north; return [-x * b + z * a, -x * a - z * b]; }

  lines() {
    return this.paths ??= Object.values(this.net.rivers).map((river) => {
      const path = (a, b) => { const p = new Path2D(); for (let s = a; ; s = Math.min(b, s + 4)) { const f = river.frame(s), [x, y] = this.flat(f.x, f.z); if (s === a) p.moveTo(x, y); else p.lineTo(x, y); if (s >= b) return p; } };
      const [a, b] = river.leaves ? [0, river.ends[1]] : river.ends; return { river, a, b, all: path(a, b), path };
    });
  }

  open() {
    const [x, y] = this.flat(this.me.x, this.me.z); this.view = { x, y, k: this.view?.k ?? 0.3 }; this.drawBig();
  }
  whole() {
    const all = this.lines().flatMap(({ river, a, b }) => { const l = []; for (let s = a; s <= b; s += 50) { const f = river.frame(s); l.push(this.flat(f.x, f.z)); } return l; }), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); // below stand the keys and the measure, and names need room at the sides
    const k = Math.min((this.big.clientWidth - 240) / (x1 - x0), (this.big.clientHeight - 210) / (y1 - y0)); this.view = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 45 / k, k }; this.drawBig();
  }
  zoom(by, px = this.big.clientWidth / 2, py = this.big.clientHeight / 2) {
    const v = this.view, k = Math.min(9, Math.max(0.06, v.k * by)), dx = px - this.big.clientWidth / 2, dy = py - this.big.clientHeight / 2;
    v.x += dx / v.k - dx / k; v.y += dy / v.k - dy / k; v.k = k; this.drawBig();
  }
  hands() {
    const { big } = this; let held = null;
    big.addEventListener("wheel", (e) => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.offsetX, e.offsetY); }, { passive: false });
    big.addEventListener("pointerdown", (e) => { held = e.pointerId; big.setPointerCapture(held); });
    big.addEventListener("pointermove", (e) => { if (held !== e.pointerId) return; this.view.x -= e.movementX / this.view.k; this.view.y -= e.movementY / this.view.k; this.drawBig(); });
    for (const n of ["pointerup", "pointercancel"]) big.addEventListener(n, () => { held = null; });
    addEventListener("resize", () => { if (big.clientWidth) this.drawBig(); });
  }

  drawBig() {
    const { big, me, eye, view: v } = this, w = big.clientWidth, h = big.clientHeight, dpr = Math.min(2, devicePixelRatio); if (!w || !v) return;
    if (big.width !== Math.round(w * dpr) || big.height !== Math.round(h * dpr)) { big.width = Math.round(w * dpr); big.height = Math.round(h * dpr); }
    const c = big.getContext("2d"), k = v.k * dpr, X = big.width / 2 - v.x * k, Y = big.height / 2 - v.y * k, put = (x, z) => { const [a, b] = this.flat(x, z); return [X + a * k, Y + b * k]; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = C.ground; c.fillRect(0, 0, big.width, big.height); c.lineCap = c.lineJoin = "round";
    c.setTransform(k, 0, 0, k, X, Y); const wide = Math.max(6, 5 * dpr / k);
    for (const l of this.lines()) { c.lineWidth = wide + 5 * dpr / k; c.strokeStyle = "#0c0907"; c.stroke(l.all); } for (const l of this.lines()) { c.lineWidth = wide; c.strokeStyle = C.line; c.stroke(l.all); }
    // where one has been
    for (const l of this.lines()) { const got = [...this.walked.get(l.river.id) ?? []].sort((a, b) => a - b); for (let n = 0; n < got.length;) { let m = n; while (got[m + 1] === got[m] + 1) m++; const a = Math.max(l.a, got[n] * PIECE), b = Math.min(l.b, (got[m] + 1) * PIECE); if (b > a) { c.lineWidth = wide; c.strokeStyle = C.walked; c.stroke(l.path(a, b)); } n = m + 1; } }
    if (v.k > 1.1) { const [a, b] = this.north; c.setTransform(-b * k, -a * k, a * k, -b * k, X, Y); this.units(c, 90, v.k); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.labels(c, put, dpr, v.k);
    const [x, y] = put(me.x, me.z), [ax, ay] = put(me.x - Math.sin(eye.yaw), me.z - Math.cos(eye.yaw)), turn = Math.atan2(ax - x, y - ay);
    c.beginPath(); c.arc(x, y, 15 * dpr, 0, 7); c.fillStyle = "#ffcf6b38"; c.fill(); arrow(c, x, y, turn, 10 * dpr);
    // north and the measure
    words(c, "Пн", 34 * dpr, 40 * dpr, 16 * dpr, C.light, "center"); c.strokeStyle = C.light; c.lineWidth = 1.5 * dpr; c.beginPath(); c.moveTo(34 * dpr, 78 * dpr); c.lineTo(34 * dpr, 54 * dpr); c.moveTo(29 * dpr, 61 * dpr); c.lineTo(34 * dpr, 54 * dpr); c.lineTo(39 * dpr, 61 * dpr); c.stroke();
    const m = [5, 10, 20, 50, 100, 200, 500, 1000, 2000].findLast((q) => q * v.k < 170) ?? 5, bx = 24 * dpr, by = big.height - 26 * dpr; c.beginPath(); c.moveTo(bx, by - 5 * dpr); c.lineTo(bx, by); c.lineTo(bx + m * k, by); c.lineTo(bx + m * k, by - 5 * dpr); c.stroke(); words(c, m < 1000 ? `${m} м` : `${m / 1000} км`, bx, by - 14 * dpr, 13 * dpr, C.light);
  }

  /** Names, the important ones first; one that would lie on another is left out. */
  labels(c, put, dpr, k) {
    const taken = [], order = ["settlement", "ruin", "find"], here = this.world.whereIs(this.me.x, this.me.z), rooms = Object.values(this.net.rivers).flatMap((r) => r.rooms).filter((r) => this.names[r.id] && order.includes(this.names[r.id].kind) && (this.names[r.id].kind !== "find" || this.finds.has(r.id)));
    const free = (b) => !taken.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]); { const [x, y] = put(this.me.x, this.me.z); taken.push([x - 13 * dpr, y - 13 * dpr, x + 13 * dpr, y + 13 * dpr]); }
    const label = (x, y, text, more, size, colour, must) => {
      c.font = `${size}px "PT Serif", Georgia, serif`; const w = Math.max(c.measureText(text).width, more ? c.measureText(more).width * 0.8 : 0), h = size * (more ? 2.1 : 1.2), g = 13 * dpr;
      const spots = [[x + g, y - h / 2, "left"], [x - g - w, y - h / 2, "right"], [x - w / 2, y - g - h, "center"], [x - w / 2, y + g, "center"]], got = spots.find(([a, b]) => free([a, b, a + w, b + h])) ?? (must ? spots[0] : null); if (!got) return;
      const [a, b, side] = got; taken.push([a, b, a + w, b + h]); const tx = side === "left" ? a : side === "right" ? a + w : a + w / 2; words(c, text, tx, b + size * 0.6, size, colour, side); if (more) words(c, more, tx, b + size * 1.6, size * 0.8, C.dim, side);
    };
    rooms.sort((a, b) => order.indexOf(this.names[a.id].kind) - order.indexOf(this.names[b.id].kind));
    for (const r of rooms) { const [x, y] = put(...r.river.at(r.s, 0)); taken.push([x - 5 * dpr, y - 5 * dpr, x + 5 * dpr, y + 5 * dpr]); }
    for (const r of rooms) {
      const { name, kind } = this.names[r.id], [x, y] = put(...r.river.at(r.s, 0)), R = (kind === "settlement" ? 6.5 : kind === "ruin" ? 5 : 3) * dpr;
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = kind === "settlement" ? C.who : kind === "ruin" ? C.ruin : C.light; c.fill(); c.strokeStyle = "#0c0907"; c.lineWidth = 1.5 * dpr; c.stroke();
      if (kind === "find" && k < 0.22) continue;
      const m = here && kind !== "find" ? this.net.way({ river: here.river, s: here.s }, { river: r.river, s: r.s }) : null, at = here?.room === r;
      label(x, y, name, m === null ? null : at ? "ви тут" : `${m < 1000 ? `${Math.round(m / 10) * 10} м` : `${(m / 1000).toFixed(1).replace(".", ",")} км`}`, (kind === "settlement" ? 17 : kind === "ruin" ? 14.5 : 12.5) * dpr, kind === "settlement" ? C.light : kind === "ruin" ? "#c9bda8" : C.dim, kind !== "find");
    }
  }
}

function words(c, text, x, y, size, colour, align = "left") {
  c.font = `${size}px "PT Serif", Georgia, serif`; c.textAlign = align; c.textBaseline = "middle"; c.lineWidth = size * 0.3; c.lineJoin = "round"; c.strokeStyle = "#0f0b08"; c.strokeText(text, x, y); c.fillStyle = colour; c.fillText(text, x, y);
}
function arrow(c, x, y, turn, size) {
  c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(0, -size); c.lineTo(size * 0.72, size * 0.8); c.lineTo(0, size * 0.4); c.lineTo(-size * 0.72, size * 0.8); c.closePath(); c.fillStyle = C.me; c.strokeStyle = "#1a120a"; c.lineWidth = size * 0.2; c.stroke(); c.fill(); c.restore();
}
