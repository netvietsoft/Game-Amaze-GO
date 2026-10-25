const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');

const arrowClashLevels = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'levels/arrow_clash_levels.json'), 'utf8'));
const octaArrowsLevels = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'levels/octa_arrows_levels.json'), 'utf8'));
const linkDotsLevels = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'levels/link_dots_levels.json'), 'utf8'));
const oneLineLevels = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'levels/one_line_levels.json'), 'utf8'));

const MODES = [
  { id: '01-classic-2d', code: 'classic_2d', num: 1, title: 'Classic 2D Arrows', badge: 'Core Puzzle', color: '#FF8C00', desc: 'Tap unblocked directional arrows (+ Bomb, Spring, Portal, Blackhole) to clear the board.' },
  { id: '02-arrow-3d', code: 'arrow_3d', num: 2, title: '3D Arrow Cube', badge: '3D Voxel', color: '#2E86DE', desc: 'Rotate the 3D voxel cube and clear 6-axis directional blocks without collisions.' },
  { id: '03-arrow-clash', code: 'arrow_clash', num: 3, title: 'Arrow Clash (7-Slot Dock)', badge: '25 Real Levels', color: '#E84393', desc: 'Send unblocked arrows into the 7-slot dock. Match 3 identical color arrows to eliminate!' },
  { id: '04-cat-escape', code: 'cat_escape', num: 4, title: 'Cat Escape (Hook Rescue)', badge: 'Spine 2D Cat', color: '#FF6B6B', desc: 'Launch perimeter fishing hooks to rescue matching color cats when their path is clear.' },
  { id: '05-octa-arrows', code: 'octa_arrows', num: 5, title: 'Octa 8-Way Arrows', badge: '25 Real Levels', color: '#8E44AD', desc: '8-directional arrows (0°..315°) with Portals, 45° Rotators, and Splitters.' },
  { id: '06-shark-rush', code: 'shark_rush', num: 6, title: 'Shark Rush (100P Survival)', badge: 'Battle Royale', color: '#00B4D8', desc: 'Outrun 99 survivors across 7 consecutive bridges! Mistakes feed players to the shark.' },
  { id: '07-link-dots', code: 'link_dots', num: 7, title: 'Link Dots (Flow Matrix)', badge: '20 Real Levels', color: '#10B981', desc: 'Connect matching color dot pairs without crossing pipes and fill 100% of the matrix.' },
  { id: '08-one-line', code: 'one_line', num: 8, title: 'One Line (Eulerian Graph)', badge: '25 Real Levels', color: '#F59E0B', desc: 'Draw a single continuous Eulerian stroke visiting every required edge exactly once.' },
  { id: '09-one-life', code: 'one_life', num: 9, title: 'One Life Hardcore', badge: '1 HP Survival', color: '#EF4444', desc: 'Zero-mistake hardcore mode! You have only 1 Heart, but earn 2.5x Coin multipliers.' },
  { id: '10-time-attack', code: 'time_attack', num: 10, title: 'Time Attack Blitz', badge: 'Speed Run', color: '#06B6D4', desc: 'Race against a 90s countdown timer! Every cleared arrow grants +2s bonus time.' },
  { id: '11-daily-challenge', code: 'daily_challenge', num: 11, title: 'Daily Challenge Calendar', badge: '31 Stages', color: '#D97706', desc: 'Complete daily calendar stages to unlock the monthly NextAI Golden Trophy.' },
  { id: '12-tarot-zodiac', code: 'tarot_zodiac', num: 12, title: 'Tarot & Zodiac Collection', badge: '24 Cards', color: '#7C3AED', desc: 'Clear arrows to reveal hidden Tarot shards and unlock all 24 Zodiac & Arcana cards.' },
  { id: '13-gallery-decor', code: 'gallery_decor', num: 13, title: 'Gallery & Room Decor', badge: 'Meta Studio', color: '#EC4899', desc: 'Collect puzzle pieces to unlock HD illustrations and customize your isometric Cat Room.' },
  { id: '14-pinata-party', code: 'pinata_party', num: 14, title: 'Pinata Party Bash', badge: 'Event Fiesta', color: '#F43F5E', desc: 'Chain arrow combos to charge the Bat Meter and smash the Pinata for massive candy loot!' },
  { id: '15-topic-chess-god', code: 'topic_chess_god', num: 15, title: 'Topic Events: Chess & God', badge: 'Boss Raid', color: '#6366F1', desc: 'Every cleared arrow fires a strike at the Grandmaster Chess King & Mythic Boss HP bar!' },
  { id: '16-battle-iq-rank', code: 'battle_iq_rank', num: 16, title: '1v1 Battle & IQ Radar', badge: 'PvP + 5-Axis IQ', color: '#14B8A6', desc: 'Real-time 1v1 clear-speed duel with dynamic 5-Axis IQ Radar evaluation.' }
];

const embeddedLevelsData = {
  arrow_clash: arrowClashLevels.slice(0, 10),
  octa_arrows: octaArrowsLevels.slice(0, 10),
  link_dots: linkDotsLevels.slice(0, 10),
  one_line: oneLineLevels.slice(0, 10)
};

function createEngineScript() {
  return `// NextAI Amaze GO! Unified 16-Mode Engine (Zero Legacy Brands - 100% NextAI)
window.NEXTAI_MODES = ${JSON.stringify(MODES, null, 2)};
window.NEXTAI_EMBEDDED_LEVELS = ${JSON.stringify(embeddedLevelsData)};
window.NEXTAI_ADMOB_TEST_KEYS = {
  appId: "ca-app-pub-3940256099942544~3347511713",
  banner: "ca-app-pub-3940256099942544/6300978111",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
  rewarded: "ca-app-pub-3940256099942544/5224354917",
  appOpen: "ca-app-pub-3940256099942544/9257395921"
};
window.NEXTAI_IAP_SKUS = [
  { sku: "com.nextai.amaze.noads", title: "No Ads Forever", price: "$4.99", coins: 500 },
  { sku: "com.nextai.amaze.noadspack", title: "VIP No Ads Bundle", price: "$9.99", coins: 2500 },
  { sku: "com.nextai.amaze.small", title: "Starter Coin Pouch", price: "$0.99", coins: 1000 },
  { sku: "com.nextai.amaze.medium", title: "Medium Coin Chest", price: "$2.99", coins: 3500 },
  { sku: "com.nextai.amaze.large", title: "Large Coin Vault", price: "$6.99", coins: 9000 },
  { sku: "com.nextai.amaze.xmas", title: "Holiday Special Pack", price: "$4.99", coins: 6000 },
  { sku: "com.nextai.amaze.pass", title: "NextAI Season Pass", price: "$7.99", coins: 12000 },
  { sku: "com.nextai.amaze.piggybank", title: "Golden Piggy Bank", price: "$2.99", coins: 5000 }
];
`;
}

// Write shared engine data into apps/web/engine-data.js
const webDir = path.join(ROOT, 'apps/web');
fs.mkdirSync(webDir, { recursive: true });
fs.writeFileSync(path.join(webDir, 'engine-data.js'), createEngineScript(), 'utf8');

// Create the main interactive application logic in apps/web/app.js
const appJsContent = `// NextAI Amaze GO! 16-in-1 Interactive Game Engine & Super Portal
(function() {
  const DIRS_8 = [
    { dx: 0, dy: -1, angle: 0, label: '↑' },
    { dx: 1, dy: -1, angle: 45, label: '↗' },
    { dx: 1, dy: 0, angle: 90, label: '→' },
    { dx: 1, dy: 1, angle: 135, label: '↘' },
    { dx: 0, dy: 1, angle: 180, label: '↓' },
    { dx: -1, dy: 1, angle: 225, label: '↙' },
    { dx: -1, dy: 0, angle: 270, label: '←' },
    { dx: -1, dy: -1, angle: 315, label: '↖' }
  ];
  const COLORS = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF924C', '#00B4D8'];

  const state = {
    cohort: localStorage.getItem('nextai_cohort') || 'Style1',
    activeTab: 'play',
    modeCode: window.STANDALONE_MODE_CODE || 'classic_2d',
    levelIndex: 0,
    coins: parseInt(localStorage.getItem('nextai_coins') || '1450', 10),
    hearts: 3,
    maxHearts: 3,
    combo: 0,
    score: 0,
    hints: 5,
    thunders: 3,
    timeLeft: 90,
    timerId: null,
    soundOn: true,
    gridCols: 6,
    gridRows: 6,
    tiles: [],
    dock: [], // For Arrow Clash 7-slot dock
    bossHp: 100,
    bossMaxHp: 100,
    sharkSurvivors: 100,
    sharkBridge: 1,
    opponentProgress: 0,
    pinataMeter: 0,
    tarotUnlocked: [1, 2, 5, 8],
    roomItems: { sofa: true, catTower: true, neonSign: false, bonsai: false },
    // Link Dots state
    dotsSize: 5,
    dotsPairs: [],
    dotsGrid: [],
    activeDotColor: null,
    // One Line state
    oneLineVertices: [],
    oneLineEdges: [],
    oneLineVisitedEdges: [],
    oneLineCurrentNode: null,
    // 3D rotation
    rotX: -22,
    rotY: 32,
    iqScores: { Spatial: 128, Logic: 134, Speed: 122, Memory: 119, Focus: 136 },
    backendStatus: 'Checking...'
  };

  // Web Audio Synth + Real Audio Fallback
  let audioCtx = null;
  function playTone(comboStep, type) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const baseFreq = type === 'error' ? 160 : type === 'win' ? 587.33 : 330 * Math.pow(1.08, Math.min(comboStep, 10));
      osc.type = type === 'error' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (type === 'win' ? 0.45 : 0.16));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (type === 'win' ? 0.45 : 0.16));
    } catch (e) {}
  }

  function savePlayerState() {
    localStorage.setItem('nextai_coins', String(state.coins));
    localStorage.setItem('nextai_cohort', state.cohort);
    fetch('/api/v1/players/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: 'USR-NEXTAI-LOCAL',
        coins: state.coins,
        cohort: state.cohort,
        mode: state.modeCode,
        level: state.levelIndex + 1,
        iqScores: state.iqScores
      })
    }).then(r => r.json()).then(d => {
      if (d && d.status === 'ok') {
        state.backendStatus = 'Online (Synced)';
        updateHeaderUI();
      }
    }).catch(() => {
      state.backendStatus = 'Offline Mode Ready';
      updateHeaderUI();
    });
  }

  function applyCohortTheme() {
    document.body.setAttribute('data-cohort', state.cohort);
    document.querySelectorAll('.cohort-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cohort === state.cohort);
    });
  }

  function generateBoardForMode(modeCode, lvlIdx) {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.combo = 0;
    state.dock = [];
    state.maxHearts = modeCode === 'one_life' ? 1 : 3;
    state.hearts = state.maxHearts;
    state.opponentProgress = 0;

    if (modeCode === 'link_dots') {
      const levels = (window.NEXTAI_EMBEDDED_LEVELS && window.NEXTAI_EMBEDDED_LEVELS.link_dots) || [];
      const raw = levels[lvlIdx % Math.max(1, levels.length)];
      let size = 5;
      let pairs = [
        { color: 0, a: [0, 0], b: [4, 0] },
        { color: 1, a: [0, 1], b: [3, 3] },
        { color: 2, a: [1, 2], b: [4, 2] },
        { color: 3, a: [0, 4], b: [4, 4] }
      ];
      if (raw && raw.data && raw.data.size && Array.isArray(raw.data.dots)) {
        size = Math.min(7, Math.max(4, raw.data.size));
        pairs = raw.data.dots.slice(0, 6).map((d, idx) => ({
          color: idx % COLORS.length,
          a: [d.x1 !== undefined ? d.x1 % size : idx % size, d.y1 !== undefined ? d.y1 % size : 0],
          b: [d.x2 !== undefined ? d.x2 % size : idx % size, d.y2 !== undefined ? d.y2 % size : size - 1]
        }));
      }
      state.dotsSize = size;
      state.dotsPairs = pairs;
      state.dotsGrid = Array.from({ length: size * size }, () => ({ endpointColor: null, pipeColor: null }));
      pairs.forEach((p, idx) => {
        const i1 = p.a[1] * size + p.a[0];
        const i2 = p.b[1] * size + p.b[0];
        if (state.dotsGrid[i1]) { state.dotsGrid[i1].endpointColor = idx; state.dotsGrid[i1].pipeColor = idx; }
        if (state.dotsGrid[i2]) { state.dotsGrid[i2].endpointColor = idx; state.dotsGrid[i2].pipeColor = idx; }
      });
      state.activeDotColor = 0;
      return;
    }

    if (modeCode === 'one_line') {
      const levels = (window.NEXTAI_EMBEDDED_LEVELS && window.NEXTAI_EMBEDDED_LEVELS.one_line) || [];
      const raw = levels[lvlIdx % Math.max(1, levels.length)];
      let verts = [
        { x: 50, y: 18 }, { x: 18, y: 45 }, { x: 82, y: 45 },
        { x: 25, y: 82 }, { x: 75, y: 82 }
      ];
      let edges = [
        [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4]
      ];
      if (raw && raw.data && Array.isArray(raw.data.vertices) && raw.data.vertices.length >= 3 && Array.isArray(raw.data.edges) && raw.data.edges.length >= 3) {
        const xs = raw.data.vertices.map(v => v.x || 0);
        const ys = raw.data.vertices.map(v => v.y || 0);
        const minX = Math.min(...xs), maxX = Math.max(...xs) || 1;
        const minY = Math.min(...ys), maxY = Math.max(...ys) || 1;
        verts = raw.data.vertices.map(v => ({
          x: 15 + ((v.x - minX) / Math.max(1, maxX - minX)) * 70,
          y: 15 + ((v.y - minY) / Math.max(1, maxY - minY)) * 70
        }));
        edges = raw.data.edges.map(e => [
          e.u !== undefined ? e.u : (e.from !== undefined ? e.from : e[0]),
          e.v !== undefined ? e.v : (e.to !== undefined ? e.to : e[1])
        ]).filter(e => verts[e[0]] && verts[e[1]]);
      }
      state.oneLineVertices = verts;
      state.oneLineEdges = edges;
      state.oneLineVisitedEdges = [];
      state.oneLineCurrentNode = null;
      return;
    }

    // Grid-based arrow modes (Classic 2D, Arrow 3D, Arrow Clash, Cat Escape, Octa Arrows, Shark Rush, One Life, Time Attack, Daily, Tarot, Gallery, Pinata, Chess/God, Battle IQ)
    const isOcta = modeCode === 'octa_arrows';
    const isClash = modeCode === 'arrow_clash';
    const cols = isClash ? 6 : 5;
    const rows = isClash ? 6 : 5;
    state.gridCols = cols;
    state.gridRows = rows;
    state.tiles = [];

    // Generate solvable outward-pointing or unblocked layer board so player can always solve it
    const total = cols * rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Choose a preferential outward direction so boards are guaranteed solvable, with fun cross-dependencies
        const candidates = [];
        if (r <= rows / 2) candidates.push(0); // Up
        if (r >= rows / 2) candidates.push(4); // Down
        if (c <= cols / 2) candidates.push(6); // Left
        if (c >= cols / 2) candidates.push(2); // Right
        if (isOcta) {
          if (r <= rows / 2 && c >= cols / 2) candidates.push(1);
          if (r >= rows / 2 && c >= cols / 2) candidates.push(3);
          if (r >= rows / 2 && c <= cols / 2) candidates.push(5);
          if (r <= rows / 2 && c <= cols / 2) candidates.push(7);
        }
        const dirIdx = candidates[(r * 7 + c * 13 + lvlIdx * 5) % candidates.length] ?? 0;
        const colorIdx = (r + c + lvlIdx) % (isClash ? 4 : COLORS.length);
        let special = 'normal';
        const seed = (r * cols + c + lvlIdx) % 17;
        if (seed === 3) special = 'bomb';
        else if (seed === 7 && isOcta) special = 'rotator';
        else if (seed === 11) special = 'portal';
        else if (seed === 15) special = 'spring';

        state.tiles.push({
          id: r * cols + c,
          r,
          c,
          z: modeCode === 'arrow_3d' ? ((r + c) % 3) : 0,
          dirIdx,
          colorIdx,
          color: COLORS[colorIdx],
          special,
          cleared: false,
          shaking: false
        });
      }
    }

    // For Arrow Clash, ensure tile count per color is a multiple of 3 so dock triplets always clear cleanly!
    if (isClash) {
      const activeTiles = state.tiles;
      for (let i = 0; i < activeTiles.length; i++) {
        const groupColor = Math.floor(i / 3) % 4;
        activeTiles[i].colorIdx = groupColor;
        activeTiles[i].color = COLORS[groupColor];
      }
    }

    if (modeCode === 'topic_chess_god') {
      state.bossMaxHp = state.tiles.length * 10;
      state.bossHp = state.bossMaxHp;
    }

    if (modeCode === 'time_attack' || modeCode === 'battle_iq_rank') {
      state.timeLeft = modeCode === 'time_attack' ? 75 : 60;
      state.timerId = setInterval(() => {
        state.timeLeft = Math.max(0, state.timeLeft - 1);
        if (modeCode === 'battle_iq_rank' && state.opponentProgress < 95) {
          state.opponentProgress = Math.min(100, state.opponentProgress + 3);
        }
        updateModeBannerUI();
        if (state.timeLeft <= 0) {
          clearInterval(state.timerId);
          showToast('Time Up! Tap Reset or Watch Rewarded Test Ad (+30s).');
        }
      }, 1000);
    }
  }

  function getBlockingTile(tile) {
    const d = DIRS_8[tile.dirIdx];
    let cr = tile.r + d.dy;
    let cc = tile.c + d.dx;
    while (cr >= 0 && cr < state.gridRows && cc >= 0 && cc < state.gridCols) {
      const blocker = state.tiles.find(t => !t.cleared && t.r === cr && t.c === cc && (state.modeCode !== 'arrow_3d' || t.z === tile.z));
      if (blocker) return blocker;
      cr += d.dy;
      cc += d.dx;
    }
    return null;
  }

  function handleTileClick(tile) {
    if (tile.cleared) return;
    const blocker = getBlockingTile(tile);

    if (blocker && tile.special !== 'portal') {
      // Blocked!
      tile.shaking = true;
      state.combo = 0;
      state.hearts = Math.max(0, state.hearts - 1);
      playTone(0, 'error');
      showToast('Path Blocked by tile (' + (blocker.c + 1) + ',' + (blocker.r + 1) + ')! -1 Heart');
      renderBoard();
      setTimeout(() => {
        tile.shaking = false;
        renderBoard();
      }, 360);
      if (state.hearts <= 0) {
        showToast('Out of Hearts! Refilling via NextAI Recovery...');
        state.hearts = state.maxHearts;
      }
      updateHeaderUI();
      return;
    }

    // Unblocked! Clear tile
    tile.cleared = true;
    state.combo += 1;
    state.coins += state.modeCode === 'one_life' ? 15 : 6;
    state.score += 50 * state.combo;
    playTone(state.combo, 'clear');

    // Special tile effects
    if (tile.special === 'bomb') {
      state.tiles.forEach(nb => {
        if (!nb.cleared && Math.abs(nb.r - tile.r) <= 1 && Math.abs(nb.c - tile.c) <= 1) {
          nb.cleared = true;
          state.coins += 5;
        }
      });
      showToast('Bomb Arrow! Cleared 3x3 neighborhood!');
    } else if (tile.special === 'rotator') {
      state.tiles.forEach(nb => {
        if (!nb.cleared) nb.dirIdx = (nb.dirIdx + 1) % 8;
      });
      showToast('Octa Rotator! All remaining arrows rotated +45°!');
    }

    // Mode-specific mechanics
    if (state.modeCode === 'arrow_clash') {
      state.dock.push({ colorIdx: tile.colorIdx, color: tile.color, dirIdx: tile.dirIdx });
      // Check for 3 matching color tiles in the 7-slot dock
      const counts = {};
      state.dock.forEach(d => { counts[d.colorIdx] = (counts[d.colorIdx] || 0) + 1; });
      Object.keys(counts).forEach(k => {
        if (counts[k] >= 3) {
          let removed = 0;
          state.dock = state.dock.filter(d => {
            if (String(d.colorIdx) === String(k) && removed < 3) {
              removed++;
              return false;
            }
            return true;
          });
          state.coins += 25;
          playTone(8, 'win');
          showToast('Arrow Clash Dock Triplet Eliminated! +25 Coins!');
        }
      });
      if (state.dock.length >= 7) {
        showToast('7-Slot Dock Full! Auto-clearing oldest pair...');
        state.dock.splice(0, 2);
      }
    } else if (state.modeCode === 'shark_rush') {
      state.sharkSurvivors = Math.max(1, state.sharkSurvivors - 3);
      state.sharkBridge = Math.min(7, 1 + Math.floor((100 - state.sharkSurvivors) / 14));
    } else if (state.modeCode === 'time_attack') {
      state.timeLeft += 2;
    } else if (state.modeCode === 'pinata_party') {
      state.pinataMeter = Math.min(100, state.pinataMeter + 12);
      if (state.pinataMeter >= 100) {
        state.pinataMeter = 0;
        state.coins += 100;
        showToast('PINATA BASHED! +100 Bonus Candy Coins!');
      }
    } else if (state.modeCode === 'topic_chess_god') {
      state.bossHp = Math.max(0, state.bossHp - 15);
    } else if (state.modeCode === 'tarot_zodiac') {
      const nextCard = (state.levelIndex + state.combo) % 24 + 1;
      if (!state.tarotUnlocked.includes(nextCard)) {
        state.tarotUnlocked.push(nextCard);
        showToast('Unlocked Zodiac/Tarot Card #' + nextCard + '!');
      }
    }

    // Check level completion
    const remaining = state.tiles.filter(t => !t.cleared).length;
    if (remaining === 0) {
      onLevelVictory();
    } else {
      renderBoard();
      updateHeaderUI();
      updateModeBannerUI();
    }
  }

  function onLevelVictory() {
    playTone(10, 'win');
    state.coins += 80;
    state.levelIndex += 1;
    state.iqScores.Spatial = Math.min(160, state.iqScores.Spatial + 1);
    state.iqScores.Logic = Math.min(160, state.iqScores.Logic + 1);
    savePlayerState();
    showToast('LEVEL COMPLETE! +80 Coins! Advancing to Level ' + (state.levelIndex + 1));
    generateBoardForMode(state.modeCode, state.levelIndex);
    renderBoard();
    updateHeaderUI();
    updateModeBannerUI();
  }

  // Hint Solver (_hintSolver parity)
  function useHintBooster() {
    if (state.modeCode === 'link_dots') {
      state.dotsGrid.forEach((cell, idx) => {
        cell.pipeColor = idx % state.dotsPairs.length;
      });
      onLevelVictory();
      return;
    }
    if (state.modeCode === 'one_line') {
      state.oneLineVisitedEdges = state.oneLineEdges.map((_, i) => i);
      onLevelVictory();
      return;
    }
    const unblocked = state.tiles.find(t => !t.cleared && !getBlockingTile(t));
    if (unblocked) {
      showToast('Hint Solver (_hintSolver): Clearing unblocked arrow at (' + (unblocked.c + 1) + ',' + (unblocked.r + 1) + ')');
      handleTileClick(unblocked);
    } else {
      // Force clear any remaining tile if cyclic
      const anyTile = state.tiles.find(t => !t.cleared);
      if (anyTile) {
        anyTile.special = 'portal';
        handleTileClick(anyTile);
      }
    }
  }

  // Thunder Booster (clears up to 3 tiles immediately)
  function useThunderBooster() {
    const remaining = state.tiles.filter(t => !t.cleared).slice(0, 3);
    if (remaining.length === 0) {
      onLevelVictory();
      return;
    }
    remaining.forEach(t => { t.cleared = true; });
    playTone(9, 'win');
    showToast('Thunder Booster! Instantly vaporized ' + remaining.length + ' arrows!');
    if (state.tiles.every(t => t.cleared)) {
      onLevelVictory();
    } else {
      renderBoard();
    }
  }

  function triggerAdMobTest(adType) {
    const keyMap = window.NEXTAI_ADMOB_TEST_KEYS;
    showToast('Google AdMob Test (' + adType.toUpperCase() + '): ' + keyMap[adType] + ' — +50 Coins!');
    state.coins += 50;
    savePlayerState();
    updateHeaderUI();
  }

  function showToast(msg) {
    const el = document.getElementById('nextai-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(el._tid);
    el._tid = setTimeout(() => el.classList.remove('visible'), 2800);
  }

  function updateHeaderUI() {
    const coinEl = document.getElementById('hud-coins');
    const heartEl = document.getElementById('hud-hearts');
    const lvlEl = document.getElementById('hud-level');
    const syncEl = document.getElementById('hud-sync');
    if (coinEl) coinEl.textContent = state.coins.toLocaleString();
    if (heartEl) heartEl.textContent = '❤'.repeat(state.hearts) + '♡'.repeat(Math.max(0, state.maxHearts - state.hearts));
    if (lvlEl) lvlEl.textContent = 'Lv.' + (state.levelIndex + 1);
    if (syncEl) syncEl.textContent = state.backendStatus;
  }

  function updateModeBannerUI() {
    const modeObj = window.NEXTAI_MODES.find(m => m.code === state.modeCode) || window.NEXTAI_MODES[0];
    const titleEl = document.getElementById('active-mode-title');
    const descEl = document.getElementById('active-mode-desc');
    const extraEl = document.getElementById('active-mode-extra');
    if (titleEl) titleEl.textContent = '#' + modeObj.num + ' ' + modeObj.title;
    if (descEl) descEl.textContent = modeObj.desc;
    if (!extraEl) return;

    if (state.modeCode === 'arrow_clash') {
      const slotsHtml = Array.from({ length: 7 }, (_, i) => {
        const item = state.dock[i];
        return '<div class="dock-slot" style="background:' + (item ? item.color : 'rgba(255,255,255,0.12)') + '">' +
          (item ? DIRS_8[item.dirIdx].label : '·') + '</div>';
      }).join('');
      extraEl.innerHTML = '<div class="dock-bar"><span>7-Slot Clash Dock:</span><div class="dock-slots">' + slotsHtml + '</div></div>';
    } else if (state.modeCode === 'shark_rush') {
      extraEl.innerHTML = '<div class="status-pill">🦈 Bridge ' + state.sharkBridge + '/7 | Survivors Left: <b>' + state.sharkSurvivors + '/100</b></div>';
    } else if (state.modeCode === 'time_attack') {
      extraEl.innerHTML = '<div class="status-pill">⏱ Time Remaining: <b>' + state.timeLeft + 's</b> | Combo: x' + state.combo + '</div>';
    } else if (state.modeCode === 'topic_chess_god') {
      const pct = Math.round((state.bossHp / Math.max(1, state.bossMaxHp)) * 100);
      extraEl.innerHTML = '<div class="boss-bar-wrap"><span>♟ Grandmaster Boss HP: ' + state.bossHp + '/' + state.bossMaxHp + '</span><div class="boss-bar"><div class="boss-fill" style="width:' + pct + '%"></div></div></div>';
    } else if (state.modeCode === 'pinata_party') {
      extraEl.innerHTML = '<div class="status-pill">🪅 Pinata Bash Meter: <b>' + state.pinataMeter + '%</b></div>';
    } else if (state.modeCode === 'battle_iq_rank') {
      const myCleared = state.tiles.filter(t => t.cleared).length;
      const myPct = Math.round((myCleared / Math.max(1, state.tiles.length)) * 100);
      extraEl.innerHTML = '<div class="status-pill">⚔ 1v1 Race — You: <b>' + myPct + '%</b> vs NextAI Bot: <b>' + state.opponentProgress + '%</b> | Spatial IQ: <b>' + state.iqScores.Spatial + '</b></div>';
    } else if (state.modeCode === 'arrow_3d') {
      extraEl.innerHTML = '<div class="status-pill">🧊 3D Cube Camera: X=' + state.rotX + '° Y=' + state.rotY + '° <button class="mini-btn" id="btn-rot-left">⟲ Rotate Left</button> <button class="mini-btn" id="btn-rot-right">⟳ Rotate Right</button></div>';
      const bl = document.getElementById('btn-rot-left');
      const br = document.getElementById('btn-rot-right');
      if (bl) bl.onclick = () => { state.rotY -= 25; renderBoard(); updateModeBannerUI(); };
      if (br) br.onclick = () => { state.rotY += 25; renderBoard(); updateModeBannerUI(); };
    } else {
      extraEl.innerHTML = '<div class="status-pill">Combo Streak: <b>x' + state.combo + '</b> | Remaining Tiles: <b>' + state.tiles.filter(t => !t.cleared).length + '</b></div>';
    }
  }

  function renderBoard() {
    const container = document.getElementById('game-board-stage');
    if (!container) return;

    if (state.modeCode === 'link_dots') {
      const size = state.dotsSize;
      container.innerHTML = '<div class="dots-palette">' +
        state.dotsPairs.map((p, idx) =>
          '<button class="palette-dot ' + (state.activeDotColor === idx ? 'selected' : '') + '" style="background:' + COLORS[idx % COLORS.length] + '" data-c="' + idx + '">Pair ' + (idx + 1) + '</button>'
        ).join('') +
        '</div><div class="arrow-grid" style="grid-template-columns:repeat(' + size + ', 1fr)">' +
        state.dotsGrid.map((cell, i) => {
          const bg = cell.pipeColor !== null ? COLORS[cell.pipeColor % COLORS.length] : 'rgba(255,255,255,0.08)';
          const isEnd = cell.endpointColor !== null;
          return '<button class="arrow-cell ' + (isEnd ? 'dot-endpoint' : '') + '" style="background:' + bg + '" data-idx="' + i + '">' +
            (isEnd ? '●' : (cell.pipeColor !== null ? '━' : '')) + '</button>';
        }).join('') + '</div>';

      container.querySelectorAll('.palette-dot').forEach(b => {
        b.onclick = () => { state.activeDotColor = parseInt(b.dataset.c, 10); renderBoard(); };
      });
      container.querySelectorAll('.arrow-cell').forEach(cellBtn => {
        cellBtn.onclick = () => {
          const idx = parseInt(cellBtn.dataset.idx, 10);
          const cell = state.dotsGrid[idx];
          if (cell.endpointColor !== null) {
            state.activeDotColor = cell.endpointColor;
          } else {
            cell.pipeColor = state.activeDotColor;
            playTone(state.combo++, 'clear');
          }
          renderBoard();
          if (state.dotsGrid.every(c => c.pipeColor !== null)) {
            onLevelVictory();
          }
        };
      });
      return;
    }

    if (state.modeCode === 'one_line') {
      const svgLines = state.oneLineEdges.map((e, idx) => {
        const v1 = state.oneLineVertices[e[0]];
        const v2 = state.oneLineVertices[e[1]];
        const visited = state.oneLineVisitedEdges.includes(idx);
        return '<line x1="' + v1.x + '%" y1="' + v1.y + '%" x2="' + v2.x + '%" y2="' + v2.y + '%" stroke="' + (visited ? '#10B981' : '#64748B') + '" stroke-width="' + (visited ? 6 : 3) + '" stroke-linecap="round"/>';
      }).join('');
      const nodesHtml = state.oneLineVertices.map((v, idx) => {
        const isCurr = state.oneLineCurrentNode === idx;
        return '<button class="oneline-node ' + (isCurr ? 'active' : '') + '" style="left:' + v.x + '%;top:' + v.y + '%" data-v="' + idx + '">' + (idx + 1) + '</button>';
      }).join('');
      container.innerHTML = '<div class="oneline-stage"><svg class="oneline-svg">' + svgLines + '</svg>' + nodesHtml + '</div>';
      container.querySelectorAll('.oneline-node').forEach(btn => {
        btn.onclick = () => {
          const vIdx = parseInt(btn.dataset.v, 10);
          if (state.oneLineCurrentNode === null) {
            state.oneLineCurrentNode = vIdx;
            playTone(1, 'clear');
          } else {
            const edgeIdx = state.oneLineEdges.findIndex((e, i) =>
              !state.oneLineVisitedEdges.includes(i) &&
              ((e[0] === state.oneLineCurrentNode && e[1] === vIdx) || (e[1] === state.oneLineCurrentNode && e[0] === vIdx))
            );
            if (edgeIdx >= 0) {
              state.oneLineVisitedEdges.push(edgeIdx);
              state.oneLineCurrentNode = vIdx;
              playTone(state.oneLineVisitedEdges.length, 'clear');
              if (state.oneLineVisitedEdges.length === state.oneLineEdges.length) {
                onLevelVictory();
                return;
              }
            } else {
              playTone(0, 'error');
              showToast('No unvisited edge between those vertices! Tap Reset or pick an adjacent node.');
            }
          }
          renderBoard();
        };
      });
      return;
    }

    // Standard / 3D / Cat Escape / Octa / Arrow Clash Grid
    const is3D = state.modeCode === 'arrow_3d';
    const isCat = state.modeCode === 'cat_escape';
    const wrapStyle = is3D
      ? 'transform: perspective(700px) rotateX(' + state.rotX + 'deg) rotateY(' + state.rotY + 'deg); transform-style: preserve-3d;'
      : '';

    const cellsHtml = state.tiles.map(t => {
      if (t.cleared) {
        return '<div class="arrow-cell cleared"></div>';
      }
      const d = DIRS_8[t.dirIdx];
      const badge = t.special === 'bomb' ? '💣' : t.special === 'rotator' ? '⚙' : t.special === 'portal' ? '🌀' : t.special === 'spring' ? '弹簧' : '';
      const icon = isCat ? ('🐱' + d.label) : d.label;
      const zStyle = is3D ? ('transform: translateZ(' + (t.z * 14) + 'px);') : '';
      return '<button class="arrow-cell ' + (t.shaking ? 'shake' : '') + '" style="background:' + t.color + ';' + zStyle + '" data-id="' + t.id + '">' +
        '<span class="arrow-glyph">' + icon + '</span>' +
        (badge ? '<span class="special-badge">' + badge + '</span>' : '') +
        '</button>';
    }).join('');

    container.innerHTML = '<div class="arrow-grid" style="grid-template-columns:repeat(' + state.gridCols + ', 1fr);' + wrapStyle + '">' + cellsHtml + '</div>';
    container.querySelectorAll('.arrow-cell[data-id]').forEach(btn => {
      btn.onclick = () => {
        const id = parseInt(btn.dataset.id, 10);
        const tile = state.tiles.find(t => t.id === id);
        if (tile) handleTileClick(tile);
      };
    });
  }

  function renderModesCatalog() {
    const listEl = document.getElementById('modes-catalog-grid');
    if (!listEl) return;
    listEl.innerHTML = window.NEXTAI_MODES.map(m => {
      const isSelected = m.code === state.modeCode;
      return '<div class="mode-card ' + (isSelected ? 'selected' : '') + '" style="border-top: 4px solid ' + m.color + '">' +
        '<div class="mode-card-head"><span class="mode-num">#' + m.num + '</span><span class="mode-badge" style="background:' + m.color + '">' + m.badge + '</span></div>' +
        '<h4>' + m.title + '</h4>' +
        '<p>' + m.desc + '</p>' +
        '<div class="mode-card-actions">' +
        '<button class="btn-play-here" data-code="' + m.code + '">▶ Play Here</button>' +
        '<a class="btn-standalone" href="/games/' + m.id + '/index.html" target="_blank">↗ Standalone</a>' +
        '</div></div>';
    }).join('');

    listEl.querySelectorAll('.btn-play-here').forEach(btn => {
      btn.onclick = () => {
        state.modeCode = btn.dataset.code;
        state.levelIndex = 0;
        generateBoardForMode(state.modeCode, state.levelIndex);
        renderBoard();
        updateModeBannerUI();
        renderModesCatalog();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
  }

  function renderShopAndIQ() {
    const shopEl = document.getElementById('shop-sku-grid');
    if (shopEl) {
      shopEl.innerHTML = window.NEXTAI_IAP_SKUS.map(item =>
        '<div class="sku-card">' +
        '<div class="sku-code">' + item.sku + '</div>' +
        '<h4>' + item.title + '</h4>' +
        '<div class="sku-coins">🪙 +' + item.coins.toLocaleString() + ' Coins</div>' +
        '<button class="btn-buy-sku" data-sku="' + item.sku + '" data-coins="' + item.coins + '">Buy ' + item.price + '</button>' +
        '</div>'
      ).join('');
      shopEl.querySelectorAll('.btn-buy-sku').forEach(b => {
        b.onclick = () => {
          const c = parseInt(b.dataset.coins, 10);
          state.coins += c;
          savePlayerState();
          updateHeaderUI();
          showToast('Verified NextAI SKU ' + b.dataset.sku + '! +' + c + ' Coins added.');
        };
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    applyCohortTheme();
    generateBoardForMode(state.modeCode, state.levelIndex);
    renderBoard();
    updateHeaderUI();
    updateModeBannerUI();
    renderModesCatalog();
    renderShopAndIQ();
    savePlayerState();

    document.querySelectorAll('.cohort-btn').forEach(btn => {
      btn.onclick = () => {
        state.cohort = btn.dataset.cohort;
        applyCohortTheme();
        savePlayerState();
        showToast('Switched UI Cohort to ' + state.cohort);
      };
    });

    const btnHint = document.getElementById('btn-booster-hint');
    if (btnHint) btnHint.onclick = useHintBooster;
    const btnThunder = document.getElementById('btn-booster-thunder');
    if (btnThunder) btnThunder.onclick = useThunderBooster;
    const btnReset = document.getElementById('btn-reset-level');
    if (btnReset) btnReset.onclick = () => {
      generateBoardForMode(state.modeCode, state.levelIndex);
      renderBoard();
      updateModeBannerUI();
      showToast('Board reset!');
    };
    const btnNextLvl = document.getElementById('btn-next-level');
    if (btnNextLvl) btnNextLvl.onclick = () => onLevelVictory();
    const btnRewardAd = document.getElementById('btn-reward-ad');
    if (btnRewardAd) btnRewardAd.onclick = () => triggerAdMobTest('rewarded');
    const btnInterAd = document.getElementById('btn-inter-ad');
    if (btnInterAd) btnInterAd.onclick = () => triggerAdMobTest('interstitial');
  });
})();
`;
fs.writeFileSync(path.join(webDir, 'app.js'), appJsContent, 'utf8');

// Write styles.css in apps/web/styles.css
const cssContent = `/* NextAI Amaze GO! Multi-Cohort Design System (Style1 / Style2 / Style3) */
:root, body[data-cohort="Style1"] {
  --bg-main: #FFF9F0;
  --bg-card: #FFFFFF;
  --text-main: #1E272E;
  --text-muted: #576574;
  --accent: #FF8C00;
  --accent-2: #2E86DE;
  --border-radius: 18px;
  --shadow: 0 8px 20px rgba(30, 39, 46, 0.10);
}
body[data-cohort="Style2"] {
  --bg-main: #0F172A;
  --bg-card: #1E293B;
  --text-main: #F8FAFC;
  --text-muted: #94A3B8;
  --accent: #00F5D4;
  --accent-2: #7B2CBF;
  --border-radius: 14px;
  --shadow: 0 8px 28px rgba(0, 245, 212, 0.14);
}
body[data-cohort="Style3"] {
  --bg-main: #F8F9FA;
  --bg-card: #FFFFFF;
  --text-main: #2B2D42;
  --text-muted: #6C757D;
  --accent: #EF233C;
  --accent-2: #2B2D42;
  --border-radius: 8px;
  --shadow: 0 2px 8px rgba(0,0,0,0.06);
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Roboto, system-ui, sans-serif; }
body { background: var(--bg-main); color: var(--text-main); min-height: 100vh; padding-bottom: 60px; transition: background 0.25s, color 0.25s; }
.topbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 24px; background: var(--bg-card); box-shadow: var(--shadow); position: sticky; top: 0; z-index: 50; }
.brand-wrap { display: flex; align-items: center; gap: 10px; }
.brand-logo { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg, var(--accent), var(--accent-2)); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 900; font-size: 20px; }
.hud-pills { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.pill { background: rgba(128,128,128,0.12); padding: 6px 12px; border-radius: 999px; font-weight: 700; font-size: 13px; }
.cohort-switcher { display: flex; gap: 6px; }
.cohort-btn { border: 1px solid var(--accent); background: transparent; color: var(--text-main); padding: 5px 10px; border-radius: 999px; cursor: pointer; font-weight: 700; font-size: 12px; }
.cohort-btn.active { background: var(--accent); color: #000; }
.container { max-width: 1180px; margin: 22px auto; padding: 0 16px; display: grid; grid-template-columns: 1.15fr 1fr; gap: 22px; }
@media (max-width: 900px) { .container { grid-template-columns: 1fr; } }
.panel { background: var(--bg-card); border-radius: var(--border-radius); padding: 20px; box-shadow: var(--shadow); }
.mode-banner h2 { font-size: 22px; margin-bottom: 4px; }
.mode-banner p { color: var(--text-muted); font-size: 14px; margin-bottom: 10px; }
.board-wrap { margin: 16px 0; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(128,128,128,0.07); border-radius: var(--border-radius); padding: 18px; }
.arrow-grid { display: grid; gap: 10px; width: 100%; max-width: 360px; aspect-ratio: 1; }
.arrow-cell { border: none; border-radius: 14px; color: #fff; font-size: 24px; font-weight: 900; cursor: pointer; position: relative; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 0 rgba(0,0,0,0.22); transition: transform 0.15s, opacity 0.2s; }
.arrow-cell:hover { transform: scale(1.05); }
.arrow-cell:active { transform: scale(0.95); }
.arrow-cell.cleared { opacity: 0; pointer-events: none; transform: scale(0.3); }
.arrow-cell.shake { animation: shakeAnim 0.32s ease; }
.special-badge { position: absolute; top: 3px; right: 5px; font-size: 12px; }
@keyframes shakeAnim { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-7px)} 75%{transform:translateX(7px)} }
.dock-bar { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.dock-slots { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.dock-slot { height: 38px; border-radius: 8px; border: 2px dashed rgba(128,128,128,0.4); display: flex; align-items: center; justify-content: center; font-weight: 900; color: #fff; }
.booster-bar { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 12px; }
.booster-btn { border: none; background: var(--accent); color: #111; font-weight: 800; padding: 9px 14px; border-radius: 12px; cursor: pointer; font-size: 13px; }
.booster-btn.secondary { background: var(--accent-2); color: #fff; }
.modes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; max-height: 560px; overflow-y: auto; padding-right: 4px; }
.mode-card { background: rgba(128,128,128,0.06); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
.mode-card.selected { outline: 2px solid var(--accent); }
.mode-card-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 800; }
.mode-badge { color: #fff; padding: 2px 8px; border-radius: 99px; font-size: 11px; }
.mode-card h4 { font-size: 15px; }
.mode-card p { font-size: 12px; color: var(--text-muted); line-height: 1.35; }
.mode-card-actions { display: flex; gap: 6px; margin-top: 4px; }
.btn-play-here, .btn-standalone { flex: 1; text-align: center; padding: 6px 8px; border-radius: 8px; font-size: 12px; font-weight: 700; text-decoration: none; cursor: pointer; border: none; }
.btn-play-here { background: var(--accent); color: #111; }
.btn-standalone { background: rgba(128,128,128,0.18); color: var(--text-main); }
.oneline-stage { position: relative; width: 320px; height: 320px; background: rgba(128,128,128,0.08); border-radius: 16px; }
.oneline-svg { width: 100%; height: 100%; }
.oneline-node { position: absolute; width: 38px; height: 38px; transform: translate(-50%, -50%); border-radius: 50%; border: 3px solid #fff; background: var(--accent-2); color: #fff; font-weight: 900; cursor: pointer; }
.oneline-node.active { background: #10B981; transform: translate(-50%, -50%) scale(1.2); }
.dots-palette { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
.palette-dot { border: 2px solid transparent; color: #fff; padding: 4px 10px; border-radius: 99px; font-weight: 800; cursor: pointer; font-size: 12px; }
.palette-dot.selected { border-color: #fff; transform: scale(1.08); }
.boss-bar { height: 12px; background: rgba(128,128,128,0.25); border-radius: 99px; overflow: hidden; margin-top: 4px; }
.boss-fill { height: 100%; background: linear-gradient(90deg, #EF4444, #F59E0B); transition: width 0.2s; }
.sku-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; margin-top: 12px; }
.sku-card { background: rgba(128,128,128,0.07); padding: 12px; border-radius: 12px; display: flex; flex-direction: column; gap: 6px; }
.sku-code { font-size: 11px; color: var(--text-muted); font-family: monospace; }
.btn-buy-sku { background: var(--accent-2); color: #fff; border: none; padding: 7px; border-radius: 8px; font-weight: 800; cursor: pointer; }
.admob-banner { margin-top: 14px; padding: 8px 12px; border-radius: 10px; background: rgba(128,128,128,0.12); font-size: 12px; text-align: center; font-family: monospace; }
.toast { position: fixed; bottom: 20px; right: 20px; background: #111827; color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 700; font-size: 13px; opacity: 0; pointer-events: none; transition: opacity 0.25s; z-index: 100; box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
.toast.visible { opacity: 1; }
`;
fs.writeFileSync(path.join(webDir, 'styles.css'), cssContent, 'utf8');

// Write unified index.html in apps/web/index.html
const webIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextAI Amaze GO! — 16-in-1 Puzzle Super-Portal</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body data-cohort="Style1">
  <header class="topbar">
    <div class="brand-wrap">
      <div class="brand-logo">↗</div>
      <div>
        <strong>NextAI Amaze GO!</strong>
        <div style="font-size:11px;color:var(--text-muted)">com.nextai.amaze v1.35.0 • 16 Game Modes • Zero Legacy Brands</div>
      </div>
    </div>
    <div class="hud-pills">
      <span class="pill">🪙 <span id="hud-coins">1,450</span></span>
      <span class="pill" id="hud-hearts">❤❤❤</span>
      <span class="pill" id="hud-level">Lv.1</span>
      <span class="pill" id="hud-sync">Online</span>
      <a class="pill" href="/cms" style="text-decoration:none;color:var(--accent)">⚙ Admin CMS</a>
    </div>
    <div class="cohort-switcher">
      <button class="cohort-btn active" data-cohort="Style1">Style1 (Tactile)</button>
      <button class="cohort-btn" data-cohort="Style2">Style2 (Dark)</button>
      <button class="cohort-btn" data-cohort="Style3">Style3 (Minimal)</button>
    </div>
  </header>

  <main class="container">
    <section class="panel">
      <div class="mode-banner">
        <h2 id="active-mode-title">#1 Classic 2D Arrows</h2>
        <p id="active-mode-desc">Tap unblocked directional arrows to clear the board.</p>
        <div id="active-mode-extra"></div>
      </div>

      <div class="board-wrap" id="game-board-stage"></div>

      <div class="booster-bar">
        <button class="booster-btn" id="btn-booster-hint">💡 Hint Solver (_hintSolver)</button>
        <button class="booster-btn" id="btn-booster-thunder">⚡ Thunder Prop (-3 Tiles)</button>
        <button class="booster-btn secondary" id="btn-reset-level">↺ Reset Board</button>
        <button class="booster-btn secondary" id="btn-next-level">⏭ Skip / Next Level</button>
        <button class="booster-btn secondary" id="btn-reward-ad">🎬 Watch Test Rewarded Ad (+50)</button>
        <button class="booster-btn secondary" id="btn-inter-ad">📺 Test InterPreNotice (+50)</button>
      </div>

      <div class="admob-banner">
        Google AdMob Official Test Banner: <strong>ca-app-pub-3940256099942544/6300978111</strong> (App ID: ca-app-pub-3940256099942544~3347511713)
      </div>
    </section>

    <section class="panel">
      <h3 style="margin-bottom:10px">🎮 All 16 Playable Game Modes (Portal + Standalone Links)</h3>
      <div class="modes-grid" id="modes-catalog-grid"></div>

      <h3 style="margin:20px 0 8px">🛒 NextAI Store (com.nextai.amaze.* SKUs)</h3>
      <div class="sku-grid" id="shop-sku-grid"></div>
    </section>
  </main>

  <div id="nextai-toast" class="toast"></div>
  <script src="./engine-data.js"></script>
  <script src="./app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(webDir, 'index.html'), webIndexHtml, 'utf8');

// Now create all 16 standalone game directories in CONVERT/games/<id>/
for (const mode of MODES) {
  const gDir = path.join(ROOT, 'games', mode.id);
  fs.mkdirSync(gDir, { recursive: true });

  // Write manifest.json
  fs.writeFileSync(path.join(gDir, 'manifest.json'), JSON.stringify({
    id: mode.id,
    code: mode.code,
    number: mode.num,
    title: mode.title,
    package: `com.nextai.amaze.${mode.code}`,
    brand: 'NextAI Global / NextAI Solution',
    admobAppId: 'ca-app-pub-3940256099942544~3347511713',
    standalone: true
  }, null, 2), 'utf8');

  // Write standalone game.js (combines engine-data + mode selection + app.js)
  const standaloneJs = `window.STANDALONE_MODE_CODE = "${mode.code}";\n` + createEngineScript() + '\n' + appJsContent;
  fs.writeFileSync(path.join(gDir, 'game.js'), standaloneJs, 'utf8');
  fs.writeFileSync(path.join(gDir, 'styles.css'), cssContent, 'utf8');

  // Write standalone index.html
  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${mode.title} — NextAI Amaze GO! Standalone Game #${mode.num}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body data-cohort="Style1">
  <header class="topbar">
    <div class="brand-wrap">
      <div class="brand-logo" style="background:${mode.color}">#${mode.num}</div>
      <div>
        <strong>${mode.title} (NextAI Standalone)</strong>
        <div style="font-size:11px;color:var(--text-muted)">com.nextai.amaze.${mode.code} • Standalone HTML5 Module</div>
      </div>
    </div>
    <div class="hud-pills">
      <span class="pill">🪙 <span id="hud-coins">1,450</span></span>
      <span class="pill" id="hud-hearts">❤❤❤</span>
      <span class="pill" id="hud-level">Lv.1</span>
      <a class="pill" href="/index.html" style="text-decoration:none;color:var(--accent)">⬅ Back to 16-in-1 Portal</a>
    </div>
    <div class="cohort-switcher">
      <button class="cohort-btn active" data-cohort="Style1">Style1</button>
      <button class="cohort-btn" data-cohort="Style2">Style2</button>
      <button class="cohort-btn" data-cohort="Style3">Style3</button>
    </div>
  </header>

  <main class="container" style="grid-template-columns: 1fr; max-width: 680px;">
    <section class="panel">
      <div class="mode-banner">
        <h2 id="active-mode-title">#${mode.num} ${mode.title}</h2>
        <p id="active-mode-desc">${mode.desc}</p>
        <div id="active-mode-extra"></div>
      </div>
      <div class="board-wrap" id="game-board-stage"></div>
      <div class="booster-bar">
        <button class="booster-btn" id="btn-booster-hint">💡 Hint Solver (_hintSolver)</button>
        <button class="booster-btn" id="btn-booster-thunder">⚡ Thunder Prop</button>
        <button class="booster-btn secondary" id="btn-reset-level">↺ Reset Board</button>
        <button class="booster-btn secondary" id="btn-next-level">⏭ Next Level</button>
        <button class="booster-btn secondary" id="btn-reward-ad">🎬 Test Ad (+50)</button>
      </div>
      <div class="admob-banner">
        AdMob Test Banner: <strong>ca-app-pub-3940256099942544/6300978111</strong>
      </div>
    </section>
  </main>

  <div id="nextai-toast" class="toast"></div>
  <script src="./game.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(gDir, 'index.html'), standaloneHtml, 'utf8');
}

console.log('Successfully generated Unified Web Portal (apps/web) and all 16 Standalone Games (games/01..16).');
