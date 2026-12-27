// The people one meets: the figures of the game with their movements.

import * as THREE from "./vendor/three.module.js";
import { clone } from "./vendor/utils/SkeletonUtils.js";
import { personMaterial } from "./surfaces.js";

const HAIR = { dark: [0.12, 0.09, 0.07], brown: [0.25, 0.16, 0.1], fair: [0.5, 0.38, 0.22], red: [0.42, 0.17, 0.08], grey: [0.5, 0.49, 0.47] };

export class People {
  constructor(gltf) { this.gltf = gltf; this.all = []; this.kinds = new Map(); }

  /** The figures hold every build at once; of each build one copy with nothing but itself is kept. */
  kind(build) {
    if (!this.kinds.has(build)) {
      const body = clone(this.gltf.scene), extra = [];
      body.traverse((o) => { if (o.isMesh && !o.name.startsWith(`${build}_close`) && !o.parent?.name.startsWith(`${build}_close`)) extra.push(o); });
      for (const o of extra) o.removeFromParent();
      this.kinds.set(build, body);
    }
    return this.kinds.get(build);
  }

  /** build: which of the models; look: 0 to 1, chooses among the things the model may wear. */
  add(build, clip, pos, turn, { coat = [0.3, 0.27, 0.23], hair = "dark", look = 0.5, size = 1, speed = 1 } = {}, parent) {
    const body = clone(this.kind(build)), person = { coat, hair: HAIR[hair], look }, materials = new Map();
    body.traverse((o) => {
      if (!o.isMesh) return;
      const name = o.material.name.replace(/_\d+$/, "");
      if (!materials.has(name)) materials.set(name, personMaterial(name, person));
      o.material = materials.get(name); o.frustumCulled = false;
    });
    body.position.copy(pos); body.rotation.y = turn; body.scale.setScalar(size); parent.add(body);
    const mixer = new THREE.AnimationMixer(body), p = { body, mixer, actions: {}, now: null, speed, turn, materials, place: new THREE.Vector3() };
    p.play = (name) => {
      if (p.now === name) return;
      const next = p.actions[name] ??= mixer.clipAction(this.gltf.animations.find((a) => a.name === `${name}-loop`));
      next.reset().play(); if (p.now) { next.crossFadeFrom(p.actions[p.now], 0.4); } else next.time = Math.random() * next.getClip().duration;
      p.now = name;
    };
    p.play(clip); body.updateWorldMatrix(true, false); this.all.push(p);
    return p;
  }

  remove(p) { p.mixer.stopAllAction(); p.mixer.uncacheRoot(p.body); for (const m of p.materials.values()) m.dispose(); p.body.removeFromParent(); this.all.splice(this.all.indexOf(p), 1); }

  update(dt, camera) {
    const ahead = camera.getWorldDirection(new THREE.Vector3()), eye = camera.getWorldPosition(new THREE.Vector3()), to = new THREE.Vector3();
    for (const p of this.all) {
      const far = to.setFromMatrixPosition(p.body.matrixWorld).sub(eye).length();
      p.body.visible = !p.out && far < 48 && (far < 3 || to.dot(ahead) > far * 0.4);
      if (!p.body.visible) { p.body.updateWorldMatrix(false, false); continue; }
      // those far away move in coarser steps
      p.wait = (p.wait ?? 0) + dt; if (far > 22 && p.wait < 0.06) continue;
      p.mixer.update(p.wait * p.speed); p.wait = 0;
    }
  }
}
