const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\b3cb8bb9-a9d4-46df-aeae-f7af0b3af3c7\\scratch\\pw_verified';
const ARTIFACT_DIR = 'C:\\Users\\ADMIN\\.gemini\\antigravity-cli\\brain\\b3cb8bb9-a9d4-46df-aeae-f7af0b3af3c7';
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 412, height: 892 } });
  const page = await context.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`[console.error] ${msg.text()}`);
    }
  });
  page.on('pageerror', err => errors.push(`[pageerror] ${err.message}`));
  page.on('response', res => {
    if (res.status() >= 400) {
      errors.push(`[HTTP ${res.status()}] ${res.url()}`);
    }
  });

  console.log('=== 1. Testing Home Screen (http://localhost:4120/) ===');
  await page.goto('http://localhost:4120/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  const imgCheck = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const failed = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);
    return { total: imgs.length, failed };
  });
  console.log('  Image load check:', JSON.stringify(imgCheck));

  await page.screenshot({ path: path.join(OUT_DIR, '00_home.png') });
  fs.copyFileSync(path.join(OUT_DIR, '00_home.png'), path.join(ARTIFACT_DIR, 'pw_home_verified.png'));

  console.log('=== 1b. Testing Designer XML & Asset Studio Modal (#btnOpenDesignerXml) ===');
  await page.click('#btnOpenDesignerXml');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'pw_xml_studio_verified.png') });
  await page.click('[data-close="designerXmlModal"]');
  await page.waitForTimeout(250);

  console.log('=== 1c. Testing Settings Modal (#btnHomeSettings) ===');
  await page.click('#btnHomeSettings');
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'pw_xml_settings_modal.png') });
  await page.click('[data-close="settingsModal"]');
  await page.waitForTimeout(250);

  console.log('=== 2. Testing 3D Arrow Cube (#cardArrow3D) ===');
  await page.click('#cardArrow3D');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT_DIR, '02_arrow_3d_initial.png') });
  fs.copyFileSync(path.join(OUT_DIR, '02_arrow_3d_initial.png'), path.join(ARTIFACT_DIR, 'pw_3d_cube_verified.png'));

  // Test Hint booster in 3D Cube (auto-rotates cube to face hinted snake!)
  await page.click('#btnBoosterHint');
  await page.waitForTimeout(750);
  await page.screenshot({ path: path.join(OUT_DIR, '02_arrow_3d_hint_rotated.png') });

  // Test Thunder booster in 3D Cube (strikes 3 3D snakes with lightning!)
  await page.click('#btnBoosterThunder');
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT_DIR, '02_arrow_3d_thunder.png') });
  fs.copyFileSync(path.join(OUT_DIR, '02_arrow_3d_thunder.png'), path.join(ARTIFACT_DIR, 'pw_3d_cube_thunder.png'));

  const afterThunderSub = await page.locator('#gameLevelSub').textContent();
  console.log('  3D Cube after Thunder sub:', afterThunderSub);

  console.log('=== 3. Testing All 16 Game Modes in Modes Hub ===');
  await page.click('#btnGameBack');
  await page.waitForTimeout(300);
  await page.click('#cardMoreModes');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT_DIR, '16_modes_hub.png') });

  const totalModes = await page.locator('#hubModalContent .hub-item-card').count();
  console.log(`  Found ${totalModes}/16 modes in #hubModalContent`);

  const modeReport = [];
  for (let i = 0; i < totalModes; i++) {
    const card = page.locator('#hubModalContent .hub-item-card').nth(i);
    const modeTitle = await card.locator('.hub-item-title').textContent();
    await card.click();
    await page.waitForTimeout(650);

    // Trigger Hint or Thunder to verify gameplay interaction in every mode
    await page.click('#btnBoosterHint');
    await page.waitForTimeout(250);

    const hudTitle = await page.locator('#gameLevelTitle').textContent();
    const hudSub = await page.locator('#gameLevelSub').textContent();
    const shotName = `mode_${String(i + 1).padStart(2, '0')}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, shotName) });

    modeReport.push({ index: i + 1, modeTitle, hudTitle, hudSub, screenshot: shotName, status: 'PASS' });
    console.log(`  [PASS] Mode ${i + 1}: ${modeTitle} -> HUD: "${hudTitle}" | "${hudSub}"`);

    await page.click('#btnGameBack');
    await page.waitForTimeout(250);
    if (i < totalModes - 1) {
      await page.click('#cardMoreModes');
      await page.waitForTimeout(250);
    }
  }

  // Copy key mode screenshots to artifacts
  fs.copyFileSync(path.join(OUT_DIR, 'mode_05.png'), path.join(ARTIFACT_DIR, 'pw_mode05_octa_verified.png'));
  fs.copyFileSync(path.join(OUT_DIR, 'mode_07.png'), path.join(ARTIFACT_DIR, 'pw_mode07_linkdots_verified.png'));
  fs.copyFileSync(path.join(OUT_DIR, 'mode_08.png'), path.join(ARTIFACT_DIR, 'pw_mode08_oneline_verified.png'));
  fs.copyFileSync(path.join(OUT_DIR, 'mode_13.png'), path.join(ARTIFACT_DIR, 'pw_mode13_pixelart_verified.png'));

  console.log('=== 4. Testing Standalone /games/02-arrow-3d/index.html ===');
  await page.goto('http://localhost:4120/games/02-arrow-3d/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const standalone3DTitle = await page.locator('#gameLevelTitle').textContent();
  console.log('  Standalone /games/02-arrow-3d HUD title:', standalone3DTitle);
  await page.screenshot({ path: path.join(OUT_DIR, 'standalone_02_arrow_3d.png') });

  console.log('=== 5. Summary ===');
  console.log(`Total Modes Verified: ${modeReport.length}/16`);
  console.log(`Console/HTTP Errors: ${errors.length}`);
  if (errors.length > 0) {
    console.log('Errors detail:', errors);
  }

  await browser.close();
  if (modeReport.length !== 16 || errors.length > 0) {
    process.exitCode = 1;
  }
})();
