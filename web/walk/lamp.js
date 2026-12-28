// The lamp in the left hand, as in the game: a dynamo lamp that holds four minutes of light. No bar tells its charge, only
// the light does. Near the end it gets weak and dips, at zero it is out until one turns the crank.

import * as THREE from "./vendor/three.module.js";

export const CHARGE = 240, DIMS_BELOW = 40, CRANKED = 8, FIRST = 90;
const FULL = new THREE.Color(1, 0.8, 0.54), EMBER = new THREE.Color(1, 0.36, 0.1), smooth = THREE.MathUtils.smoothstep;
/** A slow wave without a period, about -1 to 1. */
const wave = (t) => (Math.sin(t * 1.0) + Math.sin(t * 2.317 + 1.3) * 0.8 + Math.sin(t * 5.13 + 4.1) * 0.45) / 1.6;

export class Lamp {
  constructor(camera, model) {
    this.charge = FIRST; this.on = true; this.bright = 0; this.burning = 0; this.cranking = false; this.stopped = false; this.wet = false;
    const light = this.light = new THREE.SpotLight(FULL, 0, 20, 1.08, 1, 0.75); light.position.set(-0.22, -0.28, -0.05); light.target.position.set(-0.05, -0.12, -3); camera.add(light, light.target);
    const hand = this.hand = new THREE.Group(); hand.position.set(-0.21, -0.185, -0.36); hand.rotation.y = -0.0875; hand.scale.setScalar(0.62); camera.add(hand);
    const part = (name) => { const o = new THREE.Mesh(model.getObjectByName(name).geometry, this.surface()); o.frustumCulled = false; return o; };
    hand.add(part("Lamp")); this.crank = part("Crank"); this.crank.position.set(0.056, -0.004, 0.002); hand.add(this.crank);
  }

  /** What the lamp is made of stands in its second UV: its wear, and which of eight stuffs. Glass glows with the light. */
  surface() {
    this.glow ??= { value: 0 }; this.air ??= { value: 0 };
    // it stands behind its own light, so it is drawn with a light from above that it brings along
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uGlow = this.glow; shader.uniforms.uAir = this.air;
      shader.vertexShader = `attribute vec2 uv1; varying vec2 vMade; varying vec3 vSide;\n${shader.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\nvMade = uv1; vSide = normalMatrix * normal;")}`;
      shader.fragmentShader = `varying vec2 vMade; varying vec3 vSide; uniform float uGlow, uAir;\n${shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
// between two opposite normals there is none: without the smallest length such a point would shine without end
vec3 side = vSide / max(length(vSide), 0.001);
float glass = step(0.7, vMade.y) * step(vMade.y, 0.8), above = 0.35 + 0.65 * max(0.0, dot(side, vec3(0.303, 0.808, 0.505))), shine = pow(clamp(dot(side, vec3(0.204, 0.611, 0.765)), 0.0001, 1.0), 18.0);
diffuseColor.rgb = (diffuseColor.rgb * above + shine * 0.25) * (uAir + 0.16 * uGlow) + glass * vec3(1.0, 0.7, 0.38) * 1.1 * uGlow;
diffuseColor.rgb = clamp(diffuseColor.rgb, 0.0, 2.0);`)}`;
    };
    m.customProgramCacheKey = () => "lamp in the hand";
    return m;
  }

  /** The key of the lamp. An empty lamp is switched on, so that it lights up when one cranks. */
  press(sound) { this.on = !this.on || this.charge <= 0; sound?.play("lamp_click_", 0.5, -0.3); }
  get lit() { return this.on && this.charge > 0 && !this.wet; }

  /** From 1 for a lamp with enough charge down to almost nothing. */
  wanted() {
    const strength = Math.min(1, this.charge / DIMS_BELOW); if (strength >= 1) return 1;
    const weak = 1 - strength, steady = 0.13 ** (weak ** 1.5), from = 0.35 - 0.6 * weak, dip = smooth(wave(this.burning * 2.1), from, from + 0.25) * (0.35 + 0.6 * weak);
    return steady * (1 - dip) * (1 + 0.35 * weak * wave(this.burning * 17 + 500));
  }

  /** crank: whether the key is held and both hands are free. */
  update(dt, crank, sway, air) {
    this.air.value += (air - this.air.value) * Math.min(1, dt * 4);
    if (!crank) this.stopped = false;
    this.cranking = crank && !this.stopped;
    if (this.cranking) { this.charge = Math.min(CHARGE, this.charge + CRANKED * dt); this.stopped = this.charge >= CHARGE; this.crank.rotation.x -= dt * 13; }
    else if (this.lit) this.charge = Math.max(0, this.charge - dt);
    if (this.lit) { this.burning += dt; this.bright += (this.wanted() - this.bright) * (1 - Math.exp(-dt / 0.07)); } else this.bright = Math.max(0, this.bright - dt * 9);
    this.light.intensity = 13 * this.bright; this.light.color.lerpColors(EMBER, FULL, Math.sqrt(this.bright)); this.glow.value = this.bright;
    this.hand.position.y = -0.185 + sway; this.hand.rotation.z = this.cranking ? Math.sin(performance.now() / 70) * 0.012 : 0;
  }
}
