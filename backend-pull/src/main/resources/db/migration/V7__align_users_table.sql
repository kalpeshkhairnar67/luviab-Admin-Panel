-- The migration is intentionally idempotent: some environments already have the
-- `enabled` column from an earlier schema, while others still have the legacy
-- `active` column. Only rename the legacy field when it actually exists.
SET @has_legacy_active := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'active'
);

SET @rename_sql := IF(@has_legacy_active > 0,
    'ALTER TABLE users CHANGE COLUMN active enabled BOOLEAN NOT NULL',
    'SELECT 1');

PREPARE rename_stmt FROM @rename_sql;
EXECUTE rename_stmt;
DEALLOCATE PREPARE rename_stmt;

-- Ensure the boolean column matches the JPA mapping used by the User entity.
ALTER TABLE users
    MODIFY COLUMN enabled BOOLEAN NOT NULL DEFAULT TRUE;

-- Match column lengths with the User entity.
ALTER TABLE users
    MODIFY COLUMN email VARCHAR(255) NOT NULL,
    MODIFY COLUMN password_hash VARCHAR(255) NOT NULL,
    MODIFY COLUMN business_name VARCHAR(150) NULL,
    MODIFY COLUMN business_type VARCHAR(50) NULL,
    MODIFY COLUMN registration_no VARCHAR(100) NULL,
    MODIFY COLUMN country VARCHAR(100) NULL,
    MODIFY COLUMN city VARCHAR(100) NULL;

-- Add updated_at and preserve existing records when the column is missing.
SET @has_updated_at := (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'updated_at'
);

SET @updated_at_sql := IF(@has_updated_at = 0,
    'ALTER TABLE users ADD COLUMN updated_at DATETIME(6) NULL',
    'SELECT 1');

PREPARE updated_at_stmt FROM @updated_at_sql;
EXECUTE updated_at_stmt;
DEALLOCATE PREPARE updated_at_stmt;

UPDATE users
SET updated_at = created_at
WHERE updated_at IS NULL;

ALTER TABLE users
    MODIFY COLUMN updated_at DATETIME(6) NOT NULL;