#!/usr/bin/env node
/**
 * NextAI Amaze GO! (v1.35.0) — Full Binary AssetBundle Extractor
 * Decodes real ASTC/RGBA32 textures (via astcenc-sse4.1.exe), Spine atlases,
 * Sprite rects, FSB5 audio clips (via vgmstream-cli.exe), and GZIP/JSON levels
 * from SOURCE/Decompiled/resources/assets/AssetBundle/*.ab
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const AB_DIR = 'E:\\Decompiler\\GAME\\OFFLINE3\\Amaze GO!\\SOURCE\\Decompiled\\resources\\assets\\AssetBundle';
const ASTCENC = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\6d6b07a7-4efb-4e90-9204-68cfbd11262f\\scratch\\tools\\astcenc\\bin\\astcenc-sse4.1.exe';
const VGMSTREAM = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\6d6b07a7-4efb-4e90-9204-68cfbd11262f\\scratch\\tools\\vgmstream\\vgmstream-cli.exe';
const TEMP_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\b3cb8bb9-a9d4-46df-aeae-f7af0b3af3c7\\scratch\\temp_extract';

const OUT_TEXTURES = path.join(ROOT_DIR, 'assets', 'images', 'textures');
const OUT_ATLASES = path.join(ROOT_DIR, 'assets', 'images', 'atlases');
const OUT_SPINE = path.join(ROOT_DIR, 'assets', 'spine');
const OUT_AUDIO_SFX = path.join(ROOT_DIR, 'assets', 'audio', 'sfx');
const OUT_AUDIO_ROOT = path.join(ROOT_DIR, 'assets', 'audio');
const OUT_LEVELS = path.join(ROOT_DIR, 'assets', 'levels');

[TEMP_DIR, OUT_TEXTURES, OUT_ATLASES, OUT_SPINE, OUT_AUDIO_SFX, OUT_AUDIO_ROOT, OUT_LEVELS].forEach(d =>
  fs.mkdirSync(d, { recursive: true })
);

const ASTC_BLOCKS = {
  48: [4, 4],
  49: [5, 5],
  50: [6, 6],
  51: [8, 8],
  52: [10, 10],
  53: [12, 12],
  54: [4, 4],
  55: [5, 5],
  56: [6, 6],
  57: [8, 8],
  58: [10, 10],
  59: [12, 12]
};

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

function unpackUnityFS(buf) {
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
  const size = Number(buf.readBigInt64BE(p)); p += 8;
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
  let totalU = 0;
  for (let i = 0; i < bCount; i++) {
    const u = bi.readUInt32BE(bp); bp += 4;
    const c = bi.readUInt32BE(bp); bp += 4;
    const f = bi.readUInt16BE(bp); bp += 2;
    blocks.push({ u, c, f });
    totalU += u;
  }
  const nCount = bi.readInt32BE(bp); bp += 4;
  const nodes = [];
  for (let i = 0; i < nCount; i++) {
    const off = Number(bi.readBigInt64BE(bp)); bp += 8;
    const sz = Number(bi.readBigInt64BE(bp)); bp += 8;
    const st = bi.readUInt32BE(bp); bp += 4;
    const e = bi.indexOf(0, bp);
    const name = bi.toString('utf8', bp, e);
    bp = e + 1;
    nodes.push({ off, sz, st, name });
  }
  const out = Buffer.alloc(totalU);
  let outPos = 0;
  for (const blk of blocks) {
    const chunk = buf.subarray(p, p + blk.c);
    p += blk.c;
    const bType = blk.f & 0x3f;
    const dec = bType === 0 ? chunk : lz4Decompress(chunk, blk.u);
    dec.copy(out, outPos);
    outPos += blk.u;
  }
  return { nodes, data: out };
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

function encodeRgbaToPng(width, height, rgbaBottomUp) {
  const rowBytes = width * 4 + 1;
  const rawData = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    const dstRow = y * rowBytes;
    rawData[dstRow] = 0;
    rgbaBottomUp.copy(rawData, dstRow + 1, srcY * width * 4, (srcY + 1) * width * 4);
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

function decodeTexture2DToPng(b, resSBuf, outPngPath, tag) {
  const nameLen = b.readInt32LE(0);
  const name = b.toString('utf8', 4, 4 + nameLen);
  let p = 4 + nameLen;
  while (p % 4 !== 0) p++;
  p += 4;
  const width = b.readInt32LE(p); p += 4;
  const height = b.readInt32LE(p); p += 4;
  const completeImageSize = b.readInt32LE(p); p += 4;
  const mipsStripped = b.readInt32LE(p); p += 4;
  const textureFormat = b.readInt32LE(p); p += 4;
  const mipCount = b.readInt32LE(p); p += 4;

  const archIdx = b.indexOf('archive:/');
  let streamOff = 0, streamSize = 0;
  if (archIdx >= 16) {
    streamSize = b.readUInt32LE(archIdx - 8);
    streamOff = Number(b.readBigUInt64LE(archIdx - 16));
  }

  let pixelData = null;
  if (streamSize > 0 && resSBuf && streamOff + streamSize <= resSBuf.length) {
    pixelData = resSBuf.subarray(streamOff, streamOff + streamSize);
  } else if (archIdx >= 20 && completeImageSize > 0) {
    const inlinePos = archIdx - 16 - completeImageSize;
    if (inlinePos >= 0 && inlinePos + completeImageSize <= b.length) {
      pixelData = b.subarray(inlinePos, inlinePos + completeImageSize);
    }
  }
  if (!pixelData || width <= 0 || height <= 0) return null;

  if (ASTC_BLOCKS[textureFormat]) {
    const [bx, by] = ASTC_BLOCKS[textureFormat];
    const blocksX = Math.ceil(width / bx);
    const blocksY = Math.ceil(height / by);
    const mip0Bytes = blocksX * blocksY * 16;
    if (pixelData.length >= mip0Bytes) {
      const hdr = Buffer.alloc(16);
      hdr[0] = 0x13; hdr[1] = 0xAB; hdr[2] = 0xA1; hdr[3] = 0x5C;
      hdr[4] = bx; hdr[5] = by; hdr[6] = 1;
      hdr[7] = width & 0xff; hdr[8] = (width >> 8) & 0xff; hdr[9] = (width >> 16) & 0xff;
      hdr[10] = height & 0xff; hdr[11] = (height >> 8) & 0xff; hdr[12] = (height >> 16) & 0xff;
      hdr[13] = 1; hdr[14] = 0; hdr[15] = 0;

      const astcPath = path.join(TEMP_DIR, `${tag}.astc`);
      fs.writeFileSync(astcPath, Buffer.concat([hdr, pixelData.subarray(0, mip0Bytes)]));
      try {
        execFileSync(ASTCENC, ['-dl', astcPath, outPngPath, '-yflip'], { stdio: 'pipe' });
        fs.unlinkSync(astcPath);
        return { name, width, height, format: `ASTC_${bx}x${by}`, file: path.basename(outPngPath) };
      } catch (err) {
        return null;
      }
    }
  } else if (textureFormat === 4) {
    const mip0Bytes = width * height * 4;
    if (pixelData.length >= mip0Bytes) {
      const pngBuf = encodeRgbaToPng(width, height, pixelData.subarray(0, mip0Bytes));
      fs.writeFileSync(outPngPath, pngBuf);
      return { name, width, height, format: 'RGBA32', file: path.basename(outPngPath) };
    }
  }
  return null;
}

const allFiles = fs.readdirSync(AB_DIR);

// ============================================================================
// 1. EXTRACT STANDALONE TEXTURES (texture_*.ab)
// ============================================================================
console.log('=== 1. Extracting Standalone Textures ===');
const textureBundles = allFiles.filter(f => f.startsWith('texture'));
const extractedTextures = [];

for (const tb of textureBundles) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, tb)));
  if (!u || u.nodes.length === 0) continue;
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const resS = u.nodes.length > 1 ? u.data.subarray(u.nodes[1].off, u.nodes[1].off + u.nodes[1].sz) : null;
  const sf = parseSerializedFile(cab);

  for (const obj of sf.objects.filter(o => o.classId === 28)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const rawName = b.toString('utf8', 4, 4 + nLen);
    const safeName = rawName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const outPng = path.join(OUT_TEXTURES, `${safeName}.png`);
    const info = decodeTexture2DToPng(b, resS, outPng, `tex_${safeName}_${obj.pathId}`);
    if (info) {
      extractedTextures.push({ ...info, bundle: tb });
      console.log(`  [Texture] ${info.file} (${info.width}x${info.height}, ${info.format})`);
    }
  }
}

// ============================================================================
// 2. EXTRACT SPINE CHARACTER TEXTURES & ATLASES (spine_*.ab)
// ============================================================================
console.log('\n=== 2. Extracting Spine Character Assets ===');
const spineBundles = allFiles.filter(f => f.startsWith('spine_'));
const extractedSpines = [];

for (const sb of spineBundles) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, sb)));
  if (!u || u.nodes.length === 0) continue;
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const resS = u.nodes.length > 1 ? u.data.subarray(u.nodes[1].off, u.nodes[1].off + u.nodes[1].sz) : null;
  const sf = parseSerializedFile(cab);
  const shortBundle = sb.replace(/_[0-9a-f]{32}\.ab$/, '');

  for (const obj of sf.objects) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    if (obj.classId === 28) {
      const nLen = b.readInt32LE(0);
      const rawName = b.toString('utf8', 4, 4 + nLen) || shortBundle;
      const safeName = rawName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const outPng = path.join(OUT_SPINE, `${safeName}.png`);
      const info = decodeTexture2DToPng(b, resS, outPng, `spine_${safeName}_${obj.pathId}`);
      if (info) {
        extractedSpines.push({ ...info, bundle: shortBundle });
        console.log(`  [Spine PNG] ${info.file} (${info.width}x${info.height}) from ${shortBundle}`);
      }
    } else if (obj.classId === 49) {
      const nLen = b.readInt32LE(0);
      const rawName = b.toString('utf8', 4, 4 + nLen);
      let p = (4 + nLen + 3) & ~3;
      const sLen = b.readInt32LE(p);
      const sData = b.subarray(p + 4, p + 4 + sLen);
      const safeName = rawName.replace(/[^a-zA-Z0-9_.-]/g, '_');
      fs.writeFileSync(path.join(OUT_SPINE, safeName), sData);
    }
  }
}

// ============================================================================
// 3. EXTRACT SPRITE ATLASES + SPRITE RECT METADATA (sprite_*.ab)
// ============================================================================
console.log('\n=== 3. Extracting Sprite Atlases & Sprite Rects ===');
const spriteBundles = allFiles.filter(f => f.startsWith('sprite_'));
const spriteAtlasesMeta = {
  atlases: [],
  sprites: {}
};

for (const spb of spriteBundles) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, spb)));
  if (!u || u.nodes.length === 0) continue;
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const resS = u.nodes.length > 1 ? u.data.subarray(u.nodes[1].off, u.nodes[1].off + u.nodes[1].sz) : null;
  const sf = parseSerializedFile(cab);
  const shortBundle = spb.replace(/_[0-9a-f]{32}\.ab$/, '');

  const bundleAtlases = [];
  let texIdx = 0;
  for (const obj of sf.objects.filter(o => o.classId === 28)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const outFile = texIdx === 0 ? `${shortBundle}.png` : `${shortBundle}_${texIdx}.png`;
    const outPng = path.join(OUT_ATLASES, outFile);
    const info = decodeTexture2DToPng(b, resS, outPng, `atlas_${shortBundle}_${texIdx}`);
    if (info) {
      bundleAtlases.push(info);
      spriteAtlasesMeta.atlases.push({ bundle: shortBundle, ...info });
      console.log(`  [Atlas] ${info.file} (${info.width}x${info.height}, ${info.format})`);
    }
    texIdx++;
  }

  const primaryAtlas = bundleAtlases[0] || null;
  for (const obj of sf.objects.filter(o => o.classId === 213)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const sName = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const rx = Math.round(b.readFloatLE(p) * 100) / 100;
    const ry = Math.round(b.readFloatLE(p + 4) * 100) / 100;
    const rw = Math.round(b.readFloatLE(p + 8) * 100) / 100;
    const rh = Math.round(b.readFloatLE(p + 12) * 100) / 100;
    const atlasW = primaryAtlas ? primaryAtlas.width : 1024;
    const atlasH = primaryAtlas ? primaryAtlas.height : 1024;
    const topY = Math.max(0, Math.round((atlasH - (ry + rh)) * 100) / 100);

    spriteAtlasesMeta.sprites[sName] = {
      name: sName,
      bundle: shortBundle,
      atlasFile: primaryAtlas ? primaryAtlas.file : null,
      atlasWidth: atlasW,
      atlasHeight: atlasH,
      x: rx,
      y: topY,
      unityBottomY: ry,
      width: rw,
      height: rh
    };
  }
}

fs.writeFileSync(
  path.join(OUT_ATLASES, 'sprite_atlases_meta.json'),
  JSON.stringify(spriteAtlasesMeta, null, 2),
  'utf8'
);
console.log(`Saved ${spriteAtlasesMeta.atlases.length} Sprite Atlases and ${Object.keys(spriteAtlasesMeta.sprites).length} Sprite Rects!`);

// ============================================================================
// 4. EXTRACT & DECODE ALL REAL AUDIOCLIPS FROM sound.ab
// ============================================================================
console.log('\n=== 4. Extracting & Decoding Real AudioClips from sound.ab ===');
const soundFile = allFiles.find(f => f.startsWith('sound_'));
const soundCatalog = [];

if (soundFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, soundFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const resBuf = u.nodes.length > 1 ? u.data.subarray(u.nodes[1].off, u.nodes[1].off + u.nodes[1].sz) : null;
  const sf = parseSerializedFile(cab);

  for (const obj of sf.objects.filter(o => o.classId === 83)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    const archIdx = b.indexOf('archive:/');
    if (archIdx < 0 || !resBuf) continue;
    const sLen = b.readInt32LE(archIdx - 4);
    let q = archIdx + sLen;
    while (q % 4 !== 0) q++;
    const rOffset = Number(b.readBigUInt64LE(q));
    const rSize = Number(b.readBigUInt64LE(q + 8));
    if (rSize <= 0 || rOffset + rSize > resBuf.length) continue;

    const safeName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
    const fsbPath = path.join(TEMP_DIR, `${safeName}_${obj.pathId}.fsb`);
    const wavPath = path.join(OUT_AUDIO_SFX, `${safeName}.wav`);
    fs.writeFileSync(fsbPath, resBuf.subarray(rOffset, rOffset + rSize));
    try {
      execFileSync(VGMSTREAM, ['-o', wavPath, fsbPath], { stdio: 'pipe' });
      fs.unlinkSync(fsbPath);
      const wavSize = fs.statSync(wavPath).size;
      soundCatalog.push({ name, file: `sfx/${safeName}.wav`, fsbBytes: rSize, wavBytes: wavSize });
    } catch (err) {
      if (fs.existsSync(fsbPath)) fs.unlinkSync(fsbPath);
    }
  }
}

// Map canonical game audio filenames to real decoded sound.ab WAVs so all existing players use real audio
const canonicalSoundMap = {
  'arrow_launch.wav': 'acce_arrow_out.wav',
  'arrow_collide.wav': 'arrow_back.wav',
  'arrow_clear.wav': 'lastarrow.wav',
  'level_win.wav': 'sagamap_next_node.wav',
  'level_fail.wav': 'ticktack.wav',
  'button_tap.wav': 'key_click.wav',
  'booster_thunder.wav': 'lightning_item_activate.wav',
  'shark_splash.wav': 'animal_out.wav',
  'tarot_flip.wav': 'charged_arrow_auto_fire.wav',
  'pinata_hit.wav': 'animal_click.wav',
  'bgm_3d.wav': '3d_bgm.wav',
  'bgm_livingroom.wav': 'journal_livingroom_bgm.wav',
  'bgm_underwater.wav': 'journal_underwater_bgm.wav'
};

for (const [canonFile, realSfxFile] of Object.entries(canonicalSoundMap)) {
  const srcPath = path.join(OUT_AUDIO_SFX, realSfxFile);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(OUT_AUDIO_ROOT, canonFile));
  }
}

fs.writeFileSync(
  path.join(OUT_AUDIO_ROOT, 'sound_catalog.json'),
  JSON.stringify({ totalClips: soundCatalog.length, canonicalMap: canonicalSoundMap, clips: soundCatalog }, null, 2),
  'utf8'
);
console.log(`Decoded ${soundCatalog.length} real FSB5 AudioClips into WAVs!`);

// ============================================================================
// 5. EXTRACT & GUNZIP REAL LEVEL PACKS (2D Snake, Pixel Art, 3D Voxel, Clash, Octa)
// ============================================================================
console.log('\n=== 5. Extracting Real Level Packs ===');

// 5a. LevelCatalog from config_core.ab
const configCoreFile = allFiles.find(f => f.startsWith('config_core_'));
let levelCatalogData = null;
if (configCoreFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, configCoreFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const sf = parseSerializedFile(cab);
  for (const obj of sf.objects.filter(o => o.classId === 49)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const sLen = b.readInt32LE(p);
    const sData = b.subarray(p + 4, p + 4 + sLen);
    if (name === 'LevelCatalog' && sData[0] === 0x1f && sData[1] === 0x8b) {
      const dec = zlib.gunzipSync(sData).toString('utf8');
      fs.writeFileSync(path.join(OUT_LEVELS, 'level_catalog.json'), dec, 'utf8');
      try { levelCatalogData = JSON.parse(dec); } catch (e) {}
      console.log(`  [LevelCatalog] Gunzipped (${dec.length} bytes)`);
    }
  }
}

// 5b. 2D Snake & Shaped Pixel-Art Levels from levelpacks_newuser.ab
const lpNewUserFile = allFiles.find(f => f.startsWith('levelpacks_newuser_'));
const classic2DSnakeLevels = [];
const shapedPixelArtLevels = [];
if (lpNewUserFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, lpNewUserFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const sf = parseSerializedFile(cab);

  const numberedMap = new Map();
  for (const obj of sf.objects.filter(o => o.classId === 49)) {
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const sLen = b.readInt32LE(p);
    const sData = b.subarray(p + 4, p + 4 + sLen);

    if (/^\d+$/.test(name)) {
      const num = parseInt(name, 10);
      if (num >= 1 && num <= 200) {
        numberedMap.set(num, sData);
      }
    } else if (shapedPixelArtLevels.length < 80 && sData.length >= 2 && sData[0] === 0x1f && sData[1] === 0x8b) {
      try {
        const parsed = JSON.parse(zlib.gunzipSync(sData).toString('utf8'));
        if (parsed && Array.isArray(parsed.Arrows) && parsed.Arrows.length > 0 && parsed.Arrows.length <= 220) {
          shapedPixelArtLevels.push({
            id: name,
            XSize: parsed.XSize,
            YSize: parsed.YSize,
            Arrows: parsed.Arrows
          });
        }
      } catch (e) {}
    }
  }

  const sortedNums = Array.from(numberedMap.keys()).sort((a, b) => a - b);
  for (const num of sortedNums) {
    const sData = numberedMap.get(num);
    try {
      const decStr = (sData[0] === 0x1f && sData[1] === 0x8b)
        ? zlib.gunzipSync(sData).toString('utf8')
        : sData.toString('utf8');
      const parsed = JSON.parse(decStr);
      classic2DSnakeLevels.push({
        levelNumber: num,
        id: String(num),
        XSize: parsed.XSize,
        YSize: parsed.YSize,
        Arrows: parsed.Arrows
      });
    } catch (e) {}
  }
}
fs.writeFileSync(path.join(OUT_LEVELS, 'classic_2d_snake_levels.json'), JSON.stringify(classic2DSnakeLevels, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_LEVELS, 'shaped_pixel_art_levels.json'), JSON.stringify(shapedPixelArtLevels, null, 2), 'utf8');
console.log(`  [levelpacks_newuser] Extracted ${classic2DSnakeLevels.length} numbered 2D Snake levels + ${shapedPixelArtLevels.length} shaped Pixel-Art levels`);

// 5c. 3D Voxel Snake Levels from boardmap_arrow3d.ab
const arrow3dFile = allFiles.find(f => f.startsWith('boardmap_arrow3d_'));
const arrow3dLevels = [];
if (arrow3dFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, arrow3dFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const sf = parseSerializedFile(cab);
  for (const obj of sf.objects.filter(o => o.classId === 49)) {
    if (arrow3dLevels.length >= 100) break;
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const sLen = b.readInt32LE(p);
    const sData = b.subarray(p + 4, p + 4 + sLen);
    try {
      const parsed = JSON.parse(sData.toString('utf8'));
      if (parsed && Array.isArray(parsed.Arrows) && parsed.Arrows.length > 0 && parsed.Arrows.length <= 150) {
        arrow3dLevels.push({ id: name, ...parsed });
      }
    } catch (e) {}
  }
}
fs.writeFileSync(path.join(OUT_LEVELS, 'arrow_3d_cube_levels.json'), JSON.stringify(arrow3dLevels, null, 2), 'utf8');
console.log(`  [boardmap_arrow3d] Extracted ${arrow3dLevels.length} 3D Voxel Snake levels`);

// 5d. Arrow Clash Levels from arrowclashlevels.ab (100 levels)
const clashFile = allFiles.find(f => f.startsWith('arrowclashlevels_'));
const clashLevels = [];
if (clashFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, clashFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const sf = parseSerializedFile(cab);
  for (const obj of sf.objects.filter(o => o.classId === 49)) {
    if (clashLevels.length >= 100) break;
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const sLen = b.readInt32LE(p);
    const sData = b.subarray(p + 4, p + 4 + sLen);
    try {
      const parsed = JSON.parse(sData.toString('utf8'));
      if (parsed && Array.isArray(parsed.Arrows) && parsed.Arrows.length > 0) {
        clashLevels.push({ id: name, ...parsed });
      }
    } catch (e) {}
  }
}
fs.writeFileSync(path.join(OUT_LEVELS, 'arrow_clash_levels.json'), JSON.stringify(clashLevels, null, 2), 'utf8');
console.log(`  [arrowclashlevels] Extracted ${clashLevels.length} Arrow Clash levels`);

// 5e. Octa-Arrows Levels from octaarrowslevels.ab (100 levels)
const octaFile = allFiles.find(f => f.startsWith('octaarrowslevels_'));
const octaLevels = [];
if (octaFile) {
  const u = unpackUnityFS(fs.readFileSync(path.join(AB_DIR, octaFile)));
  const cab = u.data.subarray(u.nodes[0].off, u.nodes[0].off + u.nodes[0].sz);
  const sf = parseSerializedFile(cab);
  for (const obj of sf.objects.filter(o => o.classId === 49)) {
    if (octaLevels.length >= 100) break;
    const b = cab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
    const nLen = b.readInt32LE(0);
    const name = b.toString('utf8', 4, 4 + nLen);
    let p = (4 + nLen + 3) & ~3;
    const sLen = b.readInt32LE(p);
    const sData = b.subarray(p + 4, p + 4 + sLen);
    try {
      const parsed = JSON.parse(sData.toString('utf8'));
      if (parsed && Array.isArray(parsed.Arrows) && parsed.Arrows.length > 0) {
        octaLevels.push({ id: name, ...parsed });
      }
    } catch (e) {}
  }
}
fs.writeFileSync(path.join(OUT_LEVELS, 'octa_arrows_levels.json'), JSON.stringify(octaLevels, null, 2), 'utf8');
console.log(`  [octaarrowslevels] Extracted ${octaLevels.length} Octa-Arrows levels`);

console.log('\n=== FULL ASSET EXTRACTION COMPLETE ===');
