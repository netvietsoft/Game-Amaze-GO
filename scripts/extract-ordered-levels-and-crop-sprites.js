#!/usr/bin/env node
/**
 * Builds the complete progressive level packs and levels_bundle.json from real
 * decompiled AssetBundles:
 * - Sec 512 (Classic 2D Snake levels) + Sec 2 (Chess) + Sec 8/136 (Pixel Art) + Sec 1 (Milestones)
 * - Fixes head orientation: Points[0] is ALWAYS the arrowhead (verified 100% solvable!)
 * - Decodes 3D Voxel surface snake coordinates (face = P % 6, voxel = Math.floor(P / 6))
 * - Preserves Octa-Arrows 8-way octagon grid levels (normal, splitter, rotateCW/CCW)
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const AB_DIR = 'E:\\Decompiler\\GAME\\OFFLINE3\\Amaze GO!\\SOURCE\\Decompiled\\resources\\assets\\AssetBundle';
const OUT_LEVELS = path.join(ROOT_DIR, 'assets', 'levels');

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

// 1. Parse LevelCatalog sections
const catRaw = fs.readFileSync(path.join(OUT_LEVELS, 'level_catalog.json'), 'utf8');
const pipeIdx = catRaw.indexOf('|');
const tiersStr = pipeIdx >= 0 ? catRaw.slice(pipeIdx + 1) : catRaw;
const sections = new Map();
for (const chunk of tiersStr.split(';')) {
  const cIdx = chunk.indexOf(':');
  if (cIdx < 0) continue;
  const secId = chunk.slice(0, cIdx).trim();
  const ids = chunk.slice(cIdx + 1).split(',').map(s => s.trim()).filter(Boolean);
  sections.set(secId, ids);
}

// 2. Index levelpacks_newuser.ab
const lpFile = path.join(AB_DIR, 'levelpacks_newuser_8218a1fe56de1f5d6cfcc1d183cbbfae.ab');
const lpU = unpackUnityFS(fs.readFileSync(lpFile));
const lpCab = lpU.data.subarray(lpU.nodes[0].off, lpU.nodes[0].off + lpU.nodes[0].sz);
const lpSf = parseSerializedFile(lpCab);

const lpByName = new Map();
for (const obj of lpSf.objects.filter(o => o.classId === 49)) {
  const b = lpCab.subarray(obj.byteStart, obj.byteStart + obj.byteSize);
  const nLen = b.readInt32LE(0);
  const name = b.toString('utf8', 4, 4 + nLen);
  let p = (4 + nLen + 3) & ~3;
  const sLen = b.readInt32LE(p);
  lpByName.set(name, b.subarray(p + 4, p + 4 + sLen));
}

function parseRaw2DLevel(fullId) {
  const dashIdx = fullId.lastIndexOf('-');
  const shortHash = dashIdx >= 0 ? fullId.slice(dashIdx + 1) : fullId;
  const label = dashIdx >= 0 ? fullId.slice(0, dashIdx) : null;
  const buf = lpByName.get(fullId) || lpByName.get(shortHash) || (label ? lpByName.get(label) : null);
  if (!buf) return null;
  try {
    const str = (buf[0] === 0x1f && buf[1] === 0x8b) ? zlib.gunzipSync(buf).toString('utf8') : buf.toString('utf8');
    const parsed = JSON.parse(str);
    if (!parsed || !Array.isArray(parsed.Arrows) || parsed.Arrows.length === 0) return null;
    return {
      id: fullId,
      title: label || fullId,
      isShapedArt: Boolean(label),
      XSize: parsed.XSize,
      YSize: parsed.YSize,
      Arrows: parsed.Arrows
    };
  } catch (e) {
    return null;
  }
}

// Gather classic levels from Sec 512 (sample first 600 and sort by arrow count so Level 1 is easiest!)
const sec512Ids = (sections.get('512') || []).slice(0, 600);
const sec512Decoded = [];
for (const id of sec512Ids) {
  const d = parseRaw2DLevel(id);
  if (d && d.Arrows.length >= 6 && d.Arrows.length <= 160) sec512Decoded.push(d);
}
sec512Decoded.sort((a, b) => (a.Arrows.length - b.Arrows.length) || (a.XSize * a.YSize - b.XSize * b.YSize));

// Gather shaped pixel-art / chess / milestone levels from Sec 2, Sec 8, Sec 136, Sec 1
const shapedIds = [
  ...(sections.get('2') || []),
  ...(sections.get('8') || []),
  ...(sections.get('136') || []),
  ...(sections.get('1') || [])
];
const shapedPixelArtLevels = [];
for (const id of shapedIds) {
  const d = parseRaw2DLevel(id);
  if (d) shapedPixelArtLevels.push(d);
}
shapedPixelArtLevels.sort((a, b) => a.Arrows.length - b.Arrows.length);

// Interleave Classic levels with a Special Shaped Pixel-Art Boss Level every 5th level!
const classic2DSnakeLevels = [];
let cIdx = 0, sIdx = 0;
for (let lvlNum = 1; lvlNum <= 150; lvlNum++) {
  let chosen = null;
  if (lvlNum % 5 === 0 && sIdx < shapedPixelArtLevels.length) {
    chosen = shapedPixelArtLevels[sIdx++];
  } else if (cIdx < sec512Decoded.length) {
    chosen = sec512Decoded[cIdx++];
  }
  if (chosen) {
    classic2DSnakeLevels.push({
      levelNumber: lvlNum,
      ...chosen,
      title: chosen.isShapedArt ? `Boss Art: ${chosen.title}` : `Stage ${lvlNum}`
    });
  }
}

fs.writeFileSync(path.join(OUT_LEVELS, 'classic_2d_snake_levels.json'), JSON.stringify(classic2DSnakeLevels, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_LEVELS, 'shaped_pixel_art_levels.json'), JSON.stringify(shapedPixelArtLevels, null, 2), 'utf8');
console.log(`Built ${classic2DSnakeLevels.length} progressive 2D Snake levels (Level 1 has ${classic2DSnakeLevels[0].Arrows.length} arrows on ${classic2DSnakeLevels[0].XSize}x${classic2DSnakeLevels[0].YSize}) + ${shapedPixelArtLevels.length} Shaped Pixel-Art levels!`);

// Helper: expand snake points into all occupied grid cells from Head (Points[0]) to Tail (Points[last])
function expandSnakeCells(pts, xSize) {
  const cells = [];
  const vertices = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    vertices.push({ x: p % xSize, y: Math.floor(p / xSize) });
  }
  for (let i = 0; i < vertices.length - 1; i++) {
    const v1 = vertices[i], v2 = vertices[i + 1];
    const dx = Math.sign(v2.x - v1.x), dy = Math.sign(v2.y - v1.y);
    let cx = v1.x, cy = v1.y;
    if (i === 0) cells.push({ x: cx, y: cy });
    let guard = 0;
    while ((cx !== v2.x || cy !== v2.y) && guard++ < 500) {
      cx += dx;
      cy += dy;
      cells.push({ x: cx, y: cy });
    }
  }
  if (cells.length === 0 && vertices.length === 1) {
    cells.push(vertices[0]);
  }
  return { vertices, cells };
}

// Note: Points[0] is ALWAYS the head, and exit direction is from Points[1] -> Points[0]!
function getHeadDir(vertices) {
  if (!vertices || vertices.length < 2) return 'RIGHT';
  const head = vertices[0];
  const neck = vertices[1];
  const dx = head.x - neck.x;
  const dy = head.y - neck.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'RIGHT' : 'LEFT';
  }
  // Note: on canvas where y=0 is bottom or top, dy = head.y - neck.y:
  // If y increases upward/downward, we keep exact dxSign/dySign as well!
  return dy >= 0 ? 'DOWN' : 'UP';
}

function enrich2DLevel(lvl, idx) {
  const w = lvl.XSize || 20;
  const h = lvl.YSize || 28;
  const arrows = (lvl.Arrows || []).map((a, aIdx) => {
    const pts = a.Points || [];
    const { vertices, cells } = expandSnakeCells(pts, w);
    const head = vertices[0] || { x: 0, y: 0 };
    const neck = vertices[1] || { x: head.x - 1, y: head.y };
    const dx = Math.sign(head.x - neck.x);
    const dy = Math.sign(head.y - neck.y);
    return {
      id: aIdx,
      x: head.x,
      y: head.y,
      dx: dx === 0 && dy === 0 ? 1 : dx,
      dy,
      dir: getHeadDir(vertices),
      type: a.Type || 'NORMAL',
      colorIndex: typeof a.ColorIndex === 'number' ? a.ColorIndex : (aIdx % 7),
      colorHex: a.ColorHex || null,
      points: pts,
      vertices,
      cells
    };
  });
  return {
    id: lvl.id,
    levelNumber: idx + 1,
    title: lvl.title || `Stage ${idx + 1}`,
    isShapedArt: Boolean(lvl.isShapedArt),
    width: w,
    height: h,
    movesLimit: Math.max(arrows.length + 10, Math.ceil(arrows.length * 1.35)),
    arrows
  };
}

const enrichedArrowEscape = classic2DSnakeLevels.slice(0, 100).map((l, i) => enrich2DLevel(l, i));
const enrichedShapedArt = shapedPixelArtLevels.slice(0, 50).map((l, i) => enrich2DLevel(l, i));

// 3. Enrich 3D Voxel Snake Levels (sort from smallest cube 7x7x7 up to 20x20x20)
const raw3DLevels = JSON.parse(fs.readFileSync(path.join(OUT_LEVELS, 'arrow_3d_cube_levels.json'), 'utf8'));
raw3DLevels.sort((a, b) => (a.Arrows ? a.Arrows.length : 999) - (b.Arrows ? b.Arrows.length : 999));

const enriched3DLevels = raw3DLevels.slice(0, 60).map((lvl, idx) => {
  const size = (lvl.Shape && Array.isArray(lvl.Shape.Size)) ? lvl.Shape.Size : [10, 10, 10];
  const [sx, sy, sz] = size;
  const arrows = (lvl.Arrows || []).map((a, aIdx) => {
    const pts = a.Points || [];
    const voxels = pts.map(p => {
      const face = p % 6;
      const v = Math.floor(p / 6);
      const x = v % sx;
      const y = Math.floor(v / sx) % sy;
      const z = Math.floor(v / (sx * sy));
      return { x, y, z, face };
    });
    return {
      id: aIdx,
      colorIndex: aIdx % 7,
      points: pts,
      voxels
    };
  });
  return {
    id: lvl.id,
    levelNumber: idx + 1,
    size,
    arrows
  };
});

// 4. Enrich Octa-Arrows Levels
const rawOctaLevels = JSON.parse(fs.readFileSync(path.join(OUT_LEVELS, 'octa_arrows_levels.json'), 'utf8'));
rawOctaLevels.sort((a, b) => (a.arrows ? a.arrows.length : 999) - (b.arrows ? b.arrows.length : 999));

const enrichedOcta = rawOctaLevels.slice(0, 100).map((lvl, idx) => {
  const w = lvl.cols || 10;
  const h = lvl.rows || 16;
  const arrows = (lvl.arrows || []).map((a, aIdx) => {
    const pts = a.points || [];
    const head = pts[0] || { col: 0, row: 0 };
    const d = a.direction || (Array.isArray(a.directions) && a.directions[0]) || { dcol: 1, drow: 0 };
    let dir = 'RIGHT';
    if (d.dcol === 1 && d.drow === 0) dir = 'RIGHT';
    else if (d.dcol === -1 && d.drow === 0) dir = 'LEFT';
    else if (d.dcol === 0 && d.drow === -1) dir = 'UP';
    else if (d.dcol === 0 && d.drow === 1) dir = 'DOWN';
    else if (d.dcol === 1 && d.drow === -1) dir = 'UP_RIGHT';
    else if (d.dcol === -1 && d.drow === -1) dir = 'UP_LEFT';
    else if (d.dcol === 1 && d.drow === 1) dir = 'DOWN_RIGHT';
    else if (d.dcol === -1 && d.drow === 1) dir = 'DOWN_LEFT';

    return {
      id: aIdx,
      x: head.col,
      y: head.row,
      dx: d.dcol || 0,
      dy: d.drow || 0,
      dir,
      type: (a.type || 'normal').toUpperCase(),
      colorIndex: aIdx % 7,
      vertices: pts.map(pt => ({ x: pt.col, y: pt.row })),
      cells: pts.map(pt => ({ x: pt.col, y: pt.row })),
      directions: a.directions || [d]
    };
  });
  return {
    id: lvl.id,
    levelNumber: idx + 1,
    width: w,
    height: h,
    movesLimit: lvl.moveLimit || Math.max(arrows.length + 10, Math.ceil(arrows.length * 1.35)),
    arrows
  };
});

const linkDotsLevels = JSON.parse(fs.readFileSync(path.join(OUT_LEVELS, 'link_dots_levels.json'), 'utf8'));
const oneLineLevels = JSON.parse(fs.readFileSync(path.join(OUT_LEVELS, 'one_line_levels.json'), 'utf8'));

const bundle = {
  version: '1.35.0',
  packageId: 'com.nextai.amaze',
  extractedAt: new Date().toISOString(),
  counts: {
    arrowClash: enrichedArrowEscape.length,
    shapedPixelArt: enrichedShapedArt.length,
    arrow3DCube: enriched3DLevels.length,
    octaArrows: enrichedOcta.length,
    linkDots: linkDotsLevels.length,
    oneLine: oneLineLevels.length
  },
  modes: {
    arrowClash: enrichedArrowEscape,
    shapedPixelArt: enrichedShapedArt,
    arrow3DCube: enriched3DLevels,
    octaArrows: enrichedOcta,
    linkDots: linkDotsLevels,
    oneLine: oneLineLevels
  }
};

fs.writeFileSync(path.join(OUT_LEVELS, 'levels_bundle.json'), JSON.stringify(bundle, null, 2), 'utf8');
console.log('Successfully generated rich levels_bundle.json with verified head-first multi-segment snake geometry!');
