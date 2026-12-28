// The surfaces of the game, for three.js: brick, stone, mud, wood, metal, cloth and people. They work from the place in
// the world and the textures of Poltva, as its Godot shaders do, and read their colours from materials.json.

import * as THREE from "./vendor/three.module.js";

// three.js lets smooth surfaces mirror the ambient light like a sky; under a vault, water and puddles would turn grey.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(
  "vec3 radiance = getIndirectLightRadiance(", "vec3 radiance = 0.1 * getIndirectLightRadiance(");

// Right beside a lamp its light would burn every surface white: nearer than about eighty centimetres it grows no more.
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace(
  "max( pow( lightDistance, decayExponent ), 0.01 )", "max( pow( lightDistance, decayExponent ), 0.65 )");

export const shared = { uTime: { value: 0 }, uWater: { value: -0.3 } };
const textures = {};

export async function loadTextures(names) {
  const loader = new THREE.TextureLoader();
  await Promise.all(names.map(async (n) => {
    const t = await loader.loadAsync(`assets/${n}.png`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 8;
    textures[n] = t;
  }));
}

const VERTEX = /* glsl */`
varying vec3 vPlace; varying vec3 vAway; varying vec3 vFacing; varying vec2 vLaid;`;
const VERTEX_END = /* glsl */`
#include <fog_vertex>
vec4 placeInWorld = vec4(transformed, 1.0); vec3 facingInWorld = objectNormal;
#ifdef USE_INSTANCING
placeInWorld = instanceMatrix * placeInWorld; facingInWorld = mat3(instanceMatrix) * facingInWorld;
#endif
vPlace = (modelMatrix * placeInWorld).xyz; vAway = (modelViewMatrix * placeInWorld).xyz * mat3(viewMatrix); vFacing = mat3(modelMatrix) * facingInWorld; vLaid = uv;`;

const COMMON = /* glsl */`
varying vec3 vPlace; varying vec3 vAway; varying vec3 vFacing; varying vec2 vLaid;
uniform float uTime, uWater;
uniform sampler2D reliefMap, noiseMap, stainsMap, runsMap;
struct Surf { vec3 albedo; float rough; float metal; vec2 slope; vec3 t; vec3 b; };
float ramp(float a, float b, float x) { return clamp((x - a) / (b - a), 0.0, 1.0); }
vec2 flatPlace(vec3 p, vec3 n, out vec3 t, out vec3 b) {
  vec3 f = abs(n);
  if (f.y > 0.75) { t = vec3(0, 0, 1); b = vec3(1, 0, 0); return p.zx; }
  bool x = f.x > f.z; t = x ? vec3(0, 0, 1) : vec3(1, 0, 0); b = vec3(0, 1, 0);
  return vec2(x ? p.z : p.x, p.y);
}
vec2 laidPlace(vec2 uv, vec3 n, out vec3 t, out vec3 b) {
  vec3 px = dFdx(vAway), py = dFdy(vAway); vec2 ux = dFdx(uv), uy = dFdy(uv);
  float turn = ux.x * uy.y - uy.x * ux.y < 0.0 ? -1.0 : 1.0;
  t = turn * (px * uy.y - py * ux.y); t = normalize(t - n * dot(t, n) + vec3(0, 0, 1e-9));
  b = turn * (py * ux.x - px * uy.x); b = normalize(b - n * dot(b, n) + vec3(0, 1e-9, 0));
  return uv;
}
vec2 onSurface(vec3 n, out vec3 t, out vec3 b) {
#ifdef LAID
  return laidPlace(vLaid, n, t, b);
#else
  return flatPlace(vPlace, n, t, b);
#endif
}
// the strip above the water stays wet, below its usual level lies slime
float film(float uneven) { return clamp(1.15 + uneven - (vPlace.y - uWater) * 7.0, 0.0, 1.0); }
const vec3 SLIME = vec3(0.026, 0.029, 0.012);`;

const MASONRY = /* glsl */`
uniform vec3 colorA, colorB, colorBurnt, colorJoint; uniform vec2 blockSize, blocksInTile;
uniform float salts, grime, puddles, algaeBelow, roughDry, toneSpread, soot, wetBelow;
vec4 lots(vec2 of) {
  vec2 p = fract(of * vec2(0.1031, 0.0973)); p += dot(p, p.yx + 33.33); float s = p.x + p.y;
  return fract(vec4(p.x * s, p.y * s, p.x * p.y, s * s * 1.37));
}
Surf surface(vec3 n, vec4 tint) {
  Surf s; vec2 metres =
#ifdef LAID
    laidPlace(vLaid, n, s.t, s.b);
#else
    flatPlace(vPlace, n, s.t, s.b);
#endif
  float away = length(vAway);
  vec2 blocks = metres / blockSize, dx = dFdx(blocks), dy = dFdy(blocks);
  float melt = ramp(0.35, 1.0, abs(dx.y) + abs(dy.y)); dx /= blocksInTile; dy /= blocksInTile;
  bool bricks = blocksInTile.y > 20.0;
  float pairs = blocksInTile.y * 0.5 - (bricks ? 3.0 : 0.0), course = floor(blocks.y), odd = 2.0 * fract(course * 0.5);
  float along = blocks.x + 0.5 * odd, column = floor(along);
  vec2 inside = vec2(along - column, blocks.y - course); vec4 lot = lots(vec2(column, course) + 71.0);
  vec2 at = (vec2(floor(lot.x * blocksInTile.x) - 0.5 * odd, floor(lot.y * pairs) * 2.0 + odd) + inside) / blocksInTile;
  vec4 relief = textureGrad(reliefMap, at, dx, dy);
  if (tint.a < 0.6) { lot = lots(vec2(floor(tint.a * 255.0 + 0.5), 5.0)); relief = vec4(0.5, 0.5, 0.75, 0.6); }
  float onBlock = ramp(mix(0.38, 0.2, melt), mix(0.5, 0.75, melt), relief.b), shade = relief.a * 1.6;
  vec4 stains = texture2D(stainsMap, vec2(metres.x * 0.094 - metres.y * 0.064, metres.x * 0.064 + metres.y * 0.094));
  vec4 runs = texture2D(runsMap, vec2(metres.x * 0.27, metres.y * (puddles > 0.0 ? 0.27 : 0.116) + metres.x * 0.167));
  lot = mix(lot, vec4(0.5, 0.5, 0.5, 0.75), melt);
  vec3 c = mix(mix(colorA, colorB, lot.z), colorBurnt, clamp(lot.w * 4.0 - 2.9, 0.0, 0.95));
  c *= (lot.x + lot.y) * toneSpread + 1.0 - toneSpread;
  vec3 a = mix(colorJoint, c, onBlock);
  a = mix(a, vec3(0.025, 0.022, 0.016), clamp(runs.r + 0.62 - relief.b, 0.0, 1.0) * grime);
  float h = vPlace.y, upright = clamp(4.5 - 5.0 * abs(n.y), 0.0, 1.0);
  float flood = ramp(wetBelow + 2.0, wetBelow - 2.0, h + stains.r * 3.6 - 1.8), run = runs.b * 0.8 * upright;
  float damp = min(max(flood, stains.g * 0.7) + run, 1.0);
  a = mix(a, vec3(0.27, 0.262, 0.22), min((stains.b * (1.0 - flood) + runs.g) * salts * (1.45 - relief.b), 1.0));
  a *= shade * (0.7 + 0.6 * stains.r - 0.35 * run);
  a *= 1.0 - clamp((h - 9.0 + stains.r * 6.0) / 7.0, 0.0, 1.0) * soot * (0.6 + 0.4 * runs.a);
  float wet = max(damp * stains.a, film(runs.a - 0.5));
  float green = clamp(algaeBelow + 1.75 - h - runs.a * 0.9 - stains.r * 1.6, 0.0, 1.0);
  a = mix(a, vec3(0.022, 0.033, 0.01) * shade * (0.6 + stains.r), green * 0.7);
  a = mix(a, SLIME * shade * (0.8 + 1.6 * runs.b + 0.6 * runs.a), clamp(0.5 - (h + runs.a * 0.05 - 0.03) * 60.0, 0.0, 1.0) * upright * 0.85);
  a *= 1.0 - 0.5 * max(damp * 0.7, wet);
  s.slope = (relief.xy * 2.0 - 1.0) * (1.0 - 0.35 * wet);
  s.rough = max(mix(mix(roughDry, 0.55, damp), 0.36 - relief.b * 0.12, wet), min(away * 0.018 - 0.07, 0.46));
  if (puddles > 0.0) {
    float p = puddles * clamp(5.0 * n.y - 3.5, 0.0, 1.0) * ramp(0.5, 0.62, stains.r * 0.6 + runs.a * 0.12 + 0.4 - relief.b * 0.4);
    s.rough = mix(s.rough, 0.07, p); s.slope *= 1.0 - 0.95 * p; a *= 1.0 - 0.3 * p;
  }
  s.albedo = a; s.metal = 0.0; return s;
}`;

const MATTER = /* glsl */`
uniform vec3 color, colorWorn; uniform float tile, wear, mottle, relief_, roughLow, roughHigh, puddles;
Surf surface(vec3 n, vec4 tint) {
  Surf s; vec2 m = onSurface(n, s.t, s.b); vec4 r = texture2D(reliefMap, m / tile);
  vec4 p = texture2D(noiseMap, vec2(m.x * 0.88 - m.y * 0.47, m.x * 0.47 + m.y * 0.88) / (tile * 3.7));
  s.albedo = mix(color, colorWorn, ramp(0.45, 0.7, p.r * 0.75 + r.a * 0.3) * wear) * (1.0 + (r.b + p.a - 1.0) * mottle);
  float w = film(p.a - 0.5), pool = puddles * ramp(0.8, 0.95, n.y) * ramp(0.56, 0.44, p.g * 0.75 + r.b * 0.25);
  s.albedo *= 1.0 - 0.45 * max(w, pool); s.slope = (r.xy * 2.0 - 1.0) * relief_ * (1.0 - 0.96 * pool);
  s.rough = mix(mix(mix(roughLow, roughHigh, clamp(r.b * 0.6 + p.g * 0.7 - 0.15, 0.0, 1.0)), 0.2, w), 0.05, pool);
  s.metal = 0.0; return s;
}`;

const WOOD = /* glsl */`
uniform vec3 colorWood, colorGrain, colorGrey; uniform float weathering;
Surf surface(vec3 n, vec4 tint) {
  Surf s; float code = floor(tint.a * 255.0 + 0.5), kind = code > 254.5 ? 8.0 : mod(code, 17.0), i = floor(code / 17.0);
  float turn = (i < 7.5 ? i : i < 11.5 ? i - 8.0 : i - 7.0) * PI / 8.0;
  vec3 g = i < 7.5 ? vec3(0.0, sin(turn), cos(turn)) : vec3(cos(turn), sin(turn), 0.0), f = abs(n);
  if (code > 254.5) g = f.x > max(f.y, f.z) ? vec3(0, 0, 1) : vec3(1, 0, 0);
#ifdef LAID
  vec3 lt, lb; vec2 laid = laidPlace(vec2(vLaid.x, abs(vLaid.y)), n, lt, lb); g = lt; kind = mod(floor(laid.y / 8.0), 16.0); laid.y = mod(laid.y, 8.0);
#endif
  vec3 a = normalize(cross(g, abs(g.y) > 0.7 ? vec3(1, 0, 0) : vec3(0, 1, 0))), b = cross(a, g);
  vec3 across = abs(dot(n, a)) > abs(dot(n, b)) ? b : a;
  vec2 m = vec2(dot(vPlace, g) + kind * 0.83, dot(vPlace, across) + kind * 0.137);
#ifdef LAID
  m = laid + vec2(kind * 0.83, kind * 0.137);
#endif
  s.t = g; s.b = across;
  float end = step(0.8, abs(dot(n, g)));
#ifdef LAID
  end = step(vLaid.y, 0.0); if (end > 0.0) m = laid * vec2(9.0, 1.0) + kind;
#else
  if (end > 0.0) m = vec2(dot(vPlace, a) * 9.0, dot(vPlace, b)) + kind;
#endif
  vec4 w = texture2D(reliefMap, m / vec2(1.6, 0.4)), p = texture2D(noiseMap, vPlace.xz / 3.1 + vPlace.y * vec2(0.31, 0.17));
  vec3 c = mix(mix(colorGrain, colorWood, ramp(0.15, 0.8, w.b)), colorGrey * (0.55 + 0.7 * w.b), weathering * ramp(0.35, 0.7, p.g));
  c *= (0.25 + 0.75 * w.a) * (0.7 + 0.6 * p.a) * (0.82 + 0.022 * kind) * (1.0 - 0.45 * end);
  float damp = max(ramp(1.6, -1.0, vPlace.y + (p.r - 0.5) * 2.0), film(p.a - 0.5));
  c = mix(c, SLIME * (0.5 + w.b), ramp(0.01, -0.01, vPlace.y + (p.a - 0.5) * 0.06) * 0.9);
  s.albedo = c * (1.0 - damp * 0.42); s.slope = (w.xy * 2.0 - 1.0) * 0.8; s.rough = mix(0.86, 0.42, damp); s.metal = 0.0; return s;
}`;

const METAL = /* glsl */`
uniform vec3 colorMetal, colorRust, colorDeep; uniform float tile, bare;
Surf surface(vec3 n, vec4 tint) {
  Surf s; vec2 m = onSurface(n, s.t, s.b); vec4 r = texture2D(reliefMap, m / tile), p = texture2D(noiseMap, m * vec2(0.59, 0.37));
  float metal = ramp(0.75 - bare, 0.95 - bare, p.r * 0.7 + r.b * 0.5) * (1.0 - r.a * 0.5);
  vec3 rust = mix(colorDeep, colorRust, clamp(r.b * 1.3 - 0.75 + p.a * 0.8, 0.0, 1.0)) * (1.0 - 0.5 * r.a);
  s.albedo = mix(rust, colorMetal * (0.75 + 0.5 * p.a), metal); s.slope = (r.xy * 2.0 - 1.0) * 0.6 * (1.0 - 0.6 * metal);
  s.metal = metal * 0.7; s.rough = mix(0.88, 0.42, metal); return s;
}`;

const CLOTH = /* glsl */`
uniform vec3 color, colorStain; uniform float roughDry;
Surf surface(vec3 n, vec4 tint) {
  Surf s; vec2 m = onSurface(n, s.t, s.b); vec4 w = texture2D(reliefMap, m / 0.35), p = texture2D(noiseMap, m / 2.3);
  s.albedo = mix(color, colorStain, ramp(0.45, 0.8, p.r) * 0.8) * (0.75 + 0.5 * w.b); s.slope = (w.xy * 2.0 - 1.0) * 0.4;
  s.rough = roughDry; s.metal = 0.0; return s;
}`;

const PIECES = {
  "#include <map_fragment>": /* glsl */`
#ifdef USE_COLOR_ALPHA
vec4 tintHere = vColor;
#else
vec4 tintHere = vec4(1.0);
#endif
vec3 facingHere = normalize(vFacing) * (gl_FrontFacing ? 1.0 : -1.0);
#ifndef DOUBLE_SIDED
facingHere = normalize(vFacing);
#endif
Surf surf = surface(facingHere, tintHere); diffuseColor.rgb = surf.albedo;`,
  "#include <roughnessmap_fragment>": "float roughnessFactor = clamp(surf.rough, 0.05, 1.0);",
  "#include <metalnessmap_fragment>": "float metalnessFactor = surf.metal;",
  "#include <normal_fragment_maps>": /* glsl */`
normal = normalize((viewMatrix * vec4(facingHere + surf.t * surf.slope.x + surf.b * surf.slope.y, 0.0)).xyz);`,
};

function patched(source, uniforms, options = {}) {
  const m = new THREE.MeshStandardMaterial({ side: options.side ?? THREE.FrontSide, vertexColors: options.tinted ?? false });
  if (options.laid) m.defines = { ...m.defines, LAID: "" };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, uniforms);
    shader.vertexShader = `${VERTEX}\n` + shader.vertexShader.replace("#include <fog_vertex>", VERTEX_END);
    let f = shader.fragmentShader;
    for (const [from, to] of Object.entries(PIECES)) f = f.replace(from, to);
    shader.fragmentShader = f.replace("void main() {", `${COMMON}\n${source}\nvoid main() {`);
  };
  // one program for every material of a kind
  const key = source.slice(0, 60) + (options.laid ? "laid" : "");
  m.customProgramCacheKey = () => key;
  return m;
}

const linear = (rgb, fallback) => ({ value: new THREE.Color().setRGB(...(rgb ?? fallback).slice(0, 3), THREE.SRGBColorSpace) });
export const tex = (name) => ({ value: textures[name] });
const made = new Map();
let known = {};
/** Surfaces that the game does not have: what the other settlements are built of. */
const MORE = {
  concrete: { kind: "matter", color: [0.44, 0.43, 0.4], worn_color: [0.29, 0.28, 0.25], tile: 1.3, wear: 0.8, mottle: 0.5, relief_strength: 0.35, puddles: 0.5 },
  whitewash: { kind: "masonry", block_color_a: [0.54, 0.54, 0.51], block_color_b: [0.49, 0.49, 0.465], block_color_burnt: [0.44, 0.43, 0.4], joint_color: [0.46, 0.46, 0.43], salts: 0.1, grime: 0.25, tone_spread: 0.2, algae_below: 0.35, wet_below: 0.8 },
  soot_brick: { kind: "masonry", block_color_a: [0.23, 0.17, 0.14], block_color_b: [0.17, 0.14, 0.13], block_color_burnt: [0.08, 0.07, 0.07], joint_color: [0.15, 0.13, 0.12], salts: 0.15, grime: 0.8, tone_spread: 0.5, algae_below: 0.4 },
  yellow_brick: { kind: "masonry", block_color_a: [0.56, 0.45, 0.28], block_color_b: [0.48, 0.38, 0.25], block_color_burnt: [0.3, 0.23, 0.16], joint_color: [0.42, 0.38, 0.31], salts: 0.3, grime: 0.5, tone_spread: 0.4, algae_below: 0.6 },
  tiles: { kind: "masonry", block_size: [0.2, 0.2], blocks_in_tile: [8, 28], block_color_a: [0.66, 0.7, 0.66], block_color_b: [0.6, 0.65, 0.62], block_color_burnt: [0.5, 0.52, 0.47], joint_color: [0.25, 0.24, 0.2], salts: 0.05, grime: 0.6, tone_spread: 0.15, roughness_dry: 0.4, algae_below: 0.5 },
  ochre: { kind: "matter", color: [0.42, 0.2, 0.09], worn_color: [0.25, 0.12, 0.06], tile: 0.9, wear: 0.6, mottle: 0.6, relief_strength: 0.8 },
  oak: { kind: "wood", wood_color: [0.47, 0.32, 0.19], grain_color: [0.2, 0.12, 0.07], grey_color: [0.34, 0.29, 0.23], weathering: 0.25 },
  oak_black: { kind: "wood", wood_color: [0.23, 0.17, 0.12], grain_color: [0.08, 0.06, 0.05], grey_color: [0.24, 0.22, 0.19], weathering: 0.3 },
  rotten: { kind: "wood", wood_color: [0.24, 0.23, 0.18], grain_color: [0.08, 0.08, 0.06], grey_color: [0.28, 0.31, 0.24], weathering: 0.95 },
  copper: { kind: "metal", metal_color: [0.72, 0.38, 0.22], rust_color: [0.34, 0.24, 0.16], deep_rust_color: [0.13, 0.2, 0.16], tile: 0.9, bare: 0.45 },
  tin: { kind: "metal", metal_color: [0.5, 0.5, 0.48], rust_color: [0.36, 0.33, 0.3], deep_rust_color: [0.2, 0.17, 0.14], tile: 0.5, bare: 0.4 },
  army_green: { kind: "metal", metal_color: [0.2, 0.25, 0.17], rust_color: [0.17, 0.21, 0.14], deep_rust_color: [0.24, 0.13, 0.07], tile: 0.8, bare: 0.35 },
  sand: { kind: "matter", color: [0.62, 0.53, 0.38], worn_color: [0.5, 0.42, 0.29], tile: 0.5, wear: 0.5, mottle: 0.4, relief_strength: 0.7 },
  charcoal: { kind: "matter", color: [0.05, 0.05, 0.05], worn_color: [0.09, 0.085, 0.08], tile: 0.25, wear: 0.5, mottle: 0.8, relief_strength: 1.2 },
  straw: { kind: "matter", color: [0.55, 0.45, 0.24], worn_color: [0.36, 0.28, 0.15], tile: 0.3, wear: 0.7, mottle: 0.9, relief_strength: 1.3 },
  compost: { kind: "matter", color: [0.13, 0.09, 0.06], worn_color: [0.22, 0.16, 0.1], tile: 0.3, wear: 0.6, mottle: 0.9, relief_strength: 1.2 },
  oyster: { kind: "matter", color: [0.66, 0.61, 0.54], worn_color: [0.47, 0.42, 0.37], tile: 0.2, wear: 0.4, mottle: 0.3, relief_strength: 0.3 },
  lime: { kind: "matter", color: [0.72, 0.72, 0.68], worn_color: [0.66, 0.64, 0.58], tile: 0.7, wear: 0.5, mottle: 0.25, relief_strength: 0.3 },
};
export const setMaterials = (json) => { known = { ...json, ...MORE }; };

/** The material of the game with that name. `laid`: its pattern follows the UV, given in metres. */
export function material(name, { tinted = false, laid = false, side } = {}) {
  const id = `${name} ${tinted} ${laid} ${side}`;
  if (!made.has(id)) made.set(id, build(name, { tinted, laid, side }));
  return made.get(id);
}

const GLOWS = { fire: [3.2, 1.1, 0.25], ember: [1.5, 0.28, 0.05], dial: [0.25, 0.75, 0.35], white_glow: [2.2, 2.3, 2.1], red_glow: [1.8, 0.1, 0.05] };
const GLASS = { glass: 0x9fb8ad, glass_green: 0x3f6b46, glass_brown: 0x6b4320, glass_blue: 0x4a6a8c };

function build(name, options) {
  const p = known[name] ?? { kind: "matter", color: [0.3, 0.28, 0.25, 1] };
  const base = { noiseMap: tex("surface_noise"), stainsMap: tex("wall_stains"), runsMap: tex("wall_runs") };
  if (name === "darkness") return new THREE.MeshBasicMaterial({ color: 0x000000 });
  if (GLOWS[name]) return new THREE.MeshBasicMaterial({ color: new THREE.Color(...GLOWS[name]) });
  if (GLASS[name]) return new THREE.MeshStandardMaterial({ color: GLASS[name], roughness: 0.12, metalness: 0, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  if (name === "lamp_glass" || name === "oil_lantern_glass") {
    return new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.9, 0.75) });
  }
  if (p.kind.startsWith("masonry")) {
    const slabs = name === "stone";
    return patched(MASONRY, { ...base, reliefMap: tex(slabs ? "slab_relief" : "brick_relief"),
      colorA: linear(p.block_color_a, [0.4, 0.27, 0.22]), colorB: linear(p.block_color_b, [0.33, 0.25, 0.22]),
      colorBurnt: linear(p.block_color_burnt, [0.18, 0.15, 0.15]), colorJoint: linear(p.joint_color, [0.4, 0.37, 0.32]),
      blockSize: { value: new THREE.Vector2(...(p.block_size ?? [0.26, 0.075])) },
      blocksInTile: { value: new THREE.Vector2(...(p.blocks_in_tile ?? [8, 28])) }, salts: { value: p.salts ?? 0.6 },
      grime: { value: p.grime ?? 0.5 }, puddles: { value: p.puddles ?? 0 }, algaeBelow: { value: p.algae_below ?? 0.7 },
      roughDry: { value: p.roughness_dry ?? 0.92 }, toneSpread: { value: p.tone_spread ?? 0.5 }, soot: { value: 0.5 },
      wetBelow: { value: Math.min(p.wet_below ?? 3, 1.6) } }, options);
  }
  if (p.kind === "wood") {
    return patched(WOOD, { ...base, reliefMap: tex("wood_grain"), colorWood: linear(p.wood_color, [0.39, 0.33, 0.28]),
      colorGrain: linear(p.grain_color, [0.16, 0.13, 0.1]), colorGrey: linear(p.grey_color, [0.38, 0.37, 0.34]),
      weathering: { value: p.weathering ?? 0.5 } }, options);
  }
  if (p.kind === "metal") {
    return patched(METAL, { ...base, reliefMap: tex("surface_relief"), colorMetal: linear(p.metal_color, [0.36, 0.35, 0.34]),
      colorRust: linear(p.rust_color, [0.33, 0.18, 0.1]), colorDeep: linear(p.deep_rust_color, [0.13, 0.09, 0.07]),
      tile: { value: p.tile ?? 0.4 }, bare: { value: p.bare ?? 0.1 } }, options);
  }
  if (p.kind === "cloth" || p.kind === "oilcloth") {
    return patched(CLOTH, { ...base, reliefMap: tex("cloth_weave"), color: linear(p.cloth_color, [0.7, 0.68, 0.6]),
      colorStain: linear(p.stain_color, [0.42, 0.37, 0.3]), roughDry: { value: p.kind === "cloth" ? 0.92 : 0.42 } },
    { ...options, side: THREE.DoubleSide });
  }
  return patched(MATTER, { ...base, reliefMap: tex("surface_relief"), color: linear(p.color, [0.4, 0.37, 0.33]),
    colorWorn: linear(p.worn_color, [0.3, 0.27, 0.24]), tile: { value: p.tile ?? 0.6 }, wear: { value: p.wear ?? 0.4 },
    mottle: { value: p.mottle ?? 0.4 }, relief_: { value: p.relief_strength ?? 0.5 }, roughLow: { value: p.roughness_low ?? 0.8 },
    roughHigh: { value: p.roughness_high ?? 0.95 }, puddles: { value: p.puddles ?? 0 } }, options);
}

/** A cloth or paint of its own colour. */
export function coloured(kind, rgb, worn = rgb.map((x) => x * 0.6)) {
  const name = `${kind} ${rgb}`;
  known[name] = kind === "cloth" ? { kind, cloth_color: rgb, stain_color: worn } : { kind: "matter", color: rgb, worn_color: worn, tile: 0.35 };
  return material(name);
}

const waters = new Map();
/** The river: dark, slow, and it mirrors the lamps. way: 1 where s grows down the water, -1 where it grows up. */
export function waterMaterial(colour = 0x1a211b, way = 1, speed = 1) {
  const id = `${colour} ${way} ${speed}`;
  if (!waters.has(id)) waters.set(id, makeWater(colour, way * speed));
  return waters.get(id);
}
function makeWater(colour, way) {
  const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.09, metalness: 0 });
  m.customProgramCacheKey = () => "water";
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { noiseMap: tex("surface_noise"), reliefMap: tex("surface_relief"), uWay: { value: way } });
    shader.vertexShader = `${VERTEX}\n` + shader.vertexShader.replace("#include <fog_vertex>", VERTEX_END);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", /* glsl */`varying vec3 vPlace; varying vec3 vAway; varying vec3 vFacing; varying vec2 vLaid; uniform float uTime, uWay;
uniform sampler2D noiseMap, reliefMap;
void main() {`)
      .replace("#include <map_fragment>", /* glsl */`
vec4 drift = texture2D(noiseMap, vec2(vLaid.x * 0.16 - uWay * uTime * 0.035, vLaid.y * 0.22));
float scum = smoothstep(0.62, 0.8, drift.r) * 0.5;
diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * 2.2 + vec3(0.02, 0.018, 0.01), scum);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.45, scum);")
      .replace("#include <normal_fragment_maps>", /* glsl */`
vec2 w1 = texture2D(reliefMap, vec2(vLaid.x * 0.23 - uWay * uTime * 0.05, vLaid.y * 0.3 + uWay * uTime * 0.008)).xy;
vec2 w2 = texture2D(reliefMap, vec2(vLaid.x * 0.61 - uWay * uTime * 0.09, vLaid.y * 0.72 - uWay * uTime * 0.012)).xy;
vec2 wave = (w1 + w2 - 1.0) * 0.16;
normal = normalize((viewMatrix * vec4(wave.x, 1.0, wave.y, 0.0)).xyz);`);
  };
  return m;
}

let falling = null;
/** Water that falls: streaks that run down the sheet. u: across, v: metres from the top. */
export function fallMaterial() {
  if (falling) return falling;
  falling = new THREE.MeshStandardMaterial({ color: 0xa9bab2, transparent: true, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false });
  falling.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { noiseMap: tex("surface_noise") });
    shader.vertexShader = `varying vec2 vSheet;\n${shader.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\nvSheet = uv;")}`;
    shader.fragmentShader = `varying vec2 vSheet; uniform float uTime; uniform sampler2D noiseMap;\n${shader.fragmentShader.replace("#include <map_fragment>", `
float quick = sqrt(max(vSheet.y, 0.05));
float streak = texture2D(noiseMap, vec2(vSheet.x * 0.9, quick * 0.55 - uTime * 0.5)).r * 0.6 + texture2D(noiseMap, vec2(vSheet.x * 2.3 + 0.4, quick * 0.9 - uTime * 0.8)).b * 0.5;
diffuseColor.a = smoothstep(0.42, 0.85, streak) * 0.55 + 0.06;`)}`;
  };
  return falling;
}

/** People: what the models carry in their vertex colours, with the eyes and the mouth the game draws. */
export function personMaterial(name, person) {
  const cloth = { coat: 1, laundry: 2, wood_dark: 3 }[name] ?? 0, skin = name === "skin";
  const colour = skin ? [0.64, 0.545, 0.485] : name === "hair" ? person.hair : name === "coat" ? person.coat
    : name === "laundry" ? [0.5, 0.47, 0.41] : [0.25, 0.2, 0.16];
  const m = new THREE.MeshStandardMaterial({ color: linear(colour).value, roughness: skin ? 0.62 : 0.88, vertexColors: true,
    side: name === "hair" ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { clothMap: tex("cloth_weave"), uLook: { value: person.look } });
    shader.vertexShader = `attribute vec2 uv1; varying vec2 vOption, vAt;\n${shader.vertexShader
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvOption = uv1; vAt = uv;")}`;
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `varying vec2 vOption, vAt; uniform sampler2D clothMap; uniform float uLook;
void main() { if (uLook < vOption.x || uLook >= vOption.y) discard;`)
      .replace("#include <color_fragment>", skin ? /* glsl */`
float kindHere = vColor.a; vec2 eye = vec2(abs(vAt.x) - 0.0315, vAt.y - 1.5975);
diffuseColor.rgb *= vColor.rgb * mix(vec3(0.9, 0.86, 0.85), vec3(1.08, 1.05, 1.03), texture2D(clothMap, vAt * 6.0).b);
if (kindHere < 0.25) {
  float off = length(vec2(vAt.x - sign(vAt.x) * 0.0315, eye.y)) / 0.0122;
  vec3 iris = vec3(0.09, 0.1, 0.085);
  vec3 c = mix(iris, vec3(0.4, 0.36, 0.31), smoothstep(0.42, 0.52, off)); c *= smoothstep(0.14, 0.2, off) * 0.97 + 0.03;
  diffuseColor.rgb = c * mix(0.3, 1.0, smoothstep(0.0052, -0.001, eye.y));
}` : /* glsl */`
diffuseColor.rgb *= ${cloth ? "min(vColor.rgb * 1.6, vec3(1.3))" : "vColor.rgb"} * (0.8 + 0.4 * texture2D(clothMap, vAt * 7.5).a)
  * (1.0 - 0.3 * smoothstep(0.45, 0.95, texture2D(clothMap, vAt * 1.7).b));`)
      .replace("#include <roughnessmap_fragment>", skin ? "float roughnessFactor = kindHere < 0.25 ? 0.2 : roughness;" : "#include <roughnessmap_fragment>");
  };
  m.customProgramCacheKey = () => `person ${name}`;
  return m;
}
