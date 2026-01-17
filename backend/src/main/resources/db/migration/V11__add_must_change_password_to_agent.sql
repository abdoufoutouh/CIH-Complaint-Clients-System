-- Add must_change_password flag to agent
ALTER TABLE agent ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT TRUE;
