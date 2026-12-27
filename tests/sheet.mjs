// Combines screenshots into one contact sheet: node tests/sheet.mjs <dir> <prefix> <cols> <cellWidth>
import sharp from 'sharp'; import { readdirSync } from 'node:fs';
const [dir, prefix, cols, cw] = process.argv.slice(2); const c = +cols, w = +cw;
const files = readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith('.jpg') && !f.includes('sheet')).sort();
const imgs = await Promise.all(files.map((f) => sharp(`${dir}/${f}`).resize(w).toBuffer({ resolveWithObject: true })));
const h = imgs[0].info.height;
await sharp({ create: { width: c * (w + 8), height: Math.ceil(imgs.length / c) * (h + 8), channels: 3, background: '#f0f' } })
  .composite(imgs.map((im, i) => ({ input: im.data, left: (i % c) * (w + 8), top: Math.floor(i / c) * (h + 8) }))).jpeg({ quality: 80 }).toFile(`${dir}/sheet-${prefix}.jpg`);
