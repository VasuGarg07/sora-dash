import * as THREE from 'three';
import { rand, pick } from '../../art/random.js';
import { live } from './surfaces.js';
import { lowerSun } from './daylight.js';

const { smoothstep } = THREE.MathUtils;
const REACH = 62;

function triangles(list) {
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3));
}
const mirrored = (list) => [...list, ...list.map(([x, y, z]) => [-x, y, z])];

const fan = (root, rim) => rim.slice(1).flatMap((point, i) => [root, rim[i], point]);
const butterfly = triangles(mirrored([
  ...fan([0, 0, 0], [[0.03, 0.01, -0.09], [0.1, 0.04, -0.15], [0.155, 0.06, -0.15], [0.17, 0.07, -0.11], [0.15, 0.06, -0.05], [0.1, 0.04, 0]]),
  ...fan([0, 0, 0], [[0.1, 0.04, 0], [0.13, 0.05, 0.04], [0.12, 0.05, 0.09], [0.08, 0.03, 0.12], [0.03, 0.01, 0.09]]),
]));
const dragonfly = triangles([...mirrored([
  [0, 0, -0.06], [0.3, 0.03, -0.12], [0.3, 0.03, -0.06], [0, 0, -0.02], [0.28, 0.03, 0.02], [0.27, 0.03, 0.08],
]), [-0.022, 0, -0.14], [0.022, 0, -0.14], [0, 0, 0.34], [0, 0.03, -0.14], [0, -0.02, -0.14], [0, 0, 0.34]]);
const egret = triangles([...mirrored([
  [0, 0, -0.2], [0.75, 0.22, -0.16], [0, 0, 0.2], [0.75, 0.22, -0.16], [0.7, 0.2, 0.14], [0, 0, 0.2], [0.75, 0.22, -0.16], [1.35, 0.05, 0.12], [0.7, 0.2, 0.14],
]), [-0.07, 0, -0.1], [0.07, 0, -0.1], [0, 0, 0.75], [-0.07, 0, -0.1], [0, 0.03, -0.75], [0.07, 0, -0.1]]);

function swarm(place, geometry, count, tones, home) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), count);
  mesh.frustumCulled = false;
  const members = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, new THREE.Color(pick(tones)));
    return { ...home(i), phase: rand(0, 60) };
  });
  place.add(mesh);
  return { mesh, members };
}

export const life = (mist) => (place) => {
  const side = () => pick([-1, 1]);
  const butterflies = swarm(place, butterfly, 9, ['#ffffff', '#ffd83c', '#ff8a2c', '#6cb8ff', '#ff9cc8'], () => ({ x: side() * rand(4.6, 8.5), y: rand(0.8, 1.8), z: -rand(0, REACH) }));
  const dragonflies = swarm(place, dragonfly, 10, ['#e0341c', '#f07a1c', '#2c9cc0'], () => ({ x: side() * rand(4.4, 10), y: rand(1.4, 2.8), z: -rand(0, REACH) }));
  const egrets = swarm(place, egret, 9, ['#ffffff'], (i) => ({ row: i - 4 }));
  const body = new THREE.Object3D();
  let time = 0;

  function show({ mesh, members }, dayLeft, pose) {
    mesh.visible = dayLeft > 0.02;
    mesh.material.color.setScalar(live.day.value);
    if (!mesh.visible) return;
    members.forEach((member, i) => {
      pose(member, time + member.phase);
      body.updateMatrix();
      mesh.setMatrixAt(i, body.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function carry(member, move) {
    member.z += move;
    if (member.z > 5) member.z -= REACH;
  }

  return ({ dt, move, light, weather }) => {
    time += dt;
    live.time.value = time;
    live.night.value = light.stars;
    live.day.value = 0.28 + 0.72 * Math.min(1, light.sunPower / 2);
    lowerSun(place.parent, light);
    const sunLow = 1 - smoothstep(light.sunHeight, 50, 95), dawn = smoothstep(light.lamps, 0.06, 0.28) * (1 - smoothstep(light.lamps, 0.32, 0.45));
    mist.density = 0.006 + 0.014 * sunLow + 0.035 * dawn;
    const out = weather === 'rain' ? 0 : 1 - smoothstep(light.stars, 0.5, 0.8);

    show(butterflies, out, (one, t) => {
      carry(one, move);
      body.position.set(one.x + Math.sin(t * 0.9) * 0.9, one.y + Math.sin(t * 2.3) * 0.35, one.z + Math.cos(t * 0.7) * 0.9);
      body.rotation.set(0.35, Math.sin(t * 0.6) * 2.5, 0);
      body.scale.set(out * (0.55 + 0.45 * Math.abs(Math.cos(t * 13))), out * Math.sin(t * 13) * 3, out);
    });
    show(dragonflies, out, (one, t) => {
      carry(one, move);
      const leg = Math.floor(t * 0.7), glide = smoothstep(t * 0.7 % 1, 0.35, 0.75);
      const spot = (n) => Math.sin(n * 12.9) * 1.7, across = THREE.MathUtils.lerp(spot(leg), spot(leg + 1), glide);
      body.position.set(one.x + across, one.y + Math.sin(t * 3) * 0.06 + across * 0.12, one.z + THREE.MathUtils.lerp(spot(leg + 5), spot(leg + 6), glide) * 1.4);
      body.rotation.set(0, Math.atan2(spot(leg) - spot(leg + 1), (spot(leg + 5) - spot(leg + 6)) * 1.4), 0);
      body.scale.set(0.8 * out, 0.8 * out * (1 + Math.sin(t * 90) * 1.5), 0.8 * out);
    });
    show(egrets, out, ({ row }, t) => {
      const flight = (time * 0.035 + 0.35) % 1.3;
      body.position.set(-58 + flight * 116 - Math.abs(row) * 1.7, 15 + Math.sin(time * 0.5 + row) * 0.4, -62 + row * 2.4);
      body.rotation.set(0, -Math.PI / 2, 0);
      body.scale.set(1.3, 1.3 * (0.3 + Math.sin(t * 5) * 1.6), 1.3);
    });
  };
};
