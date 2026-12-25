/**
 * Converts the original photos in assets-src/photos into fast WebP assets in
 * public/images. Originals stay outside public/ so they are never shipped.
 * Run with: npm run images
 */
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const sourceDir = path.join(root, 'assets-src/photos');
const outDir = path.join(root, 'public/images');

const jobs = [
  // Hero: responsive widths, high priority.
  { from: 'hero.jpg', to: 'hero', widths: [800, 1392], quality: 82 },

  // About: portrait crop.
  { from: 'u5.jpg', to: 'about', widths: [640, 1200], quality: 80 },

  // Gallery: a small card image and a large lightbox image.
  { from: 'c4.jpg', to: 'gallery-quiff', widths: [640, 1200], quality: 78 },
  { from: 'c8.jpg', to: 'gallery-sidepart', widths: [640, 1200], quality: 78 },
  { from: 'u3.jpg', to: 'gallery-skinfade', widths: [640, 1400], quality: 78 },
  { from: 'p5.jpg', to: 'gallery-blend', widths: [640, 1200], quality: 78 },
  { from: 'p4.jpg', to: 'gallery-beard', widths: [640, 1200], quality: 78 },
  { from: 'u1.jpg', to: 'gallery-craft', widths: [640, 1400], quality: 78 },
  { from: 'u4.jpg', to: 'gallery-atelier', widths: [640, 1600], quality: 78 },
  { from: 'c6.jpg', to: 'gallery-tools', widths: [640, 1200], quality: 78 },
  { from: 'p3.jpg', to: 'gallery-steady', widths: [640, 1200], quality: 78 },
];

await mkdir(outDir, { recursive: true });

for (const job of jobs) {
  const input = path.join(sourceDir, job.from);
  const meta = await sharp(input).metadata();
  const widths = job.widths.filter((w, i) => i === 0 || w <= (meta.width ?? w));

  for (const width of widths) {
    if (width !== widths[widths.length - 1] && widths.length > 1) {
      // Smaller variant always gets produced, even if the source is narrow.
    }
    const suffix = width === widths[widths.length - 1] ? '' : `-${width}`;
    const output = path.join(outDir, `${job.to}${suffix}.webp`);
    const info = await sharp(input)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: job.quality, effort: 5 })
      .toFile(output);
    const size = (await stat(output)).size / 1024;
    console.log(`${job.to}${suffix}.webp  ${info.width}x${info.height}  ${size.toFixed(0)} KB`);
  }
}

// A dark, text-free social share image cropped from the hero.
await sharp(path.join(sourceDir, 'hero.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'right' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(outDir, 'og-cover.jpg'));
console.log('og-cover.jpg  1200x630');
