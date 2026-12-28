import * as THREE from 'three';
import { paint } from './canvas.js';
import { paintRooms, paintShops, paintBlossom, paintLeaves, paintGrass, paintPetals, paintFrond, paintLantern, paintLobbies } from './interiors.js';

const loader = new THREE.TextureLoader();
const base = import.meta.env.BASE_URL;

export const scans = [];

function scan(folder, name, isColor) {
  let texture;
  scans.push(new Promise((done) => (texture = loader.load(`${base}materials/${folder}/${name}.jpg`, done, undefined, done))));
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 16;
  if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function scanned(folder, { metres, gain = 1, roughness = 1, normal = 1 }) {
  const arm = scan(folder, 'arm');
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, map: scan(folder, 'diffuse', true), normalMap: scan(folder, 'normal'),
    aoMap: arm, roughnessMap: arm, metalnessMap: arm, metalness: 1, roughness,
    normalScale: new THREE.Vector2(normal, normal),
  });
  return { material, metres, gain };
}

export const plain = (options) => ({ material: new THREE.MeshStandardMaterial({ vertexColors: true, ...options }), gain: 1 });

export const lightbox = (texture, power) => new THREE.MeshStandardMaterial({
  color: '#0b0d14', emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: power, roughness: 0.06, envMapIntensity: 0.8,
});

export function leafMaterial(draw) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, map: paint(256, 256, draw), alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.85,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
      'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;');
  };
  return material;
}

export const surfaces = {
  asphalt: scanned('asphalt_02', { metres: 4, gain: 0.85, roughness: 0.82 }),
  pavers: scanned('square_concrete_pavers', { metres: 2.6, gain: 1.35 }),
  concrete: scanned('concrete_wall_008', { metres: 4, gain: 1.5 }),
  plaster: scanned('white_plaster_02', { metres: 5, gain: 1.7 }),
  brick: scanned('brick_wall_10', { metres: 2.4, gain: 2.1, normal: 1.3 }),
  tiles: scanned('rectangular_facade_tiles', { metres: 2.2, gain: 2.8, roughness: 0.6 }),
  panels: scanned('concrete_tile_facade', { metres: 3, gain: 4, roughness: 0.7 }),
  shutter: scanned('painted_metal_shutter', { metres: 2.4, gain: 1.4 }),
  metalPlate: scanned('blue_metal_plate', { metres: 2.5, gain: 2 }),
  bark: scanned('bark_brown_02', { metres: 1.3, gain: 0.9, normal: 1.5 }),
  matte: plain({ roughness: 0.75 }),
  fabric: plain({ roughness: 1, side: THREE.DoubleSide }),
  plastic: plain({ roughness: 0.38 }),
  rubber: plain({ roughness: 0.92 }),
  metal: plain({ roughness: 0.32, metalness: 1 }),
  chrome: plain({ roughness: 0.08, metalness: 1, envMapIntensity: 1.6 }),
  gold: plain({ roughness: 0.2, metalness: 1, envMapIntensity: 2.2, emissive: '#5a2c00', emissiveIntensity: 0.55 }),
  glass: plain({ roughness: 0.04, metalness: 0.75, envMapIntensity: 1.5 }),
  carPaint: { material: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 }), gain: 1 },
  room: { material: lightbox(paint(2048, 1024, paintRooms), 0.85), atlas: [4, 2] },
  shop: { material: lightbox(paint(2048, 1024, paintShops), 1.05), atlas: [4, 2] },
  lobby: { material: lightbox(paint(2048, 1024, paintLobbies), 0.7), atlas: [4, 2] },
  lantern: { material: new THREE.MeshBasicMaterial({ map: paint(512, 256, paintLantern), color: new THREE.Color().setScalar(1.35) }), gain: 1, unlit: true },
  blossom: { material: leafMaterial(paintBlossom), gain: 1 },
  leaves: { material: leafMaterial(paintLeaves), gain: 1 },
  frond: { material: leafMaterial(paintFrond), gain: 1 },
  grass: { material: leafMaterial(paintGrass), gain: 1 },
  petals: { material: leafMaterial(paintPetals), gain: 1 },
  glow: { material: new THREE.MeshBasicMaterial({ vertexColors: true }), gain: 1, unlit: true },
};

const litRooms = ['room', 'shop', 'lobby'].map((name) => ({ material: surfaces[name].material, full: surfaces[name].material.emissiveIntensity }));
export function addSurface(name, surface, lit = false) {
  surfaces[name] = surface;
  if (lit) litRooms.push({ material: surface.material, full: surface.material.emissiveIntensity });
}

export function dimRooms(level) {
  for (const { material, full } of litRooms) material.emissiveIntensity = full * level;
}

export const on = (surface, color = '#ffffff') => ({ surface, color, strength: 1 });
export const glow = (color, strength = 1.5) => ({ surface: 'glow', color, strength });
export const flat = (map, options) => new THREE.MeshBasicMaterial({ map, ...options });
