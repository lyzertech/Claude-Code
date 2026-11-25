-- Seed: Create default user for finance demo
-- Run this if auth_users table exists but no user with ID 1

INSERT IGNORE INTO auth_users (
    id,
    email,
    username,
    password_hash,
    first_name,
    last_name,
    is_active,
    is_verified,
    email_verified_at,
    created_at
) VALUES (
    1,
    'demo@vertix.local',
    'demo',
    '$2b$10$rBV2PnSQCGLGxFP5Nx4nMOEhSXOG.QL1xLCPcJTe7TvKYLz5RGx7K',
    'Demo',
    'User',
    TRUE,
    TRUE,
    NOW(),
    NOW()
);

-- Create default finance account for the user
INSERT IGNORE INTO finance_accounts (
    user_id,
    name,
    account_type,
    balance,
    currency,
    is_active,
    created_at
) VALUES (
    1,
    'USD Wallet',
    'cash',
    50000,
    'USD',
    TRUE,
    NOW()
);

-- Create IDR account
INSERT IGNORE INTO finance_accounts (
    user_id,
    name,
    account_type,
    balance,
    currency,
    is_active,
    created_at
) VALUES (
    1,
    'IDR Wallet',
    'cash',
    1500000,
    'IDR',
    TRUE,
    NOW()
);

SELECT 'Seed finance data created for user ID 1' AS '';