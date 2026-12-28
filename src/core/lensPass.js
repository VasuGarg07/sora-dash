import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const shader = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader, uniforms, fragmentShader });

const streak = shader({ tDiffuse: { value: null }, stride: { value: 0 }, cut: { value: 0 } }, `
  uniform sampler2D tDiffuse;
  uniform float stride, cut;
  varying vec2 vUv;
  void main() {
    vec3 sum = vec3(0.0);
    float total = 0.0;
    for (int i = -7; i <= 7; i++) {
      float share = exp(-abs(float(i)) * 0.32);
      sum += clamp(texture2D(tDiffuse, vUv + vec2(float(i) * stride, 0.0)).rgb - cut, 0.0, 2.5) * share;
      total += share;
    }
    gl_FragColor = vec4(sum / total, 1.0);
  }`);

const mix = shader({ tDiffuse: { value: null }, tStreak: { value: null }, strength: { value: 0 } }, `
  uniform sampler2D tDiffuse, tStreak;
  uniform float strength;
  varying vec2 vUv;
  void main() {
    vec3 glare = texture2D(tStreak, vUv).rgb;
    gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb + glare * vec3(0.75, 0.9, 1.25) * strength, 1.0);
  }`);

class LensPass extends Pass {
  enabled = false;
  near = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  far = this.near.clone();
  quad = new FullScreenQuad();

  setSize(width, height) {
    for (const target of [this.near, this.far]) target.setSize(Math.ceil(width / 6), Math.ceil(height / 3));
  }

  draw(renderer, material, target) {
    this.quad.material = material;
    renderer.setRenderTarget(target);
    this.quad.render(renderer);
  }

  smear(renderer, from, to, stride, cut) {
    streak.uniforms.tDiffuse.value = from.texture;
    streak.uniforms.stride.value = stride;
    streak.uniforms.cut.value = cut;
    this.draw(renderer, streak, to);
  }

  render(renderer, writeBuffer, readBuffer) {
    this.smear(renderer, readBuffer, this.near, 0.0016, 1.25);
    this.smear(renderer, this.near, this.far, 0.011, 0);
    mix.uniforms.tDiffuse.value = readBuffer.texture;
    mix.uniforms.tStreak.value = this.far.texture;
    this.draw(renderer, mix, writeBuffer);
  }
}

export const lensPass = new LensPass();

export function setLens(strength) {
  lensPass.enabled = strength > 0.01;
  mix.uniforms.strength.value = strength;
}
