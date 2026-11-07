-- ============================================
-- Electrical Monitoring System - Database Creation
-- ============================================
-- Description: Creates the main database for electrical parameter monitoring
-- Usage: mysql -u root -p < 01_create_database.sql
-- ============================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS electrical_monitoring
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Verify creation
SELECT
    SCHEMA_NAME,
    DEFAULT_CHARACTER_SET_NAME,
    DEFAULT_COLLATION_NAME
FROM information_schema.SCHEMATA
WHERE SCHEMA_NAME = 'electrical_monitoring';

-- Success message
SELECT 'Database "electrical_monitoring" created successfully!' AS status;
