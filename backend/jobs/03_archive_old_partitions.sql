-- ============================================
-- Maintenance Job: Archive Old Partitions
-- ============================================
-- Description: Hapus partitions yang lebih tua dari X hari
-- Schedule: Run seminggu/sebulan sekali
-- WARNING: Data yang dihapus TIDAK BISA dikembalikan!
-- ============================================

USE electrical_monitoring;

-- ============================================
-- CONFIGURATION
-- ============================================
-- Edit nilai di bawah sesuai kebutuhan
SET @DAYS_TO_KEEP = 30;  -- Ganti sesuai kebutuhan (30, 60, 90, dll)
-- ============================================

SELECT '============================================' AS '';
SELECT 'Maintenance Job: Archive Old Partitions' AS '';
SELECT '============================================' AS '';
SELECT CONCAT('Running at: ', NOW()) AS '';
SELECT CONCAT('Days to keep: ', @DAYS_TO_KEEP) AS '';
SELECT '' AS '';

-- Show partitions yang akan dihapus
SELECT 'Preview: Partitions yang akan DIHAPUS:' AS '';
SELECT '' AS '';

SELECT
    PARTITION_NAME AS partition,
    TABLE_ROWS AS rows,
    ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_mb,
    PARTITION_DESCRIPTION AS less_than_days
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
  AND PARTITION_NAME LIKE 'p_2%'
  AND PARTITION_NAME NOT IN ('p_future', 'p_initial')
  AND STR_TO_DATE(
        REPLACE(SUBSTRING(PARTITION_NAME, 3), '_', '-'),
        '%Y-%m-%d'
      ) < DATE_SUB(CURDATE(), INTERVAL @DAYS_TO_KEEP DAY)
ORDER BY PARTITION_ORDINAL_POSITION;

SELECT '' AS '';
SELECT '============================================' AS '';
SELECT 'PERINGATAN!' AS '';
SELECT 'Data di partitions tersebut akan DIHAPUS PERMANENT!' AS '';
SELECT 'Pastikan sudah backup jika diperlukan!' AS '';
SELECT '' AS '';
SELECT 'Untuk melanjutkan, uncomment baris CALL di bawah:' AS '';
SELECT '' AS '';

-- ============================================
-- UNCOMMENT LINE DI BAWAH UNTUK EXECUTE
-- ============================================
-- CALL archive_old_partitions(@DAYS_TO_KEEP);
-- ============================================

SELECT '============================================' AS '';
SELECT 'Job TIDAK DIJALANKAN (safety measure)' AS status;
SELECT 'Uncomment baris "CALL archive_old_partitions" untuk execute' AS instruction;
