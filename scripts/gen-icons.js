/*
 * gen-icons.js — PWA-Icons ohne Abhängigkeiten generieren (Node-Zlib, Hand-rolled PNG).
 * Zeichnet das Synapse-Mark: Signal-Blau (#2F5BFF) mit weißer Mark.
 * Varianten: "any" (runde Ecken, transparent) und "full" (vollflächig, für
 * maskable/apple-touch). Ausführen: node scripts/gen-icons.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

/* ---------- PNG-Encoder ---------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
function pngEncode(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; /* Filter: None */
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  /* Bit-Tiefe */
  ihdr[9] = 6;  /* RGBA */
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/* ---------- Geometrie ---------- */
const BLUE = [47, 91, 255];
const WHITE = [255, 255, 255];

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax, aby = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby)));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

/* mode 'any': abgerundete Ecken (transparent außen); 'full': vollflächig */
function render(size, mode, markScale) {
  const SS = 4; /* Supersampling pro Achse */
  const rgba = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const cornerR = size * 0.225;
  const s = markScale;
  const d = size * 0.185 * s;   /* Kreisabstand von der Mitte */
  const r = size * 0.125 * s;   /* Kreisradius */
  const lw = size * 0.055 * s;  /* Halbe Strichstärke */
  const a1x = half - d, a1y = half + d, a2x = half + d, a2y = half - d;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let inBg = 0, inMark = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = px + (sx + 0.5) / SS;
          const y = py + (sy + 0.5) / SS;
          let bg;
          if (mode === 'full') bg = true;
          else {
            const qx = Math.abs(x - half) - (half - cornerR);
            const qy = Math.abs(y - half) - (half - cornerR);
            bg = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) <= cornerR &&
                 Math.abs(x - half) <= half && Math.abs(y - half) <= half;
          }
          if (!bg) continue;
          inBg++;
          const inCircle = Math.hypot(x - a1x, y - a1y) <= r || Math.hypot(x - a2x, y - a2y) <= r;
          const inLine = distToSegment(x, y, a1x, a1y, a2x, a2y) <= lw;
          if (inCircle || inLine) inMark++;
        }
      }
      const total = SS * SS;
      const o = (py * size + px) * 4;
      const alphaF = inBg / total;
      if (alphaF === 0) continue; /* bleibt transparent */
      const markF = inBg ? inMark / inBg : 0;
      const bgF = 1 - markF;
      rgba[o] = Math.round(WHITE[0] * markF + BLUE[0] * bgF);
      rgba[o + 1] = Math.round(WHITE[1] * markF + BLUE[1] * bgF);
      rgba[o + 2] = Math.round(WHITE[2] * markF + BLUE[2] * bgF);
      rgba[o + 3] = Math.round(alphaF * 255);
    }
  }
  return pngEncode(size, size, rgba);
}

/* ---------- Schreiben ---------- */
const outDir = path.join(__dirname, '..', 'icons');
fs.mkdirSync(outDir, { recursive: true });
const files = [
  ['icon-192.png', render(192, 'any', 1)],
  ['icon-512.png', render(512, 'any', 1)],
  ['icon-maskable-512.png', render(512, 'full', 0.72)], /* Safe Zone für Masking */
  ['apple-touch-icon.png', render(180, 'full', 0.72)]
];
for (const [name, png] of files) {
  fs.writeFileSync(path.join(outDir, name), png);
  console.log('OK  icons/' + name + '  (' + png.length + ' Bytes)');
}
