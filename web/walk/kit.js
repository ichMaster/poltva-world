// The tools with which a part of the tunnels is put together: boxes, planks, cloth, lamps, floors to walk on. Everything
// of one material ends in one piece, so that a settlement of thousands of boards stays quick to draw.

import * as THREE from "./vendor/three.module.js";
import { BED_Y, PATH_Y } from "./river.js";
import { coloured, fallMaterial, material, waterMaterial } from "./surfaces.js";

export const CELL = 0.12, LOW = -3;
const SLICE = 0.2, V = () => new THREE.Vector3();
const place = new THREE.Matrix4(), full = new THREE.Matrix4(), turnBy = new THREE.Quaternion(), euler = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), at = V(), size = V(), normals = new THREE.Matrix3();

/** Materials by a short word: the name in the game or here, "paint:r,g,b" or "cloth:r,g,b". */
export const mat = (name) => {
  if (typeof name !== "string") return name;
  if (name.startsWith("paint:")) return coloured("matter", name.slice(6).split(",").map(Number));
  if (name.startsWith("cloth:")) return coloured("cloth", name.slice(6).split(",").map(Number));
  return material(name, { laid: true });
};

/** What one can walk on and what stands in the way, in the frame of its unit. */
export class Ground {
  constructor() { this.floors = []; this.masses = []; this.cells = new Map(); this.box = [Infinity, -Infinity, Infinity, -Infinity]; }

  floor(m, x0, x1, z0, z1, y, { to = y, along = "z" } = {}) {
    const e = m.elements, c = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]]);
    for (const [x, z] of c) this.reach(x, z);
    const f = { x0, x1, z0, z1, y: y + e[13], to: to + e[13], along, cos: e[0], sin: e[8], tx: e[12], tz: e[14] };
    this.floors.push(f);
    return f;
  }

  reach(x, z) { const b = this.box; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); }

  /** Heights of the floors at a place. */
  *heights(x, z) {
    for (const f of this.floors) {
      if (f.off) continue;
      const dx = x - f.tx, dz = z - f.tz, u = f.cos * dx - f.sin * dz, w = f.sin * dx + f.cos * dz;
      if (u < f.x0 || u > f.x1 || w < f.z0 || w > f.z1) continue;
      yield f.along === "z" ? f.y + (f.to - f.y) * (w - f.z0) / (f.z1 - f.z0) : f.y + (f.to - f.y) * (u - f.x0) / (f.x1 - f.x0);
    }
  }

  mark(x, z, y0, y1) {
    const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL);
    let a = Math.max(0, Math.floor((y0 - LOW) / SLICE + 0.05)), b = Math.ceil((y1 - LOW) / SLICE - 0.05);
    for (let band = a >> 5; band <= (b - 1) >> 5; band++) {
      const from = Math.max(0, a - band * 32), to = Math.min(32, b - band * 32), key = (band * 4096 + ix + 2048) * 4096 + iz + 2048;
      const bits = (to === 32 ? -1 : (1 << to) - 1) & ~((1 << from) - 1);
      this.cells.set(key, (this.cells.get(key) ?? 0) | bits);
    }
  }

  /** Takes away what stands in a box: for ladders and stairs of a model. */
  clear(x0, x1, z0, z1, y0, y1) {
    for (let x = x0; x <= x1; x += CELL) for (let z = z0; z <= z1; z += CELL) {
      const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL), a = Math.max(0, Math.round((y0 - LOW) / SLICE)), b = Math.round((y1 - LOW) / SLICE);
      for (let k = a; k < b; k++) { const key = ((k >> 5) * 4096 + ix + 2048) * 4096 + iz + 2048, got = this.cells.get(key); if (got) this.cells.set(key, got & ~(1 << (k & 31))); }
    }
  }

  /** Does anything stand between two heights at a place? */
  full(x, z, y0, y1) {
    const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL), a = Math.max(0, Math.floor((y0 - LOW) / SLICE)), b = Math.ceil((y1 - LOW) / SLICE);
    for (let band = a >> 5; band <= (b - 1) >> 5; band++) {
      const got = this.cells.get((band * 4096 + ix + 2048) * 4096 + iz + 2048);
      if (!got) continue;
      const from = Math.max(0, a - band * 32), to = Math.min(32, b - band * 32);
      if (got & (to === 32 ? -1 : (1 << to) - 1) & ~((1 << from) - 1)) return true;
    }
    return false;
  }

  /** What stands in the water: quays, piers, walls of basins. It matters only to whoever is in it. */
  mass(m, w, h, d) {
    const e = m.elements, y0 = e[13] - h / 2, y1 = e[13] + h / 2;
    if (Math.abs(e[5]) > 0.985 && y0 < 0.15 && y1 > -1.15) this.masses.push({ x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, cos: e[0], sin: e[8], tx: e[12], tz: e[14], y0, y1 });
  }

  /** Marks a box that stands upright; a leaning one is marked by its eight corners. */
  solid(m, w, h, d) {
    const e = m.elements, upright = Math.abs(e[5]) > 0.985;
    let y0 = Infinity, y1 = -Infinity, bx0 = Infinity, bx1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
    for (const x of [-w / 2, w / 2]) for (const y of [-h / 2, h / 2]) for (const z of [-d / 2, d / 2]) {
      const px = e[0] * x + e[4] * y + e[8] * z + e[12], py = e[1] * x + e[5] * y + e[9] * z + e[13], pz = e[2] * x + e[6] * y + e[10] * z + e[14];
      y0 = Math.min(y0, py); y1 = Math.max(y1, py); bx0 = Math.min(bx0, px); bx1 = Math.max(bx1, px); bz0 = Math.min(bz0, pz); bz1 = Math.max(bz1, pz);
    }
    for (let x = Math.floor(bx0 / CELL) * CELL + CELL / 2; x < bx1 + CELL / 2; x += CELL) for (let z = Math.floor(bz0 / CELL) * CELL + CELL / 2; z < bz1 + CELL / 2; z += CELL) {
      if (upright) {
        const dx = x - e[12], dz = z - e[14], u = (e[0] * dx + e[2] * dz) / (e[0] ** 2 + e[2] ** 2), v = (e[8] * dx + e[10] * dz) / (e[8] ** 2 + e[10] ** 2);
        if (Math.abs(u) > w / 2 + CELL * 0.4 || Math.abs(v) > d / 2 + CELL * 0.4) continue;
      }
      this.mark(x, z, y0, y1);
    }
  }
}

const haloTexture = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,240,220,.42)"); g.addColorStop(0.5, "rgba(255,235,210,.1)"); g.addColorStop(1, "rgba(255,230,200,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};
let haloMap = null;
const halos = new Map();

export class Kit {
  /** x, z, turn: where the unit stands in the world; seed: for its chances. */
  constructor(assets, x, z, turn, seed) {
    this.assets = assets; this.x = x; this.z = z; this.turn = turn; this.cos = Math.cos(turn); this.sin = Math.sin(turn);
    this.group = new THREE.Group(); this.group.position.set(x, 0, z); this.group.rotation.y = turn;
    this.m = new THREE.Matrix4(); this.kept = []; this.buckets = new Map(); this.into = this.group;
    this.ground = new Ground(); this.lights = []; this.updates = []; this.people = []; this.reads = []; this.acts = []; this.whens = []; this.sounds = []; this.own = [];
    this.waters = []; this.currents = []; this.glooms = [];
    this.seed = (Math.abs(Math.floor(seed * 7919)) % 2147483000) + 1; for (let n = 0; n < 5; n++) this.rnd();
  }

  // ---- chances ----
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  between(a, b) { return a + (b - a) * this.rnd(); }
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  chance(p) { return this.rnd() < p; }

  // ---- places ----

  /** Draws in a frame of its own: x, y, z, and the turn about the vertical. */
  sub(x, y, z, ry, draw) {
    this.kept.push(this.m.clone());
    this.m.multiply(place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(0, ry, 0)), one));
    draw?.(this);
    if (draw) this.m.copy(this.kept.pop());
    return this;
  }

  /** The same with any turn. */
  tilt(x, y, z, rx, ry, rz, draw) {
    this.kept.push(this.m.clone());
    this.m.multiply(place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(rx, ry, rz)), one)); draw(this); this.m.copy(this.kept.pop());
  }

  /** At a place of the water: x towards the wall of the path, z along the water. */
  along(river, s, side, y, turn, draw) {
    const [x, z] = river.at(s, side), dx = x - this.x, dz = z - this.z;
    this.kept.push(this.m.clone()); this.m.compose(at.set(dx * this.cos - dz * this.sin, y, dx * this.sin + dz * this.cos), turnBy.setFromEuler(euler.set(0, river.turn(s) + turn - this.turn, 0)), one);
    draw(this); this.m.copy(this.kept.pop());
  }

  /** A place of the present frame in the frame of the unit. */
  spot(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }
  heading(ry) { const e = this.m.elements; return Math.atan2(e[8], e[10]) + ry; }

  /** A part that moves on its own. Returns its group; what is drawn in it turns with the group. */
  part(x, y, z, draw, ry = 0) {
    const g = new THREE.Group(), before = [this.m, this.buckets, this.into, this.hold];
    g.matrix.copy(this.m).multiply(place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(0, ry, 0)), one));
    const base = new THREE.Group(); base.applyMatrix4(g.matrix); g.matrix.identity(); base.add(g); this.into.add(base);
    this.m = new THREE.Matrix4(); this.buckets = new Map(); this.into = g; this.hold = true;
    draw(this); this.flush();
    [this.m, this.buckets, this.into, this.hold] = before;
    return g;
  }

  // ---- surfaces ----

  bucket(m) {
    const k = mat(m);
    if (!this.buckets.has(k)) this.buckets.set(k, { p: [], n: [], u: [], c: null, i: [] });
    return this.buckets.get(k);
  }

  /** A box by its middle. solid: one cannot walk through it. */
  box(m, w, h, d, x, y, z, { solid = false, rx = 0, ry = 0, rz = 0 } = {}) {
    full.multiplyMatrices(this.m, place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(rx, ry, rz)), one));
    const e = full.elements, b = this.bucket(m), long = w >= h && w >= d ? 0 : h >= d ? 1 : 2, wood = typeof m === "string" && WOODS.has(m);
    const board = wood ? Math.floor(this.rnd() * 16) * 8 + 4 : 0, slide = wood ? this.rnd() * 3 : 0;
    const masonry = !wood, dims = [w, h, d], off = [x, y, z];
    for (let axis = 0; axis < 3; axis++) {
      const p = (axis + 1) % 3, q = (axis + 2) % 3, hp = dims[p] / 2, hq = dims[q] / 2, ha = dims[axis] / 2;
      for (const sign of [-1, 1]) {
        const start = b.p.length / 3;
        for (const [cp, cq] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const v = [0, 0, 0]; v[axis] = sign * ha; v[p] = cp * hp; v[q] = cq * hq;
          b.p.push(e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]);
          b.n.push(e[axis * 4] * sign, e[axis * 4 + 1] * sign, e[axis * 4 + 2] * sign);
          if (masonry) {
            const X = v[0] + off[0], Y = v[1] + off[1], Z = v[2] + off[2];
            if (axis === 0) b.u.push(Z, Y); else if (axis === 2) b.u.push(X, Y); else b.u.push(Z, X);
          } else if (axis === long) b.u.push(v[p], -(board + v[q]));
          else b.u.push(v[long] + slide, board + v[p === long ? q : p]);
        }
        if (sign > 0) b.i.push(start, start + 1, start + 2, start, start + 2, start + 3); else b.i.push(start, start + 2, start + 1, start, start + 3, start + 2);
      }
    }
    if (this.hold) return;
    if (solid) this.ground.solid(full, w, h, d);
    if (w >= 0.25 && d >= 0.25) this.ground.mass(full, w, h, d);
  }

  /** Any geometry, with its UV in metres where the material is laid. */
  put(g, m, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s, solid = false } = {}) {
    full.multiplyMatrices(this.m, place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(rx, ry, rz)), size.set(sx, sy, sz)));
    const b = this.bucket(m), start = b.p.length / 3, e = full.elements, n9 = normals.getNormalMatrix(full).elements, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, I = g.index;
    if (C && !b.c) { b.c = []; for (let k = 0; k < start; k++) b.c.push(1, 1, 1, 1); }
    for (let k = 0; k < P.count; k++) {
      const a = P.getX(k), c = P.getY(k), d = P.getZ(k), i = N.getX(k), j = N.getY(k), l = N.getZ(k);
      b.p.push(e[0] * a + e[4] * c + e[8] * d + e[12], e[1] * a + e[5] * c + e[9] * d + e[13], e[2] * a + e[6] * c + e[10] * d + e[14]);
      const nx = n9[0] * i + n9[3] * j + n9[6] * l, ny = n9[1] * i + n9[4] * j + n9[7] * l, nz = n9[2] * i + n9[5] * j + n9[8] * l, t = Math.hypot(nx, ny, nz) || 1;
      b.n.push(nx / t, ny / t, nz / t); b.u.push(U ? U.getX(k) : a, U ? U.getY(k) : c);
      if (b.c) { if (C) b.c.push(C.getX(k), C.getY(k), C.getZ(k), C.itemSize > 3 ? C.getW(k) : 1); else b.c.push(1, 1, 1, 1); }
    }
    if (I) for (let k = 0; k < I.count; k++) b.i.push(start + I.getX(k)); else for (let k = 0; k < P.count; k++) b.i.push(start + k);
    if (solid && !this.hold) { g.boundingBox ?? g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), q = g.boundingBox.getSize(V()); this.ground.solid(full.clone().multiply(new THREE.Matrix4().makeTranslation(c.x, c.y, c.z)), q.x, q.y, q.z); }
  }

  /** A round thing: r0 below, r1 above. along: the axis it lies on. */
  cyl(m, r0, r1, h, x, y, z, { seg = 12, open = false, along = "y", solid = false, rx = 0, ry = 0, rz = 0, arc = 1 } = {}) {
    const wood = typeof m === "string" && WOODS.has(m), key = `c${r0},${r1},${h},${seg},${open},${wood},${arc}`;
    let g = shapes.get(key);
    if (!g) {
      g = new THREE.CylinderGeometry(r1, r0, h, seg, 1, open, 0, arc * Math.PI * 2);
      const u = g.attributes.uv, p = g.attributes.position, round = Math.PI * 2 * Math.max(r0, r1) * arc, sides = (seg + 1) * 2;
      for (let n = 0; n < u.count; n++) {
        if (n < sides) { const a = u.getX(n) * round, b = p.getY(n) + h / 2; if (wood) u.setXY(n, b, 4 + a); else u.setXY(n, a, b); }
        else if (wood) u.setXY(n, p.getX(n), -(4 + p.getZ(n))); else u.setXY(n, p.getX(n), p.getZ(n));
      }
      if (shapes.size < 900) shapes.set(key, g);
    }
    const lay = along === "x" ? { rz: rz + Math.PI / 2, rx, ry } : along === "z" ? { rx: rx + Math.PI / 2, ry, rz } : { rx, ry, rz };
    this.put(g, m, x, y, z, { ...lay, solid });
    const r = Math.max(r0, r1); if (along === "y" && r > 0.14 && !open && !this.hold) this.ground.mass(full, r * 1.7, h, r * 1.7);
  }

  ball(m, r, x, y, z, { sx = 1, sy = 1, sz = 1, seg = 10 } = {}) { this.put(shape(`b${seg}`, () => new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7))), m, x, y, z, { sx: r * sx, sy: r * sy, sz: r * sz }); }

  /** Turned on a lathe: [[r, y], ...]. */
  lathe(m, points, x, y, z, { seg = 16, s = 1, rx = 0, rz = 0, solid = false } = {}) {
    this.put(shape(`l${seg}${points}`, () => { const g = new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), seg), u = g.attributes.uv; for (let n = 0; n < u.count; n++) u.setXY(n, u.getY(n), 4 + u.getX(n) * 1.5); return g; }), m, x, y, z, { s, rx, rz, solid });
  }

  /** A flat piece with holes: outline and holes as [u, v] in metres, `to` gives the place of (u, v); the face looks along `face`. */
  sheet(m, outline, holes, to, face) {
    const b = this.bucket(m), start = b.p.length / 3, v2 = (l) => l.map((p) => new THREE.Vector2(p[0], p[1])), all = [...outline, ...holes.flat()];
    const o = v2(outline), hs = holes.map(v2);
    if (THREE.ShapeUtils.isClockWise(o)) { o.reverse(); outline = outline.slice().reverse(); }
    hs.forEach((h, n) => { if (!THREE.ShapeUtils.isClockWise(h)) { h.reverse(); holes[n] = holes[n].slice().reverse(); } });
    const list = [...outline, ...holes.flat()], tri = THREE.ShapeUtils.triangulateShape(o, hs), f = V().set(...face).transformDirection(this.m), q = V();
    for (const [u, v] of list) { q.set(...to(u, v)).applyMatrix4(this.m); b.p.push(q.x, q.y, q.z); b.n.push(f.x, f.y, f.z); b.u.push(u, v); }
    const A = V(), B = V(), C = V(), get = (n, t) => t.set(b.p[(start + n) * 3], b.p[(start + n) * 3 + 1], b.p[(start + n) * 3 + 2]);
    for (const [i, j, k] of tri) { get(i, A); get(j, B).sub(A); get(k, C).sub(A); if (B.cross(C).dot(f) > 0) b.i.push(start + i, start + j, start + k); else b.i.push(start + i, start + k, start + j); }
    return all.length;
  }

  /** A strip through rows of [x, y, z, u, v]; it faces the side from which the rows run from left to right and upwards. */
  strip(m, rows, { flip = false } = {}) {
    const g = new THREE.BufferGeometry(), w = rows[0].length, p = [], u = [], i = [];
    for (const row of rows) for (const q of row) { p.push(q[0], q[1], q[2]); u.push(q[3], q[4]); }
    for (let r = 0; r < rows.length - 1; r++) for (let n = 0; n < w - 1; n++) { const a = r * w + n, b = a + 1, c = a + w, d = c + 1; if (flip) i.push(a, c, b, b, c, d); else i.push(a, b, c, b, d, c); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); g.computeVertexNormals();
    this.put(g, m);
  }

  /** A piece of cloth that hangs: w wide along x, h high, its upper edge at y. */
  cloth(m, w, h, x, y, z, { ry = 0, wave = 0.06, solid = false, rx = 0 } = {}) {
    const n = Math.max(4, Math.min(24, Math.ceil(w * 9))), f = this.between(6, 11), o = this.rnd() * 9;
    const g = new THREE.PlaneGeometry(w, h, n, 2), p = g.attributes.position, u = g.attributes.uv;
    for (let k = 0; k < p.count; k++) { const a = p.getX(k), down = (h / 2 - p.getY(k)) / h; p.setZ(k, (Math.sin(a * f + o) * wave + Math.sin(a * f * 2.7) * wave * 0.35) * (0.6 + 0.6 * down)); u.setXY(k, a, p.getY(k)); }
    g.computeVertexNormals();
    this.put(g, m, x, y - h / 2, z, { ry, rx });
    if (solid && !this.hold) { this.sub(x, y - h / 2, z, ry, () => this.ground.solid(this.m, w, h, 0.1)); }
  }

  /** A part of a model of the game, by the name of its object. */
  model(file, name, x, y, z, { ry = 0, s = 1, solid = false, rx = 0, rz = 0, centre = false } = {}) {
    const root = this.assets.models[file], o = name ? root.getObjectByName(name) : root;
    if (!o) throw new Error(`${file} has no ${name}`);
    let inverse = name ? new THREE.Matrix4().copy(o.matrixWorld).invert() : null;
    if (centre) { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V()); inverse = new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z); }  // by the middle of its foot
    o.traverse((c) => {
      if (!c.isMesh) return;
      const own = inverse ? inverse.clone().multiply(c.matrixWorld) : c.matrixWorld;
      this.kept.push(this.m.clone());
      this.m.multiply(new THREE.Matrix4().compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(rx, ry, rz)), size.setScalar(s))).multiply(own);
      if (c.geometry.attributes.position.count > 6000 || !c.geometry.attributes.uv && c.material.defines?.LAID !== undefined) { const mesh = new THREE.Mesh(c.geometry, c.material); mesh.applyMatrix4(this.m); this.into.add(mesh); }
      else this.put(c.geometry, c.material);
      if (solid) { c.geometry.boundingBox ?? c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox, q = b.getSize(V()), k = b.getCenter(V()); this.ground.solid(this.m.clone().multiply(new THREE.Matrix4().makeTranslation(k.x, k.y, k.z)), q.x, q.y, q.z); }
      this.m.copy(this.kept.pop());
    });
  }

  mesh(g, m, x, y, z, { rx = 0, ry = 0, rz = 0 } = {}) {
    const o = new THREE.Mesh(g, m); o.applyMatrix4(full.multiplyMatrices(this.m, place.compose(at.set(x, y, z), turnBy.setFromEuler(euler.set(rx, ry, rz)), one))); this.into.add(o); this.own.push(g);
    return o;
  }

  /** Water with a level face. bed: how high its ground is; null where it is only a thing to look at, as in a tub. */
  water(x0, x1, z0, z1, y, { colour, way = 1, speed = 1, s = 0, along = "z", bed = BED_Y } = {}) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 2, Math.max(1, Math.ceil((z1 - z0) / 6))); g.rotateX(-Math.PI / 2);
    const u = g.attributes.uv, p = g.attributes.position;
    for (let n = 0; n < u.count; n++) { const X = p.getX(n) + (x0 + x1) / 2, Z = p.getZ(n) + (z0 + z1) / 2; if (along === "z") u.setXY(n, Z + s, X); else u.setXY(n, X + s, Z); }
    const mesh = this.mesh(g, waterMaterial(colour, way, speed), (x0 + x1) / 2, y, (z0 + z1) / 2);
    if (bed !== null && !this.hold) this.waters.push({ ...this.area(x0, x1, z0, z1), mesh, bed });
    return mesh;
  }

  /** A rectangle of the present frame, to be asked with `within` for a place of the unit. */
  area(x0, x1, z0, z1) { const e = this.m.elements; return { x0, x1, z0, z1, cos: e[0], sin: e[8], tx: e[12], tz: e[14] }; }

  /** Water that pulls whoever is in it: metres a second along x and z of the present frame. */
  current(x0, x1, z0, z1, vx, vz) { const e = this.m.elements; this.currents.push({ ...this.area(x0, x1, z0, z1), vx: e[0] * vx + e[8] * vz, vz: e[2] * vx + e[10] * vz }); }

  /** Where no light of the room reaches: without a lamp of one's own nothing is seen there. y0, y1: from which height to which. */
  gloom(x0, x1, z0, z1, y0 = -5, y1 = 20) { this.glooms.push({ ...this.area(x0, x1, z0, z1), y0, y1 }); }

  /** Cuts a hole into what has been built of a material so far, over a rectangle of the present frame and between two heights. */
  cut(m, x0, x1, z0, z1, y0 = -Infinity, y1 = Infinity) {
    const b = this.buckets.get(mat(m)); if (!b) return;
    const e = this.m.clone().invert().elements, old = b.i, size = [[b.p, 3], [b.n, 3], [b.u, 2], ...(b.c ? [[b.c, 4]] : [])]; b.i = [];
    const at = (k) => { const x = b.p[k * 3], y = b.p[k * 3 + 1], z = b.p[k * 3 + 2]; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
    const between = (p, q, t) => { const n = b.p.length / 3; for (const [list, w] of size) for (let c = 0; c < w; c++) list.push(list[p.k * w + c] + (list[q.k * w + c] - list[p.k * w + c]) * t); return { k: n, v: p.v.map((a, c) => a + (q.v[c] - a) * t) }; };
    // the part of a polygon on one side of a plane, and what is left of it on the other
    const split = (poly, axis, value, sign) => { const out = [], rest = []; poly.forEach((p, n) => { const q = poly[(n + 1) % poly.length], a = (p.v[axis] - value) * sign, c = (q.v[axis] - value) * sign; (a > 0 ? out : rest).push(p); if (a > 0 !== c > 0) { const m = between(p, q, a / (a - c)); out.push(m); rest.push(m); } }); return [out, rest]; };
    const keep = (poly) => { for (let n = 1; n < poly.length - 1; n++) b.i.push(poly[0].k, poly[n].k, poly[n + 1].k); };
    for (let n = 0; n < old.length; n += 3) {
      const tri = [0, 1, 2].map((c) => ({ k: old[n + c], v: at(old[n + c]) })), X = tri.map((p) => p.v[0]), y = tri.reduce((a, p) => a + p.v[1], 0) / 3, Z = tri.map((p) => p.v[2]);
      if (Math.max(...X) <= x0 || Math.min(...X) >= x1 || Math.max(...Z) <= z0 || Math.min(...Z) >= z1 || y < y0 || y > y1) { b.i.push(old[n], old[n + 1], old[n + 2]); continue; }
      let poly = tri;
      for (const [axis, value, sign] of [[0, x0, -1], [0, x1, 1], [2, z0, -1], [2, z1, 1]]) { const [out, rest] = split(poly, axis, value, sign); if (out.length > 2) keep(out); poly = rest; if (poly.length < 3) break; }
    }
  }

  /** The same along a bend, in the material of the water. */
  waterStrip(rows, { colour, way = 1 }) {
    const own = this.buckets, m = waterMaterial(colour, way); this.buckets = new Map(); this.strip(m, rows);
    this.flush(); this.buckets = own;
  }

  /** Water that falls from y0 to y1; its sheet faces z before the turn. */
  fall(w, y0, y1, x, z, { ry = 0, out = 0.12 } = {}) {
    const h = y0 - y1, g = new THREE.PlaneGeometry(w, h, 1, 6), p = g.attributes.position, u = g.attributes.uv;
    for (let n = 0; n < p.count; n++) { const down = Math.max(0, h / 2 - p.getY(n)); p.setZ(n, out * Math.sqrt(down / Math.max(0.5, h)) * 2); u.setXY(n, p.getX(n), down); }
    g.computeVertexNormals();
    return this.mesh(g, fallMaterial(), x, (y0 + y1) / 2, z, { ry });
  }

  /** Triangles as a shape for put, from their corners. */
  shapeOf(list) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(list, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(list.filter((_, n) => n % 3 < 2), 2)); g.computeVertexNormals(); return g; }

  // ---- floors ----

  floor(x0, x1, z0, z1, y, o) { return this.ground.floor(this.m, x0, x1, z0, z1, y, o); }

  /** A floor with holes in it: [x0, x1, z0, z1]. */
  holed(x0, x1, z0, z1, y, holes) {
    const zs = [...new Set([z0, z1, ...holes.flatMap((h) => [h[2], h[3]]).filter((v) => v > z0 && v < z1)])].sort((a, b) => a - b);
    for (let n = 0; n < zs.length - 1; n++) {
      let parts = [[x0, x1]];
      for (const [a, b, c, d] of holes) if (zs[n + 1] > c + 1e-3 && zs[n] < d - 1e-3) parts = parts.flatMap(([i, j]) => [[i, Math.min(j, a)], [Math.max(i, b), j]].filter(([k, l]) => l - k > 0.03));
      for (const [a, b] of parts) this.floor(a, b, zs[n], zs[n + 1], y);
    }
  }

  /** Wood that is thick enough to walk on, laid across x or z. holes: [x0, x1, z0, z1] for stairs. */
  deck(x0, x1, z0, z1, y, { m = "wood", under = "wood_dark", across = "x", holes = [], walk = true, gap = 0, thick = 0.05, inset = 0.12 } = {}) {
    const cut = (list, lo, hi, a, b) => { let parts = [[lo, hi]]; for (const h of list) { const [p, q, r, t] = h; if (b <= r + 1e-3 || a >= t - 1e-3) continue; parts = parts.flatMap(([i, j]) => [[i, Math.min(j, p)], [Math.max(i, q), j]].filter(([k, l]) => l - k > 0.03)); } return parts; };
    const turned = across === "z" ? holes.map(([a, b, c, d]) => [c, d, a, b]) : holes;
    const [u0, u1, v0, v1] = across === "z" ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    const edges = [...new Set([v0, v1, ...turned.flatMap((h) => [h[2], h[3]]).filter((v) => v > v0 && v < v1)])].sort((a, b) => a - b);
    for (let e = 0; e < edges.length - 1; e++) {
      const from = edges[e], to = edges[e + 1], n = Math.max(1, Math.round((to - from) / 0.24)), w = (to - from) / n;
      for (let k = 0; k < n; k++) {
        if (gap && this.rnd() < gap) continue;
        for (const [a, b] of cut(turned, u0, u1, from + k * w, from + (k + 1) * w)) {
          const v = from + (k + 0.5) * w, l = b - a, dy = this.between(-0.004, 0.004);
          if (across === "x") this.box(m, l, thick, w - 0.012, (a + b) / 2, y - thick / 2 + dy, v); else this.box(m, w - 0.012, thick, l, v, y - thick / 2 + dy, (a + b) / 2);
        }
      }
      if (walk) for (const [a, b] of cut(turned, u0, u1, from, to)) {
        const lo = a === u0 ? a + inset : a, hi = b === u1 ? b - inset : b, f = from === v0 ? from + inset : from, t = to === v1 ? to - inset : to;
        if (across === "x") this.floor(lo, hi, f, t, y); else this.floor(f, t, lo, hi, y);
      }
    }
    // the beams that carry the boards
    const beams = Math.max(2, Math.round((u1 - u0) / 1.6) + 1);
    for (let k = 0; k < beams; k++) {
      const u = u0 + 0.12 + (u1 - u0 - 0.24) * k / (beams - 1);
      for (const [a, b] of cut(turned.map(([p, q, r, t]) => [r, t, p, q]), v0, v1, u - 0.06, u + 0.06)) if (across === "x") this.box(under, 0.12, 0.16, b - a, u, y - thick - 0.08, (a + b) / 2); else this.box(under, b - a, 0.16, 0.12, (a + b) / 2, y - thick - 0.08, u);
    }
  }

  /** A railing from one place to another at the height y. */
  rail(x0, z0, x1, z1, y, { m = "wood_dark", rope = false, h = 0.95, iron = false } = {}) {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.5)), turn = Math.atan2(x1 - x0, z1 - z0);
    for (let k = 0; k <= n; k++) { const t = k / n; if (iron) this.cyl("iron", 0.018, 0.018, h, x0 + (x1 - x0) * t, y + h / 2, z0 + (z1 - z0) * t, { seg: 6 }); else this.box(m, 0.07, h, 0.07, x0 + (x1 - x0) * t, y + h / 2, z0 + (z1 - z0) * t); }
    for (const v of [h, h * 0.5]) this.sub((x0 + x1) / 2, y + v - 0.02, (z0 + z1) / 2, turn, () => { if (iron) this.cyl("iron", 0.02, 0.02, l, 0, 0, 0, { seg: 6, along: "z" }); else if (rope) for (let k = 0; k < n; k++) this.rope(0, 0, -l / 2 + k * l / n, 0, 0, -l / 2 + (k + 1) * l / n, 0.07); else this.box(m, 0.05, 0.08, l, 0, 0, 0); });
  }

  /** A line that hangs between two places. */
  rope(x0, y0, z0, x1, y1, z1, sag = 0.1, { m = "rope", r = 0.012, seg = 6, sides = 5 } = {}) {
    let a = [x0, y0, z0];
    for (let k = 1; k <= seg; k++) {
      const t = k / seg, b = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t], d = V().set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
      this.put(shape(`r${r},${sides}`, () => new THREE.CylinderGeometry(r, r, 1, sides, 1, true)), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { rx: e.x, ry: e.y, rz: e.z, sx: 1, sy: l, sz: 1 });
      a = b;
    }
  }

  /** Stairs that rise along +z of the frame from y0 to y1, their foot at z, w wide. */
  stairs(x, z, y0, y1, { w = 0.9, run = (y1 - y0) * 0.95, m = "wood", side = "wood_dark", rail = true, walk = true } = {}) {
    const h = y1 - y0, n = Math.max(2, Math.round(h / 0.21)), lean = Math.atan2(h, run), l = Math.hypot(h, run);
    for (let k = 1; k < n; k++) this.box(m, w - 0.06, 0.045, Math.max(0.2, run / n + 0.06), x, y0 + h * k / n - 0.02, z + run * k / n - run / n / 2 + 0.03);
    for (const e of [-1, 1]) this.box(side, 0.055, 0.2, l + 0.05, x + e * w / 2, y0 + h / 2 - 0.05, z + run / 2, { rx: -lean });
    if (rail) for (const e of rail === true ? [-1, 1] : [rail]) { this.box(side, 0.045, 0.06, l * 0.9, x + e * w / 2, y0 + h / 2 + 0.85, z + run / 2, { rx: -lean }); for (const t of [0.08, 0.5, 0.92]) this.box(side, 0.05, 0.9, 0.05, x + e * w / 2, y0 + h * t + 0.45, z + run * t); }
    if (walk) this.floor(x - w / 2 + 0.05, x + w / 2 - 0.05, z - 0.25, z + run + 0.05, y0 - 0.25 * h / run, { to: y1 + 0.05 * h / run });
  }

  /** An upright ladder with a way up it; it leans on z, one climbs along +z. */
  ladder(x, z, y0, y1, { m = "wood_dark", iron = false, walk = true, w = 0.5 } = {}) {
    const h = y1 - y0, d = 0.42, lean = Math.atan2(d - 0.12, h + 0.9), n = Math.round(h / 0.29);
    this.tilt(x, y0, z, lean, 0, 0, () => {
      for (const e of [-1, 1]) if (iron) this.cyl("iron", 0.02, 0.02, h + 0.9, e * w / 2, (h + 0.9) / 2, 0, { seg: 6 }); else this.box(m, 0.06, h + 0.9, 0.05, e * w / 2, (h + 0.9) / 2, 0);
      for (let k = 1; k <= n; k++) if (iron) this.cyl("iron", 0.013, 0.013, w, 0, k * h / n, 0, { seg: 6, along: "x" }); else this.cyl("wood", 0.018, 0.018, w, 0, k * h / n, 0, { seg: 7, along: "x" });
    });
    if (walk) this.floor(x - w / 2, x + w / 2, z - 0.3, z + d - 0.3 + 0.22, y0, { to: y1 }).ladder = true;
  }

  // ---- light ----

  light(x, y, z, power, range, colour = 0xffb066, wheel = true) {
    const p = this.spot(x, y, z), l = { pos: p, power, range, color: new THREE.Color(colour), wheel, phase: this.rnd() * 100 };
    this.lights.push(l);
    return l;
  }

  halo(x, y, z, wide, strength = 0.35, colour = 0xffb469) {
    haloMap ??= haloTexture();
    const key = `${strength} ${colour}`;
    if (!halos.has(key)) halos.set(key, new THREE.SpriteMaterial({ map: haloMap, color: colour, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: strength }));
    const s = new THREE.Sprite(halos.get(key)); s.position.copy(this.spot(x, y, z)); s.scale.setScalar(wide); this.into.add(s); s.userData.wide = wide; (this.halos ??= []).push(s);
    return s;
  }

  /** A lamp of the station that hangs from the place given. */
  lamp(x, y, z, { rope = 0.4, power = 9, range = 11, halo = 2.2, dead = false } = {}) {
    const lamp = this.assets.models.lamp;
    for (const name of dead ? ["Lamp", "LampShade"] : ["Lamp", "LampGlass", "LampShade"]) { const o = lamp.getObjectByName(name); if (o) this.model("lamp", name, x, y + o.position.y - rope, z); }
    this.cyl("rope", 0.008, 0.008, rope, x, y - rope / 2, z, { seg: 5 });
    if (dead) return null;
    this.halo(x, y - rope - 0.4, z, halo);
    return this.light(x, y - rope - 0.4, z, power, range);
  }

  /** An oil lantern that stands or hangs. */
  lantern(x, y, z, { power = 5, range = 8, halo = 1.3, dead = false, s = 0.8 } = {}) {
    this.model("oil_lantern", "LanternBody", x, y, z, { s }); if (dead) return null;
    this.model("oil_lantern", "LanternPanes", x, y, z, { s });
    this.halo(x, y + 0.14 * s, z, halo); return this.light(x, y + 0.2, z, power, range, 0xffa552, false);
  }

  candle(x, y, z, { h = 0.14, light = false, dead = false } = {}) {
    this.cyl("paint:0.86,0.8,0.66", 0.024, 0.02, h, x, y + h / 2, z, { seg: 8 });
    if (dead) return;
    this.ball("lamp_glass", 0.015, x, y + h + 0.028, z, { sy: 2.1, seg: 6 }); this.halo(x, y + h + 0.03, z, 0.6, 0.4);
    if (light) this.light(x, y + h + 0.25, z, 3.2, 6, 0xffa552, false);
  }

  // ---- words ----

  /** Words painted on a surface: their middle at x, y, z, facing +z before the turn. */
  text(words, x, y, z, { height = 0.3, colour = "#e6dcc2", ry = 0, rx = 0, weight = 700, worn = 0.9, serif = false, hand = false, back = null, wide = 1 } = {}) {
    const lines = words.split("\n"), c = document.createElement("canvas"), k = c.getContext("2d"), family = hand ? "\"Bradley Hand\", \"Segoe Print\", \"Marker Felt\", cursive" : serif ? "\"PT Serif\", Georgia, serif" : "\"PT Sans Narrow\", \"PT Sans\", sans-serif", px = lines.length > 3 ? 60 : 120, font = `${weight} ${px}px ${family}`;
    k.font = font; const wd = Math.max(...lines.map((l) => k.measureText(l).width)), row = px * 1.28;
    c.width = Math.ceil(wd) + px * 0.4; c.height = Math.ceil(row * lines.length + px * 0.1);
    if (back) { k.fillStyle = back; k.fillRect(0, 0, c.width, c.height); }
    k.font = font; k.fillStyle = colour; k.textBaseline = "middle"; lines.forEach((l, n) => k.fillText(l, px * 0.2, row * (n + 0.5) + px * 0.05));
    if (worn) { k.globalCompositeOperation = "destination-out"; for (let n = 0; n < c.width * worn * lines.length; n++) { k.globalAlpha = this.rnd() * 0.6; k.beginPath(); k.arc(this.rnd() * c.width, this.rnd() * c.height, this.rnd() * px * 0.037, 0, 7); k.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const h = height * lines.length * 1.05, w = h * c.width / c.height * wide, m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.own.push(t, m);
    return this.mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, { ry, rx });
  }

  /** A board with words on it. */
  board(words, x, y, z, { ry = 0, height = 0.13, m = "wood", colour = "#241b13", hand = false, w = null, back = null } = {}) {
    const lines = words.split("\n"), longest = Math.max(...lines.map((l) => l.length)), wd = w ?? longest * height * 0.48 + 0.16, h = lines.length * height * 1.05 + 0.1;
    this.sub(x, y, z, ry, () => { this.box(m, wd, h, 0.03, 0, 0, 0); this.text(words, 0, 0, 0.018, { height, colour, hand, worn: 0.4, back }); });
  }

  // ---- people and things to use ----

  person(build, clip, x, y, z, ry, look = {}) { this.people.push({ build, clip, pos: this.spot(x, y, z), turn: this.heading(ry), look, ...look.is }); if (!look.free) for (let a = 0; a < 7; a += 0.5) { const p = this.spot(x + Math.cos(a) * 0.17, y, z + Math.sin(a) * 0.17); this.ground.mark(p.x, p.z, p.y + 0.3, p.y + 1.6); } }

  /** Something to read with E. */
  read(id, x, y, z, reach = 1.7) { this.reads.push({ id, pos: this.spot(x, y, z), reach }); }

  /** Something to do with E: words for the prompt and what happens. */
  act(words, x, y, z, does, reach = 1.6) { this.acts.push({ words, pos: this.spot(x, y, z), does, reach }); }

  /** Something that happens once when one comes near, and again after one was away for long. */
  when(x, y, z, reach, does) { this.whens.push({ pos: this.spot(x, y, z), reach, does }); }

  /** A sound at a place. every: [least, most] seconds between single sounds, else it goes on all the time. half: at so
   *  many metres it has half its loudness and is still heard far off, else it dies away towards its reach. run: [least, most, gap], so many
   *  single sounds in a row, as of steps or blows. */
  sound(name, x, y, z, volume = 0.5, reach = 14, every = null, { half = 0, run = null, pitch } = {}) { const s = { name, pos: this.spot(x, y, z), volume, reach, every, half, run, pitch }; this.sounds.push(s); return s; }
  update(does) { this.updates.push(does); }

  // ---- the end ----

  flush() {
    for (const [m, b] of this.buckets) {
      if (!b.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2));
      if (b.c) g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 4));
      g.setIndex(b.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1));
      const mesh = new THREE.Mesh(g, m); this.into.add(mesh); this.own.push(g);
    }
    this.buckets.clear();
  }

  finish() {
    this.flush(); this.group.updateMatrixWorld(true);
    // a light is there only where one can see what shines: a lamp, a fire, an open hatch
    if (!this.lived) this.lights = this.lights.filter((l) => l.day || l.power < 4 || (this.halos ?? []).some((h) => h.position.distanceTo(l.pos) < 1.9 && h.parent === this.group));
    this.hatches = this.lights.filter((l) => l.day).length; this.lamps = this.lights.length - this.hatches;
    // what the walker compares with is in the world
    const out = (p) => new THREE.Vector3(p.x * this.cos + p.z * this.sin + this.x, p.y, -p.x * this.sin + p.z * this.cos + this.z);
    for (const list of [this.lights, this.people, this.reads, this.acts, this.sounds, this.whens]) for (const x of list) { x.near = x.pos; x.pos = out(x.pos); }
    return this;
  }

  dispose() { for (const o of this.own) o.dispose(); this.group.removeFromParent(); }

  /** A place of the world in the frame of the unit. */
  inside(x, z) { const dx = x - this.x, dz = z - this.z; return [dx * this.cos - dz * this.sin, dx * this.sin + dz * this.cos]; }
}

/** Is a place of the unit in an area? */
export const within = (a, x, z, more = 0) => { const dx = x - a.tx, dz = z - a.tz, u = a.cos * dx - a.sin * dz, w = a.sin * dx + a.cos * dz; return u > a.x0 - more && u < a.x1 + more && w > a.z0 - more && w < a.z1 + more; };

const UP = new THREE.Vector3(0, 1, 0), WOODS = new Set(["wood", "wood_dark", "oak", "oak_black", "rotten"]), shapes = new Map();
const shape = (key, make) => { if (!shapes.has(key)) shapes.set(key, make()); return shapes.get(key); };
export { BED_Y, PATH_Y };
