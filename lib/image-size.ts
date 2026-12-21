import fs from "node:fs";
import path from "node:path";

export interface ImageSize {
  width: number;
  height: number;
}

function readPngSize(buf: Buffer): ImageSize | null {
  if (buf.length < 24) return null;
  if (buf.subarray(0, 8).toString("binary") !== "\x89PNG\r\n\x1a\n") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function readJpegSize(buf: Buffer): ImageSize | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;

  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = buf[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }
    if (marker === 0xda) break;

    const segmentLength = buf.readUInt16BE(offset + 2);
    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isSof) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }

    offset += 2 + segmentLength;
  }

  return null;
}

/** Intrinsic size of a file under `public/`, or null if it cannot be read. */
export function getPublicImageSize(src: string): ImageSize | null {
  if (!src.startsWith("/")) return null;

  const filePath = path.join(process.cwd(), "public", src);
  if (!fs.existsSync(filePath)) return null;

  const buf = fs.readFileSync(filePath);
  return readPngSize(buf) ?? readJpegSize(buf);
}
