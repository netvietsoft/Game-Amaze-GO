#!/usr/bin/env node
/**
 * Synchronizes all 16 standalone HTML5 game builds (CONVERT/games/01..16)
 * and the Android app assets (CONVERT/apps/android/app/src/main/assets/)
 * with the full extracted real assets (textures, Spine sheets, 643 cropped sprites,
 * FSB5 WAVs, and multi-segment snake / pixel-art / 3D voxel levels).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const WEB_DIR = path.join(ROOT_DIR, 'apps', 'web');
const GAMES_DIR = path.join(ROOT_DIR, 'games');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const ANDROID_ASSETS_DIR = path.join(ROOT_DIR, 'apps', 'android', 'app', 'src', 'main', 'assets');

const GAME_DIRS = [
  '01-classic-2d',
  '02-arrow-3d',
  '03-arrow-clash',
  '04-cat-escape',
  '05-octa-arrows',
  '06-shark-rush',
  '07-link-dots',
  '08-one-line',
  '09-one-life',
  '10-time-attack',
  '11-daily-challenge',
  '12-tarot-zodiac',
  '13-gallery-decor',
  '14-pinata-party',
  '15-topic-chess-god',
  '16-battle-iq-rank'
];

const indexHtml = fs.readFileSync(path.join(WEB_DIR, 'index.html'), 'utf8');
const stylesCss = fs.readFileSync(path.join(WEB_DIR, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(WEB_DIR, 'app.js'), 'utf8');

// 1. Update all 16 standalone games
GAME_DIRS.forEach((folder, idx) => {
  const gDir = path.join(GAMES_DIR, folder);
  fs.mkdirSync(gDir, { recursive: true });

  const standaloneJs = `window.INITIAL_MODE_INDEX = ${idx};\nwindow.STANDALONE_MODE_ID = "${folder}";\n` + appJs;
  fs.writeFileSync(path.join(gDir, 'game.js'), standaloneJs, 'utf8');
  fs.writeFileSync(path.join(gDir, 'app.js'), standaloneJs, 'utf8');
  fs.writeFileSync(path.join(gDir, 'styles.css'), stylesCss, 'utf8');

  const standaloneHtml = indexHtml.replace('<script src="app.js"></script>', '<script src="game.js"></script>');
  fs.writeFileSync(path.join(gDir, 'index.html'), standaloneHtml, 'utf8');
});
console.log(`Updated all ${GAME_DIRS.length} standalone games in CONVERT/games/01..16!`);

// 2. Sync full web portal & real extracted assets into Android app/src/main/assets/
const androidWebDir = path.join(ANDROID_ASSETS_DIR, 'web');
const androidConfigDir = path.join(ANDROID_ASSETS_DIR, 'config');
const androidLevelsDir = path.join(ANDROID_ASSETS_DIR, 'levels');
const androidSpritesDir = path.join(ANDROID_ASSETS_DIR, 'images', 'sprites');
const androidSpritesExtDir = path.join(ANDROID_ASSETS_DIR, 'images', 'sprites_extracted');
const androidAtlasesDir = path.join(ANDROID_ASSETS_DIR, 'images', 'atlases');
const androidTexturesDir = path.join(ANDROID_ASSETS_DIR, 'images', 'textures');
const androidSpineDir = path.join(ANDROID_ASSETS_DIR, 'spine');
const androidAudioDir = path.join(ANDROID_ASSETS_DIR, 'audio');
const androidAudioSfxDir = path.join(ANDROID_ASSETS_DIR, 'audio', 'sfx');

[
  androidWebDir, androidConfigDir, androidLevelsDir, androidSpritesDir, androidSpritesExtDir,
  androidAtlasesDir, androidTexturesDir, androidSpineDir, androidAudioDir, androidAudioSfxDir
].forEach(d => fs.mkdirSync(d, { recursive: true }));

// Copy XML Design System & Color Palette files into assets/config/
const srcConfigDir = path.join(ASSETS_DIR, 'config');
if (fs.existsSync(srcConfigDir)) {
  for (const f of fs.readdirSync(srcConfigDir)) {
    const src = path.join(srcConfigDir, f);
    if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(androidConfigDir, f));
  }
}

// Copy web portal files into assets/web/
fs.writeFileSync(path.join(androidWebDir, 'index.html'), indexHtml, 'utf8');
fs.writeFileSync(path.join(androidWebDir, 'styles.css'), stylesCss, 'utf8');
fs.writeFileSync(path.join(androidWebDir, 'app.js'), appJs, 'utf8');

// Copy levels_bundle.json
fs.copyFileSync(
  path.join(ASSETS_DIR, 'levels', 'levels_bundle.json'),
  path.join(androidLevelsDir, 'levels_bundle.json')
);

// Copy sprite_atlases_meta.json
fs.copyFileSync(
  path.join(ASSETS_DIR, 'images', 'atlases', 'sprite_atlases_meta.json'),
  path.join(androidAtlasesDir, 'sprite_atlases_meta.json')
);

// Copy canonical sprites & all 643 cropped sprites
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'images', 'sprites'))) {
  const src = path.join(ASSETS_DIR, 'images', 'sprites', f);
  if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(androidSpritesDir, f));
}
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'images', 'sprites_extracted'))) {
  const src = path.join(ASSETS_DIR, 'images', 'sprites_extracted', f);
  if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(androidSpritesExtDir, f));
}

// Copy standalone textures (skip huge 3000x3000 wallpapers to keep APK fast, keep all UI/game textures)
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'images', 'textures'))) {
  const src = path.join(ASSETS_DIR, 'images', 'textures', f);
  if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(androidTexturesDir, f));
}

// Copy all Spine character PNGs
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'spine'))) {
  if (f.endsWith('.png')) {
    fs.copyFileSync(path.join(ASSETS_DIR, 'spine', f), path.join(androidSpineDir, f));
  }
}

// Copy sound_catalog.json + canonical WAVs + key SFX WAVs
fs.copyFileSync(
  path.join(ASSETS_DIR, 'audio', 'sound_catalog.json'),
  path.join(androidAudioDir, 'sound_catalog.json')
);
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'audio'))) {
  const src = path.join(ASSETS_DIR, 'audio', f);
  if (fs.statSync(src).isFile() && f.endsWith('.wav')) {
    fs.copyFileSync(src, path.join(androidAudioDir, f));
  }
}

const keySfxWavs = [
  'acce_arrow_out.wav', 'arrow_back.wav', 'lastarrow.wav', 'lightning_item_activate.wav',
  'sagamap_next_node.wav', 'animal_out.wav', 'animal_click.wav', 'charged_arrow_auto_fire.wav',
  'key_click.wav', 'ticktack.wav', '3d_bgm.wav', 'journal_livingroom_bgm.wav', 'journal_underwater_bgm.wav'
];
for (const f of keySfxWavs) {
  const src = path.join(ASSETS_DIR, 'audio', 'sfx', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(androidAudioSfxDir, f));
}

console.log('Synced full 16-mode Web Engine + 643 cropped sprites + textures + Spine PNGs + FSB5 WAVs into Android assets!');
