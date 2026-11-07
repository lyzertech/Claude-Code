@echo off
REM ============================================
REM Daily Maintenance Jobs - Windows Batch Script
REM ============================================
REM Run semua daily maintenance jobs sekaligus
REM ============================================

echo ============================================
echo Electrical Monitoring - Daily Jobs
echo ============================================
echo Running at: %date% %time%
echo.

REM ============================================
REM CONFIGURATION
REM ============================================
REM Edit sesuai instalasi MySQL Anda
SET MYSQL_USER=root
SET MYSQL_DB=electrical_monitoring
REM ============================================

echo [1/2] Creating future partitions...
mysql -u %MYSQL_USER% -p %MYSQL_DB% < 01_daily_partition_create.sql

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Partition creation failed!
    echo Check MySQL connection and credentials
    pause
    exit /b 1
)

echo.
echo [2/2] Running rollup aggregations...
mysql -u %MYSQL_USER% -p %MYSQL_DB% < 02_daily_rollup_aggregations.sql

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Rollup aggregations failed!
    pause
    exit /b 1
)

echo.
echo ============================================
echo All daily jobs completed successfully!
echo ============================================
echo Next run: Tomorrow
echo.
pause
