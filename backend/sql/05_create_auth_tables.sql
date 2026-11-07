-- ============================================
-- Authentication & Authorization System
-- ============================================
-- Description: Complete auth tables with RBAC (Role-Based Access Control)
-- Usage: mysql -u root -p electrical_monitoring < 05_create_auth_tables.sql
-- ============================================

USE electrical_monitoring;

-- ============================================
-- 1. Users Table
-- ============================================

CREATE TABLE IF NOT EXISTS auth_users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Basic info
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt hash',

    -- Personal info
    first_name VARCHAR(100) DEFAULT NULL,
    last_name VARCHAR(100) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,

    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE COMMENT 'Email verified',
    is_locked BOOLEAN DEFAULT FALSE COMMENT 'Account locked after failed attempts',

    -- Timestamps
    email_verified_at DATETIME DEFAULT NULL,
    last_login_at DATETIME DEFAULT NULL,
    last_login_ip VARCHAR(45) DEFAULT NULL COMMENT 'Support IPv6',
    password_changed_at DATETIME DEFAULT NULL,
    locked_at DATETIME DEFAULT NULL,
    locked_until DATETIME DEFAULT NULL COMMENT 'Temporary lock expiry',

    -- Security
    failed_login_attempts INT DEFAULT 0,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255) DEFAULT NULL COMMENT 'TOTP secret',

    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT UNSIGNED DEFAULT NULL,
    updated_by INT UNSIGNED DEFAULT NULL,

    INDEX idx_email (email),
    INDEX idx_username (username),
    INDEX idx_active (is_active),
    INDEX idx_last_login (last_login_at),

    FOREIGN KEY (created_by) REFERENCES auth_users(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES auth_users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='User accounts';

-- ============================================
-- 2. Roles Table
-- ============================================

CREATE TABLE IF NOT EXISTS auth_roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(50) UNIQUE NOT NULL COMMENT 'Role name (admin, operator, viewer)',
    display_name VARCHAR(100) NOT NULL,
    description TEXT DEFAULT NULL,

    -- Hierarchy
    level INT DEFAULT 0 COMMENT 'Role hierarchy level (0=highest)',

    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_system BOOLEAN DEFAULT FALSE COMMENT 'Cannot be deleted',

    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_name (name),
    INDEX idx_level (level)
) ENGINE=InnoDB COMMENT='User roles';

-- ============================================
-- 3. Permissions Table
-- ============================================

CREATE TABLE IF NOT EXISTS auth_permissions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) UNIQUE NOT NULL COMMENT 'permission.action (devices.read, readings.write)',
    display_name VARCHAR(100) NOT NULL,
    description TEXT DEFAULT NULL,

    -- Grouping
    resource VARCHAR(50) NOT NULL COMMENT 'Resource name (devices, readings, users)',
    action VARCHAR(50) NOT NULL COMMENT 'Action (read, write, delete, manage)',

    -- Status
    is_active BOOLEAN DEFAULT TRUE,

    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_name (name),
    INDEX idx_resource (resource),
    INDEX idx_resource_action (resource, action)
) ENGINE=InnoDB COMMENT='Granular permissions';

-- ============================================
-- 4. Role-Permission Mapping (Many-to-Many)
-- ============================================

CREATE TABLE IF NOT EXISTS auth_role_permissions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    role_id INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_role_permission (role_id, permission_id),
    INDEX idx_role (role_id),
    INDEX idx_permission (permission_id),

    FOREIGN KEY (role_id) REFERENCES auth_roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES auth_permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Role-to-Permission mapping';

-- ============================================
-- 5. User-Role Mapping (Many-to-Many)
-- ============================================

CREATE TABLE IF NOT EXISTS auth_user_roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    role_id INT UNSIGNED NOT NULL,

    -- Optional expiry
    expires_at DATETIME DEFAULT NULL COMMENT 'Temporary role assignment',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT UNSIGNED DEFAULT NULL,

    UNIQUE KEY unique_user_role (user_id, role_id),
    INDEX idx_user (user_id),
    INDEX idx_role (role_id),
    INDEX idx_expires (expires_at),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES auth_roles(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES auth_users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='User-to-Role mapping';

-- ============================================
-- 6. Sessions Table (JWT/Token Storage)
-- ============================================

CREATE TABLE IF NOT EXISTS auth_sessions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    -- Token info
    token_hash VARCHAR(255) NOT NULL COMMENT 'Hashed access token',
    refresh_token_hash VARCHAR(255) DEFAULT NULL COMMENT 'Hashed refresh token',

    -- Session metadata
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    device_name VARCHAR(255) DEFAULT NULL COMMENT 'Browser/device identifier',

    -- Expiry
    expires_at DATETIME NOT NULL,
    refresh_expires_at DATETIME DEFAULT NULL,
    last_activity_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- Revocation
    is_revoked BOOLEAN DEFAULT FALSE,
    revoked_at DATETIME DEFAULT NULL,
    revoked_by INT UNSIGNED DEFAULT NULL,
    revoke_reason VARCHAR(255) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_token_hash (token_hash),
    INDEX idx_user (user_id),
    INDEX idx_expires (expires_at),
    INDEX idx_revoked (is_revoked),
    INDEX idx_last_activity (last_activity_at),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE,
    FOREIGN KEY (revoked_by) REFERENCES auth_users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='Active sessions and tokens';

-- ============================================
-- 7. Password Reset Tokens
-- ============================================

CREATE TABLE IF NOT EXISTS auth_password_resets (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    token_hash VARCHAR(255) NOT NULL COMMENT 'Hashed reset token',

    expires_at DATETIME NOT NULL,
    used_at DATETIME DEFAULT NULL,

    ip_address VARCHAR(45) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_token (token_hash),
    INDEX idx_expires (expires_at),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Password reset tokens';

-- ============================================
-- 8. Audit Logs
-- ============================================

CREATE TABLE IF NOT EXISTS auth_audit_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Actor
    user_id INT UNSIGNED DEFAULT NULL COMMENT 'NULL for system actions',
    username VARCHAR(100) DEFAULT NULL COMMENT 'Snapshot at action time',

    -- Action
    action VARCHAR(100) NOT NULL COMMENT 'login, logout, password_change, role_assigned, etc',
    resource VARCHAR(100) DEFAULT NULL COMMENT 'What was affected',
    resource_id VARCHAR(100) DEFAULT NULL COMMENT 'ID of affected resource',

    -- Details
    description TEXT DEFAULT NULL,
    metadata JSON DEFAULT NULL COMMENT 'Additional context',

    -- Result
    status ENUM('success', 'failure', 'error') DEFAULT 'success',
    error_message TEXT DEFAULT NULL,

    -- Request info
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_resource (resource, resource_id),
    INDEX idx_created (created_at),
    INDEX idx_status (status),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='Audit trail for all auth events';

-- ============================================
-- 9. API Keys (for programmatic access)
-- ============================================

CREATE TABLE IF NOT EXISTS auth_api_keys (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    name VARCHAR(100) NOT NULL COMMENT 'Friendly name',
    key_hash VARCHAR(255) NOT NULL COMMENT 'Hashed API key',
    key_prefix VARCHAR(20) NOT NULL COMMENT 'First chars for identification',

    -- Scope
    scopes JSON DEFAULT NULL COMMENT 'Limited permissions',

    -- Status
    is_active BOOLEAN DEFAULT TRUE,

    -- Usage
    last_used_at DATETIME DEFAULT NULL,
    usage_count INT DEFAULT 0,

    -- Expiry
    expires_at DATETIME DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME DEFAULT NULL,

    UNIQUE KEY unique_key_hash (key_hash),
    INDEX idx_user (user_id),
    INDEX idx_prefix (key_prefix),
    INDEX idx_active (is_active),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='API keys for programmatic access';

-- ============================================
-- 10. Login History (Separate from audit logs)
-- ============================================

CREATE TABLE IF NOT EXISTS auth_login_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED DEFAULT NULL,
    email VARCHAR(255) DEFAULT NULL COMMENT 'Email used in attempt',

    -- Result
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(255) DEFAULT NULL,

    -- Request info
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    location VARCHAR(255) DEFAULT NULL COMMENT 'Geo location (if available)',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_email (email),
    INDEX idx_success (success),
    INDEX idx_created (created_at),
    INDEX idx_ip (ip_address),

    FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='Login attempt history';

-- ============================================
-- Seed Initial Roles
-- ============================================

INSERT INTO auth_roles (name, display_name, description, level, is_system) VALUES
('super_admin', 'Super Administrator', 'Full system access, cannot be deleted', 0, TRUE),
('admin', 'Administrator', 'Full access to manage users and devices', 1, TRUE),
('operator', 'Operator', 'Can manage devices and view data', 2, TRUE),
('viewer', 'Viewer', 'Read-only access to dashboards', 3, TRUE),
('guest', 'Guest', 'Limited read-only access', 4, TRUE);

-- ============================================
-- Seed Initial Permissions
-- ============================================

INSERT INTO auth_permissions (name, display_name, resource, action) VALUES
-- Users
('users.read', 'View Users', 'users', 'read'),
('users.write', 'Create/Edit Users', 'users', 'write'),
('users.delete', 'Delete Users', 'users', 'delete'),
('users.manage', 'Manage Users (full)', 'users', 'manage'),

-- Roles
('roles.read', 'View Roles', 'roles', 'read'),
('roles.write', 'Create/Edit Roles', 'roles', 'write'),
('roles.delete', 'Delete Roles', 'roles', 'delete'),

-- Devices
('devices.read', 'View Devices', 'devices', 'read'),
('devices.write', 'Create/Edit Devices', 'devices', 'write'),
('devices.delete', 'Delete Devices', 'devices', 'delete'),
('devices.manage', 'Manage Devices (full)', 'devices', 'manage'),

-- Readings
('readings.read', 'View Readings', 'readings', 'read'),
('readings.write', 'Ingest Readings', 'readings', 'write'),
('readings.delete', 'Delete Readings', 'readings', 'delete'),

-- Dashboard
('dashboard.view', 'View Dashboard', 'dashboard', 'read'),
('dashboard.export', 'Export Dashboard Data', 'dashboard', 'export'),

-- System
('system.settings', 'View/Edit System Settings', 'system', 'manage'),
('system.logs', 'View System Logs', 'system', 'read'),
('system.audit', 'View Audit Logs', 'system', 'audit');

-- ============================================
-- Assign Permissions to Roles
-- ============================================

-- Super Admin: ALL permissions
INSERT INTO auth_role_permissions (role_id, permission_id)
SELECT
    (SELECT id FROM auth_roles WHERE name = 'super_admin'),
    id
FROM auth_permissions;

-- Admin: All except super admin functions
INSERT INTO auth_role_permissions (role_id, permission_id)
SELECT
    (SELECT id FROM auth_roles WHERE name = 'admin'),
    id
FROM auth_permissions
WHERE name NOT IN ('system.settings');

-- Operator: Manage devices, view data
INSERT INTO auth_role_permissions (role_id, permission_id)
SELECT
    (SELECT id FROM auth_roles WHERE name = 'operator'),
    id
FROM auth_permissions
WHERE name IN (
    'devices.read', 'devices.write', 'devices.manage',
    'readings.read', 'readings.write',
    'dashboard.view', 'dashboard.export'
);

-- Viewer: Read-only
INSERT INTO auth_role_permissions (role_id, permission_id)
SELECT
    (SELECT id FROM auth_roles WHERE name = 'viewer'),
    id
FROM auth_permissions
WHERE action = 'read' OR name = 'dashboard.view';

-- Guest: Very limited
INSERT INTO auth_role_permissions (role_id, permission_id)
SELECT id FROM auth_permissions
WHERE name IN ('dashboard.view', 'readings.read')
LIMIT 0; -- Adjust based on your needs

-- ============================================
-- Create Default Admin User
-- ============================================
-- Password: 'admin123' (CHANGE THIS IMMEDIATELY!)
-- bcrypt hash for 'admin123' with cost 10

INSERT INTO auth_users (
    email,
    username,
    password_hash,
    first_name,
    last_name,
    is_active,
    is_verified,
    email_verified_at
) VALUES (
    'admin@localhost',
    'admin',
    '$2b$10$rBV2PnSQCGLGxFP5Nx4nMOEhSXOG.QL1xLCPcJTe7TvKYLz5RGx7K', -- admin123
    'System',
    'Administrator',
    TRUE,
    TRUE,
    NOW()
);

-- Assign super_admin role to default admin
INSERT INTO auth_user_roles (user_id, role_id)
VALUES (
    (SELECT id FROM auth_users WHERE username = 'admin'),
    (SELECT id FROM auth_roles WHERE name = 'super_admin')
);

-- ============================================
-- Verification Queries
-- ============================================

SELECT '============================================' AS '';
SELECT 'Auth Tables Created Successfully!' AS '';
SELECT '============================================' AS '';
SELECT '' AS '';

-- Show all auth tables
SELECT 'Tables created:' AS '';
SELECT TABLE_NAME, TABLE_ROWS, TABLE_COMMENT
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'electrical_monitoring'
  AND TABLE_NAME LIKE 'auth_%'
ORDER BY TABLE_NAME;

SELECT '' AS '';
SELECT 'Initial roles:' AS '';
SELECT id, name, display_name, level FROM auth_roles ORDER BY level;

SELECT '' AS '';
SELECT 'Total permissions:' AS '';
SELECT COUNT(*) AS total_permissions FROM auth_permissions;

SELECT '' AS '';
SELECT 'Default admin user:' AS '';
SELECT id, email, username, is_active FROM auth_users WHERE username = 'admin';

SELECT '' AS '';
SELECT '============================================' AS '';
SELECT 'IMPORTANT: Change default admin password!' AS '';
SELECT 'Default credentials:' AS '';
SELECT '  Email: admin@localhost' AS '';
SELECT '  Password: admin123' AS '';
SELECT '============================================' AS '';
