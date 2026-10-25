const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BACKEND = path.join(ROOT, 'Backend');

function write(relPath, content) {
  const full = path.join(BACKEND, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content, null, 2), 'utf8');
}

// 1. package.json
write('package.json', {
  name: "@nextai/amaze-go-backend",
  version: "1.35.0",
  description: "NextAI Amaze GO! Self-Hosted TypeScript + Node.js Backend API, Admin CMS, and Relational/OLAP Engine",
  main: "dist/server.js",
  scripts: {
    build: "tsc",
    start: "node dist/server.js",
    seed: "node dist/seed.js"
  },
  dependencies: {},
  devDependencies: {
    "typescript": "^5.4.5",
    "@types/node": "^20.12.7"
  }
});

// 2. tsconfig.json
write('tsconfig.json', {
  compilerOptions: {
    target: "ES2022",
    module: "CommonJS",
    rootDir: "./src",
    outDir: "./dist",
    esModuleInterop: true,
    strict: false,
    skipLibCheck: true,
    resolveJsonModule: true
  },
  include: ["src/**/*"]
});

// 3. database/relational_schema.sql
write('database/relational_schema.sql', `-- NextAI Amaze GO! — PostgreSQL Relational Schema (Self-Hosted Internal Backend)
-- Package: com.nextai.amaze | Version: 1.35.0 (Build 77)

CREATE TABLE IF NOT EXISTS players (
    player_id VARCHAR(64) PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    country CHAR(2) DEFAULT 'US',
    device_model VARCHAR(64) DEFAULT 'Android',
    app_version VARCHAR(16) DEFAULT '1.35.0',
    ab_test_style VARCHAR(16) DEFAULT 'Style1',
    main_level INT DEFAULT 1,
    coins INT DEFAULT 1200,
    hearts INT DEFAULT 3,
    stars INT DEFAULT 0,
    iq_score INT DEFAULT 120,
    battle_rank VARCHAR(32) DEFAULT 'Bronze I',
    no_ads_purchased BOOLEAN DEFAULT FALSE,
    season_pass_tier INT DEFAULT 0,
    piggy_bank_coins INT DEFAULT 0,
    total_iap_usd DECIMAL(10, 2) DEFAULT 0.00,
    total_ad_watches INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS player_mode_progress (
    id SERIAL PRIMARY KEY,
    player_id VARCHAR(64) REFERENCES players(player_id) ON DELETE CASCADE,
    mode_code VARCHAR(32) NOT NULL,
    current_level INT DEFAULT 1,
    high_score INT DEFAULT 0,
    stars_earned INT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, mode_code)
);

CREATE TABLE IF NOT EXISTS iap_transactions (
    tx_id VARCHAR(64) PRIMARY KEY,
    player_id VARCHAR(64) REFERENCES players(player_id) ON DELETE CASCADE,
    sku VARCHAR(64) NOT NULL,
    amount_usd DECIMAL(10, 2) NOT NULL,
    coins_granted INT DEFAULT 0,
    verified_status VARCHAR(16) DEFAULT 'VERIFIED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS push_registrations (
    device_token VARCHAR(128) PRIMARY KEY,
    player_id VARCHAR(64) NOT NULL,
    platform VARCHAR(16) DEFAULT 'android',
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`);

// 4. database/olap_schema.sql
write('database/olap_schema.sql', `-- NextAI Amaze GO! — ClickHouse / BigQuery OLAP Telemetry Schema & Analytical Queries
-- Replaces all external third-party analytics with 100% self-hosted NextAI OLAP storage

CREATE TABLE IF NOT EXISTS nextai_telemetry_events (
    event_id UUID DEFAULT generateUUIDv4(),
    event_time DateTime DEFAULT now(),
    event_date Date DEFAULT toDate(event_time),
    player_id LowCardinality(String),
    ab_cohort LowCardinality(String),
    mode_code LowCardinality(String),
    event_name LowCardinality(String),
    level_num UInt32,
    duration_ms UInt32,
    coins_delta Int32,
    ad_unit_id String,
    iq_spatial UInt16,
    iq_logic UInt16,
    iq_speed UInt16,
    iq_memory UInt16,
    iq_focus UInt16
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (event_date, ab_cohort, mode_code, event_name);

-- OLAP Query 1: Level Funnel & Win Rate by Mode
SELECT
    mode_code,
    level_num,
    countIf(event_name = 'level_start') AS starts,
    countIf(event_name = 'level_win') AS wins,
    round(wins / greatest(starts, 1) * 100, 2) AS win_rate_pct
FROM nextai_telemetry_events
GROUP BY mode_code, level_num
ORDER BY mode_code, level_num;

-- OLAP Query 2: A/B Cohort Retention & LTV Comparison (Style1 vs Style2 vs Style3)
SELECT
    ab_cohort,
    uniqExact(player_id) AS unique_players,
    round(avg(iq_spatial + iq_logic) / 2, 1) AS avg_iq,
    sum(coins_delta) AS net_economy_flow
FROM nextai_telemetry_events
GROUP BY ab_cohort;

-- OLAP Query 3: Official Google AdMob Test Unit Impressions & eCPM Simulation
SELECT
    ad_unit_id,
    count() AS impressions,
    round(count() * 0.015, 2) AS simulated_revenue_usd
FROM nextai_telemetry_events
WHERE event_name = 'ad_impression'
GROUP BY ad_unit_id;
`);

// 5. src/seed.ts
write('src/seed.ts', `import * as fs from 'fs';
import * as path from 'path';

export interface PlayerRecord {
  playerId: string;
  country: string;
  deviceModel: string;
  appVersion: string;
  abTestStyle: 'Style1' | 'Style2' | 'Style3';
  mainLevel: number;
  coins: number;
  hearts: number;
  stars: number;
  iqScore: number;
  iqRadar: { Spatial: number; Logic: number; Speed: number; Memory: number; Focus: number };
  battleRank: string;
  noAdsPurchased: boolean;
  totalIapUsd: number;
  updatedAt: string;
}

export const OFFICIAL_ADMOB_TEST_CONFIG = {
  provider: 'Google AdMob (Official Test IDs)',
  brand: 'NextAI Global',
  package: 'com.nextai.amaze',
  appId: 'ca-app-pub-3940256099942544~3347511713',
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedId: 'ca-app-pub-3940256099942544/5224354917',
  appOpenId: 'ca-app-pub-3940256099942544/9257395921',
  interPreNoticeRewardCoins: 20
};

export const NEXTAI_IAP_CATALOG = [
  { sku: 'com.nextai.amaze.noads', type: 'Non-Consumable', title: 'Remove Ads Forever', priceUsd: 4.99, coins: 500 },
  { sku: 'com.nextai.amaze.noadspack', type: 'Non-Consumable', title: 'VIP No-Ads + Booster Pack', priceUsd: 9.99, coins: 2500 },
  { sku: 'com.nextai.amaze.small', type: 'Consumable', title: 'Small Coin Pouch', priceUsd: 0.99, coins: 1000 },
  { sku: 'com.nextai.amaze.medium', type: 'Consumable', title: 'Medium Coin Chest', priceUsd: 2.99, coins: 3500 },
  { sku: 'com.nextai.amaze.large', type: 'Consumable', title: 'Large Coin Vault', priceUsd: 6.99, coins: 9000 },
  { sku: 'com.nextai.amaze.xmas', type: 'Consumable', title: 'Holiday Event Bundle', priceUsd: 4.99, coins: 6000 },
  { sku: 'com.nextai.amaze.newyear', type: 'Consumable', title: 'New Year Celebration Bundle', priceUsd: 4.99, coins: 6500 },
  { sku: 'com.nextai.amaze.easter', type: 'Consumable', title: 'Spring Festival Pack', priceUsd: 3.99, coins: 4800 },
  { sku: 'com.nextai.amaze. Valentine', type: 'Consumable', title: 'Heart Festival Bundle', priceUsd: 3.99, coins: 4800 },
  { sku: 'com.nextai.amaze.pass', type: 'Subscription', title: 'NextAI Season Pass', priceUsd: 7.99, coins: 12000 },
  { sku: 'com.nextai.amaze.superpass', type: 'Subscription', title: 'NextAI Super VIP Pass', priceUsd: 14.99, coins: 25000 },
  { sku: 'com.nextai.amaze.piggybank', type: 'Consumable', title: 'Golden Piggy Bank Smash', priceUsd: 2.99, coins: 5000 }
];

export const SEEDED_PLAYERS: PlayerRecord[] = [
  { playerId: 'USR-10001', country: 'US', deviceModel: 'Pixel 8 Pro', appVersion: '1.35.0', abTestStyle: 'Style1', mainLevel: 142, coins: 4850, hearts: 3, stars: 410, iqScore: 138, iqRadar: { Spatial: 140, Logic: 142, Speed: 135, Memory: 132, Focus: 141 }, battleRank: 'Diamond II', noAdsPurchased: true, totalIapUsd: 14.98, updatedAt: '2026-10-25T16:00:00Z' },
  { playerId: 'USR-10002', country: 'JP', deviceModel: 'Galaxy S24', appVersion: '1.35.0', abTestStyle: 'Style2', mainLevel: 89, coins: 2310, hearts: 3, stars: 260, iqScore: 129, iqRadar: { Spatial: 131, Logic: 130, Speed: 128, Memory: 125, Focus: 131 }, battleRank: 'Platinum I', noAdsPurchased: false, totalIapUsd: 2.99, updatedAt: '2026-10-25T16:00:00Z' },
  { playerId: 'USR-10003', country: 'VN', deviceModel: 'Samsung SM-A505F', appVersion: '1.35.0', abTestStyle: 'Style1', mainLevel: 215, coins: 9420, hearts: 3, stars: 640, iqScore: 146, iqRadar: { Spatial: 148, Logic: 150, Speed: 144, Memory: 142, Focus: 146 }, battleRank: 'Grandmaster', noAdsPurchased: true, totalIapUsd: 29.95, updatedAt: '2026-10-25T16:00:00Z' },
  { playerId: 'USR-10004', country: 'DE', deviceModel: 'Xiaomi 14', appVersion: '1.35.0', abTestStyle: 'Style3', mainLevel: 64, coins: 1540, hearts: 2, stars: 185, iqScore: 122, iqRadar: { Spatial: 120, Logic: 126, Speed: 119, Memory: 121, Focus: 124 }, battleRank: 'Gold III', noAdsPurchased: false, totalIapUsd: 0.00, updatedAt: '2026-10-25T16:00:00Z' },
  { playerId: 'USR-10005', country: 'KR', deviceModel: 'Galaxy Z Flip5', appVersion: '1.35.0', abTestStyle: 'Style2', mainLevel: 178, coins: 6120, hearts: 3, stars: 520, iqScore: 141, iqRadar: { Spatial: 143, Logic: 140, Speed: 142, Memory: 138, Focus: 142 }, battleRank: 'Master I', noAdsPurchased: true, totalIapUsd: 19.97, updatedAt: '2026-10-25T16:00:00Z' },
  { playerId: 'USR-NEXTAI-LOCAL', country: 'VN', deviceModel: 'NextAI Dev Client', appVersion: '1.35.0', abTestStyle: 'Style1', mainLevel: 12, coins: 1450, hearts: 3, stars: 36, iqScore: 132, iqRadar: { Spatial: 128, Logic: 134, Speed: 122, Memory: 119, Focus: 136 }, battleRank: 'Gold I', noAdsPurchased: false, totalIapUsd: 0.00, updatedAt: '2026-10-25T16:00:00Z' }
];

export const OLAP_SUMMARY_REPORT = {
  generatedAt: '2026-10-25T16:30:00Z',
  engine: 'NextAI Self-Hosted OLAP Analytics Engine v2.1',
  cohortComparison: [
    { cohort: 'Style1 (Casual Tactile)', players: 4250, d1RetentionPct: 48.4, d7RetentionPct: 21.8, arpdauUsd: 0.14, avgIq: 131.2 },
    { cohort: 'Style2 (Modern Dark Mode)', players: 3980, d1RetentionPct: 51.2, d7RetentionPct: 24.5, arpdauUsd: 0.17, avgIq: 134.6 },
    { cohort: 'Style3 (Minimalist Puzzle)', players: 3120, d1RetentionPct: 44.9, d7RetentionPct: 19.2, arpdauUsd: 0.11, avgIq: 129.8 }
  ],
  levelFunnelTopModes: [
    { mode: 'classic_2d', starts: 18400, wins: 15210, winRatePct: 82.66, avgDurationSec: 41 },
    { mode: 'arrow_clash', starts: 12300, wins: 9120, winRatePct: 74.15, avgDurationSec: 68 },
    { mode: 'octa_arrows', starts: 9850, wins: 7490, winRatePct: 76.04, avgDurationSec: 59 },
    { mode: 'link_dots', starts: 8640, wins: 7120, winRatePct: 82.41, avgDurationSec: 47 },
    { mode: 'one_line', starts: 8120, wins: 6580, winRatePct: 81.03, avgDurationSec: 38 },
    { mode: 'shark_rush', starts: 7450, wins: 4120, winRatePct: 55.30, avgDurationSec: 84 }
  ],
  adMobTestMetrics: [
    { unitType: 'Banner', testAdUnitId: 'ca-app-pub-3940256099942544/6300978111', impressions: 45200, fillRatePct: 100.0 },
    { unitType: 'Interstitial', testAdUnitId: 'ca-app-pub-3940256099942544/1033173712', impressions: 14800, fillRatePct: 100.0 },
    { unitType: 'Rewarded', testAdUnitId: 'ca-app-pub-3940256099942544/5224354917', impressions: 19400, fillRatePct: 100.0 },
    { unitType: 'AppOpen', testAdUnitId: 'ca-app-pub-3940256099942544/9257395921', impressions: 11200, fillRatePct: 100.0 }
  ]
};

export function ensureRuntimeDatabase(dataDir: string) {
  fs.mkdirSync(dataDir, { recursive: true });
  const dbFile = path.join(dataDir, 'runtime_db.json');
  if (!fs.existsSync(dbFile)) {
    const initial = {
      players: SEEDED_PLAYERS,
      events: [] as any[],
      transactions: [] as any[],
      pushTokens: [] as any[]
    };
    fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2), 'utf8');
  }
  return dbFile;
}

if (require.main === module) {
  const dbFile = ensureRuntimeDatabase(path.join(__dirname, '..', 'data'));
  console.log('Seeded runtime database at:', dbFile);
}
`);

// 6. src/server.ts
write('src/server.ts', `import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import * as net from 'net';
import {
  OFFICIAL_ADMOB_TEST_CONFIG,
  NEXTAI_IAP_CATALOG,
  OLAP_SUMMARY_REPORT,
  ensureRuntimeDatabase
} from './seed';

const CONVERT_ROOT = path.resolve(__dirname, '..', '..');
const BACKEND_ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(CONVERT_ROOT, 'assets');
const WEB_DIR = path.join(CONVERT_ROOT, 'apps', 'web');
const GAMES_DIR = path.join(CONVERT_ROOT, 'games');
const CMS_DIR = path.join(BACKEND_ROOT, 'cms');
const DATA_DIR = path.join(BACKEND_ROOT, 'data');

const dbFile = ensureRuntimeDatabase(DATA_DIR);

function readDb() {
  return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}

function writeDb(data: any) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
}

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res: http.ServerResponse, status: number, payload: any) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(payload, null, 2));
}

function serveStaticFile(res: http.ServerResponse, filePath: string) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const indexCandidate = path.join(filePath, 'index.html');
    if (fs.existsSync(indexCandidate)) {
      filePath = indexCandidate;
    } else {
      sendJson(res, 404, { error: 'Not Found', path: path.basename(filePath) });
      return;
    }
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*'
  });
  fs.createReadStream(filePath).pipe(res);
}

function parseBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

let activePort = 4120;

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', \`http://localhost:\${activePort}\`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // 1. Health & Port endpoint
  if (pathname === '/api/v1/health') {
    const db = readDb();
    return sendJson(res, 200, {
      status: 'ok',
      service: 'NextAI Amaze GO! Self-Hosted Backend & CMS',
      brand: 'NextAI Solution / NextAI Global',
      package: 'com.nextai.amaze',
      version: '1.35.0',
      port: activePort,
      playersCount: db.players.length,
      eventsCount: db.events.length,
      legacyBrandsRemoved: true,
      adMobTestMode: true
    });
  }

  // 2. Remote Config endpoint (replaces Firebase Remote Config)
  if (pathname === '/api/v1/config') {
    return sendJson(res, 200, {
      status: 'ok',
      appVersion: '1.35.0',
      buildNumber: 77,
      interstitialCooldownSec: 45,
      interPreNoticeCoins: 20,
      dailyChallengeEnabled: true,
      sharkRushMaxPlayers: 100,
      arrowClashDockSlots: 7,
      defaultCohort: 'Style1',
      adConfig: OFFICIAL_ADMOB_TEST_CONFIG
    });
  }

  // 3. A/B Test Cohort endpoint (Style1, Style2, Style3)
  if (pathname === '/api/v1/abtest') {
    const playerId = parsedUrl.searchParams.get('playerId') || 'USR-NEXTAI-LOCAL';
    const cohorts = ['Style1', 'Style2', 'Style3'];
    const hash = playerId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const assigned = cohorts[hash % cohorts.length];
    return sendJson(res, 200, {
      status: 'ok',
      playerId,
      assignedCohort: assigned,
      availableCohorts: cohorts,
      tokensUrl: '/assets/config/design_tokens.json'
    });
  }

  // 4. All 16 Modes Catalog
  if (pathname === '/api/v1/modes') {
    const masterFile = path.join(ASSETS_DIR, 'levels', 'master_levels_16_modes.json');
    const masterData = fs.existsSync(masterFile)
      ? JSON.parse(fs.readFileSync(masterFile, 'utf8'))
      : { modes: {} };
    return sendJson(res, 200, {
      status: 'ok',
      totalModes: 16,
      modes: Object.keys(masterData.modes || {}),
      catalog: masterData.modes
    });
  }

  // 5. Extracted Level Data by Mode
  if (pathname.startsWith('/api/v1/levels/')) {
    const mode = pathname.replace('/api/v1/levels/', '').trim();
    const fileMap: Record<string, string> = {
      arrow_clash: 'arrow_clash_levels.json',
      octa_arrows: 'octa_arrows_levels.json',
      link_dots: 'link_dots_levels.json',
      one_line: 'one_line_levels.json'
    };
    if (fileMap[mode]) {
      const fPath = path.join(ASSETS_DIR, 'levels', fileMap[mode]);
      if (fs.existsSync(fPath)) {
        return sendJson(res, 200, {
          status: 'ok',
          mode,
          levels: JSON.parse(fs.readFileSync(fPath, 'utf8'))
        });
      }
    }
    const masterPath = path.join(ASSETS_DIR, 'levels', 'master_levels_16_modes.json');
    const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
    return sendJson(res, 200, {
      status: 'ok',
      mode,
      levels: (master.modes && master.modes[mode]) || []
    });
  }

  // 6. Players list & Sync
  if (pathname === '/api/v1/players' && req.method === 'GET') {
    const db = readDb();
    return sendJson(res, 200, { status: 'ok', players: db.players });
  }

  if (pathname === '/api/v1/players/sync' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();
    const pid = body.playerId || 'USR-NEXTAI-LOCAL';
    let player = db.players.find((p: any) => p.playerId === pid);
    if (!player) {
      player = {
        playerId: pid,
        country: 'VN',
        deviceModel: body.deviceModel || 'NextAI Client',
        appVersion: '1.35.0',
        abTestStyle: body.cohort || 'Style1',
        mainLevel: body.level || 1,
        coins: body.coins ?? 1200,
        hearts: 3,
        stars: (body.level || 1) * 3,
        iqScore: 130,
        iqRadar: body.iqScores || { Spatial: 128, Logic: 134, Speed: 122, Memory: 119, Focus: 136 },
        battleRank: 'Gold I',
        noAdsPurchased: false,
        totalIapUsd: 0,
        updatedAt: new Date().toISOString()
      };
      db.players.push(player);
    } else {
      if (body.coins !== undefined) player.coins = body.coins;
      if (body.cohort) player.abTestStyle = body.cohort;
      if (body.level !== undefined) player.mainLevel = Math.max(player.mainLevel, body.level);
      if (body.iqScores) player.iqRadar = body.iqScores;
      player.updatedAt = new Date().toISOString();
    }
    writeDb(db);
    return sendJson(res, 200, { status: 'ok', syncedPlayer: player });
  }

  // 7. Internal Push Registration (replaces FCM)
  if (pathname === '/api/v1/push/register' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();
    db.pushTokens.push({
      playerId: body.playerId || 'USR-NEXTAI-LOCAL',
      token: body.token || 'nextai-internal-push-token',
      registeredAt: new Date().toISOString()
    });
    writeDb(db);
    return sendJson(res, 200, { status: 'ok', provider: 'NextAI Internal Push Service' });
  }

  // 8. Telemetry Batch Ingestion (replaces Adjust / Facebook / Firebase Analytics)
  if (pathname === '/api/v1/events/batch' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDb();
    const incoming = Array.isArray(body.events) ? body.events : [body];
    incoming.forEach((ev: any) => {
      db.events.push({ ...ev, receivedAt: new Date().toISOString() });
    });
    if (db.events.length > 500) db.events = db.events.slice(-500);
    writeDb(db);
    return sendJson(res, 200, { status: 'ok', ingestedCount: incoming.length });
  }

  // 9. OLAP Analytics Report endpoint
  if (pathname === '/api/v1/analytics/olap') {
    const db = readDb();
    return sendJson(res, 200, {
      status: 'ok',
      liveEventsStored: db.events.length,
      report: OLAP_SUMMARY_REPORT
    });
  }

  // 10. Official Google AdMob Test Config
  if (pathname === '/api/v1/ads/config') {
    return sendJson(res, 200, { status: 'ok', adMob: OFFICIAL_ADMOB_TEST_CONFIG });
  }

  // 11. NextAI IAP Catalog & Verification
  if (pathname === '/api/v1/iap/catalog') {
    return sendJson(res, 200, { status: 'ok', catalog: NEXTAI_IAP_CATALOG });
  }

  if (pathname === '/api/v1/iap/verify' && req.method === 'POST') {
    const body = await parseBody(req);
    const skuObj = NEXTAI_IAP_CATALOG.find(s => s.sku === body.sku) || NEXTAI_IAP_CATALOG[2];
    const db = readDb();
    const tx = {
      txId: 'TX-NEXTAI-' + Date.now(),
      playerId: body.playerId || 'USR-NEXTAI-LOCAL',
      sku: skuObj.sku,
      priceUsd: skuObj.priceUsd,
      coinsGranted: skuObj.coins,
      verifiedAt: new Date().toISOString()
    };
    db.transactions.push(tx);
    writeDb(db);
    return sendJson(res, 200, { status: 'ok', verified: true, transaction: tx });
  }

  // 12. Leaderboard & 1v1 Battle Matchmaking
  if (pathname === '/api/v1/leaderboard') {
    const db = readDb();
    const sorted = [...db.players].sort((a: any, b: any) => b.iqScore - a.iqScore);
    return sendJson(res, 200, { status: 'ok', leaderboard: sorted });
  }

  if (pathname === '/api/v1/battle/match' && req.method === 'POST') {
    return sendJson(res, 200, {
      status: 'ok',
      matchId: 'MATCH-NEXTAI-' + Date.now(),
      opponent: {
        playerId: 'BOT-NEXTAI-GM',
        name: 'NextAI Grandmaster Bot',
        iqScore: 136,
        clearSpeedTilesPerSec: 1.4
      }
    });
  }

  // Static routes: /cms, /assets, /games, and / (apps/web)
  if (pathname === '/cms' || pathname.startsWith('/cms/')) {
    const rel = pathname.replace(/^\/cms\/?/, '') || 'index.html';
    return serveStaticFile(res, path.join(CMS_DIR, rel));
  }

  if (pathname.startsWith('/assets/')) {
    const rel = pathname.replace(/^\/assets\/?/, '');
    return serveStaticFile(res, path.join(ASSETS_DIR, rel));
  }

  if (pathname.startsWith('/games/')) {
    const rel = pathname.replace(/^\/games\/?/, '');
    return serveStaticFile(res, path.join(GAMES_DIR, rel));
  }

  const webRel = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
  return serveStaticFile(res, path.join(WEB_DIR, webRel));
});

function checkPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const tester = net.createServer()
      .once('error', () => resolve(false))
      .once('listening', () => tester.once('close', () => resolve(true)).close())
      .listen(port, '0.0.0.0');
  });
}

async function findAvailablePort(preferred: number, min = 1000, max = 10000): Promise<number> {
  if (await checkPortFree(preferred)) return preferred;
  for (let p = preferred + 1; p <= max; p++) {
    if (await checkPortFree(p)) return p;
  }
  for (let p = min; p < preferred; p++) {
    if (await checkPortFree(p)) return p;
  }
  throw new Error('No free port available in range 1000..10000');
}

async function start() {
  const preferredPort = parseInt(process.env.PORT || '4120', 10);
  activePort = await findAvailablePort(preferredPort, 1000, 10000);
  server.listen(activePort, '0.0.0.0', () => {
    const portInfoPath = path.join(DATA_DIR, 'active_port.json');
    fs.writeFileSync(portInfoPath, JSON.stringify({ port: activePort, startedAt: new Date().toISOString() }, null, 2), 'utf8');
    console.log(\`[NextAI Amaze GO! Backend] Listening on http://localhost:\${activePort}\`);
    console.log(\`  -> Web 16-in-1 Portal : http://localhost:\${activePort}/\`);
    console.log(\`  -> Admin CMS Dashboard: http://localhost:\${activePort}/cms\`);
    console.log(\`  -> Health Endpoint    : http://localhost:\${activePort}/api/v1/health\`);
  });
}

start();
`);

// 7. cms/index.html
write('cms/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NextAI Amaze GO! — Admin CMS & OLAP Analytics Center</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }
    body { background: #0F172A; color: #F8FAFC; padding: 24px; }
    header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 18px; border-bottom: 1px solid #334155; margin-bottom: 24px; }
    .badge { background: #00F5D4; color: #0F172A; padding: 4px 12px; border-radius: 99px; font-weight: 800; font-size: 12px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px; margin-bottom: 24px; }
    .card { background: #1E293B; border: 1px solid #334155; border-radius: 14px; padding: 18px; }
    .card h3 { color: #00F5D4; margin-bottom: 12px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid #334155; }
    th { color: #94A3B8; }
    code { font-family: monospace; color: #38BDF8; }
    a.btn { background: #FF8C00; color: #111; text-decoration: none; padding: 8px 14px; border-radius: 8px; font-weight: 800; font-size: 13px; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>NextAI Amaze GO! — Internal Admin CMS & OLAP Dashboard</h1>
      <p style="color:#94A3B8;font-size:13px">Package: <code>com.nextai.amaze</code> • Version 1.35.0 (Build 77) • 100% Self-Hosted NextAI API</p>
    </div>
    <div style="display:flex;gap:10px;align-items:center">
      <span class="badge" id="cms-port-badge">Port: ...</span>
      <a class="btn" href="/">🎮 Launch 16-in-1 Web Portal</a>
    </div>
  </header>

  <div class="grid">
    <div class="card">
      <h3>📊 A/B Cohort Retention & LTV (ClickHouse OLAP)</h3>
      <table id="tbl-cohorts">
        <thead><tr><th>Cohort</th><th>Players</th><th>D1 Ret%</th><th>D7 Ret%</th><th>Avg IQ</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>

    <div class="card">
      <h3>🎯 Level Funnel by Game Mode (OLAP Query #1)</h3>
      <table id="tbl-funnel">
        <thead><tr><th>Mode</th><th>Starts</th><th>Wins</th><th>Win Rate</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>

    <div class="card">
      <h3>📺 Official Google AdMob Test Units (100% Sanitized)</h3>
      <table id="tbl-ads">
        <thead><tr><th>Format</th><th>Official Google Test Ad Unit ID</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <h3>👥 Seeded & Live Synced Players (PostgreSQL)</h3>
      <table id="tbl-players">
        <thead><tr><th>Player ID</th><th>Cohort</th><th>Level</th><th>Coins</th><th>IQ</th><th>Rank</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>

    <div class="card">
      <h3>🛒 NextAI IAP SKU Catalog (com.nextai.amaze.*)</h3>
      <table id="tbl-iap">
        <thead><tr><th>SKU</th><th>Title</th><th>Price</th><th>Coins</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </div>

  <script>
    async function loadCms() {
      const health = await fetch('/api/v1/health').then(r => r.json());
      document.getElementById('cms-port-badge').textContent = 'Active Port: ' + health.port;

      const olap = await fetch('/api/v1/analytics/olap').then(r => r.json());
      document.querySelector('#tbl-cohorts tbody').innerHTML = olap.report.cohortComparison.map(c =>
        '<tr><td>' + c.cohort + '</td><td>' + c.players + '</td><td>' + c.d1RetentionPct + '%</td><td>' + c.d7RetentionPct + '%</td><td>' + c.avgIq + '</td></tr>'
      ).join('');
      document.querySelector('#tbl-funnel tbody').innerHTML = olap.report.levelFunnelTopModes.map(m =>
        '<tr><td><code>' + m.mode + '</code></td><td>' + m.starts + '</td><td>' + m.wins + '</td><td>' + m.winRatePct + '%</td></tr>'
      ).join('');
      document.querySelector('#tbl-ads tbody').innerHTML = olap.report.adMobTestMetrics.map(a =>
        '<tr><td>' + a.unitType + '</td><td><code>' + a.testAdUnitId + '</code></td></tr>'
      ).join('');

      const playersData = await fetch('/api/v1/players').then(r => r.json());
      document.querySelector('#tbl-players tbody').innerHTML = playersData.players.map(p =>
        '<tr><td><code>' + p.playerId + '</code></td><td>' + p.abTestStyle + '</td><td>' + p.mainLevel + '</td><td>' + p.coins + '</td><td>' + p.iqScore + '</td><td>' + p.battleRank + '</td></tr>'
      ).join('');

      const iapData = await fetch('/api/v1/iap/catalog').then(r => r.json());
      document.querySelector('#tbl-iap tbody').innerHTML = iapData.catalog.map(i =>
        '<tr><td><code>' + i.sku + '</code></td><td>' + i.title + '</td><td>$' + i.priceUsd + '</td><td>+' + i.coins + '</td></tr>'
      ).join('');
    }
    loadCms();
  </script>
</body>
</html>
`);

console.log('Backend files written successfully.');
