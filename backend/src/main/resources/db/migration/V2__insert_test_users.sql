-- Insertion d'utilisateurs de test avec mots de passe BCrypt
-- Mot de passe pour tous: "password123"

-- Admin de test
INSERT INTO admin (nom, prenom, adresse, email, password, role) VALUES 
('Admin', 'CIH', 'Casablanca, Maroc', 'admin@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'ADMIN');

-- Agents de test
INSERT INTO agent (nom, prenom, adresse, telephone, email, password, role, disponibilite) VALUES 
('Agent', 'Support', 'Rabat, Maroc', '0612345678', 'agent@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'AGENT', 'DISPONIBLE'),
('Agent2', 'Service', 'Fès, Maroc', '0623456789', 'agent2@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'AGENT', 'DISPONIBLE');

-- Clients de test
INSERT INTO client (nom, prenom, adresse, telephone, email, password, role) VALUES 
('Client', 'Test', 'Marrakech, Maroc', '0634567890', 'client@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'CLIENT'),
('Client2', 'Demo', 'Tanger, Maroc', '0645678901', 'client2@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'CLIENT'),
('Client3', 'Sample', 'Agadir, Maroc', '0656789012', 'client3@cih.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'CLIENT'); 