import * as http from 'http';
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

  const parsedUrl = new URL(req.url || '/', `http://localhost:${activePort}`);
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
    const rel = pathname === '/cms' ? 'index.html' : (pathname.slice('/cms/'.length) || 'index.html');
    return serveStaticFile(res, path.join(CMS_DIR, rel));
  }

  if (pathname.startsWith('/assets/')) {
    const rel = pathname.slice('/assets/'.length);
    return serveStaticFile(res, path.join(ASSETS_DIR, rel));
  }

  if (pathname.startsWith('/games/')) {
    const rel = pathname.slice('/games/'.length);
    return serveStaticFile(res, path.join(GAMES_DIR, rel));
  }

  const webRel = pathname === '/' ? 'index.html' : pathname.slice(1);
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
    console.log(`[NextAI Amaze GO! Backend] Listening on http://localhost:${activePort}`);
    console.log(`  -> Web 16-in-1 Portal : http://localhost:${activePort}/`);
    console.log(`  -> Admin CMS Dashboard: http://localhost:${activePort}/cms`);
    console.log(`  -> Health Endpoint    : http://localhost:${activePort}/api/v1/health`);
  });
}

start();
