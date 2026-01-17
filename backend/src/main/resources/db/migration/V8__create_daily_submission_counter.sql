-- Create daily_submission_counter table for rate limiting
CREATE TABLE daily_submission_counter (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id BIGINT NOT NULL,
    category_code VARCHAR(50) NOT NULL,
    day DATE NOT NULL,
    count INT NOT NULL DEFAULT 0,
    version BIGINT DEFAULT 0,
    UNIQUE KEY uk_client_category_day (client_id, category_code, day),
    INDEX idx_client_category_day (client_id, category_code, day)
);
