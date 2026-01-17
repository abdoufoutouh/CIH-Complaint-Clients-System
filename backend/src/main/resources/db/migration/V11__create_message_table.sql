-- Migration V11: Create message table for the messaging feature
-- This table stores messages exchanged between agents and clients for reclamations

CREATE TABLE message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reclamation_id BIGINT NOT NULL,
    sender_type VARCHAR(16) NOT NULL,
    sender_id BIGINT NOT NULL,
    subject VARCHAR(150) NOT NULL,
    body VARCHAR(4000) NOT NULL,
    attachment_url VARCHAR(255),
    attachment_file_name VARCHAR(255),
    read_by_agent BOOLEAN NOT NULL DEFAULT FALSE,
    read_by_client BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    
    -- Foreign key constraints
    CONSTRAINT fk_message_reclamation 
        FOREIGN KEY (reclamation_id) REFERENCES reclamation(id) ON DELETE CASCADE,
    
    -- Indexes for performance
    INDEX idx_message_reclamation_created_at (reclamation_id, created_at),
    INDEX idx_message_reclamation_read_agent (reclamation_id, read_by_agent),
    INDEX idx_message_reclamation_read_client (reclamation_id, read_by_client),
    INDEX idx_message_sender (sender_type, sender_id),
    INDEX idx_message_created_at (created_at)
);

-- Add some test messages for existing reclamations (optional)
-- This will help test the messaging feature
INSERT INTO message (reclamation_id, sender_type, sender_id, subject, body, read_by_agent, read_by_client, created_at, updated_at)
SELECT 
    r.id,
    'CLIENT',
    r.client_id,
    'Question sur ma réclamation',
    'Bonjour, j\'ai une question concernant ma réclamation. Pouvez-vous m\'aider ?',
    FALSE,
    TRUE,
    NOW(),
    NOW()
FROM reclamation r 
WHERE r.etat IN ('EN_ATTENTE', 'EN_COURS') 
AND r.client_id IS NOT NULL
LIMIT 5;
