import * as THREE from 'three';
import { add } from '../../art/shapes.js';
import { addSurface, on, plain, surfaces } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import './materials.js';

export const CHAIR_GAP = 4.5;
const time = { value: 0 }, smokeTint = { value: new THREE.Color() };

export function passTime(dt, light) {
  time.value += dt;
  smokeTint.value.copy(light.cloudLit).multiplyScalar(0.8);
}

function animated(name, surface, vertex, fragment) {
  const { material } = surface;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = time;
    shader.vertexShader = `uniform float clock;\nvarying vec3 vPlace;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertex}\nvPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = `uniform float clock;\nvarying vec3 vPlace;\n${shader.fragmentShader}`
      .replace('#include <opaque_fragment>', `${fragment}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => name;
  addSurface(name, surface);
}

animated('hokkaidoLift', plain({ roughness: 0.4 }), `transformed.xy += uv * mod(clock * 1.3, ${CHAIR_GAP.toFixed(1)});`, '');

animated('hokkaidoTwinkle', { material: new THREE.MeshBasicMaterial({ vertexColors: true }), gain: 1, unlit: true },
  'vColor.rgb *= 0.8 + 0.4 * sin(clock * 3.0 + floor(position.x * 2.0) * 2.4 + floor(position.z * 2.0) * 1.7 + floor(position.y * 3.0));', '');

animated('hokkaidoSnow', surfaces.hokkaidoSnow, '', `
  vec2 grain = floor(vPlace.xz * 38.0 + vPlace.y * 21.0);
  float spark = fract(sin(dot(grain, vec2(12.9898, 78.233))) * 43758.5453);
  float glint = step(0.992, spark) * pow(0.5 + 0.5 * sin(clock * 2.0 + spark * 5000.0), 6.0) * smoothstep(20.0, 4.0, length(vViewPosition));
  outgoingLight += glint * reflectedLight.directDiffuse * 1.6;`);

addSurface('hokkaidoSmoke', { gain: 1, unlit: true, material: new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, vertexColors: true, uniforms: { clock: time, tint: smokeTint },
  vertexShader: `
    uniform float clock;
    varying vec2 vUv;
    varying float age, seed;
    void main() {
      vUv = uv;
      seed = color.r;
      age = fract(clock * 0.11 + seed);
      vec3 at = position + vec3(age * age * 2.6 + sin(clock * 0.7 + age * 5.0) * 0.25 * age, age * 4.6, age * 0.6);
      vec4 view = modelViewMatrix * vec4(at, 1.0);
      view.xy += (uv - 0.5) * (0.7 + age * 2.8);
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    uniform float clock;
    uniform vec3 tint;
    varying vec2 vUv;
    varying float age, seed;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    void main() {
      vec2 p = vUv * 3.0 + seed * 40.0 - vec2(0.0, clock * 0.25);
      float puff = noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15;
      float body = smoothstep(0.5, 0.1, length(vUv - 0.5) + (puff - 0.5) * 0.35);
      float alpha = body * smoothstep(0.0, 0.08, age) * pow(1.0 - age, 1.4) * 0.62;
      gl_FragColor = vec4(tint * (0.72 + 0.5 * (vUv.y * 0.6 + puff * 0.4)), alpha);
    }`,
}) });

export function smoke(p, x, y, z) {
  const puffs = 9, start = rand(0, 1);
  for (let i = 0; i < puffs; i++) {
    const card = new THREE.PlaneGeometry(1, 1), { position } = card.attributes;
    for (let k = 0; k < 4; k++) position.setXYZ(k, 0, 0, 0);
    card.setAttribute('color', new THREE.Float32BufferAttribute(Array(12).fill((i / puffs + start) % 1), 3));
    add(p, card, on('hokkaidoSmoke'), x, y, z);
  }
}

export const twinkle = (color, strength = 1.6) => ({ surface: 'hokkaidoTwinkle', color, strength });

export function riding(mesh, direction, slope, color) {
  const { uv } = mesh.geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, direction, slope);
  mesh.userData.finish = on('hokkaidoLift', color);
  return mesh;
}
