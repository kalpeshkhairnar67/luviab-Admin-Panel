CREATE TABLE IF NOT EXISTS verification_logs (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT       NOT NULL,
    email          VARCHAR(255) NOT NULL,
    event_type     VARCHAR(30)  NOT NULL,
    detail         VARCHAR(255),
    created_at     DATETIME     NOT NULL,
    INDEX idx_verification_logs_app (application_id, created_at)
);
