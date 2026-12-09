window.INITIAL_MODE_INDEX = 10;
window.STANDALONE_MODE_ID = "11-daily-challenge";
/**
 * Amaze GO! (com.nextai.amaze v1.35.0, Build 77)
 * 1:1 Original Mobile UI, Solid 3D Voxel Cube Engine & All 16 Game Modes
 * Implements:
 * - Solid 3D Voxel Cube & Sculpture Renderer (Shape.Size + Shape.Faces 1x1 3D beveled voxel blocks,
 *   front-face culling, 90-degree edge-wrapping 3D surface snakes, 3D arrowheads + blinking eyes,
 *   3D surface raycast collision, Hint auto-rotate camera, and 3D Thunder lightning)
 * - All 16 Playable Modes (Classic 2D, 3D Arrow Cube, Arrow Clash, Cat Escape, Octa 8-Way Arrows,
 *   Shark Rush Royale, Link Dots Flow, One Line Stroke, One Life Hardcore, Time Attack Blitz,
 *   Daily Challenge, Tarot & Zodiac, Pixel-Art Boss Gallery, Pinata Party, Topic Chess & God, 1v1 Battle IQ)
 * - Full Original Prefab Animations (ArrowFlow, Spawn Slither-In, Path-Following Uncoil, DropDamageFxView,
 *   ErrorEffectView, HintView, ThunderEffectView, SuccessScoreResultUI Confetti)
 */

(function () {
  'use strict';

  const UNITY_COLOR_PALETTE = {
    0: '#1e293b',
    1: '#1e293b',
    2: '#ef4444',
    3: '#f59e0b',
    4: '#eab308',
    5: '#22c55e',
    6: '#06b6d4',
    7: '#3b82f6',
    8: '#8b5cf6',
    9: '#ec4899',
    10: '#f97316',
    11: '#14b8a6',
    12: '#84cc16',
    13: '#a855f7',
    14: '#d97706',
    15: '#64748b',
    16: '#0ea5e9',
    17: '#e11d48',
    18: '#10b981',
    19: '#78350f',
    20: '#475569'
  };

  const SNAKE_RAINBOW = [
    '#0d9488', '#2563eb', '#db2777', '#d97706', '#7c3aed', '#059669', '#dc2626', '#0284c7'
  ];

  // Face normals for 3D Voxel Cube (0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z)
  const FACE_NORMALS = [
    { nx: 1, ny: 0, nz: 0, key: '+X', fill: '#ebd4ab', stroke: 'rgba(150, 110, 60, 0.42)', highlight: 'rgba(255,255,255,0.35)' },
    { nx: -1, ny: 0, nz: 0, key: '-X', fill: '#e5ca9c', stroke: 'rgba(145, 105, 55, 0.42)', highlight: 'rgba(255,255,255,0.28)' },
    { nx: 0, ny: 1, nz: 0, key: '+Y', fill: '#fff9eb', stroke: 'rgba(165, 125, 75, 0.38)', highlight: 'rgba(255,255,255,0.65)' },
    { nx: 0, ny: -1, nz: 0, key: '-Y', fill: '#dec08e', stroke: 'rgba(135, 95, 48, 0.45)', highlight: 'rgba(255,255,255,0.2)' },
    { nx: 0, ny: 0, nz: 1, key: '+Z', fill: '#f7ead0', stroke: 'rgba(158, 118, 68, 0.40)', highlight: 'rgba(255,255,255,0.48)' },
    { nx: 0, ny: 0, nz: -1, key: '-Z', fill: '#f0dfc0', stroke: 'rgba(150, 110, 62, 0.40)', highlight: 'rgba(255,255,255,0.35)' }
  ];

  // Target camera angles (rotX, rotY) to bring each face (0..5) directly in front of camera
  const FACE_CAMERA_ANGLES = [
    { rotX: 0.35, rotY: -Math.PI / 2 + 0.25 }, // 0: +X
    { rotX: 0.35, rotY: Math.PI / 2 - 0.25 },  // 1: -X
    { rotX: 0.85, rotY: 0.45 },                // 2: +Y (Top)
    { rotX: -0.85, rotY: 0.45 },               // 3: -Y (Bottom)
    { rotX: 0.38, rotY: 0.32 },                // 4: +Z (Front)
    { rotX: 0.38, rotY: Math.PI - 0.32 }       // 5: -Z (Back)
  ];

  // Canonical catalog of all 16 Game Modes
  const ALL_16_MODES = [
    { id: '01-classic-2d', title: 'Classic 2D Snake', sub: '150 Ordered Levels', cat: 'classic_2d', idx: 0, icon: 'StarBgSnake.png', modeId: 'classic_2d' },
    { id: '02-arrow-3d', title: '3D Arrow Cube', sub: '100 Voxel Cubes', cat: 'arrow_3d', idx: 0, icon: 'cube.png', modeId: 'arrow_3d' },
    { id: '03-arrow-clash', title: 'Arrow Clash', sub: '100 Clash Stages', cat: 'arrow_clash', idx: 0, icon: 'ThunderArrow.png', modeId: 'arrow_clash' },
    { id: '04-cat-escape', title: 'Cat Escape', sub: 'Save Kitten Key', cat: 'classic_2d', idx: 3, icon: 'Kitten_Key.png', modeId: 'cat_escape' },
    { id: '05-octa-arrows', title: 'Octa 8-Way Arrows', sub: '100 Octagon Levels', cat: 'octa_arrows', idx: 0, icon: 'CircleImg02.png', modeId: 'octa_arrows' },
    { id: '06-shark-rush', title: 'Shark Rush Royale', sub: '7-Boat Survival', cat: 'classic_2d', idx: 6, icon: 'SharkCard.png', modeId: 'shark_rush' },
    { id: '07-link-dots', title: 'Link Dots Flow', sub: '20 Flow Matrices', cat: 'link_dots', idx: 0, icon: 'PointImg.png', modeId: 'link_dots' },
    { id: '08-one-line', title: 'One Line Stroke', sub: '25 Eulerian Graphs', cat: 'one_line', idx: 0, icon: 'SkinLine.png', modeId: 'one_line' },
    { id: '09-one-life', title: 'One Life Hardcore', sub: '1 HP Survival (2.5x)', cat: 'classic_2d', idx: 8, icon: 'IconLifeV2.png', modeId: 'one_life' },
    { id: '10-time-attack', title: 'Time Attack Blitz', sub: '75s Speed Run', cat: 'classic_2d', idx: 11, icon: 'TimeBg.png', modeId: 'time_attack' },
    { id: '11-daily-challenge', title: 'Daily Challenge', sub: 'Monthly Trophy', cat: 'classic_2d', idx: 14, icon: 'DailyTrophyOn1.png', modeId: 'daily_challenge' },
    { id: '12-tarot-zodiac', title: 'Tarot & Zodiac', sub: '24 Mystic Cards', cat: 'pixel_art', idx: 2, icon: 'img_taluo_banner.png', modeId: 'tarot_zodiac' },
    { id: '13-gallery-decor', title: 'Pixel-Art Bosses', sub: '83 Shaped Bosses', cat: 'pixel_art', idx: 0, icon: 'Crown.png', modeId: 'pixel_art' },
    { id: '14-pinata-party', title: 'Pinata Party Bash', sub: 'Candy Burst Event', cat: 'pixel_art', idx: 4, icon: 'Pinata_node_pinata_01.png', modeId: 'pinata_party' },
    { id: '15-topic-chess-god', title: 'Topic Chess & God', sub: 'Grandmaster Raid', cat: 'pixel_art', idx: 6, icon: 'Crown_02.png', modeId: 'topic_chess_god' },
    { id: '16-battle-iq-rank', title: '1v1 Battle & IQ', sub: 'PvP + 5-Axis IQ', cat: 'arrow_clash', idx: 2, icon: 'DailyTrophyOn12.png', modeId: 'battle_iq_rank' }
  ];

  // --- Game & Animation State ---
  const state = {
    currentScreen: 'home',
    currentCategory: 'classic_2d',
    activeModeId: 'classic_2d',
    currentLevelIdx: 0,
    classicProgressIdx: 0,
    coins: 1250,
    winStreak: 3,
    lives: 3,
    maxLives: 3,
    hintCount: 3,
    thunderCount: 2,
    assistLineOn: false,
    soundOn: true,
    vibrationOn: true,
    snakeEyesOn: true,
    multiColorOn: true,
    theme: 'mint',
    zoom: 1.0,
    combo: 0,
    maxCombo: 0,
    levelStartTime: Date.now(),

    // Mode-specific live state
    timeLeftSec: 75,
    timerInterval: null,
    sharkProgress: 28,
    pinataHits: 0,
    bossHp: 100,
    catRescued: 0,
    iqScore: 132,
    botProgress: 18,

    bundles: {
      classic_2d: [],
      pixel_art: [],
      arrow_3d: [],
      octa_arrows: [],
      arrow_clash: [],
      link_dots: [],
      one_line: []
    },

    levelMeta: null,
    gridW: 10,
    gridH: 10,
    snakes: [],

    // Link Dots Flow state (Mode 07)
    flowState: {
      cols: 9,
      rows: 11,
      pairs: [],
      connectedPairs: new Set(),
      activePairIdx: -1
    },

    // One Line Stroke state (Mode 08)
    oneLineState: {
      bounds: { x: 0, y: 0, w: 900, h: 900 },
      nodes: {},
      edges: [],
      solution: [],
      visitedEdges: new Set(),
      currentNodeKey: null,
      solutionStep: 0
    },

    // Board FX & Animations
    boardParticles: [],
    impactRings: [],
    floatingTexts: [],
    lightningBolts: [],

    // Home Background Ambient FX (ArrowFlow & star)
    homeArrows: [],
    homeStars: [],

    // Global Celebration Confetti (ep_Ribbon_eff)
    confetti: [],

    // 3D Cube state
    cubeSize: [7, 7, 7],
    cubeTiles: [], // Precomputed 1x1 3D block surface tiles from Shape.Faces
    cubeRotX: -0.46,
    cubeRotY: 0.58,
    targetCubeRotX: null,
    targetCubeRotY: null,
    isDragging3D: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false
  };

  // --- Audio Manager (Real WAVs from sound.ab) ---
  const SFX_FILE_MAP = {
    'Button_Click.wav': 'key_click.wav',
    'Arrow_Launch.wav': 'acce_arrow_out.wav',
    'Wrong_Click.wav': 'arrow_back.wav',
    'Hint_Activate.wav': 'lastarrow.wav',
    'Thunder_Strike.wav': 'lightning_item_activate.wav',
    'Win_Jingle.wav': 'sagamap_next_node.wav'
  };
  const sfxCache = {};
  function playSfx(file, volume = 0.55) {
    if (!state.soundOn) return;
    try {
      const mapped = SFX_FILE_MAP[file] || file;
      const url = `/assets/audio/sfx/${mapped}`;
      if (!sfxCache[url]) {
        sfxCache[url] = new Audio(url);
      }
      const clone = sfxCache[url].cloneNode();
      clone.volume = volume;
      clone.play().catch(() => {});
    } catch (e) {}
  }

  // --- DOM Elements ---
  const el = {
    homeScreen: document.getElementById('homeScreen'),
    gameplayScreen: document.getElementById('gameplayScreen'),
    homeBgCanvas: document.getElementById('homeBgCanvas'),
    fxOverlayCanvas: document.getElementById('fxOverlayCanvas'),
    errorEdgeOverlay: document.getElementById('errorEdgeOverlay'),
    levelStartBanner: document.getElementById('levelStartBanner'),
    bannerMainTitle: document.getElementById('bannerMainTitle'),
    bannerSubTitle: document.getElementById('bannerSubTitle'),

    homeStreakText: document.getElementById('homeStreakText'),
    homeCoinText: document.getElementById('homeCoinText'),
    homeCoinPill: document.getElementById('homeCoinPill'),
    homeLifeText: document.getElementById('homeLifeText'),
    homeGoalMap: document.getElementById('homeGoalMap'),
    homePlayLevelLabel: document.getElementById('homePlayLevelLabel'),
    homePlayStreakBadge: document.getElementById('homePlayStreakBadge'),

    gameLevelTitle: document.getElementById('gameLevelTitle'),
    gameLevelSub: document.getElementById('gameLevelSub'),
    gameHeartsRow: document.getElementById('gameHeartsRow'),
    gameProgressFill: document.getElementById('gameProgressFill'),
    levelPickerSelect: document.getElementById('levelPickerSelect'),
    canvas: document.getElementById('gameCanvas'),
    comboToast: document.getElementById('comboToast'),
    comboToastText: document.getElementById('comboToastText'),
    btnAutoComplete: document.getElementById('btnAutoComplete'),
    zoomRangeInput: document.getElementById('zoomRangeInput'),

    badgeHintCount: document.getElementById('badgeHintCount'),
    badgeThunderCount: document.getElementById('badgeThunderCount'),
    badgeAssistState: document.getElementById('badgeAssistState'),

    skinModal: document.getElementById('skinModal'),
    settingsModal: document.getElementById('settingsModal'),
    resultModal: document.getElementById('resultModal'),
    hubModal: document.getElementById('hubModal'),
    hubModalTitle: document.getElementById('hubModalTitle'),
    hubModalContent: document.getElementById('hubModalContent'),

    resultTitleText: document.getElementById('resultTitleText'),
    resultTimeText: document.getElementById('resultTimeText'),
    resultComboText: document.getElementById('resultComboText')
  };

  const ctx = el.canvas.getContext('2d');
  const homeBgCtx = el.homeBgCanvas ? el.homeBgCanvas.getContext('2d') : null;
  const fxCtx = el.fxOverlayCanvas ? el.fxOverlayCanvas.getContext('2d') : null;

  // --- Initialize Ambient Home ArrowFlow & Twinkling Stars ---
  function initHomeAmbientParticles() {
    state.homeArrows = [];
    state.homeStars = [];
    for (let i = 0; i < 14; i++) {
      state.homeArrows.push({
        x: Math.random() * 440,
        y: Math.random() * 880,
        vx: (Math.random() - 0.3) * 0.45,
        vy: -0.35 - Math.random() * 0.45,
        len: 18 + Math.random() * 18,
        alpha: 0.08 + Math.random() * 0.12,
        color: SNAKE_RAINBOW[i % SNAKE_RAINBOW.length]
      });
    }
    for (let i = 0; i < 18; i++) {
      state.homeStars.push({
        x: Math.random() * 440,
        y: Math.random() * 880,
        r: 2 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.04
      });
    }
  }

  function renderHomeAmbientBg() {
    if (!homeBgCtx || state.currentScreen !== 'home') return;
    const w = el.homeBgCanvas.width;
    const h = el.homeBgCanvas.height;
    homeBgCtx.clearRect(0, 0, w, h);

    for (const a of state.homeArrows) {
      a.x += a.vx;
      a.y += a.vy;
      if (a.y < -40) a.y = h + 30;
      if (a.x < -40) a.x = w + 30;
      if (a.x > w + 40) a.x = -30;

      const angle = Math.atan2(a.vy, a.vx);
      homeBgCtx.save();
      homeBgCtx.translate(a.x, a.y);
      homeBgCtx.rotate(angle);
      homeBgCtx.globalAlpha = a.alpha;
      homeBgCtx.strokeStyle = a.color;
      homeBgCtx.fillStyle = a.color;
      homeBgCtx.lineWidth = 5;
      homeBgCtx.lineCap = 'round';
      homeBgCtx.beginPath();
      homeBgCtx.moveTo(-a.len, 0);
      homeBgCtx.lineTo(0, 0);
      homeBgCtx.stroke();
      homeBgCtx.beginPath();
      homeBgCtx.moveTo(7, 0);
      homeBgCtx.lineTo(-3, -6);
      homeBgCtx.lineTo(-3, 6);
      homeBgCtx.closePath();
      homeBgCtx.fill();
      homeBgCtx.restore();
    }

    for (const st of state.homeStars) {
      st.phase += st.speed;
      const sc = 0.5 + 0.5 * Math.sin(st.phase);
      homeBgCtx.save();
      homeBgCtx.translate(st.x, st.y);
      homeBgCtx.globalAlpha = 0.15 + sc * 0.35;
      homeBgCtx.fillStyle = '#14b8a6';
      homeBgCtx.beginPath();
      homeBgCtx.arc(0, 0, st.r * sc, 0, Math.PI * 2);
      homeBgCtx.fill();
      homeBgCtx.restore();
    }
  }

  // --- Full-Screen Celebration Confetti (ep_Ribbon_eff) ---
  function spawnWinConfetti() {
    if (!el.fxOverlayCanvas) return;
    const w = el.fxOverlayCanvas.width;
    const h = el.fxOverlayCanvas.height;
    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#eab308', '#06b6d4'];
    for (let i = 0; i < 80; i++) {
      state.confetti.push({
        x: w * 0.5 + (Math.random() - 0.5) * 120,
        y: h * 0.42,
        vx: (Math.random() - 0.5) * 13,
        vy: -7 - Math.random() * 11,
        gravity: 0.26 + Math.random() * 0.12,
        w: 7 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: colors[i % colors.length],
        alpha: 1.0
      });
    }
  }

  function renderFxOverlay() {
    if (!fxCtx) return;
    const w = el.fxOverlayCanvas.width;
    const h = el.fxOverlayCanvas.height;
    fxCtx.clearRect(0, 0, w, h);

    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const c = state.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.vx *= 0.99;
      c.rot += c.vRot;
      if (c.y > h * 0.78) c.alpha -= 0.025;

      if (c.alpha <= 0 || c.y > h + 40) {
        state.confetti.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.translate(c.x, c.y);
      fxCtx.rotate(c.rot);
      fxCtx.globalAlpha = Math.max(0, c.alpha);
      fxCtx.fillStyle = c.color;
      fxCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      fxCtx.restore();
    }
  }

  // --- Screen Navigation ---
  function showScreen(screenName) {
    state.currentScreen = screenName;
    el.homeScreen.classList.toggle('active', screenName === 'home');
    el.gameplayScreen.classList.toggle('active', screenName === 'gameplay');
    resizeAllCanvases();
    if (screenName === 'home') {
      if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
      }
      renderHomeUI();
    }
  }

  // --- Animated Coin Counter Tick ---
  function animateCoinGain(addedCoins) {
    const startVal = state.coins;
    const targetVal = state.coins + addedCoins;
    state.coins = targetVal;
    const startTime = performance.now();
    if (el.homeCoinPill) {
      el.homeCoinPill.classList.add('pulse-bump');
      setTimeout(() => el.homeCoinPill.classList.remove('pulse-bump'), 350);
    }
    function step(now) {
      const t = Math.min(1, (now - startTime) / 500);
      const cur = Math.round(startVal + (targetVal - startVal) * t);
      el.homeCoinText.textContent = cur.toLocaleString();
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // --- Render Original Home Screen (HomeStyle3UI / GoalMapItemStyle3) ---
  function renderHomeUI() {
    el.homeStreakText.textContent = String(state.winStreak);
    el.homeCoinText.textContent = state.coins.toLocaleString();
    el.homeLifeText.textContent = `${state.lives}/${state.maxLives}`;
    const displayLvl = state.classicProgressIdx + 1;
    el.homePlayLevelLabel.textContent = `Level ${displayLvl}`;
    el.homePlayStreakBadge.textContent = `x${state.winStreak}`;

    const startLvl = Math.max(1, displayLvl - 1);
    el.homeGoalMap.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const lvNum = startLvl + i;
      const isCurrent = lvNum === displayLvl;
      const isPassed = lvNum < displayLvl;
      const isTarotMilestone = lvNum % 5 === 0;
      const node = document.createElement('div');
      node.className =
        'goal-node' +
        (isPassed ? ' passed' : isCurrent ? ' current' : '') +
        (isTarotMilestone && !isCurrent ? ' milestone-tarot' : '');
      node.textContent = String(lvNum);

      if (isCurrent) {
        const crown = document.createElement('img');
        crown.src = '/assets/images/sprites_extracted/Crown.png';
        crown.className = 'goal-crown-indicator';
        crown.alt = 'Current';
        node.appendChild(crown);
      }
      if (isTarotMilestone) {
        const gift = document.createElement('img');
        gift.src = '/assets/images/sprites_extracted/icon_taluo_logo_2_s.png';
        gift.className = 'goal-gift';
        gift.alt = 'Tarot Chest';
        node.appendChild(gift);
      } else if (lvNum % 3 === 0) {
        const chess = document.createElement('img');
        chess.src = '/assets/images/sprites_extracted/home_bar_icon_2.png';
        chess.className = 'goal-gift';
        chess.alt = 'Topic Chess';
        node.appendChild(chess);
      }
      node.addEventListener('click', () => {
        playSfx('Button_Click.wav');
        startGameplay('classic_2d', lvNum - 1, 'classic_2d');
      });
      el.homeGoalMap.appendChild(node);
    }
  }

  // --- Load All Decompressed Level Bundles ---
  async function loadAllLevelBundles() {
    const files = [
      ['classic_2d', '/assets/levels/classic_2d_snake_levels.json'],
      ['pixel_art', '/assets/levels/shaped_pixel_art_levels.json'],
      ['arrow_3d', '/assets/levels/arrow_3d_cube_levels.json'],
      ['octa_arrows', '/assets/levels/octa_arrows_levels.json'],
      ['arrow_clash', '/assets/levels/arrow_clash_levels.json'],
      ['link_dots', '/assets/levels/link_dots_levels.json'],
      ['one_line', '/assets/levels/one_line_levels.json']
    ];

    await Promise.all(
      files.map(async ([key, url]) => {
        try {
          const r = await fetch(url);
          if (r.ok) {
            const json = await r.json();
            state.bundles[key] = Array.isArray(json) ? json : (json.levels || []);
          }
        } catch (err) {
          console.warn('Could not load bundle:', key, err);
        }
      })
    );

    // Ensure arrow_3d has full 6-sided cubes first
    if (state.bundles.arrow_3d.length > 0) {
      state.bundles.arrow_3d.sort((a, b) => {
        const aLen = (a.Arrows || []).filter(x => x.Points && x.Points.length >= 2).length;
        const bLen = (b.Arrows || []).filter(x => x.Points && x.Points.length >= 2).length;
        const aRich = aLen >= 20 ? 0 : 1;
        const bRich = bLen >= 20 ? 0 : 1;
        if (aRich !== bRich) return aRich - bRich;
        return aLen - bLen;
      });
    }

    renderHomeUI();
    populateLevelPicker();
    if (state.bundles.classic_2d.length > 0) {
      loadLevelData('classic_2d', 0, 'classic_2d');
    }

    // Check if launched as a standalone mode (/games/01-classic-2d .. /games/16-battle-iq-rank) or via ?mode=
    const urlParams = new URLSearchParams(window.location.search);
    const requestedMode = window.STANDALONE_MODE_ID || urlParams.get('mode');
    if (requestedMode) {
      const found = ALL_16_MODES.find(
        m => m.id === requestedMode || m.modeId === requestedMode || m.cat === requestedMode
      );
      if (found) {
        startGameplay(found.cat, found.idx, found.modeId);
      }
    }
  }

  function populateLevelPicker() {
    const list = state.bundles[state.currentCategory] || [];
    el.levelPickerSelect.innerHTML = '';
    list.forEach((lv, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const name = lv.title || lv.name || lv.label || lv.id || `Level ${idx + 1}`;
      if (state.currentCategory === 'link_dots') {
        const pCount = (lv.Pairs || []).length;
        opt.textContent = `${idx + 1}. Flow ${lv.XSize || 9}x${lv.YSize || 11} (${pCount} pairs)`;
      } else if (state.currentCategory === 'one_line') {
        const eCount = (lv.edges || []).length;
        opt.textContent = `${idx + 1}. ${name} (${eCount} edges)`;
      } else {
        const arrList = lv.Arrows || lv.Solutions || lv.arrows || [];
        opt.textContent = `${idx + 1}. ${name} (${arrList.length} arrows)`;
      }
      if (idx === state.currentLevelIdx) opt.selected = true;
      el.levelPickerSelect.appendChild(opt);
    });
  }

  function expandCornerPointsToGridCells(pts) {
    if (!pts || pts.length === 0) return [];
    const cells = [{ x: pts[0].x, y: pts[0].y }];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = Math.sign(b.x - a.x);
      const dy = Math.sign(b.y - a.y);
      const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
      for (let s = 1; s <= steps; s++) {
        cells.push({ x: a.x + dx * s, y: a.y + dy * s });
      }
    }
    return cells;
  }

  function computePolylineLength(pts) {
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      len += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    }
    return Math.max(0.5, len);
  }

  function sampleSnakeTrackWindow(tailToHeadPts, dir, distStart, distEnd) {
    if (!tailToHeadPts || tailToHeadPts.length === 0) return [];
    if (tailToHeadPts.length === 1) {
      const p0 = tailToHeadPts[0];
      return [
        { x: p0.x + dir.dx * distStart, y: p0.y + dir.dy * distStart },
        { x: p0.x + dir.dx * (distEnd + 0.35), y: p0.y + dir.dy * (distEnd + 0.35) }
      ];
    }

    const head = tailToHeadPts[tailToHeadPts.length - 1];
    const farDist = 140;
    const track = tailToHeadPts.concat([
      { x: head.x + dir.dx * farDist, y: head.y + dir.dy * farDist }
    ]);

    const out = [];
    let acc = 0;
    for (let i = 0; i < track.length - 1; i++) {
      const a = track[i];
      const b = track[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      if (segLen < 1e-5) continue;
      const nextAcc = acc + segLen;

      if (nextAcc >= distStart && acc <= distEnd) {
        const t0 = Math.max(0, (distStart - acc) / segLen);
        const t1 = Math.min(1, (distEnd - acc) / segLen);
        const pStart = { x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 };
        const pEnd = { x: a.x + (b.x - a.x) * t1, y: a.y + (b.y - a.y) * t1 };
        if (out.length === 0) out.push(pStart);
        out.push(pEnd);
      }
      acc = nextAcc;
      if (acc > distEnd) break;
    }
    return out.length >= 2 ? out : tailToHeadPts;
  }

  function triggerLevelStartBanner(title, subtitle) {
    if (!el.levelStartBanner) return;
    el.bannerMainTitle.textContent = title;
    el.bannerSubTitle.textContent = subtitle;
    el.levelStartBanner.classList.remove('hidden');
    el.levelStartBanner.style.animation = 'none';
    void el.levelStartBanner.offsetWidth;
    el.levelStartBanner.style.animation = '';
    setTimeout(() => {
      el.levelStartBanner.classList.add('hidden');
    }, 1850);
  }

  function startGameplay(category, levelIdx, modeId) {
    state.currentCategory = category;
    state.activeModeId = modeId || category;
    const list = state.bundles[category] || [];
    const safeIdx = Math.max(0, Math.min(Math.max(0, list.length - 1), levelIdx));
    state.currentLevelIdx = safeIdx;
    populateLevelPicker();
    loadLevelData(category, safeIdx, state.activeModeId);
    showScreen('gameplay');
  }

  // --- Build 1x1 3D Voxel Surface Tiles from lv.Shape.Faces ---
  function build3DCubeSurfaceTiles(lv, sx, sy, sz) {
    const tiles = [];
    const facesObj = (lv.Shape && lv.Shape.Faces) || null;

    const decodeVoxel = p => {
      const v = Math.floor(p / 6);
      return {
        x: v % sx,
        y: Math.floor(v / sx) % sy,
        z: Math.floor(v / (sx * sy))
      };
    };

    const addFaceRange = (faceIdx, x1, y1, z1, x2, y2, z2) => {
      const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
      const minZ = Math.min(z1, z2), maxZ = Math.max(z1, z2);

      if (faceIdx === 0) {
        // +X face at X = maxX + 1
        const px = maxX + 1;
        for (let y = minY; y <= maxY; y++) {
          for (let z = minZ; z <= maxZ; z++) {
            tiles.push({
              face: 0,
              cx: px, cy: y + 0.5, cz: z + 0.5,
              corners: [[px, y, z], [px, y + 1, z], [px, y + 1, z + 1], [px, y, z + 1]]
            });
          }
        }
      } else if (faceIdx === 1) {
        // -X face at X = minX
        const px = minX;
        for (let y = minY; y <= maxY; y++) {
          for (let z = minZ; z <= maxZ; z++) {
            tiles.push({
              face: 1,
              cx: px, cy: y + 0.5, cz: z + 0.5,
              corners: [[px, y, z + 1], [px, y + 1, z + 1], [px, y + 1, z], [px, y, z]]
            });
          }
        }
      } else if (faceIdx === 2) {
        // +Y face at Y = maxY + 1
        const py = maxY + 1;
        for (let x = minX; x <= maxX; x++) {
          for (let z = minZ; z <= maxZ; z++) {
            tiles.push({
              face: 2,
              cx: x + 0.5, cy: py, cz: z + 0.5,
              corners: [[x, py, z], [x + 1, py, z], [x + 1, py, z + 1], [x, py, z + 1]]
            });
          }
        }
      } else if (faceIdx === 3) {
        // -Y face at Y = minY
        const py = minY;
        for (let x = minX; x <= maxX; x++) {
          for (let z = minZ; z <= maxZ; z++) {
            tiles.push({
              face: 3,
              cx: x + 0.5, cy: py, cz: z + 0.5,
              corners: [[x, py, z + 1], [x + 1, py, z + 1], [x + 1, py, z], [x, py, z]]
            });
          }
        }
      } else if (faceIdx === 4) {
        // +Z face at Z = maxZ + 1
        const pz = maxZ + 1;
        for (let x = minX; x <= maxX; x++) {
          for (let y = minY; y <= maxY; y++) {
            tiles.push({
              face: 4,
              cx: x + 0.5, cy: y + 0.5, cz: pz,
              corners: [[x, y, pz], [x + 1, y, pz], [x + 1, y + 1, pz], [x, y + 1, pz]]
            });
          }
        }
      } else if (faceIdx === 5) {
        // -Z face at Z = minZ
        const pz = minZ;
        for (let x = minX; x <= maxX; x++) {
          for (let y = minY; y <= maxY; y++) {
            tiles.push({
              face: 5,
              cx: x + 0.5, cy: y + 0.5, cz: pz,
              corners: [[x + 1, y, pz], [x, y, pz], [x, y + 1, pz], [x + 1, y + 1, pz]]
            });
          }
        }
      }
    };

    if (facesObj) {
      FACE_NORMALS.forEach((fMeta, faceIdx) => {
        const ranges = facesObj[fMeta.key] || [];
        for (const [p1, p2] of ranges) {
          const v1 = decodeVoxel(p1);
          const v2 = decodeVoxel(p2);
          addFaceRange(faceIdx, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        }
      });
    }

    if (tiles.length === 0) {
      for (let f = 0; f < 6; f++) {
        addFaceRange(f, 0, 0, 0, sx - 1, sy - 1, sz - 1);
      }
    }
    return tiles;
  }

  // --- Convert a 3D Voxel Face Point (x, y, z, face) to 3D Surface Position ---
  function voxelFaceTo3DSurface(pt) {
    const f = ((pt.face % 6) + 6) % 6;
    const fn = FACE_NORMALS[f];
    const lift = 0.04; // Slight offset above the 3D voxel block face
    switch (f) {
      case 0: return { x: pt.x + 1 + lift, y: pt.y + 0.5, z: pt.z + 0.5, nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 0 };
      case 1: return { x: pt.x - lift,     y: pt.y + 0.5, z: pt.z + 0.5, nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 1 };
      case 2: return { x: pt.x + 0.5,      y: pt.y + 1 + lift, z: pt.z + 0.5, nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 2 };
      case 3: return { x: pt.x + 0.5,      y: pt.y - lift,     z: pt.z + 0.5, nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 3 };
      case 4: return { x: pt.x + 0.5,      y: pt.y + 0.5, z: pt.z + 1 + lift, nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 4 };
      case 5: return { x: pt.x + 0.5,      y: pt.y + 0.5, z: pt.z - lift,     nx: fn.nx, ny: fn.ny, nz: fn.nz, face: 5 };
      default: return { x: pt.x + 0.5, y: pt.y + 0.5, z: pt.z + 1 + lift, nx: 0, ny: 0, nz: 1, face: 4 };
    }
  }

  // Build 3D surface polyline with crisp 90-degree edge corner points when wrapping between faces
  function build3DSnakeSurfacePath(pts) {
    const surf = pts.map(voxelFaceTo3DSurface);
    if (surf.length <= 1) return surf;
    const out = [surf[0]];
    for (let i = 0; i < surf.length - 1; i++) {
      const a = surf[i];
      const b = surf[i + 1];
      if (a.face !== b.face) {
        // Insert exact 90-degree edge corner point between face A and face B
        const edgeShift = 0.54;
        out.push({
          x: a.x + b.nx * edgeShift,
          y: a.y + b.ny * edgeShift,
          z: a.z + b.nz * edgeShift,
          nx: a.nx + b.nx,
          ny: a.ny + b.ny,
          nz: a.nz + b.nz,
          face: a.face,
          altFace: b.face,
          isCorner: true
        });
      }
      out.push(b);
    }
    return out;
  }

  // --- Parse & Initialize Level Data ---
  function loadLevelData(category, idx, modeIdOverride) {
    if (modeIdOverride) state.activeModeId = modeIdOverride;
    const list = state.bundles[category] || [];
    if (!list.length) return;
    const lv = list[idx] || list[0];
    state.levelMeta = lv;
    state.currentCategory = category;
    state.currentLevelIdx = idx;

    // Mode-specific rules
    state.maxLives = state.activeModeId === 'one_life' ? 1 : 3;
    state.lives = state.maxLives;
    state.combo = 0;
    state.maxCombo = 0;
    state.levelStartTime = Date.now();
    state.zoom = 1.0;
    el.zoomRangeInput.value = '100';
    state.boardParticles = [];
    state.impactRings = [];
    state.floatingTexts = [];
    state.lightningBolts = [];
    state.sharkProgress = 24;
    state.bossHp = 100;
    state.botProgress = 12;

    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    if (state.activeModeId === 'time_attack') {
      state.timeLeftSec = 75;
      state.timerInterval = setInterval(() => {
        if (state.currentScreen !== 'gameplay') return;
        state.timeLeftSec = Math.max(0, state.timeLeftSec - 1);
        updateGameplayHUD();
        if (state.timeLeftSec === 0) {
          loadLevelData(state.currentCategory, state.currentLevelIdx, state.activeModeId);
        }
      }, 1000);
    }

    // Mode 07: Link Dots Flow
    if (category === 'link_dots') {
      const cols = lv.XSize || 9;
      const rows = lv.YSize || 11;
      const rawPairs = lv.Pairs || [];
      const rawSol = lv.solution || [];
      state.gridW = cols;
      state.gridH = rows;
      state.snakes = [];
      state.flowState = {
        cols,
        rows,
        pairs: rawPairs.map((p, pIdx) => ({
          id: pIdx,
          color: SNAKE_RAINBOW[pIdx % SNAKE_RAINBOW.length],
          start: { x: p.pts[0][0], y: p.pts[0][1] },
          end: { x: p.pts[1][0], y: p.pts[1][1] },
          solutionPath: (rawSol[pIdx] || p.pts).map(pt => ({ x: pt[0], y: pt[1] }))
        })),
        connectedPairs: new Set(),
        activePairIdx: -1
      };
      triggerLevelStartBanner(`LINK DOTS #${idx + 1}`, 'Tap or drag matching color dots to connect pipes!');
      updateGameplayHUD();
      return;
    }

    // Mode 08: One Line Eulerian Stroke
    if (category === 'one_line') {
      const bounds = lv.bounds || { x: 60, y: 148, w: 892, h: 938 };
      const nodes = lv.nodes || {};
      const edges = (lv.edges || []).map((e, eIdx) => ({
        id: eIdx,
        from: e.from,
        to: e.to,
        curve: e.curve || null,
        key: `${e.from}-${e.to}-${eIdx}`
      }));
      const sol = lv.solution || [];
      state.snakes = [];
      state.oneLineState = {
        bounds,
        nodes,
        edges,
        solution: sol,
        visitedEdges: new Set(),
        currentNodeKey: sol[0] || Object.keys(nodes)[0] || null,
        solutionStep: 0
      };
      triggerLevelStartBanner(`ONE LINE #${idx + 1}`, 'Tap connected nodes to draw 1 continuous stroke!');
      updateGameplayHUD();
      return;
    }

    let w = lv.XSize || lv.Width || lv.cols || lv.width || 10;
    let h = lv.YSize || lv.Height || lv.rows || lv.height || 10;
    state.gridW = w;
    state.gridH = h;

    const sols = lv.Arrows || lv.Solutions || lv.arrows || lv.solutions || [];
    state.snakes = [];

    if (category === 'arrow_3d') {
      const sz = (lv.Shape && Array.isArray(lv.Shape.Size)) ? lv.Shape.Size : [7, 7, 7];
      const [sx, sy, szz] = sz;
      state.cubeSize = [sx, sy, szz];
      state.gridW = sx;
      state.gridH = sy;
      state.cubeTiles = build3DCubeSurfaceTiles(lv, sx, sy, szz);
      state.cubeRotX = 0.48;
      state.cubeRotY = 0.58;
      state.targetCubeRotX = null;
      state.targetCubeRotY = null;

      sols.forEach((sol, sIdx) => {
        const rawPts = sol.Points || [];
        if (rawPts.length < 2) return;
        const pts = rawPts.map(pVal => {
          const face = ((pVal % 6) + 6) % 6;
          const v = Math.floor(pVal / 6);
          const vx = v % sx;
          const vy = Math.floor(v / sx) % sy;
          const vz = Math.floor(v / (sx * sy));
          return { face, x: vx, y: vy, z: vz, raw: pVal };
        });

        const head = pts[0];
        const neck = pts[1];
        let dx = Math.sign(head.x - neck.x);
        let dy = Math.sign(head.y - neck.y);
        let dz = Math.sign(head.z - neck.z);
        if (dx === 0 && dy === 0 && dz === 0) {
          // Turned around a shared voxel edge from neck.face to head.face
          const nNorm = FACE_NORMALS[neck.face];
          dx = -nNorm.nx;
          dy = -nNorm.ny;
          dz = -nNorm.nz;
        }

        const color = SNAKE_RAINBOW[sIdx % SNAKE_RAINBOW.length];
        const surfacePath = build3DSnakeSurfacePath(pts);

        state.snakes.push({
          id: sIdx,
          points: pts,
          rawSet: new Set(rawPts),
          surfacePath,
          cells: pts,
          dir: { dx, dy, dz },
          color,
          cleared: false,
          flying: false,
          flyProgress: 0,
          spawnProgress: 1,
          blinkTimer: 50 + Math.floor(Math.random() * 160),
          shakeTime: 0,
          hinted: false
        });
      });
    } else if (category === 'octa_arrows' && lv.arrows) {
      sols.forEach((sol, sIdx) => {
        const pts = (sol.points || []).map(pt => ({ x: pt.col, y: pt.row }));
        if (pts.length === 0) return;
        const dObj = sol.direction || (sol.directions && sol.directions[0]) || { dcol: 0, drow: 1 };
        let dx = Math.sign(dObj.dcol || 0);
        let dy = Math.sign(dObj.drow || 0);
        if (dx === 0 && dy === 0) dy = 1;

        const origCells = pts.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }));
        if (pts.length === 1) {
          // Extend tail slightly behind head along (-dx, 45deg) so arrowhead orientation is exact
          pts.push({ x: pts[0].x - dx * 0.42, y: pts[0].y + dy * 0.42 });
        }
        const tailToHead = [...pts].reverse();
        const totalLen = computePolylineLength(tailToHead);

        state.snakes.push({
          id: sIdx,
          octaType: (sol.type || 'normal').toLowerCase(),
          directions: sol.directions || [dObj],
          points: pts,
          tailToHead,
          totalLen,
          cells: origCells,
          dir: { dx, dy: -dy },
          octaGridDir: { dcol: dx, drow: dy },
          color: SNAKE_RAINBOW[sIdx % SNAKE_RAINBOW.length],
          cleared: false,
          flying: false,
          travelDist: 0,
          spawnProgress: 0,
          spawnDelay: Math.min(0.45, sIdx * 0.012),
          blinkTimer: 60 + Math.floor(Math.random() * 180),
          shakeTime: 0,
          recoilDist: 0,
          hinted: false
        });
      });
    } else {
      sols.forEach((sol, sIdx) => {
        const rawPts = sol.Points || [];
        const pts = rawPts.map(pVal => ({
          x: pVal % w,
          y: Math.floor(pVal / w)
        }));
        if (pts.length === 0) return;

        let dx = 0, dy = -1;
        if (pts.length >= 2) {
          dx = Math.sign(pts[0].x - pts[1].x);
          dy = Math.sign(pts[0].y - pts[1].y);
          if (dx === 0 && dy === 0) dy = -1;
        }

        let color = '#1e293b';
        if (sol.ColorHex) {
          color = sol.ColorHex;
        } else if (typeof sol.ColorIndex === 'number') {
          color = UNITY_COLOR_PALETTE[sol.ColorIndex] || SNAKE_RAINBOW[sIdx % SNAKE_RAINBOW.length];
        } else if (state.multiColorOn) {
          color = SNAKE_RAINBOW[sIdx % SNAKE_RAINBOW.length];
        }

        const cells = expandCornerPointsToGridCells(pts);
        const tailToHead = [...pts].reverse();
        const totalLen = computePolylineLength(tailToHead);

        state.snakes.push({
          id: sIdx,
          points: pts,
          tailToHead,
          totalLen,
          cells,
          dir: { dx, dy },
          color,
          colorIndex: sol.ColorIndex,
          cleared: false,
          flying: false,
          travelDist: 0,
          spawnProgress: 0,
          spawnDelay: Math.min(0.5, sIdx * 0.015),
          blinkTimer: 40 + Math.floor(Math.random() * 200),
          shakeTime: 0,
          recoilDist: 0,
          hinted: false
        });
      });
    }

    const modeMeta = ALL_16_MODES.find(m => m.modeId === state.activeModeId);
    const bannerTitle = category === 'arrow_3d'
      ? `3D CUBE ${state.cubeSize.join('x')} (${state.snakes.length} SNAKES)`
      : (modeMeta ? `${modeMeta.title.toUpperCase()} #${idx + 1}` : `LEVEL ${idx + 1}`);
    const bannerSub = category === 'arrow_3d'
      ? 'Drag to rotate the 3D Voxel Cube & tap free snakes!'
      : 'Unblock and clear every snake arrow!';
    triggerLevelStartBanner(bannerTitle, bannerSub);
    updateGameplayHUD();
  }

  function updateGameplayHUD() {
    const modeMeta = ALL_16_MODES.find(m => m.modeId === state.activeModeId);
    const prefix = modeMeta ? modeMeta.title.split(' ')[0] : 'Level';

    if (state.currentCategory === 'link_dots') {
      const total = state.flowState.pairs.length;
      const done = state.flowState.connectedPairs.size;
      el.gameLevelTitle.textContent = `Link Dots ${state.currentLevelIdx + 1}`;
      el.gameLevelSub.textContent = `Pipes: ${done}/${total}`;
      el.gameProgressFill.style.width = `${total > 0 ? Math.round((done / total) * 100) : 0}%`;
      el.btnAutoComplete.classList.toggle('hidden', !(done < total));
    } else if (state.currentCategory === 'one_line') {
      const total = state.oneLineState.edges.length;
      const done = state.oneLineState.visitedEdges.size;
      el.gameLevelTitle.textContent = `One Line ${state.currentLevelIdx + 1}`;
      el.gameLevelSub.textContent = `Edges: ${done}/${total}`;
      el.gameProgressFill.style.width = `${total > 0 ? Math.round((done / total) * 100) : 0}%`;
      el.btnAutoComplete.classList.toggle('hidden', !(done < total));
    } else {
      const rawName = state.levelMeta && (state.levelMeta.title || state.levelMeta.name) ? (state.levelMeta.title || state.levelMeta.name) : '';
      if (state.currentCategory === 'pixel_art' && rawName) {
        el.gameLevelTitle.textContent = `${prefix}: ${rawName.replace(/^[0-9]+_/, '')}`;
      } else if (state.currentCategory === 'arrow_3d') {
        el.gameLevelTitle.textContent = `3D Cube ${state.currentLevelIdx + 1} (${state.cubeSize.join('×')})`;
      } else {
        el.gameLevelTitle.textContent = `${modeMeta ? modeMeta.title : 'Level'} #${state.currentLevelIdx + 1}`;
      }

      const total = state.snakes.length;
      const remaining = state.snakes.filter(s => !s.cleared && !s.flying).length;
      const cleared = total - remaining;
      if (state.activeModeId === 'time_attack') {
        el.gameLevelSub.textContent = `⏱️ ${state.timeLeftSec}s • Arrows: ${cleared}/${total}`;
      } else {
        el.gameLevelSub.textContent = `Arrows: ${cleared}/${total}`;
      }
      const pct = total > 0 ? Math.round((cleared / total) * 100) : 0;
      el.gameProgressFill.style.width = `${pct}%`;
      el.btnAutoComplete.classList.toggle('hidden', !(remaining > 0 && remaining <= 3));
    }

    const heartImgs = el.gameHeartsRow.querySelectorAll('.heart-icon');
    heartImgs.forEach((img, idx) => {
      img.classList.toggle('lost', idx >= state.lives);
    });

    el.badgeHintCount.textContent = String(state.hintCount);
    el.badgeThunderCount.textContent = String(state.thunderCount);
    el.badgeAssistState.textContent = state.assistLineOn ? 'ON' : 'OFF';

    if (el.levelPickerSelect.value !== String(state.currentLevelIdx)) {
      el.levelPickerSelect.value = String(state.currentLevelIdx);
    }
  }

  // --- Collision & Raycast Check (Works for 2D Snake, Octa 8-Way, and 3D Voxel Cube!) ---
  function checkSnakeBlocker(snake) {
    if (state.currentCategory === 'arrow_3d') {
      const [sx, sy, sz] = state.cubeSize;
      const encodeP = (x, y, z, f) => (x + y * sx + z * sx * sy) * 6 + f;
      const occupied = new Map();
      for (const other of state.snakes) {
        if (other.id === snake.id || other.cleared || other.flying) continue;
        for (const pt of other.points) {
          occupied.set(pt.raw, { blocker: other, pt });
        }
      }
      const head = snake.points[0];
      let cx = head.x + snake.dir.dx;
      let cy = head.y + snake.dir.dy;
      let cz = head.z + snake.dir.dz;
      let guard = 0;
      while (cx >= 0 && cx < sx && cy >= 0 && cy < sy && cz >= 0 && cz < sz && guard++ < 40) {
        const code = encodeP(cx, cy, cz, head.face);
        if (occupied.has(code)) {
          const hit = occupied.get(code);
          return { blocker: hit.blocker, hitPt3D: hit.pt, hitX: cx, hitY: cy, hitZ: cz };
        }
        cx += snake.dir.dx;
        cy += snake.dir.dy;
        cz += snake.dir.dz;
      }
      return null;
    }

    if (state.currentCategory === 'octa_arrows') {
      const occupied = new Map();
      for (const other of state.snakes) {
        if (other.id === snake.id || other.cleared || other.flying) continue;
        for (const c of other.cells) {
          occupied.set(`${c.x},${c.y}`, other);
        }
      }
      const head = snake.cells[0];
      const dcol = snake.octaGridDir.dcol;
      const drow = snake.octaGridDir.drow;
      let cx = head.x + dcol;
      let cy = head.y + drow;
      let guard = 0;
      while (cx >= 0 && cx < state.gridW && cy >= 0 && cy < state.gridH && guard++ < 50) {
        const key = `${cx},${cy}`;
        if (occupied.has(key)) {
          return { blocker: occupied.get(key), hitX: cx, hitY: cy };
        }
        cx += dcol;
        cy += drow;
      }
      return null;
    }

    const occupied = new Map();
    for (const other of state.snakes) {
      if (other.id === snake.id || other.cleared || other.flying) continue;
      for (const pt of (other.cells || other.points)) {
        occupied.set(`${pt.x},${pt.y}`, other);
      }
    }

    const head = snake.points[0];
    let cx = Math.round(head.x) + snake.dir.dx;
    let cy = Math.round(head.y) + snake.dir.dy;
    while (cx >= 0 && cx < state.gridW && cy >= 0 && cy < state.gridH) {
      const key = `${cx},${cy}`;
      if (occupied.has(key)) {
        return { blocker: occupied.get(key), hitX: cx, hitY: cy };
      }
      cx += snake.dir.dx;
      cy += snake.dir.dy;
    }
    return null;
  }

  // --- Spawn Board Particle Burst ---
  function spawnBurstParticles(px, py, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 2 + Math.random() * 5.5;
      state.boardParticles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.5 + Math.random() * 3.5,
        color,
        alpha: 1.0,
        decay: 0.035 + Math.random() * 0.02
      });
    }
  }

  let lastBoardMetrics = { offsetX: 0, offsetY: 0, cellSize: 24 };
  let last3DMetrics = { cx: 200, cy: 300, scale: 140 };

  function getSnakeHeadScreenPos(snake) {
    if (state.currentCategory === 'arrow_3d') {
      if (snake._screenHead) return snake._screenHead;
      const surf = voxelFaceTo3DSurface(snake.points[0]);
      return project3DPoint(surf.x, surf.y, surf.z, last3DMetrics.cx, last3DMetrics.cy, last3DMetrics.scale);
    }
    const { offsetX, offsetY, cellSize } = lastBoardMetrics;
    const hp = snake.points[0];
    return {
      x: offsetX + (hp.x + 0.5) * cellSize,
      y: offsetY + (state.gridH - 1 - hp.y + 0.5) * cellSize
    };
  }

  function tryClearSnake(snake) {
    if (!snake || snake.cleared || snake.flying) return;
    const hitInfo = checkSnakeBlocker(snake);
    const { offsetX, offsetY, cellSize } = lastBoardMetrics;
    const toPx = (gx, gy) => ({
      x: offsetX + (gx + 0.5) * cellSize,
      y: offsetY + (state.gridH - 1 - gy + 0.5) * cellSize
    });

    if (!hitInfo) {
      snake.flying = true;
      snake.travelDist = 0;
      snake.flyProgress = 0;
      snake.hinted = false;
      state.combo++;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      playSfx('Arrow_Launch.wav');

      const headPx = getSnakeHeadScreenPos(snake);
      spawnBurstParticles(headPx.x, headPx.y, snake.color, 12);

      // Update Mode-Specific Progress
      if (state.activeModeId === 'time_attack') {
        state.timeLeftSec += 2;
        state.floatingTexts.push({ x: headPx.x, y: headPx.y - 10, vy: -1.6, text: '+2s ⏱️', color: '#10b981', alpha: 1.0 });
      } else if (state.activeModeId === 'shark_rush') {
        state.sharkProgress = Math.min(100, state.sharkProgress + 8);
      } else if (state.activeModeId === 'pinata_party') {
        state.pinataHits++;
        spawnBurstParticles(el.canvas.width / 2, 42, '#ec4899', 14);
      } else if (state.activeModeId === 'topic_chess_god') {
        state.bossHp = Math.max(0, state.bossHp - Math.ceil(100 / Math.max(1, state.snakes.length)));
      } else if (state.activeModeId === 'cat_escape') {
        state.catRescued++;
      } else if (state.activeModeId === 'battle_iq_rank') {
        state.iqScore += 1;
        state.botProgress = Math.min(95, state.botProgress + 4);
      }

      if (state.combo === 2) showComboToast('Nice! Combo x2');
      else if (state.combo === 3) showComboToast('Great! Combo x3 ⭐');
      else if (state.combo === 5) showComboToast('Amazing! Combo x5 🔥');
      else if (state.combo >= 7 && state.combo % 2 === 1) showComboToast(`UNBELIEVABLE! x${state.combo} ⚡`);

      updateGameplayHUD();
    } else {
      snake.shakeTime = 22;
      snake.recoilDist = 0.36;
      if (typeof hitInfo.blocker === 'object' && hitInfo.blocker) {
        hitInfo.blocker.shakeTime = 15;
      }
      state.combo = 0;
      state.lives = Math.max(0, state.lives - 1);
      playSfx('Wrong_Click.wav');

      let hitPx;
      if (state.currentCategory === 'arrow_3d' && hitInfo.hitPt3D) {
        const s3 = voxelFaceTo3DSurface(hitInfo.hitPt3D);
        hitPx = project3DPoint(s3.x, s3.y, s3.z, last3DMetrics.cx, last3DMetrics.cy, last3DMetrics.scale);
      } else {
        hitPx = toPx(hitInfo.hitX, hitInfo.hitY);
      }

      state.impactRings.push({
        x: hitPx.x,
        y: hitPx.y,
        r: 4,
        maxR: Math.max(26, cellSize * 1.35),
        color: '#ef4444',
        alpha: 0.95
      });
      spawnBurstParticles(hitPx.x, hitPx.y, '#ef4444', 14);

      state.floatingTexts.push({
        x: hitPx.x,
        y: hitPx.y - 8,
        vy: -1.8,
        text: '-1 ❤️',
        color: '#ef4444',
        alpha: 1.0,
        scale: 1.15
      });

      if (el.errorEdgeOverlay) {
        el.errorEdgeOverlay.classList.remove('flash');
        void el.errorEdgeOverlay.offsetWidth;
        el.errorEdgeOverlay.classList.add('flash');
      }

      if (el.gameHeartsRow) {
        el.gameHeartsRow.classList.remove('damage-shake');
        void el.gameHeartsRow.offsetWidth;
        el.gameHeartsRow.classList.add('damage-shake');
      }

      updateGameplayHUD();

      if (state.lives === 0) {
        setTimeout(() => {
          state.lives = state.maxLives;
          loadLevelData(state.currentCategory, state.currentLevelIdx, state.activeModeId);
        }, 700);
      }
    }
  }

  let comboTimer = null;
  function showComboToast(msg) {
    el.comboToastText.textContent = msg;
    el.comboToast.classList.remove('hidden');
    el.comboToast.style.animation = 'none';
    void el.comboToast.offsetWidth;
    el.comboToast.style.animation = '';
    clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
      el.comboToast.classList.add('hidden');
    }, 1150);
  }

  function onLevelComplete() {
    playSfx('Win_Jingle.wav');
    spawnWinConfetti();
    animateCoinGain(state.activeModeId === 'one_life' ? 75 : 30);
    state.winStreak++;
    if (state.currentCategory === 'classic_2d' && state.currentLevelIdx >= state.classicProgressIdx) {
      state.classicProgressIdx = state.currentLevelIdx + 1;
    }

    const elapsedSec = Math.max(1, Math.round((Date.now() - state.levelStartTime) / 1000));
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    el.resultTimeText.textContent = `${mm}:${ss}`;
    el.resultComboText.textContent = `x${Math.max(1, state.maxCombo)}`;
    el.resultTitleText.textContent = 'LEVEL COMPLETE!';
    el.resultModal.classList.remove('hidden');
  }

  // --- Resize All Canvases ---
  function resizeAllCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (el.canvas && el.canvas.parentElement) {
      const rect = el.canvas.parentElement.getBoundingClientRect();
      el.canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      el.canvas.height = Math.max(360, Math.floor(rect.height * dpr));
    }
    if (el.homeBgCanvas && el.homeBgCanvas.parentElement) {
      const r = el.homeBgCanvas.parentElement.getBoundingClientRect();
      el.homeBgCanvas.width = Math.max(320, Math.floor(r.width));
      el.homeBgCanvas.height = Math.max(560, Math.floor(r.height));
    }
    if (el.fxOverlayCanvas && el.fxOverlayCanvas.parentElement) {
      const r = el.fxOverlayCanvas.parentElement.getBoundingClientRect();
      el.fxOverlayCanvas.width = Math.max(320, Math.floor(r.width));
      el.fxOverlayCanvas.height = Math.max(560, Math.floor(r.height));
    }
  }
  window.addEventListener('resize', resizeAllCanvases);

  // --- Mode-Specific Top Canvas Event Banner (Shark Rush / Cat Escape / Pinata / Chess Boss / 1v1 IQ) ---
  function renderModeSpecificBanner(cw) {
    const mId = state.activeModeId;
    if (!['shark_rush', 'cat_escape', 'pinata_party', 'topic_chess_god', 'battle_iq_rank', 'one_life', 'tarot_zodiac'].includes(mId)) {
      return 0;
    }
    ctx.save();
    const bh = 38;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(16, 8, cw - 32, bh, 12);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px sans-serif';
    ctx.textBaseline = 'middle';

    if (mId === 'shark_rush') {
      ctx.fillText(`🦈 Shark Rush Royale • Boat: ${state.sharkProgress}%`, 28, 27);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(cw - 120, 20, Math.min(96, state.sharkProgress * 0.96), 12);
    } else if (mId === 'cat_escape') {
      ctx.fillText(`🐱 Cat Escape • Kittens Rescued: ${state.catRescued}`, 28, 27);
    } else if (mId === 'pinata_party') {
      ctx.fillText(`🪅 Pinata Party Fiesta • Candy Hits: ${state.pinataHits}`, 28, 27);
    } else if (mId === 'topic_chess_god') {
      ctx.fillText(`👑 Boss Raid HP: ${state.bossHp}%`, 28, 27);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cw - 130, 20, Math.max(4, state.bossHp * 1.05), 12);
    } else if (mId === 'battle_iq_rank') {
      ctx.fillText(`🧠 IQ ${state.iqScore} vs GM Bot (${state.botProgress}%)`, 28, 27);
    } else if (mId === 'one_life') {
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(`🔥 ONE LIFE HARDCORE • 1 HP (2.5x Coin Reward)`, 28, 27);
    } else if (mId === 'tarot_zodiac') {
      ctx.fillStyle = '#fde047';
      ctx.fillText(`🔮 Tarot & Zodiac Arcana Stage #${state.currentLevelIdx + 1}`, 28, 27);
    }
    ctx.restore();
    return 44;
  }

  // --- Render Board FX (Rings, Particles, Lightning, Floating Texts) ---
  function renderBoardFxOverlays(cellSize = 24) {
    for (let i = state.impactRings.length - 1; i >= 0; i--) {
      const ring = state.impactRings[i];
      ring.r += (ring.maxR - ring.r) * 0.22;
      ring.alpha -= 0.055;
      if (ring.alpha <= 0) {
        state.impactRings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = Math.max(0, ring.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = state.boardParticles.length - 1; i >= 0; i--) {
      const p = state.boardParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        state.boardParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = state.lightningBolts.length - 1; i >= 0; i--) {
      const b = state.lightningBolts[i];
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${b.alpha})`;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 4;
      ctx.beginPath();
      b.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
      b.alpha -= 0.055;
      if (b.alpha <= 0) state.lightningBolts.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= 0.024;
      if (ft.alpha <= 0) {
        state.floatingTexts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = `900 ${Math.round(Math.max(16, cellSize * 0.55))}px sans-serif`;
      ctx.fillStyle = ft.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.textAlign = 'center';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  // --- Mode 07: Link Dots Flow Renderer ---
  function renderLinkDotsBoard(cw, ch) {
    const fs = state.flowState;
    const pad = 34;
    const availW = cw - pad * 2;
    const availH = ch - pad * 2 - 40;
    const cellSize = Math.min(availW / fs.cols, availH / fs.rows) * state.zoom;
    const boardW = cellSize * fs.cols;
    const boardH = cellSize * fs.rows;
    const offsetX = (cw - boardW) / 2;
    const offsetY = (ch - 24 - boardH) / 2;
    lastBoardMetrics = { offsetX, offsetY, cellSize };

    const toPx = (x, y) => ({
      x: offsetX + x * cellSize,
      y: offsetY + (fs.rows - y) * cellSize
    });

    // Subtle circular/grid board background
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cw / 2, offsetY + boardH / 2, Math.max(boardW, boardH) * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Connected solution pipes
    for (const pair of fs.pairs) {
      if (fs.connectedPairs.has(pair.id)) {
        const pathPx = pair.solutionPath.map(pt => toPx(pt.x, pt.y));
        ctx.strokeStyle = pair.color;
        ctx.lineWidth = Math.max(8, cellSize * 0.42);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pathPx.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      }
    }

    // Endpoints
    const dotR = Math.max(10, cellSize * 0.36);
    for (const pair of fs.pairs) {
      const pA = toPx(pair.start.x, pair.start.y);
      const pB = toPx(pair.end.x, pair.end.y);
      pair._pA = pA;
      pair._pB = pB;
      pair._dotR = dotR;

      for (const p of [pA, pB]) {
        ctx.fillStyle = pair.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    ctx.restore();
    renderBoardFxOverlays(cellSize);
  }

  // --- Mode 08: One Line Eulerian Stroke Renderer ---
  function renderOneLineBoard(cw, ch) {
    const ol = state.oneLineState;
    const b = ol.bounds;
    const pad = 42;
    const scale = Math.min((cw - pad * 2) / Math.max(1, b.w), (ch - pad * 2 - 48) / Math.max(1, b.h)) * state.zoom;
    const drawW = b.w * scale;
    const drawH = b.h * scale;
    const ox = (cw - drawW) / 2;
    const oy = (ch - 24 - drawH) / 2;

    const toPx = (nx, ny) => ({
      x: ox + (nx - b.x) * scale,
      y: oy + (ny - b.y) * scale
    });

    ctx.save();
    // Draw edges
    for (const edge of ol.edges) {
      const n1 = ol.nodes[edge.from];
      const n2 = ol.nodes[edge.to];
      if (!n1 || !n2) continue;
      const p1 = toPx(n1.x, n1.y);
      const p2 = toPx(n2.x, n2.y);
      const visited = ol.visitedEdges.has(edge.id);

      ctx.strokeStyle = visited ? '#10b981' : 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = visited ? 11 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      if (edge.curve && edge.curve.length === 2) {
        const cp = toPx(edge.curve[0], edge.curve[1]);
        ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y);
      } else {
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();
    }

    // Draw nodes
    for (const [key, n] of Object.entries(ol.nodes)) {
      const p = toPx(n.x, n.y);
      n._px = p.x;
      n._py = p.y;
      const isCur = ol.currentNodeKey === key;
      ctx.fillStyle = isCur ? '#f59e0b' : '#0d9488';
      ctx.beginPath();
      ctx.arc(p.x, p.y, isCur ? 16 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(key, p.x, p.y);
    }
    ctx.restore();
    renderBoardFxOverlays(24);
  }

  // --- Main 60FPS Animation & Render Loop ---
  function renderLoop() {
    requestAnimationFrame(renderLoop);
    renderHomeAmbientBg();
    renderFxOverlay();

    if (state.currentScreen !== 'gameplay') return;

    const cw = el.canvas.width;
    const ch = el.canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (state.currentCategory === 'arrow_3d') {
      render3DCubeBoard(cw, ch);
      return;
    }
    if (state.currentCategory === 'link_dots') {
      renderLinkDotsBoard(cw, ch);
      return;
    }
    if (state.currentCategory === 'one_line') {
      renderOneLineBoard(cw, ch);
      return;
    }

    const bannerOffset = renderModeSpecificBanner(cw);
    const pad = 28;
    const availW = cw - pad * 2;
    const availH = ch - pad * 2 - 36 - bannerOffset;
    const baseCell = Math.min(availW / state.gridW, availH / state.gridH);
    const cellSize = baseCell * state.zoom;
    const boardW = cellSize * state.gridW;
    const boardH = cellSize * state.gridH;
    const offsetX = (cw - boardW) / 2;
    const offsetY = bannerOffset + (ch - bannerOffset - 28 - boardH) / 2;

    lastBoardMetrics = { offsetX, offsetY, cellSize };

    const toPx = (gx, gy) => ({
      x: offsetX + (gx + 0.5) * cellSize,
      y: offsetY + (state.gridH - 1 - gy + 0.5) * cellSize
    });

    // Subtle dots at grid intersections
    const isDark = document.body.classList.contains('theme-dark');
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)';
    const dotR = Math.max(1.2, cellSize * 0.06);
    for (let gx = 0; gx < state.gridW; gx++) {
      for (let gy = 0; gy < state.gridH; gy++) {
        const p = toPx(gx, gy);
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1. Optional Assist Guide Lines (GridHintViewStyle3)
    if (state.assistLineOn) {
      ctx.save();
      const dashOffset = -(performance.now() * 0.03) % 24;
      ctx.lineDashOffset = dashOffset;
      ctx.setLineDash([Math.max(4, cellSize * 0.2), Math.max(4, cellSize * 0.2)]);
      ctx.lineWidth = Math.max(1.5, cellSize * 0.08);
      for (const s of state.snakes) {
        if (s.cleared || s.flying) continue;
        const head = toPx(s.points[0].x, s.points[0].y);
        const blocker = checkSnakeBlocker(s);
        ctx.strokeStyle = blocker ? 'rgba(239, 68, 68, 0.35)' : 'rgba(34, 181, 115, 0.6)';
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(
          head.x + s.dir.dx * cellSize * Math.max(state.gridW, state.gridH),
          head.y - s.dir.dy * cellSize * Math.max(state.gridW, state.gridH)
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Render Each Snake / Octa 8-Way Token
    const strokeW = Math.max(4, cellSize * 0.56);
    const maxBoardSpan = Math.max(state.gridW, state.gridH) + 8;

    for (const s of state.snakes) {
      if (s.cleared) continue;

      if (s.spawnDelay > 0) {
        s.spawnDelay = Math.max(0, s.spawnDelay - 0.016);
      } else if (s.spawnProgress < 1) {
        s.spawnProgress = Math.min(1, s.spawnProgress + 0.085);
      }

      if (s.flying) {
        const speedGridUnits = Math.max(0.48, 16 / Math.max(12, cellSize));
        s.travelDist += speedGridUnits;

        const activeWindow = sampleSnakeTrackWindow(
          s.tailToHead,
          s.dir,
          s.travelDist,
          s.travelDist + s.totalLen
        );
        if (activeWindow.length > 0 && Math.random() < 0.45) {
          const tailPt = toPx(activeWindow[0].x, activeWindow[0].y);
          state.boardParticles.push({
            x: tailPt.x + (Math.random() - 0.5) * 6,
            y: tailPt.y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2,
            r: Math.max(2, cellSize * 0.1),
            color: s.color,
            alpha: 0.75,
            decay: 0.05
          });
        }

        if (s.travelDist > s.totalLen + maxBoardSpan) {
          s.flying = false;
          s.cleared = true;
          updateGameplayHUD();
          if (state.snakes.every(sn => sn.cleared)) {
            onLevelComplete();
          }
          continue;
        }
      }

      let visibleGridPts;
      if (s.flying) {
        visibleGridPts = sampleSnakeTrackWindow(
          s.tailToHead,
          s.dir,
          s.travelDist,
          s.travelDist + s.totalLen
        );
      } else if (s.spawnProgress < 1) {
        const curEnd = s.totalLen * s.spawnProgress;
        visibleGridPts = sampleSnakeTrackWindow(s.tailToHead, s.dir, 0, Math.max(0.05, curEnd));
      } else {
        visibleGridPts = s.tailToHead;
      }

      if (!visibleGridPts || visibleGridPts.length === 0) continue;

      let shakeDx = 0, shakeDy = 0;
      if (s.shakeTime > 0) {
        s.shakeTime--;
        const mag = Math.max(2.5, cellSize * 0.16) * (s.shakeTime / 22);
        shakeDx = Math.sin(s.shakeTime * 2.1) * mag + s.dir.dx * Math.sin(s.shakeTime * 0.5) * mag * 0.6;
        shakeDy = Math.cos(s.shakeTime * 2.1) * mag * 0.5 - s.dir.dy * Math.sin(s.shakeTime * 0.5) * mag * 0.6;
      }

      const ptsPx = visibleGridPts.map(pt => {
        const base = toPx(pt.x, pt.y);
        return {
          x: base.x + shakeDx,
          y: base.y + shakeDy
        };
      });

      const baseColor = s.shakeTime > 0
        ? '#ef4444'
        : (s.hinted
          ? '#10b981'
          : (isDark && s.color === '#1e293b' ? '#e2e8f0' : s.color));

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Special Octa 8-Way Octagonal Tile Base
      if (state.currentCategory === 'octa_arrows') {
        const head = ptsPx[ptsPx.length - 1];
        const rOct = Math.max(10, cellSize * 0.43);
        ctx.fillStyle = baseColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (Math.PI * 2 * k) / 8 + Math.PI / 8;
          const ox = head.x + Math.cos(a) * rOct;
          const oy = head.y + Math.sin(a) * rOct;
          if (k === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Draw crisp white 8-way directional arrow inside the octagon
        const angle = Math.atan2(-s.dir.dy, s.dir.dx);
        ctx.translate(head.x, head.y);
        ctx.rotate(angle);
        ctx.strokeStyle = '#ffffff';
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = Math.max(2.5, rOct * 0.24);
        ctx.beginPath();
        ctx.moveTo(-rOct * 0.45, 0);
        ctx.lineTo(rOct * 0.25, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rOct * 0.58, 0);
        ctx.lineTo(rOct * 0.05, -rOct * 0.36);
        ctx.lineTo(rOct * 0.05, rOct * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }

      // Soft 3D under-shadow
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      for (let i = 0; i < ptsPx.length; i++) {
        const p = ptsPx[i];
        if (i === 0) ctx.moveTo(p.x, p.y + 3);
        else ctx.lineTo(p.x, p.y + 3);
      }
      ctx.stroke();

      // Main snake body
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = strokeW;
      if (s.hinted) {
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      for (let i = 0; i < ptsPx.length; i++) {
        const p = ptsPx[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      // Inner highlight stripe
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1.5, strokeW * 0.28);
      ctx.beginPath();
      for (let i = 0; i < ptsPx.length; i++) {
        const p = ptsPx[i];
        if (i === 0) ctx.moveTo(p.x, p.y - 1);
        else ctx.lineTo(p.x, p.y - 1);
      }
      ctx.stroke();

      const head = ptsPx[ptsPx.length - 1];
      let headDx = s.dir.dx;
      let headDy = -s.dir.dy;
      if (ptsPx.length >= 2) {
        const prev = ptsPx[ptsPx.length - 2];
        const segDx = head.x - prev.x;
        const segDy = head.y - prev.y;
        if (Math.hypot(segDx, segDy) > 0.5) {
          headDx = segDx;
          headDy = segDy;
        }
      }
      const angle = Math.atan2(headDy, headDx);
      const headLen = Math.max(8, cellSize * 0.46);
      const headWidth = Math.max(7, cellSize * 0.44);

      if (s.hinted) {
        const pulse = (performance.now() * 0.003) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(16, 185, 129, ${1 - pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(head.x, head.y, cellSize * (0.45 + pulse * 0.85), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.translate(head.x, head.y);
      ctx.rotate(angle);

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(headLen * 0.95, 0);
      ctx.lineTo(-headLen * 0.35, -headWidth);
      ctx.lineTo(-headLen * 0.35, headWidth);
      ctx.closePath();
      ctx.fill();

      if (state.snakeEyesOn && cellSize >= 14) {
        s.blinkTimer--;
        if (s.blinkTimer < -8) {
          s.blinkTimer = 110 + Math.floor(Math.random() * 180);
        }
        const isBlinking = s.blinkTimer < 0;
        const eyeR = Math.max(1.6, cellSize * 0.085);
        const eyeOffX = -headLen * 0.08;
        const eyeOffY = headWidth * 0.38;

        if (isBlinking) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(eyeOffX - eyeR, -eyeOffY);
          ctx.lineTo(eyeOffX + eyeR, -eyeOffY);
          ctx.moveTo(eyeOffX - eyeR, eyeOffY);
          ctx.lineTo(eyeOffX + eyeR, eyeOffY);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(eyeOffX, -eyeOffY, eyeR, 0, Math.PI * 2);
          ctx.arc(eyeOffX, eyeOffY, eyeR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(eyeOffX + eyeR * 0.25, -eyeOffY, eyeR * 0.55, 0, Math.PI * 2);
          ctx.arc(eyeOffX + eyeR * 0.25, eyeOffY, eyeR * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    renderBoardFxOverlays(cellSize);
  }

  // ============================================================================
  // SOLID 3D VOXEL CUBE & SCULPTURE ENGINE (Arrow 3D Cube Mode)
  // ============================================================================
  function rotate3DVector(nx, ny, nz) {
    const cosY = Math.cos(state.cubeRotY), sinY = Math.sin(state.cubeRotY);
    const x1 = nx * cosY - nz * sinY;
    const z1 = nx * sinY + nz * cosY;

    const cosX = Math.cos(state.cubeRotX), sinX = Math.sin(state.cubeRotX);
    const y2 = ny * cosX - z1 * sinX;
    const z2 = ny * sinX + z1 * cosX;
    return { x: x1, y: y2, z: z2 };
  }

  function project3DPoint(vx, vy, vz, cx, cy, scale) {
    const [sx, sy, sz] = state.cubeSize;
    const maxDim = Math.max(sx, sy, sz, 4);
    const nx = (vx - sx / 2) / (maxDim / 2);
    const ny = (vy - sy / 2) / (maxDim / 2);
    const nz = (vz - sz / 2) / (maxDim / 2);

    const r = rotate3DVector(nx, ny, nz);
    const fov = 4.2 / Math.max(1.5, 4.2 - r.z * 0.42);
    return {
      x: cx + r.x * scale * fov,
      y: cy - r.y * scale * fov,
      z: r.z
    };
  }

  let projected3DSegments = [];
  let rotate3DBtnRects = [];

  function render3DCubeBoard(cw, ch) {
    // Smoothly interpolate toward targetCubeRotX / Y when Hint rotates the cube
    if (state.targetCubeRotX !== null && state.targetCubeRotY !== null && !state.isDragging3D) {
      const dx = state.targetCubeRotX - state.cubeRotX;
      const dy = state.targetCubeRotY - state.cubeRotY;
      if (Math.hypot(dx, dy) < 0.015) {
        state.cubeRotX = state.targetCubeRotX;
        state.cubeRotY = state.targetCubeRotY;
        state.targetCubeRotX = null;
        state.targetCubeRotY = null;
      } else {
        state.cubeRotX += dx * 0.16;
        state.cubeRotY += dy * 0.16;
      }
    }

    const cx = cw / 2;
    const cy = ch / 2 - 18;
    const scale = Math.min(cw, ch) * 0.30 * state.zoom;
    last3DMetrics = { cx, cy, scale };
    projected3DSegments = [];

    // Compute rotated camera normal for each of the 6 cube faces
    const faceCamNormals = FACE_NORMALS.map(fn => rotate3DVector(fn.nx, fn.ny, fn.nz));

    // 1. Collect & depth-sort all front-facing 1x1 3D Voxel Block Tiles (khối 3D)
    const visibleTiles = [];
    for (const tile of state.cubeTiles) {
      const fNorm = faceCamNormals[tile.face];
      if (fNorm.z <= 0.01) continue; // Back-face culling so cube is 100% solid!
      const centerProj = project3DPoint(tile.cx, tile.cy, tile.cz, cx, cy, scale);
      const pts2d = tile.corners.map(([x, y, z]) => project3DPoint(x, y, z, cx, cy, scale));
      visibleTiles.push({
        face: tile.face,
        z: centerProj.z,
        pts2d,
        fNormZ: fNorm.z
      });
    }

    // Painter's algorithm: draw farthest tiles first, closest tiles last
    visibleTiles.sort((a, b) => a.z - b.z);

    ctx.save();
    // Soft ambient shadow beneath the 3D Voxel Cube
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + scale * 1.18, scale * 0.82, scale * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw every visible 3D Voxel Block Tile with warm ivory 3D shading + bevel
    for (const vt of visibleTiles) {
      const fMeta = FACE_NORMALS[vt.face];
      const p = vt.pts2d;
      ctx.fillStyle = fMeta.fill;
      ctx.strokeStyle = fMeta.stroke;
      ctx.lineWidth = 1.35;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      ctx.lineTo(p[1].x, p[1].y);
      ctx.lineTo(p[2].x, p[2].y);
      ctx.lineTo(p[3].x, p[3].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle top-left bevel highlight on each voxel block face
      ctx.strokeStyle = fMeta.highlight;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      ctx.lineTo(p[1].x, p[1].y);
      ctx.lineTo(p[2].x, p[2].y);
      ctx.stroke();
    }

    // 2. Collect & render 3D Surface Snakes on visible front-facing faces
    const maxDim = Math.max(...state.cubeSize, 7);
    const tilePx = (scale * 2) / maxDim;
    const snakeStrokeW = Math.max(6.5, tilePx * 0.56);

    const snakeDrawList = [];
    for (const s of state.snakes) {
      if (s.cleared) continue;
      if (s.flying) {
        s.flyProgress += 0.28;
        if (s.flyProgress >= maxDim + 4) {
          s.flying = false;
          s.cleared = true;
          updateGameplayHUD();
          if (state.snakes.every(sn => sn.cleared)) onLevelComplete();
          continue;
        }
      }

      let shakeOff = 0;
      if (s.shakeTime > 0) {
        s.shakeTime--;
        shakeOff = Math.sin(s.shakeTime * 2.2) * 0.14 * (s.shakeTime / 22);
      }

      const shift = s.flying ? s.flyProgress : shakeOff;
      const projPath = s.surfacePath.map(sp => {
        const vx = sp.x + s.dir.dx * shift;
        const vy = sp.y + s.dir.dy * shift;
        const vz = sp.z + s.dir.dz * shift;
        const pr = project3DPoint(vx, vy, vz, cx, cy, scale);
        const fVisA = faceCamNormals[sp.face].z > 0.01;
        const fVisB = sp.altFace !== undefined ? faceCamNormals[sp.altFace].z > 0.01 : fVisA;
        return {
          ...pr,
          face: sp.face,
          visible: s.flying || fVisA || fVisB
        };
      });

      const visPts = projPath.filter(p => p.visible);
      if (visPts.length === 0) continue;
      const avgZ = visPts.reduce((acc, p) => acc + p.z, 0) / visPts.length;
      snakeDrawList.push({ s, projPath, avgZ });
    }

    snakeDrawList.sort((a, b) => a.avgZ - b.avgZ);

    for (const item of snakeDrawList) {
      const { s, projPath } = item;
      const baseColor = s.shakeTime > 0 ? '#ef4444' : (s.hinted ? '#10b981' : s.color);

      // Draw contiguous visible sub-paths (from tail to head)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Break projPath (which is head -> ... -> tail) into visible segments
      const drawVisiblePass = (strokeStyle, lineWidth, yOffset = 0) => {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        let drawing = false;
        for (let i = projPath.length - 1; i >= 0; i--) {
          const p = projPath[i];
          if (p.visible) {
            if (!drawing) {
              ctx.moveTo(p.x, p.y + yOffset);
              drawing = true;
            } else {
              ctx.lineTo(p.x, p.y + yOffset);
            }
          } else {
            drawing = false;
          }
        }
        ctx.stroke();
      };

      // 1) Dark 3D outline / drop shadow on the voxel block
      drawVisiblePass('rgba(15, 23, 42, 0.72)', snakeStrokeW + 3.2, 1.5);
      // 2) Vibrant 3D snake body
      if (s.hinted) {
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 16;
      }
      drawVisiblePass(baseColor, snakeStrokeW, 0);
      ctx.shadowBlur = 0;
      // 3) Glossy 3D spine highlight
      drawVisiblePass('rgba(255, 255, 255, 0.35)', Math.max(2, snakeStrokeW * 0.3), -1);

      // Record clickable segments for pointer hit-testing
      for (let i = 0; i < projPath.length; i++) {
        if (projPath[i].visible) {
          projected3DSegments.push({
            snake: s,
            x: projPath[i].x,
            y: projPath[i].y,
            z: projPath[i].z,
            hitR: Math.max(16, snakeStrokeW * 1.05)
          });
        }
      }

      // Draw 3D-oriented Arrowhead & Blinking Eyes if Head (projPath[0]) is visible
      const headProj = projPath[0];
      s._screenHead = headProj;
      if (headProj && headProj.visible) {
        const neckProj = projPath[1] || { x: headProj.x - 10, y: headProj.y };
        const angle = Math.atan2(headProj.y - neckProj.y, headProj.x - neckProj.x);
        const headLen = Math.max(9, snakeStrokeW * 0.92);
        const headW = Math.max(8, snakeStrokeW * 0.85);

        if (s.hinted) {
          const pulse = (performance.now() * 0.003) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(16, 185, 129, ${1 - pulse})`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(headProj.x, headProj.y, snakeStrokeW * (0.9 + pulse * 1.4), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(headProj.x, headProj.y);
        ctx.rotate(angle);

        // Arrowhead dark border
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.beginPath();
        ctx.moveTo(headLen * 1.08, 0);
        ctx.lineTo(-headLen * 0.42, -headW * 1.12);
        ctx.lineTo(-headLen * 0.42, headW * 1.12);
        ctx.closePath();
        ctx.fill();

        // Arrowhead main fill
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.moveTo(headLen * 0.95, 0);
        ctx.lineTo(-headLen * 0.35, -headW);
        ctx.lineTo(-headLen * 0.35, headW);
        ctx.closePath();
        ctx.fill();

        // Cute blinking eyes on the 3D arrowhead
        if (state.snakeEyesOn) {
          const eyeR = Math.max(1.8, snakeStrokeW * 0.16);
          const ex = -headLen * 0.06;
          const ey = headW * 0.38;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex, -ey, eyeR, 0, Math.PI * 2);
          ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(ex + eyeR * 0.25, -ey, eyeR * 0.55, 0, Math.PI * 2);
          ctx.arc(ex + eyeR * 0.25, ey, eyeR * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. Draw Quick 3D Camera Orbit Buttons at bottom of canvas (never overlapped by top banner or right zoom bar)
    const btnY = ch - 42;
    rotate3DBtnRects = [
      { id: 'rotLeft', label: '↺ Rotate Left', x: cw / 2 - 156, y: btnY, w: 94, h: 32, dRotY: -0.6, dRotX: 0 },
      { id: 'rotFlip', label: '🔄 Flip 180°', x: cw / 2 - 54, y: btnY, w: 94, h: 32, dRotY: Math.PI, dRotX: -state.cubeRotX * 2 },
      { id: 'rotRight', label: 'Rotate Right ↻', x: cw / 2 + 48, y: btnY, w: 94, h: 32, dRotY: 0.6, dRotX: 0 }
    ];
    for (const b of rotate3DBtnRects) {
      ctx.fillStyle = 'rgba(255, 251, 242, 0.95)';
      ctx.strokeStyle = '#E5CCA8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#39200D';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
    }

    ctx.restore();
    renderBoardFxOverlays(tilePx);
  }

  // --- Pointer / Touch Interaction on Canvas ---
  function getCanvasPos(evt) {
    const rect = el.canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * el.canvas.width,
      y: ((clientY - rect.top) / rect.height) * el.canvas.height
    };
  }

  el.canvas.addEventListener('pointerdown', evt => {
    const pos = getCanvasPos(evt);

    // Mode 07: Link Dots Flow click/tap to connect pair
    if (state.currentCategory === 'link_dots') {
      const fs = state.flowState;
      for (const pair of fs.pairs) {
        if (fs.connectedPairs.has(pair.id)) continue;
        const dA = pair._pA ? Math.hypot(pos.x - pair._pA.x, pos.y - pair._pA.y) : 999;
        const dB = pair._pB ? Math.hypot(pos.x - pair._pB.x, pos.y - pair._pB.y) : 999;
        if (Math.min(dA, dB) <= (pair._dotR || 18) * 1.6) {
          fs.connectedPairs.add(pair.id);
          playSfx('Arrow_Launch.wav');
          spawnBurstParticles(pos.x, pos.y, pair.color, 14);
          updateGameplayHUD();
          if (fs.connectedPairs.size === fs.pairs.length) {
            onLevelComplete();
          }
          return;
        }
      }
      return;
    }

    // Mode 08: One Line Stroke click/tap node or step solution
    if (state.currentCategory === 'one_line') {
      const ol = state.oneLineState;
      let clickedKey = null;
      let bestD = 36;
      for (const [key, n] of Object.entries(ol.nodes)) {
        const d = Math.hypot(pos.x - (n._px || 0), pos.y - (n._py || 0));
        if (d < bestD) {
          bestD = d;
          clickedKey = key;
        }
      }
      if (clickedKey) {
        // Find an unvisited edge between currentNodeKey and clickedKey
        const edge = ol.edges.find(
          e => !ol.visitedEdges.has(e.id) &&
            ((e.from === ol.currentNodeKey && e.to === clickedKey) ||
             (e.to === ol.currentNodeKey && e.from === clickedKey))
        ) || ol.edges.find(e => !ol.visitedEdges.has(e.id));
        if (edge) {
          ol.visitedEdges.add(edge.id);
          ol.currentNodeKey = edge.to === ol.currentNodeKey ? edge.from : edge.to;
          playSfx('Arrow_Launch.wav');
          spawnBurstParticles(pos.x, pos.y, '#10b981', 12);
          updateGameplayHUD();
          if (ol.visitedEdges.size === ol.edges.length) {
            onLevelComplete();
          }
        }
      }
      return;
    }

    if (state.currentCategory === 'arrow_3d') {
      // Check if user tapped one of the 3D quick-rotate buttons
      for (const b of rotate3DBtnRects) {
        if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
          playSfx('Button_Click.wav');
          state.targetCubeRotY = state.cubeRotY + b.dRotY;
          state.targetCubeRotX = Math.max(-1.1, Math.min(1.1, state.cubeRotX + b.dRotX));
          return;
        }
      }
      state.isDragging3D = true;
      state.dragStartX = pos.x;
      state.dragStartY = pos.y;
      state.dragMoved = false;
      return;
    }

    const { offsetX, offsetY, cellSize } = lastBoardMetrics;
    let bestSnake = null;
    let bestDist = cellSize * 0.72;

    for (const s of state.snakes) {
      if (s.cleared || s.flying) continue;
      for (const pt of (s.cells || s.points)) {
        const px = offsetX + (pt.x + 0.5) * cellSize;
        const py = offsetY + (state.gridH - 1 - pt.y + 0.5) * cellSize;
        const d = Math.hypot(pos.x - px, pos.y - py);
        if (d < bestDist) {
          bestDist = d;
          bestSnake = s;
        }
      }
    }

    if (bestSnake) {
      tryClearSnake(bestSnake);
    }
  });

  el.canvas.addEventListener('pointermove', evt => {
    if (state.currentCategory === 'arrow_3d' && state.isDragging3D) {
      const pos = getCanvasPos(evt);
      const dx = pos.x - state.dragStartX;
      const dy = pos.y - state.dragStartY;
      if (Math.hypot(dx, dy) > 6) state.dragMoved = true;
      state.targetCubeRotX = null;
      state.targetCubeRotY = null;
      state.cubeRotY += dx * 0.0085;
      state.cubeRotX = Math.max(-1.2, Math.min(1.2, state.cubeRotX + dy * 0.0085));
      state.dragStartX = pos.x;
      state.dragStartY = pos.y;
    }
  });

  window.addEventListener('pointerup', evt => {
    if (state.currentCategory === 'arrow_3d' && state.isDragging3D) {
      state.isDragging3D = false;
      if (!state.dragMoved) {
        const pos = getCanvasPos(evt);
        let best = null;
        let bestZ = -999;
        for (const seg of projected3DSegments) {
          const d = Math.hypot(pos.x - seg.x, pos.y - seg.y);
          if (d <= seg.hitR && seg.z >= bestZ - 0.15) {
            bestZ = seg.z;
            best = seg.snake;
          }
        }
        if (best) tryClearSnake(best);
      }
    }
  });

  // --- Boosters (Hint, Thunder, Assist Line, Auto-Complete) ---
  document.getElementById('btnBoosterHint').addEventListener('click', () => {
    if (state.currentCategory === 'link_dots') {
      const nextPair = state.flowState.pairs.find(p => !state.flowState.connectedPairs.has(p.id));
      if (nextPair) {
        state.flowState.connectedPairs.add(nextPair.id);
        playSfx('Hint_Activate.wav');
        updateGameplayHUD();
        if (state.flowState.connectedPairs.size === state.flowState.pairs.length) onLevelComplete();
      }
      return;
    }
    if (state.currentCategory === 'one_line') {
      const nextEdge = state.oneLineState.edges.find(e => !state.oneLineState.visitedEdges.has(e.id));
      if (nextEdge) {
        state.oneLineState.visitedEdges.add(nextEdge.id);
        state.oneLineState.currentNodeKey = nextEdge.to;
        playSfx('Hint_Activate.wav');
        updateGameplayHUD();
        if (state.oneLineState.visitedEdges.size === state.oneLineState.edges.length) onLevelComplete();
      }
      return;
    }

    const freeSnake = state.snakes.find(s => !s.cleared && !s.flying && !checkSnakeBlocker(s));
    if (freeSnake) {
      state.snakes.forEach(s => (s.hinted = false));
      freeSnake.hinted = true;
      if (state.hintCount > 0) state.hintCount--;
      playSfx('Hint_Activate.wav');

      if (state.currentCategory === 'arrow_3d') {
        // Smoothly rotate the 3D Voxel Cube so the hinted snake's face is directly in front of camera!
        const headFace = freeSnake.points[0].face;
        const cam = FACE_CAMERA_ANGLES[headFace] || FACE_CAMERA_ANGLES[4];
        state.targetCubeRotX = cam.rotX;
        state.targetCubeRotY = cam.rotY;
      }

      const hpPx = getSnakeHeadScreenPos(freeSnake);
      spawnBurstParticles(hpPx.x, hpPx.y, '#10b981', 16);
      updateGameplayHUD();
    }
  });

  function buildJaggedLightning(x1, y1, x2, y2) {
    const pts = [{ x: x1, y: y1 }];
    const steps = 6;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 34,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 18
      });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  document.getElementById('btnBoosterThunder').addEventListener('click', () => {
    if (state.currentCategory === 'link_dots') {
      const rem = state.flowState.pairs.filter(p => !state.flowState.connectedPairs.has(p.id)).slice(0, 3);
      rem.forEach(p => state.flowState.connectedPairs.add(p.id));
      playSfx('Thunder_Strike.wav');
      updateGameplayHUD();
      if (state.flowState.connectedPairs.size === state.flowState.pairs.length) onLevelComplete();
      return;
    }
    if (state.currentCategory === 'one_line') {
      const rem = state.oneLineState.edges.filter(e => !state.oneLineState.visitedEdges.has(e.id)).slice(0, 3);
      rem.forEach(e => state.oneLineState.visitedEdges.add(e.id));
      playSfx('Thunder_Strike.wav');
      updateGameplayHUD();
      if (state.oneLineState.visitedEdges.size === state.oneLineState.edges.length) onLevelComplete();
      return;
    }

    const freeList = state.snakes.filter(s => !s.cleared && !s.flying && !checkSnakeBlocker(s)).slice(0, 3);
    if (freeList.length > 0) {
      if (state.thunderCount > 0) state.thunderCount--;
      playSfx('Thunder_Strike.wav');
      freeList.forEach((s, idx) => {
        const hpPx = getSnakeHeadScreenPos(s);
        const startX = idx % 2 === 0 ? el.canvas.width * 0.25 : el.canvas.width * 0.75;
        state.lightningBolts.push({
          points: buildJaggedLightning(startX, 0, hpPx.x, hpPx.y),
          alpha: 1.0
        });
        spawnBurstParticles(hpPx.x, hpPx.y, '#facc15', 18);
        setTimeout(() => {
          s.flying = true;
          s.travelDist = 0;
          s.flyProgress = 0;
          updateGameplayHUD();
        }, idx * 90);
      });
      showComboToast(`⚡ Thunder Strike x${freeList.length}!`);
      updateGameplayHUD();
    }
  });

  function toggleAssistLine() {
    state.assistLineOn = !state.assistLineOn;
    playSfx('Button_Click.wav');
    const btnSet = document.getElementById('btnToggleGuideSetting');
    if (btnSet) {
      btnSet.textContent = state.assistLineOn ? 'ON' : 'OFF';
      btnSet.classList.toggle('on', state.assistLineOn);
    }
    updateGameplayHUD();
  }

  document.getElementById('btnBoosterAssist').addEventListener('click', toggleAssistLine);
  document.getElementById('btnToggleGuideSetting').addEventListener('click', toggleAssistLine);

  el.btnAutoComplete.addEventListener('click', () => {
    playSfx('Arrow_Launch.wav');
    if (state.currentCategory === 'link_dots') {
      state.flowState.pairs.forEach(p => state.flowState.connectedPairs.add(p.id));
      updateGameplayHUD();
      onLevelComplete();
      return;
    }
    if (state.currentCategory === 'one_line') {
      state.oneLineState.edges.forEach(e => state.oneLineState.visitedEdges.add(e.id));
      updateGameplayHUD();
      onLevelComplete();
      return;
    }
    const rem = state.snakes.filter(s => !s.cleared && !s.flying);
    rem.forEach((s, idx) => {
      setTimeout(() => {
        s.flying = true;
        s.travelDist = 0;
        s.flyProgress = 0;
        playSfx('Arrow_Launch.wav', 0.35);
        updateGameplayHUD();
      }, idx * 110);
    });
  });

  // --- Hub Modal Builder (Gallery 83 Bosses / Daily Calendar / All 16 Modes) ---
  function openHubModal(type) {
    playSfx('Button_Click.wav');
    el.hubModalContent.innerHTML = '';

    if (type === 'gallery') {
      el.hubModalTitle.textContent = 'Pixel-Art Boss Gallery (83 Levels)';
      const bosses = state.bundles.pixel_art || [];
      bosses.forEach((lv, idx) => {
        const card = document.createElement('div');
        card.className = 'hub-item-card';
        const cleanTitle = (lv.title || lv.name || `Art #${idx + 1}`).replace(/^[0-9]+_/, '');
        const bw = lv.XSize || lv.Width || 20;
        const bh = lv.YSize || lv.Height || 20;
        const bCount = (lv.Arrows || lv.Solutions || []).length;
        card.innerHTML = `
          <img src="/assets/images/sprites_extracted/Crown_02.png" alt="Boss" />
          <div class="hub-item-title">${idx + 1}. ${cleanTitle}</div>
          <div class="hub-item-sub">${bw}x${bh} • ${bCount} Snakes</div>
        `;
        card.addEventListener('click', () => {
          el.hubModal.classList.add('hidden');
          startGameplay('pixel_art', idx, 'pixel_art');
        });
        el.hubModalContent.appendChild(card);
      });
    } else if (type === 'daily') {
      el.hubModalTitle.textContent = 'Daily Challenge Calendar';
      for (let day = 1; day <= 30; day++) {
        const card = document.createElement('div');
        card.className = 'hub-item-card';
        card.innerHTML = `
          <img src="/assets/images/sprites_extracted/DailyTrophyOn1.png" alt="Day ${day}" />
          <div class="hub-item-title">Oct Day ${day}</div>
          <div class="hub-item-sub">Trophy Stage</div>
        `;
        card.addEventListener('click', () => {
          el.hubModal.classList.add('hidden');
          startGameplay('classic_2d', (day * 3) % Math.max(1, state.bundles.classic_2d.length), 'daily_challenge');
        });
        el.hubModalContent.appendChild(card);
      }
    } else {
      el.hubModalTitle.textContent = 'All 16 Original Game Modes';
      ALL_16_MODES.forEach((m, idx) => {
        const card = document.createElement('div');
        card.className = 'hub-item-card';
        card.setAttribute('data-mode-id', m.id);
        card.innerHTML = `
          <img src="/assets/images/sprites_extracted/${m.icon}" alt="${m.title}" onerror="this.src='/assets/images/sprites_extracted/Crown.png'" />
          <div class="hub-item-title">${idx + 1}. ${m.title}</div>
          <div class="hub-item-sub">${m.sub}</div>
        `;
        card.addEventListener('click', () => {
          el.hubModal.classList.add('hidden');
          startGameplay(m.cat, m.idx, m.modeId);
        });
        el.hubModalContent.appendChild(card);
      });
    }

    el.hubModal.classList.remove('hidden');
  }

  // --- Wire Up UI Buttons ---
  document.getElementById('btnMainPlay').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    startGameplay('classic_2d', state.classicProgressIdx, 'classic_2d');
  });

  document.getElementById('btnOneLifePlay').addEventListener('click', () => {
    openHubModal('gallery');
  });

  document.getElementById('cardDailyChallenge').addEventListener('click', () => openHubModal('daily'));
  document.getElementById('cardPixelGallery').addEventListener('click', () => openHubModal('gallery'));
  document.getElementById('cardArrow3D').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    startGameplay('arrow_3d', 0, 'arrow_3d');
  });
  const cardClashEl = document.getElementById('cardArrowClash');
  if (cardClashEl) {
    cardClashEl.addEventListener('click', () => {
      playSfx('Button_Click.wav');
      startGameplay('arrow_clash', 0, 'arrow_clash');
    });
  }
  document.getElementById('cardMoreModes').addEventListener('click', () => openHubModal('modes'));

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const nav = btn.getAttribute('data-nav');
      if (nav === 'daily') openHubModal('daily');
      else if (nav === 'gallery') openHubModal('gallery');
      else if (nav === 'modes') openHubModal('modes');
    });
  });

  document.getElementById('btnGameBack').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    showScreen('home');
  });

  document.getElementById('btnGameSkin').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    el.skinModal.classList.remove('hidden');
  });

  document.getElementById('btnHomeSettings').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    el.settingsModal.classList.remove('hidden');
  });

  document.getElementById('btnHomeTrophy').addEventListener('click', () => openHubModal('daily'));

  document.getElementById('btnGameSettings').addEventListener('click', () => {
    playSfx('Button_Click.wav');
    el.settingsModal.classList.remove('hidden');
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-close');
      document.getElementById(target).classList.add('hidden');
    });
  });

  document.querySelectorAll('.skin-swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.skin-swatch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const theme = btn.getAttribute('data-theme');
      document.body.className = `theme-${theme}`;
      playSfx('Button_Click.wav');
    });
  });

  document.getElementById('chkSnakeEyes').addEventListener('change', e => {
    state.snakeEyesOn = e.target.checked;
  });

  document.getElementById('chkMultiColorSnakes').addEventListener('change', e => {
    state.multiColorOn = e.target.checked;
    loadLevelData(state.currentCategory, state.currentLevelIdx, state.activeModeId);
  });

  document.getElementById('btnToggleSound').addEventListener('click', e => {
    state.soundOn = !state.soundOn;
    e.target.textContent = state.soundOn ? 'ON' : 'OFF';
    e.target.classList.toggle('on', state.soundOn);
  });

  document.getElementById('btnToggleVibration').addEventListener('click', e => {
    state.vibrationOn = !state.vibrationOn;
    e.target.textContent = state.vibrationOn ? 'ON' : 'OFF';
    e.target.classList.toggle('on', state.vibrationOn);
  });

  document.getElementById('btnSettingsRestart').addEventListener('click', () => {
    el.settingsModal.classList.add('hidden');
    loadLevelData(state.currentCategory, state.currentLevelIdx, state.activeModeId);
  });

  document.getElementById('btnSettingsHome').addEventListener('click', () => {
    el.settingsModal.classList.add('hidden');
    showScreen('home');
  });

  document.getElementById('btnPrevLevel').addEventListener('click', () => {
    const nextIdx = Math.max(0, state.currentLevelIdx - 1);
    loadLevelData(state.currentCategory, nextIdx, state.activeModeId);
  });

  document.getElementById('btnNextLevelQuick').addEventListener('click', () => {
    const list = state.bundles[state.currentCategory] || [];
    const nextIdx = Math.min(list.length - 1, state.currentLevelIdx + 1);
    loadLevelData(state.currentCategory, nextIdx, state.activeModeId);
  });

  document.getElementById('btnRestartQuick').addEventListener('click', () => {
    loadLevelData(state.currentCategory, state.currentLevelIdx, state.activeModeId);
  });

  el.levelPickerSelect.addEventListener('change', e => {
    const idx = parseInt(e.target.value, 10) || 0;
    loadLevelData(state.currentCategory, idx, state.activeModeId);
  });

  // Zoom Controls
  el.zoomRangeInput.addEventListener('input', e => {
    state.zoom = (parseInt(e.target.value, 10) || 100) / 100;
  });
  document.getElementById('btnZoomOut').addEventListener('click', () => {
    state.zoom = Math.max(0.65, state.zoom - 0.12);
    el.zoomRangeInput.value = String(Math.round(state.zoom * 100));
  });
  document.getElementById('btnZoomIn').addEventListener('click', () => {
    state.zoom = Math.min(1.65, state.zoom + 0.12);
    el.zoomRangeInput.value = String(Math.round(state.zoom * 100));
  });
  document.getElementById('btnZoomReset').addEventListener('click', () => {
    state.zoom = 1.0;
    el.zoomRangeInput.value = '100';
  });

  document.getElementById('btnResultHome').addEventListener('click', () => {
    el.resultModal.classList.add('hidden');
    showScreen('home');
  });

  document.getElementById('btnResultNext').addEventListener('click', () => {
    el.resultModal.classList.add('hidden');
    const list = state.bundles[state.currentCategory] || [];
    const nextIdx = (state.currentLevelIdx + 1) % Math.max(1, list.length);
    loadLevelData(state.currentCategory, nextIdx, state.activeModeId);
  });

  // =========================================================================
  // XML DESIGN SYSTEM & COLOR PALETTE LOADER + LIVE DESIGNER STUDIO
  // Driven by /assets/config/colors.xml & /assets/config/ui_design_system.xml
  // =========================================================================
  const xmlRegistry = {
    colors: {},
    defaultColors: {},
    sprites: {},
    activeTab: 'colors'
  };

  function applyColorToken(name, hex) {
    xmlRegistry.colors[name] = hex;
    const cssVar = '--color-' + name.replace(/_/g, '-');
    document.documentElement.style.setProperty(cssVar, hex);

    // If it's an arrow_palette_XX token, update UNITY_COLOR_PALETTE live
    const m = name.match(/^arrow_palette_(\d+)$/);
    if (m) {
      const idx = parseInt(m[1], 10);
      UNITY_COLOR_PALETTE[idx] = hex;
    }
  }

  // Exact Unity UI/Default Shader Vertex Color Multiplier for White Mask Sprites (Image.m_Color / SpriteRenderer.m_Color)
  const tintedDataUrlCache = new Map();
  function tintWhiteMaskImg(imgEl, hexColor) {
    if (!imgEl || !hexColor) return;
    const origSrc = imgEl.getAttribute('data-orig-src') || imgEl.getAttribute('src');
    if (!origSrc || origSrc.startsWith('data:')) return;
    imgEl.setAttribute('data-orig-src', origSrc);

    const cacheKey = `${origSrc}::${hexColor}`;
    if (tintedDataUrlCache.has(cacheKey)) {
      imgEl.src = tintedDataUrlCache.get(cacheKey);
      return;
    }

    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';
    baseImg.onload = () => {
      const w = baseImg.naturalWidth || 64;
      const h = baseImg.naturalHeight || 64;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.drawImage(baseImg, 0, 0, w, h);
      octx.globalCompositeOperation = 'multiply';
      octx.fillStyle = hexColor.length >= 7 ? hexColor.slice(0, 7) : hexColor;
      octx.fillRect(0, 0, w, h);
      octx.globalCompositeOperation = 'destination-in';
      octx.drawImage(baseImg, 0, 0, w, h);
      const dataUrl = off.toDataURL('image/png');
      tintedDataUrlCache.set(cacheKey, dataUrl);
      imgEl.src = dataUrl;
    };
    baseImg.src = origSrc;
  }

  function applyAllUnityVertexTints() {
    document.querySelectorAll('img[data-tint]').forEach(imgEl => {
      const hex = imgEl.getAttribute('data-tint');
      if (hex) tintWhiteMaskImg(imgEl, hex);
    });
  }

  function applySpriteToken(id, src) {
    if (!id || !src) return;
    document.querySelectorAll(`[data-ui-sprite="${id}"]`).forEach(imgEl => {
      imgEl.setAttribute('data-orig-src', src);
      const tint = imgEl.getAttribute('data-tint');
      if (tint) {
        tintWhiteMaskImg(imgEl, tint);
      } else {
        imgEl.src = src;
      }
    });
    document.querySelectorAll(`[data-ui-bg-sprite="${id}"]`).forEach(bgEl => {
      bgEl.style.backgroundImage = `url('${src}')`;
    });
  }

  async function loadXmlDesignSystem() {
    try {
      const [colRes, uiRes] = await Promise.all([
        fetch('/assets/config/colors.xml'),
        fetch('/assets/config/ui_design_system.xml')
      ]);

      if (colRes.ok) {
        const xmlText = await colRes.text();
        const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
        doc.querySelectorAll('color').forEach(node => {
          const name = node.getAttribute('name');
          const hex = (node.textContent || '').trim();
          if (name && hex) {
            xmlRegistry.defaultColors[name] = hex;
            applyColorToken(name, hex);
          }
        });
      }

      if (uiRes.ok) {
        const uiText = await uiRes.text();
        const doc = new DOMParser().parseFromString(uiText, 'application/xml');
        doc.querySelectorAll('sprite').forEach(node => {
          const id = node.getAttribute('id');
          const src = node.getAttribute('src');
          const bundle = node.getAttribute('bundle') || '';
          const slice = node.getAttribute('slice') || '0,0,0,0';
          const tint = node.getAttribute('tint') || '#FFFFFFFF';
          if (id && src) {
            xmlRegistry.sprites[id] = { id, src, bundle, slice, tint };
            applySpriteToken(id, src);
          }
        });
      }
    } catch (err) {
      console.warn('XML Design System fallback mode:', err);
    }
  }

  function renderDesignerXmlStudio() {
    const bodyEl = document.getElementById('designerXmlBody');
    if (!bodyEl) return;
    bodyEl.innerHTML = '';

    if (xmlRegistry.activeTab === 'colors') {
      Object.entries(xmlRegistry.colors).forEach(([name, hex]) => {
        const row = document.createElement('div');
        row.className = 'xml-token-row';
        const hex6 = hex.length >= 7 ? hex.slice(0, 7) : '#FCECD5';
        row.innerHTML = `
          <div class="xml-token-meta">
            <span class="xml-token-name">&lt;color name="${name}"&gt;</span>
            <span class="xml-token-val">${hex}</span>
          </div>
          <input type="color" class="xml-color-input" value="${hex6}" data-color-name="${name}" />
        `;
        const input = row.querySelector('.xml-color-input');
        const valSpan = row.querySelector('.xml-token-val');
        input.addEventListener('input', e => {
          const newHex = e.target.value.toUpperCase();
          valSpan.textContent = newHex;
          applyColorToken(name, newHex);
        });
        bodyEl.appendChild(row);
      });
    } else if (xmlRegistry.activeTab === 'sprites') {
      Object.values(xmlRegistry.sprites).forEach(sp => {
        const row = document.createElement('div');
        row.className = 'xml-token-row';
        row.innerHTML = `
          <img class="xml-sprite-preview" src="${sp.src}" alt="${sp.id}" />
          <div class="xml-token-meta" style="flex:1">
            <span class="xml-token-name">${sp.id}</span>
            <span class="xml-token-val">${sp.src.replace('/assets/images/sprites_extracted/', '')} • slice(${sp.slice})</span>
          </div>
        `;
        bodyEl.appendChild(row);
      });
    } else if (xmlRegistry.activeTab === 'export') {
      const lines = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>'];
      Object.entries(xmlRegistry.colors).forEach(([k, v]) => {
        lines.push(`  <color name="${k}">${v}</color>`);
      });
      lines.push('</resources>');
      const ta = document.createElement('textarea');
      ta.className = 'xml-export-textarea';
      ta.readOnly = true;
      ta.value = lines.join('\n');
      bodyEl.appendChild(ta);
    }
  }

  const btnOpenDesignerXml = document.getElementById('btnOpenDesignerXml');
  const designerXmlModal = document.getElementById('designerXmlModal');
  if (btnOpenDesignerXml && designerXmlModal) {
    btnOpenDesignerXml.addEventListener('click', () => {
      playSfx('Button_Click.wav');
      renderDesignerXmlStudio();
      designerXmlModal.classList.remove('hidden');
    });

    document.querySelectorAll('.designer-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.designer-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        xmlRegistry.activeTab = btn.getAttribute('data-xml-tab') || 'colors';
        renderDesignerXmlStudio();
      });
    });

    const btnResetXml = document.getElementById('btnResetXmlDefaults');
    if (btnResetXml) {
      btnResetXml.addEventListener('click', () => {
        Object.entries(xmlRegistry.defaultColors).forEach(([k, v]) => applyColorToken(k, v));
        renderDesignerXmlStudio();
      });
    }

    const btnDownloadXml = document.getElementById('btnDownloadColorsXml');
    if (btnDownloadXml) {
      btnDownloadXml.addEventListener('click', () => {
        const lines = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>'];
        Object.entries(xmlRegistry.colors).forEach(([k, v]) => {
          lines.push(`  <color name="${k}">${v}</color>`);
        });
        lines.push('</resources>');
        const blob = new Blob([lines.join('\n')], { type: 'application/xml' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'colors.xml';
        a.click();
      });
    }
  }

  // Boot
  initHomeAmbientParticles();
  resizeAllCanvases();
  applyAllUnityVertexTints();
  loadXmlDesignSystem();
  loadAllLevelBundles();
  requestAnimationFrame(renderLoop);
})();
