import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = 'C:/Users/Agastya/.codex/generated_images/01a20340-3d9b-7011-80ae-ed382adf0857';
const images = [
  ['microscope', 'exec-ebfe0f12-2d3c-4d9e-930a-f8190afed5fa.png'],
  ['pipette', 'exec-8d7fccdf-f884-4fea-9648-5632c53a28e7.png'],
  ['cells', 'exec-fa272b9e-0c1c-43b0-99dc-f11f9b6a8328.png'],
  ['research-team', 'exec-4fd65415-9ebf-473b-93e9-509f909db003.png'],
];
await mkdir('public/images/hero', { recursive: true });
for (const [name, file] of images) {
  const output = `public/images/hero/${name}.webp`;
  const info = await sharp(path.join(root, file)).webp({quality:86, effort:6}).toFile(output);
  console.log(`${output}: ${info.width}×${info.height}, ${Math.round(info.size/1024)} KB`);
}
