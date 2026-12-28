import * as THREE from 'three';
import { scene } from '../core/view.js';
import { rainOnRoad } from '../core/roadReflections.js';
import { ROAD_HALF } from '../config.js';

const STREAKS = 1700, SPLASHES = 420, FLAKES = 2600;
const uniforms = {
  time: { value: 0 }, travelled: { value: 0 }, speed: { value: 0 }, color: { value: new THREE.Color() },
};

function instanced(count, vertexShader, fragmentShader) {
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1));
  geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4));
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 5;
  scene.add(mesh);
  return mesh;
}

const streaks = instanced(STREAKS, `
  attribute vec4 seed;
  uniform float time, travelled, speed;
  varying vec2 at;
  varying float strength;
  void main() {
    float fall = 13.0 + seed.w * 9.0, blur = 0.014 + seed.w * 0.024;
    vec3 velocity = vec3(1.1 + seed.x * 0.9, -fall, speed);
    vec3 middle = vec3(
      mod(seed.x * 28.0 + time * velocity.x, 28.0) - 14.0,
      12.0 - mod(seed.y * 12.0 + time * fall, 12.0),
      mod(seed.z * 44.0 + travelled, 44.0) - 37.0);
    vec3 toEye = cameraPosition - middle;
    float away = length(toEye), wide = 0.0045 + seed.w * 0.004, seen = max(wide, away * 0.0011);
    vec3 across = normalize(cross(velocity, toEye));
    at = uv;
    strength = (0.24 + seed.w * 0.38) * mix(1.0, wide / seen, 0.6) * smoothstep(0.7, 2.6, away) * smoothstep(40.0, 22.0, away);
    gl_Position = projectionMatrix * viewMatrix * vec4(middle + velocity * blur * position.y + across * seen * 2.0 * position.x, 1.0);
  }`, `
  uniform vec3 color;
  varying vec2 at;
  varying float strength;
  void main() {
    float side = 1.0 - abs(at.x * 2.0 - 1.0);
    gl_FragColor = vec4(color, strength * side * smoothstep(1.0, 0.75, at.y) * smoothstep(0.0, 0.6, at.y));
  }`);

const splashes = instanced(SPLASHES, `
  attribute vec4 seed;
  uniform float time, travelled;
  varying vec2 at;
  varying float age, strength, turn;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float beat = time / (0.3 + seed.w * 0.16) + seed.y * 7.0, round = floor(beat);
    age = fract(beat);
    turn = hash(round + seed.x * 91.0);
    vec3 middle = vec3(
      (hash(round * 1.7 + seed.x * 57.0) * 2.0 - 1.0) * ${ROAD_HALF.toFixed(2)}, 0.015,
      mod(hash(round * 2.3 + seed.z * 83.0) * 26.0 + travelled, 26.0) - 21.0);
    float size = 0.1 + seed.w * 0.12, away = length(cameraPosition - middle);
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    at = uv * vec2(2.0, 1.0) - vec2(1.0, 0.0);
    strength = smoothstep(27.0, 10.0, away) * smoothstep(1.0, 0.55, age);
    gl_Position = projectionMatrix * viewMatrix * vec4(middle + right * position.x * size * 1.7 + vec3(0.0, uv.y * size, 0.0), 1.0);
  }`, `
  uniform vec3 color;
  varying vec2 at;
  varying float age, strength, turn;
  void main() {
    float drops = 0.0;
    for (float i = 0.0; i < 6.0; i++) {
      float lean = (i - 2.5) / 2.5 + (fract(turn * (i + 3.0) * 7.0) - 0.5) * 0.4;
      float rise = 2.1 + fract(turn * (i + 1.0) * 13.0) * 1.3;
      vec2 where = vec2(lean * age * 0.85, rise * age - 3.4 * age * age);
      drops += smoothstep(0.075, 0.01, length((at - where) * vec2(1.7, 1.0)));
    }
    float cup = smoothstep(0.16, 0.0, abs(length(at * vec2(1.0, 2.6)) - age * 0.9)) * (1.0 - age) * 0.5;
    gl_FragColor = vec4(color, min(1.0, drops * 0.5 + cup * 0.7) * strength);
  }`);

const snow = instanced(FLAKES, `
  attribute vec4 seed;
  uniform float time, travelled, speed;
  varying vec2 at;
  varying float strength;
  void main() {
    float fall = 1.1 + seed.w * 1.5, turn = time * (0.6 + seed.x) + seed.y * 40.0;
    vec3 middle = vec3(
      mod(seed.x * 30.0 + time * (0.4 + seed.w * 0.5) + sin(turn) * 0.45, 30.0) - 15.0,
      12.0 - mod(seed.y * 12.0 + time * fall + sin(turn * 1.7) * 0.12, 12.0),
      mod(seed.z * 46.0 + travelled + cos(turn) * 0.35, 46.0) - 39.0);
    vec3 toEye = cameraPosition - middle, velocity = vec3(0.5 + cos(turn) * 0.4, -fall, speed);
    float away = length(toEye), size = max(0.02 + pow(seed.w, 3.0) * 0.05, away * 0.0016);
    vec3 side = normalize(cross(velocity, toEye)), along = normalize(cross(toEye, side));
    float stretch = size + length(cross(velocity, normalize(toEye))) * 0.007;
    at = uv * 2.0 - 1.0;
    strength = (0.6 + seed.x * 0.4) * smoothstep(0.5, 2.2, away) * smoothstep(42.0, 26.0, away);
    gl_Position = projectionMatrix * viewMatrix * vec4(middle + side * size * at.x + along * stretch * at.y, 1.0);
  }`, `
  uniform vec3 color;
  varying vec2 at;
  varying float strength;
  void main() { gl_FragColor = vec4(color, strength * smoothstep(1.0, 0.25, length(at))); }`);

let amount = 0;

export function setSnow(level) {
  snow.visible = level > 0;
  snow.geometry.instanceCount = Math.min(FLAKES, Math.round(1500 * level));
}

export function setRain(level) {
  amount = level;
  streaks.visible = splashes.visible = level > 0;
  streaks.geometry.instanceCount = Math.min(STREAKS, Math.round(1200 * level));
  splashes.geometry.instanceCount = Math.min(SPLASHES, Math.round(300 * level));
}

export function updateFalling(dt, move, color) {
  rainOnRoad(amount, dt);
  if (!amount && !snow.visible) return;
  uniforms.time.value = (uniforms.time.value + dt) % 600;
  uniforms.travelled.value = (uniforms.travelled.value + move) % (44 * 26 * 23);
  uniforms.speed.value += (move / dt - uniforms.speed.value) * Math.min(1, dt * 5);
  uniforms.color.value.copy(color);
}
