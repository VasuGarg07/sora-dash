import * as THREE from 'three';
import { bake } from '../../art/bake.js';
import { ball, cyl, soft, group } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand } from '../../art/random.js';
import { emit } from '../../world/particles.js';
import { passTime } from './moving.js';
import { makeAurora } from './aurora.js';

const orange = on('fabric', '#d8641c'), cream = on('fabric', '#f4e4cc'), dark = on('fabric', '#2a1c1c');
const CRANES = 7;

function foxBody(g) {
  ball(g, 0.2, orange, 0, 0.5, 0.05).scale.set(0.85, 0.95, 2.1);
  ball(g, 0.15, cream, 0, 0.46, -0.32).scale.set(0.8, 1, 0.8);
  ball(g, 0.15, orange, 0, 0.74, -0.5);
  cyl(g, 0.02, 0.085, 0.22, cream, 0, 0.7, -0.68, 10).rotation.x = -Math.PI / 2;
  ball(g, 0.028, dark, 0, 0.71, -0.79);
  for (const s of [-1, 1]) {
    cyl(g, 0, 0.06, 0.16, orange, s * 0.09, 0.9, -0.46, 6);
    ball(g, 0.02, dark, s * 0.075, 0.77, -0.63);
  }
}

function foxTail(g) {
  ball(g, 0.13, orange, 0, 0, 0.26).scale.set(0.9, 0.9, 2.3);
  ball(g, 0.09, cream, 0, 0, 0.54).scale.set(0.9, 0.9, 1.5);
}

function foxLeg(g) {
  cyl(g, 0.045, 0.03, 0.4, orange, 0, -0.17, 0, 8);
  soft(g, 0.07, 0.14, 0.09, dark, 0, -0.34, -0.01, 0.03);
}

function makeFox(place) {
  const fox = group(place, 5.8, 0.2, -60), tail = bake(foxTail);
  tail.position.set(0, 0.56, 0.4);
  const legs = [[-0.09, -0.24], [0.09, -0.24], [-0.09, 0.32], [0.09, 0.32]].map(([x, z]) => {
    const leg = bake(foxLeg);
    leg.position.set(x, 0.42, z);
    return leg;
  });
  fox.add(bake(foxBody), tail, ...legs);
  fox.scale.setScalar(1.25);
  return ({ time, dt, move }) => {
    fox.position.z += move - dt * 6;
    if (fox.position.z > 9) fox.position.set(Math.sign(rand(-1, 1)) * 5.8, 0.2, -rand(90, 220));
    fox.position.y = 0.22 + Math.abs(Math.sin(time * 9)) * 0.12;
    legs.forEach((leg, i) => (leg.rotation.x = Math.sin(time * 18 + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5) * 0.75));
    tail.rotation.set(-0.2 + Math.sin(time * 9) * 0.15, Math.sin(time * 5) * 0.25, 0);
  };
}

const white = [0.95, 0.96, 1], black = [0.05, 0.05, 0.08], red = [0.85, 0.08, 0.08];
const triangles = [
  [white, 0, 0, -0.2, 0, 0, 0.22, 0.8, 0.12, 0], [white, 0, 0, 0.22, 0.8, 0.12, 0.2, 0.8, 0.12, 0], [black, 0.8, 0.12, 0, 0.8, 0.12, 0.22, 1.5, 0, 0.16],
  [white, -0.08, 0, 0.3, 0.08, 0, 0.3, 0, 0, -0.35], [black, -0.035, 0, -0.3, 0.035, 0, -0.3, 0, 0.02, -0.85], [red, -0.04, 0.03, -0.78, 0.04, 0.03, -0.78, 0, 0.03, -0.94], [black, -0.03, 0, 0.3, 0.03, 0, 0.3, 0, 0, 0.95],
];
const mirrored = triangles.slice(0, 3).map(([color, ...v]) => [color, ...v.map((n, i) => (i % 3 ? n : -n))]);

function makeCranes(place) {
  const all = [...triangles, ...mirrored], shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(all.flatMap(([, ...v]) => v), 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(all.flatMap(([color]) => [...color, ...color, ...color]), 3));
  const flock = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), CRANES), bird = new THREE.Object3D();
  flock.frustumCulled = false;
  place.add(flock);
  return ({ time, light }) => {
    flock.material.color.setScalar(0.3 + 0.7 * Math.min(1, light.sunPower / 1.7));
    const along = (time * 2.4 + 30) % 110 - 55;
    for (let i = 0; i < CRANES; i++) {
      const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      bird.position.set(along - row * 1.9, 17 + Math.sin(time * 0.6 + i) * 0.4, -46 + side * row * 1.7);
      bird.rotation.set(0, -Math.PI / 2, 0);
      bird.scale.set(1.5, 0.6 + Math.sin(time * 4.2 + i * 0.7) * 3.6, 1.5);
      bird.updateMatrix();
      flock.setMatrixAt(i, bird.matrix);
    }
    flock.instanceMatrix.needsUpdate = true;
  };
}

function dropSnow() {
  const x = Math.sign(rand(-1, 1)) * rand(7, 8.4), y = rand(3.6, 5), z = -rand(9, 34);
  for (let i = 0; i < 16; i++) emit({
    at: [x + rand(-0.5, 0.5), y + rand(-0.4, 0.3), z + rand(-0.6, 0.6)], velocity: [rand(-0.3, 0.3), rand(-0.6, 0.2), 0],
    life: rand(0.9, 1.5), size: rand(0.12, 0.45), grow: 0.35, tint: '#d8e4f6', alpha: 0.7, gravity: 6, drag: 0.6,
  });
}

function blowPowder() {
  const side = Math.sign(rand(-1, 1)), z = -rand(10, 40);
  for (let i = 0; i < 12; i++) emit({
    at: [side * rand(6.6, 8), rand(7.5, 10), z + rand(-2, 2)], velocity: [rand(1.2, 2.6), rand(-0.5, 0.4), rand(-0.4, 0.4)],
    life: rand(1.4, 2.4), size: rand(0.1, 0.5), grow: 0.6, tint: '#dce8fa', alpha: 0.32, gravity: 0.5, drag: 0.3,
  });
}

function breathe({ x, y, z }) {
  for (let i = 0; i < 3; i++) emit({
    at: [x + rand(-0.05, 0.12), y + 1.5, z - 0.3], velocity: [rand(0.1, 0.5), rand(0.2, 0.5), rand(0.6, 1.6)],
    life: rand(0.4, 0.7), size: rand(0.1, 0.18), grow: 0.7, tint: '#e8f0ff', alpha: 0.2, drag: 1.5,
  });
}

export function life(place) {
  const creatures = [makeFox(place), makeCranes(place), makeAurora(place)];
  let time = 0, dropIn = 2, breathIn = 1;
  return ({ dt, move, runner, light }) => {
    time += dt;
    passTime(dt, light);
    creatures.forEach((creature) => creature({ time, dt, move, light }));
    breathIn -= dt;
    if (breathIn < 0 && move) {
      breathIn = 1.1;
      breathe(runner);
    }
    dropIn -= dt;
    if (dropIn > 0) return;
    dropIn = rand(0.8, 2);
    dropSnow();
    blowPowder();
  };
}
