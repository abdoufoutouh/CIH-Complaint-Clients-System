-- Migration V9: Add isRead field to reponse table
-- This field tracks whether a client has read a response

ALTER TABLE reponse ADD COLUMN is_read BOOLEAN NOT NULL DEFAULT FALSE;

-- Update existing responses to be marked as read (assuming they were already seen)
-- Also handle any potential NULL values
UPDATE reponse SET is_read = TRUE WHERE id IS NOT NULL AND is_read IS NULL;
UPDATE reponse SET is_read = FALSE WHERE is_read IS NULL;
