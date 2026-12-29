import * as THREE from 'three';
import { districtHere } from '../../world/track.js';
import { rand } from '../../art/random.js';
import { live, haloLight } from './living.js';

const { damp, smoothstep } = THREE.MathUtils;
const REACH = 56;
export const mist = { density: 0.01, height: 2.2, start: 16, clear: 0.9 };

const crow = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([1, -1].flatMap((s) => [
  0, 0, -0.16, s * 0.42, 0.2, -0.16, 0, 0, 0.16, s * 0.42, 0.2, -0.16, s * 0.38, 0.18, 0.14, 0, 0, 0.16, s * 0.42, 0.2, -0.16, s * 0.85, 0.02, 0.1, s * 0.38, 0.18, 0.14,
  s * 0.06, 0, -0.1, 0, 0, -0.42, 0, 0, 0.44, s * 0.13, 0, 0.42, 0, 0, 0.1, 0, 0, 0.44,
]), 3));

function flock(place) {
  const mesh = new THREE.InstancedMesh(crow, new THREE.MeshBasicMaterial({ color: '#17131a', side: THREE.DoubleSide }), 9), body = new THREE.Object3D();
  mesh.frustumCulled = false;
  place.add(mesh);
  return () => {
    const time = live.time.value;
    for (let i = 0; i < 9; i++) {
      const t = time + i * 3.7, across = (time * 0.03 + 0.3 + (i % 3) * 0.02) % 1.4;
      body.position.set(-44 + across * 88 - i * 2.1, 13 + Math.sin(t * 0.7) * 1.2 + (i % 4), -46 - (i % 5) * 4);
      body.rotation.set(0, -Math.PI / 2 - 0.2, 0);
      body.scale.set(1.5, 1.5 * (0.3 + Math.sin(t * 7) * 1.8), 1.5);
      body.updateMatrix();
      mesh.setMatrixAt(i, body.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

function skyLanterns(place) {
  const shape = new THREE.CylinderGeometry(0.62, 0.45, 1.15, 10, 1), body = new THREE.Object3D();
  const material = new THREE.ShaderMaterial({
    uniforms: live, transparent: true,
    vertexShader: 'varying float up; void main() { up = position.y / 1.15 + 0.5; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float lamps; varying float up; void main() { gl_FragColor = vec4(mix(vec3(2.0, 1.1, 0.4), vec3(1.0, 0.3, 0.07), up), smoothstep(0.55, 0.9, lamps)); }',
  });
  const mesh = new THREE.InstancedMesh(shape, material, 34);
  const spots = Array.from({ length: 34 }, () => ({ x: rand(-55, 55), y: rand(0, 44), z: rand(-130, -65), pace: rand(0.35, 0.8) }));
  mesh.frustumCulled = false;
  place.add(mesh);
  return (dry) => {
    mesh.visible = dry && live.lamps.value > 0.55;
    if (!mesh.visible) return;
    spots.forEach(({ x, y, z, pace }, i) => {
      const time = live.time.value;
      body.position.set(x + Math.sin(time * 0.2 + i) * 2, 8 + (y + time * pace) % 44, z);
      body.rotation.set(Math.sin(time * 0.6 + i) * 0.1, i, 0);
      body.updateMatrix();
      mesh.setMatrixAt(i, body.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

function fireflies(place) {
  const count = 90, geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: count }, (_, i) => [(i % 2 ? 1 : -1) * rand(3.6, 9), rand(0.3, 3.2), rand(0, REACH)]).flat(), 3));
  const uniforms = { ...live, travelled: { value: 0 }, strength: { value: 0 } };
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, travelled;
      varying float glow;
      void main() {
        float own = position.x * 7.0 + position.y * 13.0;
        vec3 at = position + vec3(sin(time * 0.7 + own), sin(time * 1.1 + own * 2.0) * 0.5, cos(time * 0.6 + own)) * 0.6;
        at.z = mod(position.z + travelled, ${REACH.toFixed(1)}) - ${(REACH - 4).toFixed(1)};
        glow = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(time * 1.8 + own * 3.0), 2.0);
        vec4 view = viewMatrix * vec4(at, 1.0);
        gl_PointSize = min(26.0, 150.0 / max(1.0, -view.z));
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float strength;
      varying float glow;
      void main() {
        float away = length(gl_PointCoord - 0.5) * 2.0;
        float light = exp(-away * away * 9.0) * 0.6 + smoothstep(0.24, 0.1, away) * 1.6;
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.3) * light * glow * strength * smoothstep(1.0, 0.7, away), 1.0);
      }`,
  }));
  points.frustumCulled = false;
  place.add(points);
  return (move, level) => {
    points.visible = level > 0.02;
    uniforms.strength.value = level;
    uniforms.travelled.value = (uniforms.travelled.value + move) % REACH;
  };
}

export function life(place) {
  const fly = flock(place), float = skyLanterns(place), shine = fireflies(place);
  return ({ dt, move, weather, light }) => {
    const raining = weather === 'rain', dim = smoothstep(light.lamps, 0.35, 0.9);
    const morning = smoothstep(light.sunPower, 1.1, 1.6) * (1 - smoothstep(light.sunPower, 1.75, 2.2)) * (1 - smoothstep(light.lamps, 0.36, 0.5));
    live.time.value = (live.time.value + dt) % 3600;
    live.lamps.value = light.lamps;
    live.day.value = 0.3 + 0.7 * Math.min(1, light.sunPower / 2);
    live.rain.value = damp(live.rain.value, raining ? 1 : 0, 3, dt);
    haloLight.color.setScalar(0.08 + 0.92 * light.lamps);
    const grove = districtHere()?.name === 'BAMBOO GROVE';
    mist.density = damp(mist.density, 0.008 + morning * 0.028 + (grove ? 0.02 : 0) + (raining ? 0.008 : 0), 1, dt);
    fly();
    float(!raining);
    shine(move, raining ? 0 : dim);
  };
}
