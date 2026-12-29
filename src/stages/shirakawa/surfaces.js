import * as THREE from 'three';
import { surfaces, addSurface, plain, leafMaterial, lightbox } from '../../art/surfaces.js';
import { paint } from '../../art/canvas.js';
import { light } from '../../world/clock.js';
import * as draw from './textures.js';
import * as leafy from './leafTextures.js';
import { brookVertex, brookBed, brookSurface, brookHelpers } from './brook.js';

export const live = { time: { value: 0 }, night: { value: 0 }, day: { value: 1 }, lamps: { value: 0 }, pollen: { value: 0 }, sunWay: { value: new THREE.Vector3(0, 0, -1) }, sunGlow: { value: new THREE.Color() }, cloudLit: { value: light.cloudLit }, hills: { value: light.tint }, skyHigh: { value: light.skyTop }, skyLow: { value: light.skyLow } };

function animated(material, name, patch) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => {
    before.call(material, shader);
    Object.assign(shader.uniforms, live);
    patch(shader);
  };
  material.customProgramCacheKey = () => name;
  return material;
}

const swap = (shader, stage, chunk, code) => (shader[stage] = shader[stage].replace(`#include <${chunk}>`, code));

function foliage(paintIt, size = 1024) {
  const material = leafMaterial(() => {});
  material.map = leafy.cutOut(size, paintIt);
  material.alphaTest = 0.35;
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => {
    before(shader);
    Object.assign(shader.uniforms, live);
    shader.fragmentShader = `uniform vec3 sunWay, sunGlow;\n${shader.fragmentShader}`;
    swap(shader, 'fragmentShader', 'opaque_fragment', `
      vec3 ahead = -inverseTransformDirection(normalize(vViewPosition), viewMatrix);
      outgoingLight += diffuseColor.rgb * sunGlow * (0.15 + pow(max(0.0, dot(ahead, sunWay)), 5.0));
      #include <opaque_fragment>`);
    swap(shader, 'fragmentShader', 'alphatest_fragment', `
      vec2 texel = vMapUv * ${size}.0, right = dFdx(texel), down = dFdy(texel);
      float far = max(0.0, 0.5 * log2(max(dot(right, right), dot(down, down))));
      diffuseColor.a = min(1.0, diffuseColor.a * (1.0 + far * 0.55));
      #include <alphatest_fragment>`);
  };
  material.customProgramCacheKey = () => `shirakawaLeaf${size}`;
  return material;
}

function swaying(paintIt, name, reach) {
  return { gain: 1, material: animated(foliage(paintIt), name, (shader) => {
    shader.vertexShader = `uniform float time;\n${shader.vertexShader}`;
    swap(shader, 'vertexShader', 'begin_vertex', `#include <begin_vertex>
      float gust = sin(time * 1.5 + position.x * 0.32 + position.z * 0.45) + 0.4 * sin(time * 3.7 + position.x * 1.7);
      transformed.x += gust * ${reach} * fract(uv.y * 2.0);`);
  }) };
}

function water(name, color, { flow = 0, stretch = 1, foam = 0 }) {
  return { gain: 1, material: animated(new THREE.MeshStandardMaterial({ vertexColors: true, color, roughness: 0.25, envMapIntensity: 0.4 }), name, (shader) => {
    shader.vertexShader = `varying vec3 spot;\n${shader.vertexShader}`;
    swap(shader, 'vertexShader', 'begin_vertex', '#include <begin_vertex>\nspot = position;');
    shader.fragmentShader = `
      uniform float time;
      uniform vec3 skyHigh, skyLow, cloudLit, hills, sunWay, sunGlow;
      varying vec3 spot;
      float dots(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ripple(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(dots(i), dots(i + vec2(1, 0)), f.x), mix(dots(i + vec2(0, 1)), dots(i + 1.0), f.x), f.y);
      }
      ${shader.fragmentShader}`;
    swap(shader, 'fragmentShader', 'opaque_fragment', `
      vec2 p = vec2(spot.x * 2.2, spot.z * ${(2.2 / stretch).toFixed(2)} - time * ${flow.toFixed(2)}) + time * 0.12;
      float h = ripple(p);
      vec3 up = normalize(vec3(h - ripple(p + vec2(0.2, 0.0)), ${foam ? '1.6' : '14.0'}, h - ripple(p + vec2(0.0, 0.2))));
      vec3 eye = inverseTransformDirection(normalize(vViewPosition), viewMatrix);
      vec3 mirror = reflect(-eye, up);
      float graze = ${foam ? '0.25' : '0.6'} + 0.4 * pow(1.0 - max(0.0, dot(eye, up)), 2.0);
      vec3 sky = mix(skyLow, skyHigh, clamp(mirror.y * 2.3, 0.0, 1.0));
      vec2 puffs = mirror.xz / max(0.12, mirror.y) * 1.3;
      sky = mix(sky, cloudLit, 0.65 * smoothstep(0.5, 0.75, ripple(puffs) * 0.65 + ripple(puffs * 2.7) * 0.35));
      float ridge = 0.09 + 0.2 * smoothstep(0.1, 0.8, abs(mirror.x)) + (ripple(mirror.xz * 11.0) - 0.5) * 0.1;
      sky = mix(hills * vec3(0.07, 0.16, 0.09), sky, smoothstep(ridge - 0.02, ridge + 0.03, mirror.y));
      float glint = max(0.0, dot(mirror, sunWay));
      outgoingLight = mix(outgoingLight * 0.5, sky * 0.74, graze) + sunGlow * (pow(glint, 260.0) * 4.0 + pow(glint, 40.0) * 0.2);
      outgoingLight += (skyLow * 0.7 + 0.1) * ${foam.toFixed(2)} * smoothstep(0.66, 0.78, ripple(p * vec2(1.7, 1.0) + 9.0));
      #include <opaque_fragment>`);
  }) };
}

function repeating(size, paintIt) {
  const texture = paint(size, size, paintIt);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

const meadow = repeating(1024, draw.paintMeadow), thatch = repeating(512, draw.paintThatch);
addSurface('shirakawaMeadow', { ...plain({ map: meadow, bumpMap: meadow, bumpScale: 2, roughness: 1 }), metres: 6 });
addSurface('shirakawaThatch', { ...plain({ map: thatch, bumpMap: thatch, bumpScale: 4, roughness: 1 }), metres: 2.4 });
addSurface('shirakawaPaddy', water('shirakawaPaddy', '#2c4030', {}));
addSurface('shirakawaFalls', water('shirakawaFalls', '#2c8a86', { flow: 2.6, stretch: 3.5, foam: 0.75 }));
addSurface('shirakawaTurf', swaying(leafy.paintTurf, 'shirakawaTurf', 0.05));
addSurface('shirakawaRice', swaying(leafy.paintPaddyRice, 'shirakawaRice', 0.06));
addSurface('shirakawaBlooms', swaying(leafy.paintBlooms, 'shirakawaBlooms', 0.05));
addSurface('shirakawaFoliage', { material: foliage(leafy.paintFoliage), gain: 1 });
addSurface('shirakawaFern', { material: leafMaterial(draw.paintFern), gain: 1 });
addSurface('shirakawaBough', { material: foliage(leafy.paintBough, 512), gain: 1 });
addSurface('shirakawaSunflower', { material: leafMaterial(draw.paintSunflower), gain: 1 });
addSurface('shirakawaShoji', { material: lightbox(paint(256, 256, draw.paintShoji), 0.95) }, true);
addSurface('shirakawaCabin', { material: lightbox(paint(256, 128, draw.paintCabin), 0.9) }, true);

addSurface('shirakawaWheel', { gain: 1, material: animated(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), 'shirakawaWheel', (shader) => {
  shader.vertexShader = `uniform float time;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'beginnormal_vertex', `#include <beginnormal_vertex>
    float turn = time * 0.6;
    mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
    objectNormal.xy = spin * objectNormal.xy;`);
  swap(shader, 'vertexShader', 'begin_vertex', '#include <begin_vertex>\ntransformed.xy += spin * uv - uv;');
}) });

addSurface('shirakawaFirefly', { gain: 1, unlit: true, material: animated(new THREE.MeshBasicMaterial({
  vertexColors: true, map: paint(64, 64, draw.paintSpark), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
}), 'shirakawaFirefly', (shader) => {
  shader.vertexShader = `uniform float time, night;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'color_vertex', `#include <color_vertex>
    vColor.rgb *= night * night * 2.6 * smoothstep(-0.5, 0.9, sin(time * 1.4 + normal.x * 40.0));`);
  swap(shader, 'vertexShader', 'begin_vertex', '#include <begin_vertex>\ntransformed += sin(time * (0.5 + abs(normal.zxy)) + normal.xyz * 30.0) * vec3(0.7, 0.35, 0.7);');
}) });

addSurface('shirakawaCloth', { gain: 1, material: animated(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 'shirakawaCloth', (shader) => {
  shader.vertexShader = `uniform float time;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'begin_vertex', `#include <begin_vertex>
    transformed.yz += vec2(0.08, 0.17) * sin(time * 4.5 - position.x * 2.6 + position.y);`);
}) });

addSurface('shirakawaSmoke', { gain: 1, unlit: true, material: animated(new THREE.MeshBasicMaterial({
  vertexColors: true, map: paint(128, 128, draw.paintPuff), transparent: true, depthWrite: false,
}), 'shirakawaSmoke', (shader) => {
  shader.vertexShader = `uniform float time;\nvarying float age;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'begin_vertex', `#include <begin_vertex>
    age = fract(time * 0.09 + normal.x * 7.3);
    transformed.xy += (uv - 0.5) * age * 2.2 + vec2(age * age * 2.6 + sin(time + age * 6.0) * 0.15, age * 4.6);`);
  shader.fragmentShader = `uniform float day;\nvarying float age;\n${shader.fragmentShader}`;
  swap(shader, 'fragmentShader', 'opaque_fragment', 'outgoingLight *= day;\ndiffuseColor.a *= smoothstep(0.0, 0.12, age) * (1.0 - age) * 0.5;\n#include <opaque_fragment>');
}) });

addSurface('shirakawaHalo', { gain: 1, unlit: true, material: animated(new THREE.MeshBasicMaterial({
  vertexColors: true, map: paint(64, 64, draw.paintHalo), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
}), 'shirakawaHalo', (shader) => {
  shader.vertexShader = `uniform float lamps;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'color_vertex', '#include <color_vertex>\nvColor.rgb *= lamps;');
}) });

addSurface('shirakawaPollen', { gain: 1, unlit: true, material: animated(new THREE.MeshBasicMaterial({
  vertexColors: true, map: paint(64, 64, draw.paintHalo), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
}), 'shirakawaPollen', (shader) => {
  shader.vertexShader = `uniform float time, pollen;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'color_vertex', '#include <color_vertex>\nvColor.rgb *= pollen * (0.6 + 0.4 * sin(time * 2.0 + normal.x * 50.0));');
  swap(shader, 'vertexShader', 'begin_vertex', '#include <begin_vertex>\ntransformed += sin(time * (0.3 + 0.4 * abs(normal.zxy)) + normal.xyz * 30.0) * vec3(0.8, 0.5, 0.8);');
}) });

const earth = surfaces.asphalt.material.clone();
Object.assign(earth, { roughness: 1, roughnessMap: null, metalness: 0, metalnessMap: null, envMapIntensity: 0.35 });
addSurface('shirakawaEarth', { ...surfaces.asphalt, material: earth });

addSurface('shirakawaStream', { gain: 1, material: animated(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.25 }), 'shirakawaStream', (shader) => {
  shader.vertexShader = `varying vec3 spot;\n${shader.vertexShader}`;
  swap(shader, 'vertexShader', 'begin_vertex', brookVertex);
  shader.fragmentShader = brookHelpers + shader.fragmentShader;
  swap(shader, 'fragmentShader', 'color_fragment', brookBed);
  swap(shader, 'fragmentShader', 'opaque_fragment', brookSurface);
}) });
