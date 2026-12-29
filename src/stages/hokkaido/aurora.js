import * as THREE from 'three';

export function makeAurora(place) {
  const uniforms = { time: { value: 0 }, power: { value: 0 } };
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(560, 150), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float time, power;
      varying vec2 at;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
      }
      void main() {
        vec3 sum = vec3(0.0);
        for (float i = 0.0; i < 3.0; i++) {
          float x = at.x * (0.9 + i * 0.2) + i * 71.0;
          float bend = (noise(vec2(x * 0.021 + time * 0.03, i * 9.0 + time * 0.02)) - 0.5) * 62.0 + sin(x * 0.045 + time * 0.12 + i) * 7.0;
          float up = at.y + 26.0 - i * 21.0 - bend;
          float rays = 0.35 + 0.65 * noise(vec2(x * 0.42 + bend * 0.5, time * 0.25 + i)) * (0.5 + 0.9 * noise(vec2(x * 0.09 - time * 0.12, i + 4.0)));
          float veil = smoothstep(-3.0, 3.0, up) * exp(-max(up, 0.0) / (17.0 + 9.0 * rays));
          vec3 tone = mix(vec3(0.08, 1.0, 0.5), vec3(0.42, 0.2, 0.95), smoothstep(4.0, 44.0, up));
          sum += tone * veil * rays * (0.85 - i * 0.18);
        }
        float edge = smoothstep(75.0, 45.0, at.y);
        gl_FragColor = vec4(sum * power * edge, 1.0);
      }`,
  }));
  curtain.position.set(0, 82, -198.5);
  curtain.renderOrder = -1.5;
  curtain.frustumCulled = false;
  place.add(curtain);
  return ({ time, light }) => {
    uniforms.time.value = time;
    uniforms.power.value = 0.85 * THREE.MathUtils.smoothstep(light.stars, 0.25, 0.95);
  };
}
