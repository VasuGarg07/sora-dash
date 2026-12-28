import * as THREE from 'three';
import { scene } from '../core/view.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { dimRooms } from '../art/surfaces.js';
import { showSky } from './sky.js';
import { tickClock, light } from './clock.js';
import { dimLamps } from '../art/shapes.js';
import { rand } from '../art/random.js';

scene.fog = new THREE.Fog('#000000', 40, 150);
scene.background = new THREE.Color();
const sun = new THREE.DirectionalLight();
sun.position.set(-10, 28, 4);
sun.target.position.set(0, 0, -20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
const ambient = new THREE.HemisphereLight();
scene.add(sun, sun.target, ambient);

export const lightingReady = new HDRLoader().loadAsync(`${import.meta.env.BASE_URL}sky/highway_bridge_sunset.hdr`).then((sky) => {
  sky.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = sky;
});


function petalShape() {
  const outline = new THREE.Shape();
  outline.moveTo(0, -0.085);
  outline.bezierCurveTo(0.075, -0.05, 0.075, 0.05, 0.022, 0.085);
  outline.lineTo(0, 0.062);
  outline.lineTo(-0.022, 0.085);
  outline.bezierCurveTo(-0.075, 0.05, -0.075, -0.05, 0, -0.085);
  const shape = new THREE.ShapeGeometry(outline, 7), { position } = shape.attributes;
  for (let i = 0; i < position.count; i++) position.setZ(i, position.getX(i) ** 2 * 7);
  return shape;
}

const COUNT = 320, AREA = { x: 26, y: 11, z: 40 };
const petals = new THREE.InstancedMesh(
  petalShape(),
  new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), COUNT);
petals.frustumCulled = false;
scene.add(petals);
const drops = Array.from({ length: COUNT }, () => ({
  x: rand(-13, 13), y: rand(0, AREA.y), z: rand(-34, 6), spin: rand(1, 4), phase: rand(0, 6), vx: 0, vy: 0, vz: 0,
}));

let time = 0;

export function lightWorld(stage, dt) {
  tickClock(dt);
  showSky(stage, dt);
  scene.fog.color.copy(light.fog);
  scene.background.copy(light.skyTop);
  sun.color.copy(light.sun);
  ambient.color.copy(light.skyLight);
  ambient.groundColor.copy(light.groundLight);
  scene.environmentIntensity = light.skyPower;
  sun.intensity = light.sunPower;
  ambient.intensity = light.ambientPower;
  petals.material.color.set(stage.petal).multiplyScalar(0.45 + 0.55 * Math.min(1, light.sunPower / 1.7));
  dimLamps(light.lamps);
  dimRooms(light.indoors);
}

const dummy = new THREE.Object3D();
export function kickPetals({ x, y, z }, count) {
  for (let i = 0; i < count; i++) {
    const d = drops[Math.floor(rand(0, COUNT))];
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

export function driftPetals(dt, move, runner) {
  if (!dt) return;
  time += dt;
  const calm = Math.exp(-2.2 * dt);
  drops.forEach((d, i) => {
    if (runner) pushByRunner(d, runner, dt, move);
    d.vx *= calm;
    d.vy *= calm;
    d.vz *= calm;
    d.y += dt * (d.vy - 0.9);
    d.x += dt * (d.vx + 0.7 + Math.sin(time + d.phase) * 0.8);
    d.z += move + dt * d.vz;
    if (d.y < 0) d.y += AREA.y;
    if (d.x > 13) d.x -= AREA.x;
    if (d.z > 2.6) d.z -= AREA.z;
    dummy.position.set(d.x, d.y, d.z);
    dummy.rotation.set(time * d.spin, d.phase + time, time * d.spin * 0.6);
    dummy.updateMatrix();
    petals.setMatrixAt(i, dummy.matrix);
  });
  petals.instanceMatrix.needsUpdate = true;
}
