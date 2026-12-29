import * as THREE from 'three';
import { live } from './surfaces.js';

const { smoothstep, lerp } = THREE.MathUtils;

export const sky = {
  day: { skyTop: '#0c58c4', skyMid: '#3f97ec', skyLow: '#9ad8f6', horizon: '#dcf2ee', fog: '#8fc0b8', tint: '#c4dcdc', skyLight: '#a8ccf4', groundLight: '#5c6c38', sun: '#fff0cc', sunPower: 3.3, ambientPower: 0.5, skyPower: 0.36 },
  evening: {
    skyTop: '#2a6cb4', skyMid: '#86b4c4', skyLow: '#ffc673', horizon: '#ffe6a4', fog: '#d8a45c', tint: '#ffd49c', cloudLit: '#ffe4b4', cloudShade: '#b8867c', cloudRim: '#ffc45a',
    sun: '#ffb04e', skyLight: '#b4c4d8', groundLight: '#6c5a2c', sunPower: 3.9, ambientPower: 0.42, skyPower: 0.3, stars: 0.04, sunHeight: 34, lamps: 0.5, indoors: 0.95,
  },
  night: {
    skyTop: '#031026', skyMid: '#082c4c', skyLow: '#125468', horizon: '#2f8a8c', fog: '#164c5a', tint: '#3c7c8a', cloudLit: '#5c9cb4', cloudShade: '#123048', cloudRim: '#84ccd4',
    sun: '#8cc8ff', skyLight: '#5ca4d0', groundLight: '#1c4c48', sunPower: 1.45, ambientPower: 0.98, skyPower: 0.21,
  },
  morning: {
    skyTop: '#3c80c8', skyMid: '#94c8e0', skyLow: '#ffe2b0', horizon: '#fff2d0', fog: '#c8d4b8', tint: '#dce4d0', cloudLit: '#fff0dc', cloudShade: '#94a8bc', cloudRim: '#ffdc9c',
    sun: '#ffdc9c', skyLight: '#b8d4e4', groundLight: '#5c6c40', sunPower: 2.8, ambientPower: 0.45, skyPower: 0.32,
  },
};

let usual;
export function lowerSun(scene, light) {
  const sun = scene.children.find(({ isDirectionalLight }) => isDirectionalLight);
  const low = light.sunHeight > 0 ? 1 - smoothstep(light.sunHeight, 45, 100) : 0.25;
  usual ??= sun.position.clone();
  sun.position.set(lerp(-14, -27, low), lerp(28, 13.5, low), lerp(-26, -36, low));
  queueMicrotask(() => sun.position.copy(usual));
  live.sunWay.value.set(-4.4, Math.max(light.sunHeight, light.moonHeight) - 5, -200).normalize();
  live.sunGlow.value.copy(light.sun).multiplyScalar(light.sunPower * (light.sunHeight > 0 ? lerp(0.12, 0.3, low) : 0.2));
  live.lamps.value = light.lamps;
  live.pollen.value = low * smoothstep(light.sunPower, 1.4, 2.6);
}
