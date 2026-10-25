import * as fs from 'fs';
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
