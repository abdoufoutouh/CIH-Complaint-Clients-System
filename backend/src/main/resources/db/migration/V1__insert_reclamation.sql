-- V1__insert_reclamation.sql

-- 1. Insérer des données de base dans les tables liées
INSERT INTO client (id, nom, prenom, adresse, telephone, email, password, role)
VALUES (1, 'Dupont', 'Jean', '1 rue A', '0600000000', 'jean.dupont@email.com', 'pass123', 'USER');

INSERT INTO agent (id, nom, prenom, adresse, telephone, email, password, role, disponibilite)
VALUES (1, 'Martin', 'Alice', '2 rue B', '0611111111', 'alice.martin@email.com', 'pass456', 'AGENT', 'DISPONIBLE');

INSERT INTO chatbot (id) VALUES (1);

INSERT INTO catégorie (id, nom, description, createur_id)
VALUES (1, 'Technique', 'Problèmes techniques', NULL);

-- 2. Insérer des réclamations
INSERT INTO reclamation (etat, description, piéce_jointe, lien, client_id, agent_id, chatbot_id, categorie_id)
VALUES 
  ('EN_ATTENTE', 'Problème de connexion', 'piece1.pdf', 'http://lien1', 1, 1, 1, 1),
  ('EN_COURS', 'Erreur sur mon compte', NULL, NULL, 1, 1, 1, 1),
  ('RESOLUE', 'Demande d''information', 'piece2.jpg', 'http://lien2', 1, 1, 1, 1); 