/**
 * Builds the browser-tab and home-screen icons from the IC monogram in the logo.
 *
 *   npm run make-icons
 *
 * Writes into public/: favicon.ico (32px), favicon-32.png, apple-touch-icon.png (180px),
 * icon-192.png and icon-512.png (used by site.webmanifest).
 * If the logo changes, adjust MONOGRAM so the crop frames the new mark.
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SRC = "public/logo.jpeg";
// Square around the IC monogram, as fractions of the logo's width/height
const MONOGRAM = { left: 0.205, top: 0.088, size: 0.565 };
const BACKGROUND = "#ffffff";

const { width: W, height: H } = await sharp(SRC).metadata();
const side = Math.round(Math.min(W, H) * MONOGRAM.size);
const mark = await sharp(SRC)
  .extract({ left: Math.round(W * MONOGRAM.left), top: Math.round(H * MONOGRAM.top), width: side, height: side })
  .png()
  .toBuffer();

/** The monogram centred on a square with `pad` (fraction) of space around it */
const icon = (size, pad) => {
  const inner = Math.round(size * (1 - pad * 2));
  return sharp(mark)
    .resize(inner, inner, { kernel: "lanczos3" })
    .extend({
      top: Math.floor((size - inner) / 2),
      bottom: Math.ceil((size - inner) / 2),
      left: Math.floor((size - inner) / 2),
      right: Math.ceil((size - inner) / 2),
      background: BACKGROUND,
    })
    .flatten({ background: BACKGROUND })
    .png({ compressionLevel: 9 })
    .toBuffer();
};

const fav32 = await icon(32, 0.02);
await writeFile("public/favicon-32.png", fav32);
await writeFile("public/apple-touch-icon.png", await icon(180, 0.08));
await writeFile("public/icon-192.png", await icon(192, 0.1));
// 512px icon keeps a wide margin so it survives "maskable" cropping on Android
await writeFile("public/icon-512.png", await icon(512, 0.16));

// favicon.ico: a single 32×32 PNG wrapped in an ICO header (supported by every browser)
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(fav32.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
await writeFile("public/favicon.ico", Buffer.concat([header, fav32]));

console.log("Wrote favicon.ico, favicon-32.png, apple-touch-icon.png, icon-192.png and icon-512.png in public/");
