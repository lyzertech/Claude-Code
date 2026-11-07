-- ============================================
-- Daily Job: Create Future Partitions
-- ============================================
-- Description: Creates partitions untuk 7 hari ke depan
-- Schedule: Run setiap hari (pagi hari sebelum data masuk)
-- ============================================

USE electrical_monitoring;

SELECT '============================================' AS '';
SELECT 'Daily Job: Create Future Partitions' AS '';
SELECT '============================================' AS '';
SELECT CONCAT('Running at: ', NOW()) AS '';
SELECT '' AS '';

-- Call stored procedure untuk create partitions
CALL create_future_partitions();

SELECT '' AS '';
SELECT '============================================' AS '';

-- Show current partitions
SELECT 'Current Partitions:' AS '';
SELECT '' AS '';

SELECT
    PARTITION_NAME AS partition,
    TABLE_ROWS AS rows,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,
    ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
  AND PARTITION_NAME NOT IN ('p_initial', 'p_future')
ORDER BY PARTITION_ORDINAL_POSITION DESC
LIMIT 10;

SELECT '' AS '';
SELECT '✓ Daily partition creation completed!' AS status;
SELECT 'Next run: Tomorrow at the same time' AS reminder;
