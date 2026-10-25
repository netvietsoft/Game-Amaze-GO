#!/usr/bin/env node
/**
 * Pure Node.js PNG Atlas Cropper for NextAI Amaze GO! (v1.35.0)
 * Reads decoded atlas PNGs from assets/images/atlases/ and crops individual
 * game/UI sprites into assets/images/sprites_extracted/*.png using sprite_atlases_meta.json.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const ATLAS_DIR = path.join(ROOT_DIR, 'assets', 'images', 'atlases');
const OUT_EXTRACTED = path.join(ROOT_DIR, 'assets', 'images', 'sprites_extracted');
const OUT_SPRITES = path.join(ROOT_DIR, 'assets', 'images', 'sprites');

fs.mkdirSync(OUT_EXTRACTED, { recursive: true });
fs.mkdirSync(OUT_SPRITES, { recursive: true });

function decodePngToRgbaTopDown(pngBuf) {
  let pos = 8;
  let width = 0, height = 0, colorType = 6;
  const idatChunks = [];
  while (pos < pngBuf.length) {
    const len = pngBuf.readUInt32BE(pos);
    const type = pngBuf.toString('ascii', pos + 4, pos + 8);
    const data = pngBuf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 4);
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const out = Buffer.alloc(width * height * 4);
  const prevRow = Buffer.alloc(stride);
  const curRow = Buffer.alloc(stride);

  function paeth(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  }

  let srcPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[srcPos++];
    for (let i = 0; i < stride; i++) {
      const xByte = raw[srcPos++];
      const a = i >= bpp ? curRow[i - bpp] : 0;
      const b = prevRow[i];
      const c = i >= bpp ? prevRow[i - bpp] : 0;
      let val = xByte;
      if (filter === 1) val = (xByte + a) & 0xff;
      else if (filter === 2) val = (xByte + b) & 0xff;
      else if (filter === 3) val = (xByte + ((a + b) >>> 1)) & 0xff;
      else if (filter === 4) val = (xByte + paeth(a, b, c)) & 0xff;
      curRow[i] = val;
    }
    if (bpp === 4) {
      curRow.copy(out, y * width * 4, 0, stride);
    } else {
      for (let x = 0; x < width; x++) {
        const dIdx = (y * width + x) * 4;
        out[dIdx] = curRow[x * 3];
        out[dIdx + 1] = curRow[x * 3 + 1];
        out[dIdx + 2] = curRow[x * 3 + 2];
        out[dIdx + 3] = 255;
      }
    }
    curRow.copy(prevRow);
  }
  return { width, height, rgba: out };
}

function encodeRgbaTopDownToPng(width, height, rgbaTopDown) {
  const rowBytes = width * 4 + 1;
  const rawData = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const dstRow = y * rowBytes;
    rawData[dstRow] = 0;
    rgbaTopDown.copy(rawData, dstRow + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(rawData);
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function cropRect(atlasDecoded, x, y, w, h) {
  const ix = Math.max(0, Math.round(x));
  const iy = Math.max(0, Math.round(y));
  const iw = Math.min(atlasDecoded.width - ix, Math.max(1, Math.round(w)));
  const ih = Math.min(atlasDecoded.height - iy, Math.max(1, Math.round(h)));
  const sub = Buffer.alloc(iw * ih * 4);
  for (let row = 0; row < ih; row++) {
    const srcStart = ((iy + row) * atlasDecoded.width + ix) * 4;
    atlasDecoded.rgba.copy(sub, row * iw * 4, srcStart, srcStart + iw * 4);
  }
  return encodeRgbaTopDownToPng(iw, ih, sub);
}

const meta = JSON.parse(fs.readFileSync(path.join(ATLAS_DIR, 'sprite_atlases_meta.json'), 'utf8'));
const targetBundles = new Set([
  'sprite_home',
  'sprite_game',
  'sprite_arrow3d',
  'sprite_arrowclashgame',
  'sprite_arrowclashui',
  'sprite_catescape',
  'sprite_octaarrowsgame',
  'sprite_sharkrun',
  'sprite_sharkrunboat',
  'sprite_linkdotsgame',
  'sprite_oneline',
  'sprite_timeattackgame',
  'sprite_dailychallenge',
  'sprite_tarot',
  'sprite_zodiac',
  'sprite_pinata',
  'sprite_trophy',
  'sprite_thunder',
  'sprite_hint',
  'sprite_spring',
  'sprite_radar',
  'sprite_rank',
  'sprite_battle'
]);

const atlasCache = new Map();
let croppedCount = 0;

for (const s of Object.values(meta.sprites)) {
  if (!targetBundles.has(s.bundle) || !s.atlasFile) continue;
  const atlasPath = path.join(ATLAS_DIR, s.atlasFile);
  if (!fs.existsSync(atlasPath)) continue;

  if (!atlasCache.has(s.atlasFile)) {
    try {
      atlasCache.set(s.atlasFile, decodePngToRgbaTopDown(fs.readFileSync(atlasPath)));
    } catch (e) {
      atlasCache.set(s.atlasFile, null);
    }
  }
  const dec = atlasCache.get(s.atlasFile);
  if (!dec) continue;

  const safeName = s.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const outPng = cropRect(dec, s.x, s.y, s.width, s.height);
  fs.writeFileSync(path.join(OUT_EXTRACTED, `${safeName}.png`), outPng);
  croppedCount++;
}

// Map canonical sprite PNG names in assets/images/sprites/ to real cropped game sprites
const canonicalSpriteMap = {
  'arrow_normal.png': 'PipelineArrowHead.png',
  'arrow_spring.png': 'Spring01.png',
  'arrow_bomb.png': 'thundericongame.png',
  'arrow_portal.png': 'CircleImg01.png',
  'arrow_blackhole.png': 'CircleImg02.png',
  'booster_hint.png': 'bulb.png',
  'booster_thunder.png': 'thundericonui.png',
  'mascot_arrowcat.png': 'icon_fish_main.png',
  'shark_boat.png': 'SharkCard.png',
  'tarot_card.png': 'img_taluo_banner.png',
  'pinata_candy.png': 'Pinata_node_pinata_01.png',
  'trophy_gold.png': 'DailyTrophyOn1.png'
};

for (const [canonFile, extractedFile] of Object.entries(canonicalSpriteMap)) {
  const src = path.join(OUT_EXTRACTED, extractedFile);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(OUT_SPRITES, canonFile));
  }
}

console.log(`Cropped ${croppedCount} individual real game sprites into assets/images/sprites_extracted/ and mapped 12 canonical sprites!`);
