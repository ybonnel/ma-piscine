import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTerraceTileTexture(repeatX = 6, repeatY = 9) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8beac';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 2;
  const size = 512 / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * size;
      const y = ty * size;
      const baseL = 204 + ((tx * 7 + ty * 13) % 14) - 7;
      ctx.fillStyle = `rgb(${baseL + 10}, ${baseL + 2}, ${baseL - 12})`;
      ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

      // Subtle natural stone/travertine speckles & damp patches
      for (let i = 0; i < 420; i++) {
        const px = x + 3 + Math.random() * (size - 6);
        const py = y + 3 + Math.random() * (size - 6);
        const r = 1 + Math.random() * 5;
        const delta = Math.random() > 0.5 ? 10 : -12;
        ctx.fillStyle = `rgba(${baseL + delta}, ${baseL + delta - 4}, ${baseL + delta - 14}, 0.14)`;
        ctx.fillRect(px, py, r * 1.6, r);
      }

      // Grout lines
      ctx.strokeStyle = 'rgba(110, 102, 90, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createStoneWallTexture(repeatX = 4, repeatY = 1.5) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  // Mortar background
  ctx.fillStyle = '#9f9682';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const rowH = 512 / rows;
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    let x = -rand() * 30;
    const y = r * rowH;
    while (x < 512) {
      const w = 42 + rand() * 78;
      const h = rowH - 3 - rand() * 3;
      const tone = 175 + Math.floor(rand() * 42);
      const warm = Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${tone + warm}, ${tone + warm - 7}, ${tone - 22})`;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w - 4, h, 4);
      ctx.fill();

      // Stone weathering & dark moss streaks
      for (let i = 0; i < 16; i++) {
        const sx = x + 4 + rand() * (w - 8);
        const sy = y + 4 + rand() * (h - 6);
        const dark = rand() > 0.35;
        ctx.fillStyle = dark ? 'rgba(72,66,54,0.16)' : 'rgba(240,234,218,0.18)';
        ctx.fillRect(sx, sy, 3 + rand() * 10, 2 + rand() * 6);
      }
      x += w;
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createWoodTexture(baseHex = '#a68256', repeatX = 1, repeatY = 3) {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 256;
    const w = 1 + Math.random() * 4;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(58, 38, 18, 0.14)' : 'rgba(225, 198, 155, 0.12)';
    ctx.fillRect(x, 0, w, 512);
  }
  // Subtle wood knots
  for (let k = 0; k < 5; k++) {
    const kx = 20 + Math.random() * 216;
    const ky = 40 + Math.random() * 432;
    ctx.fillStyle = 'rgba(70, 44, 22, 0.22)';
    ctx.beginPath();
    ctx.ellipse(kx, ky, 4 + Math.random() * 4, 14 + Math.random() * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createSlattedCoverTexture(repeatX = 1, repeatY = 18) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ecebe6';
  ctx.fillRect(0, 0, 256, 256);

  const slats = 8;
  const h = 256 / slats;
  for (let i = 0; i < slats; i++) {
    const y = i * h;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0.0, '#d5d4ce');
    grad.addColorStop(0.18, '#f3f2ed');
    grad.addColorStop(0.75, '#e8e7e1');
    grad.addColorStop(0.95, '#b8b7b0');
    grad.addColorStop(1.0, '#8d8c85');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 256, h);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createGravelTexture(repeatX = 2, repeatY = 16) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9b9a96';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 2 + Math.random() * 4.5;
    const ry = 1.5 + Math.random() * 3.5;
    const v = 165 + Math.floor(Math.random() * 78);
    ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 5})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createEarthTexture(repeatX = 10, repeatY = 10) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5f4632';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle rake/wheel tracks & clods
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 6;
    const dark = Math.random() > 0.45;
    ctx.fillStyle = dark ? 'rgba(48, 32, 20, 0.35)' : 'rgba(128, 98, 70, 0.28)';
    ctx.fillRect(x, y, r * 1.4, r);
  }
  // Sparse tiny grass/leaf flecks
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.6 ? 'rgba(78, 102, 44, 0.45)' : 'rgba(155, 128, 86, 0.35)';
    ctx.fillRect(x, y, 3, 2);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createGrassTexture(repeatX = 12, repeatY = 12) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4e7a35';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const g = 92 + Math.floor(Math.random() * 65);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.62)}, ${g}, ${Math.floor(g * 0.42)}, 0.45)`;
    ctx.fillRect(x, y, 2, 5 + Math.random() * 5);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createRoofTileTexture(repeatX = 6, repeatY = 4) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b684d';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 8;
  const colW = 256 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * colW;
    const grad = ctx.createLinearGradient(x, 0, x + colW, 0);
    grad.addColorStop(0.0, '#6a4d38');
    grad.addColorStop(0.35, '#a87d5a');
    grad.addColorStop(0.7, '#997151');
    grad.addColorStop(1.0, '#5a402e');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, colW, 256);
  }
  // Horizontal overlap lines
  ctx.strokeStyle = 'rgba(55, 38, 25, 0.45)';
  ctx.lineWidth = 3;
  for (let y = 32; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createPlasterTexture(hex = '#dbd6c8', repeatX = 2, repeatY = 2) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createPoolLinerTexture(repeatX = 4, repeatY = 8) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#38a6be';
  ctx.fillRect(0, 0, 256, 256);

  const step = 16;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const shift = Math.floor((Math.random() - 0.5) * 16);
      ctx.fillStyle = `rgb(${54 + shift}, ${166 + shift}, ${192 + shift})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createCanisseTextures(repeatX = 3, repeatY = 2) {
  const W = 1024;
  const H = 512;
  const cColor = makeCanvas(W, H);
  const cAlpha = makeCanvas(W, H);
  const cBump = makeCanvas(W, H);
  const ctxC = cColor.getContext('2d');
  const ctxA = cAlpha.getContext('2d');
  const ctxB = cBump.getContext('2d');

  // Transparent / dark background for micro-gaps between reed stalks
  ctxC.fillStyle = '#3b2e1d';
  ctxC.fillRect(0, 0, W, H);
  ctxA.fillStyle = '#000000';
  ctxA.fillRect(0, 0, W, H);
  ctxB.fillStyle = '#000000';
  ctxB.fillRect(0, 0, W, H);

  let seed = 7919;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Natural dried reed / bamboo palette (golden straw, honey, weathered tan, toasted brown)
  const palette = [
    [206, 178, 122],
    [192, 159, 102],
    [219, 195, 144],
    [176, 141, 86],
    [160, 128, 78],
    [199, 175, 128],
    [146, 118, 74],
    [212, 184, 126],
  ];

  // Draw tightly packed, thin, slightly irregular natural reed stalks along Y
  let x = 0;
  while (x < W) {
    const stalkW = 6.5 + rand() * 5.0; // crisp natural reeds readable even on mobile
    const gap = 1.5 + rand() * 2.2;    // organic light gaps letting dappled sun filter through
    const base = palette[Math.floor(rand() * palette.length)];
    const shift = (rand() - 0.5) * 18;
    const r = Math.max(60, Math.min(245, base[0] + shift));
    const g = Math.max(50, Math.min(235, base[1] + shift * 0.9));
    const b = Math.max(35, Math.min(200, base[2] + shift * 0.7));

    // Cylindrical shading across each reed's width
    const gradC = ctxC.createLinearGradient(x, 0, x + stalkW, 0);
    gradC.addColorStop(0.0, `rgb(${Math.round(r * 0.58)}, ${Math.round(g * 0.55)}, ${Math.round(b * 0.50)})`);
    gradC.addColorStop(0.32, `rgb(${Math.round(r * 1.06)}, ${Math.round(g * 1.04)}, ${Math.round(b * 1.0)})`);
    gradC.addColorStop(0.65, `rgb(${Math.round(r * 0.95)}, ${Math.round(g * 0.93)}, ${Math.round(b * 0.88)})`);
    gradC.addColorStop(1.0, `rgb(${Math.round(r * 0.52)}, ${Math.round(g * 0.49)}, ${Math.round(b * 0.45)})`);
    ctxC.fillStyle = gradC;
    ctxC.fillRect(x, 0, stalkW, H);

    // Alpha: solid reed body
    ctxA.fillStyle = '#ffffff';
    ctxA.fillRect(x, 0, stalkW, H);

    // Bump: cylindrical ridge
    const gradB = ctxB.createLinearGradient(x, 0, x + stalkW, 0);
    gradB.addColorStop(0.0, '#222222');
    gradB.addColorStop(0.45, '#f0f0f0');
    gradB.addColorStop(1.0, '#1e1e1e');
    ctxB.fillStyle = gradB;
    ctxB.fillRect(x, 0, stalkW, H);

    // Longitudinal dry reed fiber striations
    for (let s = 0; s < 2; s++) {
      const fx = x + 1 + rand() * Math.max(1, stalkW - 2);
      ctxC.fillStyle = rand() > 0.5 ? 'rgba(65,45,20,0.22)' : 'rgba(250,238,205,0.18)';
      ctxC.fillRect(fx, 0, 0.9, H);
    }

    // Characteristic dark reed/bamboo nodes (nœuds) along the stalk
    const nodeCount = 2 + Math.floor(rand() * 3);
    for (let n = 0; n < nodeCount; n++) {
      const ny = Math.floor(rand() * H);
      ctxC.fillStyle = 'rgba(72, 50, 24, 0.68)';
      ctxC.fillRect(x, ny, stalkW, 3);
      ctxC.fillStyle = 'rgba(232, 212, 164, 0.45)';
      ctxC.fillRect(x, ny + 3, stalkW, 2);
      ctxB.fillStyle = '#ffffff';
      ctxB.fillRect(x, ny, stalkW, 4);
    }

    // Subtle weathering blotches along reed
    for (let w = 0; w < 3; w++) {
      const wy = rand() * H;
      const wh = 12 + rand() * 36;
      ctxC.fillStyle = rand() > 0.5 ? 'rgba(85, 65, 38, 0.14)' : 'rgba(240, 224, 185, 0.12)';
      ctxC.fillRect(x, wy, stalkW, wh);
    }

    x += stalkW + gap;
  }

  // Galvanized wire weaving rows binding the reeds together horizontally
  const wireRows = [85, 256, 427];
  for (const wy of wireRows) {
    // Dark wire shadow
    ctxC.fillStyle = 'rgba(30, 26, 22, 0.72)';
    ctxC.fillRect(0, wy + 1, W, 3.5);
    // Metallic wire highlight
    ctxC.fillStyle = '#6c727a';
    ctxC.fillRect(0, wy, W, 2.2);
    ctxA.fillStyle = '#ffffff';
    ctxA.fillRect(0, wy, W, 3);
    ctxB.fillStyle = '#d8d8d8';
    ctxB.fillRect(0, wy, W, 3);
  }

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    alphaMap: finalizeTexture(cAlpha, repeatX, repeatY, false),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}
