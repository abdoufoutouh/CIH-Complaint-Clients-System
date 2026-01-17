-- Script to check and fix the daily_submission_counter table
-- Run this in your MySQL database

-- 1. Check if table exists
SHOW TABLES LIKE 'daily_submission_counter';

-- 2. If table doesn't exist, create it
CREATE TABLE IF NOT EXISTS daily_submission_counter (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id BIGINT NOT NULL,
    category_code VARCHAR(50) NOT NULL,
    day DATE NOT NULL,
    count INT NOT NULL DEFAULT 0,
    version BIGINT DEFAULT 0,
    UNIQUE KEY uk_client_category_day (client_id, category_code, day),
    INDEX idx_client_category_day (client_id, category_code, day)
);

-- 3. Check table structure
DESCRIBE daily_submission_counter;

-- 4. Check if there are any existing records
SELECT * FROM daily_submission_counter;

-- 5. Insert test data for today (replace with actual date)
INSERT INTO daily_submission_counter (client_id, category_code, day, count, version) 
VALUES (25, 'ErreursurCompte', CURDATE(), 3, 0)
ON DUPLICATE KEY UPDATE count = 3, version = version + 1;

-- 6. Verify the test data
SELECT * FROM daily_submission_counter WHERE client_id = 25 AND category_code = 'ErreursurCompte';
