import * as THREE from 'three';
import { add } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick, chance } from '../../art/random.js';

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
const QUARTERED = ['shirakawaTurf', 'shirakawaRice', 'shirakawaFoliage', 'shirakawaBlooms'];
const up = new THREE.Vector3(0, 1, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), color = new THREE.Color();

function mesh(p, surface, positions, normals, uvs, colors) {
  const geometry = new THREE.BufferGeometry();
  for (const [name, values, count] of [['position', positions, 3], ['normal', normals, 3], ['uv', uvs, 2], ['color', colors, 3]])
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, count));
  return add(p, geometry, on(surface));
}

export function leafCards(p, surface, cards) {
  const positions = [], normals = [], uvs = [], colors = [], quartered = QUARTERED.includes(surface);
  for (const { at, facing, light, size, tone, shade = 1, upright, rooted, cell = Math.floor(rand(0, 4)) } of cards) {
    if (upright) a.set(facing.z, 0, -facing.x).normalize();
    else a.randomDirection().cross(facing).normalize();
    a.multiplyScalar(size * (chance(0.5) ? 1 : -1));
    b.copy(facing).cross(a).setLength(size);
    if (upright && b.y < 0) b.negate();
    color.set(tone).multiplyScalar(shade);
    for (const [s, t] of CORNERS) {
      positions.push(at.x + a.x * s + b.x * t, at.y + a.y * s + b.y * t, at.z + a.z * s + b.z * t);
      normals.push(light.x, light.y, light.z);
      const u = 0.5 + s * 0.49, v = 0.5 + t * 0.49;
      uvs.push(...(quartered ? [(cell % 2 + u) / 2, ((cell < 2 ? 1 : 0) + v) / 2] : [u, v]));
      const k = rooted && t < 0 ? 0.5 : 1;
      colors.push(color.r * k, color.g * k, color.b * k);
    }
  }
  return mesh(p, surface, positions, normals, uvs, colors);
}

export function crown(p, x, y, z, radius, tones, { count = 210, tall = 1, cell = Math.floor(rand(0, 4)) } = {}) {
  const lobes = Array.from({ length: 8 }, (_, i) => {
    const turn = i * 2.4 + rand(-0.4, 0.4), high = i / 7;
    const out = radius * 0.62 * Math.sqrt(1 - high * 0.85);
    return { at: new THREE.Vector3(Math.cos(turn) * out, radius * (0.5 + high * 0.95 * tall), Math.sin(turn) * out), r: radius * rand(0.4, 0.6), tint: rand(0.86, 1.12) };
  });
  const cards = [];
  for (let tries = 0; cards.length < count && tries < count * 4; tries++) {
    const lobe = lobes[tries % 8], out = new THREE.Vector3().randomDirection();
    out.y = Math.abs(out.y) * (chance(0.75) ? 1 : -0.6);
    const at = lobe.at.clone().addScaledVector(out, lobe.r * rand(0.75, 1.05));
    if (lobes.some((other) => other !== lobe && other.at.distanceTo(at) < other.r * 0.72)) continue;
    const height = at.y / (radius * (1.6 + tall * 0.6));
    const light = out.clone().multiplyScalar(0.8).add(at.clone().setY(at.y * 0.4).normalize()).normalize();
    at.add(new THREE.Vector3(x, y, z));
    cards.push({ at, facing: out.clone().add(new THREE.Vector3().randomDirection().multiplyScalar(0.55)).normalize(), light, size: radius * rand(0.21, 0.31), cell: chance(0.8) ? cell : 1, tone: tones[Math.min(tones.length - 1, Math.max(0, Math.floor((height + rand(-0.2, 0.2)) * tones.length)))], shade: lobe.tint * (0.26 + 0.82 * Math.min(1, height + Math.max(0, out.y) * 0.4)) });
  }
  leafCards(p, 'shirakawaFoliage', cards);
}

export function boughs(p, height, wide, count, bare, tones) {
  const positions = [], normals = [], uvs = [], colors = [], steps = 2;
  for (let i = 0; i < count; i++) {
    const t = (i + rand(0, 0.8)) / count, high = height * (bare + (1 - bare) * t ** 1.12), turn = i * 2.39996 + rand(-0.35, 0.35);
    const long = wide * (1 - t) ** 0.72 * rand(0.72, 1.18) + height * 0.025, half = long * rand(0.36, 0.46), rise = THREE.MathUtils.lerp(-0.1, 0.75, t), twist = rand(-0.45, 0.45);
    const out = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn)), across = new THREE.Vector3(-out.z, twist, out.x);
    const light = out.clone().multiplyScalar(0.7).add(up).normalize();
    color.set(pick(tones));
    const point = (v, s) => out.clone().multiplyScalar(long * v).addScaledVector(across, half * s).setY(high + long * (rise * v - 0.42 * v * v) + half * s * twist);
    for (let k = 0; k < steps; k++) for (const [s, end] of CORNERS) {
      const v = (k + (end + 1) / 2) / steps, at = point(v, s), shade = 0.34 + 0.8 * v;
      positions.push(at.x, at.y, at.z);
      normals.push(light.x, light.y, light.z);
      uvs.push(0.5 + s * 0.49, v);
      colors.push(color.r * shade, color.g * shade, color.b * shade);
    }
  }
  mesh(p, 'shirakawaBough', positions, normals, uvs, colors);
}
