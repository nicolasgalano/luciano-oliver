#!/usr/bin/env node
// generate-og-default.mjs
//
// Generates `public/og-default.png` — a 1200×630 PNG used as the default
// Open Graph image for every page that does not provide its own.
//
// Restriction (feature seo_metadata, R28): no external dependencies are
// allowed. The PNG is built manually using only Node built-ins:
//
//   1. PNG signature (8 bytes).
//   2. IHDR chunk:    width, height, bit depth 8, color type 2 (RGB),
//                     compression 0, filter 0, interlace 0.
//   3. IDAT chunk:    raw RGB pixel rows (each prefixed by 1 filter byte = 0)
//                     compressed with `zlib.deflateSync({ level: 9 })`.
//   4. IEND chunk.    (zero-length).
//
// CRC32 is computed inline with the standard PNG polynomial (0xEDB88320),
// no external table required.
//
// Visual content: solid dark background `#0B0B0F` (matches the dark theme)
// with a horizontal white bar `#FAFAFA` at rows 280–349, cols 200–999 — a
// minimalist underline. Two distinct colors ensure validators see a real
// image (not a flat 1×1 transparent placeholder).
//
// Run:  node scripts/generate-og-default.mjs
// Out:  ../public/og-default.png

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { Buffer } from "node:buffer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WIDTH = 1200;
const HEIGHT = 630;

// Colors (RGB).
const BG = [0x0b, 0x0b, 0x0f]; // dark.
const FG = [0xfa, 0xfa, 0xfa]; // white-ish.

// Underline rectangle (row/col ranges, end-exclusive).
const BAR_ROW_START = 280;
const BAR_ROW_END = 350;
const BAR_COL_START = 200;
const BAR_COL_END = 1000;

// PNG signature: 89 50 4E 47 0D 0A 1A 0A
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// --- CRC32 (PNG polynomial, reflected) --------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// --- Chunk builder ----------------------------------------------------------
function buildChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);

  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

// --- IHDR -------------------------------------------------------------------
function buildIHDR(width, height) {
  const data = Buffer.alloc(13);
  data.writeUInt32BE(width, 0);
  data.writeUInt32BE(height, 4);
  data[8] = 8; // bit depth.
  data[9] = 2; // color type (RGB).
  data[10] = 0; // compression method (deflate).
  data[11] = 0; // filter method.
  data[12] = 0; // interlace method.
  return buildChunk("IHDR", data);
}

// --- Pixel array ------------------------------------------------------------
function buildRawPixels() {
  const bytesPerPixel = 3;
  const rowSize = 1 + WIDTH * bytesPerPixel; // 1 filter byte + pixel data.
  const raw = Buffer.alloc(HEIGHT * rowSize);

  for (let y = 0; y < HEIGHT; y++) {
    const rowOffset = y * rowSize;
    raw[rowOffset] = 0; // filter type = None.

    const inBar = y >= BAR_ROW_START && y < BAR_ROW_END;
    for (let x = 0; x < WIDTH; x++) {
      const pxOffset = rowOffset + 1 + x * bytesPerPixel;
      const useFg = inBar && x >= BAR_COL_START && x < BAR_COL_END;
      const color = useFg ? FG : BG;
      raw[pxOffset] = color[0];
      raw[pxOffset + 1] = color[1];
      raw[pxOffset + 2] = color[2];
    }
  }

  return raw;
}

// --- IDAT -------------------------------------------------------------------
function buildIDAT(rawPixels) {
  const compressed = deflateSync(rawPixels, { level: 9 });
  return buildChunk("IDAT", compressed);
}

// --- IEND -------------------------------------------------------------------
function buildIEND() {
  return buildChunk("IEND", Buffer.alloc(0));
}

// --- Main -------------------------------------------------------------------
function main() {
  const ihdr = buildIHDR(WIDTH, HEIGHT);
  const idat = buildIDAT(buildRawPixels());
  const iend = buildIEND();

  const png = Buffer.concat([PNG_SIGNATURE, ihdr, idat, iend]);

  const here = path.dirname(fileURLToPath(import.meta.url));
  const outDir = path.resolve(here, "..", "public");
  const outFile = path.join(outDir, "og-default.png");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, png);

  // eslint-disable-next-line no-console
  console.log(
    `Wrote ${outFile} (${png.length} bytes, ${WIDTH}×${HEIGHT}).`,
  );
}

main();
