import { readFileSync } from "node:fs";
import path from "node:path";

// reads the width and height of a JPEG or PNG in /public. Runs at build time.
// Returns null if the file is missing or is another type.
export function publicImageSize(src: string): { width: number; height: number } | null {
  try {
    const buf = readFileSync(path.join(process.cwd(), "public", decodeURIComponent(src)));
    if (buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        // markers without a length
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
          i += marker === 0xff ? 1 : 2;
          continue;
        }
        // the size is stored in the start-of-frame marker
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch {}
  return null;
}
