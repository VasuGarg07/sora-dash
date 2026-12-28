import * as THREE from 'three';
import { scene } from '../core/view.js';
import { rand } from '../art/random.js';
import { ROAD_HALF } from '../config.js';
import { light } from './clock.js';
import { setRain, setSnow, updateFalling } from './falling.js';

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

const mapleHalf = [[0.004, -0.14], [0.006, -0.05], [0.045, -0.07], [0.038, -0.045], [0.095, -0.036], [0.056, -0.008], [0.112, 0.042], [0.056, 0.032], [0.066, 0.084], [0.026, 0.054], [0, 0.13]];

function leafShape() {
  const left = mapleHalf.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
  const shape = new THREE.ShapeGeometry(new THREE.Shape([...mapleHalf, ...left].map(([x, y]) => new THREE.Vector2(x, y))));
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) position.setZ(i, position.getX(i) ** 2 * 3.5);
  return shape.scale(0.85, 0.85, 0.85);
}

const kinds = {
  petals: { shape: petalShape(), fall: 0.9, drift: 0.7, sway: 0.9, lands: 1.6, vary: 0.09, count: 320 },
  leaves: { shape: leafShape(), fall: 1.1, drift: 0.8, sway: 1.5, lands: 3, vary: 0.38, count: 260 },
  snow: { shape: new THREE.IcosahedronGeometry(0.024, 1), fall: 1.6, drift: 0.5, sway: 0.6, lands: 0.8, vary: 0, count: 260 },
  clear: { shape: petalShape(), fall: 1, drift: 0, sway: 0, vary: 0, count: 0 },
};

const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
const flakes = new THREE.InstancedMesh(kinds.petals.shape, material, MOST);
flakes.frustumCulled = false;
scene.add(flakes);
const drops = Array.from({ length: MOST }, () => ({
  x: rand(-13, 13), y: rand(0, AREA.y), z: rand(-34, 6), spin: rand(1, 4), phase: rand(0, 6), size: rand(0.65, 1.4), tint: rand(-1, 1), rest: 0, vx: 0, vy: 0, vz: 0,
}));

let kind = kinds.petals, color = '#ffffff', time = 0;

const shade = new THREE.Color();
function varyColors() {
  drops.forEach((d, i) => flakes.setColorAt(i, shade.setRGB(1, 1 + d.tint * kind.vary, 1 + d.tint * kind.vary * 0.6)));
  flakes.instanceColor.needsUpdate = true;
}

export function setWeather({ kind: name, color: tint = '#ffffff', count }) {
  setRain(name === 'rain' ? (count ?? 800) / 800 : 0);
  setSnow(name === 'snow' ? (count ?? 700) / 700 : 0);
  kind = kinds[name] ?? kinds.clear;
  color = tint;
  flakes.geometry = kind.shape;
  flakes.count = Math.min(MOST, name === 'snow' ? kind.count : kind.lands ? count ?? kind.count : 0);
  varyColors();
}

export function shadeWeather() {
  material.color.set(color).multiplyScalar(0.45 + 0.55 * Math.min(1, light.sunPower / 1.7));
}

export function kickPetals({ x, y, z }, count) {
  if (!flakes.count) return;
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
  if (dt) updateFalling(dt, move, material.color);
  if (!dt || !flakes.count) return;
  time += dt;
  const calm = Math.exp(-2.2 * dt);
  for (let i = 0; i < flakes.count; i++) {
    const d = drops[i];
    if (runner) pushByRunner(d, runner, dt, move);
    if (d.vy > 0.25) d.rest = 0;
    const flutter = time * d.spin * 0.8 + d.phase;
    d.z += move;
    if (d.rest > 0) {
      d.rest -= dt;
      if (d.rest <= 0) d.y = AREA.y;
    } else {
      d.vx *= calm;
      d.vy *= calm;
      d.vz *= calm;
      d.y += dt * (d.vy - kind.fall * (0.6 + d.size * 0.4) * (1 - 0.45 * Math.cos(flutter * 2)));
      d.x += dt * (d.vx + kind.drift + Math.sin(flutter) * kind.sway);
      d.z += dt * d.vz;
      if (d.y < 0.02) {
        d.y = Math.abs(d.x) < ROAD_HALF ? 0.02 : AREA.y;
        d.rest = d.y < 1 ? kind.lands * d.size : 0;
      }
    }
    if (d.x > 13) d.x -= AREA.x;
    if (d.z > 2.6) d.z -= AREA.z;
    dummy.position.set(d.x, d.y, d.z);
    dummy.scale.setScalar(d.size * (d.rest > 0 ? Math.min(1, d.rest * 3) : 1));
    if (d.rest > 0) dummy.rotation.set(-Math.PI / 2, 0, d.phase);
    else dummy.rotation.set(Math.sin(flutter) * 0.9 + 0.4, d.phase + time * 0.6, Math.cos(flutter) * 1.1);
    dummy.updateMatrix();
    flakes.setMatrixAt(i, dummy.matrix);
  }
  flakes.instanceMatrix.needsUpdate = true;
}
