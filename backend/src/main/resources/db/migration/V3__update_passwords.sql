-- Mise à jour des mots de passe avec le bon hash BCrypt pour "password123"
-- Hash correct: $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa

-- Mettre à jour les mots de passe des Admins
UPDATE admin SET password = '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa' WHERE email IN ('admin@cih.com');

-- Mettre à jour les mots de passe des agents
UPDATE agent SET password = '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa' WHERE email IN ('agent@cih.com', 'agent2@cih.com');

-- Mettre à jour les mots de passe des clients
UPDATE client SET password = '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa' WHERE email IN ('client@cih.com', 'client2@cih.com', 'client3@cih.com'); 