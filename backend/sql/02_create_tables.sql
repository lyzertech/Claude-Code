-- ============================================
-- Electrical Monitoring System - Table Creation
-- ============================================
-- Description: Creates main tables with partitioning strategy
-- Usage: mysql -u root -p electrical_monitoring < 02_create_tables.sql
-- ============================================

USE electrical_monitoring;

-- ============================================
-- 1. Devices Table (Master Data)
-- ============================================

CREATE TABLE IF NOT EXISTS devices (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(50) UNIQUE NOT NULL COMMENT 'Unique identifier untuk device/sensor',
    device_name VARCHAR(100) NOT NULL COMMENT 'Friendly name untuk device',
    location VARCHAR(200) DEFAULT NULL COMMENT 'Physical location',
    device_type ENUM('meter', 'sensor', 'gateway') DEFAULT 'meter',

    -- Thresholds untuk alerting
    voltage_min DECIMAL(10,3) DEFAULT 200.0 COMMENT 'Minimum voltage threshold (V)',
    voltage_max DECIMAL(10,3) DEFAULT 240.0 COMMENT 'Maximum voltage threshold (V)',
    current_max DECIMAL(10,3) DEFAULT 100.0 COMMENT 'Maximum current threshold (A)',

    -- Status tracking
    is_active BOOLEAN DEFAULT TRUE,
    last_seen_at DATETIME DEFAULT NULL COMMENT 'Last data received timestamp',

    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_active (is_active, last_seen_at)
) ENGINE=InnoDB
COMMENT='Master data untuk electrical devices/sensors';

-- ============================================
-- 2. Electrical Readings Table (Partitioned)
-- ============================================

CREATE TABLE IF NOT EXISTS electrical_readings (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    device_id VARCHAR(50) NOT NULL COMMENT 'Reference to devices.device_id',
    timestamp DATETIME(3) NOT NULL COMMENT 'Reading timestamp with millisecond precision',

    -- Electrical parameters
    voltage DECIMAL(10,3) NOT NULL COMMENT 'Voltage (V)',
    current DECIMAL(10,3) NOT NULL COMMENT 'Current (A)',
    power DECIMAL(12,3) NOT NULL COMMENT 'Power (W)',
    frequency DECIMAL(6,3) DEFAULT NULL COMMENT 'Frequency (Hz)',
    power_factor DECIMAL(4,3) DEFAULT NULL COMMENT 'Power factor (0-1)',

    -- Energy tracking
    energy_kwh DECIMAL(15,3) DEFAULT NULL COMMENT 'Cumulative energy (kWh)',

    -- Status
    status ENUM('normal', 'warning', 'critical', 'offline') DEFAULT 'normal',

    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id, timestamp),
    INDEX idx_device_time (device_id, timestamp DESC) COMMENT 'Query: device data in time range',
    INDEX idx_time_device (timestamp, device_id) COMMENT 'Query: all devices in time range',
    INDEX idx_status (status, timestamp) COMMENT 'Query: filter by status'
) ENGINE=InnoDB
COMMENT='Raw electrical readings - partitioned by date'
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p_initial VALUES LESS THAN (TO_DAYS('2026-11-08')) COMMENT 'Initial partition for historical data',
    PARTITION p_2026_11_08 VALUES LESS THAN (TO_DAYS('2026-11-09')),
    PARTITION p_2026_11_09 VALUES LESS THAN (TO_DAYS('2026-11-10')),
    PARTITION p_2026_11_10 VALUES LESS THAN (TO_DAYS('2026-11-11')),
    PARTITION p_2026_11_11 VALUES LESS THAN (TO_DAYS('2026-11-12')),
    PARTITION p_2026_11_12 VALUES LESS THAN (TO_DAYS('2026-11-13')),
    PARTITION p_2026_11_13 VALUES LESS THAN (TO_DAYS('2026-11-14')),
    PARTITION p_2026_11_14 VALUES LESS THAN (TO_DAYS('2026-11-15')),
    PARTITION p_future VALUES LESS THAN MAXVALUE COMMENT 'Catch-all for future dates'
);

-- ============================================
-- 3. Aggregation Table - 1 Minute Rollup
-- ============================================

CREATE TABLE IF NOT EXISTS electrical_readings_1min (
    device_id VARCHAR(50) NOT NULL,
    timestamp DATETIME NOT NULL COMMENT 'Rounded to minute',

    -- Voltage aggregations
    voltage_avg DECIMAL(10,3) COMMENT 'Average voltage',
    voltage_min DECIMAL(10,3) COMMENT 'Minimum voltage',
    voltage_max DECIMAL(10,3) COMMENT 'Maximum voltage',

    -- Current aggregations
    current_avg DECIMAL(10,3) COMMENT 'Average current',
    current_min DECIMAL(10,3) COMMENT 'Minimum current',
    current_max DECIMAL(10,3) COMMENT 'Maximum current',

    -- Power aggregations
    power_avg DECIMAL(12,3) COMMENT 'Average power',
    power_min DECIMAL(12,3) COMMENT 'Minimum power',
    power_max DECIMAL(12,3) COMMENT 'Maximum power',

    -- Other parameters
    frequency_avg DECIMAL(6,3) COMMENT 'Average frequency',
    power_factor_avg DECIMAL(4,3) COMMENT 'Average power factor',

    -- Metadata
    sample_count INT UNSIGNED COMMENT 'Number of samples in this minute',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (device_id, timestamp),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB
COMMENT='1-minute aggregated readings'
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p_1min_initial VALUES LESS THAN (TO_DAYS('2026-11-08')),
    PARTITION p_1min_2026_11 VALUES LESS THAN (TO_DAYS('2026-12-01')),
    PARTITION p_1min_2026_12 VALUES LESS THAN (TO_DAYS('2027-01-01')),
    PARTITION p_1min_future VALUES LESS THAN MAXVALUE
);

-- ============================================
-- 4. Aggregation Table - 1 Hour Rollup
-- ============================================

CREATE TABLE IF NOT EXISTS electrical_readings_1hour (
    device_id VARCHAR(50) NOT NULL,
    timestamp DATETIME NOT NULL COMMENT 'Rounded to hour',

    -- Voltage aggregations
    voltage_avg DECIMAL(10,3),
    voltage_min DECIMAL(10,3),
    voltage_max DECIMAL(10,3),

    -- Current aggregations
    current_avg DECIMAL(10,3),
    current_min DECIMAL(10,3),
    current_max DECIMAL(10,3),

    -- Power aggregations
    power_avg DECIMAL(12,3),
    power_min DECIMAL(12,3),
    power_max DECIMAL(12,3),

    -- Energy tracking
    energy_kwh_total DECIMAL(15,3) COMMENT 'Total energy in this hour',

    -- Metadata
    sample_count INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (device_id, timestamp),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB
COMMENT='1-hour aggregated readings';

-- ============================================
-- Verification Queries
-- ============================================

-- Show all created tables
SELECT
    TABLE_NAME,
    ENGINE,
    TABLE_ROWS,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,
    TABLE_COMMENT
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'electrical_monitoring'
ORDER BY TABLE_NAME;

-- Show partitions for electrical_readings
SELECT
    TABLE_NAME,
    PARTITION_NAME,
    PARTITION_METHOD,
    PARTITION_EXPRESSION,
    PARTITION_DESCRIPTION,
    TABLE_ROWS
FROM information_schema.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
ORDER BY PARTITION_ORDINAL_POSITION;

-- Success message
SELECT 'All tables created successfully!' AS status;
