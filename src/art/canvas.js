import * as THREE from 'three';

export function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

export function gradient(c, height, stops) {
  const g = c.createLinearGradient(0, 0, 0, height);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}
