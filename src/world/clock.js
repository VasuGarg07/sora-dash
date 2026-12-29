import * as THREE from 'three';

const CYCLE_SECONDS = 240;

const phases = [
  {
    name: 'day',
    skyTop: '#1c62cc', skyMid: '#4f9df0', skyLow: '#a8dcfb', horizon: '#e4f4fa', fog: '#cfe2ee', tint: '#d4e4f2',
    cloudLit: '#ffffff', cloudShade: '#9dbada', cloudRim: '#fff8e8', sun: '#fff2dc', skyLight: '#cfe2ff', groundLight: '#b4aa9c',
    sunPower: 2.6, ambientPower: 0.8, skyPower: 0.5, stars: 0, sunHeight: 104, moonHeight: -40, lamps: 0.04, indoors: 0.45,
  },
  {
    name: 'evening',
    skyTop: '#2b3a94', skyMid: '#8a5cb8', skyLow: '#ff9a94', horizon: '#ffd09a', fog: '#d98f8c', tint: '#ffb4a6',
    cloudLit: '#ffc4a8', cloudShade: '#8a5fae', cloudRim: '#ffb26a', sun: '#ffd0a0', skyLight: '#c3b8ff', groundLight: '#a8809c',
    sunPower: 2.1, ambientPower: 0.55, skyPower: 0.5, stars: 0.45, sunHeight: 47, moonHeight: -40, lamps: 0.42, indoors: 0.85,
  },
  {
    name: 'night',
    skyTop: '#0b0a2c', skyMid: '#1c1752', skyLow: '#3a2468', horizon: '#5a3272', fog: '#2c2050', tint: '#4c4080',
    cloudLit: '#7264a8', cloudShade: '#2a2254', cloudRim: '#8a7ec8', sun: '#a498ff', skyLight: '#8a78e4', groundLight: '#4a2a58',
    sunPower: 0.7, ambientPower: 1, skyPower: 0.2, stars: 1, sunHeight: -40, moonHeight: 60, lamps: 1, indoors: 1,
  },
  {
    name: 'morning',
    skyTop: '#3c62bc', skyMid: '#8aa0e4', skyLow: '#ffc4ae', horizon: '#ffe8c6', fog: '#ecc6be', tint: '#eccdd0',
    cloudLit: '#ffe2d4', cloudShade: '#8f94c8', cloudRim: '#ffc896', sun: '#ffd6b4', skyLight: '#c6d0ff', groundLight: '#a4909c',
    sunPower: 1.75, ambientPower: 0.6, skyPower: 0.42, stars: 0.06, sunHeight: 47, moonHeight: -40, lamps: 0.3, indoors: 0.75,
  },
];

const keys = Object.keys(phases[0]).filter((key) => key !== 'name');
const readColors = (list) => list.map((phase) => Object.fromEntries(keys.map((key) => [key, typeof phase[key] === 'string' ? new THREE.Color(phase[key]) : phase[key]])));
const colors = readColors(phases);
const skies = new Map();
function colorsOf(sky) {
  if (!sky) return colors;
  if (!skies.has(sky)) skies.set(sky, readColors(phases.map((phase) => ({ ...phase, ...sky[phase.name] }))));
  return skies.get(sky);
}
export const light = Object.fromEntries(keys.map((key) => [key, colors[1][key]?.clone?.() ?? colors[1][key]]));

light.way = new THREE.Vector3();
light.across = 0;
light.ahead = 1;

let time = 0.24;

function moveSun() {
  const day = (time + 0.25) % 1 * 2, night = day - 1;
  if (day > 1) {
    light.ahead = 1;
    light.way.set(0.07 * Math.cos(night * Math.PI), 0.5 + 0.2 * Math.sin(night * Math.PI), -1);
  } else {
    const climb = Math.sin(day * Math.PI);
    light.ahead = 1 - climb ** 0.6;
    light.way.set(-0.07 * Math.cos(day * Math.PI) - 0.48 * Math.sin(day * Math.PI * 2), 0.5 + 1.1 * climb, -0.12 - 0.88 * light.ahead);
    light.sunHeight += 260 * climb;
  }
  light.across = 200 * 0.07 * Math.cos((day % 1) * Math.PI) * (day > 1 ? 1 : -1);
  light.way.normalize();
}

export function tickClock(dt, sky) {
  const own = colorsOf(sky);
  time = (time + dt / CYCLE_SECONDS) % 1;
  const place = time * phases.length, from = Math.floor(place);
  const blend = THREE.MathUtils.smoothstep(place - from, 0, 1);
  const a = own[from], b = own[(from + 1) % phases.length];
  for (const key of keys) {
    if (light[key].isColor) light[key].lerpColors(a[key], b[key], blend);
    else light[key] = THREE.MathUtils.lerp(a[key], b[key], blend);
  }
  moveSun();
}

export const setClock = (phase) => (time = phase);
