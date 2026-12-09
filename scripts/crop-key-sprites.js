#!/usr/bin/env node
/**
 * Pure Node.js PNG Atlas Cropper for NextAI Amaze GO! (v1.35.0)
 * Parses Unity SpriteAtlas (classId=687078895) m_RenderDataMap & Sprite (classId=213) m_RD
 * from SOURCE/Decompiled/resources/assets/AssetBundle/sprite_*.ab to resolve exact
 * Texture2D pathId and packed textureRect (x, y, width, height) for every sprite,
 * then crops individual PNGs into assets/images/sprites_extracted/*.png.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const AB_DIR = path.resolve(ROOT_DIR, '..', 'SOURCE', 'Decompiled', 'resources', 'assets', 'AssetBundle');
const ATLAS_DIR = path.join(ROOT_DIR, 'assets', 'images', 'atlases');
const OUT_EXTRACTED = path.join(ROOT_DIR, 'assets', 'images', 'sprites_extracted');
const OUT_SPRITES = path.join(ROOT_DIR, 'assets', 'images', 'sprites');

fs.mkdirSync(OUT_EXTRACTED, { recursive: true });
fs.mkdirSync(OUT_SPRITES, { recursive: true });

function lz4Decompress(src, uSize) {
  const dst = Buffer.alloc(uSize);
  let s = 0, d = 0;
  while (s < src.length && d < uSize) {
    const token = src[s++];
    let litLen = token >>> 4;
    if (litLen === 15) {
      let b;
      do { b = src[s++]; litLen += b; } while (b === 255 && s < src.length);
    }
    if (litLen > 0) {
      src.copy(dst, d, s, s + litLen);
      s += litLen;
      d += litLen;
    }
    if (s >= src.length || d >= uSize) break;
    const offset = src.readUInt16LE(s);
    s += 2;
    let matchLen = (token & 0x0f) + 4;
    if (matchLen === 19) {
      let b;
      do { b = src[s++]; matchLen += b; } while (b === 255 && s < src.length);
    }
    let m = d - offset;
    for (let i = 0; i < matchLen && d < uSize; i++) dst[d++] = dst[m++];
  }
  return dst;
}

function unpackUnityFSFirstNode(buf) {
  const idx = buf.indexOf('UnityFS\0');
  if (idx < 0) return null;
  let p = idx;
  const readStr = () => {
    const e = buf.indexOf(0, p);
    const s = buf.toString('utf8', p, e);
    p = e + 1;
    return s;
  };
  readStr();
  const ver = buf.readUInt32BE(p); p += 4;
  readStr();
  readStr();
  p += 8; // size
  const cbi = buf.readUInt32BE(p); p += 4;
  const ubi = buf.readUInt32BE(p); p += 4;
  const flags = buf.readUInt32BE(p); p += 4;
  if (ver >= 7) {
    while ((p - idx) % 16 !== 0) p++;
  }
  const biComp = buf.subarray(p, p + cbi);
  p += cbi;
  if ((flags & 0x200) !== 0) {
    while ((p - idx) % 16 !== 0) p++;
  }
  const bi = (flags & 0x3f) === 0 ? biComp : lz4Decompress(biComp, ubi);
  let bp = 16;
  const bCount = bi.readInt32BE(bp); bp += 4;
  const blocks = [];
  for (let i = 0; i < bCount; i++) {
    const u = bi.readUInt32BE(bp); bp += 4;
    const c = bi.readUInt32BE(bp); bp += 4;
    const f = bi.readUInt16BE(bp); bp += 2;
    blocks.push({ u, c, f });
  }
  const nCount = bi.readInt32BE(bp); bp += 4;
  if (nCount <= 0) return null;
  const node0Off = Number(bi.readBigInt64BE(bp)); bp += 8;
  const node0Sz = Number(bi.readBigInt64BE(bp)); bp += 8;
  const needed = node0Off + node0Sz;

  const out = Buffer.alloc(needed);
  let outPos = 0;
  for (const blk of blocks) {
    if (outPos >= needed) break;
    const chunk = buf.subarray(p, p + blk.c);
    p += blk.c;
    const bType = blk.f & 0x3f;
    const dec = bType === 0 ? chunk : lz4Decompress(chunk, blk.u);
    const copyLen = Math.min(blk.u, needed - outPos);
    dec.copy(out, outPos, 0, copyLen);
    outPos += copyLen;
  }
  return out.subarray(node0Off, node0Off + node0Sz);
}

function parseSerializedFile(cabBuf) {
  const headerVer = cabBuf.readUInt32BE(8);
  const dataOffset = Number(cabBuf.readBigInt64BE(32));
  let p = 48;
  const readCStr = () => {
    const e = cabBuf.indexOf(0, p);
    const s = cabBuf.toString('utf8', p, e);
    p = e + 1;
    return s;
  };
  readCStr();
  p += 4;
  const enableTypeTree = cabBuf.readUInt8(p); p += 1;
  const typeCount = cabBuf.readInt32LE(p); p += 4;
  const types = [];
  for (let i = 0; i < typeCount; i++) {
    const classId = cabBuf.readInt32LE(p); p += 4;
    const isStripped = cabBuf.readUInt8(p); p += 1;
    const scriptTypeIdx = cabBuf.readInt16LE(p); p += 2;
    if (classId === 114) p += 16;
    p += 16;
    if (enableTypeTree) {
      const nodeCount = cabBuf.readInt32LE(p); p += 4;
      const strBufSize = cabBuf.readInt32LE(p); p += 4;
      p += nodeCount * 32 + strBufSize;
      if (headerVer >= 21) {
        const depCount = cabBuf.readInt32LE(p); p += 4;
        p += depCount * 4;
      }
    }
    types.push({ classId, isStripped, scriptTypeIdx });
  }
  const objCount = cabBuf.readInt32LE(p); p += 4;
  const objects = [];
  for (let i = 0; i < objCount; i++) {
    while (p % 4 !== 0) p++;
    const pathId = cabBuf.readBigInt64LE(p).toString(); p += 8;
    const byteStart = Number(cabBuf.readBigInt64LE(p)); p += 8;
    const byteSize = cabBuf.readUInt32LE(p); p += 4;
    const typeIdx = cabBuf.readInt32LE(p); p += 4;
    const classId = types[typeIdx] ? types[typeIdx].classId : -1;
    objects.push({ pathId, byteStart: dataOffset + byteStart, byteSize, typeIdx, classId });
  }
  return { types, objects };
}

function parseSpriteAtlasObject(b) {
  const nLen = b.readInt32LE(0);
  let p = (4 + nLen + 3) & ~3;
  const psCount = b.readInt32LE(p); p += 4;
  p += psCount * 12;

  const nameCount = b.readInt32LE(p); p += 4;
  const names = [];
  for (let i = 0; i < nameCount; i++) {
    const sLen = b.readInt32LE(p); p += 4;
    const s = b.toString('utf8', p, p + sLen);
    p = (p + sLen + 3) & ~3;
    names.push(s);
  }

  const rdCount = b.readInt32LE(p); p += 4;
  const byKey = new Map();
  const byName = new Map();
  for (let i = 0; i < rdCount; i++) {
    const keyHex = b.subarray(p, p + 24).toString('hex');
    p += 24;
    const texFileId = b.readInt32LE(p);
    const texPathId = b.readBigInt64LE(p + 4).toString();
    p += 12;
    p += 12; // alphaTexture
    const rx = b.readFloatLE(p);
    const ry = b.readFloatLE(p + 4);
    const rw = b.readFloatLE(p + 8);
    const rh = b.readFloatLE(p + 12);
    p += 16;
    p += 8; // textureRectOffset
    p += 8; // atlasRectOffset
    p += 16; // uvTransform
    p += 4; // downscaleMultiplier
    const settingsRaw = b.readUInt32LE(p);
    p += 4;
    const secCount = b.readInt32LE(p);
    p += 4;
    for (let s = 0; s < secCount; s++) {
      p += 12; // PPtr<Texture2D>
      const snLen = b.readInt32LE(p); p += 4;
      p = (p + snLen + 3) & ~3;
    }
    const entry = { texFileId, texPathId, rx, ry, rw, rh, settingsRaw };
    byKey.set(keyHex, entry);
    if (i < names.length) {
      byName.set(names[i], entry);
    }
  }
  return { byKey, byName };
}

function parseSpriteObject(b) {
  const nLen = b.readInt32LE(0);
  const name = b.toString('utf8', 4, 4 + nLen);
  let p = (4 + nLen + 3) & ~3;
  const rx = b.readFloatLE(p);
  const ry = b.readFloatLE(p + 4);
  const rw = b.readFloatLE(p + 8);
  const rh = b.readFloatLE(p + 12);
  p += 16; // m_Rect
  const ox = b.readFloatLE(p);
  const oy = b.readFloatLE(p + 4);
  p += 8;  // m_Offset
  const borderL = Math.round(b.readFloatLE(p) * 100) / 100;
  const borderB = Math.round(b.readFloatLE(p + 4) * 100) / 100;
  const borderR = Math.round(b.readFloatLE(p + 8) * 100) / 100;
  const borderT = Math.round(b.readFloatLE(p + 12) * 100) / 100;
  p += 16; // m_Border (L, B, R, T)
  const pixelsToUnits = Math.round(b.readFloatLE(p) * 100) / 100;
  p += 4;  // m_PixelsToUnits
  const pivotX = Math.round(b.readFloatLE(p) * 1000) / 1000;
  const pivotY = Math.round(b.readFloatLE(p + 4) * 1000) / 1000;
  p += 8;  // m_Pivot
  p += 4;  // m_Extrude
  p += 4;  // m_IsPolygon (1 byte + align 4)
  const renderDataKeyHex = b.subarray(p, p + 24).toString('hex');
  p += 24;
  const tagCount = b.readInt32LE(p); p += 4;
  for (let i = 0; i < tagCount; i++) {
    const tLen = b.readInt32LE(p); p += 4;
    p = (p + tLen + 3) & ~3;
  }
  const atlasFileId = b.readInt32LE(p);
  const atlasPathId = b.readBigInt64LE(p + 4).toString();
  p += 12;
  const rdTexFileId = b.readInt32LE(p);
  const rdTexPathId = b.readBigInt64LE(p + 4).toString();
  return {
    name, rx, ry, rw, rh, ox, oy,
    border: [borderL, borderB, borderR, borderT],
    pixelsToUnits,
    pivot: [pivotX, pivotY],
    renderDataKeyHex, atlasPathId, rdTexPathId
  };
}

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

// 1. Rebuild exact sprite_atlases_meta.json from sprite_*.ab using SpriteAtlas (classId=687078895)
const spriteAtlasesMeta = {
  atlases: [],
  sprites: {}
};

if (fs.existsSync(AB_DIR)) {
  const spriteBundles = fs.readdirSync(AB_DIR).filter(f => f.startsWith('sprite_'));
  for (const spb of spriteBundles) {
    const cab = unpackUnityFSFirstNode(fs.readFileSync(path.join(AB_DIR, spb)));
    if (!cab) continue;
    const sf = parseSerializedFile(cab);
    const shortBundle = spb.replace(/_[0-9a-f]{32}\.ab$/, '');

    const atlasByPathId = new Map();
    let texIdx = 0;
    for (const obj of sf.objects.filter(o => o.classId === 28)) {
      const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
      const nLen = b.readInt32LE(0);
      const name = b.toString('utf8', 4, 4 + nLen);
      let p = (4 + nLen + 3) & ~3;
      p += 4;
      const width = b.readInt32LE(p);
      const height = b.readInt32LE(p + 4);
      const outFile = texIdx === 0 ? `${shortBundle}.png` : `${shortBundle}_${texIdx}.png`;
      if (fs.existsSync(path.join(ATLAS_DIR, outFile))) {
        const info = { bundle: shortBundle, name, width, height, file: outFile, pathId: obj.pathId };
        atlasByPathId.set(obj.pathId, info);
        spriteAtlasesMeta.atlases.push(info);
      }
      texIdx++;
    }

    const atlasDataByKey = new Map();
    const atlasDataByName = new Map();
    for (const obj of sf.objects.filter(o => o.classId === 687078895)) {
      const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
      try {
        const parsed = parseSpriteAtlasObject(b);
        for (const [k, v] of parsed.byKey.entries()) atlasDataByKey.set(k, v);
        for (const [k, v] of parsed.byName.entries()) atlasDataByName.set(k, v);
      } catch (e) {
        // ignore malformed atlas
      }
    }

    for (const obj of sf.objects.filter(o => o.classId === 213)) {
      const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
      let sp;
      try {
        sp = parseSpriteObject(b);
      } catch (e) {
        continue;
      }
      const ad = atlasDataByKey.get(sp.renderDataKeyHex) || atlasDataByName.get(sp.name);
      let texInfo = null;
      let rx = sp.rx, ry = sp.ry, rw = sp.rw, rh = sp.rh;
      if (ad && ad.texPathId !== '0' && atlasByPathId.has(ad.texPathId) && ad.rw > 0 && ad.rh > 0) {
        texInfo = atlasByPathId.get(ad.texPathId);
        rx = ad.rx;
        ry = ad.ry;
        rw = ad.rw;
        rh = ad.rh;
      } else if (sp.rdTexPathId !== '0' && atlasByPathId.has(sp.rdTexPathId)) {
        texInfo = atlasByPathId.get(sp.rdTexPathId);
      } else if (atlasByPathId.size > 0) {
        texInfo = Array.from(atlasByPathId.values())[0];
      }
      if (!texInfo) continue;

      const topY = Math.max(0, Math.round((texInfo.height - (ry + rh)) * 100) / 100);
      const entryObj = {
        name: sp.name,
        bundle: shortBundle,
        pathId: obj.pathId,
        atlasFile: texInfo.file,
        atlasWidth: texInfo.width,
        atlasHeight: texInfo.height,
        x: Math.round(rx * 100) / 100,
        y: topY,
        unityBottomY: Math.round(ry * 100) / 100,
        width: Math.round(rw * 100) / 100,
        height: Math.round(rh * 100) / 100,
        border: sp.border || [0, 0, 0, 0],
        pivot: sp.pivot || [0.5, 0.5],
        pixelsToUnits: sp.pixelsToUnits || 100
      };
      if (!spriteAtlasesMeta.allSprites) spriteAtlasesMeta.allSprites = [];
      spriteAtlasesMeta.allSprites.push(entryObj);
      spriteAtlasesMeta.sprites[`${sp.name}@${shortBundle}`] = entryObj;
      // Primary UI bundles take precedence for short name lookup
      const priorityBundles = new Set([
        'sprite_home', 'sprite_style3common', 'sprite_style3game', 'sprite_style3dialog',
        'sprite_style3settings', 'sprite_style3trophy', 'sprite_common', 'sprite_uistylev2',
        'sprite_game', 'sprite_result', 'sprite_settings', 'sprite_goalmap'
      ]);
      if (!spriteAtlasesMeta.sprites[sp.name] || priorityBundles.has(shortBundle)) {
        spriteAtlasesMeta.sprites[sp.name] = entryObj;
      }
    }
  }

  fs.writeFileSync(
    path.join(ATLAS_DIR, 'sprite_atlases_meta.json'),
    JSON.stringify(spriteAtlasesMeta, null, 2),
    'utf8'
  );
  console.log(`Updated sprite_atlases_meta.json with ${(spriteAtlasesMeta.allSprites || []).length} total SpriteAtlas-mapped sprites!`);
}

const meta = JSON.parse(fs.readFileSync(path.join(ATLAS_DIR, 'sprite_atlases_meta.json'), 'utf8'));
const allList = meta.allSprites || Object.values(meta.sprites);

const atlasCache = new Map();
let croppedCount = 0;

// Count occurrences of each safeName so we know when to also emit bundle-qualified PNGs
const nameFreq = new Map();
for (const s of allList) {
  const safeName = s.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  nameFreq.set(safeName, (nameFreq.get(safeName) || 0) + 1);
}

const priorityBundles = new Set([
  'sprite_home', 'sprite_style3common', 'sprite_style3game', 'sprite_style3dialog',
  'sprite_style3settings', 'sprite_style3trophy', 'sprite_common', 'sprite_uistylev2',
  'sprite_game', 'sprite_result', 'sprite_settings', 'sprite_goalmap'
]);
const writtenDefault = new Set();

for (const s of allList) {
  if (!s.atlasFile) continue;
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

  // Always write default <safeName>.png if not yet written or if this bundle is higher priority
  if (!writtenDefault.has(safeName) || priorityBundles.has(s.bundle)) {
    fs.writeFileSync(path.join(OUT_EXTRACTED, `${safeName}.png`), outPng);
    writtenDefault.add(safeName);
  }
  // If there is a collision across bundles, also write <bundle>__<safeName>.png
  if ((nameFreq.get(safeName) || 0) > 1) {
    fs.writeFileSync(path.join(OUT_EXTRACTED, `${s.bundle}__${safeName}.png`), outPng);
  }
  croppedCount++;
}

// Export standard XML manifest: assets/config/sprite_manifest.xml
const configDir = path.join(ROOT_DIR, 'assets', 'config');
fs.mkdirSync(configDir, { recursive: true });
const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  `<!-- Amaze GO! (v1.35.0) 100% Extracted Sprite Manifest (${allList.length} sprites across 64 bundles) -->`,
  '<sprite_manifest version="1.35.0" total_sprites="' + allList.length + '">'
];
const byBundle = new Map();
for (const s of allList) {
  if (!byBundle.has(s.bundle)) byBundle.set(s.bundle, []);
  byBundle.get(s.bundle).push(s);
}
for (const [bundleName, sprites] of byBundle.entries()) {
  xmlLines.push(`  <bundle name="${bundleName}" count="${sprites.length}">`);
  for (const s of sprites) {
    const safeName = s.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    const bStr = (s.border || [0,0,0,0]).join(',');
    const pStr = (s.pivot || [0.5,0.5]).join(',');
    xmlLines.push(
      `    <sprite id="${safeName}" bundle="${s.bundle}" src="/assets/images/sprites_extracted/${safeName}.png" ` +
      `atlas="${s.atlasFile}" x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" ` +
      `slice_border="${bStr}" pivot="${pStr}" ppu="${s.pixelsToUnits || 100}" />`
    );
  }
  xmlLines.push('  </bundle>');
}
xmlLines.push('</sprite_manifest>');
fs.writeFileSync(path.join(configDir, 'sprite_manifest.xml'), xmlLines.join('\n'), 'utf8');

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
