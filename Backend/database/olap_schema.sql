-- NextAI Amaze GO! — ClickHouse / BigQuery OLAP Telemetry Schema & Analytical Queries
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
