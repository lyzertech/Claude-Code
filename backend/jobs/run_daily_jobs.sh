#!/bin/bash

# ============================================
# Daily Maintenance Jobs - Linux/Mac Shell Script
# ============================================
# Run semua daily maintenance jobs sekaligus
# ============================================

echo "============================================"
echo "Electrical Monitoring - Daily Jobs"
echo "============================================"
echo "Running at: $(date)"
echo ""

# ============================================
# CONFIGURATION
# ============================================
# Edit sesuai instalasi MySQL Anda
MYSQL_USER="root"
MYSQL_DB="electrical_monitoring"
# ============================================

echo "[1/2] Creating future partitions..."
mysql -u $MYSQL_USER -p $MYSQL_DB < 01_daily_partition_create.sql

if [ $? -ne 0 ]; then
    echo "ERROR: Partition creation failed!"
    echo "Check MySQL connection and credentials"
    exit 1
fi

echo ""
echo "[2/2] Running rollup aggregations..."
mysql -u $MYSQL_USER -p $MYSQL_DB < 02_daily_rollup_aggregations.sql

if [ $? -ne 0 ]; then
    echo "ERROR: Rollup aggregations failed!"
    exit 1
fi

echo ""
echo "============================================"
echo "All daily jobs completed successfully!"
echo "============================================"
echo "Next run: Tomorrow"
