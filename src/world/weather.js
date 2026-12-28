import * as THREE from 'three';
import { scene } from '../core/view.js';
import { rand } from '../art/random.js';
import { light } from './clock.js';

const MOST = 900, AREA = { x: 26, y: 11, z: 40 };

function petalShape(size = 1) {
  const outline = new THREE.Shape();
  outline.moveTo(0, -0.085);
  outline.bezierCurveTo(0.075, -0.05, 0.075, 0.05, 0.022, 0.085);
  outline.lineTo(0, 0.062);
  outline.lineTo(-0.022, 0.085);
  outline.bezierCurveTo(-0.075, 0.05, -0.075, -0.05, 0, -0.085);
  const shape = new THREE.ShapeGeometry(outline, 7), { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) position.setZ(i, position.getX(i) ** 2 * 7);
  return shape.scale(size, size, size);
}

function leafShape() {
  const outline = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.05 : 0.13;
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ShapeGeometry(outline);
}

const kinds = {
  petals: { shape: petalShape(), fall: 0.9, drift: 0.7, sway: 0.8, light: true, count: 320 },
  leaves: { shape: leafShape(), fall: 1.1, drift: 0.8, sway: 1.2, light: true, count: 220 },
  snow: { shape: new THREE.IcosahedronGeometry(0.036, 1), fall: 1.5, drift: 0.5, sway: 0.7, light: true, count: 700 },
  rain: { shape: new THREE.BoxGeometry(0.011, 0.62, 0.011), fall: 19, drift: 1.6, sway: 0, opacity: 0.4, count: 800 },
  clear: { shape: petalShape(), fall: 1, drift: 0, sway: 0, count: 0 },
};

const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true });
const flakes = new THREE.InstancedMesh(kinds.petals.shape, material, MOST);
flakes.frustumCulled = false;
scene.add(flakes);
const drops = Array.from({ length: MOST }, () => ({
  x: rand(-13, 13), y: rand(0, AREA.y), z: rand(-34, 6), spin: rand(1, 4), phase: rand(0, 6), vx: 0, vy: 0, vz: 0,
}));

let kind = kinds.petals, color = '#ffffff', time = 0;

export function setWeather({ kind: name, color: tint = '#ffffff', count }) {
  kind = kinds[name];
  color = tint;
  flakes.geometry = kind.shape;
  flakes.count = Math.min(MOST, count ?? kind.count);
  material.opacity = kind.opacity ?? 1;
}

export function shadeWeather() {
  material.color.set(color).multiplyScalar(0.45 + 0.55 * Math.min(1, light.sunPower / 1.7));
}

export function kickPetals({ x, y, z }, count) {
  if (!kind.light) return;
  for (let i = 0; i < count; i++) {
    const d = drops[Math.floor(rand(0, flakes.count))];
    Object.assign(d, { x: x + rand(-0.9, 0.9), y: y + rand(0.05, 0.3), z: z + rand(-0.6, 0.6), vx: rand(-1.8, 1.8), vy: rand(1.5, 3.6), vz: rand(-1, 1.5) });
  }
}

function pushByRunner(d, runner, dt, move) {
  const dx = d.x - runner.x, dz = d.z - runner.z, dy = d.y - runner.y;
  if (Math.abs(dx) > 1.4 || dz < -1 || dz > 2.2 || dy > 2.8 || dy < -0.3) return;
  const pull = (1 - Math.abs(dx) / 1.4) * Math.min(1, move / dt / 16) * dt;
  d.vx += (Math.sign(dx) * 16 - dz * Math.sign(dx) * 11) * pull;
  d.vy += (13 - dy * 4) * pull;
  d.vz -= 14 * pull;
}

const dummy = new THREE.Object3D();
export function driftWeather(dt, move, runner) {
  if (!dt || !flakes.count) return;
  time += dt;
  const calm = Math.exp(-2.2 * dt);
  for (let i = 0; i < flakes.count; i++) {
    const d = drops[i];
    if (runner && kind.light) pushByRunner(d, runner, dt, move);
    d.vx *= calm;
    d.vy *= calm;
    d.vz *= calm;
    d.y += dt * (d.vy - kind.fall * (0.8 + d.spin * 0.12));
    d.x += dt * (d.vx + kind.drift + Math.sin(time + d.phase) * kind.sway);
    d.z += move + dt * d.vz;
    if (d.y < 0) d.y += AREA.y;
    if (d.x > 13) d.x -= AREA.x;
    if (d.z > 2.6) d.z -= AREA.z;
    dummy.position.set(d.x, d.y, d.z);
    if (kind.light) dummy.rotation.set(time * d.spin, d.phase + time, time * d.spin * 0.6);
    else dummy.rotation.set(move / dt * 0.012, 0, kind.drift / kind.fall);
    dummy.updateMatrix();
    flakes.setMatrixAt(i, dummy.matrix);
  }
  flakes.instanceMatrix.needsUpdate = true;
}
