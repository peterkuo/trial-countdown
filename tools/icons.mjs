// Project-specific minimalist calendar countdown icon (pure Node PNG generator).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - hw + r;
  const dy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
  return Math.hypot(wx - t * vx, wy - t * vy);
}

function blend(bg, fg, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    Math.round(bg[0] * (1 - a) + fg[0] * a),
    Math.round(bg[1] * (1 - a) + fg[1] * a),
    Math.round(bg[2] * (1 - a) + fg[2] * a)
  ];
}

const bgSage = [0x34, 0x57, 0x47];
const cream = [0xf5, 0xf3, 0xec];
const terra = [0xc2, 0x59, 0x3f];

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const aa = 1.4 / n;
  for (let y = 0; y < n; y++) {
    const row = y * (n * 3 + 1);
    data[row] = 0;
    const py = (y + 0.5) / n;
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / n;
      let col = bgSage;

      // Minimal calendar body outline (cream card)
      const body = sdRoundedBox(px, py, 0.5, 0.535, 0.285, 0.255, 0.068);
      const bodyFill = 1 - Math.max(0, Math.min(1, (body + aa * 0.5) / aa));
      if (bodyFill > 0) col = blend(col, cream, bodyFill);

      // Header band cut inside calendar (sage strip at top of card)
      const band = sdRoundedBox(px, py, 0.5, 0.365, 0.235, 0.042, 0.02);
      const bandAlpha = 1 - Math.max(0, Math.min(1, (band + aa * 0.5) / aa));
      if (bandAlpha > 0) col = blend(col, bgSage, bandAlpha);

      // Two calendar binding pins
      for (const pinX of [0.37, 0.63]) {
        const pin = sdRoundedBox(px, py, pinX, 0.255, 0.032, 0.072, 0.026);
        const pinAlpha = 1 - Math.max(0, Math.min(1, (pin + aa * 0.5) / aa));
        if (pinAlpha > 0) col = blend(col, cream, pinAlpha);
      }

      // Inner countdown clock circle (sage ring)
      const rDist = Math.abs(Math.hypot(px - 0.5, py - 0.595) - 0.12) - 0.021;
      const ringAlpha = 1 - Math.max(0, Math.min(1, (rDist + aa * 0.5) / aa));
      if (ringAlpha > 0) col = blend(col, bgSage, ringAlpha);

      // Clock hands pointing calmly to countdown moment
      const h1 = sdSegment(px, py, 0.5, 0.595, 0.5, 0.515) - 0.019;
      const h2 = sdSegment(px, py, 0.5, 0.595, 0.558, 0.625) - 0.019;
      const handAlpha = 1 - Math.max(0, Math.min(1, (Math.min(h1, h2) + aa * 0.5) / aa));
      if (handAlpha > 0) col = blend(col, bgSage, handAlpha);

      // Quiet terracotta reminder dot on upper-right corner of the card
      const dot = Math.hypot(px - 0.695, py - 0.365) - 0.052;
      const dotAlpha = 1 - Math.max(0, Math.min(1, (dot + aa * 0.5) / aa));
      if (dotAlpha > 0) col = blend(col, terra, dotAlpha);

      const off = row + 1 + x * 3;
      data[off] = col[0];
      data[off + 1] = col[1];
      data[off + 2] = col[2];
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
