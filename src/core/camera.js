import * as THREE from 'three';

const { damp, smoothstep, lerp } = THREE.MathUtils;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SWOOP_SECONDS = 1.1;
export const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);

const menuEye = new THREE.Vector3(-0.5, 1.5, 3.9), menuLook = new THREE.Vector3(0, 1.35, 0);
const eye = new THREE.Vector3(), look = new THREE.Vector3();
let baseFov = 60, swoop = 0, shake = 0, roll = 0, zoom = 0;

export function frameCamera(aspect) {
  camera.aspect = aspect;
  baseFov = aspect < 1 ? 78 : 60;
  camera.fov = baseFov;
  camera.updateProjectionMatrix();
}

export function shakeCamera(amount) {
  if (!calm.matches) shake = Math.max(shake, amount);
}

export function showMenuCamera() {
  swoop = shake = roll = zoom = 0;
  if (camera.fov !== baseFov) frameCamera(camera.aspect);
  camera.position.copy(menuEye);
  camera.lookAt(menuLook);
}

export function followPlayer(position, lean, rush, dt) {
  swoop = Math.min(1, swoop + dt / SWOOP_SECONDS);
  const k = smoothstep(swoop, 0, 1);
  const thrill = calm.matches ? 0 : 1;
  shake = damp(shake, 0, 7, dt);
  roll = damp(roll, lean * 0.022 * thrill, 10, dt);
  zoom = damp(zoom, rush * 16 * thrill, 3, dt);

  eye.set(position.x * 0.65, 3.7 - rush * 0.5 + position.y * 0.3, 5.6 - rush * 0.7);
  look.set(position.x * 0.65, 1.7 + position.y * 0.2, -7);
  camera.position.lerpVectors(menuEye, eye, k);
  camera.position.x += Math.sin(k * Math.PI) * 2.2;
  look.lerpVectors(menuLook, look, k);
  camera.position.x += (Math.random() - 0.5) * shake;
  camera.position.y += (Math.random() - 0.5) * shake;
  camera.lookAt(look);
  camera.rotateZ(roll);
  camera.fov = lerp(baseFov, baseFov + zoom, k);
  camera.updateProjectionMatrix();
}
