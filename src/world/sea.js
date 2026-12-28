import * as THREE from 'three';
import { scene } from '../core/view.js';
import { light } from './clock.js';

const GRAVITY = 9.8, WAVES = 14, PEAK = 1.15, HEIGHT = 0.95, LEVEL = -0.75;

function jonswap(w) {
  const width = w <= PEAK ? 0.07 : 0.09;
  const peak = 3.3 ** Math.exp(-((w - PEAK) ** 2) / (2 * width ** 2 * PEAK ** 2));
  return w ** -5 * Math.exp(-1.25 * (PEAK / w) ** 4) * peak;
}

const waves = Array.from({ length: WAVES }, (_, i) => {
  const w = 0.85 * 1.135 ** i, step = w * 0.127;
  const heading = Math.PI + 0.35 + Math.sin(i * 12.9) * 0.75;
  return { w, k: w * w / GRAVITY, a: Math.sqrt(2 * jonswap(w) * step), x: Math.cos(heading), z: Math.sin(heading), phase: i * 2.399 };
});
const energy = 4 * Math.sqrt(waves.reduce((sum, { a }) => sum + a * a / 2, 0));
waves.forEach((wave) => (wave.a *= HEIGHT / energy));

const uniforms = {
  time: { value: 0 }, travelled: { value: 0 }, spectrum: { value: 1 },
  shallow: { value: new THREE.Color() }, deepWater: { value: new THREE.Color() },
  waveShape: { value: waves.map(({ x, z, k, a }) => new THREE.Vector4(x * k, z * k, a, k)) },
  waveTime: { value: waves.map(({ w, phase }) => new THREE.Vector2(w, phase)) },
  fogColor: { value: new THREE.Color() }, skyHigh: { value: light.skyTop }, skyLow: { value: light.skyLow }, daylight: { value: 1 }, sun: { value: new THREE.Vector3(-0.05, 0.32, -1).normalize() },
};

const swell = `
  uniform vec4 waveShape[${WAVES}];
  uniform vec2 waveTime[${WAVES}];
  uniform float time, travelled, spectrum;
  void swell(vec2 p, float calm, out vec3 offset, out vec3 normal, out float crest) {
    offset = vec3(0.0);
    vec2 slope = vec2(0.0);
    crest = 0.0;
    for (int i = 0; i < ${WAVES}; i++) {
      vec4 s = waveShape[i];
      float phase = dot(s.xy, p) - waveTime[i].x * time + waveTime[i].y;
      float a = s.z * calm * spectrum, c = cos(phase), n = sin(phase);
      offset += vec3(-s.x / s.w * a * n * 0.85, a * c, -s.y / s.w * a * n * 0.85);
      slope -= s.xy * a * n;
      crest += s.w * a * c;
    }
    normal = normalize(vec3(-slope.x, 1.0, -slope.y));
  }`;

const material = new THREE.ShaderMaterial({
  uniforms, transparent: true,
  vertexShader: `
    ${swell}
    varying vec3 at;
    varying vec2 ground;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      ground = vec2(world.x, world.z - travelled);
      vec3 offset, normal;
      float crest;
      swell(ground, smoothstep(9.5, 24.0, world.x), offset, normal, crest);
      world.xyz += offset;
      at = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: `
    ${swell}
    uniform vec3 shallow, deepWater, fogColor, sun, skyHigh, skyLow;
    uniform float daylight;
    varying vec3 at;
    varying vec2 ground;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    float ripples(vec2 p) {
      return noise(p * 1.3 + vec2(time * 0.7, time * 0.4)) * 0.5 + noise(p * 2.9 - vec2(time * 0.9, time * 0.6)) * 0.3 + noise(p * 6.1 + vec2(time * 1.3, -time)) * 0.2;
    }
    void main() {
      vec3 offset, normal;
      float crest, away = length(cameraPosition - at);
      swell(ground, smoothstep(9.5, 24.0, ground.x), offset, normal, crest);
      float fine = exp(-away * 0.018) * mix(0.25, 1.0, spectrum);
      float h = ripples(ground);
      normal = normalize(normal + vec3(h - ripples(ground + vec2(0.12, 0.0)), 0.0, h - ripples(ground + vec2(0.0, 0.12))) * 1.7 * fine);

      vec3 eye = normalize(cameraPosition - at);
      float graze = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(eye, normal)), 5.0);
      vec3 mirror = reflect(-eye, normal);
      vec3 sky = mix(skyLow, skyHigh, clamp(mirror.y * 1.5, 0.0, 1.0));
      float deep = smoothstep(11.0, 40.0, ground.x + noise(ground * 0.07) * 14.0);
      vec3 water = mix(shallow, deepWater, deep);
      water += vec3(0.02, 0.22, 0.18) * max(0.0, at.y - ${LEVEL.toFixed(2)}) * 1.2;
      water *= daylight;
      vec3 color = mix(water, sky, min(0.6, graze));
      color += vec3(1.0, 0.93, 0.75) * pow(max(0.0, dot(mirror, sun)), 240.0) * 5.0;

      float lace = noise(ground * 2.3 + time * 0.25) * 0.6 + noise(ground * 6.5 - time * 0.3) * 0.4;
      float reach = 10.6 + sin(time * 0.75 + noise(vec2(ground.y * 0.09, 3.0)) * 6.0) * 1.1 + noise(vec2(ground.y * 0.5, time * 0.2)) * 0.9;
      float shore = ground.x - reach;
      float wash = smoothstep(1.5, 0.0, abs(shore - 0.5)) + smoothstep(1.0, 0.0, abs(shore - 4.2 - sin(time * 0.5) * 1.2)) * 0.6;
      float foam = max(wash * smoothstep(0.25, 0.62, lace), smoothstep(0.3, 0.62, crest) * smoothstep(0.42, 0.7, lace));
      color = mix(color, vec3(0.97, 0.99, 1.0) * mix(0.3, 1.0, daylight), clamp(foam, 0.0, 0.95));

      color = mix(color, fogColor, smoothstep(90.0, 230.0, away) * 0.7);
      gl_FragColor = vec4(color * 0.62, smoothstep(0.0, 0.5, shore) * mix(0.72, 1.0, smoothstep(0.0, 9.0, shore)));
    }`,
});

const columns = 110, rows = 190;
const geometry = new THREE.PlaneGeometry(1, 1, columns, rows).rotateX(-Math.PI / 2);
const { position } = geometry.attributes;
for (let i = 0; i < position.count; i++) {
  const u = position.getX(i) + 0.5, v = 0.5 - position.getZ(i);
  position.setXYZ(i, 8.5 + 175 * u ** 1.9, LEVEL, 14 - 212 * v ** 1.6);
}
const surface = new THREE.Mesh(geometry, material);
surface.frustumCulled = false;
surface.visible = false;
scene.add(surface);

export function updateSea(dt, travelled, sea) {
  surface.visible = !!sea;
  if (!sea) return;
  uniforms.shallow.value.set(sea.shallow ?? '#44d4ce');
  uniforms.deepWater.value.set(sea.deep ?? '#007cad');
  uniforms.time.value += dt;
  uniforms.travelled.value = travelled;
  uniforms.fogColor.value.copy(scene.fog.color);
  uniforms.daylight.value = Math.min(1, 0.12 + light.sunPower / 2.6);
}

export const seaSpectrum = uniforms.spectrum;
