-- ============================================
-- Electrical Monitoring System - Stored Procedures
-- ============================================
-- Description: Partition management and maintenance procedures
-- Usage: mysql -u root -p electrical_monitoring < 03_create_procedures.sql
-- ============================================

USE electrical_monitoring;

DELIMITER $$

-- ============================================
-- 1. Create Future Partitions
-- ============================================
-- Purpose: Automatically create partitions for future dates
-- Schedule: Run daily via cron or backend job
-- Creates partitions for next 7 days
-- ============================================

DROP PROCEDURE IF EXISTS create_future_partitions$$

CREATE PROCEDURE create_future_partitions()
BEGIN
    DECLARE v_date DATE;
    DECLARE v_partition_name VARCHAR(30);
    DECLARE v_next_day VARCHAR(20);
    DECLARE v_error_count INT DEFAULT 0;
    DECLARE v_created_count INT DEFAULT 0;

    -- Start from today
    SET v_date = CURDATE();

    -- Create partitions for next 7 days
    WHILE v_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) DO
        BEGIN
            DECLARE CONTINUE HANDLER FOR SQLSTATE '42000'
                SET v_error_count = v_error_count + 1;

            SET v_partition_name = CONCAT('p_', DATE_FORMAT(v_date, '%Y_%m_%d'));
            SET v_next_day = DATE_FORMAT(DATE_ADD(v_date, INTERVAL 1 DAY), '%Y-%m-%d');

            -- Add partition to electrical_readings
            SET @sql = CONCAT(
                'ALTER TABLE electrical_readings ADD PARTITION (',
                'PARTITION ', v_partition_name,
                ' VALUES LESS THAN (TO_DAYS(''', v_next_day, ''')))'
            );

            PREPARE stmt FROM @sql;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;

            SET v_created_count = v_created_count + 1;
            SET v_date = DATE_ADD(v_date, INTERVAL 1 DAY);
        END;
    END WHILE;

    -- Return summary
    SELECT
        v_created_count AS partitions_created,
        v_error_count AS errors_skipped,
        DATE_ADD(CURDATE(), INTERVAL 7 DAY) AS partitions_until
    AS result;

END$$

-- ============================================
-- 2. Archive Old Partitions
-- ============================================
-- Purpose: Drop partitions older than specified days
-- WARNING: This permanently deletes data!
-- Usage: CALL archive_old_partitions(30); -- Keep last 30 days
-- ============================================

DROP PROCEDURE IF EXISTS archive_old_partitions$$

CREATE PROCEDURE archive_old_partitions(IN days_to_keep INT)
BEGIN
    DECLARE v_cutoff_date DATE;
    DECLARE v_partition_name VARCHAR(30);
    DECLARE v_partition_date DATE;
    DECLARE v_dropped_count INT DEFAULT 0;
    DECLARE done INT DEFAULT FALSE;

    DECLARE partition_cursor CURSOR FOR
        SELECT PARTITION_NAME
        FROM INFORMATION_SCHEMA.PARTITIONS
        WHERE TABLE_SCHEMA = 'electrical_monitoring'
          AND TABLE_NAME = 'electrical_readings'
          AND PARTITION_NAME LIKE 'p_2%'
          AND PARTITION_NAME != 'p_future'
          AND PARTITION_NAME != 'p_initial'
        ORDER BY PARTITION_NAME;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    SET v_cutoff_date = DATE_SUB(CURDATE(), INTERVAL days_to_keep DAY);

    SELECT CONCAT('Archiving partitions older than ', v_cutoff_date) AS message;

    OPEN partition_cursor;

    read_loop: LOOP
        FETCH partition_cursor INTO v_partition_name;

        IF done THEN
            LEAVE read_loop;
        END IF;

        -- Extract date from partition name (p_2026_11_08 -> 2026-11-08)
        SET v_partition_date = STR_TO_DATE(
            REPLACE(SUBSTRING(v_partition_name, 3), '_', '-'),
            '%Y-%m-%d'
        );

        IF v_partition_date < v_cutoff_date THEN
            -- Drop partition (WARNING: Data is permanently deleted!)
            SET @sql = CONCAT(
                'ALTER TABLE electrical_readings DROP PARTITION ',
                v_partition_name
            );

            PREPARE stmt FROM @sql;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;

            SET v_dropped_count = v_dropped_count + 1;

            SELECT CONCAT('✓ Dropped partition: ', v_partition_name, ' (', v_partition_date, ')') AS log;
        END IF;
    END LOOP;

    CLOSE partition_cursor;

    -- Return summary
    SELECT
        v_dropped_count AS partitions_dropped,
        days_to_keep AS days_kept,
        v_cutoff_date AS cutoff_date
    AS result;

END$$

-- ============================================
-- 3. Analyze Table Statistics
-- ============================================
-- Purpose: Update table statistics for query optimizer
-- Schedule: Run weekly or after large data changes
-- ============================================

DROP PROCEDURE IF EXISTS update_table_stats$$

CREATE PROCEDURE update_table_stats()
BEGIN
    ANALYZE TABLE electrical_readings;
    ANALYZE TABLE electrical_readings_1min;
    ANALYZE TABLE electrical_readings_1hour;
    ANALYZE TABLE devices;

    SELECT 'Table statistics updated successfully!' AS result;
END$$

-- ============================================
-- 4. Get Partition Info
-- ============================================
-- Purpose: View detailed partition information
-- Usage: CALL get_partition_info();
-- ============================================

DROP PROCEDURE IF EXISTS get_partition_info$$

CREATE PROCEDURE get_partition_info()
BEGIN
    SELECT
        PARTITION_NAME AS partition_name,
        PARTITION_DESCRIPTION AS less_than_days,
        TABLE_ROWS AS row_count,
        ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,
        ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb,
        ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_mb,
        CREATE_TIME AS created_at
    FROM INFORMATION_SCHEMA.PARTITIONS
    WHERE TABLE_SCHEMA = 'electrical_monitoring'
      AND TABLE_NAME = 'electrical_readings'
    ORDER BY PARTITION_ORDINAL_POSITION;
END$$

-- ============================================
-- 5. Cleanup Stale Devices
-- ============================================
-- Purpose: Mark devices as inactive if no data for X hours
-- Schedule: Run hourly via backend job
-- ============================================

DROP PROCEDURE IF EXISTS cleanup_stale_devices$$

CREATE PROCEDURE cleanup_stale_devices(IN hours_threshold INT)
BEGIN
    DECLARE v_cutoff_time DATETIME;
    DECLARE v_updated_count INT;

    SET v_cutoff_time = DATE_SUB(NOW(), INTERVAL hours_threshold HOUR);

    -- Update devices that haven't sent data
    UPDATE devices
    SET is_active = FALSE
    WHERE last_seen_at < v_cutoff_time
      AND is_active = TRUE;

    SET v_updated_count = ROW_COUNT();

    SELECT
        v_updated_count AS devices_marked_inactive,
        hours_threshold AS hours_threshold,
        v_cutoff_time AS cutoff_time
    AS result;
END$$

DELIMITER ;

-- ============================================
-- Test Procedures
-- ============================================

-- Test 1: Create future partitions
SELECT 'Testing create_future_partitions...' AS test;
CALL create_future_partitions();

-- Test 2: View partition info
SELECT 'Partition information:' AS test;
CALL get_partition_info();

-- Test 3: Update statistics
SELECT 'Updating table statistics...' AS test;
CALL update_table_stats();

-- Success message
SELECT 'All stored procedures created and tested successfully!' AS status;
SELECT 'IMPORTANT: Schedule create_future_partitions() to run daily!' AS reminder;
