import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { faceFor } from '../../art/lettering.js';
import { addSurface, surfaces, plain, on } from '../../art/surfaces.js';

export const live = { time: { value: 0 }, lamps: { value: 0 }, day: { value: 1 }, rain: { value: 0 } };

export function moving(name, material, motion) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.time = live.time;
    shader.vertexShader = `uniform float time;\n${shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${motion}`)}`;
  };
  material.customProgramCacheKey = () => name;
  return material;
}

export const breeze = `
  float gust = sin(time * 1.3 + position.z * 0.45 + position.x * 0.6) + 0.5 * sin(time * 2.9 + position.z * 1.1);
  transformed.x += gust * 0.022 * max(0.0, position.y - 1.5);`;
export const swing = `
  transformed.x += sin(time * 1.5 + position.z * 0.35) * 0.06;
  transformed.z += sin(time * 1.1 + position.z * 0.35) * 0.04;`;
const billow = `
  float loose = pow(1.0 - uv.y, 1.4);
  transformed.z += sin(time * 2.1 + position.x * 2.4 + position.z * 0.7 - loose * 1.6) * 0.13 * loose;
  transformed.x += sin(time * 1.7 + position.z * 2.4 + position.x * 0.7 - loose * 1.6) * 0.1 * loose;`;

export function cloth(text, color, ink = '#fff2d8') {
  const name = `kyotoCloth${text}${color}`;
  if (!surfaces[name]) {
    const strip = 128, texture = paint(strip * text.length, 192, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 500; i++) {
        c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)';
        c.fillRect(Math.random() * w, 0, 1.5, h);
      }
      c.fillStyle = ink;
      c.fillRect(0, h * 0.93, w, 4);
      c.font = `92px ${faceFor(text)}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      [...text].forEach((char, i) => c.fillText(char, (i + 0.5) * strip, h * 0.52));
      for (let i = 1; i < text.length; i++) c.clearRect(i * strip - 3, h * 0.12, 6, h);
    });
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, map: texture, emissiveMap: texture, emissive: '#ffffff', emissiveIntensity: 0.28, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1,
    });
    addSurface(name, { material: moving(name, material, billow) });
  }
  return on(name);
}

const noise = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
  }`;

const sheet = (fragmentShader, options) => ({
  unlit: true,
  material: new THREE.ShaderMaterial({
    uniforms: live, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...options,
    vertexShader: `
      varying vec2 at;
      varying vec3 spot;
      void main() {
        at = uv;
        spot = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(spot, 1.0);
      }`,
    fragmentShader: `uniform float time, lamps, day, rain; varying vec2 at; varying vec3 spot; ${noise} ${fragmentShader}`,
  }),
});

addSurface('kyotoSmoke', sheet(`
  void main() {
    float rise = at.y * 2.6 - time * 0.55, bend = (noise(vec2(rise, 3.0)) - 0.5) * 0.75 * at.y;
    float width = 0.05 + at.y * 0.3, off = abs(at.x - 0.5 - bend) / width;
    float curl = noise(vec2(at.x * 7.0 - bend * 5.0, rise * 2.2)) * 0.65 + noise(vec2(at.x * 15.0, rise * 5.0)) * 0.35;
    float alpha = smoothstep(1.0, 0.1, off) * smoothstep(0.25, 0.75, curl) * smoothstep(0.0, 0.12, at.y) * smoothstep(1.0, 0.35, at.y) * 0.5;
    gl_FragColor = vec4(vec3(1.0, 0.93, 0.85) * (0.25 + 0.75 * day), alpha);
  }`));

addSurface('kyotoDrip', sheet(`
  void main() {
    if (rain < 0.01) discard;
    vec2 cell = vec2(floor(at.x * 42.0), 0.0);
    float beat = time * (1.1 + hash(cell) * 0.7) + hash(cell + 4.0) * 5.0, age = fract(beat);
    float drop = 1.0 - age * age, across = abs(fract(at.x * 42.0) - 0.5);
    float alpha = smoothstep(0.09, 0.02, across) * smoothstep(0.06, 0.0, abs(at.y - drop)) * rain;
    gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * (0.4 + 0.6 * day), alpha * 0.8);
  }`));

addSurface('kyotoPond', sheet(`
  float koi(vec2 p, float bend) {
    p.x += sin(p.y * 7.0 + bend) * 0.035 * smoothstep(0.2, -0.4, p.y);
    float body = length(vec2(p.x * 3.6, p.y + max(0.0, -p.y) * 0.1)) - 0.27;
    float tail = max(abs(p.x) - (-0.2 - p.y) * 0.65, abs(p.y + 0.3) - 0.1);
    float fins = length((vec2(abs(p.x), p.y) - vec2(0.09, 0.08)) * vec2(1.0, 2.0)) - 0.07;
    return min(min(body, tail), fins);
  }
  void main() {
    vec2 p = at * vec2(2.6, 8.0);
    float shimmer = noise(p * 2.6 + time * 0.35) + noise(p * 5.0 - time * 0.5);
    vec3 color = mix(vec3(0.008, 0.035, 0.04), vec3(0.025, 0.09, 0.075), noise(p * 0.9)) * day * day;
    for (int i = 0; i < 6; i++) {
      float n = float(i), turn = time * (0.32 + n * 0.03) * (mod(n, 2.0) * 2.0 - 1.0) + n * 2.4;
      vec2 middle = vec2(1.3, 1.4 + n * 1.05), reach = vec2(0.75, 0.9);
      vec2 way = normalize(vec2(-sin(turn) * reach.x, cos(turn) * reach.y)) * (mod(n, 2.0) * 2.0 - 1.0);
      vec2 q = p - middle - vec2(cos(turn), sin(turn)) * reach;
      q = vec2(dot(q, vec2(way.y, -way.x)), dot(q, way)) / 1.35;
      color *= 1.0 - 0.5 * smoothstep(0.05, -0.05, koi(q + vec2(0.06, 0.05), time * 6.0 + n));
      float patches = smoothstep(0.42, 0.52, noise(q * 6.0 + n * 9.0));
      vec3 skin = mix(vec3(1.0, 0.93, 0.85), mod(n, 3.0) < 1.0 ? vec3(1.0, 0.45, 0.05) : vec3(0.95, 0.12, 0.03), patches);
      color = mix(color, skin * (0.1 + 0.9 * day), smoothstep(0.02, -0.02, koi(q, time * 6.0 + n)));
    }
    color += vec3(1.0, 0.85, 0.6) * smoothstep(1.35, 1.65, shimmer) * (0.1 + 0.12 * lamps);
    float away = length(p - vec2(1.3, 6.6)), wave = sin(away * 16.0 - time * 5.0) * exp(-away * 1.3);
    color += vec3(0.5, 0.55, 0.5) * max(0.0, wave) * 0.4;
    gl_FragColor = vec4(color, 0.96);
  }`));

export const haloLight = new THREE.MeshBasicMaterial({
  vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  map: paint(128, 128, (c) => {
    const soft = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.3, 0.45], [0.65, 0.1], [1, 0]].forEach(([at, power]) => soft.addColorStop(at, `rgba(255,255,255,${power})`));
    c.fillStyle = soft;
    c.fillRect(0, 0, 128, 128);
  }),
});
addSurface('kyotoHalo', { material: haloLight, unlit: true });

export const SPOUT = { y: 0.85, z: 2.2 };
addSurface('kyotoSpout', { ...plain({}), material: moving('kyotoSpout', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), `
  float beat = fract(time * 0.16), tip = smoothstep(0.7, 0.78, beat) * smoothstep(0.98, 0.86, beat) * 0.75 - 0.3;
  vec2 arm = transformed.yz - vec2(${SPOUT.y}, ${SPOUT.z});
  transformed.yz = vec2(${SPOUT.y}, ${SPOUT.z}) + mat2(cos(tip), sin(tip), -sin(tip), cos(tip)) * arm;`) });
