-- V4__fix_reclamation_distribution.sql

-- Vérifier et corriger la distribution des réclamations
-- Assurer que l'agent 1 a des réclamations
UPDATE reclamation SET agent_id = 1 WHERE id = 1;

-- Assurer que l'agent 2 a des réclamations
UPDATE reclamation SET agent_id = 2 WHERE id IN (2, 3);

-- Ajouter plus de réclamations pour l'agent 2 si nécessaire
INSERT INTO reclamation (etat, description, pieceJointe, lien, client_id, agent_id, chatbot_id, categorie_id)
SELECT 
  'EN_ATTENTE' as etat,
  CONCAT('Réclamation automatique ', FLOOR(RAND() * 1000)) as description,
  CASE WHEN RAND() > 0.5 THEN CONCAT('piece_', FLOOR(RAND() * 100), '.pdf') ELSE NULL END as pieceJointe,
  CASE WHEN RAND() > 0.5 THEN CONCAT('https://example.com/lien_', FLOOR(RAND() * 100), '.pdf') ELSE NULL END as lien,
  1 as client_id,
  2 as agent_id,
  1 as chatbot_id,
  1 as categorie_id
FROM (SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) as numbers
WHERE NOT EXISTS (
  SELECT 1 FROM reclamation r WHERE r.agent_id = 2
); 