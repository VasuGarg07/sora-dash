import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import * as THREE from 'three';

const noise = new SimplexNoise();
const { clamp, smoothstep } = THREE.MathUtils;

export function ridged(x, y, octaves = 6) {
  let sum = 0, size = 0.5, frequency = 1, weight = 1;
  for (let i = 0; i < octaves; i++) {
    const ridge = (1 - Math.abs(noise.noise(x * frequency, y * frequency))) ** 2 * weight;
    sum += ridge * size;
    weight = clamp(ridge * 2, 0, 1);
    size *= 0.5;
    frequency *= 2.1;
  }
  return sum;
}

export function paintRange(c, width, horizon, { profile, reach, detail, lit, shade, snow, snowFrom = 2, haze }) {
  const image = c.getImageData(0, horizon - reach, width, reach);
  const colors = [lit, shade, snow ?? lit, haze].map((v) => new THREE.Color().setStyle(v, THREE.LinearSRGBColorSpace));
  const pixel = new THREE.Color();
  for (let x = 0; x < width; x++) {
    const top = profile(x);
    for (let up = 0; up < Math.min(top, reach); up++) {
      const u = x * detail, v = up * detail * 1.6;
      const slope = ridged(u + 0.02, v) - ridged(u - 0.02, v);
      const light = clamp(0.5 + slope * 5, 0, 1);
      pixel.copy(colors[1]).lerp(colors[0], light);
      const cover = smoothstep(up / top + slope * 1.6 + (up / reach - snowFrom), 0, 0.12);
      if (snow) pixel.lerp(colors[2], cover * (0.45 + 0.55 * light));
      pixel.lerp(colors[3], 1 - smoothstep(up / reach, -0.1, 0.75));
      const edge = Math.min(1, top - up);
      const i = ((reach - 1 - up) * width + x) * 4;
      ['r', 'g', 'b'].forEach((k, j) => (image.data[i + j] = image.data[i + j] * (1 - edge) + pixel[k] * 255 * edge));
      image.data[i + 3] = Math.max(image.data[i + 3], edge * 255);
    }
  }
  c.putImageData(image, 0, horizon - reach);
}
