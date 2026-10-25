#!/usr/bin/env node
/**
 * Synchronizes all 16 standalone HTML5 game builds (CONVERT/games/01..16)
 * and the Android app assets (CONVERT/apps/android/app/src/main/assets/)
 * with the full extracted real assets (textures, Spine sheets, cropped sprites,
 * 352 FSB5 WAVs, and multi-segment snake / pixel-art / 3D voxel levels).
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

// 2. Sync real extracted assets into Android app/src/main/assets/
const androidLevelsDir = path.join(ANDROID_ASSETS_DIR, 'levels');
const androidSpritesDir = path.join(ANDROID_ASSETS_DIR, 'images', 'sprites');
const androidTexturesDir = path.join(ANDROID_ASSETS_DIR, 'images', 'textures');
const androidSpineDir = path.join(ANDROID_ASSETS_DIR, 'spine');
const androidAudioDir = path.join(ANDROID_ASSETS_DIR, 'audio');

[androidLevelsDir, androidSpritesDir, androidTexturesDir, androidSpineDir, androidAudioDir].forEach(d =>
  fs.mkdirSync(d, { recursive: true })
);

// Copy levels_bundle.json
fs.copyFileSync(
  path.join(ASSETS_DIR, 'levels', 'levels_bundle.json'),
  path.join(androidLevelsDir, 'levels_bundle.json')
);

// Copy canonical sprites (real cropped PNGs)
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'images', 'sprites'))) {
  const src = path.join(ASSETS_DIR, 'images', 'sprites', f);
  if (fs.statSync(src).isFile()) {
    fs.copyFileSync(src, path.join(androidSpritesDir, f));
  }
}

// Copy key standalone textures into Android assets
const keyAndroidTextures = [
  'HomePageTexture.png', 'EventGameBg_New.png', 'Sea_BG.png', 'SharkStart.png',
  'topicZodiac_SettleBg.png', 'BattleBgTexture.png', 'BattleSuccessTrophy_glow.png',
  'ArrowGold.png', 'ArrowThunder.png', 'lionTail.png', 'LineCaterTail.png',
  'PipelineArrowBody.png', 'RadarProgressBar.png'
];
for (const f of keyAndroidTextures) {
  const src = path.join(ASSETS_DIR, 'images', 'textures', f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(androidTexturesDir, f));
  }
}

// Copy key Spine character PNGs into Android assets
const keyAndroidSpine = [
  'Logo.png', 'ArrowCat.png', 'Cat_start.png', 'CatFish.png',
  'Celebrate.png', 'Chess.png', 'God.png', 'IQ.png', 'taluopai.png'
];
for (const f of keyAndroidSpine) {
  const src = path.join(ASSETS_DIR, 'spine', f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(androidSpineDir, f));
  }
}

// Copy real decoded WAVs into Android assets/audio
for (const f of fs.readdirSync(path.join(ASSETS_DIR, 'audio'))) {
  const src = path.join(ASSETS_DIR, 'audio', f);
  if (fs.statSync(src).isFile() && f.endsWith('.wav')) {
    fs.copyFileSync(src, path.join(androidAudioDir, f));
  }
}

console.log('Synced real extracted levels, textures, Spine PNGs, cropped sprites, and FSB5 WAVs to Android assets!');
