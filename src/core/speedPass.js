import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export const speedPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, rush: { value: 0 }, impact: { value: 0 }, fever: { value: 0 }, time: { value: 0 }, contrast: { value: 1 }, saturation: { value: 1 }, tint: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float rush;
    uniform float impact;
    uniform float fever;
    uniform float time, contrast, saturation;
    uniform vec3 tint;
    varying vec2 vUv;
    void main() {
      vec2 away = vUv - vec2(0.5, 0.58);
      float edge = smoothstep(0.3, 0.5, abs(away.x));
      vec2 pull = away * edge * (rush * 0.026 + impact * 0.12);
      vec3 color = vec3(0.0);
      for (int i = 0; i < 8; i++) color += texture2D(tDiffuse, vUv - pull * float(i) / 7.0).rgb;
      color /= 8.0;
      vec2 split = away * edge * (rush * 0.001 + impact * 0.03);
      color.r = mix(color.r, texture2D(tDiffuse, vUv - pull * 0.5 + split).r, 0.6 * edge);
      color.b = mix(color.b, texture2D(tDiffuse, vUv - pull * 0.5 - split).b, 0.6 * edge);
      color = mix(color, vec3(0.03, 0.01, 0.1), smoothstep(0.45, 0.95, length(away)) * 0.5);
      float angle = atan(away.y, away.x);
      float rays = 0.55 + 0.45 * sin(angle * 18.0 + time * 5.0) * sin(angle * 7.0 - time * 3.0);
      vec3 aura = mix(vec3(1.0, 0.25, 0.55), vec3(1.0, 0.75, 0.2), 0.5 + 0.5 * sin(angle * 3.0 + time * 4.0));
      color = pow(max(color, 0.0) / 0.18, vec3(contrast)) * 0.18 * tint;
      color = max(mix(vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), color, saturation), 0.0);
      color += aura * rays * smoothstep(0.3, 0.75, length(away)) * fever * 0.75;
      gl_FragColor = vec4(color, 1.0);
    }`,
});

const { rush, impact, fever, time } = speedPass.uniforms;

export function updateSpeedPass(dt, amount, feverOn) {
  time.value += calm.matches ? 0 : dt;
  fever.value = THREE.MathUtils.damp(fever.value, feverOn ? 1 : 0, 6, dt);
  rush.value = THREE.MathUtils.damp(rush.value, calm.matches ? 0 : amount, 3, dt);
  impact.value = Math.max(0, impact.value - dt * 2.5);
}

export function setGrade({ contrast = 1, saturation = 1, tint = '#ffffff' } = {}) {
  const { uniforms } = speedPass;
  uniforms.contrast.value = contrast;
  uniforms.saturation.value = saturation;
  uniforms.tint.value.set(tint);
}

export function impactKick() {
  if (!calm.matches) impact.value = 1;
}
