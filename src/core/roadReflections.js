import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { camera } from './camera.js';
import { ROAD_HALF } from '../config.js';

const material = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, wet: { value: 0 }, travelled: { value: 0 }, halfWidth: { value: ROAD_HALF },
    mist: { value: new THREE.Vector4() }, mistColor: { value: new THREE.Color() }, rain: { value: 0 }, rainTime: { value: 0 }, time: { value: 0 },
    project: { value: new THREE.Matrix4() }, unproject: { value: new THREE.Matrix4() },
    toWorld: { value: new THREE.Matrix4() }, toView: { value: new THREE.Matrix4() },
  },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse, tDepth;
    uniform float wet, travelled, halfWidth, time, rain, rainTime;
    uniform vec4 mist;
    uniform vec3 mistColor;
    uniform mat4 project, unproject, toWorld, toView;
    varying vec2 vUv;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    vec3 viewAt(vec2 uv) {
      vec4 p = unproject * vec4(vec3(uv, texture2D(tDepth, uv).x) * 2.0 - 1.0, 1.0);
      return p.xyz / p.w;
    }
    vec2 toScreen(vec3 p) {
      vec4 c = project * vec4(p, 1.0);
      return c.xy / c.w * 0.5 + 0.5;
    }

    vec3 rings(vec2 p, float size, float salt) {
      vec2 cell = floor(p / size), inside = fract(p / size) - 0.5;
      float beat = rainTime * 1.35 + hash(cell + salt) * 9.0, age = fract(beat);
      vec2 middle = (vec2(hash(cell + floor(beat) + salt), hash(cell - floor(beat) + salt)) - 0.5) * 0.4;
      vec2 away = inside - middle;
      float far = length(away), edge = far - age * 0.3;
      float wave = sin(edge * 70.0) * exp(-abs(edge) * 26.0) * (1.0 - age) * (1.0 - age);
      return vec3(away / max(far, 0.01), 1.0) * wave * step(hash(cell + salt + 5.0), 0.35 + rain * 0.5);
    }

    vec3 reflectRoad(vec3 base) {
      if (wet < 0.01 || texture2D(tDepth, vUv).x >= 1.0) return base;
      vec3 from = viewAt(vUv);
      vec3 world = (toWorld * vec4(from, 1.0)).xyz;
      float road = step(abs(world.x), halfWidth) * (1.0 - smoothstep(0.02, 0.05, abs(world.y))) * smoothstep(60.0, 25.0, -from.z);
      if (road < 0.01) return base;

      vec2 ground = vec2(world.x, world.z - travelled);
      float damp = noise(ground * vec2(0.75, 0.32)) * 0.65 + noise(ground * vec2(2.1, 1.1)) * 0.35;
      float puddle = smoothstep(0.5, 0.6, damp);
      vec2 ripple = (vec2(noise(ground * 9.0), noise(ground * 9.0 + 40.0)) - 0.5) * mix(0.05, 0.008, puddle);
      if (rain > 0.0) {
        float near = smoothstep(24.0, 6.0, -from.z) * road;
        vec3 ring = (rings(ground, 0.42, 1.0) + rings(ground + 0.21, 0.31, 9.0)) * near;
        ripple += ring.xy * mix(0.05, 0.16, puddle);
        base *= 1.0 + ring.z * mix(0.35, 0.8, puddle);
        base += vec3(0.5, 0.56, 0.68) * max(ring.z, 0.0) * 0.3 * wet;
      }
      vec3 up = normalize(mat3(toView) * normalize(vec3(ripple.x, 1.0, ripple.y)));
      vec3 sight = normalize(from), ray = reflect(sight, up);

      float reach = 0.12, last = 0.0;
      vec2 hit = vec2(-1.0);
      for (int i = 0; i < 26; i++) {
        vec3 p = from + ray * reach;
        vec2 uv = toScreen(p);
        if (p.z > -0.1 || uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0) break;
        float gap = viewAt(uv).z - p.z;
        if (gap > 0.0 && gap < 0.35 + reach * 0.22) {
          float near = last, far = reach;
          for (int j = 0; j < 5; j++) {
            float middle = (near + far) * 0.5;
            vec3 q = from + ray * middle;
            if (viewAt(toScreen(q)).z > q.z) far = middle; else near = middle;
          }
          hit = toScreen(from + ray * far);
          break;
        }
        last = reach;
        reach *= 1.26;
      }
      if (hit.x < 0.0) return base;

      float spread = mix(0.012, 0.0015, puddle);
      vec3 seen = vec3(0.0);
      for (int i = -2; i <= 2; i++) seen += texture2D(tDiffuse, hit + vec2(0.0, float(i) * spread)).rgb;
      seen = min(seen / 5.0, vec3(3.0));
      float graze = 0.3 + 0.7 * pow(1.0 - max(0.0, dot(-sight, up)), 2.0);
      vec2 rim = smoothstep(vec2(0.0), vec2(0.08), hit) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - hit);
      float strength = mix(0.22, 0.85, puddle) * graze * rim.x * rim.y * road * wet;
      return mix(base, seen, strength);
    }

    float mistAt(vec3 p) {
      vec2 q = vec2(p.x + time * 0.5, p.z - travelled);
      float puff = noise(q * 0.055) * 0.6 + noise(q * 0.15 + p.y * 0.25 - time * 0.06) * 0.4;
      float side = mix(1.0, smoothstep(4.5, 13.0, abs(p.x)), mist.w);
      return smoothstep(0.32, 0.72, puff) * exp(-max(p.y, 0.0) / mist.y) * side;
    }
    vec3 addMist(vec3 base) {
      if (mist.x < 0.0001) return base;
      vec3 eye = (toWorld * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      vec3 way = (toWorld * vec4(viewAt(vUv), 1.0)).xyz - eye;
      float reach = min(length(way), 170.0) - mist.z;
      if (reach <= 0.0) return base;
      vec3 dir = normalize(way);
      float stride = reach / 14.0, sum = 0.0;
      float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      for (int i = 0; i < 14; i++) sum += mistAt(eye + dir * (mist.z + (float(i) + jitter) * stride));
      return mix(base, mistColor, 0.85 * (1.0 - exp(-sum * stride * mist.x)));
    }

    void main() {
      gl_FragColor = vec4(addMist(reflectRoad(texture2D(tDiffuse, vUv).rgb)), 1.0);
    }`,
});

class RoadReflections extends Pass {
  quad = new FullScreenQuad(material);


  render(renderer, writeBuffer, readBuffer) {
    const { uniforms } = material;
    uniforms.tDiffuse.value = readBuffer.texture;
    uniforms.tDepth.value = readBuffer.depthTexture;
    uniforms.project.value.copy(camera.projectionMatrix);
    uniforms.unproject.value.copy(camera.projectionMatrixInverse);
    uniforms.toWorld.value.copy(camera.matrixWorld);
    uniforms.toView.value.copy(camera.matrixWorldInverse);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
}

export const roadReflections = new RoadReflections();

export function rainOnRoad(amount, dt) {
  material.uniforms.rain.value = Math.min(1, amount);
  material.uniforms.rainTime.value = (material.uniforms.rainTime.value + dt) % 600;
}

export function setMirror(halfWidth = ROAD_HALF) {
  material.uniforms.halfWidth.value = halfWidth;
}

export function setMist(color, dt, { density = 0, height = 3, start = 18, clear = 1 } = {}) {
  const { mist, mistColor, time } = material.uniforms;
  mist.value.set(density, height, start, clear);
  mistColor.value.copy(color);
  time.value += dt;
}

export function wetRoad(goal, amount, travelled) {
  const { uniforms } = material;
  uniforms.wet.value += (goal - uniforms.wet.value) * amount;
  uniforms.travelled.value = travelled % 4096;
}
