// Dry Ford: the hall of the game with its three tiers, and what has been added for the walk.

import * as THREE from "./vendor/three.module.js";
import { CELL, Ground } from "./kit.js";
import { HALL_END, PATH_Y } from "./river.js";
import { material } from "./surfaces.js";
import { bed, crate, phone, recorder, stool, table } from "./things.js";

const TIERS = [2.4, 5.6, 8.8];
// stairs from tier to tier: x, the heights, the foot and the head along the hall; ladders from the quay: side and place
const STAIRS = [[4.875, 0, 19.4, 20.42], [-4.875, 0, -19.4, -20.42], [-4.875, 0, 1.22, 0.28], [4.875, 1, -19.4, -20.42], [-4.875, 1, 19.4, 20.42], [-4.875, 1, -1.22, -0.28]].map(([x, t, a, b]) => [x, TIERS[t], TIERS[t + 1], a, b]);
const LADDERS = [[1, 19.6], [1, -19.6], [-1, -0.8]];
let kept = null;  // the models and where they stand in the way: they are made once

/** The names of the materials in the models are those of the game. */
export function dressModel(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.material = material(o.material.name.replace(/_\d+$/, ""), { tinted: Boolean(o.geometry.attributes.color) });
    o.matrixAutoUpdate = false; o.updateMatrix();
  });
  return root;
}

/** Marks every triangle of a model in the ground. */
function* mark(ground, root, skip) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), named = (o) => `${o.name} ${o.parent?.name}`;
  let done = 0;
  for (const o of meshes(root)) {
    if (skip.test(named(o)) || !o.visible) continue;
    const at = o.geometry.attributes.position, index = o.geometry.index, count = index ? index.count : at.count;
    for (let n = 0; n < count; n += 3) {
      const i = (k) => (index ? index.getX(n + k) : n + k);
      a.fromBufferAttribute(at, i(0)).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(at, i(1)).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(at, i(2)).applyMatrix4(o.matrixWorld);
      if (Math.min(a.y, b.y, c.y) > 10.6 || Math.max(a.y, b.y, c.y) < 0.5) continue;
      const parts = Math.min(300, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (CELL * 0.8)));
      for (let u = 0; u <= parts; u++) for (let v = 0; v <= parts - u; v++) {
        const s = u / parts, t = v / parts, w = 1 - s - t, y = a.y * s + b.y * t + c.y * w;
        ground.mark(a.x * s + b.x * t + c.x * w, a.z * s + b.z * t + c.z * w, y - 0.01, y + 0.01);
      }
      if ((done += parts * parts) > 60000) { done = 0; yield; }
    }
  }
}
const meshes = (root) => { const list = []; root.traverse((o) => { if (o.isMesh) list.push(o); }); return list; };

function* prepare(models) {
  const g = new THREE.Group(), parts = ["hall_structure", "hall_tiers", "hall_props", "hall_boards"].map((n) => models[n]);
  for (const p of parts) g.add(p);
  for (const o of meshes(models.hall_structure)) if (o.material.isMeshBasicMaterial) o.visible = false;  // the dark that closed the tunnels
  openRail(models.hall_tiers); yield;
  const wheel = models.hall_props.getObjectByName("WaterWheel"); wheel.matrixAutoUpdate = true;
  g.updateMatrixWorld(true);
  const ground = new Ground();
  // one steps over the shaft of the wheel; stairs and ladders are climbed; the decks are floors
  for (const p of parts) yield* mark(ground, p, /WheelFrame|Stairs|Ladders|Tier\d|WinchRope|Mooring|Boat/);
  for (const [x, y0, y1, a, b] of STAIRS) ground.clear(x - 0.62, x + 0.62, Math.min(a, b) - 0.45, Math.max(a, b) + 0.45, y0 + 0.2, y1 + 1.7);
  for (const [e, z] of LADDERS) ground.clear(Math.min(e * 6, e * 7.7), Math.max(e * 6, e * 7.7), z - 0.55, z + 0.55, 0.5, TIERS[0] + 1.8);
  return { group: g, wheel, ground };
}

/** The bridge had a rope across the way into the tunnel. */
function openRail(root) {
  root.updateMatrixWorld(true);
  for (const o of meshes(root)) {
    if (!/^(Ropes_R3|EndBridge)/.test(o.name) && !/^(Ropes_R3|EndBridge)/.test(o.parent.name)) continue;
    const at = o.geometry.attributes.position, index = o.geometry.index, keep = [];
    for (let n = 0; n < index.count; n += 3) {
      const three = [0, 1, 2].map((k) => index.getX(n + k)), x = three.reduce((a, i) => a + at.getX(i), 0) / 3, y = Math.min(...three.map((i) => at.getY(i))), z = three.reduce((a, i) => a + at.getZ(i), 0) / 3;
      if (z > 22.1 && x > 0.7 && x < 2.7 && y > 0.4 || z > 22.1 && x > 1.3 && x < 1.6) continue;
      keep.push(...three);
    }
    o.geometry.setIndex(keep);
  }
}

export function* sukhyiBrid(k, room, about) {
  kept ??= yield* prepare(k.assets.models);
  k.group.add(kept.group); k.ground.cells = kept.ground.cells;   // everybody who stands here stands here always
  k.water(-3, 3, -HALL_END, HALL_END, about.level, { s: 0 });
  // floors
  for (const e of [-1, 1]) {
    k.floor(e > 0 ? 3.2 : -8.72, e > 0 ? 8.72 : -3.2, -22.2, 22.2, PATH_Y);
    for (const y of TIERS) k.holed(e > 0 ? 1.72 : -6.4, e > 0 ? 6.4 : -1.72, -20.85, 20.85, y, STAIRS.filter((s) => s[2] === y && s[0] * e > 0).map(([x, , , a, b]) => [x - 0.45, x + 0.45, Math.min(a, b) - 0.15, Math.max(a, b)]));
    k.floor(0.97, 3.4, e > 0 ? 21.5 : -22.7, e > 0 ? 22.7 : -21.5, PATH_Y);                    // boards into the tunnels
    k.floor(0.97, 1.83, e > 0 ? 22.6 : -26.9, e > 0 ? 26.9 : -22.6, PATH_Y);
  }
  k.floor(-3.4, 3.4, 20.7, 22.1, PATH_Y);
  for (const y of TIERS) for (const z of [-11, 11]) k.floor(-1.8, 1.8, z - 0.62, z + 0.62, y);
  // stairs from tier to tier, and the ladders from the quay to the lowest
  for (const [x, y0, y1, foot, head] of STAIRS) {
    const up = head > foot, ease = 0.1;
    k.floor(x - 0.38, x + 0.38, Math.min(foot, head) - (up ? ease : 0), Math.max(foot, head) + (up ? 0 : ease), up ? y0 : y1, { to: up ? y1 : y0 });
  }
  for (const [e, z] of LADDERS) k.floor(e > 0 ? 6.3 : -7.55, e > 0 ? 7.55 : -6.3, z - 0.3, z + 0.3, e > 0 ? TIERS[0] : PATH_Y, { to: e > 0 ? PATH_Y : TIERS[0], along: "x" });
  for (const [x, y, z] of k.assets.lamps) k.lamp(x, y + 0.55, z, { rope: 0.2, power: y > 10 ? 18 : 24, range: 17, halo: 2 });
  k.update((dt, t, now) => { kept.wheel.rotation.x -= dt * { low: 0.25, normal: 0.6, high: 1.1 }[now.water.state]; });
  yield;
  // boards from the quay into the tunnel
  for (const end of [-1, 1]) {
    for (let n = 0; n < 5; n++) k.box("wood", 2.75, 0.06, 0.26, 2.125, PATH_Y + 0.02, end * (21.55 + n * 0.28));
    for (let n = 0; n < 17; n++) k.box("wood", 1.87, 0.06, 0.26, 1.635, PATH_Y + 0.02, end * (22.95 + n * 0.28), { ry: k.between(-0.01, 0.01) });
    for (let z = 22.4; z < 27.5; z += 1.6) k.box("wood_dark", 0.12, 2, 0.12, 0.79, -0.75, end * z);
  }
  // our table with the telephone and the roller that keeps the calls
  k.sub(7.9, PATH_Y, 11.5, 0, () => { table(k, 0, 0, 0.8, 1.9, { solid: false }); phone(k, 0.1, 0.78, -0.45, { ry: -Math.PI / 2, desk: true }); recorder(k, 0.02, 0.78, 0.4, -Math.PI / 2); });
  k.lamp(7.7, 2.9, 11.2, { rope: 0.5, power: 9 });
  k.person("Cloak", "idle", 7.1, PATH_Y, 11.5, Math.PI / 2, { coat: [0.22, 0.24, 0.16], hair: "dark", look: 0.62, free: true, is: { operator: "home", name: "Мирослава" } });
  for (const [x, z, b, clip, turn, look, y] of [[6, 3, "Apron", "trade", 1.5, 0.3], [-5.6, -4, "Porter", "look", 0, 0.6], [5.2, -8, "Teofila", "talk", -0.6, 0.5], [4.8, -9, "Greatcoat", "talk", 2.6, 0.2], [-7, 9, "Sych", "sit", -1.5, 0.4],
    [2.5, -4, "Cloak", "look", 1.2, 0.35, 2.4], [-2.4, 7, "Apron", "idle", -1.4, 0.75, 2.4], [2.6, 12.6, "Porter", "talk", 2.9, 0.15, 5.6], [2.7, 13.7, "Apron", "talk", -0.2, 0.55, 5.6], [-2.6, -14, "Yurchyk", "idle", -1.6, 0.5, 5.6], [2.6, 3, "Greatcoat", "look", 1.4, 0.8, 8.8]]) {
    k.person(b, clip, x, y ?? PATH_Y, z, turn, { look, coat: [0.2 + look * 0.15, 0.2, 0.18], free: true });
  }
  k.read("sukhyi_brid", 8.3, PATH_Y + 1.2, -14.5, 2.2);
  k.sound("wheel_rattle", 0, 0, -20, 0.32, 26); k.sound("ambience_crowd", 0, 3, 0, 0.34, 40);
}
