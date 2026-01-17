-- Add composite index for efficient daily counts
CREATE INDEX idx_reclamation_client_date ON reclamation (client_id, date);


