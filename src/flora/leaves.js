import * as THREE from 'three';
import { add } from '../art/shapes.js';
import { on } from '../art/surfaces.js';
import { rand, pick } from '../art/random.js';

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
const a = new THREE.Vector3(), b = new THREE.Vector3(), color = new THREE.Color();

export function leafCards(p, surface, cards) {
  const positions = [], normals = [], uvs = [], colors = [];
  for (const { at, facing, light, size, tone, shade = 1, upright } of cards) {
    if (upright) a.set(facing.z, 0, -facing.x).normalize();
    else a.randomDirection().cross(facing).normalize();
    a.multiplyScalar(size);
    b.crossVectors(facing, a);
    color.set(tone).multiplyScalar(shade);
    for (const [s, t] of CORNERS) {
      positions.push(at.x + a.x * s + b.x * t, at.y + a.y * s + b.y * t, at.z + a.z * s + b.z * t);
      normals.push(light.x, light.y, light.z);
      uvs.push((s + 1) / 2, (t + 1) / 2);
      colors.push(color.r, color.g, color.b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  for (const [name, values, count] of [['position', positions, 3], ['normal', normals, 3], ['uv', uvs, 2], ['color', colors, 3]])
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, count));
  return add(p, geometry, on(surface));
}

export function clusterCards(tips, count, spread, size, tones) {
  const middle = tips.reduce((sum, t) => sum.add(t), new THREE.Vector3()).divideScalar(tips.length);
  const reach = Math.max(...tips.map((t) => t.distanceTo(middle))) + spread;
  return Array.from({ length: count }, () => {
    const facing = new THREE.Vector3().randomDirection();
    const at = pick(tips).clone().addScaledVector(facing, spread * Math.cbrt(rand(0.1, 1)));
    const out = at.clone().sub(middle);
    const depth = Math.min(1, out.length() / reach);
    const height = out.y / reach + rand(-0.35, 0.35);
    return {
      at, facing, size: size * rand(0.75, 1.2), shade: 0.52 + 0.48 * depth ** 1.5,
      light: out.setY(out.y + reach * 0.3).normalize(), tone: tones[height < -0.2 ? 0 : height < 0.3 ? 1 : 2],
    };
  });
}
