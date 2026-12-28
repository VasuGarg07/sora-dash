import * as THREE from 'three';
import { scene } from '../core/view.js';
import { camera } from '../core/camera.js';

const MAX = 700;
const live = [];
const position = new Float32Array(MAX * 3), look = new Float32Array(MAX * 4), shape = new Float32Array(MAX * 2);
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage));
geometry.setAttribute('look', new THREE.BufferAttribute(look, 4).setUsage(THREE.DynamicDrawUsage));
geometry.setAttribute('shape', new THREE.BufferAttribute(shape, 2).setUsage(THREE.DynamicDrawUsage));

const material = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  uniforms: { scale: { value: 1 } },
  vertexShader: `
    attribute vec4 look;
    attribute vec2 shape;
    uniform float scale;
    varying vec4 vLook;
    varying float vGlow;
    void main() {
      vLook = look;
      vGlow = shape.y;
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = shape.x * scale / max(0.4, -view.z);
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    varying vec4 vLook;
    varying float vGlow;
    void main() {
      float soft = 1.0 - smoothstep(vGlow * 0.12, 0.5, length(gl_PointCoord - 0.5));
      float alpha = vLook.a * soft * soft;
      gl_FragColor = vec4(vLook.rgb * alpha, alpha * (1.0 - vGlow));
    }`,
});
const cloud = new THREE.Points(geometry, material);
cloud.frustumCulled = false;
scene.add(cloud);

const color = new THREE.Color();
export function emit({ at, velocity = [0, 0, 0], life = 1, size = 0.2, grow = 0, tint = '#ffffff', strength = 1, alpha = 1, glow = 0, gravity = 0, drag = 0 }) {
  if (live.length >= MAX) return;
  color.set(tint).multiplyScalar(strength);
  live.push({ x: at[0], y: at[1], z: at[2], vx: velocity[0], vy: velocity[1], vz: velocity[2], age: 0, life, size, grow, r: color.r, g: color.g, b: color.b, alpha, glow, gravity, drag });
}

const buffer = new THREE.Vector2();
export function updateParticles(dt, move, renderer) {
  let kept = 0;
  for (const p of live) {
    p.age += dt;
    if (p.age >= p.life || p.z > 7) continue;
    const slow = Math.exp(-p.drag * dt);
    p.vx *= slow;
    p.vz *= slow;
    p.vy = p.vy * slow - p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt + move;
    if (p.y < 0.03 && p.vy < 0) {
      p.y = 0.03;
      p.vy *= -0.35;
    }
    const k = p.age / p.life, i = kept;
    position.set([p.x, p.y, p.z], i * 3);
    look.set([p.r, p.g, p.b, p.alpha * Math.min(1, k * 8) * (1 - k)], i * 4);
    shape.set([p.size + p.grow * p.age, p.glow], i * 2);
    live[kept++] = p;
  }
  live.length = kept;
  geometry.setDrawRange(0, kept);
  for (const name of ['position', 'look', 'shape']) geometry.attributes[name].needsUpdate = true;
  material.uniforms.scale.value = renderer.getDrawingBufferSize(buffer).y * camera.projectionMatrix.elements[5] / 2;
}
