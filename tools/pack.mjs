import fs from 'fs';
import path from 'path';

const [from, to] = process.argv.slice(2);
const float = new Float32Array(1), bits = new Uint32Array(float.buffer);

function half(value) {
  float[0] = value;
  const x = bits[0], sign = (x >> 16) & 0x8000, exponent = ((x >> 23) & 0xff) - 112, fraction = x & 0x7fffff;
  if (exponent <= 0) return exponent < -10 ? sign : sign | ((fraction | 0x800000) >> (14 - exponent));
  return exponent >= 31 ? sign | 0x7bff : sign | (exponent << 10) | (fraction >> 13);
}

function packPart(part, source, chunks, state) {
  const count = part.vertices, rows = new Float32Array(source, part.v, count * 11), index = new Uint32Array(source, part.i, part.indices);
  const place = new Float32Array(count * 3), normal = new Float32Array(count * 3), uv = new Float32Array(count * 2), tone = new Uint16Array(count * 4);
  for (let i = 0; i < count; i++) {
    const o = i * 11;
    for (let k = 0; k < 3; k++) {
      place[i * 3 + k] = rows[o + k];
      normal[i * 3 + k] = rows[o + 3 + k];
      tone[i * 4 + k] = half(rows[o + 8 + k]);
    }
    tone[i * 4 + 3] = 0x3c00;
    uv[i * 2] = rows[o + 6];
    uv[i * 2 + 1] = rows[o + 7];
  }
  const turned = new Uint32Array(index.length);
  for (let i = 0; i < index.length; i += 3) turned.set([index[i], index[i + 2], index[i + 1]], i);
  part.at = [];
  for (const array of [place, normal, uv, tone, turned]) {
    part.at.push(state.size, array.byteLength);
    chunks.push(Buffer.from(array.buffer));
    state.size += array.byteLength;
  }
  delete part.v;
  delete part.i;
}

for (const city of fs.readdirSync(from)) {
  const folder = path.join(from, city), out = path.join(to, city);
  fs.mkdirSync(out, { recursive: true });
  const data = JSON.parse(fs.readFileSync(path.join(folder, 'data.json'))), file = fs.readFileSync(path.join(folder, 'data.bin'));
  const source = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), chunks = [], state = { size: 0 };
  const visit = (node) => {
    if (Array.isArray(node)) node.forEach(visit);
    else if (node && typeof node === 'object') {
      if (node.vertices !== undefined) packPart(node, source, chunks, state);
      else Object.values(node).forEach(visit);
    }
  };
  for (const key of ['roads', 'districts', 'obstacles', 'life', 'pickups']) visit(data[key]);
  fs.writeFileSync(path.join(out, 'data.bin'), Buffer.concat(chunks));
  fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify(data));
  console.log(city, (state.size / 1e6).toFixed(0) + ' MB');
}
