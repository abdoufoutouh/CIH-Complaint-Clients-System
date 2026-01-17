-- Seed missing agent account for authentication tests
-- Password is bcrypt for "password123" (same hash used in V2/V3)

INSERT INTO agent (nom, prenom, adresse, telephone, email, password, role, disponibilite)
SELECT 'Agent4', 'Service', 'Casablanca, Maroc', '0678901234', 'agent4@cih.com',
       '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'AGENT', 'DISPONIBLE'
WHERE NOT EXISTS (
    SELECT 1 FROM agent WHERE email = 'agent4@cih.com'
);


