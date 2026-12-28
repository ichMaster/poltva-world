// Much water at once: thick streams that fall or slide, the white water where they hit, foam that drifts down the river,
// spray and mist, and stone that shines with it. White water scatters light, so its lit side reaches far round; without a
// lamp and without daylight none of it is seen.

import * as THREE from "./vendor/three.module.js";
import { shared, tex } from "./surfaces.js";
import { PATH_Y } from "./river.js";
import { waterOf } from "./tunnel.js";

const G = 9.81, clamp = THREE.MathUtils.clamp, made = new Map();
/** How much water comes: 0.6 after dry weeks, 1.4 when the river is high. */
export const force = (about) => 0.62 + clamp((about.level + 0.55) / 0.71, 0, 1) * 0.76;

// ---- the materials ----

const SOFT = THREE.ShaderChunk.lights_phong_pars_fragment.replace("saturate( dot( geometryNormal, directLight.direction ) )", "0.3 + 0.7 * saturate( 0.4 + 0.6 * dot( geometryNormal, directLight.direction ) )");
/** Phong whose light reaches round. vertex, normal and colour: what is put into its shader. */
function white(id, { vertex = "", head = "", colour, normal = "", ...options }) {
  if (made.has(id)) return made.get(id);
  const m = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x2a2f2c, shininess: 70, transparent: true, ...options }), uniforms = { uTime: shared.uTime, noiseMap: tex("surface_noise"), reliefMap: tex("surface_relief") };
  m.customProgramCacheKey = () => id.split(" ")[0]; m.userData.uniforms = uniforms;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `attribute vec3 aFlow; varying vec3 vFlow; varying vec2 vSheet; uniform float uTime; uniform sampler2D noiseMap; ${head}\n${shader.vertexShader.replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nvFlow = aFlow; vSheet = uv; vec3 moved = position; ${vertex}`).replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = moved;")}`;
    shader.fragmentShader = `varying vec3 vFlow; varying vec2 vSheet; uniform float uTime; uniform sampler2D noiseMap, reliefMap; ${head}\n${shader.fragmentShader.replace("#include <lights_phong_pars_fragment>", SOFT).replace("#include <map_fragment>", colour).replace("#include <normal_fragment_maps>", normal)}`;
    for (const [n, u] of Object.entries(uniforms)) if (n.startsWith("u") && n !== "uTime") { shader.vertexShader = `uniform ${kindOf(u.value)} ${n};\n${shader.vertexShader}`; shader.fragmentShader = `uniform ${kindOf(u.value)} ${n};\n${shader.fragmentShader}`; }
  };
  made.set(id, m);
  return m;
}
const kindOf = (v) => (typeof v === "number" ? "float" : "vec3");
/** The colours of the water of a river where it is clear and where it is broken: that of the iron springs is red in both. */
const PALE = [0.5, 0.545, 0.525], coloursOf = (river) => {
  if (river?.colour === undefined) return [0x2c3a33, new THREE.Vector3(...PALE)];
  const c = rgb(river.colour), most = Math.max(c.x, c.y, c.z); return [new THREE.Color(river.colour).multiplyScalar(2.2).getHex(), new THREE.Vector3(...[c.x, c.y, c.z].map((v, n) => PALE[n] * (0.45 + 0.55 * (v / most) ** 0.4)))];
};
const rgb = (c) => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); };

/** Water of a stream. aFlow: across from -1 to 1, seconds since the lip, 0 at the lip to 1 at the end. The pattern rides
 *  with the water, so that it draws out where the water gets faster. */
function streamMaterial([tint, pale], foam, lumps) {
  const id = `stream ${tint} ${foam} ${lumps}`, m = white(id, { side: THREE.FrontSide, vertex: `
float ride = aFlow.y - uTime; float bump = texture2D(noiseMap, vec2(uv.x * 0.17, ride * 0.37)).g + texture2D(noiseMap, vec2(uv.x * 0.41 + 0.3, ride * 0.8)).r - 1.02;
moved += normal * bump * uLumps * (0.1 + 0.9 * aFlow.z);`,
    colour: `
float ride = vFlow.y - uTime, c1 = texture2D(noiseMap, vec2(vSheet.x * 0.19, ride * 0.42)).g, fine = texture2D(noiseMap, vec2(vSheet.x * 0.95 + 0.2, ride * 0.36 + c1 * 0.1)).a, thread = texture2D(noiseMap, vec2(vSheet.x * 1.9 + c1 * 0.08, ride * 0.3)).r, run = texture2D(noiseMap, vec2(vSheet.x * 0.9, ride * 0.4 + c1 * 0.06)).b;
float across = abs(vFlow.x), torn = c1 * 0.4 + fine * 0.3 + thread * 0.3 + run * 0.12, whiteness = smoothstep(0.42, 0.98, torn * 0.95 + uFoam * (0.06 + 0.3 * sqrt(vFlow.z)) + across * across * 0.1);
diffuseColor.rgb = mix(uTint, uPale, whiteness) * (0.6 + 0.8 * thread * fine * 2.0) * (0.4 + 0.6 * smoothstep(0.5, 4.5, length(vViewPosition)));   // the lamp in the hand would burn it white
float hole = smoothstep(0.34, 0.12, torn - 0.5 * vFlow.z * (0.3 + 0.5 * across * across)), grazing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
diffuseColor.a = (0.86 + 0.14 * whiteness) * (1.0 - hole) * smoothstep(1.02, 0.9, across + (0.5 - fine) * 0.3 * vFlow.z) * smoothstep(0.0, 0.3, grazing + (fine - 0.42) * 0.9 * (0.25 + vFlow.z));`,
    normal: "vec2 rough = texture2D(reliefMap, vec2(vSheet.x * 0.6, (vFlow.y - uTime) * 0.7)).xy - 0.5; normal = normalize(normal + (viewMatrix * vec4(rough.x, rough.y, rough.x * 0.5, 0.0)).xyz * 1.5);" });
  Object.assign(m.userData.uniforms, { uTint: { value: rgb(tint) }, uPale: { value: pale }, uFoam: { value: foam }, uLumps: { value: lumps } });
  return m;
}

/** Broken water: a mound that throws itself about. aFlow: x and z from the middle in parts of its reach, the height. */
function boilMaterial([tint, pale], restless) {
  const id = `boil ${tint} ${restless}`, m = white(id, { shininess: 40, head: `
float swell(vec2 p, float o, sampler2D map) { return texture2D(map, p * 0.17 + o).r * 0.95 + texture2D(map, p * 0.44 - o * 1.7).g * 0.55 + texture2D(map, p * 1.05 + o * 2.3).a * 0.16 - 0.83; }
float heave(vec2 p, float t, sampler2D map) { float a = fract(t * 0.55), b = fract(t * 0.55 + 0.5); return mix(swell(p * (1.35 - 0.6 * a), floor(t * 0.55) * 0.37, map), swell(p * (1.35 - 0.6 * b), floor(t * 0.55 + 0.5) * 0.61 + 0.3, map), abs(a * 2.0 - 1.0)); }`, vertex: `
float far = length(aFlow.xy), full = 1.0 - smoothstep(0.55, 1.0, far), wild = uRestless * (0.25 + aFlow.z) * full, e = 0.12;
float h0 = heave(position.xz, uTime, noiseMap), hx = heave(position.xz + vec2(e, 0.0), uTime, noiseMap), hz = heave(position.xz + vec2(0.0, e), uTime, noiseMap);
moved.y += h0 * wild; objectNormal = normalize(objectNormal + vec3(h0 - hx, 0.0, h0 - hz) * wild / e);`,
    colour: `
float far = length(vFlow.xy), n1 = heave(vSheet, uTime, noiseMap) + 0.5, cells = texture2D(noiseMap, vSheet * 0.7 + vec2(uTime * 0.33, -uTime * 0.27)).a, edge = texture2D(noiseMap, vSheet * 0.21 + vec2(-uTime * 0.05, uTime * 0.07)).g;
float froth = smoothstep(0.12, 0.62, n1 * 0.6 + cells * 0.35 + 0.34 * (1.0 - far));
diffuseColor.rgb = mix(uTint * 1.2, uPale * 1.08, froth) * (0.35 + 0.95 * n1) * (0.8 + 0.4 * cells);
diffuseColor.a = smoothstep(1.0, 0.62, far + (0.5 - cells) * 0.4 + (0.5 - edge) * 0.55) * (0.55 + 0.45 * froth);`,
    normal: "vec2 rough = texture2D(reliefMap, vSheet * 0.9 + vec2(uTime * 0.31, -uTime * 0.23)).xy - 0.5; normal = normalize(normal + (viewMatrix * vec4(rough.x, 0.0, rough.y, 0.0)).xyz * 1.1);" });
  Object.assign(m.userData.uniforms, { uTint: { value: rgb(tint) }, uPale: { value: pale }, uRestless: { value: restless } });
  return m;
}

/** Foam on the river. uv: metres along and across, aFlow.x: how dense it is, aFlow.y: 1 beside a bank. */
function foamMaterial([tint, pale], way, speed) {
  const id = `foam ${tint} ${way} ${speed}`, m = white(id, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, shininess: 20, colour: `
float go = vSheet.x - uDrift * uTime, broad = texture2D(noiseMap, vec2(go * 0.045, vSheet.y * 0.13)).g, warp = texture2D(noiseMap, vec2(go * 0.16, vSheet.y * 0.3 + broad * 0.2)).r, cells = texture2D(noiseMap, vec2(go * 0.24 + warp * 0.12, vSheet.y * 0.5 + broad * 0.16)).a, small = texture2D(noiseMap, vec2(go * 0.9 + warp * 0.2, vSheet.y * 1.5)).a;
float thick = vFlow.x, dense = broad * 0.6 + warp * 0.5 + vFlow.y * 0.14, rim = smoothstep(1.0 - thick * 0.62, 1.2 - thick * 0.62, dense), full = smoothstep(0.5, 1.05, thick * 0.62 + (dense - 0.5) * 0.9), lace = 1.0 - smoothstep(0.03 + 0.05 * thick, 0.1 + 0.12 * thick, abs(cells - 0.5));
diffuseColor.rgb = uPale * 0.73 * (0.55 + 0.7 * small); diffuseColor.a = rim * max(full * (0.3 + 0.6 * small), lace * 0.75) * smoothstep(0.0, 0.14, thick);` });
  m.userData.uniforms.uDrift = { value: way * speed }; m.userData.uniforms.uPale = { value: pale };
  return m;
}

/** A film of running water on a wall or a floor: it shows where a light glints in it. uv: metres across and down. */
export function filmMaterial(flat = false) {
  return white(flat ? "pool" : "film", { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, specular: 0xb8c4c0, shininess: 130, colour: flat ? `
float spread = texture2D(noiseMap, vSheet * 0.23).r * 0.7 + texture2D(noiseMap, vSheet * 0.6).g * 0.3; diffuseColor.rgb = vec3(0.012, 0.014, 0.013); diffuseColor.a = smoothstep(0.36, 0.5, spread + vFlow.x * 0.42 - 0.2) * 0.72;` : `
float down = vSheet.y * 0.2 - uTime * 0.24, run = texture2D(noiseMap, vec2(vSheet.x * 0.5, down)).b + texture2D(noiseMap, vec2(vSheet.x * 1.3 + 0.4, down * 1.7)).b * 0.7; diffuseColor.rgb = mix(vec3(0.012, 0.015, 0.014), vec3(0.4, 0.44, 0.42), min(1.0, run) * 0.6); diffuseColor.a = (0.36 + 0.4 * min(1.0, run)) * vFlow.x;`,
    normal: flat ? "vec2 drops = texture2D(reliefMap, vSheet * 1.4 + floor(uTime * 9.0) * vec2(0.37, 0.61)).xy - 0.5; normal = normalize(normal + (viewMatrix * vec4(drops.x, 0.0, drops.y, 0.0)).xyz * 0.24);"
      : "vec2 wave = texture2D(reliefMap, vec2(vSheet.x * 0.8, vSheet.y * 0.5 - uTime * 0.7)).xy - 0.5; normal = normalize(normal + (viewMatrix * vec4(wave.x, wave.y, wave.x, 0.0)).xyz * 0.5);" });
}

// ---- the shapes ----

const flowing = (g, flow) => { g.setAttribute("aFlow", new THREE.Float32BufferAttribute(flow, 3)); return g; };

/** Sweeps a thick sheet along a way in the plane of y and z. way: [{y, z, t, w, h}]: place, seconds since the lip, half its
 *  width and half its thickness. e: 2 for a round stream, more for a flat one. */
function sweep(k, x, y, z, ry, way, { e = 5, around = 22, foam = 1, lumps = 0.12 } = {}) {
  const p = [], u = [], f = [], i = [], round = [0], last = way.length - 1; let along = 0;
  const at = (c) => { const o = -Math.PI / 2 + c / around * Math.PI * 2; return [Math.sign(Math.cos(o)) * Math.abs(Math.cos(o)) ** (2 / e), Math.sign(Math.sin(o)) * Math.abs(Math.sin(o)) ** (2 / e)]; };
  for (let c = 1; c <= around; c++) { const [a, b] = at(c), [d, g] = at(c - 1); round.push(round[c - 1] + Math.hypot((a - d) * way[0].w, (b - g) * way[0].h)); }
  way.forEach((q, n) => {
    const a = way[Math.max(0, n - 1)], b = way[Math.min(last, n + 1)], l = Math.hypot(b.y - a.y, b.z - a.z) || 1, ty = (b.y - a.y) / l, tz = (b.z - a.z) / l;
    if (n) along += Math.hypot(q.y - a.y, q.z - a.z);
    for (let c = 0; c <= around; c++) {
      const [X, N] = at(c);
      p.push(X * q.w, q.y + tz * N * q.h, q.z - ty * N * q.h); u.push(round[c], along); f.push(e < 3 ? 0 : X, q.t, n / last);
    }
  });
  for (let n = 0; n < last; n++) for (let c = 0; c < around; c++) { const a = n * (around + 1) + c, b = a + around + 1; i.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); flowing(g, f); g.setIndex(i); g.computeVertexNormals();
  const m = k.mesh(g, streamMaterial(coloursOf(k.room?.river), foam, lumps), x, y, z, { ry }); m.renderOrder = 2;
  return m;
}

/** Water that leaves its lip at x, y, z with v metres a second (up: how much of it upwards) and falls to the height `to`.
 *  It flies along z before the turn. Returns how far it gets. */
export function stream(k, x, y, z, ry, { w = 1, h = 0.4, v = 2, up = 0, to = -0.4, spread = 0.25, parts = 18, ...o } = {}) {
  const drop = y - to, T = (up + Math.sqrt(Math.max(0, up * up + 2 * G * drop))) / G, way = [];
  for (let n = 0; n <= parts; n++) {
    const t = T * (n / parts) ** 0.8, fast = Math.hypot(v, up), now = Math.hypot(v, up - G * t), s = n / parts;
    way.push({ y: up * t - G * t * t / 2, z: v * t, t, w: w / 2 * (1 + spread * s), h: h / 2 * Math.max(0.5, Math.sqrt(fast / Math.max(fast, now))) * (1 + spread * s) });
  }
  sweep(k, x, y, z, ry, way, o);
  return v * T;
}

/** Water that slides over stone: points [z, y] from the crest down; it gets faster as it falls. */
export function slide(k, x, z, ry, points, { w = 4, h = 0.3, v = 1.6, ...o } = {}) {
  let t = 0; const top = points[0][1];
  sweep(k, x, 0, z, ry, points.map(([a, y], n) => {
    const fast = Math.sqrt(v * v + 2 * G * 0.8 * Math.max(0, top - y)); if (n) t += Math.hypot(a - points[n - 1][0], y - points[n - 1][1]) / fast;
    return { y, z: a, t, w: w / 2, h: h / 2 * Math.max(0.5, Math.sqrt(v / fast)) };
  }), { lumps: 0.09, around: 26, ...o });
}

/** The white water where a stream hits: rx, rz its reach, h how high it stands in the middle. square: more for a long one. */
export function boil(k, x, y, z, rx, rz, h, { square = 2, restless = 1, rings = 13, seg = 34 } = {}) {
  const p = [], u = [], f = [], i = [];
  for (let r = 0; r <= rings; r++) for (let c = 0; c <= seg; c++) {
    const a = c / seg * Math.PI * 2, q = r / rings, X = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / square), Z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / square), up = h * (1 - q * q) ** 1.5 * (0.75 + 0.9 * q);
    p.push(X * q * rx, up + 0.03 - 0.1 * q ** 6, Z * q * rz); u.push(X * q * rx, Z * q * rz); f.push(Math.cos(a) * q, Math.sin(a) * q, up);
  }
  for (let r = 0; r < rings; r++) for (let c = 0; c < seg; c++) { const a = r * (seg + 1) + c, b = a + seg + 1; i.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); flowing(g, f); g.setIndex(i); g.computeVertexNormals();
  const m = k.mesh(g, boilMaterial(coloursOf(k.room?.river), restless), x, y, z); m.renderOrder = 1;
  return m;
}

/** Foam that drifts from the place z0 of a room down the river and out into the tunnel, `long` metres. */
export function foam(k, room, about, z0, { long = 55, dense = 1, speed = 1.5, x0 = -room.x0, x1 = room.edge ?? 1, back = 3 } = {}) {
  const { river } = room, { way } = waterOf(river), g = new THREE.BufferGeometry(), p = [], u = [], f = [], i = [], cols = 8; let rows = 0;
  for (let d = -back; d <= long; d += d < room.L * 2 ? 0.9 : 1.8) {
    const s = room.s + z0 + way * d, inside = Math.abs(s - room.s) < room.L, st = inside ? null : river.stretches.find((q) => s >= q.from && s <= q.to); if (!inside && !st) break;
    const q = inside ? null : river.section(s, st.look), a = inside ? x0 : -q.half, b = inside ? x1 : q.edge, thick = dense * (d < 0 ? 1 + d / back : 1 - (d / long) ** 0.7);
    for (let c = 0; c <= cols; c++) { const side = a + (b - a) * c / cols, [wx, wz] = river.at(s, side), [lx, lz] = k.inside(wx, wz); p.push(lx, 0, lz); u.push(s - room.s, side); f.push(Math.max(0, thick), Math.abs(c / cols * 2 - 1) ** 3, 0); }
    rows++;
  }
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, b = a + cols + 1; if (way > 0) i.push(a, b, a + 1, a + 1, b, b + 1); else i.push(a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(p.map((_, n) => (n % 3 === 1 ? 1 : 0)), 3)); flowing(g, f); g.setIndex(i);
  return k.mesh(g, foamMaterial(coloursOf(river), way, speed), 0, about.level + 0.014, 0);
}

/** Wet stone. A sheet w wide and h high whose middle is at x, y, z and which faces z before the turn; flat: a floor. */
export function wet(k, w, h, x, y, z, { ry = 0, flat = false, strength = 1 } = {}) {
  const g = new THREE.PlaneGeometry(w, h, 6, 6), u = g.attributes.uv, p = g.attributes.position, f = [];
  for (let n = 0; n < p.count; n++) { const a = Math.abs(p.getX(n) / w * 2), b = Math.abs(p.getY(n) / h * 2); f.push(strength * (1 - a ** 4) * (flat ? 1 - b ** 4 : p.getY(n) > 0 ? 1 - b ** 4 : 1), 0, 0); u.setXY(n, p.getX(n) + x + z, h / 2 - p.getY(n)); }
  flowing(g, f); const m = k.mesh(g, filmMaterial(flat), x, y, z, { ry, rx: flat ? -Math.PI / 2 : 0 }); m.renderOrder = 1;
  return m;
}

// ---- spray and mist ----

/** Small soft discs, lit where they are by the lamps round them. drops: they are thrown and fall. */
function airMaterial(drops) {
  const id = drops ? "drops" : "mist"; if (made.has(id)) return made.get(id);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, lights: true, fog: true, defines: drops ? { DROPS: "" } : {},
    uniforms: { ...THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), uTime: shared.uTime },
    vertexShader: `
#include <common>
#define dFdx(v) 0.0
#define dFdy(v) 0.0
#include <lights_pars_begin>
attribute vec3 aFrom, aGo; attribute vec4 aLife; uniform float uTime, fogDensity; varying vec2 vAt; varying vec3 vLit;
void main() {
  float age = fract(uTime / aLife.y + aLife.x), t = age * aLife.y; vec3 p = aFrom + aGo * t; vAt = position.xy;
#ifdef DROPS
  p.y -= 4.905 * t * t; vec4 mv = modelViewMatrix * vec4(p, 1.0); vec3 fly = mat3(modelViewMatrix) * (aGo - vec3(0.0, 9.81 * t, 0.0));
  vec2 way = length(fly.xy) > 0.01 ? normalize(fly.xy) : vec2(0.0, 1.0); float near = smoothstep(0.35, 1.2, -mv.z), size = aLife.z * (1.0 + 0.012 * max(0.0, -mv.z - 4.0));
  vec3 from = mv.xyz; mv.xy += (way * position.y * (1.0 + length(fly.xy) * 0.35) + vec2(way.y, -way.x) * position.x) * size; float strength = aLife.w * near;
#else
  p += vec3(sin(t * 0.7 + aLife.x * 40.0), 0.3 * sin(t * 0.9 + aLife.x * 23.0), cos(t * 0.6 + aLife.x * 31.0)) * 0.25; vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float size = aLife.z * (0.5 + 1.1 * age), turn = aLife.x * 40.0 + t * 0.12; vec3 from = mv.xyz; mv.xy += mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy * size;
  float strength = aLife.w * sin(3.14159 * pow(age, 0.7)) * smoothstep(0.8, 5.0, -mv.z);
#endif
  vec3 lit = ambientLightColor; IncidentLight one;
#if NUM_HEMI_LIGHTS > 0
  lit += 0.5 * (hemisphereLights[ 0 ].skyColor + hemisphereLights[ 0 ].groundColor);
#endif
#if NUM_POINT_LIGHTS > 0
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) { getPointLightInfo( pointLights[ i ], from, one ); lit += one.color * 0.6; }
  #pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHTS > 0
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) { getSpotLightInfo( spotLights[ i ], from, one ); lit += one.color * 0.6; }
  #pragma unroll_loop_end
#endif
  float f = fogDensity * length(mv.xyz); vLit = lit * RECIPROCAL_PI * strength * exp(-f * f); gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform sampler2D noiseMap; varying vec2 vAt; varying vec3 vLit;
void main() { float r = dot(vAt, vAt); if (r > 1.0) discard; float a = (1.0 - r) * (1.0 - r);
#ifndef DROPS
  a *= 0.35 + texture2D(noiseMap, vAt * 0.21 + vLit.xx * 0.1).g * 1.3;
#endif
  gl_FragColor = vec4(vLit * vec3(0.82, 0.92, 0.95) * a, 1.0); }` });
  m.uniforms.noiseMap = tex("surface_noise"); made.set(id, m);
  return m;
}
const SQUARE = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
function cloud(k, drops, list, reach) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(SQUARE, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = list.length;
  for (const [name, n, at] of [["aFrom", 3, 0], ["aGo", 3, 3], ["aLife", 4, 6]]) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((q) => q.slice(at, at + n))), n));
  const c = list.reduce((a, q) => a.map((v, n) => v + q[n] / list.length), [0, 0, 0]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...c), reach);
  const m = k.mesh(g, airMaterial(drops), 0, 0, 0); m.renderOrder = 4;
  return m;
}
/** Mist that rises from a place: wide, deep: where it begins; up: metres a second; vx, vz: its drift. */
export function mist(k, x, y, z, { n = 16, wide = 2, deep = 2, up = 0.35, vx = 0, vz = 0, size = 1.5, strength = 0.11, life = 5 } = {}) {
  return cloud(k, false, Array.from({ length: n }, () => [x + k.between(-wide, wide), y + k.between(0, 0.5), z + k.between(-deep, deep), vx + k.between(-0.2, 0.2), up * k.between(0.5, 1.4), vz + k.between(-0.2, 0.2), k.rnd(), life * k.between(0.8, 1.3), size * k.between(0.7, 1.2), strength]), Math.max(wide, deep) + 4 + life * Math.max(up, Math.hypot(vx, vz)));
}
/** Drops thrown up at a place. up: metres a second, out: how fast they fly apart, on top of vx, vz. */
export function spray(k, x, y, z, { n = 120, wide = 1, deep = 1, up = 3.4, out = 1.1, vx = 0, vz = 0, size = 0.02, strength = 0.9, below = 0 } = {}) {
  return cloud(k, true, Array.from({ length: n }, () => { const v = up * k.between(0.35, 1.1), a = k.rnd() * 7, o = out * k.rnd(); return [x + k.between(-wide, wide), y, z + k.between(-deep, deep), vx + Math.cos(a) * o, v, vz + Math.sin(a) * o, k.rnd(), (v + Math.sqrt(v * v + 2 * G * below)) / G, size * k.between(0.5, 1.5), strength]; }), Math.max(wide, deep) + up + 3);
}
/** Drops that fall from a line overhead. */
export function dripping(k, x0, x1, y0, y1, z0, z1, n = 40, { size = 0.014, strength = 0.8 } = {}) {
  const T = Math.sqrt(2 * (y0 - y1) / G);
  return cloud(k, true, Array.from({ length: n }, () => [k.between(x0, x1), y0, k.between(z0, z1), 0, 0, 0, k.rnd(), T * k.between(0.97, 1.03), size, strength]), Math.max(x1 - x0, z1 - z0, y0 - y1) + 1);
}

/** What one hears of it: the roar carries a hundred metres down the tunnel, the hiss of the spray only through the room. */
export function thunder(k, x, y, z, { roar = 1, spray: hiss = 0.8, boom = 0, about }) {
  const f = 0.6 + 0.3 * force(about);
  k.sound("roar", x, y, z, roar * f * 0.85, 105, null, { half: 18 }); if (hiss) k.sound("spray", x, y, z, hiss * f, 34, null, { half: 6 }); if (boom) k.sound("boom", x, y, z, boom * f, 80, null, { half: 14 });
}
export { G, PATH_Y };
