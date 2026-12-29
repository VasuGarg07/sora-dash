import * as THREE from 'three';
import { bake } from '../../art/bake.js';
import { add, cyl } from '../../art/shapes.js';
import { on } from '../../art/surfaces.js';
import { rand, pick } from '../../art/random.js';
import { sabani } from './beach.js';
import { timber } from './materials.js';
import { blow } from './wind.js';
import { pourSea } from './water.js';
import { scatterSparks } from './sparks.js';

const GULLS = 14, RANGE = 170;

function sailboat(p) {
  sabani(p, 0, 0, 0, 0);
  cyl(p, 0.05, 0.06, 4.4, timber('#c89058'), 0, 2.1, 0.3, 8);
  const sail = new THREE.PlaneGeometry(2.5, 3.2, 6, 6).rotateY(Math.PI / 2), { position } = sail.attributes;
  for (let i = 0; i < position.count; i++) position.setX(i, 0.35 * Math.cos(position.getZ(i) * 1.2));
  sail.computeVertexNormals();
  add(p, sail, on('fabric', pick(['#e8502c', '#f0b030', '#e84c78'])), 0, 2.6, -0.5);
}

const wings = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([
  0, 0, -0.22, 0, 0, 0.2, 0.55, 0.2, -0.08, 0, 0, 0.2, 0.6, 0.2, 0.1, 0.55, 0.2, -0.08, 0.55, 0.2, -0.08, 0.6, 0.2, 0.1, 1.15, 0.05, 0.16,
  0, 0, 0.2, 0, 0, -0.22, -0.55, 0.2, -0.08, -0.6, 0.2, 0.1, 0, 0, 0.2, -0.55, 0.2, -0.08, -0.6, 0.2, 0.1, -0.55, 0.2, -0.08, -1.15, 0.05, 0.16,
  -0.09, 0, 0, 0, 0, -0.5, 0.09, 0, 0, -0.09, 0, 0, 0.09, 0, 0, 0, 0, 0.45], 3));

export function life(mist) {
  return (place) => {
    const boats = Array.from({ length: 5 }, (_, i) => {
      const boat = bake(sailboat);
      boat.position.set(rand(38, 66), 0, -i * RANGE / 5);
      place.add(boat);
      return boat;
    });
    const gulls = new THREE.InstancedMesh(wings, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), GULLS);
    gulls.frustumCulled = false;
    place.add(gulls);
    const flock = Array.from({ length: GULLS }, (_, i) => ({ x: rand(9, 24), y: rand(6, 12), z: -rand(18, 75), wide: rand(3, 8), phase: i * 1.7, pace: rand(0.35, 0.6) }));
    const moving = [pourSea(place), scatterSparks(place)];
    const bird = new THREE.Object3D();
    let time = 0;
    return (now) => {
      const { dt, move, light } = now;
      moving.forEach((update) => update(now));
      time += dt;
      blow(dt);
      mist.density = 0.016 * THREE.MathUtils.smoothstep(light.lamps, 0.1, 0.35);
      boats.forEach((boat, i) => {
        boat.position.z += move + dt * (0.7 + i * 0.15);
        if (boat.position.z > 12) boat.position.z -= RANGE;
        boat.position.y = Math.sin(time * 1.1 + i * 2) * 0.22;
        boat.rotation.set(Math.sin(time * 1.3 + i) * 0.05, 0, Math.sin(time * 0.9 + i * 3) * 0.09);
      });
      gulls.material.color.set('#f4f6fa').multiplyScalar(0.3 + 0.7 * Math.min(1, light.sunPower / 2));
      flock.forEach((gull, i) => {
        const turn = time * gull.pace + gull.phase;
        bird.position.set(gull.x + Math.cos(turn) * gull.wide, gull.y + Math.sin(turn * 1.7) * 0.8, gull.z + Math.sin(turn) * gull.wide);
        bird.rotation.set(0, -turn + Math.PI, 0.35);
        bird.scale.set(1, 0.4 + Math.sin(time * 7 + gull.phase) * (Math.sin(turn * 2) > -0.2 ? 1.5 : 0.2), 1);
        bird.updateMatrix();
        gulls.setMatrixAt(i, bird.matrix);
      });
      gulls.instanceMatrix.needsUpdate = true;
    };
  };
}
