-- Ensure categories table has a foreign key to groupe as per JPA mapping (Category.manyToOne -> Groupe)

-- Drop legacy join table if it exists (not used by current mapping)
DROP TABLE IF EXISTS group_categories;

-- Add group_id column to categories if missing
ALTER TABLE categories
    ADD COLUMN IF NOT EXISTS group_id BIGINT NULL;

-- Add foreign key constraint (if not already present)
ALTER TABLE categories
    ADD CONSTRAINT fk_categories_group
        FOREIGN KEY (group_id) REFERENCES groupe(id)
        ON DELETE SET NULL;

-- Optional index for faster lookups
CREATE INDEX IF NOT EXISTS idx_categories_group ON categories(group_id);

