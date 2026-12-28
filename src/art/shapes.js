import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { paint } from './canvas.js';
import { faceFor, spelling } from './lettering.js';

export function add(parent, geometry, finish, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry);
  mesh.userData.finish = finish;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function group(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Group();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

export const box = (p, w, h, d, finish, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), finish, x, y, z);
export const pane = (p, w, h, finish, x, y, z) => add(p, new THREE.PlaneGeometry(w, h), finish, x, y, z);
export const soft = (p, w, h, d, finish, x, y, z, r = 0.08) => {
  const thinnest = Math.min(w, h, d);
  if (thinnest < 0.075) return box(p, w, h, d, finish, x, y, z);
  return add(p, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, thinnest / 2.01)), finish, x, y, z);
};
export const ball = (p, r, finish, x, y, z) => add(p, new THREE.SphereGeometry(r, 18, 12), finish, x, y, z);
export const cyl = (p, top, bottom, h, finish, x, y, z, sides = 18) =>
  add(p, new THREE.CylinderGeometry(top, bottom, h, sides), finish, x, y, z);
export function lantern(p, x, y, z, r) {
  const light = ball(p, r, { surface: 'lantern', color: '#ffffff', strength: 1 }, x, y, z);
  light.scale.y = 1.3;
  for (const s of [-1, 1]) cyl(p, r * 0.5, r * 0.5, r * 0.26, '#17141a', x, y + s * r * 1.28, z, 14);
  cyl(p, r * 0.05, r * 0.05, r * 0.9, '#17141a', x, y + r * 1.75, z, 5);
}

export const ring = (p, r, tube, finish, x, y, z) =>
  add(p, new THREE.TorusGeometry(r, tube, 12, 36), finish, x, y, z);
export const lathe = (p, profile, finish, x, y, z) =>
  add(p, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 36), finish, x, y, z);

export function wire(p, from, to, sag, finish = '#15151c', r = 0.022) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const middle = a.clone().lerp(b, 0.5);
  middle.y -= sag * 2;
  return add(p, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, middle, b), 12, r, 5), finish);
}

export function branch(p, points, from, to, finish) {
  const curve = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)));
  const rows = 14, sides = 9;
  const geometry = new THREE.TubeGeometry(curve, rows, 1, sides);
  const position = geometry.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= rows; i++) {
    const center = curve.getPointAt(i / rows), size = THREE.MathUtils.lerp(from, to, i / rows);
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j;
      v.fromBufferAttribute(position, n).sub(center).multiplyScalar(size).add(center);
      position.setXYZ(n, v.x, v.y, v.z);
    }
  }
  return add(p, geometry, finish);
}

export function outlineShape(points) {
  const shape = new THREE.Shape();
  points.forEach(([a, b], i) => (i ? shape.lineTo(a, b) : shape.moveTo(a, b)));
  shape.closePath();
  return shape;
}

export function sideProfile(p, shape, width, finish, bevel = 0.05) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20,
  });
  geometry.translate(0, 0, -(width - bevel * 2) / 2);
  geometry.rotateY(-Math.PI / 2);
  return add(p, geometry, finish);
}

export function extrude(p, shape, depth, finish, x, y, z, bevel = 0.03) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20,
  });
  geometry.translate(0, 0, -depth / 2);
  return add(p, geometry, finish, x, y, z);
}

export function decal(p, texture, w, h, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    map: texture, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  mesh.position.set(x, y, z);
  mesh.userData.receiveShadow = true;
  p.add(mesh);
  return mesh;
}

const tubes = new Map();
function neonMaterial(text, w, h, color) {
  const texture = paint(Math.round(w * 170), Math.round(h * 170), (c, cw, ch) => {
    c.fillStyle = '#0b0712';
    c.fillRect(0, 0, cw, ch);
    c.lineJoin = 'round';
    const tall = stacked(w, h), inset = 15;
    const size = fitText(c, text, cw - 44, ch - 40, tall, 0.8);
    const letters = (draw) => {
      if (!tall) return draw(text, cw / 2, ch / 2 + size * 0.05);
      [...text].forEach((char, i) => draw(char, cw / 2, 22 + (i + 0.53) * (ch - 44) / text.length));
    };
    const pass = (blur, line, style, fill) => {
      c.shadowColor = color;
      c.shadowBlur = blur;
      c.lineWidth = line;
      c.strokeStyle = c.fillStyle = style;
      c.strokeRect(inset, inset, cw - inset * 2, ch - inset * 2);
      letters((char, x, y) => {
        c.save();
        c.translate(x, y);
        c.strokeText(char, 0, 0);
        if (fill) c.fillText(char, 0, 0);
        c.restore();
      });
    };
    pass(30, 7, color, true);
    pass(0, 2, `#${new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.42).getHexString()}`, false);
  });
  return new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color().setScalar(1.25) });
}

const halos = new Map();
const haloTexture = paint(128, 128, (c) => {
  const soft = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  soft.addColorStop(0, 'rgba(255,255,255,1)');
  soft.addColorStop(0.35, 'rgba(255,255,255,.42)');
  soft.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = soft;
  c.fillRect(0, 0, 128, 128);
});

export function halo(p, w, h, color, x, y, z, power = 0.5) {
  const key = color + power;
  if (!halos.has(key)) halos.set(key, { color, power, material: new THREE.MeshBasicMaterial({
    map: haloTexture, color: new THREE.Color(color).multiplyScalar(power), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }) });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), halos.get(key).material);
  mesh.position.set(x, y, z);
  p.add(mesh);
  return mesh;
}

function fitText(c, name, cw, ch, tall, fill) {
  const text = spelling(name);
  const face = faceFor(name);
  c.font = `100px ${face}`;
  const widest = tall ? Math.max(...[...text].map((char) => c.measureText(char).width)) : c.measureText(text).width;
  const size = 100 * Math.min(cw * fill / widest, tall ? ch * 0.92 / text.length / 82 : ch * fill / 78);
  c.font = `${size}px ${face}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  return size;
}

const stacked = (w, h) => h > w * 1.8;

const lampLight = { level: 0.3, materials: new Map() };

export function lampGlow(p, w, h, x, y, z, power, onRoad) {
  if (!lampLight.materials.has(power)) lampLight.materials.set(power, new THREE.MeshBasicMaterial({
    map: haloTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color('#ffc987').multiplyScalar(power * lampLight.level),
  }));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lampLight.materials.get(power));
  mesh.position.set(x, y, z);
  if (onRoad) mesh.rotation.x = -Math.PI / 2;
  p.add(mesh);
}

export function dimLamps(level) {
  lampLight.level = level;
  for (const [power, material] of lampLight.materials) material.color.set('#ffc987').multiplyScalar(power * level);
  for (const { material, color, power } of halos.values()) material.color.set(color).multiplyScalar(power * (0.12 + 0.88 * level));
}

export function neonSign(p, text, w, h, color, x, y, z) {
  const key = [text, w.toFixed(1), h.toFixed(1), color].join();
  if (!tubes.has(key)) tubes.set(key, neonMaterial(text, w, h, color));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tubes.get(key));
  mesh.position.set(x, y, z);
  p.add(mesh);
  halo(p, w * 2.4, h + w * 1.4, color, x, y, z - 0.35, 0.3);
  return mesh;
}

const signs = new Map();
export function sign(p, text, w, h, background, ink, x, y, z, light = 0.9) {
  const key = [text, w.toFixed(1), h.toFixed(1), background, ink, light].join();
  if (!signs.has(key)) signs.set(key, signMaterial(text, w, h, background, ink, light));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signs.get(key));
  mesh.position.set(x, y, z);
  mesh.userData.receiveShadow = true;
  p.add(mesh);
  return mesh;
}

function signMaterial(text, w, h, background, ink, light) {
  const texture = paint(Math.round(w * 160), Math.round(h * 160), (c, cw, ch) => {
    c.fillStyle = background;
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = ink;
    const tall = stacked(w, h), size = fitText(c, text, cw, ch, tall, 0.82);
    if (tall) [...text].forEach((char, i) => c.fillText(char, cw / 2, 12 + (i + 0.53) * (ch - 24) / text.length));
    else c.fillText(spelling(text), cw / 2, ch / 2 + size * 0.05);
  });
  return new THREE.MeshStandardMaterial({
    map: texture, emissiveMap: texture, emissive: '#ffffff', emissiveIntensity: light, roughness: 0.3,
  });
}
