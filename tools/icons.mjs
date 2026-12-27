// Minimalist Nordic payslip / ledger icon for dk-lon-netto (DK Net Salary & Tax).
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      // Clean rounded-card silhouette with 3 horizontal ledger lines & subtle gold net bar
      const inCard = nx >= 0.24 && nx <= 0.76 && ny >= 0.18 && ny <= 0.82;
      const line1 = inCard && nx >= 0.32 && nx <= 0.68 && ny >= 0.30 && ny <= 0.36;
      const line2 = inCard && nx >= 0.32 && nx <= 0.60 && ny >= 0.44 && ny <= 0.50;
      const line3 = inCard && nx >= 0.32 && nx <= 0.68 && ny >= 0.62 && ny <= 0.70;
      const cardBorder = inCard && (nx <= 0.275 || nx >= 0.725 || ny <= 0.215 || ny >= 0.785);
      let color = 0x2f5746; // Nordic pine green
      if (line3) color = 0xd4a853; // Warm gold net pay bar
      else if (line1 || line2 || cardBorder) color = 0xf5f3ec; // Warm paper ink
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
