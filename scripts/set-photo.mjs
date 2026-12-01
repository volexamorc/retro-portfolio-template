#!/usr/bin/env node
// Puts your photo everywhere it is used:
//   npm run photo -- path/to/your-photo.jpg
// It makes three files from one picture:
//   public/home/photo.jpg   square, for the home icon and the retro photo window
//   public/about/about.jpg  portrait, for the About page
//   public/og.jpg           wide, for the preview when your link is shared
// The crop leans toward the top, where faces usually are. Add --focus=center to crop around the middle.
import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const center = args.includes("--focus=center");

if (!file) {
  console.error("Usage: npm run photo -- path/to/your-photo.jpg");
  process.exit(1);
}

const root = process.cwd();
const targets = [
  { out: "public/home/photo.jpg", w: 1000, h: 1000, up: 0.3 },
  { out: "public/about/about.jpg", w: 1500, h: 2000, up: 0.3 },
  { out: "public/og.jpg", w: 1200, h: 630, up: 0.3 },
];

try {
  const src = sharp(file, { failOn: "none" }).rotate(); // .rotate() fixes sideways phone photos
  const { width, height } = await sharp(await src.clone().toBuffer()).metadata();
  if (!width || !height) throw new Error("could not read the picture's size");
  for (const t of targets) {
    // crop to the shape, then shrink (never enlarge)
    const aspect = t.w / t.h;
    let cw = width;
    let ch = Math.round(width / aspect);
    if (ch > height) {
      ch = height;
      cw = Math.round(height * aspect);
    }
    const left = Math.round((width - cw) / 2);
    const top = Math.round((height - ch) * (center ? 0.5 : t.up));
    const scale = Math.min(1, t.w / cw);
    const outFile = path.join(root, t.out);
    mkdirSync(path.dirname(outFile), { recursive: true });
    await src
      .clone()
      .extract({ left, top, width: cw, height: ch })
      .resize(Math.round(cw * scale), Math.round(ch * scale))
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(outFile);
    const size = `${Math.round(cw * scale)} x ${Math.round(ch * scale)}`;
    console.log(`wrote ${t.out}  (${size})`);
  }
  console.log("Done. Restart `npm run dev` if it is running, and refresh the page.");
} catch (err) {
  console.error(`Could not use that picture: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
