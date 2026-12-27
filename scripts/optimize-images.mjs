// Turns every image in /photos into responsive AVIF + WebP in /public/images.
// To replace a picture: overwrite photos/<name>.jpg with the new one, then run `npm run images`.
import sharp from 'sharp';
import { mkdir, readdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const WIDTHS = [640, 1080, 1600, 2400];
const OUT = 'public/images';
sharp.concurrency(2);
await mkdir(OUT, { recursive: true });

const manifest = {};
for (const file of (await readdir('photos')).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()) {
  const name = path.parse(file).name;
  const src = path.join('photos', file);
  const { width, height } = await sharp(src).rotate().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];
  manifest[name] = { width, height, widths };
  for (const w of widths) {
    for (const [ext, options] of [['avif', { quality: 52, effort: 3 }], ['webp', { quality: 76 }]]) {
      const out = `${OUT}/${name}-${w}.${ext}`;
      const fresh = await stat(out).then(async (o) => o.mtimeMs > (await stat(src)).mtimeMs, () => false);
      if (!fresh) await sharp(src).rotate().resize(w).toFormat(ext, options).toFile(out);
    }
  }
  console.log(name, width, height, widths.join(' '));
}
// Transparent cut-outs for the scroll animation: the side-profile truck and its spinning wheel rim.
for (const [name, widths] of [['truck', [900, 1600, 2388]], ['rim', [160]]]) {
  for (const w of widths) await sharp(`photos/sprites/${name}.png`).resize(w).webp({ quality: 82, alphaQuality: 90 }).toFile(`${OUT}/${name}-${w}.webp`);
}
// Whole trucks on a transparent background, with their ground shadow. They can overlap type or sit on any colour.
const cutouts = {};
for (const file of (await readdir('photos/cutouts')).filter((f) => f.endsWith('.webp')).sort()) {
  const name = path.parse(file).name;
  const { width, height } = await sharp(`photos/cutouts/${file}`).metadata();
  const widths = [...new Set([640, 1100, 1600, 2200].map((w) => Math.min(w, width)))];
  cutouts[name] = { width, height, widths };
  for (const w of widths) {
    const out = `${OUT}/cut-${name}-${w}.webp`;
    const fresh = await stat(out).then(async (o) => o.mtimeMs > (await stat(`photos/cutouts/${file}`)).mtimeMs, () => false);
    if (!fresh) await sharp(`photos/cutouts/${file}`).resize(w).webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile(out);
  }
}
// Share card: the hero truck on brand orange.
const truck = await sharp('photos/cutouts/power-only.webp').resize(980).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#E87524' } }).composite([{ input: truck, left: 110, top: 34 }]).jpeg({ quality: 84 }).toFile(`${OUT}/share.jpg`);
await writeFile('src/data/cutout-manifest.json', JSON.stringify(cutouts, null, 2) + '\n');
await writeFile('src/data/image-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
