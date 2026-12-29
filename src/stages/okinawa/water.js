import * as THREE from 'three';

const GRAVITY = 9.8, WAVES = 9, PEAK = 1.2, HEIGHT = 0.6;
export const SEA_LEVEL = -0.32;

function jonswap(w) {
  const width = w <= PEAK ? 0.07 : 0.09;
  return w ** -5 * Math.exp(-1.25 * (PEAK / w) ** 4) * 3.3 ** Math.exp(-((w - PEAK) ** 2) / (2 * width ** 2 * PEAK ** 2));
}

const waves = Array.from({ length: WAVES }, (_, i) => {
  const w = 0.9 * 1.2 ** i, heading = Math.PI + 0.3 + Math.sin(i * 12.9) * 0.7;
  return { w, k: w * w / GRAVITY, a: Math.sqrt(jonswap(w) * w * 0.36), x: Math.cos(heading), z: Math.sin(heading) };
});
const energy = 4 * Math.sqrt(waves.reduce((sum, { a }) => sum + a * a / 2, 0));

const color = () => ({ value: new THREE.Color() });
const uniforms = {
  time: { value: 0 }, travelled: { value: 0 }, daylight: { value: 1 }, night: { value: 0 }, rain: { value: 0 },
  skyHigh: color(), skyLow: color(), glow: color(), fogColor: color(), sun: { value: new THREE.Vector3() },
  waveShape: { value: waves.map(({ x, z, k, a }) => new THREE.Vector4(x * k, z * k, a * HEIGHT / energy, k)) },
  waveSpeed: { value: waves.map(({ w }) => w) },
};

const swell = `
  uniform vec4 waveShape[${WAVES}];
  uniform float waveSpeed[${WAVES}];
  uniform float time, travelled;
  void swell(vec2 p, float calm, out vec3 offset, out vec3 normal, out float crest) {
    offset = vec3(0.0);
    vec2 slope = vec2(0.0);
    crest = 0.0;
    for (int i = 0; i < ${WAVES}; i++) {
      vec4 s = waveShape[i];
      float phase = dot(s.xy, p) - waveSpeed[i] * time + float(i) * 2.4, a = s.z * calm, c = cos(phase), n = sin(phase);
      offset += vec3(-s.x / s.w * a * n * 0.85, a * c, -s.y / s.w * a * n * 0.85);
      slope -= s.xy * a * n;
      crest += s.w * a * c;
    }
    normal = normalize(vec3(-slope.x, 1.0, -slope.y));
  }`;

const material = new THREE.ShaderMaterial({
  uniforms, transparent: true,
  vertexShader: `
    ${swell}
    varying vec3 at;
    varying vec2 ground;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      ground = vec2(world.x, world.z - travelled);
      vec3 offset, normal;
      float crest;
      swell(ground, smoothstep(9.0, 26.0, world.x), offset, normal, crest);
      world.xyz += offset;
      at = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: `
    ${swell}
    uniform vec3 skyHigh, skyLow, glow, fogColor, sun;
    uniform float daylight, night, rain;
    varying vec3 at;
    varying vec2 ground;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
    }
    float layers(vec2 p) { return noise(p) * 0.55 + noise(p * 2.3 + 7.0) * 0.29 + noise(p * 5.1 + 3.0) * 0.16; }
    float ripples(vec2 p) {
      return noise(p * 1.4 + vec2(time * 0.7, time * 0.4)) * 0.5 + noise(p * 3.1 - vec2(time * 0.9, time * 0.6)) * 0.3 + noise(p * 6.7 + vec2(time * 1.3, -time)) * 0.2;
    }
    float caustic(vec2 p) {
      p = mod(p, 6.2832) - 250.0;
      vec2 i = p;
      float c = 1.0;
      for (int n = 0; n < 3; n++) {
        float t = time * 0.7 * (1.0 - 3.5 / float(n + 3));
        i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
        c += 1.0 / length(vec2(p.x / (sin(i.x + t) / 0.005), p.y / (cos(i.y + t) / 0.005)));
      }
      return pow(abs(1.17 - pow(c / 3.0, 1.4)), 8.0);
    }
    void main() {
      vec3 offset, normal;
      float crest, away = length(cameraPosition - at);
      swell(ground, smoothstep(9.0, 26.0, ground.x), offset, normal, crest);
      float h = ripples(ground), fine = exp(-away * 0.02) + 0.15;
      vec2 slant = vec2(h - ripples(ground + vec2(0.12, 0.0)), h - ripples(ground + vec2(0.0, 0.12)));
      normal = normalize(normal + vec3(slant.x, 0.0, slant.y) * 2.4 * fine);

      float edge = 8.3 + sin(time * 0.8 + noise(vec2(ground.y * 0.1, 3.0)) * 6.0) * 0.55 + (noise(vec2(ground.y * 0.6, time * 0.2)) - 0.5) * 0.9;
      float shore = ground.x - edge;
      vec2 floorAt = ground + slant * 5.0;
      float deep = floorAt.x - 8.0 + (layers(floorAt * 0.09) - 0.5) * 16.0;
      vec3 water = mix(vec3(0.2, 0.76, 0.58), vec3(0.0, 0.52, 0.52), smoothstep(0.0, 6.0, deep));
      water = mix(water, vec3(0.0, 0.24, 0.6), smoothstep(7.0, 30.0, deep));
      water = mix(water, vec3(0.0, 0.08, 0.36), smoothstep(26.0, 70.0, deep));

      float shape = layers(floorAt * vec2(0.24, 0.17) + 20.0), detail = layers(floorAt * 1.6);
      float reef = smoothstep(0.47, 0.54, shape + (detail - 0.5) * 0.16) * smoothstep(2.5, 6.0, shore) * smoothstep(46.0, 22.0, shore);
      vec3 coral = mix(vec3(0.0, 0.16, 0.2), vec3(0.16, 0.3, 0.16), smoothstep(0.35, 0.65, detail));
      coral = mix(coral, vec3(0.72, 0.2, 0.3), smoothstep(0.62, 0.72, noise(floorAt * 1.1 + 40.0)) * 0.7);
      coral = mix(coral, vec3(0.8, 0.5, 0.14), smoothstep(0.7, 0.78, noise(floorAt * 1.4 + 90.0)) * 0.7);
      water = mix(water, coral, reef * 0.82);
      water += vec3(0.25, 0.8, 0.6) * min(caustic(floorAt * 1.5), 1.0) * smoothstep(17.0, 1.0, shore) * smoothstep(55.0, 14.0, away) * 0.42;
      water += vec3(0.0, 0.2, 0.16) * max(0.0, at.y - ${SEA_LEVEL.toFixed(2)}) * 1.6;
      water *= daylight * mix(vec3(1.0), glow, 0.22);

      vec3 eye = normalize(cameraPosition - at), mirror = reflect(-eye, normal);
      float graze = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(eye, normal)), 5.0);
      vec3 sky = mix(skyLow, skyHigh, clamp(mirror.y * 1.7, 0.0, 1.0));
      vec3 color = mix(water, sky, min(0.34, graze * 0.6));
      float toSun = max(0.0, dot(mirror, sun)), spark = step(0.72, noise(ground * 5.0 + time * 1.4));
      color += glow * (pow(toSun, 26.0) * 0.12 + pow(toSun, 80.0) * (0.3 + spark * 5.0)) * (1.0 - rain) * (1.0 - night * 0.7);

      float lace = noise(ground * 2.4 + time * 0.25) * 0.55 + noise(ground * 6.8 - time * 0.3) * 0.45;
      float roll = sin(shore * 0.95 + time * 0.85 + noise(vec2(ground.y * 0.13, time * 0.07)) * 5.0);
      float breaker = smoothstep(0.62, 0.98, roll) * smoothstep(0.4, 2.0, shore) * smoothstep(12.0, 5.0, shore) * smoothstep(0.32, 0.55, noise(vec2(ground.y * 0.16, floor(time * 0.13)) + 8.0));
      float wash = smoothstep(1.3, 0.0, abs(shore - 0.35));
      float foam = max((wash + breaker) * smoothstep(0.28, 0.6, lace), smoothstep(0.25, 0.55, crest) * smoothstep(0.5, 0.74, lace));
      foam = clamp(foam, 0.0, 0.95);
      color = mix(color, mix(vec3(1.0), glow, 0.4) * mix(0.25, 1.1, daylight), foam);
      color += vec3(0.0, 0.75, 1.3) * foam * night * smoothstep(30.0, 6.0, shore);

      color = mix(color, fogColor, smoothstep(70.0, 215.0, away) * 0.8);
      gl_FragColor = vec4(color * 0.72, smoothstep(0.0, 0.35, shore) * mix(0.75, 1.0, smoothstep(0.0, 3.0, shore)));
    }`,
});

export function pourSea(place) {
  const geometry = new THREE.PlaneGeometry(1, 1, 90, 170).rotateX(-Math.PI / 2), { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++)
    position.setXYZ(i, 7.2 + 185 * (position.getX(i) + 0.5) ** 2, SEA_LEVEL, 16 - 216 * (0.5 - position.getZ(i)) ** 1.6);
  const surface = new THREE.Mesh(geometry, material);
  surface.frustumCulled = false;
  place.add(surface);
  return ({ dt, move, light, weather }) => {
    uniforms.time.value += dt;
    uniforms.travelled.value = (uniforms.travelled.value + move) % 8192;
    uniforms.daylight.value = Math.min(1, 0.14 + light.sunPower / 2.8);
    uniforms.night.value = light.stars * Math.max(0, 1 - light.sunPower / 1.6);
    uniforms.rain.value = weather === 'rain' ? 1 : 0;
    uniforms.skyHigh.value.copy(light.skyMid);
    uniforms.skyLow.value.copy(light.skyLow);
    uniforms.glow.value.copy(light.sun);
    uniforms.fogColor.value.copy(light.fog);
    const { x, y, z } = light.way;
    uniforms.sun.value.set(x - z * 0.18, y * (1 + z * 0.62), z).normalize();
  };
}
