-- Preserve existing active values by renaming the column.
ALTER TABLE users
    CHANGE COLUMN active enabled BIT(1) NOT NULL;

-- Match column lengths with the User entity.
ALTER TABLE users
    MODIFY COLUMN email VARCHAR(255) NOT NULL,
    MODIFY COLUMN password_hash VARCHAR(255) NOT NULL,
    MODIFY COLUMN business_name VARCHAR(150) NULL,
    MODIFY COLUMN business_type VARCHAR(50) NULL,
    MODIFY COLUMN registration_no VARCHAR(100) NULL,
    MODIFY COLUMN country VARCHAR(100) NULL,
    MODIFY COLUMN city VARCHAR(100) NULL;

-- Add updated_at and preserve existing records.
ALTER TABLE users
    ADD COLUMN updated_at DATETIME(6) NULL;

UPDATE users
SET updated_at = created_at
WHERE updated_at IS NULL;

ALTER TABLE users
    MODIFY COLUMN updated_at DATETIME(6) NOT NULL;