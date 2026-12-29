import * as THREE from 'three';
import { paint } from '../../art/canvas.js';
import { addSurface, plain, leafMaterial, lightbox } from '../../art/surfaces.js';
import * as paints from './paints.js';
import { moving, breeze, swing } from './living.js';

const tiled = (texture) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
};
const covered = (name, draw, metres, options, size = 512) =>
  addSurface(name, { ...plain({ map: tiled(paint(size, size, draw)), roughness: 0.8, ...options }), metres });

function stone(name, rows, columns, metres, tones, options, gap, moss) {
  const { color, bump } = paints.stoneTextures(rows, columns, tones, gap, moss);
  covered(name, color, metres, { bumpMap: tiled(paint(1024, 1024, bump)), ...options }, 1024);
}

stone('kyotoPaving', 6, 4, 4.8, ['#aaa4a4', '#989296', '#b6aea8', '#a29a98', '#8e8a92', '#aea49a'], { roughness: 0.78, bumpScale: 6 }, 7, 5200);
stone('kyotoCobble', 10, 8, 2.6, ['#8a8488', '#76727a', '#989090', '#6c6870'], { roughness: 0.8, bumpScale: 6 }, 11, 5200);
stone('kyotoRubble', 4, 3, 2.4, ['#8e8880', '#a49c90', '#7a766f', '#989486'], { bumpScale: 6 }, 9);
covered('kyotoGravel', (c, w, h) => paints.speckle(c, w, h, '#b8b0a4', ['#e6e0d6', '#cfc7ba', '#9a9288', '#f4f0e8', '#857e78'], 9000, 1.5, 4), 1.6, { roughness: 0.95 });
covered('kyotoMoss', (c, w, h) => paints.speckle(c, w, h, '#5e7a2c', ['#7c9a36', '#4a6826', '#94ae44', '#3c5822', '#a8b850'], 9000, 1.5, 5), 2, { roughness: 1 });
covered('kyotoWood', paints.paintGrain, 1.2, { roughness: 0.62, bumpMap: tiled(paint(512, 512, paints.paintGrain)), bumpScale: 2 });
covered('kyotoTwigs', paints.paintTwigs, 0.9, { roughness: 0.95 });
covered('kyotoThicket', paints.paintThicket, 14, { roughness: 1 }, 1024);
addSurface('kyotoCulm', { material: moving('kyotoCulm', plain({ map: paint(64, 1024, paints.paintCulm), roughness: 0.45 }).material, breeze) });
addSurface('kyotoBarrel', plain({ map: paint(1024, 256, paints.paintBarrel), roughness: 0.9 }));
covered('kyotoTile', (c, w, h) => paints.speckle(c, w, h, '#d8d8dc', ['#f4f4f8', '#b4b4ba', '#9c9ea4', '#a8b48c', '#e8e4dc'], 1500, 3, 15), 1.7, { roughness: 0.4, metalness: 0.1 });
covered('kyotoRed', paints.paintLacquer, 1.6, { roughness: 0.4 });
addSurface('kyotoMaple', { material: moving('kyotoMaple', leafMaterial(paints.paintMaple), breeze) });
addSurface('kyotoGinkgo', { material: moving('kyotoGinkgo', leafMaterial(paints.paintGinkgo), breeze) });
addSurface('kyotoSpray', { material: moving('kyotoSpray', leafMaterial(paints.paintBambooSpray), breeze) });
const litter = leafMaterial(paints.paintLitter);
Object.assign(litter, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
addSurface('kyotoLitter', { material: litter, gain: 1 });
addSurface('kyotoShoji', { material: lightbox(paint(1024, 384, paints.paintShoji), 0.95), atlas: [4, 1] }, true);
addSurface('kyotoStall', { material: lightbox(paint(1536, 384, paints.paintStalls), 1), atlas: [4, 1] }, true);
addSurface('kyotoLamp', { material: moving('kyotoLamp', new THREE.MeshBasicMaterial({ map: paint(512, 256, paints.paintPaperLamp), color: new THREE.Color(1.42, 1.02, 0.62) }), swing), unlit: true });
addSurface('kyotoRedLamp', { material: moving('kyotoRedLamp', new THREE.MeshBasicMaterial({ map: paint(512, 256, paints.paintRedLamp), color: new THREE.Color(1.5, 1.1, 0.9) }), swing), unlit: true });
addSurface('kyotoSwing', { material: moving('kyotoSwing', plain({ roughness: 0.4 }).material, swing) });
