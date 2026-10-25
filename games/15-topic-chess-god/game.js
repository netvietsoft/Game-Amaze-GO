window.INITIAL_MODE_INDEX = 14;
window.STANDALONE_MODE_ID = "15-topic-chess-god";
/**
 * NextAI Amaze GO! (v1.35.0) — Full 16-Mode Interactive HTML5 Engine
 * Renders real decompiled multi-segment 2D Snake Arrows, Shaped Pixel-Art levels,
 * 3D Voxel Surface Snakes, 8-Way Octa-Arrows, Link Dots, and One Line puzzles
 * with real ASTC-decoded textures, Spine character PNGs, 643 cropped sprites,
 * and 352 decoded FSB5 WAV audio clips.
 */

(function () {
  'use strict';

  const MODES = [
    {
      id: '01-classic-2d',
      num: '01',
      name: 'Arrow Escape 2D',
      short: 'Classic 2D',
      icon: '/assets/images/sprites_extracted/PipelineArrowHead.png',
      banner: '/assets/images/textures/HomePageTexture.png',
      mascot: '/assets/spine/ArrowCat.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      desc: 'Real multi-segment 2D snake arrows from levelpacks_newuser.ab (Points[0] = Head). Tap any unblocked snake to slither off the board!'
    },
    {
      id: '02-arrow-3d',
      num: '02',
      name: 'Arrow 3D Voxel',
      short: '3D Voxel',
      icon: '/assets/images/sprites_extracted/cube.png',
      banner: '/assets/images/textures/EventGameBg_New.png',
      mascot: '/assets/spine/Celebrate.png',
      engine: 'voxel3d',
      dataset: 'arrow3DCube',
      desc: 'Real 3D surface snake ribbons from boardmap_arrow3d.ab (face = P % 6, voxel = floor(P / 6)). Drag to rotate the 3D cube and tap snakes to launch!'
    },
    {
      id: '03-arrow-clash',
      num: '03',
      name: 'Arrow Clash',
      short: 'Arrow Clash',
      icon: '/assets/images/sprites_extracted/clash_level_btn_1.png',
      banner: '/assets/images/sprites_extracted/clash_entrance_bg.png',
      mascot: '/assets/images/sprites_extracted/clash_settle_pop_victory_img_1.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      levelOffset: 10,
      desc: 'High-density intertwined snake-arrow clash stages with competitive move limits and combo multipliers!'
    },
    {
      id: '04-cat-escape',
      num: '04',
      name: 'Cat Escape',
      short: 'Cat Escape',
      icon: '/assets/images/sprites_extracted/icon_fish_main.png',
      banner: '/assets/images/textures/green_wallpaper_1.png',
      mascot: '/assets/spine/CatFish.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      levelOffset: 4,
      desc: 'Rescue the kittens (spine_fish.ab & sprite_catescape.ab) by clearing all snake arrows trapping the fish!'
    },
    {
      id: '05-octa-arrows',
      num: '05',
      name: 'Octa-Arrows (8-Way)',
      short: 'Octa 8-Way',
      icon: '/assets/images/sprites_extracted/CircleImg01.png',
      banner: '/assets/images/textures/yellow_wallpaper_1.png',
      mascot: '/assets/spine/Fox.png',
      engine: 'octa8',
      dataset: 'octaArrows',
      desc: 'Real 8-directional octagon levels from octaarrowslevels.ab featuring Normal, Splitter, and RotateCW/CCW arrows!'
    },
    {
      id: '06-shark-rush',
      num: '06',
      name: 'Shark Run Royale',
      short: 'Shark Run',
      icon: '/assets/images/sprites_extracted/SharkCard.png',
      banner: '/assets/images/textures/Sea_BG.png',
      mascot: '/assets/images/textures/SharkStart.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      levelOffset: 2,
      desc: '7-player boat survival race (texture_sharkrun.ab & sprite_sharkrun.ab)! Every snake cleared propels your boat ahead of the shark!'
    },
    {
      id: '07-link-dots',
      num: '07',
      name: 'Link Dots Flow',
      short: 'Link Dots',
      icon: '/assets/images/sprites_extracted/PointImg.png',
      banner: '/assets/images/textures/EventGameBg_New.png',
      mascot: '/assets/spine/Capybara.png',
      engine: 'linkdots',
      dataset: 'linkDots',
      desc: 'Drag between matching colored dots to connect every pair without crossing pipes!'
    },
    {
      id: '08-one-line',
      num: '08',
      name: 'One Line Stroke',
      short: 'One Line',
      icon: '/assets/images/sprites_extracted/SkinLine.png',
      banner: '/assets/images/textures/MilestoneBg_Icon_p8.png',
      mascot: '/assets/spine/Bear.png',
      engine: 'oneline',
      dataset: 'oneLine',
      desc: 'Eulerian single-stroke graph puzzle! Click connected nodes to traverse every edge exactly once!'
    },
    {
      id: '09-one-life',
      num: '09',
      name: 'One Life Hardcore',
      short: 'One Life',
      icon: '/assets/images/sprites_extracted/CommonIconHeart2.png',
      banner: '/assets/images/textures/BattleBgTexture.png',
      mascot: '/assets/spine/OneLifeResult.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      oneLife: true,
      levelOffset: 6,
      desc: 'Zero-mistake hardcore survival! A single blocked snake collision costs your only heart!'
    },
    {
      id: '10-time-attack',
      num: '10',
      name: 'Time Attack Blitz',
      short: 'Time Attack',
      icon: '/assets/images/sprites_extracted/TimeBg.png',
      banner: '/assets/images/textures/suduxian3.png',
      mascot: '/assets/spine/Cheetah.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      timedSeconds: 75,
      levelOffset: 3,
      desc: 'Beat the ticking clock (ticktack.wav)! Clear snake arrows rapidly to earn +2s time bonuses!'
    },
    {
      id: '11-daily-challenge',
      num: '11',
      name: 'Daily Trophy Cup',
      short: 'Daily Cup',
      icon: '/assets/images/sprites_extracted/DailyTrophyOn1.png',
      banner: '/assets/images/textures/MilestoneBg_Icon_p7.png',
      mascot: '/assets/images/sprites_extracted/DailyTrophyOn12.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      levelOffset: 8,
      desc: 'Complete daily calendar stages to unlock all 12 Golden Daily Trophies (sprite_trophy.ab)!'
    },
    {
      id: '12-tarot-zodiac',
      num: '12',
      name: 'Tarot & Zodiac Deck',
      short: 'Tarot & Zodiac',
      icon: '/assets/images/sprites_extracted/img_taluo_banner.png',
      banner: '/assets/images/textures/topicZodiac_SettleBg.png',
      mascot: '/assets/spine/taluopai.png',
      engine: 'snake2d',
      dataset: 'shapedPixelArt',
      levelOffset: 0,
      desc: 'Clear arcane pixel-art snake levels to draw Major Arcana Tarot cards (sprite_tarot.ab) & Zodiac constellations (texture_zodiac.ab)!'
    },
    {
      id: '13-gallery-decor',
      num: '13',
      name: 'Pixel-Art Gallery (83)',
      short: 'Art Gallery',
      icon: '/assets/images/sprites_extracted/giftImg_01.png',
      banner: '/assets/images/textures/MilestoneBg_Icon_p2.png',
      mascot: '/assets/spine/Kitten.png',
      engine: 'snake2d',
      dataset: 'shapedPixelArt',
      levelOffset: 5,
      desc: 'Play all 83 real full-color Shaped Pixel-Art levels (ArcdeTriomphe, Sphinx, SydneyOpera, TajMahal, KINGfinal2, LION_v7, 南瓜屋, 彩虹猫爪v3)!'
    },
    {
      id: '14-pinata-party',
      num: '14',
      name: 'Pinata Fiesta',
      short: 'Pinata Party',
      icon: '/assets/images/sprites_extracted/Pinata_node_pinata_01.png',
      banner: '/assets/images/sprites_extracted/Pinata_banner_bg_01.png',
      mascot: '/assets/images/sprites_extracted/Pinata_Gift_03.png',
      engine: 'snake2d',
      dataset: 'shapedPixelArt',
      levelOffset: 2,
      desc: 'Smash the festive Pinata (sprite_pinata.ab) with every snake arrow you launch off the board!'
    },
    {
      id: '15-topic-chess-god',
      num: '15',
      name: 'Topic Chess & God',
      short: 'Chess & God',
      icon: '/assets/spine/Chess.png',
      banner: '/assets/images/textures/EventGameBg_New.png',
      mascot: '/assets/spine/God.png',
      engine: 'snake2d',
      dataset: 'shapedPixelArt',
      levelOffset: 0,
      desc: 'Conquer Topic Chess (KINGfinal2, LION_v7, PAWN_v5#2, bishop2, rook) & Topic God (spine_god.ab) boss levels!'
    },
    {
      id: '16-battle-iq-rank',
      num: '16',
      name: 'Brain Radar & Rank',
      short: 'IQ Radar',
      icon: '/assets/spine/IQ.png',
      banner: '/assets/images/textures/BattleBgTexture.png',
      mascot: '/assets/images/textures/BattleSuccessTrophy_glow.png',
      engine: 'snake2d',
      dataset: 'arrowClash',
      levelOffset: 14,
      desc: '5-Axis Brain IQ Radar (Logic, Spatial, Speed, Memory, Focus) & Grandmaster League Leaderboard!'
    }
  ];

  // Vibrant fallback palette when an arrow doesn't specify ColorHex
  const PALETTE = [
    '#38bdf8', // Sky
    '#f43f5e', // Rose
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#a855f7', // Purple
    '#ec4899', // Pink
    '#22d3ee', // Cyan
    '#84cc16', // Lime
    '#fb923c', // Orange
    '#6366f1'  // Indigo
  ];

  const SKIN_PALETTES = {
    classic: null,
    gold: ['#f59e0b', '#fbbf24', '#d97706', '#fde047', '#eab308'],
    thunder: ['#38bdf8', '#818cf8', '#c084fc', '#22d3ee', '#60a5fa'],
    lion: ['#ea580c', '#f97316', '#f59e0b', '#dc2626', '#fb923c'],
    cater: ['#10b981', '#34d399', '#84cc16', '#22c55e', '#059669'],
    pipeline: ['#06b6d4', '#3b82f6', '#ec4899', '#14b8a6', '#8b5cf6']
  };

  // State
  const state = {
    bundle: null,
    soundCatalog: null,
    atlasMeta: null,
    currentModeIdx: 0,
    currentLevelIdx: 0,
    activeSkin: 'classic',
    hearts: 5,
    coins: 1250,
    trophies: 340,
    streak: 3,
    iqScore: 128,
    zoom: 1.0,
    bgmAudio: null,
    bgmPlaying: false,

    // Active board state
    levelObj: null,
    arrows: [],
    totalArrows: 0,
    movesLeft: 30,
    timerSeconds: 0,
    timerHandle: null,
    hintArrowId: null,
    flyingArrows: [],
    shakeArrowId: null,
    shakeTick: 0,
    pinataHits: 0,
    sharkBoatProgress: [18, 22, 15, 28, 12, 24, 30], // index 6 is player

    // 3D Voxel Camera
    rotX: -0.55,
    rotY: 0.65,
    isDragging3D: false,
    dragStartX: 0,
    dragStartY: 0,

    // Link Dots state
    dotsGrid: null,
    dotsPaths: {},
    activeDotColor: null,

    // One Line state
    oneLineNodes: [],
    oneLineEdges: [],
    oneLineVisitedEdges: new Set(),
    oneLineCurrentNode: null
  };

  // Preloaded Image Cache
  const imgCache = {};
  function getImg(src) {
    if (!src) return null;
    if (!imgCache[src]) {
      const im = new Image();
      im.src = src;
      imgCache[src] = im;
    }
    return imgCache[src];
  }

  // Preload key textures
  [
    '/assets/images/sprites_extracted/PipelineArrowHead.png',
    '/assets/images/textures/ArrowGold.png',
    '/assets/images/textures/ArrowThunder.png',
    '/assets/images/textures/lionTail.png',
    '/assets/images/textures/LineCaterTail.png',
    '/assets/images/textures/PipelineArrowBody.png',
    '/assets/images/textures/Sea_BG.png',
    '/assets/images/textures/SharkStart.png',
    '/assets/images/textures/EventGameBg_New.png',
    '/assets/images/textures/topicZodiac_SettleBg.png',
    '/assets/images/textures/HomePageTexture.png',
    '/assets/images/textures/BattleBgTexture.png',
    '/assets/images/sprites_extracted/SharkPlayers01.png',
    '/assets/images/sprites_extracted/SharkPlayers02.png',
    '/assets/images/sprites_extracted/SharkPlayers03.png',
    '/assets/images/sprites_extracted/SharkPlayers04.png',
    '/assets/images/sprites_extracted/SharkPlayers05.png',
    '/assets/images/sprites_extracted/SharkPlayers06.png',
    '/assets/images/sprites_extracted/Pinata_node_pinata_01.png',
    '/assets/images/sprites_extracted/icon_fish_main.png'
  ].forEach(getImg);

  // Audio helper using real decoded FSB5 WAVs
  function playSfx(pathOrShort) {
    const src = pathOrShort.startsWith('/') ? pathOrShort : `/assets/audio/sfx/${pathOrShort}.wav`;
    try {
      const a = new Audio(src);
      a.volume = 0.65;
      a.play().catch(() => {});
    } catch (e) {}
  }

  function showToast(msg) {
    const el = document.getElementById('stageToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function updateHud() {
    document.getElementById('hudHearts').textContent = state.hearts;
    document.getElementById('hudCoins').textContent = state.coins.toLocaleString();
    document.getElementById('hudTrophies').textContent = state.trophies.toLocaleString();
    document.getElementById('hudStreak').textContent = state.streak;
    document.getElementById('iqScoreValue').textContent = `${state.iqScore} IQ`;
  }

  // Build 16-Mode Strip
  function renderModeStrip() {
    const strip = document.getElementById('modeStrip');
    strip.innerHTML = '';
    MODES.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.className = 'mode-tab' + (idx === state.currentModeIdx ? ' active' : '');
      btn.innerHTML = `<img src="${m.icon}" alt="${m.short}" onerror="this.src='/assets/images/sprites_extracted/PipelineArrowHead.png'" /><span>${m.num}. ${m.short}</span>`;
      btn.addEventListener('click', () => {
        playSfx('key_click');
        selectMode(idx);
      });
      strip.appendChild(btn);
    });
  }

  function getDatasetForMode(mode) {
    if (!state.bundle || !state.bundle.modes) return [];
    return state.bundle.modes[mode.dataset] || state.bundle.modes.arrowClash || [];
  }

  function selectMode(modeIdx, customLevelIdx) {
    state.currentModeIdx = modeIdx;
    const mode = MODES[modeIdx];
    renderModeStrip();

    document.getElementById('modeNumBadge').textContent = `MODE ${mode.num}`;
    document.getElementById('modeHeroTitle').textContent = mode.name;
    document.getElementById('modeHeroDesc').textContent = mode.desc;
    document.getElementById('modeHeroImg').src = mode.banner;
    document.getElementById('mascotHeroImg').src = mode.mascot;
    document.getElementById('liveEventTitle').textContent = `${mode.short} Live Showcase`;
    document.getElementById('linkOpenStandalone').href = `/games/${mode.id}/index.html`;

    const list = getDatasetForMode(mode);
    document.getElementById('levelCountTag').textContent = `${list.length} Stages`;

    const sel = document.getElementById('selectLevel');
    sel.innerHTML = '';
    list.forEach((lvl, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const arrowCount = lvl.arrows ? lvl.arrows.length : (lvl.dots ? lvl.dots.length : (lvl.edges ? lvl.edges.length : 0));
      const label = lvl.title || lvl.id || `Stage ${i + 1}`;
      opt.textContent = `#${i + 1} — ${label} (${arrowCount} items)`;
      sel.appendChild(opt);
    });

    const startIdx = typeof customLevelIdx === 'number'
      ? customLevelIdx
      : ((mode.levelOffset || 0) % Math.max(1, list.length));
    state.currentLevelIdx = startIdx;
    sel.value = String(startIdx);

    renderModeSubWidget(mode);
    loadLevel(startIdx);
  }

  function renderModeSubWidget(mode) {
    const sub = document.getElementById('liveEventSubContent');
    if (mode.id === '06-shark-rush') {
      sub.innerHTML = `
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <img src="/assets/images/sprites_extracted/SharkPlayers01.png" style="height:28px;" />
          <img src="/assets/images/sprites_extracted/SharkPlayers02.png" style="height:28px;" />
          <img src="/assets/images/sprites_extracted/SharkPlayers03.png" style="height:28px;" />
          <img src="/assets/images/sprites_extracted/SharkPlayers04.png" style="height:28px;" />
          <img src="/assets/images/sprites_extracted/SharkReward.png" style="height:28px;" />
        </div>
        <p>Clear snakes to advance Boat #7 ahead of the Shark!</p>
      `;
    } else if (mode.id === '12-tarot-zodiac') {
      sub.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;">
          <img src="/assets/images/sprites_extracted/btn_taluo_main_1.png" style="height:36px;" />
          <img src="/assets/images/sprites_extracted/constellation_btn_1.png" style="height:34px;" />
          <img src="/assets/images/sprites_extracted/gameplay_star.png" style="height:28px;" />
        </div>
        <p>Arcana Deck & 12 Zodiac Constellations Active</p>
      `;
    } else if (mode.id === '14-pinata-party' || mode.id === '15-topic-chess-god') {
      sub.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;">
          <img src="/assets/images/sprites_extracted/Pinata_node_pinata_01.png" style="height:38px;" />
          <img src="/assets/spine/Chess.png" style="height:34px;" />
          <img src="/assets/spine/God.png" style="height:34px;" />
        </div>
        <p>Pinata Hits: <strong id="pinataHitCounter">${state.pinataHits}</strong> (Every snake hits the Pinata!)</p>
      `;
    } else {
      sub.innerHTML = `
        <div style="display:flex;gap:8px;align-items:center;">
          <img src="/assets/spine/Cat.png" style="height:32px;object-fit:contain;" />
          <img src="/assets/spine/God.png" style="height:32px;object-fit:contain;" />
          <img src="/assets/spine/HalloweenOpening.png" style="height:32px;object-fit:contain;" />
        </div>
        <p>All textures & Spine sheets loaded from <code>assets/spine/</code> and <code>assets/images/</code>.</p>
      `;
    }
  }

  function loadLevel(lvlIdx) {
    const mode = MODES[state.currentModeIdx];
    const list = getDatasetForMode(mode);
    if (!list.length) return;

    state.currentLevelIdx = ((lvlIdx % list.length) + list.length) % list.length;
    document.getElementById('selectLevel').value = String(state.currentLevelIdx);

    const raw = JSON.parse(JSON.stringify(list[state.currentLevelIdx]));
    state.levelObj = raw;
    state.hintArrowId = null;
    state.flyingArrows = [];
    state.shakeArrowId = null;
    state.zoom = 1.0;
    document.getElementById('zoomLabel').textContent = '100%';

    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }

    if (mode.oneLife) {
      state.hearts = 1;
      updateHud();
    }

    if (mode.engine === 'snake2d' || mode.engine === 'octa8') {
      state.arrows = (raw.arrows || []).map((a, idx) => ({
        ...a,
        id: typeof a.id === 'number' ? a.id : idx,
        cleared: false
      }));
      state.totalArrows = state.arrows.length;
      state.movesLeft = raw.movesLimit || Math.max(state.totalArrows + 10, Math.ceil(state.totalArrows * 1.35));
      document.getElementById('stageLevelTitle').textContent = raw.title || `Stage ${state.currentLevelIdx + 1}`;
      document.getElementById('stageGridInfo').textContent = `${raw.width || 20}×${raw.height || 28}`;
      document.getElementById('stageRemaining').textContent = `${state.arrows.length} / ${state.totalArrows}`;
      document.getElementById('stageMovesInfo').textContent = mode.timedSeconds ? `${mode.timedSeconds}s` : `${state.movesLeft}`;

      if (mode.timedSeconds) {
        state.timerSeconds = mode.timedSeconds;
        state.timerHandle = setInterval(() => {
          state.timerSeconds--;
          document.getElementById('stageMovesInfo').textContent = `${state.timerSeconds}s`;
          if (state.timerSeconds <= 5 && state.timerSeconds > 0) playSfx('ticktack');
          if (state.timerSeconds <= 0) {
            clearInterval(state.timerHandle);
            showToast('⏰ Time Up! Restarting Stage...');
            setTimeout(() => loadLevel(state.currentLevelIdx), 1200);
          }
        }, 1000);
      }
    } else if (mode.engine === 'voxel3d') {
      state.arrows = (raw.arrows || []).map((a, idx) => ({
        ...a,
        id: idx,
        cleared: false
      }));
      state.totalArrows = state.arrows.length;
      const sz = raw.size || [10, 10, 10];
      document.getElementById('stageLevelTitle').textContent = `3D Cube #${state.currentLevelIdx + 1}`;
      document.getElementById('stageGridInfo').textContent = `${sz[0]}×${sz[1]}×${sz[2]}`;
      document.getElementById('stageRemaining').textContent = `${state.arrows.length} / ${state.totalArrows}`;
      document.getElementById('stageMovesInfo').textContent = '3D Orbit';
    } else if (mode.engine === 'linkdots') {
      initLinkDotsLevel(raw);
    } else if (mode.engine === 'oneline') {
      initOneLineLevel(raw);
    }
  }

  // ==========================================================================
  // 2D SNAKE & OCTA-8 COLLISION RAYCASTER (Points[0] = Head!)
  // ==========================================================================
  function getActiveCellMap() {
    const map = new Map();
    for (const a of state.arrows) {
      if (a.cleared) continue;
      const cells = a.cells && a.cells.length ? a.cells : [{ x: a.x, y: a.y }];
      for (const c of cells) {
        map.set(`${c.x},${c.y}`, a.id);
      }
    }
    return map;
  }

  function checkSnakeBlocked(arrow) {
    const w = (state.levelObj && state.levelObj.width) || 20;
    const h = (state.levelObj && state.levelObj.height) || 28;
    const cellMap = getActiveCellMap();

    const head = (arrow.vertices && arrow.vertices[0]) || { x: arrow.x, y: arrow.y };
    let dx = arrow.dx;
    let dy = arrow.dy;
    if (typeof dx !== 'number' || typeof dy !== 'number' || (dx === 0 && dy === 0)) {
      if (arrow.dir === 'RIGHT') { dx = 1; dy = 0; }
      else if (arrow.dir === 'LEFT') { dx = -1; dy = 0; }
      else if (arrow.dir === 'UP') { dx = 0; dy = -1; }
      else if (arrow.dir === 'DOWN') { dx = 0; dy = 1; }
      else { dx = 1; dy = 0; }
    }

    let cx = head.x;
    let cy = head.y;
    let steps = 0;
    while (steps++ < 250) {
      cx += dx;
      cy += dy;
      if (cx < 0 || cx >= w || cy < 0 || cy >= h) {
        return { blocked: false, dx, dy, blockerCell: null };
      }
      const occId = cellMap.get(`${cx},${cy}`);
      if (occId !== undefined && occId !== arrow.id) {
        return { blocked: true, dx, dy, blockerCell: { x: cx, y: cy }, blockerId: occId };
      }
    }
    return { blocked: false, dx, dy, blockerCell: null };
  }

  function triggerArrowTap(arrow) {
    if (!arrow || arrow.cleared) return;
    const res = checkSnakeBlocked(arrow);

    if (!res.blocked) {
      // Clear snake arrow!
      arrow.cleared = true;
      state.flyingArrows.push({
        arrow,
        dx: res.dx,
        dy: res.dy,
        offset: 0
      });

      const rem = state.arrows.filter(a => !a.cleared).length;
      document.getElementById('stageRemaining').textContent = `${rem} / ${state.totalArrows}`;

      if (rem === 0) {
        playSfx('lastarrow');
        setTimeout(() => playSfx('sagamap_next_node'), 250);
        state.coins += 65;
        state.trophies += 10;
        state.streak += 1;
        state.iqScore += 1;
        updateHud();
        showToast('🎉 Stage Cleared! +65 Coins & +10 Trophies! Loading Next Stage...');
        setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1300);
      } else {
        playSfx('acce_arrow_out');
      }

      // Update mode-specific events
      const mode = MODES[state.currentModeIdx];
      if (mode.id === '10_time_attack') {
        state.timerSeconds += 2;
      } else if (mode.id === '06_shark_run') {
        state.sharkBoatProgress[6] = Math.min(100, state.sharkBoatProgress[6] + 6);
      } else if (mode.id === '15_pinata_party') {
        state.pinataHits++;
        const el = document.getElementById('pinataHitCounter');
        if (el) el.textContent = String(state.pinataHits);
      }
    } else {
      // Blocked! Bump & shake
      playSfx('arrow_back');
      state.shakeArrowId = arrow.id;
      state.shakeTick = 14;
      state.movesLeft = Math.max(0, state.movesLeft - 1);
      if (!MODES[state.currentModeIdx].timedSeconds) {
        document.getElementById('stageMovesInfo').textContent = String(state.movesLeft);
      }
      if (MODES[state.currentModeIdx].oneLife) {
        showToast('💥 Collision in One-Life Mode! Board Resetting...');
        setTimeout(() => loadLevel(state.currentLevelIdx), 1000);
      } else {
        showToast(`⚠️ Snake Blocked at (${res.blockerCell.x}, ${res.blockerCell.y})! Clear blocking snake first.`);
      }
    }
  }

  // ==========================================================================
  // LINK DOTS & ONE LINE ENGINES
  // ==========================================================================
  function initLinkDotsLevel(raw) {
    const size = raw.gridSize || raw.width || 6;
    state.dotsGrid = { size, pairs: raw.pairs || [] };
    state.dotsPaths = {};
    state.activeDotColor = null;
    if (!state.dotsGrid.pairs.length) {
      state.dotsGrid.pairs = [
        { color: '#ef4444', start: { x: 0, y: 0 }, end: { x: size - 1, y: size - 1 } },
        { color: '#3b82f6', start: { x: 0, y: size - 1 }, end: { x: size - 1, y: 0 } },
        { color: '#10b981', start: { x: 1, y: 0 }, end: { x: 1, y: size - 2 } }
      ];
    }
    document.getElementById('stageLevelTitle').textContent = `Flow Stage #${state.currentLevelIdx + 1}`;
    document.getElementById('stageGridInfo').textContent = `${size}×${size}`;
    document.getElementById('stageRemaining').textContent = `0 / ${state.dotsGrid.pairs.length} Pipes`;
    document.getElementById('stageMovesInfo').textContent = 'Connect All';
  }

  function initOneLineLevel(raw) {
    state.oneLineNodes = raw.nodes || [
      { x: 0.5, y: 0.15 },
      { x: 0.2, y: 0.45 },
      { x: 0.8, y: 0.45 },
      { x: 0.25, y: 0.82 },
      { x: 0.75, y: 0.82 }
    ];
    state.oneLineEdges = raw.edges || [
      [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]
    ];
    state.oneLineVisitedEdges = new Set();
    state.oneLineCurrentNode = null;
    document.getElementById('stageLevelTitle').textContent = `Stroke #${state.currentLevelIdx + 1}`;
    document.getElementById('stageGridInfo').textContent = `${state.oneLineNodes.length} Nodes`;
    document.getElementById('stageRemaining').textContent = `0 / ${state.oneLineEdges.length} Edges`;
    document.getElementById('stageMovesInfo').textContent = '1-Stroke';
  }

  // ==========================================================================
  // CANVAS RENDERER LOOP
  // ==========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  function getArrowColor(arrow, idx) {
    if ( state.activeSkin !== 'classic' && SKIN_PALETTES[state.activeSkin]) {
      const pal = SKIN_PALETTES[state.activeSkin];
      return pal[(arrow.colorIndex || idx) % pal.length];
    }
    if (arrow.colorHex) return arrow.colorHex;
    return PALETTE[(arrow.colorIndex || idx) % PALETTE.length];
  }

  function compute2DBoardMetrics() {
    const w = (state.levelObj && state.levelObj.width) || 20;
    const h = (state.levelObj && state.levelObj.height) || 28;
    const pad = 42;
    const availW = (canvas.width - pad * 2) * state.zoom;
    const availH = (canvas.height - pad * 2) * state.zoom;
    const cellSize = Math.max(6, Math.min(availW / w, availH / h));
    const boardW = cellSize * w;
    const boardH = cellSize * h;
    const offsetX = (canvas.width - boardW) / 2;
    const offsetY = (canvas.height - boardH) / 2;
    return { w, h, cellSize, boardW, boardH, offsetX, offsetY };
  }

  function drawSnakeRibbon(ctx, arrow, m, color, extraOffsetPxX, extraOffsetPxY, isHinted) {
    const pts = (arrow.vertices && arrow.vertices.length)
      ? arrow.vertices
      : [{ x: arrow.x, y: arrow.y }];

    const toPx = (pt) => ({
      x: m.offsetX + (pt.x + 0.5) * m.cellSize + extraOffsetPxX,
      y: m.offsetY + (pt.y + 0.5) * m.cellSize + extraOffsetPxY
    });

    const pxPts = pts.map(toPx);
    const headPx = pxPts[0];

    let dx = arrow.dx || 0;
    let dy = arrow.dy || 0;
    if (dx === 0 && dy === 0) {
      if (arrow.dir === 'RIGHT') dx = 1;
      else if (arrow.dir === 'LEFT') dx = -1;
      else if (arrow.dir === 'UP') dy = -1;
      else dy = 1;
    }

    const lineW = Math.max(4, m.cellSize * 0.66);

    ctx.save();
    if (isHinted) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 18;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 5;
    }

    // Outer dark border for crisp separation on dense pixel-art boards
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (pxPts.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(pxPts[pxPts.length - 1].x, pxPts[pxPts.length - 1].y);
      for (let i = pxPts.length - 2; i >= 0; i--) {
        ctx.lineTo(pxPts[i].x, pxPts[i].y);
      }
      ctx.strokeStyle = 'rgba(8, 12, 26, 0.85)';
      ctx.lineWidth = lineW + 2.5;
      ctx.stroke();

      // Main snake ribbon body
      ctx.strokeStyle = isHinted ? '#fde047' : color;
      ctx.lineWidth = lineW;
      ctx.stroke();

      // Subtle glossy inner spine highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(1.2, lineW * 0.25);
      ctx.stroke();
    } else {
      ctx.fillStyle = isHinted ? '#fde047' : color;
      ctx.beginPath();
      ctx.arc(headPx.x, headPx.y, lineW * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw directional arrowhead at Points[0] (headPx)
    const angle = Math.atan2(dy, dx);
    const headLen = Math.max(6, m.cellSize * 0.52);
    const headWing = Math.max(5, m.cellSize * 0.44);

    ctx.translate(headPx.x, headPx.y);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(headLen * 0.72, 0);
    ctx.lineTo(-headLen * 0.38, -headWing);
    ctx.lineTo(-headLen * 0.15, 0);
    ctx.lineTo(-headLen * 0.38, headWing);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, m.cellSize * 0.08);
    ctx.stroke();

    // Draw cute snake eyes at the head if cell is big enough
    if (m.cellSize >= 16) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-headLen * 0.05, -headWing * 0.36, Math.max(1.3, m.cellSize * 0.07), 0, Math.PI * 2);
      ctx.arc(-headLen * 0.05, headWing * 0.36, Math.max(1.3, m.cellSize * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function render2DSnakeBoard() {
    const mode = MODES[state.currentModeIdx];
    const m = compute2DBoardMetrics();

    // Draw subtle themed background image
    const bgImg = getImg(mode.banner);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // Board frame
    ctx.save();
    ctx.fillStyle = 'rgba(12, 19, 38, 0.86)';
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(m.offsetX - 8, m.offsetY - 8, m.boardW + 16, m.boardH + 16, 14);
    ctx.fill();
    ctx.stroke();

    // Subtle grid dots
    if (m.cellSize >= 10) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      for (let gx = 0; gx < m.w; gx++) {
        for (let gy = 0; gy < m.h; gy++) {
          const px = m.offsetX + (gx + 0.5) * m.cellSize;
          const py = m.offsetY + (gy + 0.5) * m.cellSize;
          ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
    }
    ctx.restore();

    // Draw active snake arrows
    for (let i = 0; i < state.arrows.length; i++) {
      const a = state.arrows[i];
      if (a.cleared) continue;
      let shakeX = 0, shakeY = 0;
      if (state.shakeArrowId === a.id && state.shakeTick > 0) {
        const amp = Math.sin(state.shakeTick * 1.4) * 5;
        shakeX = (a.dx || 1) * amp;
        shakeY = (a.dy || 0) * amp;
      }
      const color = getArrowColor(a, i);
      drawSnakeRibbon(ctx, a, m, color, shakeX, shakeY, state.hintArrowId === a.id);
    }

    if (state.shakeTick > 0) state.shakeTick--;

    // Draw flying-out snake arrows
    for (let i = state.flyingArrows.length - 1; i >= 0; i--) {
      const fa = state.flyingArrows[i];
      fa.offset += Math.max(14, m.cellSize * 0.9);
      const color = getArrowColor(fa.arrow, fa.arrow.id);
      drawSnakeRibbon(ctx, fa.arrow, m, color, fa.dx * fa.offset, fa.dy * fa.offset, false);
      if (fa.offset > canvas.width * 1.2) {
        state.flyingArrows.splice(i, 1);
      }
    }

    // Mode-specific canvas HUD (Shark Run Top Race Bar / Cat Escape Fish / Pinata)
    if (mode.id === '06_shark_run') {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 116, 144, 0.85)';
      ctx.fillRect(16, 12, canvas.width - 32, 34);
      const boatImg = getImg('/assets/images/sprites_extracted/SharkPlayers01.png');
      const prog = state.sharkBoatProgress[6] / 100;
      const bx = 28 + prog * (canvas.width - 100);
      if (boatImg && boatImg.complete && boatImg.naturalWidth > 0) {
        ctx.drawImage(boatImg, bx, 14, 42, 30);
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Segoe UI';
      ctx.fillText(`🦈 Shark Run Royale — Your Boat Progress: ${state.sharkBoatProgress[6]}%`, 26, 33);
      ctx.restore();
    }
  }

  // ==========================================================================
  // 3D VOXEL SURFACE SNAKE RENDERER (boardmap_arrow3d.ab)
  // ==========================================================================
  function render3DVoxelBoard() {
    const raw = state.levelObj;
    if (!raw) return;
    const [sx, sy, sz] = raw.size || [10, 10, 10];
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 10;
    const maxDim = Math.max(sx, sy, sz, 8);
    const scale = (260 / maxDim) * state.zoom;

    const cosX = Math.cos(state.rotX), sinX = Math.sin(state.rotX);
    const cosY = Math.cos(state.rotY), sinY = Math.sin(state.rotY);

    function project3D(vx, vy, vz) {
      const nx = vx - sx / 2;
      const ny = vy - sy / 2;
      const nz = vz - sz / 2;
      const rx = nx * cosY - nz * sinY;
      const rz1 = nx * sinY + nz * cosY;
      const ry = ny * cosX - rz1 * sinX;
      const rz = ny * sinX + rz1 * cosX;
      const fov = 620 / (620 + rz * scale * 0.35);
      return {
        x: cx + rx * scale * fov,
        y: cy - ry * scale * fov,
        z: rz
      };
    }

    // Sort active 3D snakes back-to-front by average Z
    const projectedSnakes = [];
    for (let i = 0; i < state.arrows.length; i++) {
      const a = state.arrows[i];
      if (a.cleared || !a.voxels || !a.voxels.length) continue;
      const pts2d = a.voxels.map(v => project3D(v.x, v.y, v.z));
      const avgZ = pts2d.reduce((acc, p) => acc + p.z, 0) / pts2d.length;
      projectedSnakes.push({ arrow: a, pts2d, avgZ, idx: i });
    }
    projectedSnakes.sort((a, b) => b.avgZ - a.avgZ);

    for (const item of projectedSnakes) {
      const { arrow, pts2d, idx } = item;
      const color = getArrowColor(arrow, idx);
      const lineW = Math.max(5, scale * 0.48);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 3D voxel blocks along the snake
      for (let k = pts2d.length - 1; k >= 0; k--) {
        const p = pts2d[k];
        ctx.fillStyle = k === 0 ? '#ffffff' : color;
        ctx.strokeStyle = 'rgba(10, 15, 30, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - lineW * 0.55, p.y - lineW * 0.55, lineW * 1.1, lineW * 1.1, 4);
        ctx.fill();
        ctx.stroke();
      }

      // Connect ribbon spine
      if (pts2d.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pts2d[pts2d.length - 1].x, pts2d[pts2d.length - 1].y);
        for (let k = pts2d.length - 2; k >= 0; k--) {
          ctx.lineTo(pts2d[k].x, pts2d[k].y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW * 0.72;
        ctx.stroke();

        // Head direction arrow at pts2d[0]
        const h = pts2d[0], n = pts2d[1];
        const ang = Math.atan2(h.y - n.y, h.x - n.x);
        ctx.translate(h.x, h.y);
        ctx.rotate(ang);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(lineW * 0.45, 0);
        ctx.lineTo(-lineW * 0.25, -lineW * 0.35);
        ctx.lineTo(-lineW * 0.25, lineW * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      arrow._screenPts = pts2d;
      arrow._hitRadius = Math.max(10, lineW * 0.7);
    }

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 13px Segoe UI';
    ctx.fillText('🔄 Drag to Rotate 3D Voxel Cube • Click any 3D Surface Snake to Launch!', 20, canvas.height - 18);
  }

  // ==========================================================================
  // LINK DOTS & ONE LINE RENDERERS
  // ==========================================================================
  function renderLinkDotsBoard() {
    const g = state.dotsGrid;
    if (!g) return;
    const pad = 70;
    const cell = (canvas.width - pad * 2) / g.size;

    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < g.size; x++) {
      for (let y = 0; y < g.size; y++) {
        ctx.strokeRect(pad + x * cell, pad + y * cell, cell, cell);
      }
    }

    // Draw completed/active pipes
    for (const [color, pathCells] of Object.entries(state.dotsPaths)) {
      if (!pathCells || pathCells.length < 2) continue;
      ctx.strokeStyle = color;
      ctx.lineWidth = cell * 0.36;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pathCells.forEach((c, i) => {
        const px = pad + (c.x + 0.5) * cell;
        const py = pad + (c.y + 0.5) * cell;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Draw endpoints
    for (const pair of g.pairs) {
      for (const pt of [pair.start, pair.end]) {
        const px = pad + (pt.x + 0.5) * cell;
        const py = pad + (pt.y + 0.5) * cell;
        ctx.fillStyle = pair.color;
        ctx.beginPath();
        ctx.arc(px, py, cell * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderOneLineBoard() {
    const nodes = state.oneLineNodes;
    const edges = state.oneLineEdges;
    if (!nodes.length) return;

    const toPx = (n) => ({
      x: 90 + n.x * (canvas.width - 180),
      y: 90 + n.y * (canvas.height - 180)
    });

    ctx.save();
    edges.forEach((e, idx) => {
      const p1 = toPx(nodes[e[0]]);
      const p2 = toPx(nodes[e[1]]);
      const key = `${Math.min(e[0], e[1])}-${Math.max(e[0], e[1])}`;
      const visited = state.oneLineVisitedEdges.has(key);
      ctx.strokeStyle = visited ? '#10b981' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = visited ? 12 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });

    nodes.forEach((n, idx) => {
      const p = toPx(n);
      const isCur = state.oneLineCurrentNode === idx;
      ctx.fillStyle = isCur ? '#f59e0b' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(p.x, p.y, isCur ? 22 : 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const mode = MODES[state.currentModeIdx];
    if (!mode) return;

    if (mode.engine === 'snake2d' || mode.engine === 'octa8') {
      render2DSnakeBoard();
    } else if (mode.engine === 'voxel3d') {
      render3DVoxelBoard();
    } else if (mode.engine === 'linkdots') {
      renderLinkDotsBoard();
    } else if (mode.engine === 'oneline') {
      renderOneLineBoard();
    }
    requestAnimationFrame(renderFrame);
  }

  // ==========================================================================
  // POINTER / CLICK INTERACTION
  // ==========================================================================
  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (canvas.width / rect.width),
      y: (evt.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.addEventListener('pointerdown', (evt) => {
    const pos = getCanvasPos(evt);
    const mode = MODES[state.currentModeIdx];

    if (mode.engine === 'voxel3d') {
      state.isDragging3D = true;
      state.dragStartX = evt.clientX;
      state.dragStartY = evt.clientY;
      state._dragMoved = false;
      return;
    }

    if (mode.engine === 'linkdots') {
      const g = state.dotsGrid;
      const pad = 70;
      const cell = (canvas.width - pad * 2) / g.size;
      const gx = Math.floor((pos.x - pad) / cell);
      const gy = Math.floor((pos.y - pad) / cell);
      if (gx < 0 || gx >= g.size || gy < 0 || gy >= g.size) return;
      for (const pair of g.pairs) {
        if ((pair.start.x === gx && pair.start.y === gy) || (pair.end.x === gx && pair.end.y === gy)) {
          state.activeDotColor = pair.color;
          state.dotsPaths[pair.color] = [{ x: gx, y: gy }];
          playSfx('key_click');
          return;
        }
      }
      return;
    }

    if (mode.engine === 'oneline') {
      const nodes = state.oneLineNodes;
      for (let i = 0; i < nodes.length; i++) {
        const px = 90 + nodes[i].x * (canvas.width - 180);
        const py = 90 + nodes[i].y * (canvas.height - 180);
        if (Math.hypot(pos.x - px, pos.y - py) <= 28) {
          if (state.oneLineCurrentNode === null) {
            state.oneLineCurrentNode = i;
            playSfx('key_click');
          } else if (state.oneLineCurrentNode !== i) {
            const a = Math.min(state.oneLineCurrentNode, i);
            const b = Math.max(state.oneLineCurrentNode, i);
            const key = `${a}-${b}`;
            const exists = state.oneLineEdges.some(e => Math.min(e[0], e[1]) === a && Math.max(e[0], e[1]) === b);
            if (exists && !state.oneLineVisitedEdges.has(key)) {
              state.oneLineVisitedEdges.add(key);
              state.oneLineCurrentNode = i;
              playSfx('acce_arrow_out');
              document.getElementById('stageRemaining').textContent = `${state.oneLineVisitedEdges.size} / ${state.oneLineEdges.length} Edges`;
              if (state.oneLineVisitedEdges.size === state.oneLineEdges.length) {
                playSfx('sagamap_next_node');
                showToast('🎉 One-Line Graph Completed!');
                setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1100);
              }
            } else {
              playSfx('arrow_back');
            }
          }
          break;
        }
      }
      return;
    }

    // 2D Snake / Octa-8 hit detection: find closest snake cell or segment
    const m = compute2DBoardMetrics();
    const gx = Math.floor((pos.x - m.offsetX) / m.cellSize);
    const gy = Math.floor((pos.y - m.offsetY) / m.cellSize);

    // 1. Exact cell hit
    for (const a of state.arrows) {
      if (a.cleared) continue;
      const cells = a.cells && a.cells.length ? a.cells : [{ x: a.x, y: a.y }];
      if (cells.some(c => c.x === gx && c.y === gy)) {
        triggerArrowTap(a);
        return;
      }
    }

    // 2. Nearest vertex/cell within 0.85 cell radius for easy touch tapping
    let bestArrow = null;
    let bestDist = m.cellSize * 0.9;
    for (const a of state.arrows) {
      if (a.cleared) continue;
      const cells = a.cells && a.cells.length ? a.cells : [{ x: a.x, y: a.y }];
      for (const c of cells) {
        const px = m.offsetX + (c.x + 0.5) * m.cellSize;
        const py = m.offsetY + (c.y + 0.5) * m.cellSize;
        const d = Math.hypot(pos.x - px, pos.y - py);
        if (d < bestDist) {
          bestDist = d;
          bestArrow = a;
        }
      }
    }
    if (bestArrow) {
      triggerArrowTap(bestArrow);
    }
  });

  window.addEventListener('pointermove', (evt) => {
    const mode = MODES[state.currentModeIdx];
    if (mode && mode.engine === 'voxel3d' && state.isDragging3D) {
      const dx = evt.clientX - state.dragStartX;
      const dy = evt.clientY - state.dragStartY;
      if (Math.hypot(dx, dy) > 4) state._dragMoved = true;
      state.rotY += dx * 0.008;
      state.rotX = Math.max(-1.3, Math.min(1.3, state.rotX + dy * 0.008));
      state.dragStartX = evt.clientX;
      state.dragStartY = evt.clientY;
    } else if (mode && mode.engine === 'linkdots' && state.activeDotColor) {
      const pos = getCanvasPos(evt);
      const g = state.dotsGrid;
      const pad = 70;
      const cell = (canvas.width - pad * 2) / g.size;
      const gx = Math.floor((pos.x - pad) / cell);
      const gy = Math.floor((pos.y - pad) / cell);
      if (gx >= 0 && gx < g.size && gy >= 0 && gy < g.size) {
        const arr = state.dotsPaths[state.activeDotColor];
        const last = arr[arr.length - 1];
        if (Math.abs(gx - last.x) + Math.abs(gy - last.y) === 1) {
          arr.push({ x: gx, y: gy });
        }
      }
    }
  });

  window.addEventListener('pointerup', (evt) => {
    const mode = MODES[state.currentModeIdx];
    if (mode && mode.engine === 'voxel3d' && state.isDragging3D) {
      state.isDragging3D = false;
      if (!state._dragMoved) {
        const pos = getCanvasPos(evt);
        // Check hit on 3D snake
        for (let i = state.arrows.length - 1; i >= 0; i--) {
          const a = state.arrows[i];
          if (a.cleared || !a._screenPts) continue;
          if (a._screenPts.some(p => Math.hypot(pos.x - p.x, pos.y - p.y) <= (a._hitRadius || 16))) {
            a.cleared = true;
            playSfx('acce_arrow_out');
            const rem = state.arrows.filter(x => !x.cleared).length;
            document.getElementById('stageRemaining').textContent = `${rem} / ${state.totalArrows}`;
            if (rem === 0) {
              playSfx('sagamap_next_node');
              showToast('🎉 3D Voxel Cube Cleared!');
              setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1100);
            }
            break;
          }
        }
      }
    }
    if (state.activeDotColor) {
      state.activeDotColor = null;
      const done = Object.keys(state.dotsPaths).length;
      if (state.dotsGrid) {
        document.getElementById('stageRemaining').textContent = `${done} / ${state.dotsGrid.pairs.length} Pipes`;
        if (done >= state.dotsGrid.pairs.length) {
          playSfx('sagamap_next_node');
          showToast('🎉 All Flow Pipes Connected!');
          setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1100);
        }
      }
    }
  });

  // ==========================================================================
  // BOOSTERS, CONTROLS & ASSET EXPLORER MODAL
  // ==========================================================================
  function bindControls() {
    document.getElementById('btnPrevLevel').addEventListener('click', () => {
      playSfx('key_click');
      loadLevel(state.currentLevelIdx - 1);
    });
    document.getElementById('btnNextLevel').addEventListener('click', () => {
      playSfx('key_click');
      loadLevel(state.currentLevelIdx + 1);
    });
    document.getElementById('selectLevel').addEventListener('change', (e) => {
      playSfx('key_click');
      loadLevel(parseInt(e.target.value, 10) || 0);
    });

    document.getElementById('selectBossArt').addEventListener('change', (e) => {
      const idx = parseInt(e.target.value, 10);
      if (!isNaN(idx)) {
        playSfx('charged_arrow_auto_fire');
        // Switch to Gallery / Shaped Pixel-Art mode (index 12 = 13-gallery-decor) and load that boss level!
        selectMode(12, idx);
      }
    });

    document.querySelectorAll('.skin-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeSkin = btn.getAttribute('data-skin') || 'classic';
        playSfx('key_click');
      });
    });

    document.getElementById('btnZoomIn').addEventListener('click', () => {
      state.zoom = Math.min(2.2, Math.round((state.zoom + 0.15) * 100) / 100);
      document.getElementById('zoomLabel').textContent = `${Math.round(state.zoom * 100)}%`;
    });
    document.getElementById('btnZoomOut').addEventListener('click', () => {
      state.zoom = Math.max(0.5, Math.round((state.zoom - 0.15) * 100) / 100);
      document.getElementById('zoomLabel').textContent = `${Math.round(state.zoom * 100)}%`;
    });
    document.getElementById('btnResetCamera').addEventListener('click', () => {
      state.zoom = 1.0;
      state.rotX = -0.55;
      state.rotY = 0.65;
      document.getElementById('zoomLabel').textContent = '100%';
    });

    // Booster 1: Hint Bulb
    document.getElementById('btnBoosterHint').addEventListener('click', () => {
      const clearArrow = state.arrows.find(a => !a.cleared && !checkSnakeBlocked(a).blocked);
      if (clearArrow) {
        state.hintArrowId = clearArrow.id;
        playSfx('key_click');
        showToast(`💡 Hint: Highlighted clear snake at (${clearArrow.x}, ${clearArrow.y})!`);
      } else if (state.arrows.some(a => !a.cleared)) {
        showToast('💡 Use Thunder Strike to clear a blocking snake!');
      }
    });

    // Booster 2: Thunder Strike (clears 3 snakes with lightning_item_activate.wav)
    document.getElementById('btnBoosterThunder').addEventListener('click', () => {
      const rem = state.arrows.filter(a => !a.cleared).slice(0, 3);
      if (!rem.length) return;
      playSfx('lightning_item_activate');
      rem.forEach(a => {
        a.cleared = true;
        state.flyingArrows.push({ arrow: a, dx: a.dx || 1, dy: a.dy || 0, offset: 0 });
      });
      const left = state.arrows.filter(a => !a.cleared).length;
      document.getElementById('stageRemaining').textContent = `${left} / ${state.totalArrows}`;
      showToast(`⚡ Thunder Strike vaporized ${rem.length} snake arrows!`);
      if (left === 0) {
        setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1000);
      }
    });

    // Booster 3: Spring Eject
    document.getElementById('btnBoosterSpring').addEventListener('click', () => {
      const rem = state.arrows.filter(a => !a.cleared);
      if (!rem.length) return;
      rem.sort((a, b) => ((b.cells ? b.cells.length : 1) - (a.cells ? a.cells.length : 1)));
      const longest = rem[0];
      longest.cleared = true;
      playSfx('charged_arrow_auto_fire');
      state.flyingArrows.push({ arrow: longest, dx: longest.dx || 1, dy: longest.dy || 0, offset: 0 });
      const left = state.arrows.filter(a => !a.cleared).length;
      document.getElementById('stageRemaining').textContent = `${left} / ${state.totalArrows}`;
      showToast('🌀 Spring Ejected the longest snake on the board!');
      if (left === 0) setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1000);
    });

    // Booster 4: Auto Step (solves 1 unblocked arrow automatically)
    document.getElementById('btnAutoSolveStep').addEventListener('click', () => {
      const clearArrow = state.arrows.find(a => !a.cleared && !checkSnakeBlocked(a).blocked);
      if (clearArrow) {
        triggerArrowTap(clearArrow);
      } else {
        const anyArrow = state.arrows.find(a => !a.cleared);
        if (anyArrow) {
          anyArrow.cleared = true;
          playSfx('acce_arrow_out');
          const left = state.arrows.filter(a => !a.cleared).length;
          document.getElementById('stageRemaining').textContent = `${left} / ${state.totalArrows}`;
          if (left === 0) setTimeout(() => loadLevel(state.currentLevelIdx + 1), 1000);
        }
      }
    });

    document.getElementById('btnRestartStage').addEventListener('click', () => {
      playSfx('key_click');
      loadLevel(state.currentLevelIdx);
    });

    // Quick SFX Soundboard
    document.querySelectorAll('.sfx-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        playSfx(chip.getAttribute('data-sfx'));
      });
    });

    // Toggle BGM
    document.getElementById('btnToggleBgm').addEventListener('click', (e) => {
      if (!state.bgmAudio) {
        state.bgmAudio = new Audio('/assets/audio/sfx/3d_bgm.wav');
        state.bgmAudio.loop = true;
        state.bgmAudio.volume = 0.4;
      }
      if (state.bgmPlaying) {
        state.bgmAudio.pause();
        state.bgmPlaying = false;
        e.currentTarget.textContent = '🔊 BGM: OFF';
      } else {
        state.bgmAudio.play().catch(() => {});
        state.bgmPlaying = true;
        e.currentTarget.textContent = '🎵 BGM: ON (3d_bgm.wav)';
      }
    });

    // AdMob Test Rewarded Ad
    document.getElementById('btnWatchRewardAd').addEventListener('click', () => {
      playSfx('sagamap_next_node');
      state.coins += 250;
      state.hearts += 2;
      updateHud();
      showToast('🎬 Google AdMob Test Rewarded Ad Complete! +250 Coins & +2 Hearts!');
    });

    // Asset Explorer Modal
    const modal = document.getElementById('assetExplorerModal');
    document.getElementById('btnOpenAssetsModal').addEventListener('click', () => {
      playSfx('key_click');
      modal.classList.remove('hidden');
      renderAssetExplorerTab('textures');
    });
    document.getElementById('btnCloseAssetsModal').addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    document.querySelectorAll('.modal-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderAssetExplorerTab(tab.getAttribute('data-tab'));
      });
    });
  }

  function renderAssetExplorerTab(tabName) {
    const body = document.getElementById('assetExplorerBody');
    body.innerHTML = '';

    if (tabName === 'textures') {
      const textures = [
        'HomePageTexture.png', 'EventGameBg_New.png', 'Sea_BG.png', 'Sea.png', 'SharkStart.png',
        'topicZodiac_SettleBg.png', 'BattleBgTexture.png', 'BattleSuccessTrophy_glow.png',
        'ArrowFlow.png', 'ArrowGold.png', 'ArrowThunder.png', 'ArrowTier.png',
        'LineBody.png', 'LineImageBody.png', 'LineImageTail.png', 'lionBody.png', 'lionTail.png',
        'LineCaterBody.png', 'LineCaterTail.png', 'PipelineArrowBody.png', 'PipelineArrowHighlightShape.png',
        'RadarProgressBar.png', 'GamePlayProgressBar.png', 'green_wallpaper_1.png', 'yellow_wallpaper_1.png',
        'MilestoneBg_Icon_p2.png', 'MilestoneBg_Icon_p7.png', 'MilestoneBg_Icon_p8.png', 'MilestoneBg_Icon_p9.png',
        'img_result_fish.png', 'black_hole_star.png', 'Grid.png', 'ChessBg.png'
      ];
      textures.forEach(file => {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `<img src="/assets/images/textures/${file}" alt="${file}" loading="lazy" /><strong>${file}</strong><span>texture_*.ab</span>`;
        body.appendChild(card);
      });
    } else if (tabName === 'spine') {
      const spines = [
        'Logo.png', 'ArrowCat.png', 'Cat_start.png', 'CatFish.png', 'Cat.png', 'CatWater.png',
        'Bear.png', 'Capybara.png', 'Cheetah.png', 'Fox.png', 'Kitten.png', 'Celebrate.png',
        'Chess.png', 'God.png', 'HalloweenOpening.png', 'IQ.png', 'taluopai.png', 'OneLifeResult.png',
        'DifficultySuccessIP.png', 'HardSuccessIP_skeleton.png', 'SuperHard.png', 'RateUs.png'
      ];
      spines.forEach(file => {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `<img src="/assets/spine/${file}" alt="${file}" loading="lazy" /><strong>${file}</strong><span>spine_*.ab</span>`;
        body.appendChild(card);
      });
    } else if (tabName === 'sprites' && state.atlasMeta) {
      const sprites = Object.values(state.atlasMeta.sprites).slice(0, 120);
      sprites.forEach(s => {
        const safe = s.name.replace(/[^a-zA-Z0-9_-]/g, '_');
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `<img src="/assets/images/sprites_extracted/${safe}.png" alt="${s.name}" loading="lazy" /><strong>${s.name}</strong><span>${s.bundle} (${s.width}×${s.height})</span>`;
        body.appendChild(card);
      });
    } else if (tabName === 'atlases' && state.atlasMeta) {
      state.atlasMeta.atlases.slice(0, 60).forEach(a => {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `<img src="/assets/images/atlases/${a.file}" alt="${a.file}" loading="lazy" /><strong>${a.file}</strong><span>${a.width}×${a.height} (${a.format})</span>`;
        body.appendChild(card);
      });
    } else if (tabName === 'audio' && state.soundCatalog) {
      state.soundCatalog.clips.slice(0, 120).forEach(c => {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.style.cursor = 'pointer';
        card.innerHTML = `<strong>🔊 ${c.name}.wav</strong><span>${(c.wavBytes / 1024).toFixed(1)} KB (Click to Play)</span>`;
        card.addEventListener('click', () => playSfx(`/assets/audio/${c.file}`));
        body.appendChild(card);
      });
    }
  }

  // Initialize Portal
  async function init() {
    bindControls();
    updateHud();

    try {
      const [bundleRes, metaRes, soundRes] = await Promise.all([
        fetch('/assets/levels/levels_bundle.json'),
        fetch('/assets/images/atlases/sprite_atlases_meta.json'),
        fetch('/assets/audio/sound_catalog.json')
      ]);
      state.bundle = await bundleRes.json();
      state.atlasMeta = await metaRes.json();
      state.soundCatalog = await soundRes.json();

      // Populate Boss Pixel-Art selector
      const bossSel = document.getElementById('selectBossArt');
      const shaped = (state.bundle.modes && state.bundle.modes.shapedPixelArt) || [];
      shaped.forEach((lvl, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `🎨 ${lvl.title} (${lvl.width}×${lvl.height}, ${lvl.arrows.length} colored snakes)`;
        bossSel.appendChild(opt);
      });
    } catch (e) {
      console.error('Failed loading bundle:', e);
    }

    const initialMode = typeof window.INITIAL_MODE_INDEX === 'number' ? window.INITIAL_MODE_INDEX : 0;
    selectMode(initialMode, undefined);
    requestAnimationFrame(renderFrame);
  }

  init();
})();
