import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { renderer } from '../core/view.js';

const WIDTH = 2560, HEIGHT = 640;

const material = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    sun: { value: new THREE.Vector3(-4.4, 62, -40) }, seed: { value: Math.random() * 50 }, low: { value: 34 }, cover: { value: 0.8 },
  },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform vec3 sun;
    uniform float seed, low, cover;
    varying vec2 vUv;
    float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
        mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    float cluster(vec3 p, float spacing, float base, float size, float row) {
      float cell = floor(p.x / spacing), best = -9.0;
      for (float c = -1.0; c <= 1.0; c++) {
        float id = mod(cell + c, 560.0 / spacing);
        vec3 key = vec3(id, row, seed);
        if (hash(key + 7.0) > cover) continue;
        vec3 q = p - vec3((cell + c + 0.25 + hash(key) * 0.5) * spacing, base + hash(key + 2.0) * size * 0.9, 0.0);
        float scale = size * (0.6 + 0.6 * hash(key + 3.0));
        for (float k = 0.0; k < 7.0; k++) {
          vec3 r = vec3(hash(key + k * 3.1 + 11.0), hash(key + k * 5.7 + 23.0), hash(key + k * 7.3 + 31.0));
          float t = r.x * 2.0 - 1.0;
          vec3 middle = vec3(t * 1.7, r.y * 1.1 * (1.0 - t * t), (r.z - 0.5) * 1.1) * scale;
          best = max(best, 1.0 - length((q - middle) * vec3(1.0, 1.15, 1.0)) / (scale * (0.8 - 0.36 * abs(t))));
        }
        best = min(best, (q.y + scale * 0.28) / (scale * 0.3));
      }
      return best;
    }
    float density(vec3 p) {
      float shape = max(cluster(p, 80.0, low, 15.0, 1.0), cluster(p + vec3(31.0, 0.0, 0.0), 80.0, low + 38.0, 9.0, 2.0));
      if (shape < -0.45) return 0.0;
      float puff = noise(p * 0.22 + seed) * 0.5 + noise(p * 0.52) * 0.27 + noise(p * 1.2) * 0.15 + noise(p * 2.7) * 0.08;
      return clamp((shape + (puff - 0.52) * 1.25) * 2.6, 0.0, 1.0);
    }
    void main() {
      vec3 at = vec3(vUv.x * 560.0 - 280.0, vUv.y * 140.0 - 25.0, 18.0);
      vec3 color = vec3(0.0);
      float clear = 1.0;
      float away = length((at.xy - sun.xy) * vec2(1.0, 1.2));
      float halo = exp(-away * 0.028);
      for (int i = 0; i < 44; i++) {
        vec3 p = at - vec3(0.0, 0.0, float(i) * 0.82);
        float d = density(p);
        if (d > 0.01) {
          vec3 toSun = normalize(sun - p);
          float path = 0.0;
          for (float s = 1.0; s <= 5.0; s++) path += density(p + toSun * s * s * 0.42) * s * 0.42;
          float light = exp(-path * 0.62) * 0.78 + exp(-path * 0.16) * 0.22;
          float top = clamp((p.y - low + 4.0) / 26.0, 0.0, 1.0);
          vec3 tone = vec3(light, (1.0 - light) * (0.72 + 0.4 * top), halo * exp(-path * 0.5) * (1.0 - d * 0.5) * 1.3);
          float keep = exp(-d * 0.62);
          color += clear * (1.0 - keep) * tone;
          clear *= keep;
          if (clear < 0.02) break;
        }
      }
      gl_FragColor = vec4(color, 1.0 - clear);
    }`,
});

export function makeClouds({ low = 34, cover = 0.8 } = {}) {
  material.uniforms.low.value = low;
  material.uniforms.cover.value = cover;
  const target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  target.texture.wrapS = THREE.RepeatWrapping;
  const quad = new FullScreenQuad(material);
  renderer.setRenderTarget(target);
  quad.render(renderer);
  renderer.setRenderTarget(null);
  return target.texture;
}
