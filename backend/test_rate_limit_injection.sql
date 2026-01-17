-- Test script to verify rate limit functionality
-- Run these queries in your MySQL database

-- 1. Check if the table exists and has data
SELECT 'Checking daily_submission_counter table' as info;
SHOW TABLES LIKE 'daily_submission_counter';

-- 2. Check current data for client 25
SELECT 'Current data for client 25' as info;
SELECT * FROM daily_submission_counter WHERE client_id = 25;

-- 3. Check if there are any records for today
SELECT 'Records for today' as info;
SELECT * FROM daily_submission_counter WHERE day = CURDATE();

-- 4. Insert test data if needed (uncomment if needed)
-- INSERT INTO daily_submission_counter (client_id, category_code, day, count, version) 
-- VALUES (25, 'ErreursurCompte', CURDATE(), 3, 0)
-- ON DUPLICATE KEY UPDATE count = 3, version = version + 1;

-- 5. Verify the test data
SELECT 'Final verification' as info;
SELECT 
    client_id,
    category_code,
    day,
    count,
    version
FROM daily_submission_counter 
WHERE client_id = 25 AND category_code = 'ErreursurCompte' AND day = CURDATE();
