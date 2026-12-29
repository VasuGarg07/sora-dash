import * as THREE from 'three';

function points(place, count, body) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: count * 3 }, Math.random), 3));
  const uniforms = { time: { value: 0 }, travelled: { value: 0 }, color: { value: new THREE.Color() }, strength: { value: 0 } };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, travelled;
      varying float shine;
      void main() {
        vec3 seed = position, at;
        float size;
        ${body}
        vec4 view = viewMatrix * vec4(at, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = size * 620.0 / max(1.0, -view.z);
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float strength;
      varying float shine;
      void main() {
        float far = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(color * (1.0 + 2.0 * smoothstep(0.35, 0.0, far)), smoothstep(1.0, 0.0, far) * shine * strength);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  place.add(mesh);
  return uniforms;
}

export function scatterSparks(place) {
  const spray = points(place, 170, `
    float beat = time * 0.55 + seed.x * 9.0, age = fract(beat), jet = floor(seed.z * 8.0);
    at = vec3(9.0 + fract(jet * 0.37 + floor(beat) * 0.61) * 3.0 + (seed.x - 0.5) - age * 0.9, -0.2 + (2.0 + seed.y * 2.6) * age - 4.2 * age * age, mod(jet * 9.0 + seed.y * 2.4 + travelled, 72.0) - 66.0);
    size = 0.035 + seed.x * 0.05;
    shine = 1.0 - age;`);
  const motes = points(place, 150, `
    float side = seed.x < 0.5 ? -1.0 : 1.0;
    at = vec3(side * (3.6 + seed.y * 6.5) + sin(time * 0.6 + seed.z * 40.0) * 0.8, 0.5 + fract(seed.x * 7.0) * 3.6 + sin(time * 0.9 + seed.y * 30.0) * 0.4, mod(seed.z * 60.0 + travelled + cos(time * 0.5 + seed.x * 50.0) * 0.8, 60.0) - 55.0);
    size = 0.045 + seed.y * 0.05;
    shine = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(time * (1.2 + seed.y * 2.0) + seed.x * 60.0), 2.0);`);
  return ({ dt, move, light, weather }) => {
    for (const system of [spray, motes]) {
      system.time.value = (system.time.value + dt) % 3600;
      system.travelled.value = (system.travelled.value + move) % 8640;
    }
    spray.color.value.copy(light.sun);
    spray.strength.value = 0.25 + 0.35 * Math.min(1, light.sunPower / 2);
    motes.color.value.set(light.sunPower > 1.4 ? '#ffc860' : '#d8ff6a');
    motes.strength.value = weather === 'rain' ? 0 : 0.95 * light.lamps;
  };
}
