-- NextAI Amaze GO! — PostgreSQL Relational Schema (Self-Hosted Internal Backend)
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
