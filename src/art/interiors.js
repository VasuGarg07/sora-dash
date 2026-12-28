import { pick, rand, chance } from './random.js';

function eachCell(c, w, h, draw) {
  const cw = w / 4, ch = h / 2;
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate((i % 4) * cw, Math.floor(i / 4) * ch);
    c.beginPath();
    c.rect(0, 0, cw, ch);
    c.clip();
    draw(c, cw, ch, i);
    c.restore();
  }
}

function lamp(c, x, y, r, color) {
  const halo = c.createRadialGradient(x, y, 2, x, y, r);
  halo.addColorStop(0, '#fff8e4');
  halo.addColorStop(0.12, color);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = halo;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function paintRooms(c, w, h) {
  eachCell(c, w, h, (c, cw, ch) => {
    const [wall, dim] = pick([['#d99a5a', '#5c3218'], ['#e0b070', '#6a4020'], ['#b9b0a0', '#4b4540'], ['#c98f6a', '#4c2c22']]);
    const light = c.createLinearGradient(0, 0, 0, ch);
    light.addColorStop(0, wall);
    light.addColorStop(1, dim);
    c.fillStyle = light;
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(40,18,8,.35)';
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(cw * 0.16, ch * 0.1); c.lineTo(cw * 0.16, ch * 0.86); c.lineTo(0, ch);
    c.moveTo(cw, 0); c.lineTo(cw * 0.84, ch * 0.1); c.lineTo(cw * 0.84, ch * 0.86); c.lineTo(cw, ch);
    c.fill();
    c.fillStyle = 'rgba(30,14,8,.75)';
    c.fillRect(cw * rand(0.2, 0.55), ch * rand(0.5, 0.62), cw * 0.26, ch);
    if (chance(0.6)) {
      const x = cw * rand(0.55, 0.7);
      for (let s = 0; s < 3; s++) {
        c.fillStyle = 'rgba(40,20,10,.8)';
        c.fillRect(x, ch * (0.3 + s * 0.13), cw * 0.24, 6);
        for (let b = 0; b < 7; b++) {
          c.fillStyle = pick(['#7a3030', '#2f4a5c', '#8c7a4a', '#3a5a40', '#c9b89a']);
          c.fillRect(x + b * cw * 0.032, ch * (0.3 + s * 0.13) - rand(22, 40), cw * 0.026, 40);
        }
      }
    }
    lamp(c, cw * rand(0.35, 0.65), ch * 0.16, ch * 0.75, 'rgba(255,214,140,.75)');
    c.fillStyle = pick(['rgba(240,225,200,.88)', 'rgba(190,120,110,.85)', 'rgba(120,140,160,.85)']);
    const left = cw * rand(0.08, 0.32), right = cw * rand(0.08, 0.32);
    for (const [from, size] of [[0, left], [cw - right, right]])
      for (let x = 0; x < size; x += 18) {
        c.globalAlpha = 0.75 + 0.25 * Math.sin(x);
        c.fillRect(from + x, 0, 17, ch);
      }
    c.globalAlpha = 1;
  });
}

export function paintShops(c, w, h) {
  eachCell(c, w, h, (c, cw, ch, i) => {
    const light = c.createLinearGradient(0, 0, 0, ch);
    light.addColorStop(0, '#ffe6b0');
    light.addColorStop(0.7, '#c98c50');
    light.addColorStop(1, '#5a3420');
    c.fillStyle = light;
    c.fillRect(0, 0, cw, ch);
    const colors = ['#b8433a', '#e0a040', '#4f7a52', '#3f6a88', '#e8dcc0', '#8a4f70'];
    for (let row = 0; row < 4; row++) {
      const y = ch * (0.3 + row * 0.16);
      for (let x = 14; x < cw - 20;) {
        const size = rand(14, 34), tall = rand(24, 58);
        c.fillStyle = pick(colors);
        c.fillRect(x, y - tall, size, tall);
        c.fillStyle = 'rgba(255,255,255,.35)';
        c.fillRect(x + 2, y - tall * 0.7, size - 4, tall * 0.25);
        x += size + rand(1, 7);
      }
      c.fillStyle = '#5b3a24';
      c.fillRect(0, y, cw, 9);
    }
    if (i % 3 === 0) {
      c.fillStyle = 'rgba(35,20,18,.92)';
      const x = cw * rand(0.3, 0.7);
      c.beginPath();
      c.ellipse(x, ch * 0.4, 30, 38, 0, 0, Math.PI * 2);
      c.ellipse(x, ch * 0.78, 62, 160, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (const x of [0.25, 0.75]) lamp(c, cw * x, ch * 0.05, ch * 0.4, 'rgba(255,236,190,.9)');
  });
}

export function paintLeaves(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 46; i++) {
    const angle = rand(0, Math.PI * 2), far = Math.sqrt(Math.random()) * w * 0.38, size = rand(24, 40);
    c.save();
    c.translate(w / 2 + Math.cos(angle) * far, w / 2 + Math.sin(angle) * far);
    c.rotate(rand(0, 6));
    c.fillStyle = pick(['#ffffff', '#dfe6d4', '#c4d0b4', '#f4f8e4']);
    c.beginPath();
    c.moveTo(0, -size);
    c.quadraticCurveTo(size * 0.62, 0, 0, size);
    c.quadraticCurveTo(-size * 0.62, 0, 0, -size);
    c.fill();
    c.strokeStyle = 'rgba(60,80,40,.45)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -size * 0.8);
    c.lineTo(0, size * 0.9);
    c.stroke();
    c.restore();
  }
}

export function paintFrond(c, w) {
  c.clearRect(0, 0, w, w);
  c.lineCap = 'round';
  for (let i = 0; i < 44; i++) {
    const y = w - i / 44 * w * 0.96, reach = w * 0.49 * Math.sin(Math.PI * (0.12 + 0.8 * i / 44)) ** 0.7;
    c.lineWidth = 5.2;
    for (const s of [-1, 1]) {
      c.strokeStyle = pick(['#ffffff', '#e2ecd0', '#ccd9b4']);
      c.beginPath();
      c.moveTo(w / 2, y);
      c.quadraticCurveTo(w / 2 + s * reach * 0.5, y - 14, w / 2 + s * reach, y - 6 - reach * 0.22);
      c.stroke();
    }
  }
  c.strokeStyle = '#e8e0b0';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(w / 2, w);
  c.lineTo(w / 2, 4);
  c.stroke();
}

export function paintGrass(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) {
    const x = rand(w * 0.3, w * 0.7), lean = rand(-0.4, 0.4) * w, tall = rand(0.45, 0.98) * w;
    c.fillStyle = pick(['#ffffff', '#dce4c4', '#c0cc9c']);
    c.beginPath();
    c.moveTo(x - 7, w);
    c.quadraticCurveTo(x + lean * 0.2, w - tall * 0.6, x + lean, w - tall);
    c.quadraticCurveTo(x + lean * 0.3 + 6, w - tall * 0.5, x + 7, w);
    c.fill();
  }
}

export function paintPetals(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 15; i++) {
    c.save();
    c.translate(rand(24, w - 24), rand(24, w - 24));
    c.rotate(rand(0, 6));
    c.fillStyle = pick(['#ffffff', '#ffeef4', '#f8c6d8']);
    c.beginPath();
    c.ellipse(0, 0, rand(11, 17), rand(7, 10), 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}

export function paintLantern(c, w, h) {
  const glow = c.createLinearGradient(0, 0, 0, h);
  [[0, '#5c1206'], [0.2, '#c8380f'], [0.5, '#ff8a3a'], [0.78, '#cc3c10'], [1, '#5c1206']].forEach(([at, color]) => glow.addColorStop(at, color));
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(70,14,4,.6)';
  c.lineWidth = 3;
  for (let y = 10; y < h; y += 16) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  c.fillStyle = '#ffe2b0';
  for (let i = 0; i < 4; i++) for (let petal = 0; petal < 5; petal++) {
    c.save();
    c.translate(w * (i + 0.5) / 4, h / 2);
    c.rotate(petal * Math.PI * 2 / 5);
    c.beginPath();
    c.ellipse(0, -22, 11, 19, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}

export function paintLobbies(c, w, h) {
  eachCell(c, w, h, (c, cw, ch, i) => {
    const wall = c.createLinearGradient(0, 0, 0, ch);
    wall.addColorStop(0, '#fff0d4');
    wall.addColorStop(0.62, '#c9a57c');
    wall.addColorStop(0.63, '#7a624c');
    wall.addColorStop(1, '#3c3028');
    c.fillStyle = wall;
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(90,62,40,.28)';
    for (let x = cw * 0.1; x < cw; x += cw * 0.2) c.fillRect(x, ch * 0.12, 5, ch * 0.5);
    c.fillStyle = '#fffaf0';
    for (const x of [0.12, 0.42, 0.72]) c.fillRect(cw * x, ch * 0.05, cw * 0.18, 12);
    c.fillStyle = 'rgba(255,240,210,.18)';
    c.fillRect(0, ch * 0.72, cw, ch * 0.05);
    if (i % 2) {
      c.fillStyle = '#4a3426';
      c.fillRect(cw * 0.2, ch * 0.5, cw * 0.6, ch * 0.2);
      c.fillStyle = '#e8d4b4';
      c.fillRect(cw * 0.18, ch * 0.48, cw * 0.64, 12);
      c.fillStyle = '#2a2430';
      c.beginPath();
      c.arc(cw * 0.5, ch * 0.36, 20, 0, Math.PI * 2);
      c.ellipse(cw * 0.5, ch * 0.47, 40, 44, 0, Math.PI, 0);
      c.fill();
    } else {
      const x = cw * rand(0.25, 0.7);
      c.fillStyle = '#e6e0d6';
      c.fillRect(x - 24, ch * 0.62, 48, ch * 0.12);
      for (let leaf = 0; leaf < 16; leaf++) {
        c.fillStyle = pick(['#2f5a34', '#477a3c', '#20482c']);
        c.beginPath();
        c.ellipse(x + rand(-34, 34), ch * rand(0.38, 0.6), 9, 34, rand(-0.9, 0.9), 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}

export function paintBlossom(c, w) {
  c.clearRect(0, 0, w, w);
  for (let i = 0; i < 46; i++) {
    const angle = rand(0, Math.PI * 2), far = Math.random() ** 0.7 * w * 0.42;
    c.save();
    c.translate(w / 2 + Math.cos(angle) * far, w / 2 + Math.sin(angle) * far);
    c.rotate(rand(0, 6));
    const size = rand(11, 18), tone = pick(['#ffffff', '#fff2f6', '#ffdbe7', '#f4bcd0']);
    for (let p = 0; p < 5; p++) {
      c.rotate(Math.PI * 2 / 5);
      c.fillStyle = tone;
      c.beginPath();
      c.ellipse(0, -size * 0.62, size * 0.4, size * 0.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#d9608a';
    c.beginPath();
    c.arc(0, 0, size * 0.2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}
