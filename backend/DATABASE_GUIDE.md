# Database Setup Guide - Electrical Parameter Monitoring System

## Overview
Sistem monitoring real-time untuk parameter electrical dengan update interval 10 detik per device. Menggunakan MySQL dengan partitioning strategy untuk optimasi query performance.

**Spesifikasi:**
- Data interval: 10 detik per device
- Concurrent users: 3-4 users
- Data points per hari: ~8,640 records/device (6 per menit × 60 × 24)
- Database: MySQL 8.0+
- Cache layer: Redis (optional tapi recommended)

---

## 1. Database Creation

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS electrical_monitoring
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE electrical_monitoring;
```

**Why UTF8MB4?** Support karakter unicode lengkap termasuk emoji dan special characters untuk device names/notes.

---

## 2. Main Table - Partitioned by Date

### Table: electrical_readings

Ini adalah table utama untuk menyimpan semua raw readings dari devices.

```sql
CREATE TABLE electrical_readings (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    device_id VARCHAR(50) NOT NULL COMMENT 'Unique identifier untuk device/sensor',
    timestamp DATETIME(3) NOT NULL COMMENT 'Waktu reading dengan millisecond precision',
    
    -- Electrical parameters
    voltage DECIMAL(10,3) NOT NULL COMMENT 'Voltage dalam Volt (V)',
    current DECIMAL(10,3) NOT NULL COMMENT 'Current dalam Ampere (A)',
    power DECIMAL(12,3) NOT NULL COMMENT 'Power dalam Watt (W)',
    frequency DECIMAL(6,3) DEFAULT NULL COMMENT 'Frequency dalam Hertz (Hz)',
    power_factor DECIMAL(4,3) DEFAULT NULL COMMENT 'Power factor (0-1)',
    
    -- Energy tracking (optional)
    energy_kwh DECIMAL(15,3) DEFAULT NULL COMMENT 'Cumulative energy dalam kWh',
    
    -- Metadata
    status ENUM('normal', 'warning', 'critical', 'offline') DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (id, timestamp),
    INDEX idx_device_time (device_id, timestamp DESC) COMMENT 'Query: data device X dalam range waktu',
    INDEX idx_time_device (timestamp, device_id) COMMENT 'Query: semua device dalam range waktu',
    INDEX idx_status (status, timestamp) COMMENT 'Query: filter by status'
) ENGINE=InnoDB
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p_initial VALUES LESS THAN (TO_DAYS('2026-11-08')),
    PARTITION p_2026_11_08 VALUES LESS THAN (TO_DAYS('2026-11-09')),
    PARTITION p_2026_11_09 VALUES LESS THAN (TO_DAYS('2026-11-10')),
    PARTITION p_2026_11_10 VALUES LESS THAN (TO_DAYS('2026-11-11')),
    PARTITION p_future VALUES LESS THAN MAXVALUE
);
```

**Key Points:**
- **BIGINT UNSIGNED**: Support hingga 18 quintillion records
- **DATETIME(3)**: Millisecond precision untuk timestamp
- **DECIMAL**: Exact precision untuk numerical data (tidak pakai FLOAT)
- **PRIMARY KEY (id, timestamp)**: Composite key karena partitioning by timestamp
- **3 Indexes**: Optimized untuk common query patterns

---

## 3. Device Management Table

```sql
CREATE TABLE devices (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(50) UNIQUE NOT NULL,
    device_name VARCHAR(100) NOT NULL COMMENT 'Friendly name untuk device',
    location VARCHAR(200) DEFAULT NULL COMMENT 'Physical location',
    device_type ENUM('meter', 'sensor', 'gateway') DEFAULT 'meter',
    
    -- Thresholds untuk alerting
    voltage_min DECIMAL(10,3) DEFAULT 200.0,
    voltage_max DECIMAL(10,3) DEFAULT 240.0,
    current_max DECIMAL(10,3) DEFAULT 100.0,
    
    is_active BOOLEAN DEFAULT TRUE,
    last_seen_at DATETIME DEFAULT NULL COMMENT 'Last data received',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_active (is_active, last_seen_at)
) ENGINE=InnoDB;
```

**Purpose:** 
- Master data untuk devices
- Store thresholds untuk alerting logic
- Track device online/offline status

---

## 4. Aggregation Tables (Rollup)

### Table: electrical_readings_1min

Untuk query historical data (chart 1 jam ke atas), pakai aggregated data.

```sql
CREATE TABLE electrical_readings_1min (
    device_id VARCHAR(50) NOT NULL,
    timestamp DATETIME NOT NULL COMMENT 'Rounded to minute',
    
    -- Aggregated values
    voltage_avg DECIMAL(10,3),
    voltage_min DECIMAL(10,3),
    voltage_max DECIMAL(10,3),
    
    current_avg DECIMAL(10,3),
    current_min DECIMAL(10,3),
    current_max DECIMAL(10,3),
    
    power_avg DECIMAL(12,3),
    power_min DECIMAL(12,3),
    power_max DECIMAL(12,3),
    
    frequency_avg DECIMAL(6,3),
    power_factor_avg DECIMAL(4,3),
    
    sample_count INT UNSIGNED COMMENT 'Number of samples in this minute',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (device_id, timestamp),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p_1min_initial VALUES LESS THAN (TO_DAYS('2026-11-08')),
    PARTITION p_1min_2026_11 VALUES LESS THAN (TO_DAYS('2026-12-01')),
    PARTITION p_1min_2026_12 VALUES LESS THAN (TO_DAYS('2027-01-01')),
    PARTITION p_1min_future VALUES LESS THAN MAXVALUE
);
```

### Table: electrical_readings_1hour

```sql
CREATE TABLE electrical_readings_1hour (
    device_id VARCHAR(50) NOT NULL,
    timestamp DATETIME NOT NULL COMMENT 'Rounded to hour',
    
    voltage_avg DECIMAL(10,3),
    voltage_min DECIMAL(10,3),
    voltage_max DECIMAL(10,3),
    
    current_avg DECIMAL(10,3),
    current_min DECIMAL(10,3),
    current_max DECIMAL(10,3),
    
    power_avg DECIMAL(12,3),
    power_min DECIMAL(12,3),
    power_max DECIMAL(12,3),
    energy_kwh_total DECIMAL(15,3) COMMENT 'Total energy dalam jam ini',
    
    sample_count INT UNSIGNED,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (device_id, timestamp),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB;
```

**When to use:**
- **Raw table**: Real-time + queries < 1 jam
- **1min table**: Queries 1 jam - 1 hari
- **1hour table**: Queries > 1 hari (weekly/monthly reports)

---

## 5. Auto-Create Partitions

### Stored Procedure: create_future_partitions

```sql
DELIMITER $$

DROP PROCEDURE IF EXISTS create_future_partitions$$

CREATE PROCEDURE create_future_partitions()
BEGIN
    DECLARE v_date DATE;
    DECLARE v_partition_name VARCHAR(30);
    DECLARE v_next_day VARCHAR(20);
    DECLARE v_error_count INT DEFAULT 0;
    
    -- Create partitions untuk 7 hari ke depan
    SET v_date = CURDATE();
    
    WHILE v_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) DO
        BEGIN
            -- Declare handler untuk duplicate partition error
            DECLARE CONTINUE HANDLER FOR SQLSTATE '42000' SET v_error_count = v_error_count + 1;
            
            SET v_partition_name = CONCAT('p_', DATE_FORMAT(v_date, '%Y_%m_%d'));
            SET v_next_day = DATE_FORMAT(DATE_ADD(v_date, INTERVAL 1 DAY), '%Y-%m-%d');
            
            -- Add partition ke electrical_readings
            SET @sql = CONCAT(
                'ALTER TABLE electrical_readings ADD PARTITION (',
                'PARTITION ', v_partition_name, 
                ' VALUES LESS THAN (TO_DAYS(\'', v_next_day, '\')))'
            );
            
            PREPARE stmt FROM @sql;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;
            
            SET v_date = DATE_ADD(v_date, INTERVAL 1 DAY);
        END;
    END WHILE;
    
    SELECT CONCAT('Created partitions up to ', DATE_ADD(CURDATE(), INTERVAL 7 DAY)) AS result;
END$$

DELIMITER ;
```

**Usage:**
```sql
-- Manual run
CALL create_future_partitions();

-- Via cron (run setiap hari jam 00:00)
-- Di backend app startup, jalankan procedure ini
```

---

## 6. Archive Old Partitions

### Stored Procedure: archive_old_partitions

```sql
DELIMITER $$

DROP PROCEDURE IF EXISTS archive_old_partitions$$

CREATE PROCEDURE archive_old_partitions(IN days_to_keep INT)
BEGIN
    DECLARE v_date DATE;
    DECLARE v_partition_name VARCHAR(30);
    DECLARE done INT DEFAULT FALSE;
    DECLARE partition_cursor CURSOR FOR
        SELECT PARTITION_NAME
        FROM INFORMATION_SCHEMA.PARTITIONS
        WHERE TABLE_SCHEMA = 'electrical_monitoring'
          AND TABLE_NAME = 'electrical_readings'
          AND PARTITION_NAME LIKE 'p_2%'
          AND PARTITION_NAME != 'p_future'
        ORDER BY PARTITION_NAME;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    SET v_date = DATE_SUB(CURDATE(), INTERVAL days_to_keep DAY);
    
    OPEN partition_cursor;
    
    read_loop: LOOP
        FETCH partition_cursor INTO v_partition_name;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Extract date dari partition name (p_2026_11_08 -> 2026-11-08)
        SET @partition_date = STR_TO_DATE(
            REPLACE(SUBSTRING(v_partition_name, 3), '_', '-'),
            '%Y-%m-%d'
        );
        
        IF @partition_date < v_date THEN
            -- Drop partition (data hilang permanent!)
            SET @sql = CONCAT('ALTER TABLE electrical_readings DROP PARTITION ', v_partition_name);
            PREPARE stmt FROM @sql;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;
            
            SELECT CONCAT('Dropped partition: ', v_partition_name) AS log;
        END IF;
    END LOOP;
    
    CLOSE partition_cursor;
END$$

DELIMITER ;
```

**Usage:**
```sql
-- Hapus data > 30 hari
CALL archive_old_partitions(30);

-- Hapus data > 90 hari
CALL archive_old_partitions(90);
```

**WARNING:** DROP PARTITION = data hilang permanent. Pastikan backup dulu!

---

## 7. Common Queries

### Query 1: Latest Reading per Device

```sql
-- Get latest value untuk dashboard "current status"
SELECT 
    d.device_id,
    d.device_name,
    d.location,
    er.voltage,
    er.current,
    er.power,
    er.frequency,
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
WHERE d.is_active = TRUE
ORDER BY d.device_name;
```

**Performance:** 
- MySQL 8.0+ support LATERAL join
- Alternative: Use Redis cache untuk latest values

### Query 2: Time Series untuk Chart (Raw Data)

```sql
-- Data 1 jam terakhir untuk real-time chart
SELECT 
    timestamp,
    voltage,
    current,
    power,
    frequency,
    status
FROM electrical_readings
WHERE device_id = 'DEV001'
  AND timestamp >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY timestamp ASC;
```

**Query Plan Check:**
```sql
EXPLAIN SELECT ...
-- Pastikan: partitions = p_2026_11_08 (hanya 1 partition)
--          key = idx_device_time
--          rows = ~360 (1 jam = 6 readings/min × 60)
```

### Query 3: Time Series untuk Chart (Aggregated)

```sql
-- Data 24 jam terakhir (pakai 1min aggregation)
SELECT 
    timestamp,
    voltage_avg AS voltage,
    voltage_min,
    voltage_max,
    current_avg AS current,
    power_avg AS power
FROM electrical_readings_1min
WHERE device_id = 'DEV001'
  AND timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY timestamp ASC;
```

### Query 4: Multi-Device Comparison

```sql
-- Compare voltage dari semua devices (last 10 minutes)
SELECT 
    device_id,
    timestamp,
    voltage
FROM electrical_readings
WHERE device_id IN ('DEV001', 'DEV002', 'DEV003', 'DEV004')
  AND timestamp >= DATE_SUB(NOW(), INTERVAL 10 MINUTE)
ORDER BY timestamp ASC, device_id;
```

### Query 5: Alert/Threshold Detection

```sql
-- Detect readings yang melebihi threshold
SELECT 
    er.device_id,
    d.device_name,
    er.timestamp,
    er.voltage,
    d.voltage_min,
    d.voltage_max,
    CASE
        WHEN er.voltage < d.voltage_min THEN 'Under Voltage'
        WHEN er.voltage > d.voltage_max THEN 'Over Voltage'
    END AS alert_type
FROM electrical_readings er
JOIN devices d ON er.device_id = d.device_id
WHERE er.timestamp >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
  AND (er.voltage < d.voltage_min OR er.voltage > d.voltage_max)
ORDER BY er.timestamp DESC;
```

### Query 6: Energy Consumption (Daily Summary)

```sql
-- Total energy consumption per device hari ini
SELECT 
    device_id,
    DATE(timestamp) AS date,
    SUM(power_avg * sample_count / 60000.0) AS total_kwh,
    AVG(voltage_avg) AS avg_voltage,
    AVG(current_avg) AS avg_current,
    MAX(power_max) AS peak_power_w
FROM electrical_readings_1min
WHERE timestamp >= CURDATE()
  AND timestamp < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
GROUP BY device_id, DATE(timestamp)
ORDER BY device_id;
```

---

## 8. Aggregation Jobs (Cron/Scheduled)

### Job 1: Populate 1-Minute Rollup

```sql
-- Run every minute via backend scheduler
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
WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 2 MINUTE)
  AND timestamp < DATE_SUB(NOW(), INTERVAL 1 MINUTE)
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
```

### Job 2: Populate 1-Hour Rollup

```sql
-- Run every hour via backend scheduler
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
WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 2 HOUR)
  AND timestamp < DATE_SUB(NOW(), INTERVAL 1 HOUR)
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
```

**Schedule di Backend:**
- Pakai node-cron atau similar
- 1-minute job: run setiap menit
- 1-hour job: run setiap jam (menit ke-5 untuk safety)

---

## 9. Partition Maintenance

### View Active Partitions

```sql
SELECT 
    PARTITION_NAME,
    PARTITION_DESCRIPTION AS less_than_days,
    TABLE_ROWS,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,
    ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb,
    CREATE_TIME
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
ORDER BY PARTITION_ORDINAL_POSITION;
```

### Check Partition Query Pruning

```sql
-- Verify bahwa query hanya hit 1 partition
EXPLAIN PARTITIONS
SELECT * FROM electrical_readings
WHERE timestamp >= '2026-11-08 00:00:00'
  AND timestamp < '2026-11-09 00:00:00';

-- Output harus show:
-- partitions: p_2026_11_08  (hanya 1 partition, bukan ALL)
```

---

## 10. Redis Integration (Optional tapi Recommended)

### Redis Keys Structure

```
device:{device_id}:latest          → JSON latest reading
device:{device_id}:status          → "normal|warning|critical|offline"
devices:active                     → SET of active device_ids
alerts:pending                     → LIST of alert objects
readings:buffer:{device_id}        → LIST untuk batch insert
```

### Redis Operations (Pseudocode)

```javascript
// Store latest reading (from backend)
redis.setex(
  `device:${deviceId}:latest`,
  60, // expire dalam 60 detik (safety)
  JSON.stringify({
    voltage, current, power, frequency, timestamp
  })
);

// Pub/Sub untuk broadcast ke WebSocket clients
redis.publish('readings:new', JSON.stringify({
  deviceId, voltage, current, power, timestamp
}));

// Get all latest readings (untuk dashboard)
const deviceIds = await redis.smembers('devices:active');
const latest = await Promise.all(
  deviceIds.map(id => redis.get(`device:${id}:latest`))
);
```

### Buffer Strategy (Batch Insert)

```javascript
// Push reading ke buffer
redis.rpush(`readings:buffer:${deviceId}`, JSON.stringify(reading));

// Every 30 seconds, flush buffer ke MySQL
setInterval(async () => {
  for (const deviceId of activeDevices) {
    const buffer = await redis.lrange(`readings:buffer:${deviceId}`, 0, -1);
    if (buffer.length > 0) {
      // Batch insert ke MySQL
      await mysql.query(
        'INSERT INTO electrical_readings (device_id, timestamp, voltage, ...) VALUES ?',
        [buffer.map(r => JSON.parse(r))]
      );
      // Clear buffer
      await redis.del(`readings:buffer:${deviceId}`);
    }
  }
}, 30000);
```

---

## 11. Indexes Maintenance

### Analyze Table Statistics

```sql
-- Update statistics untuk query optimizer
ANALYZE TABLE electrical_readings;
ANALYZE TABLE electrical_readings_1min;
ANALYZE TABLE electrical_readings_1hour;

-- Check index cardinality
SHOW INDEX FROM electrical_readings;
```

### Monitor Slow Queries

```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1; -- queries > 1 second

-- View slow queries
SELECT * FROM mysql.slow_log
WHERE start_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY query_time DESC
LIMIT 10;
```

---

## 12. Backup Strategy

### Daily Backup (Logical)

```bash
# Backup raw readings (last 7 days only)
mysqldump electrical_monitoring electrical_readings \
  --where="timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)" \
  --single-transaction \
  --quick \
  --lock-tables=false \
  > backup_readings_$(date +%Y%m%d).sql

# Backup aggregated data (full)
mysqldump electrical_monitoring \
  electrical_readings_1min \
  electrical_readings_1hour \
  devices \
  --single-transaction \
  > backup_aggregated_$(date +%Y%m%d).sql
```

### Backup Old Partitions Before Drop

```bash
# Export partition sebelum drop
mysqldump electrical_monitoring electrical_readings \
  --where="timestamp >= '2026-10-01' AND timestamp < '2026-10-02'" \
  --single-transaction \
  > archive_2026_10_01.sql.gz
```

---

## 13. Performance Monitoring

### Key Metrics to Monitor

```sql
-- 1. Table size growth
SELECT 
    TABLE_NAME,
    ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,
    ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb,
    TABLE_ROWS
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'electrical_monitoring'
ORDER BY DATA_LENGTH DESC;

-- 2. Insert rate (rows per second)
SELECT 
    COUNT(*) / 60 AS rows_per_second
FROM electrical_readings
WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 1 MINUTE);

-- 3. Average query time (from slow log)
SELECT 
    COUNT(*) AS query_count,
    AVG(query_time) AS avg_seconds,
    MAX(query_time) AS max_seconds,
    sql_text
FROM mysql.slow_log
WHERE start_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
GROUP BY sql_text
ORDER BY avg_seconds DESC;
```

---

## 14. Initial Setup Script

Jalankan script ini untuk setup awal database:

```sql
-- 1. Create database
SOURCE 01_create_database.sql;

-- 2. Create tables
SOURCE 02_create_tables.sql;

-- 3. Create stored procedures
SOURCE 03_create_procedures.sql;

-- 4. Insert sample devices
INSERT INTO devices (device_id, device_name, location, device_type) VALUES
('DEV001', 'Main Power Meter', 'Building A - 1st Floor', 'meter'),
('DEV002', 'Backup Generator', 'Building A - Basement', 'meter'),
('DEV003', 'Solar Panel Monitor', 'Rooftop', 'sensor'),
('DEV004', 'UPS Monitor', 'Server Room', 'sensor');

-- 5. Create initial partitions
CALL create_future_partitions();

-- 6. Verify setup
SELECT 'Database setup complete!' AS status;
SHOW TABLES;
```

---

## 15. Troubleshooting

### Issue: Query lambat meski pakai partition

**Check:**
```sql
EXPLAIN PARTITIONS SELECT ...;
-- Jika partitions = ALL, berarti partition pruning gagal
```

**Solution:** Pastikan WHERE clause include `timestamp` column

### Issue: Partition p_future penuh

**Symptom:** Data masuk ke partition p_future (catch-all)

**Solution:** 
```sql
CALL create_future_partitions(); -- Create missing partitions
```

### Issue: Disk space penuh

**Solution:**
```sql
-- Drop old partitions
CALL archive_old_partitions(30);

-- Atau optimize tables
OPTIMIZE TABLE electrical_readings;
```

---

## 16. Migration dari Dev ke Production

### Step-by-step:

1. **Export schema only**
```bash
mysqldump --no-data electrical_monitoring > schema.sql
```

2. **Transfer schema ke production**
```bash
mysql -h prod-server -u user -p electrical_monitoring < schema.sql
```

3. **Create procedures**
```bash
mysql -h prod-server -u user -p electrical_monitoring < 03_create_procedures.sql
```

4. **Initialize partitions**
```sql
CALL create_future_partitions();
```

5. **Setup cron jobs untuk:**
   - create_future_partitions() - daily
   - Aggregation jobs - minute/hourly
   - archive_old_partitions(30) - weekly

---

## Summary Checklist

Setup database dengan checklist ini:

- [ ] Create database `electrical_monitoring`
- [ ] Create table `electrical_readings` dengan partitioning
- [ ] Create table `devices`
- [ ] Create table `electrical_readings_1min` (rollup)
- [ ] Create table `electrical_readings_1hour` (rollup)
- [ ] Create stored procedure `create_future_partitions()`
- [ ] Create stored procedure `archive_old_partitions()`
- [ ] Insert sample devices
- [ ] Run `create_future_partitions()`
- [ ] Test insert data
- [ ] Test queries dengan EXPLAIN PARTITIONS
- [ ] Setup Redis (optional)
- [ ] Setup cron jobs untuk aggregation
- [ ] Setup backup strategy
- [ ] Configure slow query log monitoring

**Next Steps:** Lihat `BACKEND_STACK.md` untuk setup backend application.
