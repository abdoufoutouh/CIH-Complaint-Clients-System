-- Add personal_email column to client and (optionally) backfill from email
ALTER TABLE client ADD COLUMN personal_email VARCHAR(120) NOT NULL DEFAULT '';

-- Optional: backfill with existing email if you want initial value
UPDATE client SET personal_email = email WHERE personal_email = '' OR personal_email IS NULL;

-- Optional: enforce NOT NULL constraint after backfill
ALTER TABLE client MODIFY personal_email VARCHAR(120) NOT NULL;

