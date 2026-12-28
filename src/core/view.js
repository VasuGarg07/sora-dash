import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { camera, frameCamera } from './camera.js';
import { roadReflections } from './roadReflections.js';
import { lensPass } from './lensPass.js';
import { speedPass } from './speedPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
document.body.prepend(renderer.domElement);

export const scene = new THREE.Scene();

const target = new THREE.WebGLRenderTarget(1, 1, {
  type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1),
});
const composer = new EffectComposer(renderer, target);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(roadReflections);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.5, 1.15));
composer.addPass(lensPass);
composer.addPass(speedPass);
composer.addPass(new OutputPass());

const PIXEL_BUDGET = 2_600_000;
const sharpness = () => Math.min(2, Math.max(1, Math.sqrt(PIXEL_BUDGET / (innerWidth * innerHeight))));

function resize() {
  renderer.setPixelRatio(sharpness());
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(innerWidth, innerHeight);
  frameCamera(innerWidth / innerHeight);
}
addEventListener('resize', resize);
resize();

const projected = new THREE.Vector3();
export function toScreen(x, y, z) {
  camera.updateMatrixWorld();
  projected.set(x, y, z).project(camera);
  return { x: (projected.x + 1) * innerWidth / 2, y: (1 - projected.y) * innerHeight / 2 };
}

export const render = () => composer.render();

export function startLoop(onFrame) {
  const timer = new THREE.Timer();
  renderer.setAnimationLoop((now) => {
    timer.update(now);
    onFrame(Math.min(timer.getDelta(), 0.04));
  });
}
