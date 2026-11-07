-- ============================================
-- Daily Job: Rollup Aggregations
-- ============================================
-- Description: Agregasi data kemarin ke rollup tables
-- Schedule: Run setiap hari (setelah midnight, misal jam 01:00)
-- ============================================

USE electrical_monitoring;

SELECT '============================================' AS '';
SELECT 'Daily Job: Rollup Aggregations' AS '';
SELECT '============================================' AS '';
SELECT CONCAT('Running at: ', NOW()) AS '';
SELECT '' AS '';

-- ============================================
-- 1-Minute Rollup (Data kemarin)
-- ============================================

SELECT 'Processing 1-minute rollup for yesterday...' AS status;

INSERT INTO electrical_readings_1min (
    device_id,
    timestamp,
    voltage_avg, voltage_min, voltage_max,
    current_avg, current_min, current_max,
    power_avg, power_min, power_max,
    frequency_avg,
    power_factor_avg,
    sample_count
)
SELECT
    device_id,
    DATE_FORMAT(timestamp, '%Y-%m-%d %H:%i:00') AS timestamp,
    AVG(voltage), MIN(voltage), MAX(voltage),
    AVG(current), MIN(current), MAX(current),
    AVG(power), MIN(power), MAX(power),
    AVG(frequency),
    AVG(power_factor),
    COUNT(*) AS sample_count
FROM electrical_readings
WHERE DATE(timestamp) = CURDATE() - INTERVAL 1 DAY
GROUP BY device_id, DATE_FORMAT(timestamp, '%Y-%m-%d %H:%i:00')
ON DUPLICATE KEY UPDATE
    voltage_avg = VALUES(voltage_avg),
    voltage_min = VALUES(voltage_min),
    voltage_max = VALUES(voltage_max),
    current_avg = VALUES(current_avg),
    current_min = VALUES(current_min),
    current_max = VALUES(current_max),
    power_avg = VALUES(power_avg),
    power_min = VALUES(power_min),
    power_max = VALUES(power_max),
    frequency_avg = VALUES(frequency_avg),
    power_factor_avg = VALUES(power_factor_avg),
    sample_count = VALUES(sample_count);

SELECT CONCAT('✓ Processed ', ROW_COUNT(), ' minute-level aggregations') AS result;
SELECT '' AS '';

-- ============================================
-- 1-Hour Rollup (Data kemarin)
-- ============================================

SELECT 'Processing 1-hour rollup for yesterday...' AS status;

INSERT INTO electrical_readings_1hour (
    device_id,
    timestamp,
    voltage_avg, voltage_min, voltage_max,
    current_avg, current_min, current_max,
    power_avg, power_min, power_max,
    energy_kwh_total,
    sample_count
)
SELECT
    device_id,
    DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00') AS timestamp,
    AVG(voltage_avg), MIN(voltage_min), MAX(voltage_max),
    AVG(current_avg), MIN(current_min), MAX(current_max),
    AVG(power_avg), MIN(power_min), MAX(power_max),
    SUM(power_avg * sample_count / 60000.0) AS energy_kwh_total,
    SUM(sample_count) AS sample_count
FROM electrical_readings_1min
WHERE DATE(timestamp) = CURDATE() - INTERVAL 1 DAY
GROUP BY device_id, DATE_FORMAT(timestamp, '%Y-%m-%d %H:00:00')
ON DUPLICATE KEY UPDATE
    voltage_avg = VALUES(voltage_avg),
    voltage_min = VALUES(voltage_min),
    voltage_max = VALUES(voltage_max),
    current_avg = VALUES(current_avg),
    current_min = VALUES(current_min),
    current_max = VALUES(current_max),
    power_avg = VALUES(power_avg),
    power_min = VALUES(power_min),
    power_max = VALUES(power_max),
    energy_kwh_total = VALUES(energy_kwh_total),
    sample_count = VALUES(sample_count);

SELECT CONCAT('✓ Processed ', ROW_COUNT(), ' hour-level aggregations') AS result;
SELECT '' AS '';

-- ============================================
-- Summary
-- ============================================

SELECT '============================================' AS '';
SELECT 'Rollup Summary:' AS '';
SELECT '' AS '';

SELECT
    '1-minute rollup' AS table_name,
    COUNT(*) AS total_records,
    MIN(timestamp) AS oldest_data,
    MAX(timestamp) AS newest_data
FROM electrical_readings_1min
UNION ALL
SELECT
    '1-hour rollup',
    COUNT(*),
    MIN(timestamp),
    MAX(timestamp)
FROM electrical_readings_1hour;

SELECT '' AS '';
SELECT '✓ Daily rollup aggregations completed!' AS status;
SELECT 'Next run: Tomorrow after midnight' AS reminder;
