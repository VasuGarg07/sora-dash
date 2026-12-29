import * as THREE from 'three';
import { scene } from '../core/view.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { dimRooms } from '../art/surfaces.js';
import { showSky } from './sky.js';
import { tickClock, light } from './clock.js';
import { dimLamps } from '../art/shapes.js';
import { setMist } from '../core/roadReflections.js';
import { setGrade } from '../core/speedPass.js';
import { setLens } from '../core/lensPass.js';
import { shadeWeather } from './weather.js';

scene.fog = new THREE.Fog('#000000', 40, 150);
scene.background = new THREE.Color();
const sun = new THREE.DirectionalLight();
sun.target.position.set(0, 0, -20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
const ambient = new THREE.HemisphereLight();
const fill = new THREE.DirectionalLight();
fill.position.set(-0.4, 0.9, 1);
scene.add(sun, sun.target, ambient, fill);

export const lightingReady = new HDRLoader().loadAsync(`${import.meta.env.BASE_URL}sky/highway_bridge_sunset.hdr`).then((sky) => {
  sky.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = sky;
});


let mood = {};
const grey = new THREE.Color(), GREYED = ['skyTop', 'skyMid', 'skyLow', 'horizon', 'cloudLit', 'cloudShade', 'cloudRim', 'fog', 'tint', 'sun'];

function applyMood() {
  const { overcast = 0, sun: sunny = 1, ambient: soft = 1, sky = 1, lamps = 0, fog, fogAmount = 0.5, fogNear = 40, fogFar = 150 } = mood;
  for (const key of GREYED) {
    const { r, g, b } = light[key], level = r * 0.3 + g * 0.55 + b * 0.15;
    light[key].lerp(grey.setRGB(level * 0.86, level * 0.95, level * 1.08), overcast);
  }
  if (fog) light.fog.lerp(grey.set(fog).multiplyScalar(Math.min(1, 0.15 + light.sunPower / 2.2)), fogAmount);
  light.sunPower *= sunny;
  light.ambientPower *= soft;
  light.skyPower *= sky;
  light.stars *= 1 - overcast;
  light.lamps = Math.max(light.lamps, lamps);
  light.indoors = Math.max(light.indoors, lamps);
  if (overcast > 0.6) light.sunHeight = light.moonHeight = -40;
  scene.fog.near = fogNear;
  scene.fog.far = fogFar;
}

export function setMood(next = {}) {
  mood = next;
}

export function lightWorld(stage, dt) {
  tickClock(dt, stage.sky);
  applyMood();
  setMist(light.fog, dt, mood.mist);
  setGrade(mood.grade);
  setLens((mood.lens ?? 0) * light.lamps);
  showSky(stage, dt);
  scene.fog.color.copy(light.fog);
  scene.background.copy(light.skyTop);
  sun.color.copy(light.sun);
  ambient.color.copy(light.skyLight);
  ambient.groundColor.copy(light.groundLight);
  scene.environmentIntensity = light.skyPower;
  sun.intensity = light.sunPower * Math.min(1, 0.76 / light.way.y);
  sun.position.copy(sun.target.position).addScaledVector(light.way, 40);
  fill.color.copy(light.sun).lerp(light.skyLight, 0.5);
  fill.intensity = light.sunPower * 0.4 * light.ahead;
  ambient.intensity = light.ambientPower;
  shadeWeather();
  dimLamps(light.lamps);
  dimRooms(light.indoors);
}

