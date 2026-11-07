# Daily Maintenance Jobs

Script-script ini untuk maintenance database yang perlu dijalankan secara berkala. Untuk sementara, jalankan manual setiap hari.

## Jobs yang Perlu Dijalankan

### 1. Daily - Create Future Partitions (WAJIB)

**Kapan:** Setiap hari, pagi hari (misal jam 00:00 atau sebelum data mulai masuk)

**Kenapa:** Agar table `electrical_readings` selalu punya partition untuk hari ini dan beberapa hari ke depan. Tanpa ini, data tidak bisa masuk ke table.

**Cara run:**
```bash
mysql -u root -p electrical_monitoring < jobs/01_daily_partition_create.sql
```

Atau via MySQL Workbench:
```sql
CALL create_future_partitions();
```

**Output:** 
```
partitions_created | errors_skipped | partitions_until
7                  | 0              | 2026-11-15
```

---

### 2. Daily - Rollup Aggregations (OPSIONAL tapi recommended)

**Kapan:** Setiap hari, setelah midnight (misal jam 01:00)

**Kenapa:** Membuat pre-aggregated data untuk query yang lebih cepat. Jika tidak dijalankan, query historical masih bisa work tapi lebih lambat karena harus scan raw data.

**Cara run:**
```bash
mysql -u root -p electrical_monitoring < jobs/02_daily_rollup_aggregations.sql
```

---

### 3. Weekly/Monthly - Archive Old Partitions (OPSIONAL)

**Kapan:** Seminggu sekali atau sebulan sekali

**Kenapa:** Menghapus data lama untuk menghemat disk space. **WARNING: Data yang dihapus tidak bisa dikembalikan!**

**Cara run:**
```bash
# Edit dulu: Ganti '30' dengan jumlah hari yang ingin disimpan
mysql -u root -p electrical_monitoring < jobs/03_archive_old_partitions.sql
```

**PENTING:** Backup dulu sebelum archive!

---

## Quick Daily Routine

Minimal yang WAJIB dijalankan setiap hari:

```bash
# Windows (PowerShell)
cd backend
mysql -u root -p electrical_monitoring < jobs/01_daily_partition_create.sql

# Linux/Mac
cd backend
mysql -u root -p electrical_monitoring < jobs/01_daily_partition_create.sql
```

Yang RECOMMENDED (jika mau query lebih cepat):

```bash
mysql -u root -p electrical_monitoring < jobs/01_daily_partition_create.sql
mysql -u root -p electrical_monitoring < jobs/02_daily_rollup_aggregations.sql
```

---

## Automation (Future)

Nanti jika sudah mau otomatis, ada 2 cara:

### A. Via Backend Node.js (recommended)

Backend akan auto-run jobs via cron scheduler. Sudah ada panduan lengkap di `BACKEND_STACK.md` section 6.

### B. Via System Cron/Task Scheduler

**Linux/Mac (crontab):**
```bash
crontab -e

# Add line:
0 0 * * * cd /path/to/backend && mysql -u root -p electrical_monitoring < jobs/01_daily_partition_create.sql
```

**Windows (Task Scheduler):**
- Buat batch script `run_daily_jobs.bat`
- Schedule via Task Scheduler setiap hari jam 00:00

---

## Monitoring

Cek apakah jobs berhasil:

```sql
-- Cek partitions yang ada
CALL get_partition_info();

-- Cek apakah ada data di rollup tables
SELECT COUNT(*) FROM electrical_readings_1min;
SELECT COUNT(*) FROM electrical_readings_1hour;

-- Cek partition terjauh
SELECT PARTITION_NAME, PARTITION_DESCRIPTION 
FROM INFORMATION_SCHEMA.PARTITIONS
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME = 'electrical_readings'
ORDER BY PARTITION_ORDINAL_POSITION DESC
LIMIT 5;
```

---

## Troubleshooting

**Error: Partition already exists**
- Normal! Stored procedure akan skip partition yang sudah ada

**Error: No data in rollup tables**
- Pastikan ada data di `electrical_readings` dulu
- Rollup hanya agregasi data dari 1-2 jam/menit yang lalu

**Disk space penuh**
- Run archive job: `03_archive_old_partitions.sql`
- Backup dulu sebelum archive!
