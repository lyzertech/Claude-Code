-- ============================================
-- Electrical Monitoring System - Seed Devices
-- ============================================
-- Description: Insert sample devices for testing
-- Usage: mysql -u root -p electrical_monitoring < 04_seed_devices.sql
-- ============================================

USE electrical_monitoring;

-- ============================================
-- Insert Sample Devices
-- ============================================

INSERT INTO devices (
    device_id,
    device_name,
    location,
    device_type,
    voltage_min,
    voltage_max,
    current_max,
    is_active
) VALUES
    (
        'DEV001',
        'Main Power Meter',
        'Building A - 1st Floor',
        'meter',
        200.0,
        240.0,
        100.0,
        TRUE
    ),
    (
        'DEV002',
        'Backup Generator Monitor',
        'Building A - Basement',
        'meter',
        200.0,
        250.0,
        150.0,
        TRUE
    ),
    (
        'DEV003',
        'Solar Panel Monitor',
        'Building A - Rooftop',
        'sensor',
        190.0,
        240.0,
        80.0,
        TRUE
    ),
    (
        'DEV004',
        'UPS Monitor',
        'Server Room - Rack 01',
        'sensor',
        200.0,
        240.0,
        50.0,
        TRUE
    )
ON DUPLICATE KEY UPDATE
    device_name = VALUES(device_name),
    location = VALUES(location),
    device_type = VALUES(device_type),
    voltage_min = VALUES(voltage_min),
    voltage_max = VALUES(voltage_max),
    current_max = VALUES(current_max),
    is_active = VALUES(is_active),
    updated_at = CURRENT_TIMESTAMP;

-- ============================================
-- Insert Sample Readings (for testing)
-- ============================================

-- DEV001 - Main Power Meter (last 10 minutes, every 10 seconds)
INSERT INTO electrical_readings (
    device_id,
    timestamp,
    voltage,
    current,
    power,
    frequency,
    power_factor,
    status
)
SELECT
    'DEV001',
    DATE_SUB(NOW(), INTERVAL (60 - (n * 10)) SECOND),
    220.0 + (RAND() * 10 - 5),  -- 215-225V
    15.0 + (RAND() * 2),         -- 15-17A
    220.0 * 15.0,                -- ~3300W
    50.0,
    0.95,
    'normal'
FROM (
    SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
) AS numbers
WHERE DATE_SUB(NOW(), INTERVAL (60 - (n * 10)) SECOND) >= DATE_SUB(NOW(), INTERVAL 10 MINUTE);

-- DEV002 - Backup Generator (offline - no recent data)
-- Intentionally no recent data to test offline status

-- DEV003 - Solar Panel (varying based on "sunlight")
INSERT INTO electrical_readings (
    device_id,
    timestamp,
    voltage,
    current,
    power,
    frequency,
    power_factor,
    status
)
SELECT
    'DEV003',
    DATE_SUB(NOW(), INTERVAL (60 - (n * 10)) SECOND),
    230.0 + (RAND() * 5),        -- 230-235V
    5.0 + (RAND() * 3),          -- 5-8A (varying)
    230.0 * 6.0,                 -- ~1380W
    50.0,
    0.98,
    'normal'
FROM (
    SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
) AS numbers;

-- DEV004 - UPS Monitor (stable)
INSERT INTO electrical_readings (
    device_id,
    timestamp,
    voltage,
    current,
    power,
    frequency,
    power_factor,
    status
)
SELECT
    'DEV004',
    DATE_SUB(NOW(), INTERVAL (60 - (n * 10)) SECOND),
    220.0,                       -- Stable voltage
    10.0,                        -- Stable current
    2200.0,                      -- 2.2kW
    50.0,
    1.0,                         -- Perfect power factor
    'normal'
FROM (
    SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
) AS numbers;

-- Update last_seen_at for devices with recent data
UPDATE devices d
SET last_seen_at = (
    SELECT MAX(timestamp)
    FROM electrical_readings er
    WHERE er.device_id = d.device_id
)
WHERE EXISTS (
    SELECT 1
    FROM electrical_readings er
    WHERE er.device_id = d.device_id
);

-- ============================================
-- Verification Queries
-- ============================================

-- Show all devices
SELECT
    device_id,
    device_name,
    location,
    device_type,
    is_active,
    last_seen_at,
    TIMESTAMPDIFF(SECOND, last_seen_at, NOW()) AS seconds_ago
FROM devices
ORDER BY device_name;

-- Show reading counts per device
SELECT
    device_id,
    COUNT(*) AS reading_count,
    MIN(timestamp) AS first_reading,
    MAX(timestamp) AS last_reading,
    TIMESTAMPDIFF(SECOND, MIN(timestamp), MAX(timestamp)) AS span_seconds
FROM electrical_readings
GROUP BY device_id
ORDER BY device_id;

-- Show latest reading per device
SELECT
    d.device_id,
    d.device_name,
    er.voltage,
    er.current,
    er.power,
    er.status,
    er.timestamp,
    TIMESTAMPDIFF(SECOND, er.timestamp, NOW()) AS seconds_ago
FROM devices d
LEFT JOIN LATERAL (
    SELECT *
    FROM electrical_readings
    WHERE device_id = d.device_id
    ORDER BY timestamp DESC
    LIMIT 1
) er ON TRUE
ORDER BY d.device_name;

-- Success message
SELECT 'Sample devices and readings seeded successfully!' AS status;
SELECT '4 devices created: DEV001, DEV002, DEV003, DEV004' AS info;
SELECT 'DEV002 is intentionally offline for testing' AS note;
