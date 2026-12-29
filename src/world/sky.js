import * as THREE from 'three';
import { scene } from '../core/view.js';
import { paint } from '../art/canvas.js';
import { flat } from '../art/surfaces.js';
import { makeClouds } from './clouds.js';
import { light } from './clock.js';

const WIDTH = 560, TOP = 260, PAINTED = 140, BASE = -25;
const vertexShader = `
  varying vec2 at;
  void main() {
    at = vec2(position.x, position.y + ${(TOP / 2 + BASE).toFixed(1)});
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const live = Object.fromEntries(['skyTop', 'skyMid', 'skyLow', 'horizon', 'cloudLit', 'cloudShade', 'cloudRim'].map((key) => [key, { value: light[key] }]));
const heights = { stars: { value: 0 }, across: { value: 0 }, sunHeight: { value: 0 }, moonHeight: { value: 0 }, sun: { value: light.sun } };

const backdrop = new THREE.ShaderMaterial({
  depthWrite: false, transparent: true, vertexShader, uniforms: { ...live, ...heights },
  fragmentShader: `
    uniform vec3 skyTop, skyMid, skyLow, horizon, sun;
    uniform float stars, across, sunHeight, moonHeight;
    varying vec2 at;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      float h = at.y - 4.6;
      vec3 color = mix(horizon, skyLow, smoothstep(0.0, 20.0, h));
      color = mix(color, skyMid, smoothstep(14.0, 52.0, h));
      color = mix(color, skyTop, smoothstep(44.0, 118.0, h));
      vec2 cell = floor(at / 1.9), inside = fract(at / 1.9) - 0.5;
      float twinkle = hash(cell);
      vec2 nudge = vec2(hash(cell + 3.0), hash(cell + 7.0)) - 0.5;
      color += vec3(0.9, 0.92, 1.0) * stars * step(0.93, twinkle) * smoothstep(0.075, 0.0, length(inside - nudge * 0.7)) * smoothstep(20.0, 60.0, h);
      float away = length(at - vec2(across, sunHeight));
      color += sun * (exp(-away * 0.075) * 0.42 + exp(-away * 0.022) * 0.14) * smoothstep(-30.0, 10.0, sunHeight);
      color = mix(color, vec3(1.0, 0.97, 0.86), smoothstep(9.0, 8.4, away));
      float moon = length(at - vec2(across, moonHeight));
      color += vec3(0.5, 0.52, 0.8) * exp(-moon * 0.09) * 0.32 * smoothstep(-20.0, 20.0, moonHeight);
      float craters = 0.86 + 0.14 * smoothstep(0.35, 0.65, hash(floor(at * 0.9)) * 0.3 + 0.5 * sin(at.x * 0.9) * sin(at.y * 1.1) + 0.45);
      color = mix(color, vec3(0.86, 0.87, 0.98) * craters, smoothstep(7.2, 6.7, moon));
      gl_FragColor = vec4(color, 1.0);
    }`,
});

const cloudLayer = new THREE.ShaderMaterial({
  depthWrite: false, transparent: true, premultipliedAlpha: true, vertexShader,
  uniforms: { ...live, tClouds: { value: null }, drift: { value: 0 } },
  fragmentShader: `
    uniform sampler2D tClouds;
    uniform vec3 cloudLit, cloudShade, cloudRim;
    uniform float drift;
    varying vec2 at;
    void main() {
      vec2 uv = vec2(at.x / ${WIDTH.toFixed(1)} + 0.5 + drift, (at.y - ${BASE.toFixed(1)}) / ${PAINTED.toFixed(1)});
      vec4 cloud = texture2D(tClouds, uv);
      if (uv.y > 0.99) cloud = vec4(0.0);
      gl_FragColor = vec4(cloudLit * cloud.r + cloudShade * cloud.g + cloudRim * cloud.b, cloud.a);
    }`,
});

function layer(material, z, order) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, TOP), material);
  mesh.position.set(0, TOP / 2 + BASE, z);
  mesh.renderOrder = order;
  scene.add(mesh);
  return mesh;
}
layer(backdrop, -200, -3);
layer(cloudLayer, -199, -2);

const horizons = new Map(), clouds = new Map();
function horizonOf(stage) {
  const mesh = layer(flat(paint(2800, 700, stage.paintHorizon), { fog: false, depthWrite: false, transparent: true }), -198, -1);
  const { uv } = mesh.geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * TOP / PAINTED);
  return mesh;
}

export function showSky(stage, dt) {
  if (!clouds.has(stage)) clouds.set(stage, makeClouds(stage.clouds));
  cloudLayer.uniforms.tClouds.value = clouds.get(stage);
  if (!horizons.has(stage)) horizons.set(stage, horizonOf(stage));
  for (const [owner, mesh] of horizons) {
    mesh.visible = owner === stage;
    mesh.material.color.copy(light.tint);
  }
  cloudLayer.uniforms.drift.value -= dt * 0.0011;
  for (const key of ['stars', 'across', 'sunHeight', 'moonHeight']) heights[key].value = light[key];
}
