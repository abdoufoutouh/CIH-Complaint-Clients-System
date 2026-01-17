-- Add optional profile image URL and groupe relation to agent table
-- These columns are nullable to preserve existing data

ALTER TABLE agent
    ADD COLUMN IF NOT EXISTS profile_image_url VARCHAR(255) NULL;

ALTER TABLE agent
    ADD COLUMN IF NOT EXISTS groupe_id BIGINT NULL;

-- Add foreign key constraint if the groupe table exists
ALTER TABLE agent
    ADD CONSTRAINT IF NOT EXISTS fk_agent_groupe
    FOREIGN KEY (groupe_id) REFERENCES groupe(id)
    ON DELETE SET NULL;


